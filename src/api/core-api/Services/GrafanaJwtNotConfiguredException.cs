using System;

namespace EcdLink.Api.CoreApi.Services
{
    public class GrafanaJwtNotConfiguredException : InvalidOperationException
    {
        public GrafanaJwtNotConfiguredException()
            : base("Grafana JWT signing is not configured. Set GrafanaJwt:PrivateKey, GrafanaJwt:PrivateKeyPath, or GrafanaJwt:KeyVaultUri.")
        {
        }
    }
}
