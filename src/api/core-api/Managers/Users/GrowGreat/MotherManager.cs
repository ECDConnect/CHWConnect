using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect;
using EcdLink.Api.CoreApi.Managers.Visits;
using ECDLink.Abstractrions.Constants;
using ECDLink.Abstractrions.Enums;
using ECDLink.Core.Extensions;
using ECDLink.Core.Services.Interfaces;
using ECDLink.DataAccessLayer.Context;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.DataAccessLayer.Entities.Documents;
using ECDLink.DataAccessLayer.Entities.Notifications;
using ECDLink.DataAccessLayer.Entities.Users;
using ECDLink.DataAccessLayer.Entities.Visits;
using ECDLink.DataAccessLayer.Managers;
using ECDLink.DataAccessLayer.Repositories.Factories;
using ECDLink.DataAccessLayer.Repositories.Generic.Base;
using ECDLink.Security;
using ECDLink.Security.Extensions;
using FileSignatures.Formats;
using HotChocolate;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Threading.Tasks;

namespace EcdLink.Api.CoreApi.Managers.Users.CHWConnect
{
    public class MotherManager : BaseManager
    {
        private IHttpContextAccessor _contextAccessor;
        private IGenericRepositoryFactory _repoFactory;
        private HealthCareWorkerManager _healthCareWorkerManager;
        private InfantManager _infantManager;
        private VisitManager _visitManager;
        private VisitDataStatusManager _visitDataStatusManager;
        private ApplicationUserManager _applicationUserManager;
        private ICHWConnectPointsCalculationsService _pointsCalculationService;
        private INotificationService _notificationService;
        private Guid? _applicationUserId;
        private IGenericRepository<Mother, Guid> _motherRepo;
        private IGenericRepository<Infant, Guid> _infantRepo;
        private IGenericRepository<Document, Guid> _documentRepo;
        private IGenericRepository<HealthCareWorker, Guid> _hcwRepo;
        private IGenericRepository<Visit, Guid> _visitRepo;
        private ApplicationUserManager _userManager;
        private AuthenticationDbContext _dbContext;

        public MotherManager(
            IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory,
            HealthCareWorkerManager healthCareWorkerManager,
            InfantManager infantManager,
            VisitManager visitManager,
            VisitDataStatusManager visitDataStatusManager,
            ApplicationUserManager applicationUserManager,
            [Service] ICHWConnectPointsCalculationsService pointsCalculationService,
            [Service] INotificationService notificationService,
            [Service] ApplicationUserManager userManager,
            AuthenticationDbContext dbContext
            )
        {
            _contextAccessor = contextAccessor;
            _repoFactory = repoFactory;
            _healthCareWorkerManager = healthCareWorkerManager;
            _infantManager = infantManager;
            _visitManager = visitManager;
            _visitDataStatusManager = visitDataStatusManager;
            _pointsCalculationService = pointsCalculationService;
            _notificationService = notificationService;
            _userManager = userManager;
            _applicationUserManager = applicationUserManager;
            _dbContext = dbContext;

            _applicationUserId = _contextAccessor.HttpContext.GetUser()?.Id;
            _motherRepo = _repoFactory.CreateGenericRepository<Mother>(userContext: _applicationUserId);
            _infantRepo = _repoFactory.CreateGenericRepository<Infant>(userContext: _applicationUserId);
            _documentRepo = _repoFactory.CreateGenericRepository<Document>(userContext: _applicationUserId);
            _hcwRepo = _repoFactory.CreateGenericRepository<HealthCareWorker>(userContext: _applicationUserId);
            _visitRepo = _repoFactory.CreateGenericRepository<Visit>(userContext: _applicationUserId);
        }

        // GG BUSINESS RULES FOR CREATING A MOTHER AND SELECTING AN EXISTING CAREGIVER

        // We save the caregiver's id to column LinkedCaregiverId on the Mother table to indicate that this mother is linked to an existing caregiver.
        // When a caregiver is 'marked/linked' to a mother, we mark the caregiver with a boolean 'isMother' for the FE to exclude from step 2 of 5.

        public async Task<Mother> AddMother(MotherModel input, List<MotherChildVisitModel> clientVisits)
        {
            var currentMom = await _dbContext.Mothers.FirstOrDefaultAsync(x => x.UserId.ToString() == input.UserId);
            if (currentMom != null)
            {
                return currentMom;
            }

            int totalMoms = _dbContext.Mothers.Count(x => x.HealthCareWorker.UserId == _applicationUserId && x.IsActive);
            int totalInfants = _dbContext.Infants.Count(x => x.Caregiver.HealthCareWorker.UserId == _applicationUserId && x.IsActive);

            int totalClients = totalMoms + totalInfants;

            var mother = GetMotherFromInputModel(input);
            var createdMom = _motherRepo.Insert(mother);
            if (createdMom == null) return null;

            // When the linkedInfantId is available and contains a guid, then we know that a mother is created from 'Record an event' - EC-246 (post conditions)
            // and we need to link the newly created mother to an existing child.
            if (!string.IsNullOrWhiteSpace(input.LinkedInfantId) && Guid.TryParse(input.LinkedInfantId, out var infantId))
            {
                _infantManager.UpdateInfantCaregiverToMother(infantId, createdMom.Id);
            }

            if (createdMom.ExpectedDateOfDelivery != null)
            {
                if (clientVisits.Count == 0)
                {
                    // Fallback to old visit creation if there are no visits linked to mother
                    AddVisits(createdMom.Id, createdMom.ExpectedDateOfDelivery, createdMom.InsertedDate);
                }
                else
                {
                    var allVisits = clientVisits.Select(v => new Visit
                    {
                        Id = v.Id,
                        IsActive = true,
                        Attended = false,
                        InsertedDate = DateTime.UtcNow,
                        UpdatedDate = DateTime.UtcNow,
                        PlannedVisitDate = v.PlannedVisitDate,
                        DueDate = v.DueDate,
                        VisitTypeId = v.VisitTypeId,
                        MotherId = v.ClientId,
                        Risk = Constants.GGSettings.normal_risk,
                        UpdatedBy = _applicationUserId.ToString(),
                    }).ToList();

                    _visitRepo.InsertMany(allVisits);
                }
            }

            // Call points engine for hcw
            _pointsCalculationService.CalculatePregnantMomClientRegistration(_applicationUserId.Value);

             if (totalClients == 0) {
                List<TagsReplacements> replacements = new List<TagsReplacements>();
                replacements.Add(new TagsReplacements()
                {
                    FindValue = "motherId",
                    ReplacementValue = createdMom.UserId.ToString(),
                });

               var userToSend = await _userManager.FindByIdAsync(_applicationUserId);
               await _notificationService.SendNotificationAsync(null, TemplateTypeConstants.GGWalkthroughNotificationMother, DateTime.Now.Date, userToSend, "", MessageStatusConstants.Blue, replacements);   
            }

            return createdMom;
        }

        public Mother UpdateMotherDeliveryDate(Guid id, DateTime? expectedDateOfDelivery, List<MotherChildVisitModel> clientVisits)
        {
            if (expectedDateOfDelivery != null || expectedDateOfDelivery != default(DateTime))
            {
                var entityToUpdate = _motherRepo.GetAll().Where(x => x.UserId == id).FirstOrDefault();
                entityToUpdate.UpdatedDate = DateTime.Now;
                entityToUpdate.UpdatedBy = _applicationUserId.ToStringOrNull();
                entityToUpdate.ExpectedDateOfDelivery = Convert.ToDateTime(expectedDateOfDelivery, CultureInfo.InvariantCulture);

                if (entityToUpdate.ExpectedDateOfDelivery != null && clientVisits.Count == 0)
                {
                    AddVisits(entityToUpdate.Id, entityToUpdate.ExpectedDateOfDelivery, entityToUpdate.InsertedDate);    
                }
                
                if (clientVisits.Count > 0)
                {
                    var allVisits = new List<Visit>();
                    foreach (var visit in clientVisits)
                    {
                        allVisits.Add(

                            new Visit()
                            {
                                Id = visit.Id,
                                IsActive = true,
                                Attended = false,
                                InsertedDate = visit.InsertedDate,
                                UpdatedDate = visit.InsertedDate,
                                PlannedVisitDate = visit.PlannedVisitDate,
                                DueDate = visit.DueDate,
                                VisitTypeId = visit.VisitTypeId,
                                MotherId = entityToUpdate.Id,
                                InfantId = null,
                                Risk = Constants.GGSettings.normal_risk,
                                UpdatedBy = _applicationUserId.ToString(),
                                LinkedVisitId = null
                            });
                    }
                    _visitRepo.InsertMany(allVisits);

                    // Call points engine for hcw
                    _pointsCalculationService.CalculatePregnantMomClientRegistration(_applicationUserId.Value);
                }
                return _motherRepo.Update(entityToUpdate);
            }
            return null;
        }

        public Mother UpdateMother(Guid id, MotherModel input)
        {
            var entityToUpdate = _dbContext.Mothers.FirstOrDefault(x => x.UserId == id);

            if (entityToUpdate == null)
            {
                throw new KeyNotFoundException($"Mother with UserId '{id}' not found.");
            }

            entityToUpdate.UpdatedDate = DateTime.UtcNow;
            entityToUpdate.UpdatedBy = _applicationUserId.ToStringOrNull();

            entityToUpdate.WhatsAppNumber       = input.WhatsAppNumber       ?? entityToUpdate.WhatsAppNumber;
            entityToUpdate.ExpectedDateOfDelivery = input.ExpectedDateOfDelivery ?? entityToUpdate.ExpectedDateOfDelivery;
            entityToUpdate.HealthCareWorkerId   = input.HealthCareWorkerId   ?? entityToUpdate.HealthCareWorkerId;
            entityToUpdate.SiteAddress          = input.SiteAddress          ?? entityToUpdate.SiteAddress;
            entityToUpdate.ClickedVisitTab      = input.ClickedVisitTab      ?? entityToUpdate.ClickedVisitTab;
            entityToUpdate.ClickedProgressTab   = input.ClickedProgressTab   ?? entityToUpdate.ClickedProgressTab;
            entityToUpdate.ClickedReferralsTab  = input.ClickedReferralsTab  ?? entityToUpdate.ClickedReferralsTab;
            entityToUpdate.ClickedContactTab    = input.ClickedContactTab    ?? entityToUpdate.ClickedContactTab;

            return _motherRepo.Update(entityToUpdate);
        }

        public async Task<List<Guid?>> ArchiveMotherProfilesWithoutMaternalRecord(Guid hcwUserId)
        {

            var cutoffDate = DateTime.Today.AddDays(-60);

            // Step 1: Get all active mothers for this HCW older than cutoff
            var motherIds = await _motherRepo.GetAll()
                .Where(x => x.HealthCareWorker.UserId == hcwUserId
                            && x.IsActive
                            && x.InsertedDate < cutoffDate)
                .Select(x => x.UserId)
                .ToListAsync();

            if (!motherIds.Any())
                return null;

            // Step 2: Get mother IDs that *have* maternal records
            var mothersWithRecords = await _documentRepo.GetAll()
                .Where(x => x.CreatedUserId == hcwUserId
                            && motherIds.Contains(x.UserId)
                            && x.Name == Constants.GGSettings.maternal_record_name)
                .Select(x => x.UserId)
                .ToListAsync();

            // Step 3: Filter mothers without records
            var mothersWithoutRecords = motherIds
                .Where(id => !mothersWithRecords.Contains(id))
                .ToList();

            if (!mothersWithoutRecords.Any())
                return null;

            // Step 4: Update mothers in a batch (tracked entities)
            var motherEntities = await _motherRepo.GetAll()
                .Where(m => mothersWithoutRecords.Contains(m.UserId))
                .ToListAsync();

            foreach (var mother in motherEntities)
            {
                mother.IsActive = false;
                mother.UpdatedBy = _applicationUserId.ToStringOrNull();
                _motherRepo.Update(mother);
            }

            return mothersWithoutRecords;
        }


        public Mother UpdateContactDetails(Guid id, MotherModel input) {
            var entityToUpdate = _motherRepo.GetAll().Where(x => x.User.Id == id).FirstOrDefault();

            var user = entityToUpdate.User;
            user.Id = Guid.Parse(input.UserId);
            user.PhoneNumber = input.PhoneNumber;

            entityToUpdate.UpdatedBy = _applicationUserId.ToStringOrNull();
            entityToUpdate.UpdatedDate = DateTime.Now;
            entityToUpdate.WhatsAppNumber = input.WhatsAppNumber;
            entityToUpdate.UserId = user.Id;
            entityToUpdate.User = user;
            return _motherRepo.Update(entityToUpdate);
        }

        public Mother UpdateMotherAddress(Guid id, MotherModel input)
        {
            var entityToUpdate = _motherRepo.GetAll().Where(x => x.User.Id == id).FirstOrDefault();

            entityToUpdate.UpdatedDate = DateTime.Now;
            entityToUpdate.UpdatedBy = _applicationUserId.ToStringOrNull();
            entityToUpdate.SiteAddress = input.SiteAddress;
            return _motherRepo.Update(entityToUpdate);
        }

        public Mother GetMotherFromInputModel(MotherModel input)
        {
            if (input == null)
            {
                return null;
            }

            
            // EC-797 - if this infant is not the first client, we set the tab values to true;
            int totalClients = _motherRepo.GetAll().Where(x => x.HealthCareWorker.UserId == _applicationUserId && (x.ClickedVisitTab == true || x.ClickedProgressTab == true || x.ClickedReferralsTab == true || x.ClickedContactTab == true)).Count()
                            + _infantRepo.GetAll().Where(x => x.Caregiver.HealthCareWorker.UserId == _applicationUserId && (x.ClickedVisitTab == true || x.ClickedProgressTab == true || x.ClickedReferralsTab == true || x.ClickedContactTab == true)).Count();


            var healthCareWorkerId = _healthCareWorkerManager.GetHealthCareWorkerIdByUserId(_applicationUserId.ToStringOrNull());
            var motherUser = GetUserFromInputModel(input);

            // Populate province id with N/A option when site address is null
            if (input.SiteAddressId == null)
            {
                var repository = _repoFactory.CreateGenericRepository<Province>(userContext: _applicationUserId);
                var naProvince = repository.GetAll().Where(x => x.Description.Equals("N/A")).FirstOrDefault();
                input.SiteAddress.ProvinceId = naProvince.Id;
            }

            return new Mother()
            {
                Id = motherUser.Id,
                IsActive = true,
                InsertedDate = DateTime.Now,
                UpdatedDate = DateTime.Now,
                UpdatedBy = _applicationUserId.ToStringOrNull(),
                UserId = motherUser.Id,
                User = motherUser,
                Age = input.Age,
                WhatsAppNumber = input.WhatsAppNumber,
                ExpectedDateOfDelivery = input.ExpectedDateOfDelivery,
                HealthCareWorkerId = healthCareWorkerId,
                SiteAddress = input.SiteAddress,
                LinkedCaregiverId = input.LinkedCaregiverId,
                ClickedVisitTab = totalClients != 0,
                ClickedProgressTab = totalClients != 0,
                ClickedReferralsTab = totalClients != 0,
                ClickedContactTab = totalClients != 0
            };
        }

        private ApplicationUser GetUserFromInputModel(MotherModel input)
        {
            return new ApplicationUser()
            {
                Id = GetUserIdOrGenerateNew(input.UserId),
                FirstName = input.FirstName,
                Surname = input.Surname,
                PhoneNumber = input.PhoneNumber,
                EmailConfirmed = false,
                PhoneNumberConfirmed = false,
                TwoFactorEnabled = false,
                IsSouthAfricanCitizen = false,
                VerifiedByHomeAffairs = false,
                IsActive = true,
                //LastSeen = DateTime.Now,
                IsImported = false
            };
        }

        private Guid GetUserIdOrGenerateNew(string userId)
        {
            return string.IsNullOrEmpty(userId) ? Guid.NewGuid() : Guid.Parse(userId);
        }

        private void AddVisits(Guid motherId, DateTime? ExpectedDateOfDelivery, DateTime InsertedDate)
        {

            var applicationUserId = _contextAccessor.HttpContext.GetUser().Id;
            var visitTypeRepo = _repoFactory.CreateGenericRepository<VisitType>(userContext: applicationUserId);

            // Get all visit types linked to mother excluding additional_visits
            List<VisitType> visitTypes = visitTypeRepo.GetAll().Where(x => x.Type.Equals(Constants.GGSettings.client_mother) && x.Name != Constants.GGSettings.VisitTypeAdditionalVisit).OrderBy(x => x.Order).ToList();

            // Get dates for each visit
            List<VisitModel> visits = getVisitDates(ExpectedDateOfDelivery, InsertedDate, visitTypes);

            if (visits.Count > 0)
            {   // Add visits for mother
                foreach (var visit in visits)
                {
                    visit.MotherId = motherId;
                    visit.Risk = "normal";
                    visit.InfantId = null;
                    visit.Attended = false;
                    _visitManager.AddVisit(visit);
                }
                UpdateDueDates(motherId.ToString());
            }
        }

        private List<VisitModel> getVisitDates(
            DateTime? ExpectedDateOfDelivery,
            DateTime RegisteredDate,
            List<VisitType> visitTypes)
        {
            // Business rules implemented -> https://ecd-connect.atlassian.net/jira/software/projects/EC/boards/1?selectedIssue=EC-56

            var dateList = new List<VisitModel>();
            

            if (ExpectedDateOfDelivery.HasValue)
            {
                // Calculation: Pregnancy term calculated: "expected delivery date" - "280 days (40 weeks)"
                DateTime endTermDate = ExpectedDateOfDelivery.Value;
                DateTime startTermDate = endTermDate.AddDays(-280);

                DateTime day98 = startTermDate.AddDays(98);
                DateTime day153 = startTermDate.AddDays(153);

                DateTime day154 = startTermDate.AddDays(154);
                DateTime day182 = startTermDate.AddDays(182);

                DateTime day183 = startTermDate.AddDays(183);
                DateTime day258 = startTermDate.AddDays(258);

                DateTime day259 = startTermDate.AddDays(259);
                DateTime day265 = startTermDate.AddDays(265);

                DateTime day266 = startTermDate.AddDays(266);
                DateTime day273 = startTermDate.AddDays(273);

                DateTime today = DateTime.Today;

                var visit1Date = today;
                var visit2Date = today;
                var visit3Date = today;
                var visit4Date = today;

                var visitDaySet1 = new VisitModel();
                var visitDaySet2 = new VisitModel();
                var visitDaySet3 = new VisitModel();
                var visitDaySet4 = new VisitModel();

                var bAddVisit1 = true;
                var bAddVisit2 = true;
                var bAddVisit3 = true;
                var bAddVisit4 = true;

                // Scenario 1: client registered before 98 days
                if (RegisteredDate.Date < day98.Date)
                {
                    visit1Date = startTermDate.AddDays(97);
                    visit2Date = startTermDate.AddDays(168);
                    visit3Date = startTermDate.AddDays(196);
                    visit4Date = startTermDate.AddDays(279);
                    bAddVisit1 = bAddVisit2 = bAddVisit3 = bAddVisit4 = true;
                } // Scenario 2: client registered between 98 and 153
                else if (RegisteredDate.Date >= day98.Date && RegisteredDate.Date <= day153.Date)
                {
                    visit1Date = RegisteredDate.AddDays(7);
                    visit2Date = startTermDate.AddDays(168);
                    visit3Date = startTermDate.AddDays(196);
                    visit4Date = startTermDate.AddDays(279);
                    bAddVisit1 = bAddVisit2 = bAddVisit3 = bAddVisit4 = true;
                } // Scenario 3: client registered between 154 and 182
                else if (RegisteredDate.Date >= day154.Date && RegisteredDate.Date <= day182.Date)
                {
                    visit1Date = RegisteredDate.AddMonths(1);
                    visit2Date = RegisteredDate.AddMonths(2);
                    visit3Date = RegisteredDate.AddMonths(3);
                    visit4Date = startTermDate.AddDays(279);
                    bAddVisit1 = bAddVisit2 = bAddVisit3 = bAddVisit4 = true;
                } // Scenario 4: client registered between 183 and 258
                else if (RegisteredDate.Date >= day183.Date && RegisteredDate.Date <= day258.Date)
                {
                    visit1Date = RegisteredDate.AddDays(7);
                    visit2Date = RegisteredDate.AddDays(14);
                    visit3Date = RegisteredDate.AddDays(21);
                    visit4Date = startTermDate.AddDays(279);
                    bAddVisit1 = bAddVisit2 = bAddVisit3 = bAddVisit4 = true;
                } // Scenario 5: client registered between 258 and 266
                else if (RegisteredDate.Date >= day259.Date && RegisteredDate.Date <= day265.Date)
                {
                    visit1Date = RegisteredDate.AddDays(7);
                    visit2Date = RegisteredDate.AddDays(14);
                    visit3Date = startTermDate.AddDays(279);
                    visit4Date = startTermDate.AddDays(279);
                    bAddVisit1 = bAddVisit2 = bAddVisit3 = bAddVisit4 = true;
                }// Scenario 6: client registered between 266 and day273
                else if (RegisteredDate.Date >= day266.Date && RegisteredDate.Date <= day273.Date)
                {
                    visit1Date = startTermDate.AddDays(279);
                    visit2Date = startTermDate.AddDays(279);
                    bAddVisit3 = bAddVisit4 = false;
                }// Scenario 7: client registered after day273
                else if (RegisteredDate.Date > day273.Date)
                {
                    visit1Date = startTermDate.AddDays(279);
                    bAddVisit2 = bAddVisit3 = bAddVisit4 = false;
                }

                // visit types are ordered, thus we can work on index
                if (bAddVisit1)
                {
                    visitDaySet1.PlannedVisitDate = visit1Date;
                    visitDaySet1.VisitType = visitTypes[0];
                    dateList.Add(visitDaySet1);
                }

                if (bAddVisit2)
                {
                    visitDaySet2.PlannedVisitDate = visit2Date;
                    visitDaySet2.VisitType = visitTypes[1];
                    dateList.Add(visitDaySet2);
                }

                if (bAddVisit3)
                {
                    visitDaySet3.PlannedVisitDate = visit3Date;
                    visitDaySet3.VisitType = visitTypes[2];
                    dateList.Add(visitDaySet3);
                }

                if (bAddVisit4)
                {
                    visitDaySet4.PlannedVisitDate = visit4Date;
                    visitDaySet4.VisitType = visitTypes[3];
                    dateList.Add(visitDaySet4);
                }

                dateList = dateList.OrderBy(x => x.VisitType.Order).ToList();
            }

            return dateList;
        }

        public Boolean UpdateDueDates(string motherId)
        {
            var applicationUserId = _contextAccessor.HttpContext.GetUser().Id;
            var visitRepo = _repoFactory.CreateGenericRepository<Visit>(userContext: applicationUserId);
            List<Visit> visitList = visitRepo.GetAll().Where(x => x.MotherId == Guid.Parse(motherId)).ToList();

            foreach (var _visit in visitList)
            {
                if (_visit.VisitType.Name == Constants.GGSettings.visit1)
                {
                    _visit.DueDate = visitList.Where(x => x.VisitType.Name == Constants.GGSettings.visit2).Select(y => y.PlannedVisitDate).FirstOrDefault();
                    _visit.DueDate = (_visit.DueDate != default(DateTime) ? _visit?.DueDate.Value.AddDays(-1).Date : null);
                    visitRepo.Update(_visit);
                }
                else if (_visit.VisitType.Name == Constants.GGSettings.visit2)
                {
                    _visit.DueDate = visitList.Where(x => x.VisitType.Name == Constants.GGSettings.visit3).Select(y => y.PlannedVisitDate).FirstOrDefault();
                    _visit.DueDate = (_visit.DueDate != default(DateTime) ? _visit?.DueDate.Value.AddDays(-1).Date : null);
                    visitRepo.Update(_visit);
                }
                else if (_visit.VisitType.Name == Constants.GGSettings.visit3)
                {
                    _visit.DueDate = visitList.Where(x => x.VisitType.Name == Constants.GGSettings.visit4).Select(y => y.PlannedVisitDate).FirstOrDefault();
                    _visit.DueDate = (_visit.DueDate != default(DateTime) ? _visit?.DueDate.Value.AddDays(-1).Date : null);
                    visitRepo.Update(_visit);
                }
                else if (_visit.VisitType.Name == Constants.GGSettings.visit4)
                {
                    _visit.DueDate = _visit.PlannedVisitDate;
                    _visit.DueDate = (_visit.DueDate != default(DateTime) ? _visit?.DueDate.Value.AddDays(-1).Date : null);
                    visitRepo.Update(_visit);
                }
            }
            return true;
        }

        public DisplaySet GetStatusInfo(Mother mother, bool withinWeek)
        {
            var statusInfo = new DisplaySet();
            var today = DateTime.Today;
            var totalMonths = (today.Year - mother.InsertedDate.Year) * 12 + today.Month - mother.InsertedDate.Month;
            var totalChildren = _dbContext.Infants.Where(x => x.MotherCaregiverId == mother.Id && x.IsActive).Count();

            // Set note based on child count
            statusInfo.Notes = totalChildren switch
            {
                1 => Constants.GGSettings.client_pregnant_mom_and_child,
                > 1 => Constants.GGSettings.client_pregnant_mom_multiple_children,
                _ => Constants.GGSettings.client_pregnant_mom
            };

            // Evaluate alerts in priority order: Red -> Orange -> Green -> None
            if (SetRedAlerts(statusInfo, mother, withinWeek)) return statusInfo;
            if (SetOrangeAlerts(statusInfo, mother, withinWeek)) return statusInfo;
            if (SetGreenAlerts(statusInfo, mother, totalMonths)) return statusInfo;
            SetNoAlert(statusInfo, mother);

            return statusInfo;
        }

        private bool SetRedAlerts(DisplaySet statusInfo, Mother mother, bool withinWeek)
        {
            // Urgent clinic referral
            var redAlert = _visitDataStatusManager.GetRedAlertsForUser(mother.UserId.ToString(), Constants.GGSettings.client_mother);
            if (redAlert != "")
            {
                SetAlert(statusInfo, MetricsIconEnum.Error, MetricsColorEnum.Error, redAlert);
                return true;
            }

            // Missing maternal case record
            if (!GetMaternalCaseRecordStatus(mother.UserId.Value))
            {
                SetAlert(statusInfo, MetricsIconEnum.Error, MetricsColorEnum.Error, Constants.GGSettings.upload_maternal_case_record);
                return true;
            }

            // Missed visits
            var missedVisit = _visitManager.GetFirstMissedVisit(mother.Id, Constants.GGSettings.client_mother);
            if (missedVisit != "")
            {
                SetAlert(statusInfo, MetricsIconEnum.Error, MetricsColorEnum.Error, missedVisit);
                return true;
            }

            return false;
        }

        private bool SetOrangeAlerts(DisplaySet statusInfo, Mother mother, bool withinWeek)
        {
            // Visit within 7 days
            var nextVisitWithin7Days = _visitManager.GetNextVisitLessThan7DaysAway(mother.Id, Constants.GGSettings.client_mother, withinWeek);
            if (nextVisitWithin7Days != "")
            {
                SetAlert(statusInfo, MetricsIconEnum.Warning, MetricsColorEnum.Warning, nextVisitWithin7Days);
                return true;
            }

            // SASSA referral
            var sassaReferral = _visitDataStatusManager.GetReferralForUser(mother.UserId.ToString(), Constants.GGSettings.client_mother, Constants.GGSettings.sassa_refferals);
            if (sassaReferral != "")
            {
                SetAlert(statusInfo, MetricsIconEnum.Warning, MetricsColorEnum.Warning, sassaReferral);
                return true;
            }

            // Home Affairs referral
            var homeAffairsReferral = _visitDataStatusManager.GetReferralForUser(mother.UserId.ToString(), Constants.GGSettings.client_mother, Constants.GGSettings.home_affairs_referrals);
            if (homeAffairsReferral != "")
            {
                SetAlert(statusInfo, MetricsIconEnum.Warning, MetricsColorEnum.Warning, homeAffairsReferral);
                return true;
            }

            // Clinic referral
            var clinicReferral = _visitDataStatusManager.GetReferralForUser(mother.UserId.ToString(), Constants.GGSettings.client_mother, Constants.GGSettings.clinic_referrals);
            if (clinicReferral != "")
            {
                SetAlert(statusInfo, MetricsIconEnum.Warning, MetricsColorEnum.Warning, clinicReferral);
                return true;
            }

            return false;
        }

        private bool SetGreenAlerts(DisplaySet statusInfo, Mother mother, int totalMonths)
        {
            // Healthy mother
            var healthMom = _visitDataStatusManager.GetAlertsForMother(mother.Id.ToString());
            if (healthMom == "")
            {
                SetAlert(statusInfo, MetricsIconEnum.Success, MetricsColorEnum.Success, "Healthy");
                return true;
            }

            // New or teen mother within 3 months
            if (totalMonths <= 3)
            {
                var lastVisit = _visitManager.GetLastCompletedVisitId(mother.Id, Constants.GGSettings.client_mother);
                if (lastVisit == Guid.Empty)
                {
                    var isTeen = mother.Age != null && int.Parse(mother.Age) < 20;
                    SetAlert(statusInfo, 
                        isTeen ? MetricsIconEnum.Warning : MetricsIconEnum.Success,
                        isTeen ? MetricsColorEnum.Warning : MetricsColorEnum.Success,
                        isTeen ? Constants.GGSettings.client_teenager : Constants.GGSettings.client_new);
                    return true;
                }
            }

            return false;
        }

        private void SetNoAlert(DisplaySet statusInfo, Mother mother)
        {
            var nextVisitAfter7Days = _visitManager.GetNextVisitMoreThan7DaysAway(mother.Id, Constants.GGSettings.client_mother);
            if (nextVisitAfter7Days != "")
            {
                SetAlert(statusInfo, MetricsIconEnum.None, MetricsColorEnum.None, nextVisitAfter7Days);
            }
        }

        private void SetAlert(DisplaySet statusInfo, MetricsIconEnum icon, MetricsColorEnum color, string subject)
        {
            statusInfo.Icon = icon.ToString();
            statusInfo.Color = color.ToString();
            statusInfo.Subject = subject;
        }

        private Boolean GetMaternalCaseRecordStatus(Guid UserId)
        {
            return _documentRepo.GetAll().Count(x =>  x.UserId == UserId && x.Name == Constants.GGSettings.maternal_record_name) > 0;
        }

        public DateTime? GetClientsNextVisitDate(Guid motherId)
        {
            return _visitManager.GetClientsNextVisitDate(motherId, Constants.GGSettings.client_mother);
        }

        public int GetTotalNewMothersForWeek(string id, Boolean currentWeek)
        {
            DateTime today = DateTime.Today;
            var monday = StartOfWeek(today, DayOfWeek.Monday);
            var next7Days = monday.AddDays(6);

            if (!currentWeek)
            {
                int days = DateTime.Now.DayOfWeek - DayOfWeek.Sunday;
                DateTime pastDate = DateTime.Now.AddDays(-days);
                monday = StartOfWeek(pastDate, DayOfWeek.Monday);
                next7Days = monday.AddDays(6);
            }

            return _motherRepo.GetAll().Where(x => x.HealthCareWorker.UserId == Guid.Parse(id) && x.IsActive.Equals(true) && x.InsertedDate >= monday && x.InsertedDate <= next7Days)
                .Select(x => x.Id)
                .Distinct()
                .Count();
        }

        public int GetTotalNewClientsForPeriod(Guid id, DateTime startDate, DateTime endDate)
        {
            var motherCount = _motherRepo.GetAll()
                .Where(m => m.HealthCareWorker.UserId == id
                && m.IsActive.Equals(true) 
                && m.InsertedDate >= startDate
                && m.InsertedDate <= endDate)
                .Select(x => x.Id)
                    .Distinct()
                    .Count();

            var infantCount = _infantRepo.GetAll()
                .Where(i => i.Caregiver.HealthCareWorker.UserId == id
                && i.IsActive.Equals(true)
                && i.InsertedDate >= startDate
                && i.InsertedDate <= endDate)
                .Select(x => x.Id)
                    .Distinct()
                    .Count();

            return motherCount + infantCount;
        }

        public int GetTotalPregnantMothers(
            Guid heathCareWorkerUserId,
            DateTime? startDate = null,
            DateTime? endDate = null)
        {
            // Things that have been painted these color are urgent...
            var motherRepo = _repoFactory.CreateGenericRepository<Mother>();
            var mothers = motherRepo.GetAll()
                .Where(m => m.IsActive == true
                && m.HealthCareWorker.UserId == heathCareWorkerUserId);

            if (startDate is not null)
                mothers = mothers.Where(m => m.InsertedDate >= startDate);

            if (endDate is not null)
                mothers = mothers.Where(m => m.InsertedDate <= endDate);

            return mothers
                .Select(m => m.Id)
                .Distinct()
                .Count();
        }

        public Mother GetMotherForCaregiver(Guid caregiverId)
        {
            Mother mother = _motherRepo.GetAll().Where(x => x.LinkedCaregiverId == caregiverId).FirstOrDefault();
            if (mother != null)
            {
                mother.StatusInfo = GetStatusInfo(mother, true);
                mother.NextVisitDate = GetClientsNextVisitDate(mother.Id);
            }
            return mother;
        }
    
        public void CheckForDuplicateNotification(Mother mother)
        {
            var duplicate = _motherRepo.GetAll()
                .Where(x =>
                    x.Id != mother.Id
                    && x.IsActive
                    && x.User.IsActive
                    && x.User.FirstName == mother.User.FirstName
                    && x.User.Surname == mother.User.Surname
                    && x.User.IdNumber == mother.User.IdNumber)
                .FirstOrDefault();

            if (duplicate == null)
            {
                return;
            }

            var adminUsers = _applicationUserManager.GetUsersInRoleAsync(Roles.ADMINISTRATOR).Result;
            var healthCareWorker = _hcwRepo.GetById((Guid)mother.HealthCareWorkerId);

            var replacements = new List<TagsReplacements>
            {
                new TagsReplacements()
                {
                    FindValue = "ClientFullName",
                    ReplacementValue = $"{mother.User.FirstName} {mother.User.Surname}"
                },
                new TagsReplacements()
                {
                    FindValue = "ClientPhoneNumber",
                    ReplacementValue = mother.User.PhoneNumber
                },
                new TagsReplacements()
                {
                    FindValue = "CHWFullName",
                    ReplacementValue = $"{healthCareWorker.User.FirstName} {healthCareWorker.User.Surname}"
                },
                new TagsReplacements()
                {
                    FindValue = "CHWClinicName",
                    ReplacementValue = healthCareWorker.Clinic.Name
                },
                new TagsReplacements()
                {
                    FindValue = "CHWSubDistrictName",
                    ReplacementValue = healthCareWorker.Clinic.SubDistrict.Name
                },
                new TagsReplacements()
                {
                    FindValue = "DuplicateCHWFullName",
                    ReplacementValue = $"{duplicate.HealthCareWorker.User.FirstName} {duplicate.HealthCareWorker.User.Surname}"
                },
                new TagsReplacements()
                {
                    FindValue = "DuplicateCHWClinicName",
                    ReplacementValue = duplicate.HealthCareWorker.Clinic.Name
                },
                new TagsReplacements()
                {
                    FindValue = "DuplicateCHWSubDistrictName",
                    ReplacementValue = duplicate.HealthCareWorker.Clinic.SubDistrict.Name
                },
                new TagsReplacements()
                {
                    FindValue = "DateAdded",
                    ReplacementValue = duplicate.InsertedDate.ToShortDateString()
                },
                new TagsReplacements()
                {
                    FindValue = "HealthCareWorkerId",
                    ReplacementValue = mother.HealthCareWorkerId.ToString()
                },
            };

            foreach (var user in adminUsers)
            {
                _notificationService.SendNotificationAsync(null, TemplateTypeConstants.DuplicateMotherAdded, DateTime.Now.Date, user, "", MessageStatusConstants.Red, replacements, 
                    groupingId: Guid.NewGuid(),
                    relatedEntities: new List<RelatedEntity> { new RelatedEntity(mother.Id, "Mother") });
            }
        }
    }
}

