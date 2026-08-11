using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect;
using EcdLink.Api.CoreApi.Managers.Users;
using ECDLink.Abstractrions.Enums;
using ECDLink.DataAccessLayer.Context;
using ECDLink.DataAccessLayer.Entities.Visits;
using ECDLink.DataAccessLayer.Hierarchy;
using ECDLink.DataAccessLayer.Repositories.Factories;
using ECDLink.DataAccessLayer.Repositories.Generic.Base;
using ECDLink.Security.Extensions;
using HotChocolate;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;

namespace EcdLink.Api.CoreApi.Managers.Visits
{
    public class VisitManager : BaseManager
    {
        private IHttpContextAccessor _contextAccessor;
        private IGenericRepositoryFactory _repoFactory;
        private IGenericRepository<Visit, Guid> _visitRepo;
        private IGenericRepository<VisitType, Guid> _visitTypeRepo;
        private IGenericRepository<VisitDataStatus, Guid> _visitDataStatusRepo;
        private IGenericRepository<VisitData, Guid> _visitDataRepo;
        private HierarchyEngine _hierarchyEngine;
        private AuthenticationDbContext _dbContext;
        private Guid _applicationUserId;

        public VisitManager(
            IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory,
            HierarchyEngine hierarchyEngine,
            AuthenticationDbContext dbContext)
        {
            _contextAccessor = contextAccessor;
            _repoFactory = repoFactory;
            _hierarchyEngine = hierarchyEngine;
            _dbContext = dbContext;

            _applicationUserId = (_contextAccessor.HttpContext != null && _contextAccessor.HttpContext.GetUser() != null ? _contextAccessor.HttpContext.GetUser().Id : _hierarchyEngine.GetAdminUserId().Value);
            _visitRepo = _repoFactory.CreateGenericRepository<Visit>(userContext: _applicationUserId);
            _visitTypeRepo = _repoFactory.CreateGenericRepository<VisitType>(userContext: _applicationUserId);
            _visitDataRepo = _repoFactory.CreateGenericRepository<VisitData>(userContext: _applicationUserId);
            _visitDataStatusRepo = _repoFactory.CreateGenericRepository<VisitDataStatus>(userContext: _applicationUserId);
        }

        public Visit AddVisit(VisitModel input)
        {
            var visit = GetVisitFromInputModel(input);
            return _visitRepo.Insert(visit);
        }

        private Visit GetVisitFromInputModel(VisitModel input)
        {
            if (input == null)
            {
                return null;
            }

            return new Visit()
            {
                Id = Guid.NewGuid(),
                IsActive = true,
                Attended = input.Attended,
                InsertedDate = DateTime.Now,
                UpdatedDate = DateTime.Now,
                PlannedVisitDate = input.PlannedVisitDate,
                VisitTypeId = input.VisitType.Id,
                MotherId = input.MotherId,
                InfantId = input.InfantId,
                Risk = input.Risk ?? Constants.GGSettings.normal_risk,
                Comment = input.Comment,
                UpdatedBy = _applicationUserId.ToString(),
                LinkedVisitId = input.LinkedVisitId != null ? input.LinkedVisitId : null
            };
        }

        public Visit AddAdditionalVisit(VisitModel input)
        {
            var visit = GetAdditionalVisitFromInputModel(input);
            return _visitRepo.Insert(visit);
        }

        private Visit GetAdditionalVisitFromInputModel(VisitModel input)
        {
            if (input == null)
                return null;

            // Check for -infinity
            DateTime? actualVisitDate = input.ActualVisitDate;
            if (actualVisitDate == DateTime.MinValue)
            {
                // handle it, for example: set to null
                actualVisitDate = null;
            }

            return new Visit()
            {
                Id = Guid.NewGuid(),
                IsActive = true,
                Attended = input.Attended,
                InsertedDate = DateTime.Now,
                UpdatedDate = DateTime.Now,
                VisitTypeId = input.VisitType.Id,
                MotherId = input.MotherId,
                InfantId = input.InfantId,
                Risk = input.Risk ?? Constants.GGSettings.normal_risk,
                Comment = input.Comment,
                UpdatedBy = _applicationUserId.ToString(),
                LinkedVisitId = input.LinkedVisitId,
                ActualVisitDate = actualVisitDate,
                PlannedVisitDate = input.PlannedVisitDate
            };
        }



        #region Reporting
        public int GetMissedVisits(Guid Id, string type)
        {
            DateTime today = DateTime.Today;
            List<Visit> missedVisits = new List<Visit>();
            if (type == Constants.GGSettings.client_mother)
            {
                missedVisits = _visitRepo.GetAll().Where(x => x.MotherId == Id
                && !x.Attended
                && x.VisitType.Type == Constants.GGSettings.client_mother
                && ((!x.DueDate.HasValue && x.PlannedVisitDate.Date <= today.Date) ||
                (x.DueDate.HasValue && x.DueDate.Value.Date <= today.Date))
                && x.PlannedVisitDate.Date >= x.InsertedDate
                && x.VisitType.Type == type).OrderBy(x => x.PlannedVisitDate).ToList();
            }
            else if (type == Constants.GGSettings.client_child)
            {
                missedVisits = _visitRepo.GetAll().Where(x => x.InfantId == Id
                && !x.Attended
                && x.VisitType.Type == Constants.GGSettings.client_child
                && ((!x.DueDate.HasValue && x.PlannedVisitDate.Date <= today.Date) ||
                (x.DueDate.HasValue && x.DueDate.Value.Date <= today.Date))
                && x.PlannedVisitDate.Date >= x.InsertedDate
                && x.VisitType.Type == type).OrderBy(x => x.PlannedVisitDate).ToList();
            }

            if (missedVisits.Count() > 1) {
                //check that a completed visit hasn't happened after the missed visit
                Visit visit = new Visit();
                if (type == Constants.GGSettings.client_mother)
                {
                    visit = _visitRepo.GetAll().Where(x => x.MotherId == Id
                    && x.Attended == true
                    && x.VisitType.Type == type)
                    .OrderByDescending(x => x.PlannedVisitDate).FirstOrDefault();
                }
                else if (type == Constants.GGSettings.client_child)
                {
                    visit = _visitRepo.GetAll().Where(x => x.InfantId == Id
                    && x.Attended == true
                    && x.VisitType.Type == type)
                    .OrderByDescending(x => x.PlannedVisitDate).FirstOrDefault();
                }
                if (visit != null && visit.ActualVisitDate >= missedVisits.Last().PlannedVisitDate) {
                    //if a visit happened after the last missed visit, ignore the missed visits
                    return 0;
                } else {
                    return missedVisits.Count();
                }
            }
            return 0;
        }

        public string GetFirstMissedVisit(Guid id, string type)
        {
            if (string.IsNullOrEmpty(type) || id == Guid.Empty)
                return string.Empty;

            DateTime today = DateTime.Today;
            Visit missedVisit = type switch
            {
                Constants.GGSettings.client_mother => _dbContext.Visits
                    .Where(x => x.MotherId == id
                        && !x.Attended
                        && x.VisitType.Type == type
                        && x.PlannedVisitDate.Date <= today.Date
                        && (x.DueDate.HasValue ? x.DueDate.Value.Date <= today.Date : x.PlannedVisitDate.Date <= DateTime.Today))
                    .OrderBy(x => x.PlannedVisitDate)
                    .FirstOrDefault(),
                Constants.GGSettings.client_child => _dbContext.Visits
                    .Where(x => x.InfantId == id
                        && !x.Attended
                        && x.PlannedVisitDate.Date <= today.Date
                        && x.VisitType.Type == type
                        && (x.DueDate.HasValue ? x.DueDate.Value.Date <= today.Date : x.PlannedVisitDate.Date <= today.Date))
                    .OrderBy(x => x.PlannedVisitDate)
                    .FirstOrDefault(),
                _ => null
            };

            if (missedVisit != null)
            {
                 var twoDaysAgo = DateTime.UtcNow.AddDays(-2).Date;
                if (missedVisit?.StartedDate != null && missedVisit.StartedDate.Value.Date < twoDaysAgo)
                {
                    return "Visit incomplete";  
                }
                else
                {
                    return $"{missedVisit.VisitType.NormalizedName} overdue {missedVisit.PlannedVisitDate:dd MMM yyyy}";
                }

            }
            else
            {
                return string.Empty;
            }
        }

        public string GetNextVisitLessThan7DaysAway(Guid id, string type, bool withinWeek)
        {
            DateTime today = DateTime.Today;
            DateTime start = withinWeek ? StartOfWeek(today, DayOfWeek.Monday) : today;
            DateTime end = start.AddDays(7);

            // Start with base query
            IQueryable<Visit> query = _visitRepo.GetAll()
                .Where(x => !x.Attended &&
                            x.PlannedVisitDate.Date >= start &&
                            x.PlannedVisitDate.Date <= end &&
                            x.VisitType.Type == type);

            // Apply ID filter depending on type
            query = type switch
            {
                var t when t == Constants.GGSettings.client_mother => query.Where(x => x.MotherId == id),
                var t when t == Constants.GGSettings.client_child => query.Where(x => x.InfantId == id),
                _ => query // fallback (no filter if type doesn’t match)
            };

            Visit nextVisit = query.OrderBy(x => x.PlannedVisitDate).FirstOrDefault();

            if (nextVisit == null) return string.Empty;

            DateTime dueDate = nextVisit.DueDate?.Date ?? nextVisit.PlannedVisitDate.Date;

            return $"{nextVisit.VisitType.NormalizedName} due {dueDate:dd MMM yyyy}";
        }


        public string GetNextVisitMoreThan7DaysAway(Guid id, string type)
        {
            if (string.IsNullOrEmpty(type) || id == Guid.Empty)
                return string.Empty;

            DateTime today = DateTime.Today;
            DateTime next7Days = today.AddDays(7);

            Visit nextVisit = type switch
            {
                Constants.GGSettings.client_mother =>
                    _visitRepo.GetAll()
                        .Where(x => x.MotherId == id
                            && !x.Attended
                            && x.PlannedVisitDate.Date > today
                            && x.PlannedVisitDate.Date >= next7Days
                            && x.VisitType.Type == type)
                        .OrderBy(x => x.PlannedVisitDate)
                        .FirstOrDefault(),

                Constants.GGSettings.client_child =>
                    _visitRepo.GetAll()
                        .Where(x => x.InfantId == id
                            && !x.Attended
                            && x.PlannedVisitDate.Date >= x.InsertedDate
                            && x.VisitType.Type == type
                            && (x.DueDate.HasValue
                                ? x.DueDate.Value.Date > today && x.DueDate.Value.Date >= next7Days
                                : x.PlannedVisitDate.Date >= today && x.PlannedVisitDate.Date >= next7Days))
                        .OrderBy(x => x.PlannedVisitDate)
                        .FirstOrDefault(),
                _ => null
            };

            return nextVisit != null
                ? $"{nextVisit.VisitType.NormalizedName} due {(nextVisit.DueDate?.Date ?? nextVisit.PlannedVisitDate.Date):dd MMM yyyy}"
                : string.Empty;
        }

        public DateTime? GetClientsNextVisitDate(Guid clientId, string type)
        {
            if (clientId == Guid.Empty || string.IsNullOrEmpty(type))
                return null;

            DateTime today = DateTime.Today;

            // Validate type against known constants
            if (!new[] { Constants.GGSettings.client_mother, Constants.GGSettings.client_child }.Contains(type))
                return null;

            // Base query with common filters - this is breaking when the planned visit date is in the past
            // var query = _visitRepo.GetAll()
            //     .Where(x => !x.Attended && x.PlannedVisitDate.Date >= today.Date && x.VisitType.Type == type && x.IsActive && !x.IsCancelled);
            var query = _visitRepo.GetAll()
                .Where(x => !x.Attended && x.VisitType.Type == type && x.IsActive && !x.IsCancelled);

            // Apply type-specific ID filter
            if (type == Constants.GGSettings.client_mother)
            {
                query = query.Where(x => x.MotherId == clientId);
            }
            else if (type == Constants.GGSettings.client_child)
            {
                query = query.Where(x => x.InfantId == clientId);
            }


            var nextVisit = query.OrderBy(x => x.PlannedVisitDate)
                .FirstOrDefault();

            return nextVisit?.PlannedVisitDate.Date;
        }

        public DateTime? GetClientsNextDueVisitDate(Guid Id, string type)
        {
            Visit nextVisit = null;
            DateTime today = DateTime.Today;

            if (type == Constants.GGSettings.client_mother)
            {
                nextVisit = _visitRepo.GetAll().Where(x => x.MotherId == Id && !x.Attended && x.PlannedVisitDate.Date >= today.Date && x.VisitType.Type == type).OrderBy(x => x.PlannedVisitDate).FirstOrDefault();
            }
            else if (type == Constants.GGSettings.client_child)
            {
                nextVisit = _visitRepo.GetAll().Where(x => x.InfantId == Id
                && !x.Attended
                && ((!x.DueDate.HasValue && x.PlannedVisitDate.Date <= today.Date) ||
                (x.DueDate.HasValue && x.DueDate.Value.Date <= today.Date))
                && x.PlannedVisitDate.Date >= x.InsertedDate
                && x.VisitType.Type == type)
                .OrderBy(x => x.PlannedVisitDate).FirstOrDefault();
            }
            if (nextVisit != null)
            {
                return nextVisit.DueDate != null ? nextVisit.DueDate.Value.Date : nextVisit.PlannedVisitDate.Date;
            }
            return default(DateTime);
        }

        public List<Visit> GetVisitsForClient(string id, string type)
        {
            List<Visit> allVisits = new List<Visit>();
            if (type == Constants.GGSettings.client_mother)
            {
                allVisits = _visitRepo.GetAll()
                    .Include(x => x.VisitData)
                    .Where(x =>
                        x.Mother.UserId.ToString() == id
                        && x.IsActive
                        && x.VisitType.Type == Constants.GGSettings.client_mother)
                    .ToList();
            }
            else if (type == Constants.GGSettings.client_child)
            {
                // returning visits only applicable after infant was registered
                var childVisits = _visitRepo.GetAll()
                    .Where(x =>
                        x.Infant.UserId.ToString() == id
                        && x.IsActive
                        && x.VisitType.Type == Constants.GGSettings.client_child
                        && x.VisitType.Name != Constants.GGSettings.VisitTypeAdditionalVisit
                        && ((x.DueDate.HasValue && x.DueDate.Value.Date.AddDays(1).Date >= x.Infant.InsertedDate.Date) || x.Attended))
                    .ToList();

                var otherVisitsDueDate = _visitRepo.GetAll()
                    .Where(x =>
                        x.Infant.UserId.ToString() == id
                        && x.IsActive
                        && x.VisitType.Type == Constants.GGSettings.client_child
                        && x.VisitType.Name == Constants.GGSettings.VisitTypeAdditionalVisit
                        && ((x.DueDate.HasValue && x.DueDate.Value.Date.AddDays(1).Date >= x.Infant.InsertedDate.Date) || x.Attended))
                    .ToList();

                var otherVisitsNoDueDate = _visitRepo.GetAll()
                    .Where(x =>
                        x.Infant.UserId.ToString() == id
                        && x.IsActive
                        && x.VisitType.Type == Constants.GGSettings.client_child
                        && x.VisitType.Name == Constants.GGSettings.VisitTypeAdditionalVisit
                        && !x.DueDate.HasValue
                        && (x.PlannedVisitDate.Date >= x.Infant.InsertedDate.Date))
                    .ToList();

                allVisits.AddRange(childVisits);
                allVisits.AddRange(otherVisitsDueDate);
                allVisits.AddRange(otherVisitsNoDueDate);
            }

            foreach (var visit in allVisits)
            {
                // Adding this 1 day to match the next visit's planned date.
                visit.DueDate = visit.DueDate != null ? visit.DueDate.Value.Date.AddDays(1) : visit.PlannedVisitDate;
                //for mothers, if the visit was started but not completed in 48 hours, reset the visit 
                if (type == Constants.GGSettings.client_mother)
                {
                    if (visit.Attended == false && visit.VisitData.Any())
                    {
                        DateTime today = DateTime.Today;
                        var startedDate = visit.VisitData.OrderBy(x => x.InsertedDate).First().InsertedDate;
                        if (startedDate.Date < today.AddDays(-2).Date)
                            {
                                foreach (var visitData in visit.VisitData)
                                {
                                    var statuses = _dbContext.VisitDataStatus
                                        .Where(s => s.VisitDataId == visitData.Id)
                                        .ToList();

                                    foreach (var status in statuses)
                                    {
                                        _dbContext.VisitDataStatusReferralTypes.RemoveRange(
                                            _dbContext.VisitDataStatusReferralTypes
                                                .Where(r => r.VisitDataStatusId == status.Id)
                                                .ToList());
                                        _dbContext.VisitBackReferral.RemoveRange(
                                            _dbContext.VisitBackReferral
                                                .Where(r => r.VisitDataStatusId == status.Id)
                                                .ToList());
                                    }

                                    _dbContext.VisitDataStatus.RemoveRange(statuses);
                                    _dbContext.SaveChanges();

                                    _visitDataRepo.Delete(visitData.Id);
                                }
                            visit.VisitData = null;
                        }
                    }
                }

                if (visit.Attended == false)
                {
                    visit.VisitInProgress = _visitDataRepo.GetAll().Where(x => x.VisitId == visit.Id).Count() > 0;
                }

                // Order by started date if any visit data added, otherwise due date or planned date
                visit.OrderDate = visit.VisitData != null && visit.VisitData.Any()
                    ? visit.VisitData.OrderBy(x => x.InsertedDate).First().InsertedDate
                    : visit.DueDate != null
                        ? visit.DueDate.Value.Date
                        : visit.PlannedVisitDate;
            }

            var additionalVisits = allVisits.Where(x => x.VisitType.Name == Constants.GGSettings.VisitTypeAdditionalVisit).ToList();
            foreach (var item in additionalVisits)
            {
                if (item.DueDate == null)
                {
                    var linkedVisit = allVisits.Where(x => x.Id == item.LinkedVisitId).FirstOrDefault();
                    if (linkedVisit != null)
                    {
                        item.OrderDate = linkedVisit.OrderDate.HasValue
                            ? linkedVisit.OrderDate.Value.AddMinutes(1) // Ensure that the additional visit appears after the visit it was created from
                            : linkedVisit.DueDate ?? linkedVisit.PlannedVisitDate;

                    }
                }
            }

            return allVisits.OrderBy(x => x.OrderDate).ToList();
        }

        public int GetTotalVisitsForWeek(string id, string type, bool currentWeek)
        {
            DateTime today = DateTime.Today;
            var monday = StartOfWeek(today, DayOfWeek.Monday);
            var next7Days = monday.AddDays(6);
            var totalVisits = 0;

            if (!currentWeek)
            {
                int days = DateTime.Now.DayOfWeek - DayOfWeek.Sunday;
                DateTime pastDate = DateTime.Now.AddDays(-days);
                monday = StartOfWeek(pastDate, DayOfWeek.Monday);
                next7Days = monday.AddDays(6);
            }

            if (type == Constants.GGSettings.client_mother)
            {
                totalVisits = _visitRepo.GetAll().Where(x => x.Mother.HealthCareWorker.UserId.ToString() == id && x.Mother.IsActive && x.Attended && x.ActualVisitDate.HasValue && x.ActualVisitDate.Value.Date >= monday.Date && x.ActualVisitDate.Value.Date <= next7Days.Date).OrderBy(x => x.ActualVisitDate).Distinct().Count();
            }
            else
            {
                totalVisits = _visitRepo.GetAll().Where(x => x.Infant.Caregiver.HealthCareWorker.UserId.ToString() == id && x.Infant.IsActive && x.Attended && x.ActualVisitDate.HasValue && x.ActualVisitDate.Value.Date >= monday.Date && x.ActualVisitDate.Value.Date <= next7Days.Date).OrderBy(x => x.ActualVisitDate).Distinct().Count();
            }
            return totalVisits;
        }

        public int GetTotalVisitsPlannedForPeriod(
            string heathCareWorkerId,
            string clientType,
            DateTime startDate,
            DateTime endDate)
        {
            IQueryable<Visit> totalPlannedVisits = _visitRepo.GetAll()
                    .Where(x => !x.Attended
                    && x.PlannedVisitDate.Date >= startDate.Date
                    && x.PlannedVisitDate.Date <= endDate.Date);

            if (clientType == Constants.GGSettings.client_mother)
            {
                totalPlannedVisits = totalPlannedVisits.Where(x => x.Mother.IsActive
                    // TODO: Performance impact of multiple joins:     
                    && x.Mother.HealthCareWorker.UserId.ToString() == heathCareWorkerId);
            }
            else if (clientType == Constants.GGSettings.client_child)
            {
                totalPlannedVisits = totalPlannedVisits.Where(i => i.Infant.IsActive
                    // TODO: Performance impact of multiple joins:
                    && i.Infant.Caregiver.HealthCareWorker.UserId.ToString() == heathCareWorkerId);
            }
            else
            {
                totalPlannedVisits = totalPlannedVisits.Where(i => i.IsActive
                    // TODO: Performance impact of multiple joins:
                    && i.Infant.Caregiver.HealthCareWorker.UserId.ToString() == heathCareWorkerId);
            }

            return totalPlannedVisits.Count(); ;
        }

        public int GetTotalVisitsCompletedForPeriod(
            string healthCareWorkerUserId,
            List<string> types,
            DateTime? startDate = null,
            DateTime? endDate = null)
        {
            IQueryable<Visit> totalVisitsCompleted = _visitRepo.GetAll()
                    .Where(x =>
                           (x.Mother.IsActive && x.Mother.HealthCareWorker.UserId.ToString() == healthCareWorkerUserId && x.Attended) ||
                           (x.Infant.IsActive && x.Infant.Caregiver.HealthCareWorker.UserId.ToString() == healthCareWorkerUserId && x.Attended));

            if (startDate is not null)
                totalVisitsCompleted = totalVisitsCompleted.Where(x => x.ActualVisitDate.Value.Date >= startDate.Value.Date);
            if (endDate is not null)
                totalVisitsCompleted = totalVisitsCompleted.Where(x => x.ActualVisitDate.Value.Date <= endDate.Value.Date);

            if (types?.Count > 0)
                totalVisitsCompleted = totalVisitsCompleted.Where(x =>
                    types.Contains(x.VisitType.Type)
             );

            return totalVisitsCompleted.Count();
        }

        public int GetTotalVisitsMissedForPeriod(
            string heathCareWorkerId,
            string type,
            DateTime startDate,
            DateTime endDate)
        {
            IQueryable<Visit> totalVisitsMissed = _visitRepo.GetAll()
                    .Where(x => x.Attended == false
                    && x.IsActive == true
                    && x.DueDate >= x.Infant.InsertedDate
                    && x.DueDate <= DateTime.UtcNow
                    && (x.PlannedVisitDate >= startDate.Date
                        && x.PlannedVisitDate <= endDate.Date));

            if (type == Constants.GGSettings.client_mother)
            {
                totalVisitsMissed = totalVisitsMissed.Where(m =>
                    m.VisitType.Type == type
                    && m.IsActive == true
                    && m.Mother.IsActive == true
                    // TODO: Performance impact of multiple joins:     
                    && m.Mother.HealthCareWorker.UserId.ToString() == heathCareWorkerId);
            }
            else if (type == Constants.GGSettings.client_child)
            {
                totalVisitsMissed = totalVisitsMissed.Where(i =>
                    i.VisitType.Type == type
                    && i.IsActive == true
                    && i.Infant.IsActive == true
                    // TODO: Performance impact of multiple joins:     
                    && i.Infant.Caregiver.HealthCareWorker.UserId.ToString() == heathCareWorkerId);
            }
            else
            {
                totalVisitsMissed = totalVisitsMissed.Where(i =>
                    i.VisitType.Type == type
                    && i.IsActive == true
                    // TODO: Performance impact of multiple joins:     
                    && i.Infant.Caregiver.HealthCareWorker.UserId.ToString() == heathCareWorkerId);
            }
            return totalVisitsMissed.Count();
        }

        public int GetTotalVisitsOverdueForPeriod(
            string heathCareWorkerId,
            string type,
            DateTime startDate,
            DateTime endDate)
        {
            IQueryable<Visit> totalVisitsOverdue = _visitRepo.GetAll()
                    .Where(x => x.Attended == false
                    && x.DueDate >= startDate.Date
                    && x.DueDate <= endDate.Date);

            if (type == Constants.GGSettings.client_mother)
            {
                totalVisitsOverdue = totalVisitsOverdue.Where(m =>
                    m.VisitType.Type == type
                    && m.IsActive == true
                    && m.Mother.IsActive == true
                    && m.Mother.HealthCareWorker.UserId.ToString() == heathCareWorkerId);
            }
            else if (type == Constants.GGSettings.client_child)
            {
                totalVisitsOverdue = totalVisitsOverdue.Where(i =>
                    i.VisitType.Type == type
                    && i.IsActive == true
                    && i.Infant.IsActive == true
                    && i.Infant.Caregiver.HealthCareWorker.UserId.ToString() == heathCareWorkerId);
            }
            else
            {
                totalVisitsOverdue = totalVisitsOverdue.Where(v =>
                    v.VisitType.Type == type
                    && v.IsActive == true
                    && ((v.Infant.Caregiver.HealthCareWorker.UserId.ToString() == heathCareWorkerId)
                        || (v.Mother.HealthCareWorker.UserId.ToString() == heathCareWorkerId))
                    );
            }

            return totalVisitsOverdue.Count(); ;
        }


        public int GetTotalPregnantMothersWithUrgentIssues(
            string heathCareWorkerUserId,
            DateTime? startDate = null,
            DateTime? endDate = null)
        {
            var allMothers = _visitDataStatusRepo.GetAll()
                .Include(vsd => vsd.VisitData)
                    .ThenInclude(vd => vd.Visit.Mother)
                        .ThenInclude(m => m.HealthCareWorker)
                .Where(vsd => vsd.IsActive == true
                    && vsd.VisitData.Visit.Mother.HealthCareWorker.UserId.ToString() == heathCareWorkerUserId
                    && vsd.Type == Constants.GGSettings.visit_data_client_progress
                    && vsd.Color == MetricsColorEnum.Error.ToString()
                    && vsd.IsActive
                    && vsd.VisitData.IsActive
                    && vsd.VisitData.Visit.IsActive
                    && vsd.VisitData.Visit.Mother.IsActive
                    && vsd.VisitData.Visit.Mother.HealthCareWorker.IsActive);

            if (startDate is not null)
                allMothers = allMothers.Where(vsd => vsd.InsertedDate >= startDate);

            if (endDate is not null)
                allMothers = allMothers.Where(vsd => vsd.InsertedDate <= endDate);

            return allMothers.Select(x => x.VisitData.Visit.Mother.Id)
                .Distinct()
                .Count();
        }

        public int GetTotalPregnantMothersWithIssues(
            string heathCareWorkerUserId,
            DateTime? startDate = null,
            DateTime? endDate = null)
        {
            // Filter these out:
            var allUrgentMothers = _visitDataStatusRepo.GetAll()
                .Include(vsd => vsd.VisitData)
                    .ThenInclude(vd => vd.Visit.Mother)
                        .ThenInclude(m => m.HealthCareWorker)
                .Where(vsd => vsd.IsActive == true
                    && vsd.VisitData.Visit.Mother.HealthCareWorker.UserId.ToString() == heathCareWorkerUserId
                    && vsd.Type == Constants.GGSettings.visit_data_client_progress
                    && vsd.Color == MetricsColorEnum.Error.ToString()
                    && vsd.IsActive
                    && vsd.VisitData.IsActive
                    && vsd.VisitData.Visit.IsActive
                    && vsd.VisitData.Visit.Mother.IsActive
                    && vsd.VisitData.Visit.Mother.HealthCareWorker.IsActive);

            if (startDate is not null)
                allUrgentMothers = allUrgentMothers.Where(vsd => vsd.InsertedDate >= startDate);

            if (endDate is not null)
                allUrgentMothers = allUrgentMothers.Where(vsd => vsd.InsertedDate <= endDate);

            var allUrgentMotherIds = allUrgentMothers.Select(vsd => vsd.VisitData.Visit.Mother.Id)
                .ToList()
                .Distinct();

            var allMothers = _visitDataStatusRepo.GetAll()
                .Include(vsd => vsd.VisitData)
                    .ThenInclude(vd => vd.Visit.Mother)
                        .ThenInclude(m => m.HealthCareWorker)
                .Where(vsd => vsd.IsActive == true
                    && !allUrgentMotherIds.Contains(vsd.VisitData.Visit.MotherId ?? Guid.Empty)
                    && vsd.VisitData.Visit.Mother.HealthCareWorker.UserId.ToString() == heathCareWorkerUserId
                    && vsd.Type == Constants.GGSettings.visit_data_client_progress
                    && vsd.Color == MetricsColorEnum.Warning.ToString()
                    && vsd.IsActive
                    && vsd.VisitData.IsActive
                    && vsd.VisitData.Visit.IsActive
                    && vsd.VisitData.Visit.Mother.IsActive
                    && vsd.VisitData.Visit.Mother.HealthCareWorker.IsActive);

            if (startDate is not null)
                allMothers = allMothers.Where(vsd => vsd.InsertedDate >= startDate);

            if (endDate is not null)
                allMothers = allMothers.Where(vsd => vsd.InsertedDate <= endDate);

            return allMothers
                .GroupBy(vsd => vsd.VisitData.Visit.Mother.Id)
                .Count();
        }

        public int GetTotalPregnantMothersWithNoIssues(
            string heathCareWorkerUserId,
            DateTime? startDate = null,
            DateTime? endDate = null)
        {
            var allMothers = _visitDataStatusRepo.GetAll()
                .Include(vsd => vsd.VisitData)
                    .ThenInclude(vd => vd.Visit.Mother)
                        .ThenInclude(m => m.HealthCareWorker)
                .Where(vsd => vsd.IsActive == true
                    && vsd.VisitData.Visit.Mother.HealthCareWorker.UserId.ToString() == heathCareWorkerUserId
                    && vsd.Type == Constants.GGSettings.visit_data_client_progress
                    && vsd.IsActive
                    && vsd.VisitData.IsActive
                    && vsd.VisitData.Visit.IsActive
                    && vsd.VisitData.Visit.Mother.IsActive
                    && vsd.VisitData.Visit.Mother.HealthCareWorker.IsActive
                    );

            if (startDate is not null)
                allMothers = allMothers.Where(vsd => vsd.InsertedDate >= startDate);

            if (endDate is not null)
                allMothers = allMothers.Where(vsd => vsd.InsertedDate <= endDate);

            var groupedMothers = allMothers.GroupBy(vsd => vsd.VisitData.Visit.Mother.Id);

            int noIssuesCount = 0;
            foreach (var i in groupedMothers)
            {
                if (i.Any(i => i.Color == MetricsColorEnum.Error.ToString() || i.Color == MetricsColorEnum.Warning.ToString()))
                    continue;

                noIssuesCount++;
            }

            return noIssuesCount;
        }

        public int GetTotalCaregiversAndChildrenWithUrgentIssues(
            string heathCareWorkerUserId,
            DateTime startDate,
            DateTime endDate)
        {
            var totalCaregiversAndChildrenWithIssues = _visitDataStatusRepo.GetAll()
                .Include(vsd => vsd.VisitData)
                    .ThenInclude(vd => vd.Visit.Infant)
                        .ThenInclude(m => m.Caregiver)
                            .ThenInclude(m => m.HealthCareWorker)
                .Where(vsd =>
                    vsd.VisitData.Visit.Infant.Caregiver.HealthCareWorker.UserId.ToString() == heathCareWorkerUserId
                    && vsd.Type == Constants.GGSettings.visit_data_client_progress
                    && vsd.VisitData.Visit.Attended == true
                    && vsd.Color == MetricsColorEnum.Error.ToString()
                    && vsd.InsertedDate >= startDate
                    && vsd.InsertedDate <= endDate
                    && vsd.IsActive
                    && vsd.VisitData.IsActive
                    && vsd.VisitData.Visit.IsActive
                    && vsd.VisitData.Visit.Infant.IsActive
                    && vsd.VisitData.Visit.Infant.Caregiver.IsActive
                    && vsd.VisitData.Visit.Infant.Caregiver.HealthCareWorker.IsActive
                    && vsd.VisitData.Visit.Infant.Caregiver.HealthCareWorker.User.IsActive
                    // Things that have been painted error color more urgent than the ones painted warning color...
                    && vsd.Color == MetricsColorEnum.Error.ToString())
                .Select(x => x.VisitData.Visit.Infant.Id)
                .Distinct()
                .Count();

            return totalCaregiversAndChildrenWithIssues;
        }

        public int GetTotalCaregiversAndChildrenWithIssues(
            string heathCareWorkerUserId,
            DateTime startDate,
            DateTime endDate)
        {
            // Filter out these:
            var urgentInfantIds = _visitDataStatusRepo.GetAll()
                .Include(vsd => vsd.VisitData)
                    .ThenInclude(vd => vd.Visit.Infant)
                        .ThenInclude(m => m.Caregiver)
                            .ThenInclude(m => m.HealthCareWorker)
                .Where(vsd =>
                    vsd.VisitData.Visit.Infant.Caregiver.HealthCareWorker.UserId.ToString() == heathCareWorkerUserId
                    && vsd.Type == Constants.GGSettings.visit_data_client_progress
                    && vsd.VisitData.Visit.Attended == true
                    && vsd.Color == MetricsColorEnum.Error.ToString()
                    && vsd.InsertedDate >= startDate
                    && vsd.InsertedDate <= endDate
                    && vsd.IsActive
                    && vsd.VisitData.IsActive
                    && vsd.VisitData.Visit.IsActive
                    && vsd.VisitData.Visit.Infant.IsActive
                    && vsd.VisitData.Visit.Infant.Caregiver.IsActive
                    && vsd.VisitData.Visit.Infant.Caregiver.HealthCareWorker.IsActive
                    && vsd.VisitData.Visit.Infant.Caregiver.HealthCareWorker.User.IsActive)
                .Select(x => x.VisitData.Visit.InfantId)
                .Distinct()
                .ToList();

            var totalCaregiversAndChildrenWithIssues = _visitDataStatusRepo.GetAll()
                .Include(vsd => vsd.VisitData)
                    .ThenInclude(vd => vd.Visit.Infant)
                        .ThenInclude(m => m.Caregiver)
                            .ThenInclude(m => m.HealthCareWorker)
                .Where(vsd =>
                    vsd.VisitData.Visit.Infant.Caregiver.HealthCareWorker.UserId.ToString() == heathCareWorkerUserId
                    && !urgentInfantIds.Contains(vsd.VisitData.Visit.InfantId)
                    && vsd.Type == Constants.GGSettings.visit_data_client_progress
                    && vsd.VisitData.Visit.Attended == true
                    && vsd.Color == MetricsColorEnum.Warning.ToString()
                    && vsd.InsertedDate >= startDate
                    && vsd.InsertedDate <= endDate
                    && vsd.IsActive
                    && vsd.VisitData.IsActive
                    && vsd.VisitData.Visit.IsActive
                    && vsd.VisitData.Visit.Infant.IsActive
                    && vsd.VisitData.Visit.Infant.Caregiver.IsActive
                    && vsd.VisitData.Visit.Infant.Caregiver.HealthCareWorker.IsActive
                    && vsd.VisitData.Visit.Infant.Caregiver.HealthCareWorker.User.IsActive)
                .Select(x => x.VisitData.Visit.Infant.Id)
                .Distinct()
                .Count();

            return totalCaregiversAndChildrenWithIssues;
        }

        public int GetTotalCaregiversAndChildrenWithNoIssues(
            string heathCareWorkerUserId,
            DateTime startDate,
            DateTime endDate)
        {
            var caregiversAndChildren = _visitDataStatusRepo.GetAll()
                .Include(vsd => vsd.VisitData)
                    .ThenInclude(vd => vd.Visit.Infant)
                        .ThenInclude(m => m.Caregiver)
                            .ThenInclude(m => m.HealthCareWorker)
                .Where(vsd =>
                    vsd.VisitData.Visit.Infant.Caregiver.HealthCareWorker.UserId.ToString() == heathCareWorkerUserId
                    && vsd.Type == Constants.GGSettings.visit_data_client_progress
                    && vsd.VisitData.Visit.Attended == true
                    && vsd.InsertedDate >= startDate
                    && vsd.InsertedDate <= endDate
                    && vsd.IsActive
                    && vsd.VisitData.IsActive
                    && vsd.VisitData.Visit.IsActive
                    && vsd.VisitData.Visit.Infant.IsActive
                    && vsd.VisitData.Visit.Infant.Caregiver.IsActive
                    && vsd.VisitData.Visit.Infant.Caregiver.HealthCareWorker.IsActive
                    && vsd.VisitData.Visit.Infant.Caregiver.HealthCareWorker.User.IsActive)
                .ToList();

            var groupedInfants = caregiversAndChildren.GroupBy(vsd => vsd.VisitData.Visit.Infant.Id);
            int noIssuesCount = 0;
            foreach (var i in groupedInfants)
            {
                if (i.Any(i => i.Color == MetricsColorEnum.Error.ToString() || i.Color == MetricsColorEnum.Warning.ToString()))
                    continue;

                noIssuesCount++;
            }

            return noIssuesCount;
        }

        public Guid GetLastCompletedVisitId(Guid id, string type)
        {
            if (id == Guid.Empty || string.IsNullOrEmpty(type))
            {
                return Guid.Empty;
            }

            IQueryable<Visit> query = _visitRepo.GetAll()
                .Where(x => x.Attended && x.VisitType.Type == type);

            if (type == Constants.GGSettings.client_mother)
            {
                query = query.Where(x => x.MotherId == id);
            }
            else if (type == Constants.GGSettings.client_child)
            {
                query = query.Where(x => x.InfantId == id);
            }
            else
            {
                return Guid.Empty;
            }

            return query.OrderBy(x => x.PlannedVisitDate)
                        .Select(x => x.Id)
                        .FirstOrDefault();
        }

        #endregion

        public Visit RestartVisit(Guid existingVisitId)
        {
            var existingVisit = _visitRepo.GetById(existingVisitId);

            if (existingVisit == null || existingVisit.Attended || (existingVisit.DueDate.HasValue && existingVisit.DueDate.Value < DateTime.Now))
            {
                throw new ArgumentException("Invalid visit to restart");
            }

            var newVisit = new Visit()
            {
                Id = Guid.NewGuid(),
                IsActive = true,
                Attended = false,
                InsertedDate = DateTime.Now,
                UpdatedDate = DateTime.Now,
                PlannedVisitDate = existingVisit.PlannedVisitDate,
                DueDate = existingVisit.DueDate,
                VisitTypeId = existingVisit.VisitType.Id,
                MotherId = existingVisit.MotherId,
                InfantId = existingVisit.InfantId,
                Risk = existingVisit.Risk,
                Comment = existingVisit.Comment,
                UpdatedBy = _applicationUserId.ToString(),
                LinkedVisitId = existingVisitId
            };

            var insertedVisit = _visitRepo.Insert(newVisit);

            existingVisit.IsCancelled = true;
            _visitRepo.Update(existingVisit);

            return insertedVisit;
        }

        public Visit UpdateVisitPlannedVisitDate(UpdateVisitPlannedVisitDateModel input)
        {
            var visit = _visitRepo.GetById(input.VisitId);
            visit.PlannedVisitDate = Convert.ToDateTime(input.PlannedVisitDate, CultureInfo.InvariantCulture);
            visit.EventId = input.EventId;
            _visitRepo.Update(visit);
            return visit;
        }
    }
}

