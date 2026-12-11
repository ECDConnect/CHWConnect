using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect;
using EcdLink.Api.CoreApi.Managers.Notifications;
using ECDLink.Abstractrions.Constants;
using ECDLink.Abstractrions.Enums;
using ECDLink.Core.Extensions;
using ECDLink.Core.Services.Interfaces;
using ECDLink.DataAccessLayer.Context;
using ECDLink.DataAccessLayer.Entities.Users;
using ECDLink.DataAccessLayer.Entities.Visits;
using ECDLink.DataAccessLayer.Hierarchy;
using ECDLink.DataAccessLayer.Managers;
using ECDLink.DataAccessLayer.Repositories.Factories;
using ECDLink.DataAccessLayer.Repositories.Generic.Base;
using ECDLink.Security.Extensions;
using HotChocolate;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Text;
using static EcdLink.Api.CoreApi.Constants;

namespace EcdLink.Api.CoreApi.Managers.Visits
{
    public class VisitDataStatusManager : BaseManager
    {
        private IHttpContextAccessor _contextAccessor;
        private IGenericRepositoryFactory _repoFactory;
        private VisitManager _visitManager;
        private ApplicationUserManager _userManager;
        private ExtendedNotificationManager _notificationManager;

        private INotificationService _notificationService;
        private VisitBackReferralManager _visitBackReferralManager;
        private HierarchyEngine _hierarchyEngine;

        private VisitType _additionalVisitType;
        private Guid _applicationUserId;

        private IGenericRepository<Mother, Guid> _motherRepo;
        private IGenericRepository<Infant, Guid> _infantRepo;
        private IGenericRepository<Visit, Guid> _visitRepo;
        private IGenericRepository<VisitData, Guid> _visitDataRepo;
        private IGenericRepository<VisitDataStatus, Guid> _visitDataStatusRepo;
        private IGenericRepository<VisitType, Guid> _visitTypeRepo;
        private IGenericRepository<VisitGrowthDataDay, Guid> _visitGrowthDataDay;
        private IGenericRepository<VisitGrowthDataHeight, Guid> _visitGrowthDataHeight;
        private IGenericRepository<ReferralType, Guid> _referralTypeRepo;
        private IGenericRepository<VisitDataStatusReferralType, Guid> _visitDataStatusReferralTypeRepo;
        private AuthenticationDbContext _dbContext;


        public VisitDataStatusManager(
            IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory,
            VisitManager visitManager,
            [Service] ApplicationUserManager userManager,
            [Service] ExtendedNotificationManager notificationManager,
            [Service] INotificationService notificationService,
            VisitBackReferralManager visitBackReferralManager,
            HierarchyEngine hierarchyEngine,
            AuthenticationDbContext dbContext)
        {
            _contextAccessor = contextAccessor;
            _repoFactory = repoFactory;
            _visitManager = visitManager;
            _userManager = userManager;
            _notificationManager = notificationManager;
            _notificationService = notificationService;
            _visitBackReferralManager = visitBackReferralManager;
            _hierarchyEngine = hierarchyEngine;
            _dbContext = dbContext;

            _applicationUserId = (_contextAccessor.HttpContext != null && _contextAccessor.HttpContext.GetUser() != null ? _contextAccessor.HttpContext.GetUser().Id : _hierarchyEngine.GetAdminUserId().Value);

            _motherRepo = _repoFactory.CreateGenericRepository<Mother>(userContext: _applicationUserId);
            _infantRepo = _repoFactory.CreateGenericRepository<Infant>(userContext: _applicationUserId);
            _visitRepo = _repoFactory.CreateGenericRepository<Visit>(userContext: _applicationUserId);
            _visitDataRepo = _repoFactory.CreateGenericRepository<VisitData>(userContext: _applicationUserId);
            _visitDataStatusRepo = _repoFactory.CreateGenericRepository<VisitDataStatus>(userContext: _applicationUserId);
            _visitTypeRepo = _repoFactory.CreateGenericRepository<VisitType>(userContext: _applicationUserId);
            _visitGrowthDataDay = _repoFactory.CreateGenericRepository<VisitGrowthDataDay>(userContext: _applicationUserId);
            _visitGrowthDataHeight = _repoFactory.CreateGenericRepository<VisitGrowthDataHeight>(userContext: _applicationUserId);
            _referralTypeRepo = _repoFactory.CreateGenericRepository<ReferralType>(userContext: _applicationUserId);
            _visitDataStatusReferralTypeRepo = _repoFactory.CreateGenericRepository<VisitDataStatusReferralType>(userContext: _applicationUserId);
        }

        public bool ManageVisitDataStatus(string id, string clientType, Visit visit)
        {
            var allVisitData = visit.VisitData.ToList();
            // add additional visit for when we need to add additional visits for the client
            _additionalVisitType = _visitTypeRepo.GetAll().FirstOrDefault(x => x.Type == clientType && x.Name == GGSettings.VisitTypeAdditionalVisit);

            if (clientType == GGSettings.client_mother)
            {
                var motherUserId = Guid.Parse(id);
                var mother = _motherRepo.GetByUserId(motherUserId);

                ManageVisitDataStatusForMother(allVisitData, mother.User.FirstName, mother.Id, visit.Id);
                // expire notification linked to hcw
                _notificationService.ExpireNotificationsTypesForUser(mother.HealthCareWorker.UserId.ToString(), TemplateTypeConstants.GGPortalCHWNotCompletedVisitIn2Weeks);
            }
            else
            {
                var infantId = Guid.Parse(id);
                var infant = _infantRepo.GetByUserId(infantId); ;

                var motherName = "";
                if (infant.Mother != null)
                {
                    motherName = infant.Mother.User.FirstName;
                }
                else
                {
                    motherName = infant.Caregiver.FirstName;
                }

                ManageVisitDataStatusForInfant(allVisitData, infant.User.FirstName, infant.Id, infant.Gender.Description, infant.User.DateOfBirth, motherName, infant.UserId.Value, infant.WeightAtBirth.ToString(), visit.Id);
                // expire notification linked to hcw
                if (infant.Caregiver != null)
                {
                    _notificationService.ExpireNotificationsTypesForUser(infant.Caregiver.HealthCareWorker.UserId.ToString(), TemplateTypeConstants.GGPortalCHWNotCompletedVisitIn2Weeks);
                }
            }

            return true;
        }
        private void ManageVisitDataStatusForInfant(List<VisitData> allVisitData, string firstName, Guid infantId, string gender, DateTime dob,
                                                    string motherName, Guid infantUserId, string weightAtBirth, Guid visitId)
        {

            var comment = "";
            var maternalDistressScreening = new List<VisitData>();
            var developmentScreening = new List<VisitData>();
            var developmentScreeningPositive = new List<VisitData>();
            var growthData = new List<VisitData>();
            var feedingData = new List<VisitData>();
            var immunisationsData = new List<VisitData>();
            string previousVisitWeight = null;
            DateTime today = DateTime.Today;
            var totalMonthsOld = ((today.Year - dob.Year) * 12) + today.Month - dob.Month;
            var totalDaysOld = (today - dob).TotalDays;
            // Count referrals raised on this visit only (not across visits)
            var referralCountBefore = GetReferralDataForVisitId(visitId.ToString()).Count;

            // Get all referral types
            var referralTypes = _referralTypeRepo.GetAll().ToDictionary(x => x.Name, x => x);

            // loop through data and add status data
            foreach (VisitData vData in allVisitData)
            {
                if (vData.Question == GGSettings.q_postnatal_check_up)
                {
                    if (vData.QuestionAnswer == GGSettings.AnswerNo)
                    {

                        // referral: add ""Missed clinic visit"" to referrals list
                        comment = GGSettings.infant_missed_clinic_visit;
                        var referralGuid = AddVisitDataStatusReferral(vData, comment, StatusColours.None, GGSettings.visit_data_client_referral, GGSettings.clinic_referrals, false, new List<ReferralType> { referralTypes[ReferralTypes.ClinicVisitsNotUpToDate] });

                        // progress: amber - ""Missed clinic visit""
                        comment = GGSettings.infant_missed_clinic_visit;
                        AddVisitDataStatus(vData, comment, StatusColours.Amber, GGSettings.visit_data_client_progress, vData.VisitSection, false);

                        // G9 client summary: amber - ""You missed a clinic visit - make sure you go as soon as possible!""
                        comment = GGSettings.infant_missed_clinic_visit_g9;
                        AddVisitDataStatus(vData, comment, StatusColours.Amber, GGSettings.visit_data_client_summary, vData.VisitSection, false);

                        _notificationManager.SendGGClinicVisitsNotUpToDateInfantNotification(_userManager, _notificationService, _applicationUserId.ToString(), motherName, infantUserId.ToString(), referralGuid).Wait();


                    }
                    else if (vData.QuestionAnswer == GGSettings.AnswerYes)
                    {

                        // progress: green - ""Up to date with clinic visits""
                        comment = GGSettings.infant_clinic_visit;
                        AddVisitDataStatus(vData, comment, StatusColours.Green, GGSettings.visit_data_client_progress, vData.VisitSection, false);

                        // G9 client summary: green - ""You are up to date with clinic visits"""
                        comment = GGSettings.infant_clinic_visit_g9;
                        AddVisitDataStatus(vData, comment, StatusColours.Green, GGSettings.visit_data_client_summary, vData.VisitSection, false);

                    }
                }
                else if (vData.Question == GGSettings.q_postnatal_6_weeks)
                {
                    if (vData.QuestionAnswer == GGSettings.AnswerNo)
                    {

                        // referral: add ""Missed clinic visit"" to referrals list
                        comment = GGSettings.infant_missed_clinic_visit;
                        var referralGuid = AddVisitDataStatusReferral(vData, comment, StatusColours.None, GGSettings.visit_data_client_referral, GGSettings.clinic_referrals, false, new List<ReferralType> { referralTypes[ReferralTypes.ClinicVisitsNotUpToDate] });

                        // progress: amber - ""Missed clinic visit""
                        comment = GGSettings.infant_missed_clinic_visit;
                        AddVisitDataStatus(vData, comment, StatusColours.Amber, GGSettings.visit_data_client_progress, vData.VisitSection, false);

                        // G9 client summary: amber - ""You missed a clinic visit - make sure you go as soon as possible!""
                        comment = GGSettings.infant_missed_clinic_visit_g9;
                        AddVisitDataStatus(vData, comment, StatusColours.Amber, GGSettings.visit_data_client_summary, vData.VisitSection, false);

                        _notificationManager.SendGGClinicVisitsNotUpToDateInfantNotification(_userManager, _notificationService, _applicationUserId.ToString(), motherName, infantUserId.ToString(), referralGuid).Wait();

                    }
                    else if (vData.QuestionAnswer == GGSettings.AnswerYes)
                    {

                        // progress: green - ""Up to date with clinic visits""
                        comment = GGSettings.infant_clinic_visit;
                        AddVisitDataStatus(vData, comment, StatusColours.Green, GGSettings.visit_data_client_progress, vData.VisitSection, false);

                        // G9 client summary: green - ""You are up to date with clinic visits"""
                        comment = GGSettings.infant_clinic_visit_g9;
                        AddVisitDataStatus(vData, comment, StatusColours.Green, GGSettings.visit_data_client_summary, vData.VisitSection, false);

                    }
                }
                else if (vData.VisitName == GGSettings.cfm_name && vData.Question == GGSettings.q_danger_signs)
                {

                    if (vData.QuestionAnswer == GGSettings.none_above)
                    {

                        // Add progress item: ""No danger signs for Lethabo""
                        comment = GGSettings.no_danger_signs + motherName;
                        AddVisitDataStatus(vData, comment, StatusColours.Green, GGSettings.visit_data_client_progress, vData.VisitSection, true);

                        // Add item to G9 Client summary download: ""You are feeling physically well"""
                        comment = GGSettings.physical_feeling_well;
                        AddVisitDataStatus(vData, comment, StatusColours.Green, GGSettings.visit_data_client_summary, vData.VisitSection, true);

                    }
                    else
                    {
                        var arrAnswers = vData.QuestionAnswer.Replace("[", "").Replace("]", "").Split(",");
                        var bulletList = FormatBulletList(arrAnswers);

                        if (arrAnswers.Length > 0)
                        {

                            // Add referral item
                            comment = motherName + GGSettings.was_experiencing + bulletList;
                            var referralGuid = AddVisitDataStatusReferral(vData, comment, StatusColours.None, GGSettings.visit_data_client_referral, GGSettings.clinic_referrals, false, new List<ReferralType> { referralTypes[ReferralTypes.DangerSignsChildsMother] });

                            var hasGroupA = arrAnswers.Any(x => x == GGSettings.cfm_ds_6 || x == GGSettings.cfm_ds_7 || x == GGSettings.cfm_ds_8);
                            var hasGroupB = arrAnswers.Any(x => x == GGSettings.cfm_ds_1 || x == GGSettings.cfm_ds_2 || x == GGSettings.cfm_ds_3 ||
                                                                x == GGSettings.cfm_ds_4 || x == GGSettings.cfm_ds_5);

                            // IF danger signs 6, 7, or 8 selected AND no other danger signs selected, add: 
                            if (!hasGroupB && hasGroupA)
                            {
                                comment = motherName + GGSettings.was_experiencing + bulletList;
                                AddVisitDataStatus(vData, comment, StatusColours.Amber, GGSettings.visit_data_client_progress, vData.VisitSection, false);

                                // Add item to G9 Client summary download - IF danger signs 6, 7, or 8 selected AND no other danger signs selected, add: ""You have some health issues""
                                comment = GGSettings.health_issues;
                                AddVisitDataStatus(vData, comment, StatusColours.Amber, GGSettings.visit_data_client_summary, vData.VisitSection, false);
                            }
                            else
                            {
                                //  Red -- IF danger signs 1, 2, 3, 4, or 5 selected, add:
                                comment = motherName + GGSettings.was_experiencing + bulletList;
                                AddVisitDataStatus(vData, comment, StatusColours.Red, GGSettings.visit_data_client_progress, vData.VisitSection, false);

                                // Add G4 secondary alert text: ""Refer to clinic urgently"" if danger signs 1, 2, 3, 4, or 5 selected
                                comment = GGSettings.refer_to_clinic_urgently;
                                AddVisitDataStatus(vData, comment, StatusColours.Amber, GGSettings.visit_data_client_dashboard, vData.VisitSection, false);

                                // Add item to G9 Client summary download - IF danger signs 1, 2, 3, 4, or 5 selected, add: ""You need urgent care for some serious health issues""
                                comment = GGSettings.urgent_care;
                                AddVisitDataStatus(vData, comment, StatusColours.Red, GGSettings.visit_data_client_summary, vData.VisitSection, false);
                            }

                            _notificationManager.SendGGReferralDangerSignsInfantNotification(_userManager, _notificationService, _applicationUserId.ToString(), motherName, bulletList, infantUserId.ToString(), referralGuid).Wait();

                            // Add additional visit item with secondary text: ""Danger signs""
                            AddAdditionalVisit(infantId, GGSettings.client_child, GGSettings.danger_signs, visitId);
                        }
                    }
                }
                else if (vData.VisitName == GGSettings.cfb_name && vData.Question == GGSettings.q_danger_signs)
                {

                    if (vData.QuestionAnswer == GGSettings.none_above)
                    {
                        // Add progress item: ""No danger signs for Lethabo""
                        comment = GGSettings.no_danger_signs + firstName;
                        AddVisitDataStatus(vData, comment, StatusColours.Green, GGSettings.visit_data_client_progress, vData.VisitSection, true);

                        // Add item to G9 Client summary download: ""You are feeling physically well"""
                        comment = firstName + GGSettings.physical_doing_well;
                        AddVisitDataStatus(vData, comment, StatusColours.Green, GGSettings.visit_data_client_summary, vData.VisitSection, true);
                    }
                    else
                    {
                        var arrAnswers = vData.QuestionAnswer.Replace("[", "").Replace("]", "").Split(",");
                        var bulletList = FormatBulletList(arrAnswers);

                        // If the user chooses any of the danger signs (ie user does not select ""None of the above"")
                        comment = firstName + GGSettings.was_experiencing + bulletList;
                        var referralGuid = AddVisitDataStatusReferral(vData, comment, StatusColours.None, GGSettings.visit_data_client_referral, GGSettings.clinic_referrals, false, new List<ReferralType> { referralTypes[ReferralTypes.DangerSignsChild] });

                        // Add red progress item - where X, Y, Z are each of the danger signs selected by the user.
                        comment = firstName + GGSettings.was_experiencing + bulletList;
                        AddVisitDataStatus(vData, comment, StatusColours.Red, GGSettings.visit_data_client_progress, vData.VisitSection, false);

                        // Add additional visit item with secondary text: ""Danger signs""
                        AddAdditionalVisit(infantId, GGSettings.client_child, GGSettings.danger_signs, visitId);

                        // Add G4 secondary alert text: ""Refer to clinic urgently""
                        comment = GGSettings.refer_to_clinic_urgently;
                        AddVisitDataStatus(vData, comment, StatusColours.Amber, GGSettings.visit_data_client_dashboard, vData.VisitSection, false);

                        // Add item to G9 Client summary download ""You need urgent care for some serious health issues""
                        comment = GGSettings.urgent_care;
                        AddVisitDataStatus(vData, comment, StatusColours.Red, GGSettings.visit_data_client_summary, vData.VisitSection, false);

                        _notificationManager.SendGGReferralDangerSignsInfantNotification(_userManager, _notificationService, _applicationUserId.ToString(), firstName, bulletList, infantUserId.ToString(), referralGuid).Wait();
                    }
                }
                else if (vData.Question == GGSettings.q_stop_worry ||
                         vData.Question == GGSettings.q_felt_down ||
                         vData.Question == GGSettings.q_suicide)
                {
                    maternalDistressScreening.Add(vData);
                }
                else if (vData.Question == GGSettings.QuestionWeight)
                {
                    // Set previous weight needed for weight calcs
                    previousVisitWeight = _visitDataRepo.GetAll()
                        .Where(x =>
                            x.Visit.Attended
                            && x.Visit.InfantId.HasValue
                            && x.Visit.InfantId == infantId
                            && x.VisitId != vData.VisitId
                            && x.Question == GGSettings.QuestionWeight)
                        .OrderByDescending(x => x.Visit.ActualVisitDate)
                        .Select(x => x.QuestionAnswer)
                        .FirstOrDefault();

                    if (previousVisitWeight == null)
                    {
                        previousVisitWeight = weightAtBirth;
                    }
                    growthData.Add(vData);
                }
                else if (vData.Question == GGSettings.QuestionLength)
                {
                    growthData.Add(vData);
                }
                else if (vData.Question == GGSettings.QuestionMUAC)
                {
                    growthData.Add(vData);
                }
                else if (vData.Question == GGSettings.q_eat_drink)
                {
                    feedingData.Add(vData);
                }
                else if (vData.Question == GGSettings.q_breastfeeding_club)
                {

                    if (vData.QuestionAnswer == GGSettings.AnswerYes)
                    {
                        // Progress: under the green - ""Breast milk only"" item, add amber text ""Needs support with breastfeeding"" (see in context of progress screen in G3.8)"
                        comment = GGSettings.breast_milk_only;
                        AddVisitDataStatus(vData, comment, StatusColours.Green, GGSettings.visit_data_client_progress, vData.VisitSection, false);
                    }

                }
                else if (vData.Question == GGSettings.q_eat_drink_nutrition)
                {

                    var total_food_groups = 8;
                    if (totalMonthsOld >= 6 && totalMonthsOld < 9)
                    {
                        total_food_groups = 8;
                    }
                    else if (totalMonthsOld >= 9)
                    {
                        total_food_groups = 7;
                    }

                    var answers = 0;
                    var options = new[]
                    {
                        GGSettings.p1_1,
                        GGSettings.p1_2,
                        GGSettings.p1_3,
                        GGSettings.p1_4,
                        GGSettings.p1_5,
                        GGSettings.p1_6,
                        GGSettings.p1_7,
                        GGSettings.p1_8
                    };

                    foreach (var option in options)
                    {
                        if (vData.QuestionAnswer.IndexOf(option) != -1)
                        {
                            answers++;
                        }
                    }

                    if (answers >= 1 && answers < 4)
                    {
                        // Progress: red - ""Poor dietary diversity: X out of 8 food groups"", where X = the number of items selected(1, 2, or 3)
                        comment = GGSettings.poor_dietary_diversity.Replace("{x}", answers.ToString()).Replace("{y}", total_food_groups.ToString());
                        AddVisitDataStatus(vData, comment, StatusColours.Red, GGSettings.visit_data_client_progress, vData.VisitSection, false);

                        // G9 Client summary download: red - ""You are giving Themba foods from X out of 8 groups. Try to give Themba a variety of foods!"",  where X = the number of items selected (1, 2, or 3)
                        comment = GGSettings.give_client_food.Replace("{client}", firstName).Replace("{x}", answers.ToString()).Replace("{y}", total_food_groups.ToString());
                        AddVisitDataStatus(vData, comment, StatusColours.Red, GGSettings.visit_data_client_summary, vData.VisitSection, false);

                    }
                    else if (answers == 4)
                    {

                        // Progress: ""Poor dietary diversity: 4 out of 8 food groups""
                        comment = GGSettings.poor_dietary_diversity.Replace("{x}", answers.ToString()).Replace("{y}", total_food_groups.ToString());
                        AddVisitDataStatus(vData, comment, StatusColours.Amber, GGSettings.visit_data_client_progress, vData.VisitSection, false);

                        // G9 Client summary: ""You are giving Themba foods from 4 out of 8 groups. Try to give Themba a variety of foods!""
                        comment = GGSettings.give_client_food.Replace("{client}", firstName).Replace("{x}", answers.ToString()).Replace("{y}", total_food_groups.ToString());
                        AddVisitDataStatus(vData, comment, StatusColours.Amber, GGSettings.visit_data_client_summary, vData.VisitSection, false);

                    }
                    else if (answers >= 5 && answers <= 8)
                    {
                        // Progress: ""Good dietary diversity: X out of 8 food groups!"", where X = the number of items selected (5, 6, 7, 8)
                        comment = GGSettings.good_dietary_diversity.Replace("{x}", answers.ToString()).Replace("{y}", total_food_groups.ToString());
                        AddVisitDataStatus(vData, comment, StatusColours.Green, GGSettings.visit_data_client_progress, vData.VisitSection, false);

                        // G9 Client summary: ""You are giving Themba foods from most of the groups!""
                        comment = GGSettings.give_client_food_most.Replace("{client}", firstName);
                        AddVisitDataStatus(vData, comment, StatusColours.Green, GGSettings.visit_data_client_summary, vData.VisitSection, false);
                    }
                }
                else if (vData.Question == GGSettings.q_hearing1 ||
                        vData.Question == GGSettings.q_hearing2 ||
                        vData.Question == GGSettings.q_hearing3 ||
                        vData.Question == GGSettings.q_hearing4 ||
                        vData.Question == GGSettings.q_hearing5 ||
                        vData.Question == GGSettings.q_hearing6 ||
                        vData.Question == GGSettings.q_hearing7 ||
                        vData.Question == GGSettings.q_hearing8 ||
                        vData.Question == GGSettings.q_hearing9 ||
                        vData.Question == GGSettings.q_seeing1 ||
                        vData.Question == GGSettings.q_seeing2 ||
                        vData.Question == GGSettings.q_seeing3 ||
                        vData.Question == GGSettings.q_seeing4 ||
                        vData.Question == GGSettings.q_seeing5 ||
                        vData.Question == GGSettings.q_seeing6 ||
                        vData.Question == GGSettings.q_seeing7 ||
                        vData.Question == GGSettings.q_brain1 ||
                        vData.Question == GGSettings.q_brain2 ||
                        vData.Question == GGSettings.q_brain3 ||
                        vData.Question == GGSettings.q_brain4 ||
                        vData.Question == GGSettings.q_brain5 ||
                        vData.Question == GGSettings.q_brain6 ||
                        vData.Question == GGSettings.q_brain7 ||
                        vData.Question == GGSettings.q_moving1 ||
                        vData.Question == GGSettings.q_moving2 ||
                        vData.Question == GGSettings.q_moving3 ||
                        vData.Question == GGSettings.q_moving4 ||
                        vData.Question == GGSettings.q_moving5 ||
                        vData.Question == GGSettings.q_moving6 ||
                        vData.Question == GGSettings.q_moving7)
                {
                    if (vData.QuestionAnswer == GGSettings.AnswerNo)
                    {
                        developmentScreening.Add(vData);
                    }
                    else if (vData.QuestionAnswer == GGSettings.AnswerYes)
                    {
                        developmentScreeningPositive.Add(vData);
                    }
                }
                else if (vData.Question == GGSettings.QuestionImmunisation ||
                            vData.Question == GGSettings.QuestionVitaminA ||
                            vData.Question == GGSettings.QuestionDeworming)
                {
                    immunisationsData.Add(vData);

                }
                else if (vData.VisitName == GGSettings.p4_name && vData.Question == GGSettings.q_danger_signs)
                {

                    var answers = 0;
                    var names = new StringBuilder();

                    var options = new[]
                    {
                        GGSettings.p4_ds_1,
                        GGSettings.p4_ds_2,
                        GGSettings.p4_ds_3,
                        GGSettings.p4_ds_4,
                        GGSettings.p4_ds_5,
                        GGSettings.p4_ds_6,
                        GGSettings.p4_ds_7,
                        GGSettings.p4_ds_8
                    };

                    foreach (var option in options)
                    {
                        if (vData.QuestionAnswer.IndexOf(option, StringComparison.OrdinalIgnoreCase) != -1)
                        {
                            answers++;
                            names.Append("<li>").Append(option).Append("</li>");
                        }
                    }

                    string namesHtml = names.ToString();

                    if (answers > 1)
                    {
                        // If any danger signs selected, add referral item: ""Themba was experiencing: * X *Y"" 
                        comment = firstName + GGSettings.was_experiencing + namesHtml;
                        var referralGuid = AddVisitDataStatusReferral(vData, comment, StatusColours.None, GGSettings.visit_data_client_referral, GGSettings.clinic_referrals, false, new List<ReferralType> { referralTypes[ReferralTypes.DangerSignsChild] });

                        // if one or more danger signs selected - red, ""Themba was experiencing: * X *Y""
                        comment = firstName + GGSettings.was_experiencing + namesHtml;
                        AddVisitDataStatus(vData, comment, StatusColours.Red, GGSettings.visit_data_client_progress, vData.VisitSection, false);

                        // Add additional visit item with secondary text: ""Danger signs""
                        AddAdditionalVisit(infantId, GGSettings.client_child, GGSettings.danger_signs, visitId);

                        // Add G4 secondary alert text: ""Refer to clinic urgently""
                        comment = GGSettings.refer_to_clinic_urgently;
                        AddVisitDataStatus(vData, comment, StatusColours.Amber, GGSettings.visit_data_client_dashboard, vData.VisitSection, false);

                        // Add item to G9 Client summary download "Themba needs urgent care for some serious health issues""
                        comment = GGSettings.urgent_care_child.Replace("{client}", firstName);
                        AddVisitDataStatus(vData, comment, StatusColours.Red, GGSettings.visit_data_client_summary, vData.VisitSection, false);

                        _notificationManager.SendGGReferralDangerSignsInfantNotification(_userManager, _notificationService, _applicationUserId.ToString(), firstName, comment, infantUserId.ToString(), referralGuid).Wait();
                    }
                    else if (answers == 0)
                    {
                        if (vData.QuestionAnswer == GGSettings.none_above)
                        {
                            // if ""None of the above"" selected - green, ""No danger signs for Themba""
                            comment = GGSettings.none_above;
                            AddVisitDataStatus(vData, comment, StatusColours.Green, GGSettings.visit_data_client_progress, vData.VisitSection, false);

                            // Add item to G9 Client summary download""Themba is doing well physically!""
                            comment = GGSettings.physical_feeling_well;
                            AddVisitDataStatus(vData, comment, StatusColours.Green, GGSettings.visit_data_client_summary, vData.VisitSection, false);
                        }
                    }
                }
                else if (vData.Question == GGSettings.QuestionReceivingCSG)
                {
                    if (vData.QuestionAnswer == GGSettings.AnswerYes)
                    {
                        // green, ""Has applied for a child support grant""
                        comment = GGSettings.has_csg;
                        AddVisitDataStatus(vData, comment, StatusColours.Green, GGSettings.visit_data_client_progress, vData.VisitSection, false);

                        // G9 Client summary green, ""You applied for the child support grant - this will support Themba's healthy growth!"""
                        comment = GGSettings.has_csg2.Replace("{client}", firstName);
                        AddVisitDataStatus(vData, comment, StatusColours.Green, GGSettings.visit_data_client_summary, vData.VisitSection, false);
                    }
                }
                else if (vData.Question == GGSettings.q_csg_not_applied)
                {
                    if (!string.IsNullOrWhiteSpace(vData.QuestionAnswer))
                    {
                        comment = GGSettings.has_csg3;
                        var referralGuid = AddVisitDataStatusReferral(vData, comment, StatusColours.None, GGSettings.visit_data_client_referral, GGSettings.sassa_refferals, false, new List<ReferralType> { referralTypes[ReferralTypes.ChildSupportGrant] });

                        comment = GGSettings.has_csg3;
                        AddVisitDataStatus(vData, comment, StatusColours.Amber, GGSettings.visit_data_client_progress, vData.VisitSection, false);

                        _notificationManager.SendGGReferSASSANotification(_userManager, _notificationService, _applicationUserId.ToString(), firstName, motherName, infantUserId.ToString(), referralGuid).Wait();
                    }
                } 
                else if (vData.Question == GGSettings.QuestionIdNumber)
                {
                    if (!string.IsNullOrWhiteSpace(vData.QuestionAnswer))
                    {
                        var infantUser = _userManager.FindByIdAsync(infantUserId).Result;
                        if (infantUser != null && string.IsNullOrWhiteSpace(infantUser.IdNumber))
                        {
                            infantUser.IdNumber = vData.QuestionAnswer;
                            _userManager.UpdateAsync(infantUser).Wait();
                        }
                    }
                }
                    
            }

            if (maternalDistressScreening.Count > 0)
            {
                ManageMaternalDistressScreening(maternalDistressScreening, motherName, infantId, GGSettings.client_child, referralTypes, visitId);
            }

            if (growthData.Count > 0)
            {
                ManageGrowthData(growthData, firstName, infantId, gender, (int)totalDaysOld, previousVisitWeight, motherName, infantUserId, referralTypes, visitId);
            }

            if (feedingData.Count > 0)
            {
                ManageFeedingData(feedingData, firstName, infantId);
            }

            if (developmentScreening.Count > 0)
            {
                ManageDevelopmentScreeningData(developmentScreening, firstName, referralTypes);
            }
            else
            {
                ManageDevelopmentScreeningPositiveData(developmentScreeningPositive, firstName);
            }
            if (immunisationsData.Count > 0)
            {
                ManageImmunisationData(immunisationsData.OrderBy(x => x.Question).ToList(), firstName, referralTypes);
            }

            SendMultipleReferralsNotificationIfNeeded(
                infantUserId.ToString(),
                firstName,
                $"/clients/infant-profile/{infantUserId}",
                visitId,
                referralCountBefore);
        }
        private void ManageVisitDataStatusForMother(List<VisitData> allVisitData, string firstName, Guid motherId, Guid visitId)
        {
            var maternalDistressScreening = new List<VisitData>();
            var alcoholUse = new List<VisitData>();
            var idDocs = new List<VisitData>();
            var comment = "";
            var mother = _motherRepo.GetById(motherId);
            var motherUserId = mother.UserId?.ToString();
            // Count referrals raised on this visit only (not across visits)
            var referralCountBefore = GetReferralDataForVisitId(visitId.ToString()).Count;
            // Get all referral types
            var referralTypes = _referralTypeRepo.GetAll().ToDictionary(x => x.Name, x => x);

            // loop through data and add status data
            foreach (VisitData visitData in allVisitData)
            {
                if (visitData.Question == GGSettings.q_first_antenatal_visit)
                {
                    if (visitData.QuestionAnswer == GGSettings.AnswerNo)
                    {
                        // this should add a referral to the list(""Pregnancy not booked"")
                        comment = GGSettings.pregnancy_not_booked;
                        var referralGuid = AddVisitDataStatusReferral(visitData, comment, StatusColours.None, GGSettings.visit_data_client_referral, GGSettings.clinic_referrals, false, new List<ReferralType> { referralTypes[ReferralTypes.EarlyIdentificationOfPregnancy] });

                        // add an ""amber"" item to the progress list: ""Pregnancy not booked"".
                        comment = GGSettings.pregnancy_not_booked;
                        AddVisitDataStatus(visitData, comment, StatusColours.Amber, GGSettings.visit_data_client_progress, visitData.VisitSection, false);

                        // add flag to G4 secondary alert: red alert, ""Refer to clinic""
                        comment = GGSettings.refer_to_clinic;
                        AddVisitDataStatus(visitData, comment, StatusColours.Red, GGSettings.visit_data_client_dashboard, visitData.VisitSection, false);

                        // add amber item to G9 client download summary: ""You missed a clinic visit - make sure you go as soon as possible!""
                        comment = GGSettings.missed_clinic_visit;
                        AddVisitDataStatus(visitData, comment, StatusColours.Amber, GGSettings.visit_data_client_summary, visitData.VisitSection, false);

                        _notificationManager.SendGGClinicVisitsNotUpToDateMotherNotification(_userManager, _notificationService, _applicationUserId.ToString(), firstName, mother.UserId.ToString(), referralGuid).Wait();
                    }

                    if (visitData.QuestionAnswer == GGSettings.AnswerYes)
                    {
                        // a ""green"" item is added to the client progress list ""Pregnancy booked""
                        comment = GGSettings.pregnancy_booked;
                        AddVisitDataStatus(visitData, comment, StatusColours.Green, GGSettings.visit_data_client_progress, visitData.VisitSection, true);

                        // a green item is added to G9 client download summary ""You are up to date with your clinic visits!""
                        comment = GGSettings.clinic_visits_up_to_date_2;
                        AddVisitDataStatus(visitData, comment, StatusColours.Green, GGSettings.visit_data_client_summary, visitData.VisitSection, true);
                    }
                }
                else if (visitData.Question == GGSettings.q_antenatal_visits)
                {
                    if (visitData.QuestionAnswer == GGSettings.AnswerNo)
                    {
                        // add an ""amber"" item to the progress: ""Clinic visits not up to date""
                        comment = GGSettings.clinic_visits_not_up_to_date;
                        var referralGuid = AddVisitDataStatusReferral(visitData, comment, StatusColours.None, GGSettings.visit_data_client_referral, GGSettings.clinic_referrals, false, new List<ReferralType> { referralTypes[ReferralTypes.ClinicVisitsNotUpToDate] });

                        // add an ""amber"" item to the progress list: Clinic visits not up to date.
                        comment = GGSettings.clinic_visits_not_up_to_date;
                        AddVisitDataStatus(visitData, comment, StatusColours.Amber, GGSettings.visit_data_client_progress, visitData.VisitSection, false);

                        // add G4 secondary text red alert ""Refer to clinic""
                        comment = GGSettings.refer_to_clinic;
                        AddVisitDataStatus(visitData, comment, StatusColours.Red, GGSettings.visit_data_client_dashboard, visitData.VisitSection, false);

                        // add amber item to G9 client download summary: ""You missed a clinic visit - make sure you go as soon as possible!""
                        comment = GGSettings.missed_clinic_visit;
                        AddVisitDataStatus(visitData, comment, StatusColours.Amber, GGSettings.visit_data_client_summary, visitData.VisitSection, false);

                        _notificationManager.SendGGClinicVisitsNotUpToDateMotherNotification(_userManager, _notificationService, _applicationUserId.ToString(), firstName, mother.UserId.ToString(), referralGuid).Wait();
                    }
                    if (visitData.QuestionAnswer == GGSettings.AnswerYes)
                    {
                        // ""green"" item is added to the progress: "Clinic visits up to date"
                        comment = GGSettings.clinic_visits_up_to_date;
                        AddVisitDataStatus(visitData, comment, StatusColours.Green, GGSettings.visit_data_client_progress, visitData.VisitSection, true);

                        // add green item to G9 client download summary "You are up to date with your clinic visits!"
                        comment = GGSettings.all_clinic_visit;
                        AddVisitDataStatus(visitData, comment, StatusColours.Green, GGSettings.visit_data_client_summary, visitData.VisitSection, true);
                    }
                }
                else if (visitData.Question == GGSettings.q_measurement)
                {
                    var questionAnswer = visitData.QuestionAnswer != "undefined" ? double.Parse(visitData.QuestionAnswer, CultureInfo.InvariantCulture) : 0;

                    if (questionAnswer < 22)
                    {
                        // add to referrals items list(""May be underweight - MUAC less than 22cm"") red
                        comment = GGSettings.IndicatorMotherUnderweight;
                        var referralGuid = AddVisitDataStatusReferral(visitData, comment, StatusColours.None, GGSettings.visit_data_client_referral, GGSettings.clinic_referrals, false, new List<ReferralType> { referralTypes[ReferralTypes.MaternalMalnutrition] });

                        // add to red items in progress screen(use case 2) (""May be underweight - MUAC less than 22cm"")
                        comment = GGSettings.IndicatorMotherUnderweight;
                        AddVisitDataStatus(visitData, comment, StatusColours.Red, GGSettings.visit_data_client_progress, visitData.VisitSection, false);

                        // add G4 secondary text item: ""Refer to clinic urgently""(this is the highest - priority item & will be shown)
                        comment = GGSettings.refer_to_clinic_urgently;
                        AddVisitDataStatus(visitData, comment, StatusColours.Red, GGSettings.visit_data_client_dashboard, visitData.VisitSection, false);

                        // add green item to G9 client summary: ""You might be underweight: eat 3 meals every day""
                        comment = GGSettings.underweight2;
                        AddVisitDataStatus(visitData, comment, StatusColours.Red, GGSettings.visit_data_client_summary, visitData.VisitSection, false);

                        // add additional visit item with ""Underweight"" secondary text -please see G3.7 Other / Additional visits
                        AddAdditionalVisit(motherId, GGSettings.client_mother, GGSettings.IndicatorUnderweight, visitId);

                        _notificationManager.SendGGPregnantMomLowMUACNotification(_userManager, _notificationService, _applicationUserId.ToString(), firstName, mother.UserId.ToString(), referralGuid).Wait();
                    }
                    if (questionAnswer >= 22)
                    {
                        // add to green items in progress screen(use case 2) (""MUAC over 22cm"")TenancyMiddleware.cs
                        comment = GGSettings.muac_over_22;
                        AddVisitDataStatus(visitData, comment, StatusColours.Green, GGSettings.visit_data_client_progress, visitData.VisitSection, true);

                        // add green item to G9 client summary: ""According to your mid-upper arm circumference, you are a healthy weight""
                        comment = GGSettings.healthy_weight;
                        AddVisitDataStatus(visitData, comment, StatusColours.Green, GGSettings.visit_data_client_summary, visitData.VisitSection, true);
                    }
                }
                else if (visitData.Question == GGSettings.q_stop_worry ||
                         visitData.Question == GGSettings.q_felt_down ||
                         visitData.Question == GGSettings.q_suicide)
                {
                    maternalDistressScreening.Add(visitData);
                }
                else if (visitData.Question == GGSettings.QuestionAlcoholTolerance ||
                    visitData.Question == GGSettings.q_A ||
                    visitData.Question == GGSettings.q_C ||
                    visitData.Question == GGSettings.q_E)
                {
                    alcoholUse.Add(visitData);
                }
                else if (visitData.Question == GGSettings.q_ID_doc || visitData.Question == GGSettings.q_citizen)
                {
                    idDocs.Add(visitData);
                }
                else if (visitData.Question == GGSettings.q_danger_signs)
                {

                    if (visitData.QuestionAnswer == GGSettings.none_above)
                    {
                        // Add progress item: ""No danger signs for Lethabo""
                        comment = GGSettings.no_danger_signs + firstName;
                        AddVisitDataStatus(visitData, comment, StatusColours.Green, GGSettings.visit_data_client_progress, visitData.VisitSection, true);

                        // Add item to G9 Client summary download: ""You are feeling physically well"""
                        comment = firstName + GGSettings.physical_doing_well;
                        AddVisitDataStatus(visitData, comment, StatusColours.Green, GGSettings.visit_data_client_summary, visitData.VisitSection, true);
                    }
                    else
                    {
                        var arrAnswers = visitData.QuestionAnswer.Replace("[", "").Replace("]", "").Split(",");
                        var bulletList = FormatBulletList(arrAnswers);
                        // If the user chooses any of the danger signs (ie user does not select ""None of the above"")
                        comment = firstName + GGSettings.was_experiencing + bulletList;
                        var referralGuid = AddVisitDataStatusReferral(visitData, comment, StatusColours.None, GGSettings.visit_data_client_referral, GGSettings.clinic_referrals, false, new List<ReferralType> { referralTypes[ReferralTypes.DangerSignsPregnantMom] });

                        // Add red progress item - where X, Y, Z are each of the danger signs selected by the user.
                        comment = firstName + GGSettings.was_experiencing + bulletList;
                        AddVisitDataStatus(visitData, comment, StatusColours.Red, GGSettings.visit_data_client_progress, visitData.VisitSection, false);

                        // Add additional visit item with secondary text: ""Danger signs""
                        AddAdditionalVisit(motherId, GGSettings.client_mother, GGSettings.danger_signs, visitId);

                        // Add G4 secondary alert text: ""Refer to clinic urgently""
                        comment = GGSettings.refer_to_clinic_urgently;
                        AddVisitDataStatus(visitData, comment, StatusColours.Amber, GGSettings.visit_data_client_dashboard, visitData.VisitSection, false);

                        // Add item to G9 Client summary download ""You need urgent care for some serious health issues""
                        comment = GGSettings.urgent_care;
                        AddVisitDataStatus(visitData, comment, StatusColours.Red, GGSettings.visit_data_client_summary, visitData.VisitSection, false);

                        _notificationManager.SendGGReferralDangerSignsMotherNotification(_userManager, _notificationService, _applicationUserId.ToString(), firstName, bulletList, mother.UserId.ToString(), referralGuid).Wait();
                    }
                }
            }

            // Manage Maternal Distress Screening
            if (maternalDistressScreening.Count > 0)
            {
                ManageMaternalDistressScreening(maternalDistressScreening, firstName, motherId, GGSettings.client_mother, referralTypes, visitId);
            }
            // Manage alcohol use
            if (alcoholUse.Count > 0)
            {
                ManageAlcoholUse(alcoholUse, firstName, mother.UserId.Value, referralTypes);
            }
            // Manage id questions
            if (idDocs.Count > 0)
            {
                ManageIdDocs(idDocs, firstName, referralTypes);
            }

            if (!string.IsNullOrEmpty(motherUserId))
            {
                SendMultipleReferralsNotificationIfNeeded(
                    motherUserId,
                    firstName,
                    $"/clients/mom-profile/{motherUserId}",
                    visitId,
                    referralCountBefore);
            }
        }

        /// <summary>
        /// When 2+ referrals are raised for a client on the same visit (antenatal or postnatal),
        /// also send GGMultipleReferrals alongside the specific referral notifications.
        /// Scope is this visit only — not open referrals from other visits.
        /// </summary>
        private void SendMultipleReferralsNotificationIfNeeded(
            string clientUserId,
            string clientFirstName,
            string profileUrl,
            Guid visitId,
            int referralCountBefore)
        {
            var visitReferrals = GetReferralDataForVisitId(visitId.ToString());
            if (visitReferrals == null || visitReferrals.Count < 2)
            {
                return;
            }

            // Only fire when this processing added at least one new referral for the visit
            // (avoids re-sending when visit data is re-saved without new referrals)
            if (visitReferrals.Count <= referralCountBefore)
            {
                return;
            }

            var latestReferralId = visitReferrals
                .OrderByDescending(r => r.InsertedDate)
                .Select(r => r.Id)
                .FirstOrDefault();

            if (latestReferralId == Guid.Empty)
            {
                return;
            }

            _notificationManager.SendGGMultipleReferralsNotification(
                _userManager,
                _notificationService,
                _applicationUserId.ToString(),
                clientFirstName,
                visitReferrals.Count,
                profileUrl,
                clientUserId,
                latestReferralId).Wait();
        }

        private void ManageMaternalDistressScreening(List<VisitData> maternalDistressScreening, string firstName, Guid clientId, string clientType, Dictionary<string, ReferralType> referralTypes, Guid visitId)
        {
            var q1 = maternalDistressScreening.OrderBy(x => x.Id).FirstOrDefault(x => x.Question == GGSettings.q_stop_worry);
            var q2 = maternalDistressScreening.OrderBy(x => x.Id).FirstOrDefault(x => x.Question == GGSettings.q_felt_down);
            var q3 = maternalDistressScreening.OrderBy(x => x.Id).FirstOrDefault(x => x.Question == GGSettings.q_suicide);
            var mother = _motherRepo.GetById(clientId);
            var infant = _infantRepo.GetById(clientId);

            var MaternalDistressFollowUpComment = new StringBuilder($"{firstName} was experiencing the following: ");
            if (q1.QuestionAnswer == GGSettings.AnswerYes)
            {
                MaternalDistressFollowUpComment.AppendLine($"<li>{GGSettings.q_stop_worry.TrimEnd('?')}</li>");
            }
            if (q2.QuestionAnswer == GGSettings.AnswerYes)
            {
                MaternalDistressFollowUpComment.AppendLine($"<li>{GGSettings.q_felt_down.TrimEnd('?')}</li>");
            }

            // a GGSettings.answer_yes response to the 3rd question trumps all.
            if (q3.QuestionAnswer == GGSettings.AnswerYes)
            {
                MaternalDistressFollowUpComment.AppendLine($"<li>{GGSettings.q_suicide.TrimEnd('?')}</li>");
                var referralGuid = AddVisitDataStatusReferral(q3, MaternalDistressFollowUpComment.ToString(), StatusColours.None, GGSettings.visit_data_client_referral, GGSettings.clinic_referrals, false, new List<ReferralType> { referralTypes[ReferralTypes.MaternalDistress] });

                // add to amber items in progress screen(use case 2)(""Lethabo was experiencing maternal distress"")
                AddVisitDataStatus(q3, MaternalDistressFollowUpComment.ToString(), StatusColours.Red, GGSettings.visit_data_client_progress, q3.VisitSection, false);

                AddAdditionalVisit(clientId, clientType, GGSettings.maternal_distress2, visitId);

                // add G4 secondary text item: Amber - ""Refer to clinic""
                var comment = new StringBuilder($"{GGSettings.refer_to_clinic}");
                AddVisitDataStatus(q3, comment.ToString(), StatusColours.Red, GGSettings.visit_data_client_dashboard, q3.VisitSection, false);

                // add amber item to G9 client summary: ""You are struggling and need urgent support. Contact 0800 567 567 & visit the clinic for help""
                comment = new StringBuilder($"{GGSettings.urgent_support}");
                AddVisitDataStatus(q3, comment.ToString(), StatusColours.Red, GGSettings.visit_data_client_summary, q3.VisitSection, false);

                if (clientType == GGSettings.client_child)
                {
                    _notificationManager.SendGGRedAlertMaternalDistressNotificationInfant(_userManager, _notificationService, _applicationUserId.ToString(), firstName, infant.UserId.ToString(), referralGuid).Wait();
                    _notificationManager.SendGGPortalCHWMaternalDistressNotificationInfant(_userManager, _notificationService, _applicationUserId.ToString(), infant).Wait();
                }
                else if (clientType == GGSettings.client_mother)
                {
                    _notificationManager.SendGGRedAlertMaternalDistressNotificationMother(_userManager, _notificationService, _applicationUserId.ToString(), firstName, mother.UserId.ToString(), referralGuid).Wait();
                    _notificationManager.SendGGPortalCHWMaternalDistressNotificationMother(_userManager, _notificationService, _applicationUserId.ToString(), mother).Wait();
                }
            }
            else
            {
                if (q3.QuestionAnswer == GGSettings.AnswerNo && (q1.QuestionAnswer == GGSettings.AnswerYes || q2.QuestionAnswer == GGSettings.AnswerYes))
                {
                    var referralGuid = AddVisitDataStatusReferral(q3, MaternalDistressFollowUpComment.ToString(), StatusColours.None, GGSettings.visit_data_client_referral, GGSettings.clinic_referrals, false, new List<ReferralType> { referralTypes[ReferralTypes.MaternalDistress] });

                    AddVisitDataStatus(q3, MaternalDistressFollowUpComment.ToString(), StatusColours.Amber, GGSettings.visit_data_client_progress, q3.VisitSection, false);

                    AddAdditionalVisit(clientId, clientType, GGSettings.maternal_distress2, visitId);

                    // add amber item to G9 client summary: ""You are struggling and need some support""
                    var comment = new StringBuilder($"{GGSettings.need_support}");
                    AddVisitDataStatus(q3, comment.ToString(), StatusColours.Amber, GGSettings.visit_data_client_summary, q3.VisitSection, false);

                    if (clientType == GGSettings.client_mother)
                    {
                        _notificationManager.SendGGMaternalDistressNotification(_userManager, _notificationService, _applicationUserId.ToString(), firstName, mother.UserId.ToString(), referralGuid).Wait();
                    }
                    else
                    {
                        _notificationManager.SendGGMaternalDistressInfantNotification(_userManager, _notificationService, _applicationUserId.ToString(), firstName, infant.UserId.ToString(), referralGuid).Wait();
                    }
                }

                if (q3.QuestionAnswer == GGSettings.AnswerNo && q1.QuestionAnswer == GGSettings.AnswerNo && q2.QuestionAnswer == GGSettings.AnswerNo)
                {
                    // add to green items in progress screen (use case 2) (""Lethabo was coping well"")
                    var comment = new StringBuilder($"{GGSettings.coping_well}");
                    AddVisitDataStatus(q3, comment.ToString(), StatusColours.Green, GGSettings.visit_data_client_progress, q3.VisitSection, true);
                    //add green item to G9 client summary: You are coping well!
                    AddVisitDataStatus(q3, comment.ToString(), StatusColours.Green, GGSettings.visit_data_client_summary, q3.VisitSection, true);
                }
                if (q3.QuestionAnswer == GGSettings.AnswerNo)
                {
                    if (clientType == GGSettings.client_child)
                    {
                        _notificationService.ExpireNotificationsTypesForUser(_applicationUserId.ToString(), TemplateTypeConstants.GGRedAlertMaternalDistressMother);
                    }
                    else if (clientType == GGSettings.client_child)
                    {
                        _notificationService.ExpireNotificationsTypesForUser(_applicationUserId.ToString(), TemplateTypeConstants.GGRedAlertMaternalDistressInfant);
                    }
                }
            }
        }
        private void ManageAlcoholUse(List<VisitData> alcoholUse, string firstName, Guid motherUserId, Dictionary<string, ReferralType> referralTypes)
        {
            var comment = "";
            var score = 0;

            var q1 = alcoholUse.OrderBy(x => x.Id).FirstOrDefault(x => x.Question == GGSettings.QuestionAlcoholTolerance);
            var q2 = alcoholUse.OrderBy(x => x.Id).FirstOrDefault(x => x.Question == GGSettings.q_A);
            var q3 = alcoholUse.OrderBy(x => x.Id).FirstOrDefault(x => x.Question == GGSettings.q_C);
            var q4 = alcoholUse.OrderBy(x => x.Id).FirstOrDefault(x => x.Question == GGSettings.q_E);

            if (q1.QuestionAnswer == GGSettings.more_than_2)
            {
                score++;
                score++;
            }
            if (q2.QuestionAnswer == GGSettings.AnswerYes)
            {
                score++;
            }
            if (q3.QuestionAnswer == GGSettings.AnswerYes)
            {
                score++;
            }
            if (q4.QuestionAnswer == GGSettings.AnswerYes)
            {
                score++;
            }

            // If T-ACE score is 2 or more:
            if (score >= 2)
            {
                // IF this is not already unchecked in the referrals list for this client; add to referrals items list (""Lethabo is at risk of a drinking problem (T-ACE score = X)"", where X = the T-ACE score calculated)
                comment = firstName + GGSettings.t_ace_score + score + ")";
                var referralGuid = AddVisitDataStatusReferral(q1, comment, StatusColours.None, GGSettings.visit_data_client_referral, GGSettings.clinic_referrals, false, new List<ReferralType> { referralTypes[ReferralTypes.SubstanceAbuse] });

                // add to red items in progress screen (use case 2) (""Lethabo is at risk of a drinking problem (T-ACE score = X)"", where X = the T-ACE score calculated)
                comment = firstName + GGSettings.t_ace_score + score + ")";
                AddVisitDataStatus(q1, comment, StatusColours.Red, GGSettings.visit_data_client_progress, q1.VisitSection, false);

                // add G4 secondary text item: Red - ""Refer to clinic urgently""
                comment = GGSettings.refer_to_clinic_urgently;
                AddVisitDataStatus(q1, comment, StatusColours.Red, GGSettings.visit_data_client_dashboard, q1.VisitSection, false);

                // add amber item to G9 client summary: ""You may need support to reduce your drinking""
                comment = GGSettings.support_drinking;
                AddVisitDataStatus(q1, comment, StatusColours.Red, GGSettings.visit_data_client_summary, q1.VisitSection, false);

                _notificationManager.SendGGSubstanceAbuseNotification(_userManager, _notificationService, _applicationUserId.ToString(), firstName, motherUserId.ToString(), referralGuid).Wait();
            }
            else if (score > 0 && score < 2)
            {
                // add to green items in progress screen (use case 2) (""Lethabo was coping well"")
                comment = GGSettings.coping_well;
                AddVisitDataStatus(q1, comment, StatusColours.Green, GGSettings.visit_data_client_progress, q1.VisitSection, true);

            }
        }
        private void ManageIdDocs(List<VisitData> idDocs, string firstName, Dictionary<string, ReferralType> referralTypes)
        {
            var comment = "";

            var q1 = idDocs.OrderBy(x => x.Id).FirstOrDefault(x => x.Question == GGSettings.q_ID_doc);
            var q2 = idDocs.OrderBy(x => x.Id).FirstOrDefault(x => x.Question == GGSettings.q_citizen);

            if (q1.QuestionAnswer == GGSettings.AnswerNo && q2.QuestionAnswer == GGSettings.AnswerYes)
            {
                // IF this is not already unchecked in the referrals list for this client; add to referrals items list under Department of Home Affairs referrals(""Lethabo doesn't have an ID book)
                comment = firstName + GGSettings.no_id_book;
                AddVisitDataStatusReferral(q1, comment, StatusColours.None, GGSettings.visit_data_client_referral, GGSettings.home_affairs_referrals, false, new List<ReferralType> { referralTypes[ReferralTypes.CaregiverIDBook] });

                // add to amber items in progress screen(""Lethabo doesn't have an ID book"")
                comment = firstName + GGSettings.no_id_book;
                AddVisitDataStatus(q1, comment, StatusColours.Amber, GGSettings.visit_data_client_progress, q1.VisitSection, false);

                // add amber item to G9 client summary: ""Go to Home Affairs to apply for your ID book.This will allow you to apply for the child social grant as soon as the baby is born.""
                comment = GGSettings.go_to_home_affairs;
                AddVisitDataStatus(q1, comment, StatusColours.Amber, GGSettings.visit_data_client_summary, q1.VisitSection, false);
            }

            if (q1.QuestionAnswer == GGSettings.AnswerYes)
            {
                // add to green items in progress screen(use case 2)(""Lethabo has an ID book"")
                comment = firstName + GGSettings.id_book;
                AddVisitDataStatus(q1, comment, StatusColours.Green, GGSettings.visit_data_client_progress, q1.VisitSection, true);

                // add green item to G9 client summary: ""You have your ID document & can apply for a child social grant once the baby is born!""
                comment = GGSettings.apply_social_grant;
                AddVisitDataStatus(q1, comment, StatusColours.Green, GGSettings.visit_data_client_summary, q1.VisitSection, true);
            }
        }
        private void ManageGrowthData(List<VisitData> growthData, string firstName, Guid infantId, string gender,
                                      int totalDaysOld, string previousVisitWeight, string mothername, Guid infantUserId,
                                      Dictionary<string, ReferralType> referralTypes, Guid visitId)
        {
            var weightIndicator = GGSettings.NormalComment;
            var lengthIndicator = GGSettings.NormalComment;
            var muacIndicator = GGSettings.NormalComment;

            var weightColor = "";
            var lengthColor = "";
            var muacColor = "";

            var weightQuestion = growthData.OrderBy(x => x.Id).FirstOrDefault(x => x.Question == GGSettings.QuestionWeight && x.VisitName != GGSettings.CareForBaby);
            var lengthQuestion = growthData.OrderBy(x => x.Id).FirstOrDefault(x => x.Question == GGSettings.QuestionLength && x.VisitName != GGSettings.CareForBaby);
            var muacQuestion = growthData.OrderBy(x => x.Id).FirstOrDefault(x => x.Question == GGSettings.QuestionMUAC);
            var referrals = new List<ReferralType>();

            // Check what measurements we have
            double? weight = null;
            if (weightQuestion != null && weightQuestion.QuestionAnswer != "undefined" && weightQuestion.QuestionAnswer != "")
            {
                weight = double.Parse(weightQuestion.QuestionAnswer, CultureInfo.InvariantCulture);
            }

            double? previousWeight = null;
            if (previousVisitWeight != "undefined" && previousVisitWeight != "" && previousVisitWeight != null)
            {
                previousWeight = double.Parse(previousVisitWeight, CultureInfo.InvariantCulture);
            }

            var weightIncreased = previousWeight == null ? true : weight > previousWeight;

            double? height = null;
            if (lengthQuestion != null && lengthQuestion.QuestionAnswer != "undefined" && lengthQuestion.QuestionAnswer != "")
            {
                height = double.Parse(lengthQuestion.QuestionAnswer, CultureInfo.InvariantCulture);
            }

            var hasMuacMeasurement = false;
            if (muacQuestion != null && muacQuestion.QuestionAnswer != "undefined" && muacQuestion.QuestionAnswer != "")
            {
                hasMuacMeasurement = true;
            }

            // If no growth questions answered, just return
            if (!weight.HasValue && !height.HasValue && !hasMuacMeasurement)
            {
                return;
            }

            // This should probably check if we have the previous weight, but then all weight calcs depend on having current and previous
            if (weight.HasValue)
            {
                weightIndicator = GetWeightIndicator(totalDaysOld, weight.Value, height, gender, weightIncreased);
            }

            if (height.HasValue)
            {
                lengthIndicator = GetHeightIndicator(totalDaysOld, height.Value, gender);
            }

            if (weight.HasValue && weightIndicator != "Unknown")
            {
                if (totalDaysOld < 7 && previousWeight == 0 && weight < 2.5)
                {
                    weightIndicator = GGSettings.IndicatorLowBirthWeight;
                    weightColor = StatusColours.Amber;

                    // In this case we only add a referral at the end
                    referrals.Add(referralTypes[ReferralTypes.LowBirthWeight]);
                }
                else if (totalDaysOld < 7 && previousWeight == 0 && weight >= 2.5)
                {
                    weightIndicator = GGSettings.NormalComment;
                    weightColor = StatusColours.Green;

                    // In this case we only add a referral at the end
                }
                else
                {
                    if (weightIndicator == "Severely underweight")
                    {
                        referrals.Add(referralTypes[ReferralTypes.SeverelyUnderweight]);
                        weightColor = StatusColours.Red;

                        // Red progress
                        AddVisitDataStatus(weightQuestion, GGSettings.IndicatorSeverelyUnderweight, weightColor, GGSettings.visit_data_client_progress, weightQuestion.VisitSection, false);

                        // additional visit
                        AddAdditionalVisit(infantId, GGSettings.client_child, GGSettings.IndicatorSeverelyUnderweight, visitId);

                        // Red G4
                        AddVisitDataStatus(weightQuestion, GGSettings.refer_to_clinic_urgently, weightColor, GGSettings.visit_data_client_dashboard, GGSettings.refer_to_clinic_urgently, false);
                    }
                    else if (weightIndicator == "Underweight")
                    {
                        referrals.Add(referralTypes[ReferralTypes.Underweight]);
                        weightColor = StatusColours.Amber;

                        // Amber progress
                        AddVisitDataStatus(weightQuestion, weightIndicator, weightColor, GGSettings.visit_data_client_progress, weightQuestion.VisitSection, false);

                        // additional visit
                        AddAdditionalVisit(infantId, GGSettings.client_child, weightIndicator, visitId);

                        // Amber G4
                        AddVisitDataStatus(weightQuestion, GGSettings.refer_to_clinic, weightColor, GGSettings.visit_data_client_dashboard, GGSettings.refer_to_clinic, false);
                    }
                    else if (weightIndicator == "Growth faltering" && !weightIncreased)
                    {
                        referrals.Add(referralTypes[ReferralTypes.GrowthFaltering]);
                        weightColor = StatusColours.Amber;

                        // Amber progress
                        AddVisitDataStatus(weightQuestion, GGSettings.IndicatorGrowthFaltering, weightColor, GGSettings.visit_data_client_progress, weightQuestion.VisitSection, false);

                        // additional visit
                        AddAdditionalVisit(infantId, GGSettings.client_child, weightIndicator, visitId);

                        // Amber G4
                        AddVisitDataStatus(weightQuestion, GGSettings.refer_to_clinic, weightColor, GGSettings.visit_data_client_dashboard, GGSettings.refer_to_clinic, false);
                    }
                    else if (weightIndicator == "Obese")
                    {
                        referrals.Add(referralTypes[ReferralTypes.Obese]);
                        weightColor = StatusColours.Amber;

                        // Amber progress
                        AddVisitDataStatus(weightQuestion, weightIndicator, weightColor, GGSettings.visit_data_client_progress, weightQuestion.VisitSection, false);

                        // additional visit
                        AddAdditionalVisit(infantId, GGSettings.client_child, weightIndicator, visitId);

                        // Amber G4
                        AddVisitDataStatus(weightQuestion, GGSettings.refer_to_clinic, weightColor, GGSettings.visit_data_client_dashboard, GGSettings.refer_to_clinic, false);
                    }
                    else if (weightIndicator == "Overweight")
                    {
                        referrals.Add(referralTypes[ReferralTypes.Overweight]);
                        weightColor = StatusColours.Amber;

                        // Amber progress
                        AddVisitDataStatus(weightQuestion, weightIndicator, weightColor, GGSettings.visit_data_client_progress, weightQuestion.VisitSection, false);

                        // additional visit
                        AddAdditionalVisit(infantId, GGSettings.client_child, weightIndicator, visitId);

                        // Amber G4
                        AddVisitDataStatus(weightQuestion, GGSettings.refer_to_clinic, weightColor, GGSettings.visit_data_client_dashboard, GGSettings.refer_to_clinic, false);
                    }
                    else if (weightIndicator == GGSettings.NormalComment && weightIncreased)
                    {
                        weightColor = StatusColours.Green;

                        // Green progress
                        AddVisitDataStatus(weightQuestion, weightIndicator, weightColor, GGSettings.visit_data_client_progress, weightQuestion.VisitSection, false);

                        // Green G4
                        AddVisitDataStatus(weightQuestion, $"{firstName}{GGSettings.growing_well}", weightColor, GGSettings.visit_data_client_dashboard, weightQuestion.VisitSection, false);
                    }
                }
            }

            if (height.HasValue)
            {
                if (lengthIndicator == "Severely stunted")
                {
                    referrals.Add(referralTypes[ReferralTypes.SeverelyStunted]);
                    lengthColor = StatusColours.Red;

                    // Red progress
                    AddVisitDataStatus(lengthQuestion, lengthIndicator, lengthColor, GGSettings.visit_data_client_progress, lengthQuestion.VisitSection, false);

                    // additional visit
                    AddAdditionalVisit(infantId, GGSettings.client_child, lengthIndicator, visitId);

                    // Red G4
                    AddVisitDataStatus(lengthQuestion, GGSettings.refer_to_clinic_urgently, lengthColor, GGSettings.visit_data_client_dashboard, GGSettings.refer_to_clinic_urgently, false);

                }
                else if (lengthIndicator == "Stunted")
                {
                    referrals.Add(referralTypes[ReferralTypes.Stunted]);
                    lengthColor = StatusColours.Amber;

                    // Amber progress
                    AddVisitDataStatus(lengthQuestion, lengthIndicator, lengthColor, GGSettings.visit_data_client_progress, lengthQuestion.VisitSection, false);

                    // additional visit
                    AddAdditionalVisit(infantId, GGSettings.client_child, lengthIndicator, visitId);

                    // Amber G4
                    AddVisitDataStatus(lengthQuestion, GGSettings.refer_to_clinic, lengthColor, GGSettings.visit_data_client_dashboard, GGSettings.refer_to_clinic, false);
                }
                else if (lengthIndicator == GGSettings.NormalComment)
                {
                    lengthColor = StatusColours.Green;

                    // Green progress
                    AddVisitDataStatus(lengthQuestion, lengthIndicator, lengthColor, GGSettings.visit_data_client_progress, lengthQuestion.VisitSection, false);
                }
            }

            if (hasMuacMeasurement)
            {
                var questionAnswer = double.Parse(muacQuestion.QuestionAnswer, CultureInfo.InvariantCulture);
                muacIndicator = GGSettings.NormalComment;
                if (questionAnswer < 11.5)
                {
                    referrals.Add(referralTypes[ReferralTypes.SevereAcuteMalnutrition]);
                    muacIndicator = GGSettings.IndicatorSevereAcuteMalnutrition;
                    muacColor = StatusColours.Red;

                    // Red progress
                    AddVisitDataStatus(muacQuestion, muacIndicator, muacColor, GGSettings.visit_data_client_progress, muacQuestion.VisitSection, false);

                    // additional visit
                    AddAdditionalVisit(infantId, GGSettings.client_child, GGSettings.IndicatorSevereAcuteMalnutrition, visitId);

                    // Red G4
                    AddVisitDataStatus(muacQuestion, GGSettings.refer_to_clinic_urgently, muacColor, GGSettings.visit_data_client_dashboard, GGSettings.refer_to_clinic_urgently, false);
                }
                else if (questionAnswer >= 11.5 && questionAnswer < 12.5)
                {
                    referrals.Add(referralTypes[ReferralTypes.ModerateAcuteMalnutrition]);
                    muacIndicator = GGSettings.IndicatorModerateAcuteMalnutrition;
                    muacColor = StatusColours.Amber;

                    // Amber progress
                    AddVisitDataStatus(muacQuestion, muacIndicator, muacColor, GGSettings.visit_data_client_progress, muacQuestion.VisitSection, false);

                    // additional visit
                    AddAdditionalVisit(infantId, GGSettings.client_child, GGSettings.IndicatorModerateAcuteMalnutrition, visitId);

                    // Amber G4
                    AddVisitDataStatus(muacQuestion, GGSettings.refer_to_clinic_urgently, muacColor, GGSettings.visit_data_client_dashboard, GGSettings.refer_to_clinic_urgently, false);

                }
                else if (questionAnswer >= 12.5)
                {
                    muacIndicator = GGSettings.NormalComment;
                    muacColor = StatusColours.Green;

                    // Green progress
                    AddVisitDataStatus(muacQuestion, muacIndicator, muacColor, GGSettings.visit_data_client_progress, muacQuestion.VisitSection, false);
                }
            }

            // REFERRALS && G9 FOR ALL
            if (
                (weight.HasValue && weightIndicator != GGSettings.NormalComment && weightIndicator != "Unknown")
                || (height.HasValue && lengthIndicator != GGSettings.NormalComment)
                || (hasMuacMeasurement && muacIndicator != GGSettings.NormalComment))
            {
                // Referrals
                var comment = new StringBuilder($"{firstName}{GGSettings.growth_referral}");
                if (weight.HasValue && weightIndicator != GGSettings.NormalComment && weightIndicator != "Unknown")
                {
                    comment.AppendLine($"<li>{weightIndicator}</li>");
                }
                if (height.HasValue && lengthIndicator != GGSettings.NormalComment)
                {
                    comment.AppendLine($"<li>{lengthIndicator}</li>");
                }
                if (hasMuacMeasurement && muacIndicator != GGSettings.NormalComment)
                {
                    comment.AppendLine($"<li>{muacIndicator}</li>");
                }
                var referralGuid = AddVisitDataStatusReferral(weightQuestion, comment.ToString(), StatusColours.None, GGSettings.visit_data_client_referral, GGSettings.clinic_referrals, false, referrals);

                //Refer [[ChildFirstName]] to the clinic immediately and schedule additional visits with [[ChildFirstName]] & [[CaregiverFirstName]].
                if (weightIndicator == "Severely underweight" || lengthIndicator == "Severely stunted")
                {
                    var growthIssue = "";
                    if (weightIndicator == "Severely underweight" && lengthIndicator == "Severely stunted")
                    {
                        growthIssue = "Severely underweight & severely stunted";
                    }
                    else if (weightIndicator == "Severely underweight")
                    {
                        growthIssue = weightIndicator;
                    }
                    else if (lengthIndicator == "Severely stunted")
                    {
                        growthIssue = lengthIndicator;
                    }
                    _notificationManager.SendGGChildGrowthIssueNotification(_userManager, _notificationService, _applicationUserId.ToString(), firstName, mothername, infantUserId.ToString(), growthIssue, referralGuid).Wait();
                }
                else
                {
                    if (muacIndicator == GGSettings.IndicatorSevereAcuteMalnutrition)
                    {
                        _notificationManager.SendGGChildMUACNotification(_userManager, _notificationService, _applicationUserId.ToString(), firstName, infantUserId.ToString(), referralGuid).Wait();
                    }
                    else
                    {
                        if (muacIndicator == GGSettings.IndicatorModerateAcuteMalnutrition)
                        {
                            _notificationManager.SendGGChildMUACMalnutritionNotification(_userManager, _notificationService, _applicationUserId.ToString(), firstName, infantUserId.ToString(), referralGuid).Wait();
                        }
                    }
                }
            }

            if (weightColor == StatusColours.Green && muacColor == StatusColours.Green && (!height.HasValue || lengthColor == StatusColours.Green))
            {
                // add green item to G9 client summary: ""Themba is growing well""
                AddVisitDataStatus(muacQuestion, $"{firstName}{GGSettings.growing_well}", StatusColours.Green, GGSettings.visit_data_client_summary, GGSettings.growth_section, false);

                // Green G4 
                AddVisitDataStatus(muacQuestion, $"{firstName}{GGSettings.growing_well}", muacColor, GGSettings.visit_data_client_dashboard, muacQuestion.VisitSection, false);
            }
            else
            {
                if (weightColor == StatusColours.Red || lengthColor == StatusColours.Red || muacColor == StatusColours.Red)
                {
                    // add red item to G9 client summary: ""Themba is not growing well""
                    AddVisitDataStatus(muacQuestion ?? weightQuestion, $"{firstName}{GGSettings.not_growing}", StatusColours.Red, GGSettings.visit_data_client_summary, GGSettings.growth_section, false);
                }
                else if (weightColor == StatusColours.Amber || lengthColor == StatusColours.Amber || muacColor == StatusColours.Amber)
                {
                    // add amber item to G9 client summary: ""Themba is not growing well""
                    AddVisitDataStatus(muacQuestion ?? weightQuestion, $"{firstName}{GGSettings.not_growing}", StatusColours.Amber, GGSettings.visit_data_client_summary, GGSettings.growth_section, false);
                }
            }
        }

        private void ManageFeedingData(List<VisitData> feedingData, string firstName, Guid infantId)
        {
            var q1 = feedingData.Where(x => x.Question == GGSettings.q_eat_drink).OrderBy(x => x.Id).FirstOrDefault();
            var comment = "";

            if (q1.QuestionAnswer == GGSettings.breast_milk_only)
            {
                // Progress: green - ""Breast milk only""
                comment = GGSettings.breast_milk_only;
                AddVisitDataStatus(q1, comment, StatusColours.Green, GGSettings.visit_data_client_progress, q1.VisitSection, false);

                // G9 Client summary: green - ""You're doing a great job breastfeeding!""
                comment = GGSettings.great_job_breastfeeding;
                AddVisitDataStatus(q1, comment, StatusColours.Green, GGSettings.visit_data_client_summary, q1.VisitSection, false);

            }
            else if (q1.QuestionAnswer == GGSettings.formula_milk_only)
            {
                // Progress: green - ""Formula milk only""
                comment = GGSettings.formula_milk_only;
                AddVisitDataStatus(q1, comment, StatusColours.Green, GGSettings.visit_data_client_progress, q1.VisitSection, false);

                // G9 Client summary: green - ""You're doing a great job formula feeding!""
                comment = GGSettings.great_job_formula_feeding;
                AddVisitDataStatus(q1, comment, StatusColours.Green, GGSettings.visit_data_client_summary, q1.VisitSection, false);

            }
            else if (q1.QuestionAnswer == GGSettings.mixed_feeding)
            {

                var mixedFoods = "";
                var listFoods = "";
                mixedFoods = (
                                from visit in _visitRepo.GetAll()
                                    .Where(x => x.InfantId == infantId)
                                    .OrderBy(y => y.PlannedVisitDate)
                                join visitData in _visitDataRepo.GetAll()
                                    .Where(y => y.Question == GGSettings.q_eat_drink_nutrition)
                                    on visit.Id equals visitData.VisitId
                                select visitData.QuestionAnswer
                            ).FirstOrDefault();

                if (mixedFoods != null)
                {
                    listFoods = FormatNutritionList(mixedFoods);
                }

                // Progress: amber - ""Mixed feeding: ..."" + bulleted list of items selected on screen G5.3.14 Mixed feeding 1 below(use case 39)
                comment = GGSettings.mixed_feeding + " " + listFoods;
                AddVisitDataStatus(q1, comment, StatusColours.Amber, GGSettings.visit_data_client_progress, q1.VisitSection, false);

                // G9 Client summary: amber - ""Try to make sure you give Themba only breast milk or only formula milk""
                comment = GGSettings.try_to_make_sure + firstName + GGSettings.only_milk;
                AddVisitDataStatus(q1, comment, StatusColours.Amber, GGSettings.visit_data_client_summary, q1.VisitSection, false);
            }
        }

        private void ManageDevelopmentScreeningData(List<VisitData> developmentScreening, string firstName, Dictionary<string, ReferralType> referralTypes)
        {
            if (developmentScreening == null || !developmentScreening.Any())
                return;

            var names = "";
            string _hearing = "<li>Hearing</li>";
            string _seeing = "<li>Seeing</li>";
            string _brain = "<li>Brain</li>";
            string _moving = "<li>Moving</li>";

            // Define question groups
            var questionGroups = new Dictionary<List<string>, string>
            {
                { new List<string> { GGSettings.q_hearing1, GGSettings.q_hearing2, GGSettings.q_hearing3, GGSettings.q_hearing4, GGSettings.q_hearing5, GGSettings.q_hearing6, GGSettings.q_hearing7, GGSettings.q_hearing8, GGSettings.q_hearing9 }, _hearing },
                { new List<string> { GGSettings.q_seeing1, GGSettings.q_seeing2, GGSettings.q_seeing3, GGSettings.q_seeing4, GGSettings.q_seeing5, GGSettings.q_seeing6, GGSettings.q_seeing7 }, _seeing },
                { new List<string> { GGSettings.q_brain1, GGSettings.q_brain2, GGSettings.q_brain3, GGSettings.q_brain4, GGSettings.q_brain5, GGSettings.q_brain6, GGSettings.q_brain7 }, _brain },
                { new List<string> { GGSettings.q_moving1, GGSettings.q_moving2, GGSettings.q_moving3, GGSettings.q_moving4, GGSettings.q_moving5, GGSettings.q_moving6, GGSettings.q_moving7 }, _moving }
            };


            // Collect the domains the infant is struggling with
            var matchedDomains = new HashSet<string>();
            foreach (var item in developmentScreening)
            {
                foreach (var group in questionGroups)
                {
                    if (group.Key.Contains(item.Question))
                        matchedDomains.Add(group.Value);
                }
            }

            // Always append domains alphabetically: brain, hearing, moving, seeing
            var orderedDomains = new[] { _brain, _hearing, _moving, _seeing };
            names = string.Concat(orderedDomains.Where(d => matchedDomains.Contains(d)));

            var questionOne = developmentScreening.First();

            // Referral comment
            var referralComment = GGSettings.dev_is_struggling.Replace("{client}", firstName) + names;
            AddVisitDataStatusReferral(
                questionOne,
                referralComment,
                StatusColours.None,
                GGSettings.visit_data_client_referral,
                GGSettings.clinic_referrals,
                false,
                new List<ReferralType> { referralTypes[ReferralTypes.DevelopmentalDelays] }
            );

            // Progress comment (amber)
            AddVisitDataStatus(
                questionOne,
                referralComment,
                StatusColours.Amber,
                GGSettings.visit_data_client_progress,
                questionOne.VisitSection,
                false
            );

            // Client summary comment
            var summaryComment = GGSettings.dev_might_struggling.Replace("{client}", firstName) + names;
            AddVisitDataStatus(
                questionOne,
                summaryComment,
                StatusColours.Amber,
                GGSettings.visit_data_client_summary,
                questionOne.VisitSection,
                false
            );
        }

  private void ManageDevelopmentScreeningPositiveData(List<VisitData> developmentScreening, string firstName)
        {
              if (developmentScreening == null || !developmentScreening.Any())
                return;
                
            var questionOne = developmentScreening.First();

            // Client summary comment
            var summaryComment = GGSettings.is_developing_well.Replace("{client}", firstName);
            AddVisitDataStatus(
                questionOne,
                summaryComment,
                StatusColours.Green,
                GGSettings.visit_data_client_summary,
                questionOne.VisitSection,
                true
            );
        }

        private void ManageImmunisationData(List<VisitData> immunisationsData, string firstName, Dictionary<string, ReferralType> referralTypes)
        {
            // Only process answered questions
            var answeredItems = immunisationsData
                .Where(item => item.QuestionAnswer != "undefined")
                .ToList();

            if (!answeredItems.Any())
                return;

            var answeredItem = answeredItems.First(); // usually the first one is used as anchor

            // Define the checks in a structured way
            var checks = new[]
            {
                new ImmunisationCheck(
                    Question: GGSettings.QuestionImmunisation,
                    NoReferralType: ReferralTypes.ImmunisationNotUpToDate,
                    NoComment: "Immunisation",
                    NoMessage: GGSettings.ImmunisationsNotUpToDate,
                    YesComment: "Immunisation"
                ),
                new ImmunisationCheck(
                    Question: GGSettings.QuestionVitaminA,
                    NoReferralType: ReferralTypes.VitaminANotUpToDate,
                    NoComment: "Vitamin A",
                    NoMessage: GGSettings.VitaminANotUpToDate,
                    YesComment: "Vitamin A"
                ),
                new ImmunisationCheck(
                    Question: GGSettings.QuestionDeworming,
                    NoReferralType: ReferralTypes.DewormingNotUpToDate,
                    NoComment: "Deworming",
                    NoMessage: GGSettings.DewormingNotUpToDate,
                    YesComment: "Deworming"
                )
            };

            var yesParts = new List<string>();
            var noParts = new List<string>();
            bool allUpToDate = true;

            foreach (var item in answeredItems)
            {
                var check = checks.FirstOrDefault(c => c.Question == item.Question);
                if (check == null) continue;

                if (item.QuestionAnswer == GGSettings.AnswerNo)
                {
                    allUpToDate = false;
                    noParts.Add(check.NoComment);

                    var referral = referralTypes[check.NoReferralType];
                    AddVisitDataStatusReferral(
                        item,
                        check.NoMessage,
                        StatusColours.None,
                        GGSettings.visit_data_client_referral,
                        GGSettings.clinic_referrals,
                        false,
                        new List<ReferralType> { referral }
                    );
                }
                else
                {
                    yesParts.Add(check.YesComment);
                }
            }

            // All yes → green messages
            if (allUpToDate && yesParts.Count == checks.Length)
            {
                AddVisitDataStatus(
                    answeredItem,
                    GGSettings.all_up_to_date,
                    StatusColours.Green,
                    GGSettings.visit_data_client_progress,
                    answeredItem.VisitSection,
                    false
                );

                AddVisitDataStatus(
                    answeredItem,
                    $"All of {firstName}'s immunisations, Vitamin A supplements and dewormings are up to date",
                    StatusColours.Green,
                    GGSettings.visit_data_client_summary,
                    answeredItem.VisitSection,
                    false
                );

                return;
            }

            // Mixed or some no → build messages
            if (yesParts.Any())
            {
                string yesText = FormatListWithAnd(yesParts);
                string progressMsg = yesParts.Count == 1
                    ? $"{yesText} is up to date"
                    : $"{yesText} are up to date";

                AddVisitDataStatus(
                    answeredItem,
                    progressMsg,
                    StatusColours.Green,
                    GGSettings.visit_data_client_progress,
                    answeredItem.VisitSection,
                    false
                );

                string summaryYes = yesParts.Count == 1
                    ? $"{firstName}'s {yesText} is up to date"
                    : $"{firstName}'s {yesText} are up to date";

                AddVisitDataStatus(
                    answeredItem,
                    summaryYes,
                    StatusColours.Green,
                    GGSettings.visit_data_client_summary,
                    answeredItem.VisitSection,
                    false
                );
            }

            if (noParts.Any())
            {
                string noText = FormatListWithAnd(noParts);
                string progressMsg = noParts.Count == 1
                    ? $"{noText} not up to date"
                    : $"{noText} not up to date";

                AddVisitDataStatus(
                    answeredItem,
                    progressMsg,
                    StatusColours.Amber,
                    GGSettings.visit_data_client_progress,
                    answeredItem.VisitSection,
                    false
                );

                // Client summary - "missed" phrasing
                string missedPhrase = BuildMissedPhrase(firstName, noParts, noParts.Count == checks.Length);
                AddVisitDataStatus(
                    answeredItem,
                    missedPhrase,
                    StatusColours.Amber,
                    GGSettings.visit_data_client_summary,
                    answeredItem.VisitSection,
                    false
                );
            }
        }

        private void AddAdditionalVisit(Guid clientId, string userType, string comment, Guid visitId)
        {
            Visit visitRecord = _visitRepo.GetById(visitId);
            //Only add additional visits if the visit is not already an additional visit
            if (visitRecord != null && visitRecord.VisitType.Name != _additionalVisitType.Name)
            {
                // Only 1 additional visit per planned visit allowed
                Visit record = _visitRepo.GetAll().Where(x => x.LinkedVisitId == visitId &&
                                                            x.VisitType.Name == _additionalVisitType.Name &&
                                                            x.MotherId == (GGSettings.client_mother == userType ? clientId : null) &&
                                                            x.InfantId == (GGSettings.client_child == userType ? clientId : null)).FirstOrDefault();
                if (record == null)
                {
                    DateTime nextVisitDate = (DateTime)_visitManager.GetClientsNextVisitDate(clientId, userType);
                    if (nextVisitDate == default(DateTime))
                    {
                        nextVisitDate = DateTime.Now.Date;
                    }
                    DateTime nextVisitDueDate = (DateTime)_visitManager.GetClientsNextDueVisitDate(clientId, userType);
                    if (nextVisitDueDate == default(DateTime))
                    {
                        nextVisitDueDate = DateTime.Now.Date;
                    }

                    VisitModel newVisit = new VisitModel();
                    newVisit.Attended = false;
                    newVisit.VisitType = _additionalVisitType;
                    newVisit.MotherId = (GGSettings.client_mother == userType ? clientId : null);
                    newVisit.InfantId = (GGSettings.client_child == userType ? clientId : null);
                    newVisit.Risk = GGSettings.normal_risk;
                    newVisit.Comment = comment;
                    newVisit.LinkedVisitId = visitId;
                    newVisit.PlannedVisitDate = nextVisitDate;
                    newVisit.DueDate = nextVisitDueDate;
                    _visitManager.AddAdditionalVisit(newVisit);
                }
            }
        }
        private void AddVisitDataStatus(VisitData input, string comment, string color, string type, string section, Boolean isCompleted)
        {
            if (input != null)
            {
                var visitDataStatus = GetVisitDataStatusFromInputModel(input);
                visitDataStatus.Id = Guid.NewGuid();
                visitDataStatus.Comment = comment;
                visitDataStatus.Color = color;
                visitDataStatus.Type = type;
                visitDataStatus.Section = section;
                visitDataStatus.IsCompleted = isCompleted;
                InsertVisitDataStatus(visitDataStatus);
            }
        }
        private Guid AddVisitDataStatusReferral(VisitData input, string comment, string color, string type, string section, Boolean isCompleted, List<ReferralType> referralTypes)
        {
            if (input != null)
            {
                var visitDataStatus = new VisitDataStatus()
                {
                    Id = Guid.NewGuid(),
                    TenantId = input.TenantId,
                    VisitDataId = input.Id,
                    IsActive = true,
                    InsertedDate = DateTime.Now,
                    UpdatedDate = DateTime.Now,
                    UpdatedBy = _applicationUserId.ToString(),
                    Comment = comment,
                    Color = color,
                    Type = type,
                    Section = section,
                    IsCompleted = isCompleted,
                };

                var visitStatusRecord = _visitDataStatusRepo.GetAll().Where(x => x.IsActive && x.Comment == visitDataStatus.Comment && x.Type == visitDataStatus.Type && x.VisitDataId == visitDataStatus.VisitDataId).OrderBy(x => x.Id).FirstOrDefault();

                if (visitStatusRecord == null)
                {
                    var referrals = new List<VisitDataStatusReferralType>();
                    foreach (var referralType in referralTypes)
                    {
                        referrals.Add(new VisitDataStatusReferralType()
                        {
                            Id = Guid.NewGuid(),
                            IsActive = true,
                            InsertedDate = DateTime.Now,
                            UpdatedDate = DateTime.Now,
                            UpdatedBy = _applicationUserId.ToString(),
                            VisitDataStatus = visitDataStatus,
                            ReferralType = referralType
                        });
                    }

                    visitDataStatus.VisitDataStatusReferralTypes = new List<VisitDataStatusReferralType>();
                    foreach (var referral in referralTypes)
                    {
                        visitDataStatus.VisitDataStatusReferralTypes.Add(new VisitDataStatusReferralType() { ReferralTypeId = referral.Id });
                    }

                    _visitDataStatusReferralTypeRepo.InsertMany(referrals);
                    return visitDataStatus.Id;
                }
                else
                {
                    return visitStatusRecord.Id;
                }
            }
            return Guid.Empty;
        }
        private void InsertVisitDataStatus(VisitDataStatus input)
        {
            // Ensure we don't add duplicate records for a client
            if (!ValidateVisitDataStatusRecord(input))
            {
                _visitDataStatusRepo.Insert(input);
            }
        }

        /// <summary>
        /// Validates whether a VisitDataStatus record exists with the specified comment, type, and visit data ID.
        /// </summary>
        /// <param name="input">The VisitDataStatus object containing the comment, type, and visit data ID to validate.</param>
        /// <returns>True if a matching record exists, false otherwise.</returns>
        private bool ValidateVisitDataStatusRecord(VisitDataStatus input)
        {
            if (input == null || input.Comment == null || input.Type == null || input.VisitDataId == Guid.Empty)
            {
                return false;
            }

            return _visitDataStatusRepo
                .GetAll()
                .Any(x => x.Comment == input.Comment && x.Type == input.Type && x.VisitDataId == input.VisitDataId);
        }
        private VisitDataStatus GetVisitDataStatusFromInputModel(VisitData input)
        {
            if (input == null)
                return null;

            return new VisitDataStatus()
            {
                Id = Guid.NewGuid(),
                IsActive = true,
                InsertedDate = DateTime.Now,
                UpdatedDate = DateTime.Now,
                UpdatedBy = _applicationUserId.ToString(),
                VisitDataId = input.Id,
                Comment = "",
                Color = "",
                Type = "",
                Section = ""
            };
        }
        private string FormatNutritionList(string options)
        {
            var nutritionOptions = new[]
            {
                GGSettings.p1_1, GGSettings.p1_2, GGSettings.p1_3, GGSettings.p1_4,
                GGSettings.p1_5, GGSettings.p1_6, GGSettings.p1_7, GGSettings.p1_8
            };

            return string.Join("",
                nutritionOptions
                    .Where(option => options.Contains(option))
                    .Select(option => $"<li>{option}</li>"));
        }

        private string GetWeightIndicator(int totalDaysOld, double weight, double? height, string gender, bool weightIncreased)
        {
            var indicator = GGSettings.NormalComment;
            if (weight > 0)
            {
                var ageSectionPrimary = (gender == GGSettings.male ? GGSettings.weightForAgeBoys : GGSettings.weightForAgeGirls);
                var ageSectionSecondary = "";
                if (totalDaysOld < 730)
                {
                    ageSectionSecondary = (gender == GGSettings.male ? GGSettings.weightForLengthBoys : GGSettings.weightForLengthGirls);
                }
                else
                {
                    ageSectionSecondary = (gender == GGSettings.male ? GGSettings.weightForHeightBoys : GGSettings.weightForHeightGirls);
                }

                var recordsForAge = _visitGrowthDataDay.GetAll().Where(x => x.Section == ageSectionPrimary && x.Day == totalDaysOld).OrderBy(x => x.Id).FirstOrDefault();

                if (recordsForAge != null)
                {
                    if (weight <= recordsForAge.SD3neg)
                    {
                        indicator = "Severely underweight"; // priority 1
                    }
                    else if (weight > recordsForAge.SD3neg && weight <= recordsForAge.SD2neg)
                    {
                        indicator = "Underweight"; // priority 2
                    }
                    else if (weight > recordsForAge.SD2neg && weightIncreased == false)
                    {
                        indicator = "Growth faltering"; // priority 3
                    }
                    else if (height.HasValue && height.Value > 0)
                    {
                        var recordsForWeight = _visitGrowthDataHeight.GetAll().Where(x => x.Section == ageSectionSecondary && x.Height == height).OrderBy(x => x.Id).FirstOrDefault();

                        if (recordsForWeight != null)
                        {
                            if (weight >= recordsForWeight.SD3)
                            {
                                indicator = "Obese"; // priority 4
                            }
                            else if (weight >= recordsForWeight.SD2 && weight < recordsForWeight.SD3)
                            {
                                indicator = "Overweight"; // priority 5
                            }
                        }
                    }
                    else
                    {
                        indicator = GGSettings.NormalComment;
                    }
                }
            }

            return indicator;
        }
        private string GetHeightIndicator(int totalDaysOld, double height, string gender)
        {
            var indicator = GGSettings.NormalComment;

            if (height > 0)
            {
                string heightSection = (gender == GGSettings.male ? GGSettings.lengthHeightForAgeBoys : GGSettings.lengthHeightForAgeGirls);
                var recordsForHeight = _visitGrowthDataDay.GetAll().Where(x => x.Section == heightSection && x.Day == (int)totalDaysOld).OrderBy(x => x.Id).FirstOrDefault();

                if (recordsForHeight != null)
                {
                    if (height <= recordsForHeight.SD3neg)
                    {
                        indicator = "Severely stunted"; // priority 1
                    }
                    else if (height > recordsForHeight.SD3neg && height <= recordsForHeight.SD2neg)
                    {
                        indicator = "Stunted"; // priority 2
                    }
                    else if (height > recordsForHeight.SD2neg)
                    {
                        indicator = GGSettings.NormalComment; // priority 3
                    }
                }
            }

            return indicator;
        }

        /* ALL METHODS BELOW ARE RETURNING DATA FOR FE VIA INFANT AND MOTHER MANAGERS/QUERY EXTENSIONS*/
        public List<VisitDataStatus> GetReferralDataForClient(string id, string clientType, string visitId)
        {
            // This data is for the past 6 months
            List<VisitDataStatus> allReferrals = new List<VisitDataStatus>();
            DateTime today = DateTime.Today;
            var sixMonthsBack = today.AddMonths(-6);

            if (clientType == GGSettings.client_mother)
            {
                if (visitId == "" || visitId == null)
                {
                    allReferrals = (
                        from visit in _visitRepo.GetAll().Where(x => x.Mother.UserId.ToString() == id).OrderBy(x => x.PlannedVisitDate)
                        join visitData in _visitDataRepo.GetAll().Where(x => x.IsActive) on visit.Id equals visitData.VisitId
                        join visitStatusData in _visitDataStatusRepo.GetAll()
                        .Where(x => x.IsActive && x.IsCompleted == false && x.Type == GGSettings.visit_data_client_referral && x.InsertedDate >= sixMonthsBack.Date)
                        on visitData.Id equals visitStatusData.VisitDataId
                        select visitStatusData
                    ).ToList();
                }
                else
                {
                    allReferrals = (
                        from visit in _visitRepo.GetAll().Where(x => x.Mother.UserId.ToString() == id && x.Id.ToString() == visitId).OrderBy(x => x.PlannedVisitDate)
                        join visitData in _visitDataRepo.GetAll().Where(x => x.IsActive) on visit.Id equals visitData.VisitId
                        join visitStatusData in _visitDataStatusRepo.GetAll()
                        .Where(x => x.IsActive && x.IsCompleted == false && x.Type == GGSettings.visit_data_client_referral && x.InsertedDate >= sixMonthsBack.Date)
                        on visitData.Id equals visitStatusData.VisitDataId
                        select visitStatusData
                    ).ToList();
                }
            }
            else
            {
                if (visitId == "" || visitId == null)
                {
                    allReferrals = (
                        from visit in _visitRepo.GetAll().Where(x => x.Infant.UserId.ToString() == id).OrderBy(x => x.PlannedVisitDate)
                        join visitData in _visitDataRepo.GetAll().Where(x => x.IsActive) on visit.Id equals visitData.VisitId
                        join visitStatusData in _visitDataStatusRepo.GetAll()
                        .Where(x => x.IsActive && x.IsCompleted == false && x.Type == GGSettings.visit_data_client_referral && x.InsertedDate >= sixMonthsBack.Date)
                        on visitData.Id equals visitStatusData.VisitDataId
                        select visitStatusData
                    ).ToList();
                }
                else
                {
                    allReferrals = (
                        from visit in _visitRepo.GetAll().Where(x => x.Infant.UserId.ToString() == id && x.Id.ToString() == visitId).OrderBy(x => x.PlannedVisitDate)
                        join visitData in _visitDataRepo.GetAll().Where(x => x.IsActive) on visit.Id equals visitData.VisitId
                        join visitStatusData in _visitDataStatusRepo.GetAll()
                        .Where(x => x.IsActive && x.IsCompleted == false && x.Type == GGSettings.visit_data_client_referral && x.InsertedDate >= sixMonthsBack.Date)
                        on visitData.Id equals visitStatusData.VisitDataId
                        select visitStatusData
                    ).ToList();
                }
            }
            return allReferrals;
        }
        public List<VisitDataStatus> GetCompletedReferralDataForClient(string id, string clientType, string visitId)
        {
            // This data is for the past 6 months
            List<VisitDataStatus> allReferrals = new List<VisitDataStatus>();
            DateTime today = DateTime.Today.GetEndOfDay();
            var sixMonthsBack = today.AddMonths(-6);

            if (clientType == GGSettings.client_mother)
            {
                if (string.IsNullOrWhiteSpace(visitId))
                {
                    allReferrals = (
                        from visit in _visitRepo.GetAll().Where(x => x.Mother.UserId.ToString() == id).OrderBy(x => x.PlannedVisitDate)
                        join visitData in _visitDataRepo.GetAll().Where(x => x.IsActive) on visit.Id equals visitData.VisitId
                        join visitStatusData in _visitDataStatusRepo.GetAll()
                        .Where(x => x.IsActive && x.IsCompleted == true && x.Type == GGSettings.visit_data_client_referral && x.InsertedDate >= sixMonthsBack.Date)
                        on visitData.Id equals visitStatusData.VisitDataId
                        select visitStatusData
                    ).ToList();
                }
                else
                {
                    allReferrals = (
                        from visit in _visitRepo.GetAll().Where(x => x.Mother.UserId.ToString() == id && x.Id.ToString() == visitId).OrderBy(x => x.PlannedVisitDate)
                        join visitData in _visitDataRepo.GetAll().Where(x => x.IsActive) on visit.Id equals visitData.VisitId
                        join visitStatusData in _visitDataStatusRepo.GetAll()
                        .Where(x => x.IsActive && x.IsCompleted == true && x.Type == GGSettings.visit_data_client_referral && x.InsertedDate >= sixMonthsBack.Date)
                        on visitData.Id equals visitStatusData.VisitDataId
                        select visitStatusData
                    ).ToList();
                }
            }
            else
            {
                if (string.IsNullOrWhiteSpace(visitId))
                {
                    allReferrals = (
                        from visit in _visitRepo.GetAll().Where(x => x.Infant.UserId.ToString() == id).OrderBy(x => x.PlannedVisitDate)
                        join visitData in _visitDataRepo.GetAll().Where(x => x.IsActive) on visit.Id equals visitData.VisitId
                        join visitStatusData in _visitDataStatusRepo.GetAll()
                        .Where(x => x.IsActive && x.IsCompleted == true && x.Type == GGSettings.visit_data_client_referral && x.InsertedDate >= sixMonthsBack.Date)
                        on visitData.Id equals visitStatusData.VisitDataId
                        select visitStatusData
                    ).ToList();
                }
                else
                {
                    allReferrals = (
                        from visit in _visitRepo.GetAll().Where(x => x.Infant.UserId.ToString() == id && x.Id.ToString() == visitId).OrderBy(x => x.PlannedVisitDate)
                        join visitData in _visitDataRepo.GetAll().Where(x => x.IsActive) on visit.Id equals visitData.VisitId
                        join visitStatusData in _visitDataStatusRepo.GetAll()
                        .Where(x => x.IsActive && x.IsCompleted == true && x.Type == GGSettings.visit_data_client_referral && x.InsertedDate >= sixMonthsBack.Date)
                        on visitData.Id equals visitStatusData.VisitDataId
                        select visitStatusData
                    ).ToList();
                }
            }

            foreach (var item in allReferrals)
            {
                item.VisitBackReferral = _visitBackReferralManager.GetBackReferralDataForId(item.Id);
            }

            return allReferrals;
        }
        public List<VisitDataStatus> GetReferralDataForVisitId(string visitId)
        {
            List<VisitDataStatus> allReferrals = new List<VisitDataStatus>();

            allReferrals = (
                from visit in _visitRepo.GetAll().Where(x => x.Id.ToString() == visitId)
                join visitData in _visitDataRepo.GetAll().Where(x => x.IsActive) on visit.Id equals visitData.VisitId
                join visitStatusData in _visitDataStatusRepo.GetAll().Where(x => x.IsActive && x.IsCompleted == false && x.Type == GGSettings.visit_data_client_referral) on visitData.Id equals visitStatusData.VisitDataId
                select visitStatusData
            ).ToList();

            return allReferrals;
        }
        public List<VisitDataStatus> GetSummaryDataForClient(string id, string clientType)
        {
            List<VisitDataStatus> allData = new List<VisitDataStatus>();

            if (clientType == GGSettings.client_mother)
            {
                allData = (
                    from visit in _visitRepo.GetAll().Where(x => x.Mother.UserId.ToString() == id).OrderBy(x => x.PlannedVisitDate)
                    join visitData in _visitDataRepo.GetAll().Where(x => x.IsActive) on visit.Id equals visitData.VisitId
                    join visitStatusData in _visitDataStatusRepo.GetAll().Where(x => x.IsActive && x.IsCompleted == false && x.Type == GGSettings.visit_data_client_summary) on visitData.Id equals visitStatusData.VisitDataId
                    select visitStatusData
                ).ToList();
            }
            else
            {
                allData = (
                    from visit in _visitRepo.GetAll().Where(x => x.Infant.UserId.ToString() == id).OrderBy(x => x.PlannedVisitDate)
                    join visitData in _visitDataRepo.GetAll() on visit.Id equals visitData.VisitId
                    join visitStatusData in _visitDataStatusRepo.GetAll().Where(x => x.IsActive && x.IsCompleted == false && x.Type == GGSettings.visit_data_client_summary) on visitData.Id equals visitStatusData.VisitDataId
                    select visitStatusData
                ).ToList();
            }

            return allData;
        }
        public List<VisitDataStatus> GetDashboardDataForClient(string id, string clientType)
        {
            List<VisitDataStatus> allData = new List<VisitDataStatus>();

            if (clientType == GGSettings.client_mother)
            {
                allData = (
                    from visit in _visitRepo.GetAll().Where(x => x.Mother.UserId.ToString() == id).OrderBy(x => x.PlannedVisitDate)
                    join visitData in _visitDataRepo.GetAll().Where(x => x.IsActive) on visit.Id equals visitData.VisitId
                    join visitStatusData in _visitDataStatusRepo.GetAll().Where(x => x.IsActive && x.IsCompleted == false && x.Type == GGSettings.visit_data_client_dashboard) on visitData.Id equals visitStatusData.VisitDataId
                    select visitStatusData
                ).ToList();
            }
            else
            {
                allData = (
                    from visit in _visitRepo.GetAll().Where(x => x.Infant.UserId.ToString() == id).OrderBy(x => x.PlannedVisitDate)
                    join visitData in _visitDataRepo.GetAll().Where(x => x.IsActive) on visit.Id equals visitData.VisitId
                    join visitStatusData in _visitDataStatusRepo.GetAll().Where(x => x.IsActive && x.IsCompleted == false && x.Type == GGSettings.visit_data_client_dashboard) on visitData.Id equals visitStatusData.VisitDataId
                    select visitStatusData
                ).ToList();
            }

            return allData;
        }
        public List<VisitDataStatus> GetProgressDataForClient(string id, string clientType)
        {
            List<VisitDataStatus> allData = new List<VisitDataStatus>();

            if (clientType == GGSettings.client_mother)
            {
                allData = (
                    from visit in _visitRepo.GetAll().Where(x => x.Mother.UserId.ToString() == id).OrderBy(x => x.PlannedVisitDate)
                    join visitData in _visitDataRepo.GetAll().Where(x => x.IsActive) on visit.Id equals visitData.VisitId
                    join visitStatusData in _visitDataStatusRepo.GetAll().Where(x => x.IsActive && x.IsCompleted == false && x.Type == GGSettings.visit_data_client_progress) on visitData.Id equals visitStatusData.VisitDataId
                    select visitStatusData
                ).ToList();
            }
            else
            {
                allData = (
                    from visit in _visitRepo.GetAll().Where(x => x.Infant.UserId.ToString() == id).OrderBy(x => x.PlannedVisitDate)
                    join visitData in _visitDataRepo.GetAll().Where(x => x.IsActive) on visit.Id equals visitData.VisitId
                    join visitStatusData in _visitDataStatusRepo.GetAll().Where(x => x.IsActive && x.IsCompleted == false && x.Type == GGSettings.visit_data_client_progress) on visitData.Id equals visitStatusData.VisitDataId
                    select visitStatusData
                ).ToList();
            }

            return allData;
        }

        public Progress_VisitDataStatus GetPreviousVisitInformationForClient(Guid visitId)
        {
            var totalGreen = 0;
            var totalRed = 0;
            var totalAmber = 0;
            var fScore = 0.0;
            var scoreColor = "";

            Progress_VisitDataStatus result = new Progress_VisitDataStatus();
            result.VisitId = visitId.ToString();

            List<VisitDataStatus> visitDataStatus = new List<VisitDataStatus>();
            visitDataStatus = (
                from visitData in _visitDataRepo.GetAll().Where(x => x.VisitId == visitId).OrderBy(x => x.InsertedDate)
                join visitStatusData in _visitDataStatusRepo.GetAll().Where(y => y.IsActive && y.Type == GGSettings.visit_data_client_progress) on visitData.Id equals visitStatusData.VisitDataId
                select visitStatusData
            ).ToList();

            if (visitDataStatus.Count == 0)
            {
                VisitData record = _visitDataRepo.GetAll().Where(x => x.VisitId == visitId).FirstOrDefault();
                result.ScoreComment = record == null ? "No data available for visit" : "Data available, but no client progress flags available";
            }

            VisitDataStatus growthStatus;
            growthStatus = (
                from visitData in _visitDataRepo.GetAll().Where(x => x.VisitId == visitId && x.Question == GGSettings.QuestionMUAC)
                join visitStatusData in _visitDataStatusRepo.GetAll().Where(y => y.IsActive && y.Type == GGSettings.visit_data_client_summary) on visitData.Id equals visitStatusData.VisitDataId
                select visitStatusData
            ).FirstOrDefault();

            totalGreen = visitDataStatus.Where(x => x.Color == StatusColours.Green).Count();
            totalRed = visitDataStatus.Where(x => x.Color == StatusColours.Red).Count();
            totalAmber = visitDataStatus.Where(x => x.Color == StatusColours.Amber).Count();

            var totalItems = totalGreen + totalRed + totalAmber;

            if (totalItems != 0)
            {
                fScore = (double)totalGreen / (double)totalItems * 100;
            }

            if (fScore > 80)
            {
                scoreColor = StatusColours.Green;
            }
            else if (fScore >= 51 && fScore <= 80)
            {
                scoreColor = StatusColours.Amber;
            }
            else if (fScore > 0 && fScore < 51)
            {
                scoreColor = StatusColours.Red;
            }

            result.GrowComment = growthStatus?.Comment;
            result.GrowCommentColor = growthStatus?.Color;

            var weightData = visitDataStatus?.Where(y => y.VisitData.Question == GGSettings.QuestionWeight).OrderByDescending(x => x.InsertedDate).FirstOrDefault();

            result.Weight = weightData?.VisitData.QuestionAnswer == "undefined" ? "0" : weightData?.VisitData.QuestionAnswer;
            result.WeightColor = weightData?.Color;
            result.WeightComment = weightData?.Comment;

            var lengthData = visitDataStatus?.Where(y => y.VisitData.Question == GGSettings.QuestionLength).OrderByDescending(x => x.InsertedDate).FirstOrDefault();

            result.Length = lengthData?.VisitData.QuestionAnswer == "undefined" ? "0" : lengthData?.VisitData.QuestionAnswer;
            result.LengthColor = lengthData?.Color;
            result.LengthComment = lengthData?.Comment;

            var muacData = visitDataStatus?.Where(y => y.VisitData.Question == GGSettings.QuestionMUAC).OrderByDescending(x => x.InsertedDate).FirstOrDefault();

            result.Muac = muacData?.VisitData.QuestionAnswer;
            result.MuacColor = muacData?.Color;
            result.MuacComment = muacData?.Comment;

            result.Score = totalGreen.ToString() + " / " + (totalGreen + totalRed + totalAmber).ToString();
            result.ScoreColor = scoreColor;
            // EC-877: remove weigth, length and muac from list, because they are already handled above
            result.VisitDataStatus = visitDataStatus?.Where(y => y.VisitData.Question != GGSettings.QuestionWeight &&
                                                                 y.VisitData.Question != GGSettings.QuestionLength &&
                                                                 y.VisitData.Question != GGSettings.QuestionMUAC).ToList();

            return result;
        }
        
        // public Progress_VisitDataStatus GetPreviousVisitInformationForClient(Guid visitId)
        // {
        //     var result = new Progress_VisitDataStatus
        //     {
        //         VisitId = visitId.ToString()
        //     };

        //     // Cache base visit data and status queries to avoid multiple GetAll() calls
        //     var allVisitData = _visitDataRepo.GetAll()
        //         .Where(x => x.VisitId == visitId && x.IsActive)
        //         .ToList();

        //     var allVisitDataStatus = _visitDataStatusRepo.GetAll()
        //         .Where(y => y.Type == GGSettings.visit_data_client_progress || y.Type == GGSettings.visit_data_client_summary)
        //         .ToList();

        //     // Get all progress-related status data
        //     var visitDataStatus = (
        //         from visitData in allVisitData
        //         join visitStatusData in allVisitDataStatus.Where(y => y.Type == GGSettings.visit_data_client_progress)
        //             on visitData.Id equals visitStatusData.VisitDataId
        //         orderby visitData.InsertedDate
        //         select visitStatusData
        //     ).ToList();

        //     if (visitDataStatus.Count == 0)
        //     {
        //         var record = allVisitData.FirstOrDefault();
        //         result.ScoreComment = record == null
        //             ? "No data available for visit"
        //             : "Data available, but no client progress flags available";
        //     }

        //     // Growth status
        //     var growthStatus = (
        //         from visitData in allVisitData.Where(x => x.Question == GGSettings.QuestionMUAC)
        //         join visitStatusData in allVisitDataStatus.Where(y => y.Type == GGSettings.visit_data_client_summary)
        //             on visitData.Id equals visitStatusData.VisitDataId
        //         select visitStatusData
        //     ).FirstOrDefault();

        //     result.GrowComment = growthStatus?.Comment;
        //     result.GrowCommentColor = growthStatus?.Color;

        //     // Precompute counts
        //     var colorGroups = visitDataStatus
        //         .GroupBy(x => x.Color)
        //         .ToDictionary(g => g.Key, g => g.Count());

        //     var totalGreen = colorGroups.GetValueOrDefault(StatusColours.Green, 0);
        //     var totalRed = colorGroups.GetValueOrDefault(StatusColours.Red, 0);
        //     var totalAmber = colorGroups.GetValueOrDefault(StatusColours.Amber, 0);

        //     var totalItems = totalGreen + totalRed + totalAmber;
        //     double fScore = totalItems > 0 ? (double)totalGreen / totalItems * 100 : 0;

        //     string scoreColor = fScore switch
        //     {
        //         > 80 => StatusColours.Green,
        //         >= 51 and <= 80 => StatusColours.Amber,
        //         > 0 and < 51 => StatusColours.Red,
        //         _ => string.Empty
        //     };

        //     result.Score = $"{totalGreen} / {totalItems}";
        //     result.ScoreColor = scoreColor;

        //     // Helper local function to get latest data for a question
        //     VisitDataStatus GetLatestStatus(string question) =>
        //         visitDataStatus
        //             .Where(y => y.VisitData.Question == question)
        //             .OrderByDescending(x => x.InsertedDate)
        //             .FirstOrDefault();

        //     // Weight
        //     var weightData = GetLatestStatus(GGSettings.QuestionWeight);
        //     result.Weight = weightData?.VisitData.QuestionAnswer == "undefined" ? "0" : weightData?.VisitData.QuestionAnswer;
        //     result.WeightColor = weightData?.Color;
        //     result.WeightComment = weightData?.Comment;

        //     // Length
        //     var lengthData = GetLatestStatus(GGSettings.QuestionLength);
        //     result.Length = lengthData?.VisitData.QuestionAnswer == "undefined" ? "0" : lengthData?.VisitData.QuestionAnswer;
        //     result.LengthColor = lengthData?.Color;
        //     result.LengthComment = lengthData?.Comment;

        //     // MUAC
        //     var muacData = GetLatestStatus(GGSettings.QuestionMUAC);
        //     result.Muac = muacData?.VisitData.QuestionAnswer;
        //     result.MuacColor = muacData?.Color;
        //     result.MuacComment = muacData?.Comment;

        //     // Remove weight, length, muac from the list as they're handled separately
        //     result.VisitDataStatus = visitDataStatus
        //         .Where(y => y.VisitData.Question != GGSettings.QuestionWeight &&
        //                     y.VisitData.Question != GGSettings.QuestionLength &&
        //                     y.VisitData.Question != GGSettings.QuestionMUAC)
        //         .ToList();

        //     return result;
        // }

        public List<VisitDataStatus> GetSummaryDataForVisitByGroup(Guid visitId, string visitName)
        {
            List<VisitDataStatus> allData = (
                    from visitData in _visitDataRepo.GetAll().Where(x => x.VisitId == visitId && x.VisitName == visitName && x.IsActive).OrderBy(x => x.InsertedDate)
                    join visitStatusData in _visitDataStatusRepo.GetAll().Where(x => x.IsActive && x.Type == GGSettings.visit_data_client_summary) on visitData.Id equals visitStatusData.VisitDataId
                    select visitStatusData
                ).ToList();

            return allData;
        }
        public List<VisitDataStatus> GetSummaryDataForVisitByPriority(Guid visitId, string color)
        {
            List<VisitDataStatus> allData = (
                    from visitData in _visitDataRepo.GetAll().Where(x => x.VisitId == visitId && x.IsActive).OrderBy(x => x.InsertedDate)
                    join visitStatusData in _visitDataStatusRepo.GetAll().Where(x => x.IsActive && x.Type == GGSettings.visit_data_client_summary && x.Color == color) on visitData.Id equals visitStatusData.VisitDataId
                    select visitStatusData
                ).OrderByDescending(y => y.InsertedDate).Distinct().ToList();
            return allData;
        }
        public List<VisitDataStatus> GetIDDocSummaryDataForVisit(Guid visitId, string color)
        {
            List<VisitDataStatus> allData = (
                    from visitData in _visitDataRepo.GetAll().Where(x => x.VisitId == visitId && x.Question == GGSettings.q_ID_doc && x.IsActive).OrderBy(x => x.InsertedDate)
                    join visitStatusData in _visitDataStatusRepo.GetAll().Where(x => x.IsActive && x.Type == GGSettings.visit_data_client_summary && x.Color == color) on visitData.Id equals visitStatusData.VisitDataId
                    select visitStatusData
                ).ToList();

            return allData;
        }
        public string GetGrowthStatusForInfant(string id, string firstName, string color)
        {
            var vData = (
                from visit in _visitRepo.GetAll()
                    .Where(x => x.Infant.UserId.ToString() == id && x.Attended)
                    .OrderBy(x => x.PlannedVisitDate)
                join visitData in _visitDataRepo.GetAll()
                    .Where(y => y.IsActive &&
                                (y.Question == GGSettings.QuestionWeight ||
                                y.Question == GGSettings.QuestionLength ||
                                y.Question == GGSettings.QuestionMUAC)
                                )
                    on visit.Id equals visitData.VisitId
                join visitDataStatus in _visitDataStatusRepo.GetAll().Where(x => x.IsActive)
                    on visitData.Id equals visitDataStatus.VisitDataId
                select visitDataStatus
            ).ToList();

            switch (color)
            {
                case var c when c == MetricsIconEnum.Success.ToString():
                    string expectedComment = firstName + GGSettings.growing_well;
                    return vData.Any(x => x.Color == expectedComment) ? "" : "";

                case var c when c == MetricsIconEnum.Warning.ToString():
                    return vData
                        .Where(x => x.Color == color)
                        .OrderByDescending(x => x.InsertedDate)
                        .Select(x => x.Comment)
                        .FirstOrDefault() ?? "";

                default:
                    return "";
            }
        }

        public string GetRedAlertsForUser(string id, string type)
        {
            if (string.IsNullOrEmpty(id) || string.IsNullOrEmpty(type))
            {
                return string.Empty;
            }

            var sixMonthsBack = DateTime.Today.AddMonths(-6).Date;
            var errorColor = MetricsIconEnum.Error.ToString();
            const string urgentComment = GGSettings.refer_to_clinic_urgently;

            var query = _visitRepo.GetAll()
                .Where(v => v.Attended &&
                    (type == GGSettings.client_mother
                        ? v.Mother.UserId.ToString() == id
                        : v.Infant.UserId.ToString() == id))
                .SelectMany(v => v.VisitData)
                .Where(vd => vd.VisitDataStatus.Any(vds =>
                    vds.Color == errorColor &&
                    vds.Comment == urgentComment &&
                    !vds.IsCompleted &&
                    vds.InsertedDate >= sixMonthsBack))
                .Select(vd => vd.VisitDataStatus
                    .OrderByDescending(vds => vds.InsertedDate)
                    .FirstOrDefault(vds =>
                        vds.Color == errorColor &&
                        vds.Comment == urgentComment &&
                        !vds.IsCompleted &&
                        vds.InsertedDate >= sixMonthsBack))
                .FirstOrDefault();

            return query != null ? urgentComment : string.Empty;
        }
        public string GetAlertsForMother(string id)
        {
            // Early return for invalid input
            if (string.IsNullOrEmpty(id))
                return string.Empty;

            return _visitRepo.GetAll()
                .Where(x => x.Mother.UserId.ToString() == id && x.Attended)
                .OrderBy(x => x.PlannedVisitDate)
                .SelectMany(v => v.VisitData)
                .OrderByDescending(vd => vd.InsertedDate)
                .SelectMany(vd => vd.VisitDataStatus)
                .Where(vds => vds.Color == MetricsIconEnum.Error.ToString() ||
                            vds.Color == MetricsIconEnum.Warning.ToString())
                .Select(vds => vds.Comment)
                .FirstOrDefault() ?? string.Empty;
        }
        public string GetReferralForUser(string id, string type, string referralType)
        {
            if (string.IsNullOrEmpty(id) || string.IsNullOrEmpty(type) || string.IsNullOrEmpty(referralType))
            {
                return string.Empty;
            }

            var sixMonthsBack = DateTime.Today.AddMonths(-6).Date;

            var query = _visitDataStatusRepo.GetAll()
                .Where(vds => vds.Section == referralType &&
                            !vds.IsCompleted &&
                            vds.InsertedDate >= sixMonthsBack &&
                            vds.VisitData.Visit.Attended)
                .Where(vds => type == GGSettings.client_mother
                    ? vds.VisitData.Visit.Mother.UserId.ToString() == id
                    : vds.VisitData.Visit.Infant.UserId.ToString() == id);

            return query.Any() ? referralType : string.Empty;
        }

    }
}
