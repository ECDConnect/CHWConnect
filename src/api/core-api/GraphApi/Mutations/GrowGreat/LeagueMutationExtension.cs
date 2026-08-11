using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect.Input;
using EcdLink.Api.CoreApi.Services.Interfaces;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using ECDLink.Security.Extensions;
using HotChocolate;
using HotChocolate.Types;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;

namespace EcdLink.Api.CoreApi.GraphApi.Mutations.CHWConnect
{
    [ExtendObjectType(OperationTypeNames.Mutation)]
    public class LeagueMutationExtension
    {
        [Permission(PermissionGroups.LEAGUE, GraphActionEnum.Create)]
        public bool AddLeagues([Service] IHttpContextAccessor contextAccessor, [Service] ILeagueService leagueService, List<LeagueInputModel> input)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update league data.");
            }
            
            leagueService.AddLeagues(input);

            return true;
        }

        [Permission(PermissionGroups.LEAGUE, GraphActionEnum.Update)]
        public bool EditLeague([Service] IHttpContextAccessor contextAccessor, [Service] ILeagueService leagueService, Guid leagueId, string name, List<Guid> clinicsToAdd, List<Guid> clinicsToRemove)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update league data.");
            }

            leagueService.EditLeague(leagueId, name, clinicsToAdd, clinicsToRemove);

            return true;
        }

        [Permission(PermissionGroups.LEAGUE, GraphActionEnum.Delete)]
        public bool DeleteLeague([Service] IHttpContextAccessor contextAccessor, [Service] ILeagueService leagueService, Guid leagueId)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update league data.");
            }

            leagueService.DeleteLeague(leagueId);

            return true;
        }

        [Permission(PermissionGroups.LEAGUE, GraphActionEnum.Update)]
        public bool AddClinicToLeague([Service] IHttpContextAccessor contextAccessor, [Service] ILeagueService leagueService, Guid leagueId, Guid clinicId)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update league data.");
            }
            
            leagueService.AddClinicToLeague(leagueId, clinicId);

            return true;
        }
    }
}
