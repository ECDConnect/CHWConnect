using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect;
using EcdLink.Api.CoreApi.Managers.Users.CHWConnect;
using EcdLink.Api.CoreApi.Managers.Visits;
using ECDLink.Abstractrions.Enums;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.DataAccessLayer.Entities.Users;
using ECDLink.DataAccessLayer.Entities.Visits;
using ECDLink.DataAccessLayer.Repositories.Factories;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using ECDLink.Security.Extensions;
using HotChocolate;
using HotChocolate.Types;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;

namespace EcdLink.Api.CoreApi.GraphApi.Queries.CHWConnect
{
    [ExtendObjectType(OperationTypeNames.Query)]
    public class InfantQueryExtension
    {

        [Permission(PermissionGroups.INFANT, GraphActionEnum.View)]
        public List<Infant> GetAllInfants(
            [Service] IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory)
        {
            var uId = contextAccessor.HttpContext.GetUser().Id;
            var childRepo = repoFactory.CreateGenericRepository<Infant>(userContext: uId);
            List<Infant> children = childRepo.GetAll().ToList();

            return children;
        }

        [Permission(PermissionGroups.INFANT, GraphActionEnum.View)]
        public List<InfantViewModel> GetAllInfantsForHealthCareWorker(
            [Service] IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory,
            [Service] InfantManager infantManager,
            [Service] VisitManager visitManager,
            string visitType = Constants.GGSettings.visitType_all) // visitType can be all / due)
        {
            List<InfantViewModel> infants = new List<InfantViewModel>();
            var uId = contextAccessor.HttpContext.GetUser().Id;
            var childRepo = repoFactory.CreateGenericRepository<Infant>(userContext: uId);
            var visitDataRepo = repoFactory.CreateGenericRepository<VisitData>(userContext: uId);
            var healthCareWorkerId = uId;

            // Combine both children queries
            var infantsQuery = childRepo
                                .GetAll()
                                .Where(x =>
                                        x.IsActive &&
                                        (x.Caregiver.HealthCareWorker.UserId == healthCareWorkerId || x.Mother.HealthCareWorker.UserId == healthCareWorkerId));

            List<Infant> children = infantsQuery.Where(x => x.MotherCaregiverId == null).ToList();
            List<Infant> childrenMother = infantsQuery.Where(x => x.Mother.HealthCareWorker.UserId == healthCareWorkerId).ToList();
            List<Guid> childrenIds = infantsQuery.Select(x => x.Id).ToList();
            List<Guid> childrenAnsweringCGSNo = visitDataRepo.GetAll()
                                                .Where(x => x.Question == Constants.GGSettings.QuestionReceivingCSG
                                                            && x.QuestionAnswer == "false"
                                                            && x.Visit.InfantId.HasValue
                                                            && childrenIds.Contains((Guid)x.Visit.InfantId))
                                                .Select(x => (Guid)x.Visit.InfantId).ToList();
 
            if (visitType == Constants.GGSettings.visitType_due)
            {
                foreach (var child in children)
                {
                    child.StatusInfo = infantManager.GetStatusInfo(child, true);
                    child.NextVisitDate = visitManager.GetClientsNextDueVisitDate(child.Id, Constants.GGSettings.client_child);
                    var nextVisit = visitManager.GetNextVisitLessThan7DaysAway(child.Id, Constants.GGSettings.client_child, true);
                    if (nextVisit != "")
                    {
                        var hasAnsweredNoToCSGReceiving = childrenAnsweringCGSNo.Contains(child.Id);
                        infants.Add(new InfantViewModel(child, hasAnsweredNoToCSGReceiving));
                    }
                }

                foreach (var child in childrenMother)
                {
                    child.StatusInfo = infantManager.GetStatusInfo(child, true);
                    child.NextVisitDate = visitManager.GetClientsNextDueVisitDate(child.Id, Constants.GGSettings.client_child);
                    var nextVisit = visitManager.GetNextVisitLessThan7DaysAway(child.Id, Constants.GGSettings.client_child, true);
                    if (nextVisit != "")
                    {
                        var hasAnsweredNoToCSGReceiving = childrenAnsweringCGSNo.Contains(child.Id);
                        infants.Add(new InfantViewModel(child, hasAnsweredNoToCSGReceiving));
                    }
                }
            }
            else
            {
                foreach (var child in children)
                {
                    child.StatusInfo = infantManager.GetStatusInfo(child, false);
                    child.NextVisitDate = visitManager.GetClientsNextDueVisitDate(child.Id, Constants.GGSettings.client_child);
                    var lastVisit = visitManager.GetLastCompletedVisitId(child.Id, Constants.GGSettings.client_child);
                    child.FirstVisitCompleted = lastVisit == Guid.Empty ? false : true;
                    child.MissedVisits = visitManager.GetMissedVisits(child.Id, Constants.GGSettings.client_child);
                    var hasAnsweredNoToCSGReceiving = childrenAnsweringCGSNo.Contains(child.Id);
                    infants.Add(new InfantViewModel(child, hasAnsweredNoToCSGReceiving));
                }

                foreach (var child in childrenMother)
                {
                    child.StatusInfo = infantManager.GetStatusInfo(child, false);
                    child.NextVisitDate = visitManager.GetClientsNextDueVisitDate(child.Id, Constants.GGSettings.client_child);
                    var lastVisit = visitManager.GetLastCompletedVisitId(child.Id, Constants.GGSettings.client_child);
                    child.FirstVisitCompleted = lastVisit == Guid.Empty ? false : true;
                    child.MissedVisits = visitManager.GetMissedVisits(child.Id, Constants.GGSettings.client_child);
                    var hasAnsweredNoToCSGReceiving = childrenAnsweringCGSNo.Contains(child.Id);
                    infants.Add(new InfantViewModel(child, hasAnsweredNoToCSGReceiving));
                }
            }
            return infants;
        }

        [Permission(PermissionGroups.INFANT, GraphActionEnum.View)]
        public List<BasicVisitModel> GetInfantVisits([Service] VisitManager visitManager, string id)
        {
            var visits =  visitManager.GetVisitsForClient(id, Constants.GGSettings.client_child);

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
                Risk = x.Risk,
                ClientId = x.Infant.UserId,
                StartedDate = x.VisitData == null || !x.VisitData.Any()
                    ? null 
                    : x.VisitData.OrderBy(x => x.InsertedDate).First().InsertedDate,
                InsertedDate = x.InsertedDate,
                VisitAnswers = x.VisitData != null ? x.VisitData.Select(vd => new BasicVisitDataModel(vd)).ToList() : new List<BasicVisitDataModel>(),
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

        [Permission(PermissionGroups.INFANT, GraphActionEnum.View)]
        public List<VisitDataStatus> GetReferralsForInfant([Service] VisitDataStatusManager visitDataStatusManager, string id, string visitId)
        {
            return visitDataStatusManager.GetReferralDataForClient(id, Constants.GGSettings.client_child, visitId);
        }

        [Permission(PermissionGroups.INFANT, GraphActionEnum.View)]
        public List<VisitDataStatus> GetCompletedReferralsForInfant([Service] VisitDataStatusManager visitDataStatusManager, string id, string visitId)
        {
            return visitDataStatusManager.GetCompletedReferralDataForClient(id, Constants.GGSettings.client_child, visitId);
        }

        [Permission(PermissionGroups.INFANT, GraphActionEnum.View)]
        public List<VisitBackReferral> GetBackReferralsForInfant([Service] VisitBackReferralManager visitBackReferralManager, string id, Boolean referralCompleted, Boolean backReferralCompleted)
        {
            return visitBackReferralManager.GetBackReferralDataForClient(id, Constants.GGSettings.client_child, referralCompleted, backReferralCompleted);
        }

        [Permission(PermissionGroups.INFANT, GraphActionEnum.View)]
        public List<VisitData> GetVisitAnswersForInfant([Service] VisitDataManager visitDataManager, string visitId, string visitName, string visitSection)
        {
            return visitDataManager.GetVisitAnswersForClient(visitId, visitName, visitSection);
        }

        [Permission(PermissionGroups.INFANT, GraphActionEnum.View)]
        public Progress_VisitDataStatus GetPreviousVisitInformationForInfant([Service] VisitDataStatusManager visitDataStatusManager, string visitId)
        {
            var _visitId = new Guid(visitId);
            return visitDataStatusManager.GetPreviousVisitInformationForClient(_visitId);
        }

        [Permission(PermissionGroups.INFANT, GraphActionEnum.View)]
        public List<VisitData> GetGrowthDataForInfant([Service] VisitDataManager visitDataManager, string id)
        {
            return visitDataManager.GetGrowthDataForInfant(id);
        }

        [Permission(PermissionGroups.INFANT, GraphActionEnum.View)]
        public List<ClientSummary> GetInfantSummaryByGroup(
            [Service] VisitManager visitManager,
            [Service] VisitDataStatusManager visitDataStatusManager,
            string visitId)
        {
            List<ClientSummary> summary = new List<ClientSummary>();

            Guid _visitId = new Guid(visitId);

            var sumObj = new ClientSummary();
            sumObj.VisitName = Constants.GGSettings.careForMom;
            sumObj.Order = 1;
            sumObj.SummaryData = visitDataStatusManager.GetSummaryDataForVisitByGroup(_visitId, Constants.GGSettings.careForMom);
            if (sumObj.SummaryData != null)
            {
                summary.Add(sumObj);
            }

            sumObj = new ClientSummary();
            sumObj.VisitName = Constants.GGSettings.CareForBaby;
            sumObj.Order = 2;
            sumObj.SummaryData = visitDataStatusManager.GetSummaryDataForVisitByGroup(_visitId, Constants.GGSettings.CareForBaby);
            if (sumObj.SummaryData != null)
            {
                summary.Add(sumObj);
            }

            sumObj = new ClientSummary();
            sumObj.VisitName = Constants.GGSettings.pillar1_report;
            sumObj.Order = 3;
            sumObj.SummaryData = visitDataStatusManager.GetSummaryDataForVisitByGroup(_visitId, Constants.GGSettings.pillar1_db);
            if (sumObj.SummaryData != null)
            {
                summary.Add(sumObj);
            }

            sumObj = new ClientSummary();
            sumObj.VisitName = Constants.GGSettings.pillar2_report;
            sumObj.Order = 4;
            sumObj.SummaryData = visitDataStatusManager.GetSummaryDataForVisitByGroup(_visitId, Constants.GGSettings.pillar2_db);
            if (sumObj.SummaryData != null)
            {
                summary.Add(sumObj);
            }

            sumObj = new ClientSummary();
            sumObj.VisitName = Constants.GGSettings.pillar3_report;
            sumObj.Order = 5;
            sumObj.SummaryData = visitDataStatusManager.GetSummaryDataForVisitByGroup(_visitId, Constants.GGSettings.pillar3_db);
            if (sumObj.SummaryData != null)
            {
                summary.Add(sumObj);
            }

            sumObj = new ClientSummary();
            sumObj.VisitName = Constants.GGSettings.pillar4_report;
            sumObj.Order = 6;
            sumObj.SummaryData = visitDataStatusManager.GetSummaryDataForVisitByGroup(_visitId, Constants.GGSettings.pillar4_db);
            if (sumObj.SummaryData != null)
            {
                summary.Add(sumObj);
            }

            sumObj = new ClientSummary();
            sumObj.VisitName = Constants.GGSettings.pillar5_report;
            sumObj.Order = 7;
            sumObj.SummaryData = visitDataStatusManager.GetSummaryDataForVisitByGroup(_visitId, Constants.GGSettings.pillar5_db);
            if (sumObj.SummaryData != null)
            {
                summary.Add(sumObj);
            }

            sumObj = new ClientSummary();
            sumObj.VisitName = Constants.GGSettings.idDocSection;
            sumObj.Order = 8;
            sumObj.DocumentData = visitDataStatusManager.GetIDDocSummaryDataForVisit(_visitId, MetricsColorEnum.Success.ToString());
            if (sumObj.DocumentData != null)
            {
                summary.Add(sumObj);
            }

            sumObj = new ClientSummary();
            sumObj.VisitName = Constants.GGSettings.idDocSection;
            sumObj.Order = 9;
            sumObj.DocumentData = visitDataStatusManager.GetIDDocSummaryDataForVisit(_visitId, MetricsColorEnum.Warning.ToString());
            if (sumObj.DocumentData != null)
            {
                summary.Add(sumObj);
            }

            return summary;
        }

        [Permission(PermissionGroups.INFANT, GraphActionEnum.View)]
        public List<ClientSummaryByPriority> GetInfantSummaryByPriority(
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
