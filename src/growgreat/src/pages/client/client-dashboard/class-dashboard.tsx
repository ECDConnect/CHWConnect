import {
  getStringFromClassNameOrId,
  useDialog,
  usePrevious,
} from '@ecdlink/core';
import {
  ActionModal,
  BannerWrapper,
  DialogPosition,
  TabItem,
  TabList,
} from '@ecdlink/ui';
import format from 'date-fns/format';
import {
  useEffect,
  useState,
  useCallback,
  useMemo,
  useLayoutEffect,
} from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { useOnlineStatus } from '@hooks/useOnlineStatus';
import { useAppDispatch } from '@store';
import { analyticsActions } from '@store/analytics';
import {
  ClientDashboardRouteState,
  HcwTabIndex,
  HcwTabNames,
  tabKeyMap,
} from './class-dashboard.types';
import { ClientList } from '../clients-tab/client-list';
import { VisitList } from '../visits-tab/visit-dashboard';
import { HighlightsTab } from '../highlights-tab/highlights-tab';
import { ReactComponent as PollyNeutral } from '@/assets/pollyNeutral.svg';
import { useSelector } from 'react-redux';
import {
  healthCareWorkerActions,
  healthCareWorkerSelectors,
} from '@/store/healthCareWorker';
import { UpdateHealthCareWorkerTabsInputModelInput } from '@ecdlink/graphql';
import { updateHealthCareWorkerTabs } from '@/store/healthCareWorker/healthCareWorker.actions';
import {
  WalkthroughInfoPage,
  WalkthroughInfoPageProps,
} from '@/components/walkthrough/info-page';
import ROUTES from '@/routes/routes';
import { clientSteps } from '../clients-tab/walkthrough/steps';
import { getInfants } from '@/store/infant/infant.selectors';
import { getMothers } from '@/store/mother/mother.selectors';
import { multipleClientsSteps } from '../clients-tab/walkthrough/steps_multiple_clients';
import { useThunkFetchCall } from '@/hooks/useThunkFetchCall';
import { CaregiverActions } from '@/store/caregiver/caregiver.actions';
import { MotherActions } from '@/store/mother/mother.actions';
import { InfantActions } from '@/store/infant/infant.actions';
import { useWalkthroughContext } from '@/context/walkthrougContext';
import { Step } from 'react-joyride';
import ClientsWrapper from '../clients-tab/walkthrough/clients-wrapper';
import { detectFalseToTrueTabs } from '@/utils/common/detectFalseToTrue.utils';

export const ClassDashboard: React.FC = () => {
  const [isInfoPage, setIsInfoPage] = useState(false);
  const { setState, state: walkthroughState } = useWalkthroughContext();
  const appDispatch = useAppDispatch();
  const { state } = useLocation<ClientDashboardRouteState>();
  const previousActiveTab = usePrevious(state?.activeTabIndex);
  const { isOnline } = useOnlineStatus();
  const dialog = useDialog();
  const history = useHistory();
  const location = useLocation();

  const date = format(new Date(), 'EEEE, d LLLL');

  const infants = useSelector(getInfants);
  const mothers = useSelector(getMothers);

  const { isLoading: isLoadingCaregivers } = useThunkFetchCall(
    'caregivers',
    CaregiverActions.GET_CAREGIVER_CLIENTS
  );
  const { isLoading: isLoadingMothers } = useThunkFetchCall(
    'mothers',
    MotherActions.GET_MOTHERS
  );
  const { isLoading: isLoadingInfants } = useThunkFetchCall(
    'infants',
    InfantActions.GET_INFANTS
  );

  const isLoading = isLoadingCaregivers || isLoadingMothers || isLoadingInfants;

  const totalClients = infants.length + mothers.length;

  const healthCareWorker = useSelector(
    healthCareWorkerSelectors?.getHealthCareWorker
  );

  const tabItems: TabItem[] = [
    {
      title: HcwTabNames.Clients,
      initActive: true,
      index: HcwTabIndex.CLIENT,
      child: <ClientList />,
    },
    {
      title: HcwTabNames.Visits,
      initActive: false,
      index: HcwTabIndex.VISIT,
      child: <VisitList />,
    },
    {
      title: HcwTabNames.Highlights,
      initActive: false,
      index: HcwTabIndex.HIGHLIGHTS,
      child: <HighlightsTab />,
    },
  ];

  const { infoPageSection, infoPageTitle } = useMemo((): {
    steps: Step[];
    infoPageTitle: string;
    infoPageSection: WalkthroughInfoPageProps['sectionName'];
    hideJoyRideBorders?: boolean;
    displayExtraComponent?: boolean;
  } => {
    let _clientSteps = clientSteps;
    if (totalClients > 4) {
      _clientSteps = multipleClientsSteps;
    }

    const lastStepIndex = _clientSteps.length - 1;

    return {
      steps: _clientSteps,
      infoPageTitle: 'Clients',
      infoPageSection: 'Client folders',
      hideJoyRideBorders: walkthroughState.stepIndex === lastStepIndex,
      displayExtraComponent: true,
    };
  }, [totalClients, walkthroughState.stepIndex]);

  const onHelp = useCallback(() => {
    setIsInfoPage(false);
    setTimeout(() => {
      setState({ run: true, tourActive: true, stepIndex: 0 });
    }, 80);
  }, [setState]);

  const backToDashboard = useCallback(() => {
    if (isInfoPage) {
      return setIsInfoPage(false);
    }

    return history.push('/');
  }, [history, isInfoPage]);

  const updateClickedTab = useCallback(
    (tab?: TabItem) => {
      if (!healthCareWorker) return;

      const prev: UpdateHealthCareWorkerTabsInputModelInput = {
        clickedDashboardClientsTab:
          healthCareWorker.clickedDashboardClientsTab ?? false,
        clickedDashboardClientsTabB:
          healthCareWorker.clickedDashboardClientsTabB ?? false,
        clickedDashboardVisitsTab:
          healthCareWorker.clickedDashboardVisitsTab ?? false,
        clickedDashboardHighlightsTab:
          healthCareWorker.clickedDashboardHighlightsTab ?? false,
      };

      let next: typeof prev = { ...prev };

      if (
        tab?.title === HcwTabNames.Clients &&
        !next.clickedDashboardClientsTab &&
        totalClients > 0 &&
        totalClients < 5
      ) {
        next.clickedDashboardClientsTab = true;
      }

      if (
        tab?.title === HcwTabNames.Clients &&
        !next.clickedDashboardClientsTabB &&
        totalClients >= 5
      ) {
        next.clickedDashboardClientsTabB = true;
      }

      if (
        tab?.title === HcwTabNames.Visits &&
        !next.clickedDashboardVisitsTab
      ) {
        next.clickedDashboardVisitsTab = true;
      }

      if (
        tab?.title === HcwTabNames.Highlights &&
        !next.clickedDashboardHighlightsTab
      ) {
        next.clickedDashboardHighlightsTab = true;
      }

      //  Detect ONLY false → true changes
      const changedKeys = (Object.keys(next) as (keyof typeof next)[]).filter(
        (key) => prev[key] === false && next[key] === true
      );

      // Abort if nothing changed
      if (!changedKeys.length) return;

      // update the state
      changedKeys.forEach((key) => {
        const mappedTab = tabKeyMap[key];
        appDispatch(
          healthCareWorkerActions.setHCWTabClicked({
            tab: mappedTab,
            clicked: next[key]!,
            isOnline: isOnline,
          })
        );
      });

      // Send ONLY changed fields to backend
      if (!isOnline) return;

      const input = changedKeys.reduce((acc, key) => {
        acc[key] = true;
        return acc;
      }, {} as Partial<typeof next>);

      // update database
      appDispatch(
        updateHealthCareWorkerTabs({
          input: input,
          userId: healthCareWorker?.id!,
        })
      );
    },
    [appDispatch, healthCareWorker, totalClients, isOnline]
  );

  const handleWelcomeDialogA = useCallback(() => {
    const currentTab = state?.activeTabIndex ?? 0;
    const showDialog =
      !healthCareWorker?.clickedDashboardClientsTab && totalClients > 0;

    if (currentTab === HcwTabIndex.CLIENT && showDialog) {
      return dialog({
        position: DialogPosition.Middle,
        color: 'bg-white',
        render(onClose) {
          return (
            <ActionModal
              customIcon={<PollyNeutral className="mb-3 h-24 w-24" />}
              title={`Hello!`}
              detailText="Would you like me to show you how to use the client folders section?"
              actionButtons={[
                {
                  colour: 'primary',
                  text: 'Yes, help me!',
                  textColour: 'white',
                  type: 'filled',
                  leadingIcon: 'CheckCircleIcon',
                  onClick: () => {
                    updateClickedTab();
                    onHelp();
                    onClose();
                  },
                },
                {
                  colour: 'primary',
                  text: 'No, skip',
                  textColour: 'primary',
                  type: 'outlined',
                  leadingIcon: 'ClockIcon',
                  onClick: () => {
                    updateClickedTab();
                    onClose();
                  },
                },
              ]}
            />
          );
        },
      });
    }
  }, [
    dialog,
    healthCareWorker?.clickedDashboardClientsTab,
    onHelp,
    state?.activeTabIndex,
    totalClients,
    updateClickedTab,
  ]);

  useEffect(() => {
    if (!isOnline) {
      appDispatch(
        analyticsActions.createViewTracking({
          pageView: window.location.pathname,
          title: 'Clients-Dashboard',
        })
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOnline]);

  const handleWelcomeDialogB = useCallback(() => {
    const currentTab = state?.activeTabIndex ?? 0;
    const showDialog =
      !healthCareWorker?.clickedDashboardClientsTabB && totalClients > 4;

    if (currentTab === HcwTabIndex.CLIENT && showDialog) {
      return dialog({
        position: DialogPosition.Middle,
        color: 'bg-white',
        render(onClose) {
          return (
            <ActionModal
              customIcon={<PollyNeutral className="mb-3 h-24 w-24" />}
              title={`Hello!`}
              detailText="Want help finding your clients?"
              actionButtons={[
                {
                  colour: 'primary',
                  text: 'Yes, help me!',
                  textColour: 'white',
                  type: 'filled',
                  leadingIcon: 'CheckCircleIcon',
                  onClick: () => {
                    updateClickedTab();
                    setState({ run: true, tourActive: true, stepIndex: 0 });
                    onHelp();
                    onClose();
                  },
                },
                {
                  colour: 'primary',
                  text: 'No, skip',
                  textColour: 'primary',
                  type: 'outlined',
                  leadingIcon: 'ClockIcon',
                  onClick: () => {
                    updateClickedTab();
                    onClose();
                  },
                },
              ]}
            />
          );
        },
      });
    }
  }, [
    dialog,
    healthCareWorker?.clickedDashboardClientsTabB,
    onHelp,
    setState,
    state?.activeTabIndex,
    totalClients,
    updateClickedTab,
  ]);

  const goBack = useCallback(() => {
    if (isInfoPage) {
      return setIsInfoPage(false);
    }

    return history.push(ROUTES.CLIENTS.ROOT);
  }, [history, isInfoPage]);

  useEffect(() => {
    if (previousActiveTab !== state?.activeTabIndex) {
      if (totalClients > 0 && totalClients < 5) {
        handleWelcomeDialogA();
      } else if (totalClients > 4) {
        handleWelcomeDialogB();
      }
    }
  }, [
    handleWelcomeDialogA,
    handleWelcomeDialogB,
    previousActiveTab,
    state?.activeTabIndex,
    totalClients,
  ]);

  useLayoutEffect(() => {
    if (!walkthroughState.tourActive) {
      window.sessionStorage.clear();
      return;
    }
  }, [walkthroughState.tourActive]);

  return (
    <>
      <ClientsWrapper
        steps={totalClients > 4 ? multipleClientsSteps : clientSteps}
        type={totalClients > 4 ? 'multi' : 'single'}
      />
      <BannerWrapper
        showBackground={false}
        size="medium"
        renderBorder={true}
        title={infoPageTitle}
        subTitle={date}
        color={'primary'}
        onBack={() => backToDashboard()}
        displayHelp={
          !isInfoPage &&
          state?.activeTabIndex === 0 &&
          !isLoading &&
          totalClients > 0
            ? true
            : false
        }
        onHelp={() => setIsInfoPage(true)}
        displayOffline={!isOnline}
      >
        {isInfoPage ? (
          <WalkthroughInfoPage
            sectionName={infoPageSection}
            onHelp={onHelp}
            onClose={goBack}
          />
        ) : (
          <TabList
            id={getStringFromClassNameOrId(clientSteps[0].target)}
            className="bg-uiBg"
            tabItems={tabItems}
            setSelectedIndex={state?.activeTabIndex ?? 0}
            tabSelected={(tab) => {
              updateClickedTab(tab);
              history.push(location.pathname, { activeTabIndex: tab.index });
            }}
          />
        )}
        <div id="walkthrough-last-step" className="w-full"></div>
      </BannerWrapper>
    </>
  );
};

export default ClassDashboard;
