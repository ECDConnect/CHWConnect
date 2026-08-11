using ECDLink.DataAccessLayer.Entities.Leagues;
using System;

namespace EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect
{
    // TODO - rename when I can remove the old LeagueModel
    public class CHWConnectLeagueModel
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public Guid LeagueTypeId { get; set; }
        public string LeagueTypeName { get; set; }

        public CHWConnectLeagueModel(League league) 
        { 
            Id = league.Id;
            Name = league.Name;
            StartDate = league.StartDate;
            EndDate = league.EndDate;
            LeagueTypeId = league.LeagueTypeId;
            
            if (league.LeagueType != null )
            {
                LeagueTypeName = league.LeagueType.Name;
            }
        }
    }
}
