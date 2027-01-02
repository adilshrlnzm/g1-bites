import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
    plugins: [
        react(),
        VitePWA({
            registerType: 'autoUpdate',
            includeAssets: ['favicon.svg'],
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
            workbox: {
                // Precache the app shell including static JSON (vendors.json)
                globPatterns: ['**/*.{js,css,html,ico,png,svg,json}'],
                globIgnores: ['**/data/order-chat.json'],

                runtimeCaching: [
                    // Feature: Group Orders · owner 2418547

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

                    // Feature: Favourites · owner 2418733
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

                    // Feature: Promotions · owner 2411925
                    {
                        urlPattern: ({ url }) =>
                            url.pathname.startsWith('/promos') ||
                            url.pathname.startsWith('/promotions'),
                        handler: 'StaleWhileRevalidate',
                        options: {
                            cacheName: 'promotions-cache',
                            expiration: {
                                maxEntries: 30,
                                maxAgeSeconds: 7 * 24 * 60 * 60,
                            },
                            cacheableResponse: {
                                statuses: [0, 200],
                            },
                        },
                    },

                    // ── Feature: Order chat · owner 2419609 ──
                    {
                        urlPattern: ({ url }) => url.pathname === '/data/order-chat.json',
                        handler: 'StaleWhileRevalidate',
                        options: {
                            cacheName: 'order-chat-data',
                        },
                    },
                ],
            },
        }),
    ],
})