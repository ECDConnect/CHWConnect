using ECDLink.Tenancy.Enums;
using System;

namespace ECDLink.Tenancy.Model
{
    public class TenantModel
    {
        public TenantModel()
        {
        }

        public TenantModel(TenantInternalModel model)
        {
            Id = model.Id;
            SiteAddress = model.SiteAddress;
            AdminSiteAddress = model.AdminSiteAddress;
            ApplicationName = model.ApplicationName;
            OrganisationName = model.OrganisationName;
            TenantType = model.TenantType;
            ThemePath = model.ThemePath;
            MoodleUrl = model.MoodleUrl;
            BlobStorageAddress = model.BlobStorageAddress;
        }

        public Guid Id { get; set; }
        public string SiteAddress { get; set; }
        public string AdminSiteAddress { get; set; }
        public string ApplicationName { get; set; }
        public string OrganisationName { get; set; }
        public TenantType TenantType { get; set; } = TenantType.WhiteLabel;
        public string ThemePath { get; set; }
        public string MoodleUrl { get; set; }
        public string BlobStorageAddress { get; set; }
    }

    public class TenantModelAPI
    {
        public TenantModelAPI()
        {
        }

        public TenantModelAPI(TenantModel model)
        {
            Id = model.Id;
            SiteAddress = model.SiteAddress;
            AdminSiteAddress = model.AdminSiteAddress;
            ApplicationName = model.ApplicationName;
            OrganisationName = model.OrganisationName;
            ThemePath = model.ThemePath;
            MoodleUrl = model.MoodleUrl;
            switch (model.TenantType)
            {
                case Enums.TenantType.Host: TenantType = "HOST"; break;
                default: TenantType = "CHW_CONNECT"; break;
            }
        }

        public Guid Id { get; set; }
        public string SiteAddress { get; set; }
        public string AdminSiteAddress { get; set; }
        public string ApplicationName { get; set; }
        public string OrganisationName { get; set; }
        public string TenantType { get; set; }
        public string ThemePath { get; set; }
        public string MoodleUrl { get; set; }
    }
}
