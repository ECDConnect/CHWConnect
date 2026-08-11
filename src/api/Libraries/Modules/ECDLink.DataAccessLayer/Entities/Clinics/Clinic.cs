using ECDLink.DataAccessLayer.Entities.Base;
using ECDLink.DataAccessLayer.Entities.Users;
using ECDLink.Security;
using ECDLink.Security.Attributes;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;

namespace ECDLink.DataAccessLayer.Entities.Clinics
{
    [Table(nameof(Clinic))]
    [EntityPermission(PermissionGroups.CLINIC)]
    public class Clinic : Clinic<Guid>
    {

    }

    public class Clinic<TKey> : EntityBase<TKey>,
        SiteAddressJoin<Guid?>,
        SubDistrictJoin<Guid?>
        where TKey : IEquatable<TKey>
    {

        public string Name { get; set; }

        public string PhoneNumber { get; set; }

        [ForeignKey(nameof(SiteAddressId))]
        public virtual SiteAddress SiteAddress { get; set; }
        public Guid? SiteAddressId { get; set; }

        public string EmergencyContactPerson { get; set; }

        public string EmergencyContactNumber { get; set; }
        public Guid? SubDistrictId { get; set; }

        [ForeignKey(nameof(SubDistrictId))]
        public virtual SubDistrict SubDistrict { get; set; }
        public virtual ICollection<ClinicTeamLead> TeamLeads { get; set; }
        public virtual ICollection<ClinicLeague> Leagues { get; set; }
        public virtual ICollection<HealthCareWorker> HealthCareWorkers { get; set; }
        public virtual ICollection<ClinicMeeting> ClinicMeetings { get; set; }
    }

    public interface ClinicJoin<TKey>
    {
        [ForeignKey(nameof(ClinicId))]
        public Clinic Clinic { get; set; }
        public TKey ClinicId { get; set; }
    }
}
