using Azure.Identity;
using Azure.Security.KeyVault.Secrets;
using EcdLink.Api.CoreApi.Configuration;
using EcdLink.Api.CoreApi.GraphApi.Models;
using EcdLink.Api.CoreApi.Services.Interfaces;
using ECDLink.Core.Models;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.IO;
using System.Linq;
using System.Security.Claims;
using System.Security.Cryptography;

namespace EcdLink.Api.CoreApi.Services
{
    public class GrafanaJwtService : IGrafanaJwtService
    {
        public const string RoleClaim = "role";
        public const string NameClaim = "name";
        public const string ViewerRole = "Viewer";

        private readonly GrafanaJwtOptions _options;
        private readonly object _gate = new object();
        private SigningCredentials _credentials;
        private GrafanaJwtNotConfiguredException _notConfigured;

        public GrafanaJwtService(IOptions<GrafanaJwtOptions> options)
        {
            _options = options?.Value ?? new GrafanaJwtOptions();
        }

        public void EnsureLoaded()
        {
            lock (_gate)
            {
                if (_credentials != null)
                {
                    return;
                }

                if (_notConfigured != null)
                {
                    throw _notConfigured;
                }

                var pem = ResolvePem();
                if (pem == null)
                {
                    _notConfigured = new GrafanaJwtNotConfiguredException();
                    throw _notConfigured;
                }

                _credentials = CreateCredentials(pem);
            }
        }

        public GrafanaAuthToken CreateToken(ApplicationIdentityUser user)
        {
            if (user == null)
            {
                throw new ArgumentNullException(nameof(user));
            }

            EnsureLoaded();

            lock (_gate)
            {
                return WriteToken(user);
            }
        }

        private GrafanaAuthToken WriteToken(ApplicationIdentityUser user)
        {
            var now = DateTime.UtcNow;
            var lifetimeMinutes = _options.LifetimeMinutes > 0
                ? _options.LifetimeMinutes
                : GrafanaJwtOptions.DefaultLifetimeMinutes;
            var expires = now.AddMinutes(lifetimeMinutes);
            var issuer = string.IsNullOrWhiteSpace(_options.Issuer)
                ? GrafanaJwtOptions.DefaultIssuer
                : _options.Issuer.Trim();

            var claims = new List<Claim>
            {
                new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString("D")),
                new Claim(RoleClaim, ViewerRole),
                new Claim(JwtRegisteredClaimNames.Iat, EpochTime.GetIntDate(now).ToString(), ClaimValueTypes.Integer64)
            };

            if (!string.IsNullOrWhiteSpace(user.Email))
            {
                claims.Add(new Claim(JwtRegisteredClaimNames.Email, user.Email.Trim()));
            }

            var name = DisplayName(user);
            if (!string.IsNullOrWhiteSpace(name))
            {
                claims.Add(new Claim(NameClaim, name));
            }

            var jwt = new JwtSecurityToken(
                issuer: issuer,
                audience: null,
                claims: claims,
                notBefore: now,
                expires: expires,
                signingCredentials: _credentials);

            // key_file verification does not use a key id, and GF_AUTH_JWT_KEY_ID is not set.
            if (jwt.Header.ContainsKey(JwtHeaderParameterNames.Kid))
            {
                jwt.Header.Remove(JwtHeaderParameterNames.Kid);
            }

            var encoded = new JwtSecurityTokenHandler().WriteToken(jwt);
            return new GrafanaAuthToken
            {
                Token = encoded,
                ExpiresAt = new DateTime(jwt.ValidTo.Ticks, DateTimeKind.Utc)
            };
        }

        private string ResolvePem()
        {
            if (!string.IsNullOrWhiteSpace(_options.PrivateKey))
            {
                var pem = NormalizePem(_options.PrivateKey);
                if (pem.StartsWith("@Microsoft.KeyVault", StringComparison.OrdinalIgnoreCase))
                {
                    throw new InvalidOperationException("GrafanaJwt:PrivateKey is an unresolved Azure Key Vault reference.");
                }

                return pem;
            }

            if (!string.IsNullOrWhiteSpace(_options.PrivateKeyPath))
            {
                if (!File.Exists(_options.PrivateKeyPath))
                {
                    throw new InvalidOperationException("GrafanaJwt:PrivateKeyPath does not point at a readable file.");
                }

                return NormalizePem(File.ReadAllText(_options.PrivateKeyPath));
            }

            if (!string.IsNullOrWhiteSpace(_options.KeyVaultUri))
            {
                var client = new SecretClient(new Uri(_options.KeyVaultUri), new DefaultAzureCredential());
                var secret = client.GetSecret(GrafanaJwtOptions.KeyVaultSecretName);
                if (secret?.Value == null || string.IsNullOrWhiteSpace(secret.Value.Value))
                {
                    throw new InvalidOperationException("Key Vault secret grafana-jwt-private-key is empty.");
                }

                return NormalizePem(secret.Value.Value);
            }

            return null;
        }

        private static SigningCredentials CreateCredentials(string pem)
        {
            var rsa = RSA.Create();
            try
            {
                rsa.ImportFromPem(pem);
            }
            catch (Exception)
            {
                rsa.Dispose();
                throw new InvalidOperationException("Grafana JWT private key could not be parsed. Use a PKCS#8 or PKCS#1 PEM.");
            }

            var key = new RsaSecurityKey(rsa)
            {
                KeyId = null
            };
            return new SigningCredentials(key, SecurityAlgorithms.RsaSha256);
        }

        private static string NormalizePem(string pem)
        {
            pem = pem.Trim().Trim('"').TrimStart('\uFEFF');
            if (!pem.Contains('\n') && pem.Contains("\\n"))
            {
                pem = pem.Replace("\\r\\n", "\n").Replace("\\n", "\n");
            }

            return pem;
        }

        private static string DisplayName(ApplicationIdentityUser user)
        {
            if (!string.IsNullOrWhiteSpace(user.FullName))
            {
                return user.FullName.Trim();
            }

            var parts = new[] { user.FirstName, user.Surname }
                .Where(part => !string.IsNullOrWhiteSpace(part))
                .Select(part => part.Trim());
            var name = string.Join(" ", parts);
            return string.IsNullOrWhiteSpace(name) ? null : name;
        }
    }
}
