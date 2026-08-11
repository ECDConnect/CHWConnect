using System;

namespace EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect.Input
{
    public class AddHealthCareWorkerInputModel
    {
        public Guid ClinicId { get; set; }
        public Guid UserId { get; set; }
    }
}
