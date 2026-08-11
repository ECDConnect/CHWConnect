using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.DataAccessLayer.Repositories;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using ECDLink.Security.Extensions;
using HotChocolate;
using HotChocolate.Types;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace EcdLink.Api.CoreApi.GraphApi.Mutations
{
    [ExtendObjectType(OperationTypeNames.Mutation)]
    public class NavigationPermissionMutationExtension
    {
        [Permission(PermissionGroups.GENERAL, GraphActionEnum.Update)]
        public async Task<bool> AddPermissionsToNavigation(
          [Service] IHttpContextAccessor contextAccessor,
          [Service] NavigationPermissionRepository permissionRepository,
          Guid navigationId,
          List<Guid> permissionIds)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update navigation data.");
            }
            await permissionRepository.AddPermissionsToNavigation(navigationId, permissionIds);

            return true;
        }

        [Permission(PermissionGroups.GENERAL, GraphActionEnum.Delete)]
        public async Task<bool> RemovePermissionsFromNavigation(
            [Service] IHttpContextAccessor contextAccessor,
            [Service] NavigationPermissionRepository permissionRepository,
            Guid navigationId,
            List<Guid> permissionIds)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update navigation data.");
            }
            await permissionRepository.RemovePemissionsFromNavigation(navigationId, permissionIds);

            return true;
        }
    }
}
