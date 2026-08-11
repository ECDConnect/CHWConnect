using ECDLink.PostgresTenancy.Entities;
using ECDLink.PostgresTenancy.Repository;
using ECDLink.Tenancy.Model;
using HotChocolate;
using System;
using System.Collections.Generic;
using System.Linq;

namespace ECDLink.PostgresTenancy.Services
{
    public class TenantService
    {
        private readonly ITenancyRepository<TenantEntity> _repository;

        public TenantService(ITenancyRepository<TenantEntity> repository)
        {
            _repository = repository;
        }

        private IEnumerable<TenantInternalModel> GetAllTenants(Guid? tenantId, string siteAddress, bool includeModules = true)
        {
            List<TenantEntity> tenants = null;

            var tenantQuery = _repository.GetAll();
            if (tenantId.HasValue)
            {
                tenantQuery = tenantQuery.Where(x => x.Id == tenantId.Value);
                if (!string.IsNullOrEmpty(siteAddress)) tenantQuery = tenantQuery.Where(x => x.SiteAddress == siteAddress || x.TestSiteAddress == siteAddress || x.AdminSiteAddress == siteAddress || x.AdminTestSiteAddress == siteAddress);
                tenants = tenantQuery.ToList();
            }
            else if (!string.IsNullOrEmpty(siteAddress))
            {
                tenantQuery = tenantQuery.Where(x => x.SiteAddress == siteAddress || x.TestSiteAddress == siteAddress || x.AdminSiteAddress == siteAddress || x.AdminTestSiteAddress == siteAddress);
                tenants = tenantQuery.ToList();
            }
            else if (siteAddress == null)
            {
                tenants = tenantQuery.ToList();
            }

            var results = new List<TenantInternalModel>();
            foreach (var dbTenant in tenants)
            {
                var tenant = Cast(dbTenant);
                results.Add(tenant);
            }

            return results;
        }

        public IEnumerable<TenantInternalModel> GetAllTenants(bool includeModules = true)
        {
            return GetAllTenants(null, null, includeModules);
        }

        public IEnumerable<TenantInternalModel> GetTenantById(Guid tenantId, string siteAddress = null, bool includeModules = true)
        {
            return GetAllTenants(tenantId, siteAddress, includeModules);
        }

        public IEnumerable<TenantInternalModel> GetTenantBySiteAddress(string siteAddress, bool includeModules = true)
        {
            return GetAllTenants(null, siteAddress, includeModules);
        }

        public TenantInternalModel UpdateTenantInfo(Guid? tenantId, TenantInfoInputModel input)
        {
            var result = new TenantInternalModel();
            var tenantsToUpdate = _repository.GetAll().Where(t => t.Id == tenantId).ToList();

            if (tenantsToUpdate != null && tenantsToUpdate.Count() > 0)
            {
                foreach (var tenantToUpdate in tenantsToUpdate)
                {
                    tenantToUpdate.OrganisationName = string.IsNullOrEmpty(input.OrganisationName) ? tenantToUpdate.OrganisationName : input.OrganisationName;
                    tenantToUpdate.ApplicationName = string.IsNullOrEmpty(input.ApplicationName) ? tenantToUpdate.ApplicationName : input.ApplicationName;

                    result = Cast(_repository.Update(tenantToUpdate));
                }
            }
            return result;
        }

        public TenantInternalModel UpdateTenantThemePath(Guid? tenantId, string themePath)
        {
            var tenantToUpdate = _repository.GetAll().Where(t => t.Id == tenantId).FirstOrDefault();
            tenantToUpdate.ThemePath = themePath;
            return Cast(_repository.Update(tenantToUpdate));
        }

        public bool ValidateNewTenantName(string applicationName)
        {
            var tenant = _repository.GetAll().Where(t => t.SiteAddress.StartsWith(applicationName)).FirstOrDefault();
            return tenant == null ? true : false;
        }

        private static TenantInternalModel Cast(TenantEntity tenantEntity)
        {
            return new TenantInternalModel
            {
                Id = tenantEntity.Id,
                OrganisationName = tenantEntity.OrganisationName,
                ApplicationName = tenantEntity.ApplicationName,
                SiteAddress = tenantEntity.SiteAddress,
                AdminSiteAddress = tenantEntity.AdminSiteAddress,
                TenantType = tenantEntity.TenantTypeId,
                ThemePath = tenantEntity.ThemePath,
                TestSiteAddress = tenantEntity.TestSiteAddress,
                AdminTestSiteAddress = tenantEntity.AdminTestSiteAddress,
                MoodleUrl = tenantEntity.MoodleUrl,
                MoodleConfig = tenantEntity.MoodleConfig,
                BlobStorageAddress = tenantEntity.BlobStorageAddress
            };
        }
    }
}
