using ECDLink.EGraphQL.Authorization;
using ECDLink.EGraphQL.Interceptors;
using ECDLink.EGraphQL.Registration;
using ECDLink.EGraphQL.Registration.Modules;
using HotChocolate;
using HotChocolate.AspNetCore;
using HotChocolate.AspNetCore.Formatters;
using HotChocolate.Data;
using HotChocolate.Execution;
using HotChocolate.Types;
using HotChocolate.Types.Descriptors;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using System;

namespace ECDLink.EGraphQL
{
    public static class GraphStartup
    {
        public static void ConfigureGraphQlServices(IServiceCollection services, bool isDevelopment)
        {
            const int maxRequestSize = 128 * 1024 * 1024;

            var contentReloader = new DynamicContentReload();

            services.AddSingleton(contentReloader);
            services.AddHttpContextAccessor();

            var builder = services
              .AddGraphQLServer(maxAllowedRequestSize: maxRequestSize)
              // v13 adopts the GraphQL-over-HTTP spec by default, which returns non-2xx status
              // codes for validation and execution errors. Both clients assume the older always-200
              // behaviour: axios rejects non-2xx in the PWA before axios.helper.ts sees the response,
              // its services check status !== 200, and Apollo in the admin portal would report
              // GraphQL errors as network errors. On an offline-first app that would surface errors
              // as lost connectivity. Legacy keeps the v12 contract; adopting the spec belongs in
              // its own change, with the client work.
              // (v16 moved this from IServiceCollection onto the GraphQL builder.)
              .AddHttpResponseFormatter(new HttpResponseFormatterOptions
              {
                  HttpTransportVersion = HttpTransportVersion.Legacy,
              })
              // Keeps v12 field casing across Hot Chocolate majors - see LegacyNamingConventions.
              .AddConvention<INamingConventions, LegacyNamingConventions>()
              // v16 hands this factory the schema service provider, which does not contain
              // IHttpContextAccessor, ILogger<> or IWebHostEnvironment. The constructor uses
              // GetService, so it would get nulls and silently stop logging to Application
              // Insights and lose the development check (error details hidden in development too).
              // GetRootServiceProvider() is the application provider it was given up to v15.
              .AddErrorFilter<Diagnostic.ErrorFilter>(services => new Diagnostic.ErrorFilter(services.GetRootServiceProvider()))
              .ModifyOptions(o =>
              {
                  o.DefaultResolverStrategy = ExecutionStrategy.Serial;

                  // v14 removed RegisterService and RegisterDbContext, along with ServiceKind and
                  // DbContextKind, and changed the default to a fresh service scope per resolver
                  // and per DataLoader dispatch. Request scope keeps the v12/v13 semantics - one
                  // scope, and so one AuthenticationDbContext, shared by the whole request - which
                  // is what the Synchronized registrations used to give us. What it protects is
                  // the resolvers that take an AuthenticationDbContext directly ([Service]), where
                  // per-resolver scoping would stop change tracking spanning resolvers. It is safe
                  // because DefaultResolverStrategy is Serial: nothing executes concurrently, so
                  // sharing one context was never a race.
                  o.DefaultQueryDependencyInjectionScope = DependencyInjectionScope.Request;
                  o.DefaultMutationDependencyInjectionScope = DependencyInjectionScope.Request;
              })
              .ModifyRequestOptions(opt =>
              {
                  opt.IncludeExceptionDetails = isDevelopment;
                  opt.ExecutionTimeout = TimeSpan.FromMinutes(2);
              })
              .AddQueryType<Query>()
              .AddTypeModule(sp => new ContentTypeModule(contentReloader))
              .AddTypeModule(sp => new SettingsModule(contentReloader))
              .AddMutationType<Mutation>()
              .AddType<UploadType>()
              // Keeps v12-v15 DateTime output across Hot Chocolate majors. Must be a new instance
              // per schema build, or CMS reloads fail silently - see LegacyDateTime.
              .ConfigureSchema(b => b.AddType(LegacyDateTime.Create()))
              .AddDirectiveType<TokenAccessDirectiveType>()
              .AddDirectiveType<PermissionDirectiveType>()
              // v14 replaced the complexity analyser with cost analysis, enforcing by default. It
              // annotates fields and arguments with @cost weights and would start rejecting
              // operations that exceed its limits - a new runtime failure mode, first seen as
              // users unable to load a screen. The annotations stay; enforcement is off until it
              // can be turned on deliberately, with limits measured against the persisted
              // operations rather than guessed.
              .ModifyCostOptions(o => o.EnforceCostLimits = false)
              // v16 adds two more limits that are on by default and would reject or queue
              // legitimate traffic: at most 64 executions in flight (the rest wait, and the wait
              // counts against ExecutionTimeout), and at most 64 operations per filter argument
              // (error HC0117) - the admin portal builds its filters dynamically. Same reasoning
              // as cost enforcement above: off for the upgrade, a deliberate decision later.
              .ModifyServerOptions(o => o.MaxConcurrentExecutions = null)
              .AddProjections()
              .AddFiltering(c => c.AddDefaults().MaxAllowedFilterOperations(null))
              .AddSorting()
              // Replaces the obsolete AllowIntrospection(isDevelopment), with the polarity inverted.
              // Checked on 15.1.18 rather than assumed: for both values this refuses or allows
              // __schema and __type exactly as the old call did. Leaving it out entirely allows
              // introspection, so the argument matters.
              .DisableIntrospection(!isDevelopment)
              .UseExceptions()
              .UseTimeout()
              .UseDocumentCache()
              .UseReadPersistedOperation()
              .UseDocumentParser()
              .UseDocumentValidation()
              .UseOperationCache()
              .UseOperationCompiler()
              .UseOperationVariableCoercion()
              .UseOperationExecution()
              // v13's read-only variant is gone; v14 has one file-system storage implementing the
              // read/write IOperationDocumentStorage. Still read-only in practice: writes only come
              // from the automatic-persisted-operations middleware, which this pipeline does not use.
              .AddFileSystemOperationDocumentStorage(System.IO.Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "PersistedQueries"));


            builder = builder
                .AddAuthorization()
                .AddHttpRequestInterceptor<UserContextInterceptor>();

            GraphServiceRegistration.RegisterExtensions(builder);
        }

        public static void AddGraphConfiguration(IApplicationBuilder app, IWebHostEnvironment env)
        {
            var envEnableGraphQLPlayground = System.Environment.GetEnvironmentVariable("ENABLE_GRAPHQL_PLAYGROUND");
            bool enableGraphQLPlayground = env.IsDevelopment();
            if (!string.IsNullOrEmpty(envEnableGraphQLPlayground))
            {
                if (envEnableGraphQLPlayground == "1")
                    enableGraphQLPlayground = true;
                else if (envEnableGraphQLPlayground == "0")
                    enableGraphQLPlayground = false;
            }

            app.UseEndpoints(endpoints =>
             {
                endpoints.MapGraphQL()
                    .RequireRateLimiting("GraphQLPolicy")
                    .WithOptions(options => options.Tool.Enable = enableGraphQLPlayground);
             });
        }
    }
}
