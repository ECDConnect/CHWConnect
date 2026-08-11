using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.Core.Models;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.DataAccessLayer.Managers;
using ECDLink.DataAccessLayer.Repositories.Factories;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using ECDLink.Security.Extensions;
using ECDLink.Tenancy.Context;
using HotChocolate;
using HotChocolate.Types;
using Microsoft.AspNetCore.Http;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace EcdLink.Api.CoreApi.GraphApi.Queries
{
    [ExtendObjectType(OperationTypeNames.Query)]
    public class RoleQueryTypeExtension
    {
        [Permission(PermissionGroups.ROLE, GraphActionEnum.View)]
        public IEnumerable<ApplicationIdentityRole> GetRoles([Service] ApplicationRoleManager roleManager)
        {
            var tenantId = TenantExecutionContext.Tenant.Id;
            var roles = roleManager.Roles.ToList().Where(x => x.TenantId == null || x.TenantId == tenantId).ToList();
            return roles;
        }

        public async Task<string> GetRoleForUser(
            [Service] IHttpContextAccessor contextAccessor,
            [Service] ApplicationUserManager userManager,
            IGenericRepositoryFactory repoFactory,
            [Service] ApplicationRoleManager roleManager,
            string userId = null)
        {
            var uId = contextAccessor.HttpContext.GetUser().Id;
            if (userId == null)
                userId = uId.ToString();
            var user = userManager.FindByIdAsync(userId).Result;
            if (user != null)
            {
                var roles = await (new ObjectTypes.ApplicationUserExtension()).GetRolesAsync(user, roleManager, userManager);
                if (roles.Any(x => x.SystemName.Contains(Roles.ADMINISTRATOR.ToUpper())))
                {
                    return Roles.ADMINISTRATOR;
                }
                else return "Unsure";
            }
            else return "Unsure";
        }
    }
}
