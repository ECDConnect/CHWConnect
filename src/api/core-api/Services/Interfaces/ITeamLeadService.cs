using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect.Portal;
using System;

namespace EcdLink.Api.CoreApi.Services.Interfaces
{
    public interface ITeamLeadService
    {
        PortalUsersTLModel GetTeamLeadById(Guid teamLeadUserId);
        void RegisterTeamLead(Guid userId);
    }
}