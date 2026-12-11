import { ConfigProvider } from '@ecdlink/core';
import { createRoot } from 'react-dom/client';
import ConfigWrapper from './app/config-wrapper';
import './app/i18n';
import './styles.css';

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
