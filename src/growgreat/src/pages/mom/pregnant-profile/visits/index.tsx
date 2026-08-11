import React, { useCallback, useEffect, useLayoutEffect, useMemo } from 'react';
import { useWindowSize } from '@reach/window-size';

import {
  ActionModal,
  Button,
  DialogPosition,
  Divider,
  LoadingSpinner,
  RoundIcon,
  StepItem,
  Steps,
  Typography,
} from '@ecdlink/ui';
import PregnantIcon from '@/assets/svg/pregnant';
import { useHistory, useLocation } from 'react-router';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/types';
import { getPregnancyWeeks } from '@/utils/mom/pregnant.utils';
import { useAppDispatch } from '@/store';
import {
  motherActions,
  motherSelectors,
  motherThunkActions,
} from '@/store/mother';
import {
  getDateWithoutTimeZone,
  getStringFromClassNameOrId,
  useDialog,
  usePrevious,
  VisitDto,
} from '@ecdlink/core';
import { useThunkFetchCall } from '@/hooks/useThunkFetchCall';
import { MotherActions } from '@/store/mother/mother.actions';
import { useRequestResponseDialog } from '@/hooks/useRequestResponseDialog';
import { visitSteps as walkthroughSteps } from './walkthrough/steps';
import { useCalendarAddEvent } from '@/pages/calendar/components/calendar-add-event/calendar-add-event';
import {
  canStartVisit,
  getAdditionalVisitButtonVisibility,
  getSortedVisits,
  getVisitStatus,
  getVisitSubTitle,
  isVisitLessThan3DaysOld,
  isVisitComplete,
  isVisitInProgress,
  isVisitMissed,
} from '@/helpers/visit-helpers';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { staticDataSelectors } from '@/store/static-data';
import { v4 as uuidv4 } from 'uuid';

const HEADER_HEIGHT = 64;

export const Visits: React.FC = () => {
  const { height } = useWindowSize();

  const { isOnline } = useOnlineStatus();

  const history = useHistory();

  const location = useLocation();

  const appDispatch = useAppDispatch();

  const dialog = useDialog();

  const { errorDialog } = useRequestResponseDialog();

  const calendarAddEvent = useCalendarAddEvent();

  const [, , , motherId] = location.pathname.split('/');

  const mother = useSelector((state: RootState) =>
    motherSelectors.getMotherById(state, motherId)
  );

  const visits = mother?.visits || [];

  const additionalVisitType = useSelector(
    staticDataSelectors.getMotherAdditionalVisitTypes
  );

  const { isLoading } = useThunkFetchCall(
    'mothers',
    MotherActions.GET_MOTHER_VISITS
  );
  const {
    isLoading: isAddingAdditionalVisit,
    isRejected: isRejectedAdditionalVisit,
  } = useThunkFetchCall(
    'mothers',
    MotherActions.ADD_ADDITIONAL_VISIT_FOR_MOTHER
  );

  const { isLoading: isLoadingAddAdditionalVisit } = useThunkFetchCall(
    'mothers',
    MotherActions.ADD_ADDITIONAL_VISIT_FOR_MOTHER
  );
  const wasAddingAdditionalVisit = usePrevious(isAddingAdditionalVisit);

  const todayEndOfTheDay = new Date();
  todayEndOfTheDay.setHours(23, 59, 59, 999);
  const todayDateWithoutTimeZone = getDateWithoutTimeZone(
    todayEndOfTheDay.toISOString()
  );

  const currentVisit = useMemo((): VisitDto | undefined => {
    const noAttended =
      visits.filter((item) => {
        const dueDate = getDateWithoutTimeZone(item.dueDate);
        const orderDate = getDateWithoutTimeZone(item.orderDate);
        const isAttend = isVisitComplete(item);

        if (dueDate) {
          return !isAttend && dueDate >= todayDateWithoutTimeZone!;
        }

        if (orderDate) {
          return !isAttend && orderDate >= todayDateWithoutTimeZone!;
        }

        return !isAttend;
      }) || [];

    return noAttended.length
      ? noAttended.reduce((prev, curr) =>
          (prev.visitType?.order ?? 0) < (curr.visitType?.order ?? 0)
            ? prev
            : curr
        )
      : undefined;
  }, [todayDateWithoutTimeZone, visits]);

  // INFO: EC-685 - only show start visit button if today falls between planned and due date for current visit
  const plannedVisitDate =
    currentVisit && new Date(currentVisit?.plannedVisitDate);
  plannedVisitDate?.setHours(0, 0, 0, 0);

  const dueDate = currentVisit?.dueDate
    ? new Date(currentVisit?.dueDate)
    : todayEndOfTheDay;
  dueDate?.setHours(0, 0, 0, 0);

  const isFirstVisit = visits
    .filter((item) => item.visitType?.name !== 'additional_visits')
    .every((item) => !isVisitComplete(item));

  const previousVisit = useSelector((state: RootState) =>
    motherSelectors.getMotherNearestPreviousVisitByOrderDate(
      state,
      currentVisit,
      mother?.id
    )
  );

  const weeksPregnant = useMemo(
    () =>
      mother?.expectedDateOfDelivery
        ? getPregnancyWeeks(mother?.expectedDateOfDelivery)
        : 0,
    [mother?.expectedDateOfDelivery]
  );

  const insertedDate = useMemo(
    () => new Date(mother?.insertedDate || ''),
    [mother?.insertedDate]
  );

  const restartVisit = useCallback((existingVisitId: string) => {
    if (mother) {
      // add new visit to state with sync status of false
      appDispatch(
        motherActions.restartMotherVisit({
          motherId: mother.id!,
          visitId: existingVisitId,
        })
      );
      // sync visit immediately if online
      if (isOnline) {
        appDispatch(motherThunkActions.syncMotherVisits()).unwrap();
      }
      // go to new visit
      const newVisit = mother.visits?.find(
        (v) => !v.isCancelled && v.linkedVisitId === existingVisitId
      );
      if (newVisit) {
        history.push(`${location.pathname}/activities-form/${newVisit.id}`, {
          editView: true,
        });
      }
    }
  }, []);

  const anyVisitInProgress = useMemo(() => {
    return visits.some((visit) => isVisitInProgress(visit));
  }, [visits]);

  const visitSteps = useMemo(() => {
    const filteredVisits = visits.filter((item) => {
      return !isVisitComplete(item) && !item.isCancelled;
    });

    const sortedVisits = getSortedVisits(filteredVisits);
    const isToShowPastVisits = visits.length > filteredVisits.length;

    const array: StepItem[] = sortedVisits.map((item, index) => {
      const previousItem = index > 0 ? sortedVisits[index - 1] : undefined;
      const isAdditionalVisit =
        item.visitType?.normalizedName === 'Additional visits';

      const isPreviousVisitMissed = previousItem && isVisitMissed(previousItem);
      const isCurrentVisitMissed = isVisitMissed(item);

      const checkPreviousVisit =
        !previousItem ||
        isVisitComplete(previousItem) ||
        previousItem.isCancelled;

      const isVisitInProgress = !!item.startedDate && !isVisitComplete(item);
      const isLessThan3DaysOld = isVisitLessThan3DaysOld(item);

      // EC-3923 - additional visits can only be started the next day
      const showActionButtonForAdditionalVisit = isAdditionalVisit
        ? getAdditionalVisitButtonVisibility(item)
        : true;

      return {
        id: item.id,
        title: isAdditionalVisit
          ? 'Other visit'
          : item.visitType?.normalizedName || 'Visit',
        subTitle: getVisitSubTitle(item, 'mother'),
        ...((isVisitMissed(item) || isAdditionalVisit) && {
          subTitleColor: 'alertDark',
        }),
        inProgressStepIcon: 'CalendarIcon',
        type: getVisitStatus(item),
        // Need to check when the button is shown
        showActionButton: !showActionButtonForAdditionalVisit
          ? false
          : ((checkPreviousVisit &&
              (canStartVisit(item, 'mother') || isFirstVisit)) ||
              (isAdditionalVisit && isVisitComplete(previousVisit!))) &&
            !isPreviousVisitMissed,
        actionButtonIcon: 'ArrowCircleRightIcon',
        actionButtonText:
          isVisitInProgress && isLessThan3DaysOld
            ? 'Finish Visit'
            : 'Start visit',
        actionButtonOnClick: () =>
          isVisitInProgress && !isLessThan3DaysOld
            ? restartVisit(item.id)
            : history.push(`${location.pathname}/activities-form/${item?.id}`, {
                editView: true,
              }),
      };
    });

    array.unshift({
      title: isToShowPastVisits ? 'Past visits' : 'Folder opened',
      subTitle: isToShowPastVisits
        ? ''
        : `${insertedDate.getDate()} ${insertedDate.toLocaleString('default', {
            month: 'long',
          })} ${insertedDate.getFullYear()}`,
      type: 'completed',
      showActionButton: isToShowPastVisits,
      actionButtonText: 'See info',
      actionButtonTextColor: 'secondary',
      actionButtonColor: 'secondaryAccent2',
      actionButtonOnClick: () =>
        history.push(`${location.pathname}/past-visits`),
    });

    return array;
  }, [
    getSortedVisits,
    history,
    insertedDate,
    isFirstVisit,
    location.pathname,
    previousVisit,
    restartVisit,
    visits,
  ]);

  const onBookVisit = () => {
    calendarAddEvent({
      event: {
        participantUserIds: [motherId],
      },
    });
  };

  const onAddVisit = useCallback(() => {
    return dialog({
      position: DialogPosition.Middle,
      color: 'bg-white',
      render(onClose) {
        return (
          <ActionModal
            className={'mx-4'}
            title="Do you want to start the additional visit now or book a time in your calendar?"
            actionButtons={[
              {
                text: 'Start visit now',
                colour: 'primary',
                isLoading: isLoadingAddAdditionalVisit,
                disabled: isLoadingAddAdditionalVisit,
                onClick: async () => {
                  const now = new Date().toISOString();
                  const visitid = uuidv4();

                  const input: VisitDto = {
                    clientId: motherId,
                    plannedVisitDate: now,
                    actualVisitDate: now,
                    attended: false,
                    id: visitid,
                    dueDate: '',
                    isCancelled: false,
                    startedDate: '',
                    orderDate: '',
                    insertedDate: now,
                    visitType: additionalVisitType,
                    linkedVisitId: '',
                    synced: false, // set to false, to ensure it syncs
                    visitAnswers: [],
                  };

                  await appDispatch(
                    motherActions.addMotherAdditionalVisit(input)
                  );

                  if (isOnline) {
                    await appDispatch(
                      motherThunkActions.syncMotherVisits()
                    ).unwrap();
                  }

                  history.push(
                    `${location.pathname}/activities-form/${visitid}`,
                    { editView: true }
                  );

                  onClose();
                },
                type: 'filled',
                textColour: 'white',
                leadingIcon: 'HomeIcon',
              },
              {
                text: 'Book a visit',
                colour: 'primary',
                isLoading: isLoadingAddAdditionalVisit,
                disabled: isLoadingAddAdditionalVisit,
                onClick: () => {
                  onClose();
                  onBookVisit();
                },
                type: 'outlined',
                textColour: 'primary',
                leadingIcon: 'CalendarIcon',
              },
            ]}
          />
        );
      },
    });
  }, [
    appDispatch,
    dialog,
    history,
    isLoadingAddAdditionalVisit,
    location.pathname,
    motherId,
    onBookVisit,
    additionalVisitType,
  ]);

  const onRecordEvent = useCallback(
    () => history.push(`${location.pathname}/record-event`),
    [history, location.pathname]
  );

  useEffect(() => {
    if (!wasAddingAdditionalVisit && isAddingAdditionalVisit) {
      return dialog({
        color: 'transparent',
        render: () => {},
      });
    }
  }, [dialog, isAddingAdditionalVisit, wasAddingAdditionalVisit]);

  useEffect(() => {
    if (wasAddingAdditionalVisit && isRejectedAdditionalVisit) {
      errorDialog();
    }
  }, [errorDialog, isRejectedAdditionalVisit, wasAddingAdditionalVisit]);

  useLayoutEffect(() => {
    if (isOnline) {
      appDispatch(motherThunkActions.getMotherVisits({ motherId })).unwrap();
    }
  }, [appDispatch, motherId, isOnline]);

  return (
    <div className="flex flex-col" style={{ height: height - HEADER_HEIGHT }}>
      <div id={getStringFromClassNameOrId(walkthroughSteps[1].target)}>
        <div className="bg-uiBg mt-14 flex gap-2 p-4">
          <RoundIcon
            svgIcon={PregnantIcon}
            backgroundColor="tertiary"
            className="row-span-3"
          />
          <div>
            <Typography
              type="h2"
              align="left"
              weight="bold"
              text={`${mother?.user?.firstName || ''} ${
                mother?.user?.surname || ''
              }`}
              color="textDark"
              className="col-span-2"
            />
            <Typography
              className="col-span-2 row-span-2"
              type="body"
              align="left"
              weight="skinny"
              text={`${weeksPregnant} ${
                weeksPregnant > 1 ? 'weeks' : 'week'
              } pregnant`}
              color="textMid"
            />
          </div>
        </div>

        <div className="px-4 pb-4 pt-7">
          {isLoading ? (
            <LoadingSpinner
              size="big"
              spinnerColor="white"
              backgroundColor="secondary"
              className="mb-7"
            />
          ) : (
            <Steps items={visitSteps.slice(0, 3)} />
          )}
        </div>
      </div>

      {!anyVisitInProgress && (
        <div className="px-4">
          <Divider dividerType="dashed" />
          <div className="my-4 flex items-center gap-3">
            <div className="flex flex-col">
              <Typography
                type="h4"
                align="left"
                weight="bold"
                text="Other visit"
                color="textDark"
              />
              <Typography
                type="body"
                align="left"
                weight="skinny"
                text="Use this if the client needs additional support from you"
                color="textMid"
                className="text-sm"
              />
            </div>
            <Button
              type="outlined"
              color="primary"
              icon="PlusIcon"
              className="h-10 w-48"
              onClick={onAddVisit}
            >
              Add Visit
            </Button>
          </div>
          <Divider dividerType="dashed" />
        </div>
      )}
      <div className="mx-4 mt-7 mb-4 flex h-full items-end">
        <Button
          id={getStringFromClassNameOrId(walkthroughSteps[2].target)}
          type="outlined"
          color="primary"
          icon="ClipboardCheckIcon"
          className="w-full "
          onClick={onRecordEvent}
        >
          Record an event
        </Button>
      </div>
    </div>
  );
};
