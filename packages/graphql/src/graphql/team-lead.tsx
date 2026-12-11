import { gql } from '@apollo/client';

export const GetAllTeamLead = gql`
  query (
    $search: String
    $clinicSearch: [String]
    $provinceSearch: [String]
    $visitSearch: [String]
    $connectUsageSearch: [String]
    $pagingInput: PagedQueryInput
    $order: [PortalUsersTLModelSortInput!]
    $subDistrictSearch: [String]
    $isActive: Boolean
  ) {
    allTeamLeads(
      search: $search
      clinicSearch: $clinicSearch
      provinceSearch: $provinceSearch
      visitSearch: $visitSearch
      connectUsageSearch: $connectUsageSearch
      pagingInput: $pagingInput
      order: $order
      subDistrictSearch: $subDistrictSearch
      isActive: $isActive
    ) {
      id
      insertedDate
      isRegistered
      clinicIds
      user {
        id
        connectUsage
        connectUsageColor
        isActive
        userName
        email
        isSouthAfricanCitizen
        verifiedByHomeAffairs
        dateOfBirth
        idNumber
        firstName
        surname
        fullName
        contactPreference
        genderId
        phoneNumber
        lockoutEnd
      }
    }
  }
`;

export const GetAllTeamLeadAdminList = gql`
  query (
    $search: String
    $clinicSearch: String
    $provinceSearch: String
    $pagingInput: PagedQueryInput
    $order: [TeamLeadSortInput!]
  ) {
    allTeamLeads(
      search: $search
      clinicSearch: $clinicSearch
      provinceSearch: $provinceSearch
      pagingInput: $pagingInput
      order: $order
    ) {
      id
      insertedDate
      user {
        isActive
        userName
        email
        idNumber
        fullName
      }
    }
  }
`;

export const CreateTeamLead = gql`
  mutation addTeamLead($input: AddTeamLeadInputModelInput) {
    addTeamLead(input: $input) {
      id
    }
  }
`;

export const UploadTeamLeads = gql`
  mutation ($file: String) {
    importTeamLeads(file: $file) {
      validationErrors {
        row
        errors
        errorDescription
      }
      createdUsers
    }
  }
`;

export const DeactivateTeamLead = gql`
  mutation DeactivateTeamLead($teamLeadId: UUID!) {
    deactivateTeamLead(teamLeadId: $teamLeadId) {
      id
      userId
      isActive
    }
  }
`;

export const TeamLeadsTemplate = gql`
  query {
    teamLeadTemplateGenerator {
      fileType
      base64File
      fileName
      extension
    }
  }
`;

export const GetTeamLeadSummary = gql`
  query GetTeamLeadSummary($teamLeadId: UUID!) {
    teamLeadSummary(teamLeadId: $teamLeadId) {
      idNumber
      phoneNumber
      whatsAppNumber
      firstName
      surname
      lastSeen
      clinicNames
      location
      totalClinics
      totalHealthCareWorkers
      totalPregnantMoms
      totalChildren
      totalMeetingReportsSubmitted
      totalInFieldVisitsCompleted
      clinics {
        id
        name
      }
      __typename
    }
  }
`;

export const GetTeamLead = gql`
  query GetAllTeamLeadById(
    $teamLeadId: UUID
    $fetchImage: Boolean = true
    $fetchRoles: Boolean = true
  ) {
    GetAllTeamLead(where: { id: { eq: $teamLeadId } }) {
      id
      welcomeMessage
      user {
        id
        isActive
        userName
        email
        isSouthAfricanCitizen
        verifiedByHomeAffairs
        dateOfBirth
        idNumber
        firstName
        surname
        fullName
        contactPreference
        genderId
        phoneNumber
        profileImageUrl @include(if: $fetchImage)
        roles @include(if: $fetchRoles) {
          id
          name
        }
      }
    }
  }
`;

export const UpdateTeamLeadMessage = gql`
  mutation UpdateTeamLeadMessage(
    $teamLeadUserId: UUID!
    $welcomeMessage: String!
  ) {
    updateTeamLeadMessage(
      teamLeadUserId: $teamLeadUserId
      welcomeMessage: $welcomeMessage
    ) {
      id
      welcomeMessage
    }
  }
`;

export const GetClinicMeetingForMonth = gql`
  query GetClinicMeetingForMonth($clinicId: UUID!) {
    clinicMeetingForMonth(clinicId: $clinicId) {
      id
      meetingDate
      dateSubmitted
      teamLeadName
      positiveStory
      reportingIssue
      totalSupportVisits
      participantsOptedOut {
        hCWId
        hCWName
      }
      participantsInField {
        hCWId
        hCWName
      }
      meetingTopic {
        title
        topicTitle
        topicContent
        infoGraphic
        knowledgeContent
        selfCareContent
      }
    }
  }
`;

export const GetAllClinicMeetings = gql`
  query GetAllClinicMeetings {
    allClinicMeetings {
      id
      meetingDate
      teamLeadId
      teamLeadName
      positiveStory
      reportingIssue
      totalSupportVisits
      clinicId
      clinicName
      dateSubmitted
      participantsOptedOut {
        hCWId
        hCWName
      }
      participantsInField {
        hCWId
        hCWName
      }
      meetingTopic {
        title
        topicTitle
        topicContent
        infoGraphic
        knowledgeContent
        selfCareContent
      }
    }
  }
`;

export const AddClinicMeeting = gql`
  mutation AddClinicMeeting($input: AddClinicMeetingInputModelInput) {
    addClinicMeeting(input: $input) {
      id
      meetingDate
      positiveStory
      reportingIssue
      totalSupportVisits
      teamLead {
        user {
          id
          fullName
        }
      }
      participantsOptedOut {
        healthCareWorkerId
      }
      participantsInField {
        healthCareWorkerId
      }
    }
  }
`;

export const GetHealthCareWorkersForClinicId = gql`
  query GetHealthCareWorkersForClinicId($clinicId: UUID!) {
    healthCareWorkersForClinicId(clinicId: $clinicId) {
      id
      user {
        id
        fullName
      }
    }
  }
`;

export const SendTeamLeadVerifyPhoneNumberSMS = gql`
  mutation SendTeamLeadVerifyPhoneNumberSMS(
    $userId: UUID!
    $pendingPhoneNumber: String
  ) {
    sendTeamLeadVerifyPhoneNumberSMS(
      userId: $userId
      pendingPhoneNumber: $pendingPhoneNumber
    ) {
      id
      pendingPhoneNumber
      phoneNumber
    }
  }
`;

export const TeamLeadById = gql`
  query GetTeamLeadById($teamLeadUserId: UUID!) {
    teamLeadById(teamLeadUserId: $teamLeadUserId) {
      id
      insertedDate
      isRegistered
      clinicIds
      user {
        id
        connectUsage
        connectUsageColor
        isActive
        userName
        email
        isSouthAfricanCitizen
        verifiedByHomeAffairs
        dateOfBirth
        idNumber
        firstName
        surname
        fullName
        contactPreference
        genderId
        phoneNumber
        lockoutEnd
      }
    }
  }
`;

export const GetAllMessageLogsForTeamLead = gql`
  query GetAllMessageLogsForTeamLead($userId: UUID!) {
    allMessageLogsForTeamLead(userId: $userId) {
      id
      fromUserId
      messageProtocol
      message
      messageTemplateType
      subject
      sentByUserId
      from
      id
      relatedToUserId
      messageDate
      messageEndDate
      readDate
      status
      cTA
      cTAText
      ordering
      action
      relatedEntities {
        relatedToEntityId
        entityType
      }
    }
  }
`;
