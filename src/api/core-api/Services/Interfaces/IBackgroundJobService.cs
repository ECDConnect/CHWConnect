using System;
using System.Collections.Generic;
using ECDLink.Core.Models;

namespace EcdLink.Api.CoreApi.Services.Interfaces
{
    public interface IBackgroundJobService
    {
        bool CreateBackgroundJobGenerateGGStats(ApplicationIdentityUser user, DateTime startDate, DateTime endDate, String sheetSearch, String browserTimeZone, List<string> clinicSearch = null, List<Guid> provinceSearch = null, List<Guid> districtSearch = null, List<Guid> subDistrictSearch = null);
    }
}