import {} from '../StaticData/education-level.dto';
import { SiteAddressDto } from '../SiteAddress';
import { TeamLeadDto } from '../Users/team-lead.dto';
import { SubDistrictDto } from './sub-district.dto';
import { MeetingReportHealthCareWorkerDto } from '../Users';

export interface ClinicDto {
  id: string;
  name: string;
  phoneNumber: string;
  siteAddress?: SiteAddressDto;
  league?: LeagueDto;
  teamLeads: TeamLeadDto[];
  clinicMembers: ClinicMemberDto[];
  leagueRanking: number;
  pointsTotal: number;
  maxPointsTotal: number;
  isActive?: boolean;
  points?: ClinicPointsDto;
  subDistrict?: SubDistrictDto;
}

export interface LeagueDto {
  id: string;
  name: string;
  startDate?: string;
  endDate?: string;
  leagueTypeId: string;
  leagueTypeName: string;
}

export interface ClinicMemberDto {
  healthCareWorkerId: string;
  firstName: string;
  surname: string;
  phoneNumber: string;
  whatsAppNumber: string;
  profileImageUrl: string;
  welcomeMessage: string;
  shareContactInfo: boolean;
}

export interface ClinicPointsDto {
  leagueRanking: number;
  pointsTotal: number;
  maxPointsTotal: number;
  points: PointsCategoryDto[];
}

export interface PointsCategoryDto {
  pointsCategoryId: string;
  pointsTotal: string;
  categoryName: string;
}

interface ClientRegistrationReport {
  totalChildFoldersOpened?: number;
  totalMotherFoldersOpened?: number;
  totalMotherFoldersBefore20WeeksOpened?: number;
}

interface PregnantMomsReport {
  totalMaternalDistress?: number;
  totalMaternalMalnutrition?: number;
  totalAlcoholAbuse?: number;
}

interface ChildClientsReport {
  totalSupportGrant?: number;
  totalWeightMeasured?: number;
  totalHeightMeasured?: number;
  totalMUACMeasured?: number;
  totalUpToDateImmunisations?: number;
  totalUpToDateVitaminA?: number;
  totalUpToDateDeworming?: number;
}

interface BreastFeedingClubReport {
  totalClubsHeld?: number;
  totalCaregiversAttended?: number;
}

export interface ClinicVisitReportDto {
  clientRegistration?: ClientRegistrationReport;
  pregnantMoms?: PregnantMomsReport;
  childClients?: ChildClientsReport;
  breastFeedingClub?: BreastFeedingClubReport;
}

export interface ClinicMeetingReportDto {
  id?: string;
  meetingDate?: string;
  participantsInField?: MeetingReportHealthCareWorkerDto[];
  participantsOptedOut?: MeetingReportHealthCareWorkerDto[];
  positiveStory?: string;
  reportingIssue?: string;
  teamLeadName?: string;
  totalSupportVisits: number;
  dateSubmitted?: string;
}
