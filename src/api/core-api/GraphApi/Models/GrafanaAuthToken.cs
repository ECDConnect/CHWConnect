#nullable enable
using System;

namespace EcdLink.Api.CoreApi.GraphApi.Models
{
    public class GrafanaAuthToken
    {
        public string Token { get; set; } = string.Empty;

        public DateTime ExpiresAt { get; set; }
    }
}
