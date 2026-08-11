using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.ContentManagement.Repositories;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using ECDLink.Security.Extensions;
using HotChocolate;
using HotChocolate.Types;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;

namespace EcdLink.Api.CoreApi.GraphApi.Mutations.Portal
{
    [ExtendObjectType(OperationTypeNames.Mutation)]
    public class ConsentMutationExtension
    {
        [Permission(PermissionGroups.GENERAL, GraphActionEnum.Update)]
        public bool BulkUpdateConsentImages(
            [Service] IHttpContextAccessor httpContextAccessor,
            [Service] ContentManagementRepository contentRepo,
            int contentId,
            int contentTypeId,
            Guid localeId,
            string imageUrl
            )
        {
            if (!httpContextAccessor.HttpContext.IsInRole(new[] { Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update cms data.");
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
                        { "image", imageUrl },
                    };

                    contentRepo.Update(contentId, id, connectDict);
                }
            }

            return true;

        }
    }
}
