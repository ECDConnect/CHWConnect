using ECDLink.Security;
using ECDLink.Security.Attributes;
using System;

namespace ECDLink.DataAccessLayer.Entities
{
    public class DisplaySet
    {
        public string Subject { get; set; }
        public string Icon { get; set; }
        public string Color { get; set; }
        public string Notes { get; set; }
    }
}
