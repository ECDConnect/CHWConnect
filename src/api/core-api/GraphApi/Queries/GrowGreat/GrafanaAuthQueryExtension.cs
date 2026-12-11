#nullable enable
using EcdLink.Api.CoreApi.GraphApi.Models;
using EcdLink.Api.CoreApi.Services.Interfaces;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.DataAccessLayer.Entities.Users;
using ECDLink.DataAccessLayer.Repositories.Factories;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using ECDLink.Security.Extensions;
using HotChocolate;
using HotChocolate.Types;
using Microsoft.AspNetCore.Http;

namespace EcdLink.Api.CoreApi.GraphApi.Queries.CHWConnect
{
    [ExtendObjectType(OperationTypeNames.Query)]
    public class GrafanaAuthQueryExtension
    {
        [Permission(PermissionGroups.CLINIC, GraphActionEnum.View)]
        public GrafanaAuthToken GetGrafanaAuthToken(
            [Service] IHttpContextAccessor contextAccessor,
            [Service] IGrafanaJwtService grafanaJwtService,
            IGenericRepositoryFactory repoFactory)
        {
            var httpContext = contextAccessor.HttpContext;
            if (httpContext == null
                || !httpContext.IsInRole(new[] { RolesGG.TEAM_LEAD })
                || httpContext.IsInRole(new[] { Roles.ADMINISTRATOR, Roles.SUPER_ADMINISTRATOR }))
            {
                throw new System.UnauthorizedAccessException("You do not have permission to view the team lead dashboard.");
            }

            var user = httpContext.GetUser();
            if (user == null)
            {
                throw new System.UnauthorizedAccessException("You do not have permission to view the team lead dashboard.");
            }

            var teamLead = repoFactory.CreateRepository<TeamLead>(userContext: user.Id).GetByUserId(user.Id);
            if (teamLead == null || !teamLead.IsActive)
            {
                throw new System.UnauthorizedAccessException("You do not have permission to view the team lead dashboard.");
            }

            return grafanaJwtService.CreateToken(user);
        }
    }
}
