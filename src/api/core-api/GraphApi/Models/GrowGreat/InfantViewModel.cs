using System;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.DataAccessLayer.Entities.Users;

namespace EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect
{
    public class InfantViewModel
    {
        public Guid Id { get; set; }
        public Guid? UserId { get; set; }
        public Guid? CaregiverId { get; set; }
        public virtual Caregiver Caregiver { get; set; }
        public virtual Gender Gender { get; set; }
        public Guid? GenderId { get; set; }
        public decimal? WeightAtBirth { get; set; }
        public decimal? LengthAtBirth { get; set; }
        public Guid? MotherCaregiverId { get; set; }
        public virtual Mother Mother { get; set; }
        public Boolean? ClickedVisitTab { get; set; }
        public Boolean? ClickedProgressTab { get; set; }
        public Boolean? ClickedReferralsTab { get; set; }
        public Boolean? ClickedContactTab { get; set; }
        public DisplaySet StatusInfo { get; set; }
        public int AgeMonths { get; set; }
        public DateTime InsertedDate { get; set; }
        public virtual ApplicationUser User { get; set; }
        public InfantVisitInfo VisitInfo { get; set; }
        public Boolean? Synced {get; set;}
        public Boolean? IsNew {get; set;}

        public InfantViewModel(Infant infant, bool hasAnsweredNoToCSGReceiving)
        {
            Id = infant.Id;
            UserId = infant.UserId;
            CaregiverId = infant.CaregiverId;
            GenderId = infant.GenderId;
            WeightAtBirth = infant.WeightAtBirth;
            LengthAtBirth = infant.LengthAtBirth;
            MotherCaregiverId = infant.MotherCaregiverId;
            ClickedVisitTab = infant.ClickedVisitTab;
            ClickedProgressTab = infant.ClickedProgressTab;
            ClickedReferralsTab = infant.ClickedReferralsTab;
            ClickedContactTab = infant.ClickedContactTab;
            StatusInfo = infant.StatusInfo;
            AgeMonths = infant.AgeMonths;
            InsertedDate = infant.InsertedDate;
            Mother = infant.Mother;
            Caregiver = infant.Caregiver;
            Gender = infant.Gender;
            User = infant.User;
            VisitInfo = new InfantVisitInfo(infant.Completed24MonthVisits, infant.NextVisitDate, infant.FirstVisitCompleted, infant.MissedVisits, hasAnsweredNoToCSGReceiving);
            Synced = true;
            IsNew = false;
        }

    }

    public class InfantVisitInfo
    {
        public bool? Completed24MonthVisits { get; set; }
        public DateTime? NextVisitDate { get; set; }
        public bool? FirstVisitCompleted { get; set; }
        public int? MissedVisits { get; set; }
        public bool HasAnsweredNoToCSGReceiving { get; set; }
        public InfantVisitInfo(bool? completed24MonthVisits, DateTime? nextVisitDate, bool? firstVisitCompleted, int? missedVisits, bool hasAnsweredNoToCSGReceiving)
        {
            Completed24MonthVisits = completed24MonthVisits;
            NextVisitDate = nextVisitDate;
            FirstVisitCompleted = firstVisitCompleted;
            MissedVisits = missedVisits;
            HasAnsweredNoToCSGReceiving = hasAnsweredNoToCSGReceiving;
        }
    }
}
            
            
            
