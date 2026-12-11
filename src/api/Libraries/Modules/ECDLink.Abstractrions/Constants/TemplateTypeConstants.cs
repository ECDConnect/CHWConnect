namespace ECDLink.Abstractrions.Constants
{
    public static class TemplateTypeConstants
    {
        //sms/email
        public const string ForgotPassword = "forgot-password";
        public const string AuthCode = "auth-code";
        public const string Invitation = "invitation";
        public const string ThreeWeekNotLoggedOn = "three-week-notification";
        public const string FourWeekNotLoggedOn = "four-week-notification";
        public const string AttendanceWeekly = "attendance-weekly";
        public const string PasswordChangedByAdmin = "password-changed-by-admin";
        public const string PasswordChangedBySelf = "password-changed-by-self";
        public const string EmailChangedByAdmin = "email-changed-by-admin";
        public const string VerifyEmailAddress = "verify-email-address";
        public const string SuperadminNotifyEmailChanged = "superadmin-notify-email-changed";
        public const string AdminPortalInvitation = "admin-portal-invitation";
        public const string TeamLeadInvitation = "team-lead-portal-invitation";
        public const string ForgotPasswordPortal = "forgot-password-portal";
        public const string VerifyCellphoneNumber = "verify-cellphone-number";

        //GG notifications
        public const string GGThreeWeekNotLoggedOn = "gg-three-week-notification";
        public const string GGFourWeekNotLoggedOn = "gg-four-week-notification";
        public const string GGWalkthroughNotificationInfant = "gg-walkthrough-notification-infant";
        public const string GGWalkthroughNotificationMother = "gg-walkthrough-notification-mother";
        public const string GGUploadRTHNotification = "gg-upload-rth";
        public const string GGExpectedMomDeliveryDateApproaching = "gg-expected-moms-delivery-date-approaching";
        public const string GGRedAlertMaternalDistressMother = "gg-redalert-maternal-distress-mother";
        public const string GGRedAlertMaternalDistressInfant = "gg-redalert-maternal-distress-infant";
        public const string GGMaternalDistress = "gg-maternal-distress";
        public const string GGMaternalDistressInfant = "gg-maternal-distress-infant";
        public const string GGVisitOverdue = "gg-visit-overdue";
        public const string GGChildMUAC = "gg-child-muac";
        public const string GGChildGrowthIssue = "gg-child-growth-issue"; 
        public const string GGMultipleReferrals = "gg-multiple-referrals";
        public const string GGReferralDangerSignsMother = "gg-referral-danger-signs-mother";
        public const string GGReferralDangerSignsInfant = "gg-referral-danger-signs-infant";
        public const string GGTwoVisitsMissed = "gg-two-visits-missed";
        public const string GGChildOlderThanFive = "gg-child-older-than-five";
        public const string GGReferDOHA = "gg-refer-home-affairs";
        public const string GGReferSASSA = "gg-refer-sassa";
        public const string GGClinicVisitsNotUpToDateInfant = "gg-clinic-visits-not-uptodate-infant";
        public const string GGClinicVisitsNotUpToDateMother = "gg-clinic-visits-not-uptodate-mother";
        public const string GGPregnantMomLowMUAC = "gg-pregnant-low-muac";
        public const string GGChildMUACMalnutrition = "gg-child-muac-malnutrution";
        public const string GGyoungerthan20 = "gg-younger-than-20";
        public const string GGXVisitsMissed = "gg-x-visits-missed";
        public const string GGLowBirthWeight = "gg-low-birth-weight";
        public const string GGSubstanceAbuse = "gg-substance-abuse";
        public const string GGAddBreastfeedingClub = "gg-breastfeeding-club";
        public const string GGAddedABreastfeedingClub = "gg-added-breastfeeding-club";
        public const string GGVisitsNotCompleted14days = "gg-visits-not-completed-14days";

        //GG points and ranking
        public const string GGEarningPoints = "gg-earning-points";
        public const string GGPointsYearlySummary = "gg-points-yearly-summary";
        public const string GGEarningXPoints = "gg-earning-x-points";
        public const string GGTopPointsEarner = "gg-top-points-earner";
        public const string GGTopPointsTeam = "gg-top-points-team";
        public const string GGTop25PercPointsTeam = "gg-top-25-perc-points-team";
        public const string GGBottom75PercPointsTeam = "gg-bottom-75-perc-points-team";
        public const string GGGoldTierPointsTeam = "gg-points-gold-tier-team";
        public const string GGSilverTierPointsTeam = "gg-points-silver-tier-team";
        public const string GGBronzeTierPointsTeam = "gg-points-bronze-tier-team";
        public const string GGPointsTeamPlacement = "gg-points-placement-team";
        public const string GGPointsTeamPlacementNotTop3 = "gg-points-placement-team-top-25-perc-not-top-three";
        public const string GGPointsTeamPlacementBottom75Perc = "gg-points-placement-team-bottom-75perc";

        // GG portal notifications
        public const string GGPortalCHWNotCompletedVisitIn2Weeks = "gg-portal-chw-not-completed-visit-in-2-weeks";
        public const string GGPortalTLMissingMonthlyReport = "gg-portal-tl-missing-monthly-report";
        public const string GGPortalClinicGoldTierPointsTeam = "gg-portal-clinic-points-gold-tier-team";
        public const string GGPortalClinicSilverTierPointsTeam = "gg-portal-clinic-points-silver-tier-team";
        public const string GGPortalClinicBronzeTierPointsTeam = "gg-portal-clinic-points-bronze-tier-team";
        public const string GGPortalCHWMaternalDistressInfant = "gg-portal-chw-maternal-distress-infant";
        public const string GGPortalCHWMaternalDistressMother = "gg-portal-chw-maternal-distress-mother";
        public const string GGPortalCHWMissingMonthlyPoints = "gg-portal-chw-missing-monthly-points";

        //Bulk messaging
        public const string GenericMessage = "generic-message";

        //SMS messaging
        public const string Offline30Days = "30days-offline";
        public const string Offline21Days = "21days-offline";

        // GG portal notifications
        public const string LeagueSetupUnassignedClinics = "league-setup-unassigned-clinics";
        public const string UnassignedClinics = "unassigned-clinics";

        public const string DuplicateMotherAdded = "duplicate-mother-added";
        public const string DuplicateChildAdded = "duplicate-child-added";
        public const string NextMonthMeetingTopicNotAdded = "next-month-meeting-topic-not-added";
        public const string HealthCareWorkersOptedOut = "health-care-worker-opted-out";
        public const string ClinicMissingTeamLead = "clinic-missing-team-lead";
        public const string NoMeetingReportSubmittedForClinic = "no-meeting-report-submitted-for-clinic";
        public const string DownloadGGStatsFile = "download-gg-stats-file";
    }
}
