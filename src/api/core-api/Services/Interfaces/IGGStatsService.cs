using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect;
using System;
using System.Collections.Generic;
using System.Linq;

namespace EcdLink.Api.CoreApi.Services.Interfaces
{
    public interface IGGStatsService
    {
        List<List<string>> GetClientCaseSummary(IQueryable<GGHealthCareWorker> healthCareWorkers, DateTime startDate, DateTime endDate, string quarterText);
        List<List<string>> GetMaternalHealthSummary(IQueryable<GGHealthCareWorker> healthCareWorkers, DateTime startDate, DateTime endDate, string quarterText);
        List<List<string>> GetChildHealthSummary(IQueryable<GGHealthCareWorker> healthCareWorkers, DateTime startDate, DateTime endDate, string quarterText);
        List<List<string>> GetReferralSummary(IQueryable<GGHealthCareWorker> healthCareWorkers, DateTime startDate, DateTime endDate, string quarterText);
        List<List<string>> GetOtherSummary(IQueryable<GGHealthCareWorker> healthCareWorkers, DateTime startDate, DateTime endDate, string quarterText);
        Dictionary<string, List<List<string>>> GenerateGGStats(Guid userId, DateTime startDate, DateTime endDate, String sheetSearch, List<string> clinicSearch = null, List<Guid> provinceSearch = null, List<Guid> districtSearch = null, List<Guid> subDistrictSearch = null);
    }
}