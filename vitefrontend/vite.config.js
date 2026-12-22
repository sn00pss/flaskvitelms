// C:\Users\frban\Documents\SIX3ZERO-LMS\vitefrontend\vite.config.js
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
        // Custom SW at src/sw.js (injectManifest strategy).
        // Caching rules live in src/sw.js — do NOT put a workbox block here,
        // it's ignored in injectManifest mode.
        strategies: "injectManifest",

        // Registration is done manually via src/sw/sw-register.ts (imported in main.jsx).
        // Setting this to null prevents VitePWA from injecting a duplicate
        // registration <script> into index.html — which would otherwise run in
        // parallel with sw-register.ts and cause a double-registration race.
        injectRegister: null,

        srcDir: "src",
        filename: "sw.js",
        injectManifest: {
          rollupFormat: "es",
          globPatterns: ["**/*.{js,css,html,json,png,svg,woff2,ttf}"],
        },
        manifestFilename: "manifest.webmanifest",
        registerType: "autoUpdate",
        devOptions: {
          enabled: false,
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