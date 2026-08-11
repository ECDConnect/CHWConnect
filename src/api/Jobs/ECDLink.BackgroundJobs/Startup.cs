using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using System;

using Hangfire;
using Hangfire.Dashboard;
using Hangfire.PostgreSql;

using ECDLink.BackgroundJobs.Filters;

namespace ECDLink.BackgroundJobs
{
    public static class BackgroundJobsStartup
    {
        public static DashboardOptions DashboardOptions(IServiceProvider serviceProvider, IConfiguration configuration)
        {
            const string DashboardTitle = "Background Jobs Dashboard";

            return new DashboardOptions()
            {
                DashboardTitle = DashboardTitle,
                DisplayStorageConnectionString = false,
                //IsReadOnlyFunc                 = (DashboardContext context) => true,
                DarkModeEnabled = true,
                Authorization = new[]
                {
                    // pull creds from config or environment in real life!
                    new BasicAuthAuthorizationFilter(
                        realm:    DashboardTitle,
                        username: configuration.GetSection("BackgroundJobs")["DashboardUserName"],
                        password: configuration.GetSection("BackgroundJobs")["DashboardPassword"]
                    )
                }
            };
        }

        public static void BackgroundJobsServices(IServiceCollection services, IConfiguration configuration)
        {
            var workerCount = 1;
            if (int.TryParse(configuration.GetSection("BackgroundJobs")["WorkerCount"], out int parsedWorkerCount))
            {
                workerCount = parsedWorkerCount;
            }

            services.AddHangfire(hangfireConfig =>
            {
                hangfireConfig.SetDataCompatibilityLevel(CompatibilityLevel.Version_180);
                hangfireConfig.UseSimpleAssemblyNameTypeSerializer();
                hangfireConfig.UseRecommendedSerializerSettings();
                hangfireConfig.UseSerializerSettings(new Newtonsoft.Json.JsonSerializerSettings()
                {
                    ReferenceLoopHandling = Newtonsoft.Json.ReferenceLoopHandling.Ignore
                });
                hangfireConfig.UsePostgreSqlStorage(c => c.UseNpgsqlConnection(configuration.GetSection("BackgroundJobs")["ConnectionString"]), new PostgreSqlStorageOptions
                {
                    PrepareSchemaIfNecessary = true,
                    // QueuePollInterval = TimeSpan.FromSeconds(1),
                    // InvisibilityTimeout = TimeSpan.FromMinutes(30),
                    // DistributedLockTimeout = TimeSpan.FromMinutes(1)     
                });
            });

            // Hangfire Server
            if (workerCount > 0)
            {
                services.AddHangfireServer(options =>
                    options.WorkerCount = workerCount
                );
            }
        }

        public static void AddBackgroundJobsConfiguration(IApplicationBuilder app, IServiceProvider serviceProvider, IConfiguration configuration)
        {
            app.UseHangfireDashboard("/dashboard/backgroundjobs", DashboardOptions(serviceProvider, configuration));
        }
    }
}
