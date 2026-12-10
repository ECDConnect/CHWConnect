import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import {
  AlertSeverityType,
  BannerWrapper,
  StackedList,
  UserAlertListDataItem,
  SearchDropDown,
  SearchDropDownOption,
} from '@ecdlink/ui';
import { useEffect, useMemo, useState } from 'react';
import { useHistory } from 'react-router';
import ROUTES from '@/routes/routes';
import Pregnant from '@/assets/pregnant.svg';
import { getAvatarColor } from '@ecdlink/core';
import { IconInformationIndicator } from '@/components/icon-information-indicator/icon-information-indicator';
import BinocularsIcon from '@/assets/binocularsIcon.svg?react';
import SearchHeader from '@/components/search-header/search-header';
import {
  ageOptions,
  SortBy,
  sortOptions,
  filterByAge,
  filterBySort,
  searchList,
  ExtraMotherData,
  ExtraInfantData,
  ClientTabIndex,
} from '../../clients-tab/filters';
import { useVisitsDueThisWeek } from '@/hooks/useVisitsDueThisWeek';

export const PregnancyVisits: React.FC<
  React.PropsWithChildren<unknown>
> = () => {
  const [search, setSearch] = useState('');
  const [searchTextActive, setSearchTextActive] = useState(false);
  const [infantsList, setInfantsList] = useState<
    UserAlertListDataItem<ExtraInfantData>[]
  >([]);
  const [mothersList, setMothersList] = useState<
    UserAlertListDataItem<ExtraMotherData>[]
  >([]);

  const { mothersDueThisWeek } = useVisitsDueThisWeek();

  const isEmptyState = useMemo(
    () => !mothersDueThisWeek || mothersDueThisWeek.length === 0,
    [mothersDueThisWeek]
  );

  const { isOnline } = useOnlineStatus();

  const history = useHistory();

  const lowerSearch = search.toLowerCase();
  const [age, setAge] = useState<SearchDropDownOption<string>[]>([]);
  const [sortBy, setSortBy] = useState<SearchDropDownOption<SortBy>[]>([]);

  const filteredList = useMemo(() => {
    let list = [...mothersList, ...infantsList];

    list = filterByAge(list, age);
    list = filterBySort(list, sortBy);
    list = searchList(list, lowerSearch);

    return list;
  }, [mothersList, infantsList, age, sortBy, lowerSearch]);

  const goBack = () => {
    history.push(ROUTES.CLIENTS.ROOT, {
      activeTabIndex: ClientTabIndex.VISITS,
    });
  };

  useEffect(() => {
    const uniqueMothers = mothersDueThisWeek.filter((mother, index, self) =>
      mother?.user?.id
        ? index === self.findIndex((m) => m?.user?.id === mother?.user?.id)
        : false
    );
    const mothersList: UserAlertListDataItem<ExtraMotherData>[] =
      uniqueMothers.map((mother) => {
        return {
          icon: Pregnant,
          title: mother?.firstName || mother?.user?.firstName!,
          subTitle: mother.statusInfo?.subject,
          switchTextStyles: true,
          alertSeverity:
            (mother.statusInfo?.color?.toLocaleLowerCase() as AlertSeverityType) ||
            'none',
          alertSeverityNoneIcon: 'CalendarIcon',
          alertSeverityNoneColor: 'black',
          avatarColor: getAvatarColor('chwconnect') || '',
          onActionClick: () => {
            history.push(
              `${ROUTES.CLIENTS.MOM_PROFILE.ROOT}${mother?.user?.id}`
            );
          },
        };
      });

    setMothersList(mothersList);
  }, [history, mothersDueThisWeek]);

  return (
    <BannerWrapper
      showBackground={false}
      size="medium"
      renderBorder={true}
      title={'Pregnancy visits'}
      color={'primary'}
      onBack={goBack}
      displayOffline={!isOnline}
    >
      <SearchHeader<UserAlertListDataItem>
        searchItems={filteredList}
        onSearchChange={setSearch}
        isTextSearchActive={searchTextActive}
        onBack={() => setSearchTextActive(false)}
        onSearchButtonClick={() => setSearchTextActive(true)}
      >
        <SearchDropDown<string>
          displayMenuOverlay={true}
          menuItemClassName={'w-11/12 left-4 '}
          overlayTopOffset={'120'}
          options={ageOptions}
          selectedOptions={age}
          onChange={setAge}
          placeholder={'Age'}
          color={'secondary'}
          info={{
            name: `Filter by: Age`,
          }}
        />
        <SearchDropDown<SortBy>
          displayMenuOverlay={true}
          menuItemClassName={'w-11/12 left-4 '}
          overlayTopOffset={'120'}
          options={sortOptions}
          selectedOptions={sortBy}
          onChange={setSortBy}
          placeholder={'Sort by'}
          color={'secondary'}
          info={{
            name: `Sort by:`,
          }}
        />
      </SearchHeader>
      {!filteredList.length && (
        <IconInformationIndicator
          className="px-10 pt-28"
          title={
            isEmptyState ? "You don't have any pregnancy visits" : 'No results'
          }
          subTitle=""
          renderCustomIcon={<BinocularsIcon />}
        />
      )}
      <StackedList
        className="flex flex-col gap-1 px-4 pb-2 pt-4"
        listItems={filteredList}
        type={'UserAlertList'}
      />
    </BannerWrapper>
  );
};
export default PregnancyVisits;
