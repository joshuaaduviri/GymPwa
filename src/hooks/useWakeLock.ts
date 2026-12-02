"use client";

import { useEffect, useRef, useState } from "react";

type WakeLockSentinelLike = { release: () => Promise<void>; released?: boolean };

/** Mantiene la pantalla encendida mientras `enabled` sea true (Screen Wake Lock API). */
export function useWakeLock(enabled: boolean) {
  const [supported, setSupported] = useState(false);
  const [active, setActive] = useState(false);
  const sentinel = useRef<WakeLockSentinelLike | null>(null);

  useEffect(() => {
    setSupported(typeof navigator !== "undefined" && "wakeLock" in navigator);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const request = async () => {
      try {
        const wl = (navigator as unknown as {
          wakeLock?: { request: (t: "screen") => Promise<WakeLockSentinelLike> };
        }).wakeLock;
        if (!wl || document.visibilityState !== "visible") return;
        const s = await wl.request("screen");
        if (cancelled) {
          await s.release().catch(() => {});
          return;
        }
        sentinel.current = s;
        setActive(true);
      } catch {
        setActive(false);
      }
    };

    const release = async () => {
      try {
        await sentinel.current?.release();
      } catch {
        /* ignorar */
      }
      sentinel.current = null;
      setActive(false);
    };

    // El wake lock se libera al cambiar de app: lo pedimos de nuevo al volver
    const onVisibility = () => {
      if (enabled && document.visibilityState === "visible") void request();
    };

    if (enabled) void request();
    else void release();

    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibility);
      void release();
    };
  }, [enabled]);

  return { supported, active };
}
