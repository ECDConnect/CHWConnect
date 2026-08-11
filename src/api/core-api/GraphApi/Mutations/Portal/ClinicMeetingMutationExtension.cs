using System;
using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect.Input;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.Api.CoreApi.Services.Interfaces;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.DataAccessLayer.Entities.Clinics;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using ECDLink.Security.Extensions;
using HotChocolate;
using HotChocolate.Types;
using Microsoft.AspNetCore.Http;

namespace EcdLink.Api.CoreApi.GraphApi.Mutations.CHWConnect
{
    [ExtendObjectType(OperationTypeNames.Mutation)]
    public class ClinicMeetingMutationExtension
    {
        [Permission(PermissionGroups.CLINIC, GraphActionEnum.Create)]
        public ClinicMeeting AddClinicMeeting([Service] IHttpContextAccessor httpContextAccessor, [Service] IClinicService clinicService, AddClinicMeetingInputModel input)
        {
            if (!httpContextAccessor.HttpContext.IsInRole(new[] { Roles.ADMINISTRATOR, RolesGG.TEAM_LEAD  }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update clinic meeting data.");
            }

            return clinicService.AddClinicMeeting(input);
        }

    }
}
