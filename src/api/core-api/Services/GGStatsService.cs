using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect;
using EcdLink.Api.CoreApi.Services.Interfaces;
using ECDLink.DataAccessLayer.Context;
using ECDLink.DataAccessLayer.Entities.Clinics;
using ECDLink.DataAccessLayer.Repositories.Factories;
using ECDLink.DataAccessLayer.Repositories.Generic.Base;
using HotChocolate;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using static EcdLink.Api.CoreApi.Constants;
using ECDLink.Security.Extensions;
using ECDLink.DataAccessLayer.Hierarchy;

namespace EcdLink.Api.CoreApi.Services
{
    public class GGStatsService : IGGStatsService
    {

        private readonly AuthenticationDbContext _authDbContext;
        private readonly IGenericRepositoryFactory _repoFactory;
        private readonly IHttpContextAccessor _contextAccessor;
        private Guid _femaleGuid;
        private Guid _maleGuid;
        private readonly Guid? _applicationUserId;
        private readonly IGenericRepository<BreastFeedingClub, Guid> _breastFeedingClubRepo;

        public GGStatsService(
            IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory,
            [Service] IDbContextFactory<AuthenticationDbContext> dbContextFactory,
            HierarchyEngine hierarchyEngine)
        {
            _contextAccessor = contextAccessor;
            _repoFactory = repoFactory;
            _authDbContext = dbContextFactory.CreateDbContext();

            _applicationUserId = _contextAccessor.HttpContext != null && _contextAccessor.HttpContext.GetUser() != null ? _contextAccessor.HttpContext.GetUser().Id : hierarchyEngine.GetAdminUserId().GetValueOrDefault();
            _breastFeedingClubRepo = _repoFactory.CreateGenericRepository<BreastFeedingClub>(userContext: _applicationUserId);

            _femaleGuid = new Guid("2505d06f-d3cb-4544-abf8-f984fbe78505");
            _maleGuid = new Guid("61791dd5-2563-4a45-9d66-03be48d50e28");
        }
        

        public List<List<string>> GetClientCaseSummary(IQueryable<GGHealthCareWorker> healthCareWorkers,
                                     DateTime startDate,
                                     DateTime endDate,
                                     string quarterText)
        {
            var today = DateTime.Today;
            var sheetHeaderData = new List<List<string>>
            {
                new List<string>
                {
                    "Start Date", "End Date", "Quarter", "League type", "Province", "District", "Sub-district", "Clinic", "TL", "CHW",
                    "Total Clients", "Total Clients under 2 years", "Total Pregnant Clients", "New Clients All", "New Clients under 2 years",
                    "New Pregnant clients", "New Births", "Exited children over 2 years", "Pregnant Women's Average Age", "Mothers Average Age",
                    "Child Gender", "Child age averages"
                }
            };

            var allCaregiverIds = healthCareWorkers.Select(x => x.CaregiverIds).AsEnumerable().SelectMany(x => x);
            var allInfants = (from infant in _authDbContext.Infants
                              join user in _authDbContext.Users on infant.UserId equals user.Id
                              join caregiver in _authDbContext.Caregivers on infant.CaregiverId equals caregiver.Id
                              where infant.IsActive == true 
                              && user.IsActive == true
                              && caregiver.IsActive == true
                              && allCaregiverIds.Contains((Guid)infant.CaregiverId)
                              select new GGInfantModel
                              {
                                  Id = infant.Id,
                                  UserId = infant.UserId,
                                  DateOfBirth = user.DateOfBirth.Date,
                                  AgeMonths = (today.Year - user.DateOfBirth.Date.Year) * 12 + today.Month - user.DateOfBirth.Date.Month - (today.Day < user.DateOfBirth.Date.Day ? 1 : 0),
                                  InsertedDate = infant.InsertedDate,
                                  UpdatedDate = infant.UpdatedDate,
                                  GenderId = infant.GenderId,
                                  IsActive = infant.IsActive,
                                  HcwId = caregiver.HealthCareWorkerId,
                                  CaregiverId = infant.CaregiverId,
                                  WeightAtBirth = infant.WeightAtBirth,
                              }).AsNoTracking().AsQueryable();


            var archivedInfants = allInfants.Where(x => !x.IsActive).ToArray();
            var activeInfants = allInfants.Where(x => x.IsActive).ToArray();

            foreach (var item in healthCareWorkers)
            {
                var totalClientsUnder2 = 0;
                var totalChildrenUnder2ForDates = 0;
                var totalFemales = 0;
                var totalMales = 0;
                var childrenAgesAvg = 0.0;
                var childrenAgesAnswer = 0.0;

                var hcw_archivedInfants = archivedInfants.Where(x => x.HcwId == item.Id);
                var hcw_activeInfants = activeInfants.Where(x => x.HcwId == item.Id);

                var hcwInfantUserIds = hcw_activeInfants.Select(x => x.UserId);
                var clientsUnder2 = hcw_activeInfants.Where(x => x.IsActive == true && x.AgeMonths < 24).Select(x => new { x.UserId, x.InsertedDate });
                var childrenUnder2ForDates = clientsUnder2.Where(x => x.InsertedDate.Date >= startDate && x.InsertedDate.Date <= endDate);

                //1
                totalChildrenUnder2ForDates = childrenUnder2ForDates.Count();
                // 2
                totalClientsUnder2 = clientsUnder2.Count();
                //8
                var totalExitedChildrenOver2Years = hcw_archivedInfants.Where(x => x.AgeMonths >= 24 && x.UpdatedDate.Date >= startDate && x.UpdatedDate.Date <= startDate).Count();

                var totalMoms = item.Mothers.Count();
                var momsForDates = item.Mothers.Where(x => x.InsertedDate.Date >= startDate && x.InsertedDate.Date <= endDate);
                var totalClients = totalClientsUnder2 + totalMoms;//1

                //3
                var totalPregnantClients = totalMoms.ToString();
                //4
                var totalNewClients = totalChildrenUnder2ForDates + momsForDates.Count();
                //5
                var totalNewClientsUnder2 = totalChildrenUnder2ForDates;
                //6
                var totalNewPregnantClients = momsForDates.Count();
                //7
                var totalNewBirths = item.Mothers.Where(x => x.ExpectedDateOfDelivery.HasValue && x.ExpectedDateOfDelivery.Value.Date >= startDate && x.ExpectedDateOfDelivery.Value.Date <= endDate).Count();
                //9
                var allPregnantMotherAges = item.Mothers.Where(x => x.Age != 0 && x.ExpectedDateOfDelivery.HasValue && x.ExpectedDateOfDelivery.Value.Date > DateTime.Now.Date).Select(x => x.Age);
                var allPregnantMotherAvgAges = allPregnantMotherAges.Count() == 0 ? 0 : allPregnantMotherAges.Average();
                var totalPregnantMothersAvgAges = Math.Round((decimal)allPregnantMotherAvgAges);
                //10
                var allMotherAges = item.Mothers.Where(x => x.Age != 0).Select(x => Convert.ToInt32(x.Age));
                var avgMotherAges = allMotherAges.Count() == 0 ? 0 : allMotherAges.Average();
                var totalMothersAvgAges = Math.Round(avgMotherAges);
                // 11
                totalFemales = hcw_activeInfants.Where(x => x.GenderId.HasValue && x.GenderId == _femaleGuid).Count();
                totalMales = hcw_activeInfants.Where(x => x.GenderId.HasValue && x.GenderId == _maleGuid).Count();
                // 12
                childrenAgesAvg = hcw_activeInfants.Count() > 0 ? hcw_activeInfants.Select(x => x.AgeMonths).Average() : 0.0;
                childrenAgesAnswer = Math.Round(childrenAgesAvg);

                sheetHeaderData.Add(
                     new List<string>
                     {
                         startDate.ToString("dd-MM-yyyy"),
                         endDate.ToString("dd-MM-yyyy"),
                         quarterText,
                         item.LeagueTypes,
                         item.ProvinceName,
                         item.DistrictName,
                         item.SubDistrictName,
                         item.ClinicName,
                         item.TeamLeadNames,
                         item.FullName,
                         totalClients.ToString(),
                         totalClientsUnder2.ToString(),
                         totalPregnantClients.ToString(),
                         totalNewClients.ToString(),
                         totalNewClientsUnder2.ToString(),
                         totalNewPregnantClients.ToString(),
                         totalNewBirths.ToString(),
                         totalExitedChildrenOver2Years.ToString(),
                         totalPregnantMothersAvgAges.ToString(),
                         totalMothersAvgAges.ToString(),
                         totalFemales.ToString() + " vs " + totalMales.ToString(),
                         childrenAgesAnswer.ToString()
                     });
            }

            return sheetHeaderData;
        }

        public List<List<string>> GetMaternalHealthSummary(IQueryable<GGHealthCareWorker> healthCareWorkers,
                                     DateTime startDate,
                                     DateTime endDate,
                                     string quarterText)
        {
            var sheetHeaderData = new List<List<string>>
            {
                new List<string>
                {
                    "Start Date", "End Date", "Quarter", "League type", "Province", "District", "Sub-district", "Clinic", "TL", "CHW",
                    "Maternal HIV Status", "", "Early ANC clinic visit", "","Maternal Mental Health", "","Malnourished pregnant women", "","Malnourished new mothers"
                },
                new List<string>
                {
                    "", "", "", "", "", "", "", "", "","",
                    "Nr", "%", "Nr", "%","Nr", "%","Nr", "%","Nr", "%",
                },
            };

            var questions = new List<string>()
            {
                "Is {client} HIV positive?",
                "Had thoughts and plans to harm yourself or commit suicide?",
                "Felt down, depressed or hopeless?",
                "Felt unable to stop worrying or thinking too much?",
                "What is {client} mid-upper arm circumference (MUAC) today?"
            };

            var allMotherIds = healthCareWorkers.Select(x => x.Mothers).AsEnumerable().SelectMany(x => x).Select(x => (Guid)x.Id);

            var allVisitData = (from visitData in _authDbContext.VisitData
                                join visit in _authDbContext.Visits on visitData.VisitId equals visit.Id
                                join mother in _authDbContext.Mothers on visit.MotherId equals mother.Id
                                where visit.MotherId.HasValue 
                                && allMotherIds.Contains((Guid)visit.MotherId) 
                                && questions.Contains(visitData.Question)
                                && visit.ActualVisitDate.Value.Date >= startDate
                                && visit.ActualVisitDate.Value.Date <= endDate
                                select new
                                {
                                    visit.PlannedVisitDate,
                                    visit.ActualVisitDate,
                                    visit.MotherId,
                                    visit.Attended,
                                    visitData.Question,
                                    visitData.QuestionAnswer,
                                    visitData.VisitSection,
                                    mother.InsertedDate,
                                    mother.ExpectedDateOfDelivery
                                }
                                ).AsNoTracking().AsQueryable().ToArray();

            var allVisits = allVisitData.Where(x => x.Attended
                                               && x.ActualVisitDate.HasValue
                                               && x.ActualVisitDate.Value.Date >= startDate
                                               && x.ActualVisitDate.Value.Date <= endDate)
                                        .Select(x => new { x.MotherId, x.PlannedVisitDate, x.ExpectedDateOfDelivery }).Distinct().ToArray();

            foreach (var item in healthCareWorkers)
            {

                var hcwMotherIds = item.Mothers.Select(x => x.Id).Distinct();
                var hcwVisitData = allVisitData.Where(x => hcwMotherIds.Contains((Guid)x.MotherId)).Distinct();
                var hcwVisits = allVisits.Where(x => hcwMotherIds.Contains((Guid)x.MotherId)).Distinct();

                //1 Maternal HIV Status - Number & Proportion (%) of mothers who are HIV positive
                var maternalHIVStatusTrueStatusCount = hcwVisitData.Where(x => x.Question == "Is {client} HIV positive?" && x.QuestionAnswer == "true").Select(x => x.MotherId).Distinct().Count();
                var maternalHIVStatusAvg = hcwMotherIds.Count() != 0 ? ((double)maternalHIVStatusTrueStatusCount / (double)hcwMotherIds.Count() * 100) : 0.0;
                var maternalHIVStatusAnswer = Math.Round(maternalHIVStatusAvg);

                //2 Early ANC clinic visit - Number & Proportion (%) of pregnant women who visited the clinic before 20 weeks
                var firstVisits = hcwVisits
                                .GroupBy(l => l.MotherId)
                                .Select(g => g.OrderBy(c => c.PlannedVisitDate).FirstOrDefault()).ToArray();
                var allVisitsBefore20WeeksCount = firstVisits.Where(x => x.ExpectedDateOfDelivery.HasValue &&
                                                             x.PlannedVisitDate <= x.ExpectedDateOfDelivery.Value.AddDays(-280)).Select(x => x.MotherId).Distinct().Count();
                var earlyVisitsAvg = hcwMotherIds.Count() != 0 ? ((double)allVisitsBefore20WeeksCount / (double)hcwMotherIds.Count() * 100) : 0.0;
                var earlyVisitsAnswer = Math.Round(earlyVisitsAvg);

                //3 Maternal Mental Health - Number & Proportion (%) of mothers who failed Maternal Distress screening
                var allMaternalDistressData = hcwVisitData.Where(x => x.VisitSection == "Maternal distress screening").Distinct();
                var maternalDistressFailedCount = allMaternalDistressData.Where(x => x.Question == "Had thoughts and plans to harm yourself or commit suicide?" && x.QuestionAnswer == "true").Count() +
                                                  allMaternalDistressData.Where(x => x.Question == "Had thoughts and plans to harm yourself or commit suicide?" && x.QuestionAnswer == "false" &&
                                                                              (x.Question == "Felt down, depressed or hopeless?" && x.QuestionAnswer == "true" ||
                                                                               x.Question == "Felt unable to stop worrying or thinking too much?" && x.QuestionAnswer == "true")
                                                                              ).Select(x => x.MotherId).Distinct().Count();
                var allMaternalDistressFailedAvg = hcwMotherIds.Count() != 0 ? ((double)maternalDistressFailedCount / (double)hcwMotherIds.Count() * 100) : 0.0;
                var allMaternalDistressFailedAnswer = Math.Round(allMaternalDistressFailedAvg);

                var muacData = hcwVisitData.Where(x => x.Question == "What is {client} mid-upper arm circumference (MUAC) today?" && !string.IsNullOrEmpty(x.QuestionAnswer))
                                           .Select(x => new { MotherId = x.MotherId, InsertedDate = x.InsertedDate.Date, Answer = Convert.ToDecimal(x.QuestionAnswer, new CultureInfo("en-US")) })
                                           .ToArray()
                                           .Where(x => x.Answer < 22);

                // 4 Malnourished pregnant women - Number & Proportion (%) of pregnant women identified as malnourished in the past month (MUAC less than 22)
                var malnourishedPregnantWomenCount = muacData.Select(x => x.MotherId).Distinct().Count();
                var malnourishedPregnantWomenAvg = hcwMotherIds.Count() != 0 ? ((double)malnourishedPregnantWomenCount / (double)hcwMotherIds.Count() * 100) : 0.0;
                var malnourishedPregnantWomenAnswer = Math.Round(malnourishedPregnantWomenAvg);

                // 5 Malnourished new mothers - Number & Proportion (%) of mothers identified as malnourished in the past month (MUAC less than 22)
                var malnourishedNewMothersCount = muacData.Where(x => x.InsertedDate >= startDate && x.InsertedDate.Date <= endDate).Select(x => x.MotherId).Distinct().Count();
                var malnourishedNewMothersAvg = hcwMotherIds.Count() != 0 ? ((double)malnourishedNewMothersCount / (double)hcwMotherIds.Count() * 100) : 0.0;
                var malnourishedNewMothersAnswer = Math.Round(malnourishedNewMothersAvg);

                sheetHeaderData.Add(
                    new List<string>
                    {
                        startDate.ToString("dd-MM-yyyy"),
                        endDate.ToString("dd-MM-yyyy"),
                        quarterText,
                        item.LeagueTypes,
                        item.ProvinceName,
                        item.DistrictName,
                        item.SubDistrictName,
                        item.ClinicName,
                        item.TeamLeadNames,
                        item.FullName,
                        maternalHIVStatusTrueStatusCount.ToString(),
                        maternalHIVStatusAnswer.ToString(),
                        allVisitsBefore20WeeksCount.ToString(),
                        earlyVisitsAnswer.ToString(),
                        maternalDistressFailedCount.ToString(),
                        allMaternalDistressFailedAnswer.ToString(),
                        malnourishedPregnantWomenCount.ToString(),
                        malnourishedPregnantWomenAnswer.ToString(),
                        malnourishedNewMothersCount.ToString(),
                        malnourishedNewMothersAnswer.ToString()
                    });
            }
            return sheetHeaderData;
        }

        public List<List<string>> GetChildHealthSummary(IQueryable<GGHealthCareWorker> healthCareWorkers,
                                     DateTime startDate,
                                     DateTime endDate,
                                     string quarterText)
        {
            var today = DateTime.Today;
            var sheetHeaderData = new List<List<string>>
            {
                new List<string>
                {
                   "Start Date", "End Date", "Quarter", "League type", "Province", "District", "Sub-district", "Clinic", "TL", "CHW",
                    "Low Birth Weight", "", "Early Child Support Grant(CSG) access", "", "Breastfeeding Clubs",
                    "Child Dietary Diversity", "", "Child Stunting","",  "Child Stunting-Severe", "", "Moderate Acute Malnutrition", "", "Severe Acute Malnutrition","",
                    "Length Measurements","",  "Weight Measurements","",  "MUAC Measurements","",  "Up-to-date Deworming","",  "Administered Deworming","",  "Up-to-date Vitamin A","",
                    "Administered Vitamin A", "", "Exclusive Breastfeeding under 6 months", ""
                },
                new List<string>
                {
                    "", "", "", "", "", "", "", "", "","",
                    "Nr", "%", "Nr", "%", "Nr",
                    "Nr", "%", "Nr", "%", "Nr", "%", "Nr", "%", "Nr", "%",
                    "Nr", "%", "Nr", "%", "Nr", "%", "Nr", "%", "Nr", "%", "Nr", "%",
                    "Nr", "%", "Nr", "%"
                }
            };

            var questions = new List<string>()
            {
                "Is {client} receiving the CSG?",
                "What did you give {client} to eat or drink in the last 24 hours?",
                "What is {client} MUAC today?",
                "Length",
                "Weight",
                "Is deworming up to date?",
                "Is Vitamin A up to date?"
            };
            var statusQuestions = new List<string>()
            {
                "Length",
                "Weight"
            };
            var allHCWIds = healthCareWorkers.Select(x => x.Id).AsEnumerable().ToHashSet();
            var allCaregiverIds = healthCareWorkers.Select(x => x.CaregiverIds).AsEnumerable().SelectMany(x => x);
            var allClubData = _breastFeedingClubRepo.GetAll().Where(x => allHCWIds.Contains(x.HealthCareWorkerId) && x.MeetingDate.Date >= startDate
                                                            && x.MeetingDate.Date >= endDate
                                                            && x.IsActive).Select(x => new {x.HealthCareWorkerId})
                                                            .AsNoTracking().ToList();
            var activeInfants = (from infant in _authDbContext.Infants
                                join user in _authDbContext.Users on infant.UserId equals user.Id 
                                where allCaregiverIds.Contains((Guid)infant.CaregiverId) && infant.IsActive
                                select new GGInfantModel
                                {
                                    Id = infant.Id,
                                    CaregiverId = infant.CaregiverId,
                                    AgeMonths = (today.Year - user.DateOfBirth.Date.Year) * 12 + today.Month - user.DateOfBirth.Date.Month - (today.Day < user.DateOfBirth.Date.Day ? 1 : 0),
                                }).AsNoTracking().ToList();

            var allActiveInfantIds = activeInfants.Select(x => (Guid)x.Id).AsEnumerable().ToHashSet();

            var allVisitData = (from visitData in _authDbContext.VisitData
                                join visit in _authDbContext.Visits on visitData.VisitId equals visit.Id
                                where allActiveInfantIds.Contains((Guid)visit.InfantId) && questions.Contains(visitData.Question)
                                select new
                                {
                                    visit.Id,
                                    visit.PlannedVisitDate,
                                    visit.ActualVisitDate,
                                    visit.InfantId,
                                    visit.Attended,
                                    visitData.Question,
                                    visitData.QuestionAnswer,
                                    visitData.VisitSection
                                }
                               ).AsNoTracking().ToList();

            var infantVisits = allVisitData
                                .Where(x => x.Attended
                                        && x.ActualVisitDate.HasValue
                                        && x.ActualVisitDate.Value.Date >= startDate
                                        && x.ActualVisitDate.Value.Date <= endDate)
                                .Select(x => new { x.InfantId, x.PlannedVisitDate })
                                .ToList();

            var allVisitDataStatus = (from visitDataStatus in _authDbContext.VisitDataStatus
                                      join visitData in _authDbContext.VisitData on visitDataStatus.VisitDataId equals visitData.Id
                                      join visit in _authDbContext.Visits on visitData.VisitId equals visit.Id
                                      where allActiveInfantIds.Contains((Guid)visit.InfantId)
                                      && statusQuestions.Contains(visitData.Question)
                                      select new
                                      {
                                          visit.InfantId,
                                          visitDataStatus.Comment,
                                          visitData.Question
                                      }
                                      ).AsNoTracking().ToList();
            
            foreach (var item in healthCareWorkers)
            {
                var hcwInfants = activeInfants.Where(x => item.CaregiverIds.Contains((Guid)x.CaregiverId)).Select(x => x).ToList();
                var hcwInfantIds = hcwInfants.Select(x => x.Id).AsEnumerable().ToHashSet();

                // this count is looking to all visits that should have taken place for the given period
                var hcwInfantVisitsCount = infantVisits.Where(x => hcwInfantIds.Contains((Guid)x.InfantId)).Count();
                var hcwInfantsUnder6MonthsIds = hcwInfants.Where(x => x.AgeMonths <= 6).Select(x => x.Id);

                var hcwVisitData = allVisitData.Where(x => hcwInfantIds.Contains((Guid)x.InfantId)).ToList();
                var hcwVisitDataStatus = allVisitDataStatus.Where(x => hcwInfantIds.Contains((Guid)x.InfantId));
                var hcwClubData = allClubData.Where(x => x.HealthCareWorkerId == item.Id);

                // Questions data
                var vd_weightData = hcwVisitData.Where(x => x.Question == "Weight" & !string.IsNullOrEmpty(x.QuestionAnswer) && x.QuestionAnswer != "undefined").Select(x => new {VisitSection = x.VisitSection, Answer = Convert.ToDouble(x.QuestionAnswer, new CultureInfo("en-US")) }).ToList();
                var vd_heightData = hcwVisitData.Where(x => x.Question == "Height" & !string.IsNullOrEmpty(x.QuestionAnswer)).ToList();
                var vd_lengthData = hcwVisitData.Where(x => x.Question == "Length" & !string.IsNullOrEmpty(x.QuestionAnswer)).ToList();
                var vd_csgData = hcwVisitData.Where(x => x.Question == "Is {client} receiving the CSG?" & !string.IsNullOrEmpty(x.QuestionAnswer)).ToList();
                var vd_eatData = hcwVisitData.Where(x => x.Question == "What did you give {client} to eat or drink in the last 24 hours?" & !string.IsNullOrEmpty(x.QuestionAnswer)).ToList();
                var vd_muacData = hcwVisitData.Where(x => x.Question == "What is {client} MUAC today?" &&  !string.IsNullOrEmpty(x.QuestionAnswer)).Select(x => new { InfantId = x.InfantId, Answer = Convert.ToDouble(x.QuestionAnswer, new CultureInfo("en-US")) }).ToList();
                var vd_deworming = hcwVisitData.Where(x => x.Question == "Is deworming up to date?" & !string.IsNullOrEmpty(x.QuestionAnswer)).ToList();
                var vd_vitaminData = hcwVisitData.Where(x => x.Question == "Is Vitamin A up to date?" & !string.IsNullOrEmpty(x.QuestionAnswer)).ToList();

                // Low Birth Weight - Number & Proportion (%) of children with birth weight less than 2500g
                var lowBirthWeightCount = hcwInfants.Where(x => x.WeightAtBirth.HasValue && x.WeightAtBirth.Value < (decimal)2.5).Count() + vd_weightData.Where(x => x.Answer < 2.5).Count();
                var lowBirthWeightAnswer = Math.Round(hcwInfants.Count() != 0 ? ((double)lowBirthWeightCount / (double)hcwInfants.Count() * 100) : 0.0);

                // 2 Early Child Support Grant (CSG) access - Number & Proportion (%) of children who received the Child Support Grant before 12 months of age
                var infantsBelow12monthsIds = hcwInfants.Where(x => x.AgeMonths < 13).Select(x => x.Id);
                var csgDataCount = vd_csgData.Where(x => infantsBelow12monthsIds.Contains((Guid)x.InfantId) && x.QuestionAnswer == "true").Select(x => x.InfantId).Distinct().Count();
                var csgDataAnswer = Math.Round(hcwInfants.Count() != 0 ? ((double)csgDataCount / (double)hcwInfants.Count() * 100) : 0.0);

                // 3 Breastfeeding Clubs - Number of Breastfeeding clubs hosted this month
                var breastfeedingClubCount = hcwClubData.Count();

                // 4 Child Dietary Diversity - Number and Proportion (%) of children over 6 months of age who consumed 5 or more food groups in the past 24 hours
                var infantsOver6monthsIds = hcwInfants.Where(x => x.AgeMonths > 6).Select(x => x.Id).Distinct().ToList();
                var childDietaryDiversityData = vd_eatData.Where(x => infantsOver6monthsIds.Contains((Guid)x.InfantId) ).Distinct().ToList();
                var childDietaryDiversityDict = new Dictionary<string, int>();

                foreach (var vData in childDietaryDiversityData.ToArray())
                {
                    var answers = 0;
                    if (vData.QuestionAnswer.IndexOf(GGSettings.p1_1) != -1)
                    {
                        answers++;
                    }
                    if (vData.QuestionAnswer.IndexOf(GGSettings.p1_2) != -1)
                    {
                        answers++;
                    }
                    if (vData.QuestionAnswer.IndexOf(GGSettings.p1_3) != -1)
                    {
                        answers++;
                    }
                    if (vData.QuestionAnswer.IndexOf(GGSettings.p1_4) != -1)
                    {
                        answers++;
                    }
                    if (vData.QuestionAnswer.IndexOf(GGSettings.p1_5) != -1)
                    {
                        answers++;
                    }
                    if (vData.QuestionAnswer.IndexOf(GGSettings.p1_6) != -1)
                    {
                        answers++;
                    }
                    if (vData.QuestionAnswer.IndexOf(GGSettings.p1_7) != -1)
                    {
                        answers++;
                    }
                    if (vData.QuestionAnswer.IndexOf(GGSettings.p1_8) != -1)
                    {
                        answers++;
                    }
                    if (answers > 4)
                    {
                        if (!childDietaryDiversityDict.ContainsKey(vData.InfantId.ToString()))
                        {
                            childDietaryDiversityDict.Add(vData.InfantId.ToString(), answers);
                        }
                    }
                }
                var childDietaryDiversityCount = childDietaryDiversityDict.Count;
                var childDietaryDiversityAnswer = Math.Round(hcwInfants.Count() != 0 ? ((double)childDietaryDiversityCount / (double)hcwInfants.Count() * 100) : 0.0);

                // 5 Child Stunting - Number and Proportion (%) of children stunted (< -2SD)
                var childStuntedCount = hcwVisitDataStatus.Where(x => x.Comment == "Stunted" && x.Question == "Length").Select(x => x.InfantId).Distinct().Count();
                var childStuntedAnswer = Math.Round(hcwInfants.Count() != 0 ? ((double)childStuntedCount / (double)hcwInfants.Count() * 100) : 0.0);

                // 6 Child Stunting - Severe Number and Proportion (%) of children severely stunted (<- 3SD)
                var childStuntedSevereCount = hcwVisitDataStatus.Where(x => x.Comment == "Severely stunted" && x.Question == "Length").Select(x => x.InfantId).Distinct().Count();
                var childStuntedSevereAnswer = Math.Round(hcwInfants.Count() != 0 ? ((double)childStuntedSevereCount / (double)hcwInfants.Count() * 100) : 0.0);

                // 7 Moderate Acute Malnutrition - Number and Proportion (%) of children with moderate acute malnutrition (MUAC is between 11.5-12.4)
                var moderateAcuteMalnutritionCount = vd_muacData.Where(x => x.Answer >= 11.5 && x.Answer <= 12.4).Count();
                var moderateAcuteMalnutritionAnswer = Math.Round(hcwInfants.Count() != 0 ? ((double)moderateAcuteMalnutritionCount / (double)hcwInfants.Count() * 100) : 0.0);

                // 8 Severe Acute Malnutrition - Number and Proportion (%) of children with severe acute malnutrition (MUAC is less than 11.5)
                var severeAcuteMalnutritionCount = vd_muacData.Where(x => x.Answer < 11.5).Count();
                var severeAcuteMalnutritionAnswer = Math.Round(hcwInfants.Count() != 0 ? ((double)severeAcuteMalnutritionCount / (double)hcwInfants.Count() * 100) : 0.0);

                // 9 Length Measurements - Number and Proportion (%) of children whose length was measured
                var lengthMeasuredCount = vd_lengthData.Where(x => x.VisitSection == "Growth monitoring (Weight & length)").Select(x => x.InfantId).Distinct().Count();
                var lengthMeasuredAnswer = Math.Round(hcwInfants.Count() != 0 ? ((double)lengthMeasuredCount / (double)hcwInfants.Count() * 100) : 0.0);

                // 10 Weight Measurments - Number and Proportion (%) of children whose height was measured
                var weightMeasuredCount = hcwVisitData.Where(x => x.VisitSection == "Growth monitoring (Weight & length)" && x.Question == "Weight").Select(x => x.InfantId).Distinct().Count();
                var weightMeasuredAnswer = Math.Round(hcwInfants.Count() != 0 ? ((double)weightMeasuredCount / (double)hcwInfants.Count() * 100) : 0.0);

                // 11 MUAC Measurments - Number and Proportion (%) of children whose MUAC was measured
                var muacMeasurementsCount = vd_muacData.Select(x => x.InfantId).Distinct().Count();
                var muacMeasurementsAnswer = Math.Round(hcwInfants.Count() != 0 ? ((double)muacMeasurementsCount / (double)hcwInfants.Count() * 100) : 0.0);

                // 12 Up-to-date Deworming - Number and Proportion (%) of children are up to date with their deworming dosages
                var dewormingCount = vd_deworming.Where(x => x.QuestionAnswer == "true").Select(x => x.InfantId).Distinct().Count();
                var dewormingAnswer = Math.Round(hcwInfants.Count() != 0 ? ((double)dewormingCount / (double)hcwInfants.Count() * 100) : 0.0);

                // 13 Administered Deworming - Number of deworming dosages administeredby CHWs this past month
                // total visits completed for deworming / total children visits that should have taken place during the month 
                var adminDewormingCount = vd_deworming.Select(x => x.Id).Distinct().Count();
                var adminDewormingAnswer = Math.Round(hcwInfantVisitsCount != 0 ? ((double)adminDewormingCount / (double)hcwInfantVisitsCount * 100) : 0.0);

                // 14 Up-to-date Vitamin A - Number and Proportion (%) of children are up to date with their Vitamin A dosages
                var vitaminACount = vd_vitaminData.Where(x => x.QuestionAnswer == "true").Select(x => x.InfantId).Distinct().Count();
                var vitaminAAnswer = Math.Round(hcwInfants.Count() != 0 ? ((double)vitaminACount / (double)hcwInfants.Count() * 100) : 0.0);

                // 15 Administered Vitamin A - Number of Vitamin A dosages administeredby CHWs this past month
                // total visits completed for deworming / total children visits that should have taken place during the month 
                var adminVitaminACount = vd_vitaminData.Select(x => x.InfantId).Distinct().Count();
                var adminVitaminAnswer = Math.Round(hcwInfantVisitsCount != 0 ? ((double)adminVitaminACount / (double)hcwInfantVisitsCount * 100) : 0.0);

                // 16 Exclusive Breastfeeding under 6 months - Children under 6 months who where exclusively breastfeed
                var breastfeedUnder6MonthsCount = vd_eatData.Where(x => x.QuestionAnswer == "Breast milk only").Select(x => x.InfantId).Distinct().Count();
                var breastfeedUnder6MonthsAnswer = Math.Round(hcwInfantsUnder6MonthsIds.Count() != 0 ? ((double)breastfeedUnder6MonthsCount / (double)hcwInfantsUnder6MonthsIds.Count() * 100) : 0.0);

                sheetHeaderData.Add(
                    new List<string>
                    {
                        startDate.ToString("dd-MM-yyyy"),
                        endDate.ToString("dd-MM-yyyy"),
                        quarterText,
                        item.LeagueTypes,
                        item.ProvinceName,
                        item.DistrictName,
                        item.SubDistrictName,
                        item.ClinicName,
                        item.TeamLeadNames,
                        item.FullName,
                        lowBirthWeightCount.ToString(),
                        lowBirthWeightAnswer.ToString(),
                        csgDataCount.ToString(),
                        csgDataAnswer.ToString(),
                        breastfeedingClubCount.ToString(),
                        childDietaryDiversityCount.ToString(),
                        childDietaryDiversityAnswer.ToString(),
                        childStuntedCount.ToString(),
                        childStuntedAnswer.ToString(),
                        childStuntedSevereCount.ToString(),
                        childStuntedSevereAnswer.ToString(),
                        moderateAcuteMalnutritionCount.ToString(),
                        moderateAcuteMalnutritionAnswer.ToString(),
                        severeAcuteMalnutritionCount.ToString(),
                        severeAcuteMalnutritionAnswer.ToString(),
                        lengthMeasuredCount.ToString(),
                        lengthMeasuredAnswer.ToString(),
                        weightMeasuredCount.ToString(),
                        weightMeasuredAnswer.ToString(),
                        muacMeasurementsCount.ToString(),
                        muacMeasurementsAnswer.ToString(),
                        dewormingCount.ToString(),
                        dewormingAnswer.ToString(),
                        adminDewormingCount.ToString(),
                        adminDewormingAnswer.ToString(),
                        vitaminACount.ToString(),
                        vitaminAAnswer.ToString(),
                        adminVitaminACount.ToString(),
                        adminVitaminAnswer.ToString(),
                        breastfeedUnder6MonthsCount.ToString(),
                        breastfeedUnder6MonthsAnswer.ToString()
                    });
            }
            return sheetHeaderData;
        }

        public List<List<string>> GetReferralSummary(IQueryable<GGHealthCareWorker> healthCareWorkers,
                                     DateTime startDate,
                                     DateTime endDate,
                                     string quarterText)
        {
            var sheetHeaderData = new List<List<string>>
            {
                new List<string>
                {
                    "Start Date", "End Date", "Quarter", "League type", "Province", "District", "Sub-district", "Clinic", "TL", "CHW",
                    "Pregnancy / ANC Referrals", "", "Maternal Distress Referrals",  "","Maternal Malnutrition Referrals", "",
                    "Substance Abuse Referrals",  "","Child Support Grant Referrals", "", "Breastfeeding Club Referrals", "",
                    "Developmental Delay Referrals", "", "Growth Faltering Referrals",  "","Vitamin A Referrals", "",
                    "Deworming Referrals", "", "Back Referrals", ""
                },
                new List<string>
                {
                    "", "", "", "", "", "", "", "", "","",
                    "Nr", "%", "Nr", "%", "Nr", "%",
                    "Nr", "%", "Nr", "%", "Nr", "%",
                    "Nr", "%", "Nr", "%", "Nr", "%",
                    "Nr", "%", "Nr", "%"
                }
            };

            var motherReferralNames = new List<string>()
            {
                "Early identification of pregnancy", "Maternal distress", "Maternal malnutrition", "Substance abuse"
            };
            var infantReferralNames = new List<string>()
            {
                "Child support grant", "Developmental delays", "Growth faltering", "Vitamin A not up to date", 
                "Deworming not up to date"
            };

            var allMotherIds = healthCareWorkers.Select(x => x.Mothers).AsEnumerable().SelectMany(x => x).Select(x => (Guid)x.Id);
            var allCaregiverIds = healthCareWorkers.Select(x => x.CaregiverIds).AsEnumerable().SelectMany(x => x);
            var activeInfants = (from infant in _authDbContext.Infants
                                 where allCaregiverIds.Contains((Guid)infant.CaregiverId) && infant.IsActive
                                 select new GGInfantModel
                                 {
                                     Id = infant.Id,
                                     CaregiverId = infant.CaregiverId,
                                 }).AsNoTracking().ToList();

            var allActiveInfantIds = activeInfants.Select(x => (Guid)x.Id).AsEnumerable();


            var allInfantVisitReferrals = (from visitDataStatusReferralTypes in _authDbContext.VisitDataStatusReferralTypes
                                           join referralTypes in _authDbContext.ReferralTypes on visitDataStatusReferralTypes.ReferralTypeId equals referralTypes.Id
                                           join visitDataStatus in _authDbContext.VisitDataStatus on visitDataStatusReferralTypes.VisitDataStatusId equals visitDataStatus.Id
                                           join visitData in _authDbContext.VisitData on visitDataStatus.VisitDataId equals visitData.Id 
                                           join visit in _authDbContext.Visits on visitData.VisitId equals visit.Id 
                                           where allActiveInfantIds.Contains((Guid)visit.InfantId) &&
                                               visitData.InsertedDate.Date >= startDate &&
                                               visitData.InsertedDate.Date <= endDate && 
                                               infantReferralNames.Contains(referralTypes.Name)

                                           select new
                                           {
                                               visit.InfantId,
                                               visitDataStatus.BackReferralCompleted,
                                               referralTypes.Name
                                           }).AsNoTracking().ToList();


            var allMotherVisitReferrals = (from visitDataStatusReferralTypes in _authDbContext.VisitDataStatusReferralTypes
                                           join referralTypes in _authDbContext.ReferralTypes on visitDataStatusReferralTypes.ReferralTypeId equals referralTypes.Id
                                           join visitDataStatus in _authDbContext.VisitDataStatus on visitDataStatusReferralTypes.VisitDataStatusId equals visitDataStatus.Id
                                           join visitData in _authDbContext.VisitData on visitDataStatus.VisitDataId equals visitData.Id
                                           join visit in _authDbContext.Visits on visitData.VisitId equals visit.Id
                                           where allMotherIds.Contains((Guid)visit.MotherId) &&
                                               visitData.InsertedDate.Date >= startDate &&
                                               visitData.InsertedDate.Date <= endDate && 
                                               motherReferralNames.Contains(referralTypes.Name)
                                           select new
                                           {
                                               visit.MotherId,
                                               visitDataStatus.BackReferralCompleted,
                                               referralTypes.Name
                                           }).AsNoTracking().ToList();

            var allBreastfeedingReferrals = (from visitData in _authDbContext.VisitData
                                             join visit in _authDbContext.Visits on visitData.VisitId equals visit.Id
                                             where allActiveInfantIds.Contains((Guid)visit.InfantId)
                                                 && visitData.Question == "Would you like to join a breastfeeding club?"
                                                 && visitData.InsertedDate.Date >= startDate
                                                 && visitData.InsertedDate.Date <= endDate
                                             select new
                                             {
                                                 visit.InfantId,
                                                 visitData.QuestionAnswer
                                             }
                                            ).AsNoTracking().ToList();

            foreach (var item in healthCareWorkers)
            {
                var hcwInfants = activeInfants.Where(x => item.CaregiverIds.Contains((Guid)x.CaregiverId)).Select(x => x).ToList();
                var hcwInfantIds = hcwInfants.Select(x => x.Id).AsEnumerable().ToHashSet();
                var hcwMotherIds = item.Mothers.Select(x => x.Id).AsEnumerable().ToHashSet();

                var hcwMotherVisitReferrals = allMotherVisitReferrals.Where(x => hcwMotherIds.Contains((Guid)x.MotherId));
                var hcwInfantVisitReferrals = allInfantVisitReferrals.Where(x => hcwInfantIds.Contains((Guid)x.InfantId));

                var hcwMotherBackReferrals = hcwMotherVisitReferrals.Where(x => x.BackReferralCompleted == true).Select(x => x.MotherId);
                var hcwInfantBackReferrals = hcwInfantVisitReferrals.Where(x => x.BackReferralCompleted == true).Select(x => x.InfantId);

                var hcwBreastFeedingReferrals = allBreastfeedingReferrals.Where(x => hcwInfantIds.Contains((Guid)x.InfantId));

                // 1 Pregnancy/ANC Referrals - Number and Proportion (%) of referrals for Early Identification of Pregnancy
                var pregnancyReferralsCount = hcwMotherVisitReferrals.Where(x => x.Name == "Early identification of pregnancy")
                                                                     .Select(x => x.MotherId).Distinct().Count();
                var pregnancyReferralsAvg = hcwMotherVisitReferrals.Count() != 0 ? ((double)pregnancyReferralsCount / (double)hcwMotherVisitReferrals.Count() * 100) : 0.0;
                var pregnancyReferralsAnswer = Math.Round(pregnancyReferralsAvg);

                // 2 Maternal Distress Referrals - Number and Proportion (%) of referrals made for Maternal distress
                var maternalDistressCount = hcwMotherVisitReferrals.Where(x => x.Name == "Maternal distress")
                                                                   .Select(x => x.MotherId).Distinct().Count();
                var maternalDistressAvg = hcwMotherVisitReferrals.Count() != 0 ? ((double)maternalDistressCount / (double)hcwMotherVisitReferrals.Count() * 100) : 0.0;
                var maternalDistressAnswer = Math.Round(maternalDistressAvg);

                // 3 Maternal Malnutrition Referrals - Number and Proportion (%) of referrals made for Maternal Malnutrition
                var maternalMalnutritionCount = hcwMotherVisitReferrals.Where(x => x.Name == "Maternal malnutrition")
                                                                        .Select(x => x.MotherId).Distinct().Count();
                var maternalMalnutritionAvg = hcwMotherVisitReferrals.Count() != 0 ? ((double)maternalMalnutritionCount / (double)hcwMotherVisitReferrals.Count() * 100) : 0.0;
                var maternalMalnutritionAnswer = Math.Round(maternalMalnutritionAvg);

                // 4 Substance Abuse Referrals - Number and Proportion (%) of referrals  made for Substance Abuse
                var substanceAbuseCount = hcwMotherVisitReferrals.Where(x => x.Name == "Substance abuse")
                                                                 .Select(x => x.MotherId).Distinct().Count();
                var substanceAbuseAvg = hcwMotherVisitReferrals.Count() != 0 ? ((double)substanceAbuseCount / (double)hcwMotherVisitReferrals.Count() * 100) : 0.0;
                var substanceAbuseAnswer = Math.Round(substanceAbuseAvg);

                // 5 Child Support Grant Referrals - Number and Proportion (%) of referrals were made for Child Support Grants
                var childSupportCount = hcwInfantVisitReferrals.Where(x => x.Name == "Child support grant")
                                                                .Select(x => x.InfantId).Distinct().Count();
                var childSupportAvg = hcwInfantVisitReferrals.Count() != 0 ? ((double)childSupportCount / (double)hcwInfantVisitReferrals.Count() * 100) : 0.0;
                var childSupportAnswer = Math.Round(childSupportAvg);

                // 6 Breastfeeding Club Referrals - Number and Proportion (%) of referrals made to a breastfeeding support club
                var breastfeedClubReferralCount = hcwBreastFeedingReferrals.Where(x => x.QuestionAnswer == "true").Select(x => x.InfantId).Distinct().Count();
                var breastfeedClubReferralAvg = allBreastfeedingReferrals.Count() != 0 ? ((double)breastfeedClubReferralCount / (double)allBreastfeedingReferrals.Count() * 100) : 0.0;
                var breastfeedClubReferralAnswer = Math.Round(breastfeedClubReferralAvg);

                // 7 Developmental Delay Referrals -Number and Proportion (%) of referrals made for developmental delays
                var developmentalDelayCount = hcwInfantVisitReferrals.Where(x => x.Name == "Developmental delays")
                                                                        .Select(x => x.InfantId).Distinct().Count();
                var developmentalDelayAvg = hcwInfantVisitReferrals.Count() != 0 ? ((double)developmentalDelayCount / (double)hcwInfantVisitReferrals.Count() * 100) : 0.0;
                var developmentalDelayAnswer = Math.Round(developmentalDelayAvg);

                // 8 Growth Faltering Referrals - Number and Proportion (%) of referrals made for growth faltering
                var growthFalteringCount = hcwInfantVisitReferrals.Where(x => x.Name == "Growth faltering")
                                                                    .Select(x => x.InfantId).Distinct().Count();
                var growthFalteringAvg = hcwInfantVisitReferrals.Count() != 0 ? ((double)growthFalteringCount / (double)hcwInfantVisitReferrals.Count() * 100) : 0.0;
                var growthFalteringAnswer = Math.Round(growthFalteringAvg);

                // 9 Vitamin A Referrals - Number and Proportion (%) of referrals made for vitamin A
                var vitaminACount = hcwInfantVisitReferrals.Where(x => x.Name == "Vitamin A not up to date")
                                                            .Select(x => x.InfantId).Distinct().Count();
                var vitaminAAvg = allInfantVisitReferrals.Count() != 0 ? ((double)vitaminACount / (double)allInfantVisitReferrals.Count() * 100) : 0.0;
                var vitaminAAverage = Math.Round(vitaminAAvg);

                // 10 Deworming Referrals - Number and Proportion (%) of referrals made for deworming
                var dewormingCount = hcwInfantVisitReferrals.Where(x => x.Name == "Deworming not up to date")
                                                            .Select(x => x.InfantId).Distinct().Count();
                var dewormingAvg = hcwInfantVisitReferrals.Count() != 0 ? ((double)dewormingCount / (double)hcwInfantVisitReferrals.Count() * 100) : 0.0;
                var dewormingAverage = Math.Round(dewormingAvg);

                // 11 Back Referrals - Number and Proportion (%) of back referrals did this team receive
                var backReferralsCount = hcwMotherBackReferrals.Count() + hcwInfantBackReferrals.Count();
                var totalReferrals = hcwMotherVisitReferrals.Count() + hcwInfantVisitReferrals.Count();
                var backReferralsAvg = totalReferrals != 0 ? ((double)backReferralsCount / (double)totalReferrals * 100) : 0.0;
                var backReferralsAnswer = Math.Round(backReferralsAvg);

                sheetHeaderData.Add(
                    new List<string>
                    {
                        startDate.ToString("dd-MM-yyyy"),
                        endDate.ToString("dd-MM-yyyy"),
                        quarterText,
                        item.LeagueTypes,
                        item.ProvinceName,
                        item.DistrictName,
                        item.SubDistrictName,
                        item.ClinicName,
                        item.TeamLeadNames,
                        item.FullName,
                        pregnancyReferralsCount.ToString(),
                        pregnancyReferralsAnswer.ToString(),
                        maternalDistressCount.ToString(),
                        maternalDistressAnswer.ToString(),
                        maternalMalnutritionCount.ToString(),
                        maternalMalnutritionAnswer.ToString(),
                        substanceAbuseCount.ToString(),
                        substanceAbuseAnswer.ToString(),
                        childSupportCount.ToString(),
                        childSupportAnswer.ToString(),
                        breastfeedClubReferralCount.ToString(),
                        breastfeedClubReferralAnswer.ToString(),
                        developmentalDelayCount.ToString(),
                        developmentalDelayAnswer.ToString(),
                        growthFalteringCount.ToString(),
                        growthFalteringAnswer.ToString(),
                        vitaminACount.ToString(),
                        vitaminAAverage.ToString(),
                        dewormingCount.ToString(),
                        dewormingAverage.ToString(),
                        backReferralsCount.ToString(),
                        backReferralsAnswer.ToString()
                    });
            }
            return sheetHeaderData;
        }

        public List<List<string>> GetOtherSummary(IQueryable<GGHealthCareWorker> healthCareWorkers,
                                     DateTime startDate,
                                     DateTime endDate,
                                     string quarterText)
        {
            var sheetHeaderData = new List<List<string>>
            {
                new List<string>
                {
                    "Start Date", "End Date", "Quarter", "League type", "Province", "District", "Sub-district", "Clinic", "TL", "CHW",
                    "Scheduled visits", "",
                    "Completed visits", "",
                    "Child HIV number & proportion", "",
                    "Mother has ID", "",
                    "Child has birth certificate", "",
                    "Child has Road to Health booklet", "",
                    "Danger signs: child & mother", "",
                    "Child feeding: formula, mixed feeding", "",
                    "Maternal Diet", "",
                    "Child clinic visits", "",
                    "Age relevant Immunizations up to date", "",
                    "ANC visit completed", "",
                    "Child development screening", "",
                    "Child Support Grant: qualified", "",
                    "Child Support Grant: applied", "",
                    "Child Support Grant: reasons for not applying",
                    "Child Referrals", "",
                    "Mother Referrals", ""
                },
                new List<string>
                {
                    "", "", "", "", "", "", "", "", "","",
                    "Nr", "%", "Nr", "%","Nr", "%","Nr", "%",
                    "Nr", "%","Nr", "%","Nr", "%","Nr", "%",
                    "Nr", "%","Nr", "%","Nr", "%","Nr", "%",
                    "Nr", "%",
                    "Nr", "%",
                    "Nr", "%",
                    "Reasons", "Nr", "%","Nr", "%",
                }
            };

            var questions = new List<string>()
            {
                "Is {client} HIV positive?",
                "Does {client} have an ID document?",
                "Does {client} have a birth certificate?",
                "Does the caregiver have {client}'s Road to Health Book?",
                "Tick the danger signs {client} is experiencing:",
                "What did {client} eat or drink in the last 24 hours?",
                "Did the baby have the {age} immunisation?",
                "Did the baby have the 6 month immunisation?",
                "Does {client} qualify for CSG??",
                "Has {client} applied for a CSG?",
                "Why has {client} not applied for a CSG?",
                "What did {client} eat?"
            };
            var childReferrals = new List<string>()
            {
                "Child birth certificate",
                "Child support grant",
                "Clinic visits not up to date",
                "Danger signs - child",
                "Developmental delays",
                "Deworming not up to date",
                "Early identification of pregnancy",
                "Growth faltering",
                "Immunisation not up to date",
                "Low birth length",
                "Low birth weight",
                "Moderate acute malnutrition",
                "Obese",
                "Overweight",
                "Severe acute malnutrition",
                "Severely stunted",
                "Severely underweight",
                "Stunted",
                "Underweight",
                "Vitamin A not up to date"
            };

            var motherReferrals = new List<string>()
            {
                "Caregiver ID book",
                "Clinic visits not up to date",
                "Danger signs - child's mother",
                "Danger signs - pregnant mom",
                "Maternal distress",
                "Maternal malnutrition",
                "Substance abuse"
            };

            var allMotherIds = healthCareWorkers.Select(x => x.Mothers).AsEnumerable().SelectMany(x => x).Select(x => (Guid)x.Id);
            var allCaregiverIds = healthCareWorkers.Select(x => x.CaregiverIds).AsEnumerable().SelectMany(x => x);
            var activeInfants = (from infant in _authDbContext.Infants
                                 where allCaregiverIds.Contains((Guid)infant.CaregiverId) && infant.IsActive
                                 select new GGInfantModel
                                 {
                                     Id = infant.Id,
                                     CaregiverId = infant.CaregiverId,
                                 }).AsNoTracking().AsQueryable().ToArray();

            var allActiveInfantIds = activeInfants.Select(x => (Guid)x.Id).AsEnumerable();

            var allVisitData = (from visitData in _authDbContext.VisitData
                                join visit in _authDbContext.Visits on visitData.VisitId equals visit.Id
                                where (allMotherIds.Contains((Guid)visit.MotherId) || allActiveInfantIds.Contains((Guid)visit.InfantId))
                                        && questions.Contains(visitData.Question)
                                        && visitData.InsertedDate.Date >= startDate
                                        && visitData.InsertedDate.Date <= endDate
                                select new
                                {
                                    visit.Id,
                                    visit.DueDate,
                                    visit.ActualVisitDate,
                                    visit.MotherId,
                                    visit.InfantId,
                                    visit.Attended,
                                    visitData.Question,
                                    visitData.QuestionAnswer,
                                    visitData.VisitSection
                                }
                                ).AsNoTracking().AsQueryable().ToArray();

            var developmentScreeningData = (from visitData in _authDbContext.VisitData
                                            join visit in _authDbContext.Visits on visitData.VisitId equals visit.Id
                                            where (allActiveInfantIds.Contains((Guid)visit.InfantId))
                                                    && questions.Contains(visitData.Question)
                                                    && visitData.InsertedDate.Date >= startDate
                                                    && visitData.InsertedDate.Date <= endDate
                                                    && visitData.VisitSection == "Developmental screening"
                                            select new
                                            {
                                                visit.Id,
                                                visit.InfantId,
                                                visitData.Question,
                                                visitData.QuestionAnswer,
                                                visitData.VisitSection
                                            }
                                ).AsNoTracking().AsQueryable().ToArray();


            var allVisits = allVisitData.Where(x => x.Attended)
                                    .Select(x => new { x.InfantId, x.MotherId, x.Attended, x.DueDate }).Distinct();

            var allInfantVisitReferrals = (from visitDataStatusReferralTypes in _authDbContext.VisitDataStatusReferralTypes
                                           join referralTypes in _authDbContext.ReferralTypes on visitDataStatusReferralTypes.ReferralTypeId equals referralTypes.Id
                                           join visitDataStatus in _authDbContext.VisitDataStatus on visitDataStatusReferralTypes.VisitDataStatusId equals visitDataStatus.Id
                                           join visitData in _authDbContext.VisitData on visitDataStatus.VisitDataId equals visitData.Id
                                           join visit in _authDbContext.Visits on visitData.VisitId equals visit.Id
                                           where allActiveInfantIds.Contains((Guid)visit.InfantId) &&
                                               visitData.InsertedDate.Date >= startDate &&
                                               visitData.InsertedDate.Date <= endDate &&
                                               childReferrals.Contains(referralTypes.Name)
                                           select new
                                           {
                                               visit.InfantId
                                           }).AsNoTracking().AsQueryable().ToArray();

            var allMotherVisitReferrals = (from visitDataStatusReferralTypes in _authDbContext.VisitDataStatusReferralTypes
                                           join referralTypes in _authDbContext.ReferralTypes on visitDataStatusReferralTypes.ReferralTypeId equals referralTypes.Id
                                           join visitDataStatus in _authDbContext.VisitDataStatus on visitDataStatusReferralTypes.VisitDataStatusId equals visitDataStatus.Id
                                           join visitData in _authDbContext.VisitData on visitDataStatus.VisitDataId equals visitData.Id
                                           join visit in _authDbContext.Visits on visitData.VisitId equals visit.Id
                                           where allMotherIds.Contains((Guid)visit.MotherId) &&
                                               visitData.InsertedDate.Date >= startDate &&
                                               visitData.InsertedDate.Date <= endDate &&
                                               motherReferrals.Contains(referralTypes.Name)
                                           select new
                                           {
                                               visit.MotherId
                                           }).AsNoTracking().AsQueryable().ToArray();

            foreach (var item in healthCareWorkers)
            {

                var hcwInfants = activeInfants.Where(x => item.CaregiverIds.Contains((Guid)x.CaregiverId)).Select(x => x);
                var hcwInfantIds = hcwInfants.Select(x => x.Id);
                var hcwMotherIds = item.Mothers.Select(x => x.Id).Distinct();

                var hcwVisitData = allVisitData.Where(x => ((x.InfantId.HasValue && hcwInfantIds.Contains((Guid)x.InfantId)) || (x.MotherId.HasValue && hcwMotherIds.Contains((Guid)x.MotherId)))
                                                            ).Select(x => new { x.Question, x.QuestionAnswer, x.InfantId, x.MotherId, x.Id }).Distinct();

                var hcwVisits = allVisits.Where(x => x.InfantId.HasValue && hcwInfantIds.Contains((Guid)x.InfantId) || x.MotherId.HasValue && hcwMotherIds.Contains((Guid)x.MotherId)).Distinct();
                var hcwDevelopmentScreeningData = developmentScreeningData.Where(x => (hcwInfantIds.Contains((Guid)x.InfantId))
                                                            ).Distinct();

                var hcwInfantVisitReferrals = allInfantVisitReferrals.Where(x => hcwInfantIds.Contains((Guid)x.InfantId));
                var hcwMotherVisitReferrals = allMotherVisitReferrals.Where(x => hcwMotherIds.Contains((Guid)x.MotherId));


                // 1 Scheduled visits: Total, overdue, upcoming
                var scheduledVisitsCount = hcwVisits.Where(x => !x.Attended && x.DueDate.Value > DateTime.Now.Date).Distinct().Count();
                var scheduledVisitsAvg = hcwVisits.Count() != 0 ? ((double)scheduledVisitsCount / (double)hcwVisits.Count() * 100) : 0.0;
                var scheduledVisitsAnswer = Math.Round(scheduledVisitsAvg);

                // 2 Completed visits: Total, answered questions
                var completedVisitsCount = hcwVisits.Where(x => x.Attended).Distinct().Count();
                var completedVisitsAvg = hcwVisits.Count() != 0 ? ((double)completedVisitsCount / (double)hcwVisits.Count() * 100) : 0.0;
                var completedVisitsAnswer = Math.Round(completedVisitsAvg);

                // 3 Child HIV number & proportion
                var allChildHIVCount = hcwVisitData.Where(x => x.Question == "Is {client} HIV positive?").Select(x => x.InfantId).Distinct().Count();
                var childHIVCount = hcwVisitData.Where(x => x.Question == "Is {client} HIV positive?" && x.QuestionAnswer == "true").Select(x => x.InfantId).Distinct().Count();
                var childHIVAvg = allChildHIVCount != 0 ? ((double)childHIVCount / (double)allChildHIVCount * 100) : 0.0;
                var childHIVAnswer = Math.Round(childHIVAvg);

                // 4 Mother has ID
                var allMotherIDCount = hcwVisitData.Where(x => x.Question == "Does {client} have an ID document?").Select(x => x.MotherId).Distinct().Count();
                var motherIDCount = hcwVisitData.Where(x => x.Question == "Does {client} have an ID document?" && x.QuestionAnswer == "true").Select(x => x.MotherId).Distinct().Count();
                var motherIdAvg = allMotherIDCount != 0 ? ((double)motherIDCount / (double)allMotherIDCount * 100) : 0.0;
                var motherIdAnswer = Math.Round(motherIdAvg);

                // 5 "Child has birth certificate",
                var allChildBirthCount = hcwVisitData.Where(x => x.Question == "Does {client} have a birth certificate?").Select(x => x.InfantId).Distinct().Count();
                var childBirthCount = hcwVisitData.Where(x => x.Question == "Does {client} have a birth certificate?" && x.QuestionAnswer == "true").Select(x => x.InfantId).Distinct().Count();
                var childBirthAvg = allChildBirthCount != 0 ? ((double)childBirthCount / (double)allChildBirthCount * 100) : 0.0;
                var childBirthAnswer = Math.Round(childBirthAvg);

                // 6 "Child has Road to Health booklet",
                var allHealthBookletCount = hcwVisitData.Where(x => x.Question == "Does the caregiver have {client}'s Road to Health Book?").Select(x => x.InfantId).Distinct().Count();
                var healthBookletCount = hcwVisitData.Where(x => x.Question == "Does the caregiver have {client}'s Road to Health Book?" && x.QuestionAnswer == "true").Select(x => x.InfantId).Distinct().Count();
                var healthBookletAvg = allHealthBookletCount != 0 ? ((double)healthBookletCount / (double)allHealthBookletCount * 100) : 0.0;
                var healthBookletAnswer = Math.Round(healthBookletAvg);

                // 7 "Danger signs: child & mother",
                var allDangerSignsCount = hcwVisitData.Where(x => x.Question == "Tick the danger signs {client} is experiencing:").Select(x => x.Id).Distinct().Count();
                var dangerSignsCount = hcwVisitData.Where(x => x.Question == "Tick the danger signs {client} is experiencing:" && x.QuestionAnswer != "None of the above").Select(x => x.Id).Distinct().Count();
                var dangerSignsAvg = allDangerSignsCount != 0 ? ((double)dangerSignsCount / (double)allDangerSignsCount * 100) : 0.0;
                var dangerSignsAnswer = Math.Round(dangerSignsAvg);

                // 8 "Child feeding: formula, mixed feeding",
                var allChildFeedingCount = hcwVisitData.Where(x => x.Question == "What did {client} eat or drink in the last 24 hours?").Select(x => x.InfantId).Distinct().Count();
                var childFeedingCount = hcwVisitData.Where(x => x.Question == "What did {client} eat or drink in the last 24 hours?" && (x.QuestionAnswer == "Formula milk only" || x.QuestionAnswer == "Mixed feeding")).Select(x => x.InfantId).Distinct().Count();
                var childFeedingAvg = allChildFeedingCount != 0 ? ((double)childFeedingCount / (double)allChildBirthCount * 100) : 0.0;
                var childFeedingAnswer = Math.Round(childFeedingAvg);

                // 9 "Maternal Diet"
                var maternalDietData = hcwVisitData.Where(x => x.Question == "What did {client} eat?");
                var maternalDietDict = new Dictionary<string, int>();
                foreach (var vData in maternalDietData.ToArray())
                {
                    var answers = 0;
                    if (vData.QuestionAnswer.IndexOf(GGSettings.p1_2) != -1)
                    {
                        answers++;
                    }
                    if (vData.QuestionAnswer.IndexOf(GGSettings.p1_3) != -1)
                    {
                        answers++;
                    }
                    if (vData.QuestionAnswer.IndexOf(GGSettings.p1_4) != -1)
                    {
                        answers++;
                    }
                    if (vData.QuestionAnswer.IndexOf(GGSettings.p1_5) != -1)
                    {
                        answers++;
                    }
                    if (vData.QuestionAnswer.IndexOf(GGSettings.p1_6) != -1)
                    {
                        answers++;
                    }
                    if (vData.QuestionAnswer.IndexOf(GGSettings.p1_7) != -1)
                    {
                        answers++;
                    }
                    if (vData.QuestionAnswer.IndexOf(GGSettings.p1_8) != -1)
                    {
                        answers++;
                    }
                    if (answers > 4)
                    {
                        if (!maternalDietDict.ContainsKey(vData.MotherId.ToString()))
                        {
                            maternalDietDict.Add(vData.MotherId.ToString(), answers);
                        }
                    }
                }
                var maternalDietCount = maternalDietDict.Count;
                var maternalDietAvg = hcwMotherIds.Count() != 0 ? ((double)maternalDietCount / (double)hcwMotherIds.Count() * 100) : 0.0;
                var maternalDietAnswer = Math.Round(maternalDietAvg);

                // 10 "Child clinic visits",
                var childClinicVisitCount = hcwVisits.Where(x => x.Attended && x.InfantId.HasValue && hcwInfantIds.Contains((Guid)x.InfantId)).Select(x => x.InfantId).Distinct().Count();
                var childClinicVisitAvg = hcwInfants.Count() != 0 ? ((double)childClinicVisitCount / (double)hcwInfants.Count() * 100) : 0.0;
                var childClinicVisitAnswer = Math.Round(childClinicVisitAvg);

                // 11 "Age relevant Immunizations up to date",
                var allImmunisationsCount = hcwVisitData.Where(x => (x.Question == "Did the baby have the {age} immunisation?" || x.Question == "Did the baby have the 6 month immunisation?")).Select(x => x.InfantId).Distinct().Count();
                var immunisationsCount = hcwVisitData.Where(x => (x.Question == "Did the baby have the {age} immunisation?" || x.Question == "Did the baby have the 6 month immunisation?") && x.QuestionAnswer == "true").Select(x => x.InfantId).Distinct().Count();
                var immunisationsAvg = allImmunisationsCount != 0 ? ((double)immunisationsCount / (double)allImmunisationsCount * 100) : 0.0;
                var immunisationsAnswer = Math.Round(immunisationsAvg);

                // 12 "ANC visit completed",
                var ANCVisitCompletedCount = hcwVisits.Where(x => x.Attended && x.MotherId.HasValue && hcwMotherIds.Contains((Guid)x.MotherId)).Select(x => x.MotherId).Distinct().Count();
                var ANCVisitCompletedAvg = hcwMotherIds.Count() != 0 ? ((double)ANCVisitCompletedCount / (double)hcwMotherIds.Count() * 100) : 0.0;
                var ANCVisitCompletedAnswer = Math.Round(ANCVisitCompletedAvg);

                // 13 "Child development screening",
                var childDevelopmentScreeningCount = hcwDevelopmentScreeningData.Select(x => x.InfantId).Distinct().Count();
                var childDevelopmentScreeningAvg = hcwInfants.Count() != 0 ? ((double)childDevelopmentScreeningCount / (double)hcwInfants.Count() * 100) : 0.0;
                var childDevelopmentScreeningAnswer = Math.Round(childDevelopmentScreeningAvg);

                // 14 "Child Support Grant: qualified",
                var allCSGQualifiedCount = hcwVisitData.Where(x => x.Question == "Does {client} qualify for CSG?").Select(x => x.InfantId).Distinct().Count();
                var cSGQualifiedCount = hcwVisitData.Where(x => x.Question == "Does {client} qualify for CSG?" && x.QuestionAnswer == "true").Select(x => x.InfantId).Distinct().Count();
                var cSGQualifiedAvg = allCSGQualifiedCount != 0 ? ((double)cSGQualifiedCount / (double)allCSGQualifiedCount * 100) : 0.0;
                var cSGQualifiedAnswer = Math.Round(cSGQualifiedAvg);

                // 15 "Child Support Grant: applied",
                var allCSGAppliedCount = hcwVisitData.Where(x => x.Question == "Has {client} applied for a CSG?").Select(x => x.InfantId).Distinct().Count();
                var cSGAppliedCount = hcwVisitData.Where(x => x.Question == "Has {client} applied for a CSG?" && x.QuestionAnswer == "true").Select(x => x.InfantId).Distinct().Count();
                var cSGAppliedAvg = allCSGAppliedCount != 0 ? ((double)cSGAppliedCount / (double)allCSGAppliedCount * 100) : 0.0;
                var cSGAppliedAnswer = Math.Round(cSGAppliedAvg);

                // 16 "Child Support Grant: reasons for not applying",
                var cSGReasonAnswer = hcwVisitData.Where(x => x.Question == "Why has {client} not applied for a CSG?" && x.QuestionAnswer != "").Select(x => x.QuestionAnswer).Distinct().ToArray();

                // 17 "Child Referrals: Birth certificate, Clinic check up, danger signs, immunizations",
                var childReferralsCount = hcwInfantVisitReferrals.Select(x => x.InfantId).Distinct().Count();
                var childReferralsAvg = hcwInfants.Count() != 0 ? ((double)childReferralsCount / (double)hcwInfants.Count() * 100) : 0.0;
                var childReferralsAnswer = Math.Round(childReferralsAvg);

                // 18 "Mother Referrals: clinic visit, danger signs, ID document, MUAC"
                var motherReferralsCount = hcwMotherVisitReferrals.Select(x => x.MotherId).Distinct().Count();
                var motherReferralsAvg = hcwMotherIds.Count() != 0 ? ((double)motherReferralsCount / (double)hcwMotherIds.Count() * 100) : 0.0;
                var motherReferralsAnswer = Math.Round(motherReferralsAvg);

                sheetHeaderData.Add(
                    new List<string>
                    {
                        startDate.ToString("dd-MM-yyyy"),
                        endDate.ToString("dd-MM-yyyy"),
                        quarterText,
                        item.LeagueTypes,
                        item.ProvinceName,
                        item.DistrictName,
                        item.SubDistrictName,
                        item.ClinicName,
                        item.TeamLeadNames,
                        item.FullName,
                        scheduledVisitsCount.ToString(),
                        scheduledVisitsAnswer.ToString(),
                        completedVisitsCount.ToString(),
                        completedVisitsAnswer.ToString(),
                        childHIVCount.ToString(),
                        childHIVAnswer.ToString(),
                        motherIDCount.ToString(),
                        motherIdAnswer.ToString(),
                        childBirthCount.ToString(),
                        childBirthAnswer.ToString(),
                        healthBookletCount.ToString(),
                        healthBookletAnswer.ToString(),
                        dangerSignsCount.ToString(),
                        dangerSignsAnswer.ToString(),
                        childFeedingCount.ToString(),
                        childFeedingAnswer.ToString(),
                        maternalDietCount.ToString(),
                        maternalDietAnswer.ToString(),
                        childClinicVisitCount.ToString(),
                        childClinicVisitAnswer.ToString(),
                        immunisationsCount.ToString(),
                        immunisationsAnswer.ToString(),
                        ANCVisitCompletedCount.ToString(),
                        ANCVisitCompletedAnswer.ToString(),
                        childDevelopmentScreeningCount.ToString(),
                        childDevelopmentScreeningAnswer.ToString(),
                        cSGQualifiedCount.ToString(),
                        cSGQualifiedAnswer.ToString(),
                        cSGAppliedCount.ToString(),
                        cSGAppliedAnswer.ToString(),
                        string.Join(", ", cSGReasonAnswer),
                        childReferralsCount.ToString(),
                        childReferralsAnswer.ToString(),
                        motherReferralsCount.ToString(),
                        motherReferralsAnswer.ToString()
                    });
            }
            return sheetHeaderData;
        }

        public Dictionary<string, List<List<string>>> GenerateGGStats(Guid userId, DateTime startDate, DateTime endDate, String sheetSearch, List<string> clinicSearch = null, List<Guid> provinceSearch = null, List<Guid> districtSearch = null, List<Guid> subDistrictSearch = null)
        {
            if (sheetSearch == "") {
                throw new ArgumentException("Selected report type is empty");
            }

            var sheet1Name = $"Client Case Summary";
            var sheet2Name = $"Maternal Health & Nutrition";
            var sheet3Name = $"Child Health & Nutrition";
            var sheet4Name = $"Referrals";
            var sheet5Name = $"Other";

            var quarterText =
                endDate.Month >= 1 && endDate.Month <= 3 ? "1"
                : endDate.Month >= 4 && endDate.Month <= 6 ? "2"
                : endDate.Month >= 7 && endDate.Month <= 9 ? "3"
                : "4";

            var clinicRepo = _repoFactory.CreateGenericRepository<Clinic>(userContext: userId);
            var clinics = clinicRepo.GetAll()
                                    .Where(clinic => clinic.IsActive && clinic.HealthCareWorkers.Count > 0)
                                    .AsNoTracking().AsQueryable();

            if (clinicSearch != null && clinicSearch.Any())
            {
                clinics = clinics.Where(x => clinicSearch.Contains(x.Name));
            }
            if (provinceSearch != null && provinceSearch.Any())
            {
                clinics = clinics.Where(x => provinceSearch.Contains(x.SubDistrict.District.ProvinceId));
            }
            if (districtSearch != null && districtSearch.Any())
            {
                clinics = clinics.Where(x => districtSearch.Contains(x.SubDistrict.DistrictId));
            }
            if (subDistrictSearch != null && subDistrictSearch.Any())
            {
                clinics = clinics.Where(x => subDistrictSearch.Contains((Guid)x.SubDistrictId));
            }

            var clinicNames = clinics.Select(x => x.Name).Distinct();
            var workers = clinics.SelectMany(x => x.HealthCareWorkers).Where(x => x.IsActive && x.IsRegistered).Select(x =>
                                                new GGHealthCareWorker(
                                                    x.Id,
                                                    x.Clinic.Id,
                                                    x.Clinic.Name,
                                                    x.User.FullName,
                                                    (Guid)x.UserId,
                                                    x.Caregivers.Select(x => x.Id).Distinct().ToList(),
                                                    x.Clinic.SubDistrict.District.Province.Description,
                                                    x.Clinic.SubDistrict.District.Name,
                                                    x.Clinic.SubDistrict.Name,
                                                    x.Clinic.TeamLeads.Select(x => x.TeamLead.User.FullName).Distinct().ToList(),
                                                    x.Clinic.Leagues.Select(x => x.League.LeagueType.Name).Distinct().ToList(),
                                                    x.Mothers.Where(x => x.IsActive).Select(x => new GGMother(x.Id, Convert.ToInt32(x.Age), x.ExpectedDateOfDelivery, x.InsertedDate)).ToList()
                                                )
                                            );

            var spreadSheets = new Dictionary<string, List<List<string>>>();
            if (sheetSearch == sheet1Name)
            {
                spreadSheets.Add(sheet1Name, GetClientCaseSummary(workers, startDate.Date, endDate.Date, quarterText));
            }
            else if (sheetSearch == sheet2Name)
            {
                spreadSheets.Add(sheet2Name, GetMaternalHealthSummary(workers, startDate.Date, endDate.Date, quarterText));
            }
            else if (sheetSearch == sheet3Name)
            {
                spreadSheets.Add(sheet3Name, GetChildHealthSummary(workers, startDate.Date, endDate.Date, quarterText));
            }
            else if (sheetSearch == sheet4Name)
            {
                spreadSheets.Add(sheet4Name, GetReferralSummary(workers, startDate.Date, endDate.Date, quarterText));
            }
            else if (sheetSearch == sheet5Name)
            {
                spreadSheets.Add(sheet5Name, GetOtherSummary(workers, startDate.Date, endDate.Date, quarterText));
            }

            return spreadSheets;
        }

    }
}
