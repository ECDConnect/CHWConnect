using System.Security.Claims;
using System.Text;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security.JwtSecurity.Managers;
using ECDLink.Security.Managers;
using HotChocolate.Execution;
using HotChocolate.Language;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;

namespace ECDLink.SchemaSnapshot
{
    /// <summary>
    /// Checks that @permission is enforced against the permission of the field actually being
    /// executed.
    ///
    /// The schema gates cannot see this. When ecdconnect moved to Hot Chocolate 13, the
    /// authorization middleware ended up bound to one directive for its whole lifetime, so every
    /// field was authorised against some other field's permission - granting access wrongly as
    /// well as denying it - while the SDL stayed byte-identical and every gate stayed green.
    ///
    /// This executes every root query and mutation field that carries @permission, in process
    /// and without a database. IAuthorizationManager is replaced by a recorder that allows the
    /// first n-1 checks and denies the nth, where n is the number of @permission applications on
    /// that field - so every directive gets checked, and the resolver never runs. The permissions
    /// checked at runtime must then equal, in order, the ones the schema declares on that field.
    /// The schema is the expectation, so there is no baseline to maintain.
    ///
    /// Nested fields with @permission are not reached, since their parents would have to resolve
    /// against a database; they share the same middleware, so a binding fault would show up on
    /// the root fields as well.
    /// </summary>
    internal static class AuthorizationProbe
    {
        private const string PermissionDirective = "permission";

        public static void Register(IServiceCollection services)
        {
            services.AddSingleton<RecordingAuthorizationManager>();
            services.AddSingleton<IAuthorizationManager>(sp => sp.GetRequiredService<RecordingAuthorizationManager>());
            services.AddSingleton<IClaimsManager, AuthenticatedClaimsManager>();
            // PermissionMiddleware takes one by constructor but never calls it.
            services.AddSingleton(sp => new JwtTokenManager(null, sp.GetRequiredService<IClaimsManager>(), null, null));
        }

        public static async Task<int> RunAsync(IRequestExecutor executor, IServiceProvider services)
        {
            var recorder = services.GetRequiredService<RecordingAuthorizationManager>();
            var document = Utf8GraphQLParser.Parse(executor.Schema.ToString());
            var types = document.Definitions.OfType<INamedSyntaxNode>().ToDictionary(t => t.Name.Value);

            var probed = 0;
            var unprotected = 0;
            var open = 0;
            var failures = new List<string>();
            var skipped = new List<string>();

            foreach (var (rootName, operation) in new[] { ("Query", "query"), ("Mutation", "mutation") })
            {
                if (!types.TryGetValue(rootName, out var root) || root is not ObjectTypeDefinitionNode rootType)
                {
                    continue;
                }

                foreach (var field in rootType.Fields)
                {
                    var declared = field.Directives.Where(d => d.Name.Value == PermissionDirective).ToList();

                    // objectType "*" marks a field as open: the middleware lets it through without
                    // consulting IAuthorizationManager, so it contributes no check. A field that is
                    // only open is not executed at all - nothing would stop its resolver running.
                    var expected = declared.Where(d => !IsOpen(d)).Select(ExpectedPermission).ToList();

                    if (declared.Count == 0)
                    {
                        unprotected++;
                        continue;
                    }

                    if (expected.Count == 0)
                    {
                        open++;
                        continue;
                    }

                    var query = BuildOperation(operation, field, types, out var skipReason);
                    if (query is null)
                    {
                        skipped.Add($"{rootName}.{field.Name.Value}: {skipReason}");
                        continue;
                    }

                    recorder.Reset(allow: expected.Count - 1);
                    var result = await executor.ExecuteAsync(OperationRequestBuilder.New()
                        .SetDocument(query)
                        .SetGlobalState("SchemaSnapshot.AuthorizationProbe", true)
                        .Build());
                    probed++;

                    if (!recorder.Checked.SequenceEqual(expected))
                    {
                        var errors = result is OperationResult q && q.Errors is { Count: > 0 }
                            ? $" - {q.Errors[0].Message}"
                            : string.Empty;
                        failures.Add($"{rootName}.{field.Name.Value}: declares [{string.Join(", ", expected)}]"
                            + $" but checked [{string.Join(", ", recorder.Checked)}]{errors}");
                    }
                }
            }

            Console.WriteLine($"Authorization probe: {probed} root fields with @permission executed, "
                + $"{failures.Count} checked the wrong permission(s). Not executed: {open} open (objectType \"*\"), "
                + $"{unprotected} without @permission.");

            if (skipped.Count > 0)
            {
                Console.WriteLine($"  {skipped.Count} skipped - no literal can be written for a required argument:");
                foreach (var s in skipped) Console.WriteLine($"    {s}");
            }

            if (failures.Count == 0)
            {
                return 0;
            }

            Console.Error.WriteLine();
            Console.Error.WriteLine("Fields authorised against a permission other than their own:");
            foreach (var f in failures.Take(40)) Console.Error.WriteLine($"  {f}");
            if (failures.Count > 40) Console.Error.WriteLine($"  ... and {failures.Count - 40} more");
            return 1;
        }

        private static string Arg(DirectiveNode directive, string name) =>
            directive.Arguments.FirstOrDefault(a => a.Name.Value == name)?.Value switch
            {
                StringValueNode s => s.Value,
                EnumValueNode e => e.Value,
                _ => null,
            };

        private static bool IsOpen(DirectiveNode directive) => Arg(directive, "objectType") == "*";

        // Computed by the same code the middleware uses, from the arguments in the schema.
        private static string ExpectedPermission(DirectiveNode directive) => new PermissionDirective
        {
            ObjectType = Arg(directive, "objectType"),
            MethodType = Enum.Parse<GraphActionEnum>(Arg(directive, "methodType"), ignoreCase: true),
        }.GetPermissionAction();

        /// <summary>
        /// One operation selecting just this field, with a placeholder literal for every required
        /// argument. Optional arguments are left out. Values only need to coerce: the field is
        /// denied before its resolver can look at them.
        /// </summary>
        private static string BuildOperation(
            string operation, FieldDefinitionNode field, IReadOnlyDictionary<string, INamedSyntaxNode> types, out string skipReason)
        {
            skipReason = null;
            var args = new List<string>();

            foreach (var arg in field.Arguments.Where(a => a.Type is NonNullTypeNode && a.DefaultValue is null))
            {
                var literal = Literal(arg.Type, types, depth: 0);
                if (literal is null)
                {
                    skipReason = $"argument {arg.Name.Value}: {arg.Type}";
                    return null;
                }

                args.Add($"{arg.Name.Value}: {literal}");
            }

            var sb = new StringBuilder($"{operation} {{ {field.Name.Value}");
            if (args.Count > 0) sb.Append($"({string.Join(", ", args)})");
            if (types.TryGetValue(field.Type.NamedType().Name.Value, out var returned)
                && returned is ObjectTypeDefinitionNode or InterfaceTypeDefinitionNode or UnionTypeDefinitionNode)
            {
                sb.Append(" { __typename }");
            }

            return sb.Append(" }").ToString();
        }

        private static string Literal(ITypeNode type, IReadOnlyDictionary<string, INamedSyntaxNode> types, int depth)
        {
            if (depth > 8) return null;

            switch (type)
            {
                case NonNullTypeNode nonNull:
                    return Literal(nonNull.Type, types, depth);
                case ListTypeNode:
                    return "[]";
            }

            var name = type.NamedType().Name.Value;
            switch (name)
            {
                case "String": case "ID": case "Any": return "\"\"";
                case "Int": case "Long": case "Short": case "Byte": case "Float": case "Decimal": return "0";
                case "Boolean": return "false";
                case "UUID": return "\"00000000-0000-0000-0000-000000000000\"";
                case "DateTime": return "\"2020-01-01T00:00:00Z\"";
                case "Date": return "\"2020-01-01\"";
                case "TimeSpan": return "\"PT0S\"";
                case "URL": return "\"https://example.com\"";
            }

            if (!types.TryGetValue(name, out var definition)) return null;

            switch (definition)
            {
                case EnumTypeDefinitionNode e:
                    return e.Values.FirstOrDefault()?.Name.Value;

                case InputObjectTypeDefinitionNode input:
                    var fields = new List<string>();
                    foreach (var f in input.Fields.Where(f => f.Type is NonNullTypeNode && f.DefaultValue is null))
                    {
                        var value = Literal(f.Type, types, depth + 1);
                        if (value is null) return null;
                        fields.Add($"{f.Name.Value}: {value}");
                    }

                    return $"{{ {string.Join(", ", fields)} }}";

                default:
                    return null; // e.g. Upload, which has no literal form
            }
        }

        private sealed class RecordingAuthorizationManager : IAuthorizationManager
        {
            private int _allow;

            public List<string> Checked { get; } = new();

            public void Reset(int allow)
            {
                _allow = allow;
                Checked.Clear();
            }

            public bool HasPermission(string[] roles, string permission)
            {
                Checked.Add(permission);
                return Checked.Count <= _allow;
            }
        }

        /// <summary>Every request is authenticated, with one role, so authorization is always reached.</summary>
        private sealed class AuthenticatedClaimsManager : IClaimsManager
        {
            private static readonly ClaimsPrincipal Principal =
                new(new ClaimsIdentity(new[] { new Claim(ClaimTypes.Role, "probe") }, "probe"));

            public bool TryGetAuthenticatedPrincipal(IDictionary<string, object> context, out ClaimsPrincipal principal)
            {
                principal = Principal;
                return true;
            }

            public List<string> GetClaimRoles(ClaimsPrincipal principal) => new() { "probe" };

            public bool IsValidPrincipal(ClaimsPrincipal principal) => true;

            public T GetClaimUser<T>(ClaimsPrincipal principal) where T : IdentityUser<Guid> => throw new NotSupportedException();

            public ClaimsIdentity GenerateClaimsIdentity(string userName, params Claim[] claims) => throw new NotSupportedException();
        }
    }
}
