import { gql } from '@apollo/client';

export const DownLoadStatsReport = gql`
  query DownloadGGStatsFile(
    $clinicSearch: [String]
    $provinceSearch: [UUID!]
    $subDistrictSearch: [UUID!]
    $startDate: DateTime!
    $endDate: DateTime!
    $sheetSearch: String!
    $browserTimeZone: String!
  ) {
    downloadGGStatsFile(
      clinicSearch: $clinicSearch
      provinceSearch: $provinceSearch
      subDistrictSearch: $subDistrictSearch
      startDate: $startDate
      endDate: $endDate
      sheetSearch: $sheetSearch
      browserTimeZone: $browserTimeZone
    ) {
      fileType
      base64File
      fileName
      extension
    }
  }
`;
