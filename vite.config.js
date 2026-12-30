import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { privacy } from './tools/privacy/plugin.mjs';

export default defineConfig({
  base: './',
  build: {
    target: ['es2021', 'safari15'],
    sourcemap: true,
    chunkSizeWarningLimit: 1000,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: 'three', test: (id) => /node_modules[\\/]three[\\/]/.test(id) }],
        },
      },
    },
  },
  plugins: [
    privacy(),
    VitePWA({
      // 'prompt': a new version waits, so a child is never reloaded in the middle of a round.
      registerType: 'prompt',
      injectRegister: null,
      includeManifestIcons: false,
      manifest: {
        // Resolved against the origin, which the other Pip games share: keep the folder in it.
        id: '/pips-post/',
        name: "Pip's Post",
        short_name: "Pip's Post",
        lang: 'en',
        dir: 'ltr',
        description: 'Sums for children, one letter at a time. No ads, no tracking, plays offline.',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'any',
        background_color: '#bfe9f8',
        theme_color: '#bfe9f8',
        prefer_related_applications: false,
        launch_handler: { client_mode: 'focus-existing' },
        categories: ['education', 'games', 'kids'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,woff2,webp,txt}'],
        globIgnores: ['**/node_modules/**/*', '**/icons/**'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        navigateFallback: 'index.html',
        navigateFallbackDenylist: [/privacy\.html$/],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
      },
    }),
  ],
});
