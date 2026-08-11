using ECDLink.DataAccessLayer.Entities;
using ECDLink.DataAccessLayer.Entities.EventRecords;
using ECDLink.DataAccessLayer.Entities.Users;
using System;

namespace EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect
{
    public class MotherViewModel
    {
        public Guid? Id { get; set; }
        public Guid UserId { get; set; }
        public string FirstName { get; set; }
        public string Surname { get; set; }
        public string Age { get; set; }
        public string PhoneNumber { get; set; }
        public string WhatsAppNumber { get; set; }
        public DateTime? InsertedDate { get; set; }
        public DateTime? ExpectedDateOfDelivery { get; set; }
        public Guid? HealthCareWorkerId { get; set; }
        public Boolean? ClickedVisitTab { get; set; }
        public Boolean? ClickedProgressTab { get; set; }
        public Boolean? ClickedReferralsTab { get; set; }
        public Boolean? ClickedContactTab { get; set; }
        public virtual ApplicationUser User { get; set; }
        public virtual DisplaySet StatusInfo { get; set; }
        public virtual SiteAddress SiteAddress { get; set; }
        public virtual MotherVisitInfo VisitInfo { get; set; }
        public Boolean? Synced {get; set;}
        public Boolean? IsNew {get; set;}
        public Guid? LinkedCaregiverId { get; set; }
        public MotherEventRecordInfo EventRecord { get; set; }

        public MotherViewModel(Mother mother, EventRecord eventRecord = null)
        {
            Id = mother.Id;
            UserId = mother.UserId.Value;
            ClickedVisitTab = mother.ClickedVisitTab;
            ClickedProgressTab = mother.ClickedProgressTab;
            ClickedReferralsTab = mother.ClickedReferralsTab;
            ClickedContactTab = mother.ClickedContactTab;
            StatusInfo = mother.StatusInfo;
            User = mother.User;
            Age = mother.Age;
            InsertedDate = mother.InsertedDate;
            ExpectedDateOfDelivery = mother.ExpectedDateOfDelivery;
            WhatsAppNumber = mother.WhatsAppNumber;
            SiteAddress = mother.SiteAddress;
            HealthCareWorkerId = mother.HealthCareWorkerId;
            VisitInfo = new MotherVisitInfo(mother.NextVisitDate, mother.FirstVisitCompleted);
            LinkedCaregiverId = mother.LinkedCaregiverId;
            Synced = true;
            IsNew = false;
            EventRecord = eventRecord != null ? new MotherEventRecordInfo(eventRecord) : null;
        }

    }
    
    public class MotherVisitInfo
    {
        public DateTime? NextVisitDate { get; set; }
        public bool? FirstVisitCompleted { get; set; }
        public MotherVisitInfo(DateTime? nextVisitDate, bool? firstVisitCompleted)
        {
            NextVisitDate = nextVisitDate;
            FirstVisitCompleted = firstVisitCompleted;
        }
    }

    public class MotherEventRecordInfo
    {
        public Guid Id { get; set; }
        public string EventRecordTypeName { get; set; }
        public DateTime? InsertedDate { get; set; }

        public MotherEventRecordInfo(EventRecord eventRecord)
        {
            Id = eventRecord.Id;
            EventRecordTypeName = eventRecord.EventRecordType?.Name;
            InsertedDate = eventRecord.InsertedDate;
        }
    }
}

