using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect;
using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect.Portal;
using EcdLink.Api.CoreApi.Services.Interfaces;
using ECDLink.Abstractrions.Constants;
using ECDLink.Abstractrions.Files;
using ECDLink.Abstractrions.GraphQL.Attributes;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.Abstractrions.Services;
using ECDLink.Core.Extensions;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.DataAccessLayer.Entities.Notifications;
using ECDLink.DataAccessLayer.Entities.Users;
using ECDLink.DataAccessLayer.Entities.Visits;
using ECDLink.DataAccessLayer.Repositories.Factories;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using ECDLink.Security.Extensions;
using HotChocolate;
using HotChocolate.Data;
using HotChocolate.Types;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace EcdLink.Api.CoreApi.GraphApi.Queries.CHWConnect
{
    [ExtendObjectType(OperationTypeNames.Query)]
    public class TeamLeadQueryExtension
    {
        [Permission(PermissionGroups.TEAMLEAD, GraphActionEnum.View)]
        [UseFiltering]
        [UseSorting]
        public List<PortalUsersTLModel> GetAllTeamLeads([Service] IHttpContextAccessor contextAccessor,
                                                      IGenericRepositoryFactory repoFactory,
                                                      CancellationToken cancellationToken,
                                                      PagedQueryInput pagingInput = null,
                                                      string search = null,
                                                      List<string> provinceSearch = null,
                                                      List<string> clinicSearch = null,
                                                      List<string> visitSearch = null,
                                                      List<string> connectUsageSearch = null,
                                                      List<string> subDistrictSearch = null,
                                                      bool? isActive = null)
        {
            var filteredTeamLeads = GetFilteredTeamLeads(
                contextAccessor, repoFactory, cancellationToken, pagingInput,
                search, provinceSearch, clinicSearch, connectUsageSearch, subDistrictSearch, isActive);

            if (filteredTeamLeads == null || pagingInput?.PageSize == null)
                return filteredTeamLeads;

            return filteredTeamLeads.Skip(pagingInput.RowOffset).Take(pagingInput.PageSize.Value).ToList();
        }

        [Permission(PermissionGroups.TEAMLEAD, GraphActionEnum.View)]
        public int GetCountTeamLeads(
            [Service] IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory,
            CancellationToken cancellationToken,
            string search = null,
            List<string> provinceSearch = null,
            List<string> clinicSearch = null,
            List<string> connectUsageSearch = null,
            List<string> subDistrictSearch = null,
            bool? isActive = null)
        {
            // Delegates to the exact same filter pipeline as GetAllTeamLeads (just without paging
            // applied) so the reported total always matches what the paginated list can actually page through.
            var filteredTeamLeads = GetFilteredTeamLeads(
                contextAccessor, repoFactory, cancellationToken, null,
                search, provinceSearch, clinicSearch, connectUsageSearch, subDistrictSearch, isActive);

            return filteredTeamLeads?.Count ?? 0;
        }

        // Returns every TeamLead matching all filters, fully materialized and NOT paginated.
        // Kept private and shared by GetAllTeamLeads/GetCountTeamLeads so pagination and the
        // reported total count can never disagree about what "matches the filters" means.
        private List<PortalUsersTLModel> GetFilteredTeamLeads(
            IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory,
            CancellationToken cancellationToken,
            PagedQueryInput pagingInput,
            string search,
            List<string> provinceSearch,
            List<string> clinicSearch,
            List<string> connectUsageSearch,
            List<string> subDistrictSearch,
            bool? isActive)
        {
            if (cancellationToken.IsCancellationRequested)
                return null;

            var uId = contextAccessor.HttpContext.GetUser().Id;

            // Only carry over generic FilterBy entries here - PageNumber/PageSize must stay unset so
            // the repo never applies its own DB-level Skip/Take. This method has to return the FULL
            // filtered set: GetAllTeamLeads pages it and GetCountTeamLeads counts it, and both need to
            // see the same data (paging inside GetAll() here previously ran BEFORE the search/isActive/
            // connect-usage filters below, which would silently drop rows from a page).
            var unpagedInput = pagingInput == null ? null : new PagedQueryInput { FilterBy = pagingInput.FilterBy };

            // Eager-load User/Clinics/Clinic/SubDistrict/District so the projection below doesn't
            // trigger a lazy-loaded round trip per row (was causing N+1 queries).
            IQueryable<TeamLead> teamLeadsQuery = repoFactory.CreateRepository<TeamLead>(userContext: uId).GetAll(unpagedInput)
                .Include(x => x.User)
                .Include(x => x.Clinics)
                    .ThenInclude(ct => ct.Clinic)
                        .ThenInclude(c => c.SubDistrict)
                            .ThenInclude(sd => sd.District);
            var shortenUrlRepo = repoFactory.CreateGenericRepository<ShortenUrlEntity>(userContext: uId);
            var sixMonthsAgo = DateTime.Now.AddMonths(-6).GetStartOfMonth().Date;

            if (!string.IsNullOrWhiteSpace(search))
                teamLeadsQuery = teamLeadsQuery
                    .Where(h => EF.Functions.ILike(h.User.FullName, $"%{search}%")
                    || EF.Functions.ILike(h.User.IdNumber, $"%{search}%")
                    || EF.Functions.ILike(h.User.PhoneNumber, $"%{search}%")
                    || EF.Functions.ILike(h.User.Email, $"%{search}%"));

            if (isActive.HasValue)
                teamLeadsQuery = teamLeadsQuery.Where(x => x.User.IsActive == isActive.Value);

            var provinceGuids = (provinceSearch ?? new List<string>())
                .Select(p => Guid.TryParse(p, out var g) ? (Guid?)g : null)
                .Where(g => g.HasValue).Select(g => g.Value).ToList();
            var subDistrictGuids = (subDistrictSearch ?? new List<string>())
                .Select(p => Guid.TryParse(p, out var g) ? (Guid?)g : null)
                .Where(g => g.HasValue).Select(g => g.Value).ToList();
            var clinicNames = clinicSearch ?? new List<string>();
            var hasConnectUsageFilter = connectUsageSearch != null && connectUsageSearch.Any();

            // Province/clinic/sub-district match ANY selected value and combine with OR (matches
            // existing UI semantics - selecting a province and a clinic returns team leads matching
            // either, not both). Pushed to SQL as a UNION only when connect usage isn't also part of
            // the filter mix: connect usage depends on invitation data that can't cheaply be computed
            // in SQL, so that combination falls back to the in-memory path below instead.
            if (!hasConnectUsageFilter && (provinceGuids.Any() || clinicNames.Any() || subDistrictGuids.Any()))
            {
                IQueryable<TeamLead> unionQuery = null;

                if (provinceGuids.Any())
                {
                    var q = teamLeadsQuery.Where(x => x.Clinics.Any(c => c.IsActive && c.Clinic.SubDistrict != null && provinceGuids.Contains(c.Clinic.SubDistrict.District.ProvinceId)));
                    unionQuery = unionQuery == null ? q : unionQuery.Union(q);
                }
                if (clinicNames.Any())
                {
                    var q = teamLeadsQuery.Where(x => x.Clinics.Any(c => c.IsActive && clinicNames.Contains(c.Clinic.Name)));
                    unionQuery = unionQuery == null ? q : unionQuery.Union(q);
                }
                if (subDistrictGuids.Any())
                {
                    var q = teamLeadsQuery.Where(x => x.Clinics.Any(c => c.IsActive && c.Clinic.SubDistrictId.HasValue && subDistrictGuids.Contains(c.Clinic.SubDistrictId.Value)));
                    unionQuery = unionQuery == null ? q : unionQuery.Union(q);
                }

                teamLeadsQuery = unionQuery;
            }

            // Get ids and tokens
            var userIds = teamLeadsQuery.Select(x => (Guid)x.UserId).ToList();

            var defaultInvitations = shortenUrlRepo.GetAll()
                .Where(x =>
                    userIds.Contains(x.UserId.Value)
                    && x.MessageType == TemplateTypeConstants.TeamLeadInvitation
                    && x.IsActive
                    && x.Clicked == 0).GroupBy(l => l.UserId)
                .Select(g => g.OrderByDescending(c => c.InsertedDate).FirstOrDefault())
                .ToList();

            var invitations = defaultInvitations
                .Select(x => new { x.UserId, x.InsertedDate })
                .GroupBy(x => x.UserId)
                .ToDictionary(x => x.Key, x => x.LastOrDefault().InsertedDate);

            List<PortalUsersTLModel> teamLeadModels = teamLeadsQuery.Select(item => new PortalUsersTLModel
            {
                Id = item.Id,
                User = new PortalUserModel(item.User, item.IsRegistered, invitations.ContainsKey(item.UserId) ? invitations[item.UserId] : null),
                ClinicIds = item.Clinics.Where(x => x.IsActive).Select(x => x.ClinicId).Distinct().ToList(),
                ClinicNames = item.Clinics.Where(x => x.IsActive).Select(x => x.Clinic.Name).Distinct().ToList(),
                InsertedDate = item.InsertedDate,
                IsRegistered = item.IsRegistered,
                ProvinceIds = item.Clinics.Where(x => x.IsActive && x.Clinic.SubDistrict != null).Select(x => x.Clinic.SubDistrict.District.ProvinceId).Distinct().ToList(),
                SubDistrictIds = item.Clinics.Where(x => x.IsActive && x.Clinic.SubDistrict != null).Select(x => (Guid)x.Clinic.SubDistrictId).Distinct().ToList()
            }).ToList();

            if (!hasConnectUsageFilter)
                return teamLeadModels;

            // Connect usage combines with province/clinic/sub-district via OR too (see comment above),
            // so once it's in play we replicate the full original in-memory union across all four
            // categories - the SQL push-down above was skipped for exactly this case.
            List<PortalUsersTLModel> filteredUsers = new List<PortalUsersTLModel>();

            if (connectUsageSearch.Contains(Constants.PortalSettings.usage_invitation_active))
                filteredUsers.AddRange(teamLeadModels.Where(x => connectUsageSearch.Contains(x.User.ConnectUsage)));
            if (connectUsageSearch.Contains(Constants.PortalSettings.usage_invitation_expired))
                filteredUsers.AddRange(teamLeadModels.Where(x => connectUsageSearch.Contains(x.User.ConnectUsage)));
            if (connectUsageSearch.Contains(Constants.PortalSettings.usage_last_online_past_6_months))
                filteredUsers.AddRange(teamLeadModels.Where(x =>
                    x.IsRegistered
                    && x.User.IsActive
                    && x.User.LastSeen.Date >= sixMonthsAgo));
            if (connectUsageSearch.Contains(Constants.PortalSettings.usage_last_online_over_6_months))
                filteredUsers.AddRange(teamLeadModels.Where(x =>
                    x.IsRegistered
                    && x.User.IsActive
                    && x.User.LastSeen.Date <= sixMonthsAgo));
            if (connectUsageSearch.Contains(Constants.PortalSettings.usage_removed))
                filteredUsers.AddRange(teamLeadModels.Where(x => x.User.IsActive == false));

            if (provinceGuids.Any())
                filteredUsers.AddRange(teamLeadModels.Where(x => x.ProvinceIds.Any(p => provinceGuids.Contains(p))));
            if (clinicNames.Any())
                filteredUsers.AddRange(teamLeadModels.Where(x => x.ClinicNames.Any(n => clinicNames.Contains(n))));
            if (subDistrictGuids.Any())
                filteredUsers.AddRange(teamLeadModels.Where(x => x.SubDistrictIds.Any(s => subDistrictGuids.Contains(s))));

            return filteredUsers.DistinctBy(x => x.Id).ToList();
        }


        [Permission(PermissionGroups.TEAMLEAD, GraphActionEnum.View)]
        public async Task<FileModel> TeamLeadTemplateGenerator(
          [Service] IFileGenerationService fileService,
          [Service] IHttpContextAccessor contextAccessor,
          IGenericRepositoryFactory repoFactory)
        {
            var user = contextAccessor.HttpContext.GetUser();
            var uId = user.Id;
            
            var fieldDefinitionSheet = $"Field Definition";
            var fieldDefinitionList = new List<List<string>>
            {
                new List<string> { "Column", "Type Description"},
                new List<string> { "Type of identification", "Text, (Must be: 'id' or 'passport')"},
                new List<string> { "ID number", "Number, (required if type of identification is 'id'; must be 13 digits)"},
                new List<string> {"Passport", "Text, (required if type of identification is 'passport')"},
                new List<string> {"First name", "Text, (required)"},
                new List<string> {"Surname", "Text, (required)"},
                new List<string> {"Cellphone number", "Number, (required, 10 digits)"},
                new List<string> {"Email address", "email, (optional)"},
            };
            
            var templateHeaderSheet = $"Team Lead Template";
            var templateHeaders = new List<List<string>>()
            {
                new List<string> {
                    "Type of identification",
                    "ID number",
                    "Passport",
                    "First name",
                    "Surname",
                    "Cellphone number",
                    "Email address"
                }
            };

            var spreadSheets = new Dictionary<string, List<List<string>>>() {
                { templateHeaderSheet, templateHeaders },
                { fieldDefinitionSheet, fieldDefinitionList }
            };

            var fileName = templateHeaderSheet.Replace(" ", "_");
            return await fileService.DictionaryToExcelTemplate(spreadSheets, fileName);
        }

        [Permission(PermissionGroups.TEAMLEAD, GraphActionEnum.View)]
        public PortalTeamLeadModel GetTeamLeadSummary([Service] IHttpContextAccessor contextAccessor,
                                      IGenericRepositoryFactory repoFactory,
                                      Guid teamLeadId)
        {
            var uId = contextAccessor.HttpContext.GetUser().Id;
            var hcwRepo = repoFactory.CreateRepository<HealthCareWorker>(userContext: uId);
            var teamRepo = repoFactory.CreateRepository<TeamLead>(userContext: uId);
            var infantRepo = repoFactory.CreateRepository<Infant>(userContext: uId);

            var teamLead = teamRepo.GetAll().Where(x => x.Id == teamLeadId).FirstOrDefault();
            if (teamLead != null)
            {
                string siteAddress = null;
                var clinicTeamLeadRecords = teamLead.Clinics.Where(x => x.IsActive).ToList();

                var clinicNameList = new List<string>();
                var clinicIds = new List<Guid>();
                var clinics = new List<BaseClinicModel>();
                var totalClinicMeetings = 0;
                var totalVisitsCompleted = 0;
                foreach (var item in clinicTeamLeadRecords)
                {
                    var league = item.Clinic.Leagues.Where(x => x.IsActive).FirstOrDefault();
                    if (league != null)
                    {
                        clinicNameList.Add(item.Clinic.Name + " (" + league?.League.Name + ")");
                    } else
                    {
                        clinicNameList.Add(item.Clinic.Name);
                    }
                    clinicIds.Add(item.ClinicId);
                    clinics.Add(new BaseClinicModel
                    {
                        Id = item.Clinic.Id,
                        Name = item.Clinic.Name,
                    });
                    totalClinicMeetings += item.Clinic.ClinicMeetings.Where(x => x.IsActive && x.MeetingDate.Year == DateTime.Now.Year).Count();
                    totalVisitsCompleted += item.Clinic.ClinicMeetings.Where(x => x.IsActive && x.MeetingDate.Year == DateTime.Now.Year).Select(x => x.TotalSupportVisits).Sum();
                }
                var healthCareWorkers = hcwRepo.GetAll().Where(x => x.IsActive && x.ClinicId != null && clinicIds.Contains((Guid)x.ClinicId))
                    .Include(x => x.Mothers)
                    .Include(x => x.Caregivers)
                    .ToList();
                var caregiverIds = healthCareWorkers.SelectMany(x => x.Caregivers.Where(x => x.IsActive).Select(x => x.Id)).Distinct().ToList();

                var clinicNames = string.Join(",", clinicNameList);
                var totalHealthCareWorkers = healthCareWorkers.Count();
                var totalPregnantMoms = healthCareWorkers.SelectMany(x => x.Mothers.Where(x => x.IsActive)).Distinct().Count();
                var totalChildren = infantRepo.GetAll().Where(x => x.IsActive && caregiverIds.Contains((Guid)x.CaregiverId)).Distinct().Count();
                var totalMeetingReportsSubmitted = totalClinicMeetings;
                var totalInFieldVisitsCompleted = totalVisitsCompleted;
                return new PortalTeamLeadModel(teamLead.User, clinicNames, siteAddress, clinicNameList.Count, totalHealthCareWorkers,
                                          totalPregnantMoms, totalChildren, totalMeetingReportsSubmitted, totalInFieldVisitsCompleted, clinics);
            }
            return null;
        }


        [Permission(PermissionGroups.TEAMLEAD, GraphActionEnum.View)]
        public PortalUsersTLModel GetTeamLeadById(
            [Service] ITeamLeadService teamLeadService,
            Guid teamLeadUserId)
        {
            var teamLead = teamLeadService.GetTeamLeadById(teamLeadUserId);

            return teamLead;
        }
    }
}
