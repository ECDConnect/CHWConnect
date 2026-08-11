using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect;
using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect.Input;
using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect.Portal;
using EcdLink.Api.CoreApi.Managers.Users.CHWConnect;
using ECDLink.Abstractrions.Constants;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.DataAccessLayer.Entities.Notifications;
using ECDLink.DataAccessLayer.Entities.Users;
using ECDLink.DataAccessLayer.Managers;
using ECDLink.DataAccessLayer.Repositories.Factories;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using ECDLink.Security.Extensions;
using ECDLink.Tenancy.Context;
using HotChocolate;
using HotChocolate.Types;
using Microsoft.AspNetCore.Http;
using System;
using System.Linq;
using System.Threading.Tasks;

namespace EcdLink.Api.CoreApi.GraphApi.Mutations.CHWConnect
{
    [ExtendObjectType(OperationTypeNames.Mutation)]
    public class HealthCareWorkerMutationExtension
    {
        [Permission(PermissionGroups.HEALTHCAREWORKER, GraphActionEnum.Create)]
        public PortalUserHCWModel AddHealthCareWorker(
            [Service] IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory,
            AddHealthCareWorkerInputModel input)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update health care worker data.");
            }

            var applicationUserId = contextAccessor.HttpContext.GetUser().Id;

            var healthCareWorker = new HealthCareWorker()
            {
                Id = input.UserId,
                IsActive = true,
                InsertedDate = DateTime.Now,
                UpdatedDate = DateTime.Now,
                UpdatedBy = applicationUserId.ToString(),
                UserId = input.UserId,
                ClinicId = input.ClinicId,
                ClickedVisitTab = false,
                ClickedProgressTab = false,
                ClickedReferralsTab = false,
                ClickedContactTab = false,
                ClickedDashboardClientsTab = false,
                ClickedDashboardClientsTabB = false,
                ClickedDashboardVisitsTab = false,
                ClickedDashboardHighlightsTab = false,
                IsNewAtClinic = true,
            };

            var healthCareWorkerRepo = repoFactory.CreateGenericRepository<HealthCareWorker>(userContext: applicationUserId);
            var newHealthCareWorker = healthCareWorkerRepo.Insert(healthCareWorker);

            return new PortalUserHCWModel(newHealthCareWorker);
        }

        [Permission(PermissionGroups.HEALTHCAREWORKER, GraphActionEnum.Update)]
        public PortalUserHCWModel UpdateHealthCareWorkerClinic(
            [Service] IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory,
            Guid userId,
            Guid clinicId)
        {
            var applicationUserId = contextAccessor.HttpContext.GetUser().Id;
            var healthCareWorkerRepo = repoFactory.CreateGenericRepository<HealthCareWorker>(userContext: applicationUserId);
            var healthCareWorkerToUpdate = healthCareWorkerRepo.GetByUserId(userId);

            healthCareWorkerToUpdate.ClinicId = clinicId;
            healthCareWorkerToUpdate.IsNewAtClinic = true;
            healthCareWorkerToUpdate.UpdatedDate = DateTime.Now;
            healthCareWorkerToUpdate.UpdatedBy = applicationUserId.ToString();

            var updatedHealthCareWorker = healthCareWorkerRepo.Update(healthCareWorkerToUpdate);
            return new PortalUserHCWModel(updatedHealthCareWorker);
        }

        [Permission(PermissionGroups.HEALTHCAREWORKER, GraphActionEnum.Update)]
        public async Task<PortalUserHCWModel> DeactivateHealthCareWorker(
            [Service] IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory,
            ApplicationUserManager userManager,
            [Service] HealthCareWorkerManager healthCareWorkerManager,
            Guid hcwId)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update health care worker data.");
            }

            var applicationUserId = contextAccessor.HttpContext.GetUser().Id;
            var hcwRepo = repoFactory.CreateRepository<HealthCareWorker>(userContext: applicationUserId);
            var hcw = hcwRepo.GetById(hcwId);
            if (hcw != null)
            {
                // Archive application user linked to this hcw
                var user = await userManager.FindByIdAsync(hcw.UserId);
                user.LockoutEnabled = true;
                user.LockoutEnd = DateTime.MaxValue;
                user.IsActive = false;
                user.UpdatedDate = DateTime.UtcNow;
                await userManager.UpdateAsync(user);

                // Archive hcw
                hcw.IsActive = false;
                hcw.UpdatedDate = DateTime.Now;
                hcw.UpdatedBy = applicationUserId.ToString();
                var updatedRecord = hcwRepo.Update(hcw);

                // Check notifications
                healthCareWorkerManager.OnRemoveCheckNotifications(hcwId);

                return new PortalUserHCWModel(updatedRecord);
            }

            return null;
        }

        [Permission(PermissionGroups.HEALTHCAREWORKER, GraphActionEnum.Update)]
        public HealthCareWorkerModel UpdateHealthCareWorker(
            [Service] IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory,
            string userId,
            UpdateHealthCareWorkerInputModel input)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update health care worker data.");
            }

            var applicationUserId = contextAccessor.HttpContext.GetUser().Id;
            var healthCareWorkerRepo = repoFactory.CreateGenericRepository<HealthCareWorker>(userContext: applicationUserId);
            var healthCareWorkerToUpdate = healthCareWorkerRepo.GetByUserId(userId);
            var shortenUrlEntityRepo = repoFactory.CreateGenericRepository<ShortenUrlEntity>(userContext: applicationUserId);

            if (input.IsRegistered)
            {
                healthCareWorkerToUpdate.IsRegistered = input.IsRegistered;
            }

            if (input.LanguageId != null)
            {
                healthCareWorkerToUpdate.LanguageId = input.LanguageId;
            }

            var updatedHealthCareWorker = healthCareWorkerRepo.Update(healthCareWorkerToUpdate);

            var invitation = shortenUrlEntityRepo.GetAll()
                .Where(x =>
                    x.UserId.Value == healthCareWorkerToUpdate.UserId.Value
                    && x.MessageType == TemplateTypeConstants.Invitation
                    && x.IsActive
                    && x.Clicked == 0)
                .OrderByDescending(x => x.InsertedDate)
                .FirstOrDefault();

            return new HealthCareWorkerModel(updatedHealthCareWorker, invitation != null ? invitation.InsertedDate : null);

        }
                
        [Permission(PermissionGroups.HEALTHCAREWORKER, GraphActionEnum.Update)]
        public HealthCareWorkerModel UpdateHealthCareWorkerTabs(
            [Service] IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory,
            UpdateHealthCareWorkerTabsInputModel input,
            string userId)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update health care worker data.");
            }

            var applicationUserId = contextAccessor.HttpContext.GetUser().Id;
            var healthCareWorkerRepo = repoFactory.CreateGenericRepository<HealthCareWorker>(userContext: applicationUserId);
            var healthCareWorkerToUpdate = healthCareWorkerRepo.GetById(new Guid(userId));
            var shortenUrlEntityRepo = repoFactory.CreateGenericRepository<ShortenUrlEntity>(userContext: applicationUserId);

            if (input.ClickedVisitTab != null)
            {
                healthCareWorkerToUpdate.ClickedVisitTab = input.ClickedVisitTab.Value;
            }
            if (input.ClickedProgressTab != null)
            {
                healthCareWorkerToUpdate.ClickedProgressTab = input.ClickedProgressTab.Value;
            }
            if (input.ClickedReferralsTab != null)
            {
                healthCareWorkerToUpdate.ClickedReferralsTab = input.ClickedReferralsTab.Value;
            }
            if (input.ClickedContactTab != null)
            {
                healthCareWorkerToUpdate.ClickedContactTab = input.ClickedContactTab.Value;
            }
            if (input.ClickedDashboardClientsTab != null)
            {
                healthCareWorkerToUpdate.ClickedDashboardClientsTab = input.ClickedDashboardClientsTab.Value;
            }
            if (input.ClickedDashboardClientsTabB != null)
            {
                healthCareWorkerToUpdate.ClickedDashboardClientsTabB = input.ClickedDashboardClientsTabB.Value;
            }
            if (input.ClickedDashboardVisitsTab != null)
            {
                healthCareWorkerToUpdate.ClickedDashboardVisitsTab = input.ClickedDashboardVisitsTab.Value;
            }
            if (input.ClickedDashboardHighlightsTab != null)
            {
                healthCareWorkerToUpdate.ClickedDashboardHighlightsTab = input.ClickedDashboardHighlightsTab.Value;
            }

            var updatedHealthCareWorker = healthCareWorkerRepo.Update(healthCareWorkerToUpdate);

            var invitation = shortenUrlEntityRepo.GetAll()
                .Where(x =>
                    x.UserId.Value == healthCareWorkerToUpdate.UserId.Value
                    && x.MessageType == TemplateTypeConstants.Invitation
                    && x.IsActive
                    && x.Clicked == 0)
                .OrderByDescending(x => x.InsertedDate)
                .FirstOrDefault();

            return new HealthCareWorkerModel(updatedHealthCareWorker, invitation != null ? invitation.InsertedDate : null);

        }

        [Permission(PermissionGroups.HEALTHCAREWORKER, GraphActionEnum.Update)]
        public HealthCareWorkerModel UpdateHealthCareWorkerWelcomeMessage(
            [Service] IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory,
            Guid healthcareWorkerId,
            string welcomeMessage,
            bool shareContactInfo)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update health care worker data.");
            }
            
            var applicationUserId = contextAccessor.HttpContext.GetUser().Id;
            var healthCareWorkerRepo = repoFactory.CreateGenericRepository<HealthCareWorker>(userContext: applicationUserId);
            var healthCareWorkerToUpdate = healthCareWorkerRepo.GetById(healthcareWorkerId);
            var shortenUrlEntityRepo = repoFactory.CreateGenericRepository<ShortenUrlEntity>(userContext: applicationUserId);

            if (healthCareWorkerToUpdate == null)
            {
                throw new ArgumentException("Invalid healthCareWorkerId, HCW not found");
            }

            healthCareWorkerToUpdate.WelcomeMessage = welcomeMessage;
            healthCareWorkerToUpdate.IsNewAtClinic = false;
            healthCareWorkerToUpdate.ShareContactInfo = shareContactInfo;

            var updatedHealthCareWorker = healthCareWorkerRepo.Update(healthCareWorkerToUpdate);

            var invitation = shortenUrlEntityRepo.GetAll()
                .Where(x =>
                    x.UserId.Value == healthCareWorkerToUpdate.UserId.Value
                    && x.MessageType == TemplateTypeConstants.Invitation
                    && x.IsActive
                    && x.Clicked == 0)
                .OrderByDescending(x => x.InsertedDate)
                .FirstOrDefault();

            return new HealthCareWorkerModel(updatedHealthCareWorker, invitation != null ? invitation.InsertedDate : null);
        }
    }
}
