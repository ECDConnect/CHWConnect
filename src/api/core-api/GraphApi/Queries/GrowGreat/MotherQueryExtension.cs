using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect;
using EcdLink.Api.CoreApi.Managers.Users.CHWConnect;
using EcdLink.Api.CoreApi.Managers.Visits;
using ECDLink.Abstractrions.Enums;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.DataAccessLayer.Entities.EventRecords;
using ECDLink.DataAccessLayer.Entities.Users;
using ECDLink.DataAccessLayer.Entities.Visits;
using ECDLink.DataAccessLayer.Repositories.Factories;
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

namespace EcdLink.Api.CoreApi.GraphApi.Queries.CHWConnect
{
    [ExtendObjectType(OperationTypeNames.Query)]
    public class MotherQueryExtension
    {
        [Permission(PermissionGroups.MOTHER, GraphActionEnum.View)]
        public List<Mother> GetAllMothers(
            [Service] IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory)
        {
            var uId = contextAccessor.HttpContext.GetUser().Id;
            var motherRepo = repoFactory.CreateGenericRepository<Mother>(userContext: uId);
            return motherRepo.GetAll().ToList();
        }

        [Permission(PermissionGroups.MOTHER, GraphActionEnum.View)]
        public async Task<List<MotherViewModel>> GetAllMothersForHealthCareWorkerAsync(
            [Service] IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory,
            [Service] MotherManager motherManager,
            [Service] VisitManager visitManager,
            string visitType = Constants.GGSettings.visitType_all) // visitType can be all / overdue / due
        {
            var uId = contextAccessor.HttpContext.GetUser().Id;
            var motherRepo = repoFactory.CreateGenericRepository<Mother>(userContext: uId);
            var hcwId = uId;

            // first validate if the linked mothers should not be archive because of maternal case records missing after 60 days from when client was registered.
            _ = await motherManager.ArchiveMotherProfilesWithoutMaternalRecord(uId);

            // Now we can return all active mothers to the FE
            var allMothers = await motherRepo.GetAll().Where(x => x.HealthCareWorker.UserId == hcwId && x.IsActive).ToListAsync();
            List<MotherViewModel> mothers = new List<MotherViewModel>();

            // Load the most recent event record per mother in one query
            var motherIds = allMothers.Select(m => m.Id).ToList();
            var eventRecordRepo = repoFactory.CreateGenericRepository<EventRecord>(userContext: uId);
            var allEventRecords = await eventRecordRepo.GetAll()
                .Where(er => er.MotherId.HasValue && motherIds.Contains(er.MotherId.Value))
                .Include(er => er.EventRecordType)
                .OrderByDescending(er => er.InsertedDate)
                .ToListAsync();
            var latestEventRecordByMotherId = allEventRecords
                .GroupBy(er => er.MotherId!.Value)
                .ToDictionary(g => g.Key, g => g.First());

            if (visitType == Constants.GGSettings.visitType_due)
            {
                foreach (var mother in allMothers)
                {
                    mother.StatusInfo = motherManager.GetStatusInfo(mother, true);
                    mother.NextVisitDate = visitManager.GetClientsNextDueVisitDate(mother.Id, Constants.GGSettings.client_mother);
                    var nextVisit = visitManager.GetNextVisitLessThan7DaysAway(mother.Id, Constants.GGSettings.client_mother, true);
                     if (nextVisit != "")
                    {
                        latestEventRecordByMotherId.TryGetValue(mother.Id, out var eventRecord);
                        mothers.Add(new MotherViewModel(mother, eventRecord));
                    }
                }
            } else if (visitType == Constants.GGSettings.visitType_overdue)
            {
                foreach (var mother in allMothers)
                {
                    mother.StatusInfo = motherManager.GetStatusInfo(mother, false);
                    mother.NextVisitDate = visitManager.GetClientsNextDueVisitDate(mother.Id, Constants.GGSettings.client_mother);
                    var missedVisit = visitManager.GetFirstMissedVisit(mother.Id, Constants.GGSettings.client_mother);
                    if (missedVisit != "")
                    {
                        latestEventRecordByMotherId.TryGetValue(mother.Id, out var eventRecord);
                        mothers.Add(new MotherViewModel(mother, eventRecord));
                    }
                }
            } else
            {
                foreach (var mother in allMothers)
                {
                    mother.StatusInfo = motherManager.GetStatusInfo(mother, false);
                    mother.NextVisitDate = visitManager.GetClientsNextDueVisitDate(mother.Id, Constants.GGSettings.client_mother);
                    var lastVisit = visitManager.GetLastCompletedVisitId(mother.Id, Constants.GGSettings.client_mother);
                    mother.FirstVisitCompleted = lastVisit == Guid.Empty ? false : true;
                    latestEventRecordByMotherId.TryGetValue(mother.Id, out var eventRecord);
                    mothers.Add(new MotherViewModel(mother, eventRecord));
                }
            }
            return mothers;
        }

        // [Permission(PermissionGroups.MOTHER, GraphActionEnum.View)]
        // public Mother GetMotherById(
        //     [Service] IHttpContextAccessor contextAccessor,
        //     IGenericRepositoryFactory repoFactory,
        //     string id)
        // {
        //     var uId = contextAccessor.HttpContext.GetUser().Id;
        //     var motherRepo = repoFactory.CreateGenericRepository<Mother>(userContext: uId);
        //     return motherRepo.GetById(Guid.Parse(id));
        // }

          [Permission(PermissionGroups.MOTHER, GraphActionEnum.View)]
        public List<BasicVisitModel> GetMotherVisits([Service] VisitManager visitManager, string id)
        {
            var visits = visitManager.GetVisitsForClient(id, Constants.GGSettings.client_mother);

            var visitModels = visits.Select(x => new BasicVisitModel
            {
                Id = x.Id,
                Attended = x.Attended,
                IsCancelled = x.IsCancelled,
                ActualVisitDate = x.ActualVisitDate,
                PlannedVisitDate = x.PlannedVisitDate,
                Comment = x.Comment,
                DueDate = x.DueDate,
                EventId = x.EventId,
                OrderDate = x.OrderDate,
                InsertedDate = x.InsertedDate,
                Risk = x.Risk,
                ClientId = x.Mother.UserId,
                StartedDate = x.StartedDate,
                Synced = true,
                VisitAnswers = x.VisitData != null ? x.VisitData.Select(x => new BasicVisitDataModel(x)).ToList() : new List<BasicVisitDataModel>(),
                VisitType = new BasicVisitTypeModel
                {
                    Id = x.VisitType.Id,
                    Description = x.VisitType.Description,
                    Name = x.VisitType.Name,
                    NormalizedName = x.VisitType.NormalizedName,
                    Order = x.VisitType.Order,
                }
            });

            return visitModels.ToList();
        }

        [Permission(PermissionGroups.MOTHER, GraphActionEnum.View)]
        public List<VisitDataStatus> GetReferralsForMother([Service] VisitDataStatusManager visitDataStatusManager, string id, string visitId)
        {
            return visitDataStatusManager.GetReferralDataForClient(id, Constants.GGSettings.client_mother, visitId);
        }

        [Permission(PermissionGroups.MOTHER, GraphActionEnum.View)]
        public List<VisitDataStatus> GetCompletedReferralsForMother([Service] VisitDataStatusManager visitDataStatusManager, string id, string visitId)
        {
            return visitDataStatusManager.GetCompletedReferralDataForClient(id, Constants.GGSettings.client_mother, visitId);
        }

        [Permission(PermissionGroups.MOTHER, GraphActionEnum.View)]
        public List<VisitData> GetVisitAnswersForMother([Service] VisitDataManager visitDataManager, string visitId, string visitName, string visitSection)
        {
            return visitDataManager.GetVisitAnswersForClient(visitId, visitName, visitSection);
        }

        [Permission(PermissionGroups.MOTHER, GraphActionEnum.View)]
        public Progress_VisitDataStatus GetPreviousVisitInformationForMother([Service] VisitDataStatusManager visitDataStatusManager, string visitId)
        {
            var _visitId = new Guid(visitId);
            return visitDataStatusManager.GetPreviousVisitInformationForClient(_visitId);
        }

        [Permission(PermissionGroups.MOTHER, GraphActionEnum.View)]
        public Progress_VisitDataStatus GetVisitClientSummaryDataForMother([Service] VisitDataStatusManager visitDataStatusManager, string id)
        {
            var totalGreen = 0;
            var totalRed = 0;
            var totalAmber = 0;
            Progress_VisitDataStatus result = new Progress_VisitDataStatus();

            // Allows user to review all progress information generated during the visit & allows user to share the summary with the client (generates G9);
            List<VisitDataStatus> visitDataStatus = visitDataStatusManager.GetSummaryDataForClient(id, Constants.GGSettings.client_mother);

            totalGreen = visitDataStatus.Where(x => x.Color == MetricsColorEnum.Success.ToString()).Count();
            totalRed = visitDataStatus.Where(x => x.Color == MetricsColorEnum.Error.ToString()).Count();
            totalAmber = visitDataStatus.Where(x => x.Color == MetricsColorEnum.Warning.ToString()).Count();

            result.Score = totalGreen.ToString() + " / " + (totalGreen + totalRed + totalAmber).ToString();
            result.VisitDataStatus = visitDataStatus;
            return result;
        }

        [Permission(PermissionGroups.MOTHER, GraphActionEnum.View)]
        public List<VisitDataSummary> GetVisitClientSummaryForMother(
            [Service] IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory,
            string id)
        {
            var uId = contextAccessor.HttpContext.GetUser().Id;
            var visitRepo = repoFactory.CreateGenericRepository<Visit>(userContext: uId);
            var visitDataRepo = repoFactory.CreateGenericRepository<VisitData>(userContext: uId);
            var visitDataStatusRepo = repoFactory.CreateGenericRepository<VisitDataStatus>(userContext: uId);

            List<VisitDataSummary> sumData = new List<VisitDataSummary>();
            List<String> visitSections = new List<String>();
            visitSections = (
                    from visit in visitRepo.GetAll().Where(x => x.Mother.UserId.ToString() == id).OrderBy(x => x.PlannedVisitDate)
                    join visitData in visitDataRepo.GetAll() on visit.Id equals visitData.VisitId
                    join visitStatusData in visitDataStatusRepo.GetAll().Where(x => x.Type == Constants.GGSettings.visit_data_client_summary) on visitData.Id equals visitStatusData.VisitDataId
                    select visitStatusData
            ).Select(y => y.Section).Distinct().ToList();

            foreach (string section in visitSections)
            {
                VisitDataSummary summaryData = new VisitDataSummary();
                summaryData.VisitSection = section;

                List<VisitDataStatus> visitDataStatus = new List<VisitDataStatus>();
                visitDataStatus = (
                    from visit in visitRepo.GetAll().Where(x => x.Mother.UserId.ToString() == id).OrderBy(x => x.PlannedVisitDate)
                    join visitData in visitDataRepo.GetAll() on visit.Id equals visitData.VisitId
                    join visitStatusData in visitDataStatusRepo.GetAll().Where(x => x.Type == Constants.GGSettings.visit_data_client_summary) on visitData.Id equals visitStatusData.VisitDataId
                    select visitStatusData
                ).ToList();

                summaryData.VisitDataStatus = visitDataStatus;
                sumData.Add(summaryData);
            }

            return sumData;
        }

        [Permission(PermissionGroups.MOTHER, GraphActionEnum.View)]
        public List<VisitBackReferral> GetBackReferralsForMother([Service] VisitBackReferralManager visitBackReferralManager, string id, Boolean referralCompleted, Boolean backReferralCompleted)
        {
            return visitBackReferralManager.GetBackReferralDataForClient(id, Constants.GGSettings.client_mother, referralCompleted, backReferralCompleted);
        }

        [Permission(PermissionGroups.MOTHER, GraphActionEnum.View)]
        public List<ClientSummary> GetMotherSummaryByGroup(
            [Service] VisitManager visitManager,
            [Service] VisitDataStatusManager visitDataStatusManager,
            string visitId)
        {
            List<ClientSummary> summary = new List<ClientSummary>();

            Guid _visitId = new Guid(visitId);

            var sumObj = new ClientSummary();
            sumObj.VisitName = Constants.GGSettings.antenatalCare;
            sumObj.Order = 1;
            sumObj.SummaryData = visitDataStatusManager.GetSummaryDataForVisitByGroup(_visitId, Constants.GGSettings.pregnancyCare);
            if (sumObj.SummaryData != null)
            {
                summary.Add(sumObj);
            }

            sumObj = new ClientSummary();
            sumObj.VisitName = Constants.GGSettings.nutrition;
            sumObj.Order = 2;
            sumObj.SummaryData = visitDataStatusManager.GetSummaryDataForVisitByGroup(_visitId, Constants.GGSettings.nutrition);
            if (sumObj.SummaryData != null)
            {
                summary.Add(sumObj);
            }

            sumObj = new ClientSummary();
            sumObj.VisitName = Constants.GGSettings.pregnancyCare;
            sumObj.Order = 3;
            sumObj.SummaryData = visitDataStatusManager.GetSummaryDataForVisitByGroup(_visitId, Constants.GGSettings.pregnancyCare);
            if (sumObj.SummaryData != null)
            {
                summary.Add(sumObj);
            }

            sumObj = new ClientSummary();
            sumObj.VisitName = Constants.GGSettings.dangerSigns;
            sumObj.Order = 4;
            sumObj.SummaryData = visitDataStatusManager.GetSummaryDataForVisitByGroup(_visitId, Constants.GGSettings.dangerSigns);
            if (sumObj.SummaryData != null)
            {
                summary.Add(sumObj);
            }

            sumObj = new ClientSummary();
            sumObj.VisitName = Constants.GGSettings.idDocSection;
            sumObj.Order = 5;
            sumObj.DocumentData = visitDataStatusManager.GetIDDocSummaryDataForVisit(_visitId, MetricsColorEnum.Success.ToString());
            if (sumObj.DocumentData != null)
            {
                summary.Add(sumObj);
            }

            sumObj = new ClientSummary();
            sumObj.VisitName = Constants.GGSettings.idDocSection;
            sumObj.Order = 6;
            sumObj.DocumentData = visitDataStatusManager.GetIDDocSummaryDataForVisit(_visitId, MetricsColorEnum.Warning.ToString());
            if (sumObj.DocumentData != null)
            {
                summary.Add(sumObj);
            }

            return summary;
        }

        [Permission(PermissionGroups.MOTHER, GraphActionEnum.View)]
        public List<ClientSummaryByPriority> GetMotherSummaryByPriority(
           [Service] VisitManager visitManager,
           [Service] VisitDataStatusManager visitDataStatusManager,
           string visitId)
        {
            List<ClientSummaryByPriority> summary = new List<ClientSummaryByPriority>();

            Guid _visitId = new Guid(visitId);

            var sumObj = new ClientSummaryByPriority();
            sumObj.AreaName = Constants.GGSettings.doingWell;
            sumObj.Order = 1;
            sumObj.Color = MetricsColorEnum.Success.ToString().ToLower();
            sumObj.SummaryData = visitDataStatusManager.GetSummaryDataForVisitByPriority(_visitId, MetricsColorEnum.Success.ToString());
            if (sumObj.SummaryData != null)
            {
                summary.Add(sumObj);
            }

            sumObj = new ClientSummaryByPriority();
            sumObj.AreaName = Constants.GGSettings.needSupport;
            sumObj.Order = 2;
            sumObj.Color = MetricsColorEnum.Warning.ToString().ToLower();
            sumObj.SummaryData = visitDataStatusManager.GetSummaryDataForVisitByPriority(_visitId, MetricsColorEnum.Warning.ToString());
            if (sumObj.SummaryData != null)
            {
                summary.Add(sumObj);
            }

            sumObj = new ClientSummaryByPriority();
            sumObj.AreaName = Constants.GGSettings.needUrgentSupport;
            sumObj.Order = 3;
            sumObj.Color = MetricsColorEnum.Error.ToString().ToLower();
            sumObj.SummaryData = visitDataStatusManager.GetSummaryDataForVisitByPriority(_visitId, MetricsColorEnum.Error.ToString());
            if (sumObj.SummaryData != null)
            {
                summary.Add(sumObj);
            }

            sumObj = new ClientSummaryByPriority();
            sumObj.AreaName = Constants.GGSettings.idDocSection;
            sumObj.Order = 4;
            sumObj.Color = MetricsColorEnum.Success.ToString().ToLower();
            sumObj.DocumentData = visitDataStatusManager.GetIDDocSummaryDataForVisit(_visitId, MetricsColorEnum.Success.ToString());
            if (sumObj.DocumentData != null)
            {
                summary.Add(sumObj);
            }

            sumObj = new ClientSummaryByPriority();
            sumObj.AreaName = Constants.GGSettings.idDocSection;
            sumObj.Order = 5;
            sumObj.Color = MetricsColorEnum.Warning.ToString().ToLower();
            sumObj.DocumentData = visitDataStatusManager.GetIDDocSummaryDataForVisit(_visitId, MetricsColorEnum.Warning.ToString());
            if (sumObj.DocumentData != null)
            {
                summary.Add(sumObj);
            }

            return summary;
        }

    }
}
