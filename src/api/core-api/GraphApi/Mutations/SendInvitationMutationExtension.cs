using EcdLink.Api.CoreApi.GraphApi.Models;
using EcdLink.Api.CoreApi.Managers.Notifications;
using EcdLink.Api.CoreApi.Security.Managers.TokenAccess;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.DataAccessLayer.Managers;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using ECDLink.Security.Extensions;
using ECDLink.Security.Managers;
using HotChocolate;
using HotChocolate.Types;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace EcdLink.Api.CoreApi.GraphApi.Mutations
{
    [ExtendObjectType(OperationTypeNames.Mutation)]
    public class SendInvitationMutationExtension
    {
        [Permission(PermissionGroups.NOTIFICATION, GraphActionEnum.Create)]
        public async Task<bool> SendInviteToApplication(
          [Service] IHttpContextAccessor contextAccessor,
          [Service] ITokenManager<ApplicationUser, InvitationTokenManager> invitationManager,
          [Service] InvitationNotificationManager notificationManager,
          [Service] ApplicationUserManager userManager,
          string userId,
          bool inviteToPortal = false)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to send nofitication data.");
            }
            
            var userToInvite = await userManager.FindByIdAsync(userId);
            if (userToInvite is default(ApplicationUser))
            {
                return false;
            }

            var token = await invitationManager.GenerateTokenAsync(userToInvite);
            if (string.IsNullOrWhiteSpace(token))
            {
                return false;
            }

            if (inviteToPortal)
            {
                var userIsAdmin = await userManager.IsInRoleAsync(userToInvite, Roles.ADMINISTRATOR);
                var userIsTL = await userManager.IsInRoleAsync(userToInvite, RolesGG.TEAM_LEAD);
                if (userIsAdmin)
                {
                    await notificationManager.SendAdminInvitationAsync(userToInvite, token);
                } 
                else if (userIsTL)
                {
                    await notificationManager.SendTeamLeadInvitationAsync(userToInvite, token);
                }
            } else
            {
                await notificationManager.SendInvitationAsync(userToInvite, token);
            }
            return true;
        }

        [Permission(PermissionGroups.NOTIFICATION, GraphActionEnum.Create)]
        public async Task<BulkInvitationResult> SendBulkInviteToPortal(
            [Service] IHttpContextAccessor contextAccessor,
            [Service] ITokenManager<ApplicationUser, InvitationTokenManager> invitationManager,
            [Service] InvitationNotificationManager notificationManager,
            [Service] ApplicationUserManager userManager,
            IEnumerable<string> userIds)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to send nofitication data.");
            }
            // Create result
            var result = new BulkInvitationResult() { Failed = new List<string>(), Success = new List<string>() };

            foreach (var userId in userIds)
            {
                try
                {
                    var userToInvite = await userManager.FindByIdAsync(userId);
                    if (userToInvite == null)
                    {
                        result.Failed.Add(userId);
                        continue;
                    }

                    var token = await invitationManager.GenerateTokenAsync(userToInvite);
                    if (string.IsNullOrWhiteSpace(token))
                    {
                        result.Failed.Add(userToInvite.Id.ToString());
                        continue;
                    }

                    var userIsAdmin = await userManager.IsInRoleAsync(userToInvite, Roles.ADMINISTRATOR);
                    var userIsTL = await userManager.IsInRoleAsync(userToInvite, RolesGG.TEAM_LEAD);
                    var userIsHCW = await userManager.IsInRoleAsync(userToInvite, RolesGG.HEALTH_CARE_WORKER);
                    if (userIsAdmin)
                    {
                        await notificationManager.SendAdminInvitationAsync(userToInvite, token);
                    }
                    else if (userIsTL)
                    {
                        await notificationManager.SendTeamLeadInvitationAsync(userToInvite, token);
                    }
                    else if (userIsHCW)
                    {
                        await notificationManager.SendInvitationAsync(userToInvite, token);
                    }
                    else
                    {
                        await notificationManager.SendInvitationAsync(userToInvite, token);
                    }

                    result.Success.Add(userToInvite.Id.ToString());
                }
                catch (Exception)
                {
                    result.Failed.Add(userId);
                }
            }

            return result;
        }
    }
}
