using ECDLink.DataAccessLayer.Entities;
using System;

namespace EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect
{
    public class UserStatusModel
    {
        public Guid UserId { get; set; }
        public virtual DisplaySet StatusInfo { get; set; }
        public DateTime? NextVisitDate { get; set; }
        public Boolean FirstVisitCompleted {get; set;}
        public virtual UserVisitInfo VisitInfo { get; set; }
        public string FirstName { get; set; }
    }

    ///////
    
    public class UserData
    {
        public Guid Id { get; set; }
        public Guid? UserId { get; set; }
        public DateTime InsertedDate { get; set; }
        public string Age { get; set; }
        public Boolean? FirstVisitCompleted {get; set;}
        public string FirstName { get; set; }
        public decimal? WeightAtBirth {get; set;}
    }

    public class UserInfantCount
    {
        public Guid UserId { get; set; }
        public int? InfantCount { get; set; }
    }

    public class UserVisits
    {
        public Guid VisitId { get; set; }
        public Guid UserId { get; set; }
        public DateTime PlannedVisitDate { get; set; }
        public DateTime? DueDate { get; set; }
        public DateTime? ActualVisitDate { get; set; }
        public DateTime? StartedDate {get; set;}
        public DateTime InsertedDate { get; set; }
        public string VisitTypeName {get; set;}
        public Boolean? Attended {get; set;}
    }

    public class UserVisitData
    {
        public Guid UserId { get; set; }
        public Guid VisitId { get; set; }
        public string Question {get; set;}
        public string Answer {get; set;}
        public string Color {get; set;}
        public string Comment {get; set;}
        public string Section {get; set;}
        public DateTime? InsertedDate { get; set; }
    }

    public class UserVisitDataStatus
    {
        public Guid UserId { get; set; }
        public Guid VisitId { get; set; }
        public string Color {get; set;}
        public string Comment {get; set;}
        public string Section {get; set;}
    }

    public class UserDocument
    {
        public Guid UserId { get; set; }
        public Guid Id { get; set; }
    }

    public class UserVisitInfo
    {
        public bool? Completed24MonthVisits { get; set; } = false;
        public DateTime? NextVisitDate { get; set; }
        public bool? FirstVisitCompleted { get; set; } = false;
        public int? MissedVisits { get; set; } = 0;
        public bool HasAnsweredNoToCSGReceiving { get; set; } = false;
        public UserVisitInfo(DateTime? nextVisitDate, bool? firstVisitCompleted, bool? completed24MonthVisits,int? missedVisits, bool hasAnsweredNoToCSGReceiving)
        {
            NextVisitDate = nextVisitDate;
            FirstVisitCompleted = firstVisitCompleted;
            Completed24MonthVisits = completed24MonthVisits;
            MissedVisits = missedVisits;
            HasAnsweredNoToCSGReceiving = hasAnsweredNoToCSGReceiving;
        }
    }
}
