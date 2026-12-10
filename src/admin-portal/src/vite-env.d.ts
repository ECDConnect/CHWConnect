/// <reference types="vite/client" />
/// <reference types="vite-plugin-svgr/client" />

interface ImportMetaEnv {
  readonly REACT_APP_API?: string;
  readonly REACT_APP_GRAPHQLAPI?: string;
  readonly REACT_APP_THEME?: string;
  readonly REACT_APP_REMOTE_CONFIG_URL?: string;
}
