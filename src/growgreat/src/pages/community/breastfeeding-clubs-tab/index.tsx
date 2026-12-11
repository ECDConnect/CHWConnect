import {
  ActionModal,
  Button,
  DialogPosition,
  Divider,
  LoadingSpinner,
  StackedList,
  StackedListType,
  Typography,
  UserAlertListDataItem,
} from '@ecdlink/ui';
import { NoCommunityFound } from '../0-components/no-community-found';
import { useWindowSize } from 'react-use';
import { format } from 'date-fns';
import { useHistory } from 'react-router';
import ROUTES from '@/routes/routes';
import { CommunityRouteState } from '../community.types';
import { COMMUNITY_TABS } from '../community.types';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { getAlertSeverity } from '@/utils/common/string.utils';
import { communitySelectors, communityThunkActions } from '@/store/community';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  MonthData,
  createCurrentMonthBlankData,
  getPointsDetails,
  groupBreastfeedingClubByMonth,
} from '@/utils/community/breastfeeding-clubs.utils';
import { CommunityActions } from '@/store/community/community.actions';
import { useThunkFetchCall } from '@/hooks/useThunkFetchCall';
import {
  getCommunityQuarterDescription,
  getStringFromClassNameOrId,
  useDialog,
  useSnackbar,
} from '@ecdlink/core';
import { MonthDetails } from './month-details';
import {
  COMMUNITY_WALKTHROUGH_STEPS,
  communityWalkthroughSteps,
} from '../walkthrough/steps';
import { dummy } from './dummy';
import { useCalendarAddEvent } from '@/pages/calendar/components/calendar-add-event/calendar-add-event';
import { userSelectors } from '@/store/user';
import { useWalkthroughContext } from '@/context/walkthrougContext';

export const BreastfeedingClubsTab: React.FC<
  React.PropsWithChildren<unknown>
> = () => {
  const [isToShowAll, setIsToShowAll] = useState(false);

  const clinic = useAppSelector(communitySelectors.getClinicSelector);
  const breastfeedingClubs = useAppSelector(
    communitySelectors.getBreastFeedingClubsSelector
  );
  const user = useAppSelector(userSelectors.getUser);

  const { showMessage } = useSnackbar();

  const {
    state: { run: isWalkthrough, tourActive },
  } = useWalkthroughContext();
  const useWalkthroughData = isWalkthrough || tourActive;

  const {
    isLoading: isLoadingBreastFeedingClubs,
    wasLoading: wasLoadingBreastFeedingClubs,
    isRejected: isRejectedBreastFeedingClubs,
    error: errorBreastFeedingClubs,
  } = useThunkFetchCall('community', CommunityActions.GET_BREAST_FEEDING_CLUBS);
  const {
    isLoading: isLoadingClinic,
    wasLoading: wasLoadingClinic,
    isRejected: isRejectedClinic,
    error: errorClinic,
  } = useThunkFetchCall('community', CommunityActions.GET_CLINIC_BY_ID);

  const isLoading = isLoadingBreastFeedingClubs || (!clinic && isLoadingClinic);
  const wasLoading = wasLoadingBreastFeedingClubs || wasLoadingClinic;
  const isRejected = isRejectedBreastFeedingClubs || isRejectedClinic;
  const error = errorBreastFeedingClubs || errorClinic;

  useEffect(() => {
    if (wasLoading && !isLoading && isRejected) {
      showMessage({
        message: error,
        type: 'error',
      });
    }
  }, [error, isLoading, isRejected, showMessage, wasLoading]);

  const { height } = useWindowSize();

  const history = useHistory();

  const appDispatch = useAppDispatch();

  const calendarAddEvent = useCalendarAddEvent();

  const dialog = useDialog();

  const headerHeight = 120;

  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  const { quarter } = getCommunityQuarterDescription(today);

  const endMonth = new Date(currentYear, quarter.endMonth, 1);

  const title = `Oct ${currentYear - 1} to ${format(
    endMonth,
    'MMM'
  )} ${currentYear}`;

  // Always use dummy clubs during walkthrough so QA is not caseload-dependent.
  const monthData = groupBreastfeedingClubByMonth(
    useWalkthroughData ? dummy : breastfeedingClubs ?? []
  );

  const isToAddCurrentMonthData = !monthData?.some((item) => {
    return item.month === currentMonth && item.year === currentYear;
  });

  const mergedBreastfeedingClubs = useMemo(() => {
    if (isToAddCurrentMonthData) {
      return [createCurrentMonthBlankData(), ...monthData];
    }

    return monthData;
  }, [monthData, isToAddCurrentMonthData]);

  const filteredBreastfeedingClubs = isToShowAll
    ? mergedBreastfeedingClubs
    : mergedBreastfeedingClubs?.slice(0, 5);

  const onMonthClick = useCallback(
    (monthData: MonthData) => {
      dialog({
        blocking: true,
        position: DialogPosition.Full,
        color: 'bg-white',
        render(onClose) {
          return <MonthDetails onBack={onClose} monthData={monthData} />;
        },
      });
    },
    [dialog]
  );

  const pastBreastfeedingClubs: UserAlertListDataItem[] = useMemo(
    () =>
      filteredBreastfeedingClubs?.map((item) => {
        const date = new Date(item.year, item.month, 1);

        const month = format(date, 'MMMM');

        const { points, colour } = getPointsDetails(item.data);

        return {
          title: month,
          subItem: `+ ${points}`,
          subTitle: `${item.data.length} breastfeeding clubs`,
          alertSeverity: getAlertSeverity(colour),
          titleStyle: 'text-textDark',
          avatarColor: '',
          hideAvatar: true,
          onActionClick: () => onMonthClick(item),
        } as UserAlertListDataItem;
      }) ?? [],
    [filteredBreastfeedingClubs, onMonthClick]
  );

  useEffect(() => {
    if (!!clinic?.id) {
      appDispatch(
        communityThunkActions.getBreastFeedingClubs({
          clinicId: clinic.id,
        })
      );
    }

    history.replace(ROUTES.COMMUNITY.ROOT, {
      activeTabIndex: undefined,
    });
    // trigger only once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getBreastfeedingClubEventParticipants = (): string[] => {
    const participants: string[] = [];
    if (!!clinic) {
      participants.push(...clinic.teamLeads.map((t) => t.id));
      participants.push(
        ...clinic.clinicMembers.map((c) => c.healthCareWorkerId)
      );
    }
    return participants.filter((p) => p !== user?.id);
  };

  const onAddBreastfeedingClub = () => {
    return dialog({
      blocking: true,
      position: DialogPosition.Middle,
      color: 'bg-white',
      render(onClose) {
        return (
          <ActionModal
            className="z-50"
            icon="ExclamationCircleIcon"
            iconColor="alertMain"
            iconClassName="h-10 w-10"
            title="Would you like to add a breastfeeding club or schedule one in calendar?"
            detailText="You can add a club that has already happened or schedule a club for a future date."
            actionButtons={[
              {
                text: 'Add club now',
                colour: 'primary',
                type: 'filled',
                textColour: 'white',
                leadingIcon: 'PlusCircleIcon',
                onClick: () => {
                  onClose();
                  history.push(ROUTES.COMMUNITY.BREASTFEEDING_CLUBS.ADD);
                },
              },
              {
                text: 'Schedule in calendar',
                colour: 'primary',
                type: 'outlined',
                textColour: 'primary',
                leadingIcon: 'CalendarIcon',
                onClick: () => {
                  onClose();
                  calendarAddEvent({
                    event: {
                      eventType: 'Breastfeeding club',
                      participantUserIds:
                        getBreastfeedingClubEventParticipants(),
                    },
                  });
                },
              },
            ]}
          />
        );
      },
    });
  };

  if (isLoading && !useWalkthroughData) {
    return (
      <LoadingSpinner
        className="mt-6"
        size="medium"
        spinnerColor="primary"
        backgroundColor="uiLight"
      />
    );
  }

  if (!clinic) {
    return <NoCommunityFound />;
  }

  return (
    <div
      className="overflow-auto p-4 pt-6"
      style={{
        height: useWalkthroughData ? height : height - headerHeight,
      }}
    >
      <div
        id={getStringFromClassNameOrId(
          communityWalkthroughSteps[COMMUNITY_WALKTHROUGH_STEPS.EIGHT].target
        )}
        className="flex flex-col"
        style={
          useWalkthroughData ? { height: 'fit-content' } : { height: '100%' }
        }
      >
        <Typography type="h2" text={title} />
        <Typography
          type="h3"
          color="textDark"
          text="Past breastfeeding clubs:"
          className="mb-5 mt-7"
        />
        <div>
          <StackedList
            isFullHeight={false}
            className="flex flex-col gap-2"
            type={'UserAlertList' as StackedListType}
            listItems={
              useWalkthroughData
                ? pastBreastfeedingClubs.slice(0, 2)
                : pastBreastfeedingClubs
            }
          />
        </div>
        {mergedBreastfeedingClubs.length > 5 && (
          <Button
            className="my-4"
            type="outlined"
            textColor="primary"
            color="primary"
            text={isToShowAll ? 'See fewer months' : 'See more months'}
            onClick={() => setIsToShowAll(!isToShowAll)}
          />
        )}
        <div className={`mt-auto flex flex-col gap-4`}>
          <Divider dividerType="dashed" className="mb-2" />
          <Button
            icon="PlusCircleIcon"
            type="filled"
            textColor="white"
            color="primary"
            text="Add a breastfeeding club"
            onClick={onAddBreastfeedingClub}
          />
          <Button
            className="mb-4"
            icon="ArrowCircleLeftIcon"
            type="outlined"
            textColor="primary"
            color="primary"
            text="Back to team"
            onClick={() =>
              history.push(ROUTES.COMMUNITY.ROOT, {
                activeTabIndex: COMMUNITY_TABS.TEAM.INDEX,
              } as CommunityRouteState)
            }
          />
        </div>
      </div>
    </div>
  );
};
