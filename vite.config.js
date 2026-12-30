import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { manifest, offline } from 'pips-engine/page/install.mjs';
import { unsupportedPlugin } from 'pips-engine/page/plugin.mjs';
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
    // The script for a browser that is too old, written into the build.
    unsupportedPlugin('Post'),
    VitePWA({
      // 'prompt': a new version waits, so a child is never reloaded in the middle of a round.
      registerType: 'prompt',
      injectRegister: null,
      includeManifestIcons: false,
      manifest: {
        ...manifest({
          folder: 'pips-post',
          name: "Pip's Post",
          shortName: "Pip's Post",
          description: 'Sums for children, one letter at a time. No ads, no tracking, plays offline.',
          colour: '#bfe9f8',
        }),
        categories: ['education', 'games', 'kids'],
        // One maskable icon until the icons are drawn (T20).
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      // The privacy page is a page of its own, not an address inside the game.
      workbox: offline({ denylist: [/privacy\.html$/] }),
    }),
  ],
});
