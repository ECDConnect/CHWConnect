using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.ContentManagement.Repositories;
using ECDLink.Core.Services.Interfaces;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using HotChocolate;
using HotChocolate.Types;
using System;
using System.Collections.Generic;
using System.Linq;

namespace EcdLink.Api.CoreApi.GraphApi.Queries.Portal
{
    [ExtendObjectType(OperationTypeNames.Query)]
    public class VisitVideosQueryExtension
    {
        [GraphQLType("[VisitVideos]!")]
        [Permission(PermissionGroups.GENERAL, GraphActionEnum.View)]
        public IEnumerable<object> GetVisitVideos(
           [Service] ContentManagementRepository contentRepo,
           [Service] ILocaleService<Language> localeService,
           string section,
           string locale,
           string title)
        {
            var language = localeService.GetLocale(locale);
            var natalData = new List<object>();  

            if (String.IsNullOrEmpty(title))
            {
                natalData = (List<object>)contentRepo.GetByValueKey("NatalVideo", "title", section, language.Id);
            } else
            {
                natalData = (List<object>)contentRepo.GetContentByTitleAndSection("NatalVideo", section, language.Id, title);

            }    

            if (natalData.Any())
            {
                var allContentValuePairs = new List<object>();
                foreach (var natalVideo in natalData)
                {
                    var more = (IDictionary<string, object>)natalVideo;
                    more.TryGetValue("title", out var titleValue);
                    more.TryGetValue("type", out var typeValue);
                    more.TryGetValue("video", out var video);
                    more.TryGetValue("id", out var id);
                    more.TryGetValue("availableLanguages", out var availableLanguages);

                    Dictionary<string, object> dataDict = new Dictionary<string, object>
                    {
                        { "id", Convert.ToString(id) },
                        { "visit", Convert.ToString(titleValue) },
                        { "section", Convert.ToString(section) },
                        { "type", Convert.ToString(typeValue) },
                        { "video", Convert.ToString(video)},
                        { "availableLanguages", Convert.ToString(availableLanguages) },
                    };
                    allContentValuePairs.Add(dataDict);
                }

                return allContentValuePairs;
            }

            return contentRepo.GetByValueKey("VisitVideos", "section", section, language.Id);
        }
    }
}
