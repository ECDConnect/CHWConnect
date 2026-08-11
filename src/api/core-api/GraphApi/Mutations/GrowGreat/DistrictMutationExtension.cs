using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.Api.CoreApi.Services.Interfaces;
using ECDLink.DataAccessLayer.Entities;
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
    public class DistrictMutationExtension
    {
        [Permission(PermissionGroups.GENERAL, GraphActionEnum.Create)]
        public District AddDistrict([Service] IHttpContextAccessor httpContextAccessor, [Service] IClinicService clinicService, DistrictInputModel input)
        {
            if (!httpContextAccessor.HttpContext.IsInRole(new[] { Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update district data.");
            }

            return clinicService.AddDistrict(input);
        }

        [Permission(PermissionGroups.GENERAL, GraphActionEnum.Update)]
        public District EditDistrict([Service] IHttpContextAccessor httpContextAccessor, [Service] IClinicService clinicService, DistrictInputModel input)
        {
            if (!httpContextAccessor.HttpContext.IsInRole(new[] { Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update district data.");
            }

            return clinicService.EditDistrict(input);
        }

        [Permission(PermissionGroups.GENERAL, GraphActionEnum.Delete)]
        public District DeleteDistrict([Service] IHttpContextAccessor httpContextAccessor, [Service] IClinicService clinicService, Guid districtId)
        {
            if (!httpContextAccessor.HttpContext.IsInRole(new[] { Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update district data.");
            }

            return clinicService.DeleteDistrict(districtId);
        }

    }
}
