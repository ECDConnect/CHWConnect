import { useQuery } from '@apollo/client';
import debounce from 'lodash.debounce';
import {
  PermissionEnum,
  RoleSystemNameEnum,
  usePanel,
  UserDto,
} from '@ecdlink/core';
import { UserList, getUserCount } from '@ecdlink/graphql';
import { useEffect, useMemo, useState } from 'react';
import { ContentLoader } from '../../../../components/content-loader/content-loader';
import { useUser } from '../../../../hooks/useUser';
import UserPanelCreate from '../../components/user-panel-create/user-panel-create';
import {
  ChevronDownIcon,
  ChevronUpIcon,
  PlusIcon,
  SearchIcon,
} from '@heroicons/react/solid';
import {
  Dropdown,
  SearchDropDown,
  SearchDropDownOption,
  Typography,
} from '@ecdlink/ui';
import { useHistory, useLocation } from 'react-router';
import ReactDatePicker from 'react-datepicker';
import { endOfDay, format, startOfDay } from 'date-fns';
import { AdminTypes, Status } from './applications-admins.types';
import UiTable from './components/ui-table';

export const sortByTypeOptions: SearchDropDownOption<string>[] = [
  AdminTypes?.ContentManager,
  AdminTypes?.SuperAdmin,
  AdminTypes?.DesignManager,
  AdminTypes?.Administrator,
].map((item) => ({
  id: item,
  label: item,
  value: item,
}));

export const sortByClientStatusOptions: SearchDropDownOption<string>[] = [
  Status?.ACTIVE,
  Status?.INACTIVE,
].map((item) => ({
  id: item,
  label: item,
  value: item,
}));

export default function ApplicationAdmins() {
  const history = useHistory();
  const location = useLocation();

  const { hasPermission, user } = useUser();
  const isSuperAdmin = user?.roles?.some(
    (role: any) => role.systemName === AdminTypes.SuperAdmin
  );

  const [searchValue, setSearchValue] = useState('');
  const [tableData, setTableData] = useState<any[]>([]);

  const panel = usePanel();
  const [statusFilter, setStatusFilter] = useState<
    SearchDropDownOption<string>[]
  >([sortByClientStatusOptions[0]]);
  const [showFilter, setShowFilter] = useState(false);

  const [selectedPage, setSelectedPage] = useState<number>(1);
  const [selectedPageSize] = useState<number>(20);
  const [types, setTypes] = useState<SearchDropDownOption<string>[]>([]);

  const [filterDateAdded, setFilterDateAdded] = useState(false);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [pendingStartDate, setPendingStartDate] = useState(null);
  const [pendingEndDate, setPendingEndDate] = useState(null);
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

  const openDatePicker = () => {
    setPendingStartDate(startDate);
    setPendingEndDate(endDate);
    setFilterDateAdded(true);
  };

  const applyDateFilter = () => {
    setStartDate(pendingStartDate);
    setEndDate(pendingEndDate);
    setFilterDateAdded(false);
    setSelectedPage(1);
  };

  const cancelDateFilter = () => {
    setFilterDateAdded(false);
  };

  const clearFilters = () => {
    setTypes([]);
    setEndDate(null);
    setStartDate(null);
    setPendingStartDate(null);
    setPendingEndDate(null);
    setStatusFilter([]);
    setSelectedPage(1);
  };

  const isActiveFilter = useMemo(() => {
    if (statusFilter?.length === 1) {
      return statusFilter[0]?.value === Status?.ACTIVE;
    }
    return null;
  }, [statusFilter]);

  const queryVariables = useMemo(
    () => ({
      search: searchValue,
      isActive: isActiveFilter,
      order: [{ insertedDate: 'DESC' }, { fullName: 'DESC' }],
      pagingInput: {
        pageNumber: selectedPage,
        pageSize: selectedPageSize,
        filterBy: [
          {
            fieldName: 'ADMINISTRATOR',
            filterType: 'EQUALS',
            value: 'true',
          },
          ...(startDate && endDate
            ? [
                {
                  fieldName: 'InsertedDate',
                  filterType: 'GREATER_THAN_OR_EQUAL',
                  value: startOfDay(startDate).toISOString(),
                },
                {
                  fieldName: 'InsertedDate',
                  filterType: 'LESS_THAN_OR_EQUAL',
                  value: endOfDay(endDate).toISOString(),
                },
              ]
            : []),
        ],
      },
    }),
    [
      searchValue,
      isActiveFilter,
      selectedPage,
      selectedPageSize,
      startDate,
      endDate,
    ]
  );

  const { data, refetch, loading } = useQuery(UserList, {
    variables: queryVariables,
    fetchPolicy: 'network-only',
  });

  const { data: countData } = useQuery(getUserCount, {
    variables: {
      search: searchValue,
      isActive: isActiveFilter,
      pagingInput: queryVariables.pagingInput,
    },
    fetchPolicy: 'network-only',
  });
  const totalRows: number = countData?.countUsers ?? 0;

  useEffect(() => {
    history.replace({
      pathname: location.pathname,
      state: { queryVariables },
    });
  }, [history, location.pathname, queryVariables]);

  useEffect(() => {
    if (data?.users) {
      const copyItems = data?.users;
      const modifiedData = copyItems
        .map((obj: { [x: string]: any; __typename: any; roles: any }) => {
          const newUserData = {
            ...obj,
            displayColumnIdPassportEmail:
              obj?.email || obj?.userName || obj?.idNumber || '',
          };

          const { __typename: _, roles, ...rest } = newUserData;
          const modifiedRoles = roles.map(
            (role: { [x: string]: any; __typename: any }) => {
              const { __typename: __, ...roleRest } = role;
              return roleRest;
            }
          );
          return { ...rest, roles: modifiedRoles };
        })
        ?.slice()
        ?.sort((a, b) =>
          a.insertedDate > b.insertedDate
            ? -1
            : a.insertedDate < b.insertedDate
            ? 1
            : 0
        );

      setTableData(modifiedData);
    }
  }, [data?.users]);

  const displayUserPanel = () => {
    panel({
      noPadding: true,
      title: '',
      render: (onSubmit: any) => (
        <UserPanelCreate
          key={`inviteAdminUser`}
          closeDialog={(userCreated: boolean) => {
            onSubmit();
            if (userCreated) {
              refetch();
              // TODO: Use actual pagination when table component supports it.
              // refetchCount();
            }
          }}
        />
      ),
    });
  };

  const viewSelectedRow = (selectedRow: any) => {
    const role = selectedRow?.roles?.filter(
      (item) => item?.name !== RoleSystemNameEnum.CHW
    );
    localStorage.setItem(
      'selectedUser',
      selectedRow?.userId ?? selectedRow?.id
    );
    history.push({
      pathname: '/users/view-user',
      state: {
        component: role?.[0]?.name,
        userId: selectedRow?.userId,
      },
    });
  };

  const mapUserTableItem = (user: UserDto) => {
    return {
      ...user,
      fullName: `${user.firstName} ${user.surname}`,
    };
  };

  const search = useMemo(
    () =>
      debounce((e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchValue(e.target.value || '');
        setSelectedPage(1);
      }, 400),
    []
  );

  const hasDateFilter = useMemo(() => (!startDate ? 0 : 1), [startDate]);
  const numberOfFilters = useMemo(
    () => statusFilter?.length + types?.length + hasDateFilter,
    [statusFilter?.length, types?.length, hasDateFilter]
  );

  const renderFilterButtonText = useMemo(() => {
    if (numberOfFilters) {
      if (numberOfFilters === 1) {
        return `${numberOfFilters} Filter`;
      }
      return `${numberOfFilters} Filters`;
    }

    return 'Filter';
  }, [numberOfFilters]);

  if (tableData) {
    return (
      <div>
        <div className="flex flex-col">
          <div className="pb-5 sm:flex sm:items-center sm:justify-between">
            <div className="text-body w-11/12 sm:flex  sm:justify-around">
              <div className="text-body w-11/12 flex-col sm:flex sm:justify-around">
                <div className="relative w-full">
                  <span className="absolute inset-y-1/2 left-3 mr-4 flex -translate-y-1/2 transform items-center">
                    {searchValue === '' && (
                      <SearchIcon className="h-5 w-5 text-black"></SearchIcon>
                    )}
                  </span>
                  <input
                    className="sm:text-md block w-full rounded-md bg-white py-3 pl-10 pr-3 leading-5 text-gray-900 placeholder-gray-600 focus:border-white focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-white"
                    placeholder="      Search by email or name..."
                    onChange={search}
                  />
                </div>
                {showFilter && (
                  <div className="mt-4 flex flex-row items-center gap-2 sm:mt-6">
                    <div className="relative flex items-center">
                      <SearchDropDown<string>
                        className={'w-full rounded-lg'}
                        menuItemClassName={
                          'focus:outline-none absolute left-0 z-30 mt-1 max-h-72 w-64 max-w-sm overflow-y-auto overflow-x-hidden whitespace-normal rounded-md border border-gray-200 bg-white shadow-lg'
                        }
                        options={sortByTypeOptions}
                        selectedOptions={types}
                        onChange={setTypes}
                        placeholder={'Admin type'}
                        multiple={true}
                        color={'secondary'}
                        info={{
                          name: `Admin type:`,
                        }}
                      />
                    </div>
                    <div className="relative flex items-center">
                      <div onClick={openDatePicker}>
                        <Dropdown
                          fillType="filled"
                          textColor={'textLight'}
                          fillColor={endDate ? 'secondary' : 'white'}
                          placeholder={dateDropdownValue || 'Date invited'}
                          labelColor={endDate ? 'white' : 'textLight'}
                          list={[]}
                          onChange={(item) => {}}
                          className="w-44 text-sm text-white"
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
                            calendarClassName="application-admins-date-range-picker"
                          />
                          <div className="mt-2 flex justify-end gap-2">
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
                        </div>
                      )}
                    </div>

                    <div className="relative flex items-center">
                      <SearchDropDown<string>
                        className={'w-full'}
                        menuItemClassName={
                          'focus:outline-none absolute left-0 z-30 mt-1 max-h-72 w-64 max-w-sm overflow-y-auto overflow-x-hidden whitespace-normal rounded-md border border-gray-200 bg-white shadow-lg'
                        }
                        options={sortByClientStatusOptions}
                        selectedOptions={statusFilter}
                        onChange={(value) => {
                          setStatusFilter(value);
                          setSelectedPage(1);
                        }}
                        placeholder={'Status'}
                        multiple={true}
                        color={'secondary'}
                        info={{
                          name: `Status:`,
                        }}
                      />
                    </div>

                    <div className="z-20 ml-auto">
                      <button
                        onClick={clearFilters}
                        type="button"
                        className="text-secondary hover:bg-secondary inline-flex w-full items-center rounded-md border border-transparent px-4 py-2 text-sm font-medium outline-none hover:text-white  "
                      >
                        Clear All
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="mx-4 w-3/12">
                <span className="w-full text-lg font-medium leading-6 text-gray-900">
                  <button
                    onClick={() => setShowFilter(!showFilter)}
                    id="dropdownHoverButton"
                    className={`${
                      numberOfFilters
                        ? ' bg-secondary'
                        : 'border-secondary border-2 bg-white'
                    } focus:border-secondary focus:ring-secondary dark:bg-secondary dark:hover:bg-grey-300 dark:focus:ring-secondary inline-flex items-center rounded-lg px-4 py-2.5 text-center text-sm font-medium focus:outline-none ${
                      numberOfFilters ? 'text-white' : 'text-textMid'
                    } hover:bg-gray-300 focus:ring-2`}
                    type="button"
                  >
                    <div className="flex items-center gap-1">
                      <Typography
                        className="truncate"
                        type="help"
                        color={numberOfFilters ? 'white' : 'textLight'}
                        text={renderFilterButtonText}
                      />
                      {!showFilter ? (
                        <span>
                          <ChevronDownIcon
                            className={`h-6 w-6 ${
                              numberOfFilters ? 'text-white' : 'text-textLight'
                            }`}
                          />
                        </span>
                      ) : (
                        <span>
                          <ChevronUpIcon
                            className={`h-6 w-6 ${
                              numberOfFilters ? 'text-white' : 'text-textLight'
                            }`}
                          />
                        </span>
                      )}
                    </div>
                  </button>
                </span>
              </div>
            </div>

            <div className="mt-3 justify-end sm:ml-4 sm:mt-0">
              {hasPermission(PermissionEnum.create_user) && isSuperAdmin && (
                <button
                  onClick={displayUserPanel}
                  type="button"
                  className="bg-secondary hover:bg-uiLight inline-flex w-full items-center rounded-md border border-transparent px-4 py-2 text-sm font-medium text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2"
                >
                  <PlusIcon className="mr-4 h-5 w-5"> </PlusIcon>
                  Create Administrator
                </button>
              )}
            </div>
          </div>

          <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
            <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
              <div className="overflow-hidden border-b border-gray-200 shadow sm:rounded-lg">
                <UiTable
                  columns={[
                    {
                      field: 'displayColumnIdPassportEmail',
                      use: 'Email/Username/Id',
                    },
                    { field: 'fullName', use: 'name' },
                    { field: 'roles', use: 'Admin type' },
                    { field: 'insertedDate', use: 'Date Invited' },
                    { field: 'isActive', use: 'Active' },
                  ]}
                  viewRow={viewSelectedRow}
                  rows={tableData}
                  sendRow={true}
                  options={{
                    per_page: selectedPageSize,
                    rows: tableData?.length,
                  }}
                  component={'administrators'}
                  isLoading={loading}
                  refetchData={refetch}
                  showDeactivateButton={isSuperAdmin ? true : false}
                  totalRows={totalRows}
                  currentPage={selectedPage}
                  pageSize={selectedPageSize}
                  onPageChange={(page) => setSelectedPage(Math.max(page, 1))}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  } else {
    return <ContentLoader />;
  }
}
