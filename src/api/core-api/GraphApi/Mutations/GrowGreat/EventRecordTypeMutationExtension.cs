using System;
using EcdLink.Api.CoreApi.GraphApi.Models;
using EcdLink.Api.CoreApi.Managers.EventRecords;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.DataAccessLayer.Entities.EventRecords;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using ECDLink.Security.Extensions;
using HotChocolate;
using HotChocolate.Types;
using Microsoft.AspNetCore.Http;

namespace EcdLink.Api.CoreApi.GraphApi.Mutations.CHWConnect
{
    [ExtendObjectType(OperationTypeNames.Mutation)]
    public class EventRecordTypeMutationExtension
    {

        [Permission(PermissionGroups.EVENTRECORD, GraphActionEnum.Create)]
        public EventRecordType AddEventRecordType(
            [Service] IHttpContextAccessor contextAccessor,
             [Service] EventRecordManager eventRecordManager,
             EventRecordTypeModel input)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update record type data.");
            }

            return eventRecordManager.AddEventRecordType(input);
        }


        [Permission(PermissionGroups.EVENTRECORD, GraphActionEnum.Update)]
        public EventRecordType UpdateEventRecordType(
            [Service] IHttpContextAccessor contextAccessor,
             [Service] EventRecordManager eventRecordManager,
             string id,
             EventRecordTypeModel input)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update record type data.");
            }

            return eventRecordManager.UpdateEventRecordType(id, input);
        }
    }
}
