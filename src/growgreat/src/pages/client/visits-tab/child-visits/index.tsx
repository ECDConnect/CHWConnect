import { useEffect, useMemo, useState } from 'react';
import { useHistory } from 'react-router';
import format from 'date-fns/format';
import {
  BannerWrapper,
  StackedList,
  UserAlertListDataItem,
  SearchDropDown,
  SearchDropDownOption,
} from '@ecdlink/ui';
import ROUTES from '@/routes/routes';
import Infant from '@/assets/infant.svg';
import { getAvatarColor, InfantDto } from '@ecdlink/core';
import SearchHeader from '@/components/search-header/search-header';
import { IconInformationIndicator } from '@/components/icon-information-indicator/icon-information-indicator';
import BinocularsIcon from '@/assets/binocularsIcon.svg?react';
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

export const ChildVisits: React.FC<React.PropsWithChildren<unknown>> = () => {
  const [search, setSearch] = useState('');
  const [searchTextActive, setSearchTextActive] = useState(false);
  const [infantsList, setInfantsList] = useState<
    UserAlertListDataItem<ExtraInfantData>[]
  >([]);
  const [mothersList, setMothersList] = useState<
    UserAlertListDataItem<ExtraMotherData>[]
  >([]);

  const { infantsDueThisWeek } = useVisitsDueThisWeek();

  const isEmptyState = useMemo(
    () => !infantsDueThisWeek || infantsDueThisWeek.length === 0,
    [infantsDueThisWeek]
  );

  const history = useHistory();
  const [age, setAge] = useState<SearchDropDownOption<string>[]>([]);
  const [sortBy, setSortBy] = useState<SearchDropDownOption<SortBy>[]>([]);

  const filteredList = useMemo(() => {
    let list = [...mothersList, ...infantsList];

    list = filterByAge(list, age);
    list = filterBySort(list, sortBy);
    list = searchList(list, search.toLowerCase());

    return list;
  }, [mothersList, infantsList, age, sortBy, search]);

  const goBack = () => {
    history.push(ROUTES.CLIENTS.ROOT, {
      activeTabIndex: ClientTabIndex.VISITS,
    });
  };

  useEffect(() => {
    const infantsList: UserAlertListDataItem<ExtraInfantData>[] =
      infantsDueThisWeek.map((infant: InfantDto) => {
        return {
          icon: Infant,
          title: infant?.firstName ?? infant?.user?.firstName!,
          subTitle: infant?.user?.dateOfBirth
            ? `Birth date: ${format(
                new Date(infant?.user?.dateOfBirth!),
                'PP'
              )}`
            : `Birth date: ${format(new Date(infant?.dateOfBirth!), 'PP')}`,
          switchTextStyles: true,
          alertSeverity: 'none',
          avatarColor: getAvatarColor('chwconnect') || '',
          onActionClick: () => {
            history.push(
              `${ROUTES.CLIENTS.INFANT_PROFILE.ROOT}${infant?.user?.id}`
            );
          },
        };
      });

    setInfantsList(infantsList);
  }, [history, infantsDueThisWeek]);

  return (
    <BannerWrapper
      showBackground={false}
      size="medium"
      renderBorder={true}
      title={'Child visits'}
      color={'primary'}
      onBack={goBack}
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
            isEmptyState ? "You don't have any child visits" : 'No results'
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
export default ChildVisits;
