using ECDLink.Abstractrions.Constants;
using ECDLink.Core.Services.Interfaces;
using ECDLink.DataAccessLayer.Entities.Clinics;
using ECDLink.DataAccessLayer.Entities.PointsEngine;
using ECDLink.DataAccessLayer.Entities.Users;
using ECDLink.DataAccessLayer.Hierarchy;
using ECDLink.DataAccessLayer.Repositories.Factories;
using ECDLink.DataAccessLayer.Repositories.Generic.Base;
using HotChocolate;
using System;
using System.Threading.Tasks;

namespace EcdLink.Api.CoreApi.Services.Notifications.Portal
{
    public class CHWMonthlyMissingPointsNotificationRemovalTask : INotificationTask
    {
        private readonly INotificationService _notificationService;

        private IGenericRepository<PointsUserSummary, Guid> _pointsUserSummaryRepo;
        private IGenericRepository<Clinic, Guid> _clinicRepo;
        private IGenericRepository<HealthCareWorker, Guid> _healthCareWorkerRepo;

        public CHWMonthlyMissingPointsNotificationRemovalTask(
            IGenericRepositoryFactory repositoryFactory,
            [Service] INotificationService notificationService,
            HierarchyEngine hierarchyEngine)
        {
            _notificationService = notificationService;
            var applicationUserId = hierarchyEngine.GetAdminUserId().GetValueOrDefault();

            _pointsUserSummaryRepo = repositoryFactory.CreateGenericRepository<PointsUserSummary>(userContext: applicationUserId);
            _clinicRepo = repositoryFactory.CreateGenericRepository<Clinic>(userContext: applicationUserId);
            _healthCareWorkerRepo = repositoryFactory.CreateGenericRepository<HealthCareWorker>(userContext: applicationUserId);
        }

        public bool ShouldRunToday()
        {
            // On the 25th of every month IF the CHW has earned zero points so far in the current month (ie from the 1st to the 25th).
            // Removal 7 days after the notification was triggered.
            if (DateTime.Now.Day < 5)
            {
                var startDate = new DateTime(DateTime.Now.Year, DateTime.Now.Month-1, 25);
                var startDatePlus7 = startDate.AddDays(7);

                return DateTime.Now.Date == startDatePlus7.Date;
            }
            return false;
        }

        public async Task SendNotifications()
        {

            await _notificationService.DeleteAllNotificationsForTemplateAndDate(TemplateTypeConstants.GGPortalCHWMissingMonthlyPoints, DateTime.Now.AddMonths(-1));
            
        }
    }
}
