using ECDLink.DataAccessLayer.Entities.PointsEngine;
using System;
using static EcdLink.Api.CoreApi.Constants;

namespace EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect
{
    public class PointsActivityModel
    {
        /// <summary>
        /// Screening activities that are scored against pregnant clients. When a CHW has no
        /// outstanding clients across all of these for a month (every one scored 0 times), everyone
        /// is up to date and each should be surfaced as 100% via <see cref="CompletionPercentage"/>
        /// rather than a bare 0. The "all zero" check lives in
        /// <see cref="Queries.CHWConnect.HealthCareWorkerQueryExtension.GetPointsForHealthCareWorker"/>.
        /// </summary>
        public static readonly Guid[] PregnantClientScreeningActivityIds =
        {
            PointsActivityConstants.MotherMalnutritionVisitsUpToDateActivityId,
            PointsActivityConstants.MotherMaternalStressVisitsUpToDateActivityId,
            PointsActivityConstants.MotherAlcoholAbuseVisitsUpToDateActivityId,
        };

        public Guid PointsActivityId { get; set; }
        public int PointsTotal { get; set; }
        public int TimesScored { get; set; }
        public string ActivityName { get; set; }
        public string TodoDescription { get; set; }
        public int? MaxMonthlyPoints { get; set; }
        public int Month { get; set; }
        public int Year { get; set; }

        /// <summary>
        /// When set, the client should display this activity as a percentage complete (e.g. 100%)
        /// instead of the raw <see cref="TimesScored"/> count. Populated for the pregnant-client
        /// screening activities in a month where the CHW had no clients to screen.
        /// </summary>
        public int? CompletionPercentage { get; set; }

        public PointsActivityModel(PointsUserSummary summary)
        {
            PointsActivityId = summary.PointsActivityId;
            PointsTotal = summary.PointsTotal;
            TimesScored = summary.TimesScored;
            ActivityName = summary.PointsActivity.Name;
            Month = summary.DateScored.Month;
            Year = summary.DateScored.Year;
            TodoDescription = "TODO?";
            MaxMonthlyPoints = summary.PointsActivity.MaxPointsIndividualMonthly;
        }
    }
}
