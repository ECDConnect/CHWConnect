using EcdLink.Api.CoreApi.GraphApi.Models;
using EcdLink.Api.CoreApi.Managers.Notifications;
using EcdLink.Api.CoreApi.Security.Managers.TokenAccess;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.Core.Services.Interfaces;
using ECDLink.DataAccessLayer.Context;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.DataAccessLayer.Entities.Notifications;
using ECDLink.DataAccessLayer.Entities.Users;
using ECDLink.DataAccessLayer.Managers;
using ECDLink.DataAccessLayer.Repositories.Factories;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using ECDLink.Security.Extensions;
using ECDLink.Security.Managers;
using HotChocolate;
using HotChocolate.Types;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace EcdLink.Api.CoreApi.GraphApi.Mutations
{
    [ExtendObjectType(OperationTypeNames.Mutation)]
    public class NotificationMutationExtension
    {
        [Permission(PermissionGroups.NOTIFICATION, GraphActionEnum.Create)]
        public async Task<bool> SendNotificationToUser(
          [Service] ApplicationUserManager userManager,
          [Service] INotificationService notificationService,
          string userType,
          string templateType, string userId = null, DateTime? startDate = null, DateTime? endDate = null)
        {
            if (startDate == null)
                startDate = DateTime.Now.Date;
            if (userId != null)
            {
                var userToSend = await userManager.FindByIdAsync(userId);
                return await notificationService.SendNotificationAsync(userType, templateType, (DateTime)startDate, userToSend);
            }
            else
            {
                return await notificationService.SendNotificationAsync(userType, templateType, (DateTime)startDate);
            }
        }

        [Permission(PermissionGroups.NOTIFICATION, GraphActionEnum.Update)]
        public async Task<bool> DisableNotification([Service] INotificationService notificationService, string notificationId)
        {
            return await notificationService.DisableNotification(notificationId);
        }

        [Permission(PermissionGroups.NOTIFICATION, GraphActionEnum.Update)]
        public async Task<bool> MarkAsReadNotification([Service] INotificationService notificationService, string notificationId)
        {
            return await notificationService.MarkAsReadNotification(notificationId);
        }

        [Permission(PermissionGroups.NOTIFICATION, GraphActionEnum.Update)]
        public async Task<bool> ExpireNotification([Service] INotificationService notificationService, string notificationId)
        {
            return await notificationService.ExpireNotification(notificationId);
        }

        [Permission(PermissionGroups.NOTIFICATION, GraphActionEnum.Update)]
        public async Task<bool> ExpireNotificationsTypesForUser([Service] INotificationService notificationService, string userId, string templateType, string searchCriteria = null)
        {
            return await notificationService.ExpireNotificationsTypesForUser(userId, templateType, searchCriteria);
        }

        [Permission(PermissionGroups.NOTIFICATION, GraphActionEnum.Create)]
        public async Task<BulkInvitationResult> SendNotificationToUser(
          [Service] ITokenManager<ApplicationUser, InvitationTokenManager> invitationManager,
          [Service] InvitationNotificationManager notificationManager,
          [Service] ApplicationUserManager userManager,
          [Service] IHttpContextAccessor accessor,
          IEnumerable<string> userIds)
        {
            // Create result
            var result = new BulkInvitationResult() { Failed = userIds.ToList(), Success = new List<string>() };
            // Get current and other admins
            var currentUserId = accessor.HttpContext.GetUser().Id;
            var adminUsers = await userManager.GetUsersInRoleAsync(Roles.ADMINISTRATOR);
            var admins = adminUsers?.Select(u => u.Id);
            var guidUserIds = userIds.Select(x => Guid.Parse(x)).ToList();
            var invitedAdmins = adminUsers.Where(a => guidUserIds.Contains(a.Id));
            var currentUser = adminUsers.FirstOrDefault(u => u.Id == currentUserId);
            var currentUserIsAdmin = currentUser is not null;

            // Portal is for admins, so if there are no admins, no invitations can be sent
            // Only admins can send invitations to admins
            if (!currentUserIsAdmin || invitedAdmins?.Count() < 1)
                return result;

            // Add reqested users that aren't admins to failedInvitations
            result.Failed = userIds.Except(invitedAdmins.Select(a => a.Id.ToString())).ToList();

            foreach (var invitedAdmin in invitedAdmins)
            {
                try
                {
                    var token = await invitationManager.GenerateTokenAsync(invitedAdmin);

                    if (string.IsNullOrWhiteSpace(token))
                    {
                        result.Failed.Add(invitedAdmin.Id.ToString());
                        continue;
                    }
                    await notificationManager.SendAdminInvitationAsync(invitedAdmin, token);
                    result.Success.Add(invitedAdmin.Id.ToString());
                }
                catch
                {
                    result.Failed.Add(invitedAdmin.Id.ToString());
                }
            }

            return result;
        }

        [Permission(PermissionGroups.NOTIFICATION, GraphActionEnum.Create)]
        public async Task<bool> SaveBulkMessagesForAdmin(
            [Service] AuthenticationDbContext dbContext,
            [Service] IHttpContextAccessor contextAccessor,
            [Service] INotificationService notificationService,
            [Service] ApplicationUserManager userManager,
            IGenericRepositoryFactory repoFactory,
            MessageLogModel input)
        {
            var uId = contextAccessor.HttpContext.GetUser().Id;
            var teamLeadRepo = repoFactory.CreateGenericRepository<TeamLead>(userContext: uId);
            var hcwRepo = repoFactory.CreateGenericRepository<HealthCareWorker>(userContext: uId);
            var messageTemplateRepo = repoFactory.CreateGenericRepository<MessageTemplate>(userContext: uId);

            if (input.RoleIds.Count == 0)
            {
                return false;
            }

            List<Guid> userIds = new List<Guid>();
            List<Guid> messageUserIds = new List<Guid>();

            var isCHW = input.RoleIds.FindIndex(x => x == "chw") != -1;
            var isTeamLead = input.RoleIds.FindIndex(x => x == "team_lead") != -1;

            if (isCHW)
            {
                userIds.AddRange(hcwRepo.GetAll().Where(x => x.IsActive == true).Select(x => x.UserId.Value).Distinct().ToList());
            }
            if (isTeamLead)
            {
                userIds.AddRange(teamLeadRepo.GetAll().Where(x => x.IsActive == true).Select(x => x.UserId.Value).Distinct().ToList());
            }

            messageUserIds = userIds;            

            if (messageUserIds.Count > 0)
            {
                MessageTemplate template = messageTemplateRepo.GetAll().Where(x => x.Protocol == "push" && x.TemplateType == "generic-message" && x.IsActive).FirstOrDefault();
                List<TagsReplacements> replacements = new List<TagsReplacements>();

                if (input.IsEdit)
                {
                   await dbContext.MessageLogs.Where(x => input.MessageLogIds.Contains(x.Id)).ExecuteDeleteAsync();
                }
                //var timeItems = input.MessageTime.Split(":");
                //int hour = Int32.Parse(timeItems[0]);
                //int minutes = Int32.Parse(timeItems[1]);
                //var timeSpan = new TimeSpan(hour, minutes, 0);
                DateTime messageDate = input.MessageDate.ToLocalTime();
                foreach (var userId in messageUserIds)
                {
                    var userToSend = await userManager.FindByIdAsync(userId.ToString());
                    await notificationService.SendGenericMessage(userId.ToString(), input.ToGroups, input.Message, input.Subject, messageDate, template, null);
                }
            }
            return true;
                       
        }

    }
}
