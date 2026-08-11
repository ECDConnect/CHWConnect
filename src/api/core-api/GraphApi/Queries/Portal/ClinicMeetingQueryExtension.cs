using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect.Portal;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.Api.CoreApi.Services.Interfaces;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using HotChocolate;
using HotChocolate.Types;
using System;
using System.Collections.Generic;

namespace EcdLink.Api.CoreApi.GraphApi.Queries.CHWConnect
{
    [ExtendObjectType(OperationTypeNames.Query)]
    public class ClinicMeetingQueryExtension
    {

        [Permission(PermissionGroups.CLINIC, GraphActionEnum.View)]
        public PortalClinicMeetingModel GetClinicMeetingForMonth([Service] IClinicService clinicService, Guid clinicId)
        {
            return clinicService.GetClinicMeetingForMonth(clinicId);
        }

        [Permission(PermissionGroups.CLINIC, GraphActionEnum.View)]
        public List<PortalClinicMeetingModel> GetAllClinicMeetings([Service] IClinicService clinicService)
        {
            return clinicService.GetAllClinicMeetings();
        }
    }
}
