using EcdLink.Api.CoreApi.GraphApi.Models;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.ContentManagement.Repositories;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using ECDLink.Security.Extensions;
using HotChocolate;
using HotChocolate.Types;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;

namespace EcdLink.Api.CoreApi.GraphApi.Mutations
{
    [ExtendObjectType(OperationTypeNames.Mutation)]
    public class CoachingCircleTopicsMutationExtension
    {
        [Permission(PermissionGroups.COACHINGCIRCLE, GraphActionEnum.Delete)]
        public BulkDeactivateResult BulkDeleteCoachingCircleTopics(
            [Service] IHttpContextAccessor contextAccessor,
            [Service] ContentManagementRepository contentRepo,
            List<int> contentIds
            )
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update coaching circle data.");
            }

            if (contentIds is null || contentIds.Count == 0)
            {
                return new BulkDeactivateResult();
            }

            var success = new List<string>();
            var failed = new List<string>();

            foreach (int contentId in contentIds)
            {
                bool deleteResult = contentRepo.Delete(contentId);
                if (deleteResult)
                {
                    success.Add(contentId.ToString());
                }
                else
                {
                    failed.Add(contentId.ToString());
                }
            }

            return new BulkDeactivateResult() { Failed = failed, Success = success };
        }

        [Permission(PermissionGroups.COACHINGCIRCLE, GraphActionEnum.Update)]
        public bool BulkUpdateCoachingCircleTopicDates(
            [Service] IHttpContextAccessor contextAccessor,
            [Service] ContentManagementRepository contentRepo,
            int contentId,
            int contentTypeId,
            Guid localeId,
            DateTime startDate,
            DateTime? endDate
            )
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update coaching circle data.");
            }

            if (contentId == 0)
            {
                return false;
            }
            
            var languages = contentRepo.GetAllLanguagesForContentId(contentId, contentTypeId);

            foreach (var id in languages)
            {
                if (id != localeId)
                {
                    Dictionary<string, object> connectDict = new Dictionary<string, object>
                    {
                        { "startDate", startDate.ToString("yyyy-MM-dd") + "T00:00:00.000Z" },
                        { "endDate", endDate == null ? "" : endDate.Value.ToString("yyyy-MM-dd") + "T00:00:00.000Z"  }
                    };

                    contentRepo.Update(contentId, id, connectDict);
                }
            }

            return true;

        }
    }
}
