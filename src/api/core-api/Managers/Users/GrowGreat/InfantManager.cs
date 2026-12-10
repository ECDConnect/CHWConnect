using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect;
using EcdLink.Api.CoreApi.Managers.Visits;
using ECDLink.Abstractrions.Constants;
using ECDLink.Abstractrions.Enums;
using ECDLink.Core.Extensions;
using ECDLink.Core.Services.Interfaces;
using ECDLink.DataAccessLayer.Context;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.DataAccessLayer.Entities.EventRecords;
using ECDLink.DataAccessLayer.Entities.Notifications;
using ECDLink.DataAccessLayer.Entities.Users;
using ECDLink.DataAccessLayer.Entities.Visits;
using ECDLink.DataAccessLayer.Managers;
using ECDLink.DataAccessLayer.Repositories.Factories;
using ECDLink.DataAccessLayer.Repositories.Generic.Base;
using ECDLink.Security;
using ECDLink.Security.Extensions;
using ECDLink.Tenancy.Context;
using HotChocolate;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Namotion.Reflection;
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Threading.Tasks;

namespace EcdLink.Api.CoreApi.Managers.Users.CHWConnect
{
    public class InfantManager : BaseManager
    {
        private IHttpContextAccessor _contextAccessor;
        private IGenericRepositoryFactory _repoFactory;
        private HealthCareWorkerManager _healthCareWorkerManager;
        private VisitManager _visitManager;
        private VisitDataManager _visitDataManager;
        private VisitDataStatusManager _visitDataStatusManager;
        private ICHWConnectPointsCalculationsService _pointsCalculationService;
        private INotificationService _notificationService;
        private ApplicationUserManager _applicationUserManager;

        private Guid? _applicationUserId;
        private IGenericRepository<Infant, Guid> _infantRepo;
        private IGenericRepository<SiteAddress, Guid> _addressRepo;
        private IGenericRepository<Province, Guid> _provinceRepo;
        private IGenericRepository<VisitType, Guid> _visitTypeRepo;
        private IGenericRepository<Caregiver, Guid> _caregiverRepo;
        private IGenericRepository<Mother, Guid> _motherRepo;
        private IGenericRepository<EventRecord, Guid> _eventRecordRepo;
        private IGenericRepository<HealthCareWorker, Guid> _healthCareWorkerRepo;
        private IGenericRepository<Visit, Guid> _visitRepo;
        private ApplicationUserManager _userManager;
        private AuthenticationDbContext _dbContext;

        public InfantManager(
            IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory,
            HealthCareWorkerManager healthCareWorkerManager,
            VisitManager visitManager,
            VisitDataStatusManager visitDataStatusManager,
            VisitDataManager visitDataManager,
            ApplicationUserManager applicationUserManager,
            [Service] ICHWConnectPointsCalculationsService pointsCalculationService,
            [Service] INotificationService notificationService,
            [Service] ApplicationUserManager userManager,
            AuthenticationDbContext dbContext)
        {
            _contextAccessor = contextAccessor;
            _repoFactory = repoFactory;
            _healthCareWorkerManager = healthCareWorkerManager;
            _visitManager = visitManager;
            _visitDataStatusManager = visitDataStatusManager;
            _visitDataManager = visitDataManager;
            _pointsCalculationService = pointsCalculationService;
            _notificationService = notificationService;
            _userManager = userManager;
            _applicationUserManager = applicationUserManager;
            _dbContext = dbContext;

            _applicationUserId = _contextAccessor.HttpContext.GetUser()?.Id;
            _infantRepo = _repoFactory.CreateGenericRepository<Infant>(userContext: _applicationUserId);
            _caregiverRepo = _repoFactory.CreateGenericRepository<Caregiver>(userContext: _applicationUserId);
            _motherRepo = _repoFactory.CreateGenericRepository<Mother>(userContext: _applicationUserId);
            _addressRepo = _repoFactory.CreateGenericRepository<SiteAddress>(userContext: _applicationUserId);
            _provinceRepo = _repoFactory.CreateGenericRepository<Province>(userContext: _applicationUserId);
            _visitTypeRepo = _repoFactory.CreateGenericRepository<VisitType>(userContext: _applicationUserId);
            _eventRecordRepo = _repoFactory.CreateGenericRepository<EventRecord>(userContext: _applicationUserId);
            _visitRepo = _repoFactory.CreateGenericRepository<Visit>(userContext: _applicationUserId);
            _healthCareWorkerRepo = _repoFactory.CreateGenericRepository<HealthCareWorker>(userContext: _applicationUserId);
        }

        // GG BUSINESS RULES FOR CREATING A CHILD AND SELECTING AN EXISTING CAREGIVER

        // Scenario 1: This existing caregiver is of type mother.
        // Then we populate MotherCaregiverId on the Infant table to indicate that the mom is linked to this child
        // Scenario 2: If existing caregiver is not of type mother
        // Then we populate CaregiverId on the Infant table

        public async Task<Infant> AddInfantAsync(InfantModel input, List<MotherChildVisitModel> clientVisits)
        {
            var currentInfant = await _dbContext.Infants.FirstOrDefaultAsync(x => x.UserId.ToString() == input.UserId);
            if (currentInfant != null)
            {
                return currentInfant;
            }

            var infantUser = GetUserFromInputModel(input);

            // Pre-fetch mothers and infants for the current healthcare worker
            var mothersQuery = _dbContext.Mothers.Where(x => x.HealthCareWorker.UserId == _applicationUserId);
            var infantsQuery = _dbContext.Infants.Where(x => x.Caregiver.HealthCareWorker.UserId == _applicationUserId);


            int totalClients = mothersQuery.Count(x => x.ClickedVisitTab.Value || x.ClickedProgressTab.Value || x.ClickedReferralsTab.Value || x.ClickedContactTab.Value)
                            + infantsQuery.Count(x => x.ClickedVisitTab.Value || x.ClickedProgressTab.Value || x.ClickedReferralsTab.Value || x.ClickedContactTab.Value);

            int totalActiveClients = mothersQuery.Count(x => x.IsActive) + infantsQuery.Count(x => x.IsActive);

            // Resolve caregiver or mother
            var caregiver = input.CaregiverId.HasValue ? _dbContext.Caregivers.FirstOrDefault(x => x.Id == input.CaregiverId.Value) : null;
            var mother = _dbContext.Mothers.FirstOrDefault(x => x.Id == input.CaregiverId);

            var newCaregiverCreated = false;
            if (caregiver == null)
            {
                caregiver = GetCaregiverFromInput(input);
                newCaregiverCreated = true;
                if (mother != null)
                {
                    caregiver.isMother = true;
                    caregiver.PhoneNumber = mother.User.PhoneNumber;
                    caregiver.WhatsAppNumber = mother.User.PhoneNumber;
                    caregiver.Age = mother.Age;
                    caregiver.IdNumber = mother.User.IdNumber;
                }
            }

            // Create infant
            var infant = CreateInfant(infantUser, input, caregiver, mother, totalClients == 0);
            // Save infant
            var createdInfant = _infantRepo.Insert(infant);

            if (createdInfant != null)
            {
                // Link the newly created caregiver back to the mother
                if (newCaregiverCreated && mother != null)
                {
                    mother.LinkedCaregiverId = caregiver.Id;
                    mother.UpdatedDate = DateTime.Now;
                    mother.UpdatedBy = _applicationUserId.ToString();
                    _motherRepo.Update(mother);
                }
                // Add visits if provided
                if (clientVisits?.Count > 0)
                {
                    var allVisits = clientVisits.Select(visit => new Visit
                    {
                        Id = visit.Id,
                        IsActive = true,
                        Attended = false,
                        InsertedDate = visit.InsertedDate,
                        UpdatedDate = visit.InsertedDate,
                        PlannedVisitDate = visit.PlannedVisitDate,
                        DueDate = visit.DueDate,
                        VisitTypeId = visit.VisitTypeId,
                        MotherId = null,
                        InfantId = createdInfant.Id,
                        Risk = Constants.GGSettings.normal_risk,
                        UpdatedBy = _applicationUserId.ToString(),
                        LinkedVisitId = null
                    }).ToList();

                    _visitRepo.InsertMany(allVisits);
                }
                else
                {
                    // Fall back to creating visits in backend
                    AddVisits(createdInfant.Id, createdInfant.User.DateOfBirth);
                }

                // Points calculation
                    _pointsCalculationService.CalculateInfantClientRegistration(_applicationUserId.Value);

                // Archive linked event record if exists
                var linkedEventRecord = _dbContext.EventRecords
                    .FirstOrDefault(x => x.IsActive &&
                                        x.InfantId == infant.Id &&
                                        x.EventRecordType.Name == Constants.GGSettings.newChildInFamily);

                if (linkedEventRecord != null)
                {
                    linkedEventRecord.IsActive = false;
                    linkedEventRecord.UpdatedDate = DateTime.Now;
                    linkedEventRecord.UpdatedBy = _applicationUserId.ToString();
                    _eventRecordRepo.Update(linkedEventRecord);
                }
            }

            // Send walkthrough notification if this is the first active client
            if (totalActiveClients == 0)
            {
                var replacements = new List<TagsReplacements>
                {
                    new TagsReplacements
                    {
                        FindValue = "infantId",
                        ReplacementValue = infant.UserId.ToString(),
                    }
                };

                var userToSend = await _userManager.FindByIdAsync(_applicationUserId);
                await _notificationService.SendNotificationAsync(
                    null,
                    TemplateTypeConstants.GGWalkthroughNotificationInfant,
                    DateTime.Now.Date,
                    userToSend,
                    "",
                    MessageStatusConstants.Blue,
                    replacements
                );
            }

            return createdInfant;
        }

        private Infant CreateInfant(ApplicationUser infantUser, InfantModel input, Caregiver caregiver, Mother mother, bool isFirstClient)
        {

            decimal.TryParse(input.WeightAtBirth, 
                        NumberStyles.Any, 
                        CultureInfo.InvariantCulture,   // ← important for consistent "." vs ","
                        out var weightAtBirth);
            decimal.TryParse(input.LengthAtBirth, 
                        NumberStyles.Any, 
                        CultureInfo.InvariantCulture,   // ← important for consistent "." vs ","
                        out var lengthAtBirth);

            return new Infant
            {
                Id = infantUser.Id,
                IsActive = true,
                InsertedDate = DateTime.Now,
                UpdatedDate = DateTime.Now,
                UpdatedBy = _applicationUserId.ToStringOrNull(),
                UserId = infantUser.Id,
                User = infantUser,
                CaregiverId = caregiver?.Id,
                Caregiver = caregiver,
                MotherCaregiverId = mother?.Id,
                Mother = mother,
                GenderId = input.GenderId,
                WeightAtBirth = weightAtBirth,
                LengthAtBirth = lengthAtBirth,
                Completed24MonthVisits = false,
                ClickedVisitTab = !isFirstClient,
                ClickedProgressTab = !isFirstClient,
                ClickedReferralsTab = !isFirstClient,
                ClickedContactTab = !isFirstClient
            };
        }

        public Infant UpdateInfant(Guid userId, InfantModel input)
        {
            var infant = _dbContext.Infants
                .FirstOrDefault(i => i.UserId == userId);

            if (infant is null)
            {
                throw new InvalidOperationException($"No infant found for user ID {userId}");
            }

            // ────────────────────────────────────────────────
            // 1. Update User entity (if it belongs to the same aggregate)
            // ────────────────────────────────────────────────
            if (input.DateOfBirth != default)
            {
                infant.User.DateOfBirth = input.DateOfBirth;
            }

            // ────────────────────────────────────────────────
            // 2. Update Infant scalar properties (safer parsing)
            // ────────────────────────────────────────────────
            if (input.HasProperty(nameof(input.WeightAtBirth)) && !string.IsNullOrEmpty(input.WeightAtBirth))
            {
                decimal.TryParse(input.WeightAtBirth, 
                        NumberStyles.Any, 
                        CultureInfo.InvariantCulture, 
                        out var weightAtBirth);
                infant.WeightAtBirth = weightAtBirth;
            }
            if (input.HasProperty(nameof(input.LengthAtBirth)) && !string.IsNullOrEmpty(input.LengthAtBirth))
            {
                decimal.TryParse(input.LengthAtBirth, 
                        NumberStyles.Any, 
                        CultureInfo.InvariantCulture,   
                        out var lengthAtBirth);
                infant.LengthAtBirth = lengthAtBirth;
            }

            // ────────────────────────────────────────────────
            // 3. Update tracking / audit fields
            // ────────────────────────────────────────────────
            infant.UpdatedDate = DateTime.UtcNow;
            infant.UpdatedBy   = _applicationUserId.ToStringOrNull();

            // ────────────────────────────────────────────────
            // 4. Update optional boolean flags (only when sent)
            // ────────────────────────────────────────────────
            // Option A: only update when the property is available
            if (input.HasProperty(nameof(input.Completed24MonthVisits)) && !string.IsNullOrEmpty(input.Completed24MonthVisits.ToString()))
                infant.Completed24MonthVisits = input.Completed24MonthVisits;

            if (input.HasProperty(nameof(input.ClickedVisitTab)) && !string.IsNullOrEmpty(input.ClickedVisitTab.ToString()))
                infant.ClickedVisitTab = input.ClickedVisitTab;

            if (input.HasProperty(nameof(input.ClickedProgressTab)) && !string.IsNullOrEmpty(input.ClickedProgressTab.ToString()))
                infant.ClickedProgressTab = input.ClickedProgressTab;

            if (input.HasProperty(nameof(input.ClickedReferralsTab)) && !string.IsNullOrEmpty(input.ClickedReferralsTab.ToString()))
                infant.ClickedReferralsTab = input.ClickedReferralsTab;

            if (input.HasProperty(nameof(input.ClickedContactTab)) && !string.IsNullOrEmpty(input.ClickedContactTab.ToString()))
                infant.ClickedContactTab = input.ClickedContactTab;

            // ────────────────────────────────────────────────
            return _infantRepo.Update(infant);
        }

        public Infant UpdateInfantCaregiverContactDetails(Guid id, InfantModel input)
        {
            var entityToUpdate = _caregiverRepo.GetAll().Where(x => x.Id == input.CaregiverId).FirstOrDefault();

            entityToUpdate.UpdatedBy = _applicationUserId.ToStringOrNull();
            entityToUpdate.UpdatedDate = DateTime.Now;
            entityToUpdate.WhatsAppNumber = input.Caregiver.WhatsAppNumber;
            entityToUpdate.PhoneNumber = input.Caregiver.PhoneNumber;

            _caregiverRepo.Update(entityToUpdate);
            return _infantRepo.GetAll().Where(x => x.User.Id == id).FirstOrDefault();
        }

        public Boolean UpdateInfantCaregiverToMother(Guid infantUserId, Guid motherId)
        {
            // Called from add mother in mother manager.
            // Scenario 1: This existing caregiver is of type mother.
            var infantToUpdate = _infantRepo.GetAll().Where(x => x.User.Id == infantUserId).FirstOrDefault();
            infantToUpdate.MotherCaregiverId = motherId;
            //infantToUpdate.CaregiverId = null;
            infantToUpdate.UpdatedDate = DateTime.Now;
            infantToUpdate.UpdatedBy = _applicationUserId.ToStringOrNull();
            _infantRepo.Update(infantToUpdate);

            // archive linked event record for infant if available
            var linkedEventRecord = _eventRecordRepo.GetAll().Where(x => x.IsActive &&
                                                                    x.InfantId == infantToUpdate.Id &&
                                                                    x.EventRecordType.Name == Constants.GGSettings.caregiverIsPregnant).FirstOrDefault();
            if (linkedEventRecord != null)
            {
                linkedEventRecord.IsActive = false;
                linkedEventRecord.UpdatedDate = DateTime.Now;
                linkedEventRecord.UpdatedBy = _applicationUserId.ToString();
                _eventRecordRepo.Update(linkedEventRecord);
            }

            return true;
        }

        public Infant UpdateInfantCaregiverAddress(Guid id, InfantModel input)
        {
            var entityToUpdate = _addressRepo.GetAll().Where(x => x.Id == input.Caregiver.SiteAddress.Id).FirstOrDefault();

            entityToUpdate.UpdatedDate = DateTime.Now;
            entityToUpdate.UpdatedBy = _applicationUserId.ToStringOrNull();
            entityToUpdate.AddressLine1 = input.Caregiver.SiteAddress.AddressLine1;
            _addressRepo.Update(entityToUpdate);

            return _infantRepo.GetAll().Where(x => x.User.Id == id).FirstOrDefault();
        }

        public Infant UpdateInfantCaregiver(Guid infantId, InfantModel input)
        {
            // The caregiverId arriving here, could be a caregiver or mother from select box when adding an infant
            Caregiver caregiver = _caregiverRepo.GetAll().Where(x => x.Id == input.CaregiverId).OrderBy(x => x.Id).FirstOrDefault();
            Mother mother = _motherRepo.GetAll().Where(x => x.UserId == input.CaregiverId).OrderBy(x => x.Id).FirstOrDefault();

            var infantToUpdate = _infantRepo.GetAll().Where(x => x.User.Id == infantId).FirstOrDefault();
            infantToUpdate.UpdatedDate = DateTime.Now;
            infantToUpdate.UpdatedBy = _applicationUserId.ToStringOrNull();

            if (mother == null && caregiver == null)
            {
                caregiver = GetCaregiverFromInput(input);
                caregiver = _caregiverRepo.Insert(caregiver);

                infantToUpdate.MotherCaregiverId = null;
                infantToUpdate.CaregiverId = caregiver.Id;
                infantToUpdate.Caregiver = caregiver;
            }
            else
            {
                if (mother != null)
                {
                    infantToUpdate.MotherCaregiverId = input.CaregiverId;
                    infantToUpdate.CaregiverId = null;
                    infantToUpdate.MotherCaregiverId = mother.Id;
                    infantToUpdate.Mother = mother;
                }
                else
                {
                    infantToUpdate.MotherCaregiverId = null;
                    infantToUpdate.CaregiverId = caregiver.Id;
                    infantToUpdate.Caregiver = caregiver;
                }
            }

            return _infantRepo.Update(infantToUpdate);
        }

        private ApplicationUser GetUserFromInputModel(InfantModel input)
        {
            return new ApplicationUser()
            {
                Id = GetUserIdOrGenerateNew(input.UserId),
                FirstName = input.FirstName,
                DateOfBirth = input.DateOfBirth,
                EmailConfirmed = false,
                PhoneNumberConfirmed = false,
                TwoFactorEnabled = false,
                IsSouthAfricanCitizen = false,
                VerifiedByHomeAffairs = false,
                IsActive = true,
                LastSeen = DateTime.Now,
                IsImported = false
            };

        }
        private Guid GetUserIdOrGenerateNew(string userId)
        {
            return string.IsNullOrEmpty(userId) ? Guid.NewGuid() : Guid.Parse(userId);
        }
        private Caregiver GetCaregiverFromInput(InfantModel input)
        {
            if (input?.Caregiver is null)
            {
                return null;
            }

            var caregiverInput = input.Caregiver;
            var tenantId = TenantExecutionContext.Tenant.Id;

            // ────────────────────────────────────────────────
            // Relation logic
            // ────────────────────────────────────────────────
            Guid relationId;

            if (string.IsNullOrWhiteSpace(caregiverInput.RelationId))
            {
                var motherRelation = _dbContext.Relations
                    .FirstOrDefault(r => r.Description == "Mother");

                if (motherRelation is null)
                {
                    throw new InvalidOperationException("Default 'Mother' relation not found in database.");
                }

                relationId = motherRelation.Id;
            }
            else
            {
                if (!Guid.TryParse(caregiverInput.RelationId, out relationId))
                {
                    throw new ArgumentException($"Invalid RelationId format: {caregiverInput.RelationId}");
                }
            }

            // ────────────────────────────────────────────────
            // Health care worker (optional)
            // ────────────────────────────────────────────────
            var hcWorkerId = _healthCareWorkerManager.GetHealthCareWorkerIdByUserId(_applicationUserId.ToStringOrNull());
            if (hcWorkerId != null)
            {
                caregiverInput.HealthCareWorkerId = hcWorkerId.Value;
            }

            // ────────────────────────────────────────────────
            // Site Address handling
            // The app sends a new id for an address that is not in the database yet.
            // ────────────────────────────────────────────────
            SiteAddress existingAddress = null;
            if (caregiverInput.SiteAddress?.Id != null && caregiverInput.SiteAddress.Id != Guid.Empty)
            {
                existingAddress = _addressRepo.GetById(caregiverInput.SiteAddress.Id);
            }

            if (existingAddress != null)
            {
                caregiverInput.SiteAddress = existingAddress;
            }
            else
            {
                caregiverInput.SiteAddress ??= new SiteAddress();
                if (caregiverInput.SiteAddress.Id == Guid.Empty)
                {
                    caregiverInput.SiteAddress.Id = Guid.NewGuid();
                }

                if (caregiverInput.SiteAddress.ProvinceId == null || caregiverInput.SiteAddress.ProvinceId == Guid.Empty)
                {
                    var naProvince = _provinceRepo.GetAll().Where(x => x.Description.Equals("N/A")).FirstOrDefault();
                    if (naProvince == null)
                    {
                        throw new InvalidOperationException("Default 'N/A' province not found in database.");
                    }

                    caregiverInput.SiteAddress.ProvinceId = naProvince.Id;
                }
            }

            // ────────────────────────────────────────────────
            // Build final entity
            // ────────────────────────────────────────────────
            return new Caregiver
            {
                Id                  = GetCaregiverIdOrGenerateNew(input.CaregiverId),
                IsActive            = true,
                InsertedDate        = DateTime.Now,
                UpdatedDate         = DateTime.Now,
                UpdatedBy           = _applicationUserId.ToStringOrNull(),
                JoinReferencePanel  = false,
                Contribution        = false,

                FirstName           = caregiverInput.FirstName?.Trim(),
                Surname             = caregiverInput.Surname?.Trim(),
                PhoneNumber         = caregiverInput.PhoneNumber?.Trim(),
                WhatsAppNumber      = caregiverInput.WhatsAppNumber?.Trim(),

                RelationId          = relationId,
                Age                 = caregiverInput.Age,
                HealthCareWorkerId  = caregiverInput.HealthCareWorkerId,
                SiteAddressId       = caregiverInput.SiteAddress?.Id,
                SiteAddress         = caregiverInput.SiteAddress,

                TenantId            = tenantId
            };
        }
        private Guid GetCaregiverIdOrGenerateNew(Guid? caregiverId)
        {
            return caregiverId ?? Guid.NewGuid();
        }
        public int GetChildCountForMother(Guid motherId)
        {
            return _infantRepo.GetAll().Count(x => x.MotherCaregiverId == motherId && x.IsActive);
        }
        public DisplaySet GetStatusInfo(Infant child, Boolean withinWeek)
        {
            DisplaySet statusInfo = new DisplaySet();
            statusInfo.Notes = Constants.GGSettings.client_child;
            DateTime today = DateTime.Today;
            var totalMonths = ((today.Year - child.InsertedDate.Year) * 12) + today.Month - child.InsertedDate.Month;

            //
            // Green or neutral Alerts
            //


            // show "booked" if a visit has been scheduled in the calendar -> DEVELOPMENT PENDING 
            // don't show a visit date if the booked date has passed; or if the last possible day to conduct that visit has passed (see timing in G5 & G6) -> DEVELOPMENT PENDING 

            // Growing well:- for child clients only, show if the child's weight, length, and MUAC measurements are all in the normal range and the child's growth is NOT faltering (ie, growth has increased in the previous 2 visits) 
            var green_growthStatus = _visitDataStatusManager.GetGrowthStatusForInfant(child.Id.ToString(), child.User.FirstName, MetricsIconEnum.Success.ToString());
            if (green_growthStatus != "")
            {
                statusInfo.Color = MetricsIconEnum.Success.ToString();
                statusInfo.Icon = MetricsIconEnum.Success.ToString();
                statusInfo.Subject = "Growing well";
            }

            // Visit 2 due / booked 12 April: -show if the visit deadline is 7 days or further away(replace "Visit 2" with the name of the visit; this is relevant for both pregnant mom and child clients)
            // No color alert notification
            var nextVisitAfter7Days = _visitManager.GetNextVisitMoreThan7DaysAway(child.Id, Constants.GGSettings.client_child);
            if (nextVisitAfter7Days != "")
            {
                statusInfo.Icon = MetricsIconEnum.None.ToString();
                statusInfo.Color = MetricsColorEnum.None.ToString();
                statusInfo.Subject = nextVisitAfter7Days;
            }

            //
            // Orange Alerts
            //

            // Refer to the clinic:-show if any of these referral items are flagged for child client: Underweight, Growth faltering, Stunted, Obese, Overweight(see G3.8)
            var amber_growthStatus = _visitDataStatusManager.GetGrowthStatusForInfant(child.Id.ToString(), child.User.FirstName, MetricsIconEnum.Warning.ToString());
            if (amber_growthStatus != "")
            {
                statusInfo.Icon = MetricsIconEnum.Warning.ToString();
                statusInfo.Color = MetricsColorEnum.Warning.ToString();
                statusInfo.Subject = amber_growthStatus;
            }

            // Refer to Home Affairs:-show if the referral item No CSG/ birth certificate is relevant --only if no birth certificate
            var amber_birthCertificateStatus = _visitDataManager.GetIDDocCSGStatusForInfant(child.Id.ToString());
            if (amber_birthCertificateStatus != "")
            {
                statusInfo.Icon = MetricsIconEnum.Warning.ToString();
                statusInfo.Color = MetricsColorEnum.Warning.ToString();
                statusInfo.Subject = amber_birthCertificateStatus;
            }

            // Refer to SASSA: -Show if client is eligible for CSG but has not applied(see G5.7.1 Child documentation) 
            var amber_CSGStatus = _visitDataManager.GetCSGStatusForInfant(child.Id.ToString());
            if (amber_CSGStatus != "")
            {
                statusInfo.Icon = MetricsIconEnum.Warning.ToString();
                statusInfo.Color = MetricsColorEnum.Warning.ToString();
                statusInfo.Subject = amber_CSGStatus;
            }

            // Visit 2 due 12 April:-show if the visit deadline is less than 7 days away(replace "Visit 2" with the name of the visit; this is relevant for both pregnant mom and child clients)
            var nextVisitWithin7Days = _visitManager.GetNextVisitLessThan7DaysAway(child.Id, Constants.GGSettings.client_child, withinWeek);
            if (nextVisitWithin7Days != "")
            {
                statusInfo.Icon = MetricsIconEnum.Warning.ToString();
                statusInfo.Color = MetricsColorEnum.Warning.ToString();
                statusInfo.Subject = nextVisitWithin7Days;
            }

            //
            // Red Alerts
            //
            // Refer to the clinic urgently: -show if there any red items as flagged on G3.8
            var redAlerts = _visitDataStatusManager.GetRedAlertsForUser(child.Id.ToString(), Constants.GGSettings.client_child);
            if (redAlerts != "")
            {
                statusInfo.Icon = MetricsIconEnum.Error.ToString();
                statusInfo.Color = MetricsColorEnum.Error.ToString();
                statusInfo.Subject = redAlerts;
            }

            // if client registered within the past 3 months AND none of the higher-priority flags are raised
            // (ie none of the all of the flags above - green.amber.red - are raised-- this should only happen if no visit has happened yet.)
            if (totalMonths <= 3)
            {
                var lastVisit = _visitManager.GetLastCompletedVisitId(child.Id, Constants.GGSettings.client_child);

                if (lastVisit == Guid.Empty)
                {
                    if (child.WeightAtBirth != null && (double)child.WeightAtBirth < 2.5)
                    {
                        statusInfo.Color = MetricsIconEnum.Warning.ToString();
                        statusInfo.Icon = MetricsIconEnum.Warning.ToString();
                        statusInfo.Subject = Constants.GGSettings.IndicatorLowBirthWeight;
                    }
                    else
                    {
                        statusInfo.Color = MetricsIconEnum.Success.ToString();
                        statusInfo.Icon = MetricsIconEnum.Success.ToString();
                        statusInfo.Subject = Constants.GGSettings.client_new;
                    }
                }
            }

            return statusInfo;
        }
        private void AddVisits(Guid infantId, DateTime BirthDate)
        {
            // Get all visit types linked to child excluding additional_visits
            List<VisitType> visitTypes = _visitTypeRepo.GetAll().Where(x => x.Type.Equals(Constants.GGSettings.client_child) && x.Name != Constants.GGSettings.VisitTypeAdditionalVisit).OrderBy(x => x.Order).ToList();

            // Get dates for each visit
            List<VisitModel> visits = GetVisitDates(BirthDate.Date.AddDays(1), visitTypes);

            if (visits.Count > 0)
            {   // Add visits for child
                foreach (var visit in visits)
                {
                    visit.InfantId = infantId;
                    visit.Risk = Constants.GGSettings.normal_risk;
                    visit.MotherId = null;
                    visit.Attended = false;
                    _visitManager.AddVisit(visit);
                }

                UpdateDueDates(infantId);
            }
        }

        public Boolean UpdateDueDates(Guid infantId)
        {
            var applicationUserId = _contextAccessor.HttpContext.GetUser().Id;
            var visitRepo = _repoFactory.CreateGenericRepository<Visit>(userContext: applicationUserId);
            List<Visit> visitList = visitRepo.GetAll().Where(x => x.InfantId == infantId).OrderBy(x => x.PlannedVisitDate).ToList();

            foreach (var _visit in visitList)
            {
                if (_visit.VisitType.Name == Constants.GGSettings.day_3)
                {
                    _visit.DueDate = visitList.Where(x => x.VisitType.Name == Constants.GGSettings.day_7).Select(y => y.PlannedVisitDate).FirstOrDefault();
                    _visit.DueDate = (_visit.DueDate != default(DateTime) ? _visit?.DueDate.Value.AddDays(-1).Date : null);
                    visitRepo.Update(_visit);
                }
                else if (_visit.VisitType.Name == Constants.GGSettings.day_7)
                {
                    _visit.DueDate = visitList.Where(x => x.VisitType.Name == Constants.GGSettings.week_2).Select(y => y.PlannedVisitDate).FirstOrDefault();
                    _visit.DueDate = (_visit.DueDate != default(DateTime) ? _visit?.DueDate.Value.AddDays(-1).Date : null);
                    visitRepo.Update(_visit);
                }
                else if (_visit.VisitType.Name == Constants.GGSettings.week_2)
                {
                    _visit.DueDate = visitList.Where(x => x.VisitType.Name == Constants.GGSettings.week_4).Select(y => y.PlannedVisitDate).FirstOrDefault();
                    _visit.DueDate = (_visit.DueDate != default(DateTime) ? _visit?.DueDate.Value.AddDays(-1).Date : null);
                    visitRepo.Update(_visit);
                }
                else if (_visit.VisitType.Name == Constants.GGSettings.week_4)
                {
                    _visit.DueDate = visitList.Where(x => x.VisitType.Name == Constants.GGSettings.VisitTypeWeekSevenToEight).Select(y => y.PlannedVisitDate).FirstOrDefault();
                    _visit.DueDate = (_visit.DueDate != default(DateTime) ? _visit?.DueDate.Value.AddDays(-1).Date : null);
                    visitRepo.Update(_visit);
                }
                else if (_visit.VisitType.Name == Constants.GGSettings.VisitTypeWeekSevenToEight)
                {
                    _visit.DueDate = visitList.Where(x => x.VisitType.Name == Constants.GGSettings.VisitTypeThreeMonths).Select(y => y.PlannedVisitDate).FirstOrDefault();
                    _visit.DueDate = (_visit.DueDate != default(DateTime) ? _visit?.DueDate.Value.AddDays(-1).Date : null);
                    visitRepo.Update(_visit);
                }
                else if (_visit.VisitType.Name == Constants.GGSettings.VisitTypeThreeMonths)
                {
                    _visit.DueDate = visitList.Where(x => x.VisitType.Name == Constants.GGSettings.VisitTypeFourMonths).Select(y => y.PlannedVisitDate).FirstOrDefault();
                    _visit.DueDate = (_visit.DueDate != default(DateTime) ? _visit?.DueDate.Value.AddDays(-1).Date : null);
                    visitRepo.Update(_visit);
                }
                else if (_visit.VisitType.Name == Constants.GGSettings.VisitTypeFourMonths)
                {
                    _visit.DueDate = visitList.Where(x => x.VisitType.Name == Constants.GGSettings.VisitTypeFiveMonths).Select(y => y.PlannedVisitDate).FirstOrDefault();
                    _visit.DueDate = (_visit.DueDate != default(DateTime) ? _visit?.DueDate.Value.AddDays(-1).Date : null);
                    visitRepo.Update(_visit);
                }
                else if (_visit.VisitType.Name == Constants.GGSettings.VisitTypeFiveMonths)
                {
                    _visit.DueDate = visitList.Where(x => x.VisitType.Name == Constants.GGSettings.VisitTypeSixMonths).Select(y => y.PlannedVisitDate).FirstOrDefault();
                    _visit.DueDate = (_visit.DueDate != default(DateTime) ? _visit?.DueDate.Value.AddDays(-1).Date : null);
                    visitRepo.Update(_visit);
                }
                else if (_visit.VisitType.Name == Constants.GGSettings.VisitTypeSixMonths)
                {
                    _visit.DueDate = visitList.Where(x => x.VisitType.Name == Constants.GGSettings.VisitTypeNineMonths).Select(y => y.PlannedVisitDate).FirstOrDefault();
                    _visit.DueDate = (_visit.DueDate != default(DateTime) ? _visit?.DueDate.Value.AddDays(-1).Date : null);
                    visitRepo.Update(_visit);
                }
                else if (_visit.VisitType.Name == Constants.GGSettings.VisitTypeNineMonths)
                {
                    _visit.DueDate = visitList.Where(x => x.VisitType.Name == Constants.GGSettings.VisitTypeTwelveMonths).Select(y => y.PlannedVisitDate).FirstOrDefault();
                    _visit.DueDate = (_visit.DueDate != default(DateTime) ? _visit?.DueDate.Value.AddDays(-1).Date : null);
                    visitRepo.Update(_visit);
                }
                else if (_visit.VisitType.Name == Constants.GGSettings.VisitTypeTwelveMonths)
                {
                    _visit.DueDate = visitList.Where(x => x.VisitType.Name == Constants.GGSettings.VisitTypeFifteenMonths).Select(y => y.PlannedVisitDate).FirstOrDefault();
                    _visit.DueDate = (_visit.DueDate != default(DateTime) ? _visit?.DueDate.Value.AddDays(-1).Date : null);
                    visitRepo.Update(_visit);
                }
                else if (_visit.VisitType.Name == Constants.GGSettings.VisitTypeFifteenMonths)
                {
                    _visit.DueDate = visitList.Where(x => x.VisitType.Name == Constants.GGSettings.VisitTypeEighteenMonths).Select(y => y.PlannedVisitDate).FirstOrDefault();
                    _visit.DueDate = (_visit.DueDate != default(DateTime) ? _visit?.DueDate.Value.AddDays(-1).Date : null);
                    visitRepo.Update(_visit);
                }
                else if (_visit.VisitType.Name == Constants.GGSettings.VisitTypeEighteenMonths)
                {
                    _visit.DueDate = visitList.Where(x => x.VisitType.Name == Constants.GGSettings.VisitTypeTwentyOneMonths).Select(y => y.PlannedVisitDate).FirstOrDefault();
                    _visit.DueDate = (_visit.DueDate != default(DateTime) ? _visit?.DueDate.Value.AddDays(-1).Date : null);
                    visitRepo.Update(_visit);
                }
                else if (_visit.VisitType.Name == Constants.GGSettings.VisitTypeTwentyOneMonths)
                {
                    _visit.DueDate = visitList.Where(x => x.VisitType.Name == Constants.GGSettings.VisitTypeTwentyFourMonths).Select(y => y.PlannedVisitDate).FirstOrDefault();
                    _visit.DueDate = (_visit.DueDate != default(DateTime) ? _visit?.DueDate.Value.AddDays(-1).Date : null);
                    visitRepo.Update(_visit);
                }
                else if (_visit.VisitType.Name == Constants.GGSettings.VisitTypeTwentyFourMonths)
                {
                    _visit.DueDate = visitList.Where(x => x.VisitType.Name == Constants.GGSettings.VisitTypeYearFive).Select(y => y.PlannedVisitDate).FirstOrDefault();
                    _visit.DueDate = (_visit.DueDate != default(DateTime) ? _visit?.DueDate.Value.AddDays(-1).Date : null);
                    visitRepo.Update(_visit);
                }
                else if (_visit.VisitType.Name == Constants.GGSettings.VisitTypeYearFive)
                {
                    _visit.DueDate = (_visit.PlannedVisitDate != default(DateTime) ? _visit?.PlannedVisitDate.AddDays(-1).Date : null);
                    visitRepo.Update(_visit);
                }
            }
            return true;
        }

        private List<VisitModel> GetVisitDates(DateTime BirthDate, List<VisitType> visitTypes)
        {
            var dateList = new List<VisitModel>();

            // Due dates are created normally 1 day before the actual planned visit date

            for (var i = 0; i < visitTypes.Count; i++)
            {
                var visitDaySet = new VisitModel();
                visitDaySet.VisitType = visitTypes[i];

                if (visitTypes[i].Name == Constants.GGSettings.day_3)
                {
                    visitDaySet.PlannedVisitDate = BirthDate;
                }
                else if (visitTypes[i].Name == Constants.GGSettings.day_7)
                {
                    visitDaySet.PlannedVisitDate = BirthDate.AddDays(6);
                }
                else if (visitTypes[i].Name == Constants.GGSettings.week_2)
                {
                    visitDaySet.PlannedVisitDate = BirthDate.AddDays(13);
                }
                else if (visitTypes[i].Name == Constants.GGSettings.week_4)
                {
                    visitDaySet.PlannedVisitDate = BirthDate.AddDays(27);
                }
                else if (visitTypes[i].Name == Constants.GGSettings.VisitTypeWeekSevenToEight)
                {
                    visitDaySet.PlannedVisitDate = BirthDate.AddDays(48);
                }
                else if (visitTypes[i].Name == Constants.GGSettings.VisitTypeThreeMonths)
                {
                    visitDaySet.PlannedVisitDate = BirthDate.AddMonths(3);
                    visitDaySet.PlannedVisitDate = visitDaySet.PlannedVisitDate.AddDays(-1);
                }
                else if (visitTypes[i].Name == Constants.GGSettings.VisitTypeFourMonths)
                {
                    visitDaySet.PlannedVisitDate = BirthDate.AddMonths(4);
                    visitDaySet.PlannedVisitDate = visitDaySet.PlannedVisitDate.AddDays(-1);
                }
                else if (visitTypes[i].Name == Constants.GGSettings.VisitTypeFiveMonths)
                {
                    visitDaySet.PlannedVisitDate = BirthDate.AddMonths(5);
                    visitDaySet.PlannedVisitDate = visitDaySet.PlannedVisitDate.AddDays(-1);
                }
                else if (visitTypes[i].Name == Constants.GGSettings.VisitTypeSixMonths)
                {
                    visitDaySet.PlannedVisitDate = BirthDate.AddMonths(6);
                    visitDaySet.PlannedVisitDate = visitDaySet.PlannedVisitDate.AddDays(-1);
                }
                else if (visitTypes[i].Name == Constants.GGSettings.VisitTypeNineMonths)
                {
                    visitDaySet.PlannedVisitDate = BirthDate.AddMonths(9);
                    visitDaySet.PlannedVisitDate = visitDaySet.PlannedVisitDate.AddDays(-1);
                }
                else if (visitTypes[i].Name == Constants.GGSettings.VisitTypeTwelveMonths)
                {
                    visitDaySet.PlannedVisitDate = BirthDate.AddMonths(12);
                    visitDaySet.PlannedVisitDate = visitDaySet.PlannedVisitDate.AddDays(-1);
                }
                else if (visitTypes[i].Name == Constants.GGSettings.VisitTypeFifteenMonths)
                {
                    visitDaySet.PlannedVisitDate = BirthDate.AddMonths(15);
                    visitDaySet.PlannedVisitDate = visitDaySet.PlannedVisitDate.AddDays(-1);
                }
                else if (visitTypes[i].Name == Constants.GGSettings.VisitTypeEighteenMonths)
                {
                    visitDaySet.PlannedVisitDate = BirthDate.AddMonths(18);
                    visitDaySet.PlannedVisitDate = visitDaySet.PlannedVisitDate.AddDays(-1);
                }
                else if (visitTypes[i].Name == Constants.GGSettings.VisitTypeTwentyOneMonths)
                {
                    visitDaySet.PlannedVisitDate = BirthDate.AddMonths(21);
                    visitDaySet.PlannedVisitDate = visitDaySet.PlannedVisitDate.AddDays(-1);
                }
                else if (visitTypes[i].Name == Constants.GGSettings.VisitTypeTwentyFourMonths)
                {
                    visitDaySet.PlannedVisitDate = BirthDate.AddMonths(24);
                    visitDaySet.PlannedVisitDate = visitDaySet.PlannedVisitDate.AddDays(-1);
                }
                else if (visitTypes[i].Name == Constants.GGSettings.VisitTypeYearFive)
                {
                    visitDaySet.PlannedVisitDate = BirthDate.AddYears(5);
                }
                dateList.Add(visitDaySet);
            }
            return dateList;
        }
        public Guid? GetInfantIdByUserId(Guid userId)
        {
            var infant = _infantRepo.GetAll().Where(x => x.UserId == userId).OrderBy(x => x.Id).FirstOrDefault();
            if (infant != null)
            {
                return infant.Id;
            }
            return null;
        }
        public DateTime? GetClientsNextVisitDate(Guid infantId)
        {
            return _visitManager.GetClientsNextVisitDate(infantId, Constants.GGSettings.client_child);
        }
        public int GetTotalNewInfantsForWeek(Guid id, Boolean currentWeek)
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

            return _infantRepo.GetAll().Where(x => x.Caregiver.HealthCareWorker.UserId == id && x.IsActive.Equals(true) && x.InsertedDate >= monday && x.InsertedDate <= next7Days).Select(x => x.Id).Distinct().Count();
        }

        public int GetTotalInfantCountForPeriod(Guid healthCareWorkerUserId, DateTime? startDate = null, DateTime? endDate = null)
        {
            var infants = _infantRepo.GetAll().Where(
                i => i.Caregiver.HealthCareWorker.UserId == healthCareWorkerUserId
                    && i.IsActive == true);

            if (startDate is not null)
                infants = infants.Where(x => x.InsertedDate >= startDate);

            if (endDate is not null)
                infants = infants.Where(x => x.InsertedDate <= endDate);

            return infants.Select(x => x.Id)
                .Distinct()
                .Count();
        }
        
        public List<Infant> GetAllInfantsForCaregiver(Guid caregiverId)
        {
            List<Infant> infants = _infantRepo.GetAll().Where(x => x.CaregiverId == caregiverId && x.IsActive == true).OrderBy(y => y.User.FirstName).ToList();
            foreach (var infant in infants)
            {
                infant.StatusInfo = GetStatusInfo(infant, true);
                infant.NextVisitDate = GetClientsNextVisitDate(infant.Id);
            }

            return infants;
        }

        public void CheckForDuplicateNotification(Infant infant)
        {
            if (infant.Caregiver == null || !infant.Caregiver.HealthCareWorkerId.HasValue)
            {
                return;
            }

            var duplicate = _infantRepo.GetAll()
                .Where(x =>
                    x.Id != infant.Id
                    && x.IsActive
                    && x.User.IsActive
                    && x.User.FirstName == infant.User.FirstName
                    && x.Caregiver.FirstName == infant.Caregiver.FirstName
                    && x.Caregiver.Surname == infant.Caregiver.Surname
                    && x.Caregiver.PhoneNumber == infant.Caregiver.PhoneNumber)
                .FirstOrDefault();

            if (duplicate == null || duplicate.Caregiver?.HealthCareWorkerId == null)
            {
                return;
            }

            // Caregiver from AddInfantAsync may only have HealthCareWorkerId set (not the nav property).
            // Load HCWs explicitly — same approach as MotherManager.CheckForDuplicateNotification.
            var healthCareWorker = _healthCareWorkerRepo.GetById(infant.Caregiver.HealthCareWorkerId.Value);
            var duplicateHealthCareWorker = _healthCareWorkerRepo.GetById(duplicate.Caregiver.HealthCareWorkerId.Value);

            if (healthCareWorker == null || duplicateHealthCareWorker == null)
            {
                return;
            }

            var adminUsers = _applicationUserManager.GetUsersInRoleAsync(Roles.ADMINISTRATOR).Result;

            var replacements = new List<TagsReplacements>
            {
                new TagsReplacements()
                {
                    FindValue = "ChildFirstName",
                    ReplacementValue = $"{infant.User.FirstName}"
                },
                new TagsReplacements()
                {
                    FindValue = "CaregiverFullName",
                    ReplacementValue = $"{infant.Caregiver.FirstName} {infant.Caregiver.Surname}"
                },
                new TagsReplacements()
                {
                    FindValue = "ClientPhoneNumber",
                    ReplacementValue = infant.Caregiver.PhoneNumber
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
                    ReplacementValue = $"{duplicateHealthCareWorker.User.FirstName} {duplicateHealthCareWorker.User.Surname}"
                },
                new TagsReplacements()
                {
                    FindValue = "DuplicateCHWClinicName",
                    ReplacementValue = duplicateHealthCareWorker.Clinic.Name
                },
                new TagsReplacements()
                {
                    FindValue = "DuplicateCHWSubDistrictName",
                    ReplacementValue = duplicateHealthCareWorker.Clinic.SubDistrict.Name
                },
                new TagsReplacements()
                {
                    FindValue = "DateAdded",
                    ReplacementValue = duplicate.InsertedDate.ToShortDateString()
                },
                new TagsReplacements()
                {
                    FindValue = "HealthCareWorkerId",
                    ReplacementValue = infant.Caregiver.HealthCareWorkerId.ToString()
                },
            };

            foreach (var user in adminUsers)
            {
                _notificationService.SendNotificationAsync(null, TemplateTypeConstants.DuplicateChildAdded, DateTime.Now.Date, user, "", MessageStatusConstants.Red, replacements,
                    groupingId: Guid.NewGuid(),
                    relatedEntities: new List<RelatedEntity> { new RelatedEntity(infant.Id, "Infant") });
            }
        }
    }
}