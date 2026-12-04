/// <reference lib="webworker" />

import { clientsClaim, navigationPreload } from "workbox-core";
import { precacheAndRoute, cleanupOutdatedCaches } from "workbox-precaching";
import { registerRoute } from "workbox-routing";
import { NetworkFirst, CacheFirst } from "workbox-strategies";
import { ExpirationPlugin } from "workbox-expiration";

declare let self: ServiceWorkerGlobalScope & { __WB_MANIFEST: any };

// Take control immediately
self.skipWaiting();
clientsClaim();
navigationPreload.enable();

// Precache manifest injected by VitePWA
precacheAndRoute(self.__WB_MANIFEST);

// Cleanup old caches
cleanupOutdatedCaches();

// 🔐 Auth requests
registerRoute(
  ({ url }) => url.pathname.startsWith("/api/auth/"),
  new NetworkFirst({
    cacheName: "auth-api-cache",
    networkTimeoutSeconds: 5
  })
);

// 🖼 Images
registerRoute(
  ({ request }) => request.destination === "image",
  new CacheFirst({
    cacheName: "image-cache",
    plugins: [
      new ExpirationPlugin({
        maxEntries: 100,
        maxAgeSeconds: 30 * 24 * 3600
      })
    ]
  })
);

// 🔤 Fonts
registerRoute(
  ({ url }) => url.pathname.match(/\.(woff2|ttf)$/i),
  new CacheFirst({
    cacheName: "font-cache",
    plugins: [
      new ExpirationPlugin({
        maxEntries: 50,
        maxAgeSeconds: 30 * 24 * 3600
      })
    ]
  })
);

// 📄 Offline fallback
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open("offline-cache").then((cache) => {
      return cache.addAll(["/offline.html"]);
    })
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const preload = await event.preloadResponse;
          if (preload) return preload;

          return await fetch(event.request);
        } catch {
          return caches.match("/offline.html");
        }
      })()
    );
  }
});

// Allow skipWaiting() from sw-register.ts
self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});