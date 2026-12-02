"use client";

import { useEffect } from "react";

/** Registra /sw.js (solo en producción) y le pasa los recursos ya cargados para cachearlos. */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;

    const sendLoadedAssets = (sw: ServiceWorker | null) => {
      if (!sw) return;
      const urls = performance
        .getEntriesByType("resource")
        .map((e) => e.name)
        .filter((u) => u.startsWith(location.origin) && u.includes("/_next/static/"));
      urls.push(location.href);
      sw.postMessage({ type: "CACHE_URLS", urls });
    };

    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .then(() => navigator.serviceWorker.ready)
      .then((reg) => sendLoadedAssets(reg.active))
      .catch(() => {
        /* sin SW: la app sigue funcionando online */
      });
  }, []);

  return null;
}
