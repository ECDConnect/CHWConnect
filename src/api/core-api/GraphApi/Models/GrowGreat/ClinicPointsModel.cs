using System.Collections.Generic;

namespace EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect
{
    public class ClinicPointsModel
    {
        public int LeagueRanking { get; set; }
        public int PointsTotal { get; set; }
        public int MaxPointsTotal { get; set; }
        public List<PointsCategoryModel> Points { get; set; }
    }
}
