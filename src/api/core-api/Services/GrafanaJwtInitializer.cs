using EcdLink.Api.CoreApi.Services.Interfaces;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using System.Threading;
using System.Threading.Tasks;

namespace EcdLink.Api.CoreApi.Services
{
    public class GrafanaJwtInitializer : IHostedService
    {
        private readonly IGrafanaJwtService _grafanaJwtService;
        private readonly ILogger<GrafanaJwtInitializer> _logger;

        public GrafanaJwtInitializer(IGrafanaJwtService grafanaJwtService, ILogger<GrafanaJwtInitializer> logger)
        {
            _grafanaJwtService = grafanaJwtService;
            _logger = logger;
        }

        public Task StartAsync(CancellationToken cancellationToken)
        {
            try
            {
                _grafanaJwtService.EnsureLoaded();
            }
            catch (GrafanaJwtNotConfiguredException ex)
            {
                _logger.LogWarning(ex.Message);
            }
            catch (System.Exception ex)
            {
                _logger.LogError(ex, "Grafana JWT private key could not be loaded. grafanaAuthToken will fail until it is fixed.");
            }

            return Task.CompletedTask;
        }

        public Task StopAsync(CancellationToken cancellationToken)
        {
            return Task.CompletedTask;
        }
    }
}
