using System;

namespace EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect
{
    public class InfantModel
    {
        public string UserId { get; set; }
        public Guid? CaregiverId { get; set; }
        public CaregiverModel Caregiver { get; set; }
        public Guid? GenderId { get; set; }
        public string FirstName { get; set; }
        public DateTime DateOfBirth { get; set; }
        public string WeightAtBirth { get; set; }
        public string LengthAtBirth { get; set; }
        public Guid? MotherCaregiverId { get; set; }
        public MotherModel Mother { get; set; }
        public Boolean? Completed24MonthVisits { get; set; }
        public Boolean? ClickedVisitTab { get; set; }
        public Boolean? ClickedProgressTab { get; set; }
        public Boolean? ClickedReferralsTab { get; set; }
        public Boolean? ClickedContactTab { get; set; }
    }
}

