import { useEffect, useMemo, useState } from 'react';
import { LocalStorageKeys, AuthUser, MessageLogDto } from '@ecdlink/core';
import { MailIcon, SearchIcon } from '@heroicons/react/solid';
import debounce from 'lodash.debounce';

import { GetAllMessageLogsForAdmin, GetTenantContext } from '@ecdlink/graphql';
import { useQuery, useLazyQuery } from '@apollo/client';
import {
  SearchDropDown,
  SearchDropDownOption,
  Dropdown,
  LoadingSpinner,
} from '@ecdlink/ui';
import { format } from 'date-fns';
import NavigationTable from '../../../components/navigation-table';
import { useHistory } from 'react-router';
import { MessageRoleDto, ggRoles, ssRoles } from './message';
import { TenantType } from '../../../utils/constants';
import ReactDatePicker from 'react-datepicker';

export default function MessageList() {
  const history = useHistory();

  const [tableData, setTableData] = useState<any[]>([]);
  const [authenticatedUser, setAuthenticatedUser] = useState<AuthUser>();
  const [searchValue, setSearchValue] = useState('');
  const [roleData, setRoleData] = useState<MessageRoleDto[]>([]);
  const [showFilter, setShowFilter] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedRoles, setSelectedRoles] = useState<MessageRoleDto[]>([]);
  const user = localStorage.getItem(LocalStorageKeys.user);
  const [selectedPageSize] = useState<number>(null);

  const [filterDateAdded, setFilterDateAdded] = useState(false);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [pendingStartDate, setPendingStartDate] = useState(null);
  const [pendingEndDate, setPendingEndDate] = useState(null);
  const now = new Date();
  const onChange = (dates) => {
    const [start, end] = dates;
    setPendingStartDate(start);
    setPendingEndDate(end);
  };

  const dateDropdownValue = useMemo(
    () =>
      startDate && endDate
        ? `${format(startDate, 'd MMM yy')} - ${format(endDate, 'd MMM yy')}`
        : '',
    [endDate, startDate]
  );

  useEffect(() => {
    if (user) {
      setAuthenticatedUser(JSON.parse(user));
    }
  }, [user]);

  const { data: tenantData } = useQuery(GetTenantContext, {
    fetchPolicy: 'cache-and-network',
  });

  const [getAllMessageLogsForAdmin, { data: messages, loading }] = useLazyQuery(
    GetAllMessageLogsForAdmin,
    {
      fetchPolicy: 'cache-and-network',
      variables: {
        userId: authenticatedUser?.id,
        roleIds: selectedRoles.map(({ id }) => id),
        status: statusFilter,
        startDate: showFilter ? startDate : null,
        endDate: showFilter ? endDate : null,
      },
    }
  );

  useEffect(() => {
    if (!messages) {
      getAllMessageLogsForAdmin();
    }
  }, [messages, getAllMessageLogsForAdmin]);

  const getMessageFormattedDateString = (
    messageDate: string | null | undefined
  ): string => {
    if (!messageDate) return '';
    const date = new Date(messageDate);
    return format(date, 'yyyy-MM-dd HH:mm');
  };

  const getMessageStatus = (messageDate: string | null | undefined): string => {
    if (!messageDate) return '';
    const date = new Date(messageDate);
    return date > now ? 'Scheduled' : 'Sent';
  };

  useEffect(() => {
    if (tenantData) {
      if (
        tenantData &&
        tenantData.tenantContext &&
        tenantData.tenantContext.tenantType === TenantType.ChwConnect
      ) {
        setRoleData(ggRoles);
      } else {
        setRoleData(ssRoles);
      }
    }
    if (messages) {
      const copyItems = messages.allMessageLogsForAdmin.map(
        (item: MessageLogDto, index: number) => ({
          ...item,
          message: item.message,
          subject: item.subject,
          messageDate: getMessageFormattedDateString(
            item.messageDate as any as string
          ),
          status: getMessageStatus(item.messageDate as any as string),
          id: index.toString(),
        })
      );
      setTableData(copyItems);
    }
  }, [tenantData, messages]);

  const displayMessagePanel = (message: MessageLogDto) => {
    localStorage.setItem('selectedMessage', JSON.stringify(message));

    history.push({
      pathname: '/messaging/view-message',
      state: {
        component: 'messaging',
      },
    });
  };

  const search = debounce((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchValue(e.target.value || '');
  }, 350);

  const openDatePicker = () => {
    setPendingStartDate(startDate);
    setPendingEndDate(endDate);
    setFilterDateAdded(true);
  };

  const applyDateFilter = () => {
    setStartDate(pendingStartDate);
    setEndDate(pendingEndDate);
    setFilterDateAdded(false);
    getAllMessageLogsForAdmin();
  };

  const cancelDateFilter = () => {
    setFilterDateAdded(false);
  };

  const clearFilters = () => {
    setSelectedRoles([]);
    setStatusFilter('');
    setEndDate(null);
    setStartDate(null);
    setPendingStartDate(null);
    setPendingEndDate(null);
    setFilterDateAdded(false);
    getAllMessageLogsForAdmin();
  };

  const onRoleFilterItemsChanges = (value: SearchDropDownOption<any>[]) => {
    setSelectedRoles(value.map((x) => x.value));
    getAllMessageLogsForAdmin();
  };

  if (loading) {
    return (
      <LoadingSpinner
        size="medium"
        spinnerColor="infoMain"
        backgroundColor="uiBg"
        className="my-4"
      />
    );
  }

  return (
    <div className="bg-white">
      <div className="m-5 flex flex-col">
        <div className=" pb-5 sm:flex sm:items-center sm:justify-between">
          <div className="text-body w-full sm:flex  ">
            <div className="text-body w-full flex-col sm:flex sm:justify-around">
              <div className="relative w-full">
                <span className="absolute inset-y-1/2 left-3 mr-4 flex -translate-y-1/2 transform items-center">
                  {searchValue === '' && (
                    <SearchIcon className="h-5 w-5 text-black"></SearchIcon>
                  )}
                </span>
                <input
                  className="bg-uiBg sm:text-md block w-full rounded-md py-3 pl-10 pr-3 leading-5 text-gray-900 placeholder-gray-600 focus:border-white focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-white"
                  placeholder="      Search by message text..."
                  onChange={search}
                />
              </div>
            </div>
          </div>

          <div className="mt-0  flex w-10/12 flex-row sm:ml-4  sm:mt-0">
            <div className="pr-2 ">
              <span className=" text-lg font-medium leading-6 text-gray-900">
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

            <div className="flex w-full flex-row ">
              <button
                onClick={() => displayMessagePanel(null)}
                type="button"
                className="bg-secondary hover:bg-uiMid inline-flex rounded-md border border-transparent px-4 py-2.5 text-sm font-medium text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2"
              >
                <MailIcon className="mr-4 h-5 w-5"></MailIcon> Send a new
                message
              </button>
            </div>
          </div>
        </div>

        {showFilter && (
          <div className="mb-3 flex w-full flex-row flex-wrap items-center gap-2">
            <div className="relative w-56">
              <SearchDropDown<any>
                className={'w-full'}
                menuItemClassName={
                  'focus:outline-none absolute left-0 z-30 mt-1 max-h-72 w-64 max-w-sm overflow-y-auto overflow-x-hidden whitespace-normal rounded-md border border-gray-200 bg-white shadow-lg'
                }
                options={
                  roleData.map((x) => {
                    return {
                      id: x.id ?? '',
                      value: x,
                      label: x.label,
                      disabled: false,
                    };
                  }) || []
                }
                onChange={(value) => onRoleFilterItemsChanges(value)}
                placeholder={'Role'}
                pluralSelectionText={'Roles'}
                color={'secondary'}
                multiple
                selectedOptions={selectedRoles.map((x) => {
                  return {
                    id: x.id ?? '',
                    value: x,
                    label: x.label,
                  };
                })}
                info={{
                  name: `Filter by: Role`,
                }}
              />
            </div>

            <div className="w-44">
              <Dropdown
                fillType="filled"
                textColor="white"
                fillColor="secondary"
                placeholder="Status"
                labelColor="white"
                selectedValue={statusFilter}
                list={[
                  { label: 'Scheduled', value: 'scheduled' },
                  { label: 'Sent', value: 'sent' },
                ]}
                onChange={(item) => {
                  setStatusFilter(item);
                  getAllMessageLogsForAdmin();
                }}
                className="w-full"
              />
            </div>

            <div className="relative w-56">
              <div onClick={openDatePicker}>
                <Dropdown
                  fillType="filled"
                  textColor={'textLight'}
                  fillColor={endDate ? 'secondary' : 'white'}
                  placeholder={dateDropdownValue || 'Date'}
                  labelColor={endDate ? 'white' : 'textLight'}
                  list={[]}
                  onChange={(item) => {}}
                  className="w-full text-sm text-white"
                />
              </div>
              {filterDateAdded && (
                <div className="border-uiLight absolute left-0 top-full z-20 mt-2 rounded-md border bg-white p-3 shadow-lg">
                  <ReactDatePicker
                    selected={pendingStartDate}
                    onChange={onChange}
                    startDate={pendingStartDate}
                    endDate={pendingEndDate}
                    selectsRange={true}
                    inline
                    monthsShown={2}
                    calendarClassName="messaging-list-date-range-picker"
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
                  </ReactDatePicker>
                </div>
              )}
            </div>

            <button
              onClick={clearFilters}
              type="button"
              className="text-secondary hover:bg-secondary ml-auto inline-flex items-center rounded-md border border-transparent px-4 py-2 text-sm font-medium outline-none hover:text-white"
            >
              Clear All
            </button>
          </div>
        )}

        <div className="-my-2 mb-5 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
            <div className="overflow-hidden border-b border-gray-200 shadow sm:rounded-lg">
              <NavigationTable
                columns={[
                  { field: 'message', use: 'Message text' },
                  {
                    field: 'roleNames',
                    use: 'Send to (roles)',
                    type: 'roleNames',
                  },
                  { field: 'status', use: 'Status', type: 'messageStatus' },
                  { field: 'messageDate', use: 'Scheduled date' },
                ]}
                showSearch={false}
                showSelect={false}
                rows={tableData}
                viewRow={displayMessagePanel}
                searchInput={searchValue}
                options={{
                  per_page: selectedPageSize,
                  rows: tableData?.length,
                }}
                component={'messaging'}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
