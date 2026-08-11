using Hangfire.Dashboard;

namespace ECDLink.BackgroundJobs.Filters
{
    using Hangfire.Dashboard;
    using Microsoft.AspNetCore.Http;
    using System;
    using System.Text;
    using System.Threading.Tasks;

    public class BasicAuthAuthorizationFilter : IDashboardAuthorizationFilter
    {
        private readonly string _realm;
        private readonly string _username;
        private readonly string _password;

        public BasicAuthAuthorizationFilter(string realm, string username, string password)
        {
            _realm = realm;
            _username = username;
            _password = password;
        }

        public bool Authorize(DashboardContext context)
        {
            var http = context.GetHttpContext();
            var header = http.Request.Headers["Authorization"].ToString();

            // 1) No header? challenge the client.
            if (string.IsNullOrWhiteSpace(header) || !header.StartsWith("Basic ", StringComparison.OrdinalIgnoreCase))
            {
                Challenge(http);
                return false;
            }

            // 2) Decode and split “user:pass”
            var encodedCredentials = header.Substring("Basic ".Length).Trim();
            string decoded;
            try
            {
                decoded = Encoding.UTF8.GetString(Convert.FromBase64String(encodedCredentials));
            }
            catch
            {
                Challenge(http);
                return false;
            }

            var parts = decoded.Split(':', 2);
            if (parts.Length != 2 ||
                parts[0] != _username ||
                parts[1] != _password)
            {
                Challenge(http);
                return false;
            }

            // 3) Success! Hangfire will render the dashboard.
            return true;
        }

        private void Challenge(HttpContext http)
        {
            http.Response.Headers["WWW-Authenticate"] = $"Basic realm=\"{_realm}\"";
            http.Response.StatusCode = StatusCodes.Status401Unauthorized;
        }
    }
}