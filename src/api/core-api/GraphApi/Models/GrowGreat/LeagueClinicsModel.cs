using System;
using System.Collections.Generic;

namespace EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect
{
    public class LeagueClinicsModel
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public Guid LeagueTypeId { get; set; }
        public string LeagueTypeName { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }

        public List<LeagueClinicPointsModel> Clinics { get; set; }
    }
    public class LeagueClinicPointsModel
    {
        public Guid ClinicId { get; set; }
        public string ClinicName { get; set; }
        public int LeagueRankingForYear { get; set; }
        public int PointsTotalForYear { get; set; }
        public int LeagueRankingForQuarter { get; set; }
        public int PointsTotalForQuarter { get; set; }
    }

    public class ClinicRankingTargetModel
    {
        public Guid ClinicId { get; set; }
        public string ClinicName { get; set; }
        public int RankingForYear { get; set; }
        public int PointsTotalForYear { get; set; }
        public int TotalCHWs { get; set; }
        public double TargetPercentage { get; set; }
        public string TargetPercentageColor { get; set; }
    }
}