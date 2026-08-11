import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DownLoadStatsReport,
  RequestStatsReport,
  GetFilterClinic,
  GetAllProvince,
  GetFilterDistricts,
  GetFilterSubDistricts,
} from '@ecdlink/graphql';

import { useLazyQuery, useQuery } from '@apollo/client';
import {
  Button,
  Dropdown,
  SearchDropDown,
  SearchDropDownOption,
  Typography,
  ActionModal,
  Dialog,
  DialogPosition,
} from '@ecdlink/ui';
import { b64toBlob } from '@ecdlink/core';
import { format } from 'date-fns';
import ReactDatePicker from 'react-datepicker';

export const sheetOptions: SearchDropDownOption<string>[] = [
  'Client Case Summary',
  'Maternal Health & Nutrition',
  'Child Health & Nutrition',
  'Referrals',
  'Other',
].map((item) => ({
  id: item,
  label: item,
  value: item,
}));

export function StatsReporting() {
  const [statsDownloaded, setStatsDownloaded] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(false);

  const [isLoadingEmail, setIsLoadingEmail] = useState(false);
  const [emailRequestData, setEmailRequestData] = useState(null);
  const [emailStatus, setEmailStatus] = useState<'success' | 'error' | null>(
    null
  );
  const [emailMessage, setEmailMessage] = useState('');
  const [showEmailModal, setShowEmailModal] = useState(false);

  const [sheetOptionsFiltered, setSheetOptionsFiltered] = useState<
    SearchDropDownOption<string>[]
  >([sheetOptions[0]]);

  const [filterDateAdded, setFilterDateAdded] = useState(false);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const onChange = (dates) => {
    const [start, end] = dates;
    setStartDate(start);
    setEndDate(end);
  };
  const CHWConnect_Data_Extracts_Codesheet =
    'https://localhost:5001/storage/unknown/CHW_Connect_Data_Extracts_Codesheet.xlsx';

  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const dateDropdownValue = useMemo(
    () =>
      startDate && endDate
        ? `${format(startDate, 'd MMM yy')} - ${format(endDate, 'd MMM yy')}`
        : '',
    [endDate, startDate]
  );

  const handleSetDateFilter = useCallback(() => {
    setFilterDateAdded(!filterDateAdded);
  }, [filterDateAdded]);

  useEffect(() => {
    if (endDate) {
      handleSetDateFilter();
    }
  }, [endDate]);

  // Provinces
  const { data: provinceData, loading: loadingProvince } = useQuery(
    GetAllProvince,
    {
      fetchPolicy: 'cache-and-network',
    }
  );
  const [provinces, setProvinces] = useState<SearchDropDownOption<string>[]>(
    []
  );
  const [provincesFiltered, setProvincesFiltered] = useState<
    SearchDropDownOption<string>[]
  >([]);
  const filteredProvinces = useMemo(
    () => provincesFiltered?.map((item) => item?.id),
    [provincesFiltered]
  );

  useEffect(() => {
    if (provinceData?.GetAllProvince?.length > 0) {
      const provincesSorted = provinceData?.GetAllProvince?.slice()?.sort(
        (a, b) =>
          a.description < b.description
            ? -1
            : a.description > b.description
            ? 1
            : 0
      );

      setProvinces(
        provincesSorted
          ?.filter((prov) => prov?.description !== 'N/A')
          ?.map((item) => {
            return {
              value: item?.id,
              label: item?.description,
              id: item?.id,
            };
          })
      );
    }
  }, [provinceData?.GetAllProvince]);

  // District
  const { data: districtData, loading: loadingDistricts } = useQuery(
    GetFilterDistricts,
    {
      variables: {
        provinceIds: provincesFiltered?.map((item) => item?.id),
      },
      fetchPolicy: 'cache-and-network',
    }
  );
  const [districts, setDistricts] = useState<SearchDropDownOption<string>[]>();
  const [districtsFiltered, setDistrictsFiltered] = useState<
    SearchDropDownOption<string>[]
  >([]);
  const filteredDistricts = useMemo(
    () => districtsFiltered?.map((item) => item?.id),
    [districtsFiltered]
  );

  useEffect(() => {
    if (districtData) {
      if (districtData?.districtsForProvinceId.length > 0) {
        const districtSorted = districtData?.districtsForProvinceId
          ?.slice()
          ?.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));

        setDistricts(
          districtSorted?.map((item) => {
            return {
              value: item?.id,
              label: item?.name,
              id: item?.id,
            };
          })
        );
      }
    } else {
      setDistricts([]);
    }
  }, [districtData, districtData?.districtsForProvinceId]);

  // Sub-district
  const { data: subDistrictData, loading: loadingSubDistricts } = useQuery(
    GetFilterSubDistricts,
    {
      variables: {
        provinceIds: provincesFiltered?.map((item) => item?.id),
        districtIds: districtsFiltered?.map((item) => item?.id),
      },
      fetchPolicy: 'cache-and-network',
    }
  );
  const [subDistricts, setSubDistricts] =
    useState<SearchDropDownOption<string>[]>();
  const [subDistrictsFiltered, setSubDistrictsFiltered] = useState<
    SearchDropDownOption<string>[]
  >([]);
  const filteredSubDistricts = useMemo(
    () => subDistrictsFiltered?.map((item) => item?.id),
    [subDistrictsFiltered]
  );

  useEffect(() => {
    if (subDistrictData) {
      if (subDistrictData?.subDistrictsForDistrictId?.length > 0) {
        const subDistrictSorted = subDistrictData?.subDistrictsForDistrictId
          ?.slice()
          ?.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
        setSubDistricts(
          subDistrictSorted?.map((item) => {
            return {
              value: item?.id,
              label: item?.name,
              id: item?.id,
            };
          })
        );
      } else {
        setSubDistricts([]);
      }
    }
  }, [subDistrictData]);

  // Clinics
  const { data: clinicData, loading: loadingClinics } = useQuery(
    GetFilterClinic,
    {
      variables: {
        provinceIds: provincesFiltered?.map((item) => item?.id),
        districtIds: districtsFiltered?.map((item) => item?.id),
        subDistrictIds: subDistrictsFiltered?.map((item) => item?.id),
      },
      fetchPolicy: 'cache-and-network',
    }
  );

  const [clinics, setClinics] = useState<SearchDropDownOption<string>[]>([]);
  const [clinicsFiltered, setClinicsFiltered] = useState<
    SearchDropDownOption<string>[]
  >([]);
  const filteredClinics = useMemo(
    () => clinicsFiltered?.map((item) => item?.label),
    [clinicsFiltered]
  );

  useEffect(() => {
    if (clinicData) {
      if (clinicData?.clinicsForFilter?.length > 0) {
        const clinicsSorted = clinicData?.clinicsForFilter
          ?.slice()
          ?.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
        setClinics(
          clinicsSorted?.map((item) => {
            return {
              value: item?.id,
              label: item?.name,
              id: item?.id,
            };
          })
        );
      } else {
        setClinics([]);
      }
    }
  }, [clinicData]);

  const queryVariables = useMemo(
    () => ({
      clinicSearch: filteredClinics,
      provinceSearch: filteredProvinces,
      subDistrictSearch: filteredSubDistricts,
      startDate: startDate,
      endDate: endDate,
      sheetSearch:
        sheetOptionsFiltered.length != 0 ? sheetOptionsFiltered[0].value : '',
      browserTimeZone: tz,
    }),
    [
      endDate,
      filteredClinics,
      filteredProvinces,
      filteredSubDistricts,
      startDate,
      sheetOptionsFiltered,
      tz,
    ]
  );

  const [downLoadStatsReport, { data: reportData }] = useLazyQuery(
    DownLoadStatsReport,
    {
      fetchPolicy: 'network-only',
      variables: queryVariables,
    }
  );

  useEffect(() => {
    if (reportData && reportData.downloadGGStatsFile) {
      setIsLoading(false);

      const b64Data = reportData.downloadGGStatsFile.base64File;
      const contentType = reportData.downloadGGStatsFile.fileType;
      const fileName = reportData.downloadGGStatsFile.fileName;
      const extension = reportData.downloadGGStatsFile.extension;
      const blob = b64toBlob(b64Data, contentType);

      const link = document.createElement('a');

      if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `${fileName}${extension}`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }

      setStatsDownloaded(true);
    }
  }, [reportData]);

  // Add the mutation hook near your other GraphQL hooks
  const [requestEmailReport] = useLazyQuery(RequestStatsReport, {
    fetchPolicy: 'network-only',
    variables: queryVariables,
  });

  // Add the email function near your other functions
  const emailData = () => {
    setIsLoadingEmail(true);
    requestEmailReport({
      variables: queryVariables,
    })
      .then((response) => {
        setIsLoadingEmail(false);
        if (response.data?.requestGGStatsFile?.requestSuccess) {
          setEmailStatus('success');
          setEmailMessage(
            `Report will be sent to ${response.data.requestGGStatsFile.userEmail}`
          );
        } else {
          setEmailStatus('error');
          setEmailMessage('Failed to request email report. Please try again.');
        }
        setShowEmailModal(true);
      })
      .catch((error) => {
        setIsLoadingEmail(false);
        setEmailStatus('error');
        setEmailMessage('An error occurred while requesting the report.');
        setShowEmailModal(true);
        console.error('Error requesting email report:', error);
      });
  };

  const clearFilters = () => {
    setProvincesFiltered([]);
    setDistrictsFiltered([]);
    setSubDistrictsFiltered([]);
    setClinicsFiltered([]);
    setEndDate(null);
    setStartDate(null);
  };

  const downloadData = () => {
    setIsLoading(true);
    downLoadStatsReport();
  };

  return (
    <div className="bg-adminPortalBg h-full rounded-2xl p-4 ">
      <div className="rounded-xl bg-white p-12">
        <span className="pl-2 font-semibold text-black">Filters:</span>
        <div className="mt-4 flex flex-row items-center justify-between sm:mt-6">
          <div className="mr-2 flex items-center gap-2">
            {!filterDateAdded && (
              <div
                className="min-w mr-2 flex items-center gap-2"
                onClick={() => setFilterDateAdded(!filterDateAdded)}
              >
                <Dropdown
                  fillType="filled"
                  textColor={'textLight'}
                  fillColor={endDate ? 'secondary' : 'white'}
                  placeholder={dateDropdownValue || 'Report Period'}
                  labelColor={endDate ? 'white' : 'textLight'}
                  list={[]}
                  onChange={(item) => {}}
                  className="w-56 text-sm text-white"
                />
              </div>
            )}

            {filterDateAdded && (
              <ReactDatePicker
                selected={startDate}
                onChange={onChange}
                startDate={startDate}
                endDate={endDate}
                selectsRange={true}
                inline
                shouldCloseOnSelect={true}
              />
            )}
            <SearchDropDown<string>
              displayMenuOverlay={true}
              className={'mr-1'}
              menuItemClassName={
                'w-11/12 left-4 h-60 overflow-y-scroll bg-adminPortalBg'
              }
              overlayTopOffset={'3'}
              options={provinces}
              selectedOptions={provincesFiltered}
              onChange={setProvincesFiltered}
              placeholder={'Province'}
              multiple={true}
              color={'secondary'}
              info={{
                name: `Provinces:`,
              }}
            />

            <SearchDropDown<string>
              displayMenuOverlay={true}
              className={'mr-1'}
              menuItemClassName={
                'w-11/12 left-4 h-60 overflow-y-scroll bg-adminPortalBg'
              }
              overlayTopOffset={'3'}
              options={districts}
              selectedOptions={districtsFiltered}
              onChange={setDistrictsFiltered}
              placeholder={'District'}
              multiple={true}
              color={'secondary'}
              info={{
                name: `Districts:`,
              }}
            />

            <SearchDropDown<string>
              displayMenuOverlay={true}
              className={'mr-1'}
              menuItemClassName={
                'w-11/12 left-4 h-60 overflow-y-scroll bg-adminPortalBg'
              }
              overlayTopOffset={'3'}
              options={subDistricts}
              selectedOptions={subDistrictsFiltered}
              onChange={setSubDistrictsFiltered}
              placeholder={'Sub-district'}
              multiple={true}
              color={'secondary'}
              info={{
                name: `Sub-districts:`,
              }}
              showSearch={true}
            />

            <SearchDropDown<string>
              displayMenuOverlay={true}
              className={'mr-1'}
              menuItemClassName={
                'w-11/12 left-4 h-60 overflow-y-scroll bg-adminPortalBg'
              }
              overlayTopOffset={'3'}
              options={clinics}
              selectedOptions={clinicsFiltered}
              onChange={setClinicsFiltered}
              placeholder={'Clinic'}
              multiple={true}
              color={'secondary'}
              info={{
                name: `Clinics:`,
              }}
              showSearch={true}
            />

            <SearchDropDown<string>
              displayMenuOverlay={true}
              className={'mr-1'}
              menuItemClassName={
                'w-11/12 left-4 h-60 overflow-y-scroll bg-adminPortalBg'
              }
              overlayTopOffset={'3'}
              options={sheetOptions}
              selectedOptions={sheetOptionsFiltered}
              onChange={setSheetOptionsFiltered}
              placeholder={'Sheet Data'}
              multiple={false}
              color={'secondary'}
              info={{
                name: `Sheet data:`,
              }}
            />

            <button
              onClick={clearFilters}
              type="button"
              className="bg-secondary hover:bg-uiLight focus:outline-none inline-flex items-center rounded-md border border-transparent px-4 py-2 text-sm font-medium text-white shadow-sm focus:ring-2 focus:ring-offset-2"
            >
              Clear all
            </button>
            <a
              href={CHWConnect_Data_Extracts_Codesheet}
              download="codesheet"
              className="bg-secondary hover:bg-uiLight focus:outline-none inline-flex items-center rounded-md border border-transparent px-4 py-2 text-sm font-medium text-white shadow-sm focus:ring-2 focus:ring-offset-2"
            >
              Download Codesheet
            </a>
          </div>
        </div>

        {/* <div
          className="mt-4"
          style={{ display: 'flex', justifyContent: 'flex-end' }}
        >
          <Button
            className={'mt-3 w-full'}
            type="filled"
            isLoading={isLoading}
            color="secondary"
            disabled={startDate === null && endDate === null}
            onClick={downloadData}
          >
            <Typography
              type="help"
              color="white"
              text={'Download report'}
            ></Typography>
          </Button>
        </div> */}
        <div
          className="mt-4"
          style={{ display: 'flex', justifyContent: 'flex-end' }}
        >
          <Button
            className={'mt-3 w-full'}
            type="filled"
            isLoading={isLoadingEmail}
            color="secondary"
            disabled={startDate === null && endDate === null}
            onClick={emailData}
          >
            <Typography
              type="help"
              color="white"
              text={'Generate report'}
            ></Typography>
          </Button>
        </div>
      </div>
      <Dialog
        className="p-20"
        stretch
        visible={showEmailModal}
        position={DialogPosition.Middle}
      >
        <ActionModal
          className="z-80"
          icon={
            emailStatus === 'success'
              ? 'CheckCircleIcon'
              : 'ExclamationCircleIcon'
          }
          iconColor="white"
          iconBorderColor={
            emailStatus === 'success' ? 'successMain' : 'errorMain'
          }
          importantText={
            emailStatus === 'success'
              ? 'You will receive a notification to download report when it is ready'
              : 'Report Request Failed'
          }
          actionButtons={[
            {
              text: 'Close',
              textColour: 'white',
              colour: emailStatus === 'success' ? 'secondary' : 'primary',
              type: 'filled',
              onClick: () => setShowEmailModal(false),
              leadingIcon: 'XIcon',
            },
          ]}
        />
      </Dialog>
    </div>
  );
}

export default StatsReporting;
