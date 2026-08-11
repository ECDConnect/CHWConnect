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
    public class SubDistrictMutationExtension
    {
        [Permission(PermissionGroups.GENERAL, GraphActionEnum.Create)]
        public SubDistrict AddSubDistrict([Service] IHttpContextAccessor contextAccessor, [Service] IClinicService clinicService, SubDistrictInputModel input)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update sub district data.");
            }
            return clinicService.AddSubDistrict(input);
        }

        [Permission(PermissionGroups.GENERAL, GraphActionEnum.Update)]
        public SubDistrict EditSubDistrict([Service] IHttpContextAccessor contextAccessor, [Service] IClinicService clinicService, SubDistrictInputModel input)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update sub district data.");
            }

            return clinicService.EditSubDistrict(input);
        }

        [Permission(PermissionGroups.GENERAL, GraphActionEnum.Delete)]
        public SubDistrict DeleteSubDistrict([Service] IHttpContextAccessor contextAccessor, [Service] IClinicService clinicService, Guid subDistrictId)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update sub district data.");
            }
            
            return clinicService.DeleteSubDistrict(subDistrictId);
        }

    }
}
