using EcdLink.Api.CoreApi.GraphApi.Models;
using ECDLink.Core.Models;

namespace EcdLink.Api.CoreApi.Services.Interfaces
{
    public interface IGrafanaJwtService
    {
        void EnsureLoaded();

        GrafanaAuthToken CreateToken(ApplicationIdentityUser user);
    }
}
