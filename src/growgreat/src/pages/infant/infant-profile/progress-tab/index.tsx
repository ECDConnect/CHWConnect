import {
  getInfantCurrentVisitSelector,
  getInfantById,
  getInfantNearestPreviousVisitByOrderDate,
} from '@/store/infant/infant.selectors';
import { Button, LoadingSpinner } from '@ecdlink/ui';
import { useSelector } from 'react-redux';
import { useHistory, useLocation, useParams } from 'react-router';
import { IntroScreen } from './activity-list/intro-screen';
import { useLayoutEffect, useMemo, useState } from 'react';
import { InfantProfileParams } from '../infant-profile.types';
import { RootState } from '@/store/types';
import { getPreviousVisitInformationForInfantSelector } from '@/store/visit/visit.selectors';
import { useAppDispatch } from '@/store';
import { useWindowSize } from 'react-use';
import { activitiesTypes } from './activity-list/activities-list';
import { FollowUpWalkthroughData } from './activity-list/forms/components/follow-up';
import { useWalkthrough } from '@/context/walkthroughHookContext';
import {
  VisitActions,
  getPreviousVisitInformationForInfant,
} from '@/store/visit/visit.actions';
import { visitThunkActions } from '@/store/visit';
import { useThunkFetchCall } from '@/hooks/useThunkFetchCall';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { OfflineCard } from '@/components/offline-card/offline-card';
import { ClientTabIndex } from '@/pages/client/clients-tab/filters';
import { dummyInfantProgressData } from '../walkthrough/profile-dummy';

const HEADER_HEIGHT = 540;

export const ProgressTab = () => {
  const { walkthroughState, isWalkthroughSession } = useWalkthrough();
  const { isOnline } = useOnlineStatus();

  const { height } = useWindowSize();

  const { id: infantId } = useParams<InfantProfileParams>();

  const { isLoading: isLoadingPreviousVisitData } = useThunkFetchCall(
    'visits',
    VisitActions.GET_PREVIOUS_VISIT_INFORMATION_FOR_INFANT
  );
  const { isLoading: isLoadingSummary } = useThunkFetchCall(
    'visits',
    VisitActions.GET_INFANT_SUMMARY_BY_PRIORITY
  );

  const isLoading = isLoadingPreviousVisitData || isLoadingSummary;

  const appDispatch = useAppDispatch();

  const [isPrint, setIsPrint] = useState(false);

  const history = useHistory();
  const location = useLocation();

  const infant = useSelector((state: RootState) =>
    getInfantById(state, infantId)
  );

  const currentVisit = useSelector((state: RootState) =>
    getInfantCurrentVisitSelector(state, '', infant?.id!)
  );

  const visitIds = infant?.visits?.map((x) => x.id);
  const previousVisitData = useSelector((state: RootState) =>
    getPreviousVisitInformationForInfantSelector(state, visitIds ?? [])
  );

  const previousVisitByOrderDate = useSelector((state: RootState) =>
    getInfantNearestPreviousVisitByOrderDate(state, currentVisit, infant?.id!)
  );

  useLayoutEffect(() => {
    if (previousVisitByOrderDate?.id && previousVisitByOrderDate?.attended) {
      appDispatch(
        getPreviousVisitInformationForInfant({
          visitId: previousVisitByOrderDate?.id,
        })
      );
      appDispatch(
        visitThunkActions.getInfantSummaryByPriority({
          visitId: previousVisitByOrderDate?.id || '',
        })
      );
    } else {
    }
  }, [appDispatch, previousVisitByOrderDate]);

  const infantName = useMemo(
    () => infant?.firstName ?? infant?.user?.firstName ?? '',
    [infant]
  );
  const infantCaregiver = useMemo(
    () => infant?.caregiver || infant?.mother?.user,
    [infant]
  );
  const caregiverName = useMemo(
    () => infantCaregiver?.firstName || '',
    [infantCaregiver?.firstName]
  );

  // Fixed dummy content — never use the real infant's metrics during tour.
  const walkthroughData: FollowUpWalkthroughData = {
    progressBar: {
      message: dummyInfantProgressData.progressBar.message,
      label: dummyInfantProgressData.progressBar.label,
      value: dummyInfantProgressData.progressBar.value,
      primaryColour: dummyInfantProgressData.progressBar.primaryColour,
      secondaryColour: dummyInfantProgressData.progressBar.secondaryColour,
    },
    growCard: dummyInfantProgressData.growCard,
    weightCard: dummyInfantProgressData.weightCard,
    infoCard: {
      error: [
        {
          comment: dummyInfantProgressData.infoCard.error[0].comment,
          visitData: { visitName: activitiesTypes.pillar4 },
        },
      ],
    },
  };

  const handleCaptureClick = () => {
    setIsPrint((isPrint) => true);
  };

  // Do not clear sessionStorage — that wiped unrelated app state during tours.

  useLayoutEffect(() => {
    history.push(location.pathname, {
      activeTabIndex: ClientTabIndex.PROGRESS,
    });
  }, [history, location.pathname]);

  if (isLoading) {
    return (
      <LoadingSpinner
        size="medium"
        spinnerColor="primary"
        backgroundColor="uiLight"
        className="p-20"
      />
    );
  }

  return (
    <div
      className="pt-14"
      style={
        walkthroughState?.isTourActive ? {} : { height: height - HEADER_HEIGHT }
      }
    >
      {!isOnline ? (
        <div>
          <OfflineCard />
        </div>
      ) : (
        <>
          <div>
            <IntroScreen
              infant={infant}
              walkthroughData={
                walkthroughState?.isTourActive ? walkthroughData : undefined
              }
              headerText={`${
                !!caregiverName ? caregiverName + ' &' : ''
              } ${infantName}`}
              isPrint={isPrint}
              isFromProgressTab
            />
          </div>
          <div className="flex h-full flex-col gap-4 px-4">
            {!!previousVisitData?.visitDataStatus?.length ? (
              <>
                <Button
                  className="mt-auto"
                  type="filled"
                  color="primary"
                  textColor="white"
                  text="Download client copy"
                  icon="SaveIcon"
                  onClick={handleCaptureClick}
                />
                <Button
                  type="outlined"
                  color="primary"
                  textColor="primary"
                  text="Manage referrals"
                  icon="ClipboardListIcon"
                  onClick={() =>
                    history.push(location.pathname, {
                      activeTabIndex: ClientTabIndex.REFERRALS,
                    })
                  }
                />
              </>
            ) : (
              <Button
                className="mt-auto"
                type="filled"
                color="primary"
                textColor="white"
                text="See upcoming visits"
                icon="HomeIcon"
                onClick={() =>
                  history.push(location.pathname, {
                    activeTabIndex: ClientTabIndex.VISITS,
                  })
                }
              />
            )}
          </div>
        </>
      )}
    </div>
  );
};
