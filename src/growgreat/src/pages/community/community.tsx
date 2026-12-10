import { BannerWrapper, DialogPosition, TabItem, TabList } from '@ecdlink/ui';
import { useHistory, useLocation } from 'react-router';
import { useOnlineStatus } from '@hooks/useOnlineStatus';
import { Connect } from './connect-tab/connect';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  COMMUNITY_SESSION_STORAGE_KEY,
  COMMUNITY_TABS,
  CommunityRouteState,
} from './community.types';
import format from 'date-fns/format';
import ROUTES from '@/routes/routes';
import { TeamTab } from './team-tab';
import { LeagueTab } from './league-tab';
import { BreastfeedingClubsTab } from './breastfeeding-clubs-tab';
import { WalkthroughInfoPage } from '@/components/walkthrough/info-page';
import {
  COMMUNITY_WALKTHROUGH_STEPS,
  communityWalkthroughSteps,
} from './walkthrough/steps';
import {
  getStringFromClassNameOrId,
  useDialog,
  usePrevious,
  useSessionStorage,
} from '@ecdlink/core';
import { useSelector } from 'react-redux';
import { communitySelectors } from '@/store/community';
import { useThunkFetchCall } from '@/hooks/useThunkFetchCall';
import { CommunityActions } from '@/store/community/community.actions';
import { WalkthroughModal } from '@/components/walkthrough/modal';
import { LanguageCode } from '@/i18n/types';
import { useWalkthroughContext } from '@/context/walkthrougContext';
import { CommunityWalkthrough } from './walkthrough';

export const Community: React.FC<React.PropsWithChildren<unknown>> = () => {
  const [isFromCommunityWelcome, setIsFromCommunityWelcome] = useSessionStorage(
    COMMUNITY_SESSION_STORAGE_KEY
  );

  const [isHelpPageOpen, setIsHelpPageOpen] = useState<boolean>(false);

  const {
    setState,
    state: { run: isWalkthrough, tourActive },
  } = useWalkthroughContext();

  const wasWalkthroughSession = usePrevious(isWalkthrough || tourActive);
  const tourStartTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { isOnline } = useOnlineStatus();
  const history = useHistory();
  const { state } = useLocation<CommunityRouteState>();
  const date = format(new Date(), 'EEEE, d LLLL');

  const dialog = useDialog();

  const previousTabIndex = state?.activeTabIndex;

  const [selectedTabIndex, setSelectedTabIndex] = useState<number>(
    state?.activeTabIndex !== undefined ? state?.activeTabIndex : 0
  );

  const walkthroughAvailableLanguages: LanguageCode[] = ['en-za', 'nso']!;

  const clinic = useSelector(communitySelectors.getClinicSelector);

  const { isLoading: isLoadingClinic, wasLoading: wasLoadingClinic } =
    useThunkFetchCall('community', CommunityActions.GET_CLINIC_BY_ID);

  const tabItems: TabItem[] = [
    {
      title: COMMUNITY_TABS.TEAM.TITLE,
      initActive: true,
      child: <TeamTab forceReload={!wasWalkthroughSession} />,
    },
    {
      title: COMMUNITY_TABS.LEAGUE.TITLE,
      initActive: false,
      child: <LeagueTab />,
    },
    {
      id: getStringFromClassNameOrId(
        communityWalkthroughSteps[COMMUNITY_WALKTHROUGH_STEPS.SEVEN].target
      ),
      title: COMMUNITY_TABS.BREASTFEEDING_CLUBS.TITLE,
      initActive: false,
      child: <BreastfeedingClubsTab />,
    },
    {
      title: COMMUNITY_TABS.CONNECT.TITLE,
      initActive: false,
      child: <Connect />,
    },
  ];

  const setTabSelected = (tab: TabItem, tabIndex: number) => {
    setSelectedTabIndex(tabIndex);
  };

  const onBackHelpPage = () => {
    setIsHelpPageOpen(false);
  };

  const clearTourStartTimer = useCallback(() => {
    if (tourStartTimerRef.current) {
      clearInterval(tourStartTimerRef.current);
      tourStartTimerRef.current = null;
    }
  }, []);

  const onHelp = useCallback(() => {
    onBackHelpPage();
    clearTourStartTimer();

    // Ensure team tab (where step-0 target lives) is selected
    setSelectedTabIndex(COMMUNITY_TABS.TEAM.INDEX);
    history.replace(ROUTES.COMMUNITY.ROOT, {
      activeTabIndex: COMMUNITY_TABS.TEAM.INDEX,
    } as CommunityRouteState);

    // Prep dummy data via tourActive before Joyride runs (targets must exist first)
    setState({ run: false, tourActive: true, stepIndex: 0 });

    const targetSelector = communityWalkthroughSteps[0].target as string;

    const tryStart = () => {
      if (!document.querySelector(targetSelector)) {
        return false;
      }
      clearTourStartTimer();
      setState({ run: true, tourActive: true, stepIndex: 0 });
      return true;
    };

    requestAnimationFrame(() => {
      if (tryStart()) {
        return;
      }
      let attempts = 0;
      tourStartTimerRef.current = setInterval(() => {
        attempts += 1;
        if (tryStart() || attempts >= 40) {
          clearTourStartTimer();
          if (attempts >= 40 && !document.querySelector(targetSelector)) {
            setState({ run: false, tourActive: false, stepIndex: 0 });
          }
        }
      }, 100);
    });
  }, [clearTourStartTimer, history, setState]);

  // Only clear the start timer on unmount. Do NOT reset walkthrough state here —
  // the points step navigates to a separate route and would kill the tour mid-flow.
  // CommunityWalkthrough is also mounted on TeamPoints to continue the tour there.
  useEffect(() => {
    return () => {
      clearTourStartTimer();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFirstTimeWalkthrough = useCallback(() => {
    if (
      wasLoadingClinic &&
      !isLoadingClinic &&
      isFromCommunityWelcome === 'true'
    ) {
      setIsFromCommunityWelcome('false');
      dialog({
        position: DialogPosition.Middle,
        blocking: true,
        color: 'bg-white',
        render: (onClose) => (
          <WalkthroughModal
            availableLanguages={walkthroughAvailableLanguages}
            onStart={() => {
              onClose();
              onHelp();
            }}
            onClose={onClose}
          />
        ),
      });
    }
  }, [
    dialog,
    isFromCommunityWelcome,
    isLoadingClinic,
    onHelp,
    setIsFromCommunityWelcome,
    walkthroughAvailableLanguages,
    wasLoadingClinic,
  ]);

  // handle tab change
  useEffect(() => {
    if (
      typeof state?.activeTabIndex === 'number' &&
      previousTabIndex !== selectedTabIndex
    ) {
      setSelectedTabIndex(state?.activeTabIndex || COMMUNITY_TABS.TEAM.INDEX);
      history.replace(ROUTES.COMMUNITY.ROOT, {
        activeTabIndex: undefined,
      });
    }
  }, [history, previousTabIndex, selectedTabIndex, state?.activeTabIndex]);

  useEffect(() => {
    handleFirstTimeWalkthrough();
  }, [handleFirstTimeWalkthrough]);

  if (isHelpPageOpen) {
    return (
      <BannerWrapper
        showBackground={false}
        size="small"
        displayOffline={!isOnline}
        renderBorder
        title="Community"
        onBack={onBackHelpPage}
      >
        <WalkthroughInfoPage
          // TODO: Add more translations
          availableLanguages={['en-za', 'nso']}
          disableContentFromPortal
          sectionName="Team"
          onClose={onBackHelpPage}
          onHelp={onHelp}
        />
      </BannerWrapper>
    );
  }

  return (
    <div className="overflow-auto">
      {/* Single Joyride instance for the whole Community page (not per-tab). */}
      <CommunityWalkthrough />
      <BannerWrapper
        showBackground={false}
        size="medium"
        renderBorder
        title="Community"
        subTitle={date}
        color={'primary'}
        onBack={() => history.push(ROUTES.ROOT)}
        displayHelp={
          selectedTabIndex === COMMUNITY_TABS.TEAM.INDEX &&
          (!!clinic || isWalkthrough || tourActive) &&
          !isLoadingClinic
        }
        onHelp={() => setIsHelpPageOpen(true)}
        displayOffline={!isOnline}
      >
        <TabList
          className="bg-uiBg"
          tabItems={tabItems}
          setSelectedIndex={selectedTabIndex}
          tabSelected={(tab: TabItem, tabIndex: number) =>
            setTabSelected(tab, tabIndex)
          }
        />
      </BannerWrapper>
    </div>
  );
};
