using System.IdentityModel.Tokens.Jwt;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using EcdLink.Api.CoreApi.Configuration;
using EcdLink.Api.CoreApi.Services;
using ECDLink.Core.Models;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using Xunit;

namespace EcdLink.Api.CoreApi.Tests
{
    public class GrafanaJwtServiceTests
    {
        [Fact]
        public void CreateToken_Pkcs8Pem_IssuesFiveMinuteViewerToken()
        {
            using var rsa = RSA.Create(2048);
            var service = CreateService(rsa.ExportPkcs8PrivateKeyPem());
            var user = UserWithClaims();

            var issued = service.CreateToken(user);

            AssertToken(issued, user, rsa, expectEmail: true, expectName: true);
        }

        [Fact]
        public void CreateToken_Pkcs1Pem_ParsesAndSigns()
        {
            using var rsa = RSA.Create(2048);
            var service = CreateService(rsa.ExportRSAPrivateKeyPem());
            var user = UserWithClaims();

            var issued = service.CreateToken(user);

            AssertToken(issued, user, rsa, expectEmail: true, expectName: true);
        }

        [Fact]
        public void CreateToken_EscapedNewlines_ParsesWithoutReadingAFile()
        {
            using var rsa = RSA.Create(2048);
            var pem = rsa.ExportPkcs8PrivateKeyPem().Replace("\r\n", "\\n").Replace("\n", "\\n");
            var service = CreateService(pem);
            var user = UserWithClaims();

            var issued = service.CreateToken(user);

            AssertToken(issued, user, rsa, expectEmail: true, expectName: true);
        }

        [Fact]
        public void CreateToken_OmitsEmailAndNameWhenEmpty()
        {
            using var rsa = RSA.Create(2048);
            var service = CreateService(rsa.ExportPkcs8PrivateKeyPem());
            var user = new ApplicationIdentityUser
            {
                Email = "   ",
                FullName = " ",
                FirstName = null,
                Surname = ""
            };

            var issued = service.CreateToken(user);
            using var payload = Payload(issued.Token);

            Assert.False(payload.RootElement.TryGetProperty("email", out _));
            Assert.False(payload.RootElement.TryGetProperty("name", out _));
            Assert.Equal(user.Id.ToString("D"), payload.RootElement.GetProperty("sub").GetString());
        }

        [Fact]
        public void CreateToken_UsesFirstNameAndSurnameWhenFullNameIsEmpty()
        {
            using var rsa = RSA.Create(2048);
            var service = CreateService(rsa.ExportPkcs8PrivateKeyPem());
            var user = new ApplicationIdentityUser
            {
                Email = "ada@example.com",
                FullName = null,
                FirstName = " Ada ",
                Surname = " Lovelace "
            };

            var issued = service.CreateToken(user);
            using var payload = Payload(issued.Token);

            Assert.Equal("Ada Lovelace", payload.RootElement.GetProperty("name").GetString());
            Assert.Equal("ada@example.com", payload.RootElement.GetProperty("email").GetString());
        }

        [Fact]
        public void EnsureLoaded_CachesNotConfigured_AndRetriesOtherLoadFailures()
        {
            var options = new GrafanaJwtOptions();
            var service = new GrafanaJwtService(Options.Create(options));

            var first = Assert.Throws<GrafanaJwtNotConfiguredException>(() => service.EnsureLoaded());
            options.PrivateKey = NewPem();
            var second = Assert.Throws<GrafanaJwtNotConfiguredException>(() => service.EnsureLoaded());
            Assert.Same(first, second);

            options = new GrafanaJwtOptions
            {
                PrivateKeyPath = Path.Combine(Path.GetTempPath(), "ec3871-missing-" + Guid.NewGuid().ToString("N"))
            };
            service = new GrafanaJwtService(Options.Create(options));
            Assert.Throws<InvalidOperationException>(() => service.EnsureLoaded());

            using var rsa = RSA.Create(2048);
            options.PrivateKeyPath = null;
            options.PrivateKey = rsa.ExportPkcs8PrivateKeyPem();
            var user = UserWithClaims();
            AssertToken(service.CreateToken(user), user, rsa, expectEmail: true, expectName: true);

            options.PrivateKey = "@Microsoft.KeyVault(SecretUri=https://example.vault.azure.net/secrets/grafana-jwt-private-key)";
            AssertToken(service.CreateToken(user), user, rsa, expectEmail: true, expectName: true);
        }

        [Fact]
        public void EnsureLoaded_DoesNotCacheABadKey_SoALaterPemCanLoad()
        {
            var options = new GrafanaJwtOptions
            {
                PrivateKey = "@Microsoft.KeyVault(SecretUri=https://example.vault.azure.net/secrets/grafana-jwt-private-key)"
            };
            var service = new GrafanaJwtService(Options.Create(options));
            var failed = Assert.Throws<InvalidOperationException>(() => service.EnsureLoaded());
            Assert.Contains("unresolved", failed.Message, StringComparison.OrdinalIgnoreCase);

            using var rsa = RSA.Create(2048);
            options.PrivateKey = rsa.ExportPkcs8PrivateKeyPem();
            var user = UserWithClaims();
            AssertToken(service.CreateToken(user), user, rsa, expectEmail: true, expectName: true);
        }

        private static GrafanaJwtService CreateService(string pem)
        {
            var options = new GrafanaJwtOptions
            {
                PrivateKey = pem,
                Issuer = GrafanaJwtOptions.DefaultIssuer,
                LifetimeMinutes = GrafanaJwtOptions.DefaultLifetimeMinutes
            };
            return new GrafanaJwtService(Options.Create(options));
        }

        private static ApplicationIdentityUser UserWithClaims()
        {
            return new ApplicationIdentityUser
            {
                Email = "team.lead@example.com",
                FullName = "Team Lead"
            };
        }

        private static string NewPem()
        {
            using var rsa = RSA.Create(2048);
            return rsa.ExportPkcs8PrivateKeyPem();
        }

        private static void AssertToken(
            GraphApi.Models.GrafanaAuthToken issued,
            ApplicationIdentityUser user,
            RSA rsa,
            bool expectEmail,
            bool expectName)
        {
            Assert.False(string.IsNullOrWhiteSpace(issued.Token));
            Assert.Equal(DateTimeKind.Utc, issued.ExpiresAt.Kind);
            var remaining = issued.ExpiresAt - DateTime.UtcNow;
            Assert.InRange(remaining.TotalSeconds, 290, 300);

            using var header = Segment(issued.Token, 0);
            Assert.Equal("RS256", header.RootElement.GetProperty("alg").GetString());
            Assert.False(header.RootElement.TryGetProperty("kid", out _));

            using var payload = Payload(issued.Token);
            var root = payload.RootElement;
            Assert.Equal(GrafanaJwtOptions.DefaultIssuer, root.GetProperty("iss").GetString());
            Assert.Equal(GrafanaJwtService.ViewerRole, root.GetProperty("role").GetString());
            Assert.True(root.TryGetProperty("sub", out var sub));
            Assert.Equal(user.Id.ToString("D"), sub.GetString());
            Assert.Matches("^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$", sub.GetString());
            Assert.False(root.TryGetProperty("aud", out _));
            Assert.False(root.TryGetProperty("http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier", out _));
            Assert.Equal(300, root.GetProperty("exp").GetInt64() - root.GetProperty("iat").GetInt64());

            foreach (var property in root.EnumerateObject())
            {
                Assert.DoesNotContain("schemas.xmlsoap.org", property.Name);
            }

            if (expectEmail)
            {
                Assert.Equal(user.Email, root.GetProperty("email").GetString());
            }

            if (expectName)
            {
                Assert.Equal(user.FullName, root.GetProperty("name").GetString());
            }

            var handler = new JwtSecurityTokenHandler();
            handler.ValidateToken(issued.Token, new TokenValidationParameters
            {
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = new RsaSecurityKey(rsa),
                ValidateIssuer = true,
                ValidIssuer = GrafanaJwtOptions.DefaultIssuer,
                ValidateAudience = false,
                ValidateLifetime = true,
                ClockSkew = TimeSpan.FromMinutes(1)
            }, out _);
        }

        private static JsonDocument Payload(string token)
        {
            return Segment(token, 1);
        }

        private static JsonDocument Segment(string token, int index)
        {
            var json = Encoding.UTF8.GetString(DecodeBase64Url(token.Split('.')[index]));
            return JsonDocument.Parse(json);
        }

        private static byte[] DecodeBase64Url(string value)
        {
            var padded = value.Replace('-', '+').Replace('_', '/');
            switch (padded.Length % 4)
            {
                case 2:
                    padded += "==";
                    break;
                case 3:
                    padded += "=";
                    break;
            }

            return Convert.FromBase64String(padded);
        }
    }
}
