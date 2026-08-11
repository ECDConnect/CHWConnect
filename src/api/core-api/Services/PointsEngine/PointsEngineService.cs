using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect;
using EcdLink.Api.CoreApi.Managers.Visits;
using EcdLink.Api.CoreApi.Services.Interfaces;
using ECDLink.Abstractrions.Constants;
using ECDLink.Abstractrions.Enums;
using ECDLink.Core.Extensions;
using ECDLink.Core.Helpers;
using ECDLink.Core.Services.Interfaces;
using ECDLink.DataAccessLayer.Entities.Clinics;
using ECDLink.DataAccessLayer.Entities.Clubs;
using ECDLink.DataAccessLayer.Entities.Leagues;
using ECDLink.DataAccessLayer.Entities.Notifications;
using ECDLink.DataAccessLayer.Entities.PointsEngine;
using ECDLink.DataAccessLayer.Entities.Users;
using ECDLink.DataAccessLayer.Entities.Visits;
using ECDLink.DataAccessLayer.Hierarchy;
using ECDLink.DataAccessLayer.Repositories.Factories;
using ECDLink.DataAccessLayer.Repositories.Generic.Base;
using ECDLink.Security.Extensions;
using ECDLink.Tenancy.Context;
using HotChocolate;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using static EcdLink.Api.CoreApi.Constants;

namespace EcdLink.Api.CoreApi.Services
{
    public class PointsEngineService : IPointsEngineService, IPointsService
    {
        private readonly IHttpContextAccessor _contextAccessor;
        private readonly IGenericRepositoryFactory _repositoryFactory;

        private readonly IGenericRepository<PointsLibrary, Guid> _pointsLibraryRepo;
        private readonly IGenericRepository<PointsCategory, Guid> _pointsCategoryRepo;
        private readonly IGenericRepository<PointsActivity, Guid> _pointsActivityRepo;
        private readonly IGenericRepository<PointsUserSummary, Guid> _pointsUserSummaryRepo;
        private readonly IGenericRepository<PointsClinicSummary, Guid> _pointsClinicSummaryRepo;


        private readonly IGenericRepository<Club, Guid> _clubRepo;
        private readonly IGenericRepository<ClubMember, Guid> _clubMemberRepo;
        private readonly IGenericRepository<ClubPoints, Guid> _clubPointsRepo;
        private readonly IGenericRepository<ClubPointsLibrary, Guid> _clubPointsLibraryRepo;
        private readonly IGenericRepository<ClubMeeting, Guid> _clubMeetingRepo;        

        private readonly IGenericRepository<Clinic, Guid> _clinicRepo;
        private readonly IGenericRepository<HealthCareWorker, Guid> _healthCareWorkerRepo;
        private readonly IGenericRepository<Mother, Guid> _motherRepo;
        private readonly IGenericRepository<Infant, Guid> _infantRepo;

        private IGenericRepository<Visit, Guid> _visitRepo;
        private IGenericRepository<VisitDataStatus, Guid> _visitDataStatusRepo;

        private readonly IGenericRepository<League, Guid> _leagueRepo;

        private VisitManager _visitManager;
        private HierarchyEngine _hierarchyEngine;
        private INotificationService _notificationService;

        private readonly Guid _uId;

        public PointsEngineService(
            IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repositoryFactory,
            VisitManager visitManager,
            HierarchyEngine hierarchyEngine,
            [Service] INotificationService notificationService)
        {
            _contextAccessor = contextAccessor;
            _repositoryFactory = repositoryFactory;
            _hierarchyEngine = hierarchyEngine;
            _uId = (_contextAccessor.HttpContext != null && _contextAccessor.HttpContext.GetUser() != null ? _contextAccessor.HttpContext.GetUser().Id : _hierarchyEngine.GetAdminUserId().GetValueOrDefault());

            _pointsLibraryRepo = _repositoryFactory.CreateGenericRepository<PointsLibrary>(userContext: _uId);
            _pointsCategoryRepo = _repositoryFactory.CreateGenericRepository<PointsCategory>(userContext: _uId);
            _pointsActivityRepo = _repositoryFactory.CreateGenericRepository<PointsActivity>(userContext: _uId);
            _pointsUserSummaryRepo = _repositoryFactory.CreateGenericRepository<PointsUserSummary>(userContext: _uId);
            _pointsClinicSummaryRepo = _repositoryFactory.CreateGenericRepository<PointsClinicSummary>(userContext: _uId);


            _clubMemberRepo = _repositoryFactory.CreateGenericRepository<ClubMember>(userContext: _uId);

            _clubRepo = _repositoryFactory.CreateGenericRepository<Club>(userContext: _uId);
            _clubMemberRepo = _repositoryFactory.CreateGenericRepository<ClubMember>(userContext: _uId);
            _clubPointsRepo = _repositoryFactory.CreateGenericRepository<ClubPoints>(userContext: _uId);
            _clubPointsLibraryRepo = _repositoryFactory.CreateGenericRepository<ClubPointsLibrary>(userContext: _uId);
            _clubMeetingRepo = _repositoryFactory.CreateGenericRepository<ClubMeeting>(userContext: _uId);

            _clinicRepo = _repositoryFactory.CreateGenericRepository<Clinic>(userContext: _uId);
            _healthCareWorkerRepo = _repositoryFactory.CreateGenericRepository<HealthCareWorker>(userContext: _uId);
            _motherRepo = _repositoryFactory.CreateGenericRepository<Mother>(userContext: _uId);
            _infantRepo = _repositoryFactory.CreateGenericRepository<Infant>(userContext: _uId);

            _visitRepo = _repositoryFactory.CreateGenericRepository<Visit>(userContext: _uId);
            _visitDataStatusRepo = _repositoryFactory.CreateGenericRepository<VisitDataStatus>(userContext: _uId);

            _leagueRepo = _repositoryFactory.CreateGenericRepository<League>(userContext: _uId);

            _visitManager = visitManager;
            _notificationService = notificationService;
        }

        #region PointsLibrary

        public List<PointsLibrary> GetPointsLibraryForTenant()
        {
            Guid tenantId = TenantExecutionContext.Tenant.Id;
            return _pointsLibraryRepo.GetAll().Where(x => x.TenantId == tenantId).ToList();
        }

        public List<PointsUserSummary> GetSummaryUserPoints(Guid userId, DateTime startDate, DateTime? endDate = null)
        {
            return _pointsUserSummaryRepo.GetAll().Where(
                x => x.UserId == userId &&
                // After the start
                (x.DateScored >= startDate) &&
                // Before the end or no end date
                (!endDate.HasValue || x.DateScored <= endDate)).ToList();
        }

        public PointsUserSummary InsertIndividualSummaryUserPoints(PointsUserSummary input)
        {
            return _pointsUserSummaryRepo.Insert(input);
        }

        public PointsUserSummary UpdateIndividualSummaryUserPoints(PointsUserSummary input)
        {
            return _pointsUserSummaryRepo.Update(input);
        }
        #endregion

        public List<KeyValuePair<string, int>> GetClubMemberPointsTotals(Guid clubId, int year, int? month = null)
        {
            var hcwIds = _clubMemberRepo.GetAll()
                .Where(x => x.ClubId == clubId && x.IsActive)
                .Select(x => x.PractitionerId)
                .ToList();

            var userIds = _healthCareWorkerRepo.GetAll()
                .Where(x => hcwIds.Contains(x.Id) && x.UserId.HasValue)
                .Select(x => x.UserId.Value)
                .ToList();

            return GetUserPointsTotals(userIds, year, month);
        }

        public List<KeyValuePair<string, int>> GetUserPointsTotals(List<Guid> userIds, int year, int? month = null)
        {
            var usersPoints = _pointsUserSummaryRepo.GetAll()
               .Where(x => x.UserId.HasValue && userIds.Contains(x.UserId.Value)
                    && x.Year == year
                    && (month == null || x.Month == month.Value))
               .GroupBy(x => x.UserId)
               .Select(x => new KeyValuePair<string, int>(x.First().UserId.ToString(), x.Sum(y => y.PointsTotal)))
               .ToList();

            return usersPoints;
        }

        /// <summary>
        /// Gets the percentile standing of a user within relative to others within the team/clinic
        /// </summary>
        /// <param name="userId"></param>
        /// <returns></returns>
        public TeamStandingModel GetHealthCareWorkerTeamStanding(Guid userId)
        {
            var clinicId = _healthCareWorkerRepo.GetAll().Where(x => x.IsActive && x.UserId.HasValue && x.UserId.Value == userId).Select(x => x.ClinicId).FirstOrDefault();

            if (!clinicId.HasValue)
            {
                return new TeamStandingModel();
            }

            var teamUserIds = _healthCareWorkerRepo.GetAll()
                .Where(x => x.ClinicId == clinicId.Value && x.IsActive && x.User.IsActive)
                .Select(x => x.UserId)
                .ToList();

            var startDate = new DateTime(DateTime.Now.Year, 1, 1);

            var usersPoints = _pointsUserSummaryRepo.GetAll()
                .Where(x => teamUserIds.Contains(x.UserId) && x.DateScored >= startDate)
                .GroupBy(x => x.UserId)
                .Select(x => new { x.First().UserId, PointsSummaries = x.Select(y => new { y.DateScored.Month, y.PointsTotal }) })
                .ToList();

            var usersByMonth = usersPoints
                .Select(x => new { x.UserId, PointsTotal = x.PointsSummaries.Where(y => y.Month == DateTime.Now.Month).Sum(z => z.PointsTotal) })
                .OrderByDescending(x => x.PointsTotal)
                .ToList();

            var usersByYear = usersPoints
                .Select(x => new { x.UserId, PointsTotal = x.PointsSummaries.Sum(y => y.PointsTotal) })
                .OrderByDescending(x => x.PointsTotal)
                .ToList();


            var totalMembers = teamUserIds.Count();

            var userMonthPoints = usersByMonth.FirstOrDefault(x => x.UserId.HasValue && x.UserId.Value == userId)?.PointsTotal ?? 0;
            var userYearPoints = usersByYear.FirstOrDefault(x => x.UserId.HasValue && x.UserId.Value == userId)?.PointsTotal ?? 0;

            var usersWithMorePointsThisMonth = usersByMonth.Where(x => x.PointsTotal > userMonthPoints && userId != x.UserId).Count();
            var usersWithMorePointsThisYear = usersByYear.Where(x => x.PointsTotal > userYearPoints && userId != x.UserId).Count();

            var percentageWithMorePointsThisMonth = (double)usersWithMorePointsThisMonth / (totalMembers - 1) * 100;
            var percentageWithMorePointsThisYear = (double)usersWithMorePointsThisYear / (totalMembers - 1) * 100;

            var userWithFewerPointsThisMonth = usersByMonth.Where(x => x.PointsTotal < userMonthPoints && userId != x.UserId).Count();
            var userWithFewerPointsThisYear = usersByYear.Where(x => x.PointsTotal < userYearPoints && userId != x.UserId).Count();

            if (userMonthPoints > 0)
            {
                userWithFewerPointsThisMonth += teamUserIds.Where(x => x != userId && !usersByMonth.Any(y => y.UserId == x)).Count();
            }

            if (userYearPoints > 0)
            {
                userWithFewerPointsThisYear += teamUserIds.Where(x => x != userId && !usersByYear.Any(y => y.UserId == x)).Count();
            }

            var percentageWithFewerPointsThisMonth = (double)userWithFewerPointsThisMonth / (totalMembers - 1) * 100;
            var percentageWithFewerPointsThisYear = (double)userWithFewerPointsThisYear / (totalMembers - 1) * 100;


            // Offset for first place ties
            if (percentageWithFewerPointsThisMonth == 100 && usersByMonth.Count() > 1 && usersByMonth[0].PointsTotal == usersByMonth[1].PointsTotal)
            {
                percentageWithFewerPointsThisMonth = 99;
            }

            if (percentageWithFewerPointsThisYear == 100 && usersByYear.Count() > 1 && usersByYear[0].PointsTotal == usersByYear[1].PointsTotal)
            {
                percentageWithFewerPointsThisYear = 99;
            }

            return new TeamStandingModel
            {
                PercentageMembersWithFewerPointsForCurrentMonth = (int)percentageWithFewerPointsThisMonth,
                PercentageMembersWithFewerPointsForCurrentYear = (int)percentageWithFewerPointsThisYear,
                PercentageMembersWithMorePointsForCurrentMonth = (int)percentageWithMorePointsThisMonth,
                PercentageMembersWithMorePointsForCurrentYear = (int)percentageWithMorePointsThisYear
            };
        }

        public ClinicPointsModel GetPointsDetailsForClinic(Guid clinicId)
        {
            // Get clinic with HCWs
            var clinic = _clinicRepo.GetAll().Where(x => x.Id == clinicId).FirstOrDefault();

            if (clinic == null)
            {
                return null;
            }

            // Get active league
            var league = clinic.Leagues.FirstOrDefault(x => x.IsActive);
            if (league == null)
            {
                return null;
            }

            var healthCareWorkerUserIds = clinic.HealthCareWorkers.Select(x => x.UserId).ToList();

            // Get all points for all users for the current quarter
            var userPoints = _pointsUserSummaryRepo.GetAll().Where(x
                => healthCareWorkerUserIds.Contains(x.UserId)
                && x.DateScored >= DateTimeHelper.GetCurrentCHWConnectQuarterStart()
                && x.DateScored <= DateTimeHelper.GetCurrentCHWConnectQuarterEnd()).ToList();

            // Get clinic points
            var clinicPoints = _pointsClinicSummaryRepo.GetAll().Where(x => 
                x.ClinicId == clinicId
                && x.DateScored >= DateTimeHelper.GetCurrentCHWConnectQuarterStart()
                && x.DateScored <= DateTimeHelper.GetCurrentCHWConnectQuarterEnd()).ToList();

            var totalPoints = userPoints.Sum(x => x.PointsTotal) + clinicPoints.Sum(x => x.PointsTotal);

            var leagueWithRankings = GetLeagueWithClinicRankings(league.LeagueId);
            var clinicRanking = leagueWithRankings.Clinics.First(x => x.ClinicId == clinicId);

            var allCategories = _pointsCategoryRepo.GetAll().ToList();

            // Note: for clinics, we group the activities by category before returning the total
            var pointCategoryModels = new List<PointsCategoryModel>();
            foreach (var category in allCategories)
            {
                var categoryPoints = 
                    userPoints.Where(x => x.PointsActivity.PointsCategoryId == category.Id).Sum(x => x.PointsTotal)
                    + clinicPoints.Where(x => x.PointsCategoryId == category.Id).Sum(x => x.PointsTotal);

                pointCategoryModels.Add(new PointsCategoryModel()
                {
                    PointsCategoryId = category.Id,
                    CategoryName = category.Name,
                    PointsTotal = categoryPoints,
                });
            }

            return new ClinicPointsModel()
            {
                LeagueRanking = clinicRanking.LeagueRankingForQuarter,
                Points = pointCategoryModels,
                PointsTotal = totalPoints,
                MaxPointsTotal = league.League.LeagueType.MaxPoints,
            };
        }

        // TODO refactor to use generic methoid below
        public LeagueClinicsModel GetLeagueWithClinicRankings(Guid leagueId, DateTime? quarterStart = null, DateTime? quarterEnd = null)
        {

            var pointsStartDate = new DateTime(DateTime.Now.Year-1, 09, 30);
            var pointsEndDate = new DateTime(DateTime.Now.Year, 10, 01);
            var league = _leagueRepo.GetAll()
                .Where(x => x.Id == leagueId)
                .Include(x => x.LeagueType)
                .FirstOrDefault();

            var clinicsWithUsers = _clinicRepo.GetAll()
                .Where(x => x.IsActive && x.Leagues.Any(y => y.LeagueId == league.Id && y.IsActive))
                .Select(x => new { ClinicId = x.Id, ClinicName = x.Name, UserIds = x.HealthCareWorkers.Select(x => x.UserId) })
                .ToList();

            var allUserIds = clinicsWithUsers
                .SelectMany(x => x.UserIds)
                .Where(x => x.HasValue)
                .Select(x => x.Value)
                .ToList();

            var allUserPoints = _pointsUserSummaryRepo.GetAll().Where(x
                => x.UserId.HasValue
                && allUserIds.Contains(x.UserId.Value)
                && x.DateScored.Date >= pointsStartDate.Date
                && x.DateScored.Date <= pointsEndDate.Date)
                .ToList();

            // Get clinic points
            var allClinicPoints = _pointsClinicSummaryRepo.GetAll().Where(x =>
                clinicsWithUsers.Select(x => x.ClinicId).Contains(x.ClinicId)
                && x.DateScored.Date >= pointsStartDate.Date
                && x.DateScored.Date <= pointsEndDate.Date)
                .ToList();

            if (!quarterStart.HasValue)
            {
                quarterStart = DateTimeHelper.GetCurrentCHWConnectQuarterStart();
            }

            if(!quarterEnd.HasValue)
            {
                quarterEnd = DateTimeHelper.GetCurrentCHWConnectQuarterEnd();
            }

            var clinicList = new List<LeagueClinicPointsModel>();
            foreach (var clinic in clinicsWithUsers)
            {
                var pointsTotalForYear = clinic.UserIds.Count() == 0 ? 0 :
                    allUserPoints.Where(x => clinic.UserIds.Contains(x.UserId)).Sum(x => x.PointsTotal)
                    + allClinicPoints.Where(x => x.ClinicId == clinic.ClinicId).Sum(x => x.PointsTotal);

                var pointsTotalForQuarter = clinic.UserIds.Count() == 0 ? 0 : allUserPoints.Where(x => clinic.UserIds.Contains(x.UserId) && x.DateScored >= quarterStart.Value && x.DateScored <= quarterEnd.Value).Sum(x => x.PointsTotal)
                    + allClinicPoints.Where(x => clinic.ClinicId == x.ClinicId && x.DateScored >= quarterStart.Value && x.DateScored <= quarterEnd.Value).Sum(x => x.PointsTotal);

                clinicList.Add(new LeagueClinicPointsModel()
                {
                    ClinicId = clinic.ClinicId,
                    ClinicName = clinic.ClinicName,
                    PointsTotalForYear = pointsTotalForYear,
                    PointsTotalForQuarter = pointsTotalForQuarter,
                });
            }

            // Set league ranks for year, keeping highest rank for all that have equal points
            clinicList = clinicList.OrderByDescending(x => x.PointsTotalForYear).ToList();
            if (clinicList.Any())
            {
                clinicList[0].LeagueRankingForYear = 1;
                for (int i = 1; i < clinicList.Count; i++)
                {
                    if (clinicList[i].PointsTotalForYear == clinicList[i - 1].PointsTotalForYear)
                    {
                        clinicList[i].LeagueRankingForYear = clinicList[i - 1].LeagueRankingForYear;
                    }
                    else
                    {
                        clinicList[i].LeagueRankingForYear = i + 1;
                    }
                }
            }

            // Set league ranks for quarter, keeping highest rank for all that have equal points
            clinicList = clinicList.OrderByDescending(x => x.PointsTotalForQuarter).ToList();
            if (clinicList.Any())
            {
                clinicList[0].LeagueRankingForQuarter = 1;
                for (int i = 1; i < clinicList.Count; i++)
                {
                    if (clinicList[i].PointsTotalForQuarter == clinicList[i - 1].PointsTotalForQuarter)
                    {
                        clinicList[i].LeagueRankingForQuarter = clinicList[i - 1].LeagueRankingForQuarter;
                    }
                    else
                    {
                        clinicList[i].LeagueRankingForQuarter = i + 1;
                    }
                }
            }
     
            return new LeagueClinicsModel()
            {
                Id = league.Id,
                StartDate = league.StartDate.HasValue ? league.StartDate.Value : DateTime.Now,
                EndDate = league.EndDate.HasValue ? league.EndDate.Value : DateTime.Now,
                LeagueTypeId = league.LeagueTypeId,
                LeagueTypeName = league.LeagueType.Name,
                Name = league.Name,
                Clinics = clinicList
            };
        }

        public List<ClinicWithPointsModel> GetLeagueRankings(Guid leagueId, DateTime startDate, DateTime endDate)
        {
            var clinicsWithUsers = _clinicRepo.GetAll()
                .Where(x => x.IsActive && x.Leagues.Any(y => y.LeagueId == leagueId && y.IsActive))
                .Select(x => new 
                {
                    x.Id, 
                    x.Name, 
                    SubDistrictName = x.SubDistrict.Name, 
                    TeamLeads = x.TeamLeads.Select(y => new BaseTeamLeadModel 
                    { 
                        Id = y.TeamLead.Id, 
                        FirstName = y.TeamLead.User.FirstName, 
                        Surname = y.TeamLead.User.Surname
                    }).ToList(), 
                    UserIds = x.HealthCareWorkers.Select(x => x.UserId) 
                })
                .ToList();

            var allUserIds = clinicsWithUsers
                .SelectMany(x => x.UserIds)
                .Where(x => x.HasValue)
                .Select(x => x.Value)
                .ToList();

            var allUserPoints = _pointsUserSummaryRepo.GetAll().Where(x
                => x.UserId.HasValue
                && allUserIds.Contains(x.UserId.Value)
                && x.DateScored >= startDate
                && x.DateScored <= endDate)
                .ToList();

            // Get clinic points
            var allClinicPoints = _pointsClinicSummaryRepo.GetAll().Where(x =>
                clinicsWithUsers.Select(x => x.Id).Contains(x.ClinicId)
                && x.DateScored >= startDate
                && x.DateScored <= endDate).ToList();

            var clinicList = new List<ClinicWithPointsModel>();
            foreach (var clinic in clinicsWithUsers)
            {
                var pointsTotal = allUserPoints.Where(x => clinic.UserIds.Contains(x.UserId) && x.DateScored >= startDate && x.DateScored <= endDate).Sum(x => x.PointsTotal)
                    + allClinicPoints.Where(x => clinic.Id == x.ClinicId && x.DateScored >= startDate && x.DateScored <= endDate).Sum(x => x.PointsTotal);

                clinicList.Add(new ClinicWithPointsModel()
                {
                    Id = clinic.Id,
                    Name = clinic.Name,
                    SubDistrictName = clinic.SubDistrictName,
                    TeamLeads = clinic.TeamLeads,
                    PointsTotal = pointsTotal,
                });
            }

            // Set league ranks for year, keeping highest rank for all that have equal points
            if (clinicList.Any())
            {
                clinicList = clinicList.OrderByDescending(x => x.PointsTotal).ToList();
                clinicList[0].LeagueRanking = 1;
                for (int i = 1; i < clinicList.Count; i++)
                {
                    if (clinicList[i].PointsTotal == clinicList[i - 1].PointsTotal)
                    {
                        clinicList[i].LeagueRanking = clinicList[i - 1].LeagueRanking;
                    }
                    else
                    {
                        clinicList[i].LeagueRanking = i + 1;
                    }
                }
            }

            return clinicList;
        }

        public List<PointsPointsTodoItemModel> GetHealthCareWorkerPointsTodoItems(Guid healthCareWorkerId)
        {
            var pointsTodoItems = new List<PointsPointsTodoItemModel>();

            var monthStart = DateTime.Now.GetStartOfMonth();
            var monthEnd = DateTime.Now.GetEndOfMonth();

            #region Complete due visits

            var dueVisits = _visitRepo.GetAll().Where(x => x.Attended == false                    
                    && ((
                            // Any incomplete visits to a mother due before the end of the month (including past visits)
                            x.Mother.IsActive == true
                            && x.Mother.HealthCareWorker.Id == healthCareWorkerId
                            && x.DueDate <= monthEnd
                        ) || (
                            // Any incomplete infant visits due within the current month
                            x.Infant.IsActive
                            && x.Infant.Caregiver.HealthCareWorkerId.HasValue
                            && x.Infant.Caregiver.HealthCareWorkerId.Value == healthCareWorkerId
                            && x.DueDate >= monthStart
                            && x.DueDate <= monthEnd)))
                .Select(x => new { x.Id, IsInfantVisit = x.InfantId.HasValue })
                .ToList();

            if(dueVisits.Any())
            {
                var visitsCompletedThisMonth = _visitRepo.GetAll().Where(x => x.Attended == true
                    && x.ActualVisitDate >= monthStart
                    && x.ActualVisitDate <= monthEnd
                    && (
                        (
                            x.Mother.IsActive == true
                            && x.Mother.HealthCareWorker.Id == healthCareWorkerId
                        )
                        || (
                            x.Infant.IsActive
                            && x.Infant.Caregiver.HealthCareWorkerId.HasValue
                            && x.Infant.Caregiver.HealthCareWorkerId.Value == healthCareWorkerId)))
                .Count();

                var dueInfantVisits = dueVisits.Where(x => x.IsInfantVisit).Count();
                var dueMotherVisits = dueVisits.Where(x => !x.IsInfantVisit).Count();

                var count = dueInfantVisits + dueMotherVisits;

                pointsTodoItems.Add(new PointsPointsTodoItemModel
                {
                    Message = $"Complete {count} visits due this month",
                    Points = (dueInfantVisits > 0 ? 260 : 0) + (dueMotherVisits > 0 ? 200 : 0),
                    Count = count,
                    PercentageComplete = (int)((float)visitsCompletedThisMonth / (count + visitsCompletedThisMonth) * 100),
                });
            }

            #endregion

            #region Complete referrals

            var motherReferrals = _visitDataStatusRepo.GetAll()
                .Where(x =>
                    x.VisitData.Visit.Mother.HealthCareWorkerId == healthCareWorkerId
                    && (x.VisitData.VisitSection == GGSettings.MaternalDistressScreening
                        || x.VisitData.VisitSection == GGSettings.MotherNutritionMUACMeasurement)
                    && x.Type == GGSettings.visit_data_client_referral
                    && x.IsActive
                    && x.InsertedDate >= monthStart
                    && x.InsertedDate <= monthEnd)
                .Select(x => new { x.Id, x.VisitData.VisitSection, x.IsCompleted })
                .Distinct()
                .ToList();

            var infantReferrals = _visitDataStatusRepo.GetAll()
                .Where(x =>
                    x.VisitData.Visit.Infant.Caregiver.HealthCareWorkerId.HasValue 
                    && x.VisitData.Visit.Infant.Caregiver.HealthCareWorkerId.Value == healthCareWorkerId
                    && (x.VisitData.Question == GGSettings.QuestionLength
                        || x.VisitData.Question == GGSettings.QuestionWeight
                        || x.VisitData.Question == GGSettings.QuestionMUAC)
                    && (x.Section == GGSettings.refer_to_clinic || x.Section == GGSettings.refer_to_clinic_urgently)
                    && x.IsActive
                    && x.InsertedDate >= monthStart
                    && x.InsertedDate <= monthEnd)
                .Select(x => new { x.Id, x.VisitData.Question, x.IsCompleted })
                .Distinct()
                .ToList();

            var missedReferrals = motherReferrals.Count(x => !x.IsCompleted) + infantReferrals.Count(x => !x.IsCompleted);
            if (missedReferrals > 0)
            {
                var motherMissedReferralTypes = motherReferrals.Select(x => x.VisitSection).Distinct().Count();
                var infantMissedReferralTypes = infantReferrals.Select(x => x.Question).Distinct().Count();

                var completeReferrals = motherReferrals.Count(x => x.IsCompleted) + infantReferrals.Count(x => x.IsCompleted);
                var totalReferrals = motherReferrals.Count() + infantReferrals.Count();

                pointsTodoItems.Add(new PointsPointsTodoItemModel
                {
                    Message = $"Make {missedReferrals} referrals",
                    Points = (motherMissedReferralTypes * 20) + (infantMissedReferralTypes * 20),
                    Count = missedReferrals,
                    PercentageComplete = (int)((float)completeReferrals / (totalReferrals) * 100),
                });
            }

            #endregion

            #region Open mother folder

            var mothers = _motherRepo.GetAll()
                .Where(x => x.HealthCareWorker.Id == healthCareWorkerId
                    && x.IsActive == true
                    && x.InsertedDate >= monthStart
                    && x.InsertedDate <= monthEnd
                    && x.ExpectedDateOfDelivery != null)
                .Count();

            if (mothers < 2)
            {
                var count = 2 - mothers;
                pointsTodoItems.Add(new PointsPointsTodoItemModel
                {
                    Message = $"Open {count} pregnant mom folders",
                    Points = 50,
                    Count = count,
                    PercentageComplete = (int)((float)mothers / 2 * 100),
                });
            }


            #endregion

            #region Open infant folder

            var twoYearsAgo = DateTime.Now.AddYears(-2);
            var infants = _infantRepo.GetAll()
                .Where(x => x.Caregiver.HealthCareWorkerId.HasValue
                    && x.Caregiver.HealthCareWorkerId.Value == healthCareWorkerId
                    && x.IsActive == true
                    && x.InsertedDate >= monthStart
                    && x.InsertedDate <= monthEnd
                    && x.User.DateOfBirth > twoYearsAgo).Count();

            if (infants < 5)
            {
                var count = 5 - infants;
                pointsTodoItems.Add(new PointsPointsTodoItemModel
                {
                    Message = $"Open {count} child folders",
                    Points = 100,
                    Count = count,
                    PercentageComplete = (int)((float)infants / 5 * 100),
                });
            }

            #endregion

            return pointsTodoItems;
        }

        public List<ClinicRankingTargetModel> GetClinicRankingsForActivity(Guid pointsActivityId, DateTime startDate, DateTime endDate)
        {
            var maxPoints = (pointsActivityId == Constants.PointsActivityConstants.PregnantMomFolderOpenedActivityId ?  50 : 100) * 12;

            var clinicsWithUsers = _clinicRepo.GetAll()
                .Where(x => x.IsActive)
                .Select(x => new { ClinicId = x.Id, ClinicName = x.Name, UserIds = x.HealthCareWorkers.Where(x => x.IsActive).Select(x => x.UserId) })
                .ToList();

            var allUserIds = clinicsWithUsers
                .SelectMany(x => x.UserIds)
                .Where(x => x.HasValue)
                .Select(x => x.Value)
                .ToList();

            var allUserPoints = _pointsUserSummaryRepo.GetAll().Where(x
                => x.UserId.HasValue
                && allUserIds.Contains(x.UserId.Value)
                && x.PointsActivityId == pointsActivityId
                && x.DateScored >= startDate
                && x.DateScored <= endDate)
                .ToList();

            var clinicList = new List<ClinicRankingTargetModel>();
            foreach (var clinic in clinicsWithUsers)
            {
                var pointsTotalForYear = allUserPoints.Where(x => clinic.UserIds.Contains(x.UserId)).Sum(x => x.PointsTotal);

                var targetPerc = clinic.UserIds.Count() == 0 ? 0 : Math.Round((double)pointsTotalForYear / (double)(maxPoints * clinic.UserIds.Count()) * 100);
                
                var targetPercentageColor = MetricsColorEnum.Error.ToString();
                if (targetPerc > 50 && targetPerc <= 74)
                {
                    targetPercentageColor = MetricsColorEnum.Warning.ToString();
                }
                else if (targetPerc > 74)
                {
                    targetPercentageColor = MetricsColorEnum.Success.ToString();
                }

                clinicList.Add(new ClinicRankingTargetModel()
                {
                    ClinicId = clinic.ClinicId,
                    ClinicName = clinic.ClinicName,
                    PointsTotalForYear = pointsTotalForYear,
                    TargetPercentage = targetPerc,
                    TargetPercentageColor = targetPercentageColor,
                    TotalCHWs = clinic.UserIds.Count()
                });
            }

            // Set league ranks for year, keeping highest rank for all that have equal points
            clinicList = clinicList.OrderByDescending(x => x.TargetPercentage).ToList();
            clinicList[0].RankingForYear = 1;
            for (int i = 1; i < clinicList.Count; i++)
            {
                if (clinicList[i].TargetPercentage == clinicList[i - 1].TargetPercentage)
                {
                    clinicList[i].RankingForYear = clinicList[i - 1].RankingForYear;
                }
                else
                {
                    clinicList[i].RankingForYear = i + 1;
                }
            }
           
            return clinicList;
        }

    }
}
