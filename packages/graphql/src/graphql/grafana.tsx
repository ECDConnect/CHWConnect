import { gql } from '@apollo/client';

export const GetGrafanaAuthToken = gql`
  query GetGrafanaAuthToken {
    grafanaAuthToken {
      token
      expiresAt
    }
  }
`;
