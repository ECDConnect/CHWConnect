using ECDLink.DataAccessLayer.Entities.Visits;
using System;
using System.Collections.Generic;

namespace EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect
{
    public class VisitModel
    {
        public DateTime PlannedVisitDate { get; set; }
        public DateTime ActualVisitDate { get; set; }
        public DateTime? DueDate { get; set; }
        public Guid? VisitTypeId { get; set; }
        public VisitType VisitType { get; set; }
        public Guid? MotherId { get; set; }
        public MotherModel Mother { get; set; }
        public Guid? InfantId { get; set; }
        public InfantModel Infant { get; set; }
        public string Risk { get; set; }  // high or normal
        public string Comment { get; set; }
        public bool Attended { get; set; }
        public bool? isSupportCall { get; set; }
        public Guid? LinkedVisitId { get; set; }
        public Guid? EventId { get; set; }
    }

    public class UpdateVisitPlannedVisitDateModel
    {
        public Guid VisitId { get; set; }
        public DateTime PlannedVisitDate { get; set; }
        public Guid EventId { get; set; }
    }

    public class MotherChildVisitModel
    {
        public Guid Id { get; set; }
        public DateTime PlannedVisitDate { get; set; }
        public DateTime DueDate { get; set; }
        public Guid VisitTypeId { get; set; }
        public Guid ClientId { get; set; }
        public DateTime InsertedDate { get; set; }
    }

    public class VisitSyncModel
    {
        public Guid Id { get; set; }
        public string DueDate { get; set; }
        public string ActualVisitDate { get; set; }
        public string OrderDate {get; set;}
        public string Risk {get; set;}
        public bool Attended { get; set; }
        public bool IsCancelled { get; set; }
        public string StartedDate { get; set; }
        public string PlannedVisitDate { get; set; }
        public string Comment { get; set; }
        public string ClientId { get; set; }    
        public string LinkedVisitId { get; set; }
        public string VisitTypeId { get; set; }
        public string EventId { get; set; }
        public string InsertedDate { get; set; }
        public VisitTypeSyncModel VisitType { get; set; }
        public List<VisitAnswersSyncModel> VisitAnswers { get; set; }
        public bool? Synced { get; set; }
    
    }

    public class VisitTypeSyncModel
    {
        public string Id { get; set; }
        public string NormalizedName { get; set; }
        public string Description { get; set; }
        public string Name { get; set; }
        public string Type { get; set; }
        public int Order { get; set; }
    }

    public class VisitAnswersSyncModel
    {
        public Guid Id { get; set; }
        public Guid VisitId { get; set; }
        public string VisitName { get; set; }
        public string VisitSection { get; set; }
        public string Question { get; set; }
        public string QuestionAnswer { get; set; }
        public bool? Synced { get; set; }
        public string InsertedDate {get; set;}
    }
}

