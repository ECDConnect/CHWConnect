import { gql } from '@apollo/client';

export const GetDistrictsAndStats = gql`
  query GetDistrictsAndStats {
    districtsAndStats {
      id
      name
      insertedDate
      province {
        id
        description
      }
      subDistricts {
        id
        name
      }
      totalSubDistricts
      totalClinics
      totalTeamLeads
      totalHCWs
    }
  }
`;

export const GetFilterDistricts = gql`
  query GetDistrictsForProvinceId($provinceIds: [UUID!]) {
    districtsForProvinceId(provinceIds: $provinceIds) {
      id
      name
    }
  }
`;

export const AddDistrict = gql`
  mutation AddDistrict($input: DistrictInputModelInput) {
    addDistrict(input: $input) {
      id
      name
      provinceId
    }
  }
`;

export const EditDistrict = gql`
  mutation EditDistrict($input: DistrictInputModelInput) {
    editDistrict(input: $input) {
      id
      name
      provinceId
    }
  }
`;

export const DeleteDistrict = gql`
  mutation DeleteDistrict($districtId: UUID!) {
    deleteDistrict(districtId: $districtId) {
      id
      name
      isActive
    }
  }
`;
