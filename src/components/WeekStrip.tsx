"use client";

import { Check } from "lucide-react";
import { GOAL_WEEKDAYS, WEEK_DAYS } from "@/data/routines";
import { addDays, startOfWeek, toDayKey, type Session } from "@/lib/storage";

/** Semana actual L–D: días meta resaltados, completados marcados, hoy con borde. */
export function WeekStrip({ sessions, today }: { sessions: Session[]; today: Date }) {
  const monday = startOfWeek(today);
  const doneDays = new Set(sessions.filter((s) => s.completed).map((s) => s.day));
  const todayKey = toDayKey(today);

  return (
    <div className="grid grid-cols-7 gap-1.5">
      {WEEK_DAYS.map((d, i) => {
        const date = addDays(monday, i);
        const key = toDayKey(date);
        const isGoal = GOAL_WEEKDAYS.includes(d.weekday);
        const done = doneDays.has(key);
        const isToday = key === todayKey;
        return (
          <div
            key={d.label}
            title={d.name}
            className={`flex flex-col items-center rounded-2xl py-2 ${
              done
                ? "bg-emerald-500 text-emerald-950"
                : isGoal
                  ? "bg-slate-800 text-slate-200"
                  : "bg-slate-900/60 text-slate-600"
            } ${isToday ? "ring-2 ring-white" : ""}`}
          >
            <span className="text-xs font-bold">{d.label}</span>
            <span className="mt-1 flex h-5 items-center justify-center">
              {done ? (
                <Check className="h-4 w-4" strokeWidth={3} />
              ) : isGoal ? (
                <i className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              ) : (
                <span className="text-[10px]">—</span>
              )}
            </span>
            <span className="text-[10px] opacity-70">{date.getDate()}</span>
          </div>
        );
      })}
    </div>
  );
}
