using AngleSharp.Common;
using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect;
using EcdLink.Api.CoreApi.Managers.Users;
using ECDLink.Abstractrions.Constants;
using ECDLink.Core.Services.Interfaces;
using ECDLink.DataAccessLayer.Context;
using ECDLink.DataAccessLayer.Entities.Visits;
using ECDLink.DataAccessLayer.Hierarchy;
using ECDLink.DataAccessLayer.Repositories.Factories;
using ECDLink.DataAccessLayer.Repositories.Generic.Base;
using ECDLink.Security.Extensions;
using HotChocolate;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;

namespace EcdLink.Api.CoreApi.Managers.Visits
{
    public class VisitDataManager : BaseManager
    {
        private IHttpContextAccessor _contextAccessor;
        private IGenericRepositoryFactory _repoFactory;
        private HierarchyEngine _hierarchyEngine;

        private VisitDataStatusManager _visitDataStatusManager;
        private ICHWConnectPointsCalculationsService _pointsCalculationService;
        private IGenericRepository<Visit, Guid> _visitRepo;
        private IGenericRepository<VisitData, Guid> _visitDataRepo;
        private IGenericRepository<VisitType, Guid> _visitTypeRepo;
        private VisitManager _visitManager;

        private Guid _applicationUserId;
        private INotificationService _notificationService;
        private AuthenticationDbContext _dbContext;

        public VisitDataManager(
            IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory,
            VisitDataStatusManager visitDataStatusManager,
            VisitManager visitManager,
            [Service] ICHWConnectPointsCalculationsService pointsCalculationsService,
            HierarchyEngine hierarchyEngine,
            [Service] INotificationService notificationService,
            AuthenticationDbContext dbContext)
        {
            _contextAccessor = contextAccessor;
            _repoFactory = repoFactory;
            _visitDataStatusManager = visitDataStatusManager;
            _pointsCalculationService = pointsCalculationsService;
            _hierarchyEngine = hierarchyEngine;
            _visitManager = visitManager;
            _notificationService = notificationService;
            _dbContext = dbContext;

            _applicationUserId = (_contextAccessor.HttpContext != null && _contextAccessor.HttpContext.GetUser() != null ? _contextAccessor.HttpContext.GetUser().Id : _hierarchyEngine.GetAdminUserId().Value);
            _visitRepo = _repoFactory.CreateGenericRepository<Visit>(userContext: _applicationUserId);
            _visitDataRepo = _repoFactory.CreateGenericRepository<VisitData>(userContext: _applicationUserId);
            _visitTypeRepo = _repoFactory.CreateGenericRepository<VisitType>(userContext: _applicationUserId);
        }

        public bool AddChildVisitData(CMSVisitDataInputModel input)
        {
            var visit = AddVisitData(input);

            _ = _visitDataStatusManager.ManageVisitDataStatus(input.InfantId, Constants.GGSettings.client_child, visit);

            if (visit.VisitType.Name != Constants.GGSettings.CareForBaby)
            {
                _pointsCalculationService.CalculateInfantVisitAndReferralPoints(_applicationUserId);
            }

            return true;
        }

        public bool AddAntenatalVisitData(CMSVisitDataInputModel input)
        {
            var visit = AddVisitData(input);

            _ = _visitDataStatusManager.ManageVisitDataStatus(input.MotherId, Constants.GGSettings.client_mother, visit);

            return true;
        }

        public Visit AddVisitData(CMSVisitDataInputModel input)
        {
            Guid visitId = Guid.Parse(input.VisitId);
            var visit = _visitRepo.GetById(visitId);

            if (visit == null)
            {
                throw new ArgumentNullException("VisitId, no matching visit found");
            }

            if (input.VisitData.Sections == null)
            {
                var section = new CMSVisitSection();
                section.VisitSection = "";
                if (input.VisitData.VisitName == Constants.GGSettings.pillar3_db)
                {
                    section.VisitSection = Constants.GGSettings.pillar3_section;
                }
                section.Questions = new List<CMSQuestion>();
                var question = new CMSQuestion();
                question.Question = "";
                question.Answer = "";
                section.Questions.Add(question);
                input.VisitData.Sections = new CMSVisitSection[] { section };
            }

            // Add visit data
            var visitDataItems = new List<VisitData>();
            foreach (CMSVisitSection section in input.VisitData.Sections)
            {
                foreach (CMSQuestion question in section.Questions)
                {
                    var visitData = GetVisitDataFromInputModel(question, input.VisitId, input.VisitData.VisitName, section.VisitSection);
                    if (!visit.VisitData.Any(x =>
                        x.VisitName == visitData.VisitName &&
                        x.VisitSection == visitData.VisitSection &&
                        x.Question == visitData.Question &&
                        x.QuestionAnswer == visitData.QuestionAnswer))
                    {
                        visitDataItems.Add(visitData);
                    }
                }
            }

            if (visitDataItems.Any())
            {
                _visitDataRepo.InsertMany(visitDataItems);
            }

            // update the visit record to show attended when follow up is done
            bool exists = _visitDataRepo.GetAll().Any(x => x.VisitId == visitId && x.VisitName == Constants.GGSettings.visit_follow_up);
            if (exists)
            {
               visit.UpdatedDate = DateTime.Now;
               visit.UpdatedBy = _applicationUserId.ToString();
               visit.Attended = true;
               visit.ActualVisitDate = DateTime.Now;
            }

            if (visit.StartedDate == null)
            {
                visit.StartedDate = DateTime.Now;
            }

            return _visitRepo.Update(visit);
        }

        public bool EditVisitData(CMSVisitDataInputModel input)
        {
            if (input.VisitData.Sections == null)
            {
                var _section = new CMSVisitSection();
                _section.VisitSection = "";
                _section.Questions = new List<CMSQuestion>();

                var _question = new CMSQuestion();
                _question.Question = "";
                _question.Answer = "";
                _section.Questions.Add(_question);
                input.VisitData.Sections = new CMSVisitSection[] { _section };
            }

            foreach (CMSVisitSection section in input.VisitData.Sections)
            {
                foreach (CMSQuestion question in section.Questions)
                {
                    VisitData visitData = (VisitData)GetVisitDataFromInputModel(question, input.VisitId, input.VisitData.VisitName, section.VisitSection);
                    VisitData existingRecord = ValidateInsertRecordWithoutAnswer(visitData);
                    if (existingRecord != null)
                    {
                        var entityToUpdate = _visitDataRepo.GetById(existingRecord.Id);
                        entityToUpdate.QuestionAnswer = visitData.QuestionAnswer;
                        _visitDataRepo.Update(entityToUpdate);
                    } else
                    {
                        _visitDataRepo.Insert(visitData);
                    }
                }
            }

            return true;
        }

        private VisitData GetVisitDataFromInputModel(CMSQuestion input, string visitId, string visitName, string visitSection)
        {
            if (input == null)
            {
                return null;
            }

            return new VisitData()
            {
                Id = Guid.NewGuid(),
                IsActive = true,
                InsertedDate = DateTime.Now,
                UpdatedDate = DateTime.Now,
                UpdatedBy = _applicationUserId.ToString(),
                VisitId = new Guid(visitId),
                VisitName = visitName,
                VisitSection = visitSection,
                Question = input.Question,
                QuestionAnswer = input.Answer
            };
        }

        public List<VisitData> GetVisitAnswersForClient(string visitId, string visitName, string visitSection)
        {
            return _visitDataRepo.GetAll().Where(x => x.Visit.Id.ToString() == visitId && x.VisitName == visitName && x.VisitSection == visitSection).OrderBy(x => x.Visit.PlannedVisitDate).ToList();
        }

        public List<string> GetCompletedVisitsForVisitId(string visitId)
        {
            return _visitDataRepo.GetAll().Where(x => x.Visit.Id.ToString() == visitId).OrderBy(x => x.Visit.PlannedVisitDate).Select(y => y.VisitName).Distinct().ToList();
        }

        public List<VisitData> GetVisitDataForVisitId(string visitId)
        {
            return _visitDataRepo.GetAll().Where(x => x.Visit.Id.ToString() == visitId).OrderBy(x => x.Visit.PlannedVisitDate).ToList();
        }

        public List<VisitData> GetGrowthDataForInfant(string id)
        {
            return _visitDataRepo.GetAll().Where(x => x.Visit.Infant.UserId.ToString() == id && x.QuestionAnswer != "undefined" &&
                                                (x.Question == Constants.GGSettings.QuestionWeight || x.Question == Constants.GGSettings.QuestionLength || x.Question == Constants.GGSettings.QuestionMUAC))
                .OrderBy(x => x.Visit.PlannedVisitDate).ToList();
        }

        public int GetTotalGrowthInfantsForWeek(string id, Boolean currentWeek)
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

            return (
                from visit in _visitRepo.GetAll().Where(x => x.Infant.Caregiver.HealthCareWorker.UserId.ToString() == id)
                join visitData in _visitDataRepo.GetAll().Where(y => y.Question == Constants.GGSettings.QuestionWeight || y.Question == Constants.GGSettings.QuestionLength || y.Question == Constants.GGSettings.QuestionMUAC && y.InsertedDate.Date >= monday.Date && y.InsertedDate.Date <= next7Days.Date) on visit.Id equals visitData.VisitId
                select visit.InfantId
            ).Distinct().Count();
        }

        public string GetIDDocCSGStatusForInfant(string id)
        {
            var status = "";

            List<VisitData> vData = (
                from visit in _visitRepo.GetAll().Where(x => x.Infant.UserId.ToString() == id && x.Attended == true).OrderBy(x => x.PlannedVisitDate)
                join visitData in _visitDataRepo.GetAll().Where(y => y.Question == Constants.GGSettings.q_birth_certificate || y.Question == Constants.GGSettings.QuestionReceivingCSG)
                                                        .OrderByDescending(y => y.InsertedDate) on visit.Id equals visitData.VisitId
                select visitData
            ).ToList();

            if (vData.Count != 0)
            {
                var birth = vData.Where(x => x.Question == Constants.GGSettings.q_birth_certificate).OrderBy(x => x.Id).FirstOrDefault();
                var csg = vData.Where(x => x.Question == Constants.GGSettings.QuestionReceivingCSG).OrderBy(x => x.Id).FirstOrDefault();

                if (birth?.QuestionAnswer == "false")
                {
                    status = "No birth certificate";
                }

                if (csg?.QuestionAnswer == "false")
                {
                    if (status == "")
                    {
                        status = "No CSG";
                    } else
                    {
                        status = status + "/No CSG";
                    }
                }
            }
            return status;
        }

        public string GetCSGStatusForInfant(string userId)
        {
            if (!Guid.TryParse(userId, out var parsedUserId))
                return "Invalid UserId";

            var vData = _dbContext.VisitData
                            .Where(x => x.Visit != null
                                    && x.Visit.Attended
                                    && x.Visit.Infant != null
                                    && x.Visit.Infant.UserId == parsedUserId
                                    && x.Question == Constants.GGSettings.q_csg_applied
                                    && x.QuestionAnswer == "false")
                            .OrderByDescending(x => x.InsertedDate)
                            .FirstOrDefault();

            return vData != null ? "Not applied for CSG" : "";
        }

        private bool ValidateInsertRecord(VisitData visitData)
        {
            VisitData record = _visitDataRepo.GetAll().Where(x => x.VisitId == visitData.VisitId &&
                                                                  x.VisitName == visitData.VisitName &&
                                                                  x.VisitSection == visitData.VisitSection &&
                                                                  x.Question == visitData.Question &&
                                                                  x.QuestionAnswer == visitData.QuestionAnswer).FirstOrDefault();
            if (record == null)
            {
                return true;
            }

            return false;
        }

        private VisitData ValidateInsertRecordWithoutAnswer(VisitData visitData)
        {
            VisitData record = _visitDataRepo.GetAll().Where(x => x.VisitId == visitData.VisitId &&
                                                                  x.VisitName == visitData.VisitName &&
                                                                  x.VisitSection == visitData.VisitSection &&
                                                                  x.Question == visitData.Question).FirstOrDefault();
            return record;
        }
    }
}
