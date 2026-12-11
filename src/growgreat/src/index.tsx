import { createRoot } from 'react-dom/client';
import ConfigWrapper from './config-wrapper';
import { ConfigProvider } from '@ecdlink/core';
import reportWebVitals from '@/reportWebVitals';
import { defineCustomElements } from '@ionic/pwa-elements/loader';
import { setupIonicReact } from '@ionic/react';
import * as serviceWorkerRegistration from '@/serviceWorkerRegistration';
import './i18n';

if (import.meta.env.DEV && import.meta.env.REACT_APP_RUN_MOCKS === 'run_msw') {
  import('./mocks/browser').then(({ worker }) => worker.start());
}

// Ionic 6+ must be initialised before the first render.
setupIonicReact();

createRoot(document.getElementById('root')!).render(
  <ConfigProvider
    config={{
      authApi: import.meta.env.REACT_APP_API || '',
      graphQlApi: import.meta.env.REACT_APP_GRAPHQLAPI || '',
      themeUrl: import.meta.env.REACT_APP_THEME || '',
      configUrl: import.meta.env.REACT_APP_REMOTE_CONFIG_URL || '',
    }}
  >
    <ConfigWrapper />
  </ConfigProvider>
);
// If you want your app to work offline and load faster, you can change
// unregister() to register() below. Note this comes with some pitfalls.
// Learn more about service workers: https://cra.link/PWA
serviceWorkerRegistration.register({
  onUpdate: (registration) => {
    window.dispatchEvent(
      new CustomEvent('sw-update', { detail: { registration } })
    );
  },
});
defineCustomElements(window);
// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
