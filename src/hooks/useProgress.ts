"use client";

import { useCallback, useEffect, useState } from "react";
import {
  DEFAULT_PROGRESS,
  loadProgress,
  saveProgress,
  subscribeProgress,
  type ProgressData,
} from "@/lib/storage";

/**
 * Estado de progreso persistido en localStorage.
 * Solo se lee dentro de useEffect → `mounted` indica si ya hay datos reales
 * (evita hydration mismatch).
 */
export function useProgress() {
  const [data, setData] = useState<ProgressData>(DEFAULT_PROGRESS);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setData(loadProgress());
    setMounted(true);
    return subscribeProgress(() => setData(loadProgress()));
  }, []);

  const update = useCallback((fn: (prev: ProgressData) => ProgressData) => {
    // Siempre partimos de lo guardado para no pisar cambios de otro componente
    const next = fn(loadProgress());
    saveProgress(next);
    setData(next);
  }, []);

  const replace = useCallback((next: ProgressData) => {
    saveProgress(next);
    setData(next);
  }, []);

  return { data, mounted, update, replace };
}
