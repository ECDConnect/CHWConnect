using ECDLink.ContentManagement.Repositories;
using ECDLink.Core.Services.Interfaces;
using ECDLink.DataAccessLayer.Entities;
using HotChocolate;
using HotChocolate.Types;
using System.Collections.Generic;

namespace EcdLink.Api.CoreApi.GraphApi.Queries
{
    [ExtendObjectType(OperationTypeNames.Query)]
    public class OpenConsentQueryExtension
    {
        [GraphQLType("[Consent]!")]
        // [Permission(PermissionGroups.GENERAL, GraphActionEnum.View)]
        // Remove permission for registration of user - no token
        public IEnumerable<object> GetOpenConsent(
            [Service] ContentManagementRepository contentRepo,
            [Service] ILocaleService<Language> localeService,
            string type,
            string locale)
        {
            var language = localeService.GetLocale(locale);

            var content = contentRepo.GetByValueKey("Consent", "name", type, language.Id);

            return content;
        }
    }
}
