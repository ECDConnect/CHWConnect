import { useQuery } from '@apollo/client';
import {
  DocumentDto,
  PermissionEnum,
  usePanel,
  WorkflowStatusDto,
} from '@ecdlink/core';
import { GetAllWorkflowStatus, PersonalRecordsList } from '@ecdlink/graphql';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ContentLoader } from '../../components/content-loader/content-loader';
import UiTable from '../../components/ui-table';
import { useUser } from '../../hooks/useUser';
import DocumentPanel from './components/document-panel/document-panel';
import { SearchIcon } from '@heroicons/react/solid';
import debounce from 'lodash.debounce';
import { Dropdown, LoadingSpinner, SearchDropDownOption } from '@ecdlink/ui';

import DatePicker from 'react-datepicker';
import SearchDropDown from '../../components/dropdown/search-dropdown/search-dropdown';
import { format } from 'date-fns';

export const sortByTypeOptions: SearchDropDownOption<string>[] = [
  'MaternalCaseRecord',
  'RoadToHealthBook',
].map((item) => ({
  id: item,
  label: item,
  value: item,
}));

export const sortByClientStatusOptions: SearchDropDownOption<string>[] = [
  'Active',
  'Inactive',
].map((item) => ({
  id: item,
  label: item,
  value: item,
}));

export default function Documents() {
  const { hasPermission } = useUser();
  const [searchValue, setSearchValue] = useState('');
  const [showFilter, setShowFilter] = useState(false);
  const [types, setTypes] = useState<SearchDropDownOption<string>[]>();
  const [clientStatusValues, setClientStatusValues] =
    useState<SearchDropDownOption<string>[]>();
  const [filterDateAdded, setFilterDateAdded] = useState(false);
  const typesMapped = useMemo(() => types?.map((item) => item?.value), [types]);
  const clientStatusMapped = useMemo(
    () => clientStatusValues?.map((item) => item?.value),
    [clientStatusValues]
  );

  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [pendingStartDate, setPendingStartDate] = useState(null);
  const [pendingEndDate, setPendingEndDate] = useState(null);

  const onChange = (dates) => {
    const [start, end] = dates;
    setPendingStartDate(start);
    setPendingEndDate(end);
  };

  const openDatePicker = () => {
    setPendingStartDate(startDate);
    setPendingEndDate(endDate);
    setFilterDateAdded(true);
  };

  const applyDateFilter = () => {
    setStartDate(pendingStartDate);
    setEndDate(pendingEndDate);
    setFilterDateAdded(false);
  };

  const cancelDateFilter = () => {
    setFilterDateAdded(false);
  };

  const dateDropdownValue = useMemo(
    () =>
      startDate && endDate
        ? `${format(startDate, 'd MMM yy')} - ${format(endDate, 'd MMM yy')}`
        : '',
    [endDate, startDate]
  );

  const { data: workflowStatuses } = useQuery(GetAllWorkflowStatus, {
    fetchPolicy: 'cache-and-network',
  });
  const {
    data: newData,
    refetch,
    loading: newDataLoading,
  } = useQuery(PersonalRecordsList, {
    variables: {
      showOnlyTypes:
        typesMapped?.length > 0
          ? typesMapped
          : ['MaternalCaseRecord', 'RoadToHealthBook'],
      order: [{ updatedDate: 'DESC' }],
      pagingInput: {
        filterBy: [
          {
            fieldName: 'insertedDate',
            filterType: 'LESS_THAN_OR_EQUAL',
            value: endDate || null,
          },
          {
            fieldName: 'insertedDate',
            filterType: 'GREATER_THAN_OR_EQUAL',
            value: startDate || null,
          },
        ],
      },
      search: searchValue,
      showOnlyStatus:
        clientStatusMapped?.length > 0
          ? clientStatusMapped
          : ['Active', 'Inactive'],
    },
    fetchPolicy: 'cache-and-network',
  });

  const [tableData, setTableData] = useState<any[]>([]);

  const search = debounce((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchValue(e.target.value || '');
  }, 150);

  useEffect(() => {
    if (newData && newData?.allClientRecords) {
      const copyItems = newData?.allClientRecords?.map((item: DocumentDto) => {
        return {
          ...item,
          fullName: item.user
            ? `${item.user?.firstName} ${item.user?.surname}`
            : 'System',
          type: item.documentType?.name,
          status: item.workflowStatus?.description,
          createdByName: item?.createdByName,
          clientName: item?.clientName,
          createdDate:
            item.insertedDate !== null
              ? new Date(item.insertedDate).toISOString()
              : '',
          _view: undefined,
          _edit: undefined,
          _url: undefined,
        };
      });
      setTableData(copyItems);
    }
  }, [newData]);

  const panel = usePanel();
  const displayPanel = useCallback(
    (item: DocumentDto) => {
      const filteredStatuses = workflowStatuses?.GetAllWorkflowStatus?.filter(
        (x: WorkflowStatusDto) =>
          x?.workflowStatusType?.id ===
          item?.workflowStatus?.workflowStatusTypeId
      );
      panel({
        noPadding: true,
        title: 'View document',
        render: (onSubmit: any) => (
          <DocumentPanel
            item={item}
            workflowStatus={filteredStatuses}
            closeDialog={(result: boolean) => {
              if (result) {
                refetch();
              }

              onSubmit();
            }}
          />
        ),
      });
    },
    [panel, refetch, workflowStatuses?.GetAllWorkflowStatus]
  );

  const clearFilters = () => {
    setTypes([]);
    setClientStatusValues([]);
    setEndDate(null);
    setStartDate(null);
    setPendingStartDate(null);
    setPendingEndDate(null);
    setFilterDateAdded(false);
  };

  const displayDocument = (document: DocumentDto) => {
    window.open(document.reference, '_blank');
  };

  const renderData = useMemo(
    () =>
      newDataLoading ? (
        <LoadingSpinner
          size="big"
          className="mt-24"
          spinnerColor="secondary"
          backgroundColor="uiLight"
        />
      ) : (
        <div className="flex flex-col">
          <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
            <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
              <div className="overflow-hidden border-b border-gray-200 shadow sm:rounded-lg">
                <UiTable
                  columns={[
                    { field: 'clientName', use: 'Client' },
                    { field: 'createdByName', use: 'CHW' },
                    { field: 'type', use: 'type' },
                    { field: 'insertedDate', use: 'Date added' },
                    { field: 'clientStatus', use: 'Client status' },
                  ]}
                  rows={tableData}
                  editRow={
                    hasPermission(PermissionEnum.update_documents) &&
                    displayDocument
                  }
                  viewRow={
                    hasPermission(PermissionEnum.view_documents) && displayPanel
                  }
                  component={'cms'}
                />
              </div>
            </div>
          </div>
        </div>
      ),
    [displayPanel, hasPermission, newDataLoading, tableData]
  );

  if (tableData) {
    return (
      <div className="w-11/12 rounded-2xl bg-white p-8">
        <div className="relative mb-6 flex w-9/12 items-center rounded-2xl">
          <span className="absolute inset-y-1/2 left-3 mr-4 flex -translate-y-1/2 transform items-center">
            {searchValue === '' && (
              <SearchIcon className="h-5 w-5 text-black"></SearchIcon>
            )}
          </span>
          <input
            className="bg-adminPortalBg sm:text-md block w-full rounded-md py-3 pl-10 pr-3 leading-5 text-gray-900 placeholder-gray-600 focus:border-white focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-white"
            placeholder="      Search by email or name..."
            onChange={search}
          />
          <div className="mx-4 w-3/12">
            <span className="w-full text-lg font-medium leading-6 text-gray-900">
              <button
                onClick={() => setShowFilter(!showFilter)}
                id="dropdownHoverButton"
                className="bg-secondary focus:border-secondary focus:ring-secondary dark:bg-secondary dark:hover:bg-grey-300 dark:focus:ring-secondary inline-flex items-center rounded-lg px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-gray-300 focus:outline-none focus:ring-2"
                type="button"
              >
                Filter
                <svg
                  className="ml-2 h-4 w-4"
                  aria-hidden="true"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M19 9l-7 7-7-7"
                  ></path>
                </svg>
              </button>
            </span>
          </div>
        </div>
        {showFilter && (
          <div className="my-8 flex flex-row items-center justify-between">
            <div className="relative mr-2 flex w-72 items-center">
              <SearchDropDown<string>
                className={'w-full'}
                menuItemClassName={
                  'focus:outline-none absolute left-0 z-30 mt-1 max-h-72 w-72 max-w-sm overflow-y-auto overflow-x-hidden whitespace-normal rounded-md border border-gray-200 bg-white shadow-lg'
                }
                options={sortByTypeOptions}
                selectedOptions={types}
                onChange={setTypes}
                placeholder={'Document type'}
                multiple={true}
                color={'secondary'}
                info={{
                  name: `Document type:`,
                }}
              />
            </div>
            <div className="relative mr-2">
              <div onClick={openDatePicker}>
                <Dropdown
                  fillType="filled"
                  textColor="textLight"
                  fillColor={endDate ? 'secondary' : 'adminPortalBg'}
                  placeholder={dateDropdownValue || 'Date added'}
                  labelColor={endDate ? 'white' : 'textMid'}
                  list={[]}
                  onChange={(item) => {}}
                  className="w-56 text-sm text-white"
                />
              </div>
              {filterDateAdded && (
                <div className="border-uiLight absolute left-0 top-full z-20 mt-2 rounded-md border bg-white p-3 shadow-lg">
                  <DatePicker
                    selected={pendingStartDate}
                    onChange={onChange}
                    startDate={pendingStartDate}
                    endDate={pendingEndDate}
                    selectsRange={true}
                    inline
                    monthsShown={2}
                    calendarClassName="documents-date-range-picker"
                  >
                    <div className="flex justify-end gap-2 p-2">
                      <button
                        onClick={cancelDateFilter}
                        type="button"
                        className="text-textMid inline-flex items-center rounded-md border border-transparent px-4 py-2 text-sm font-medium outline-none hover:bg-gray-100"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={applyDateFilter}
                        disabled={!pendingStartDate || !pendingEndDate}
                        type="button"
                        className="bg-secondary hover:bg-uiMid inline-flex items-center rounded-md border border-transparent px-4 py-2 text-sm font-medium text-white outline-none disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Apply
                      </button>
                    </div>
                  </DatePicker>
                </div>
              )}
            </div>
            <div className="relative mr-2 flex items-center gap-2">
              <SearchDropDown<string>
                className={'w-full'}
                menuItemClassName={
                  'absolute left-0 right-0 z-30 mt-1 max-h-72 overflow-y-auto border border-gray-200 shadow-lg'
                }
                options={sortByClientStatusOptions}
                selectedOptions={clientStatusValues}
                onChange={setClientStatusValues}
                placeholder={'Client Status'}
                multiple={true}
                color={'secondary'}
                info={{
                  name: `Client Status:`,
                }}
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="w-full"></span>
              <span className="w-full"></span>
            </div>
            <div className="w-full">
              <button
                onClick={() => clearFilters()}
                type="button"
                className="text-secondary hover:bg-secondary inline-flex w-full items-center rounded-md border border-transparent px-4 py-2 text-sm font-medium outline-none hover:text-white"
              >
                Clear All
              </button>
            </div>
          </div>
        )}
        {renderData}
      </div>
    );
  } else {
    return <ContentLoader />;
  }
}
