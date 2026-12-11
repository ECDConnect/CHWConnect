using ECDLink.AutomatedJobs.Cron;
using ECDLink.Core.Services.Interfaces;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace ECDLink.AutomatedJobs.DailyRunners;

public class DailyNotificationRunner : CronJobService
{
    public DailyNotificationRunner(IServiceScopeFactory scopeFactory, CronJobConfig<DailyNotificationRunner> config, ILogger<DailyNotificationRunner> logger)
            : base(scopeFactory, config, logger)
    {
    }

    public override async Task DoWork(CancellationToken cancellationToken)
    {
        var notificationTasks = GetServices<INotificationTask>();

        // Run sequentially: all INotificationTask instances share the same scoped
        // AuthenticationDbContext, which is not thread-safe. Parallel Task.WhenAll
        // causes ObjectDisposedException / NpgsqlOperationInProgressException.
        foreach (var notificationTask in notificationTasks)
        {
            if (!notificationTask.ShouldRunToday())
            {
                continue;
            }

            var taskName = notificationTask.GetType().Name;
            _logger.Log(LogLevel.Information, "Running notification task: {TaskName}", taskName);

            try
            {
                await notificationTask.SendNotifications();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Notification task failed: {TaskName}", taskName);
            }
        }
    }
}
