import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import basicSsl from '@vitejs/plugin-basic-ssl';
import svgr from 'vite-plugin-svgr';
import { VitePWA } from 'vite-plugin-pwa';
import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';
import pkg from './package.json' with { type: 'json' };

export default defineConfig(({ mode }) => {
  // Non REACT_APP_ settings that CRA used to read from the environment.
  const env = loadEnv(mode, process.cwd(), ['HTTPS', 'GENERATE_SOURCEMAP']);

  return {
    // Keep the CRA variable names so .env files and pipeline variables don't
    // change. Read them with import.meta.env.REACT_APP_* (see src/vite-env.d.ts).
    envPrefix: 'REACT_APP_',
    resolve: {
      // The @/, @store/... aliases in tsconfig.paths.json.
      tsconfigPaths: true,
      alias: [
        // msw 0.44 imports this subpath, which the hoisted headers-polyfill
        // no longer exports (webpack 4 ignored package exports maps).
        { find: /^headers-polyfill\/lib$/, replacement: 'headers-polyfill' },
      ],
    },
    define: {
      'import.meta.env.REACT_APP_VERSION': JSON.stringify(pkg.version),
    },
    plugins: [
      react(),
      svgr(),
      // The service worker is our own Workbox script (src/service-worker.ts);
      // the plugin compiles it and injects the precache manifest, exactly as
      // CRA's InjectManifest did. Registration stays in serviceWorkerRegistration.ts.
      VitePWA({
        strategies: 'injectManifest',
        srcDir: 'src',
        filename: 'service-worker.ts',
        injectRegister: false,
        manifest: false,
        injectManifest: {
          // Like CRA, precache the bundle but not the files copied from public/.
          globPatterns: ['index.html', 'static/**/*'],
          globIgnores: ['**/*.map'],
          dontCacheBustURLsMatching: /^static\//,
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        },
      }),
      env.HTTPS === 'true' && basicSsl(),
    ],
    optimizeDeps: {
      // pwa-elements is a lazy-loading Stencil build: its loader imports
      // ./<name>.entry.js relative to its own files, which pre-bundling would
      // break. (Ionic 7 itself ships plain custom elements, so needs nothing.)
      exclude: ['@ionic/pwa-elements'],
    },
    css: {
      postcss: {
        plugins: [tailwindcss(), autoprefixer()],
      },
    },
    server: {
      port: 3001,
      open: true,
    },
    preview: {
      port: 3001,
    },
    build: {
      outDir: 'build',
      // CRA's layout; also keeps hashed output apart from public/assets.
      assetsDir: 'static',
      // CRA inlined images under 10KB as data: URLs (Vite's default is 4KB).
      assetsInlineLimit: 10000,
      sourcemap: env.GENERATE_SOURCEMAP !== 'false',
      target: ['es2020', 'chrome87', 'edge88', 'firefox78', 'safari14'],
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: './src/setupTests.ts',
      include: ['src/**/*.{test,spec}.{ts,tsx}'],
    },
  };
});
