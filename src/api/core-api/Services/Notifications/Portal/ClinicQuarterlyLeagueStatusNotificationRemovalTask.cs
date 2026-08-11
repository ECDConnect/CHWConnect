using ECDLink.Abstractrions.Constants;
using ECDLink.Core.Services.Interfaces;
using HotChocolate;
using System;
using System.Threading.Tasks;

namespace EcdLink.Api.CoreApi.Services
{
    public class ClinicQuarterlyLeagueStatusNotificationRemovalTask : INotificationTask
    {
        private readonly INotificationService _notificationService;

        public ClinicQuarterlyLeagueStatusNotificationRemovalTask(
            [Service] INotificationService notificationService)
        {
            _notificationService = notificationService;
            
        }

        public bool ShouldRunToday()
        {
            return
                (DateTime.Now.Month == 4 && DateTime.Now.Day == 7) ||
                (DateTime.Now.Month == 7 && DateTime.Now.Day == 7) ||
                (DateTime.Now.Month == 10 && DateTime.Now.Day == 7) ||
                (DateTime.Now.Month == 12 && DateTime.Now.Day == 7);
        }

        public async Task SendNotifications()
        {
            // Remove gold notifications for previous month
            await _notificationService.DeleteAllNotificationsForTemplateAndDate(TemplateTypeConstants.GGPortalClinicGoldTierPointsTeam, DateTime.Now.AddMonths(-1));

            // Remove silver notifications for previous month
            await _notificationService.DeleteAllNotificationsForTemplateAndDate(TemplateTypeConstants.GGPortalClinicSilverTierPointsTeam, DateTime.Now.AddMonths(-1));

            // Remove bronze notifications for previous month
            await _notificationService.DeleteAllNotificationsForTemplateAndDate(TemplateTypeConstants.GGPortalClinicBronzeTierPointsTeam, DateTime.Now.AddMonths(-1));

        }
    }
}
