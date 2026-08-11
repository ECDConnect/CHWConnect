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
    public class RolePermissionMutationExtension
    {
        [Permission(PermissionGroups.ROLE, GraphActionEnum.Update)]
        public async Task<bool> AddPermissionsToRole(
          [Service] IHttpContextAccessor contextAccessor,
          [Service] RolePermissionRepository permissionRepository,
          string roleId,
          List<Guid> permissionIds)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update permissions data.");
            }

            await permissionRepository.AddPermissionsToRole(Guid.Parse(roleId), permissionIds);

            return true;
        }

        [Permission(PermissionGroups.ROLE, GraphActionEnum.Delete)]
        public async Task<bool> RemovePermissionsFromRole(
            [Service] IHttpContextAccessor contextAccessor,
            [Service] RolePermissionRepository permissionRepository,
            string roleId,
            List<Guid> permissionIds)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update permissions data.");
            }

            await permissionRepository.RemovePemissionsFromRole(Guid.Parse(roleId), permissionIds);

            return true;
        }
    }
}
