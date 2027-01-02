
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),

    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],

      // PWA manifest configuration
      manifest: {
        name: 'CampusEats',
        short_name: 'CampusEats',
        description: 'Order food from campus vendors',
        theme_color: '#00685e',
        background_color: '#f7f8fa',
        display: 'standalone',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
        ],
      },

      // Workbox caching configuration
      workbox: {
        // Precache the app shell and static JSON files.
        globPatterns: ['**/*.{js,css,html,ico,png,svg,json}'],

        runtimeCaching: [
          // ─────────────────────────────────────
          // Feature: Group Orders · owner 2418547
          // ─────────────────────────────────────

          // Prevent Workbox from caching Firestore real-time listeners.
          {
            urlPattern: ({ url }) =>
              url.hostname === 'firestore.googleapis.com' &&
              url.pathname.includes('/Listen/channel'),
            handler: 'NetworkOnly',
          },

          // Cache Group Orders static information.
          {
            urlPattern: ({ url }) =>
              url.pathname === '/data/group-orders.json',
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'group-orders-data',
            },
          },

          // ─────────────────────────────────────
          // Feature: Favourites · owner 2418733
          // ─────────────────────────────────────

          {
            urlPattern: /^https:\/\/firestore\.googleapis\.com\/.*/i,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'favourites-data',
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 7 * 24 * 60 * 60,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ],
})
