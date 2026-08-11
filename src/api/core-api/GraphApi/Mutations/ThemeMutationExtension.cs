using ECDLink.Abstractrions.Enums;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.Core.Services.Interfaces;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using ECDLink.Security.Extensions;
using ECDLink.Tenancy.Context;
using HotChocolate;
using HotChocolate.Types;
using Microsoft.AspNetCore.Http;
using System;
using System.IO;
using System.Text;
using System.Threading.Tasks;

namespace EcdLink.Api.CoreApi.GraphApi.Mutations
{
    [ExtendObjectType(OperationTypeNames.Mutation)]
    public class ThemeMutationExtension
    {
        [Permission(PermissionGroups.GENERAL, GraphActionEnum.Update)]
        public async Task<bool> UpdateTenantTheme([Service] IHttpContextAccessor contextAccessor, [Service] IFileService _fileService, string theme)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update theme data.");
            }
            
            var fileName = GetFileNameFromTenant();
            using MemoryStream fileStream = new MemoryStream(Encoding.UTF8.GetBytes(theme));
            await _fileService.UploadFileStreamAsync(fileStream, fileName, FileTypeEnum.Theme);
            fileStream.Dispose();
            return true;
        }

        // TODO: (Tenancy) Tenant should be an Enum
        private string GetFileNameFromTenant()
        {
            switch (TenantExecutionContext.Tenant.TenantType)
            {
                case ECDLink.Tenancy.Enums.TenantType.CHWConnect:
                    return "chwconnect.json";
                default:
                    return "chwconnect.json";
            }
        }
    }
}
