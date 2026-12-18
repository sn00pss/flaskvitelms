// C:\Users\frban\Documents\SIX3ZERO-LMS\vitefrontend\src\sw.js
import { precacheAndRoute, cleanupOutdatedCaches } from "workbox-precaching";
import { clientsClaim } from "workbox-core";
import { registerRoute } from "workbox-routing";
import { NetworkOnly, NetworkFirst, StaleWhileRevalidate, CacheFirst } from "workbox-strategies";
import { ExpirationPlugin } from "workbox-expiration";

// ---- Precache manifest injected by vite-plugin-pwa ----
precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();

// ---- Lifecycle: skipWaiting on install, clientsClaim on activate ----
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(clientsClaim());
});

// ---- Runtime caching ----

// 🔒 AUTH: NEVER cache (tokens, /me, profile, login responses must be live)
registerRoute(
  ({ url }) => url.pathname.startsWith("/api/auth/"),
  new NetworkOnly()
);

// 🔐 USERS/ADMIN: network-only as well — role/status must be fresh
registerRoute(
  ({ url }) => url.pathname.startsWith("/api/users/"),
  new NetworkOnly()
);

// 📡 OTHER API (loans, schedule, etc.): network first, fallback to cache
registerRoute(
  ({ url }) => url.pathname.startsWith("/api/"),
  new NetworkFirst({
    cacheName: "api-cache",
    plugins: [
      new ExpirationPlugin({ maxEntries: 50, maxAgeSeconds: 60 * 60 }), // 1h
    ],
    networkTimeoutSeconds: 3,
  })
);

// 🖼️ IMAGES: cache first (safe, immutable)
registerRoute(
  ({ request }) => request.destination === "image",
  new CacheFirst({
    cacheName: "image-cache",
    plugins: [
      new ExpirationPlugin({ maxEntries: 100, maxAgeSeconds: 30 * 24 * 60 * 60 }),
    ],
  })
);

// ⚙️ STATIC ASSETS (JS/CSS/fonts): stale-while-revalidate
registerRoute(
  ({ request }) =>
    request.destination === "script" ||
    request.destination === "style" ||
    request.destination === "font",
  new StaleWhileRevalidate({
    cacheName: "static-assets",
    plugins: [
      new ExpirationPlugin({ maxEntries: 60, maxAgeSeconds: 30 * 24 * 60 * 60 }),
    ],
  })
);

// ---- Manual SKIP_WAITING message (from sw-register or dev tools) ----
self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
});