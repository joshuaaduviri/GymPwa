"use client";

import { useEffect, useState } from "react";

/** Fecha actual leída solo en el cliente (null durante SSR / primer render). */
export function useToday(refreshMs = 60_000) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), refreshMs);
    return () => window.clearInterval(id);
  }, [refreshMs]);
  return now;
}
