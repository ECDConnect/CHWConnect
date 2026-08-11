using EcdLink.Api.CoreApi.GraphApi.Models;
using EcdLink.Api.CoreApi.Managers.EventRecords;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.DataAccessLayer.Entities.EventRecords;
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
    public class EventRecordMutationExtension
    {

        [Permission(PermissionGroups.EVENTRECORD, GraphActionEnum.Create)]
        public EventRecord AddEventRecord(
            [Service] IHttpContextAccessor httpContextAccessor, 
            [Service] EventRecordManager eventRecordManager,
            EventRecordModel input)
        {
            if (!httpContextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update record data.");
            }

            return eventRecordManager.AddEventRecord(input);
        }


        [Permission(PermissionGroups.EVENTRECORD, GraphActionEnum.Update)]
        public EventRecord UpdateEventRecord(
            [Service] IHttpContextAccessor httpContextAccessor, 
             [Service] EventRecordManager eventRecordManager,
             string id,
             EventRecordModel input)
        {
            if (!httpContextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update record data.");
            }
            return eventRecordManager.UpdateEventRecord(id, input);
        }

        [Permission(PermissionGroups.EVENTRECORD, GraphActionEnum.Update)]
        public EventRecord UpdateEventRecordStatusById(
            [Service] IHttpContextAccessor httpContextAccessor, 
             [Service] EventRecordManager eventRecordManager,
             Guid eventRecordId,
             bool isActive)
        {
            if (!httpContextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update record data.");
            }

            return eventRecordManager.UpdateEventRecordStatusById(eventRecordId, isActive);
        }
    }
}
