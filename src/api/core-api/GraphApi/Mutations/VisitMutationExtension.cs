using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect;
using EcdLink.Api.CoreApi.Managers.Visits;
using ECDLink.Abstractrions.Constants;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.Core.Services.Interfaces;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.DataAccessLayer.Entities.Notifications;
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
using System.Globalization;
using System.Linq;

namespace EcdLink.Api.CoreApi.GraphApi.Mutations
{
    [ExtendObjectType(OperationTypeNames.Mutation)]
    public class VisitMutationExtension
    {
        [Permission(PermissionGroups.VISITS, GraphActionEnum.Create)]
        public Visit AddAdditionalVisitForMother(
            [Service] IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory,
            [Service] VisitManager visitManager,
            VisitModel input)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update visit data.");
            }

            var applicationUserId = contextAccessor.HttpContext.GetUser().Id;
            var visitTypeRepo = repoFactory.CreateGenericRepository<VisitType>(userContext: applicationUserId);
            var motherRepo = repoFactory.CreateGenericRepository<Mother>(userContext: applicationUserId);
            VisitType visitType = visitTypeRepo.GetAll().Where(x => x.Type.Equals(Constants.GGSettings.client_mother) && x.Name == Constants.GGSettings.VisitTypeAdditionalVisit).OrderBy(x => x.NormalizedName).FirstOrDefault();
            Mother mother = motherRepo.GetAll().Where(x => x.UserId.ToString() == input.MotherId.ToString()).FirstOrDefault();

            input.VisitType = visitType;
            input.Attended = false;
            input.InfantId = null;
            input.MotherId = mother.Id;
            input.LinkedVisitId = null;
            if (input.PlannedVisitDate != default)
            {
                input.PlannedVisitDate = Convert.ToDateTime(input.PlannedVisitDate, CultureInfo.InvariantCulture);
            }

            return visitManager.AddAdditionalVisit(input);
        }

        [Permission(PermissionGroups.VISITS, GraphActionEnum.Create)]
        public Visit AddAdditionalVisitForInfant(
            [Service] IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory,
            [Service] VisitManager visitManager,
            VisitModel input)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update visit data.");
            }

            var applicationUserId = contextAccessor.HttpContext.GetUser().Id;
            var visitTypeRepo = repoFactory.CreateGenericRepository<VisitType>(userContext: applicationUserId);
            var infantRepo = repoFactory.CreateGenericRepository<Infant>(userContext: applicationUserId);
            VisitType visitType = visitTypeRepo.GetAll().Where(x => x.Type.Equals(Constants.GGSettings.client_child) && x.Name == Constants.GGSettings.VisitTypeAdditionalVisit).OrderBy(x => x.NormalizedName).FirstOrDefault();
            Infant infant = infantRepo.GetAll().Where(x => x.UserId.ToString() == input.InfantId.ToString()).FirstOrDefault();


            input.VisitType = visitType;
            input.Attended = false;
            input.MotherId = null;
            input.InfantId = infant.Id;
            input.LinkedVisitId = null;
            if (input.PlannedVisitDate != default)
            {
                input.PlannedVisitDate = Convert.ToDateTime(input.PlannedVisitDate, CultureInfo.InvariantCulture);
            }

            return visitManager.AddAdditionalVisit(input);
        }

        [Permission(PermissionGroups.VISITS, GraphActionEnum.Create)]
        public BasicVisitModel RestartVisit(
            [Service] IHttpContextAccessor contextAccessor,
            [Service] VisitManager visitManager,
            Guid existingVisitId)
        {           
            if (!contextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update visit data.");
            }

            var visit = visitManager.RestartVisit(existingVisitId);

            var visitModel = new BasicVisitModel
            {
                Id = visit.Id,
                Attended = visit.Attended,
                IsCancelled = visit.IsCancelled,
                ActualVisitDate = visit.ActualVisitDate,
                PlannedVisitDate = visit.PlannedVisitDate,
                Comment = visit.Comment,
                DueDate = visit.DueDate,
                EventId = visit.EventId,
                OrderDate = visit.DueDate.HasValue 
                    ? visit.DueDate.Value
                    : visit.PlannedVisitDate,
                Risk = visit.Risk,
                StartedDate = visit.VisitData == null || !visit.VisitData.Any()
                   ? null
                   : visit.VisitData.OrderBy(x => x.InsertedDate).First().InsertedDate,
                VisitType = new BasicVisitTypeModel
                {
                    Id = visit.VisitType.Id,
                    Description = visit.VisitType.Description,
                    Name = visit.VisitType.Name,
                    NormalizedName = visit.VisitType.NormalizedName,
                    Order = visit.VisitType.Order,
                }
            };

            return visitModel;
        }
    }
}
