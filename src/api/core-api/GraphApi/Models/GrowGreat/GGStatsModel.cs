using System.Collections.Generic;
using System;
using System.Linq;

namespace EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect
{
    public class GGStatsModel
    {
        
    }

    public class GGInfantModel
    {
        public Guid? Id { get; set; }
        public Guid? UserId { get; set; }
        public DateTime DateOfBirth { get; set; }
        public int AgeMonths { get; set; }
        public DateTime InsertedDate { get; set; }
        public DateTime UpdatedDate { get; set; }
        public Guid? GenderId { get; set; }
        public Guid? HcwId { get; set; }
        public Guid? CaregiverId { get; set; }
        public bool IsActive { get; set; }
        public decimal? WeightAtBirth { get; set; }
    }

    public class GGHealthCareWorker
    {
        public Guid? Id { get; set; }
        public Guid? ClinicId { get; set; }
        public string FullName { get; set; }
        public Guid? UserId { get; set; }
        public IEnumerable<Guid> CaregiverIds { get; set; }
        public string ClinicName { get; set; }
        public string ProvinceName { get; set; }
        public string DistrictName { get; set; }
        public string SubDistrictName { get; set; }
        public string TeamLeadNames { get; set; }
        public string LeagueTypes { get; set; }
        public IEnumerable<GGMother> Mothers { get; set; }
        public GGHealthCareWorker(Guid id, Guid? clinicId, string clinicName,
                                  string fullName, Guid? userId, IEnumerable<Guid> caregiverIds,
                                  string provinceName, string districtName, string subDistrictName,
                                  IEnumerable<string> teamLeadNames, IEnumerable<string> leagueTypes,
                                  IEnumerable<GGMother> mothers)
        {

            Id = id;
            ClinicId = clinicId;
            FullName = fullName;
            UserId = userId;
            CaregiverIds = caregiverIds;
            ClinicName = clinicName;
            ProvinceName = provinceName;
            DistrictName = districtName;
            SubDistrictName = subDistrictName;
            TeamLeadNames = teamLeadNames.Count() == 0 ? "": string.Join(", ", teamLeadNames.Distinct());
            LeagueTypes = leagueTypes.Count() == 0 ? "" : string.Join(", ", leagueTypes.Distinct());
            Mothers = mothers;
        }
    }

    public class GGMother
    {
        public Guid? Id { get; set; }
        public int? Age { get; set; }
        public DateTime? ExpectedDateOfDelivery { get; set; }
        public DateTime InsertedDate { get; set; }

        public GGMother(Guid? id, int? age, DateTime? expectedDateOfDelivery, DateTime insertedDate)
        {
            Id = id;
            Age = age;
            ExpectedDateOfDelivery = expectedDateOfDelivery;
            InsertedDate = insertedDate;
        }
    }

    
}
