using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect;
using ECDLink.DataAccessLayer.Entities.PointsEngine;
using System;
using System.Collections.Generic;

namespace ECDLink.Core.Services.Interfaces
{
    public interface IPointsEngineService
    {

        // Points library
        List<PointsLibrary> GetPointsLibraryForTenant();
        List<PointsUserSummary> GetSummaryUserPoints(Guid userId, DateTime startDate, DateTime? endDate = null);
        PointsUserSummary InsertIndividualSummaryUserPoints(PointsUserSummary input);
        PointsUserSummary UpdateIndividualSummaryUserPoints(PointsUserSummary input);

        /// <summary>
        /// Gets the percentile standing of a user within relative to others within the team/clinic
        /// </summary>
        /// <param name="userId"></param>
        /// <returns></returns>
        TeamStandingModel GetHealthCareWorkerTeamStanding(Guid userId);

        List<KeyValuePair<string, int>> GetClubMemberPointsTotals(Guid clubId, int year, int? month = null);

        List<KeyValuePair<string, int>> GetUserPointsTotals(List<Guid> userIds, int year, int? month = null);

        ClinicPointsModel GetPointsDetailsForClinic(Guid clinicId);
        LeagueClinicsModel GetLeagueWithClinicRankings(Guid leagueId, DateTime? quarterStart = null, DateTime? quarterEnd = null);
        List<ClinicRankingTargetModel> GetClinicRankingsForActivity(Guid pointsActivityId, DateTime startDate, DateTime endDate);

        List<PointsPointsTodoItemModel> GetHealthCareWorkerPointsTodoItems(Guid healthCareWorkerId);
        List<ClinicWithPointsModel> GetLeagueRankings(Guid leagueId, DateTime startDate, DateTime endDate);
    }
}
