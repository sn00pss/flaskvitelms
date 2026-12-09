import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

export default defineConfig(({ mode }) => {
  const isProduction = mode === "production";

  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        strategies: "injectManifest",
        injectRegister: "auto",
        srcDir: "src",
        filename: "sw.js",
        injectManifest: {
          rollupFormat: "es",
        },
        manifestFilename: "manifest.webmanifest",
        registerType: "autoUpdate",
        // ⚠️ Keep disabled in dev to avoid stale-asset caching while coding.
        // Enable only when actively developing the service worker itself.
        devOptions: {
          enabled: false,
        },
        workbox: {
          globPatterns: ["**/*.{js,css,html,json,png,svg,woff2,ttf}"],
          cleanupOutdatedCaches: true,
          skipWaiting: true,
          clientsClaim: true,
          runtimeCaching: [
            // ---- AUTH: never cache (role/email/active status must be live) ----
            {
              urlPattern: ({ url }) => url.pathname.startsWith("/api/auth/"),
              handler: "NetworkOnly",
            },
            // ---- OTHER API: network first, fall back to cache on slow/offline ----
            {
              urlPattern: ({ url }) => url.pathname.startsWith("/api/"),
              handler: "NetworkFirst",
              options: {
                cacheName: "api-cache",
                networkTimeoutSeconds: 3,
                cacheableResponse: { statuses: [200] },
              },
            },
            // ---- IMAGES: cache first (safe — images don't change) ----
            {
              urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp|avif)$/i,
              handler: "CacheFirst",
              options: {
                cacheName: "image-cache",
                expiration: { maxEntries: 100, maxAgeSeconds: 30 * 24 * 60 * 60 },
              },
            },
            // ---- STATIC ASSETS: stale-while-revalidate (JS/CSS bundles) ----
            {
              urlPattern: /\.(?:js|css|woff2|ttf)$/i,
              handler: "StaleWhileRevalidate",
              options: {
                cacheName: "static-assets",
                expiration: { maxEntries: 60, maxAgeSeconds: 30 * 24 * 60 * 60 },
              },
            },
          ],
        },
        manifest: {
          name: "Loan Management System",
          short_name: "LMS",
          description: "Modern Loan Management Application",
          start_url: "/",
          scope: "/",
          display: "standalone",
          orientation: "portrait",
          theme_color: "#1e293b",
          background_color: "#ffffff",
          icons: [
            { src: "/icons/logo192.png", sizes: "192x192", type: "image/png" },
            { src: "/icons/logo512.png", sizes: "512x512", type: "image/png" },
            {
              src: "/icons/maskable_icon_x512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "maskable",
            },
          ],
        },
      }),
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    server: {
      host: true,
      port: 3000,
      strictPort: true,
      proxy: {
        "/api": {
          target: "http://localhost:5000",
          changeOrigin: true,
          secure: false,
        },
      },
    },
    build: {
      outDir: "dist",
      sourcemap: !isProduction,
    },
  };
});