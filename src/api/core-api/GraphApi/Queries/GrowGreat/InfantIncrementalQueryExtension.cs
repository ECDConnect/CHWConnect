using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect;
using ECDLink.Abstractrions.Enums;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.DataAccessLayer.Context;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using HotChocolate;
using HotChocolate.Types;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using static EcdLink.Api.CoreApi.Constants;

namespace EcdLink.Api.CoreApi.GraphApi.Queries.CHWConnect
{
    [ExtendObjectType(OperationTypeNames.Query)]
    public class InfantIncrementalQueryExtension
    {
        [Permission(PermissionGroups.USER, GraphActionEnum.View)]
        public async Task<List<UserStatusModel>> GetInfantStatusInfoForIdsAsync(
            [Service] AuthenticationDbContext dbContext,
            List<Guid> infantUserIds)
        {
            if (infantUserIds == null || !infantUserIds.Any())
                return new List<UserStatusModel>();

            var today = DateTime.Today;
            var next7DaysEnd = today.AddDays(7);

            // ONE SINGLE query — everything we need
            var rawData = await dbContext.Infants
                .AsNoTracking()
                .Where(i => infantUserIds.Contains(i.UserId.Value) && i.IsActive)
                .Select(i => new
                {
                    Infant = new
                    {
                        i.Id,
                        i.UserId,
                        i.InsertedDate,
                        i.ClickedContactTab,
                        i.ClickedProgressTab,
                        i.ClickedReferralsTab,
                        i.ClickedVisitTab,
                        i.WeightAtBirth,
                        FirstName = i.User.FirstName,
                        i.Completed24MonthVisits
                    },
                    Visits = dbContext.Visits
                        .Where(v => v.InfantId == i.Id && v.IsActive)
                        .Select(v => new
                        {
                            v.Id,
                            v.PlannedVisitDate,
                            DueDate = v.DueDate ?? v.PlannedVisitDate,
                            v.ActualVisitDate,
                            v.Attended,
                            v.InsertedDate,
                            v.StartedDate,
                            VisitTypeName = v.VisitType.NormalizedName,
                            VisitData = v.VisitData
                                .Where(vd => vd.IsActive)
                                .SelectMany(vd => vd.VisitDataStatus
                                    .Where(vds => vds.IsActive &&
                                        (vds.VisitData.Question == GGSettings.QuestionWeight ||
                                        vds.VisitData.Question == GGSettings.QuestionLength ||
                                        vds.VisitData.Question == GGSettings.QuestionMUAC ||
                                        vds.VisitData.Question == GGSettings.q_csg_applied ||
                                        vds.VisitData.Question == GGSettings.q_birth_certificate ||
                                        vds.VisitData.Question == GGSettings.QuestionReceivingCSG))
                                    .Select(vds => new
                                    {
                                        vds.VisitData.Question,
                                        vds.VisitData.QuestionAnswer,
                                        vds.Color,
                                        vds.Comment,
                                        vds.Section,
                                        InsertedDate = vds.VisitData.InsertedDate.Date
                                    }))
                                .ToList()
                        })
                        .ToList()
                })
                .ToListAsync();

            var result = new List<UserStatusModel>();

            foreach (var item in rawData)
            {
                var infant = item.Infant;
                var userId = infant.UserId.Value;

                // Flatten visits + their visit data
                var visits = item.Visits.Select(v => new UserVisits
                {
                    VisitId = v.Id,
                    PlannedVisitDate = v.PlannedVisitDate,
                    DueDate = v.DueDate,
                    ActualVisitDate = v.ActualVisitDate,
                    Attended = v.Attended,
                    InsertedDate = v.InsertedDate,
                    VisitTypeName = v.VisitTypeName,
                    UserId = userId,
                    StartedDate = v.StartedDate
                }).OrderBy(v => v.PlannedVisitDate).ToList();

                var visitData = item.Visits
                    .SelectMany(v => v.VisitData.Select(vd => new UserVisitData
                    {
                        UserId = userId,
                        VisitId = v.Id,
                        Question = vd.Question,
                        Answer = vd.QuestionAnswer,
                        Color = vd.Color,
                        Comment = vd.Comment,
                        Section = vd.Section,
                        InsertedDate = vd.InsertedDate
                    }))
                    .ToList();

                var hasAnyCompletedVisit = visits.Any(v => v.ActualVisitDate.HasValue);
                var hasAnsweredNoToCSGReceiving = visitData.FirstOrDefault(v => v.Question == GGSettings.QuestionReceivingCSG && v.Answer == "false");

                var availableVisits = visits.Where(v => (!v.Attended.HasValue || !v.Attended.Value)
                            && v.PlannedVisitDate.Date >= v.InsertedDate.Date).ToList();

                var nextVisitMoreThan7 = visits
                    .Where(v =>
                            (!v.Attended.HasValue || !v.Attended.Value)
                            && v.PlannedVisitDate.Date >= v.InsertedDate.Date
                            && (v.DueDate.HasValue
                                ? v.DueDate.Value.Date > today.Date && v.DueDate.Value.Date >= next7DaysEnd.Date
                                : v.PlannedVisitDate.Date >= today.Date && v.PlannedVisitDate.Date >= next7DaysEnd.Date))
                    .OrderBy(v => v.PlannedVisitDate)
                    .FirstOrDefault();
                
                var nextVisitLessThan7 = visits
                    .Where(v =>
                            (!v.Attended.HasValue || !v.Attended.Value)
                            && v.PlannedVisitDate.Date >= v.InsertedDate.Date
                            && (v.DueDate.HasValue
                                ? v.DueDate.Value.Date > today.Date && v.DueDate.Value.Date <= next7DaysEnd.Date
                                : v.PlannedVisitDate.Date >= today.Date && v.PlannedVisitDate.Date <= next7DaysEnd.Date))
                    .OrderBy(v => v.PlannedVisitDate)
                    .FirstOrDefault();
                
                var nextVisitInline = visits
                    .Where(v =>
                            (!v.Attended.HasValue || !v.Attended.Value)
                            && v.PlannedVisitDate.Date >= v.InsertedDate.Date
                            && (v.DueDate.HasValue
                                ? v.DueDate.Value.Date <= today.Date
                                : v.PlannedVisitDate.Date <= today.Date))
                    .OrderBy(v => v.PlannedVisitDate)
                    .FirstOrDefault();

                var missedVisits = visits
                    .Where(v => (!v.Attended.HasValue || !v.Attended.Value)
                        && ((!v.DueDate.HasValue && v.PlannedVisitDate.Date <= today.Date) ||
                        (v.DueDate.HasValue && v.DueDate.Value.Date <= today.Date))
                        && v.PlannedVisitDate.Date >= v.InsertedDate)
                    .OrderBy(x => x.PlannedVisitDate)
                    .ToList();

                var missedVisitCount = 0;
                if (missedVisits.Count() > 1) {
                    //check that a completed visit hasn't happened after the missed visit
                    var visit = visits.Where(x => x.Attended == true).OrderByDescending(x => x.PlannedVisitDate).FirstOrDefault();
                    if (visit != null && visit.ActualVisitDate >= missedVisits.Last().PlannedVisitDate) {
                    //if a visit happened after the last missed visit, ignore the missed visits
                    missedVisitCount = 0; 
                    } else {
                        missedVisitCount = missedVisits.Count();
                    }
                }

                var statusInfo = ComputeStatusInfo(
                    infant: infant,
                    visits: visits,
                    visitData: visitData,
                    today: today,
                    nextVisitMoreThan7: nextVisitMoreThan7,
                    nextVisitLessThan7: nextVisitLessThan7);

                result.Add(new UserStatusModel
                {
                    UserId = userId,
                    FirstName = infant.FirstName,
                    StatusInfo = statusInfo,
                    NextVisitDate = nextVisitInline?.DueDate ?? nextVisitInline?.PlannedVisitDate,
                    FirstVisitCompleted = hasAnyCompletedVisit,
                    VisitInfo = new UserVisitInfo(
                        completed24MonthVisits: infant.Completed24MonthVisits,
                        nextVisitDate: nextVisitInline?.DueDate ?? nextVisitInline?.PlannedVisitDate,
                        firstVisitCompleted: hasAnyCompletedVisit,
                        missedVisits: missedVisitCount,
                        hasAnsweredNoToCSGReceiving: hasAnsweredNoToCSGReceiving != null)
                });
            }

            return result;
        }

        private DisplaySet ComputeStatusInfo(
            dynamic infant,
            List<UserVisits> visits,
            List<UserVisitData> visitData,
            DateTime today,
            UserVisits nextVisitMoreThan7,
            UserVisits nextVisitLessThan7)
        {
            var s = new DisplaySet { Notes = GGSettings.client_child };
            var totalMonths = MonthsBetween(today, infant.InsertedDate.Date);

            // Red: Urgent referral
            if (visitData.Any(vd => vd.Color == MetricsIconEnum.Error.ToString() &&
                                    vd.Comment == GGSettings.refer_to_clinic_urgently))
            {
                SetAlert(s, MetricsIconEnum.Error, MetricsColorEnum.Error, GGSettings.refer_to_clinic_urgently);
                return s;
            }

            var missedVisit = visits
            .Where(x =>
                // Not attended
                (!x.Attended.HasValue || x.Attended == false)
                // Planned visit date is today or earlier
                && (x.PlannedVisitDate.Date <= today.Date
                || x.DueDate?.Date <= today.Date
                || (x.StartedDate.HasValue && x.StartedDate.Value.Date >= today.AddDays(-2).Date)
                )
                
            )
            .OrderByDescending(v => v.PlannedVisitDate)
            .FirstOrDefault();

            if (missedVisit != null)
            {
                var message = $"{missedVisit.VisitTypeName} overdue {missedVisit.PlannedVisitDate:dd MMM yyyy}";
                if (missedVisit.StartedDate != null)
                {
                    TimeSpan difference = DateTime.Now - missedVisit.StartedDate.Value;
                    var totalDays = (int)difference.TotalDays;
                    if (totalDays < 3)
                    {
                        message = GGSettings.VisitIncomplete;
                    }
                }
                SetAlert(s, MetricsIconEnum.Warning, MetricsColorEnum.Warning, message);
                return s;
            }

            // Orange: Growth warning (latest)
            var growthWarning = visitData
                .Where(vd => vd.Color == MetricsIconEnum.Warning.ToString() &&
                            new[] { GGSettings.QuestionWeight, GGSettings.QuestionLength, GGSettings.QuestionMUAC }.Contains(vd.Question))
                .OrderByDescending(vd => vd.InsertedDate)
                .FirstOrDefault();

            if (growthWarning != null)
            {
                SetAlert(s, MetricsIconEnum.Warning, MetricsColorEnum.Warning, growthWarning.Comment);
                return s;
            }

            // Orange: Birth cert / CSG issues
            var birthCert = Latest(visitData, vd => vd.Question == GGSettings.q_birth_certificate);
            var csg = Latest(visitData, vd => vd.Question == GGSettings.QuestionReceivingCSG);
            var csgApplied = Latest(visitData, vd => vd.Question == GGSettings.q_csg_applied);

            var refs = new List<string>();
            if (birthCert?.Answer == "false") refs.Add("No birth certificate");
            if (csg?.Answer == "false") refs.Add("No CSG");
            if (csgApplied?.Answer == "false") refs.Add("Not applied for CSG");
            if (refs.Any())
            {
                SetAlert(s, MetricsIconEnum.Warning, MetricsColorEnum.Warning, string.Join(" / ", refs));
                return s;
            }

            // Orange: Visit due in ≤7 days
            if (nextVisitLessThan7 != null)
            {
                SetAlert(s, MetricsIconEnum.Warning, MetricsColorEnum.Warning, $"{nextVisitLessThan7.VisitTypeName} due {nextVisitLessThan7.DueDate:dd MMM yyyy}");
                return s;
            }

            // Orange: Low birth weight + no visits yet (first 3 months)
            if (infant.WeightAtBirth != null && totalMonths <= 3 && (double)infant.WeightAtBirth < 2.5 && !visits.Any(v => v.Attended == true))
            {
                SetAlert(s, MetricsIconEnum.Warning, MetricsColorEnum.Warning, GGSettings.IndicatorLowBirthWeight);
                return s;
            }

            // Green: Growing well
            var growthSuccess = visitData
                .Where(vd => vd.Color == MetricsIconEnum.Success.ToString() &&
                            new[] { GGSettings.QuestionWeight, GGSettings.QuestionLength, GGSettings.QuestionMUAC }.Contains(vd.Question))
                .OrderByDescending(vd => vd.InsertedDate)
                .FirstOrDefault();

            if (growthSuccess != null)
            {
                SetAlert(s, MetricsIconEnum.Success, MetricsColorEnum.Success, $"{infant.FirstName}{GGSettings.growing_well}");
                return s;
            }

            // Green: New baby, normal birth weight
            if (infant.WeightAtBirth != null && totalMonths <= 3 && (double)infant.WeightAtBirth >= 2.5 && !visits.Any(v => v.Attended == true))
            {
                SetAlert(s, MetricsIconEnum.Success, MetricsColorEnum.Success, GGSettings.client_new);
                return s;
            }

            // Default: Next scheduled visit (beyond 7 days)
            if (nextVisitMoreThan7 != null)
            {
                SetAlert(s, MetricsIconEnum.None, MetricsColorEnum.None, $"{nextVisitMoreThan7.VisitTypeName} due {(nextVisitMoreThan7.DueDate?.Date ?? nextVisitMoreThan7.PlannedVisitDate.Date):dd MMM yyyy}");
            }

            return s;
        }

        private static void SetAlert(DisplaySet s, MetricsIconEnum icon, MetricsColorEnum color, string subject)
        {
            s.Icon = icon.ToString();
            s.Color = color.ToString();
            s.Subject = subject;
        }

        private static UserVisitData Latest(List<UserVisitData> list, Func<UserVisitData, bool> predicate) =>
            list.Where(predicate).OrderByDescending(x => x.InsertedDate).FirstOrDefault();

        private static int MonthsBetween(DateTime end, DateTime start) =>
            (end.Year - start.Year) * 12 + end.Month - start.Month + (end.Day >= start.Day ? 0 : -1);



        public List<BasicVisitModel> GetAllVisitsForInfantIds(
            [Service] AuthenticationDbContext dbContext, 
            List<Guid> infantUserIds)
        {

            if (!infantUserIds.Any())
                return new List<BasicVisitModel>();

            // 1. Fetch all candidate visits in a SINGLE database roundtrip.
            var rawVisits = dbContext.Visits
                .Include(x => x.VisitType)
                .Where(x => x.InfantId.HasValue
                            && infantUserIds.Contains(x.Infant.UserId.Value)
                            && x.IsActive
                            && x.VisitType.Type == Constants.GGSettings.client_child)
                .OrderBy(x => x.InfantId)
                .ThenBy(x => x.PlannedVisitDate)
                .ToList();

            var resultModels = new List<BasicVisitModel>();

            // To optimize the "LinkedVisit" lookup later, we keep a reference to models by ID.
            var modelDictionary = new Dictionary<Guid, BasicVisitModel>();

            // 2. Filter and Map in memory
            foreach (var x in rawVisits)
            {
                // Calculate adjusted DueDate (The +1 day logic from original code)
                DateTime? adjustedDueDate = x.DueDate.HasValue 
                    ? x.DueDate.Value.Date.AddDays(1) 
                    : (DateTime?)null; // If null, it remains null here, effectively falling back to Planned in logic below if needed

                // Determine Start Date from VisitData
                // Since we Included VisitData, this is in-memory now.
                DateTime? firstVisitDataDate = null;
                if (x.VisitData != null && x.VisitData.Any())
                {
                    firstVisitDataDate = x.VisitData.Min(vd => vd.InsertedDate);
                }

                // Determine OrderDate
                DateTime orderDate;
                if (firstVisitDataDate.HasValue)
                {
                    orderDate = firstVisitDataDate.Value;
                }
                else
                {
                    // Use the adjusted due date (which included the +1 day) or fallback to Planned
                    orderDate = adjustedDueDate ?? x.PlannedVisitDate;
                }
                
                // Create the Model
                var model = new BasicVisitModel
                {
                    Id = x.Id,
                    Attended = x.Attended,
                    IsCancelled = x.IsCancelled,
                    ActualVisitDate = x.ActualVisitDate,
                    PlannedVisitDate = x.PlannedVisitDate,
                    Comment = x.Comment,
                    DueDate = adjustedDueDate ?? x.PlannedVisitDate,
                    EventId = x.EventId,
                    OrderDate = orderDate,
                    Risk = x.Risk,
                    StartedDate = firstVisitDataDate,
                    InsertedDate = x.InsertedDate,
                    ClientId = x.Infant.UserId,
                    VisitAnswers = x.VisitData != null ? x.VisitData.Select(vd => new BasicVisitDataModel(vd)).ToList() : new List<BasicVisitDataModel>(),
                    VisitType = new BasicVisitTypeModel
                    {
                        Id = x.VisitType.Id,
                        Description = x.VisitType.Description,
                        Name = x.VisitType.Name,
                        NormalizedName = x.VisitType.NormalizedName,
                        Order = x.VisitType.Order,
                    },
                    Synced = true
                };

                resultModels.Add(model);
                modelDictionary[model.Id] = model;
            }

            // 3. Post-Process "Additional Visits" Ordering
            var additionalVisitsRaw = rawVisits.Where(x => x.VisitType.Name == Constants.GGSettings.VisitTypeAdditionalVisit);

            foreach (var item in additionalVisitsRaw)
            {
                // We only care if the model was actually created (passed filters)
                if (!modelDictionary.TryGetValue(item.Id, out var currentModel)) continue;

                if (item.DueDate == null && item.LinkedVisitId.HasValue)
                {
                    // O(1) Lookup instead of O(N) list scan
                    if (modelDictionary.TryGetValue(item.LinkedVisitId.Value, out var linkedModel))
                    {
                        // Ensure that the additional visit appears after the visit it was created from
                        currentModel.OrderDate = linkedModel.OrderDate.HasValue
                            ? linkedModel.OrderDate.Value.AddMinutes(1)
                            : linkedModel.DueDate ?? linkedModel.PlannedVisitDate;
                    }
                }
            }

            return resultModels;
        }
    }
}