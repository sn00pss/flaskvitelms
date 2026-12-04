import { Workbox } from "workbox-window";

export function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) {
    console.warn("[PWA] ❌ Service Worker unsupported.");
    return;
  }

  if (import.meta.env.DEV) {
    console.info("[PWA] ⚙️ Development mode — SW not registered.");
    return;
  }

  const wb = new Workbox("/sw.js");

  wb.addEventListener("waiting", async () => {
    try {
      const shouldUpdate = confirm(
        "🔄 A new version is available. Update now?"
      );

      if (shouldUpdate) {
        wb.addEventListener("controlling", () => window.location.reload());
        wb.messageSW({ type: "SKIP_WAITING" });
      } else {
        setTimeout(() => {
          console.log("[PWA] ⏳ Auto-update triggered.");
          wb.messageSW({ type: "SKIP_WAITING" });
        }, 10 * 60 * 1000);
      }
    } catch (err) {
      console.error("[PWA] Error handling update:", err);
    }
  });

  wb.addEventListener("installed", (event) => {
    console.log(
      event.isUpdate
        ? "[PWA] Update installed."
        : "[PWA] Installed for the first time."
    );
  });

  wb.addEventListener("controlling", () => {
    console.log("[PWA] SW is now controlling the app.");

    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("App Updated!", {
        body: "Your LMS has been updated.",
        icon: "/icons/logo192.png"
      });
    }
  });

  wb.register().catch((err) => {
    console.error("[PWA] Registration failed:", err);

    setTimeout(() => {
      console.log("[PWA] Retrying registration...");
      wb.register();
    }, 30000);
  });
}

registerServiceWorker();