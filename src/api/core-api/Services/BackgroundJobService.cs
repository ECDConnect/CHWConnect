using System;
using System.Collections.Generic;
using Hangfire;
using Microsoft.Extensions.Logging;

using ECDLink.Tenancy.Context;
using EcdLink.Api.CoreApi.Services.Interfaces;
using ECDLink.Core.Services.Interfaces;
using System.Threading.Tasks;
using ECDLink.Abstractrions.Services;
using ECDLink.Abstractrions.Enums;
using Microsoft.Extensions.DependencyInjection;
using ECDLink.Tenancy.Services;
using ECDLink.DataAccessLayer.Managers;
using ECDLink.Core.Models;
using ECDLink.Abstractrions.Constants;
using ECDLink.DataAccessLayer.Entities.Notifications;

namespace ECDLink.BackgroundJobs.Services
{
    public class BackgroundJobService : IBackgroundJobService
    {
        private readonly IServiceProvider _services;
        private readonly IFileService _fileService;
        private readonly IFileGenerationService _fileGenerationService;
        private readonly ITenantService _tenantService;
        private readonly ILogger<BackgroundJobService> _logger;

        public BackgroundJobService(ILogger<BackgroundJobService> logger, IServiceProvider services, IFileService fileService, IFileGenerationService fileGenerationService, ITenantService tenantService)
        {
            _logger = logger;
            _services = services;
            _fileService = fileService;
            _fileGenerationService = fileGenerationService;
            _tenantService = tenantService;
        }

        public bool CreateBackgroundJobGenerateGGStats(ApplicationIdentityUser user, DateTime startDate, DateTime endDate, String sheetSearch, String browserTimeZone, List<string> clinicSearch = null, List<Guid> provinceSearch = null, List<Guid> districtSearch = null, List<Guid> subDistrictSearch = null)
        {
            try
            {
                var tenant = TenantExecutionContext.Tenant;

                // Create a Hangfire job
                string jobId = BackgroundJob.Enqueue(() => GenerateGGStats(tenant.Id, user.Id, startDate, endDate, sheetSearch, browserTimeZone, clinicSearch, provinceSearch, districtSearch, subDistrictSearch));
                if (jobId == null)
                {
                    _logger.LogError("[CreateBackgroundJobGenerateGGStats] - Failed to create background job");
                    return false;
                }

                // Log the GenerateGGStats Information
                _logger.LogInformation($"[CreateBackgroundJobGenerateGGStats] - [ENQUEUED] - [JOB ID: {jobId}]");
                return true;
            }
            catch (Exception ex)
            {
                //log exception to console
                _logger.LogError(ex.ToString());
                return false;
            }
        }

        public async Task GenerateGGStats(Guid tenantId, Guid userId, DateTime startDate, DateTime endDate, String sheetSearch, String browserTimeZone, List<string> clinicSearch = null, List<Guid> provinceSearch = null, List<Guid> districtSearch = null, List<Guid> subDistrictSearch = null)
        {
            try
            {
                // Set the tenant context for background jobs
                var tenant = _tenantService.GetTenantByKey(tenantId.ToString());
                TenantExecutionContext.SetTenant(tenant);
                
                // Get the required services, dependency injection cannot be used until tenant context is set
                var gGStatsService = _services.GetRequiredService<IGGStatsService>();
                var userManager = _services.GetRequiredService<ApplicationUserManager>();
                var notificationService = _services.GetRequiredService<INotificationService>();

                // Log the GenerateGGStats Information
                _logger.LogInformation($"[GenerateGGStats] - [STARTED] - [USER: {userId}] - [TENANT: {tenantId}] - [START DATE: {startDate}] - [END DATE: {endDate}]");

                // Generate the GGStats report
                var result = gGStatsService.GenerateGGStats(userId, startDate, endDate, sheetSearch, clinicSearch, provinceSearch, districtSearch, subDistrictSearch);

                var fileName = $"GGC_Monthly_Stats_Report_" + startDate.Date.ToString("dd-MM-yyyy") + " to " + endDate.Date.ToString("dd-MM-yyyy") + "_" + sheetSearch.Replace(" ", "_") + ".xlsx";
                var excelExport = await _fileGenerationService.DictionaryToExcelTemplate(result, fileName);
                var uploadedDocument = await _fileService.UploadBase64StringFileAsync(excelExport.Base64File, fileName, FileTypeEnum.Reports);

                var user = await userManager.FindByIdAsync(userId.ToString());

                DateTime localTime = DateTime.Now;
                var locationTime = localTime;
                if (browserTimeZone != null ) {
                    TimeZoneInfo locationTimeZone = TimeZoneInfo.FindSystemTimeZoneById(browserTimeZone);
                    locationTime = TimeZoneInfo.ConvertTime(localTime, TimeZoneInfo.Local, locationTimeZone);
                }

                List<TagsReplacements> replacements = new List<TagsReplacements>(){
                    new TagsReplacements()
                    {
                        FindValue = "StatsReportLink",
                        ReplacementValue = uploadedDocument.Url
                    },
                    new TagsReplacements()
                    {
                        FindValue = "StatsReportFileName",
                        ReplacementValue = fileName
                    },
                    new TagsReplacements()
                    {
                        FindValue = "ReportName",
                        ReplacementValue = sheetSearch
                    },
                    new TagsReplacements()
                    {
                        FindValue = "ReportDate",
                        ReplacementValue = locationTime.ToString("MM/dd/yyyy HH:mm")
                    }
                };
                // Generate notification
                await notificationService.SendNotificationAsync(null, TemplateTypeConstants.DownloadGGStatsFile, DateTime.Now, user, "", MessageStatusConstants.Blue, replacements);

                // Log the GenerateGGStats Information
                _logger.LogInformation($"[GenerateGGStats] - [COMPLETED] - [USER: {userId}] - [TENANT: {tenantId}] - [START DATE: {startDate}] - [END DATE: {endDate}] - [FILE NAME: {fileName}] - [FILE URL: {uploadedDocument.Url}]");
            }
            catch (Exception ex)
            {
                //log exception to console
                _logger.LogError(ex.ToString());
            }
        }
    }
}