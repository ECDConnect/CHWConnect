namespace EcdLink.Api.CoreApi.Configuration
{
    public class GrafanaJwtOptions
    {
        public const string SectionName = "GrafanaJwt";
        public const string DefaultIssuer = "ecdconnect-portal";
        public const string KeyVaultSecretName = "grafana-jwt-private-key";
        public const int DefaultLifetimeMinutes = 5;

        // PEM from an App Setting Key Vault reference, or empty when another source is used.
        // Never commit a private key.
        public string PrivateKey { get; set; }

        // Absolute path to a PEM file outside the repo. Used for local development.
        public string PrivateKeyPath { get; set; }

        // Vault URI. The secret name is grafana-jwt-private-key. Used when PrivateKey and PrivateKeyPath are empty.
        public string KeyVaultUri { get; set; }

        public string Issuer { get; set; } = DefaultIssuer;

        public int LifetimeMinutes { get; set; } = DefaultLifetimeMinutes;
    }
}
