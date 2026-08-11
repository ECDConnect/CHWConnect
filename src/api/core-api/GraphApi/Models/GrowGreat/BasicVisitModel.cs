using System;
using System.Collections.Generic;
using ECDLink.DataAccessLayer.Entities.Visits;

namespace EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect
{
    public class BasicVisitModel
    {
        public Guid Id { get; set; }
        public DateTime? DueDate { get; set; }
        public DateTime PlannedVisitDate { get; set; }
        public DateTime? ActualVisitDate { get; set; }
        public bool Attended { get; set; }
        public bool IsCancelled { get; set; }
        public DateTime? StartedDate { get; set; }
        public string Risk { get; set; }
        public string Comment { get; set; }
        public DateTime? OrderDate { get; set; }
        public Guid? EventId { get; set; }
        public BasicVisitTypeModel VisitType { get; set; }
        public DateTime InsertedDate { get; set; }
        public Guid? ClientId {get; set;}
        public bool Synced { get; set; }
        public List<BasicVisitDataModel> VisitAnswers{get; set;}
    }

    public class BasicVisitTypeModel
    {
        public Guid Id { get; set; }
        public string Description { get; set; }
        public string Name { get; set; }
        public string NormalizedName { get; set; }
        public int Order { get; set; }
    }

    public class BasicVisitDataModel
    {
        public Guid Id { get; set; }
        public Guid VisitId { get; set; }
        public string VisitName { get; set; }
        public string VisitSection { get; set; }
        public string Question { get; set; }
        public string QuestionAnswer { get; set; }
        public bool Synced { get; set; }
        public DateTime InsertedDate {get; set;}

        public BasicVisitDataModel(VisitData record)
        {
            Id = record.Id;
            VisitId = record.VisitId;
            VisitName = record.VisitName;
            VisitSection = record.VisitSection;
            Question = record.Question;
            QuestionAnswer = record.QuestionAnswer;
            Synced = true;
            InsertedDate = record.InsertedDate;
        }

    }
}
