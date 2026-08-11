import React, { useCallback, useEffect, useMemo } from 'react';
import { useWindowSize } from '@reach/window-size';

import {
  Alert,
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
import InfantIcon from '@/assets/svg/infant';
import { useHistory, useLocation, useParams } from 'react-router';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/types';
import { useAppDispatch } from '@/store';
import {
  getDateWithoutTimeZone,
  getStringFromClassNameOrId,
  useDialog,
  usePrevious,
  VisitDto,
} from '@ecdlink/core';
import { useThunkFetchCall } from '@/hooks/useThunkFetchCall';
import { format, differenceInDays } from 'date-fns';
import {
  getInfantCurrentVisitSelector,
  getInfantById,
  getInfantNearestPreviousVisitByOrderDate,
  getAllInfantEventRecordTypesSelector,
  getInfantFirstActiveChildEventSelector,
} from '@/store/infant/infant.selectors';
import { infantActions, infantThunkActions } from '@/store/infant';
import { InfantProfileParams } from '../infant-profile.types';
import { SuccessCard } from '@/components/success-card/success-card';
import { ReactComponent as CelebrateIcon } from '@/assets/celebrateIcon.svg';
import { InfantActions } from '@/store/infant/infant.actions';
import { ReactComponent as PollyImpressed } from '@/assets/pollyImpressed.svg';
import { EventRecordType } from '@ecdlink/graphql';
import { useRequestResponseDialog } from '@/hooks/useRequestResponseDialog';
import { visitSteps as walkthroughSteps } from './walkthrough/steps';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { useCalendarAddEvent } from '@/pages/calendar/components/calendar-add-event/calendar-add-event';
import {
  canStartVisit,
  getAdditionalVisitButtonVisibility,
  getVisitStatus,
  getVisitSubTitle,
  isVisitLessThan3DaysOld,
  isVisitComplete,
  isVisitInProgress,
  isVisitMissed,
} from '@/helpers/visit-helpers';
import { OfflineActionModal } from '@/components/offline-action-modal';
import ROUTES from '@routes/routes';
import { PregnantProfileRouteState } from '@/pages/mom/pregnant-profile/index.types';
import { InfantRouteState } from '@/pages/infant/infant.types';
import { v4 as uuidv4 } from 'uuid';
import { staticDataSelectors } from '@/store/static-data';

const HEADER_HEIGHT = 64;

export const filterArrayBeforeId = (arr: VisitDto[], id: string) => {
  const sortedArray = arr.sort((a, b) => {
    const dataA = Date.parse(a.orderDate);
    const dataB = Date.parse(b.orderDate);

    return dataA - dataB;
  });

  const index = sortedArray.findIndex((obj) => obj.id === id);
  return index !== -1 ? sortedArray.slice(0, index) : [];
};

export const VisitsTab: React.FC = () => {
  const { height } = useWindowSize();

  const history = useHistory();

  const location = useLocation();

  const appDispatch = useAppDispatch();

  const dialog = useDialog();

  const { errorDialog } = useRequestResponseDialog();

  const calendarAddEvent = useCalendarAddEvent();

  const { id: infantId } = useParams<InfantProfileParams>();

  const previousInfantId = usePrevious(infantId);

  const infant = useSelector((state: RootState) =>
    getInfantById(state, infantId)
  );

  const infantCaregiver = infant?.caregiver || infant?.mother?.user;

  const { isOnline } = useOnlineStatus();

  const visits = infant?.visits || [];

  const additionalVisitType = useSelector(
    staticDataSelectors.getInfantAdditionalVisitTypes
  );

  const firstEvent = useSelector((state: RootState) =>
    getInfantFirstActiveChildEventSelector(state, infantId)
  );

  const eventTypes = useSelector(getAllInfantEventRecordTypesSelector);

  const selectedOption = useMemo(
    (): EventRecordType | undefined =>
      eventTypes?.find((type) => type.id === firstEvent?.eventRecordType?.id),
    [eventTypes, firstEvent?.eventRecordType?.id]
  );
  const isChildEvent = selectedOption?.name === 'new_child_in_family';

  const currentVisit = useSelector((state: RootState) =>
    getInfantCurrentVisitSelector(state, '', infant?.id!)
  );
  const previousVisit = useSelector((state: RootState) =>
    getInfantNearestPreviousVisitByOrderDate(state, currentVisit, infant?.id!)
  );
  const isFirstVisit = visits
    .filter((item) => item.visitType?.name !== 'additional_visits')
    .every((item) => !item.attended);

  const { isLoading } = useThunkFetchCall(
    'infants',
    InfantActions.GET_INFANT_VISITS
  );
  const {
    isLoading: isAddingAdditionalVisit,
    isRejected: isRejectedAdditionalVisit,
  } = useThunkFetchCall(
    'infants',
    InfantActions.ADD_ADDITIONAL_VISIT_FOR_INFANT
  );

  const wasLoading = usePrevious(isLoading);
  const wasAddingAdditionalVisit = usePrevious(isAddingAdditionalVisit);

  const { infantName, caregiverName } = useMemo(
    () => ({
      infantName: infant?.firstName ?? infant?.user?.firstName,
      caregiverName: infantCaregiver?.firstName,
    }),
    [infantCaregiver?.firstName, infant]
  );

  // EC-685 - only show start visit button if today falls between planned and due date for current visit
  const todayEndOfTheDay = new Date();
  todayEndOfTheDay.setHours(23, 59, 59, 999);
  const todayDateWithoutTimeZone = getDateWithoutTimeZone(
    todayEndOfTheDay.toISOString()
  );

  const infantAgeDays = infant?.user?.dateOfBirth
    ? differenceInDays(todayEndOfTheDay, new Date(infant?.user?.dateOfBirth))
    : 0;

  const infantInsertedDate = useMemo(
    () => new Date(infant?.insertedDate || ''),
    [infant?.insertedDate]
  );

  const getSortedVisits = useCallback((visits: VisitDto[]) => {
    return [...visits].sort((a, b) => {
      if (!a) return 1; // undefined/null → end
      if (!b) return -1;

      const timeA = new Date(a.orderDate).getTime();
      const timeB = new Date(b.orderDate).getTime();

      if (timeA !== timeB) {
        return timeA - timeB; // earliest first
      }

      // same date → sort by visitType.order (missing → last)
      const orderA = a.visitType?.order ?? Number.MAX_SAFE_INTEGER;
      const orderB = b.visitType?.order ?? Number.MAX_SAFE_INTEGER;

      return orderA - orderB;
    });
  }, []);

  const restartVisit = useCallback(async (existingVisitId: string) => {
    if (infant) {
      // add new visit to state with sync status of false
      appDispatch(
        infantActions.restartInfantVisit({
          infantId: infant.id!,
          visitId: existingVisitId,
        })
      );
      // sync visit immediately if online
      if (isOnline) {
        await appDispatch(infantThunkActions.syncInfantVisits()).unwrap();
      }
      // go to new visit
      const newVisit = infant.visits?.find(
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
    const activeAndFutureVisits = visits.filter((item) => {
      const dueDate = getDateWithoutTimeZone(item.dueDate);
      const plannedDate = getDateWithoutTimeZone(item.plannedVisitDate);

      if (item.attended || item.isCancelled) {
        return false;
      }

      if (!!dueDate && dueDate >= todayDateWithoutTimeZone!) {
        return true;
      }

      if (
        !dueDate &&
        !!plannedDate &&
        plannedDate >= todayDateWithoutTimeZone!
      ) {
        return true;
      }
      return false;
    });

    const sortedVisits = getSortedVisits(activeAndFutureVisits);
    const isToShowPastVisits = visits.length > activeAndFutureVisits.length;

    const array: StepItem[] = sortedVisits.map((item, index) => {
      const previousItem = index > 0 ? sortedVisits[index - 1] : undefined;

      const date = new Date(item.orderDate);
      date.setHours(0, 0, 0, 0);

      const isAdditionalVisit =
        item.visitType?.normalizedName === 'Additional visits';

      const isPreviousVisitMissed = previousItem && isVisitMissed(previousItem);
      const isCurrentVisitMissed = isVisitMissed(item);
      const checkPreviousVisit =
        !previousItem ||
        previousItem.attended ||
        previousItem.isCancelled ||
        isPreviousVisitMissed;

      // EC-3923 - additional visits can only be started the next day
      const showActionButtonForAdditionalVisit = isAdditionalVisit
        ? getAdditionalVisitButtonVisibility(item)
        : true;

      const isVisitInProgress = !!item.startedDate && !isVisitComplete(item);
      const isLessThan3DaysOld = isVisitLessThan3DaysOld(item);

      return {
        id: item.id,
        title: isAdditionalVisit
          ? 'Other visit'
          : item.visitType?.normalizedName + ' visit' || 'Visit',
        subTitle: getVisitSubTitle(item, 'infant'),
        ...((isVisitMissed(item) || isAdditionalVisit) && {
          subTitleColor: 'alertDark',
        }),
        isAdditionalVisit: isAdditionalVisit,
        inProgressStepIcon: 'CalendarIcon',
        type: getVisitStatus(item),
        showActionButton: !showActionButtonForAdditionalVisit
          ? false
          : ((checkPreviousVisit &&
              (canStartVisit(item, 'mother') || isFirstVisit)) ||
              (isAdditionalVisit && isVisitComplete(previousVisit!))) &&
            !isPreviousVisitMissed,
        // showActionButton: !showActionButtonForAdditionalVisit
        //   ? false
        //   : (checkPreviousVisit && (canStartVisit(item, 'infant') || isFirstVisit)) ||
        //     (isAdditionalVisit && previousVisit?.attended),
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

    if (infantId !== 'undefined' && visits.length !== 0) {
      array.unshift({
        title: isToShowPastVisits ? 'Past visits' : 'Folder opened',
        subTitle: isToShowPastVisits
          ? ''
          : `${infantInsertedDate.getDate()} ${infantInsertedDate.toLocaleString(
              'default',
              {
                month: 'long',
              }
            )} ${infantInsertedDate.getFullYear()}`,
        type: 'completed',
        showActionButton: isToShowPastVisits,
        actionButtonText: 'See info',
        actionButtonTextColor: 'secondary',
        actionButtonColor: 'secondaryAccent2',
        actionButtonOnClick: () =>
          history.push(`${location.pathname}/past-visits`),
      });
    }

    return array;
  }, [
    getSortedVisits,
    history,
    infantInsertedDate,
    location.pathname,
    todayDateWithoutTimeZone,
    visits,
    infantId,
  ]);

  const isCompletedAllVisits = useMemo(
    () => visitSteps.length === 1,
    [visitSteps.length]
  );

  const onBookVisit = () => {
    calendarAddEvent({
      event: {
        participantUserIds: [infantId],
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
            className={'z-10 mx-4'}
            title="Do you want to start the additional visit now or book a time in your calendar?"
            actionButtons={[
              {
                text: 'Start visit now',
                colour: 'primary',
                onClick: async () => {
                  const now = new Date().toISOString();
                  const visitid = uuidv4();

                  const input: VisitDto = {
                    clientId: infantId,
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
                    infantActions.addInfantAdditionalVisit(input)
                  );

                  if (isOnline) {
                    await appDispatch(
                      infantThunkActions.syncInfantVisits()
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
  }, [appDispatch, dialog, history, infantId, location.pathname]);

  const onRecordEvent = useCallback(
    () => history.push(`${location.pathname}/record-event`),
    [history, location.pathname]
  );

  const on1000days = useCallback(
    () =>
      dialog({
        blocking: false,
        position: DialogPosition.Middle,
        color: 'bg-white',
        render: (onClose) => {
          return (
            <ActionModal
              className="z-50"
              title="Great job!"
              detailText={`You supported ${infantName} ${
                !caregiverName ? 'and' + caregiverName : ''
              } through the First 1000 Days and ensured ${infantName} has the best possible start in life.

          You can continue to visit and support this family.`}
              customIcon={
                <div>
                  <PollyImpressed className="mb-3 h-24 w-24" />
                </div>
              }
              actionButtons={[
                {
                  colour: 'primary',
                  text: 'Close',
                  textColour: 'primary',
                  type: 'outlined',
                  leadingIcon: 'XIcon',
                  onClick: onClose,
                },
              ]}
            />
          );
        },
      }),
    [caregiverName, dialog, infantName]
  );

  const renderContent = useMemo(() => {
    if (isLoading || isAddingAdditionalVisit) {
      return (
        <LoadingSpinner
          size="big"
          spinnerColor="white"
          backgroundColor="secondary"
          className="mb-7"
        />
      );
    }

    return (
      <>
        {infantId !== 'undefined' && isCompletedAllVisits && (
          <SuccessCard
            className="mb-7"
            customIcon={<CelebrateIcon className="h-14	w-14" />}
            text="Finished all visits!"
            color="successMain"
          />
        )}
        <Steps items={visitSteps.slice(0, 3)} />
      </>
    );
  }, [
    isAddingAdditionalVisit,
    isCompletedAllVisits,
    isLoading,
    visitSteps,
    infantId,
  ]);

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

  useEffect(() => {
    if (
      wasLoading &&
      !isLoading &&
      infantAgeDays >= 1000 &&
      !infant?.visitInfo?.completed24MonthVisits
    ) {
      if (isCompletedAllVisits) {
        on1000days();
      }

      if (isOnline) {
        appDispatch(
          infantThunkActions.updateInfant({
            id: infantId,
            input: {
              completed24MonthVisits: true,
              dateOfBirth: infant?.user?.dateOfBirth,
            },
          })
        );
      }
    }
  }, [
    appDispatch,
    infant?.visitInfo?.completed24MonthVisits,
    infant?.user?.dateOfBirth,
    infantAgeDays,
    infantId,
    isCompletedAllVisits,
    isLoading,
    on1000days,
    wasLoading,
  ]);

  const nextVisitToDo: any = visitSteps.filter(
    (step) => step.type === 'todo'
  )[0];

  const displayOfflineAlert = () => {
    dialog({
      position: DialogPosition.Middle,
      color: 'bg-white',
      render: (onClose) => <OfflineActionModal onClose={onClose} />,
    });
  };

  const handleOnChildFolder = () => {
    if (isOnline) {
      const historyState: PregnantProfileRouteState & InfantRouteState = {
        isInfantEvent: true,
        motherId: infant?.caregiver?.id,
        linkedInfantId: infantId,
        recordEventInput: {
          eventRecordTypeId: firstEvent?.eventRecordType?.id!,
          infantId,
          notes: firstEvent?.notes || '',
        },
      };
      if (isChildEvent) {
        history.push(ROUTES.INFANT_REGISTER, historyState);
      } else {
        history.push(ROUTES.MOM_REGISTER, historyState);
      }
    } else {
      displayOfflineAlert();
    }
  };

  useEffect(() => {
    if (!previousInfantId && !!infantId && isOnline) {
      appDispatch(infantThunkActions.getInfantVisits({ infantId }));
      appDispatch(
        infantThunkActions.getEventRecordsByClientId({ clientId: infantId })
      );
    }
  }, [appDispatch, eventTypes, infantId, previousInfantId, isOnline]);

  return (
    <div className="flex flex-col" style={{ height: height - HEADER_HEIGHT }}>
      <div id={getStringFromClassNameOrId(walkthroughSteps[1].target)}>
        <div className="bg-uiBg mt-14 flex items-center gap-2 p-4">
          <RoundIcon
            svgIcon={InfantIcon}
            backgroundColor="tertiary"
            className="row-span-3"
          />
          <div>
            <Typography
              type="h2"
              align="left"
              weight="bold"
              text={`${
                infantCaregiver?.firstName
                  ? infantCaregiver?.firstName + ' & '
                  : ''
              }${infant?.firstName || infant?.user?.firstName || ''} `}
              color="textDark"
              className="col-span-2"
            />
          </div>
        </div>
        <div className="px-4 pb-4 pt-7">{renderContent}</div>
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
      {firstEvent && (
        <div className="mx-4 flex flex-col items-center justify-center">
          <Alert
            type="info"
            title={`Would you like to register a new ${
              isChildEvent ? 'child' : 'pregnant'
            } client?`}
            titleColor="infoDark"
            className="mt-2 flex items-center justify-center"
            list={[
              `You recorded the event: "${
                selectedOption?.description || ''
              }" on ${format(
                new Date(firstEvent?.insertedDate!),
                'dd MMM yyyy'
              )}`,
            ]}
            button={
              <Button
                color="primary"
                type="filled"
                size="small"
                text={`Open ${isChildEvent ? 'child' : 'pregnant mom'} folder`}
                icon="FolderAddIcon"
                textColor="white"
                onClick={() => handleOnChildFolder()}
              />
            }
          />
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
