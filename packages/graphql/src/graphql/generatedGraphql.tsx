import { gql } from '@apollo/client';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: string;
  String: string;
  Boolean: boolean;
  Int: number;
  Float: number;
  /** The `DateTime` scalar represents an ISO-8601 compliant date time type. */
  DateTime: any;
  /** The built-in `Decimal` scalar type. */
  Decimal: any;
  UUID: any;
  /** The `Upload` scalar type represents a file upload. */
  Upload: any;
};

export type AddBreastFeedingClubInputModelInput = {
  clients?: InputMaybe<Array<Scalars['UUID']>>;
  clientsAttendedConfirmed: Scalars['Boolean'];
  clinicId: Scalars['UUID'];
  healthCareWorkerId: Scalars['UUID'];
  meetingDate: Scalars['DateTime'];
};

export type AddClinicMeetingInputModelInput = {
  clinicId: Scalars['UUID'];
  meetingDate: Scalars['DateTime'];
  participantsInFieldIds?: InputMaybe<Array<Scalars['UUID']>>;
  participantsOptedOutIds?: InputMaybe<Array<Scalars['UUID']>>;
  positiveStory?: InputMaybe<Scalars['String']>;
  reportingIssue?: InputMaybe<Scalars['String']>;
  teamLeadUserId: Scalars['UUID'];
  totalSupportVisits: Scalars['Int'];
};

export type AddHealthCareWorkerInputModelInput = {
  clinicId: Scalars['UUID'];
  userId: Scalars['UUID'];
};

export type AddTeamLeadInputModelInput = {
  userId: Scalars['UUID'];
};

export type ApplicationIdentityRole = {
  __typename?: 'ApplicationIdentityRole';
  concurrencyStamp?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  name?: Maybe<Scalars['String']>;
  normalizedName?: Maybe<Scalars['String']>;
  permissions?: Maybe<Array<Maybe<Permission>>>;
  systemName?: Maybe<Scalars['String']>;
  tenantId?: Maybe<Scalars['UUID']>;
};

export type ApplicationUser = {
  __typename?: 'ApplicationUser';
  contactPreference?: Maybe<Scalars['String']>;
  dateOfBirth: Scalars['DateTime'];
  documents?: Maybe<Array<Maybe<Document>>>;
  email?: Maybe<Scalars['String']>;
  emailConfirmed: Scalars['Boolean'];
  emergencyContactFirstName?: Maybe<Scalars['String']>;
  emergencyContactFullName?: Maybe<Scalars['String']>;
  emergencyContactPhoneNumber?: Maybe<Scalars['String']>;
  emergencyContactSurname?: Maybe<Scalars['String']>;
  firstName?: Maybe<Scalars['String']>;
  fullName?: Maybe<Scalars['String']>;
  gender?: Maybe<Gender>;
  genderId?: Maybe<Scalars['UUID']>;
  id: Scalars['UUID'];
  idNumber?: Maybe<Scalars['String']>;
  insertedDate?: Maybe<Scalars['DateTime']>;
  isActive: Scalars['Boolean'];
  isImported?: Maybe<Scalars['Boolean']>;
  isSouthAfricanCitizen: Scalars['Boolean'];
  language?: Maybe<Language>;
  languageId?: Maybe<Scalars['UUID']>;
  lastSeen: Scalars['DateTime'];
  lockoutEnd?: Maybe<Scalars['DateTime']>;
  nextOfKinContactNumber?: Maybe<Scalars['String']>;
  nextOfKinFirstName?: Maybe<Scalars['String']>;
  nextOfKinSurname?: Maybe<Scalars['String']>;
  nickFirstName?: Maybe<Scalars['String']>;
  nickFullName?: Maybe<Scalars['String']>;
  nickSurname?: Maybe<Scalars['String']>;
  normalizedEmail?: Maybe<Scalars['String']>;
  normalizedUserName?: Maybe<Scalars['String']>;
  pendingEmail?: Maybe<Scalars['String']>;
  pendingPhoneNumber?: Maybe<Scalars['String']>;
  phoneNumber?: Maybe<Scalars['String']>;
  phoneNumberConfirmed: Scalars['Boolean'];
  preferredCommunicationLanguage?: Maybe<Scalars['String']>;
  profileImageUrl?: Maybe<Scalars['String']>;
  race?: Maybe<Race>;
  raceId?: Maybe<Scalars['UUID']>;
  reasonForLeaving?: Maybe<Scalars['String']>;
  reasonForLeavingComments?: Maybe<Scalars['String']>;
  resetData?: Maybe<Scalars['Boolean']>;
  roles?: Maybe<Array<Maybe<ApplicationIdentityRole>>>;
  surname?: Maybe<Scalars['String']>;
  tenantId?: Maybe<Scalars['UUID']>;
  trainingCourses?: Maybe<Array<Maybe<UserTrainingCourse>>>;
  twoFactorEnabled: Scalars['Boolean'];
  updatedDate?: Maybe<Scalars['DateTime']>;
  userName?: Maybe<Scalars['String']>;
  verifiedByHomeAffairs: Scalars['Boolean'];
  whatsAppNumber?: Maybe<Scalars['String']>;
};

export type ApplicationUserFilterInput = {
  and?: InputMaybe<Array<ApplicationUserFilterInput>>;
  contactPreference?: InputMaybe<StringOperationFilterInput>;
  dateOfBirth?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  documents?: InputMaybe<ListFilterInputTypeOfDocumentFilterInput>;
  email?: InputMaybe<StringOperationFilterInput>;
  emailConfirmed?: InputMaybe<BooleanOperationFilterInput>;
  emergencyContactFirstName?: InputMaybe<StringOperationFilterInput>;
  emergencyContactFullName?: InputMaybe<StringOperationFilterInput>;
  emergencyContactPhoneNumber?: InputMaybe<StringOperationFilterInput>;
  emergencyContactSurname?: InputMaybe<StringOperationFilterInput>;
  firstName?: InputMaybe<StringOperationFilterInput>;
  fullName?: InputMaybe<StringOperationFilterInput>;
  gender?: InputMaybe<GenderFilterInput>;
  genderId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  idNumber?: InputMaybe<StringOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableNullableOfDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  isImported?: InputMaybe<BooleanOperationFilterInput>;
  isSouthAfricanCitizen?: InputMaybe<BooleanOperationFilterInput>;
  language?: InputMaybe<LanguageFilterInput>;
  languageId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  lastSeen?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  lockoutEnd?: InputMaybe<ComparableNullableOfDateTimeOffsetOperationFilterInput>;
  nextOfKinContactNumber?: InputMaybe<StringOperationFilterInput>;
  nextOfKinFirstName?: InputMaybe<StringOperationFilterInput>;
  nextOfKinSurname?: InputMaybe<StringOperationFilterInput>;
  nickFirstName?: InputMaybe<StringOperationFilterInput>;
  nickFullName?: InputMaybe<StringOperationFilterInput>;
  nickSurname?: InputMaybe<StringOperationFilterInput>;
  normalizedEmail?: InputMaybe<StringOperationFilterInput>;
  normalizedUserName?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<ApplicationUserFilterInput>>;
  pendingEmail?: InputMaybe<StringOperationFilterInput>;
  pendingPhoneNumber?: InputMaybe<StringOperationFilterInput>;
  phoneNumber?: InputMaybe<StringOperationFilterInput>;
  phoneNumberConfirmed?: InputMaybe<BooleanOperationFilterInput>;
  preferredCommunicationLanguage?: InputMaybe<StringOperationFilterInput>;
  profileImageUrl?: InputMaybe<StringOperationFilterInput>;
  race?: InputMaybe<RaceFilterInput>;
  raceId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  reasonForLeaving?: InputMaybe<StringOperationFilterInput>;
  reasonForLeavingComments?: InputMaybe<StringOperationFilterInput>;
  resetData?: InputMaybe<BooleanOperationFilterInput>;
  surname?: InputMaybe<StringOperationFilterInput>;
  tenantId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  trainingCourses?: InputMaybe<ListFilterInputTypeOfUserTrainingCourseFilterInput>;
  twoFactorEnabled?: InputMaybe<BooleanOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableNullableOfDateTimeOperationFilterInput>;
  userName?: InputMaybe<StringOperationFilterInput>;
  verifiedByHomeAffairs?: InputMaybe<BooleanOperationFilterInput>;
  whatsAppNumber?: InputMaybe<StringOperationFilterInput>;
};

export type ApplicationUserInput = {
  contactPreference?: InputMaybe<Scalars['String']>;
  dateOfBirth: Scalars['DateTime'];
  documents?: InputMaybe<Array<InputMaybe<DocumentInput>>>;
  email?: InputMaybe<Scalars['String']>;
  emailConfirmed: Scalars['Boolean'];
  emergencyContactFirstName?: InputMaybe<Scalars['String']>;
  emergencyContactFullName?: InputMaybe<Scalars['String']>;
  emergencyContactPhoneNumber?: InputMaybe<Scalars['String']>;
  emergencyContactSurname?: InputMaybe<Scalars['String']>;
  firstName?: InputMaybe<Scalars['String']>;
  fullName?: InputMaybe<Scalars['String']>;
  gender?: InputMaybe<GenderInput>;
  genderId?: InputMaybe<Scalars['UUID']>;
  id: Scalars['UUID'];
  idNumber?: InputMaybe<Scalars['String']>;
  insertedDate?: InputMaybe<Scalars['DateTime']>;
  isActive: Scalars['Boolean'];
  isImported?: InputMaybe<Scalars['Boolean']>;
  isSouthAfricanCitizen: Scalars['Boolean'];
  language?: InputMaybe<LanguageInput>;
  languageId?: InputMaybe<Scalars['UUID']>;
  lastSeen: Scalars['DateTime'];
  lockoutEnd?: InputMaybe<Scalars['DateTime']>;
  nextOfKinContactNumber?: InputMaybe<Scalars['String']>;
  nextOfKinFirstName?: InputMaybe<Scalars['String']>;
  nextOfKinSurname?: InputMaybe<Scalars['String']>;
  nickFirstName?: InputMaybe<Scalars['String']>;
  nickFullName?: InputMaybe<Scalars['String']>;
  nickSurname?: InputMaybe<Scalars['String']>;
  normalizedEmail?: InputMaybe<Scalars['String']>;
  normalizedUserName?: InputMaybe<Scalars['String']>;
  pendingEmail?: InputMaybe<Scalars['String']>;
  pendingPhoneNumber?: InputMaybe<Scalars['String']>;
  phoneNumber?: InputMaybe<Scalars['String']>;
  phoneNumberConfirmed: Scalars['Boolean'];
  preferredCommunicationLanguage?: InputMaybe<Scalars['String']>;
  profileImageUrl?: InputMaybe<Scalars['String']>;
  race?: InputMaybe<RaceInput>;
  raceId?: InputMaybe<Scalars['UUID']>;
  reasonForLeaving?: InputMaybe<Scalars['String']>;
  reasonForLeavingComments?: InputMaybe<Scalars['String']>;
  resetData?: InputMaybe<Scalars['Boolean']>;
  surname?: InputMaybe<Scalars['String']>;
  tenantId?: InputMaybe<Scalars['UUID']>;
  trainingCourses?: InputMaybe<Array<InputMaybe<UserTrainingCourseInput>>>;
  twoFactorEnabled: Scalars['Boolean'];
  updatedDate?: InputMaybe<Scalars['DateTime']>;
  userName?: InputMaybe<Scalars['String']>;
  verifiedByHomeAffairs: Scalars['Boolean'];
  whatsAppNumber?: InputMaybe<Scalars['String']>;
};

export type ApplicationUserSortInput = {
  contactPreference?: InputMaybe<SortEnumType>;
  dateOfBirth?: InputMaybe<SortEnumType>;
  email?: InputMaybe<SortEnumType>;
  emailConfirmed?: InputMaybe<SortEnumType>;
  emergencyContactFirstName?: InputMaybe<SortEnumType>;
  emergencyContactFullName?: InputMaybe<SortEnumType>;
  emergencyContactPhoneNumber?: InputMaybe<SortEnumType>;
  emergencyContactSurname?: InputMaybe<SortEnumType>;
  firstName?: InputMaybe<SortEnumType>;
  fullName?: InputMaybe<SortEnumType>;
  gender?: InputMaybe<GenderSortInput>;
  genderId?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  idNumber?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  isImported?: InputMaybe<SortEnumType>;
  isSouthAfricanCitizen?: InputMaybe<SortEnumType>;
  language?: InputMaybe<LanguageSortInput>;
  languageId?: InputMaybe<SortEnumType>;
  lastSeen?: InputMaybe<SortEnumType>;
  lockoutEnd?: InputMaybe<SortEnumType>;
  nextOfKinContactNumber?: InputMaybe<SortEnumType>;
  nextOfKinFirstName?: InputMaybe<SortEnumType>;
  nextOfKinSurname?: InputMaybe<SortEnumType>;
  nickFirstName?: InputMaybe<SortEnumType>;
  nickFullName?: InputMaybe<SortEnumType>;
  nickSurname?: InputMaybe<SortEnumType>;
  normalizedEmail?: InputMaybe<SortEnumType>;
  normalizedUserName?: InputMaybe<SortEnumType>;
  pendingEmail?: InputMaybe<SortEnumType>;
  pendingPhoneNumber?: InputMaybe<SortEnumType>;
  phoneNumber?: InputMaybe<SortEnumType>;
  phoneNumberConfirmed?: InputMaybe<SortEnumType>;
  preferredCommunicationLanguage?: InputMaybe<SortEnumType>;
  profileImageUrl?: InputMaybe<SortEnumType>;
  race?: InputMaybe<RaceSortInput>;
  raceId?: InputMaybe<SortEnumType>;
  reasonForLeaving?: InputMaybe<SortEnumType>;
  reasonForLeavingComments?: InputMaybe<SortEnumType>;
  resetData?: InputMaybe<SortEnumType>;
  surname?: InputMaybe<SortEnumType>;
  tenantId?: InputMaybe<SortEnumType>;
  twoFactorEnabled?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
  userName?: InputMaybe<SortEnumType>;
  verifiedByHomeAffairs?: InputMaybe<SortEnumType>;
  whatsAppNumber?: InputMaybe<SortEnumType>;
};

export enum ApplyPolicy {
  AfterResolver = 'AFTER_RESOLVER',
  BeforeResolver = 'BEFORE_RESOLVER'
}

export type AuditLogType = {
  __typename?: 'AuditLogType';
  description?: Maybe<Scalars['String']>;
  enumId: AuditLogTypeEnum;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export enum AuditLogTypeEnum {
  TrackAttendance = 'TRACK_ATTENDANCE',
  Unknown = 'UNKNOWN'
}

export type AuditLogTypeEnumOperationFilterInput = {
  eq?: InputMaybe<AuditLogTypeEnum>;
  in?: InputMaybe<Array<AuditLogTypeEnum>>;
  neq?: InputMaybe<AuditLogTypeEnum>;
  nin?: InputMaybe<Array<AuditLogTypeEnum>>;
};

export type AuditLogTypeFilterInput = {
  and?: InputMaybe<Array<AuditLogTypeFilterInput>>;
  description?: InputMaybe<StringOperationFilterInput>;
  enumId?: InputMaybe<AuditLogTypeEnumOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<AuditLogTypeFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type AuditLogTypeInput = {
  Description?: InputMaybe<Scalars['String']>;
  EnumId: AuditLogTypeEnum;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type AuditLogTypeSortInput = {
  description?: InputMaybe<SortEnumType>;
  enumId?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type BaseClinicModel = {
  __typename?: 'BaseClinicModel';
  id: Scalars['UUID'];
  name?: Maybe<Scalars['String']>;
};

export type BaseClinicModelFilterInput = {
  and?: InputMaybe<Array<BaseClinicModelFilterInput>>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  name?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<BaseClinicModelFilterInput>>;
};

export type BaseTeamLeadModel = {
  __typename?: 'BaseTeamLeadModel';
  firstName?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  surname?: Maybe<Scalars['String']>;
};

export type BasicVisitDataModel = {
  __typename?: 'BasicVisitDataModel';
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  question?: Maybe<Scalars['String']>;
  questionAnswer?: Maybe<Scalars['String']>;
  synced: Scalars['Boolean'];
  visitId: Scalars['UUID'];
  visitName?: Maybe<Scalars['String']>;
  visitSection?: Maybe<Scalars['String']>;
};

export type BasicVisitModel = {
  __typename?: 'BasicVisitModel';
  actualVisitDate?: Maybe<Scalars['DateTime']>;
  attended: Scalars['Boolean'];
  clientId?: Maybe<Scalars['UUID']>;
  comment?: Maybe<Scalars['String']>;
  dueDate?: Maybe<Scalars['DateTime']>;
  eventId?: Maybe<Scalars['UUID']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isCancelled: Scalars['Boolean'];
  orderDate?: Maybe<Scalars['DateTime']>;
  plannedVisitDate: Scalars['DateTime'];
  risk?: Maybe<Scalars['String']>;
  startedDate?: Maybe<Scalars['DateTime']>;
  synced: Scalars['Boolean'];
  visitAnswers?: Maybe<Array<Maybe<BasicVisitDataModel>>>;
  visitType?: Maybe<BasicVisitTypeModel>;
};

export type BasicVisitTypeModel = {
  __typename?: 'BasicVisitTypeModel';
  description?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  name?: Maybe<Scalars['String']>;
  normalizedName?: Maybe<Scalars['String']>;
  order: Scalars['Int'];
};

export type BooleanOperationFilterInput = {
  eq?: InputMaybe<Scalars['Boolean']>;
  neq?: InputMaybe<Scalars['Boolean']>;
};

export type BreastFeedingClub = {
  __typename?: 'BreastFeedingClub';
  clients?: Maybe<Array<Maybe<BreastFeedingClubClient>>>;
  clientsAttendedConfirmed: Scalars['Boolean'];
  clinicId: Scalars['UUID'];
  healthCareWorker?: Maybe<HealthCareWorker>;
  healthCareWorkerId: Scalars['UUID'];
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  meetingDate: Scalars['DateTime'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type BreastFeedingClubClient = {
  __typename?: 'BreastFeedingClubClient';
  breastFeedingClub?: Maybe<BreastFeedingClub>;
  breastFeedingClubId: Scalars['UUID'];
  caregiver?: Maybe<Caregiver>;
  caregiverId: Scalars['UUID'];
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type BreastFeedingClubClientFilterInput = {
  and?: InputMaybe<Array<BreastFeedingClubClientFilterInput>>;
  breastFeedingClub?: InputMaybe<BreastFeedingClubFilterInput>;
  breastFeedingClubId?: InputMaybe<ComparableGuidOperationFilterInput>;
  caregiver?: InputMaybe<CaregiverFilterInput>;
  caregiverId?: InputMaybe<ComparableGuidOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<BreastFeedingClubClientFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type BreastFeedingClubClientInput = {
  BreastFeedingClub?: InputMaybe<BreastFeedingClubInput>;
  BreastFeedingClubId: Scalars['UUID'];
  Caregiver?: InputMaybe<CaregiverInput>;
  CaregiverId: Scalars['UUID'];
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type BreastFeedingClubClientSortInput = {
  breastFeedingClub?: InputMaybe<BreastFeedingClubSortInput>;
  breastFeedingClubId?: InputMaybe<SortEnumType>;
  caregiver?: InputMaybe<CaregiverSortInput>;
  caregiverId?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type BreastFeedingClubFilterInput = {
  and?: InputMaybe<Array<BreastFeedingClubFilterInput>>;
  clients?: InputMaybe<ListFilterInputTypeOfBreastFeedingClubClientFilterInput>;
  clientsAttendedConfirmed?: InputMaybe<BooleanOperationFilterInput>;
  clinicId?: InputMaybe<ComparableGuidOperationFilterInput>;
  healthCareWorker?: InputMaybe<HealthCareWorkerFilterInput>;
  healthCareWorkerId?: InputMaybe<ComparableGuidOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  meetingDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  or?: InputMaybe<Array<BreastFeedingClubFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type BreastFeedingClubInput = {
  Clients?: InputMaybe<Array<InputMaybe<BreastFeedingClubClientInput>>>;
  ClientsAttendedConfirmed: Scalars['Boolean'];
  ClinicId: Scalars['UUID'];
  HealthCareWorker?: InputMaybe<HealthCareWorkerInput>;
  HealthCareWorkerId: Scalars['UUID'];
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  MeetingDate: Scalars['DateTime'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type BreastFeedingClubModel = {
  __typename?: 'BreastFeedingClubModel';
  clients?: Maybe<Array<Maybe<CaregiverBaseModel>>>;
  clientsAttendedConfirmed: Scalars['Boolean'];
  id: Scalars['UUID'];
  meetingDate: Scalars['DateTime'];
};

export type BreastFeedingClubPortalModel = {
  __typename?: 'BreastFeedingClubPortalModel';
  totalCaregiversAttended: Scalars['Int'];
  totalClubsHeld: Scalars['Int'];
};

export type BreastFeedingClubSortInput = {
  clientsAttendedConfirmed?: InputMaybe<SortEnumType>;
  clinicId?: InputMaybe<SortEnumType>;
  healthCareWorker?: InputMaybe<HealthCareWorkerSortInput>;
  healthCareWorkerId?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  meetingDate?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type BulkDeactivateResult = {
  __typename?: 'BulkDeactivateResult';
  failed?: Maybe<Array<Maybe<Scalars['String']>>>;
  success?: Maybe<Array<Maybe<Scalars['String']>>>;
};

export type BulkInvitationResult = {
  __typename?: 'BulkInvitationResult';
  failed?: Maybe<Array<Maybe<Scalars['String']>>>;
  success?: Maybe<Array<Maybe<Scalars['String']>>>;
};

export type ChwConnectLeagueModel = {
  __typename?: 'CHWConnectLeagueModel';
  endDate?: Maybe<Scalars['DateTime']>;
  id: Scalars['UUID'];
  leagueTypeId: Scalars['UUID'];
  leagueTypeName?: Maybe<Scalars['String']>;
  name?: Maybe<Scalars['String']>;
  startDate?: Maybe<Scalars['DateTime']>;
};

export type CmsConnectItemModelInput = {
  buttonText?: InputMaybe<Scalars['String']>;
  contentId: Scalars['Int'];
  contentTypeId: Scalars['Int'];
  link?: InputMaybe<Scalars['String']>;
  linkedConnect: Scalars['Int'];
};

export type CmsConnectModelInput = {
  contentId: Scalars['Int'];
  contentTypeId: Scalars['Int'];
  hint?: InputMaybe<Scalars['String']>;
  links?: InputMaybe<Array<InputMaybe<CmsConnectItemModelInput>>>;
  name?: InputMaybe<Scalars['String']>;
  type?: InputMaybe<Scalars['String']>;
};

export type CmsQuestionInput = {
  answer?: InputMaybe<Scalars['String']>;
  question?: InputMaybe<Scalars['String']>;
};

export type CmsVisitDataInput = {
  sections?: InputMaybe<Array<InputMaybe<CmsVisitSectionInput>>>;
  visitName?: InputMaybe<Scalars['String']>;
};

export type CmsVisitDataInputModelInput = {
  eventId?: InputMaybe<Scalars['String']>;
  infantId?: InputMaybe<Scalars['String']>;
  motherId?: InputMaybe<Scalars['String']>;
  visitData?: InputMaybe<CmsVisitDataInput>;
  visitId?: InputMaybe<Scalars['String']>;
};

export type CmsVisitSectionInput = {
  questions?: InputMaybe<Array<InputMaybe<CmsQuestionInput>>>;
  visitSection?: InputMaybe<Scalars['String']>;
};

export type CalendarEvent = {
  __typename?: 'CalendarEvent';
  action?: Maybe<Scalars['String']>;
  allDay: Scalars['Boolean'];
  description?: Maybe<Scalars['String']>;
  end: Scalars['DateTime'];
  eventType?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  name?: Maybe<Scalars['String']>;
  participants?: Maybe<Array<Maybe<CalendarEventParticipant>>>;
  start: Scalars['DateTime'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
  user?: Maybe<ApplicationUser>;
  userId?: Maybe<Scalars['UUID']>;
  visit?: Maybe<Visit>;
};

export type CalendarEventFilterInput = {
  action?: InputMaybe<StringOperationFilterInput>;
  allDay?: InputMaybe<BooleanOperationFilterInput>;
  and?: InputMaybe<Array<CalendarEventFilterInput>>;
  description?: InputMaybe<StringOperationFilterInput>;
  end?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  eventType?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  name?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<CalendarEventFilterInput>>;
  participants?: InputMaybe<ListFilterInputTypeOfCalendarEventParticipantFilterInput>;
  start?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  user?: InputMaybe<ApplicationUserFilterInput>;
  userId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  visit?: InputMaybe<VisitFilterInput>;
};

export type CalendarEventInput = {
  Action?: InputMaybe<Scalars['String']>;
  AllDay: Scalars['Boolean'];
  Description?: InputMaybe<Scalars['String']>;
  End: Scalars['DateTime'];
  EventType?: InputMaybe<Scalars['String']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  Name?: InputMaybe<Scalars['String']>;
  Participants?: InputMaybe<Array<InputMaybe<CalendarEventParticipantInput>>>;
  Start: Scalars['DateTime'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
  User?: InputMaybe<ApplicationUserInput>;
  UserId?: InputMaybe<Scalars['UUID']>;
  Visit?: InputMaybe<VisitInput>;
};

export type CalendarEventModelInput = {
  action?: InputMaybe<Scalars['String']>;
  allDay: Scalars['Boolean'];
  description?: InputMaybe<Scalars['String']>;
  end: Scalars['DateTime'];
  eventType?: InputMaybe<Scalars['String']>;
  id?: InputMaybe<Scalars['String']>;
  name?: InputMaybe<Scalars['String']>;
  participants?: InputMaybe<Array<InputMaybe<CalendarEventParticipantModelInput>>>;
  start: Scalars['DateTime'];
};

export type CalendarEventParticipant = {
  __typename?: 'CalendarEventParticipant';
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  participantUser?: Maybe<ApplicationUser>;
  participantUserId?: Maybe<Scalars['UUID']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
  user?: Maybe<ApplicationUser>;
  userId?: Maybe<Scalars['UUID']>;
};

export type CalendarEventParticipantFilterInput = {
  and?: InputMaybe<Array<CalendarEventParticipantFilterInput>>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<CalendarEventParticipantFilterInput>>;
  participantUser?: InputMaybe<ApplicationUserFilterInput>;
  participantUserId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  user?: InputMaybe<ApplicationUserFilterInput>;
  userId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
};

export type CalendarEventParticipantInput = {
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  ParticipantUser?: InputMaybe<ApplicationUserInput>;
  ParticipantUserId?: InputMaybe<Scalars['UUID']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
  User?: InputMaybe<ApplicationUserInput>;
  UserId?: InputMaybe<Scalars['UUID']>;
};

export type CalendarEventParticipantModelInput = {
  id?: InputMaybe<Scalars['String']>;
  participantUserId: Scalars['UUID'];
};

export type CalendarEventParticipantSortInput = {
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  participantUser?: InputMaybe<ApplicationUserSortInput>;
  participantUserId?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
  user?: InputMaybe<ApplicationUserSortInput>;
  userId?: InputMaybe<SortEnumType>;
};

export type CalendarEventSortInput = {
  action?: InputMaybe<SortEnumType>;
  allDay?: InputMaybe<SortEnumType>;
  description?: InputMaybe<SortEnumType>;
  end?: InputMaybe<SortEnumType>;
  eventType?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  name?: InputMaybe<SortEnumType>;
  start?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
  user?: InputMaybe<ApplicationUserSortInput>;
  userId?: InputMaybe<SortEnumType>;
  visit?: InputMaybe<VisitSortInput>;
};

export type CalendarEventType = {
  __typename?: 'CalendarEventType';
  colour?: Maybe<Scalars['String']>;
  id?: Maybe<Scalars['Int']>;
  name?: Maybe<Scalars['String']>;
};

export type CalendarEventTypeInput = {
  colour?: InputMaybe<Scalars['String']>;
  name?: InputMaybe<Scalars['String']>;
};

export type Caregiver = {
  __typename?: 'Caregiver';
  additionalFirstName?: Maybe<Scalars['String']>;
  additionalPhoneNumber?: Maybe<Scalars['String']>;
  additionalSurname?: Maybe<Scalars['String']>;
  age?: Maybe<Scalars['String']>;
  contribution: Scalars['Boolean'];
  education?: Maybe<Education>;
  educationId?: Maybe<Scalars['UUID']>;
  emergencyContactFirstName?: Maybe<Scalars['String']>;
  emergencyContactPhoneNumber?: Maybe<Scalars['String']>;
  emergencyContactSurname?: Maybe<Scalars['String']>;
  firstName?: Maybe<Scalars['String']>;
  fullName?: Maybe<Scalars['String']>;
  grants?: Maybe<Array<Maybe<Grant>>>;
  healthCareWorker?: Maybe<HealthCareWorker>;
  healthCareWorkerId?: Maybe<Scalars['UUID']>;
  id: Scalars['UUID'];
  idNumber?: Maybe<Scalars['String']>;
  infants?: Maybe<Array<Maybe<Infant>>>;
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  isAllowedCustody: Scalars['Boolean'];
  isMother: Scalars['Boolean'];
  joinReferencePanel: Scalars['Boolean'];
  language?: Maybe<Language>;
  languageId?: Maybe<Scalars['UUID']>;
  mother?: Maybe<Mother>;
  phoneNumber?: Maybe<Scalars['String']>;
  relation?: Maybe<Relation>;
  relationId?: Maybe<Scalars['UUID']>;
  siteAddress?: Maybe<SiteAddress>;
  siteAddressId?: Maybe<Scalars['UUID']>;
  surname?: Maybe<Scalars['String']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
  whatsAppNumber?: Maybe<Scalars['String']>;
};

export type CaregiverBaseModel = {
  __typename?: 'CaregiverBaseModel';
  caregiverId: Scalars['UUID'];
  firstName?: Maybe<Scalars['String']>;
  surname?: Maybe<Scalars['String']>;
};

export type CaregiverClients = {
  __typename?: 'CaregiverClients';
  infants?: Maybe<Array<Maybe<Infant>>>;
  mother?: Maybe<Mother>;
};

export type CaregiverFilterInput = {
  additionalFirstName?: InputMaybe<StringOperationFilterInput>;
  additionalPhoneNumber?: InputMaybe<StringOperationFilterInput>;
  additionalSurname?: InputMaybe<StringOperationFilterInput>;
  age?: InputMaybe<StringOperationFilterInput>;
  and?: InputMaybe<Array<CaregiverFilterInput>>;
  contribution?: InputMaybe<BooleanOperationFilterInput>;
  education?: InputMaybe<EducationFilterInput>;
  educationId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  emergencyContactFirstName?: InputMaybe<StringOperationFilterInput>;
  emergencyContactPhoneNumber?: InputMaybe<StringOperationFilterInput>;
  emergencyContactSurname?: InputMaybe<StringOperationFilterInput>;
  firstName?: InputMaybe<StringOperationFilterInput>;
  fullName?: InputMaybe<StringOperationFilterInput>;
  grants?: InputMaybe<ListFilterInputTypeOfGrantFilterInput>;
  healthCareWorker?: InputMaybe<HealthCareWorkerFilterInput>;
  healthCareWorkerId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  idNumber?: InputMaybe<StringOperationFilterInput>;
  infants?: InputMaybe<ListFilterInputTypeOfInfantFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  isAllowedCustody?: InputMaybe<BooleanOperationFilterInput>;
  isMother?: InputMaybe<BooleanOperationFilterInput>;
  joinReferencePanel?: InputMaybe<BooleanOperationFilterInput>;
  language?: InputMaybe<LanguageFilterInput>;
  languageId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  mother?: InputMaybe<MotherFilterInput>;
  or?: InputMaybe<Array<CaregiverFilterInput>>;
  phoneNumber?: InputMaybe<StringOperationFilterInput>;
  relation?: InputMaybe<RelationFilterInput>;
  relationId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  siteAddress?: InputMaybe<SiteAddressFilterInput>;
  siteAddressId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  surname?: InputMaybe<StringOperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  whatsAppNumber?: InputMaybe<StringOperationFilterInput>;
};

export type CaregiverInput = {
  AdditionalFirstName?: InputMaybe<Scalars['String']>;
  AdditionalPhoneNumber?: InputMaybe<Scalars['String']>;
  AdditionalSurname?: InputMaybe<Scalars['String']>;
  Age?: InputMaybe<Scalars['String']>;
  Contribution: Scalars['Boolean'];
  Education?: InputMaybe<EducationInput>;
  EducationId?: InputMaybe<Scalars['UUID']>;
  EmergencyContactFirstName?: InputMaybe<Scalars['String']>;
  EmergencyContactPhoneNumber?: InputMaybe<Scalars['String']>;
  EmergencyContactSurname?: InputMaybe<Scalars['String']>;
  FirstName?: InputMaybe<Scalars['String']>;
  FullName?: InputMaybe<Scalars['String']>;
  Grants?: InputMaybe<Array<InputMaybe<GrantInput>>>;
  HealthCareWorker?: InputMaybe<HealthCareWorkerInput>;
  HealthCareWorkerId?: InputMaybe<Scalars['UUID']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IdNumber?: InputMaybe<Scalars['String']>;
  Infants?: InputMaybe<Array<InputMaybe<InfantInput>>>;
  IsActive: Scalars['Boolean'];
  IsAllowedCustody: Scalars['Boolean'];
  JoinReferencePanel: Scalars['Boolean'];
  Language?: InputMaybe<LanguageInput>;
  LanguageId?: InputMaybe<Scalars['UUID']>;
  Mother?: InputMaybe<MotherInput>;
  PhoneNumber?: InputMaybe<Scalars['String']>;
  Relation?: InputMaybe<RelationInput>;
  RelationId?: InputMaybe<Scalars['UUID']>;
  SiteAddress?: InputMaybe<SiteAddressInput>;
  SiteAddressId?: InputMaybe<Scalars['UUID']>;
  Surname?: InputMaybe<Scalars['String']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
  WhatsAppNumber?: InputMaybe<Scalars['String']>;
  isMother: Scalars['Boolean'];
};

export type CaregiverModelInput = {
  age?: InputMaybe<Scalars['String']>;
  firstName?: InputMaybe<Scalars['String']>;
  healthCareWorkerId?: InputMaybe<Scalars['UUID']>;
  phoneNumber?: InputMaybe<Scalars['String']>;
  relationId?: InputMaybe<Scalars['String']>;
  siteAddress?: InputMaybe<SiteAddressInput>;
  siteAddressId?: InputMaybe<Scalars['UUID']>;
  surname?: InputMaybe<Scalars['String']>;
  whatsAppNumber?: InputMaybe<Scalars['String']>;
};

export type CaregiverSortInput = {
  additionalFirstName?: InputMaybe<SortEnumType>;
  additionalPhoneNumber?: InputMaybe<SortEnumType>;
  additionalSurname?: InputMaybe<SortEnumType>;
  age?: InputMaybe<SortEnumType>;
  contribution?: InputMaybe<SortEnumType>;
  education?: InputMaybe<EducationSortInput>;
  educationId?: InputMaybe<SortEnumType>;
  emergencyContactFirstName?: InputMaybe<SortEnumType>;
  emergencyContactPhoneNumber?: InputMaybe<SortEnumType>;
  emergencyContactSurname?: InputMaybe<SortEnumType>;
  firstName?: InputMaybe<SortEnumType>;
  fullName?: InputMaybe<SortEnumType>;
  healthCareWorker?: InputMaybe<HealthCareWorkerSortInput>;
  healthCareWorkerId?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  idNumber?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  isAllowedCustody?: InputMaybe<SortEnumType>;
  isMother?: InputMaybe<SortEnumType>;
  joinReferencePanel?: InputMaybe<SortEnumType>;
  language?: InputMaybe<LanguageSortInput>;
  languageId?: InputMaybe<SortEnumType>;
  mother?: InputMaybe<MotherSortInput>;
  phoneNumber?: InputMaybe<SortEnumType>;
  relation?: InputMaybe<RelationSortInput>;
  relationId?: InputMaybe<SortEnumType>;
  siteAddress?: InputMaybe<SiteAddressSortInput>;
  siteAddressId?: InputMaybe<SortEnumType>;
  surname?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
  whatsAppNumber?: InputMaybe<SortEnumType>;
};

export type ChildClientsModel = {
  __typename?: 'ChildClientsModel';
  totalHeightMeasured: Scalars['Int'];
  totalMUACMeasured: Scalars['Int'];
  totalSupportGrant: Scalars['Int'];
  totalUpToDateDeworming: Scalars['Int'];
  totalUpToDateImmunisations: Scalars['Int'];
  totalUpToDateVitaminA: Scalars['Int'];
  totalWeightMeasured: Scalars['Int'];
};

export type ClientRegistrationModel = {
  __typename?: 'ClientRegistrationModel';
  totalChildFoldersOpened: Scalars['Int'];
  totalMotherFoldersBefore20WeeksOpened: Scalars['Int'];
  totalMotherFoldersOpened: Scalars['Int'];
};

export type ClientSummary = {
  __typename?: 'ClientSummary';
  documentData?: Maybe<Array<Maybe<VisitDataStatus>>>;
  order: Scalars['Int'];
  summaryData?: Maybe<Array<Maybe<VisitDataStatus>>>;
  visitName?: Maybe<Scalars['String']>;
};

export type ClientSummaryByPriority = {
  __typename?: 'ClientSummaryByPriority';
  areaName?: Maybe<Scalars['String']>;
  color?: Maybe<Scalars['String']>;
  documentData?: Maybe<Array<Maybe<VisitDataStatus>>>;
  order: Scalars['Int'];
  summaryData?: Maybe<Array<Maybe<VisitDataStatus>>>;
};

export type Clinic = {
  __typename?: 'Clinic';
  clinicMeetings?: Maybe<Array<Maybe<ClinicMeeting>>>;
  emergencyContactNumber?: Maybe<Scalars['String']>;
  emergencyContactPerson?: Maybe<Scalars['String']>;
  healthCareWorkers?: Maybe<Array<Maybe<HealthCareWorker>>>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  leagues?: Maybe<Array<Maybe<ClinicLeague>>>;
  name?: Maybe<Scalars['String']>;
  phoneNumber?: Maybe<Scalars['String']>;
  siteAddress?: Maybe<SiteAddress>;
  siteAddressId?: Maybe<Scalars['UUID']>;
  subDistrict?: Maybe<SubDistrict>;
  subDistrictId?: Maybe<Scalars['UUID']>;
  teamLeads?: Maybe<Array<Maybe<ClinicTeamLead>>>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type ClinicFilterInput = {
  and?: InputMaybe<Array<ClinicFilterInput>>;
  clinicMeetings?: InputMaybe<ListFilterInputTypeOfClinicMeetingFilterInput>;
  emergencyContactNumber?: InputMaybe<StringOperationFilterInput>;
  emergencyContactPerson?: InputMaybe<StringOperationFilterInput>;
  healthCareWorkers?: InputMaybe<ListFilterInputTypeOfHealthCareWorkerFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  leagues?: InputMaybe<ListFilterInputTypeOfClinicLeagueFilterInput>;
  name?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<ClinicFilterInput>>;
  phoneNumber?: InputMaybe<StringOperationFilterInput>;
  siteAddress?: InputMaybe<SiteAddressFilterInput>;
  siteAddressId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  subDistrict?: InputMaybe<SubDistrictFilterInput>;
  subDistrictId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  teamLeads?: InputMaybe<ListFilterInputTypeOfClinicTeamLeadFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type ClinicInput = {
  ClinicMeetings?: InputMaybe<Array<InputMaybe<ClinicMeetingInput>>>;
  EmergencyContactNumber?: InputMaybe<Scalars['String']>;
  EmergencyContactPerson?: InputMaybe<Scalars['String']>;
  HealthCareWorkers?: InputMaybe<Array<InputMaybe<HealthCareWorkerInput>>>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  Leagues?: InputMaybe<Array<InputMaybe<ClinicLeagueInput>>>;
  Name?: InputMaybe<Scalars['String']>;
  PhoneNumber?: InputMaybe<Scalars['String']>;
  SiteAddress?: InputMaybe<SiteAddressInput>;
  SiteAddressId?: InputMaybe<Scalars['UUID']>;
  SubDistrict?: InputMaybe<SubDistrictInput>;
  SubDistrictId?: InputMaybe<Scalars['UUID']>;
  TeamLeads?: InputMaybe<Array<InputMaybe<ClinicTeamLeadInput>>>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type ClinicLeague = {
  __typename?: 'ClinicLeague';
  clinic?: Maybe<Clinic>;
  clinicId: Scalars['UUID'];
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  league?: Maybe<League>;
  leagueId: Scalars['UUID'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type ClinicLeagueFilterInput = {
  and?: InputMaybe<Array<ClinicLeagueFilterInput>>;
  clinic?: InputMaybe<ClinicFilterInput>;
  clinicId?: InputMaybe<ComparableGuidOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  league?: InputMaybe<LeagueFilterInput>;
  leagueId?: InputMaybe<ComparableGuidOperationFilterInput>;
  or?: InputMaybe<Array<ClinicLeagueFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type ClinicLeagueInput = {
  Clinic?: InputMaybe<ClinicInput>;
  ClinicId: Scalars['UUID'];
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  League?: InputMaybe<LeagueInput>;
  LeagueId: Scalars['UUID'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type ClinicLeagueSortInput = {
  clinic?: InputMaybe<ClinicSortInput>;
  clinicId?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  league?: InputMaybe<LeagueSortInput>;
  leagueId?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type ClinicMeeting = {
  __typename?: 'ClinicMeeting';
  clinic?: Maybe<Clinic>;
  clinicId: Scalars['UUID'];
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  meetingDate: Scalars['DateTime'];
  meetingType?: Maybe<MeetingType>;
  meetingTypeId: Scalars['UUID'];
  participantsInField?: Maybe<Array<Maybe<ClinicMeetingParticipantInField>>>;
  participantsOptedOut?: Maybe<Array<Maybe<ClinicMeetingParticipantOptedOut>>>;
  positiveStory?: Maybe<Scalars['String']>;
  reportingIssue?: Maybe<Scalars['String']>;
  teamLead?: Maybe<TeamLead>;
  teamLeadId: Scalars['UUID'];
  totalSupportVisits: Scalars['Int'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type ClinicMeetingFilterInput = {
  and?: InputMaybe<Array<ClinicMeetingFilterInput>>;
  clinic?: InputMaybe<ClinicFilterInput>;
  clinicId?: InputMaybe<ComparableGuidOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  meetingDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  meetingType?: InputMaybe<MeetingTypeFilterInput>;
  meetingTypeId?: InputMaybe<ComparableGuidOperationFilterInput>;
  or?: InputMaybe<Array<ClinicMeetingFilterInput>>;
  participantsInField?: InputMaybe<ListFilterInputTypeOfClinicMeetingParticipantInFieldFilterInput>;
  participantsOptedOut?: InputMaybe<ListFilterInputTypeOfClinicMeetingParticipantOptedOutFilterInput>;
  positiveStory?: InputMaybe<StringOperationFilterInput>;
  reportingIssue?: InputMaybe<StringOperationFilterInput>;
  teamLead?: InputMaybe<TeamLeadFilterInput>;
  teamLeadId?: InputMaybe<ComparableGuidOperationFilterInput>;
  totalSupportVisits?: InputMaybe<ComparableInt32OperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type ClinicMeetingInput = {
  Clinic?: InputMaybe<ClinicInput>;
  ClinicId: Scalars['UUID'];
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  MeetingDate: Scalars['DateTime'];
  MeetingType?: InputMaybe<MeetingTypeInput>;
  MeetingTypeId: Scalars['UUID'];
  ParticipantsInField?: InputMaybe<Array<InputMaybe<ClinicMeetingParticipantInFieldInput>>>;
  ParticipantsOptedOut?: InputMaybe<Array<InputMaybe<ClinicMeetingParticipantOptedOutInput>>>;
  PositiveStory?: InputMaybe<Scalars['String']>;
  ReportingIssue?: InputMaybe<Scalars['String']>;
  TeamLead?: InputMaybe<TeamLeadInput>;
  TeamLeadId: Scalars['UUID'];
  TotalSupportVisits: Scalars['Int'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type ClinicMeetingParticipantInField = {
  __typename?: 'ClinicMeetingParticipantInField';
  clinicMeeting?: Maybe<ClinicMeeting>;
  clinicMeetingId: Scalars['UUID'];
  healthCareWorker?: Maybe<HealthCareWorker>;
  healthCareWorkerId: Scalars['UUID'];
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type ClinicMeetingParticipantInFieldFilterInput = {
  and?: InputMaybe<Array<ClinicMeetingParticipantInFieldFilterInput>>;
  clinicMeeting?: InputMaybe<ClinicMeetingFilterInput>;
  clinicMeetingId?: InputMaybe<ComparableGuidOperationFilterInput>;
  healthCareWorker?: InputMaybe<HealthCareWorkerFilterInput>;
  healthCareWorkerId?: InputMaybe<ComparableGuidOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<ClinicMeetingParticipantInFieldFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type ClinicMeetingParticipantInFieldInput = {
  ClinicMeeting?: InputMaybe<ClinicMeetingInput>;
  ClinicMeetingId: Scalars['UUID'];
  HealthCareWorker?: InputMaybe<HealthCareWorkerInput>;
  HealthCareWorkerId: Scalars['UUID'];
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type ClinicMeetingParticipantInFieldSortInput = {
  clinicMeeting?: InputMaybe<ClinicMeetingSortInput>;
  clinicMeetingId?: InputMaybe<SortEnumType>;
  healthCareWorker?: InputMaybe<HealthCareWorkerSortInput>;
  healthCareWorkerId?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type ClinicMeetingParticipantOptedOut = {
  __typename?: 'ClinicMeetingParticipantOptedOut';
  clinicMeeting?: Maybe<ClinicMeeting>;
  clinicMeetingId: Scalars['UUID'];
  healthCareWorker?: Maybe<HealthCareWorker>;
  healthCareWorkerId: Scalars['UUID'];
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type ClinicMeetingParticipantOptedOutFilterInput = {
  and?: InputMaybe<Array<ClinicMeetingParticipantOptedOutFilterInput>>;
  clinicMeeting?: InputMaybe<ClinicMeetingFilterInput>;
  clinicMeetingId?: InputMaybe<ComparableGuidOperationFilterInput>;
  healthCareWorker?: InputMaybe<HealthCareWorkerFilterInput>;
  healthCareWorkerId?: InputMaybe<ComparableGuidOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<ClinicMeetingParticipantOptedOutFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type ClinicMeetingParticipantOptedOutInput = {
  ClinicMeeting?: InputMaybe<ClinicMeetingInput>;
  ClinicMeetingId: Scalars['UUID'];
  HealthCareWorker?: InputMaybe<HealthCareWorkerInput>;
  HealthCareWorkerId: Scalars['UUID'];
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type ClinicMeetingParticipantOptedOutSortInput = {
  clinicMeeting?: InputMaybe<ClinicMeetingSortInput>;
  clinicMeetingId?: InputMaybe<SortEnumType>;
  healthCareWorker?: InputMaybe<HealthCareWorkerSortInput>;
  healthCareWorkerId?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type ClinicMeetingSortInput = {
  clinic?: InputMaybe<ClinicSortInput>;
  clinicId?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  meetingDate?: InputMaybe<SortEnumType>;
  meetingType?: InputMaybe<MeetingTypeSortInput>;
  meetingTypeId?: InputMaybe<SortEnumType>;
  positiveStory?: InputMaybe<SortEnumType>;
  reportingIssue?: InputMaybe<SortEnumType>;
  teamLead?: InputMaybe<TeamLeadSortInput>;
  teamLeadId?: InputMaybe<SortEnumType>;
  totalSupportVisits?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type ClinicMemberModel = {
  __typename?: 'ClinicMemberModel';
  firstName?: Maybe<Scalars['String']>;
  healthCareWorkerId: Scalars['UUID'];
  phoneNumber?: Maybe<Scalars['String']>;
  profileImageUrl?: Maybe<Scalars['String']>;
  shareContactInfo: Scalars['Boolean'];
  surname?: Maybe<Scalars['String']>;
  welcomeMessage?: Maybe<Scalars['String']>;
  whatsAppNumber?: Maybe<Scalars['String']>;
};

export type ClinicModel = {
  __typename?: 'ClinicModel';
  clinicMembers?: Maybe<Array<Maybe<ClinicMemberModel>>>;
  id: Scalars['UUID'];
  league?: Maybe<ChwConnectLeagueModel>;
  name?: Maybe<Scalars['String']>;
  phoneNumber?: Maybe<Scalars['String']>;
  points?: Maybe<ClinicPointsModel>;
  siteAddress?: Maybe<SiteAddressModel>;
  teamLeads?: Maybe<Array<Maybe<TeamLeadModel>>>;
};

export type ClinicPointsModel = {
  __typename?: 'ClinicPointsModel';
  leagueRanking: Scalars['Int'];
  maxPointsTotal: Scalars['Int'];
  points?: Maybe<Array<Maybe<PointsCategoryModel>>>;
  pointsTotal: Scalars['Int'];
};

export type ClinicReportModel = {
  __typename?: 'ClinicReportModel';
  childrenClinicHigherThan50Perc?: Maybe<Scalars['String']>;
  childrenClinicLowerThan50Perc: Scalars['Float'];
  childrenTargetPerc: Scalars['Float'];
  childrenTargetPercColor?: Maybe<Scalars['String']>;
  childrenTeamsBottomPerc: Scalars['Float'];
  childrenTeamsTopPerc: Scalars['Float'];
  childrenTopTeamPerc: Scalars['Float'];
  leagueRanking: Scalars['Int'];
  maxPointsTotal: Scalars['Int'];
  momsClinicHigherThan50Perc?: Maybe<Scalars['String']>;
  momsClinicLowerThan50Perc: Scalars['Float'];
  momsTargetPerc: Scalars['Float'];
  momsTargetPercColor?: Maybe<Scalars['String']>;
  momsTeamsBottomPerc: Scalars['Float'];
  momsTeamsTopPerc: Scalars['Float'];
  momsTopTeamPerc: Scalars['Float'];
  pointsTotal: Scalars['Int'];
  totalHCWs: Scalars['Int'];
};

export type ClinicSortInput = {
  emergencyContactNumber?: InputMaybe<SortEnumType>;
  emergencyContactPerson?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  name?: InputMaybe<SortEnumType>;
  phoneNumber?: InputMaybe<SortEnumType>;
  siteAddress?: InputMaybe<SiteAddressSortInput>;
  siteAddressId?: InputMaybe<SortEnumType>;
  subDistrict?: InputMaybe<SubDistrictSortInput>;
  subDistrictId?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type ClinicTeamLead = {
  __typename?: 'ClinicTeamLead';
  clinic?: Maybe<Clinic>;
  clinicId: Scalars['UUID'];
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  teamLead?: Maybe<TeamLead>;
  teamLeadId: Scalars['UUID'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
  welcomeMessage?: Maybe<Scalars['String']>;
};

export type ClinicTeamLeadFilterInput = {
  and?: InputMaybe<Array<ClinicTeamLeadFilterInput>>;
  clinic?: InputMaybe<ClinicFilterInput>;
  clinicId?: InputMaybe<ComparableGuidOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<ClinicTeamLeadFilterInput>>;
  teamLead?: InputMaybe<TeamLeadFilterInput>;
  teamLeadId?: InputMaybe<ComparableGuidOperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  welcomeMessage?: InputMaybe<StringOperationFilterInput>;
};

export type ClinicTeamLeadInput = {
  Clinic?: InputMaybe<ClinicInput>;
  ClinicId: Scalars['UUID'];
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  TeamLead?: InputMaybe<TeamLeadInput>;
  TeamLeadId: Scalars['UUID'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
  WelcomeMessage?: InputMaybe<Scalars['String']>;
};

export type ClinicTeamLeadSortInput = {
  clinic?: InputMaybe<ClinicSortInput>;
  clinicId?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  teamLead?: InputMaybe<TeamLeadSortInput>;
  teamLeadId?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
  welcomeMessage?: InputMaybe<SortEnumType>;
};

export type ClinicVisitReportModel = {
  __typename?: 'ClinicVisitReportModel';
  breastFeedingClub?: Maybe<BreastFeedingClubPortalModel>;
  childClients?: Maybe<ChildClientsModel>;
  clientRegistration?: Maybe<ClientRegistrationModel>;
  pregnantMoms?: Maybe<PregnantMomsModel>;
};

export type ClinicWithPointsModel = {
  __typename?: 'ClinicWithPointsModel';
  id: Scalars['UUID'];
  leagueRanking: Scalars['Int'];
  name?: Maybe<Scalars['String']>;
  pointsTotal: Scalars['Int'];
  subDistrictName?: Maybe<Scalars['String']>;
  teamLeads?: Maybe<Array<Maybe<BaseTeamLeadModel>>>;
};

export type Club = {
  __typename?: 'Club';
  clubLeaders?: Maybe<Array<Maybe<ClubLeader>>>;
  clubMembers?: Maybe<Array<Maybe<ClubMember>>>;
  clubPoints?: Maybe<Array<Maybe<ClubPoints>>>;
  clubSupport?: Maybe<Array<Maybe<ClubSupport>>>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  league?: Maybe<League>;
  leagueId?: Maybe<Scalars['UUID']>;
  name?: Maybe<Scalars['String']>;
  numberOfMembers: Scalars['Int'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
  user?: Maybe<ApplicationUser>;
  userId?: Maybe<Scalars['UUID']>;
};

export type ClubActivityUpload = {
  __typename?: 'ClubActivityUpload';
  club?: Maybe<Club>;
  clubActivityUploadType?: Maybe<ClubActivityUploadType>;
  clubActivityUploadTypeId: Scalars['UUID'];
  clubId: Scalars['UUID'];
  description?: Maybe<Scalars['String']>;
  document?: Maybe<Document>;
  documentId: Scalars['UUID'];
  id: Scalars['UUID'];
  imageApproved: Scalars['Boolean'];
  imageRating: Scalars['Float'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  month: Scalars['Int'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
  year: Scalars['Int'];
};

export type ClubActivityUploadFilterInput = {
  and?: InputMaybe<Array<ClubActivityUploadFilterInput>>;
  club?: InputMaybe<ClubFilterInput>;
  clubActivityUploadType?: InputMaybe<ClubActivityUploadTypeFilterInput>;
  clubActivityUploadTypeId?: InputMaybe<ComparableGuidOperationFilterInput>;
  clubId?: InputMaybe<ComparableGuidOperationFilterInput>;
  description?: InputMaybe<StringOperationFilterInput>;
  document?: InputMaybe<DocumentFilterInput>;
  documentId?: InputMaybe<ComparableGuidOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  imageApproved?: InputMaybe<BooleanOperationFilterInput>;
  imageRating?: InputMaybe<ComparableDoubleOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  month?: InputMaybe<ComparableInt32OperationFilterInput>;
  or?: InputMaybe<Array<ClubActivityUploadFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  year?: InputMaybe<ComparableInt32OperationFilterInput>;
};

export type ClubActivityUploadInput = {
  Club?: InputMaybe<ClubInput>;
  ClubActivityUploadType?: InputMaybe<ClubActivityUploadTypeInput>;
  ClubActivityUploadTypeId: Scalars['UUID'];
  ClubId: Scalars['UUID'];
  Description?: InputMaybe<Scalars['String']>;
  Document?: InputMaybe<DocumentInput>;
  DocumentId: Scalars['UUID'];
  Id?: InputMaybe<Scalars['UUID']>;
  ImageApproved: Scalars['Boolean'];
  ImageRating: Scalars['Float'];
  IsActive: Scalars['Boolean'];
  Month: Scalars['Int'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
  Year: Scalars['Int'];
};

export type ClubActivityUploadSortInput = {
  club?: InputMaybe<ClubSortInput>;
  clubActivityUploadType?: InputMaybe<ClubActivityUploadTypeSortInput>;
  clubActivityUploadTypeId?: InputMaybe<SortEnumType>;
  clubId?: InputMaybe<SortEnumType>;
  description?: InputMaybe<SortEnumType>;
  document?: InputMaybe<DocumentSortInput>;
  documentId?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  imageApproved?: InputMaybe<SortEnumType>;
  imageRating?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  month?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
  year?: InputMaybe<SortEnumType>;
};

export type ClubActivityUploadType = {
  __typename?: 'ClubActivityUploadType';
  description?: Maybe<Scalars['String']>;
  enumId: FileTypeEnum;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  name?: Maybe<Scalars['String']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type ClubActivityUploadTypeFilterInput = {
  and?: InputMaybe<Array<ClubActivityUploadTypeFilterInput>>;
  description?: InputMaybe<StringOperationFilterInput>;
  enumId?: InputMaybe<FileTypeEnumOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  name?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<ClubActivityUploadTypeFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type ClubActivityUploadTypeInput = {
  Description?: InputMaybe<Scalars['String']>;
  EnumId: FileTypeEnum;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  Name?: InputMaybe<Scalars['String']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type ClubActivityUploadTypeSortInput = {
  description?: InputMaybe<SortEnumType>;
  enumId?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  name?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type ClubFilterInput = {
  and?: InputMaybe<Array<ClubFilterInput>>;
  clubLeaders?: InputMaybe<ListFilterInputTypeOfClubLeaderFilterInput>;
  clubMembers?: InputMaybe<ListFilterInputTypeOfClubMemberFilterInput>;
  clubPoints?: InputMaybe<ListFilterInputTypeOfClubPointsFilterInput>;
  clubSupport?: InputMaybe<ListFilterInputTypeOfClubSupportFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  league?: InputMaybe<LeagueFilterInput>;
  leagueId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  name?: InputMaybe<StringOperationFilterInput>;
  numberOfMembers?: InputMaybe<ComparableInt32OperationFilterInput>;
  or?: InputMaybe<Array<ClubFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  user?: InputMaybe<ApplicationUserFilterInput>;
  userId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
};

export type ClubInput = {
  ClubLeaders?: InputMaybe<Array<InputMaybe<ClubLeaderInput>>>;
  ClubMembers?: InputMaybe<Array<InputMaybe<ClubMemberInput>>>;
  ClubPoints?: InputMaybe<Array<InputMaybe<ClubPointsInput>>>;
  ClubSupport?: InputMaybe<Array<InputMaybe<ClubSupportInput>>>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  League?: InputMaybe<LeagueInput>;
  LeagueId?: InputMaybe<Scalars['UUID']>;
  Name?: InputMaybe<Scalars['String']>;
  NumberOfMembers: Scalars['Int'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
  User?: InputMaybe<ApplicationUserInput>;
  UserId?: InputMaybe<Scalars['UUID']>;
};

export type ClubLeader = {
  __typename?: 'ClubLeader';
  club?: Maybe<Club>;
  clubId: Scalars['UUID'];
  dateAccepted?: Maybe<Scalars['DateTime']>;
  dateAssigned?: Maybe<Scalars['DateTime']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  practitioner?: Maybe<HealthCareWorker>;
  practitionerId: Scalars['UUID'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type ClubLeaderFilterInput = {
  and?: InputMaybe<Array<ClubLeaderFilterInput>>;
  club?: InputMaybe<ClubFilterInput>;
  clubId?: InputMaybe<ComparableGuidOperationFilterInput>;
  dateAccepted?: InputMaybe<ComparableNullableOfDateTimeOperationFilterInput>;
  dateAssigned?: InputMaybe<ComparableNullableOfDateTimeOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<ClubLeaderFilterInput>>;
  practitioner?: InputMaybe<HealthCareWorkerFilterInput>;
  practitionerId?: InputMaybe<ComparableGuidOperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type ClubLeaderInput = {
  Club?: InputMaybe<ClubInput>;
  ClubId: Scalars['UUID'];
  DateAccepted?: InputMaybe<Scalars['DateTime']>;
  DateAssigned?: InputMaybe<Scalars['DateTime']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  Practitioner?: InputMaybe<HealthCareWorkerInput>;
  PractitionerId: Scalars['UUID'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type ClubLeaderSortInput = {
  club?: InputMaybe<ClubSortInput>;
  clubId?: InputMaybe<SortEnumType>;
  dateAccepted?: InputMaybe<SortEnumType>;
  dateAssigned?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  practitioner?: InputMaybe<HealthCareWorkerSortInput>;
  practitionerId?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type ClubMeeting = {
  __typename?: 'ClubMeeting';
  club?: Maybe<Club>;
  clubId: Scalars['UUID'];
  clubLeaderContacted: Scalars['Boolean'];
  clubMeetingRegister?: Maybe<Array<Maybe<ClubMeetingRegister>>>;
  coachAttended: Scalars['Boolean'];
  contentValueId?: Maybe<Scalars['Int']>;
  eventId?: Maybe<Scalars['UUID']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  meetingDate?: Maybe<Scalars['DateTime']>;
  meetingNotes?: Maybe<Scalars['String']>;
  meetingType?: Maybe<MeetingType>;
  meetingTypeId?: Maybe<Scalars['UUID']>;
  name?: Maybe<Scalars['String']>;
  otherDescription?: Maybe<Scalars['String']>;
  totalCaregiversAttended: Scalars['Int'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type ClubMeetingFilterInput = {
  and?: InputMaybe<Array<ClubMeetingFilterInput>>;
  club?: InputMaybe<ClubFilterInput>;
  clubId?: InputMaybe<ComparableGuidOperationFilterInput>;
  clubLeaderContacted?: InputMaybe<BooleanOperationFilterInput>;
  clubMeetingRegister?: InputMaybe<ListFilterInputTypeOfClubMeetingRegisterFilterInput>;
  coachAttended?: InputMaybe<BooleanOperationFilterInput>;
  contentValueId?: InputMaybe<ComparableNullableOfInt32OperationFilterInput>;
  eventId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  meetingDate?: InputMaybe<ComparableNullableOfDateTimeOperationFilterInput>;
  meetingNotes?: InputMaybe<StringOperationFilterInput>;
  meetingType?: InputMaybe<MeetingTypeFilterInput>;
  meetingTypeId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  name?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<ClubMeetingFilterInput>>;
  otherDescription?: InputMaybe<StringOperationFilterInput>;
  totalCaregiversAttended?: InputMaybe<ComparableInt32OperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type ClubMeetingInput = {
  Club?: InputMaybe<ClubInput>;
  ClubId: Scalars['UUID'];
  ClubLeaderContacted: Scalars['Boolean'];
  ClubMeetingRegister?: InputMaybe<Array<InputMaybe<ClubMeetingRegisterInput>>>;
  CoachAttended: Scalars['Boolean'];
  ContentValueId?: InputMaybe<Scalars['Int']>;
  EventId?: InputMaybe<Scalars['UUID']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  MeetingDate?: InputMaybe<Scalars['DateTime']>;
  MeetingNotes?: InputMaybe<Scalars['String']>;
  MeetingType?: InputMaybe<MeetingTypeInput>;
  MeetingTypeId?: InputMaybe<Scalars['UUID']>;
  Name?: InputMaybe<Scalars['String']>;
  OtherDescription?: InputMaybe<Scalars['String']>;
  TotalCaregiversAttended: Scalars['Int'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type ClubMeetingRegister = {
  __typename?: 'ClubMeetingRegister';
  attended: Scalars['Boolean'];
  clubMeeting?: Maybe<ClubMeeting>;
  clubMeetingId: Scalars['UUID'];
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  practitioner?: Maybe<HealthCareWorker>;
  practitionerId?: Maybe<Scalars['UUID']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type ClubMeetingRegisterFilterInput = {
  and?: InputMaybe<Array<ClubMeetingRegisterFilterInput>>;
  attended?: InputMaybe<BooleanOperationFilterInput>;
  clubMeeting?: InputMaybe<ClubMeetingFilterInput>;
  clubMeetingId?: InputMaybe<ComparableGuidOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<ClubMeetingRegisterFilterInput>>;
  practitioner?: InputMaybe<HealthCareWorkerFilterInput>;
  practitionerId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type ClubMeetingRegisterInput = {
  Attended: Scalars['Boolean'];
  ClubMeeting?: InputMaybe<ClubMeetingInput>;
  ClubMeetingId: Scalars['UUID'];
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  Practitioner?: InputMaybe<HealthCareWorkerInput>;
  PractitionerId?: InputMaybe<Scalars['UUID']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type ClubMeetingRegisterSortInput = {
  attended?: InputMaybe<SortEnumType>;
  clubMeeting?: InputMaybe<ClubMeetingSortInput>;
  clubMeetingId?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  practitioner?: InputMaybe<HealthCareWorkerSortInput>;
  practitionerId?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type ClubMeetingSortInput = {
  club?: InputMaybe<ClubSortInput>;
  clubId?: InputMaybe<SortEnumType>;
  clubLeaderContacted?: InputMaybe<SortEnumType>;
  coachAttended?: InputMaybe<SortEnumType>;
  contentValueId?: InputMaybe<SortEnumType>;
  eventId?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  meetingDate?: InputMaybe<SortEnumType>;
  meetingNotes?: InputMaybe<SortEnumType>;
  meetingType?: InputMaybe<MeetingTypeSortInput>;
  meetingTypeId?: InputMaybe<SortEnumType>;
  name?: InputMaybe<SortEnumType>;
  otherDescription?: InputMaybe<SortEnumType>;
  totalCaregiversAttended?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type ClubMember = {
  __typename?: 'ClubMember';
  club?: Maybe<Club>;
  clubId: Scalars['UUID'];
  dateClubJoined?: Maybe<Scalars['DateTime']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  isNewInClub?: Maybe<Scalars['Boolean']>;
  practitioner?: Maybe<HealthCareWorker>;
  practitionerId: Scalars['UUID'];
  shareContactInfo: Scalars['Boolean'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
  welcomeMessage?: Maybe<Scalars['String']>;
};

export type ClubMemberFilterInput = {
  and?: InputMaybe<Array<ClubMemberFilterInput>>;
  club?: InputMaybe<ClubFilterInput>;
  clubId?: InputMaybe<ComparableGuidOperationFilterInput>;
  dateClubJoined?: InputMaybe<ComparableNullableOfDateTimeOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  isNewInClub?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<ClubMemberFilterInput>>;
  practitioner?: InputMaybe<HealthCareWorkerFilterInput>;
  practitionerId?: InputMaybe<ComparableGuidOperationFilterInput>;
  shareContactInfo?: InputMaybe<BooleanOperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  welcomeMessage?: InputMaybe<StringOperationFilterInput>;
};

export type ClubMemberInput = {
  Club?: InputMaybe<ClubInput>;
  ClubId: Scalars['UUID'];
  DateClubJoined?: InputMaybe<Scalars['DateTime']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  IsNewInClub?: InputMaybe<Scalars['Boolean']>;
  Practitioner?: InputMaybe<HealthCareWorkerInput>;
  PractitionerId: Scalars['UUID'];
  ShareContactInfo: Scalars['Boolean'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
  WelcomeMessage?: InputMaybe<Scalars['String']>;
};

export type ClubMemberSortInput = {
  club?: InputMaybe<ClubSortInput>;
  clubId?: InputMaybe<SortEnumType>;
  dateClubJoined?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  isNewInClub?: InputMaybe<SortEnumType>;
  practitioner?: InputMaybe<HealthCareWorkerSortInput>;
  practitionerId?: InputMaybe<SortEnumType>;
  shareContactInfo?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
  welcomeMessage?: InputMaybe<SortEnumType>;
};

export type ClubPoints = {
  __typename?: 'ClubPoints';
  club?: Maybe<Club>;
  clubId: Scalars['UUID'];
  clubPointsLibrary?: Maybe<ClubPointsLibrary>;
  clubPointsLibraryId: Scalars['UUID'];
  comment?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  month: Scalars['Int'];
  points: Scalars['Int'];
  pointsYTD: Scalars['Int'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
  user?: Maybe<ApplicationUser>;
  userId?: Maybe<Scalars['UUID']>;
  year: Scalars['Int'];
};

export type ClubPointsFilterInput = {
  and?: InputMaybe<Array<ClubPointsFilterInput>>;
  club?: InputMaybe<ClubFilterInput>;
  clubId?: InputMaybe<ComparableGuidOperationFilterInput>;
  clubPointsLibrary?: InputMaybe<ClubPointsLibraryFilterInput>;
  clubPointsLibraryId?: InputMaybe<ComparableGuidOperationFilterInput>;
  comment?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  month?: InputMaybe<ComparableInt32OperationFilterInput>;
  or?: InputMaybe<Array<ClubPointsFilterInput>>;
  points?: InputMaybe<ComparableInt32OperationFilterInput>;
  pointsYTD?: InputMaybe<ComparableInt32OperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  user?: InputMaybe<ApplicationUserFilterInput>;
  userId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  year?: InputMaybe<ComparableInt32OperationFilterInput>;
};

export type ClubPointsInput = {
  Club?: InputMaybe<ClubInput>;
  ClubId: Scalars['UUID'];
  ClubPointsLibrary?: InputMaybe<ClubPointsLibraryInput>;
  ClubPointsLibraryId: Scalars['UUID'];
  Comment?: InputMaybe<Scalars['String']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  Month: Scalars['Int'];
  Points: Scalars['Int'];
  PointsYTD: Scalars['Int'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
  User?: InputMaybe<ApplicationUserInput>;
  UserId?: InputMaybe<Scalars['UUID']>;
  Year: Scalars['Int'];
};

export type ClubPointsLibrary = {
  __typename?: 'ClubPointsLibrary';
  activity?: Maybe<Scalars['String']>;
  calculatedAtMonthEnd: Scalars['Boolean'];
  calculatedAtYearEnd: Scalars['Boolean'];
  description?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  maxPointsYearly: Scalars['Int'];
  points: Scalars['Int'];
  subActivity?: Maybe<Scalars['String']>;
  type?: Maybe<Scalars['String']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type ClubPointsLibraryFilterInput = {
  activity?: InputMaybe<StringOperationFilterInput>;
  and?: InputMaybe<Array<ClubPointsLibraryFilterInput>>;
  calculatedAtMonthEnd?: InputMaybe<BooleanOperationFilterInput>;
  calculatedAtYearEnd?: InputMaybe<BooleanOperationFilterInput>;
  description?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  maxPointsYearly?: InputMaybe<ComparableInt32OperationFilterInput>;
  or?: InputMaybe<Array<ClubPointsLibraryFilterInput>>;
  points?: InputMaybe<ComparableInt32OperationFilterInput>;
  subActivity?: InputMaybe<StringOperationFilterInput>;
  type?: InputMaybe<StringOperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type ClubPointsLibraryInput = {
  Activity?: InputMaybe<Scalars['String']>;
  CalculatedAtMonthEnd: Scalars['Boolean'];
  CalculatedAtYearEnd: Scalars['Boolean'];
  Description?: InputMaybe<Scalars['String']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  MaxPointsYearly: Scalars['Int'];
  Points: Scalars['Int'];
  SubActivity?: InputMaybe<Scalars['String']>;
  Type?: InputMaybe<Scalars['String']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type ClubPointsLibrarySortInput = {
  activity?: InputMaybe<SortEnumType>;
  calculatedAtMonthEnd?: InputMaybe<SortEnumType>;
  calculatedAtYearEnd?: InputMaybe<SortEnumType>;
  description?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  maxPointsYearly?: InputMaybe<SortEnumType>;
  points?: InputMaybe<SortEnumType>;
  subActivity?: InputMaybe<SortEnumType>;
  type?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type ClubPointsSortInput = {
  club?: InputMaybe<ClubSortInput>;
  clubId?: InputMaybe<SortEnumType>;
  clubPointsLibrary?: InputMaybe<ClubPointsLibrarySortInput>;
  clubPointsLibraryId?: InputMaybe<SortEnumType>;
  comment?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  month?: InputMaybe<SortEnumType>;
  points?: InputMaybe<SortEnumType>;
  pointsYTD?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
  user?: InputMaybe<ApplicationUserSortInput>;
  userId?: InputMaybe<SortEnumType>;
  year?: InputMaybe<SortEnumType>;
};

export type ClubSortInput = {
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  league?: InputMaybe<LeagueSortInput>;
  leagueId?: InputMaybe<SortEnumType>;
  name?: InputMaybe<SortEnumType>;
  numberOfMembers?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
  user?: InputMaybe<ApplicationUserSortInput>;
  userId?: InputMaybe<SortEnumType>;
};

export type ClubSupport = {
  __typename?: 'ClubSupport';
  club?: Maybe<Club>;
  clubId: Scalars['UUID'];
  dateAssigned?: Maybe<Scalars['DateTime']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  isNewInSupportRole: Scalars['Boolean'];
  practitioner?: Maybe<HealthCareWorker>;
  practitionerId: Scalars['UUID'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type ClubSupportFilterInput = {
  and?: InputMaybe<Array<ClubSupportFilterInput>>;
  club?: InputMaybe<ClubFilterInput>;
  clubId?: InputMaybe<ComparableGuidOperationFilterInput>;
  dateAssigned?: InputMaybe<ComparableNullableOfDateTimeOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  isNewInSupportRole?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<ClubSupportFilterInput>>;
  practitioner?: InputMaybe<HealthCareWorkerFilterInput>;
  practitionerId?: InputMaybe<ComparableGuidOperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type ClubSupportInput = {
  Club?: InputMaybe<ClubInput>;
  ClubId: Scalars['UUID'];
  DateAssigned?: InputMaybe<Scalars['DateTime']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  IsNewInSupportRole: Scalars['Boolean'];
  Practitioner?: InputMaybe<HealthCareWorkerInput>;
  PractitionerId: Scalars['UUID'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type ClubSupportSortInput = {
  club?: InputMaybe<ClubSortInput>;
  clubId?: InputMaybe<SortEnumType>;
  dateAssigned?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  isNewInSupportRole?: InputMaybe<SortEnumType>;
  practitioner?: InputMaybe<HealthCareWorkerSortInput>;
  practitionerId?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type ComparableDateTimeOperationFilterInput = {
  eq?: InputMaybe<Scalars['DateTime']>;
  gt?: InputMaybe<Scalars['DateTime']>;
  gte?: InputMaybe<Scalars['DateTime']>;
  in?: InputMaybe<Array<Scalars['DateTime']>>;
  lt?: InputMaybe<Scalars['DateTime']>;
  lte?: InputMaybe<Scalars['DateTime']>;
  neq?: InputMaybe<Scalars['DateTime']>;
  ngt?: InputMaybe<Scalars['DateTime']>;
  ngte?: InputMaybe<Scalars['DateTime']>;
  nin?: InputMaybe<Array<Scalars['DateTime']>>;
  nlt?: InputMaybe<Scalars['DateTime']>;
  nlte?: InputMaybe<Scalars['DateTime']>;
};

export type ComparableDoubleOperationFilterInput = {
  eq?: InputMaybe<Scalars['Float']>;
  gt?: InputMaybe<Scalars['Float']>;
  gte?: InputMaybe<Scalars['Float']>;
  in?: InputMaybe<Array<Scalars['Float']>>;
  lt?: InputMaybe<Scalars['Float']>;
  lte?: InputMaybe<Scalars['Float']>;
  neq?: InputMaybe<Scalars['Float']>;
  ngt?: InputMaybe<Scalars['Float']>;
  ngte?: InputMaybe<Scalars['Float']>;
  nin?: InputMaybe<Array<Scalars['Float']>>;
  nlt?: InputMaybe<Scalars['Float']>;
  nlte?: InputMaybe<Scalars['Float']>;
};

export type ComparableGuidOperationFilterInput = {
  eq?: InputMaybe<Scalars['UUID']>;
  gt?: InputMaybe<Scalars['UUID']>;
  gte?: InputMaybe<Scalars['UUID']>;
  in?: InputMaybe<Array<Scalars['UUID']>>;
  lt?: InputMaybe<Scalars['UUID']>;
  lte?: InputMaybe<Scalars['UUID']>;
  neq?: InputMaybe<Scalars['UUID']>;
  ngt?: InputMaybe<Scalars['UUID']>;
  ngte?: InputMaybe<Scalars['UUID']>;
  nin?: InputMaybe<Array<Scalars['UUID']>>;
  nlt?: InputMaybe<Scalars['UUID']>;
  nlte?: InputMaybe<Scalars['UUID']>;
};

export type ComparableInt32OperationFilterInput = {
  eq?: InputMaybe<Scalars['Int']>;
  gt?: InputMaybe<Scalars['Int']>;
  gte?: InputMaybe<Scalars['Int']>;
  in?: InputMaybe<Array<Scalars['Int']>>;
  lt?: InputMaybe<Scalars['Int']>;
  lte?: InputMaybe<Scalars['Int']>;
  neq?: InputMaybe<Scalars['Int']>;
  ngt?: InputMaybe<Scalars['Int']>;
  ngte?: InputMaybe<Scalars['Int']>;
  nin?: InputMaybe<Array<Scalars['Int']>>;
  nlt?: InputMaybe<Scalars['Int']>;
  nlte?: InputMaybe<Scalars['Int']>;
};

export type ComparableNullableOfDateTimeOffsetOperationFilterInput = {
  eq?: InputMaybe<Scalars['DateTime']>;
  gt?: InputMaybe<Scalars['DateTime']>;
  gte?: InputMaybe<Scalars['DateTime']>;
  in?: InputMaybe<Array<InputMaybe<Scalars['DateTime']>>>;
  lt?: InputMaybe<Scalars['DateTime']>;
  lte?: InputMaybe<Scalars['DateTime']>;
  neq?: InputMaybe<Scalars['DateTime']>;
  ngt?: InputMaybe<Scalars['DateTime']>;
  ngte?: InputMaybe<Scalars['DateTime']>;
  nin?: InputMaybe<Array<InputMaybe<Scalars['DateTime']>>>;
  nlt?: InputMaybe<Scalars['DateTime']>;
  nlte?: InputMaybe<Scalars['DateTime']>;
};

export type ComparableNullableOfDateTimeOperationFilterInput = {
  eq?: InputMaybe<Scalars['DateTime']>;
  gt?: InputMaybe<Scalars['DateTime']>;
  gte?: InputMaybe<Scalars['DateTime']>;
  in?: InputMaybe<Array<InputMaybe<Scalars['DateTime']>>>;
  lt?: InputMaybe<Scalars['DateTime']>;
  lte?: InputMaybe<Scalars['DateTime']>;
  neq?: InputMaybe<Scalars['DateTime']>;
  ngt?: InputMaybe<Scalars['DateTime']>;
  ngte?: InputMaybe<Scalars['DateTime']>;
  nin?: InputMaybe<Array<InputMaybe<Scalars['DateTime']>>>;
  nlt?: InputMaybe<Scalars['DateTime']>;
  nlte?: InputMaybe<Scalars['DateTime']>;
};

export type ComparableNullableOfDecimalOperationFilterInput = {
  eq?: InputMaybe<Scalars['Decimal']>;
  gt?: InputMaybe<Scalars['Decimal']>;
  gte?: InputMaybe<Scalars['Decimal']>;
  in?: InputMaybe<Array<InputMaybe<Scalars['Decimal']>>>;
  lt?: InputMaybe<Scalars['Decimal']>;
  lte?: InputMaybe<Scalars['Decimal']>;
  neq?: InputMaybe<Scalars['Decimal']>;
  ngt?: InputMaybe<Scalars['Decimal']>;
  ngte?: InputMaybe<Scalars['Decimal']>;
  nin?: InputMaybe<Array<InputMaybe<Scalars['Decimal']>>>;
  nlt?: InputMaybe<Scalars['Decimal']>;
  nlte?: InputMaybe<Scalars['Decimal']>;
};

export type ComparableNullableOfDoubleOperationFilterInput = {
  eq?: InputMaybe<Scalars['Float']>;
  gt?: InputMaybe<Scalars['Float']>;
  gte?: InputMaybe<Scalars['Float']>;
  in?: InputMaybe<Array<InputMaybe<Scalars['Float']>>>;
  lt?: InputMaybe<Scalars['Float']>;
  lte?: InputMaybe<Scalars['Float']>;
  neq?: InputMaybe<Scalars['Float']>;
  ngt?: InputMaybe<Scalars['Float']>;
  ngte?: InputMaybe<Scalars['Float']>;
  nin?: InputMaybe<Array<InputMaybe<Scalars['Float']>>>;
  nlt?: InputMaybe<Scalars['Float']>;
  nlte?: InputMaybe<Scalars['Float']>;
};

export type ComparableNullableOfGuidOperationFilterInput = {
  eq?: InputMaybe<Scalars['UUID']>;
  gt?: InputMaybe<Scalars['UUID']>;
  gte?: InputMaybe<Scalars['UUID']>;
  in?: InputMaybe<Array<InputMaybe<Scalars['UUID']>>>;
  lt?: InputMaybe<Scalars['UUID']>;
  lte?: InputMaybe<Scalars['UUID']>;
  neq?: InputMaybe<Scalars['UUID']>;
  ngt?: InputMaybe<Scalars['UUID']>;
  ngte?: InputMaybe<Scalars['UUID']>;
  nin?: InputMaybe<Array<InputMaybe<Scalars['UUID']>>>;
  nlt?: InputMaybe<Scalars['UUID']>;
  nlte?: InputMaybe<Scalars['UUID']>;
};

export type ComparableNullableOfInt32OperationFilterInput = {
  eq?: InputMaybe<Scalars['Int']>;
  gt?: InputMaybe<Scalars['Int']>;
  gte?: InputMaybe<Scalars['Int']>;
  in?: InputMaybe<Array<InputMaybe<Scalars['Int']>>>;
  lt?: InputMaybe<Scalars['Int']>;
  lte?: InputMaybe<Scalars['Int']>;
  neq?: InputMaybe<Scalars['Int']>;
  ngt?: InputMaybe<Scalars['Int']>;
  ngte?: InputMaybe<Scalars['Int']>;
  nin?: InputMaybe<Array<InputMaybe<Scalars['Int']>>>;
  nlt?: InputMaybe<Scalars['Int']>;
  nlte?: InputMaybe<Scalars['Int']>;
};

export type Connect = {
  __typename?: 'Connect';
  hint?: Maybe<Scalars['String']>;
  id?: Maybe<Scalars['Int']>;
  name?: Maybe<Scalars['String']>;
  type?: Maybe<Scalars['String']>;
};

export type ConnectInput = {
  hint?: InputMaybe<Scalars['String']>;
  name?: InputMaybe<Scalars['String']>;
  type?: InputMaybe<Scalars['String']>;
};

export type ConnectItem = {
  __typename?: 'ConnectItem';
  buttonText?: Maybe<Scalars['String']>;
  id?: Maybe<Scalars['Int']>;
  link?: Maybe<Scalars['String']>;
  linkedConnect?: Maybe<Array<Maybe<Connect>>>;
};

export type ConnectItemInput = {
  buttonText?: InputMaybe<Scalars['String']>;
  link?: InputMaybe<Scalars['String']>;
  linkedConnect?: InputMaybe<Scalars['String']>;
};

export type Consent = {
  __typename?: 'Consent';
  availableLanguages?: Maybe<Array<Maybe<Language>>>;
  description?: Maybe<Scalars['String']>;
  id?: Maybe<Scalars['Int']>;
  image?: Maybe<Scalars['String']>;
  name?: Maybe<Scalars['String']>;
  section?: Maybe<Scalars['String']>;
  type?: Maybe<Scalars['String']>;
  updatedDate?: Maybe<Scalars['String']>;
};

export type ConsentInput = {
  availableLanguages?: InputMaybe<Scalars['String']>;
  description?: InputMaybe<Scalars['String']>;
  image?: InputMaybe<Scalars['String']>;
  name?: InputMaybe<Scalars['String']>;
  section?: InputMaybe<Scalars['String']>;
  type?: InputMaybe<Scalars['String']>;
  updatedDate?: InputMaybe<Scalars['String']>;
};

export type Content = {
  __typename?: 'Content';
  contentType?: Maybe<ContentType>;
  contentTypeId: Scalars['Int'];
  contentValues?: Maybe<Array<Maybe<ContentValue>>>;
  id: Scalars['Int'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type ContentDefinitionModel = {
  __typename?: 'ContentDefinitionModel';
  contentName?: Maybe<Scalars['String']>;
  fields?: Maybe<Array<Maybe<FieldDefinitionModel>>>;
  identifier?: Maybe<Scalars['String']>;
};

export type ContentStatus = {
  __typename?: 'ContentStatus';
  description?: Maybe<Scalars['String']>;
  id: Scalars['Int'];
  insertedDate: Scalars['DateTime'];
  name?: Maybe<Scalars['String']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type ContentType = {
  __typename?: 'ContentType';
  content?: Maybe<Array<Maybe<Content>>>;
  description?: Maybe<Scalars['String']>;
  fields?: Maybe<Array<Maybe<ContentTypeField>>>;
  id: Scalars['Int'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  isVisiblePortal: Scalars['Boolean'];
  metaData?: Maybe<Scalars['String']>;
  name?: Maybe<Scalars['String']>;
  portalDisplayOrder: Scalars['Int'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type ContentTypeField = {
  __typename?: 'ContentTypeField';
  contentType?: Maybe<ContentType>;
  contentTypeId: Scalars['Int'];
  dataLinkName?: Maybe<Scalars['String']>;
  displayMainTable: Scalars['Boolean'];
  displayName?: Maybe<Scalars['String']>;
  displayPage: Scalars['Boolean'];
  fieldName?: Maybe<Scalars['String']>;
  fieldOrder: Scalars['Int'];
  fieldType?: Maybe<FieldType>;
  fieldTypeId: Scalars['Int'];
  id: Scalars['Int'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  isRequired: Scalars['Boolean'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type ContentTypeSortInput = {
  description?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  isVisiblePortal?: InputMaybe<SortEnumType>;
  metaData?: InputMaybe<SortEnumType>;
  name?: InputMaybe<SortEnumType>;
  portalDisplayOrder?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type ContentTypeWithLanguages = {
  __typename?: 'ContentTypeWithLanguages';
  content?: Maybe<Array<Maybe<Content>>>;
  description?: Maybe<Scalars['String']>;
  fields?: Maybe<Array<Maybe<ContentTypeField>>>;
  id: Scalars['Int'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  isVisiblePortal: Scalars['Boolean'];
  languages?: Maybe<Array<Maybe<Language>>>;
  metaData?: Maybe<Scalars['String']>;
  name?: Maybe<Scalars['String']>;
  portalDisplayOrder: Scalars['Int'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type ContentTypeWithLanguagesSortInput = {
  description?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  isVisiblePortal?: InputMaybe<SortEnumType>;
  metaData?: InputMaybe<SortEnumType>;
  name?: InputMaybe<SortEnumType>;
  portalDisplayOrder?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type ContentValue = {
  __typename?: 'ContentValue';
  content?: Maybe<Content>;
  contentId: Scalars['Int'];
  contentTypeField?: Maybe<ContentTypeField>;
  contentTypeFieldId: Scalars['Int'];
  id: Scalars['Int'];
  insertedDate?: Maybe<Scalars['DateTime']>;
  localeId: Scalars['UUID'];
  status?: Maybe<ContentStatus>;
  statusId?: Maybe<Scalars['Int']>;
  updatedDate?: Maybe<Scalars['DateTime']>;
  value?: Maybe<Scalars['String']>;
};

export type CreateContentDefinitionFieldModelInput = {
  dataLinkName?: InputMaybe<Scalars['String']>;
  fieldTypeId: Scalars['Int'];
  name?: InputMaybe<Scalars['String']>;
};

export type CreateContentDefinitionModelInput = {
  description?: InputMaybe<Scalars['String']>;
  fields?: InputMaybe<Array<InputMaybe<CreateContentDefinitionFieldModelInput>>>;
  metaData?: InputMaybe<Scalars['String']>;
  name?: InputMaybe<Scalars['String']>;
};

export type DangerSign = {
  __typename?: 'DangerSign';
  availableLanguages?: Maybe<Array<Maybe<Language>>>;
  dangerSignA?: Maybe<Scalars['String']>;
  dangerSignB?: Maybe<Scalars['String']>;
  dangerSignC?: Maybe<Scalars['String']>;
  dangerSignD?: Maybe<Scalars['String']>;
  dangerSignE?: Maybe<Scalars['String']>;
  dangerSignF?: Maybe<Scalars['String']>;
  dangerSignG?: Maybe<Scalars['String']>;
  dangerSignH?: Maybe<Scalars['String']>;
  dangerSignI?: Maybe<Scalars['String']>;
  id?: Maybe<Scalars['Int']>;
  section?: Maybe<Scalars['String']>;
  type?: Maybe<Array<Maybe<NatalType>>>;
  updatedDate?: Maybe<Scalars['String']>;
};

export type DangerSignInput = {
  availableLanguages?: InputMaybe<Scalars['String']>;
  dangerSignA?: InputMaybe<Scalars['String']>;
  dangerSignB?: InputMaybe<Scalars['String']>;
  dangerSignC?: InputMaybe<Scalars['String']>;
  dangerSignD?: InputMaybe<Scalars['String']>;
  dangerSignE?: InputMaybe<Scalars['String']>;
  dangerSignF?: InputMaybe<Scalars['String']>;
  dangerSignG?: InputMaybe<Scalars['String']>;
  dangerSignH?: InputMaybe<Scalars['String']>;
  dangerSignI?: InputMaybe<Scalars['String']>;
  section?: InputMaybe<Scalars['String']>;
  type?: InputMaybe<Scalars['String']>;
  updatedDate?: InputMaybe<Scalars['String']>;
};

export type DangerSignTranslation = {
  __typename?: 'DangerSignTranslation';
  language?: Maybe<Scalars['String']>;
  translation?: Maybe<Scalars['String']>;
};

export type DisplaySet = {
  __typename?: 'DisplaySet';
  color?: Maybe<Scalars['String']>;
  icon?: Maybe<Scalars['String']>;
  notes?: Maybe<Scalars['String']>;
  subject?: Maybe<Scalars['String']>;
};

export type DisplaySetFilterInput = {
  and?: InputMaybe<Array<DisplaySetFilterInput>>;
  color?: InputMaybe<StringOperationFilterInput>;
  icon?: InputMaybe<StringOperationFilterInput>;
  notes?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<DisplaySetFilterInput>>;
  subject?: InputMaybe<StringOperationFilterInput>;
};

export type DisplaySetInput = {
  color?: InputMaybe<Scalars['String']>;
  icon?: InputMaybe<Scalars['String']>;
  notes?: InputMaybe<Scalars['String']>;
  subject?: InputMaybe<Scalars['String']>;
};

export type DisplaySetSortInput = {
  color?: InputMaybe<SortEnumType>;
  icon?: InputMaybe<SortEnumType>;
  notes?: InputMaybe<SortEnumType>;
  subject?: InputMaybe<SortEnumType>;
};

export type District = {
  __typename?: 'District';
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  name?: Maybe<Scalars['String']>;
  province?: Maybe<Province>;
  provinceId: Scalars['UUID'];
  subDistricts?: Maybe<Array<Maybe<SubDistrict>>>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type DistrictFilterInput = {
  and?: InputMaybe<Array<DistrictFilterInput>>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  name?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<DistrictFilterInput>>;
  province?: InputMaybe<ProvinceFilterInput>;
  provinceId?: InputMaybe<ComparableGuidOperationFilterInput>;
  subDistricts?: InputMaybe<ListFilterInputTypeOfSubDistrictFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type DistrictInput = {
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  Name?: InputMaybe<Scalars['String']>;
  Province?: InputMaybe<ProvinceInput>;
  ProvinceId: Scalars['UUID'];
  SubDistricts?: InputMaybe<Array<InputMaybe<SubDistrictInput>>>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type DistrictInputModelInput = {
  id?: InputMaybe<Scalars['UUID']>;
  name?: InputMaybe<Scalars['String']>;
  provinceId: Scalars['UUID'];
};

export type DistrictLeaguesModel = {
  __typename?: 'DistrictLeaguesModel';
  id: Scalars['UUID'];
  leagues?: Maybe<Array<Maybe<LeagueWithClinicsModel>>>;
  name?: Maybe<Scalars['String']>;
  unassignedClinics?: Maybe<Array<Maybe<SimpleClinicModel>>>;
};

export type DistrictSortInput = {
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  name?: InputMaybe<SortEnumType>;
  province?: InputMaybe<ProvinceSortInput>;
  provinceId?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type DistrictStatsModel = {
  __typename?: 'DistrictStatsModel';
  id?: Maybe<Scalars['UUID']>;
  insertedDate: Scalars['DateTime'];
  name?: Maybe<Scalars['String']>;
  province?: Maybe<Province>;
  subDistricts?: Maybe<Array<Maybe<SubDistrict>>>;
  totalClinics: Scalars['Int'];
  totalHCWs: Scalars['Int'];
  totalSubDistricts: Scalars['Int'];
  totalTeamLeads: Scalars['Int'];
};

export type Document = {
  __typename?: 'Document';
  clientName?: Maybe<Scalars['String']>;
  clientStatus?: Maybe<Scalars['String']>;
  createdByName?: Maybe<Scalars['String']>;
  createdUser?: Maybe<ApplicationUser>;
  createdUserId?: Maybe<Scalars['UUID']>;
  documentType?: Maybe<DocumentType>;
  documentTypeId: Scalars['UUID'];
  hierarchy?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  name?: Maybe<Scalars['String']>;
  reference?: Maybe<Scalars['String']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
  user?: Maybe<ApplicationUser>;
  userId?: Maybe<Scalars['UUID']>;
  workflowStatus?: Maybe<WorkflowStatus>;
  workflowStatusId: Scalars['UUID'];
};

export type DocumentFilterInput = {
  and?: InputMaybe<Array<DocumentFilterInput>>;
  clientName?: InputMaybe<StringOperationFilterInput>;
  clientStatus?: InputMaybe<StringOperationFilterInput>;
  createdByName?: InputMaybe<StringOperationFilterInput>;
  createdUser?: InputMaybe<ApplicationUserFilterInput>;
  createdUserId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  documentType?: InputMaybe<DocumentTypeFilterInput>;
  documentTypeId?: InputMaybe<ComparableGuidOperationFilterInput>;
  hierarchy?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  name?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<DocumentFilterInput>>;
  reference?: InputMaybe<StringOperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  user?: InputMaybe<ApplicationUserFilterInput>;
  userId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  workflowStatus?: InputMaybe<WorkflowStatusFilterInput>;
  workflowStatusId?: InputMaybe<ComparableGuidOperationFilterInput>;
};

export type DocumentInput = {
  ClientName?: InputMaybe<Scalars['String']>;
  ClientStatus?: InputMaybe<Scalars['String']>;
  CreatedByName?: InputMaybe<Scalars['String']>;
  CreatedUser?: InputMaybe<ApplicationUserInput>;
  CreatedUserId?: InputMaybe<Scalars['UUID']>;
  DocumentType?: InputMaybe<DocumentTypeInput>;
  DocumentTypeId: Scalars['UUID'];
  Hierarchy?: InputMaybe<Scalars['String']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  Name?: InputMaybe<Scalars['String']>;
  Reference?: InputMaybe<Scalars['String']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
  User?: InputMaybe<ApplicationUserInput>;
  UserId?: InputMaybe<Scalars['UUID']>;
  WorkflowStatusId: Scalars['UUID'];
};

export type DocumentModel = {
  __typename?: 'DocumentModel';
  name?: Maybe<Scalars['String']>;
  reference?: Maybe<Scalars['String']>;
  url?: Maybe<Scalars['String']>;
};

export type DocumentSortInput = {
  clientName?: InputMaybe<SortEnumType>;
  clientStatus?: InputMaybe<SortEnumType>;
  createdByName?: InputMaybe<SortEnumType>;
  createdUser?: InputMaybe<ApplicationUserSortInput>;
  createdUserId?: InputMaybe<SortEnumType>;
  documentType?: InputMaybe<DocumentTypeSortInput>;
  documentTypeId?: InputMaybe<SortEnumType>;
  hierarchy?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  name?: InputMaybe<SortEnumType>;
  reference?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
  user?: InputMaybe<ApplicationUserSortInput>;
  userId?: InputMaybe<SortEnumType>;
  workflowStatus?: InputMaybe<WorkflowStatusSortInput>;
  workflowStatusId?: InputMaybe<SortEnumType>;
};

export type DocumentType = {
  __typename?: 'DocumentType';
  description?: Maybe<Scalars['String']>;
  enumId: FileTypeEnum;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  name?: Maybe<Scalars['String']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type DocumentTypeFilterInput = {
  and?: InputMaybe<Array<DocumentTypeFilterInput>>;
  description?: InputMaybe<StringOperationFilterInput>;
  enumId?: InputMaybe<FileTypeEnumOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  name?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<DocumentTypeFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type DocumentTypeInput = {
  Description?: InputMaybe<Scalars['String']>;
  EnumId: FileTypeEnum;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  Name?: InputMaybe<Scalars['String']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type DocumentTypeSortInput = {
  description?: InputMaybe<SortEnumType>;
  enumId?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  name?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type Education = {
  __typename?: 'Education';
  description?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type EducationFilterInput = {
  and?: InputMaybe<Array<EducationFilterInput>>;
  description?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<EducationFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type EducationInput = {
  Description?: InputMaybe<Scalars['String']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type EducationSortInput = {
  description?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type EventRecord = {
  __typename?: 'EventRecord';
  eventRecordType?: Maybe<EventRecordType>;
  eventRecordTypeId: Scalars['UUID'];
  id: Scalars['UUID'];
  infant?: Maybe<Infant>;
  infantId?: Maybe<Scalars['UUID']>;
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  linkedVisitId?: Maybe<Scalars['UUID']>;
  mother?: Maybe<Mother>;
  motherId?: Maybe<Scalars['UUID']>;
  notes?: Maybe<Scalars['String']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type EventRecordFilterInput = {
  and?: InputMaybe<Array<EventRecordFilterInput>>;
  eventRecordType?: InputMaybe<EventRecordTypeFilterInput>;
  eventRecordTypeId?: InputMaybe<ComparableGuidOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  infant?: InputMaybe<InfantFilterInput>;
  infantId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  linkedVisitId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  mother?: InputMaybe<MotherFilterInput>;
  motherId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  notes?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<EventRecordFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type EventRecordInput = {
  EventRecordType?: InputMaybe<EventRecordTypeInput>;
  EventRecordTypeId: Scalars['UUID'];
  Id?: InputMaybe<Scalars['UUID']>;
  Infant?: InputMaybe<InfantInput>;
  InfantId?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  LinkedVisitId?: InputMaybe<Scalars['UUID']>;
  Mother?: InputMaybe<MotherInput>;
  MotherId?: InputMaybe<Scalars['UUID']>;
  Notes?: InputMaybe<Scalars['String']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type EventRecordModelInput = {
  eventRecordType?: InputMaybe<EventRecordTypeModelInput>;
  eventRecordTypeId?: InputMaybe<Scalars['UUID']>;
  eventRecordTypeName?: InputMaybe<Scalars['String']>;
  id?: InputMaybe<Scalars['UUID']>;
  infant?: InputMaybe<InfantModelInput>;
  infantId?: InputMaybe<Scalars['UUID']>;
  insertedDate?: InputMaybe<Scalars['DateTime']>;
  isActive?: InputMaybe<Scalars['Boolean']>;
  linkedVisitId?: InputMaybe<Scalars['String']>;
  mother?: InputMaybe<MotherModelInput>;
  motherId?: InputMaybe<Scalars['UUID']>;
  notes?: InputMaybe<Scalars['String']>;
  status?: InputMaybe<Scalars['Boolean']>;
  synced?: InputMaybe<Scalars['Boolean']>;
};

export type EventRecordSortInput = {
  eventRecordType?: InputMaybe<EventRecordTypeSortInput>;
  eventRecordTypeId?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  infant?: InputMaybe<InfantSortInput>;
  infantId?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  linkedVisitId?: InputMaybe<SortEnumType>;
  mother?: InputMaybe<MotherSortInput>;
  motherId?: InputMaybe<SortEnumType>;
  notes?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type EventRecordType = {
  __typename?: 'EventRecordType';
  children?: Maybe<Array<Maybe<EventRecordType>>>;
  description?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  name?: Maybe<Scalars['String']>;
  normalizedName?: Maybe<Scalars['String']>;
  parentId?: Maybe<Scalars['UUID']>;
  type?: Maybe<Scalars['String']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type EventRecordTypeFilterInput = {
  and?: InputMaybe<Array<EventRecordTypeFilterInput>>;
  children?: InputMaybe<ListFilterInputTypeOfEventRecordTypeFilterInput>;
  description?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  name?: InputMaybe<StringOperationFilterInput>;
  normalizedName?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<EventRecordTypeFilterInput>>;
  parentId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  type?: InputMaybe<StringOperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type EventRecordTypeInput = {
  Children?: InputMaybe<Array<InputMaybe<EventRecordTypeInput>>>;
  Description?: InputMaybe<Scalars['String']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  Name?: InputMaybe<Scalars['String']>;
  NormalizedName?: InputMaybe<Scalars['String']>;
  ParentId?: InputMaybe<Scalars['UUID']>;
  Type?: InputMaybe<Scalars['String']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type EventRecordTypeModelInput = {
  description?: InputMaybe<Scalars['String']>;
  id?: InputMaybe<Scalars['UUID']>;
  name?: InputMaybe<Scalars['String']>;
  normalizedName?: InputMaybe<Scalars['String']>;
  parentId?: InputMaybe<Scalars['String']>;
  type?: InputMaybe<Scalars['String']>;
};

export type EventRecordTypeSortInput = {
  description?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  name?: InputMaybe<SortEnumType>;
  normalizedName?: InputMaybe<SortEnumType>;
  parentId?: InputMaybe<SortEnumType>;
  type?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type FieldDefinitionModel = {
  __typename?: 'FieldDefinitionModel';
  assemblyDataTypeName?: Maybe<Scalars['String']>;
  dataType?: Maybe<Scalars['String']>;
  displayMainTable: Scalars['Boolean'];
  displayName?: Maybe<Scalars['String']>;
  displayPage: Scalars['Boolean'];
  fieldTypeId: Scalars['Int'];
  graphDataTypeName?: Maybe<Scalars['String']>;
  isRequired: Scalars['Boolean'];
  name?: Maybe<Scalars['String']>;
};

export type FieldType = {
  __typename?: 'FieldType';
  assemblyDataType?: Maybe<Scalars['String']>;
  dataType?: Maybe<Scalars['String']>;
  description?: Maybe<Scalars['String']>;
  graphQLDataType?: Maybe<Scalars['String']>;
  id: Scalars['Int'];
  insertedDate: Scalars['DateTime'];
  name?: Maybe<Scalars['String']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type FileModel = {
  __typename?: 'FileModel';
  base64File?: Maybe<Scalars['String']>;
  extension?: Maybe<Scalars['String']>;
  fileName?: Maybe<Scalars['String']>;
  fileType?: Maybe<Scalars['String']>;
};

export enum FileTypeEnum {
  CareGiver = 'CARE_GIVER',
  Child = 'CHILD',
  ClubActivityUpload = 'CLUB_ACTIVITY_UPLOAD',
  Config = 'CONFIG',
  ContentImage = 'CONTENT_IMAGE',
  MaternalCaseRecord = 'MATERNAL_CASE_RECORD',
  ProfileImage = 'PROFILE_IMAGE',
  Reports = 'REPORTS',
  RoadToHealthBook = 'ROAD_TO_HEALTH_BOOK',
  Theme = 'THEME',
  Unknown = 'UNKNOWN'
}

export type FileTypeEnumOperationFilterInput = {
  eq?: InputMaybe<FileTypeEnum>;
  in?: InputMaybe<Array<FileTypeEnum>>;
  neq?: InputMaybe<FileTypeEnum>;
  nin?: InputMaybe<Array<FileTypeEnum>>;
};

export type FilterByFieldInput = {
  fieldName?: InputMaybe<Scalars['String']>;
  filterType?: InputMaybe<InputFilterComparer>;
  value?: InputMaybe<Scalars['String']>;
};

export type Gender = {
  __typename?: 'Gender';
  description?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type GenderFilterInput = {
  and?: InputMaybe<Array<GenderFilterInput>>;
  description?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<GenderFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type GenderInput = {
  Description?: InputMaybe<Scalars['String']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type GenderSortInput = {
  description?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type Grant = {
  __typename?: 'Grant';
  description?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type GrantFilterInput = {
  and?: InputMaybe<Array<GrantFilterInput>>;
  description?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<GrantFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type GrantInput = {
  Description?: InputMaybe<Scalars['String']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type GrantSortInput = {
  description?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export enum GraphActionEnum {
  Create = 'CREATE',
  Delete = 'DELETE',
  Update = 'UPDATE',
  View = 'VIEW'
}

export type HcwSummary = {
  __typename?: 'HCWSummary';
  endDate: Scalars['DateTime'];
  startDate: Scalars['DateTime'];
  totalCaregiversAndChildrenWithIssues: Scalars['Int'];
  totalCaregiversAndChildrenWithUrgentIssues: Scalars['Int'];
  totalChildren: Scalars['Int'];
  totalChildrenWithNoIssues: Scalars['Int'];
  totalClientsVisited: Scalars['Int'];
  totalFoldersOpened: Scalars['Int'];
  totalPregnantMoms: Scalars['Int'];
  totalPregnantMomsWithIssues: Scalars['Int'];
  totalPregnantMomsWithNoIssues: Scalars['Int'];
  totalPregnantMomsWithUrgentIssues: Scalars['Int'];
  totalVisitsMissed: Scalars['Int'];
  totalVisitsOverdue: Scalars['Int'];
};

export type HealthCareWorker = {
  __typename?: 'HealthCareWorker';
  caregivers?: Maybe<Array<Maybe<Caregiver>>>;
  clickedContactTab: Scalars['Boolean'];
  clickedDashboardClientsTab: Scalars['Boolean'];
  clickedDashboardClientsTabB: Scalars['Boolean'];
  clickedDashboardHighlightsTab: Scalars['Boolean'];
  clickedDashboardVisitsTab: Scalars['Boolean'];
  clickedProgressTab: Scalars['Boolean'];
  clickedReferralsTab: Scalars['Boolean'];
  clickedTeamTab: Scalars['Boolean'];
  clickedVisitTab: Scalars['Boolean'];
  clinic?: Maybe<Clinic>;
  clinicId?: Maybe<Scalars['UUID']>;
  consentForPhoto: Scalars['Boolean'];
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  isNewAtClinic: Scalars['Boolean'];
  isRegistered: Scalars['Boolean'];
  language?: Maybe<Language>;
  languageId?: Maybe<Scalars['UUID']>;
  mothers?: Maybe<Array<Maybe<Mother>>>;
  shareContactInfo: Scalars['Boolean'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
  user?: Maybe<ApplicationUser>;
  userId?: Maybe<Scalars['UUID']>;
  welcomeMessage?: Maybe<Scalars['String']>;
};

export type HealthCareWorkerFilterInput = {
  and?: InputMaybe<Array<HealthCareWorkerFilterInput>>;
  caregivers?: InputMaybe<ListFilterInputTypeOfCaregiverFilterInput>;
  clickedContactTab?: InputMaybe<BooleanOperationFilterInput>;
  clickedDashboardClientsTab?: InputMaybe<BooleanOperationFilterInput>;
  clickedDashboardClientsTabB?: InputMaybe<BooleanOperationFilterInput>;
  clickedDashboardHighlightsTab?: InputMaybe<BooleanOperationFilterInput>;
  clickedDashboardVisitsTab?: InputMaybe<BooleanOperationFilterInput>;
  clickedProgressTab?: InputMaybe<BooleanOperationFilterInput>;
  clickedReferralsTab?: InputMaybe<BooleanOperationFilterInput>;
  clickedTeamTab?: InputMaybe<BooleanOperationFilterInput>;
  clickedVisitTab?: InputMaybe<BooleanOperationFilterInput>;
  clinic?: InputMaybe<ClinicFilterInput>;
  clinicId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  consentForPhoto?: InputMaybe<BooleanOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  isNewAtClinic?: InputMaybe<BooleanOperationFilterInput>;
  isRegistered?: InputMaybe<BooleanOperationFilterInput>;
  language?: InputMaybe<LanguageFilterInput>;
  languageId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  mothers?: InputMaybe<ListFilterInputTypeOfMotherFilterInput>;
  or?: InputMaybe<Array<HealthCareWorkerFilterInput>>;
  shareContactInfo?: InputMaybe<BooleanOperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  user?: InputMaybe<ApplicationUserFilterInput>;
  userId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  welcomeMessage?: InputMaybe<StringOperationFilterInput>;
};

export type HealthCareWorkerInput = {
  Caregivers?: InputMaybe<Array<InputMaybe<CaregiverInput>>>;
  ClickedContactTab: Scalars['Boolean'];
  ClickedDashboardClientsTab: Scalars['Boolean'];
  ClickedDashboardClientsTabB: Scalars['Boolean'];
  ClickedDashboardHighlightsTab: Scalars['Boolean'];
  ClickedDashboardVisitsTab: Scalars['Boolean'];
  ClickedProgressTab: Scalars['Boolean'];
  ClickedReferralsTab: Scalars['Boolean'];
  ClickedTeamTab: Scalars['Boolean'];
  ClickedVisitTab: Scalars['Boolean'];
  Clinic?: InputMaybe<ClinicInput>;
  ClinicId?: InputMaybe<Scalars['UUID']>;
  ConsentForPhoto: Scalars['Boolean'];
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  IsNewAtClinic: Scalars['Boolean'];
  IsRegistered: Scalars['Boolean'];
  Language?: InputMaybe<LanguageInput>;
  LanguageId?: InputMaybe<Scalars['UUID']>;
  Mothers?: InputMaybe<Array<InputMaybe<MotherInput>>>;
  ShareContactInfo: Scalars['Boolean'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
  User?: InputMaybe<ApplicationUserInput>;
  UserId?: InputMaybe<Scalars['UUID']>;
  WelcomeMessage?: InputMaybe<Scalars['String']>;
};

export type HealthCareWorkerModel = {
  __typename?: 'HealthCareWorkerModel';
  clickedContactTab: Scalars['Boolean'];
  clickedDashboardClientsTab: Scalars['Boolean'];
  clickedDashboardClientsTabB: Scalars['Boolean'];
  clickedDashboardHighlightsTab: Scalars['Boolean'];
  clickedDashboardVisitsTab: Scalars['Boolean'];
  clickedProgressTab: Scalars['Boolean'];
  clickedReferralsTab: Scalars['Boolean'];
  clickedTeamTab: Scalars['Boolean'];
  clickedVisitTab: Scalars['Boolean'];
  clinicId?: Maybe<Scalars['UUID']>;
  connectUsage?: Maybe<Scalars['String']>;
  connectUsageColor?: Maybe<Scalars['String']>;
  consentForPhoto?: Maybe<Scalars['Boolean']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive?: Maybe<Scalars['Boolean']>;
  isNewAtClinic: Scalars['Boolean'];
  isRegistered?: Maybe<Scalars['Boolean']>;
  language?: Maybe<Scalars['String']>;
  languageId?: Maybe<Scalars['UUID']>;
  shareContactInfo: Scalars['Boolean'];
  user?: Maybe<UserModel>;
  userId: Scalars['UUID'];
  welcomeMessage?: Maybe<Scalars['String']>;
};

export type HealthCareWorkerSortInput = {
  clickedContactTab?: InputMaybe<SortEnumType>;
  clickedDashboardClientsTab?: InputMaybe<SortEnumType>;
  clickedDashboardClientsTabB?: InputMaybe<SortEnumType>;
  clickedDashboardHighlightsTab?: InputMaybe<SortEnumType>;
  clickedDashboardVisitsTab?: InputMaybe<SortEnumType>;
  clickedProgressTab?: InputMaybe<SortEnumType>;
  clickedReferralsTab?: InputMaybe<SortEnumType>;
  clickedTeamTab?: InputMaybe<SortEnumType>;
  clickedVisitTab?: InputMaybe<SortEnumType>;
  clinic?: InputMaybe<ClinicSortInput>;
  clinicId?: InputMaybe<SortEnumType>;
  consentForPhoto?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  isNewAtClinic?: InputMaybe<SortEnumType>;
  isRegistered?: InputMaybe<SortEnumType>;
  language?: InputMaybe<LanguageSortInput>;
  languageId?: InputMaybe<SortEnumType>;
  shareContactInfo?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
  user?: InputMaybe<ApplicationUserSortInput>;
  userId?: InputMaybe<SortEnumType>;
  welcomeMessage?: InputMaybe<SortEnumType>;
};

export type HealthPromotion = {
  __typename?: 'HealthPromotion';
  availableLanguages?: Maybe<Array<Maybe<Language>>>;
  description?: Maybe<Scalars['String']>;
  descriptionB?: Maybe<Scalars['String']>;
  descriptionC?: Maybe<Scalars['String']>;
  descriptionD?: Maybe<Scalars['String']>;
  descriptionE?: Maybe<Scalars['String']>;
  descriptionF?: Maybe<Scalars['String']>;
  descriptionG?: Maybe<Scalars['String']>;
  descriptionH?: Maybe<Scalars['String']>;
  descriptionI?: Maybe<Scalars['String']>;
  descriptionJ?: Maybe<Scalars['String']>;
  descriptionListIcon?: Maybe<Scalars['String']>;
  id?: Maybe<Scalars['Int']>;
  section?: Maybe<Scalars['String']>;
  type?: Maybe<Scalars['String']>;
  visit?: Maybe<Scalars['String']>;
};

export type HealthPromotionInput = {
  availableLanguages?: InputMaybe<Scalars['String']>;
  description?: InputMaybe<Scalars['String']>;
  descriptionB?: InputMaybe<Scalars['String']>;
  descriptionC?: InputMaybe<Scalars['String']>;
  descriptionD?: InputMaybe<Scalars['String']>;
  descriptionE?: InputMaybe<Scalars['String']>;
  descriptionF?: InputMaybe<Scalars['String']>;
  descriptionG?: InputMaybe<Scalars['String']>;
  descriptionH?: InputMaybe<Scalars['String']>;
  descriptionI?: InputMaybe<Scalars['String']>;
  descriptionJ?: InputMaybe<Scalars['String']>;
  descriptionListIcon?: InputMaybe<Scalars['String']>;
  section?: InputMaybe<Scalars['String']>;
  type?: InputMaybe<Scalars['String']>;
  visit?: InputMaybe<Scalars['String']>;
};

export type HierarchyEntity = {
  __typename?: 'HierarchyEntity';
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  parentId: Scalars['UUID'];
  systemType?: Maybe<Scalars['String']>;
  type?: Maybe<Scalars['String']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type HierarchyEntityFilterInput = {
  and?: InputMaybe<Array<HierarchyEntityFilterInput>>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<HierarchyEntityFilterInput>>;
  parentId?: InputMaybe<ComparableGuidOperationFilterInput>;
  systemType?: InputMaybe<StringOperationFilterInput>;
  type?: InputMaybe<StringOperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type HierarchyEntityInput = {
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  ParentId: Scalars['UUID'];
  SystemType?: InputMaybe<Scalars['String']>;
  Type?: InputMaybe<Scalars['String']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type HierarchyEntitySortInput = {
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  parentId?: InputMaybe<SortEnumType>;
  systemType?: InputMaybe<SortEnumType>;
  type?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type Holiday = {
  __typename?: 'Holiday';
  day: Scalars['DateTime'];
};

export type Infant = {
  __typename?: 'Infant';
  caregiver?: Maybe<Caregiver>;
  caregiverId?: Maybe<Scalars['UUID']>;
  clickedContactTab?: Maybe<Scalars['Boolean']>;
  clickedProgressTab?: Maybe<Scalars['Boolean']>;
  clickedReferralsTab?: Maybe<Scalars['Boolean']>;
  clickedVisitTab?: Maybe<Scalars['Boolean']>;
  completed24MonthVisits?: Maybe<Scalars['Boolean']>;
  firstVisitCompleted?: Maybe<Scalars['Boolean']>;
  gender?: Maybe<Gender>;
  genderId?: Maybe<Scalars['UUID']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  lengthAtBirth?: Maybe<Scalars['Decimal']>;
  missedVisits?: Maybe<Scalars['Int']>;
  mother?: Maybe<Mother>;
  motherCaregiverId?: Maybe<Scalars['UUID']>;
  nextVisitDate?: Maybe<Scalars['DateTime']>;
  statusInfo?: Maybe<DisplaySet>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
  user?: Maybe<ApplicationUser>;
  userId?: Maybe<Scalars['UUID']>;
  weightAtBirth?: Maybe<Scalars['Decimal']>;
};

export type InfantFilterInput = {
  and?: InputMaybe<Array<InfantFilterInput>>;
  caregiver?: InputMaybe<CaregiverFilterInput>;
  caregiverId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  clickedContactTab?: InputMaybe<BooleanOperationFilterInput>;
  clickedProgressTab?: InputMaybe<BooleanOperationFilterInput>;
  clickedReferralsTab?: InputMaybe<BooleanOperationFilterInput>;
  clickedVisitTab?: InputMaybe<BooleanOperationFilterInput>;
  completed24MonthVisits?: InputMaybe<BooleanOperationFilterInput>;
  firstVisitCompleted?: InputMaybe<BooleanOperationFilterInput>;
  gender?: InputMaybe<GenderFilterInput>;
  genderId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  lengthAtBirth?: InputMaybe<ComparableNullableOfDecimalOperationFilterInput>;
  missedVisits?: InputMaybe<ComparableNullableOfInt32OperationFilterInput>;
  mother?: InputMaybe<MotherFilterInput>;
  motherCaregiverId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  nextVisitDate?: InputMaybe<ComparableNullableOfDateTimeOperationFilterInput>;
  or?: InputMaybe<Array<InfantFilterInput>>;
  statusInfo?: InputMaybe<DisplaySetFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  user?: InputMaybe<ApplicationUserFilterInput>;
  userId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  weightAtBirth?: InputMaybe<ComparableNullableOfDecimalOperationFilterInput>;
};

export type InfantInput = {
  Caregiver?: InputMaybe<CaregiverInput>;
  CaregiverId?: InputMaybe<Scalars['UUID']>;
  ClickedContactTab?: InputMaybe<Scalars['Boolean']>;
  ClickedProgressTab?: InputMaybe<Scalars['Boolean']>;
  ClickedReferralsTab?: InputMaybe<Scalars['Boolean']>;
  ClickedVisitTab?: InputMaybe<Scalars['Boolean']>;
  Completed24MonthVisits?: InputMaybe<Scalars['Boolean']>;
  FirstVisitCompleted?: InputMaybe<Scalars['Boolean']>;
  Gender?: InputMaybe<GenderInput>;
  GenderId?: InputMaybe<Scalars['UUID']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  LengthAtBirth?: InputMaybe<Scalars['Decimal']>;
  MissedVisits?: InputMaybe<Scalars['Int']>;
  Mother?: InputMaybe<MotherInput>;
  MotherCaregiverId?: InputMaybe<Scalars['UUID']>;
  NextVisitDate?: InputMaybe<Scalars['DateTime']>;
  StatusInfo?: InputMaybe<DisplaySetInput>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
  User?: InputMaybe<ApplicationUserInput>;
  UserId?: InputMaybe<Scalars['UUID']>;
  WeightAtBirth?: InputMaybe<Scalars['Decimal']>;
};

export type InfantModelInput = {
  caregiver?: InputMaybe<CaregiverModelInput>;
  caregiverId?: InputMaybe<Scalars['UUID']>;
  clickedContactTab?: InputMaybe<Scalars['Boolean']>;
  clickedProgressTab?: InputMaybe<Scalars['Boolean']>;
  clickedReferralsTab?: InputMaybe<Scalars['Boolean']>;
  clickedVisitTab?: InputMaybe<Scalars['Boolean']>;
  completed24MonthVisits?: InputMaybe<Scalars['Boolean']>;
  dateOfBirth: Scalars['DateTime'];
  firstName?: InputMaybe<Scalars['String']>;
  genderId?: InputMaybe<Scalars['UUID']>;
  lengthAtBirth?: InputMaybe<Scalars['String']>;
  mother?: InputMaybe<MotherModelInput>;
  motherCaregiverId?: InputMaybe<Scalars['UUID']>;
  userId?: InputMaybe<Scalars['String']>;
  weightAtBirth?: InputMaybe<Scalars['String']>;
};

export type InfantSortInput = {
  caregiver?: InputMaybe<CaregiverSortInput>;
  caregiverId?: InputMaybe<SortEnumType>;
  clickedContactTab?: InputMaybe<SortEnumType>;
  clickedProgressTab?: InputMaybe<SortEnumType>;
  clickedReferralsTab?: InputMaybe<SortEnumType>;
  clickedVisitTab?: InputMaybe<SortEnumType>;
  completed24MonthVisits?: InputMaybe<SortEnumType>;
  firstVisitCompleted?: InputMaybe<SortEnumType>;
  gender?: InputMaybe<GenderSortInput>;
  genderId?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  lengthAtBirth?: InputMaybe<SortEnumType>;
  missedVisits?: InputMaybe<SortEnumType>;
  mother?: InputMaybe<MotherSortInput>;
  motherCaregiverId?: InputMaybe<SortEnumType>;
  nextVisitDate?: InputMaybe<SortEnumType>;
  statusInfo?: InputMaybe<DisplaySetSortInput>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
  user?: InputMaybe<ApplicationUserSortInput>;
  userId?: InputMaybe<SortEnumType>;
  weightAtBirth?: InputMaybe<SortEnumType>;
};

export type InfantViewModel = {
  __typename?: 'InfantViewModel';
  ageMonths: Scalars['Int'];
  caregiver?: Maybe<Caregiver>;
  caregiverId?: Maybe<Scalars['UUID']>;
  clickedContactTab?: Maybe<Scalars['Boolean']>;
  clickedProgressTab?: Maybe<Scalars['Boolean']>;
  clickedReferralsTab?: Maybe<Scalars['Boolean']>;
  clickedVisitTab?: Maybe<Scalars['Boolean']>;
  gender?: Maybe<Gender>;
  genderId?: Maybe<Scalars['UUID']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isNew?: Maybe<Scalars['Boolean']>;
  lengthAtBirth?: Maybe<Scalars['Decimal']>;
  mother?: Maybe<Mother>;
  motherCaregiverId?: Maybe<Scalars['UUID']>;
  statusInfo?: Maybe<DisplaySet>;
  synced?: Maybe<Scalars['Boolean']>;
  user?: Maybe<ApplicationUser>;
  userId?: Maybe<Scalars['UUID']>;
  visitInfo?: Maybe<InfantVisitInfo>;
  weightAtBirth?: Maybe<Scalars['Decimal']>;
};

export type InfantVisitInfo = {
  __typename?: 'InfantVisitInfo';
  completed24MonthVisits?: Maybe<Scalars['Boolean']>;
  firstVisitCompleted?: Maybe<Scalars['Boolean']>;
  hasAnsweredNoToCSGReceiving: Scalars['Boolean'];
  missedVisits?: Maybe<Scalars['Int']>;
  nextVisitDate?: Maybe<Scalars['DateTime']>;
};

export type Infographics = {
  __typename?: 'Infographics';
  availableLanguages?: Maybe<Array<Maybe<Language>>>;
  headerA?: Maybe<Scalars['String']>;
  headerB?: Maybe<Scalars['String']>;
  id?: Maybe<Scalars['Int']>;
  imageA?: Maybe<Scalars['String']>;
  imageB?: Maybe<Scalars['String']>;
  section?: Maybe<Scalars['String']>;
  showDividerA?: Maybe<Scalars['String']>;
  showDividerB?: Maybe<Scalars['String']>;
  tipBoxColorA?: Maybe<Scalars['String']>;
  tipBoxDescriptionA?: Maybe<Scalars['String']>;
  tipBoxDescriptionColorA?: Maybe<Scalars['String']>;
  tipBoxIconA?: Maybe<Scalars['String']>;
  tipBoxTitleA?: Maybe<Scalars['String']>;
  tipBoxTitleColorA?: Maybe<Scalars['String']>;
  type?: Maybe<Scalars['String']>;
  visit?: Maybe<Scalars['String']>;
};

export type InfographicsInput = {
  availableLanguages?: InputMaybe<Scalars['String']>;
  headerA?: InputMaybe<Scalars['String']>;
  headerB?: InputMaybe<Scalars['String']>;
  imageA?: InputMaybe<Scalars['String']>;
  imageB?: InputMaybe<Scalars['String']>;
  section?: InputMaybe<Scalars['String']>;
  showDividerA?: InputMaybe<Scalars['String']>;
  showDividerB?: InputMaybe<Scalars['String']>;
  tipBoxColorA?: InputMaybe<Scalars['String']>;
  tipBoxDescriptionA?: InputMaybe<Scalars['String']>;
  tipBoxDescriptionColorA?: InputMaybe<Scalars['String']>;
  tipBoxIconA?: InputMaybe<Scalars['String']>;
  tipBoxTitleA?: InputMaybe<Scalars['String']>;
  tipBoxTitleColorA?: InputMaybe<Scalars['String']>;
  type?: InputMaybe<Scalars['String']>;
  visit?: InputMaybe<Scalars['String']>;
};

export enum InputFilterComparer {
  ContainedBy = 'CONTAINED_BY',
  Contains = 'CONTAINS',
  Equals = 'EQUALS',
  GreaterThan = 'GREATER_THAN',
  GreaterThanOrEqual = 'GREATER_THAN_OR_EQUAL',
  ILike = 'I_LIKE',
  LessThan = 'LESS_THAN',
  LessThanOrEqual = 'LESS_THAN_OR_EQUAL'
}

export type InputValidationError = {
  __typename?: 'InputValidationError';
  errorDescription?: Maybe<Scalars['String']>;
  errors?: Maybe<Array<Maybe<Scalars['String']>>>;
  row: Scalars['Int'];
};

export type Language = {
  __typename?: 'Language';
  description?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  locale?: Maybe<Scalars['String']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type LanguageFilterInput = {
  and?: InputMaybe<Array<LanguageFilterInput>>;
  description?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  locale?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<LanguageFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type LanguageInput = {
  Description?: InputMaybe<Scalars['String']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  Locale?: InputMaybe<Scalars['String']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type LanguageSortInput = {
  description?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  locale?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type League = {
  __typename?: 'League';
  clinics?: Maybe<Array<Maybe<ClinicLeague>>>;
  district?: Maybe<District>;
  districtId?: Maybe<Scalars['UUID']>;
  endDate?: Maybe<Scalars['DateTime']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  leagueType?: Maybe<LeagueType>;
  leagueTypeId: Scalars['UUID'];
  name?: Maybe<Scalars['String']>;
  startDate?: Maybe<Scalars['DateTime']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type LeagueClinicPointsModel = {
  __typename?: 'LeagueClinicPointsModel';
  clinicId: Scalars['UUID'];
  clinicName?: Maybe<Scalars['String']>;
  leagueRankingForQuarter: Scalars['Int'];
  leagueRankingForYear: Scalars['Int'];
  pointsTotalForQuarter: Scalars['Int'];
  pointsTotalForYear: Scalars['Int'];
};

export type LeagueClinicsModel = {
  __typename?: 'LeagueClinicsModel';
  clinics?: Maybe<Array<Maybe<LeagueClinicPointsModel>>>;
  endDate: Scalars['DateTime'];
  id: Scalars['UUID'];
  leagueTypeId: Scalars['UUID'];
  leagueTypeName?: Maybe<Scalars['String']>;
  name?: Maybe<Scalars['String']>;
  startDate: Scalars['DateTime'];
};

export type LeagueFilterInput = {
  and?: InputMaybe<Array<LeagueFilterInput>>;
  clinics?: InputMaybe<ListFilterInputTypeOfClinicLeagueFilterInput>;
  district?: InputMaybe<DistrictFilterInput>;
  districtId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  endDate?: InputMaybe<ComparableNullableOfDateTimeOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  leagueType?: InputMaybe<LeagueTypeFilterInput>;
  leagueTypeId?: InputMaybe<ComparableGuidOperationFilterInput>;
  name?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<LeagueFilterInput>>;
  startDate?: InputMaybe<ComparableNullableOfDateTimeOperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type LeagueInput = {
  Clinics?: InputMaybe<Array<InputMaybe<ClinicLeagueInput>>>;
  District?: InputMaybe<DistrictInput>;
  DistrictId?: InputMaybe<Scalars['UUID']>;
  EndDate?: InputMaybe<Scalars['DateTime']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  LeagueType?: InputMaybe<LeagueTypeInput>;
  LeagueTypeId: Scalars['UUID'];
  Name?: InputMaybe<Scalars['String']>;
  StartDate?: InputMaybe<Scalars['DateTime']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type LeagueInputModelInput = {
  clinicIds?: InputMaybe<Array<Scalars['UUID']>>;
  districtId?: InputMaybe<Scalars['UUID']>;
  name?: InputMaybe<Scalars['String']>;
  typeId: Scalars['UUID'];
};

export type LeagueSetupModel = {
  __typename?: 'LeagueSetupModel';
  districts?: Maybe<Array<Maybe<DistrictLeaguesModel>>>;
  superLeagues?: Maybe<Array<Maybe<LeagueWithClinicsModel>>>;
};

export type LeagueSortInput = {
  district?: InputMaybe<DistrictSortInput>;
  districtId?: InputMaybe<SortEnumType>;
  endDate?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  leagueType?: InputMaybe<LeagueTypeSortInput>;
  leagueTypeId?: InputMaybe<SortEnumType>;
  name?: InputMaybe<SortEnumType>;
  startDate?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type LeagueType = {
  __typename?: 'LeagueType';
  description?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  maxPoints: Scalars['Int'];
  name?: Maybe<Scalars['String']>;
  normalizedName?: Maybe<Scalars['String']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type LeagueTypeFilterInput = {
  and?: InputMaybe<Array<LeagueTypeFilterInput>>;
  description?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  maxPoints?: InputMaybe<ComparableInt32OperationFilterInput>;
  name?: InputMaybe<StringOperationFilterInput>;
  normalizedName?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<LeagueTypeFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type LeagueTypeInput = {
  Description?: InputMaybe<Scalars['String']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  MaxPoints: Scalars['Int'];
  Name?: InputMaybe<Scalars['String']>;
  NormalizedName?: InputMaybe<Scalars['String']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type LeagueTypeSortInput = {
  description?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  maxPoints?: InputMaybe<SortEnumType>;
  name?: InputMaybe<SortEnumType>;
  normalizedName?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type LeagueWithClinicsModel = {
  __typename?: 'LeagueWithClinicsModel';
  clinics?: Maybe<Array<Maybe<SimpleClinicModel>>>;
  id: Scalars['UUID'];
  name?: Maybe<Scalars['String']>;
};

export type LeagueWithRankingsModel = {
  __typename?: 'LeagueWithRankingsModel';
  clinics?: Maybe<Array<Maybe<ClinicWithPointsModel>>>;
  districtId?: Maybe<Scalars['UUID']>;
  districtName?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  leagueTypeId: Scalars['UUID'];
  leagueTypeName?: Maybe<Scalars['String']>;
  name?: Maybe<Scalars['String']>;
};

export type ListComparableGuidOperationFilterInput = {
  all?: InputMaybe<ComparableGuidOperationFilterInput>;
  any?: InputMaybe<Scalars['Boolean']>;
  none?: InputMaybe<ComparableGuidOperationFilterInput>;
  some?: InputMaybe<ComparableGuidOperationFilterInput>;
};

export type ListFilterInputTypeOfBaseClinicModelFilterInput = {
  all?: InputMaybe<BaseClinicModelFilterInput>;
  any?: InputMaybe<Scalars['Boolean']>;
  none?: InputMaybe<BaseClinicModelFilterInput>;
  some?: InputMaybe<BaseClinicModelFilterInput>;
};

export type ListFilterInputTypeOfBreastFeedingClubClientFilterInput = {
  all?: InputMaybe<BreastFeedingClubClientFilterInput>;
  any?: InputMaybe<Scalars['Boolean']>;
  none?: InputMaybe<BreastFeedingClubClientFilterInput>;
  some?: InputMaybe<BreastFeedingClubClientFilterInput>;
};

export type ListFilterInputTypeOfCalendarEventParticipantFilterInput = {
  all?: InputMaybe<CalendarEventParticipantFilterInput>;
  any?: InputMaybe<Scalars['Boolean']>;
  none?: InputMaybe<CalendarEventParticipantFilterInput>;
  some?: InputMaybe<CalendarEventParticipantFilterInput>;
};

export type ListFilterInputTypeOfCaregiverFilterInput = {
  all?: InputMaybe<CaregiverFilterInput>;
  any?: InputMaybe<Scalars['Boolean']>;
  none?: InputMaybe<CaregiverFilterInput>;
  some?: InputMaybe<CaregiverFilterInput>;
};

export type ListFilterInputTypeOfClinicLeagueFilterInput = {
  all?: InputMaybe<ClinicLeagueFilterInput>;
  any?: InputMaybe<Scalars['Boolean']>;
  none?: InputMaybe<ClinicLeagueFilterInput>;
  some?: InputMaybe<ClinicLeagueFilterInput>;
};

export type ListFilterInputTypeOfClinicMeetingFilterInput = {
  all?: InputMaybe<ClinicMeetingFilterInput>;
  any?: InputMaybe<Scalars['Boolean']>;
  none?: InputMaybe<ClinicMeetingFilterInput>;
  some?: InputMaybe<ClinicMeetingFilterInput>;
};

export type ListFilterInputTypeOfClinicMeetingParticipantInFieldFilterInput = {
  all?: InputMaybe<ClinicMeetingParticipantInFieldFilterInput>;
  any?: InputMaybe<Scalars['Boolean']>;
  none?: InputMaybe<ClinicMeetingParticipantInFieldFilterInput>;
  some?: InputMaybe<ClinicMeetingParticipantInFieldFilterInput>;
};

export type ListFilterInputTypeOfClinicMeetingParticipantOptedOutFilterInput = {
  all?: InputMaybe<ClinicMeetingParticipantOptedOutFilterInput>;
  any?: InputMaybe<Scalars['Boolean']>;
  none?: InputMaybe<ClinicMeetingParticipantOptedOutFilterInput>;
  some?: InputMaybe<ClinicMeetingParticipantOptedOutFilterInput>;
};

export type ListFilterInputTypeOfClinicTeamLeadFilterInput = {
  all?: InputMaybe<ClinicTeamLeadFilterInput>;
  any?: InputMaybe<Scalars['Boolean']>;
  none?: InputMaybe<ClinicTeamLeadFilterInput>;
  some?: InputMaybe<ClinicTeamLeadFilterInput>;
};

export type ListFilterInputTypeOfClubLeaderFilterInput = {
  all?: InputMaybe<ClubLeaderFilterInput>;
  any?: InputMaybe<Scalars['Boolean']>;
  none?: InputMaybe<ClubLeaderFilterInput>;
  some?: InputMaybe<ClubLeaderFilterInput>;
};

export type ListFilterInputTypeOfClubMeetingRegisterFilterInput = {
  all?: InputMaybe<ClubMeetingRegisterFilterInput>;
  any?: InputMaybe<Scalars['Boolean']>;
  none?: InputMaybe<ClubMeetingRegisterFilterInput>;
  some?: InputMaybe<ClubMeetingRegisterFilterInput>;
};

export type ListFilterInputTypeOfClubMemberFilterInput = {
  all?: InputMaybe<ClubMemberFilterInput>;
  any?: InputMaybe<Scalars['Boolean']>;
  none?: InputMaybe<ClubMemberFilterInput>;
  some?: InputMaybe<ClubMemberFilterInput>;
};

export type ListFilterInputTypeOfClubPointsFilterInput = {
  all?: InputMaybe<ClubPointsFilterInput>;
  any?: InputMaybe<Scalars['Boolean']>;
  none?: InputMaybe<ClubPointsFilterInput>;
  some?: InputMaybe<ClubPointsFilterInput>;
};

export type ListFilterInputTypeOfClubSupportFilterInput = {
  all?: InputMaybe<ClubSupportFilterInput>;
  any?: InputMaybe<Scalars['Boolean']>;
  none?: InputMaybe<ClubSupportFilterInput>;
  some?: InputMaybe<ClubSupportFilterInput>;
};

export type ListFilterInputTypeOfDocumentFilterInput = {
  all?: InputMaybe<DocumentFilterInput>;
  any?: InputMaybe<Scalars['Boolean']>;
  none?: InputMaybe<DocumentFilterInput>;
  some?: InputMaybe<DocumentFilterInput>;
};

export type ListFilterInputTypeOfEventRecordTypeFilterInput = {
  all?: InputMaybe<EventRecordTypeFilterInput>;
  any?: InputMaybe<Scalars['Boolean']>;
  none?: InputMaybe<EventRecordTypeFilterInput>;
  some?: InputMaybe<EventRecordTypeFilterInput>;
};

export type ListFilterInputTypeOfGrantFilterInput = {
  all?: InputMaybe<GrantFilterInput>;
  any?: InputMaybe<Scalars['Boolean']>;
  none?: InputMaybe<GrantFilterInput>;
  some?: InputMaybe<GrantFilterInput>;
};

export type ListFilterInputTypeOfHealthCareWorkerFilterInput = {
  all?: InputMaybe<HealthCareWorkerFilterInput>;
  any?: InputMaybe<Scalars['Boolean']>;
  none?: InputMaybe<HealthCareWorkerFilterInput>;
  some?: InputMaybe<HealthCareWorkerFilterInput>;
};

export type ListFilterInputTypeOfInfantFilterInput = {
  all?: InputMaybe<InfantFilterInput>;
  any?: InputMaybe<Scalars['Boolean']>;
  none?: InputMaybe<InfantFilterInput>;
  some?: InputMaybe<InfantFilterInput>;
};

export type ListFilterInputTypeOfMessageLogRelatedToFilterInput = {
  all?: InputMaybe<MessageLogRelatedToFilterInput>;
  any?: InputMaybe<Scalars['Boolean']>;
  none?: InputMaybe<MessageLogRelatedToFilterInput>;
  some?: InputMaybe<MessageLogRelatedToFilterInput>;
};

export type ListFilterInputTypeOfMotherFilterInput = {
  all?: InputMaybe<MotherFilterInput>;
  any?: InputMaybe<Scalars['Boolean']>;
  none?: InputMaybe<MotherFilterInput>;
  some?: InputMaybe<MotherFilterInput>;
};

export type ListFilterInputTypeOfReferralTypeFilterInput = {
  all?: InputMaybe<ReferralTypeFilterInput>;
  any?: InputMaybe<Scalars['Boolean']>;
  none?: InputMaybe<ReferralTypeFilterInput>;
  some?: InputMaybe<ReferralTypeFilterInput>;
};

export type ListFilterInputTypeOfSubDistrictFilterInput = {
  all?: InputMaybe<SubDistrictFilterInput>;
  any?: InputMaybe<Scalars['Boolean']>;
  none?: InputMaybe<SubDistrictFilterInput>;
  some?: InputMaybe<SubDistrictFilterInput>;
};

export type ListFilterInputTypeOfUserTrainingCourseFilterInput = {
  all?: InputMaybe<UserTrainingCourseFilterInput>;
  any?: InputMaybe<Scalars['Boolean']>;
  none?: InputMaybe<UserTrainingCourseFilterInput>;
  some?: InputMaybe<UserTrainingCourseFilterInput>;
};

export type ListFilterInputTypeOfVisitDataFilterInput = {
  all?: InputMaybe<VisitDataFilterInput>;
  any?: InputMaybe<Scalars['Boolean']>;
  none?: InputMaybe<VisitDataFilterInput>;
  some?: InputMaybe<VisitDataFilterInput>;
};

export type ListFilterInputTypeOfVisitDataStatusFilterInput = {
  all?: InputMaybe<VisitDataStatusFilterInput>;
  any?: InputMaybe<Scalars['Boolean']>;
  none?: InputMaybe<VisitDataStatusFilterInput>;
  some?: InputMaybe<VisitDataStatusFilterInput>;
};

export type ListFilterInputTypeOfVisitDataStatusReferralTypeFilterInput = {
  all?: InputMaybe<VisitDataStatusReferralTypeFilterInput>;
  any?: InputMaybe<Scalars['Boolean']>;
  none?: InputMaybe<VisitDataStatusReferralTypeFilterInput>;
  some?: InputMaybe<VisitDataStatusReferralTypeFilterInput>;
};

export type ListStringOperationFilterInput = {
  all?: InputMaybe<StringOperationFilterInput>;
  any?: InputMaybe<Scalars['Boolean']>;
  none?: InputMaybe<StringOperationFilterInput>;
  some?: InputMaybe<StringOperationFilterInput>;
};

export type MeetingTopic = {
  __typename?: 'MeetingTopic';
  infoGraphic?: Maybe<Scalars['String']>;
  knowledgeContent?: Maybe<Scalars['String']>;
  selfCareContent?: Maybe<Scalars['String']>;
  title?: Maybe<Scalars['String']>;
  topicContent?: Maybe<Scalars['String']>;
  topicTitle?: Maybe<Scalars['String']>;
};

export type MeetingType = {
  __typename?: 'MeetingType';
  description?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  name?: Maybe<Scalars['String']>;
  normalizedName?: Maybe<Scalars['String']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type MeetingTypeFilterInput = {
  and?: InputMaybe<Array<MeetingTypeFilterInput>>;
  description?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  name?: InputMaybe<StringOperationFilterInput>;
  normalizedName?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<MeetingTypeFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type MeetingTypeInput = {
  Description?: InputMaybe<Scalars['String']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  Name?: InputMaybe<Scalars['String']>;
  NormalizedName?: InputMaybe<Scalars['String']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type MeetingTypeSortInput = {
  description?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  name?: InputMaybe<SortEnumType>;
  normalizedName?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type MessageLog = {
  __typename?: 'MessageLog';
  action?: Maybe<Scalars['String']>;
  cTA?: Maybe<Scalars['String']>;
  cTAText?: Maybe<Scalars['String']>;
  from?: Maybe<Scalars['String']>;
  fromUserId: Scalars['UUID'];
  groupingId?: Maybe<Scalars['UUID']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  message?: Maybe<Scalars['String']>;
  messageDate?: Maybe<Scalars['DateTime']>;
  messageEndDate?: Maybe<Scalars['DateTime']>;
  messageLogRelatedTos?: Maybe<Array<Maybe<MessageLogRelatedTo>>>;
  messageProtocol?: Maybe<Scalars['String']>;
  messageTemplate?: Maybe<MessageTemplate>;
  messageTemplateType?: Maybe<Scalars['String']>;
  readDate?: Maybe<Scalars['DateTime']>;
  sentByUserId: Scalars['UUID'];
  status?: Maybe<Scalars['String']>;
  subject?: Maybe<Scalars['String']>;
  to?: Maybe<Scalars['String']>;
  toGroups?: Maybe<Scalars['String']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type MessageLogFilterInput = {
  action?: InputMaybe<StringOperationFilterInput>;
  and?: InputMaybe<Array<MessageLogFilterInput>>;
  cTA?: InputMaybe<StringOperationFilterInput>;
  cTAText?: InputMaybe<StringOperationFilterInput>;
  from?: InputMaybe<StringOperationFilterInput>;
  fromUserId?: InputMaybe<ComparableGuidOperationFilterInput>;
  groupingId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  message?: InputMaybe<StringOperationFilterInput>;
  messageDate?: InputMaybe<ComparableNullableOfDateTimeOperationFilterInput>;
  messageEndDate?: InputMaybe<ComparableNullableOfDateTimeOperationFilterInput>;
  messageLogRelatedTos?: InputMaybe<ListFilterInputTypeOfMessageLogRelatedToFilterInput>;
  messageProtocol?: InputMaybe<StringOperationFilterInput>;
  messageTemplate?: InputMaybe<MessageTemplateFilterInput>;
  messageTemplateType?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<MessageLogFilterInput>>;
  readDate?: InputMaybe<ComparableNullableOfDateTimeOperationFilterInput>;
  sentByUserId?: InputMaybe<ComparableGuidOperationFilterInput>;
  status?: InputMaybe<StringOperationFilterInput>;
  subject?: InputMaybe<StringOperationFilterInput>;
  to?: InputMaybe<StringOperationFilterInput>;
  toGroups?: InputMaybe<StringOperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type MessageLogInput = {
  Action?: InputMaybe<Scalars['String']>;
  CTA?: InputMaybe<Scalars['String']>;
  CTAText?: InputMaybe<Scalars['String']>;
  From?: InputMaybe<Scalars['String']>;
  FromUserId: Scalars['UUID'];
  GroupingId?: InputMaybe<Scalars['UUID']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  Message?: InputMaybe<Scalars['String']>;
  MessageDate?: InputMaybe<Scalars['DateTime']>;
  MessageEndDate?: InputMaybe<Scalars['DateTime']>;
  MessageLogRelatedTos?: InputMaybe<Array<InputMaybe<MessageLogRelatedToInput>>>;
  MessageProtocol?: InputMaybe<Scalars['String']>;
  MessageTemplate?: InputMaybe<MessageTemplateInput>;
  MessageTemplateType?: InputMaybe<Scalars['String']>;
  ReadDate?: InputMaybe<Scalars['DateTime']>;
  SentByUserId: Scalars['UUID'];
  Status?: InputMaybe<Scalars['String']>;
  Subject?: InputMaybe<Scalars['String']>;
  To?: InputMaybe<Scalars['String']>;
  ToGroups?: InputMaybe<Scalars['String']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type MessageLogModel = {
  __typename?: 'MessageLogModel';
  districtId?: Maybe<Scalars['String']>;
  isEdit: Scalars['Boolean'];
  message?: Maybe<Scalars['String']>;
  messageDate: Scalars['DateTime'];
  messageLogIds?: Maybe<Array<Scalars['UUID']>>;
  messageTime?: Maybe<Scalars['String']>;
  provinceId?: Maybe<Scalars['String']>;
  roleIds?: Maybe<Array<Maybe<Scalars['String']>>>;
  roleNames?: Maybe<Scalars['String']>;
  sendByUserId?: Maybe<Scalars['String']>;
  status?: Maybe<Scalars['String']>;
  subject?: Maybe<Scalars['String']>;
  toGroups?: Maybe<Scalars['String']>;
  wardName?: Maybe<Scalars['String']>;
};

export type MessageLogModelInput = {
  districtId?: InputMaybe<Scalars['String']>;
  isEdit: Scalars['Boolean'];
  message?: InputMaybe<Scalars['String']>;
  messageDate: Scalars['DateTime'];
  messageLogIds?: InputMaybe<Array<Scalars['UUID']>>;
  messageTime?: InputMaybe<Scalars['String']>;
  provinceId?: InputMaybe<Scalars['String']>;
  roleIds?: InputMaybe<Array<InputMaybe<Scalars['String']>>>;
  roleNames?: InputMaybe<Scalars['String']>;
  sendByUserId?: InputMaybe<Scalars['String']>;
  status?: InputMaybe<Scalars['String']>;
  subject?: InputMaybe<Scalars['String']>;
  toGroups?: InputMaybe<Scalars['String']>;
  wardName?: InputMaybe<Scalars['String']>;
};

export type MessageLogRelatedTo = {
  __typename?: 'MessageLogRelatedTo';
  entityType?: Maybe<Scalars['String']>;
  messageLogId: Scalars['UUID'];
  relatedEntityId: Scalars['UUID'];
};

export type MessageLogRelatedToFilterInput = {
  and?: InputMaybe<Array<MessageLogRelatedToFilterInput>>;
  entityType?: InputMaybe<StringOperationFilterInput>;
  messageLogId?: InputMaybe<ComparableGuidOperationFilterInput>;
  or?: InputMaybe<Array<MessageLogRelatedToFilterInput>>;
  relatedEntityId?: InputMaybe<ComparableGuidOperationFilterInput>;
};

export type MessageLogRelatedToInput = {
  entityType?: InputMaybe<Scalars['String']>;
  messageLogId: Scalars['UUID'];
  relatedEntityId: Scalars['UUID'];
};

export type MessageLogSortInput = {
  action?: InputMaybe<SortEnumType>;
  cTA?: InputMaybe<SortEnumType>;
  cTAText?: InputMaybe<SortEnumType>;
  from?: InputMaybe<SortEnumType>;
  fromUserId?: InputMaybe<SortEnumType>;
  groupingId?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  message?: InputMaybe<SortEnumType>;
  messageDate?: InputMaybe<SortEnumType>;
  messageEndDate?: InputMaybe<SortEnumType>;
  messageProtocol?: InputMaybe<SortEnumType>;
  messageTemplate?: InputMaybe<MessageTemplateSortInput>;
  messageTemplateType?: InputMaybe<SortEnumType>;
  readDate?: InputMaybe<SortEnumType>;
  sentByUserId?: InputMaybe<SortEnumType>;
  status?: InputMaybe<SortEnumType>;
  subject?: InputMaybe<SortEnumType>;
  to?: InputMaybe<SortEnumType>;
  toGroups?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type MessageTemplate = {
  __typename?: 'MessageTemplate';
  action?: Maybe<Scalars['String']>;
  cTA?: Maybe<Scalars['String']>;
  cTAText?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  message?: Maybe<Scalars['String']>;
  ordering: Scalars['Int'];
  protocol?: Maybe<Scalars['String']>;
  subject?: Maybe<Scalars['String']>;
  templateType?: Maybe<Scalars['String']>;
  typeCode?: Maybe<Scalars['Int']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type MessageTemplateFilterInput = {
  action?: InputMaybe<StringOperationFilterInput>;
  and?: InputMaybe<Array<MessageTemplateFilterInput>>;
  cTA?: InputMaybe<StringOperationFilterInput>;
  cTAText?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  message?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<MessageTemplateFilterInput>>;
  ordering?: InputMaybe<ComparableInt32OperationFilterInput>;
  protocol?: InputMaybe<StringOperationFilterInput>;
  subject?: InputMaybe<StringOperationFilterInput>;
  templateType?: InputMaybe<StringOperationFilterInput>;
  typeCode?: InputMaybe<ComparableNullableOfInt32OperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type MessageTemplateInput = {
  Action?: InputMaybe<Scalars['String']>;
  CTA?: InputMaybe<Scalars['String']>;
  CTAText?: InputMaybe<Scalars['String']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  Message?: InputMaybe<Scalars['String']>;
  Ordering: Scalars['Int'];
  Protocol?: InputMaybe<Scalars['String']>;
  Subject?: InputMaybe<Scalars['String']>;
  TemplateType?: InputMaybe<Scalars['String']>;
  TypeCode?: InputMaybe<Scalars['Int']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type MessageTemplateSortInput = {
  action?: InputMaybe<SortEnumType>;
  cTA?: InputMaybe<SortEnumType>;
  cTAText?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  message?: InputMaybe<SortEnumType>;
  ordering?: InputMaybe<SortEnumType>;
  protocol?: InputMaybe<SortEnumType>;
  subject?: InputMaybe<SortEnumType>;
  templateType?: InputMaybe<SortEnumType>;
  typeCode?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type MoreInformation = {
  __typename?: 'MoreInformation';
  availableLanguages?: Maybe<Array<Maybe<Language>>>;
  descriptionA?: Maybe<Scalars['String']>;
  descriptionAColor?: Maybe<Scalars['String']>;
  descriptionB?: Maybe<Scalars['String']>;
  descriptionBColor?: Maybe<Scalars['String']>;
  descriptionBIcon?: Maybe<Scalars['String']>;
  descriptionC?: Maybe<Scalars['String']>;
  descriptionCColor?: Maybe<Scalars['String']>;
  descriptionCIcon?: Maybe<Scalars['String']>;
  descriptionD?: Maybe<Scalars['String']>;
  descriptionDColor?: Maybe<Scalars['String']>;
  descriptionDIcon?: Maybe<Scalars['String']>;
  descriptionE?: Maybe<Scalars['String']>;
  descriptionEColor?: Maybe<Scalars['String']>;
  descriptionEIcon?: Maybe<Scalars['String']>;
  headerA?: Maybe<Scalars['String']>;
  headerB?: Maybe<Scalars['String']>;
  headerC?: Maybe<Scalars['String']>;
  headerD?: Maybe<Scalars['String']>;
  id?: Maybe<Scalars['Int']>;
  infoBoxDescription?: Maybe<Scalars['String']>;
  infoBoxIcon?: Maybe<Scalars['String']>;
  infoBoxTitle?: Maybe<Scalars['String']>;
  section?: Maybe<Scalars['String']>;
  showDividerA?: Maybe<Scalars['String']>;
  showDividerB?: Maybe<Scalars['String']>;
  showDividerC?: Maybe<Scalars['String']>;
  type?: Maybe<Scalars['String']>;
  updatedDate?: Maybe<Scalars['String']>;
  visit?: Maybe<Scalars['String']>;
};

export type MoreInformationInput = {
  availableLanguages?: InputMaybe<Scalars['String']>;
  descriptionA?: InputMaybe<Scalars['String']>;
  descriptionAColor?: InputMaybe<Scalars['String']>;
  descriptionB?: InputMaybe<Scalars['String']>;
  descriptionBColor?: InputMaybe<Scalars['String']>;
  descriptionBIcon?: InputMaybe<Scalars['String']>;
  descriptionC?: InputMaybe<Scalars['String']>;
  descriptionCColor?: InputMaybe<Scalars['String']>;
  descriptionCIcon?: InputMaybe<Scalars['String']>;
  descriptionD?: InputMaybe<Scalars['String']>;
  descriptionDColor?: InputMaybe<Scalars['String']>;
  descriptionDIcon?: InputMaybe<Scalars['String']>;
  descriptionE?: InputMaybe<Scalars['String']>;
  descriptionEColor?: InputMaybe<Scalars['String']>;
  descriptionEIcon?: InputMaybe<Scalars['String']>;
  headerA?: InputMaybe<Scalars['String']>;
  headerB?: InputMaybe<Scalars['String']>;
  headerC?: InputMaybe<Scalars['String']>;
  headerD?: InputMaybe<Scalars['String']>;
  infoBoxDescription?: InputMaybe<Scalars['String']>;
  infoBoxIcon?: InputMaybe<Scalars['String']>;
  infoBoxTitle?: InputMaybe<Scalars['String']>;
  section?: InputMaybe<Scalars['String']>;
  showDividerA?: InputMaybe<Scalars['String']>;
  showDividerB?: InputMaybe<Scalars['String']>;
  showDividerC?: InputMaybe<Scalars['String']>;
  type?: InputMaybe<Scalars['String']>;
  updatedDate?: InputMaybe<Scalars['String']>;
  visit?: InputMaybe<Scalars['String']>;
};

export type Mother = {
  __typename?: 'Mother';
  age?: Maybe<Scalars['String']>;
  caregiver?: Maybe<Caregiver>;
  clickedContactTab?: Maybe<Scalars['Boolean']>;
  clickedProgressTab?: Maybe<Scalars['Boolean']>;
  clickedReferralsTab?: Maybe<Scalars['Boolean']>;
  clickedVisitTab?: Maybe<Scalars['Boolean']>;
  expectedDateOfDelivery?: Maybe<Scalars['DateTime']>;
  firstVisitCompleted?: Maybe<Scalars['Boolean']>;
  healthCareWorker?: Maybe<HealthCareWorker>;
  healthCareWorkerId?: Maybe<Scalars['UUID']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  linkedCaregiverId?: Maybe<Scalars['UUID']>;
  nextVisitDate?: Maybe<Scalars['DateTime']>;
  siteAddress?: Maybe<SiteAddress>;
  siteAddressId?: Maybe<Scalars['UUID']>;
  statusInfo?: Maybe<DisplaySet>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
  user?: Maybe<ApplicationUser>;
  userId?: Maybe<Scalars['UUID']>;
  whatsAppNumber?: Maybe<Scalars['String']>;
};

export type MotherChildVisitModelInput = {
  clientId: Scalars['UUID'];
  dueDate: Scalars['DateTime'];
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  plannedVisitDate: Scalars['DateTime'];
  visitTypeId: Scalars['UUID'];
};

export type MotherEventRecordInfo = {
  __typename?: 'MotherEventRecordInfo';
  eventRecordTypeName?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate?: Maybe<Scalars['DateTime']>;
};

export type MotherFilterInput = {
  age?: InputMaybe<StringOperationFilterInput>;
  and?: InputMaybe<Array<MotherFilterInput>>;
  caregiver?: InputMaybe<CaregiverFilterInput>;
  clickedContactTab?: InputMaybe<BooleanOperationFilterInput>;
  clickedProgressTab?: InputMaybe<BooleanOperationFilterInput>;
  clickedReferralsTab?: InputMaybe<BooleanOperationFilterInput>;
  clickedVisitTab?: InputMaybe<BooleanOperationFilterInput>;
  expectedDateOfDelivery?: InputMaybe<ComparableNullableOfDateTimeOperationFilterInput>;
  firstVisitCompleted?: InputMaybe<BooleanOperationFilterInput>;
  healthCareWorker?: InputMaybe<HealthCareWorkerFilterInput>;
  healthCareWorkerId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  linkedCaregiverId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  nextVisitDate?: InputMaybe<ComparableNullableOfDateTimeOperationFilterInput>;
  or?: InputMaybe<Array<MotherFilterInput>>;
  siteAddress?: InputMaybe<SiteAddressFilterInput>;
  siteAddressId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  statusInfo?: InputMaybe<DisplaySetFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  user?: InputMaybe<ApplicationUserFilterInput>;
  userId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  whatsAppNumber?: InputMaybe<StringOperationFilterInput>;
};

export type MotherInput = {
  Age?: InputMaybe<Scalars['String']>;
  Caregiver?: InputMaybe<CaregiverInput>;
  ClickedContactTab?: InputMaybe<Scalars['Boolean']>;
  ClickedProgressTab?: InputMaybe<Scalars['Boolean']>;
  ClickedReferralsTab?: InputMaybe<Scalars['Boolean']>;
  ClickedVisitTab?: InputMaybe<Scalars['Boolean']>;
  ExpectedDateOfDelivery?: InputMaybe<Scalars['DateTime']>;
  FirstVisitCompleted?: InputMaybe<Scalars['Boolean']>;
  HealthCareWorker?: InputMaybe<HealthCareWorkerInput>;
  HealthCareWorkerId?: InputMaybe<Scalars['UUID']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  LinkedCaregiverId?: InputMaybe<Scalars['UUID']>;
  NextVisitDate?: InputMaybe<Scalars['DateTime']>;
  SiteAddress?: InputMaybe<SiteAddressInput>;
  SiteAddressId?: InputMaybe<Scalars['UUID']>;
  StatusInfo?: InputMaybe<DisplaySetInput>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
  User?: InputMaybe<ApplicationUserInput>;
  UserId?: InputMaybe<Scalars['UUID']>;
  WhatsAppNumber?: InputMaybe<Scalars['String']>;
};

export type MotherModelInput = {
  age?: InputMaybe<Scalars['String']>;
  clickedContactTab?: InputMaybe<Scalars['Boolean']>;
  clickedProgressTab?: InputMaybe<Scalars['Boolean']>;
  clickedReferralsTab?: InputMaybe<Scalars['Boolean']>;
  clickedVisitTab?: InputMaybe<Scalars['Boolean']>;
  dateOfBirth?: InputMaybe<Scalars['DateTime']>;
  expectedDateOfDelivery?: InputMaybe<Scalars['DateTime']>;
  firstName?: InputMaybe<Scalars['String']>;
  healthCareWorkerId?: InputMaybe<Scalars['UUID']>;
  linkedCaregiverId?: InputMaybe<Scalars['UUID']>;
  linkedInfantId?: InputMaybe<Scalars['String']>;
  phoneNumber?: InputMaybe<Scalars['String']>;
  relation?: InputMaybe<RelationInput>;
  relationId?: InputMaybe<Scalars['UUID']>;
  siteAddress?: InputMaybe<SiteAddressInput>;
  siteAddressId?: InputMaybe<Scalars['UUID']>;
  surname?: InputMaybe<Scalars['String']>;
  userId?: InputMaybe<Scalars['String']>;
  whatsAppNumber?: InputMaybe<Scalars['String']>;
};

export type MotherSortInput = {
  age?: InputMaybe<SortEnumType>;
  caregiver?: InputMaybe<CaregiverSortInput>;
  clickedContactTab?: InputMaybe<SortEnumType>;
  clickedProgressTab?: InputMaybe<SortEnumType>;
  clickedReferralsTab?: InputMaybe<SortEnumType>;
  clickedVisitTab?: InputMaybe<SortEnumType>;
  expectedDateOfDelivery?: InputMaybe<SortEnumType>;
  firstVisitCompleted?: InputMaybe<SortEnumType>;
  healthCareWorker?: InputMaybe<HealthCareWorkerSortInput>;
  healthCareWorkerId?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  linkedCaregiverId?: InputMaybe<SortEnumType>;
  nextVisitDate?: InputMaybe<SortEnumType>;
  siteAddress?: InputMaybe<SiteAddressSortInput>;
  siteAddressId?: InputMaybe<SortEnumType>;
  statusInfo?: InputMaybe<DisplaySetSortInput>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
  user?: InputMaybe<ApplicationUserSortInput>;
  userId?: InputMaybe<SortEnumType>;
  whatsAppNumber?: InputMaybe<SortEnumType>;
};

export type MotherViewModel = {
  __typename?: 'MotherViewModel';
  age?: Maybe<Scalars['String']>;
  clickedContactTab?: Maybe<Scalars['Boolean']>;
  clickedProgressTab?: Maybe<Scalars['Boolean']>;
  clickedReferralsTab?: Maybe<Scalars['Boolean']>;
  clickedVisitTab?: Maybe<Scalars['Boolean']>;
  eventRecord?: Maybe<MotherEventRecordInfo>;
  expectedDateOfDelivery?: Maybe<Scalars['DateTime']>;
  firstName?: Maybe<Scalars['String']>;
  healthCareWorkerId?: Maybe<Scalars['UUID']>;
  id?: Maybe<Scalars['UUID']>;
  insertedDate?: Maybe<Scalars['DateTime']>;
  isNew?: Maybe<Scalars['Boolean']>;
  linkedCaregiverId?: Maybe<Scalars['UUID']>;
  phoneNumber?: Maybe<Scalars['String']>;
  siteAddress?: Maybe<SiteAddress>;
  statusInfo?: Maybe<DisplaySet>;
  surname?: Maybe<Scalars['String']>;
  synced?: Maybe<Scalars['Boolean']>;
  user?: Maybe<ApplicationUser>;
  userId: Scalars['UUID'];
  visitInfo?: Maybe<MotherVisitInfo>;
  whatsAppNumber?: Maybe<Scalars['String']>;
};

export type MotherVisitInfo = {
  __typename?: 'MotherVisitInfo';
  firstVisitCompleted?: Maybe<Scalars['Boolean']>;
  nextVisitDate?: Maybe<Scalars['DateTime']>;
};

export type Mutation = {
  __typename?: 'Mutation';
  addAdditionalVisitForInfant?: Maybe<Visit>;
  addAdditionalVisitForMother?: Maybe<Visit>;
  addBreastFeedingClub?: Maybe<BreastFeedingClubModel>;
  addClinic?: Maybe<Clinic>;
  addClinicMeeting?: Maybe<ClinicMeeting>;
  addClinicToLeague: Scalars['Boolean'];
  addDistrict?: Maybe<District>;
  addEventRecord?: Maybe<EventRecord>;
  addEventRecordType?: Maybe<EventRecordType>;
  addHealthCareWorker?: Maybe<PortalUserHcwModel>;
  addInfant?: Maybe<Infant>;
  addLeagues: Scalars['Boolean'];
  addMother?: Maybe<Mother>;
  addNatalGraphic: Scalars['Boolean'];
  addNatalInfo: Scalars['Boolean'];
  addNatalVideo: Scalars['Boolean'];
  addPermissionsToNavigation: Scalars['Boolean'];
  addPermissionsToRole: Scalars['Boolean'];
  addRole?: Maybe<ApplicationIdentityRole>;
  addSubDistrict?: Maybe<SubDistrict>;
  addTeamLead?: Maybe<PortalUserTlModel>;
  addUser?: Maybe<ApplicationUser>;
  addUsersToRole: Scalars['Boolean'];
  addVisitBackReferral?: Maybe<VisitBackReferral>;
  addVisitBackReferralAdminComment: Scalars['Boolean'];
  addVisitData: Scalars['Boolean'];
  bulkDeleteCoachingCircleTopics?: Maybe<BulkDeactivateResult>;
  bulkDeleteUser?: Maybe<BulkDeactivateResult>;
  bulkReactivateUsers: Scalars['Boolean'];
  bulkUpdateCoachingCircleTopicDates: Scalars['Boolean'];
  bulkUpdateConsentImages: Scalars['Boolean'];
  cancelCalendarEvent?: Maybe<CalendarEvent>;
  contentTypeImport: Scalars['Boolean'];
  createAuditLogType?: Maybe<AuditLogType>;
  createBreastFeedingClub?: Maybe<BreastFeedingClub>;
  createBreastFeedingClubClient?: Maybe<BreastFeedingClubClient>;
  createCalendarEvent?: Maybe<CalendarEvent>;
  createCalendarEventParticipant?: Maybe<CalendarEventParticipant>;
  createCalendarEventType?: Maybe<Scalars['String']>;
  createCaregiver?: Maybe<Caregiver>;
  createClinic?: Maybe<Clinic>;
  createClinicLeague?: Maybe<ClinicLeague>;
  createClinicMeeting?: Maybe<ClinicMeeting>;
  createClinicMeetingParticipantInField?: Maybe<ClinicMeetingParticipantInField>;
  createClinicMeetingParticipantOptedOut?: Maybe<ClinicMeetingParticipantOptedOut>;
  createClinicTeamLead?: Maybe<ClinicTeamLead>;
  createClub?: Maybe<Club>;
  createClubActivityUpload?: Maybe<ClubActivityUpload>;
  createClubActivityUploadType?: Maybe<ClubActivityUploadType>;
  createClubLeader?: Maybe<ClubLeader>;
  createClubMeeting?: Maybe<ClubMeeting>;
  createClubMeetingRegister?: Maybe<ClubMeetingRegister>;
  createClubMember?: Maybe<ClubMember>;
  createClubPoints?: Maybe<ClubPoints>;
  createClubPointsLibrary?: Maybe<ClubPointsLibrary>;
  createClubSupport?: Maybe<ClubSupport>;
  createConnect?: Maybe<Scalars['String']>;
  createConnectItem?: Maybe<Scalars['String']>;
  createConsent?: Maybe<Scalars['String']>;
  createContentDefinition?: Maybe<ContentDefinitionModel>;
  createDangerSign?: Maybe<Scalars['String']>;
  createDistrict?: Maybe<District>;
  createDocument?: Maybe<Document>;
  createDocumentType?: Maybe<DocumentType>;
  createEducation?: Maybe<Education>;
  createEventRecord?: Maybe<EventRecord>;
  createEventRecordType?: Maybe<EventRecordType>;
  createGender?: Maybe<Gender>;
  createGrant?: Maybe<Grant>;
  createHealthCareWorker?: Maybe<HealthCareWorker>;
  createHealthPromotion?: Maybe<Scalars['String']>;
  createHierarchyEntity?: Maybe<HierarchyEntity>;
  createInfant?: Maybe<Infant>;
  createInfographics?: Maybe<Scalars['String']>;
  createLanguage?: Maybe<Language>;
  createLeague?: Maybe<League>;
  createLeagueType?: Maybe<LeagueType>;
  createMeetingType?: Maybe<MeetingType>;
  createMessageLog?: Maybe<MessageLog>;
  createMessageTemplate?: Maybe<MessageTemplate>;
  createMoreInformation?: Maybe<Scalars['String']>;
  createMother?: Maybe<Mother>;
  createNatal?: Maybe<Scalars['String']>;
  createNatalGraphic?: Maybe<Scalars['String']>;
  createNatalHealth?: Maybe<Scalars['String']>;
  createNatalInfo?: Maybe<Scalars['String']>;
  createNatalType?: Maybe<Scalars['String']>;
  createNatalVideo?: Maybe<Scalars['String']>;
  createNavigation?: Maybe<Navigation>;
  createPermission?: Maybe<Permission>;
  createPointsActivity?: Maybe<PointsActivity>;
  createPointsCategory?: Maybe<PointsCategory>;
  createPointsClinicSummary?: Maybe<PointsClinicSummary>;
  createPointsLibrary?: Maybe<PointsLibrary>;
  createPointsUserSummary?: Maybe<PointsUserSummary>;
  createProvince?: Maybe<Province>;
  createRace?: Maybe<Race>;
  createReasonForLeaving?: Maybe<ReasonForLeaving>;
  createReferralType?: Maybe<ReferralType>;
  createRelation?: Maybe<Relation>;
  createShortenUrlEntity?: Maybe<ShortenUrlEntity>;
  createSiteAddress?: Maybe<SiteAddress>;
  createSubDistrict?: Maybe<SubDistrict>;
  createSystemSetting?: Maybe<SystemSetting>;
  createTeamLead?: Maybe<TeamLead>;
  createTopic?: Maybe<Scalars['String']>;
  createUserConsent?: Maybe<UserConsent>;
  createUserHierarchyEntity?: Maybe<UserHierarchyEntity>;
  createUserTrainingCourse?: Maybe<UserTrainingCourse>;
  createVisit?: Maybe<Visit>;
  createVisitBackReferral?: Maybe<VisitBackReferral>;
  createVisitData?: Maybe<VisitData>;
  createVisitDataStatus?: Maybe<VisitDataStatus>;
  createVisitDataStatusReferralType?: Maybe<VisitDataStatusReferralType>;
  createVisitGrowthDataDay?: Maybe<VisitGrowthDataDay>;
  createVisitGrowthDataHeight?: Maybe<VisitGrowthDataHeight>;
  createVisitType?: Maybe<VisitType>;
  createVisitVideos?: Maybe<Scalars['String']>;
  createWorkflowStatus?: Maybe<WorkflowStatus>;
  createWorkflowStatusType?: Maybe<WorkflowStatusType>;
  deactivateHealthCareWorker?: Maybe<PortalUserHcwModel>;
  deactivateTeamLead?: Maybe<PortalUserTlModel>;
  deleteAuditLogType?: Maybe<Scalars['Boolean']>;
  deleteBreastFeedingClub?: Maybe<Scalars['Boolean']>;
  deleteBreastFeedingClubClient?: Maybe<Scalars['Boolean']>;
  deleteCalendarEvent?: Maybe<Scalars['Boolean']>;
  deleteCalendarEventParticipant?: Maybe<Scalars['Boolean']>;
  deleteCalendarEventType?: Maybe<Scalars['Boolean']>;
  deleteCaregiver?: Maybe<Scalars['Boolean']>;
  deleteClinic?: Maybe<Scalars['Boolean']>;
  deleteClinicById?: Maybe<Clinic>;
  deleteClinicLeague?: Maybe<Scalars['Boolean']>;
  deleteClinicMeeting?: Maybe<Scalars['Boolean']>;
  deleteClinicMeetingParticipantInField?: Maybe<Scalars['Boolean']>;
  deleteClinicMeetingParticipantOptedOut?: Maybe<Scalars['Boolean']>;
  deleteClinicTeamLead?: Maybe<Scalars['Boolean']>;
  deleteClub?: Maybe<Scalars['Boolean']>;
  deleteClubActivityUpload?: Maybe<Scalars['Boolean']>;
  deleteClubActivityUploadType?: Maybe<Scalars['Boolean']>;
  deleteClubLeader?: Maybe<Scalars['Boolean']>;
  deleteClubMeeting?: Maybe<Scalars['Boolean']>;
  deleteClubMeetingRegister?: Maybe<Scalars['Boolean']>;
  deleteClubMember?: Maybe<Scalars['Boolean']>;
  deleteClubPoints?: Maybe<Scalars['Boolean']>;
  deleteClubPointsLibrary?: Maybe<Scalars['Boolean']>;
  deleteClubSupport?: Maybe<Scalars['Boolean']>;
  deleteConnect?: Maybe<Scalars['Boolean']>;
  deleteConnectItem?: Maybe<Scalars['Boolean']>;
  deleteConsent?: Maybe<Scalars['Boolean']>;
  deleteContentDefinition: Scalars['Boolean'];
  deleteDangerSign?: Maybe<Scalars['Boolean']>;
  deleteDistrict?: Maybe<District>;
  deleteDocument?: Maybe<Scalars['Boolean']>;
  deleteDocumentType?: Maybe<Scalars['Boolean']>;
  deleteEducation?: Maybe<Scalars['Boolean']>;
  deleteEventRecord?: Maybe<Scalars['Boolean']>;
  deleteEventRecordType?: Maybe<Scalars['Boolean']>;
  deleteGender?: Maybe<Scalars['Boolean']>;
  deleteGrant?: Maybe<Scalars['Boolean']>;
  deleteHealthCareWorker?: Maybe<Scalars['Boolean']>;
  deleteHealthPromotion?: Maybe<Scalars['Boolean']>;
  deleteHierarchyEntity?: Maybe<Scalars['Boolean']>;
  deleteInfant?: Maybe<Scalars['Boolean']>;
  deleteInfographics?: Maybe<Scalars['Boolean']>;
  deleteLanguage?: Maybe<Scalars['Boolean']>;
  deleteLeague: Scalars['Boolean'];
  deleteLeagueType?: Maybe<Scalars['Boolean']>;
  deleteMeetingType?: Maybe<Scalars['Boolean']>;
  deleteMessageLog?: Maybe<Scalars['Boolean']>;
  deleteMessageTemplate?: Maybe<Scalars['Boolean']>;
  deleteMoreInformation?: Maybe<Scalars['Boolean']>;
  deleteMother?: Maybe<Scalars['Boolean']>;
  deleteNatal?: Maybe<Scalars['Boolean']>;
  deleteNatalGraphic?: Maybe<Scalars['Boolean']>;
  deleteNatalHealth?: Maybe<Scalars['Boolean']>;
  deleteNatalInfo?: Maybe<Scalars['Boolean']>;
  deleteNatalType?: Maybe<Scalars['Boolean']>;
  deleteNatalVideo?: Maybe<Scalars['Boolean']>;
  deleteNavigation?: Maybe<Scalars['Boolean']>;
  deletePermission?: Maybe<Scalars['Boolean']>;
  deletePointsActivity?: Maybe<Scalars['Boolean']>;
  deletePointsCategory?: Maybe<Scalars['Boolean']>;
  deletePointsClinicSummary?: Maybe<Scalars['Boolean']>;
  deletePointsLibrary?: Maybe<Scalars['Boolean']>;
  deletePointsUserSummary?: Maybe<Scalars['Boolean']>;
  deleteProvince?: Maybe<Scalars['Boolean']>;
  deleteRace?: Maybe<Scalars['Boolean']>;
  deleteReasonForLeaving?: Maybe<Scalars['Boolean']>;
  deleteReferralType?: Maybe<Scalars['Boolean']>;
  deleteRelation?: Maybe<Scalars['Boolean']>;
  deleteRole: Scalars['Boolean'];
  deleteShortenUrlEntity?: Maybe<Scalars['Boolean']>;
  deleteSiteAddress?: Maybe<Scalars['Boolean']>;
  deleteSubDistrict?: Maybe<SubDistrict>;
  deleteSystemSetting?: Maybe<Scalars['Boolean']>;
  deleteTeamLead?: Maybe<Scalars['Boolean']>;
  deleteTopic?: Maybe<Scalars['Boolean']>;
  deleteUser: Scalars['Boolean'];
  deleteUserConsent?: Maybe<Scalars['Boolean']>;
  deleteUserHierarchyEntity?: Maybe<Scalars['Boolean']>;
  deleteUserTrainingCourse?: Maybe<Scalars['Boolean']>;
  deleteVisit?: Maybe<Scalars['Boolean']>;
  deleteVisitBackReferral?: Maybe<Scalars['Boolean']>;
  deleteVisitData?: Maybe<Scalars['Boolean']>;
  deleteVisitDataStatus?: Maybe<Scalars['Boolean']>;
  deleteVisitDataStatusReferralType?: Maybe<Scalars['Boolean']>;
  deleteVisitGrowthDataDay?: Maybe<Scalars['Boolean']>;
  deleteVisitGrowthDataHeight?: Maybe<Scalars['Boolean']>;
  deleteVisitType?: Maybe<Scalars['Boolean']>;
  deleteVisitVideos?: Maybe<Scalars['Boolean']>;
  deleteWorkflowStatus?: Maybe<Scalars['Boolean']>;
  deleteWorkflowStatusType?: Maybe<Scalars['Boolean']>;
  disableNotification: Scalars['Boolean'];
  editClinic?: Maybe<Clinic>;
  editDistrict?: Maybe<District>;
  editLeague: Scalars['Boolean'];
  editSubDistrict?: Maybe<SubDistrict>;
  editVisitData: Scalars['Boolean'];
  expireNotification: Scalars['Boolean'];
  expireNotificationsTypesForUser: Scalars['Boolean'];
  fileUpload?: Maybe<DocumentModel>;
  importHealthCareWorkers?: Maybe<UserImportModel>;
  importTeamLeads?: Maybe<UserImportModel>;
  markAsReadNotification: Scalars['Boolean'];
  removePermissionsFromNavigation: Scalars['Boolean'];
  removePermissionsFromRole: Scalars['Boolean'];
  removeUserFromRoles: Scalars['Boolean'];
  resetUserPassword: Scalars['Boolean'];
  restartVisit?: Maybe<BasicVisitModel>;
  saveBulkMessagesForAdmin: Scalars['Boolean'];
  sendBulkInviteToPortal?: Maybe<BulkInvitationResult>;
  sendInviteToApplication: Scalars['Boolean'];
  sendNotificationToUser: Scalars['Boolean'];
  sendTeamLeadVerifyPhoneNumberSMS?: Maybe<ApplicationUser>;
  syncCompletedTrainingCourses: Scalars['Boolean'];
  syncInfantVisits: Scalars['Boolean'];
  syncMotherVisits: Scalars['Boolean'];
  transferHealthPromotionToNatalHealth: Scalars['Boolean'];
  transferInfoGraphicsToNatalGraphics: Scalars['Boolean'];
  transferMoreInformationToNatal: Scalars['Boolean'];
  transferMoreInformationToNatalInfo: Scalars['Boolean'];
  transferVisitVideosToNatalVideos: Scalars['Boolean'];
  updateAuditLogType?: Maybe<AuditLogType>;
  updateBreastFeedingClub?: Maybe<BreastFeedingClub>;
  updateBreastFeedingClubClient?: Maybe<BreastFeedingClubClient>;
  updateCalendarEvent?: Maybe<CalendarEvent>;
  updateCalendarEventParticipant?: Maybe<CalendarEventParticipant>;
  updateCalendarEventType?: Maybe<CalendarEventType>;
  updateCaregiver?: Maybe<Caregiver>;
  updateClinic?: Maybe<Clinic>;
  updateClinicLeague?: Maybe<ClinicLeague>;
  updateClinicMeeting?: Maybe<ClinicMeeting>;
  updateClinicMeetingParticipantInField?: Maybe<ClinicMeetingParticipantInField>;
  updateClinicMeetingParticipantOptedOut?: Maybe<ClinicMeetingParticipantOptedOut>;
  updateClinicTeamLead?: Maybe<ClinicTeamLead>;
  updateClub?: Maybe<Club>;
  updateClubActivityUpload?: Maybe<ClubActivityUpload>;
  updateClubActivityUploadType?: Maybe<ClubActivityUploadType>;
  updateClubLeader?: Maybe<ClubLeader>;
  updateClubMeeting?: Maybe<ClubMeeting>;
  updateClubMeetingRegister?: Maybe<ClubMeetingRegister>;
  updateClubMember?: Maybe<ClubMember>;
  updateClubPoints?: Maybe<ClubPoints>;
  updateClubPointsLibrary?: Maybe<ClubPointsLibrary>;
  updateClubSupport?: Maybe<ClubSupport>;
  updateConnect?: Maybe<Connect>;
  updateConnectItem?: Maybe<ConnectItem>;
  updateConnectSection: Scalars['Boolean'];
  updateConsent?: Maybe<Consent>;
  updateDangerSign?: Maybe<DangerSign>;
  updateDistrict?: Maybe<District>;
  updateDocument?: Maybe<Document>;
  updateDocumentType?: Maybe<DocumentType>;
  updateEducation?: Maybe<Education>;
  updateEventRecord?: Maybe<EventRecord>;
  updateEventRecordStatusById?: Maybe<EventRecord>;
  updateEventRecordType?: Maybe<EventRecordType>;
  updateGender?: Maybe<Gender>;
  updateGrant?: Maybe<Grant>;
  updateHealthCareWorker?: Maybe<HealthCareWorkerModel>;
  updateHealthCareWorkerClinic?: Maybe<PortalUserHcwModel>;
  updateHealthCareWorkerTabs?: Maybe<HealthCareWorkerModel>;
  updateHealthCareWorkerWelcomeMessage?: Maybe<HealthCareWorkerModel>;
  updateHealthPromotion?: Maybe<HealthPromotion>;
  updateHierarchyEntity?: Maybe<HierarchyEntity>;
  updateInfant?: Maybe<Infant>;
  updateInfantCaregiver?: Maybe<Infant>;
  updateInfantCaregiverAddress?: Maybe<Infant>;
  updateInfantCaregiverContactDetails?: Maybe<Infant>;
  updateInfographics?: Maybe<Infographics>;
  updateLanguage?: Maybe<Language>;
  updateLeague?: Maybe<League>;
  updateLeagueType?: Maybe<LeagueType>;
  updateMeetingType?: Maybe<MeetingType>;
  updateMessageLog?: Maybe<MessageLog>;
  updateMessageTemplate?: Maybe<MessageTemplate>;
  updateMoreInformation?: Maybe<MoreInformation>;
  updateMother?: Maybe<Mother>;
  updateMotherAddress?: Maybe<Mother>;
  updateMotherContactDetails?: Maybe<Mother>;
  updateMotherDeliveryDate?: Maybe<Mother>;
  updateNatal?: Maybe<Natal>;
  updateNatalGraphic?: Maybe<NatalGraphic>;
  updateNatalHealth?: Maybe<NatalHealth>;
  updateNatalInfo?: Maybe<NatalInfo>;
  updateNatalType?: Maybe<NatalType>;
  updateNatalVideo?: Maybe<NatalVideo>;
  updateNavigation?: Maybe<Navigation>;
  updatePermission?: Maybe<Permission>;
  updatePointsActivity?: Maybe<PointsActivity>;
  updatePointsCategory?: Maybe<PointsCategory>;
  updatePointsClinicSummary?: Maybe<PointsClinicSummary>;
  updatePointsLibrary?: Maybe<PointsLibrary>;
  updatePointsUserSummary?: Maybe<PointsUserSummary>;
  updateProvince?: Maybe<Province>;
  updateRace?: Maybe<Race>;
  updateReasonForLeaving?: Maybe<ReasonForLeaving>;
  updateReferralType?: Maybe<ReferralType>;
  updateRelation?: Maybe<Relation>;
  updateRole?: Maybe<ApplicationIdentityRole>;
  updateShortenUrlEntity?: Maybe<ShortenUrlEntity>;
  updateSiteAddress?: Maybe<SiteAddress>;
  updateSubDistrict?: Maybe<SubDistrict>;
  updateSystemSetting?: Maybe<SystemSetting>;
  updateTeamLead?: Maybe<TeamLead>;
  updateTeamLeadMessage?: Maybe<TeamLead>;
  updateTenantTheme: Scalars['Boolean'];
  updateTopic?: Maybe<Topic>;
  updateUser?: Maybe<ApplicationUser>;
  updateUserConsent?: Maybe<UserConsent>;
  updateUserHierarchyEntity?: Maybe<UserHierarchyEntity>;
  updateUserTrainingCourse?: Maybe<UserTrainingCourse>;
  updateVisit?: Maybe<Visit>;
  updateVisitBackReferral?: Maybe<VisitBackReferral>;
  updateVisitData?: Maybe<VisitData>;
  updateVisitDataStatus: Scalars['Boolean'];
  updateVisitDataStatusReferralType?: Maybe<VisitDataStatusReferralType>;
  updateVisitGrowthDataDay?: Maybe<VisitGrowthDataDay>;
  updateVisitGrowthDataHeight?: Maybe<VisitGrowthDataHeight>;
  updateVisitType?: Maybe<VisitType>;
  updateVisitVideos?: Maybe<VisitVideos>;
  updateWorkflowStatus?: Maybe<WorkflowStatus>;
  updateWorkflowStatusType?: Maybe<WorkflowStatusType>;
};


export type MutationAddAdditionalVisitForInfantArgs = {
  input?: InputMaybe<VisitModelInput>;
};


export type MutationAddAdditionalVisitForMotherArgs = {
  input?: InputMaybe<VisitModelInput>;
};


export type MutationAddBreastFeedingClubArgs = {
  input?: InputMaybe<AddBreastFeedingClubInputModelInput>;
};


export type MutationAddClinicArgs = {
  input?: InputMaybe<PortalClinicInputModelInput>;
};


export type MutationAddClinicMeetingArgs = {
  input?: InputMaybe<AddClinicMeetingInputModelInput>;
};


export type MutationAddClinicToLeagueArgs = {
  clinicId: Scalars['UUID'];
  leagueId: Scalars['UUID'];
};


export type MutationAddDistrictArgs = {
  input?: InputMaybe<DistrictInputModelInput>;
};


export type MutationAddEventRecordArgs = {
  input?: InputMaybe<EventRecordModelInput>;
};


export type MutationAddEventRecordTypeArgs = {
  input?: InputMaybe<EventRecordTypeModelInput>;
};


export type MutationAddHealthCareWorkerArgs = {
  input?: InputMaybe<AddHealthCareWorkerInputModelInput>;
};


export type MutationAddInfantArgs = {
  clientVisits?: InputMaybe<Array<InputMaybe<MotherChildVisitModelInput>>>;
  input?: InputMaybe<InfantModelInput>;
};


export type MutationAddLeaguesArgs = {
  input?: InputMaybe<Array<InputMaybe<LeagueInputModelInput>>>;
};


export type MutationAddMotherArgs = {
  input?: InputMaybe<MotherModelInput>;
  motherVisits?: InputMaybe<Array<InputMaybe<MotherChildVisitModelInput>>>;
};


export type MutationAddNatalGraphicArgs = {
  contentTypeId: Scalars['Int'];
  image?: InputMaybe<Scalars['String']>;
  localeId: Scalars['UUID'];
  section?: InputMaybe<Scalars['String']>;
  title?: InputMaybe<Scalars['String']>;
  type?: InputMaybe<Scalars['String']>;
};


export type MutationAddNatalInfoArgs = {
  contentTypeId: Scalars['Int'];
  discussionA?: InputMaybe<Scalars['String']>;
  discussionB?: InputMaybe<Scalars['String']>;
  discussionC?: InputMaybe<Scalars['String']>;
  discussionD?: InputMaybe<Scalars['String']>;
  discussionE?: InputMaybe<Scalars['String']>;
  discussionF?: InputMaybe<Scalars['String']>;
  discussionG?: InputMaybe<Scalars['String']>;
  discussionH?: InputMaybe<Scalars['String']>;
  discussionI?: InputMaybe<Scalars['String']>;
  discussionJ?: InputMaybe<Scalars['String']>;
  localeId: Scalars['UUID'];
  section?: InputMaybe<Scalars['String']>;
  title?: InputMaybe<Scalars['String']>;
  type?: InputMaybe<Scalars['String']>;
};


export type MutationAddNatalVideoArgs = {
  contentTypeId: Scalars['Int'];
  localeId: Scalars['UUID'];
  section?: InputMaybe<Scalars['String']>;
  title?: InputMaybe<Scalars['String']>;
  type?: InputMaybe<Scalars['String']>;
  video?: InputMaybe<Scalars['String']>;
};


export type MutationAddPermissionsToNavigationArgs = {
  navigationId: Scalars['UUID'];
  permissionIds?: InputMaybe<Array<Scalars['UUID']>>;
};


export type MutationAddPermissionsToRoleArgs = {
  permissionIds?: InputMaybe<Array<Scalars['UUID']>>;
  roleId?: InputMaybe<Scalars['String']>;
};


export type MutationAddRoleArgs = {
  name?: InputMaybe<Scalars['String']>;
  normalizedName?: InputMaybe<Scalars['String']>;
};


export type MutationAddSubDistrictArgs = {
  input?: InputMaybe<SubDistrictInputModelInput>;
};


export type MutationAddTeamLeadArgs = {
  input?: InputMaybe<AddTeamLeadInputModelInput>;
};


export type MutationAddUserArgs = {
  input?: InputMaybe<UserModelInput>;
};


export type MutationAddUsersToRoleArgs = {
  roleNames?: InputMaybe<Array<InputMaybe<Scalars['String']>>>;
  userId?: InputMaybe<Scalars['String']>;
};


export type MutationAddVisitBackReferralArgs = {
  input?: InputMaybe<VisitBackReferralModelInput>;
};


export type MutationAddVisitBackReferralAdminCommentArgs = {
  comment?: InputMaybe<Scalars['String']>;
  visitDataStatusId: Scalars['UUID'];
};


export type MutationAddVisitDataArgs = {
  input?: InputMaybe<CmsVisitDataInputModelInput>;
};


export type MutationBulkDeleteCoachingCircleTopicsArgs = {
  contentIds?: InputMaybe<Array<Scalars['Int']>>;
};


export type MutationBulkDeleteUserArgs = {
  ids?: InputMaybe<Array<InputMaybe<Scalars['String']>>>;
};


export type MutationBulkReactivateUsersArgs = {
  userIds?: InputMaybe<Array<Scalars['UUID']>>;
};


export type MutationBulkUpdateCoachingCircleTopicDatesArgs = {
  contentId: Scalars['Int'];
  contentTypeId: Scalars['Int'];
  endDate?: InputMaybe<Scalars['DateTime']>;
  localeId: Scalars['UUID'];
  startDate: Scalars['DateTime'];
};


export type MutationBulkUpdateConsentImagesArgs = {
  contentId: Scalars['Int'];
  contentTypeId: Scalars['Int'];
  imageUrl?: InputMaybe<Scalars['String']>;
  localeId: Scalars['UUID'];
};


export type MutationCancelCalendarEventArgs = {
  id: Scalars['UUID'];
};


export type MutationContentTypeImportArgs = {
  contentTypeId: Scalars['Int'];
  file?: InputMaybe<Scalars['String']>;
};


export type MutationCreateAuditLogTypeArgs = {
  input?: InputMaybe<AuditLogTypeInput>;
};


export type MutationCreateBreastFeedingClubArgs = {
  input?: InputMaybe<BreastFeedingClubInput>;
};


export type MutationCreateBreastFeedingClubClientArgs = {
  input?: InputMaybe<BreastFeedingClubClientInput>;
};


export type MutationCreateCalendarEventArgs = {
  input?: InputMaybe<CalendarEventInput>;
};


export type MutationCreateCalendarEventParticipantArgs = {
  input?: InputMaybe<CalendarEventParticipantInput>;
};


export type MutationCreateCalendarEventTypeArgs = {
  input: CalendarEventTypeInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationCreateCaregiverArgs = {
  input?: InputMaybe<CaregiverInput>;
};


export type MutationCreateClinicArgs = {
  input?: InputMaybe<ClinicInput>;
};


export type MutationCreateClinicLeagueArgs = {
  input?: InputMaybe<ClinicLeagueInput>;
};


export type MutationCreateClinicMeetingArgs = {
  input?: InputMaybe<ClinicMeetingInput>;
};


export type MutationCreateClinicMeetingParticipantInFieldArgs = {
  input?: InputMaybe<ClinicMeetingParticipantInFieldInput>;
};


export type MutationCreateClinicMeetingParticipantOptedOutArgs = {
  input?: InputMaybe<ClinicMeetingParticipantOptedOutInput>;
};


export type MutationCreateClinicTeamLeadArgs = {
  input?: InputMaybe<ClinicTeamLeadInput>;
};


export type MutationCreateClubArgs = {
  input?: InputMaybe<ClubInput>;
};


export type MutationCreateClubActivityUploadArgs = {
  input?: InputMaybe<ClubActivityUploadInput>;
};


export type MutationCreateClubActivityUploadTypeArgs = {
  input?: InputMaybe<ClubActivityUploadTypeInput>;
};


export type MutationCreateClubLeaderArgs = {
  input?: InputMaybe<ClubLeaderInput>;
};


export type MutationCreateClubMeetingArgs = {
  input?: InputMaybe<ClubMeetingInput>;
};


export type MutationCreateClubMeetingRegisterArgs = {
  input?: InputMaybe<ClubMeetingRegisterInput>;
};


export type MutationCreateClubMemberArgs = {
  input?: InputMaybe<ClubMemberInput>;
};


export type MutationCreateClubPointsArgs = {
  input?: InputMaybe<ClubPointsInput>;
};


export type MutationCreateClubPointsLibraryArgs = {
  input?: InputMaybe<ClubPointsLibraryInput>;
};


export type MutationCreateClubSupportArgs = {
  input?: InputMaybe<ClubSupportInput>;
};


export type MutationCreateConnectArgs = {
  input: ConnectInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationCreateConnectItemArgs = {
  input: ConnectItemInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationCreateConsentArgs = {
  input: ConsentInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationCreateContentDefinitionArgs = {
  model?: InputMaybe<CreateContentDefinitionModelInput>;
};


export type MutationCreateDangerSignArgs = {
  input: DangerSignInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationCreateDistrictArgs = {
  input?: InputMaybe<DistrictInput>;
};


export type MutationCreateDocumentArgs = {
  input?: InputMaybe<DocumentInput>;
};


export type MutationCreateDocumentTypeArgs = {
  input?: InputMaybe<DocumentTypeInput>;
};


export type MutationCreateEducationArgs = {
  input?: InputMaybe<EducationInput>;
};


export type MutationCreateEventRecordArgs = {
  input?: InputMaybe<EventRecordInput>;
};


export type MutationCreateEventRecordTypeArgs = {
  input?: InputMaybe<EventRecordTypeInput>;
};


export type MutationCreateGenderArgs = {
  input?: InputMaybe<GenderInput>;
};


export type MutationCreateGrantArgs = {
  input?: InputMaybe<GrantInput>;
};


export type MutationCreateHealthCareWorkerArgs = {
  input?: InputMaybe<HealthCareWorkerInput>;
};


export type MutationCreateHealthPromotionArgs = {
  input: HealthPromotionInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationCreateHierarchyEntityArgs = {
  input?: InputMaybe<HierarchyEntityInput>;
};


export type MutationCreateInfantArgs = {
  input?: InputMaybe<InfantInput>;
};


export type MutationCreateInfographicsArgs = {
  input: InfographicsInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationCreateLanguageArgs = {
  input?: InputMaybe<LanguageInput>;
};


export type MutationCreateLeagueArgs = {
  input?: InputMaybe<LeagueInput>;
};


export type MutationCreateLeagueTypeArgs = {
  input?: InputMaybe<LeagueTypeInput>;
};


export type MutationCreateMeetingTypeArgs = {
  input?: InputMaybe<MeetingTypeInput>;
};


export type MutationCreateMessageLogArgs = {
  input?: InputMaybe<MessageLogInput>;
};


export type MutationCreateMessageTemplateArgs = {
  input?: InputMaybe<MessageTemplateInput>;
};


export type MutationCreateMoreInformationArgs = {
  input: MoreInformationInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationCreateMotherArgs = {
  input?: InputMaybe<MotherInput>;
};


export type MutationCreateNatalArgs = {
  input: NatalInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationCreateNatalGraphicArgs = {
  input: NatalGraphicInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationCreateNatalHealthArgs = {
  input: NatalHealthInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationCreateNatalInfoArgs = {
  input: NatalInfoInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationCreateNatalTypeArgs = {
  input: NatalTypeInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationCreateNatalVideoArgs = {
  input: NatalVideoInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationCreateNavigationArgs = {
  input?: InputMaybe<NavigationInput>;
};


export type MutationCreatePermissionArgs = {
  input?: InputMaybe<PermissionInput>;
};


export type MutationCreatePointsActivityArgs = {
  input?: InputMaybe<PointsActivityInput>;
};


export type MutationCreatePointsCategoryArgs = {
  input?: InputMaybe<PointsCategoryInput>;
};


export type MutationCreatePointsClinicSummaryArgs = {
  input?: InputMaybe<PointsClinicSummaryInput>;
};


export type MutationCreatePointsLibraryArgs = {
  input?: InputMaybe<PointsLibraryInput>;
};


export type MutationCreatePointsUserSummaryArgs = {
  input?: InputMaybe<PointsUserSummaryInput>;
};


export type MutationCreateProvinceArgs = {
  input?: InputMaybe<ProvinceInput>;
};


export type MutationCreateRaceArgs = {
  input?: InputMaybe<RaceInput>;
};


export type MutationCreateReasonForLeavingArgs = {
  input?: InputMaybe<ReasonForLeavingInput>;
};


export type MutationCreateReferralTypeArgs = {
  input?: InputMaybe<ReferralTypeInput>;
};


export type MutationCreateRelationArgs = {
  input?: InputMaybe<RelationInput>;
};


export type MutationCreateShortenUrlEntityArgs = {
  input?: InputMaybe<ShortenUrlEntityInput>;
};


export type MutationCreateSiteAddressArgs = {
  input?: InputMaybe<SiteAddressInput>;
};


export type MutationCreateSubDistrictArgs = {
  input?: InputMaybe<SubDistrictInput>;
};


export type MutationCreateSystemSettingArgs = {
  input?: InputMaybe<SystemSettingInput>;
};


export type MutationCreateTeamLeadArgs = {
  input?: InputMaybe<TeamLeadInput>;
};


export type MutationCreateTopicArgs = {
  input: TopicInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationCreateUserConsentArgs = {
  input?: InputMaybe<UserConsentInput>;
};


export type MutationCreateUserHierarchyEntityArgs = {
  input?: InputMaybe<UserHierarchyEntityInput>;
};


export type MutationCreateUserTrainingCourseArgs = {
  input?: InputMaybe<UserTrainingCourseInput>;
};


export type MutationCreateVisitArgs = {
  input?: InputMaybe<VisitInput>;
};


export type MutationCreateVisitBackReferralArgs = {
  input?: InputMaybe<VisitBackReferralInput>;
};


export type MutationCreateVisitDataArgs = {
  input?: InputMaybe<VisitDataInput>;
};


export type MutationCreateVisitDataStatusArgs = {
  input?: InputMaybe<VisitDataStatusInput>;
};


export type MutationCreateVisitDataStatusReferralTypeArgs = {
  input?: InputMaybe<VisitDataStatusReferralTypeInput>;
};


export type MutationCreateVisitGrowthDataDayArgs = {
  input?: InputMaybe<VisitGrowthDataDayInput>;
};


export type MutationCreateVisitGrowthDataHeightArgs = {
  input?: InputMaybe<VisitGrowthDataHeightInput>;
};


export type MutationCreateVisitTypeArgs = {
  input?: InputMaybe<VisitTypeInput>;
};


export type MutationCreateVisitVideosArgs = {
  input: VisitVideosInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationCreateWorkflowStatusArgs = {
  input?: InputMaybe<WorkflowStatusInput>;
};


export type MutationCreateWorkflowStatusTypeArgs = {
  input?: InputMaybe<WorkflowStatusTypeInput>;
};


export type MutationDeactivateHealthCareWorkerArgs = {
  hcwId: Scalars['UUID'];
};


export type MutationDeactivateTeamLeadArgs = {
  teamLeadId: Scalars['UUID'];
};


export type MutationDeleteAuditLogTypeArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteBreastFeedingClubArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteBreastFeedingClubClientArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteCalendarEventArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteCalendarEventParticipantArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteCalendarEventTypeArgs = {
  id: Scalars['String'];
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationDeleteCaregiverArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteClinicArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteClinicByIdArgs = {
  clinicId: Scalars['UUID'];
};


export type MutationDeleteClinicLeagueArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteClinicMeetingArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteClinicMeetingParticipantInFieldArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteClinicMeetingParticipantOptedOutArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteClinicTeamLeadArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteClubArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteClubActivityUploadArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteClubActivityUploadTypeArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteClubLeaderArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteClubMeetingArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteClubMeetingRegisterArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteClubMemberArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteClubPointsArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteClubPointsLibraryArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteClubSupportArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteConnectArgs = {
  id: Scalars['String'];
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationDeleteConnectItemArgs = {
  id: Scalars['String'];
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationDeleteConsentArgs = {
  id: Scalars['String'];
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationDeleteContentDefinitionArgs = {
  id: Scalars['Int'];
};


export type MutationDeleteDangerSignArgs = {
  id: Scalars['String'];
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationDeleteDistrictArgs = {
  districtId: Scalars['UUID'];
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteDocumentArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteDocumentTypeArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteEducationArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteEventRecordArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteEventRecordTypeArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteGenderArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteGrantArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteHealthCareWorkerArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteHealthPromotionArgs = {
  id: Scalars['String'];
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationDeleteHierarchyEntityArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteInfantArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteInfographicsArgs = {
  id: Scalars['String'];
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationDeleteLanguageArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteLeagueArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  leagueId: Scalars['UUID'];
};


export type MutationDeleteLeagueTypeArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteMeetingTypeArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteMessageLogArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteMessageTemplateArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteMoreInformationArgs = {
  id: Scalars['String'];
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationDeleteMotherArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteNatalArgs = {
  id: Scalars['String'];
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationDeleteNatalGraphicArgs = {
  id: Scalars['String'];
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationDeleteNatalHealthArgs = {
  id: Scalars['String'];
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationDeleteNatalInfoArgs = {
  id: Scalars['String'];
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationDeleteNatalTypeArgs = {
  id: Scalars['String'];
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationDeleteNatalVideoArgs = {
  id: Scalars['String'];
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationDeleteNavigationArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeletePermissionArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeletePointsActivityArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeletePointsCategoryArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeletePointsClinicSummaryArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeletePointsLibraryArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeletePointsUserSummaryArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteProvinceArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteRaceArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteReasonForLeavingArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteReferralTypeArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteRelationArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteRoleArgs = {
  id?: InputMaybe<Scalars['String']>;
};


export type MutationDeleteShortenUrlEntityArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteSiteAddressArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteSubDistrictArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  subDistrictId: Scalars['UUID'];
};


export type MutationDeleteSystemSettingArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteTeamLeadArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteTopicArgs = {
  id: Scalars['String'];
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationDeleteUserArgs = {
  id?: InputMaybe<Scalars['String']>;
};


export type MutationDeleteUserConsentArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteUserHierarchyEntityArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteUserTrainingCourseArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteVisitArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteVisitBackReferralArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteVisitDataArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteVisitDataStatusArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteVisitDataStatusReferralTypeArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteVisitGrowthDataDayArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteVisitGrowthDataHeightArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteVisitTypeArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteVisitVideosArgs = {
  id: Scalars['String'];
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationDeleteWorkflowStatusArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDeleteWorkflowStatusTypeArgs = {
  id?: InputMaybe<Scalars['UUID']>;
};


export type MutationDisableNotificationArgs = {
  notificationId?: InputMaybe<Scalars['String']>;
};


export type MutationEditClinicArgs = {
  input?: InputMaybe<PortalClinicInputModelInput>;
};


export type MutationEditDistrictArgs = {
  input?: InputMaybe<DistrictInputModelInput>;
};


export type MutationEditLeagueArgs = {
  clinicsToAdd?: InputMaybe<Array<Scalars['UUID']>>;
  clinicsToRemove?: InputMaybe<Array<Scalars['UUID']>>;
  leagueId: Scalars['UUID'];
  name?: InputMaybe<Scalars['String']>;
};


export type MutationEditSubDistrictArgs = {
  input?: InputMaybe<SubDistrictInputModelInput>;
};


export type MutationEditVisitDataArgs = {
  input?: InputMaybe<CmsVisitDataInputModelInput>;
};


export type MutationExpireNotificationArgs = {
  notificationId?: InputMaybe<Scalars['String']>;
};


export type MutationExpireNotificationsTypesForUserArgs = {
  searchCriteria?: InputMaybe<Scalars['String']>;
  templateType?: InputMaybe<Scalars['String']>;
  userId?: InputMaybe<Scalars['String']>;
};


export type MutationFileUploadArgs = {
  file?: InputMaybe<Scalars['String']>;
  fileName?: InputMaybe<Scalars['String']>;
  fileType: FileTypeEnum;
};


export type MutationImportHealthCareWorkersArgs = {
  file?: InputMaybe<Scalars['String']>;
};


export type MutationImportTeamLeadsArgs = {
  file?: InputMaybe<Scalars['String']>;
};


export type MutationMarkAsReadNotificationArgs = {
  notificationId?: InputMaybe<Scalars['String']>;
};


export type MutationRemovePermissionsFromNavigationArgs = {
  navigationId: Scalars['UUID'];
  permissionIds?: InputMaybe<Array<Scalars['UUID']>>;
};


export type MutationRemovePermissionsFromRoleArgs = {
  permissionIds?: InputMaybe<Array<Scalars['UUID']>>;
  roleId?: InputMaybe<Scalars['String']>;
};


export type MutationRemoveUserFromRolesArgs = {
  roleNames?: InputMaybe<Array<InputMaybe<Scalars['String']>>>;
  userId?: InputMaybe<Scalars['String']>;
};


export type MutationResetUserPasswordArgs = {
  id?: InputMaybe<Scalars['String']>;
  newPassword?: InputMaybe<Scalars['String']>;
};


export type MutationRestartVisitArgs = {
  existingVisitId: Scalars['UUID'];
};


export type MutationSaveBulkMessagesForAdminArgs = {
  input?: InputMaybe<MessageLogModelInput>;
};


export type MutationSendBulkInviteToPortalArgs = {
  userIds?: InputMaybe<Array<InputMaybe<Scalars['String']>>>;
};


export type MutationSendInviteToApplicationArgs = {
  inviteToPortal?: Scalars['Boolean'];
  userId?: InputMaybe<Scalars['String']>;
};


export type MutationSendNotificationToUserArgs = {
  endDate?: InputMaybe<Scalars['DateTime']>;
  startDate?: InputMaybe<Scalars['DateTime']>;
  templateType?: InputMaybe<Scalars['String']>;
  userId?: InputMaybe<Scalars['String']>;
  userType?: InputMaybe<Scalars['String']>;
};


export type MutationSendTeamLeadVerifyPhoneNumberSmsArgs = {
  pendingPhoneNumber?: InputMaybe<Scalars['String']>;
  userId: Scalars['UUID'];
};


export type MutationSyncInfantVisitsArgs = {
  clientVisits?: InputMaybe<Array<InputMaybe<VisitSyncModelInput>>>;
};


export type MutationSyncMotherVisitsArgs = {
  clientVisits?: InputMaybe<Array<InputMaybe<VisitSyncModelInput>>>;
};


export type MutationUpdateAuditLogTypeArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<AuditLogTypeInput>;
};


export type MutationUpdateBreastFeedingClubArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<BreastFeedingClubInput>;
};


export type MutationUpdateBreastFeedingClubClientArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<BreastFeedingClubClientInput>;
};


export type MutationUpdateCalendarEventArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<CalendarEventModelInput>;
};


export type MutationUpdateCalendarEventParticipantArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<CalendarEventParticipantInput>;
};


export type MutationUpdateCalendarEventTypeArgs = {
  id: Scalars['String'];
  input: CalendarEventTypeInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationUpdateCaregiverArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<CaregiverInput>;
};


export type MutationUpdateClinicArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<ClinicInput>;
};


export type MutationUpdateClinicLeagueArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<ClinicLeagueInput>;
};


export type MutationUpdateClinicMeetingArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<ClinicMeetingInput>;
};


export type MutationUpdateClinicMeetingParticipantInFieldArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<ClinicMeetingParticipantInFieldInput>;
};


export type MutationUpdateClinicMeetingParticipantOptedOutArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<ClinicMeetingParticipantOptedOutInput>;
};


export type MutationUpdateClinicTeamLeadArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<ClinicTeamLeadInput>;
};


export type MutationUpdateClubArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<ClubInput>;
};


export type MutationUpdateClubActivityUploadArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<ClubActivityUploadInput>;
};


export type MutationUpdateClubActivityUploadTypeArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<ClubActivityUploadTypeInput>;
};


export type MutationUpdateClubLeaderArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<ClubLeaderInput>;
};


export type MutationUpdateClubMeetingArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<ClubMeetingInput>;
};


export type MutationUpdateClubMeetingRegisterArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<ClubMeetingRegisterInput>;
};


export type MutationUpdateClubMemberArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<ClubMemberInput>;
};


export type MutationUpdateClubPointsArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<ClubPointsInput>;
};


export type MutationUpdateClubPointsLibraryArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<ClubPointsLibraryInput>;
};


export type MutationUpdateClubSupportArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<ClubSupportInput>;
};


export type MutationUpdateConnectArgs = {
  id: Scalars['String'];
  input: ConnectInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationUpdateConnectItemArgs = {
  id: Scalars['String'];
  input: ConnectItemInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationUpdateConnectSectionArgs = {
  input?: InputMaybe<Array<InputMaybe<CmsConnectModelInput>>>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationUpdateConsentArgs = {
  id: Scalars['String'];
  input: ConsentInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationUpdateDangerSignArgs = {
  id: Scalars['String'];
  input: DangerSignInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationUpdateDistrictArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<DistrictInput>;
};


export type MutationUpdateDocumentArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<DocumentInput>;
};


export type MutationUpdateDocumentTypeArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<DocumentTypeInput>;
};


export type MutationUpdateEducationArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<EducationInput>;
};


export type MutationUpdateEventRecordArgs = {
  id?: InputMaybe<Scalars['String']>;
  input?: InputMaybe<EventRecordModelInput>;
};


export type MutationUpdateEventRecordStatusByIdArgs = {
  eventRecordId: Scalars['UUID'];
  isActive: Scalars['Boolean'];
};


export type MutationUpdateEventRecordTypeArgs = {
  id?: InputMaybe<Scalars['String']>;
  input?: InputMaybe<EventRecordTypeModelInput>;
};


export type MutationUpdateGenderArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<GenderInput>;
};


export type MutationUpdateGrantArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<GrantInput>;
};


export type MutationUpdateHealthCareWorkerArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<UpdateHealthCareWorkerInputModelInput>;
  userId?: InputMaybe<Scalars['String']>;
};


export type MutationUpdateHealthCareWorkerClinicArgs = {
  clinicId: Scalars['UUID'];
  userId: Scalars['UUID'];
};


export type MutationUpdateHealthCareWorkerTabsArgs = {
  input?: InputMaybe<UpdateHealthCareWorkerTabsInputModelInput>;
  userId?: InputMaybe<Scalars['String']>;
};


export type MutationUpdateHealthCareWorkerWelcomeMessageArgs = {
  healthcareWorkerId: Scalars['UUID'];
  shareContactInfo: Scalars['Boolean'];
  welcomeMessage?: InputMaybe<Scalars['String']>;
};


export type MutationUpdateHealthPromotionArgs = {
  id: Scalars['String'];
  input: HealthPromotionInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationUpdateHierarchyEntityArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<HierarchyEntityInput>;
};


export type MutationUpdateInfantArgs = {
  id?: InputMaybe<Scalars['String']>;
  input?: InputMaybe<InfantModelInput>;
};


export type MutationUpdateInfantCaregiverArgs = {
  infantId?: InputMaybe<Scalars['String']>;
  input?: InputMaybe<InfantModelInput>;
};


export type MutationUpdateInfantCaregiverAddressArgs = {
  id?: InputMaybe<Scalars['String']>;
  input?: InputMaybe<InfantModelInput>;
};


export type MutationUpdateInfantCaregiverContactDetailsArgs = {
  id?: InputMaybe<Scalars['String']>;
  input?: InputMaybe<InfantModelInput>;
};


export type MutationUpdateInfographicsArgs = {
  id: Scalars['String'];
  input: InfographicsInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationUpdateLanguageArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<LanguageInput>;
};


export type MutationUpdateLeagueArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<LeagueInput>;
};


export type MutationUpdateLeagueTypeArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<LeagueTypeInput>;
};


export type MutationUpdateMeetingTypeArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<MeetingTypeInput>;
};


export type MutationUpdateMessageLogArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<MessageLogInput>;
};


export type MutationUpdateMessageTemplateArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<MessageTemplateInput>;
};


export type MutationUpdateMoreInformationArgs = {
  id: Scalars['String'];
  input: MoreInformationInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationUpdateMotherArgs = {
  id?: InputMaybe<Scalars['String']>;
  input?: InputMaybe<MotherModelInput>;
};


export type MutationUpdateMotherAddressArgs = {
  id?: InputMaybe<Scalars['String']>;
  input?: InputMaybe<MotherModelInput>;
};


export type MutationUpdateMotherContactDetailsArgs = {
  id?: InputMaybe<Scalars['String']>;
  input?: InputMaybe<MotherModelInput>;
};


export type MutationUpdateMotherDeliveryDateArgs = {
  clientVisits?: InputMaybe<Array<InputMaybe<MotherChildVisitModelInput>>>;
  expectedDateOfDelivery?: InputMaybe<Scalars['DateTime']>;
  id?: InputMaybe<Scalars['String']>;
};


export type MutationUpdateNatalArgs = {
  id: Scalars['String'];
  input: NatalInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationUpdateNatalGraphicArgs = {
  id: Scalars['String'];
  input: NatalGraphicInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationUpdateNatalHealthArgs = {
  id: Scalars['String'];
  input: NatalHealthInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationUpdateNatalInfoArgs = {
  id: Scalars['String'];
  input: NatalInfoInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationUpdateNatalTypeArgs = {
  id: Scalars['String'];
  input: NatalTypeInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationUpdateNatalVideoArgs = {
  id: Scalars['String'];
  input: NatalVideoInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationUpdateNavigationArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<NavigationInput>;
};


export type MutationUpdatePermissionArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<PermissionInput>;
};


export type MutationUpdatePointsActivityArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<PointsActivityInput>;
};


export type MutationUpdatePointsCategoryArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<PointsCategoryInput>;
};


export type MutationUpdatePointsClinicSummaryArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<PointsClinicSummaryInput>;
};


export type MutationUpdatePointsLibraryArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<PointsLibraryInput>;
};


export type MutationUpdatePointsUserSummaryArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<PointsUserSummaryInput>;
};


export type MutationUpdateProvinceArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<ProvinceInput>;
};


export type MutationUpdateRaceArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<RaceInput>;
};


export type MutationUpdateReasonForLeavingArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<ReasonForLeavingInput>;
};


export type MutationUpdateReferralTypeArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<ReferralTypeInput>;
};


export type MutationUpdateRelationArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<RelationInput>;
};


export type MutationUpdateRoleArgs = {
  id?: InputMaybe<Scalars['String']>;
  name?: InputMaybe<Scalars['String']>;
  normalizedName?: InputMaybe<Scalars['String']>;
};


export type MutationUpdateShortenUrlEntityArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<ShortenUrlEntityInput>;
};


export type MutationUpdateSiteAddressArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<SiteAddressInput>;
};


export type MutationUpdateSubDistrictArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<SubDistrictInput>;
};


export type MutationUpdateSystemSettingArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<SystemSettingInput>;
};


export type MutationUpdateTeamLeadArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<TeamLeadInput>;
};


export type MutationUpdateTeamLeadMessageArgs = {
  teamLeadUserId: Scalars['UUID'];
  welcomeMessage?: InputMaybe<Scalars['String']>;
};


export type MutationUpdateTenantThemeArgs = {
  theme?: InputMaybe<Scalars['String']>;
};


export type MutationUpdateTopicArgs = {
  id: Scalars['String'];
  input: TopicInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationUpdateUserArgs = {
  id?: InputMaybe<Scalars['String']>;
  input?: InputMaybe<UserModelInput>;
};


export type MutationUpdateUserConsentArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<UserConsentInput>;
};


export type MutationUpdateUserHierarchyEntityArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<UserHierarchyEntityInput>;
};


export type MutationUpdateUserTrainingCourseArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<UserTrainingCourseInput>;
};


export type MutationUpdateVisitArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<VisitInput>;
};


export type MutationUpdateVisitBackReferralArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<VisitBackReferralInput>;
};


export type MutationUpdateVisitDataArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<VisitDataInput>;
};


export type MutationUpdateVisitDataStatusArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<VisitDataStatusReferralInput>;
};


export type MutationUpdateVisitDataStatusReferralTypeArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<VisitDataStatusReferralTypeInput>;
};


export type MutationUpdateVisitGrowthDataDayArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<VisitGrowthDataDayInput>;
};


export type MutationUpdateVisitGrowthDataHeightArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<VisitGrowthDataHeightInput>;
};


export type MutationUpdateVisitTypeArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<VisitTypeInput>;
};


export type MutationUpdateVisitVideosArgs = {
  id: Scalars['String'];
  input: VisitVideosInput;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type MutationUpdateWorkflowStatusArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<WorkflowStatusInput>;
};


export type MutationUpdateWorkflowStatusTypeArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  input?: InputMaybe<WorkflowStatusTypeInput>;
};

export type Natal = {
  __typename?: 'Natal';
  availableLanguages?: Maybe<Array<Maybe<Language>>>;
  graphic?: Maybe<Array<Maybe<NatalGraphic>>>;
  health?: Maybe<Array<Maybe<NatalHealth>>>;
  id?: Maybe<Scalars['Int']>;
  info?: Maybe<Array<Maybe<NatalInfo>>>;
  section?: Maybe<Scalars['String']>;
  title?: Maybe<Scalars['String']>;
  type?: Maybe<Array<Maybe<NatalType>>>;
  updatedDate?: Maybe<Scalars['String']>;
  video?: Maybe<Array<Maybe<NatalVideo>>>;
};

export type NatalGraphic = {
  __typename?: 'NatalGraphic';
  availableLanguages?: Maybe<Array<Maybe<Language>>>;
  id?: Maybe<Scalars['Int']>;
  image?: Maybe<Scalars['String']>;
  section?: Maybe<Scalars['String']>;
  title?: Maybe<Scalars['String']>;
  type?: Maybe<Array<Maybe<NatalType>>>;
  updatedDate?: Maybe<Scalars['String']>;
};

export type NatalGraphicInput = {
  availableLanguages?: InputMaybe<Scalars['String']>;
  image?: InputMaybe<Scalars['String']>;
  section?: InputMaybe<Scalars['String']>;
  title?: InputMaybe<Scalars['String']>;
  type?: InputMaybe<Scalars['String']>;
  updatedDate?: InputMaybe<Scalars['String']>;
};

export type NatalHealth = {
  __typename?: 'NatalHealth';
  availableLanguages?: Maybe<Array<Maybe<Language>>>;
  discussionA?: Maybe<Scalars['String']>;
  discussionB?: Maybe<Scalars['String']>;
  discussionC?: Maybe<Scalars['String']>;
  discussionD?: Maybe<Scalars['String']>;
  discussionE?: Maybe<Scalars['String']>;
  discussionF?: Maybe<Scalars['String']>;
  discussionG?: Maybe<Scalars['String']>;
  discussionH?: Maybe<Scalars['String']>;
  discussionI?: Maybe<Scalars['String']>;
  discussionJ?: Maybe<Scalars['String']>;
  id?: Maybe<Scalars['Int']>;
  section?: Maybe<Scalars['String']>;
  title?: Maybe<Scalars['String']>;
  type?: Maybe<Array<Maybe<NatalType>>>;
  updatedDate?: Maybe<Scalars['String']>;
};

export type NatalHealthInput = {
  availableLanguages?: InputMaybe<Scalars['String']>;
  discussionA?: InputMaybe<Scalars['String']>;
  discussionB?: InputMaybe<Scalars['String']>;
  discussionC?: InputMaybe<Scalars['String']>;
  discussionD?: InputMaybe<Scalars['String']>;
  discussionE?: InputMaybe<Scalars['String']>;
  discussionF?: InputMaybe<Scalars['String']>;
  discussionG?: InputMaybe<Scalars['String']>;
  discussionH?: InputMaybe<Scalars['String']>;
  discussionI?: InputMaybe<Scalars['String']>;
  discussionJ?: InputMaybe<Scalars['String']>;
  section?: InputMaybe<Scalars['String']>;
  title?: InputMaybe<Scalars['String']>;
  type?: InputMaybe<Scalars['String']>;
  updatedDate?: InputMaybe<Scalars['String']>;
};

export type NatalInfo = {
  __typename?: 'NatalInfo';
  availableLanguages?: Maybe<Array<Maybe<Language>>>;
  contentSectionA?: Maybe<Scalars['String']>;
  contentSectionB?: Maybe<Scalars['String']>;
  contentSectionC?: Maybe<Scalars['String']>;
  id?: Maybe<Scalars['Int']>;
  lightBulbSectionA?: Maybe<Scalars['String']>;
  lightBulbSectionB?: Maybe<Scalars['String']>;
  lightBulbSectionC?: Maybe<Scalars['String']>;
  pollyTipContent?: Maybe<Scalars['String']>;
  pollyTipText?: Maybe<Scalars['String']>;
  section?: Maybe<Scalars['String']>;
  title?: Maybe<Scalars['String']>;
  type?: Maybe<Array<Maybe<NatalType>>>;
  updatedDate?: Maybe<Scalars['String']>;
};

export type NatalInfoInput = {
  availableLanguages?: InputMaybe<Scalars['String']>;
  contentSectionA?: InputMaybe<Scalars['String']>;
  contentSectionB?: InputMaybe<Scalars['String']>;
  contentSectionC?: InputMaybe<Scalars['String']>;
  lightBulbSectionA?: InputMaybe<Scalars['String']>;
  lightBulbSectionB?: InputMaybe<Scalars['String']>;
  lightBulbSectionC?: InputMaybe<Scalars['String']>;
  pollyTipContent?: InputMaybe<Scalars['String']>;
  pollyTipText?: InputMaybe<Scalars['String']>;
  section?: InputMaybe<Scalars['String']>;
  title?: InputMaybe<Scalars['String']>;
  type?: InputMaybe<Scalars['String']>;
  updatedDate?: InputMaybe<Scalars['String']>;
};

export type NatalInput = {
  availableLanguages?: InputMaybe<Scalars['String']>;
  graphic?: InputMaybe<Scalars['String']>;
  health?: InputMaybe<Scalars['String']>;
  info?: InputMaybe<Scalars['String']>;
  section?: InputMaybe<Scalars['String']>;
  title?: InputMaybe<Scalars['String']>;
  type?: InputMaybe<Scalars['String']>;
  updatedDate?: InputMaybe<Scalars['String']>;
  video?: InputMaybe<Scalars['String']>;
};

export type NatalType = {
  __typename?: 'NatalType';
  id?: Maybe<Scalars['Int']>;
  name?: Maybe<Scalars['String']>;
};

export type NatalTypeInput = {
  name?: InputMaybe<Scalars['String']>;
};

export type NatalVideo = {
  __typename?: 'NatalVideo';
  availableLanguages?: Maybe<Array<Maybe<Language>>>;
  id?: Maybe<Scalars['Int']>;
  section?: Maybe<Scalars['String']>;
  title?: Maybe<Scalars['String']>;
  type?: Maybe<Array<Maybe<NatalType>>>;
  updatedDate?: Maybe<Scalars['String']>;
  video?: Maybe<Scalars['String']>;
};

export type NatalVideoInput = {
  availableLanguages?: InputMaybe<Scalars['String']>;
  section?: InputMaybe<Scalars['String']>;
  title?: InputMaybe<Scalars['String']>;
  type?: InputMaybe<Scalars['String']>;
  updatedDate?: InputMaybe<Scalars['String']>;
  video?: InputMaybe<Scalars['String']>;
};

export type Navigation = {
  __typename?: 'Navigation';
  description?: Maybe<Scalars['String']>;
  icon?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  name?: Maybe<Scalars['String']>;
  permissions?: Maybe<Array<Maybe<Permission>>>;
  route?: Maybe<Scalars['String']>;
  sequence: Scalars['Int'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type NavigationFilterInput = {
  and?: InputMaybe<Array<NavigationFilterInput>>;
  description?: InputMaybe<StringOperationFilterInput>;
  icon?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  name?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<NavigationFilterInput>>;
  route?: InputMaybe<StringOperationFilterInput>;
  sequence?: InputMaybe<ComparableInt32OperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type NavigationInput = {
  Description?: InputMaybe<Scalars['String']>;
  Icon?: InputMaybe<Scalars['String']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  Name?: InputMaybe<Scalars['String']>;
  Route?: InputMaybe<Scalars['String']>;
  Sequence: Scalars['Int'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type NavigationSortInput = {
  description?: InputMaybe<SortEnumType>;
  icon?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  name?: InputMaybe<SortEnumType>;
  route?: InputMaybe<SortEnumType>;
  sequence?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type Notification = {
  __typename?: 'Notification';
  action?: Maybe<Scalars['String']>;
  cTA?: Maybe<Scalars['String']>;
  cTAText?: Maybe<Scalars['String']>;
  from?: Maybe<Scalars['String']>;
  fromUserId: Scalars['UUID'];
  groupingId?: Maybe<Scalars['UUID']>;
  id: Scalars['UUID'];
  message?: Maybe<Scalars['String']>;
  messageDate?: Maybe<Scalars['DateTime']>;
  messageEndDate?: Maybe<Scalars['DateTime']>;
  messageProtocol?: Maybe<Scalars['String']>;
  messageTemplate?: Maybe<MessageTemplate>;
  messageTemplateType?: Maybe<Scalars['String']>;
  ordering: Scalars['Int'];
  readDate?: Maybe<Scalars['DateTime']>;
  relatedEntities?: Maybe<Array<Maybe<RelatedEntity>>>;
  relatedToUserId?: Maybe<Scalars['UUID']>;
  sentByUserId: Scalars['UUID'];
  status?: Maybe<Scalars['String']>;
  subject?: Maybe<Scalars['String']>;
  to?: Maybe<Scalars['String']>;
  toGroups?: Maybe<Scalars['String']>;
};

export type NotificationSortInput = {
  action?: InputMaybe<SortEnumType>;
  cTA?: InputMaybe<SortEnumType>;
  cTAText?: InputMaybe<SortEnumType>;
  from?: InputMaybe<SortEnumType>;
  fromUserId?: InputMaybe<SortEnumType>;
  groupingId?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  message?: InputMaybe<SortEnumType>;
  messageDate?: InputMaybe<SortEnumType>;
  messageEndDate?: InputMaybe<SortEnumType>;
  messageProtocol?: InputMaybe<SortEnumType>;
  messageTemplate?: InputMaybe<MessageTemplateSortInput>;
  messageTemplateType?: InputMaybe<SortEnumType>;
  ordering?: InputMaybe<SortEnumType>;
  readDate?: InputMaybe<SortEnumType>;
  relatedToUserId?: InputMaybe<SortEnumType>;
  sentByUserId?: InputMaybe<SortEnumType>;
  status?: InputMaybe<SortEnumType>;
  subject?: InputMaybe<SortEnumType>;
  to?: InputMaybe<SortEnumType>;
  toGroups?: InputMaybe<SortEnumType>;
};

export type PagedQueryInput = {
  filterBy?: InputMaybe<Array<InputMaybe<FilterByFieldInput>>>;
  pageNumber?: InputMaybe<Scalars['Int']>;
  pageSize?: InputMaybe<Scalars['Int']>;
};

export type Participant = {
  __typename?: 'Participant';
  hCWId: Scalars['UUID'];
  hCWName?: Maybe<Scalars['String']>;
};

export type Permission = {
  __typename?: 'Permission';
  grouping?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  name: Scalars['String'];
  normalizedName?: Maybe<Scalars['String']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type PermissionFilterInput = {
  and?: InputMaybe<Array<PermissionFilterInput>>;
  grouping?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  name?: InputMaybe<StringOperationFilterInput>;
  normalizedName?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<PermissionFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type PermissionGroupModel = {
  __typename?: 'PermissionGroupModel';
  groupName?: Maybe<Scalars['String']>;
  permissions?: Maybe<Array<Maybe<Permission>>>;
};

export type PermissionInput = {
  Grouping?: InputMaybe<Scalars['String']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  Name?: InputMaybe<Scalars['String']>;
  NormalizedName?: InputMaybe<Scalars['String']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type PermissionSortInput = {
  grouping?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  name?: InputMaybe<SortEnumType>;
  normalizedName?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type PointsActivity = {
  __typename?: 'PointsActivity';
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  maxPointsIndividualMonthly?: Maybe<Scalars['Int']>;
  maxPointsIndividualYearly?: Maybe<Scalars['Int']>;
  name?: Maybe<Scalars['String']>;
  points: Scalars['Int'];
  pointsCategory?: Maybe<PointsCategory>;
  pointsCategoryId?: Maybe<Scalars['UUID']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type PointsActivityFilterInput = {
  and?: InputMaybe<Array<PointsActivityFilterInput>>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  maxPointsIndividualMonthly?: InputMaybe<ComparableNullableOfInt32OperationFilterInput>;
  maxPointsIndividualYearly?: InputMaybe<ComparableNullableOfInt32OperationFilterInput>;
  name?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<PointsActivityFilterInput>>;
  points?: InputMaybe<ComparableInt32OperationFilterInput>;
  pointsCategory?: InputMaybe<PointsCategoryFilterInput>;
  pointsCategoryId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type PointsActivityInput = {
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  MaxPointsIndividualMonthly?: InputMaybe<Scalars['Int']>;
  MaxPointsIndividualYearly?: InputMaybe<Scalars['Int']>;
  Name?: InputMaybe<Scalars['String']>;
  Points: Scalars['Int'];
  PointsCategory?: InputMaybe<PointsCategoryInput>;
  PointsCategoryId?: InputMaybe<Scalars['UUID']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type PointsActivityModel = {
  __typename?: 'PointsActivityModel';
  activityName?: Maybe<Scalars['String']>;
  maxMonthlyPoints?: Maybe<Scalars['Int']>;
  month: Scalars['Int'];
  pointsActivityId: Scalars['UUID'];
  pointsTotal: Scalars['Int'];
  timesScored: Scalars['Int'];
  todoDescription?: Maybe<Scalars['String']>;
  year: Scalars['Int'];
};

export type PointsActivitySortInput = {
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  maxPointsIndividualMonthly?: InputMaybe<SortEnumType>;
  maxPointsIndividualYearly?: InputMaybe<SortEnumType>;
  name?: InputMaybe<SortEnumType>;
  points?: InputMaybe<SortEnumType>;
  pointsCategory?: InputMaybe<PointsCategorySortInput>;
  pointsCategoryId?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type PointsCategory = {
  __typename?: 'PointsCategory';
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  name?: Maybe<Scalars['String']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type PointsCategoryFilterInput = {
  and?: InputMaybe<Array<PointsCategoryFilterInput>>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  name?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<PointsCategoryFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type PointsCategoryInput = {
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  Name?: InputMaybe<Scalars['String']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type PointsCategoryModel = {
  __typename?: 'PointsCategoryModel';
  categoryName?: Maybe<Scalars['String']>;
  pointsCategoryId: Scalars['UUID'];
  pointsTotal: Scalars['Int'];
};

export type PointsCategorySortInput = {
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  name?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type PointsClinicSummary = {
  __typename?: 'PointsClinicSummary';
  clinicId: Scalars['UUID'];
  dateScored: Scalars['DateTime'];
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  pointsCategory?: Maybe<PointsCategory>;
  pointsCategoryId: Scalars['UUID'];
  pointsTotal: Scalars['Int'];
  timesScored: Scalars['Int'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type PointsClinicSummaryFilterInput = {
  and?: InputMaybe<Array<PointsClinicSummaryFilterInput>>;
  clinicId?: InputMaybe<ComparableGuidOperationFilterInput>;
  dateScored?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<PointsClinicSummaryFilterInput>>;
  pointsCategory?: InputMaybe<PointsCategoryFilterInput>;
  pointsCategoryId?: InputMaybe<ComparableGuidOperationFilterInput>;
  pointsTotal?: InputMaybe<ComparableInt32OperationFilterInput>;
  timesScored?: InputMaybe<ComparableInt32OperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type PointsClinicSummaryInput = {
  ClinicId: Scalars['UUID'];
  DateScored: Scalars['DateTime'];
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  PointsCategory?: InputMaybe<PointsCategoryInput>;
  PointsCategoryId: Scalars['UUID'];
  PointsTotal: Scalars['Int'];
  TimesScored: Scalars['Int'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type PointsClinicSummarySortInput = {
  clinicId?: InputMaybe<SortEnumType>;
  dateScored?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  pointsCategory?: InputMaybe<PointsCategorySortInput>;
  pointsCategoryId?: InputMaybe<SortEnumType>;
  pointsTotal?: InputMaybe<SortEnumType>;
  timesScored?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type PointsLibrary = {
  __typename?: 'PointsLibrary';
  activity?: Maybe<Scalars['String']>;
  calculatedAtMonthEnd?: Maybe<Scalars['Boolean']>;
  calculatedAtYearEnd?: Maybe<Scalars['Boolean']>;
  description?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  maxPointsIndividualMonthly?: Maybe<Scalars['Int']>;
  maxPointsNonPrincipalMonthly: Scalars['Int'];
  maxPointsNonPrincipalYearly: Scalars['Int'];
  maxPointsPrincipalMonthly: Scalars['Int'];
  maxPointsPrincipalYearly: Scalars['Int'];
  points: Scalars['Int'];
  subActivity?: Maybe<Scalars['String']>;
  todoDescription?: Maybe<Scalars['String']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type PointsLibraryFilterInput = {
  activity?: InputMaybe<StringOperationFilterInput>;
  and?: InputMaybe<Array<PointsLibraryFilterInput>>;
  calculatedAtMonthEnd?: InputMaybe<BooleanOperationFilterInput>;
  calculatedAtYearEnd?: InputMaybe<BooleanOperationFilterInput>;
  description?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  maxPointsIndividualMonthly?: InputMaybe<ComparableNullableOfInt32OperationFilterInput>;
  maxPointsNonPrincipalMonthly?: InputMaybe<ComparableInt32OperationFilterInput>;
  maxPointsNonPrincipalYearly?: InputMaybe<ComparableInt32OperationFilterInput>;
  maxPointsPrincipalMonthly?: InputMaybe<ComparableInt32OperationFilterInput>;
  maxPointsPrincipalYearly?: InputMaybe<ComparableInt32OperationFilterInput>;
  or?: InputMaybe<Array<PointsLibraryFilterInput>>;
  points?: InputMaybe<ComparableInt32OperationFilterInput>;
  subActivity?: InputMaybe<StringOperationFilterInput>;
  todoDescription?: InputMaybe<StringOperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type PointsLibraryInput = {
  Activity?: InputMaybe<Scalars['String']>;
  CalculatedAtMonthEnd?: InputMaybe<Scalars['Boolean']>;
  CalculatedAtYearEnd?: InputMaybe<Scalars['Boolean']>;
  Description?: InputMaybe<Scalars['String']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  MaxPointsIndividualMonthly?: InputMaybe<Scalars['Int']>;
  MaxPointsNonPrincipalMonthly: Scalars['Int'];
  MaxPointsNonPrincipalYearly: Scalars['Int'];
  MaxPointsPrincipalMonthly: Scalars['Int'];
  MaxPointsPrincipalYearly: Scalars['Int'];
  Points: Scalars['Int'];
  SubActivity?: InputMaybe<Scalars['String']>;
  TodoDescription?: InputMaybe<Scalars['String']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type PointsLibrarySortInput = {
  activity?: InputMaybe<SortEnumType>;
  calculatedAtMonthEnd?: InputMaybe<SortEnumType>;
  calculatedAtYearEnd?: InputMaybe<SortEnumType>;
  description?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  maxPointsIndividualMonthly?: InputMaybe<SortEnumType>;
  maxPointsNonPrincipalMonthly?: InputMaybe<SortEnumType>;
  maxPointsNonPrincipalYearly?: InputMaybe<SortEnumType>;
  maxPointsPrincipalMonthly?: InputMaybe<SortEnumType>;
  maxPointsPrincipalYearly?: InputMaybe<SortEnumType>;
  points?: InputMaybe<SortEnumType>;
  subActivity?: InputMaybe<SortEnumType>;
  todoDescription?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type PointsPointsTodoItemModel = {
  __typename?: 'PointsPointsTodoItemModel';
  count: Scalars['Int'];
  message?: Maybe<Scalars['String']>;
  percentageComplete: Scalars['Int'];
  points: Scalars['Int'];
};

export type PointsUserSummary = {
  __typename?: 'PointsUserSummary';
  dateScored: Scalars['DateTime'];
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  month: Scalars['Int'];
  pointsActivity?: Maybe<PointsActivity>;
  pointsActivityId: Scalars['UUID'];
  pointsLibrary?: Maybe<PointsLibrary>;
  pointsLibraryId?: Maybe<Scalars['UUID']>;
  pointsTotal: Scalars['Int'];
  pointsYTD: Scalars['Int'];
  timesScored: Scalars['Int'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
  user?: Maybe<ApplicationUser>;
  userId?: Maybe<Scalars['UUID']>;
  year: Scalars['Int'];
};

export type PointsUserSummaryFilterInput = {
  and?: InputMaybe<Array<PointsUserSummaryFilterInput>>;
  dateScored?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  month?: InputMaybe<ComparableInt32OperationFilterInput>;
  or?: InputMaybe<Array<PointsUserSummaryFilterInput>>;
  pointsActivity?: InputMaybe<PointsActivityFilterInput>;
  pointsActivityId?: InputMaybe<ComparableGuidOperationFilterInput>;
  pointsLibrary?: InputMaybe<PointsLibraryFilterInput>;
  pointsLibraryId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  pointsTotal?: InputMaybe<ComparableInt32OperationFilterInput>;
  pointsYTD?: InputMaybe<ComparableInt32OperationFilterInput>;
  timesScored?: InputMaybe<ComparableInt32OperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  user?: InputMaybe<ApplicationUserFilterInput>;
  userId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  year?: InputMaybe<ComparableInt32OperationFilterInput>;
};

export type PointsUserSummaryInput = {
  DateScored: Scalars['DateTime'];
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  Month: Scalars['Int'];
  PointsActivity?: InputMaybe<PointsActivityInput>;
  PointsActivityId: Scalars['UUID'];
  PointsLibrary?: InputMaybe<PointsLibraryInput>;
  PointsLibraryId?: InputMaybe<Scalars['UUID']>;
  PointsTotal: Scalars['Int'];
  PointsYTD: Scalars['Int'];
  TimesScored: Scalars['Int'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
  User?: InputMaybe<ApplicationUserInput>;
  UserId?: InputMaybe<Scalars['UUID']>;
  Year: Scalars['Int'];
};

export type PointsUserSummarySortInput = {
  dateScored?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  month?: InputMaybe<SortEnumType>;
  pointsActivity?: InputMaybe<PointsActivitySortInput>;
  pointsActivityId?: InputMaybe<SortEnumType>;
  pointsLibrary?: InputMaybe<PointsLibrarySortInput>;
  pointsLibraryId?: InputMaybe<SortEnumType>;
  pointsTotal?: InputMaybe<SortEnumType>;
  pointsYTD?: InputMaybe<SortEnumType>;
  timesScored?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
  user?: InputMaybe<ApplicationUserSortInput>;
  userId?: InputMaybe<SortEnumType>;
  year?: InputMaybe<SortEnumType>;
};

export type PortalClinicInputModelInput = {
  id?: InputMaybe<Scalars['UUID']>;
  name?: InputMaybe<Scalars['String']>;
  phoneNumber?: InputMaybe<Scalars['String']>;
  siteAddressId?: InputMaybe<Scalars['UUID']>;
  subDistrictId: Scalars['UUID'];
  teamLead1Id: Scalars['UUID'];
  teamLead2Id?: InputMaybe<Scalars['UUID']>;
};

export type PortalClinicMeetingModel = {
  __typename?: 'PortalClinicMeetingModel';
  clinicId: Scalars['UUID'];
  clinicName?: Maybe<Scalars['String']>;
  dateSubmitted: Scalars['DateTime'];
  id: Scalars['UUID'];
  meetingDate: Scalars['DateTime'];
  meetingTopic?: Maybe<MeetingTopic>;
  meetingTypeId: Scalars['UUID'];
  participantsInField?: Maybe<Array<Maybe<Participant>>>;
  participantsOptedOut?: Maybe<Array<Maybe<Participant>>>;
  positiveStory?: Maybe<Scalars['String']>;
  reportingIssue?: Maybe<Scalars['String']>;
  teamLeadId: Scalars['UUID'];
  teamLeadName?: Maybe<Scalars['String']>;
  totalSupportVisits: Scalars['Int'];
};

export type PortalHealthCareWorkerModel = {
  __typename?: 'PortalHealthCareWorkerModel';
  connectUsage?: Maybe<Scalars['String']>;
  connectUsageColor?: Maybe<Scalars['String']>;
  dateInvited?: Maybe<Scalars['DateTime']>;
  healthCareWorkerId: Scalars['UUID'];
  idNumber?: Maybe<Scalars['String']>;
  isActive: Scalars['Boolean'];
  name?: Maybe<Scalars['String']>;
  userId: Scalars['UUID'];
};

export type PortalHealthCareWorkerModelFilterInput = {
  and?: InputMaybe<Array<PortalHealthCareWorkerModelFilterInput>>;
  connectUsage?: InputMaybe<StringOperationFilterInput>;
  connectUsageColor?: InputMaybe<StringOperationFilterInput>;
  dateInvited?: InputMaybe<ComparableNullableOfDateTimeOperationFilterInput>;
  healthCareWorkerId?: InputMaybe<ComparableGuidOperationFilterInput>;
  idNumber?: InputMaybe<StringOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  name?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<PortalHealthCareWorkerModelFilterInput>>;
  userId?: InputMaybe<ComparableGuidOperationFilterInput>;
};

export type PortalHealthCareWorkerModelSortInput = {
  connectUsage?: InputMaybe<SortEnumType>;
  connectUsageColor?: InputMaybe<SortEnumType>;
  dateInvited?: InputMaybe<SortEnumType>;
  healthCareWorkerId?: InputMaybe<SortEnumType>;
  idNumber?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  name?: InputMaybe<SortEnumType>;
  userId?: InputMaybe<SortEnumType>;
};

export type PortalLeagueModel = {
  __typename?: 'PortalLeagueModel';
  clinics?: Maybe<Array<Maybe<BaseClinicModel>>>;
  districtId?: Maybe<Scalars['UUID']>;
  districtName?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  leagueTypeId: Scalars['UUID'];
  leagueTypeName?: Maybe<Scalars['String']>;
  name?: Maybe<Scalars['String']>;
};

export type PortalLeagueModelFilterInput = {
  and?: InputMaybe<Array<PortalLeagueModelFilterInput>>;
  clinics?: InputMaybe<ListFilterInputTypeOfBaseClinicModelFilterInput>;
  districtId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  districtName?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  leagueTypeId?: InputMaybe<ComparableGuidOperationFilterInput>;
  leagueTypeName?: InputMaybe<StringOperationFilterInput>;
  name?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<PortalLeagueModelFilterInput>>;
};

export type PortalLeagueModelSortInput = {
  districtId?: InputMaybe<SortEnumType>;
  districtName?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  leagueTypeId?: InputMaybe<SortEnumType>;
  leagueTypeName?: InputMaybe<SortEnumType>;
  name?: InputMaybe<SortEnumType>;
};

export type PortalNatalModel = {
  __typename?: 'PortalNatalModel';
  availableLanguages?: Maybe<Array<Maybe<Scalars['String']>>>;
  childContentTypeId?: Maybe<Scalars['String']>;
  childContentTypeName?: Maybe<Scalars['String']>;
  childId?: Maybe<Scalars['String']>;
  childType?: Maybe<Scalars['String']>;
  section?: Maybe<Scalars['String']>;
  title?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type PortalReferralModel = {
  __typename?: 'PortalReferralModel';
  adminBackReferralNote?: Maybe<Scalars['String']>;
  client?: Maybe<Scalars['String']>;
  completedDate?: Maybe<Scalars['DateTime']>;
  createdDate: Scalars['DateTime'];
  healthCareWorker?: Maybe<Scalars['String']>;
  healthCareWorkerBackReferralNote?: Maybe<Scalars['String']>;
  healthCareWorkerId?: Maybe<Scalars['UUID']>;
  isBackReferralCompleted: Scalars['Boolean'];
  isCompleted: Scalars['Boolean'];
  text?: Maybe<Scalars['String']>;
  type?: Maybe<Scalars['String']>;
  typeId: Scalars['UUID'];
  visitBackReferralId?: Maybe<Scalars['UUID']>;
  visitDataStatusId: Scalars['UUID'];
  visitId: Scalars['UUID'];
};

export type PortalReferralModelFilterInput = {
  adminBackReferralNote?: InputMaybe<StringOperationFilterInput>;
  and?: InputMaybe<Array<PortalReferralModelFilterInput>>;
  client?: InputMaybe<StringOperationFilterInput>;
  completedDate?: InputMaybe<ComparableNullableOfDateTimeOperationFilterInput>;
  createdDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  healthCareWorker?: InputMaybe<StringOperationFilterInput>;
  healthCareWorkerBackReferralNote?: InputMaybe<StringOperationFilterInput>;
  healthCareWorkerId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  isBackReferralCompleted?: InputMaybe<BooleanOperationFilterInput>;
  isCompleted?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<PortalReferralModelFilterInput>>;
  text?: InputMaybe<StringOperationFilterInput>;
  type?: InputMaybe<StringOperationFilterInput>;
  typeId?: InputMaybe<ComparableGuidOperationFilterInput>;
  visitBackReferralId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  visitDataStatusId?: InputMaybe<ComparableGuidOperationFilterInput>;
  visitId?: InputMaybe<ComparableGuidOperationFilterInput>;
};

export type PortalReferralModelSortInput = {
  adminBackReferralNote?: InputMaybe<SortEnumType>;
  client?: InputMaybe<SortEnumType>;
  completedDate?: InputMaybe<SortEnumType>;
  createdDate?: InputMaybe<SortEnumType>;
  healthCareWorker?: InputMaybe<SortEnumType>;
  healthCareWorkerBackReferralNote?: InputMaybe<SortEnumType>;
  healthCareWorkerId?: InputMaybe<SortEnumType>;
  isBackReferralCompleted?: InputMaybe<SortEnumType>;
  isCompleted?: InputMaybe<SortEnumType>;
  text?: InputMaybe<SortEnumType>;
  type?: InputMaybe<SortEnumType>;
  typeId?: InputMaybe<SortEnumType>;
  visitBackReferralId?: InputMaybe<SortEnumType>;
  visitDataStatusId?: InputMaybe<SortEnumType>;
  visitId?: InputMaybe<SortEnumType>;
};

export type PortalReferralsSummaryModel = {
  __typename?: 'PortalReferralsSummaryModel';
  backReferralsMade: Scalars['Int'];
  referralsMade: Scalars['Int'];
  referralsRaised: Scalars['Int'];
  type?: Maybe<Scalars['String']>;
  typeId: Scalars['UUID'];
};

export type PortalReferralsSummaryModelFilterInput = {
  and?: InputMaybe<Array<PortalReferralsSummaryModelFilterInput>>;
  backReferralsMade?: InputMaybe<ComparableInt32OperationFilterInput>;
  or?: InputMaybe<Array<PortalReferralsSummaryModelFilterInput>>;
  referralsMade?: InputMaybe<ComparableInt32OperationFilterInput>;
  referralsRaised?: InputMaybe<ComparableInt32OperationFilterInput>;
  type?: InputMaybe<StringOperationFilterInput>;
  typeId?: InputMaybe<ComparableGuidOperationFilterInput>;
};

export type PortalReferralsSummaryModelSortInput = {
  backReferralsMade?: InputMaybe<SortEnumType>;
  referralsMade?: InputMaybe<SortEnumType>;
  referralsRaised?: InputMaybe<SortEnumType>;
  type?: InputMaybe<SortEnumType>;
  typeId?: InputMaybe<SortEnumType>;
};

export type PortalTeamLeadModel = {
  __typename?: 'PortalTeamLeadModel';
  clinicNames?: Maybe<Scalars['String']>;
  clinics?: Maybe<Array<Maybe<BaseClinicModel>>>;
  firstName?: Maybe<Scalars['String']>;
  idNumber?: Maybe<Scalars['String']>;
  lastSeen: Scalars['DateTime'];
  location?: Maybe<Scalars['String']>;
  phoneNumber?: Maybe<Scalars['String']>;
  surname?: Maybe<Scalars['String']>;
  totalChildren: Scalars['Int'];
  totalClinics: Scalars['Int'];
  totalHealthCareWorkers: Scalars['Int'];
  totalInFieldVisitsCompleted: Scalars['Int'];
  totalMeetingReportsSubmitted: Scalars['Int'];
  totalPregnantMoms: Scalars['Int'];
  whatsAppNumber?: Maybe<Scalars['String']>;
};

export type PortalUserHcwModel = {
  __typename?: 'PortalUserHCWModel';
  clinicId?: Maybe<Scalars['UUID']>;
  id: Scalars['UUID'];
  isActive: Scalars['Boolean'];
  isRegistered: Scalars['Boolean'];
  userId?: Maybe<Scalars['UUID']>;
};

export type PortalUserModel = {
  __typename?: 'PortalUserModel';
  connectUsage?: Maybe<Scalars['String']>;
  connectUsageColor?: Maybe<Scalars['String']>;
  contactPreference?: Maybe<Scalars['String']>;
  dateOfBirth?: Maybe<Scalars['DateTime']>;
  email?: Maybe<Scalars['String']>;
  firstName?: Maybe<Scalars['String']>;
  fullName?: Maybe<Scalars['String']>;
  genderId?: Maybe<Scalars['UUID']>;
  id: Scalars['UUID'];
  idNumber?: Maybe<Scalars['String']>;
  insertedDate?: Maybe<Scalars['DateTime']>;
  isActive: Scalars['Boolean'];
  isSouthAfricanCitizen?: Maybe<Scalars['Boolean']>;
  lastSeen: Scalars['DateTime'];
  lockoutEnd?: Maybe<Scalars['DateTime']>;
  phoneNumber?: Maybe<Scalars['String']>;
  raceId?: Maybe<Scalars['UUID']>;
  surname?: Maybe<Scalars['String']>;
  userName?: Maybe<Scalars['String']>;
  verifiedByHomeAffairs?: Maybe<Scalars['Boolean']>;
  whatsAppNumber?: Maybe<Scalars['String']>;
};

export type PortalUserModelFilterInput = {
  and?: InputMaybe<Array<PortalUserModelFilterInput>>;
  connectUsage?: InputMaybe<StringOperationFilterInput>;
  connectUsageColor?: InputMaybe<StringOperationFilterInput>;
  contactPreference?: InputMaybe<StringOperationFilterInput>;
  dateOfBirth?: InputMaybe<ComparableNullableOfDateTimeOperationFilterInput>;
  email?: InputMaybe<StringOperationFilterInput>;
  firstName?: InputMaybe<StringOperationFilterInput>;
  fullName?: InputMaybe<StringOperationFilterInput>;
  genderId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  idNumber?: InputMaybe<StringOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableNullableOfDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  isSouthAfricanCitizen?: InputMaybe<BooleanOperationFilterInput>;
  lastSeen?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  lockoutEnd?: InputMaybe<ComparableNullableOfDateTimeOffsetOperationFilterInput>;
  or?: InputMaybe<Array<PortalUserModelFilterInput>>;
  phoneNumber?: InputMaybe<StringOperationFilterInput>;
  raceId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  surname?: InputMaybe<StringOperationFilterInput>;
  userName?: InputMaybe<StringOperationFilterInput>;
  verifiedByHomeAffairs?: InputMaybe<BooleanOperationFilterInput>;
  whatsAppNumber?: InputMaybe<StringOperationFilterInput>;
};

export type PortalUserModelSortInput = {
  connectUsage?: InputMaybe<SortEnumType>;
  connectUsageColor?: InputMaybe<SortEnumType>;
  contactPreference?: InputMaybe<SortEnumType>;
  dateOfBirth?: InputMaybe<SortEnumType>;
  email?: InputMaybe<SortEnumType>;
  firstName?: InputMaybe<SortEnumType>;
  fullName?: InputMaybe<SortEnumType>;
  genderId?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  idNumber?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  isSouthAfricanCitizen?: InputMaybe<SortEnumType>;
  lastSeen?: InputMaybe<SortEnumType>;
  lockoutEnd?: InputMaybe<SortEnumType>;
  phoneNumber?: InputMaybe<SortEnumType>;
  raceId?: InputMaybe<SortEnumType>;
  surname?: InputMaybe<SortEnumType>;
  userName?: InputMaybe<SortEnumType>;
  verifiedByHomeAffairs?: InputMaybe<SortEnumType>;
  whatsAppNumber?: InputMaybe<SortEnumType>;
};

export type PortalUserTlModel = {
  __typename?: 'PortalUserTLModel';
  clinicIds?: Maybe<Array<Scalars['UUID']>>;
  id: Scalars['UUID'];
  isActive: Scalars['Boolean'];
  isRegistered: Scalars['Boolean'];
  userId?: Maybe<Scalars['UUID']>;
  welcomeMessage?: Maybe<Scalars['String']>;
};

export type PortalUsersHcwModel = {
  __typename?: 'PortalUsersHCWModel';
  clinicId?: Maybe<Scalars['UUID']>;
  clinicName?: Maybe<Scalars['String']>;
  connectUsage?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isRegistered: Scalars['Boolean'];
  provinceId?: Maybe<Scalars['UUID']>;
  subDistrictId?: Maybe<Scalars['UUID']>;
  user?: Maybe<PortalUserModel>;
};

export type PortalUsersHcwModelFilterInput = {
  and?: InputMaybe<Array<PortalUsersHcwModelFilterInput>>;
  clinicId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  clinicName?: InputMaybe<StringOperationFilterInput>;
  connectUsage?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isRegistered?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<PortalUsersHcwModelFilterInput>>;
  provinceId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  subDistrictId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  user?: InputMaybe<PortalUserModelFilterInput>;
};

export type PortalUsersHcwModelSortInput = {
  clinicId?: InputMaybe<SortEnumType>;
  clinicName?: InputMaybe<SortEnumType>;
  connectUsage?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isRegistered?: InputMaybe<SortEnumType>;
  provinceId?: InputMaybe<SortEnumType>;
  subDistrictId?: InputMaybe<SortEnumType>;
  user?: InputMaybe<PortalUserModelSortInput>;
};

export type PortalUsersTlModel = {
  __typename?: 'PortalUsersTLModel';
  clinicIds?: Maybe<Array<Scalars['UUID']>>;
  clinicNames?: Maybe<Array<Maybe<Scalars['String']>>>;
  connectUsage?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isRegistered: Scalars['Boolean'];
  provinceIds?: Maybe<Array<Scalars['UUID']>>;
  subDistrictIds?: Maybe<Array<Scalars['UUID']>>;
  user?: Maybe<PortalUserModel>;
};

export type PortalUsersTlModelFilterInput = {
  and?: InputMaybe<Array<PortalUsersTlModelFilterInput>>;
  clinicIds?: InputMaybe<ListComparableGuidOperationFilterInput>;
  clinicNames?: InputMaybe<ListStringOperationFilterInput>;
  connectUsage?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isRegistered?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<PortalUsersTlModelFilterInput>>;
  provinceIds?: InputMaybe<ListComparableGuidOperationFilterInput>;
  subDistrictIds?: InputMaybe<ListComparableGuidOperationFilterInput>;
  user?: InputMaybe<PortalUserModelFilterInput>;
};

export type PortalUsersTlModelSortInput = {
  connectUsage?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isRegistered?: InputMaybe<SortEnumType>;
  user?: InputMaybe<PortalUserModelSortInput>;
};

export type PregnantMomsModel = {
  __typename?: 'PregnantMomsModel';
  totalAlcoholAbuse: Scalars['Int'];
  totalMaternalDistress: Scalars['Int'];
  totalMaternalMalnutrition: Scalars['Int'];
};

export type Progress_VisitDataStatus = {
  __typename?: 'Progress_VisitDataStatus';
  growComment?: Maybe<Scalars['String']>;
  growCommentColor?: Maybe<Scalars['String']>;
  length?: Maybe<Scalars['String']>;
  lengthColor?: Maybe<Scalars['String']>;
  lengthComment?: Maybe<Scalars['String']>;
  muac?: Maybe<Scalars['String']>;
  muacColor?: Maybe<Scalars['String']>;
  muacComment?: Maybe<Scalars['String']>;
  score?: Maybe<Scalars['String']>;
  scoreColor?: Maybe<Scalars['String']>;
  scoreComment?: Maybe<Scalars['String']>;
  visitDataStatus?: Maybe<Array<Maybe<VisitDataStatus>>>;
  visitId?: Maybe<Scalars['String']>;
  weight?: Maybe<Scalars['String']>;
  weightColor?: Maybe<Scalars['String']>;
  weightComment?: Maybe<Scalars['String']>;
};

export type Province = {
  __typename?: 'Province';
  description?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type ProvinceFilterInput = {
  and?: InputMaybe<Array<ProvinceFilterInput>>;
  description?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<ProvinceFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type ProvinceInput = {
  Description?: InputMaybe<Scalars['String']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type ProvinceModel = {
  __typename?: 'ProvinceModel';
  description?: Maybe<Scalars['String']>;
};

export type ProvinceSortInput = {
  description?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type Query = {
  __typename?: 'Query';
  GetAllAuditLogType?: Maybe<Array<Maybe<AuditLogType>>>;
  GetAllBreastFeedingClub?: Maybe<Array<Maybe<BreastFeedingClub>>>;
  GetAllBreastFeedingClubClient?: Maybe<Array<Maybe<BreastFeedingClubClient>>>;
  GetAllCalendarEvent?: Maybe<Array<Maybe<CalendarEvent>>>;
  GetAllCalendarEventParticipant?: Maybe<Array<Maybe<CalendarEventParticipant>>>;
  GetAllCalendarEventType: Array<Maybe<CalendarEventType>>;
  GetAllCaregiver?: Maybe<Array<Maybe<Caregiver>>>;
  GetAllClinic?: Maybe<Array<Maybe<Clinic>>>;
  GetAllClinicLeague?: Maybe<Array<Maybe<ClinicLeague>>>;
  GetAllClinicMeeting?: Maybe<Array<Maybe<ClinicMeeting>>>;
  GetAllClinicMeetingParticipantInField?: Maybe<Array<Maybe<ClinicMeetingParticipantInField>>>;
  GetAllClinicMeetingParticipantOptedOut?: Maybe<Array<Maybe<ClinicMeetingParticipantOptedOut>>>;
  GetAllClinicTeamLead?: Maybe<Array<Maybe<ClinicTeamLead>>>;
  GetAllClub?: Maybe<Array<Maybe<Club>>>;
  GetAllClubActivityUpload?: Maybe<Array<Maybe<ClubActivityUpload>>>;
  GetAllClubActivityUploadType?: Maybe<Array<Maybe<ClubActivityUploadType>>>;
  GetAllClubLeader?: Maybe<Array<Maybe<ClubLeader>>>;
  GetAllClubMeeting?: Maybe<Array<Maybe<ClubMeeting>>>;
  GetAllClubMeetingRegister?: Maybe<Array<Maybe<ClubMeetingRegister>>>;
  GetAllClubMember?: Maybe<Array<Maybe<ClubMember>>>;
  GetAllClubPoints?: Maybe<Array<Maybe<ClubPoints>>>;
  GetAllClubPointsLibrary?: Maybe<Array<Maybe<ClubPointsLibrary>>>;
  GetAllClubSupport?: Maybe<Array<Maybe<ClubSupport>>>;
  GetAllConnect: Array<Maybe<Connect>>;
  GetAllConnectItem: Array<Maybe<ConnectItem>>;
  GetAllConsent: Array<Maybe<Consent>>;
  GetAllDangerSign: Array<Maybe<DangerSign>>;
  GetAllDistrict?: Maybe<Array<Maybe<District>>>;
  GetAllDocument?: Maybe<Array<Maybe<Document>>>;
  GetAllDocumentType?: Maybe<Array<Maybe<DocumentType>>>;
  GetAllEducation?: Maybe<Array<Maybe<Education>>>;
  GetAllEventRecord?: Maybe<Array<Maybe<EventRecord>>>;
  GetAllEventRecordType?: Maybe<Array<Maybe<EventRecordType>>>;
  GetAllGender?: Maybe<Array<Maybe<Gender>>>;
  GetAllGrant?: Maybe<Array<Maybe<Grant>>>;
  GetAllHealthCareWorker?: Maybe<Array<Maybe<HealthCareWorker>>>;
  GetAllHealthPromotion: Array<Maybe<HealthPromotion>>;
  GetAllHierarchyEntity?: Maybe<Array<Maybe<HierarchyEntity>>>;
  GetAllInfant?: Maybe<Array<Maybe<Infant>>>;
  GetAllInfographics: Array<Maybe<Infographics>>;
  GetAllLanguage?: Maybe<Array<Maybe<Language>>>;
  GetAllLeague?: Maybe<Array<Maybe<League>>>;
  GetAllLeagueType?: Maybe<Array<Maybe<LeagueType>>>;
  GetAllMeetingType?: Maybe<Array<Maybe<MeetingType>>>;
  GetAllMessageLog?: Maybe<Array<Maybe<MessageLog>>>;
  GetAllMessageTemplate?: Maybe<Array<Maybe<MessageTemplate>>>;
  GetAllMoreInformation: Array<Maybe<MoreInformation>>;
  GetAllMother?: Maybe<Array<Maybe<Mother>>>;
  GetAllNatal: Array<Maybe<Natal>>;
  GetAllNatalGraphic: Array<Maybe<NatalGraphic>>;
  GetAllNatalHealth: Array<Maybe<NatalHealth>>;
  GetAllNatalInfo: Array<Maybe<NatalInfo>>;
  GetAllNatalType: Array<Maybe<NatalType>>;
  GetAllNatalVideo: Array<Maybe<NatalVideo>>;
  GetAllNavigation?: Maybe<Array<Maybe<Navigation>>>;
  GetAllPermission?: Maybe<Array<Maybe<Permission>>>;
  GetAllPointsActivity?: Maybe<Array<Maybe<PointsActivity>>>;
  GetAllPointsCategory?: Maybe<Array<Maybe<PointsCategory>>>;
  GetAllPointsClinicSummary?: Maybe<Array<Maybe<PointsClinicSummary>>>;
  GetAllPointsLibrary?: Maybe<Array<Maybe<PointsLibrary>>>;
  GetAllPointsUserSummary?: Maybe<Array<Maybe<PointsUserSummary>>>;
  GetAllProvince?: Maybe<Array<Maybe<Province>>>;
  GetAllRace?: Maybe<Array<Maybe<Race>>>;
  GetAllReasonForLeaving?: Maybe<Array<Maybe<ReasonForLeaving>>>;
  GetAllReferralType?: Maybe<Array<Maybe<ReferralType>>>;
  GetAllRelation?: Maybe<Array<Maybe<Relation>>>;
  GetAllShortenUrlEntity?: Maybe<Array<Maybe<ShortenUrlEntity>>>;
  GetAllSiteAddress?: Maybe<Array<Maybe<SiteAddress>>>;
  GetAllSubDistrict?: Maybe<Array<Maybe<SubDistrict>>>;
  GetAllSystemSetting?: Maybe<Array<Maybe<SystemSetting>>>;
  GetAllTeamLead?: Maybe<Array<Maybe<TeamLead>>>;
  GetAllTopic: Array<Maybe<Topic>>;
  GetAllUserConsent?: Maybe<Array<Maybe<UserConsent>>>;
  GetAllUserHierarchyEntity?: Maybe<Array<Maybe<UserHierarchyEntity>>>;
  GetAllUserTrainingCourse?: Maybe<Array<Maybe<UserTrainingCourse>>>;
  GetAllVisit?: Maybe<Array<Maybe<Visit>>>;
  GetAllVisitBackReferral?: Maybe<Array<Maybe<VisitBackReferral>>>;
  GetAllVisitData?: Maybe<Array<Maybe<VisitData>>>;
  GetAllVisitDataStatus?: Maybe<Array<Maybe<VisitDataStatus>>>;
  GetAllVisitDataStatusReferralType?: Maybe<Array<Maybe<VisitDataStatusReferralType>>>;
  GetAllVisitGrowthDataDay?: Maybe<Array<Maybe<VisitGrowthDataDay>>>;
  GetAllVisitGrowthDataHeight?: Maybe<Array<Maybe<VisitGrowthDataHeight>>>;
  GetAllVisitType?: Maybe<Array<Maybe<VisitType>>>;
  GetAllVisitVideos: Array<Maybe<VisitVideos>>;
  GetAllWorkflowStatus?: Maybe<Array<Maybe<WorkflowStatus>>>;
  GetAllWorkflowStatusType?: Maybe<Array<Maybe<WorkflowStatusType>>>;
  GetAuditLogTypeById?: Maybe<AuditLogType>;
  GetBreastFeedingClubById?: Maybe<BreastFeedingClub>;
  GetBreastFeedingClubClientById?: Maybe<BreastFeedingClubClient>;
  GetCalendarEventById?: Maybe<CalendarEvent>;
  GetCalendarEventParticipantById?: Maybe<CalendarEventParticipant>;
  GetCalendarEventTypeById: Array<Maybe<CalendarEventType>>;
  GetCaregiverById?: Maybe<Caregiver>;
  GetClinicById?: Maybe<Clinic>;
  GetClinicLeagueById?: Maybe<ClinicLeague>;
  GetClinicMeetingById?: Maybe<ClinicMeeting>;
  GetClinicMeetingParticipantInFieldById?: Maybe<ClinicMeetingParticipantInField>;
  GetClinicMeetingParticipantOptedOutById?: Maybe<ClinicMeetingParticipantOptedOut>;
  GetClinicTeamLeadById?: Maybe<ClinicTeamLead>;
  GetClubActivityUploadById?: Maybe<ClubActivityUpload>;
  GetClubActivityUploadTypeById?: Maybe<ClubActivityUploadType>;
  GetClubById?: Maybe<Club>;
  GetClubLeaderById?: Maybe<ClubLeader>;
  GetClubMeetingById?: Maybe<ClubMeeting>;
  GetClubMeetingRegisterById?: Maybe<ClubMeetingRegister>;
  GetClubMemberById?: Maybe<ClubMember>;
  GetClubPointsById?: Maybe<ClubPoints>;
  GetClubPointsLibraryById?: Maybe<ClubPointsLibrary>;
  GetClubSupportById?: Maybe<ClubSupport>;
  GetConnectById: Array<Maybe<Connect>>;
  GetConnectItemById: Array<Maybe<ConnectItem>>;
  GetConsentById: Array<Maybe<Consent>>;
  GetDangerSignById: Array<Maybe<DangerSign>>;
  GetDistrictById?: Maybe<District>;
  GetDocumentById?: Maybe<Document>;
  GetDocumentTypeById?: Maybe<DocumentType>;
  GetEducationById?: Maybe<Education>;
  GetEventRecordById?: Maybe<EventRecord>;
  GetEventRecordTypeById?: Maybe<EventRecordType>;
  GetGenderById?: Maybe<Gender>;
  GetGrantById?: Maybe<Grant>;
  GetHealthCareWorkerById?: Maybe<HealthCareWorker>;
  GetHealthPromotionById: Array<Maybe<HealthPromotion>>;
  GetHierarchyEntityById?: Maybe<HierarchyEntity>;
  GetInfantById?: Maybe<Infant>;
  GetInfographicsById: Array<Maybe<Infographics>>;
  GetLanguageById?: Maybe<Language>;
  GetLeagueById?: Maybe<League>;
  GetLeagueTypeById?: Maybe<LeagueType>;
  GetMeetingTypeById?: Maybe<MeetingType>;
  GetMessageLogById?: Maybe<MessageLog>;
  GetMessageTemplateById?: Maybe<MessageTemplate>;
  GetMoreInformationById: Array<Maybe<MoreInformation>>;
  GetMotherById?: Maybe<Mother>;
  GetNatalById: Array<Maybe<Natal>>;
  GetNatalGraphicById: Array<Maybe<NatalGraphic>>;
  GetNatalHealthById: Array<Maybe<NatalHealth>>;
  GetNatalInfoById: Array<Maybe<NatalInfo>>;
  GetNatalTypeById: Array<Maybe<NatalType>>;
  GetNatalVideoById: Array<Maybe<NatalVideo>>;
  GetNavigationById?: Maybe<Navigation>;
  GetPermissionById?: Maybe<Permission>;
  GetPointsActivityById?: Maybe<PointsActivity>;
  GetPointsCategoryById?: Maybe<PointsCategory>;
  GetPointsClinicSummaryById?: Maybe<PointsClinicSummary>;
  GetPointsLibraryById?: Maybe<PointsLibrary>;
  GetPointsUserSummaryById?: Maybe<PointsUserSummary>;
  GetProvinceById?: Maybe<Province>;
  GetRaceById?: Maybe<Race>;
  GetReasonForLeavingById?: Maybe<ReasonForLeaving>;
  GetReferralTypeById?: Maybe<ReferralType>;
  GetRelationById?: Maybe<Relation>;
  GetShortenUrlEntityById?: Maybe<ShortenUrlEntity>;
  GetSiteAddressById?: Maybe<SiteAddress>;
  GetSubDistrictById?: Maybe<SubDistrict>;
  GetSystemSettingById?: Maybe<SystemSetting>;
  GetTeamLeadById?: Maybe<TeamLead>;
  GetTopicById: Array<Maybe<Topic>>;
  GetUserConsentById?: Maybe<UserConsent>;
  GetUserHierarchyEntityById?: Maybe<UserHierarchyEntity>;
  GetUserTrainingCourseById?: Maybe<UserTrainingCourse>;
  GetVisitBackReferralById?: Maybe<VisitBackReferral>;
  GetVisitById?: Maybe<Visit>;
  GetVisitDataById?: Maybe<VisitData>;
  GetVisitDataStatusById?: Maybe<VisitDataStatus>;
  GetVisitDataStatusReferralTypeById?: Maybe<VisitDataStatusReferralType>;
  GetVisitGrowthDataDayById?: Maybe<VisitGrowthDataDay>;
  GetVisitGrowthDataHeightById?: Maybe<VisitGrowthDataHeight>;
  GetVisitTypeById?: Maybe<VisitType>;
  GetVisitVideosById: Array<Maybe<VisitVideos>>;
  GetWorkflowStatusById?: Maybe<WorkflowStatus>;
  GetWorkflowStatusTypeById?: Maybe<WorkflowStatusType>;
  allCaregiversForHCW?: Maybe<Array<Maybe<Caregiver>>>;
  allCaregiversForHealthCareWorker?: Maybe<Array<Maybe<Caregiver>>>;
  allClientRecords?: Maybe<Array<Maybe<Document>>>;
  allClinicMeetings?: Maybe<Array<Maybe<PortalClinicMeetingModel>>>;
  allContentLanguages?: Maybe<Array<Maybe<Language>>>;
  allDocument?: Maybe<Array<Maybe<Document>>>;
  allEventRecordTypes?: Maybe<Array<Maybe<EventRecordType>>>;
  allEventRecordTypesForType?: Maybe<Array<Maybe<EventRecordType>>>;
  allHealthCareWorkers?: Maybe<Array<Maybe<PortalUsersHcwModel>>>;
  allInfants?: Maybe<Array<Maybe<Infant>>>;
  allInfantsForHealthCareWorker?: Maybe<Array<Maybe<InfantViewModel>>>;
  allMessageLogsForAdmin?: Maybe<Array<Maybe<MessageLogModel>>>;
  allMessageLogsForTeamLead?: Maybe<Array<Maybe<Notification>>>;
  allMothers?: Maybe<Array<Maybe<Mother>>>;
  allMothersForHealthCareWorker?: Maybe<Array<Maybe<MotherViewModel>>>;
  allNotifications?: Maybe<Array<Maybe<Notification>>>;
  allPortalClinics?: Maybe<Array<Maybe<Clinic>>>;
  allTeamLeads?: Maybe<Array<Maybe<PortalUsersTlModel>>>;
  allTemplates?: Maybe<Array<Maybe<MessageTemplate>>>;
  allVisitsForInfantIds?: Maybe<Array<Maybe<BasicVisitModel>>>;
  allVisitsForMotherIds?: Maybe<Array<Maybe<BasicVisitModel>>>;
  allWards?: Maybe<Array<Maybe<WardModel>>>;
  availableCaregiversForBreastFeedingClub?: Maybe<Array<Maybe<CaregiverBaseModel>>>;
  backReferralsForInfant?: Maybe<Array<Maybe<VisitBackReferral>>>;
  backReferralsForMother?: Maybe<Array<Maybe<VisitBackReferral>>>;
  breastFeedingClubs?: Maybe<Array<Maybe<BreastFeedingClubModel>>>;
  caregiverClients?: Maybe<CaregiverClients>;
  clinicById?: Maybe<ClinicModel>;
  clinicMeetingForMonth?: Maybe<PortalClinicMeetingModel>;
  clinicPointsData?: Maybe<ClinicReportModel>;
  clinicVisitReportData?: Maybe<ClinicVisitReportModel>;
  clinicsForFilter?: Maybe<Array<Maybe<Clinic>>>;
  completedReferralsForInfant?: Maybe<Array<Maybe<VisitDataStatus>>>;
  completedReferralsForMother?: Maybe<Array<Maybe<VisitDataStatus>>>;
  completedVisitsForVisitId?: Maybe<Array<Maybe<Scalars['String']>>>;
  contentDefinitions?: Maybe<Array<Maybe<ContentDefinitionModel>>>;
  contentDefinitionsExcelTemplateGenerator?: Maybe<FileModel>;
  contentTypes?: Maybe<Array<Maybe<ContentType>>>;
  contentTypesWithLanguages?: Maybe<Array<Maybe<ContentTypeWithLanguages>>>;
  countAuditLogType?: Maybe<Scalars['Int']>;
  countBreastFeedingClub?: Maybe<Scalars['Int']>;
  countBreastFeedingClubClient?: Maybe<Scalars['Int']>;
  countCalendarEvent?: Maybe<Scalars['Int']>;
  countCalendarEventParticipant?: Maybe<Scalars['Int']>;
  countCaregiver?: Maybe<Scalars['Int']>;
  countClinic?: Maybe<Scalars['Int']>;
  countClinicLeague?: Maybe<Scalars['Int']>;
  countClinicMeeting?: Maybe<Scalars['Int']>;
  countClinicMeetingParticipantInField?: Maybe<Scalars['Int']>;
  countClinicMeetingParticipantOptedOut?: Maybe<Scalars['Int']>;
  countClinicTeamLead?: Maybe<Scalars['Int']>;
  countClub?: Maybe<Scalars['Int']>;
  countClubActivityUpload?: Maybe<Scalars['Int']>;
  countClubActivityUploadType?: Maybe<Scalars['Int']>;
  countClubLeader?: Maybe<Scalars['Int']>;
  countClubMeeting?: Maybe<Scalars['Int']>;
  countClubMeetingRegister?: Maybe<Scalars['Int']>;
  countClubMember?: Maybe<Scalars['Int']>;
  countClubPoints?: Maybe<Scalars['Int']>;
  countClubPointsLibrary?: Maybe<Scalars['Int']>;
  countClubSupport?: Maybe<Scalars['Int']>;
  countDistrict?: Maybe<Scalars['Int']>;
  countDocument?: Maybe<Scalars['Int']>;
  countDocumentType?: Maybe<Scalars['Int']>;
  countEducation?: Maybe<Scalars['Int']>;
  countEventRecord?: Maybe<Scalars['Int']>;
  countEventRecordType?: Maybe<Scalars['Int']>;
  countGender?: Maybe<Scalars['Int']>;
  countGrant?: Maybe<Scalars['Int']>;
  countHealthCareWorker?: Maybe<Scalars['Int']>;
  countHealthCareWorkers: Scalars['Int'];
  countHierarchyEntity?: Maybe<Scalars['Int']>;
  countInfant?: Maybe<Scalars['Int']>;
  countLanguage?: Maybe<Scalars['Int']>;
  countLeague?: Maybe<Scalars['Int']>;
  countLeagueType?: Maybe<Scalars['Int']>;
  countMeetingType?: Maybe<Scalars['Int']>;
  countMessageLog?: Maybe<Scalars['Int']>;
  countMessageTemplate?: Maybe<Scalars['Int']>;
  countMother?: Maybe<Scalars['Int']>;
  countNavigation?: Maybe<Scalars['Int']>;
  countPermission?: Maybe<Scalars['Int']>;
  countPointsActivity?: Maybe<Scalars['Int']>;
  countPointsCategory?: Maybe<Scalars['Int']>;
  countPointsClinicSummary?: Maybe<Scalars['Int']>;
  countPointsLibrary?: Maybe<Scalars['Int']>;
  countPointsUserSummary?: Maybe<Scalars['Int']>;
  countProvince?: Maybe<Scalars['Int']>;
  countRace?: Maybe<Scalars['Int']>;
  countReasonForLeaving?: Maybe<Scalars['Int']>;
  countReferralType?: Maybe<Scalars['Int']>;
  countRelation?: Maybe<Scalars['Int']>;
  countShortenUrlEntity?: Maybe<Scalars['Int']>;
  countSiteAddress?: Maybe<Scalars['Int']>;
  countSubDistrict?: Maybe<Scalars['Int']>;
  countSystemSetting?: Maybe<Scalars['Int']>;
  countTeamLead?: Maybe<Scalars['Int']>;
  countTeamLeads: Scalars['Int'];
  countUserConsent?: Maybe<Scalars['Int']>;
  countUserHierarchyEntity?: Maybe<Scalars['Int']>;
  countUserTrainingCourse?: Maybe<Scalars['Int']>;
  countUsers: Scalars['Int'];
  countVisit?: Maybe<Scalars['Int']>;
  countVisitBackReferral?: Maybe<Scalars['Int']>;
  countVisitData?: Maybe<Scalars['Int']>;
  countVisitDataStatus?: Maybe<Scalars['Int']>;
  countVisitDataStatusReferralType?: Maybe<Scalars['Int']>;
  countVisitGrowthDataDay?: Maybe<Scalars['Int']>;
  countVisitGrowthDataHeight?: Maybe<Scalars['Int']>;
  countVisitType?: Maybe<Scalars['Int']>;
  countWorkflowStatus?: Maybe<Scalars['Int']>;
  countWorkflowStatusType?: Maybe<Scalars['Int']>;
  currentUserCompletedTrainingCourses?: Maybe<Array<Maybe<UserTrainingCourse>>>;
  dangerSignTranslations?: Maybe<Array<Maybe<DangerSignTranslation>>>;
  districtsAndStats?: Maybe<Array<Maybe<DistrictStatsModel>>>;
  districtsForProvinceId?: Maybe<Array<Maybe<District>>>;
  documentsForHCW?: Maybe<Array<Maybe<Document>>>;
  eventRecordsForClient?: Maybe<Array<Maybe<EventRecord>>>;
  getMoodleSessionForCurrentUser?: Maybe<Scalars['String']>;
  growthDataForInfant?: Maybe<Array<Maybe<VisitData>>>;
  hasContentTypeBeenTranslated: Scalars['Boolean'];
  healthCareWorkerByUserId?: Maybe<HealthCareWorkerModel>;
  healthCareWorkerPointsTodoItems?: Maybe<Array<Maybe<PointsPointsTodoItemModel>>>;
  healthCareWorkerSummaryForPeriod?: Maybe<HcwSummary>;
  healthCareWorkerTeamStanding?: Maybe<TeamStandingModel>;
  healthCareWorkerTemplateGenerator?: Maybe<FileModel>;
  healthCareWorkersForClinicId?: Maybe<Array<Maybe<HealthCareWorker>>>;
  healthCareWorkersOptedOutOfMonthlyMeeting?: Maybe<Array<Maybe<PortalHealthCareWorkerModel>>>;
  healthPromotion: Array<Maybe<HealthPromotion>>;
  holidaysByMonth?: Maybe<Array<Maybe<Holiday>>>;
  holidaysByYear?: Maybe<Array<Maybe<Holiday>>>;
  infantStatusInfoForIds?: Maybe<Array<Maybe<UserStatusModel>>>;
  infantSummaryByGroup?: Maybe<Array<Maybe<ClientSummary>>>;
  infantSummaryByPriority?: Maybe<Array<Maybe<ClientSummaryByPriority>>>;
  infantVisits?: Maybe<Array<Maybe<BasicVisitModel>>>;
  infographics: Array<Maybe<Infographics>>;
  league?: Maybe<LeagueWithRankingsModel>;
  leagueById?: Maybe<LeagueClinicsModel>;
  leagueSetupDetails?: Maybe<LeagueSetupModel>;
  leagues?: Maybe<Array<Maybe<PortalLeagueModel>>>;
  leaguesForTeamLead?: Maybe<Array<Maybe<PortalLeagueModel>>>;
  moreInformation: Array<Maybe<MoreInformation>>;
  motherStatusInfoForIds?: Maybe<Array<Maybe<UserStatusModel>>>;
  motherSummaryByGroup?: Maybe<Array<Maybe<ClientSummary>>>;
  motherSummaryByPriority?: Maybe<Array<Maybe<ClientSummaryByPriority>>>;
  motherVisits?: Maybe<Array<Maybe<BasicVisitModel>>>;
  natalRecordsForType?: Maybe<Array<Maybe<PortalNatalModel>>>;
  openConsent: Array<Maybe<Consent>>;
  openLanguage: Array<Maybe<Language>>;
  permissionGroups?: Maybe<Array<Maybe<PermissionGroupModel>>>;
  pointsForHealthCareWorker?: Maybe<Array<Maybe<PointsActivityModel>>>;
  pointsLibrary?: Maybe<Array<Maybe<PointsLibrary>>>;
  previousVisitInformationForInfant?: Maybe<Progress_VisitDataStatus>;
  previousVisitInformationForMother?: Maybe<Progress_VisitDataStatus>;
  referrals?: Maybe<Array<Maybe<PortalReferralModel>>>;
  referralsForInfant?: Maybe<Array<Maybe<VisitDataStatus>>>;
  referralsForMother?: Maybe<Array<Maybe<VisitDataStatus>>>;
  referralsForVisitId?: Maybe<Array<Maybe<VisitDataStatus>>>;
  referralsSummary?: Maybe<Array<Maybe<PortalReferralsSummaryModel>>>;
  roleForUser?: Maybe<Scalars['String']>;
  roles?: Maybe<Array<Maybe<ApplicationIdentityRole>>>;
  settings?: Maybe<SettingsType>;
  subDistrictsAndStats?: Maybe<Array<Maybe<SubDistrictStatsModel>>>;
  subDistrictsForDistrictId?: Maybe<Array<Maybe<SubDistrict>>>;
  teamLeadById?: Maybe<PortalUsersTlModel>;
  teamLeadSummary?: Maybe<PortalTeamLeadModel>;
  teamLeadTemplateGenerator?: Maybe<FileModel>;
  tenantContext?: Maybe<TenantModel>;
  userById?: Maybe<ApplicationUser>;
  userByToken?: Maybe<UserByToken>;
  userCalendarEvents?: Maybe<Array<Maybe<CalendarEvent>>>;
  userCountForMessageCriteria: Scalars['Int'];
  users?: Maybe<Array<Maybe<ApplicationUser>>>;
  visitAnswersForInfant?: Maybe<Array<Maybe<VisitData>>>;
  visitAnswersForMother?: Maybe<Array<Maybe<VisitData>>>;
  visitClientSummaryDataForMother?: Maybe<Progress_VisitDataStatus>;
  visitClientSummaryForMother?: Maybe<Array<Maybe<VisitDataSummary>>>;
  visitDataForVisit?: Maybe<Array<Maybe<VisitData>>>;
  visitDataForVisitId?: Maybe<Array<Maybe<VisitData>>>;
  visitVideos: Array<Maybe<VisitVideos>>;
};


export type QueryGetAllAuditLogTypeArgs = {
  order?: InputMaybe<Array<AuditLogTypeSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<AuditLogTypeFilterInput>;
};


export type QueryGetAllBreastFeedingClubArgs = {
  order?: InputMaybe<Array<BreastFeedingClubSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<BreastFeedingClubFilterInput>;
};


export type QueryGetAllBreastFeedingClubClientArgs = {
  order?: InputMaybe<Array<BreastFeedingClubClientSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<BreastFeedingClubClientFilterInput>;
};


export type QueryGetAllCalendarEventArgs = {
  order?: InputMaybe<Array<CalendarEventSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<CalendarEventFilterInput>;
};


export type QueryGetAllCalendarEventParticipantArgs = {
  order?: InputMaybe<Array<CalendarEventParticipantSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<CalendarEventParticipantFilterInput>;
};


export type QueryGetAllCalendarEventTypeArgs = {
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetAllCaregiverArgs = {
  order?: InputMaybe<Array<CaregiverSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<CaregiverFilterInput>;
};


export type QueryGetAllClinicArgs = {
  order?: InputMaybe<Array<ClinicSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ClinicFilterInput>;
};


export type QueryGetAllClinicLeagueArgs = {
  order?: InputMaybe<Array<ClinicLeagueSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ClinicLeagueFilterInput>;
};


export type QueryGetAllClinicMeetingArgs = {
  order?: InputMaybe<Array<ClinicMeetingSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ClinicMeetingFilterInput>;
};


export type QueryGetAllClinicMeetingParticipantInFieldArgs = {
  order?: InputMaybe<Array<ClinicMeetingParticipantInFieldSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ClinicMeetingParticipantInFieldFilterInput>;
};


export type QueryGetAllClinicMeetingParticipantOptedOutArgs = {
  order?: InputMaybe<Array<ClinicMeetingParticipantOptedOutSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ClinicMeetingParticipantOptedOutFilterInput>;
};


export type QueryGetAllClinicTeamLeadArgs = {
  order?: InputMaybe<Array<ClinicTeamLeadSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ClinicTeamLeadFilterInput>;
};


export type QueryGetAllClubArgs = {
  order?: InputMaybe<Array<ClubSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ClubFilterInput>;
};


export type QueryGetAllClubActivityUploadArgs = {
  order?: InputMaybe<Array<ClubActivityUploadSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ClubActivityUploadFilterInput>;
};


export type QueryGetAllClubActivityUploadTypeArgs = {
  order?: InputMaybe<Array<ClubActivityUploadTypeSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ClubActivityUploadTypeFilterInput>;
};


export type QueryGetAllClubLeaderArgs = {
  order?: InputMaybe<Array<ClubLeaderSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ClubLeaderFilterInput>;
};


export type QueryGetAllClubMeetingArgs = {
  order?: InputMaybe<Array<ClubMeetingSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ClubMeetingFilterInput>;
};


export type QueryGetAllClubMeetingRegisterArgs = {
  order?: InputMaybe<Array<ClubMeetingRegisterSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ClubMeetingRegisterFilterInput>;
};


export type QueryGetAllClubMemberArgs = {
  order?: InputMaybe<Array<ClubMemberSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ClubMemberFilterInput>;
};


export type QueryGetAllClubPointsArgs = {
  order?: InputMaybe<Array<ClubPointsSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ClubPointsFilterInput>;
};


export type QueryGetAllClubPointsLibraryArgs = {
  order?: InputMaybe<Array<ClubPointsLibrarySortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ClubPointsLibraryFilterInput>;
};


export type QueryGetAllClubSupportArgs = {
  order?: InputMaybe<Array<ClubSupportSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ClubSupportFilterInput>;
};


export type QueryGetAllConnectArgs = {
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetAllConnectItemArgs = {
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetAllConsentArgs = {
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetAllDangerSignArgs = {
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetAllDistrictArgs = {
  order?: InputMaybe<Array<DistrictSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<DistrictFilterInput>;
};


export type QueryGetAllDocumentArgs = {
  order?: InputMaybe<Array<DocumentSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<DocumentFilterInput>;
};


export type QueryGetAllDocumentTypeArgs = {
  order?: InputMaybe<Array<DocumentTypeSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<DocumentTypeFilterInput>;
};


export type QueryGetAllEducationArgs = {
  order?: InputMaybe<Array<EducationSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<EducationFilterInput>;
};


export type QueryGetAllEventRecordArgs = {
  order?: InputMaybe<Array<EventRecordSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<EventRecordFilterInput>;
};


export type QueryGetAllEventRecordTypeArgs = {
  order?: InputMaybe<Array<EventRecordTypeSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<EventRecordTypeFilterInput>;
};


export type QueryGetAllGenderArgs = {
  order?: InputMaybe<Array<GenderSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<GenderFilterInput>;
};


export type QueryGetAllGrantArgs = {
  order?: InputMaybe<Array<GrantSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<GrantFilterInput>;
};


export type QueryGetAllHealthCareWorkerArgs = {
  order?: InputMaybe<Array<HealthCareWorkerSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<HealthCareWorkerFilterInput>;
};


export type QueryGetAllHealthPromotionArgs = {
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetAllHierarchyEntityArgs = {
  order?: InputMaybe<Array<HierarchyEntitySortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<HierarchyEntityFilterInput>;
};


export type QueryGetAllInfantArgs = {
  order?: InputMaybe<Array<InfantSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<InfantFilterInput>;
};


export type QueryGetAllInfographicsArgs = {
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetAllLanguageArgs = {
  order?: InputMaybe<Array<LanguageSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<LanguageFilterInput>;
};


export type QueryGetAllLeagueArgs = {
  order?: InputMaybe<Array<LeagueSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<LeagueFilterInput>;
};


export type QueryGetAllLeagueTypeArgs = {
  order?: InputMaybe<Array<LeagueTypeSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<LeagueTypeFilterInput>;
};


export type QueryGetAllMeetingTypeArgs = {
  order?: InputMaybe<Array<MeetingTypeSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<MeetingTypeFilterInput>;
};


export type QueryGetAllMessageLogArgs = {
  order?: InputMaybe<Array<MessageLogSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<MessageLogFilterInput>;
};


export type QueryGetAllMessageTemplateArgs = {
  order?: InputMaybe<Array<MessageTemplateSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<MessageTemplateFilterInput>;
};


export type QueryGetAllMoreInformationArgs = {
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetAllMotherArgs = {
  order?: InputMaybe<Array<MotherSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<MotherFilterInput>;
};


export type QueryGetAllNatalArgs = {
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetAllNatalGraphicArgs = {
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetAllNatalHealthArgs = {
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetAllNatalInfoArgs = {
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetAllNatalTypeArgs = {
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetAllNatalVideoArgs = {
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetAllNavigationArgs = {
  order?: InputMaybe<Array<NavigationSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<NavigationFilterInput>;
};


export type QueryGetAllPermissionArgs = {
  order?: InputMaybe<Array<PermissionSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<PermissionFilterInput>;
};


export type QueryGetAllPointsActivityArgs = {
  order?: InputMaybe<Array<PointsActivitySortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<PointsActivityFilterInput>;
};


export type QueryGetAllPointsCategoryArgs = {
  order?: InputMaybe<Array<PointsCategorySortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<PointsCategoryFilterInput>;
};


export type QueryGetAllPointsClinicSummaryArgs = {
  order?: InputMaybe<Array<PointsClinicSummarySortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<PointsClinicSummaryFilterInput>;
};


export type QueryGetAllPointsLibraryArgs = {
  order?: InputMaybe<Array<PointsLibrarySortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<PointsLibraryFilterInput>;
};


export type QueryGetAllPointsUserSummaryArgs = {
  order?: InputMaybe<Array<PointsUserSummarySortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<PointsUserSummaryFilterInput>;
};


export type QueryGetAllProvinceArgs = {
  order?: InputMaybe<Array<ProvinceSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ProvinceFilterInput>;
};


export type QueryGetAllRaceArgs = {
  order?: InputMaybe<Array<RaceSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<RaceFilterInput>;
};


export type QueryGetAllReasonForLeavingArgs = {
  order?: InputMaybe<Array<ReasonForLeavingSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ReasonForLeavingFilterInput>;
};


export type QueryGetAllReferralTypeArgs = {
  order?: InputMaybe<Array<ReferralTypeSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ReferralTypeFilterInput>;
};


export type QueryGetAllRelationArgs = {
  order?: InputMaybe<Array<RelationSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<RelationFilterInput>;
};


export type QueryGetAllShortenUrlEntityArgs = {
  order?: InputMaybe<Array<ShortenUrlEntitySortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ShortenUrlEntityFilterInput>;
};


export type QueryGetAllSiteAddressArgs = {
  order?: InputMaybe<Array<SiteAddressSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<SiteAddressFilterInput>;
};


export type QueryGetAllSubDistrictArgs = {
  order?: InputMaybe<Array<SubDistrictSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<SubDistrictFilterInput>;
};


export type QueryGetAllSystemSettingArgs = {
  order?: InputMaybe<Array<SystemSettingSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<SystemSettingFilterInput>;
};


export type QueryGetAllTeamLeadArgs = {
  order?: InputMaybe<Array<TeamLeadSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<TeamLeadFilterInput>;
};


export type QueryGetAllTopicArgs = {
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetAllUserConsentArgs = {
  order?: InputMaybe<Array<UserConsentSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<UserConsentFilterInput>;
};


export type QueryGetAllUserHierarchyEntityArgs = {
  order?: InputMaybe<Array<UserHierarchyEntitySortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<UserHierarchyEntityFilterInput>;
};


export type QueryGetAllUserTrainingCourseArgs = {
  order?: InputMaybe<Array<UserTrainingCourseSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<UserTrainingCourseFilterInput>;
};


export type QueryGetAllVisitArgs = {
  order?: InputMaybe<Array<VisitSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<VisitFilterInput>;
};


export type QueryGetAllVisitBackReferralArgs = {
  order?: InputMaybe<Array<VisitBackReferralSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<VisitBackReferralFilterInput>;
};


export type QueryGetAllVisitDataArgs = {
  order?: InputMaybe<Array<VisitDataSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<VisitDataFilterInput>;
};


export type QueryGetAllVisitDataStatusArgs = {
  order?: InputMaybe<Array<VisitDataStatusSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<VisitDataStatusFilterInput>;
};


export type QueryGetAllVisitDataStatusReferralTypeArgs = {
  order?: InputMaybe<Array<VisitDataStatusReferralTypeSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<VisitDataStatusReferralTypeFilterInput>;
};


export type QueryGetAllVisitGrowthDataDayArgs = {
  order?: InputMaybe<Array<VisitGrowthDataDaySortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<VisitGrowthDataDayFilterInput>;
};


export type QueryGetAllVisitGrowthDataHeightArgs = {
  order?: InputMaybe<Array<VisitGrowthDataHeightSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<VisitGrowthDataHeightFilterInput>;
};


export type QueryGetAllVisitTypeArgs = {
  order?: InputMaybe<Array<VisitTypeSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<VisitTypeFilterInput>;
};


export type QueryGetAllVisitVideosArgs = {
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetAllWorkflowStatusArgs = {
  order?: InputMaybe<Array<WorkflowStatusSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<WorkflowStatusFilterInput>;
};


export type QueryGetAllWorkflowStatusTypeArgs = {
  order?: InputMaybe<Array<WorkflowStatusTypeSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<WorkflowStatusTypeFilterInput>;
};


export type QueryGetAuditLogTypeByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<AuditLogTypeFilterInput>;
};


export type QueryGetBreastFeedingClubByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<BreastFeedingClubFilterInput>;
};


export type QueryGetBreastFeedingClubClientByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<BreastFeedingClubClientFilterInput>;
};


export type QueryGetCalendarEventByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<CalendarEventFilterInput>;
};


export type QueryGetCalendarEventParticipantByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<CalendarEventParticipantFilterInput>;
};


export type QueryGetCalendarEventTypeByIdArgs = {
  id?: InputMaybe<Scalars['Int']>;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetCaregiverByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<CaregiverFilterInput>;
};


export type QueryGetClinicByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<ClinicFilterInput>;
};


export type QueryGetClinicLeagueByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<ClinicLeagueFilterInput>;
};


export type QueryGetClinicMeetingByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<ClinicMeetingFilterInput>;
};


export type QueryGetClinicMeetingParticipantInFieldByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<ClinicMeetingParticipantInFieldFilterInput>;
};


export type QueryGetClinicMeetingParticipantOptedOutByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<ClinicMeetingParticipantOptedOutFilterInput>;
};


export type QueryGetClinicTeamLeadByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<ClinicTeamLeadFilterInput>;
};


export type QueryGetClubActivityUploadByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<ClubActivityUploadFilterInput>;
};


export type QueryGetClubActivityUploadTypeByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<ClubActivityUploadTypeFilterInput>;
};


export type QueryGetClubByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<ClubFilterInput>;
};


export type QueryGetClubLeaderByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<ClubLeaderFilterInput>;
};


export type QueryGetClubMeetingByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<ClubMeetingFilterInput>;
};


export type QueryGetClubMeetingRegisterByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<ClubMeetingRegisterFilterInput>;
};


export type QueryGetClubMemberByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<ClubMemberFilterInput>;
};


export type QueryGetClubPointsByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<ClubPointsFilterInput>;
};


export type QueryGetClubPointsLibraryByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<ClubPointsLibraryFilterInput>;
};


export type QueryGetClubSupportByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<ClubSupportFilterInput>;
};


export type QueryGetConnectByIdArgs = {
  id?: InputMaybe<Scalars['Int']>;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetConnectItemByIdArgs = {
  id?: InputMaybe<Scalars['Int']>;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetConsentByIdArgs = {
  id?: InputMaybe<Scalars['Int']>;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetDangerSignByIdArgs = {
  id?: InputMaybe<Scalars['Int']>;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetDistrictByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<DistrictFilterInput>;
};


export type QueryGetDocumentByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<DocumentFilterInput>;
};


export type QueryGetDocumentTypeByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<DocumentTypeFilterInput>;
};


export type QueryGetEducationByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<EducationFilterInput>;
};


export type QueryGetEventRecordByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<EventRecordFilterInput>;
};


export type QueryGetEventRecordTypeByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<EventRecordTypeFilterInput>;
};


export type QueryGetGenderByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<GenderFilterInput>;
};


export type QueryGetGrantByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<GrantFilterInput>;
};


export type QueryGetHealthCareWorkerByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<HealthCareWorkerFilterInput>;
};


export type QueryGetHealthPromotionByIdArgs = {
  id?: InputMaybe<Scalars['Int']>;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetHierarchyEntityByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<HierarchyEntityFilterInput>;
};


export type QueryGetInfantByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<InfantFilterInput>;
};


export type QueryGetInfographicsByIdArgs = {
  id?: InputMaybe<Scalars['Int']>;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetLanguageByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<LanguageFilterInput>;
};


export type QueryGetLeagueByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<LeagueFilterInput>;
};


export type QueryGetLeagueTypeByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<LeagueTypeFilterInput>;
};


export type QueryGetMeetingTypeByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<MeetingTypeFilterInput>;
};


export type QueryGetMessageLogByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<MessageLogFilterInput>;
};


export type QueryGetMessageTemplateByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<MessageTemplateFilterInput>;
};


export type QueryGetMoreInformationByIdArgs = {
  id?: InputMaybe<Scalars['Int']>;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetMotherByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<MotherFilterInput>;
};


export type QueryGetNatalByIdArgs = {
  id?: InputMaybe<Scalars['Int']>;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetNatalGraphicByIdArgs = {
  id?: InputMaybe<Scalars['Int']>;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetNatalHealthByIdArgs = {
  id?: InputMaybe<Scalars['Int']>;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetNatalInfoByIdArgs = {
  id?: InputMaybe<Scalars['Int']>;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetNatalTypeByIdArgs = {
  id?: InputMaybe<Scalars['Int']>;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetNatalVideoByIdArgs = {
  id?: InputMaybe<Scalars['Int']>;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetNavigationByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<NavigationFilterInput>;
};


export type QueryGetPermissionByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<PermissionFilterInput>;
};


export type QueryGetPointsActivityByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<PointsActivityFilterInput>;
};


export type QueryGetPointsCategoryByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<PointsCategoryFilterInput>;
};


export type QueryGetPointsClinicSummaryByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<PointsClinicSummaryFilterInput>;
};


export type QueryGetPointsLibraryByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<PointsLibraryFilterInput>;
};


export type QueryGetPointsUserSummaryByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<PointsUserSummaryFilterInput>;
};


export type QueryGetProvinceByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<ProvinceFilterInput>;
};


export type QueryGetRaceByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<RaceFilterInput>;
};


export type QueryGetReasonForLeavingByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<ReasonForLeavingFilterInput>;
};


export type QueryGetReferralTypeByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<ReferralTypeFilterInput>;
};


export type QueryGetRelationByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<RelationFilterInput>;
};


export type QueryGetShortenUrlEntityByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<ShortenUrlEntityFilterInput>;
};


export type QueryGetSiteAddressByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<SiteAddressFilterInput>;
};


export type QueryGetSubDistrictByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<SubDistrictFilterInput>;
};


export type QueryGetSystemSettingByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<SystemSettingFilterInput>;
};


export type QueryGetTeamLeadByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<TeamLeadFilterInput>;
};


export type QueryGetTopicByIdArgs = {
  id?: InputMaybe<Scalars['Int']>;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetUserConsentByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<UserConsentFilterInput>;
};


export type QueryGetUserHierarchyEntityByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<UserHierarchyEntityFilterInput>;
};


export type QueryGetUserTrainingCourseByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<UserTrainingCourseFilterInput>;
};


export type QueryGetVisitBackReferralByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<VisitBackReferralFilterInput>;
};


export type QueryGetVisitByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<VisitFilterInput>;
};


export type QueryGetVisitDataByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<VisitDataFilterInput>;
};


export type QueryGetVisitDataStatusByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<VisitDataStatusFilterInput>;
};


export type QueryGetVisitDataStatusReferralTypeByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<VisitDataStatusReferralTypeFilterInput>;
};


export type QueryGetVisitGrowthDataDayByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<VisitGrowthDataDayFilterInput>;
};


export type QueryGetVisitGrowthDataHeightByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<VisitGrowthDataHeightFilterInput>;
};


export type QueryGetVisitTypeByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<VisitTypeFilterInput>;
};


export type QueryGetVisitVideosByIdArgs = {
  id?: InputMaybe<Scalars['Int']>;
  locale?: InputMaybe<Scalars['String']>;
  localeId?: InputMaybe<Scalars['String']>;
};


export type QueryGetWorkflowStatusByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<WorkflowStatusFilterInput>;
};


export type QueryGetWorkflowStatusTypeByIdArgs = {
  id?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<WorkflowStatusTypeFilterInput>;
};


export type QueryAllCaregiversForHcwArgs = {
  pageNumber?: Scalars['Int'];
  recordsPerPage?: Scalars['Int'];
};


export type QueryAllClientRecordsArgs = {
  order?: InputMaybe<Array<DocumentSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  search?: InputMaybe<Scalars['String']>;
  showOnlyStatus?: InputMaybe<Array<InputMaybe<Scalars['String']>>>;
  showOnlyTypes?: InputMaybe<Array<InputMaybe<Scalars['String']>>>;
};


export type QueryAllContentLanguagesArgs = {
  contentType?: InputMaybe<Scalars['String']>;
};


export type QueryAllDocumentArgs = {
  order?: InputMaybe<Array<DocumentSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  search?: InputMaybe<Scalars['String']>;
  showOnlyTypes?: InputMaybe<Array<InputMaybe<Scalars['String']>>>;
  userId?: InputMaybe<Scalars['String']>;
};


export type QueryAllEventRecordTypesForTypeArgs = {
  type?: InputMaybe<Scalars['String']>;
};


export type QueryAllHealthCareWorkersArgs = {
  clinicSearch?: InputMaybe<Array<InputMaybe<Scalars['String']>>>;
  connectUsageSearch?: InputMaybe<Array<InputMaybe<Scalars['String']>>>;
  order?: InputMaybe<Array<PortalUsersHcwModelSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  provinceSearch?: InputMaybe<Array<Scalars['UUID']>>;
  search?: InputMaybe<Scalars['String']>;
  subDistrictSearch?: InputMaybe<Array<Scalars['UUID']>>;
  visitSearch?: InputMaybe<Array<InputMaybe<Scalars['String']>>>;
  where?: InputMaybe<PortalUsersHcwModelFilterInput>;
};


export type QueryAllInfantsForHealthCareWorkerArgs = {
  visitType?: InputMaybe<Scalars['String']>;
};


export type QueryAllMessageLogsForAdminArgs = {
  endDate?: InputMaybe<Scalars['DateTime']>;
  roleIds?: InputMaybe<Array<InputMaybe<Scalars['String']>>>;
  startDate?: InputMaybe<Scalars['DateTime']>;
  status?: InputMaybe<Scalars['String']>;
  userId?: InputMaybe<Scalars['String']>;
};


export type QueryAllMessageLogsForTeamLeadArgs = {
  userId: Scalars['UUID'];
};


export type QueryAllMothersForHealthCareWorkerArgs = {
  visitType?: InputMaybe<Scalars['String']>;
};


export type QueryAllNotificationsArgs = {
  inApp?: Scalars['Boolean'];
  order?: InputMaybe<Array<NotificationSortInput>>;
  protocol?: InputMaybe<Scalars['String']>;
  userId?: InputMaybe<Scalars['String']>;
};


export type QueryAllPortalClinicsArgs = {
  provinceIds?: InputMaybe<Array<Scalars['UUID']>>;
  subDistrictIds?: InputMaybe<Array<Scalars['UUID']>>;
};


export type QueryAllTeamLeadsArgs = {
  clinicSearch?: InputMaybe<Array<InputMaybe<Scalars['String']>>>;
  connectUsageSearch?: InputMaybe<Array<InputMaybe<Scalars['String']>>>;
  order?: InputMaybe<Array<PortalUsersTlModelSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  provinceSearch?: InputMaybe<Array<InputMaybe<Scalars['String']>>>;
  search?: InputMaybe<Scalars['String']>;
  subDistrictSearch?: InputMaybe<Array<InputMaybe<Scalars['String']>>>;
  visitSearch?: InputMaybe<Array<InputMaybe<Scalars['String']>>>;
  where?: InputMaybe<PortalUsersTlModelFilterInput>;
};


export type QueryAllTemplatesArgs = {
  templateId?: InputMaybe<Scalars['String']>;
};


export type QueryAllVisitsForInfantIdsArgs = {
  infantUserIds?: InputMaybe<Array<Scalars['UUID']>>;
};


export type QueryAllVisitsForMotherIdsArgs = {
  motherUserIds?: InputMaybe<Array<Scalars['UUID']>>;
};


export type QueryAvailableCaregiversForBreastFeedingClubArgs = {
  clinicId: Scalars['UUID'];
};


export type QueryBackReferralsForInfantArgs = {
  backReferralCompleted: Scalars['Boolean'];
  id?: InputMaybe<Scalars['String']>;
  referralCompleted: Scalars['Boolean'];
};


export type QueryBackReferralsForMotherArgs = {
  backReferralCompleted: Scalars['Boolean'];
  id?: InputMaybe<Scalars['String']>;
  referralCompleted: Scalars['Boolean'];
};


export type QueryBreastFeedingClubsArgs = {
  clinicId: Scalars['UUID'];
};


export type QueryCaregiverClientsArgs = {
  caregiverId?: InputMaybe<Scalars['String']>;
};


export type QueryClinicByIdArgs = {
  clinicId: Scalars['UUID'];
};


export type QueryClinicMeetingForMonthArgs = {
  clinicId: Scalars['UUID'];
};


export type QueryClinicPointsDataArgs = {
  clinicId: Scalars['UUID'];
};


export type QueryClinicVisitReportDataArgs = {
  clinicId: Scalars['UUID'];
  endDate: Scalars['DateTime'];
  startDate: Scalars['DateTime'];
};


export type QueryClinicsForFilterArgs = {
  districtIds?: InputMaybe<Array<Scalars['UUID']>>;
  provinceIds?: InputMaybe<Array<Scalars['UUID']>>;
  subDistrictIds?: InputMaybe<Array<Scalars['UUID']>>;
};


export type QueryCompletedReferralsForInfantArgs = {
  id?: InputMaybe<Scalars['String']>;
  visitId?: InputMaybe<Scalars['String']>;
};


export type QueryCompletedReferralsForMotherArgs = {
  id?: InputMaybe<Scalars['String']>;
  visitId?: InputMaybe<Scalars['String']>;
};


export type QueryCompletedVisitsForVisitIdArgs = {
  visitId?: InputMaybe<Scalars['String']>;
};


export type QueryContentDefinitionsExcelTemplateGeneratorArgs = {
  contentTypeId: Scalars['Int'];
};


export type QueryContentTypesArgs = {
  includeLanguages?: InputMaybe<Scalars['Boolean']>;
  isVisiblePortal?: InputMaybe<Scalars['Boolean']>;
  order?: InputMaybe<Array<ContentTypeSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  search?: InputMaybe<Scalars['String']>;
  searchInContent?: InputMaybe<Scalars['Boolean']>;
  showOnlyTypesWithIds?: InputMaybe<Array<Scalars['Int']>>;
  showOnlyTypesWithName?: InputMaybe<Array<InputMaybe<Scalars['String']>>>;
};


export type QueryContentTypesWithLanguagesArgs = {
  isVisiblePortal?: InputMaybe<Scalars['Boolean']>;
  order?: InputMaybe<Array<ContentTypeWithLanguagesSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  search?: InputMaybe<Scalars['String']>;
  searchInContent?: InputMaybe<Scalars['Boolean']>;
  showOnlyTypesWithIds?: InputMaybe<Array<Scalars['Int']>>;
  showOnlyTypesWithName?: InputMaybe<Array<InputMaybe<Scalars['String']>>>;
};


export type QueryCountAuditLogTypeArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountBreastFeedingClubArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountBreastFeedingClubClientArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountCalendarEventArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountCalendarEventParticipantArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountCaregiverArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountClinicArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountClinicLeagueArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountClinicMeetingArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountClinicMeetingParticipantInFieldArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountClinicMeetingParticipantOptedOutArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountClinicTeamLeadArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountClubArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountClubActivityUploadArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountClubActivityUploadTypeArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountClubLeaderArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountClubMeetingArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountClubMeetingRegisterArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountClubMemberArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountClubPointsArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountClubPointsLibraryArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountClubSupportArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountDistrictArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountDocumentArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountDocumentTypeArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountEducationArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountEventRecordArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountEventRecordTypeArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountGenderArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountGrantArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountHealthCareWorkerArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountHealthCareWorkersArgs = {
  clinicSearch?: InputMaybe<Scalars['String']>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  provinceSearch?: InputMaybe<Scalars['String']>;
  search?: InputMaybe<Scalars['String']>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountHierarchyEntityArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountInfantArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountLanguageArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountLeagueArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountLeagueTypeArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountMeetingTypeArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountMessageLogArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountMessageTemplateArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountMotherArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountNavigationArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountPermissionArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountPointsActivityArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountPointsCategoryArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountPointsClinicSummaryArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountPointsLibraryArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountPointsUserSummaryArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountProvinceArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountRaceArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountReasonForLeavingArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountReferralTypeArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountRelationArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountShortenUrlEntityArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountSiteAddressArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountSubDistrictArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountSystemSettingArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountTeamLeadArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountTeamLeadsArgs = {
  clinicSearch?: InputMaybe<Scalars['String']>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  provinceSearch?: InputMaybe<Scalars['String']>;
  search?: InputMaybe<Scalars['String']>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountUserConsentArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountUserHierarchyEntityArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountUserTrainingCourseArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountUsersArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  search?: InputMaybe<Scalars['String']>;
};


export type QueryCountVisitArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountVisitBackReferralArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountVisitDataArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountVisitDataStatusArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountVisitDataStatusReferralTypeArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountVisitGrowthDataDayArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountVisitGrowthDataHeightArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountVisitTypeArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountWorkflowStatusArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryCountWorkflowStatusTypeArgs = {
  pagingInput?: InputMaybe<PagedQueryInput>;
  where?: InputMaybe<ComparableInt32OperationFilterInput>;
};


export type QueryDangerSignTranslationsArgs = {
  section?: InputMaybe<Scalars['String']>;
  toTranslate?: InputMaybe<Scalars['String']>;
};


export type QueryDistrictsForProvinceIdArgs = {
  provinceIds?: InputMaybe<Array<Scalars['UUID']>>;
};


export type QueryDocumentsForHcwArgs = {
  latestDocDate?: InputMaybe<Scalars['DateTime']>;
};


export type QueryEventRecordsForClientArgs = {
  clientId: Scalars['UUID'];
};


export type QueryGrowthDataForInfantArgs = {
  id?: InputMaybe<Scalars['String']>;
};


export type QueryHasContentTypeBeenTranslatedArgs = {
  id: Scalars['Int'];
  localeId: Scalars['UUID'];
};


export type QueryHealthCareWorkerByUserIdArgs = {
  userId?: InputMaybe<Scalars['UUID']>;
};


export type QueryHealthCareWorkerSummaryForPeriodArgs = {
  endDate?: InputMaybe<Scalars['DateTime']>;
  healthCareWorkerId?: InputMaybe<Scalars['String']>;
  startDate?: InputMaybe<Scalars['DateTime']>;
  userId?: InputMaybe<Scalars['String']>;
};


export type QueryHealthCareWorkersForClinicIdArgs = {
  clinicId: Scalars['UUID'];
};


export type QueryHealthCareWorkersOptedOutOfMonthlyMeetingArgs = {
  month: Scalars['Int'];
  order?: InputMaybe<Array<PortalHealthCareWorkerModelSortInput>>;
  where?: InputMaybe<PortalHealthCareWorkerModelFilterInput>;
  year: Scalars['Int'];
};


export type QueryHealthPromotionArgs = {
  locale?: InputMaybe<Scalars['String']>;
  section?: InputMaybe<Scalars['String']>;
  title?: InputMaybe<Scalars['String']>;
};


export type QueryHolidaysByMonthArgs = {
  endMonth: Scalars['DateTime'];
  startMonth: Scalars['DateTime'];
};


export type QueryHolidaysByYearArgs = {
  year: Scalars['Int'];
};


export type QueryInfantStatusInfoForIdsArgs = {
  infantUserIds?: InputMaybe<Array<Scalars['UUID']>>;
};


export type QueryInfantSummaryByGroupArgs = {
  visitId?: InputMaybe<Scalars['String']>;
};


export type QueryInfantSummaryByPriorityArgs = {
  visitId?: InputMaybe<Scalars['String']>;
};


export type QueryInfantVisitsArgs = {
  id?: InputMaybe<Scalars['String']>;
};


export type QueryInfographicsArgs = {
  locale?: InputMaybe<Scalars['String']>;
  section?: InputMaybe<Scalars['String']>;
};


export type QueryLeagueArgs = {
  endDate: Scalars['DateTime'];
  leagueId: Scalars['UUID'];
  startDate: Scalars['DateTime'];
};


export type QueryLeagueByIdArgs = {
  leagueId: Scalars['UUID'];
};


export type QueryLeaguesArgs = {
  districtId?: InputMaybe<Scalars['UUID']>;
  endDate?: InputMaybe<Scalars['DateTime']>;
  order?: InputMaybe<Array<PortalLeagueModelSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  searchString?: InputMaybe<Scalars['String']>;
  startDate?: InputMaybe<Scalars['DateTime']>;
  where?: InputMaybe<PortalLeagueModelFilterInput>;
};


export type QueryLeaguesForTeamLeadArgs = {
  teamLeadUserId: Scalars['UUID'];
};


export type QueryMoreInformationArgs = {
  locale?: InputMaybe<Scalars['String']>;
  section?: InputMaybe<Scalars['String']>;
};


export type QueryMotherStatusInfoForIdsArgs = {
  motherUserIds?: InputMaybe<Array<Scalars['UUID']>>;
};


export type QueryMotherSummaryByGroupArgs = {
  visitId?: InputMaybe<Scalars['String']>;
};


export type QueryMotherSummaryByPriorityArgs = {
  visitId?: InputMaybe<Scalars['String']>;
};


export type QueryMotherVisitsArgs = {
  id?: InputMaybe<Scalars['String']>;
};


export type QueryNatalRecordsForTypeArgs = {
  contentTypeId: Scalars['Int'];
  localeId: Scalars['UUID'];
  natalType?: InputMaybe<Scalars['String']>;
};


export type QueryOpenConsentArgs = {
  locale?: InputMaybe<Scalars['String']>;
  type?: InputMaybe<Scalars['String']>;
};


export type QueryPointsForHealthCareWorkerArgs = {
  endDate?: InputMaybe<Scalars['DateTime']>;
  startDate: Scalars['DateTime'];
};


export type QueryPreviousVisitInformationForInfantArgs = {
  visitId?: InputMaybe<Scalars['String']>;
};


export type QueryPreviousVisitInformationForMotherArgs = {
  visitId?: InputMaybe<Scalars['String']>;
};


export type QueryReferralsArgs = {
  clinicIds?: InputMaybe<Array<Scalars['UUID']>>;
  endDate: Scalars['DateTime'];
  order?: InputMaybe<Array<PortalReferralModelSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  startDate: Scalars['DateTime'];
  typeId?: InputMaybe<Scalars['UUID']>;
  where?: InputMaybe<PortalReferralModelFilterInput>;
};


export type QueryReferralsForInfantArgs = {
  id?: InputMaybe<Scalars['String']>;
  visitId?: InputMaybe<Scalars['String']>;
};


export type QueryReferralsForMotherArgs = {
  id?: InputMaybe<Scalars['String']>;
  visitId?: InputMaybe<Scalars['String']>;
};


export type QueryReferralsForVisitIdArgs = {
  visitId?: InputMaybe<Scalars['String']>;
};


export type QueryReferralsSummaryArgs = {
  clinicIds?: InputMaybe<Array<Scalars['UUID']>>;
  endDate: Scalars['DateTime'];
  order?: InputMaybe<Array<PortalReferralsSummaryModelSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  startDate: Scalars['DateTime'];
  where?: InputMaybe<PortalReferralsSummaryModelFilterInput>;
};


export type QueryRoleForUserArgs = {
  userId?: InputMaybe<Scalars['String']>;
};


export type QuerySubDistrictsAndStatsArgs = {
  provinceIds?: InputMaybe<Array<Scalars['UUID']>>;
};


export type QuerySubDistrictsForDistrictIdArgs = {
  districtIds?: InputMaybe<Array<Scalars['UUID']>>;
  provinceIds?: InputMaybe<Array<Scalars['UUID']>>;
};


export type QueryTeamLeadByIdArgs = {
  teamLeadUserId: Scalars['UUID'];
};


export type QueryTeamLeadSummaryArgs = {
  teamLeadId: Scalars['UUID'];
};


export type QueryUserByIdArgs = {
  userId?: InputMaybe<Scalars['String']>;
};


export type QueryUserByTokenArgs = {
  token?: InputMaybe<Scalars['String']>;
};


export type QueryUserCalendarEventsArgs = {
  start?: InputMaybe<Scalars['DateTime']>;
};


export type QueryUserCountForMessageCriteriaArgs = {
  districtId?: InputMaybe<Scalars['String']>;
  provinceId?: InputMaybe<Scalars['String']>;
  roleIds?: InputMaybe<Array<InputMaybe<Scalars['String']>>>;
  wardName?: InputMaybe<Scalars['String']>;
};


export type QueryUsersArgs = {
  order?: InputMaybe<Array<ApplicationUserSortInput>>;
  pagingInput?: InputMaybe<PagedQueryInput>;
  search?: InputMaybe<Scalars['String']>;
};


export type QueryVisitAnswersForInfantArgs = {
  visitId?: InputMaybe<Scalars['String']>;
  visitName?: InputMaybe<Scalars['String']>;
  visitSection?: InputMaybe<Scalars['String']>;
};


export type QueryVisitAnswersForMotherArgs = {
  visitId?: InputMaybe<Scalars['String']>;
  visitName?: InputMaybe<Scalars['String']>;
  visitSection?: InputMaybe<Scalars['String']>;
};


export type QueryVisitClientSummaryDataForMotherArgs = {
  id?: InputMaybe<Scalars['String']>;
};


export type QueryVisitClientSummaryForMotherArgs = {
  id?: InputMaybe<Scalars['String']>;
};


export type QueryVisitDataForVisitArgs = {
  visitId?: InputMaybe<Scalars['String']>;
};


export type QueryVisitDataForVisitIdArgs = {
  visitId?: InputMaybe<Scalars['String']>;
};


export type QueryVisitVideosArgs = {
  locale?: InputMaybe<Scalars['String']>;
  section?: InputMaybe<Scalars['String']>;
  title?: InputMaybe<Scalars['String']>;
};

export type Race = {
  __typename?: 'Race';
  description?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type RaceFilterInput = {
  and?: InputMaybe<Array<RaceFilterInput>>;
  description?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<RaceFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type RaceInput = {
  Description?: InputMaybe<Scalars['String']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type RaceSortInput = {
  description?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type ReasonForLeaving = {
  __typename?: 'ReasonForLeaving';
  description?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type ReasonForLeavingFilterInput = {
  and?: InputMaybe<Array<ReasonForLeavingFilterInput>>;
  description?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<ReasonForLeavingFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type ReasonForLeavingInput = {
  Description?: InputMaybe<Scalars['String']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type ReasonForLeavingSortInput = {
  description?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type ReferralType = {
  __typename?: 'ReferralType';
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  name?: Maybe<Scalars['String']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
  visitDataStatus?: Maybe<Array<Maybe<VisitDataStatusReferralType>>>;
};

export type ReferralTypeFilterInput = {
  and?: InputMaybe<Array<ReferralTypeFilterInput>>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  name?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<ReferralTypeFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  visitDataStatus?: InputMaybe<ListFilterInputTypeOfVisitDataStatusReferralTypeFilterInput>;
};

export type ReferralTypeInput = {
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  Name?: InputMaybe<Scalars['String']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
  VisitDataStatus?: InputMaybe<Array<InputMaybe<VisitDataStatusReferralTypeInput>>>;
};

export type ReferralTypeSortInput = {
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  name?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type RelatedEntity = {
  __typename?: 'RelatedEntity';
  entityType?: Maybe<Scalars['String']>;
  relatedToEntityId: Scalars['UUID'];
};

export type Relation = {
  __typename?: 'Relation';
  description?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type RelationFilterInput = {
  and?: InputMaybe<Array<RelationFilterInput>>;
  description?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<RelationFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type RelationInput = {
  Description?: InputMaybe<Scalars['String']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type RelationSortInput = {
  description?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type Setting_AbsenteeCutoffDelay = {
  __typename?: 'Setting_AbsenteeCutoffDelay';
  AbsenteeCutoffDelay: Scalars['String'];
};

export type Setting_Azure = {
  __typename?: 'Setting_Azure';
  BlobStorageConnection: Scalars['String'];
};

export type Setting_BulkSms = {
  __typename?: 'Setting_BulkSms';
  BaseUrl: Scalars['String'];
  BasicAuthToken: Scalars['String'];
  Name: Scalars['String'];
  TokenId: Scalars['String'];
  TokenSecret: Scalars['String'];
};

export type Setting_Children = {
  __typename?: 'Setting_Children';
  ChildExpiryTime: Scalars['String'];
  ChildInitialObservationPeriod: Scalars['String'];
};

export type Setting_Dashboards = {
  __typename?: 'Setting_Dashboards';
  TeamLead: Scalars['String'];
};

export type Setting_Google = {
  __typename?: 'Setting_Google';
  DashboardGoogleReport: Scalars['String'];
  GoogleAnalyticsTag: Scalars['String'];
  GoogleTagManager: Scalars['String'];
};

export type Setting_Grafana = {
  __typename?: 'Setting_Grafana';
  GeneralDashboard: Scalars['String'];
};

export type Setting_IntegrationDelay = {
  __typename?: 'Setting_IntegrationDelay';
  IntegrationDelay: Scalars['String'];
};

export type Setting_InvitationCutoffDelay = {
  __typename?: 'Setting_InvitationCutoffDelay';
  InvitationCutoffDelay: Scalars['String'];
};

export type Setting_Invitations = {
  __typename?: 'Setting_Invitations';
  AdminSignup: Scalars['String'];
  Signup: Scalars['String'];
  TeamLeadSignup: Scalars['String'];
};

export type Setting_Jwts = {
  __typename?: 'Setting_Jwts';
  LongJwtLifespan: Scalars['String'];
  ShortJwtLifespan: Scalars['String'];
};

export type Setting_RapidApi = {
  __typename?: 'Setting_RapidApi';
  BaseUrl: Scalars['String'];
  Host: Scalars['String'];
  Key: Scalars['String'];
  Name: Scalars['String'];
};

export type Setting_Reporting = {
  __typename?: 'Setting_Reporting';
  ChildProgressReportMonths: Scalars['String'];
};

export type Setting_SmsPortal = {
  __typename?: 'Setting_SMSPortal';
  ApiKey: Scalars['String'];
  ApiSecret: Scalars['String'];
  BaseUrl: Scalars['String'];
};

export type Setting_Security = {
  __typename?: 'Setting_Security';
  ForgotPassword: Scalars['String'];
  ForgotPasswordPortal: Scalars['String'];
  Login: Scalars['String'];
};

export type Setting_Sms = {
  __typename?: 'Setting_Sms';
  Provider: Scalars['String'];
};

export type Setting_Smtp = {
  __typename?: 'Setting_Smtp';
  FromEmail: Scalars['String'];
  FromEmailDisplayName: Scalars['String'];
  Password: Scalars['String'];
  RetryCount: Scalars['String'];
  RetryWaitMiliseconds: Scalars['String'];
  SmtpServerAddress: Scalars['String'];
  SmtpServerPort: Scalars['String'];
  SmtpServerSecondaryAddress: Scalars['String'];
  SmtpServerSecondaryPort: Scalars['String'];
  SmtpServerUseTLS: Scalars['String'];
  Username: Scalars['String'];
};

export type Setting_SyncDelay = {
  __typename?: 'Setting_SyncDelay';
  SyncDelay: Scalars['String'];
};

export type Setting_Tokens = {
  __typename?: 'Setting_Tokens';
  InvitationLinkExpiry: Scalars['String'];
  OpenAccessInvitationExpiry: Scalars['String'];
};

export type Setting_UrlShortner = {
  __typename?: 'Setting_UrlShortner';
  RedirectUrl: Scalars['String'];
};

export type SettingsType = {
  __typename?: 'SettingsType';
  AbsenteeCutoffDelay: Setting_AbsenteeCutoffDelay;
  Azure: Setting_Azure;
  BulkSms: Setting_BulkSms;
  Children: Setting_Children;
  Dashboards: Setting_Dashboards;
  Google: Setting_Google;
  Grafana: Setting_Grafana;
  IntegrationDelay: Setting_IntegrationDelay;
  InvitationCutoffDelay: Setting_InvitationCutoffDelay;
  Invitations: Setting_Invitations;
  Jwts: Setting_Jwts;
  RapidApi: Setting_RapidApi;
  Reporting: Setting_Reporting;
  SMSPortal: Setting_SmsPortal;
  Security: Setting_Security;
  Sms: Setting_Sms;
  Smtp: Setting_Smtp;
  SyncDelay: Setting_SyncDelay;
  Tokens: Setting_Tokens;
  UrlShortner: Setting_UrlShortner;
};

export type ShortenUrlEntity = {
  __typename?: 'ShortenUrlEntity';
  clicked: Scalars['Int'];
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  messageType?: Maybe<Scalars['String']>;
  uRL?: Maybe<Scalars['String']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
  userId?: Maybe<Scalars['UUID']>;
};

export type ShortenUrlEntityFilterInput = {
  and?: InputMaybe<Array<ShortenUrlEntityFilterInput>>;
  clicked?: InputMaybe<ComparableInt32OperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  messageType?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<ShortenUrlEntityFilterInput>>;
  uRL?: InputMaybe<StringOperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  userId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
};

export type ShortenUrlEntityInput = {
  Clicked: Scalars['Int'];
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  MessageType?: InputMaybe<Scalars['String']>;
  URL?: InputMaybe<Scalars['String']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
  UserId?: InputMaybe<Scalars['UUID']>;
};

export type ShortenUrlEntitySortInput = {
  clicked?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  messageType?: InputMaybe<SortEnumType>;
  uRL?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
  userId?: InputMaybe<SortEnumType>;
};

export type SimpleClinicModel = {
  __typename?: 'SimpleClinicModel';
  id: Scalars['UUID'];
  name?: Maybe<Scalars['String']>;
  subDistrictName?: Maybe<Scalars['String']>;
  teamLeads?: Maybe<Array<Maybe<BaseTeamLeadModel>>>;
};

export type SiteAddress = {
  __typename?: 'SiteAddress';
  addressLine1?: Maybe<Scalars['String']>;
  addressLine2?: Maybe<Scalars['String']>;
  addressLine3?: Maybe<Scalars['String']>;
  area?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  latitude?: Maybe<Scalars['String']>;
  longitude?: Maybe<Scalars['String']>;
  municipality?: Maybe<Scalars['String']>;
  name?: Maybe<Scalars['String']>;
  postalCode?: Maybe<Scalars['String']>;
  province?: Maybe<Province>;
  provinceId?: Maybe<Scalars['UUID']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
  ward?: Maybe<Scalars['String']>;
};

export type SiteAddressFilterInput = {
  addressLine1?: InputMaybe<StringOperationFilterInput>;
  addressLine2?: InputMaybe<StringOperationFilterInput>;
  addressLine3?: InputMaybe<StringOperationFilterInput>;
  and?: InputMaybe<Array<SiteAddressFilterInput>>;
  area?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  latitude?: InputMaybe<StringOperationFilterInput>;
  longitude?: InputMaybe<StringOperationFilterInput>;
  municipality?: InputMaybe<StringOperationFilterInput>;
  name?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<SiteAddressFilterInput>>;
  postalCode?: InputMaybe<StringOperationFilterInput>;
  province?: InputMaybe<ProvinceFilterInput>;
  provinceId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  ward?: InputMaybe<StringOperationFilterInput>;
};

export type SiteAddressInput = {
  AddressLine1?: InputMaybe<Scalars['String']>;
  AddressLine2?: InputMaybe<Scalars['String']>;
  AddressLine3?: InputMaybe<Scalars['String']>;
  Area?: InputMaybe<Scalars['String']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  Latitude?: InputMaybe<Scalars['String']>;
  Longitude?: InputMaybe<Scalars['String']>;
  Municipality?: InputMaybe<Scalars['String']>;
  Name?: InputMaybe<Scalars['String']>;
  PostalCode?: InputMaybe<Scalars['String']>;
  Province?: InputMaybe<ProvinceInput>;
  ProvinceId?: InputMaybe<Scalars['UUID']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
  Ward?: InputMaybe<Scalars['String']>;
};

export type SiteAddressModel = {
  __typename?: 'SiteAddressModel';
  addressLine1?: Maybe<Scalars['String']>;
  addressLine2?: Maybe<Scalars['String']>;
  addressLine3?: Maybe<Scalars['String']>;
  name?: Maybe<Scalars['String']>;
  postalCode?: Maybe<Scalars['String']>;
  province?: Maybe<ProvinceModel>;
  provinceId?: Maybe<Scalars['UUID']>;
  ward?: Maybe<Scalars['String']>;
};

export type SiteAddressSortInput = {
  addressLine1?: InputMaybe<SortEnumType>;
  addressLine2?: InputMaybe<SortEnumType>;
  addressLine3?: InputMaybe<SortEnumType>;
  area?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  latitude?: InputMaybe<SortEnumType>;
  longitude?: InputMaybe<SortEnumType>;
  municipality?: InputMaybe<SortEnumType>;
  name?: InputMaybe<SortEnumType>;
  postalCode?: InputMaybe<SortEnumType>;
  province?: InputMaybe<ProvinceSortInput>;
  provinceId?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
  ward?: InputMaybe<SortEnumType>;
};

export enum SortEnumType {
  Asc = 'ASC',
  Desc = 'DESC'
}

export type StringOperationFilterInput = {
  and?: InputMaybe<Array<StringOperationFilterInput>>;
  contains?: InputMaybe<Scalars['String']>;
  endsWith?: InputMaybe<Scalars['String']>;
  eq?: InputMaybe<Scalars['String']>;
  in?: InputMaybe<Array<InputMaybe<Scalars['String']>>>;
  ncontains?: InputMaybe<Scalars['String']>;
  nendsWith?: InputMaybe<Scalars['String']>;
  neq?: InputMaybe<Scalars['String']>;
  nin?: InputMaybe<Array<InputMaybe<Scalars['String']>>>;
  nstartsWith?: InputMaybe<Scalars['String']>;
  or?: InputMaybe<Array<StringOperationFilterInput>>;
  startsWith?: InputMaybe<Scalars['String']>;
};

export type SubDistrict = {
  __typename?: 'SubDistrict';
  district?: Maybe<District>;
  districtId: Scalars['UUID'];
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  name?: Maybe<Scalars['String']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type SubDistrictFilterInput = {
  and?: InputMaybe<Array<SubDistrictFilterInput>>;
  district?: InputMaybe<DistrictFilterInput>;
  districtId?: InputMaybe<ComparableGuidOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  name?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<SubDistrictFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type SubDistrictInput = {
  District?: InputMaybe<DistrictInput>;
  DistrictId: Scalars['UUID'];
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  Name?: InputMaybe<Scalars['String']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type SubDistrictInputModelInput = {
  districtId: Scalars['UUID'];
  id?: InputMaybe<Scalars['UUID']>;
  name?: InputMaybe<Scalars['String']>;
};

export type SubDistrictSortInput = {
  district?: InputMaybe<DistrictSortInput>;
  districtId?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  name?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type SubDistrictStatsModel = {
  __typename?: 'SubDistrictStatsModel';
  district?: Maybe<District>;
  id?: Maybe<Scalars['UUID']>;
  insertedDate: Scalars['DateTime'];
  name?: Maybe<Scalars['String']>;
  totalClinics: Scalars['Int'];
  totalHCWs: Scalars['Int'];
  totalTeamLeads: Scalars['Int'];
};

export type SystemSetting = {
  __typename?: 'SystemSetting';
  fullPath?: Maybe<Scalars['String']>;
  grouping?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  isSystemValue?: Maybe<Scalars['Boolean']>;
  name?: Maybe<Scalars['String']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
  value?: Maybe<Scalars['String']>;
};

export type SystemSettingFilterInput = {
  and?: InputMaybe<Array<SystemSettingFilterInput>>;
  fullPath?: InputMaybe<StringOperationFilterInput>;
  grouping?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  isSystemValue?: InputMaybe<BooleanOperationFilterInput>;
  name?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<SystemSettingFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  value?: InputMaybe<StringOperationFilterInput>;
};

export type SystemSettingInput = {
  FullPath?: InputMaybe<Scalars['String']>;
  Grouping?: InputMaybe<Scalars['String']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  IsSystemValue?: InputMaybe<Scalars['Boolean']>;
  Name?: InputMaybe<Scalars['String']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
  Value?: InputMaybe<Scalars['String']>;
};

export type SystemSettingSortInput = {
  fullPath?: InputMaybe<SortEnumType>;
  grouping?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  isSystemValue?: InputMaybe<SortEnumType>;
  name?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
  value?: InputMaybe<SortEnumType>;
};

export type TeamLead = {
  __typename?: 'TeamLead';
  clinics?: Maybe<Array<Maybe<ClinicTeamLead>>>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  isRegistered: Scalars['Boolean'];
  jobTitle?: Maybe<Scalars['String']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
  user?: Maybe<ApplicationUser>;
  userId?: Maybe<Scalars['UUID']>;
  welcomeMessage?: Maybe<Scalars['String']>;
};

export type TeamLeadFilterInput = {
  and?: InputMaybe<Array<TeamLeadFilterInput>>;
  clinics?: InputMaybe<ListFilterInputTypeOfClinicTeamLeadFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  isRegistered?: InputMaybe<BooleanOperationFilterInput>;
  jobTitle?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<TeamLeadFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  user?: InputMaybe<ApplicationUserFilterInput>;
  userId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  welcomeMessage?: InputMaybe<StringOperationFilterInput>;
};

export type TeamLeadInput = {
  Clinics?: InputMaybe<Array<InputMaybe<ClinicTeamLeadInput>>>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  IsRegistered: Scalars['Boolean'];
  JobTitle?: InputMaybe<Scalars['String']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
  User?: InputMaybe<ApplicationUserInput>;
  UserId?: InputMaybe<Scalars['UUID']>;
  WelcomeMessage?: InputMaybe<Scalars['String']>;
};

export type TeamLeadModel = {
  __typename?: 'TeamLeadModel';
  firstName?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  jobTitle?: Maybe<Scalars['String']>;
  phoneNumber?: Maybe<Scalars['String']>;
  surname?: Maybe<Scalars['String']>;
  welcomeMessage?: Maybe<Scalars['String']>;
  whatsAppNumber?: Maybe<Scalars['String']>;
};

export type TeamLeadSortInput = {
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  isRegistered?: InputMaybe<SortEnumType>;
  jobTitle?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
  user?: InputMaybe<ApplicationUserSortInput>;
  userId?: InputMaybe<SortEnumType>;
  welcomeMessage?: InputMaybe<SortEnumType>;
};

export type TeamStandingModel = {
  __typename?: 'TeamStandingModel';
  percentageMembersWithFewerPointsForCurrentMonth: Scalars['Int'];
  percentageMembersWithFewerPointsForCurrentYear: Scalars['Int'];
  percentageMembersWithMorePointsForCurrentMonth: Scalars['Int'];
  percentageMembersWithMorePointsForCurrentYear: Scalars['Int'];
};

export type TenantModel = {
  __typename?: 'TenantModel';
  adminSiteAddress?: Maybe<Scalars['String']>;
  applicationName?: Maybe<Scalars['String']>;
  blobStorageAddress?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  moodleUrl?: Maybe<Scalars['String']>;
  organisationName?: Maybe<Scalars['String']>;
  siteAddress?: Maybe<Scalars['String']>;
  tenantType: TenantType;
  themePath?: Maybe<Scalars['String']>;
};

export enum TenantType {
  ChwConnect = 'CHW_CONNECT',
  Host = 'HOST',
  OpenAccess = 'OPEN_ACCESS',
  WhiteLabel = 'WHITE_LABEL',
  WhiteLabelTemplate = 'WHITE_LABEL_TEMPLATE'
}

export type Topic = {
  __typename?: 'Topic';
  availableLanguages?: Maybe<Array<Maybe<Language>>>;
  id?: Maybe<Scalars['Int']>;
  infoGraphic?: Maybe<Scalars['String']>;
  knowledgeContent?: Maybe<Scalars['String']>;
  selfCareContent?: Maybe<Scalars['String']>;
  title?: Maybe<Scalars['String']>;
  topicContent?: Maybe<Scalars['String']>;
  topicTitle?: Maybe<Scalars['String']>;
  updatedDate?: Maybe<Scalars['String']>;
};

export type TopicInput = {
  availableLanguages?: InputMaybe<Scalars['String']>;
  infoGraphic?: InputMaybe<Scalars['String']>;
  knowledgeContent?: InputMaybe<Scalars['String']>;
  selfCareContent?: InputMaybe<Scalars['String']>;
  title?: InputMaybe<Scalars['String']>;
  topicContent?: InputMaybe<Scalars['String']>;
  topicTitle?: InputMaybe<Scalars['String']>;
  updatedDate?: InputMaybe<Scalars['String']>;
};

export type UpdateHealthCareWorkerInputModelInput = {
  clinicId?: InputMaybe<Scalars['UUID']>;
  isRegistered: Scalars['Boolean'];
  languageId?: InputMaybe<Scalars['UUID']>;
};

export type UpdateHealthCareWorkerTabsInputModelInput = {
  clickedContactTab?: InputMaybe<Scalars['Boolean']>;
  clickedDashboardClientsTab?: InputMaybe<Scalars['Boolean']>;
  clickedDashboardClientsTabB?: InputMaybe<Scalars['Boolean']>;
  clickedDashboardHighlightsTab?: InputMaybe<Scalars['Boolean']>;
  clickedDashboardVisitsTab?: InputMaybe<Scalars['Boolean']>;
  clickedProgressTab?: InputMaybe<Scalars['Boolean']>;
  clickedReferralsTab?: InputMaybe<Scalars['Boolean']>;
  clickedVisitTab?: InputMaybe<Scalars['Boolean']>;
};

export type UserByToken = {
  __typename?: 'UserByToken';
  fullName?: Maybe<Scalars['String']>;
  phoneNumber?: Maybe<Scalars['String']>;
  roleName?: Maybe<Scalars['String']>;
  userId?: Maybe<Scalars['String']>;
};

export type UserConsent = {
  __typename?: 'UserConsent';
  consentId: Scalars['Int'];
  consentType?: Maybe<Scalars['String']>;
  createdUserId?: Maybe<Scalars['UUID']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
  userId: Scalars['UUID'];
};

export type UserConsentFilterInput = {
  and?: InputMaybe<Array<UserConsentFilterInput>>;
  consentId?: InputMaybe<ComparableInt32OperationFilterInput>;
  consentType?: InputMaybe<StringOperationFilterInput>;
  createdUserId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<UserConsentFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  userId?: InputMaybe<ComparableGuidOperationFilterInput>;
};

export type UserConsentInput = {
  ConsentId: Scalars['Int'];
  ConsentType?: InputMaybe<Scalars['String']>;
  CreatedUserId?: InputMaybe<Scalars['UUID']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
  UserId: Scalars['UUID'];
};

export type UserConsentSortInput = {
  consentId?: InputMaybe<SortEnumType>;
  consentType?: InputMaybe<SortEnumType>;
  createdUserId?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
  userId?: InputMaybe<SortEnumType>;
};

export type UserGrantInput = {
  grant?: InputMaybe<GrantInput>;
  grantId: Scalars['UUID'];
  tenantId: Scalars['UUID'];
  userId?: InputMaybe<Scalars['UUID']>;
};

export type UserHierarchyEntity = {
  __typename?: 'UserHierarchyEntity';
  hierarchy?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  key: Scalars['Int'];
  namedTypePath?: Maybe<Scalars['String']>;
  parentId: Scalars['UUID'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
  user?: Maybe<ApplicationUser>;
  userId?: Maybe<Scalars['UUID']>;
  userType?: Maybe<Scalars['String']>;
};

export type UserHierarchyEntityFilterInput = {
  and?: InputMaybe<Array<UserHierarchyEntityFilterInput>>;
  hierarchy?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  key?: InputMaybe<ComparableInt32OperationFilterInput>;
  namedTypePath?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<UserHierarchyEntityFilterInput>>;
  parentId?: InputMaybe<ComparableGuidOperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  user?: InputMaybe<ApplicationUserFilterInput>;
  userId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  userType?: InputMaybe<StringOperationFilterInput>;
};

export type UserHierarchyEntityInput = {
  Hierarchy?: InputMaybe<Scalars['String']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  NamedTypePath?: InputMaybe<Scalars['String']>;
  ParentId: Scalars['UUID'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
  User?: InputMaybe<ApplicationUserInput>;
  UserId?: InputMaybe<Scalars['UUID']>;
  UserType?: InputMaybe<Scalars['String']>;
};

export type UserHierarchyEntitySortInput = {
  hierarchy?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  key?: InputMaybe<SortEnumType>;
  namedTypePath?: InputMaybe<SortEnumType>;
  parentId?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
  user?: InputMaybe<ApplicationUserSortInput>;
  userId?: InputMaybe<SortEnumType>;
  userType?: InputMaybe<SortEnumType>;
};

export type UserImportModel = {
  __typename?: 'UserImportModel';
  createdUsers?: Maybe<Array<Maybe<Scalars['String']>>>;
  /** Rows of errors. */
  validationErrors?: Maybe<Array<Maybe<InputValidationError>>>;
};

export type UserModel = {
  __typename?: 'UserModel';
  contactPreference?: Maybe<Scalars['String']>;
  dateOfBirth?: Maybe<Scalars['DateTime']>;
  email?: Maybe<Scalars['String']>;
  emergencyContactFirstName?: Maybe<Scalars['String']>;
  emergencyContactPhoneNumber?: Maybe<Scalars['String']>;
  emergencyContactSurname?: Maybe<Scalars['String']>;
  firstName?: Maybe<Scalars['String']>;
  fullName?: Maybe<Scalars['String']>;
  genderId?: Maybe<Scalars['UUID']>;
  id?: Maybe<Scalars['String']>;
  idNumber?: Maybe<Scalars['String']>;
  insertedDate?: Maybe<Scalars['DateTime']>;
  isActive?: Maybe<Scalars['Boolean']>;
  isAdmin?: Maybe<Scalars['Boolean']>;
  isSouthAfricanCitizen?: Maybe<Scalars['Boolean']>;
  languageId?: Maybe<Scalars['UUID']>;
  lockoutEnd?: Maybe<Scalars['DateTime']>;
  nextOfKinContactNumber?: Maybe<Scalars['String']>;
  nextOfKinFirstName?: Maybe<Scalars['String']>;
  nextOfKinSurname?: Maybe<Scalars['String']>;
  password?: Maybe<Scalars['String']>;
  phoneNumber?: Maybe<Scalars['String']>;
  profileImageUrl?: Maybe<Scalars['String']>;
  raceId?: Maybe<Scalars['UUID']>;
  resetData?: Maybe<Scalars['Boolean']>;
  surname?: Maybe<Scalars['String']>;
  userName?: Maybe<Scalars['String']>;
  verifiedByHomeAffairs?: Maybe<Scalars['Boolean']>;
  welcomeMessage?: Maybe<Scalars['String']>;
  whatsAppNumber?: Maybe<Scalars['String']>;
};

export type UserModelInput = {
  contactPreference?: InputMaybe<Scalars['String']>;
  dateOfBirth?: InputMaybe<Scalars['DateTime']>;
  email?: InputMaybe<Scalars['String']>;
  emergencyContactFirstName?: InputMaybe<Scalars['String']>;
  emergencyContactPhoneNumber?: InputMaybe<Scalars['String']>;
  emergencyContactSurname?: InputMaybe<Scalars['String']>;
  firstName?: InputMaybe<Scalars['String']>;
  fullName?: InputMaybe<Scalars['String']>;
  genderId?: InputMaybe<Scalars['UUID']>;
  id?: InputMaybe<Scalars['String']>;
  idNumber?: InputMaybe<Scalars['String']>;
  insertedDate?: InputMaybe<Scalars['DateTime']>;
  isActive?: InputMaybe<Scalars['Boolean']>;
  isAdmin?: InputMaybe<Scalars['Boolean']>;
  isSouthAfricanCitizen?: InputMaybe<Scalars['Boolean']>;
  languageId?: InputMaybe<Scalars['UUID']>;
  lockoutEnd?: InputMaybe<Scalars['DateTime']>;
  nextOfKinContactNumber?: InputMaybe<Scalars['String']>;
  nextOfKinFirstName?: InputMaybe<Scalars['String']>;
  nextOfKinSurname?: InputMaybe<Scalars['String']>;
  password?: InputMaybe<Scalars['String']>;
  phoneNumber?: InputMaybe<Scalars['String']>;
  profileImageUrl?: InputMaybe<Scalars['String']>;
  raceId?: InputMaybe<Scalars['UUID']>;
  resetData?: InputMaybe<Scalars['Boolean']>;
  surname?: InputMaybe<Scalars['String']>;
  userName?: InputMaybe<Scalars['String']>;
  verifiedByHomeAffairs?: InputMaybe<Scalars['Boolean']>;
  welcomeMessage?: InputMaybe<Scalars['String']>;
  whatsAppNumber?: InputMaybe<Scalars['String']>;
};

export type UserStatusModel = {
  __typename?: 'UserStatusModel';
  firstName?: Maybe<Scalars['String']>;
  firstVisitCompleted: Scalars['Boolean'];
  nextVisitDate?: Maybe<Scalars['DateTime']>;
  statusInfo?: Maybe<DisplaySet>;
  userId: Scalars['UUID'];
  visitInfo?: Maybe<UserVisitInfo>;
};

export type UserTrainingCourse = {
  __typename?: 'UserTrainingCourse';
  completedDate: Scalars['DateTime'];
  courseName?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
  user?: Maybe<ApplicationUser>;
  userId: Scalars['UUID'];
};

export type UserTrainingCourseFilterInput = {
  and?: InputMaybe<Array<UserTrainingCourseFilterInput>>;
  completedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  courseName?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<UserTrainingCourseFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  user?: InputMaybe<ApplicationUserFilterInput>;
  userId?: InputMaybe<ComparableGuidOperationFilterInput>;
};

export type UserTrainingCourseInput = {
  CompletedDate: Scalars['DateTime'];
  CourseName?: InputMaybe<Scalars['String']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
  User?: InputMaybe<ApplicationUserInput>;
  UserId: Scalars['UUID'];
};

export type UserTrainingCourseSortInput = {
  completedDate?: InputMaybe<SortEnumType>;
  courseName?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
  user?: InputMaybe<ApplicationUserSortInput>;
  userId?: InputMaybe<SortEnumType>;
};

export type UserVisitInfo = {
  __typename?: 'UserVisitInfo';
  completed24MonthVisits?: Maybe<Scalars['Boolean']>;
  firstVisitCompleted?: Maybe<Scalars['Boolean']>;
  hasAnsweredNoToCSGReceiving: Scalars['Boolean'];
  missedVisits?: Maybe<Scalars['Int']>;
  nextVisitDate?: Maybe<Scalars['DateTime']>;
};

export type Visit = {
  __typename?: 'Visit';
  actualVisitDate?: Maybe<Scalars['DateTime']>;
  attended: Scalars['Boolean'];
  comment?: Maybe<Scalars['String']>;
  delicenseQuestionAnswered?: Maybe<Scalars['Boolean']>;
  dueDate?: Maybe<Scalars['DateTime']>;
  event?: Maybe<CalendarEvent>;
  eventId?: Maybe<Scalars['UUID']>;
  hasAnswerData?: Maybe<Scalars['Boolean']>;
  id: Scalars['UUID'];
  infant?: Maybe<Infant>;
  infantId?: Maybe<Scalars['UUID']>;
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  isCancelled: Scalars['Boolean'];
  linkedVisitId?: Maybe<Scalars['UUID']>;
  mother?: Maybe<Mother>;
  motherId?: Maybe<Scalars['UUID']>;
  orderDate?: Maybe<Scalars['DateTime']>;
  overallRatingColor?: Maybe<Scalars['String']>;
  plannedVisitDate: Scalars['DateTime'];
  rating?: Maybe<Scalars['String']>;
  risk?: Maybe<Scalars['String']>;
  startedDate?: Maybe<Scalars['DateTime']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
  visitData?: Maybe<Array<Maybe<VisitData>>>;
  visitInProgress?: Maybe<Scalars['Boolean']>;
  visitType?: Maybe<VisitType>;
  visitTypeId: Scalars['UUID'];
};

export type VisitAnswersSyncModelInput = {
  id: Scalars['UUID'];
  insertedDate?: InputMaybe<Scalars['String']>;
  question?: InputMaybe<Scalars['String']>;
  questionAnswer?: InputMaybe<Scalars['String']>;
  synced?: InputMaybe<Scalars['Boolean']>;
  visitId: Scalars['UUID'];
  visitName?: InputMaybe<Scalars['String']>;
  visitSection?: InputMaybe<Scalars['String']>;
};

export type VisitBackReferral = {
  __typename?: 'VisitBackReferral';
  answer?: Maybe<Scalars['String']>;
  comment?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  question?: Maybe<Scalars['String']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
  visitDataStatus?: Maybe<VisitDataStatus>;
  visitDataStatusId: Scalars['UUID'];
};

export type VisitBackReferralFilterInput = {
  and?: InputMaybe<Array<VisitBackReferralFilterInput>>;
  answer?: InputMaybe<StringOperationFilterInput>;
  comment?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<VisitBackReferralFilterInput>>;
  question?: InputMaybe<StringOperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  visitDataStatus?: InputMaybe<VisitDataStatusFilterInput>;
  visitDataStatusId?: InputMaybe<ComparableGuidOperationFilterInput>;
};

export type VisitBackReferralInput = {
  Answer?: InputMaybe<Scalars['String']>;
  Comment?: InputMaybe<Scalars['String']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  Question?: InputMaybe<Scalars['String']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
  VisitDataStatus?: InputMaybe<VisitDataStatusInput>;
  VisitDataStatusId: Scalars['UUID'];
};

export type VisitBackReferralModelInput = {
  answer?: InputMaybe<Scalars['String']>;
  comment?: InputMaybe<Scalars['String']>;
  id?: InputMaybe<Scalars['String']>;
  question?: InputMaybe<Scalars['String']>;
  visitDataStatus?: InputMaybe<VisitDataStatusInput>;
  visitDataStatusId?: InputMaybe<Scalars['String']>;
};

export type VisitBackReferralSortInput = {
  answer?: InputMaybe<SortEnumType>;
  comment?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  question?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
  visitDataStatus?: InputMaybe<VisitDataStatusSortInput>;
  visitDataStatusId?: InputMaybe<SortEnumType>;
};

export type VisitData = {
  __typename?: 'VisitData';
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  question?: Maybe<Scalars['String']>;
  questionAnswer?: Maybe<Scalars['String']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
  visit?: Maybe<Visit>;
  visitDataStatus?: Maybe<Array<Maybe<VisitDataStatus>>>;
  visitId: Scalars['UUID'];
  visitName?: Maybe<Scalars['String']>;
  visitSection?: Maybe<Scalars['String']>;
};

export type VisitDataFilterInput = {
  and?: InputMaybe<Array<VisitDataFilterInput>>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<VisitDataFilterInput>>;
  question?: InputMaybe<StringOperationFilterInput>;
  questionAnswer?: InputMaybe<StringOperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  visit?: InputMaybe<VisitFilterInput>;
  visitDataStatus?: InputMaybe<ListFilterInputTypeOfVisitDataStatusFilterInput>;
  visitId?: InputMaybe<ComparableGuidOperationFilterInput>;
  visitName?: InputMaybe<StringOperationFilterInput>;
  visitSection?: InputMaybe<StringOperationFilterInput>;
};

export type VisitDataInput = {
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  Question?: InputMaybe<Scalars['String']>;
  QuestionAnswer?: InputMaybe<Scalars['String']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
  Visit?: InputMaybe<VisitInput>;
  VisitDataStatus?: InputMaybe<Array<InputMaybe<VisitDataStatusInput>>>;
  VisitId: Scalars['UUID'];
  VisitName?: InputMaybe<Scalars['String']>;
  VisitSection?: InputMaybe<Scalars['String']>;
};

export type VisitDataSortInput = {
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  question?: InputMaybe<SortEnumType>;
  questionAnswer?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
  visit?: InputMaybe<VisitSortInput>;
  visitId?: InputMaybe<SortEnumType>;
  visitName?: InputMaybe<SortEnumType>;
  visitSection?: InputMaybe<SortEnumType>;
};

export type VisitDataStatus = {
  __typename?: 'VisitDataStatus';
  backReferralAdminComment?: Maybe<Scalars['String']>;
  backReferralCompleted: Scalars['Boolean'];
  backReferralDateCompleted?: Maybe<Scalars['DateTime']>;
  color?: Maybe<Scalars['String']>;
  comment?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  isCompleted: Scalars['Boolean'];
  referralDateCompleted?: Maybe<Scalars['DateTime']>;
  referralTypes?: Maybe<Array<Maybe<ReferralType>>>;
  section?: Maybe<Scalars['String']>;
  type?: Maybe<Scalars['String']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
  visitBackReferral?: Maybe<VisitBackReferral>;
  visitData?: Maybe<VisitData>;
  visitDataId: Scalars['UUID'];
  visitDataStatusReferralTypes?: Maybe<Array<Maybe<VisitDataStatusReferralType>>>;
};

export type VisitDataStatusFilterInput = {
  and?: InputMaybe<Array<VisitDataStatusFilterInput>>;
  backReferralAdminComment?: InputMaybe<StringOperationFilterInput>;
  backReferralCompleted?: InputMaybe<BooleanOperationFilterInput>;
  backReferralDateCompleted?: InputMaybe<ComparableNullableOfDateTimeOperationFilterInput>;
  color?: InputMaybe<StringOperationFilterInput>;
  comment?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  isCompleted?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<VisitDataStatusFilterInput>>;
  referralDateCompleted?: InputMaybe<ComparableNullableOfDateTimeOperationFilterInput>;
  referralTypes?: InputMaybe<ListFilterInputTypeOfReferralTypeFilterInput>;
  section?: InputMaybe<StringOperationFilterInput>;
  type?: InputMaybe<StringOperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  visitBackReferral?: InputMaybe<VisitBackReferralFilterInput>;
  visitData?: InputMaybe<VisitDataFilterInput>;
  visitDataId?: InputMaybe<ComparableGuidOperationFilterInput>;
  visitDataStatusReferralTypes?: InputMaybe<ListFilterInputTypeOfVisitDataStatusReferralTypeFilterInput>;
};

export type VisitDataStatusInput = {
  BackReferralAdminComment?: InputMaybe<Scalars['String']>;
  BackReferralCompleted: Scalars['Boolean'];
  BackReferralDateCompleted?: InputMaybe<Scalars['DateTime']>;
  Color?: InputMaybe<Scalars['String']>;
  Comment?: InputMaybe<Scalars['String']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  IsCompleted: Scalars['Boolean'];
  ReferralDateCompleted?: InputMaybe<Scalars['DateTime']>;
  ReferralTypes?: InputMaybe<Array<InputMaybe<ReferralTypeInput>>>;
  Section?: InputMaybe<Scalars['String']>;
  Type?: InputMaybe<Scalars['String']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
  VisitBackReferral?: InputMaybe<VisitBackReferralInput>;
  VisitData?: InputMaybe<VisitDataInput>;
  VisitDataId: Scalars['UUID'];
  VisitDataStatusReferralTypes?: InputMaybe<Array<InputMaybe<VisitDataStatusReferralTypeInput>>>;
};

export type VisitDataStatusModelInput = {
  backReferral?: InputMaybe<VisitBackReferralInput>;
  backReferralCompleted?: InputMaybe<Scalars['Boolean']>;
  backReferralDateCompleted?: InputMaybe<Scalars['DateTime']>;
  color?: InputMaybe<Scalars['String']>;
  comment?: InputMaybe<Scalars['String']>;
  id?: InputMaybe<Scalars['String']>;
  isCompleted?: InputMaybe<Scalars['Boolean']>;
  referralDateCompleted?: InputMaybe<Scalars['DateTime']>;
  type?: InputMaybe<Scalars['String']>;
  visitData?: InputMaybe<VisitDataInput>;
  visitDataId?: InputMaybe<Scalars['String']>;
};

export type VisitDataStatusReferralInput = {
  referrals?: InputMaybe<Array<InputMaybe<VisitDataStatusModelInput>>>;
};

export type VisitDataStatusReferralType = {
  __typename?: 'VisitDataStatusReferralType';
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  referralType?: Maybe<ReferralType>;
  referralTypeId: Scalars['UUID'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
  visitDataStatus?: Maybe<VisitDataStatus>;
  visitDataStatusId: Scalars['UUID'];
};

export type VisitDataStatusReferralTypeFilterInput = {
  and?: InputMaybe<Array<VisitDataStatusReferralTypeFilterInput>>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<VisitDataStatusReferralTypeFilterInput>>;
  referralType?: InputMaybe<ReferralTypeFilterInput>;
  referralTypeId?: InputMaybe<ComparableGuidOperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  visitDataStatus?: InputMaybe<VisitDataStatusFilterInput>;
  visitDataStatusId?: InputMaybe<ComparableGuidOperationFilterInput>;
};

export type VisitDataStatusReferralTypeInput = {
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  ReferralType?: InputMaybe<ReferralTypeInput>;
  ReferralTypeId: Scalars['UUID'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
  VisitDataStatus?: InputMaybe<VisitDataStatusInput>;
  VisitDataStatusId: Scalars['UUID'];
};

export type VisitDataStatusReferralTypeSortInput = {
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  referralType?: InputMaybe<ReferralTypeSortInput>;
  referralTypeId?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
  visitDataStatus?: InputMaybe<VisitDataStatusSortInput>;
  visitDataStatusId?: InputMaybe<SortEnumType>;
};

export type VisitDataStatusSortInput = {
  backReferralAdminComment?: InputMaybe<SortEnumType>;
  backReferralCompleted?: InputMaybe<SortEnumType>;
  backReferralDateCompleted?: InputMaybe<SortEnumType>;
  color?: InputMaybe<SortEnumType>;
  comment?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  isCompleted?: InputMaybe<SortEnumType>;
  referralDateCompleted?: InputMaybe<SortEnumType>;
  section?: InputMaybe<SortEnumType>;
  type?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
  visitBackReferral?: InputMaybe<VisitBackReferralSortInput>;
  visitData?: InputMaybe<VisitDataSortInput>;
  visitDataId?: InputMaybe<SortEnumType>;
};

export type VisitDataSummary = {
  __typename?: 'VisitDataSummary';
  visitDataStatus?: Maybe<Array<Maybe<VisitDataStatus>>>;
  visitSection?: Maybe<Scalars['String']>;
};

export type VisitFilterInput = {
  actualVisitDate?: InputMaybe<ComparableNullableOfDateTimeOperationFilterInput>;
  and?: InputMaybe<Array<VisitFilterInput>>;
  attended?: InputMaybe<BooleanOperationFilterInput>;
  comment?: InputMaybe<StringOperationFilterInput>;
  delicenseQuestionAnswered?: InputMaybe<BooleanOperationFilterInput>;
  dueDate?: InputMaybe<ComparableNullableOfDateTimeOperationFilterInput>;
  event?: InputMaybe<CalendarEventFilterInput>;
  eventId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  hasAnswerData?: InputMaybe<BooleanOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  infant?: InputMaybe<InfantFilterInput>;
  infantId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  isCancelled?: InputMaybe<BooleanOperationFilterInput>;
  linkedVisitId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  mother?: InputMaybe<MotherFilterInput>;
  motherId?: InputMaybe<ComparableNullableOfGuidOperationFilterInput>;
  or?: InputMaybe<Array<VisitFilterInput>>;
  orderDate?: InputMaybe<ComparableNullableOfDateTimeOperationFilterInput>;
  overallRatingColor?: InputMaybe<StringOperationFilterInput>;
  plannedVisitDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  rating?: InputMaybe<StringOperationFilterInput>;
  risk?: InputMaybe<StringOperationFilterInput>;
  startedDate?: InputMaybe<ComparableNullableOfDateTimeOperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  visitData?: InputMaybe<ListFilterInputTypeOfVisitDataFilterInput>;
  visitInProgress?: InputMaybe<BooleanOperationFilterInput>;
  visitType?: InputMaybe<VisitTypeFilterInput>;
  visitTypeId?: InputMaybe<ComparableGuidOperationFilterInput>;
};

export type VisitGrowthDataDay = {
  __typename?: 'VisitGrowthDataDay';
  day: Scalars['Int'];
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  median?: Maybe<Scalars['Float']>;
  sD2?: Maybe<Scalars['Float']>;
  sD2neg?: Maybe<Scalars['Float']>;
  sD3?: Maybe<Scalars['Float']>;
  sD3neg?: Maybe<Scalars['Float']>;
  section?: Maybe<Scalars['String']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type VisitGrowthDataDayFilterInput = {
  and?: InputMaybe<Array<VisitGrowthDataDayFilterInput>>;
  day?: InputMaybe<ComparableInt32OperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  median?: InputMaybe<ComparableNullableOfDoubleOperationFilterInput>;
  or?: InputMaybe<Array<VisitGrowthDataDayFilterInput>>;
  sD2?: InputMaybe<ComparableNullableOfDoubleOperationFilterInput>;
  sD2neg?: InputMaybe<ComparableNullableOfDoubleOperationFilterInput>;
  sD3?: InputMaybe<ComparableNullableOfDoubleOperationFilterInput>;
  sD3neg?: InputMaybe<ComparableNullableOfDoubleOperationFilterInput>;
  section?: InputMaybe<StringOperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type VisitGrowthDataDayInput = {
  Day: Scalars['Int'];
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  Median?: InputMaybe<Scalars['Float']>;
  SD2?: InputMaybe<Scalars['Float']>;
  SD2neg?: InputMaybe<Scalars['Float']>;
  SD3?: InputMaybe<Scalars['Float']>;
  SD3neg?: InputMaybe<Scalars['Float']>;
  Section?: InputMaybe<Scalars['String']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type VisitGrowthDataDaySortInput = {
  day?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  median?: InputMaybe<SortEnumType>;
  sD2?: InputMaybe<SortEnumType>;
  sD2neg?: InputMaybe<SortEnumType>;
  sD3?: InputMaybe<SortEnumType>;
  sD3neg?: InputMaybe<SortEnumType>;
  section?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type VisitGrowthDataHeight = {
  __typename?: 'VisitGrowthDataHeight';
  height: Scalars['Float'];
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  median?: Maybe<Scalars['Float']>;
  sD2?: Maybe<Scalars['Float']>;
  sD2neg?: Maybe<Scalars['Float']>;
  sD3?: Maybe<Scalars['Float']>;
  sD3neg?: Maybe<Scalars['Float']>;
  section?: Maybe<Scalars['String']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type VisitGrowthDataHeightFilterInput = {
  and?: InputMaybe<Array<VisitGrowthDataHeightFilterInput>>;
  height?: InputMaybe<ComparableDoubleOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  median?: InputMaybe<ComparableNullableOfDoubleOperationFilterInput>;
  or?: InputMaybe<Array<VisitGrowthDataHeightFilterInput>>;
  sD2?: InputMaybe<ComparableNullableOfDoubleOperationFilterInput>;
  sD2neg?: InputMaybe<ComparableNullableOfDoubleOperationFilterInput>;
  sD3?: InputMaybe<ComparableNullableOfDoubleOperationFilterInput>;
  sD3neg?: InputMaybe<ComparableNullableOfDoubleOperationFilterInput>;
  section?: InputMaybe<StringOperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type VisitGrowthDataHeightInput = {
  Height: Scalars['Float'];
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  Median?: InputMaybe<Scalars['Float']>;
  SD2?: InputMaybe<Scalars['Float']>;
  SD2neg?: InputMaybe<Scalars['Float']>;
  SD3?: InputMaybe<Scalars['Float']>;
  SD3neg?: InputMaybe<Scalars['Float']>;
  Section?: InputMaybe<Scalars['String']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type VisitGrowthDataHeightSortInput = {
  height?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  median?: InputMaybe<SortEnumType>;
  sD2?: InputMaybe<SortEnumType>;
  sD2neg?: InputMaybe<SortEnumType>;
  sD3?: InputMaybe<SortEnumType>;
  sD3neg?: InputMaybe<SortEnumType>;
  section?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type VisitInput = {
  ActualVisitDate?: InputMaybe<Scalars['DateTime']>;
  Attended: Scalars['Boolean'];
  Comment?: InputMaybe<Scalars['String']>;
  DelicenseQuestionAnswered?: InputMaybe<Scalars['Boolean']>;
  DueDate?: InputMaybe<Scalars['DateTime']>;
  Event?: InputMaybe<CalendarEventInput>;
  EventId?: InputMaybe<Scalars['UUID']>;
  HasAnswerData?: InputMaybe<Scalars['Boolean']>;
  Id?: InputMaybe<Scalars['UUID']>;
  Infant?: InputMaybe<InfantInput>;
  InfantId?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  IsCancelled: Scalars['Boolean'];
  LinkedVisitId?: InputMaybe<Scalars['UUID']>;
  Mother?: InputMaybe<MotherInput>;
  MotherId?: InputMaybe<Scalars['UUID']>;
  OrderDate?: InputMaybe<Scalars['DateTime']>;
  OverallRatingColor?: InputMaybe<Scalars['String']>;
  PlannedVisitDate: Scalars['DateTime'];
  Rating?: InputMaybe<Scalars['String']>;
  Risk?: InputMaybe<Scalars['String']>;
  StartedDate?: InputMaybe<Scalars['DateTime']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
  VisitData?: InputMaybe<Array<InputMaybe<VisitDataInput>>>;
  VisitInProgress?: InputMaybe<Scalars['Boolean']>;
  VisitType?: InputMaybe<VisitTypeInput>;
  VisitTypeId: Scalars['UUID'];
};

export type VisitModelInput = {
  actualVisitDate: Scalars['DateTime'];
  attended: Scalars['Boolean'];
  comment?: InputMaybe<Scalars['String']>;
  dueDate?: InputMaybe<Scalars['DateTime']>;
  eventId?: InputMaybe<Scalars['UUID']>;
  infant?: InputMaybe<InfantModelInput>;
  infantId?: InputMaybe<Scalars['UUID']>;
  isSupportCall?: InputMaybe<Scalars['Boolean']>;
  linkedVisitId?: InputMaybe<Scalars['UUID']>;
  mother?: InputMaybe<MotherModelInput>;
  motherId?: InputMaybe<Scalars['UUID']>;
  plannedVisitDate: Scalars['DateTime'];
  risk?: InputMaybe<Scalars['String']>;
  visitType?: InputMaybe<VisitTypeInput>;
  visitTypeId?: InputMaybe<Scalars['UUID']>;
};

export type VisitSortInput = {
  actualVisitDate?: InputMaybe<SortEnumType>;
  attended?: InputMaybe<SortEnumType>;
  comment?: InputMaybe<SortEnumType>;
  delicenseQuestionAnswered?: InputMaybe<SortEnumType>;
  dueDate?: InputMaybe<SortEnumType>;
  event?: InputMaybe<CalendarEventSortInput>;
  eventId?: InputMaybe<SortEnumType>;
  hasAnswerData?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  infant?: InputMaybe<InfantSortInput>;
  infantId?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  isCancelled?: InputMaybe<SortEnumType>;
  linkedVisitId?: InputMaybe<SortEnumType>;
  mother?: InputMaybe<MotherSortInput>;
  motherId?: InputMaybe<SortEnumType>;
  orderDate?: InputMaybe<SortEnumType>;
  overallRatingColor?: InputMaybe<SortEnumType>;
  plannedVisitDate?: InputMaybe<SortEnumType>;
  rating?: InputMaybe<SortEnumType>;
  risk?: InputMaybe<SortEnumType>;
  startedDate?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
  visitInProgress?: InputMaybe<SortEnumType>;
  visitType?: InputMaybe<VisitTypeSortInput>;
  visitTypeId?: InputMaybe<SortEnumType>;
};

export type VisitSyncModelInput = {
  actualVisitDate?: InputMaybe<Scalars['String']>;
  attended: Scalars['Boolean'];
  clientId?: InputMaybe<Scalars['String']>;
  comment?: InputMaybe<Scalars['String']>;
  dueDate?: InputMaybe<Scalars['String']>;
  eventId?: InputMaybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate?: InputMaybe<Scalars['String']>;
  isCancelled: Scalars['Boolean'];
  linkedVisitId?: InputMaybe<Scalars['String']>;
  orderDate?: InputMaybe<Scalars['String']>;
  plannedVisitDate?: InputMaybe<Scalars['String']>;
  risk?: InputMaybe<Scalars['String']>;
  startedDate?: InputMaybe<Scalars['String']>;
  synced?: InputMaybe<Scalars['Boolean']>;
  visitAnswers?: InputMaybe<Array<InputMaybe<VisitAnswersSyncModelInput>>>;
  visitType?: InputMaybe<VisitTypeSyncModelInput>;
  visitTypeId?: InputMaybe<Scalars['String']>;
};

export type VisitType = {
  __typename?: 'VisitType';
  description?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  name?: Maybe<Scalars['String']>;
  normalizedName?: Maybe<Scalars['String']>;
  order: Scalars['Int'];
  type?: Maybe<Scalars['String']>;
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type VisitTypeFilterInput = {
  and?: InputMaybe<Array<VisitTypeFilterInput>>;
  description?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  name?: InputMaybe<StringOperationFilterInput>;
  normalizedName?: InputMaybe<StringOperationFilterInput>;
  or?: InputMaybe<Array<VisitTypeFilterInput>>;
  order?: InputMaybe<ComparableInt32OperationFilterInput>;
  type?: InputMaybe<StringOperationFilterInput>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type VisitTypeInput = {
  Description?: InputMaybe<Scalars['String']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  Name?: InputMaybe<Scalars['String']>;
  NormalizedName?: InputMaybe<Scalars['String']>;
  Order: Scalars['Int'];
  Type?: InputMaybe<Scalars['String']>;
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type VisitTypeSortInput = {
  description?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  name?: InputMaybe<SortEnumType>;
  normalizedName?: InputMaybe<SortEnumType>;
  order?: InputMaybe<SortEnumType>;
  type?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};

export type VisitTypeSyncModelInput = {
  description?: InputMaybe<Scalars['String']>;
  id?: InputMaybe<Scalars['String']>;
  name?: InputMaybe<Scalars['String']>;
  normalizedName?: InputMaybe<Scalars['String']>;
  order: Scalars['Int'];
  type?: InputMaybe<Scalars['String']>;
};

export type VisitVideos = {
  __typename?: 'VisitVideos';
  availableLanguages?: Maybe<Array<Maybe<Language>>>;
  id?: Maybe<Scalars['Int']>;
  infoBoxDescriptionA?: Maybe<Scalars['String']>;
  infoBoxDescriptionB?: Maybe<Scalars['String']>;
  infoBoxIconA?: Maybe<Scalars['String']>;
  infoBoxIconB?: Maybe<Scalars['String']>;
  infoBoxTitleA?: Maybe<Scalars['String']>;
  infoBoxTitleB?: Maybe<Scalars['String']>;
  section?: Maybe<Scalars['String']>;
  showDividerA?: Maybe<Scalars['String']>;
  tipBoxButtonColorA?: Maybe<Scalars['String']>;
  tipBoxButtonTextA?: Maybe<Scalars['String']>;
  tipBoxColorA?: Maybe<Scalars['String']>;
  tipBoxColorB?: Maybe<Scalars['String']>;
  tipBoxDescriptionB?: Maybe<Scalars['String']>;
  tipBoxDescriptionColorB?: Maybe<Scalars['String']>;
  tipBoxIconA?: Maybe<Scalars['String']>;
  tipBoxIconB?: Maybe<Scalars['String']>;
  tipBoxTitleA?: Maybe<Scalars['String']>;
  tipBoxTitleB?: Maybe<Scalars['String']>;
  tipBoxTitleColorA?: Maybe<Scalars['String']>;
  tipBoxTitleColorB?: Maybe<Scalars['String']>;
  type?: Maybe<Scalars['String']>;
  video?: Maybe<Scalars['String']>;
  visit?: Maybe<Scalars['String']>;
};

export type VisitVideosInput = {
  availableLanguages?: InputMaybe<Scalars['String']>;
  infoBoxDescriptionA?: InputMaybe<Scalars['String']>;
  infoBoxDescriptionB?: InputMaybe<Scalars['String']>;
  infoBoxIconA?: InputMaybe<Scalars['String']>;
  infoBoxIconB?: InputMaybe<Scalars['String']>;
  infoBoxTitleA?: InputMaybe<Scalars['String']>;
  infoBoxTitleB?: InputMaybe<Scalars['String']>;
  section?: InputMaybe<Scalars['String']>;
  showDividerA?: InputMaybe<Scalars['String']>;
  tipBoxButtonColorA?: InputMaybe<Scalars['String']>;
  tipBoxButtonTextA?: InputMaybe<Scalars['String']>;
  tipBoxColorA?: InputMaybe<Scalars['String']>;
  tipBoxColorB?: InputMaybe<Scalars['String']>;
  tipBoxDescriptionB?: InputMaybe<Scalars['String']>;
  tipBoxDescriptionColorB?: InputMaybe<Scalars['String']>;
  tipBoxIconA?: InputMaybe<Scalars['String']>;
  tipBoxIconB?: InputMaybe<Scalars['String']>;
  tipBoxTitleA?: InputMaybe<Scalars['String']>;
  tipBoxTitleB?: InputMaybe<Scalars['String']>;
  tipBoxTitleColorA?: InputMaybe<Scalars['String']>;
  tipBoxTitleColorB?: InputMaybe<Scalars['String']>;
  type?: InputMaybe<Scalars['String']>;
  video?: InputMaybe<Scalars['String']>;
  visit?: InputMaybe<Scalars['String']>;
};

export type WardModel = {
  __typename?: 'WardModel';
  provinceId?: Maybe<Scalars['String']>;
  ward?: Maybe<Scalars['String']>;
};

export type WorkflowStatus = {
  __typename?: 'WorkflowStatus';
  description?: Maybe<Scalars['String']>;
  enumId: WorkflowStatusEnum;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
  workflowStatusType?: Maybe<WorkflowStatusType>;
  workflowStatusTypeId: Scalars['UUID'];
};

export enum WorkflowStatusEnum {
  ChildActive = 'CHILD_ACTIVE',
  ChildDeactivated = 'CHILD_DEACTIVATED',
  ChildExternalLink = 'CHILD_EXTERNAL_LINK',
  ChildPending = 'CHILD_PENDING',
  DocumentDeclared = 'DOCUMENT_DECLARED',
  DocumentPendingUpload = 'DOCUMENT_PENDING_UPLOAD',
  DocumentPendingVerification = 'DOCUMENT_PENDING_VERIFICATION',
  DocumentVerified = 'DOCUMENT_VERIFIED'
}

export type WorkflowStatusEnumOperationFilterInput = {
  eq?: InputMaybe<WorkflowStatusEnum>;
  in?: InputMaybe<Array<WorkflowStatusEnum>>;
  neq?: InputMaybe<WorkflowStatusEnum>;
  nin?: InputMaybe<Array<WorkflowStatusEnum>>;
};

export type WorkflowStatusFilterInput = {
  and?: InputMaybe<Array<WorkflowStatusFilterInput>>;
  description?: InputMaybe<StringOperationFilterInput>;
  enumId?: InputMaybe<WorkflowStatusEnumOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<WorkflowStatusFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  workflowStatusType?: InputMaybe<WorkflowStatusTypeFilterInput>;
  workflowStatusTypeId?: InputMaybe<ComparableGuidOperationFilterInput>;
};

export type WorkflowStatusInput = {
  Description?: InputMaybe<Scalars['String']>;
  EnumId: WorkflowStatusEnum;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
  WorkflowStatusType?: InputMaybe<WorkflowStatusTypeInput>;
  WorkflowStatusTypeId: Scalars['UUID'];
};

export type WorkflowStatusSortInput = {
  description?: InputMaybe<SortEnumType>;
  enumId?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
  workflowStatusType?: InputMaybe<WorkflowStatusTypeSortInput>;
  workflowStatusTypeId?: InputMaybe<SortEnumType>;
};

export type WorkflowStatusType = {
  __typename?: 'WorkflowStatusType';
  description?: Maybe<Scalars['String']>;
  id: Scalars['UUID'];
  insertedDate: Scalars['DateTime'];
  isActive: Scalars['Boolean'];
  updatedBy?: Maybe<Scalars['String']>;
  updatedDate: Scalars['DateTime'];
};

export type WorkflowStatusTypeFilterInput = {
  and?: InputMaybe<Array<WorkflowStatusTypeFilterInput>>;
  description?: InputMaybe<StringOperationFilterInput>;
  id?: InputMaybe<ComparableGuidOperationFilterInput>;
  insertedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
  isActive?: InputMaybe<BooleanOperationFilterInput>;
  or?: InputMaybe<Array<WorkflowStatusTypeFilterInput>>;
  updatedBy?: InputMaybe<StringOperationFilterInput>;
  updatedDate?: InputMaybe<ComparableDateTimeOperationFilterInput>;
};

export type WorkflowStatusTypeInput = {
  Description?: InputMaybe<Scalars['String']>;
  Id?: InputMaybe<Scalars['UUID']>;
  IsActive: Scalars['Boolean'];
  UpdatedBy?: InputMaybe<Scalars['String']>;
};

export type WorkflowStatusTypeSortInput = {
  description?: InputMaybe<SortEnumType>;
  id?: InputMaybe<SortEnumType>;
  insertedDate?: InputMaybe<SortEnumType>;
  isActive?: InputMaybe<SortEnumType>;
  updatedBy?: InputMaybe<SortEnumType>;
  updatedDate?: InputMaybe<SortEnumType>;
};
