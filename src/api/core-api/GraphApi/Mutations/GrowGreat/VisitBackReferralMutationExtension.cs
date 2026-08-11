using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect;
using EcdLink.Api.CoreApi.Managers.Visits;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.DataAccessLayer.Entities.Visits;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using ECDLink.Security.Extensions;
using HotChocolate;
using HotChocolate.Types;
using Microsoft.AspNetCore.Http;
using System;

namespace EcdLink.Api.CoreApi.GraphApi.Mutations.CHWConnect
{
    [ExtendObjectType(OperationTypeNames.Mutation)]
    public class VisitBackReferralExtension 
    {        
        [Permission(PermissionGroups.VISITS, GraphActionEnum.Create)]
        public VisitBackReferral AddVisitBackReferral([Service] IHttpContextAccessor contextAccessor, [Service] VisitBackReferralManager visitBackReferralManager, VisitBackReferralModel input)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update referral data.");
            }

            return visitBackReferralManager.AddVisitBackReferral(input);
        }

        [Permission(PermissionGroups.VISITS, GraphActionEnum.Create)]
        public bool AddVisitBackReferralAdminComment(
            [Service] IHttpContextAccessor contextAccessor,
            [Service] VisitBackReferralManager visitBackReferralManager, 
            Guid visitDataStatusId,
            string comment)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update referral data.");
            }

            visitBackReferralManager.AddVisitBackReferralAdminComment(visitDataStatusId, comment);
            return true;
        }
    }
}
