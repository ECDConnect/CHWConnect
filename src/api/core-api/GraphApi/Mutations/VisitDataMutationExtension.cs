using System;
using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect;
using EcdLink.Api.CoreApi.Managers.Visits;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using ECDLink.Security.Extensions;
using HotChocolate;
using HotChocolate.Types;
using Microsoft.AspNetCore.Http;

namespace EcdLink.Api.CoreApi.GraphApi.Mutations
{
    [ExtendObjectType(OperationTypeNames.Mutation)]
    public class VisitDataMutationExtension
    {

        [Permission(PermissionGroups.VISITS, GraphActionEnum.Create)]
        public bool AddVisitData([Service] IHttpContextAccessor httpContextAccessor, [Service] VisitDataManager visitDataManager, CMSVisitDataInputModel input)
        {
            if (!httpContextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update visit data.");
            }

            if (input.MotherId != null)
            {
                visitDataManager.AddAntenatalVisitData(input);
            }
            else if (input.InfantId != null)
            {
                visitDataManager.AddChildVisitData(input);
            }
            return true;
        }

        [Permission(PermissionGroups.VISITS, GraphActionEnum.Update)]
        public bool EditVisitData([Service] IHttpContextAccessor httpContextAccessor,[Service] VisitDataManager visitDataManager, CMSVisitDataInputModel input)
        {
            if (!httpContextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update visit data.");
            }

            return visitDataManager.EditVisitData(input);
        }
    }
}
