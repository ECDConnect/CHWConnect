using ECDLink.Core.Helpers;
using ECDLink.Core.Models;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.DataAccessLayer.Entities.AuditLog;
using ECDLink.DataAccessLayer.Entities.Calendar;
using ECDLink.DataAccessLayer.Entities.Clinics;
using ECDLink.DataAccessLayer.Entities.Clubs;
using ECDLink.DataAccessLayer.Entities.Documents;
using ECDLink.DataAccessLayer.Entities.EventRecords;
using ECDLink.DataAccessLayer.Entities.Leagues;
using ECDLink.DataAccessLayer.Entities.Navigation;
using ECDLink.DataAccessLayer.Entities.Notifications;
using ECDLink.DataAccessLayer.Entities.PointsEngine;
using ECDLink.DataAccessLayer.Entities.Training;
using ECDLink.DataAccessLayer.Entities.Users;
using ECDLink.DataAccessLayer.Entities.Users.Mapping;
using ECDLink.DataAccessLayer.Entities.Visits;
using ECDLink.DataAccessLayer.Entities.Workflow;
using ECDLink.DataAccessLayer.Hierarchy.Entities;
using ECDLink.DataAccessLayer.Jobs;
using ECDLink.PostgresTenancy.Entities;
using ECDLink.Security.JwtSecurity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using System;

namespace ECDLink.DataAccessLayer.Context
{
    public class AuthenticationDbContext : IdentityDbContext<ApplicationUser, ApplicationIdentityRole, Guid>  //IdentityDbContext<ApplicationUser>
    {
        public DbSet<TenantEntity> Tenants { get; set; }
        public DbSet<JWTUserTokensEntity> JWTTokens { get; set; }
        public DbSet<MessageTemplate> MessageTemplates { get; set; }
        public DbSet<MessageLog> MessageLogs { get; set; }
        public DbSet<UserGrant> UserGrants { get; set; }
        public DbSet<Document> Documents { get; set; }
        public DbSet<DocumentType> DocumentTypes { get; set; }
        public DbSet<Education> Education { get; set; }
        public DbSet<Gender> Genders { get; set; }
        public DbSet<Grant> Grants { get; set; }
        public DbSet<Language> Languages { get; set; }
        public DbSet<Province> Provinces { get; set; }
        public DbSet<Race> Races { get; set; }
        public DbSet<AuditLog> AuditLogs { get; set; }
        public DbSet<Relation> Relations { get; set; }
        public DbSet<ReasonForLeaving> ReasonsForLeaving { get; set; }
        public DbSet<ShortenUrlEntity> ShortUrls { get; set; }
        public DbSet<UserConsent> UserConsents { get; set; }
        public DbSet<SystemLog> SystemLogs { get; set; }

        // Security
        public DbSet<Permission> Permissions { get; set; }
        public DbSet<RolePermission> RolePermissions { get; set; }
        public DbSet<UserHierarchyEntity> UserHierarchy { get; set; }
        public DbSet<HierarchyEntity> Hierarchy { get; set; }
        public DbSet<AspNetJWTSession> AspNetJWTSession { get; set; }

        // Navigation
        public DbSet<NavigationPermission> NavigationPermissions { get; set; }
        public DbSet<Navigation> Navigations { get; set; }

        //User Types
        public DbSet<Caregiver> Caregivers { get; set; }
        public DbSet<HealthCareWorker> HealthCareWorkers { get; set; }
        public DbSet<Mother> Mothers { get; set; }
        public DbSet<Infant> Infants { get; set; }
        public DbSet<TeamLead> TeamLead {  get; set; }

        // Training
        public DbSet<UserTrainingCourse> UserTrainingCourses { get; set; }

        // WORKFLOW
        public DbSet<WorkflowStatus> WorkflowStatuses { get; set; }

        public DbSet<WorkflowStatusType> WorkflowStatusTypes { get; set; }

        // SETTINGS
        public DbSet<SystemSetting> SystemSettings { get; set; }

        //JOBS
        public DbSet<JobNotification> JobNotifications { get; set; }

        // Visits
        public DbSet<VisitType> VisitTypes { get; set; }
        public DbSet<Visit> Visits { get; set; }
        public DbSet<VisitData> VisitData { get; set; }
        public DbSet<VisitDataStatus> VisitDataStatus { get; set; }
        public DbSet<VisitGrowthDataDay> VisitGrowthDataDay { get; set; }
        public DbSet<VisitGrowthDataHeight> VisitGrowthDataHeight { get; set; }
        public DbSet<VisitBackReferral> VisitBackReferral { get; set; }
        public DbSet<ReferralType> ReferralTypes { get; set; }
        public DbSet<VisitDataStatusReferralType> VisitDataStatusReferralTypes { get; set; }        

        // Event Records
        public DbSet<EventRecordType> EventRecordTypes { get; set; }
        public DbSet<EventRecord> EventRecords { get; set; }

        // Clubs
        public DbSet<Club> Clubs { get; set; }
        public DbSet<ClubMeeting> ClubMeetings { get; set; }
        public DbSet<ClubMeetingRegister> ClubMeetingRegisters { get; set; }
        public DbSet<MeetingType> MeetingType { get; set; }
        public DbSet<ClubMember> ClubMember { get; set; }
        public DbSet<ClubLeader> ClubLeader { get; set; }
        public DbSet<ClubSupport> ClubSupport { get; set; }
        public DbSet<ClubPointsLibrary> ClubPointsLibrary { get; set; }
        public DbSet<ClubPoints> ClubPoints { get; set; }
        public DbSet<ClubActivityUpload> ClubActivityUpload { get; set; }
        public DbSet<ClubActivityUploadType> ClubActivityUploadType { get; set; }

        // Clinics, Districts, SubDistricts
        public DbSet<Clinic> Clinics { get; set; }
        public DbSet<District> Districts { get; set; }
        public DbSet<SubDistrict> SubDistricts { get; set; }
        public DbSet<ClinicLeague> ClinicLeagues { get; set; }
        public DbSet<ClinicTeamLead> ClinicTeamLeads { get; set; }
        public DbSet<BreastFeedingClub> BreastFeedingClubs { get; set; }
        public DbSet<ClinicMeeting> ClinicMeetings { get; set; }
        public DbSet<ClinicMeetingParticipantInField> ClinicMeetingParticipantInField { get; set; }
        public DbSet<ClinicMeetingParticipantOptedOut> ClinicMeetingParticipantOptedOut { get; set; }

        // Leagues
        public DbSet<LeagueType> LeagueType { get; set; }
        public DbSet<League> League { get; set; }

        // Calendar
        public DbSet<CalendarEvent> CalendarEvents { get; set; }
        public DbSet<CalendarEventParticipant> CalendarEventParticipants { get; set; }

        // Points library
        public DbSet<PointsLibrary> PointsLibrary { get; set; }
        public DbSet<PointsUserSummary> PointsUserSummary { get; set; }
        public DbSet<PointsClinicSummary> PointsClinicSummary { get; set; }
        public DbSet<AppLog> AppLog { get; set; }

        public AuthenticationDbContext(DbContextOptions<AuthenticationDbContext> options)
               : base(options)
        {
        }

        protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
        {
            optionsBuilder.EnableSensitiveDataLogging();
            base.OnConfiguring(optionsBuilder);
        }

        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);

            builder.Entity<ApplicationUser>(x =>
            {
                x.Property(p => p.PhoneNumber).HasConversion(
                          v => UserHelper.NormalizePhoneNumber(v),
                          v => v);
            });
            builder.Entity<AuditLog>(x =>
            {
                x.HasNoKey();
            });
            builder.Entity<CareGiverGrant>(x =>
            {
                x.HasKey(e => new { e.GrantId, e.Id });
            });
            builder.Entity<NavigationPermission>(x =>
            {
                x.HasKey(c => new { c.PermissionId, c.NavigationId });
            });
            builder.Entity<Permission>(x =>
            {
                x.Property(p => p.InsertedDate).HasDefaultValueSql("(now())");
            });
            builder.Entity<RolePermission>(x =>
            {
                x.HasKey(c => new { c.PermissionId, c.RoleId });
            });
            builder.Entity<TenantEntity>(x =>
            {
                x.HasKey(e => new { e.Id, e.SiteAddress });
            });
            builder.Entity<UserGrant>(x =>
            {
                x.HasKey(e => new { e.GrantId, e.UserId });
            });
            builder.Entity<VisitDataStatus>()
                .HasOne(e => e.VisitBackReferral)
                .WithOne(e => e.VisitDataStatus)
                .HasForeignKey<VisitBackReferral>(e => e.VisitDataStatusId)
                .IsRequired();
            builder.Entity<MessageLogRelatedTo>(x =>
            {
                x.HasKey(e => new { e.MessageLogId, e.RelatedEntityId });
            });
            builder.Entity<AppLog>(entity =>
            {
                entity.HasKey(e => e.Id);
            });
        }
    }
}
