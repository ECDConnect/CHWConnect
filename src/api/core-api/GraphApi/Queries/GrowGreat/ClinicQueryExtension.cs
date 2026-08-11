using EcdLink.Api.CoreApi.GraphApi.Models;
using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect;
using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect.Portal;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.Api.CoreApi.Services.Interfaces;
using ECDLink.Core.Services.Interfaces;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.DataAccessLayer.Entities.PointsEngine;
using ECDLink.DataAccessLayer.Entities.Clinics;
using ECDLink.DataAccessLayer.Managers;
using ECDLink.DataAccessLayer.Repositories.Factories;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using ECDLink.Security.Extensions;
using HotChocolate;
using HotChocolate.Types;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;

namespace EcdLink.Api.CoreApi.GraphApi.Queries.CHWConnect
{
    [ExtendObjectType(OperationTypeNames.Query)]
    public class ClinicQueryExtension
    {

        [Permission(PermissionGroups.CLINIC, GraphActionEnum.View)]
        public List<Clinic> GetAllPortalClinics(
            [Service] IHttpContextAccessor contextAccessor,
            ApplicationUserManager userManager,
            IGenericRepositoryFactory repoFactory,
            List<Guid> subDistrictIds = null,
            List<Guid> provinceIds = null)
        {
            var user = contextAccessor.HttpContext.GetUser();

            // Check if team lead or admin
            var currentUser = userManager.FindByIdAsync(user.Id).Result;
            var isUserAdmin = userManager.IsInRoleAsync(currentUser, Roles.ADMINISTRATOR).Result;
            var isSuperAdmin = userManager.IsInRoleAsync(currentUser, Roles.SUPER_ADMINISTRATOR).Result;

            var clinicRepo = repoFactory.CreateRepository<Clinic>(userContext: user.Id);
            var results = new List<Clinic>();

            if (provinceIds == null) {
                provinceIds = new List<Guid>();
            }

            if (subDistrictIds == null) {
                subDistrictIds = new List<Guid>();
            }

            if (subDistrictIds.Count() == 0 && provinceIds.Count() == 0)
            {
                results = clinicRepo.GetAll()
                                    .Where(x => 
                                        x.IsActive
                                        && (isUserAdmin || isSuperAdmin || x.TeamLeads.Any(y => y.TeamLead.UserId == user.Id && y.IsActive)))
                                    .Include(x => x.TeamLeads.Where(x => x.IsActive))
                                    .Include(x => x.SiteAddress)
                                    .Include(x => x.SubDistrict)
                                    .Include(x => x.HealthCareWorkers.Where(x => x.IsActive))
                                    .Include(x => x.Leagues.Where(x => x.IsActive))
                                    .ToList();
            } 
            else if (subDistrictIds.Count() != 0 && provinceIds.Count() == 0)
            {
                results = clinicRepo.GetAll()
                                    .Where(x => 
                                        x.IsActive
                                        && x.SubDistrictId.HasValue
                                        && subDistrictIds.Contains((Guid)x.SubDistrictId)
                                        && (isUserAdmin || isSuperAdmin || x.TeamLeads.Any(y => y.TeamLead.UserId == user.Id && y.IsActive)))
                                    .Include(x => x.TeamLeads.Where(x => x.IsActive))
                                    .Include(x => x.SiteAddress)
                                    .Include(x => x.SubDistrict)
                                    .Include(x => x.HealthCareWorkers.Where(x => x.IsActive))
                                    .Include(x => x.Leagues.Where(x => x.IsActive))
                                    .ToList();
            }
            else if (subDistrictIds.Count() == 0 && provinceIds.Count() != 0)
            {
                results = clinicRepo.GetAll()
                                    .Where(x => 
                                        x.IsActive
                                        && x.SubDistrictId.HasValue
                                        && provinceIds.Contains(x.SubDistrict.District.ProvinceId)
                                        && (isUserAdmin || isSuperAdmin || x.TeamLeads.Any(y => y.TeamLead.UserId == user.Id && y.IsActive)))
                                    .Include(x => x.TeamLeads.Where(x => x.IsActive))
                                    .Include(x => x.SiteAddress)
                                    .Include(x => x.SubDistrict)
                                    .Include(x => x.HealthCareWorkers.Where(x => x.IsActive))
                                    .Include(x => x.Leagues.Where(x => x.IsActive))
                                    .ToList();
            }
            else if (subDistrictIds.Count() != 0 && provinceIds.Count() != 0) 
            {
                results = clinicRepo.GetAll()
                                    .Where(x => 
                                        x.IsActive
                                        && x.SubDistrictId.HasValue
                                        && subDistrictIds.Contains((Guid)x.SubDistrictId)
                                        && provinceIds.Contains(x.SubDistrict.District.ProvinceId)
                                        && (isUserAdmin || isSuperAdmin || x.TeamLeads.Any(y => y.TeamLead.UserId == user.Id && y.IsActive)))
                                    .Include(x => x.TeamLeads.Where(x => x.IsActive))
                                    .Include(x => x.SiteAddress)
                                    .Include(x => x.SubDistrict)
                                    .Include(x => x.HealthCareWorkers.Where(x => x.IsActive))
                                    .Include(x => x.Leagues.Where(x => x.IsActive))
                                    .ToList();
            }

            return results;
        }

        [Permission(PermissionGroups.CLINIC, GraphActionEnum.View)]
        public ClinicReportModel GetClinicPointsData([Service] IClinicService clinicService, Guid clinicId)
        {
            return clinicService.GetClinicPointsData(clinicId);
        }

        [Permission(PermissionGroups.CLINIC, GraphActionEnum.View)]
        public ClinicVisitReportModel GetClinicVisitReportData([Service] IClinicService clinicService, Guid clinicId, DateTime startDate, DateTime endDate)
        {
            return clinicService.GetClinicVisitReportData(clinicId, startDate, endDate);
        }

        [Permission(PermissionGroups.CLINIC, GraphActionEnum.View)]
        public ClinicModel GetClinicById(
            [Service] IHttpContextAccessor contextAccessor,
            [Service] IPointsEngineService pointsEngineService,
            IGenericRepositoryFactory repoFactory,
            Guid clinicId)
        {
            var uId = contextAccessor.HttpContext.GetUser().Id;
            var clinicRepo = repoFactory.CreateRepository<Clinic>(userContext: uId);
            var pointsLibraryRepo = repoFactory.CreateRepository<PointsLibrary>(userContext: uId);

            var clinic = clinicRepo.GetAll()
                .Where(x => x.Id == clinicId)
                .Include(x => x.TeamLeads.Where(p => p.IsActive))
                .Include(x => x.SiteAddress)
                .Include(x => x.HealthCareWorkers.Where(h => h.IsActive))
                .Include(x => x.Leagues.Where(x => x.IsActive && x.League.IsActive).OrderByDescending(x => x.League.StartDate))
                .FirstOrDefault();

            var clinicPoints = pointsEngineService.GetPointsDetailsForClinic(clinicId);

            return new ClinicModel(clinic, clinicPoints);
        }

        [Permission(PermissionGroups.CLINIC, GraphActionEnum.View)]
        public List<CaregiverBaseModel> GetAvailableCaregiversForBreastFeedingClub(
            [Service] IClinicService clinicService,
            Guid clinicId)
        {
            var caregivers = clinicService.GetAvailableCaregiversForBreastFeedingClub(clinicId);

            return caregivers.Select(x => new CaregiverBaseModel(x)).ToList();
        }

        [Permission(PermissionGroups.CLINIC, GraphActionEnum.View)]
        public List<BreastFeedingClubModel> GetBreastFeedingClubs(
            [Service] IClinicService clinicService,
            Guid clinicId)
        {
            var breastFeedingClubs = clinicService.GetBreastFeedingClubs(clinicId);

            return breastFeedingClubs.Select(x => new BreastFeedingClubModel(x)).ToList();
        }

        [Permission(PermissionGroups.CLINIC, GraphActionEnum.View)]
        public List<Clinic> GetClinicsForFilter([Service] IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory,
            List<Guid> provinceIds =null,
            List<Guid> districtIds = null,
            List<Guid> subDistrictIds = null)
        {
            var uId = contextAccessor.HttpContext.GetUser().Id;
            var clinicRepo = repoFactory.CreateRepository<Clinic>(userContext: uId);
            var allClinics = clinicRepo.GetAll().Where(x => x.IsActive && x.HealthCareWorkers.Count != 0).OrderBy(x => x.Name).ToList();

            var filteredClinics = new List<Clinic>();

            if (provinceIds != null && provinceIds.Any()) {
                filteredClinics.AddRange(allClinics.Where(x => provinceIds.Contains(x.SubDistrict.District.ProvinceId)).ToList());
            }
            if (districtIds != null && districtIds.Any())
            {
                filteredClinics.AddRange(allClinics.Where(x => districtIds.Contains(x.SubDistrict.DistrictId)).ToList());
            }
            if (subDistrictIds != null && subDistrictIds.Any())
            {
                filteredClinics.AddRange(allClinics.Where(x => subDistrictIds.Contains((Guid)x.SubDistrictId)).ToList());
            }

            if (provinceIds.Any() || districtIds.Any() || subDistrictIds.Any())
            {
                return filteredClinics;
            }
            return allClinics;
        }
    }
}
