"use client";

import { useEffect } from "react";

export function PwaRegister() {
  useEffect(() => {
    if (
      process.env.NODE_ENV !== "production" ||
      !("serviceWorker" in navigator)
    ) {
      return;
    }

    let registration: ServiceWorkerRegistration | undefined;

    const checkForUpdates = () => {
      if (registration && document.visibilityState === "visible") {
        void registration.update().catch((error) => {
          console.error("TRADEX update check failed:", error);
        });
      }
    };

    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .then((result) => {
        registration = result;
        checkForUpdates();
        document.addEventListener("visibilitychange", checkForUpdates);
      })
      .catch((error) => {
        console.error("TRADEX service worker registration failed:", error);
      });

    return () => {
      document.removeEventListener("visibilitychange", checkForUpdates);
    };
  }, []);

  return null;
}
