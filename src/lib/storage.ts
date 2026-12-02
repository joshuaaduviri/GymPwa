"use client";

import type { Level, RoutineKey } from "@/data/routines";

export const STORAGE_KEY = "pwa-gym-progress-v1";
export const START_WEIGHT_KG = 64;

export interface Session {
  id: string;
  /** ISO de la fecha/hora de finalización */
  date: string;
  /** YYYY-MM-DD local */
  day: string;
  routineKey: RoutineKey;
  routineTitle: string;
  durationSec: number;
  roundsCompleted: number;
  totalRounds: number;
  level: Level;
  completed: boolean;
  notes?: string;
}

export interface Measurement {
  id: string;
  day: string; // YYYY-MM-DD
  weight?: number;
  glutes?: number;
  arms?: number;
  chest?: number;
  waist?: number;
}

export interface ProgressData {
  version: 1;
  level: Level;
  muted: boolean;
  keepAwake: boolean;
  sessions: Session[];
  measurements: Measurement[];
}

export const DEFAULT_PROGRESS: ProgressData = {
  version: 1,
  level: 1,
  muted: false,
  keepAwake: true,
  sessions: [],
  measurements: [],
};

const CHANGE_EVENT = "pwa-gym-progress-change";

export function loadProgress(): ProgressData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    return normalizeProgress(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(data: ProgressData) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    /* almacenamiento lleno o bloqueado */
  }
}

export function subscribeProgress(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) cb();
  };
  window.addEventListener(CHANGE_EVENT, cb);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, cb);
    window.removeEventListener("storage", onStorage);
  };
}

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const optNum = (v: unknown) => (isNum(v) ? v : undefined);

/** Valida y limpia datos (usado al cargar e importar JSON). Lanza si el formato no es válido. */
export function normalizeProgress(input: unknown): ProgressData {
  if (!input || typeof input !== "object") throw new Error("Formato no válido");
  const o = input as Record<string, unknown>;
  if (!Array.isArray(o.sessions)) throw new Error("Falta la lista de sesiones");

  const level = o.level === 2 || o.level === 3 ? o.level : 1;

  const sessions: Session[] = o.sessions
    .filter((s): s is Record<string, unknown> => !!s && typeof s === "object")
    .filter((s) => typeof s.date === "string" && typeof s.routineKey === "string")
    .map((s) => ({
      id: typeof s.id === "string" ? s.id : uid(),
      date: s.date as string,
      day: typeof s.day === "string" ? s.day : toDayKey(new Date(s.date as string)),
      routineKey: s.routineKey as RoutineKey,
      routineTitle: typeof s.routineTitle === "string" ? s.routineTitle : String(s.routineKey),
      durationSec: isNum(s.durationSec) ? s.durationSec : 0,
      roundsCompleted: isNum(s.roundsCompleted) ? s.roundsCompleted : 0,
      totalRounds: isNum(s.totalRounds) ? s.totalRounds : 0,
      level: s.level === 2 || s.level === 3 ? s.level : 1,
      completed: s.completed !== false,
      notes: typeof s.notes === "string" ? s.notes : undefined,
    }));

  const measurements: Measurement[] = (Array.isArray(o.measurements) ? o.measurements : [])
    .filter((m): m is Record<string, unknown> => !!m && typeof m === "object" && typeof m.day === "string")
    .map((m) => ({
      id: typeof m.id === "string" ? m.id : uid(),
      day: m.day as string,
      weight: optNum(m.weight),
      glutes: optNum(m.glutes),
      arms: optNum(m.arms),
      chest: optNum(m.chest),
      waist: optNum(m.waist),
    }));

  return {
    version: 1,
    level,
    muted: o.muted === true,
    keepAwake: o.keepAwake !== false,
    sessions: sessions.sort((a, b) => a.date.localeCompare(b.date)),
    measurements: measurements.sort((a, b) => a.day.localeCompare(b.day)),
  };
}

export function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

/** YYYY-MM-DD en hora local */
export function toDayKey(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function fromDayKey(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** Lunes de la semana de la fecha dada (00:00 local) */
export function startOfWeek(d: Date) {
  const res = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diff = (res.getDay() + 6) % 7; // lunes = 0
  res.setDate(res.getDate() - diff);
  return res;
}

export function addDays(d: Date, n: number) {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

export function formatDuration(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}
