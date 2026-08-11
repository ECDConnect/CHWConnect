using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect;
using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect.Input;
using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect.Portal;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.Api.CoreApi.Services.Interfaces;
using ECDLink.Core.Services.Interfaces;
using ECDLink.DataAccessLayer.Entities.Clinics;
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
    public class ClinicMutationExtension
    {
        [Permission(PermissionGroups.CLINIC, GraphActionEnum.Create)]
        public Clinic AddClinic([Service] IHttpContextAccessor httpContextAccessor, [Service] IClinicService clinicService, PortalClinicInputModel input)
        {
            if (!httpContextAccessor.HttpContext.IsInRole(new[] { Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update clinic data.");
            }
            return clinicService.AddClinic(input);
        }

        [Permission(PermissionGroups.CLINIC, GraphActionEnum.Update)]
        public Clinic EditClinic([Service] IHttpContextAccessor httpContextAccessor, [Service] IClinicService clinicService, PortalClinicInputModel input)
        {
            if (!httpContextAccessor.HttpContext.IsInRole(new[] { Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update clinic data.");
            }
            return clinicService.EditClinic(input);
        }

        [Permission(PermissionGroups.CLINIC, GraphActionEnum.Delete)]
        public Clinic DeleteClinicById([Service] IClinicService clinicService, Guid clinicId)
        {
            return clinicService.DeleteClinicById(clinicId);
        }

        [Permission(PermissionGroups.CLINIC, GraphActionEnum.Create)]
        public BreastFeedingClubModel AddBreastFeedingClub(
            [Service] IHttpContextAccessor httpContextAccessor,
            [Service] IClinicService clinicService,
            [Service] ICHWConnectPointsCalculationsService pointsService,
            AddBreastFeedingClubInputModel input)
        {
            if (!httpContextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update clinic data.");
            }
            if (input == null) 
            { 
                throw new ArgumentNullException("input");
            }

            if (input.Clients == null || input.Clients.Count == 0)
            {
                throw new ArgumentException("Must contain at least one client");
            }

            if (input.MeetingDate.Month != DateTime.Now.Month)
            {
                throw new ArgumentException("Must be for current month");
            }

            var newBreastFeedingClub = clinicService.AddBreastFeedingClub(input.ClinicId, input.HealthCareWorkerId, input.MeetingDate, input.ClientsAttendedConfirmed, input.Clients);

            pointsService.CalculateBreastFeedingClubPoints(input.ClinicId);

            return new BreastFeedingClubModel(newBreastFeedingClub);
        }

    }
}
