using ECDLink.Abstractrions.Enums;
using System;

namespace EcdLink.Api.CoreApi
{
    public static class Constants
    {
        public static class ApplicationSettings
        {
            public const string DefaultDbConnection = "ConnectionStrings:DefaultConnection";

            public const string GraphEndPoint = "GraphQl:EndPoint";
        }

        public static class GGSettings
        {
            public const int recordsPerPage = 40;
            public const int pageNumber = 0;
            public const string VisitIncomplete = "Visit incomplete";
            public const string visitType_all = "all";
            public const string visitType_overdue = "overdue";
            public const string visitType_due = "due";
            public const string visit_follow_up = "Follow up";
            public const string client_mother = "mother";
            public const string client_child = "child";
            public const string client_new = "New client";
            public const string client_teenager = "Teenager";
            public const string client_pregnant_mom = "Pregnant mom";
            public const string client_pregnant_mom_and_child = "Pregnant mom and child";
            public const string client_pregnant_mom_multiple_children = "Multiple children";
            public const string maternal_record_name = "maternalcaserecord.png";
            public const string upload_maternal_case_record = "Upload maternal case record";
            public const string VisitTypeAdditionalVisit = "additional_visits";
            public const string visit1 = "visit_1";
            public const string visit2 = "visit_2";
            public const string visit3 = "visit_3";
            public const string visit4 = "visit_4";
            public const string visit_data_client_dashboard = "ClientDashboard";
            public const string visit_data_client_summary = "ClientSummary";
            public const string visit_data_client_referral = "Referral";
            public const string visit_data_client_progress = "Progress";

            // Mother Questions
            public const string q_first_antenatal_visit = "Has {client} gone to the clinic for her first antenatal visit?";
            public const string q_antenatal_visits = "Is {client} up to date with their antenatal clinic visits?";
            public const string q_measurement = "What is {client} mid-upper arm circumference (MUAC) today?";
            public const string q_danger_signs = "Tick the danger signs {client} is experiencing:";
            public const string q_stop_worry = "Felt unable to stop worrying or thinking too much?";
            public const string q_felt_down = "Felt down, depressed or hopeless?";
            public const string q_suicide = "Had thoughts and plans to harm yourself or commit suicide?";
            public const string QuestionAlcoholTolerance = "(T) Tolerance: how many drinks does it take to make you high?";
            public const string q_A = "(A) Have people annoyed you by criticizing your drinking?";
            public const string q_C = "(C) Have you ever felt you need to cut down on your drinking?";
            public const string q_E = "(E) Eye-opener: have you ever had a drink the first thing in the morning to steady your nerves or get rid of a hangover?";

            public const string q_ID_doc = "Does {client} have an ID document?";
            public const string q_citizen = "Is {client} a South African citizen or permanent resident?";

            // Mother referral, progress, G4 (ClientDashboardAlert), G9 (ClientSummaryDownload)
            public const string pregnancy_not_booked = "Pregnancy not booked";
            public const string pregnancy_booked = "Pregnancy booked";
            public const string refer_to_clinic = "Refer to clinic";
            public const string refer_to_clinic_urgently = "Refer to clinic urgently";
            public const string clinic_visits_not_up_to_date = "Clinic visits not up to date";
            public const string clinic_visits_up_to_date = "Clinic visits up to date";
            public const string clinic_visits_up_to_date_2 = "You are up to date with your clinic visits!";
            public const string clinic_referrals = "Clinic referrals";
            public const string home_affairs_referrals = "Department of Home Affairs referrals";
            public const string sassa_refferals = "Refer to SASSA";
            public const string missed_clinic_visit = "You missed a clinic visit - make sure you go as soon as possible!";
            public const string all_clinic_visit = "You are up to date with your clinic visits!";
            public const string IndicatorMotherUnderweight = "May be underweight - MUAC less than 22cm";
            public const string underweight2 = "You might be underweight: eat 3 meals every day";
            public const string IndicatorUnderweight = "Underweight";
            public const string IndicatorOverweight = "Overweight";
            public const string IndicatorObese = "Obese";
            public const string muac_over_22 = "MUAC over 22cm";
            public const string healthy_weight = "According to your mid-upper arm circumference, you are a healthy weight";
            public const string urgent_care = "You need urgent care for some serious health issues";
            public const string urgent_care_child = "{client} needs urgent care for some serious health issues.";
            public const string no_danger_signs = "No danger signs for ";
            public const string danger_signs = "Danger signs";
            public const string physical_feeling_well = "You are feeling physically well";
            public const string physical_doing_well = " is doing well physically!";
            public const string is_developing_well = "{client} is developing hearing, seeing, moving, and brain skills really well!";
            public const string maternal_distress = " was experiencing maternal distress";
            public const string maternal_distress2 = "Maternal distress";
            public const string need_support = "You are struggling and need some support";
            public const string urgent_support = "You are struggling and need urgent support. Contact 0800 567 567 & visit the clinic for help";
            public const string was_coping = " was coping well";
            public const string coping_well = "You are coping well!";
            public const string was_experiencing = " was experiencing: ";
            public const string t_ace_score = " is at risk of a drinking problem (T-ACE score = ";
            public const string support_drinking = "You may need support to reduce your drinking";
            public const string no_alcohol_abuse = " is not at risk for alcohol abuse";
            public const string no_id_book = " doesn't have an ID book";
            public const string id_book = " has an ID book";
            public const string go_to_home_affairs = "Go to Home Affairs to apply for your ID book.  This will allow you to apply for the child social grant as soon as the baby is born.";
            public const string apply_social_grant = "You have your ID document & can apply for a child social grant once the baby is born!";
            public const string growth_referral = " is not growing well: ";
            public const string not_growing = " is not growing well.";
            public const string growing_well = " is growing well.";
            public const string health_issues = "You have some health issues";
            public const string IndicatorSeverelyUnderweight = "Severely underweight";
            public const string IndicatorSeverelyStunted = "Severely stunted";
            public const string IndicatorStunted = "Stunted";
            public const string IndicatorSevereAcuteMalnutrition = "Severe acute malnutrition";
            public const string IndicatorModerateAcuteMalnutrition = "Moderate acute malnutrition";
            public const string IndicatorGrowthFaltering = "Growth faltering: weight has not increased ";
            public const string great_job_breastfeeding = "You're doing a great job breastfeeding!";
            public const string great_job_formula_feeding = "You're doing a great job formula feeding!";
            public const string try_to_make_sure = "Try to make sure you give ";
            public const string only_milk = " only breast milk or only formula milk";
            public const string poor_dietary_diversity = "Poor dietary diversity: {x} out of {y} food groups";
            public const string give_client_food = "You are giving {client} foods from {x} out of {y} groups. Try to give {client} a variety of foods!";
            public const string good_dietary_diversity = "Good dietary diversity: {x} out of {y} food groups!";
            public const string give_client_food_most = "You are giving {client} foods from most of the groups!";
            public const string dev_is_struggling = "{client} is struggling with ";
            public const string dev_might_struggling = "{client} might be having issues with: ";
            public const string ImmunisationsNotUpToDate = "Immunisations not up to date";
            public const string VitaminANotUpToDate = "Vitamin A not up to date";
            public const string DewormingNotUpToDate = "Deworming not up to date";
            public const string not_up_to_date = "Immunisations, deworming and Vitamin A not up to date";
            public const string missed_immunisations = "{client} missed an immunisation, deworming, and Vitamin A supplement";
            public const string all_up_to_date = "All immunisations, Vitamin A and deworming are up to date";
            public const string all_up_to_date_client = "All of {client}'s immunisations are up to date";
            public const string no_birth_certificate = " does not have a birth certificate";
            public const string has_birth_certificate = "Has applied for a birth certificate";
            public const string has_csg = "Has applied for a child support grant";
            public const string has_csg2 = "You applied for the child support grant - this will support {client}'s healthy growth!";
            public const string has_csg3 = "Has not applied for a child support grant";

            // Infant Questions
            public const string q_postnatal_check_up = "Has {client} been to the clinic for a postnatal check-up?";
            public const string q_postnatal_6_weeks = "Did your client attend her 6-week postnatal clinic visit?";
            public const string QuestionWeight = "Weight";
            public const string QuestionLength = "Length";
            public const string QuestionMUAC = "What is {client} MUAC today?";
            public const string q_eat_drink = "What did {client} eat or drink in the last 24 hours?";
            public const string q_eat_drink_nutrition = "What did you give {client} to eat or drink in the last 24 hours?";
            public const string q_breastfeeding_club = "Would you like to join a breastfeeding club?";
            public const string q_mixed_foods = "Which of these foods have you given {client}?  You can choose more than one.";
            public const string q_check_can_do = "Check what {client} can do:";

            public const string q_hearing1 = "Gets a fright when they hear a loud sound";
            public const string q_hearing2 = "Moves eyes or head in direction of sounds";
            public const string q_hearing3 = "Responds by making sounds when talked to";
            public const string q_hearing4 = "Babbles (ma-ma. da-daa)";
            public const string q_hearing5 = "Turns when called";
            public const string q_hearing6 = "Uses simple gestures (lifts arms to be picked up)";
            public const string q_hearing7 = "Has one meaningful word (dada. mama) although it may not be clear";
            public const string q_hearing8 = "Understands names of at least 2 common objects (cup)";
            public const string q_hearing9 = "Uses at least 3 words";

            public const string q_seeing1 = "Follows faces or close objects with their eyes";
            public const string q_seeing2 = "Follows faces or close objects with his/her eyes";
            public const string q_seeing3 = "Eyes move well together (no squinting). recognises familiar faces and looks at own hands";
            public const string q_seeing4 = "Eyes focus on far objects?";
            public const string q_seeing5 = "Looks for toys/objects that disappear";
            public const string q_seeing6 = "Looks closely at toys/objects and pictures";
            public const string q_seeing7 = "Looks at small shapes clearly at a distance";

            public const string q_brain1 = "Smiles at people";
            public const string q_brain2 = "Laughs out loud";
            public const string q_brain3 = "Uses different cries or sounds to show hunger. tiredness or discomfort?";
            public const string q_brain4 = "Throws. bangs toys/objects";
            public const string q_brain5 = "React when caregiver leaves and calms when they return";
            public const string q_brain6 = "Imitates gestures (clapping hands)";
            public const string q_brain7 = "Follows simple commands";

            public const string q_moving1 = "Holds up their head upright when held against shoulder";
            public const string q_moving2 = "Grabs toys in each hand";
            public const string q_moving3 = "Lifts their head when lying on their tummy";
            public const string q_moving4 = "Moves objects from hand to hand";
            public const string q_moving5 = "Sits without support";
            public const string q_moving6 = "Walks alone";
            public const string q_moving7 = "Uses fingers to feed themselves";

            public const string QuestionImmunisation = "Did the baby have the {age} immunisation?";
            public const string QuestionVitaminA = "Is Vitamin A up to date?";
            public const string QuestionDeworming = "Is deworming up to date?";
            public const string q_birth_certificate = "Does {client} have a birth certificate?";
            public const string QuestionReceivingCSG = "Is {client} receiving the CSG?";

            public const string QuestionIdNumber = "{client}’s ID number";
            public const string q_csg_applied = "Has {client} applied for a CSG?";
            public const string QuestionCSGQualification = "Does {client} qualify for CSG?";
            public const string q_csg_not_applied = "Why has {client} not applied for a CSG?";

            public const string cfm_name = "Care for mom";
            public const string cfb_name = "Care for baby";
            public const string p4_name = "Pillar 4: Healthcare";
            public const string IndicatorLowBirthWeight = "Low birth weight";
            public const string IndicatorLowBirthLength = "Low birth length";

            // Infant referral, progress, G4 (ClientDashboardAlert), G9 (ClientSummaryDownload)
            public const string infant_missed_clinic_visit = "Missed clinic visit";
            public const string infant_missed_clinic_visit_g9 = "You missed a clinic visit - make sure you go as soon as possible!";

            public const string infant_clinic_visit = "Up to date with clinic visits";
            public const string infant_clinic_visit_g9 = "You are up to date with clinic visits";

            public const string cfm_ds_1 = "Not feeling physically well";
            public const string cfm_ds_2 = "Abdominal pain";
            public const string cfm_ds_3 = "Heavy bleeding";
            public const string cfm_ds_4 = "Feeling too hot or too cold";
            public const string cfm_ds_5 = "Offensive or bad-smelling vaginal fluid";
            public const string cfm_ds_6 = "Unable to manage the baby";
            public const string cfm_ds_7 = "High stress";
            public const string cfm_ds_8 = "Problems with breastfeeding";

            public const string cfb_ds_1 = "Blue skin colour";
            public const string cfb_ds_2 = "Baby is not alert";
            public const string cfb_ds_3 = "Fast breathing or difficulty breathing";
            public const string cfb_ds_4 = "Poor feeding or repeated vomiting";
            public const string cfb_ds_5 = "Low (below 35 degrees C) or high temperature";
            public const string cfb_ds_6 = "Yellow skin or eyes";
            public const string cfb_ds_7 = "Severe eye infection";
            public const string cfb_ds_8 = "Severe cord infection";

            public const string p4_ds_1 = "Not moving or does not wake up";
            public const string p4_ds_2 = "Shaking (convulsions)";
            public const string p4_ds_3 = "Diarrhoea, sunken eyes and a sunken fontanelle";
            public const string p4_ds_4 = "Coughing and breathing fast (more than 50 breaths per minute)";
            public const string p4_ds_5 = "Signs of malnutrition (swollen ankles and feet)";
            public const string p4_ds_6 = "Vomiting everything";
            public const string p4_ds_7 = "Fever and not feeding";
            public const string p4_ds_8 = "Unable to breastfeed";

            public const string p1_1 = "Breast milk";
            public const string p1_2 = "Starch";
            public const string p1_3 = "Nuts, beans, peas, lentils";
            public const string p1_4 = "Dairy";
            public const string p1_5 = "Meat";
            public const string p1_6 = "Eggs";
            public const string p1_7 = "Vitamin A rich fruit & vegetables";
            public const string p1_8 = "Other fruits & vegetables";

            // Answers
            public const string AnswerYes = "true";
            public const string AnswerNo = "false";
            public const string none_above = "None of the above";
            public const string normal_risk = "normal";
            public const string more_than_2 = "More than 2";
            public const string male = "Male";
            public const string female = "Female";
            public const string growth_section = "Growth";
            public const string breast_milk_only = "Breast milk only";
            public const string formula_milk_only = "Formula milk only";
            public const string mixed_feeding = "Mixed feeding";
            public const string NormalComment = "Normal";

            // Growth names
            public const string weightForAgeBoys = "weight-for-age-boys";
            public const string weightForAgeGirls = "weight-for-age-girls";
            public const string weightForLengthGirls = "weight-for-length-girls";
            public const string weightForLengthBoys = "weight-for-length-boys";
            public const string weightForHeightGirls = "weight-for-height-girls";
            public const string weightForHeightBoys = "weight-for-height-boys";

            public const string lengthHeightForAgeGirls = "length-height-for-age-girls";
            public const string lengthHeightForAgeBoys = "length-height-for-age-boys";

            // Visit names
            public const string careForMom = "Care for mom";
            public const string CareForBaby = "Care for baby";

            public const string pillar1_report = "Nutrition";
            public const string pillar1_db = "Pillar 1: Nutrition";

            public const string pillar2_report = "Love, talk and play";
            public const string pillar2_db = "Pillar 2: Love, talk and play";

            public const string pillar3_report = "Protection";
            public const string pillar3_db = "Pillar 3: Protection";
            public const string pillar3_section = "Immunisations, supplements & deworming";

            public const string pillar4_report = "Healthcare";
            public const string pillar4_db = "Pillar 4: Healthcare";

            public const string pillar5_report = "Extra care";
            public const string pillar5_db = "Pillar 5: Extra care";

            public const string antenatalCare = "Antenatal care";
            public const string nutrition = "Nutrition";
            public const string pregnancyCare = "Pregnancy care";
            public const string dangerSigns = "Danger signs";

            public const string doingWell = "You are doing well in these areas:";
            public const string needSupport = "You need support in these areas:";
            public const string needUrgentSupport = "You need urgent support with these areas:";

            public const string idDocSection = "ID document";

            // Infant Dates
            public const string day_3 = "day_3";
            public const string day_7 = "day_7";
            public const string week_2 = "week_2";
            public const string week_4 = "week_4";
            public const string VisitTypeWeekSevenToEight = "week_7_to_8";
            public const string VisitTypeThreeMonths = "3_months";
            public const string VisitTypeFourMonths = "4_months";
            public const string VisitTypeFiveMonths = "5_months";
            public const string VisitTypeSixMonths = "6_months";
            public const string VisitTypeNineMonths = "9_months";
            public const string VisitTypeTwelveMonths = "12_months";
            public const string VisitTypeFifteenMonths = "15_months";
            public const string VisitTypeEighteenMonths = "18_months";
            public const string VisitTypeTwentyOneMonths = "21_months";
            public const string VisitTypeTwentyFourMonths = "24_months";
            public const string VisitTypeYearFive = "5_years";

            //record events
            public const string caregiverIsPregnant = "caregiver_is_pregnant";
            public const string newChildInFamily = "new_child_in_family";
            public const string caregiverHasChanged = "caregiver_has_changed";

            public const string babyBorn = "baby_was_born";

            //sections
            public const string MaternalDistressScreening = "Maternal distress screening";
            public const string MotherNutritionMUACMeasurement = "Mother growth monitoring (Mid-upper arm circumference)";
            public const string alcohol_use = "Alcohol use";
            public const string child_docs = "Child documentation";
            public const string child_road_to_health = "Road to Health Book";
        }
        public static class PointsEngineSettings
        {
            public const string client_registration = "Client Registration";
            public const string client_registration_ac1 = "Complete the client registration flow for 5 or more children under the age of 2 years old";
            public const string client_registration_ac2 = "Complete client registration flow for 2 or more pregnant women";
            public const string client_registration_ac3 = "Complete the client registration flow for 1-2 pregnant clients who are less than 20 weeks into pregnancy";
            public const string client_registration_ac4 = "Complete the client registration flow for 3 or more pregnant clients who are less than 20 weeks into pregnancy";

            public const string pregnant_mom_clients = "Pregnant Mom Clients";
            public const string pregnant_mom_clients_ac1 = "Screening for maternal distress 'up to date'";
            public const string pregnant_mom_clients_ac2 = "1 referral per month [Screening for maternal distress]";
            public const string pregnant_mom_clients_ac3 = "Screening for maternal malnutrition";
            public const string pregnant_mom_clients_ac4 = "Referral made for maternal malnutrition [Screening for maternal malnutrition]";
            public const string pregnant_mom_clients_ac5 = "Screening for substance abuse 'up to date'";

            public const string child_clients = "Child Clients";
            public const string child_clients_ac1 = "Child support grant - all eligible children accessing the CSG";
            public const string child_clients_ac2 = "Love, play and talk for healthy development guide. All children screened";
            public const string child_clients_ac3 = "Measuring children's growth length";
            public const string child_clients_ac4 = "Measuring childrens' growth length - referral not required";
            public const string child_clients_ac5 = "Measuring childrens' growth length - referral required";
            public const string child_clients_ac6 = "Measuring children's growth weight";
            public const string child_clients_ac7 = "Measuring childrens' growth weight - referral not required";
            public const string child_clients_ac8 = "Measuring childrens' growth weight - referral required";
            public const string child_clients_ac9 = "Measuring children's growth MUAC";
            public const string child_clients_ac10 = "Measuring childrens' growth MUAC - referral not required";
            public const string child_clients_ac11 = "Measuring childrens' growth MUAC - referral required";
            public const string child_clients_ac12 = "Vitamin A";
            public const string child_clients_ac13 = "Deworming";
            public const string child_clients_ac14 = "Immunisations";
        }

        public static class PointsCategoryConstants
        {
            public static readonly Guid BreastFeedingClubCategoryId = new Guid("5f8fd37a-d2f5-44bc-9670-0513a47b88e5");
        }

        public static class PointsActivityConstants
        {
            public static readonly Guid ChildFoldersOpenedActivityId = new Guid("92c06990-7428-4a8f-8cfe-e1dfca83fb3e");
            public static readonly Guid PregnantMomFolderOpenedActivityId = new Guid("f20f0917-b497-440c-836e-aa54cf2d10f0");
            public static readonly Guid EarlyPregnacyIdentificationActivityId = new Guid("f5a72c31-5aa6-4852-9903-c9685420ab4b");
            public static readonly Guid PregnantMotherReferralForMaternalDistressActivityId = new Guid("868743ae-a750-420b-94df-c00945c56367");
            public static readonly Guid PregnantMotherReferralForMaternalMalnutritionActivityId = new Guid("3e4d346d-8190-439f-b000-a54d2b19f852");


            public static readonly Guid ChildWeightMeasuredActivityId = new Guid("3075e510-6f2d-43f9-9171-9561a213b935");
            public static readonly Guid ChildWeightMeasuredActionTakenOrNotRequiredActivityId = new Guid("6fe4149b-cfb6-4193-be04-c7ad6b091b8b");
            public static readonly Guid ChildLengthMeasuredActivityId = new Guid("1a2fdde9-5644-4977-9acd-58957c9f30ac");
            public static readonly Guid ChildLengthMeasuredActionTakenOrNotRequiredActivityId = new Guid("7ae6cfcb-85a3-4962-af8e-39901dc19848");
            public static readonly Guid ChildMuacMeasuredActivityId = new Guid("78ed5347-3877-49f2-bf00-a6673df363a3");
            public static readonly Guid ChildMuacMeasuredActionTakenOrNotRequiredActivityId = new Guid("1b0c8486-99e5-4670-a162-a4586d4a4c46");

            public static readonly Guid MotherMaternalStressVisitsUpToDateActivityId = new Guid("05ffdb20-d420-458d-af15-8706ed8c8084");
            public static readonly Guid MotherAlcoholAbuseVisitsUpToDateActivityId = new Guid("bd5bd8c7-0fda-464c-8f9d-2ed8f51ef69f");
            public static readonly Guid MotherMalnutritionVisitsUpToDateActivityId = new Guid("91c0eeda-3acd-463d-90b8-808703d9b5c8");

            public static readonly Guid ChildrenAllReceivingCSGActivityId = new Guid("4d57d1e6-976c-4220-a075-465042c7ddb4");
            public static readonly Guid ChildrenDevelopmentScreeningUpToDateActivityId = new Guid("5be4e1ac-248c-41d0-9b0a-c4f820a49e83");
            public static readonly Guid ChildrenVitaminAUpToDateActivityId = new Guid("ecbda3f8-9bd6-472d-a4c3-ec0f10c20797");
            public static readonly Guid ChildrenDewormingUpToDateActivityId = new Guid("31b8633f-aeac-4970-99cf-e72745c963b7");
            public static readonly Guid ChildrenImmunisationsUpToDateActivityId = new Guid("b3be1d39-c4e3-4fbc-bfb4-80099320436c");
        }

        public static class ReferralTypes
        {
            public const string EarlyIdentificationOfPregnancy = "Early identification of pregnancy";
            public const string ChildSupportGrant = "Child support grant";
            public const string DevelopmentalDelays = "Developmental delays";
            public const string MaternalDistress = "Maternal distress";
            public const string SeverelyUnderweight = "Severely underweight";
            public const string VitaminANotUpToDate = "Vitamin A not up to date";
            public const string ClinicVisitsNotUpToDate = "Clinic visits not up to date";
            public const string DangerSignsChildsMother = "Danger signs - child's mother";
            public const string DangerSignsPregnantMom = "Danger signs - pregnant mom";
            public const string MaternalMalnutrition = "Maternal malnutrition";
            public const string SubstanceAbuse = "Substance abuse";
            public const string DangerSignsChild = "Danger signs - child";
            public const string CaregiverIDBook = "Caregiver ID book";
            public const string SevereAcuteMalnutrition = "Severe acute malnutrition";
            public const string SeverelyStunted = "Severely stunted";
            public const string LowBirthWeight = "Low birth weight";
            public const string GrowthFaltering = "Growth faltering";
            public const string Underweight = "Underweight";
            public const string Overweight = "Overweight";
            public const string Obese = "Obese";
            public const string LowBirthLength = "Low birth length";
            public const string Stunted = "Stunted";
            public const string ModerateAcuteMalnutrition = "Moderate acute malnutrition";
            public const string DewormingNotUpToDate = "Deworming not up to date";
            public const string ImmunisationNotUpToDate = "Immunisation not up to date";
            public const string ChildBirthCertificate = "Child birth certificate";
        }

        public static class CHWConnectPointsAmounts
        {
            public const int MontlyPointsMaxForHealthCareWorker = 785;
        }
        
        public static class StatusColours
        {
            public static readonly string Green = MetricsColorEnum.Success.ToString();
            public static readonly string Amber = MetricsColorEnum.Warning.ToString();
            public static readonly string Red = MetricsColorEnum.Error.ToString();
            public static readonly string None = MetricsColorEnum.None.ToString();
        }

        public static class ClubSettings
        {
            public const string workflow_upload_type = "Document";
            public const string workflow_status_upload_type = "Verified";
            public const string activity_upload_type = "ClubActivityUpload";
        }

        public static class PortalSettings
        {
            public const string visit_high_activity = "High activity (at least 20 visits in past month)";
            public const string visit_medium_activity = "Medium activity (at least 10 visits in past month)";
            public const string visit_low_activity = "Low activity (no home visits in the past month)";

            public const string usage_invitation_active = "Invitation active";
            public const string usage_invitation_expired = "Invitation expired";
            public const string usage_last_online_past_6_months = "Last online within past 6 months";
            public const string usage_last_online_over_6_months = "Last online over 6 months ago";
            public const string usage_removed = "Removed (users who have been removed from CHW Connect)";

            public const string usage_green = "successMain";
            public const string usage_orange = "alertMain";
            public const string usage_red = "errorMain";
            public const string usage_blue = "infoMain";

        }

        public static class MeetingTypes
        {
            public static readonly Guid TeamLeadMonthlyMeetingId = new Guid("2497b684-2d62-46ea-af56-34b1746891be");
        }
    }
}

