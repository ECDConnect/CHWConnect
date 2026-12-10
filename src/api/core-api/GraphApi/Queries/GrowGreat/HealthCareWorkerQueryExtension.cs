using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect;
using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect.Portal;
using EcdLink.Api.CoreApi.Managers.Users.CHWConnect;
using EcdLink.Api.CoreApi.Managers.Visits;
using ECDLink.Abstractrions.Constants;
using ECDLink.Abstractrions.Files;
using ECDLink.Abstractrions.GraphQL.Attributes;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.Abstractrions.Services;
using ECDLink.Core.Services.Interfaces;
using ECDLink.Core.SystemSettings.SystemOptions;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.DataAccessLayer.Entities.Clinics;
using ECDLink.DataAccessLayer.Entities.Documents;
using ECDLink.DataAccessLayer.Entities.Notifications;
using ECDLink.DataAccessLayer.Entities.Users;
using ECDLink.DataAccessLayer.Helpers;
using ECDLink.DataAccessLayer.Managers;
using ECDLink.DataAccessLayer.Repositories.Factories;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using ECDLink.Security.Extensions;
using ECDLink.Tenancy.Context;
using ECDLink.UrlShortner.Managers;
using HotChocolate;
using HotChocolate.Data;
using HotChocolate.Types;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace EcdLink.Api.CoreApi.GraphApi.Queries.CHWConnect
{
    [ExtendObjectType(OperationTypeNames.Query)]
    public class HealthCareWorkerQueryExtension
    {
        [Permission(PermissionGroups.HEALTHCAREWORKER, GraphActionEnum.View)]
        [UseFiltering]
        [UseSorting]
        public List<PortalUsersHCWModel> GetAllHealthCareWorkers(
            [Service] HealthCareWorkerManager healthCareWorkerManager,
            CancellationToken cancellationToken, 
            PagedQueryInput pagingInput = null,
            string search = null,
            List<Guid> provinceSearch = null,
            List<string> clinicSearch = null,
            List<Guid> subDistrictSearch = null,
            List<string> visitSearch = null,
            List<string> connectUsageSearch = null,
            DateTime? insertedDateFrom = null,
            DateTime? insertedDateTo = null,
            bool? isActive = null)
        {
            if (cancellationToken.IsCancellationRequested)
            {
                return null;
            }

            var healthCareWorkers = healthCareWorkerManager.GetAllHealthCareWorkers(search, provinceSearch, subDistrictSearch, clinicSearch, visitSearch, connectUsageSearch, insertedDateFrom, insertedDateTo, isActive);

            // paging
            if (pagingInput == null || pagingInput.PageSize == null)
            {
                return healthCareWorkers;
            }

            return PaginationHelper.AddPaging(pagingInput?.RowOffset ?? 0, pagingInput?.PageSize ?? 10, healthCareWorkers.AsQueryable()).ToList();
        }
       
        [Permission(PermissionGroups.HEALTHCAREWORKER, GraphActionEnum.View)]
        public int GetCountHealthCareWorkers(
            [Service] HealthCareWorkerManager healthCareWorkerManager,
            string search = null,
            List<Guid> provinceSearch = null,
            List<string> clinicSearch = null,
            List<Guid> subDistrictSearch = null,
            List<string> visitSearch = null,
            List<string> connectUsageSearch = null,
            DateTime? insertedDateFrom = null,
            DateTime? insertedDateTo = null,
            bool? isActive = null)
        {
            // Delegates to the exact same filter pipeline as GetAllHealthCareWorkers (which is never
            // paged internally - paging is applied by the resolver above, after this) so the reported
            // total always matches what the paginated list can actually page through.
            return healthCareWorkerManager
                .GetAllHealthCareWorkers(search, provinceSearch, subDistrictSearch, clinicSearch, visitSearch, connectUsageSearch, insertedDateFrom, insertedDateTo, isActive)
                .Count;
        }

        // Used by portal - userId is valid here
        [Permission(PermissionGroups.HEALTHCAREWORKER, GraphActionEnum.View)]
        public HealthCareWorkerModel GetHealthCareWorkerByUserId(
            [Service] IHttpContextAccessor contextAccessor,
            [Service] ApplicationUserManager userManager,
            [Service] IConfiguration configuration,
            [Service] ShortUrlManager shortUrlManager,
            [Service] ISystemSetting<UrlShortnerOptions> urlShortnerOptions,
            IGenericRepositoryFactory repoFactory,
            Guid? userId=null)
        {
            if (contextAccessor?.HttpContext == null)
            {
                throw new ArgumentNullException(nameof(contextAccessor), "HttpContext is null");
            }

            if (!contextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to retrieve this data.");
            }

            var user = contextAccessor.HttpContext.GetUser();
            if (user == null)
            {
                throw new ArgumentNullException(nameof(user), "User is null");
            }

            if (userId == null)
            {
                userId = user.Id;
            }

            var uId = user.Id;

            var healthCareWorkerRepo = repoFactory.CreateGenericRepository<HealthCareWorker>(userContext: uId);
            var healthCareWorker = healthCareWorkerRepo.GetAll().Where(x => x.UserId == userId).OrderBy(x => x.Id).FirstOrDefault();
            var shortenUrlEntityRepo = repoFactory.CreateGenericRepository<ShortenUrlEntity>(userContext: uId);

            var invitation = shortenUrlEntityRepo.GetAll()
                .Where(x =>
                    x.UserId.Value == userId
                    && x.MessageType == TemplateTypeConstants.Invitation
                    && x.IsActive
                    && x.Clicked == 0)
                .OrderByDescending(x => x.InsertedDate)
                .FirstOrDefault();
 
            var healthCareWorkerModel = new HealthCareWorkerModel(healthCareWorker, invitation != null ? invitation.InsertedDate : null);

            // TESTING AID ONLY. Populated only when "Security:ExposeInvitationLinkForTesting" is
            // explicitly enabled for the environment; it defaults to false in appsettings.json, so an
            // environment has to opt in deliberately. This must never be enabled in Production - the
            // API logs a warning on startup wherever it is on, so a mistake is visible in the logs.
            // Deliberately NOT keyed off ASPNETCORE_ENVIRONMENT: that variable selects framework
            // behaviour (developer exception page, GraphQL playground) and environments such as
            // Staging legitimately run as "Production" while still needing this testing aid.
            if (configuration.GetValue<bool>("Security:ExposeInvitationLinkForTesting") && invitation != null)
            {
                // Same short link that was sent via SMS (see TemplateFilters.ShortenUrl / ShortUrlManager.GetUrlToken)
                // rather than the raw pre-shortened URL, so testers can use the identical link.
                healthCareWorkerModel.InvitationLink = $"{urlShortnerOptions.Value.RedirectUrl}/{shortUrlManager.GetUrlChunk(invitation.Id)}";
            }

            return healthCareWorkerModel;
        }

        // used by portal where data is fetched for a hcw user
        [Permission(PermissionGroups.HEALTHCAREWORKER, GraphActionEnum.View)]
        public HCWSummary GetHealthCareWorkerSummaryForPeriod(
            [Service] VisitManager visitManager,
            [Service] InfantManager infantManager,
            [Service] MotherManager motherManager,
            IGenericRepositoryFactory repoFactory,
            string userId,
            string healthCareWorkerId,
            DateTime? startDate = null,
            DateTime? endDate = null)
        {
            // Take given date or take now with 30 days back
            var _endDate = (endDate?.ToUniversalTime() ?? DateTime.Now).Date.AddDays(1).Subtract(TimeSpan.FromMicroseconds(1));
            DateTime _startDate = DateTime.Now;

            if (startDate >= endDate)
            {
                var a = _startDate;
                _startDate = _endDate.Date;
                _endDate = a;
            }
            else
                _startDate = (startDate?.ToUniversalTime().Date ?? DateTime.Now.Date.Subtract(TimeSpan.FromDays(30)));
            
            var healthCareWorkerRepo = repoFactory.CreateGenericRepository<HealthCareWorker>();
            Guid.TryParse(healthCareWorkerId, out Guid hcwId);
            var communityHealthWorker = healthCareWorkerRepo.GetById(hcwId);

            var healthCareWorkerUserId = communityHealthWorker == null ? Guid.Parse(userId) : communityHealthWorker.UserId.Value;

            //if (healthCareWorkerUserId is null)
            //    throw new GraphQLException("User does not exist.");

            HCWSummary summary = new HCWSummary();

            // TODO: its meant to be filtered to the current date range: , _startDate, _endDate);
            summary.TotalPregnantMoms = motherManager.GetTotalPregnantMothers(healthCareWorkerUserId, _startDate, _endDate);
            summary.TotalChildren = infantManager.GetTotalInfantCountForPeriod(healthCareWorkerUserId, _startDate, _endDate);

            summary.TotalClientsVisited = visitManager.GetTotalVisitsCompletedForPeriod(healthCareWorkerUserId.ToString(), null, _startDate, _endDate);

            // Mothers and Infants are folders.
            summary.TotalFoldersOpened = motherManager.GetTotalNewClientsForPeriod(healthCareWorkerUserId, _startDate, _endDate);
            summary.TotalVisitsMissed = visitManager.GetTotalVisitsMissedForPeriod(healthCareWorkerUserId.ToString(), Constants.GGSettings.client_child, _startDate, _endDate);

            var motherVisitsOverdue = visitManager.GetTotalVisitsOverdueForPeriod(healthCareWorkerUserId.ToString(), Constants.GGSettings.client_mother, _startDate, _endDate);
            var infantVisitsOverdue = visitManager.GetTotalVisitsOverdueForPeriod(healthCareWorkerUserId.ToString(), Constants.GGSettings.client_mother, _startDate, _endDate);
            summary.TotalVisitsOverdue = motherVisitsOverdue + infantVisitsOverdue;

            summary.TotalPregnantMomsWithUrgentIssues = visitManager.GetTotalPregnantMothersWithUrgentIssues(healthCareWorkerUserId.ToString(), _startDate, _endDate);
            summary.TotalCaregiversAndChildrenWithUrgentIssues = visitManager.GetTotalCaregiversAndChildrenWithUrgentIssues(healthCareWorkerUserId.ToString(), _startDate, _endDate);

            summary.TotalPregnantMomsWithIssues = visitManager.GetTotalPregnantMothersWithIssues(healthCareWorkerUserId.ToString(), _startDate, _endDate);
            summary.TotalCaregiversAndChildrenWithIssues = visitManager.GetTotalCaregiversAndChildrenWithIssues(healthCareWorkerUserId.ToString(), _startDate, _endDate); ;

            summary.TotalPregnantMomsWithNoIssues = visitManager.GetTotalPregnantMothersWithNoIssues(healthCareWorkerUserId.ToString(), _startDate, _endDate);
            summary.TotalChildrenWithNoIssues = visitManager.GetTotalCaregiversAndChildrenWithNoIssues(healthCareWorkerUserId.ToString(), _startDate, _endDate); ;

            return summary;
        }

        [Permission(PermissionGroups.HEALTHCAREWORKER, GraphActionEnum.View)]
        public List<Caregiver> GetAllCaregiversForHCW(
            [Service] IHttpContextAccessor contextAccessor,
            [Service] CaregiverManager caregiverManager,
            [Service] InfantManager infantManager,
            [Service] MotherManager motherManager,
            int recordsPerPage = Constants.GGSettings.recordsPerPage,
            int pageNumber = Constants.GGSettings.pageNumber)
        {
            var userId = contextAccessor.HttpContext.GetUser().Id;
            List<Caregiver> caregivers = caregiverManager.GetAllCaregiversForHCW(userId, recordsPerPage, pageNumber);

            foreach (var caregiver in caregivers)
            {
                caregiver.Infants = infantManager.GetAllInfantsForCaregiver(caregiver.Id);
                caregiver.Mother = motherManager.GetMotherForCaregiver(caregiver.Id);
            }

            return caregivers;
        }

        [Permission(PermissionGroups.HEALTHCAREWORKER, GraphActionEnum.View)]
        public List<Document> GetDocumentsForHCW(
            [Service] IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory,
            DateTime? latestDocDate)
        {
            var uId = contextAccessor.HttpContext.GetUser().Id;
            var documentRepo = repoFactory.CreateGenericRepository<Document>(userContext: uId);
            var userId = uId;

            var query = documentRepo
                .GetAll()
                .Where(x =>
                    x.IsActive &&
                    (x.CreatedUserId == userId || x.UpdatedBy == userId.ToString())
                );

            if (latestDocDate.HasValue)
            {
                query = query.Where(x => x.InsertedDate >= latestDocDate.Value);
            }

            return query
                .OrderBy(x => x.InsertedDate)
                .ToList();
        }

        [Permission(PermissionGroups.HEALTHCAREWORKER, GraphActionEnum.View)]
        public async Task<FileModel> HealthCareWorkerTemplateGenerator(
          [Service] IFileGenerationService fileService,
          [Service] IHttpContextAccessor contextAccessor,
          IGenericRepositoryFactory repoFactory)
        {
            var user = contextAccessor.HttpContext.GetUser();
            var uId = user.Id;

            var fieldDefinitionList = new List<List<string>>
            {
                new List<string>{"Column", "Type Description"},
                new List<string>{"Type of identification", "Text, (Must be: 'id' or 'passport')"},
                new List<string>{"ID number", "Number, (required if type of identification is 'id'; must be 13 digits)"},
                new List<string>{"Passport", "Text, (required if type of identification is 'passport')"},
                new List<string>{"First name", "Text, (required)"},
                new List<string>{"Surname", "Text, (required)"},
                new List<string>{"Cellphone number", "Number, (required, 10 digits)"},
                new List<string>{"Clinic ID", "Clinic's ID, (required)" }
            };
            var fieldDefinitionSheet = $"Field Definition";

            var templateHeaders = new List<List<string>>
            {
                new List<string>{
                    "Type of identification",
                    "ID number",
                    "Passport",
                    "First name",
                    "Surname",
                    "Cellphone number",
                    "Clinic ID"
                }
            };
            // Excel worksheet names are capped at 31 characters.
            var templateHeaderSheet = $"Community Health Worker";

            var clinicNameSheet = $"Clinic Names";
            var clinicRepo = repoFactory.CreateGenericRepository<Clinic>(userContext: uId);
            var clinicNames = await clinicRepo.GetAll().Where(c => c.IsActive).Select(c => new List<string> { c.Name, c.Id.ToString(), "" }).ToListAsync();

            var fileName = $"Community_Health_Worker_Template";
            var spreadSheets = new Dictionary<string, List<List<string>>>() {
                { templateHeaderSheet, templateHeaders },
                { fieldDefinitionSheet, fieldDefinitionList },
                { clinicNameSheet, clinicNames }
            };

            return await fileService.DictionaryToExcelTemplate(spreadSheets, fileName);
        }


        [Permission(PermissionGroups.HEALTHCAREWORKER, GraphActionEnum.View)]
        public List<PointsActivityModel> GetPointsForHealthCareWorker(
            [Service] IHttpContextAccessor contextAccessor,
            [Service] IPointsEngineService pointsEngineService,
            DateTime startDate,
            DateTime? endDate)
        {
            var uId = contextAccessor.HttpContext.GetUser().Id;
            var points = pointsEngineService.GetSummaryUserPoints(uId, startDate, endDate);
            var models = points.Select(x => new PointsActivityModel(x)).ToList();

            // The pregnant-client screening activities are shown as "100%" for a month only when
            // every one of them scored 0 times that month - meaning the CHW had no clients to
            // screen and is up to date by default. If any of them was scored the group keeps its
            // raw counts instead.
            var screeningActivityIds = PointsActivityModel.PregnantClientScreeningActivityIds;
            foreach (var monthGroup in models
                .Where(m => screeningActivityIds.Contains(m.PointsActivityId))
                .GroupBy(m => new { m.Year, m.Month }))
            {
                if (monthGroup.All(m => m.TimesScored == 0))
                {
                    foreach (var model in monthGroup)
                    {
                        model.CompletionPercentage = 100;
                    }
                }
            }

            return models;
        }


        [Permission(PermissionGroups.HEALTHCAREWORKER, GraphActionEnum.View)]
        public TeamStandingModel GetHealthCareWorkerTeamStanding(
            [Service] IHttpContextAccessor contextAccessor,
            [Service] IPointsEngineService pointsService)
        {
            var uId = contextAccessor.HttpContext.GetUser().Id;
            return  pointsService.GetHealthCareWorkerTeamStanding(uId);
        }


        [Permission(PermissionGroups.HEALTHCAREWORKER, GraphActionEnum.View)]
        public List<PointsPointsTodoItemModel> GetHealthCareWorkerPointsTodoItems(
            [Service] IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory,
            [Service] IPointsEngineService pointsService)
        {
            var uId = contextAccessor.HttpContext.GetUser().Id;
            var healthCareWorkerRepo = repoFactory.CreateGenericRepository<HealthCareWorker>(userContext: uId);
            var healthCareWorkerId = healthCareWorkerRepo.GetByUserId(uId).Id;
            return pointsService.GetHealthCareWorkerPointsTodoItems(healthCareWorkerId);
        }

        [Permission(PermissionGroups.HEALTHCAREWORKER, GraphActionEnum.View)]
        public List<HealthCareWorker> GetHealthCareWorkersForClinicId(
            [Service] IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory,
            Guid clinicId)
        {
            var uId = contextAccessor.HttpContext.GetUser().Id;
            var healthCareWorkerRepo = repoFactory.CreateGenericRepository<HealthCareWorker>(userContext: uId);
            return healthCareWorkerRepo.GetAll().Where(x => x.IsActive && x.ClinicId == clinicId).ToList();
        }


        [Permission(PermissionGroups.HEALTHCAREWORKER, GraphActionEnum.View)]
        [UseFiltering]
        [UseSorting]
        public List<PortalHealthCareWorkerModel> GetHealthCareWorkersOptedOutOfMonthlyMeeting(
            [Service] HealthCareWorkerManager healthCareWorkerManager,
            int month,
            int year)
        {
            return healthCareWorkerManager.GetHealthCareWorkersOptedOutOfMonthlyMeetings(month, year);
        }

        [Permission(PermissionGroups.HEALTHCAREWORKER, GraphActionEnum.View)]
        public PortalUsersHCWModel GetPortalHealthCareWorkersById(
            [Service] HealthCareWorkerManager healthCareWorkerManager,
            Guid healthCareWorkerId)
        {
            return healthCareWorkerManager.GetPortalHealthCareWorkerById(healthCareWorkerId);
        }

    }
}
