import ReactGA from 'react-ga';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import TagManager from 'react-gtm-module';
import { IonReactRouter } from '@ionic/react-router';
import { IonApp, IonRouterOutlet } from '@ionic/react';
import { useVersionCheck } from './hooks/useVersionCheck';

import '@ionic/react/css/core.css';
import '@ionic/react/css/display.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/float-elements.css';
import '@/styles.css';

import {
  DialogServiceProvider,
  SnackbarProvider,
  useDialog,
  usePrevious,
  AppErrorHandler,
} from '@ecdlink/core';

import { DialogPosition } from '@ecdlink/ui';
import { AuthRoutes, PublicRoutes } from '@/routes';
import { UpdateRequired } from '@/pages/update-required/update-required';
import InitialStoreSetup from '@/initial-store-setup';
import InitialNotificationSetup from '@/initial-notifications-setup';
import { authSelectors } from '@/store/auth';
import { settingSelectors } from '@/store/settings';
import { LoginModal } from '@/pages/auth/login-modal/login-modal';

/**
 * The only child of IonRouterOutlet. It must be the same element on every
 * render: Ionic 7 caches the outlet's path-less child per view and only picks
 * up a new element when the pathname changes. Choosing Public/Auth routes in
 * App (a different element per auth state) left the stale PublicRoutes
 * rendered after login; its catch-all redirect sent /dashboard back to /login
 * and the screen stayed blank (EC-4685). Reading the auth state here keeps the
 * cached element current.
 */
function AppRoutes() {
  const user = useSelector(authSelectors.getAuthUser);

  if (user && user.isTempUser !== true) {
    return (
      <InitialStoreSetup>
        <SnackbarProvider>
          <DialogServiceProvider>
            <InitialNotificationSetup>
              <AuthRoutes />
            </InitialNotificationSetup>
          </DialogServiceProvider>
        </SnackbarProvider>
      </InitialStoreSetup>
    );
  }
  return <PublicRoutes />;
}

function App() {
  const dialog = useDialog();
  const [updateRegistration, setUpdateRegistration] =
    useState<ServiceWorkerRegistration | null>(null);
  const userExpired = useSelector(authSelectors.getUserExpired);
  const wasUserExpired = usePrevious(userExpired);
  const { updateRequired } = useVersionCheck();
  const appSettings = useSelector(settingSelectors.getApplicationSettings);

  // ---- Service worker update detection ----
  useEffect(() => {
    const handleSwUpdate = (event: Event) => {
      const { registration } = (event as CustomEvent).detail;
      setUpdateRegistration(registration);
    };
    window.addEventListener('sw-update', handleSwUpdate);
    return () => window.removeEventListener('sw-update', handleSwUpdate);
  }, []);

  // ---- Google Analytics & GTM ----
  useEffect(() => {
    const google = appSettings?.Google;
    if (!google) return;

    if (google.GoogleAnalyticsTag) {
      ReactGA.initialize(google.GoogleAnalyticsTag);
      ReactGA.pageview(window.location.pathname + window.location.search);
    }

    if (google.GoogleTagManager) {
      TagManager.initialize({ gtmId: google.GoogleTagManager });
    }
  }, [appSettings]);

  // ---- Show Login Modal if expired ----
  useEffect(() => {
    if (userExpired && userExpired !== wasUserExpired) {
      dialog({
        blocking: true,
        position: DialogPosition.Middle,
        render(onSubmit) {
          return <LoginModal loginSuccessful={onSubmit} />;
        },
      });
    }
  }, [dialog, userExpired, wasUserExpired]);

  // ---- Render ----
  if (updateRequired || updateRegistration) {
    return (
      <IonApp className="m-auto max-w-4xl bg-white">
        <UpdateRequired />
      </IonApp>
    );
  }

  return (
    <IonApp className="m-auto max-w-4xl bg-white">
      <IonReactRouter>
        {import.meta.env.PROD ? (
          <IonRouterOutlet>
            <AppRoutes />
          </IonRouterOutlet>
        ) : (
          <AppErrorHandler>
            <IonRouterOutlet>
              <AppRoutes />
            </IonRouterOutlet>
          </AppErrorHandler>
        )}
      </IonReactRouter>
    </IonApp>
  );
}

export default App;
