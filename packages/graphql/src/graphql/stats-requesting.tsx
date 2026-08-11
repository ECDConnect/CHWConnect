import { gql } from '@apollo/client';

export const RequestStatsReport = gql`
  query RequestGGStatsFile(
    $clinicSearch: [String]
    $provinceSearch: [UUID!]
    $subDistrictSearch: [UUID!]
    $startDate: DateTime!
    $endDate: DateTime!
    $sheetSearch: String!
    $browserTimeZone: String!
  ) {
    requestGGStatsFile(
      clinicSearch: $clinicSearch
      provinceSearch: $provinceSearch
      subDistrictSearch: $subDistrictSearch
      startDate: $startDate
      endDate: $endDate
      sheetSearch: $sheetSearch
      browserTimeZone: $browserTimeZone
    ) {
      requestSuccess
      userEmail
    }
  }
`;
