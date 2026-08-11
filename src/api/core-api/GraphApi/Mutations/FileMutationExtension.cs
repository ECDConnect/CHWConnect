using ECDLink.Abstractrions.Enums;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.Core.Models.Storage;
using ECDLink.Core.Services.Interfaces;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using ECDLink.Security.Extensions;
using HotChocolate;
using HotChocolate.Types;
using Microsoft.AspNetCore.Http;
using System;
using System.Threading.Tasks;

namespace EcdLink.Api.CoreApi.GraphApi.Mutations
{
    [ExtendObjectType(OperationTypeNames.Mutation)]
    public class FileMutationExtension
    {
        [Permission(PermissionGroups.DOCUMENTS, GraphActionEnum.Create)]
        public async Task<DocumentModel> FileUpload(
            [Service] IFileService _fileService, 
            [Service] IHttpContextAccessor contextAccessor,
            string file, 
            string fileName, 
            FileTypeEnum fileType)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update health care worker data.");
            }

            var document = await _fileService.UploadBase64StringFileAsync(file, fileName, fileType);
            return document;
        }
    }
}
