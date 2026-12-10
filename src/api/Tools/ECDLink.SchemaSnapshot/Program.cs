using ECDLink.Core.Services.Interfaces;
using ECDLink.DataAccessLayer.Context;
using ECDLink.DataAccessLayer.Hierarchy;
using ECDLink.DataAccessLayer.Managers;
using ECDLink.DataAccessLayer.Repositories.Factories;
using ECDLink.EGraphQL;
using ECDLink.EGraphQL.ObjectTypes.Services;
using HotChocolate.Execution;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace ECDLink.SchemaSnapshot
{
    /// <summary>
    /// Prints the static GraphQL schema as SDL, without needing a database.
    ///
    ///   --out   &lt;path&gt;  write the SDL to path
    ///   --check &lt;path&gt;  regenerate and fail (exit 1) if it differs from path
    ///   --check-auth    execute every @permission root field and fail (exit 1) if any is
    ///                   authorised against a permission other than its own - see AuthorizationProbe
    ///
    /// The snapshot exists to make schema drift visible during the Hot Chocolate
    /// upgrade, where the risk is not compile errors but silent changes to the public
    /// schema - v13, for one, changes how consecutive uppercase letters are camel-cased,
    /// which renames fields such as cTAText and hCWId. An unchanged snapshot across a
    /// version bump is the proof that the upgrade left the API alone.
    /// </summary>
    internal static class Program
    {
        private static async Task<int> Main(string[] args)
        {
            var mode = args.Length > 0 ? args[0] : "--out";
            var path = args.Length > 1
                ? args[1]
                : Path.Combine(AppContext.BaseDirectory, "schema.graphql");

            ServiceProvider provider;
            IRequestExecutor executor;
            string sdl;
            try
            {
                (provider, executor) = await BuildExecutorAsync();
                sdl = Normalise(executor.Schema.ToString());
            }
            catch (Exception ex)
            {
                Console.Error.WriteLine($"Failed to build the schema: {ex.Message}");
                Console.Error.WriteLine(ex);
                return 2;
            }

            await using var _ = provider;

            switch (mode)
            {
                case "--check-auth":
                    return await AuthorizationProbe.RunAsync(executor, provider);

                case "--out":
                    Directory.CreateDirectory(Path.GetDirectoryName(Path.GetFullPath(path))!);
                    await File.WriteAllTextAsync(path, sdl);
                    Console.WriteLine($"Wrote {CountTypes(sdl)} types to {path}");
                    return 0;

                case "--check":
                    if (!File.Exists(path))
                    {
                        Console.Error.WriteLine($"No snapshot at {path}. Create one with --out first.");
                        return 2;
                    }

                    var expected = Normalise(await File.ReadAllTextAsync(path));
                    if (expected == sdl)
                    {
                        Console.WriteLine($"Schema matches {path} ({CountTypes(sdl)} types).");
                        return 0;
                    }

                    Report(expected, sdl, path);
                    return 1;

                default:
                    Console.Error.WriteLine($"Unknown mode '{mode}'. Use --out, --check or --check-auth.");
                    return 2;
            }
        }

        private static async Task<(ServiceProvider, IRequestExecutor)> BuildExecutorAsync()
        {
            // GraphServiceRegistration scans AppDomain.CurrentDomain.GetAssemblies() for
            // [ExtendObjectType] types. Assemblies load lazily, so every assembly holding type
            // extensions must be loaded before the schema is built, or its types silently drop
            // out of the snapshot with no error. The running API loads them as a side effect of
            // its service registrations; here nothing else touches them.
            _ = typeof(EcdLink.Api.CoreApi.GraphApi.Queries.UserQueryTypeExtension).Assembly;
            _ = typeof(ECDLink.ContentManagement.GraphQL.Extensions.ContentTypeQueryExtension).Assembly;

            var services = new ServiceCollection();
            services.AddLogging();
            services.AddSingleton<IDynamicTypeDefinitionService, PlaceholderContentTypes>();
            services.AddSingleton<ISystemSettingsService, PlaceholderSystemSettings>();
            AuthorizationProbe.Register(services);

            // From v14 Hot Chocolate infers what is a service purely from the DI container:
            // RegisterService and RegisterDbContext were removed, so there is no longer a way to
            // mark a resolver parameter as a service explicitly. Anything it cannot find in the
            // container it treats as a GraphQL argument - an unregistered IGenericRepositoryFactory
            // would put a repositoryFactory argument on every generated query field. The running
            // API registers all of these; here they only need to be recognised, never resolved,
            // so a throwing factory is enough. They are the ones the Synchronized registrations
            // used to list.
            foreach (var serviceType in new[]
            {
                typeof(AuthenticationDbContext),
                typeof(IDbContextFactory<AuthenticationDbContext>),
                typeof(HierarchyEngine),
                typeof(ApplicationUserManager),
                typeof(IGenericRepositoryFactory),
            })
            {
                services.AddSingleton(serviceType, _ => throw new NotSupportedException(
                    $"{serviceType.Name} is registered so the schema builder recognises it as a "
                    + "service; the snapshot never resolves it."));
            }

            GraphStartup.ConfigureGraphQlServices(services, isDevelopment: false);

            var provider = services.BuildServiceProvider();
            var executor = await provider
                .GetRequiredService<IRequestExecutorProvider>()
                .GetExecutorAsync();

            return (provider, executor);
        }

        /// <summary>Trailing whitespace and line endings vary by platform; the schema does not.</summary>
        private static string Normalise(string sdl)
        {
            var lines = sdl.Replace("\r\n", "\n").Split('\n').Select(l => l.TrimEnd());
            return string.Join("\n", lines).Trim() + "\n";
        }

        private static int CountTypes(string sdl) => sdl
            .Split('\n')
            .Count(l => l.StartsWith("type ") || l.StartsWith("input ") || l.StartsWith("enum ")
                     || l.StartsWith("interface ") || l.StartsWith("union ") || l.StartsWith("scalar "));

        /// <summary>
        /// Reports differences as removed and added lines rather than by position: a single
        /// inserted field shifts every following line, so a positional comparison reports the
        /// whole file as changed and buries the actual change. Counts are compared as multisets,
        /// so a line appearing twice as often shows up. A rename appears as a matching pair, one
        /// on each side - which is exactly what a naming-convention regression looks like.
        /// </summary>
        private static void Report(string expected, string actual, string path)
        {
            Console.Error.WriteLine($"Schema differs from {path}.");
            Console.Error.WriteLine($"  snapshot: {expected.Split('\n').Length} lines, {CountTypes(expected)} types");
            Console.Error.WriteLine($"  current:  {actual.Split('\n').Length} lines, {CountTypes(actual)} types");

            var removed = Surplus(expected, actual);
            var added = Surplus(actual, expected);

            Write("Only in the snapshot (removed)", removed, '-');
            Write("Only in the current schema (added)", added, '+');

            Console.Error.WriteLine();
            Console.Error.WriteLine("If the change is intended, regenerate with --out and commit the result.");
            Console.Error.WriteLine("If it is not, something has changed the public schema - read the lines above first.");
        }

        /// <summary>Lines occurring more often in <paramref name="a"/> than in <paramref name="b"/>.</summary>
        private static List<string> Surplus(string a, string b)
        {
            var counts = new Dictionary<string, int>();
            foreach (var line in b.Split('\n'))
            {
                counts.TryGetValue(line, out var n);
                counts[line] = n + 1;
            }

            var surplus = new List<string>();
            foreach (var line in a.Split('\n'))
            {
                if (counts.TryGetValue(line, out var n) && n > 0)
                {
                    counts[line] = n - 1;
                    continue;
                }

                // Braces and blank lines carry no meaning without position; they only ever differ
                // because something else did, and listing them hides the real change.
                var trimmed = line.Trim();
                if (trimmed.Length == 0 || trimmed == "}" || trimmed == "{") continue;

                surplus.Add(line);
            }

            return surplus;
        }

        private static void Write(string heading, List<string> lines, char marker)
        {
            if (lines.Count == 0) return;

            Console.Error.WriteLine();
            Console.Error.WriteLine($"  {heading}: {lines.Count}");
            foreach (var line in lines.Take(40)) Console.Error.WriteLine($"    {marker} {line.Trim()}");
            if (lines.Count > 40) Console.Error.WriteLine($"    ... and {lines.Count - 40} more");
        }
    }
}
