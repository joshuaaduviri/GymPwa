import { WEEKLY_GOAL } from "@/data/routines";
import { addDays, startOfWeek, toDayKey, type Session } from "./storage";

/** Días distintos con sesión completada dentro de la semana que empieza en `monday` */
export function daysDoneInWeek(sessions: Session[], monday: Date) {
  const from = toDayKey(monday);
  const to = toDayKey(addDays(monday, 6));
  return new Set(sessions.filter((s) => s.completed && s.day >= from && s.day <= to).map((s) => s.day)).size;
}

/**
 * Racha de semanas consecutivas cumpliendo la meta (4 días).
 * La semana en curso suma si ya se cumplió, pero no rompe la racha si aún no.
 */
export function weeklyStreak(sessions: Session[], today: Date) {
  let monday = startOfWeek(today);
  let streak = 0;
  if (daysDoneInWeek(sessions, monday) >= WEEKLY_GOAL) streak++;
  monday = addDays(monday, -7);
  for (let i = 0; i < 520; i++) {
    if (daysDoneInWeek(sessions, monday) < WEEKLY_GOAL) break;
    streak++;
    monday = addDays(monday, -7);
  }
  return streak;
}

/** Mejor racha semanal histórica */
export function bestWeeklyStreak(sessions: Session[], today: Date) {
  const done = sessions.filter((s) => s.completed).sort((a, b) => a.day.localeCompare(b.day));
  if (!done.length) return 0;
  const [y, m, d] = done[0].day.split("-").map(Number);
  const last = startOfWeek(today);
  let best = 0;
  let cur = 0;
  for (let mon = startOfWeek(new Date(y, m - 1, d)); mon <= last; mon = addDays(mon, 7)) {
    if (daysDoneInWeek(done, mon) >= WEEKLY_GOAL) best = Math.max(best, ++cur);
    else cur = 0;
  }
  return best;
}
