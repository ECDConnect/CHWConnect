using AngleSharp.Common;
using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect;
using EcdLink.Api.CoreApi.Managers.Users.CHWConnect;
using ECDLink.Abstractrions.Enums;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.DataAccessLayer.Context;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using ECDLink.Security.Extensions;
using HotChocolate;
using HotChocolate.Types;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using static EcdLink.Api.CoreApi.Constants;


namespace EcdLink.Api.CoreApi.GraphApi.Queries.CHWConnect
{
    [ExtendObjectType(OperationTypeNames.Query)]
    public class MotherIncrementalQueryExtension
    {
        [Permission(PermissionGroups.USER, GraphActionEnum.View)]
        public async Task<List<UserStatusModel>> GetMotherStatusInfoForIdsAsync(
            [Service] IHttpContextAccessor contextAccessor,
            [Service] AuthenticationDbContext dbContext,
            [Service] MotherManager motherManager,
            List<Guid> motherUserIds)
        {
            if (motherUserIds == null)
            {
                return null;
            }

            var currentUserId = contextAccessor.HttpContext.GetUser().Id;

            // Archive mothers missing maternal records >60 days
            var archivedIdsRaw = await motherManager.ArchiveMotherProfilesWithoutMaternalRecord(currentUserId);

            // Safely convert List<Guid?> → HashSet<Guid> (skip nulls)
            var archivedIds = archivedIdsRaw?
                .Where(id => id.HasValue)
                .Select(id => id.Value)
                .ToHashSet() ?? new HashSet<Guid>();

            var activeMotherIds = motherUserIds
                .Except(archivedIds)
                .ToHashSet();

            if (!activeMotherIds.Any())
                return new List<UserStatusModel>();

            var sixMonthsAgo = DateTime.Today.AddMonths(-6).Date;
            var today = DateTime.Today;
            var next7DaysEnd = today.AddDays(7);

            // SINGLE optimized query fetching ALL needed data in one go where possible
            var mothersData = await dbContext.Mothers
                .Where(m => activeMotherIds.Contains(m.Id) && m.IsActive)
                .Select(m => new UserData
                {
                    Id = m.Id,
                    InsertedDate = m.InsertedDate,
                    Age = m.Age,
                    UserId = m.UserId,
                    FirstVisitCompleted = m.FirstVisitCompleted,
                    FirstName = m.User.FirstName
                })
                .ToListAsync();

            var infantsCount = await dbContext.Infants
                .Where(i => i.MotherCaregiverId.HasValue && activeMotherIds.Contains(i.MotherCaregiverId.Value) && i.IsActive)
                .GroupBy(i => i.MotherCaregiverId.Value)
                .Select(g => new { MotherUserId = g.Key, InfantCount = g.Count() })
                .ToDictionaryAsync(x => x.MotherUserId, x => x.InfantCount);

            var visits = await dbContext.Visits
                .Where(v => v.MotherId.HasValue && activeMotherIds.Contains(v.MotherId.Value) && v.IsActive)
                .Select(v => new UserVisits
                {
                    VisitId = v.Id,
                    PlannedVisitDate = v.PlannedVisitDate,
                    DueDate = v.DueDate ?? v.PlannedVisitDate,
                    ActualVisitDate = v.ActualVisitDate,
                    UserId = v.Mother.UserId.Value,
                    VisitTypeName = v.VisitType.NormalizedName,
                    StartedDate = v.StartedDate,
                    Attended = v.Attended,
                    InsertedDate = v.InsertedDate
                })
                .ToListAsync();

            var redYellowVisitDataStatus = await dbContext.VisitDataStatus
                .Where(vds => vds.VisitData.Visit.MotherId.HasValue
                           && activeMotherIds.Contains(vds.VisitData.Visit.MotherId.Value)
                           && vds.VisitData.Visit.Attended
                           && (vds.Color == MetricsIconEnum.Error.ToString() || vds.Color == MetricsIconEnum.Warning.ToString()))
                .OrderByDescending(vds => vds.InsertedDate)
                .Select(vds => new UserVisitDataStatus
                {
                    UserId = vds.VisitData.Visit.Mother.UserId.Value,
                    VisitId = vds.VisitData.VisitId,
                    Color = vds.Color,
                    Comment = vds.Comment,
                    Section = vds.Section
                })
                .ToListAsync();

            var openVisitDataStatusLast6Months = await dbContext.VisitDataStatus
                .Where(vds => vds.VisitData.Visit.MotherId.HasValue
                           && activeMotherIds.Contains(vds.VisitData.Visit.MotherId.Value)
                           && !vds.IsCompleted
                           && vds.InsertedDate >= sixMonthsAgo)
                .Select(vds => new UserVisitDataStatus
                {
                    UserId = vds.VisitData.Visit.Mother.UserId.Value,
                    Comment = vds.Comment,
                    Color = vds.Color,
                    Section = vds.Section,
                    VisitId = vds.VisitData.VisitId
                })
                .ToListAsync();

            var maternalDocuments = await dbContext.Documents
                .Where(d => activeMotherIds.Contains(d.UserId.Value) &&
                            d.Name == Constants.GGSettings.maternal_record_name)
                .GroupBy(d => d.UserId.Value)
                .Select(g => new 
                { 
                    UserId = g.Key, 
                    Id = g.Select(x => x.Id).FirstOrDefault() 
                })
                .ToDictionaryAsync(x => x.UserId, x => x.Id);

            // Group by MotherId for faster lookup
            var visitsByMother = visits.GroupBy(v => v.UserId).ToDictionary(g => g.Key, g => g.ToList());
            var redYellowByMother = redYellowVisitDataStatus.GroupBy(x => x.UserId).ToDictionary(g => g.Key, g => g.ToList());
            var openStatusByMother = openVisitDataStatusLast6Months.GroupBy(x => x.UserId).ToDictionary(g => g.Key, g => g.ToList());

            var result = new List<UserStatusModel>();

            foreach (var motherId in activeMotherIds)
            {
                var mother = mothersData.FirstOrDefault(m => m.Id == motherId);
                if (mother == null) continue;

                var userVisits = (visitsByMother.GetValueOrDefault(motherId) 
                    ?? new List<UserVisits>())
                   .OrderBy(v => v.PlannedVisitDate)
                   .ToList();
                var motherRedYellow = redYellowByMother.GetValueOrDefault(motherId) ?? new List<UserVisitDataStatus>();
                var motherOpenStatus = openStatusByMother.GetValueOrDefault(motherId) ?? new List<UserVisitDataStatus>();
                var hasMaternalRecord = maternalDocuments.ContainsKey(motherId);
                var infantCount = infantsCount.GetValueOrDefault(motherId);

                var nextVisitMoreThan7 = userVisits
                    .Where(v =>
                            (!v.Attended.HasValue || !v.Attended.Value)
                            && v.PlannedVisitDate.Date >= v.InsertedDate.Date
                            && (v.DueDate.HasValue
                                ? v.DueDate.Value.Date > today.Date && v.DueDate.Value.Date >= next7DaysEnd.Date
                                : v.PlannedVisitDate.Date >= today.Date && v.PlannedVisitDate.Date >= next7DaysEnd.Date))
                    .OrderBy(v => v.PlannedVisitDate)
                    .FirstOrDefault();
                
                var nextVisitLessThan7 = userVisits
                    .Where(v =>
                            (!v.Attended.HasValue || !v.Attended.Value)
                            && v.PlannedVisitDate.Date >= v.InsertedDate.Date
                            && (v.DueDate.HasValue
                                ? v.DueDate.Value.Date > today.Date && v.DueDate.Value.Date <= next7DaysEnd.Date
                                : v.PlannedVisitDate.Date >= today.Date && v.PlannedVisitDate.Date <= next7DaysEnd.Date))
                    .OrderBy(v => v.PlannedVisitDate)
                    .FirstOrDefault();

                var hasAnyCompletedVisit = userVisits.Any(v => v.ActualVisitDate.HasValue && v.ActualVisitDate != DateTime.MinValue) || false;

                var missedVisits = userVisits
                    .Where(v => (!v.Attended.HasValue || !v.Attended.Value)
                        && ((!v.DueDate.HasValue && v.PlannedVisitDate.Date <= today.Date) ||
                        (v.DueDate.HasValue && v.DueDate.Value.Date <= today.Date))
                        && v.PlannedVisitDate.Date >= v.InsertedDate)
                    .OrderBy(x => x.PlannedVisitDate)
                    .ToList();

                var missedVisitCount = 0;
                if (missedVisits.Count() > 1) {
                    //check that a completed visit hasn't happened after the missed visit
                    var visit = userVisits.Where(x => x.Attended == true).OrderByDescending(x => x.PlannedVisitDate).FirstOrDefault();
                    if (visit != null && visit.ActualVisitDate >= missedVisits.Last().PlannedVisitDate) {
                    //if a visit happened after the last missed visit, ignore the missed visits
                    missedVisitCount = 0; 
                    } else {
                        missedVisitCount = missedVisits.Count();
                    }
                }

                var statusInfo = GetStatusInfo(
                    infantCount,
                    mother,
                    userVisits,
                    motherRedYellow,
                    motherOpenStatus,
                    hasMaternalRecord,
                    nextVisitLessThan7,
                    nextVisitMoreThan7);

                result.Add(new UserStatusModel
                {
                    UserId = motherId,
                    FirstName = mother?.FirstName,
                    StatusInfo = statusInfo,
                    NextVisitDate = nextVisitLessThan7?.DueDate ?? nextVisitMoreThan7?.PlannedVisitDate,
                    FirstVisitCompleted = (mother?.FirstVisitCompleted ?? false) || hasAnyCompletedVisit,
                    VisitInfo = new UserVisitInfo(
                        nextVisitDate: nextVisitLessThan7?.DueDate ?? nextVisitMoreThan7?.PlannedVisitDate,
                        firstVisitCompleted: hasAnyCompletedVisit,
                        completed24MonthVisits: null,
                        missedVisits: missedVisitCount,
                        hasAnsweredNoToCSGReceiving: false)
                });

            }

            return result;
        }

        private DisplaySet GetStatusInfo(
            int totalChildren,
            dynamic userData,
            List<UserVisits> userVisits,
            List<UserVisitDataStatus> redYellowData,
            List<UserVisitDataStatus> openStatus,
            bool hasMaternalRecord,
            UserVisits nextVisitLessThan7,
            UserVisits nextVisitMoreThan7)
        {
            var status = new DisplaySet();
            var today = DateTime.Today;
            var insertedDate = userData.InsertedDate.Date;
            var totalMonths = (today.Year - insertedDate.Year) * 12 + today.Month - insertedDate.Month;

            status.Notes = totalChildren switch
            {
                > 1 => GGSettings.client_pregnant_mom_multiple_children,
                1 => GGSettings.client_pregnant_mom_and_child,
                _ => GGSettings.client_pregnant_mom
            };

            // Priority: Red → Orange → Green → None
            if (TrySetRedAlert(status, openStatus, hasMaternalRecord, userVisits)) return status;
            if (TrySetOrangeAlert(status, userVisits, openStatus, nextVisitLessThan7)) return status;
            if (TrySetGreenAlert(status, totalMonths, redYellowData, userVisits, userData.Age)) return status;

            SetNoAlert(status, nextVisitLessThan7, nextVisitMoreThan7);
            return status;
        }

        private bool TrySetRedAlert(DisplaySet s, List<UserVisitDataStatus> openStatus, bool hasMaternalRecord, List<UserVisits> visits)
        {
            // Urgent referral
            if (openStatus.Any(x => x.Color == MetricsIconEnum.Error.ToString() && x.Comment == GGSettings.refer_to_clinic_urgently))
            {
                SetAlert(s, MetricsIconEnum.Error, MetricsColorEnum.Error, GGSettings.refer_to_clinic_urgently);
                return true;
            }

            // Missing maternal record
            if (!hasMaternalRecord)
            {
                SetAlert(s, MetricsIconEnum.Error, MetricsColorEnum.Error, GGSettings.upload_maternal_case_record);
                return true;
            }
            return false;
        }

        private bool TrySetOrangeAlert(DisplaySet s, List<UserVisits> visits, List<UserVisitDataStatus> openStatus, UserVisits nextVisitLessThan7)
        {
            // Missed visit
            var today = DateTime.Today;
            var missed = visits
            .Where(x =>
                // Not attended
                (!x.Attended.HasValue || x.Attended == false)
                // Planned visit date is today or earlier
                && (x.PlannedVisitDate.Date <= today.Date 
                    || x.DueDate?.Date <= today.Date 
                    || (x.StartedDate.HasValue && x.StartedDate.Value.Date >= today.AddDays(-2).Date))
            )
            .OrderByDescending(v => v.PlannedVisitDate)
            .FirstOrDefault();
            
            if (missed != null)
            {
                var message = $"{missed.VisitTypeName} overdue {missed.PlannedVisitDate:dd MMM yyyy}";
                if (missed.StartedDate != null)
                {
                    TimeSpan difference = DateTime.Now - missed.StartedDate.Value;
                    var totalDays = (int)difference.TotalDays;
                    if (totalDays < 2)
                    {
                        message = GGSettings.VisitIncomplete;
                    }
                }
                SetAlert(s, MetricsIconEnum.Warning, MetricsColorEnum.Warning, message);
                return true;
            }

            if (nextVisitLessThan7 != null)
            {
                SetAlert(s, MetricsIconEnum.Warning, MetricsColorEnum.Warning, $"{nextVisitLessThan7.VisitTypeName} due {nextVisitLessThan7.DueDate:dd MMM yyyy}");
                return true;
            }

            if (openStatus.Any(x => x.Section == GGSettings.sassa_refferals))
            {
                SetAlert(s, MetricsIconEnum.Warning, MetricsColorEnum.Warning, GGSettings.sassa_refferals);
                return true;
            }

            if (openStatus.Any(x => x.Section == GGSettings.home_affairs_referrals))
            {
                SetAlert(s, MetricsIconEnum.Warning, MetricsColorEnum.Warning, GGSettings.home_affairs_referrals);
                return true;
            }

            if (openStatus.Any(x => x.Section == GGSettings.clinic_referrals))
            {
                SetAlert(s, MetricsIconEnum.Warning, MetricsColorEnum.Warning, GGSettings.clinic_referrals);
                return true;
            }

            return false;
        }

        private bool TrySetGreenAlert(DisplaySet s, int totalMonths, List<UserVisitDataStatus> redYellow, List<UserVisits> visits, string ageStr)
        {
            if (!redYellow.Any())
            {
                SetAlert(s, MetricsIconEnum.Success, MetricsColorEnum.Success, "Healthy");
                return true;
            }

            if (totalMonths <= 3)
            {
                var hasVisit = visits.Any(v => v.ActualVisitDate.HasValue && v.ActualVisitDate != DateTime.MinValue);
                if (!hasVisit)
                {
                    var isTeen = int.TryParse(ageStr, out int age) && age < 20;
                    SetAlert(s,
                        isTeen ? MetricsIconEnum.Warning : MetricsIconEnum.Success,
                        isTeen ? MetricsColorEnum.Warning : MetricsColorEnum.Success,
                        isTeen ? GGSettings.client_teenager : GGSettings.client_new);
                    return true;
                }
            }

            return false;
        }

        private void SetNoAlert(DisplaySet s, UserVisits nextVisitLessThan7, UserVisits nextVisitMoreThan7)
        {
            var nextVisit = nextVisitLessThan7 ?? nextVisitMoreThan7;
            SetAlert(s, 
            MetricsIconEnum.None, 
            MetricsColorEnum.None, 
            $"{nextVisit?.VisitTypeName} due {nextVisit?.DueDate?.Date ?? nextVisit?.PlannedVisitDate.Date:dd MMM yyyy}"); 
        }

        private void SetAlert(DisplaySet s, MetricsIconEnum icon, MetricsColorEnum color, string subject)
        {
            s.Icon = icon.ToString();
            s.Color = color.ToString();
            s.Subject = subject;
        }

       public List<BasicVisitModel> GetAllVisitsForMotherIds(
            [Service] AuthenticationDbContext dbContext,
            List<Guid> motherUserIds)
        {
            if (!motherUserIds.Any())
                return new List<BasicVisitModel>();

            // 1. Fetch all relevant visits in ONE query
            var visits = dbContext.Visits
                .Include(v => v.VisitType)
                .Where(v => v.MotherId.HasValue
                            && motherUserIds.Contains(v.Mother.UserId.Value)
                            && v.IsActive
                            && v.VisitType.Type == GGSettings.client_mother)
                .ToList();

            if (!visits.Any())
                return new List<BasicVisitModel>();

            var visitIds = visits.Select(v => v.Id).ToHashSet();

            // 2. Pre-calculate VisitData metadata (start date, has data) → avoids N+1
            var visitDataInfo = dbContext.VisitData
                .Where(vd => visitIds.Contains(vd.VisitId))
                .GroupBy(vd => vd.VisitId)
                .Select(g => new
                {
                    VisitId = g.Key,
                    HasData = g.Any(),
                    FirstInsertedDate = g.Min(vd => vd.InsertedDate) // earliest entry
                })
                .ToDictionary(x => x.VisitId, x => x);

            var twoDaysAgo = DateTime.UtcNow.AddDays(-2).Date;
            var result = new List<BasicVisitModel>(visits.Count);

            foreach (var visit in visits)
            {
                visitDataInfo.TryGetValue(visit.Id, out var dataInfo);

                var hasVisitData = dataInfo?.HasData == true;
                DateTime? firstInsertedDate = dataInfo?.FirstInsertedDate ?? visit.StartedDate; // Promote to nullable for safety

                // Reset old incomplete mother visits (>48h old, not attended)
                if (visit.VisitType.Type == Constants.GGSettings.client_mother
                    && !visit.Attended
                    && firstInsertedDate.HasValue
                    && firstInsertedDate.Value.Date <= twoDaysAgo)
                {
                    if (hasVisitData)
                    {
                        hasVisitData = false;
                    }
                    visit.StartedDate = null;
                    firstInsertedDate = null; // Pretend it was never started
                }

                var visitInProgress = visit.Attended ? false : hasVisitData;

                // Adjusted DueDate (+1 day for display consistency)
                DateTime? displayDueDate = visit.DueDate.HasValue
                    ? visit.DueDate.Value.Date.AddDays(1)
                    : (DateTime?)visit.PlannedVisitDate;

                // Determine OrderDate
                DateTime? orderDate = hasVisitData && firstInsertedDate.HasValue
                    ? firstInsertedDate
                    : displayDueDate ?? visit.PlannedVisitDate;

                // Handle Additional Visits linked to another
                if (visit.VisitType.Name == Constants.GGSettings.VisitTypeAdditionalVisit
                    && visit.DueDate == null
                    && visit.LinkedVisitId.HasValue)
                {
                    var linkedVisit = visits.FirstOrDefault(v => v.Id == visit.LinkedVisitId.Value);
                    if (linkedVisit != null)
                    {
                        visitDataInfo.TryGetValue(linkedVisit.Id, out var linkedDataInfo);
                        DateTime? linkedStartDate = linkedDataInfo?.FirstInsertedDate;

                        DateTime? linkedDueDate = linkedVisit.DueDate.HasValue
                            ? linkedVisit.DueDate.Value.Date.AddDays(1)
                            : (DateTime?)linkedVisit.PlannedVisitDate;

                        DateTime? linkedOrderDate = (linkedDataInfo?.HasData == true && linkedStartDate.HasValue)
                            ? linkedStartDate
                            : linkedDueDate ?? linkedVisit.PlannedVisitDate;

                        if (linkedOrderDate.HasValue)
                        {
                            orderDate = linkedOrderDate.Value.AddMinutes(1);
                        }
                    }
                }

                result.Add(new BasicVisitModel
                {
                    Id = visit.Id,
                    Attended = visit.Attended,
                    IsCancelled = visit.IsCancelled,
                    ActualVisitDate = visit.ActualVisitDate,
                    PlannedVisitDate = visit.PlannedVisitDate,
                    Comment = visit.Comment,
                    DueDate = visit.DueDate,
                    EventId = visit.EventId,
                    OrderDate = orderDate.Value,
                    InsertedDate = visit.InsertedDate,
                    Risk = visit.Risk,
                    ClientId = visit.Mother?.UserId,
                    VisitAnswers = visit.VisitData != null ? visit.VisitData.Select(x => new BasicVisitDataModel(x)).ToList() : new List<BasicVisitDataModel>(),
                    StartedDate = visit.StartedDate,
                    VisitType = new BasicVisitTypeModel
                    {
                        Id = visit.VisitType.Id,
                        Description = visit.VisitType.Description,
                        Name = visit.VisitType.Name,
                        NormalizedName = visit.VisitType.NormalizedName,
                        Order = visit.VisitType.Order,
                    },
                    Synced = true
                });
            }

            // Optional: sort newest first (most common for visit lists)
            return result
                .OrderByDescending(x => x.OrderDate)
                .ThenByDescending(x => x.InsertedDate)
                .ToList();
        }

    }


    
}