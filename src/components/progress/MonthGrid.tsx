"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { GOAL_WEEKDAYS, WEEK_DAYS } from "@/data/routines";
import { toDayKey, type Session } from "@/lib/storage";

/** Historial mensual tipo cuadrícula */
export function MonthGrid({ sessions, today }: { sessions: Session[]; today: Date }) {
  const [offset, setOffset] = useState(0);
  const base = new Date(today.getFullYear(), today.getMonth() + offset, 1);
  const year = base.getFullYear();
  const month = base.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const lead = (base.getDay() + 6) % 7; // huecos antes del día 1 (semana desde lunes)
  const monthPrefix = `${year}-${String(month + 1).padStart(2, "0")}`;

  const byDay = new Map<string, Session[]>();
  sessions.forEach((s) => byDay.set(s.day, [...(byDay.get(s.day) ?? []), s]));
  const todayKey = toDayKey(today);
  const monthCount = sessions.filter((s) => s.completed && s.day.startsWith(monthPrefix)).length;

  const cells: (number | null)[] = [
    ...Array<null>(lead).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <section className="rounded-3xl bg-slate-900 p-4 ring-1 ring-white/5">
      <div className="mb-3 flex items-center justify-between">
        <button onClick={() => setOffset((o) => o - 1)} className="rounded-full bg-slate-800 p-2.5" aria-label="Mes anterior">
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div className="text-center">
          <p className="font-bold capitalize">{base.toLocaleDateString("es-ES", { month: "long", year: "numeric" })}</p>
          <p className="text-xs text-slate-400">{monthCount} sesiones completadas</p>
        </div>
        <button
          onClick={() => setOffset((o) => Math.min(0, o + 1))}
          disabled={offset === 0}
          className="rounded-full bg-slate-800 p-2.5 disabled:opacity-30"
          aria-label="Mes siguiente"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEK_DAYS.map((d) => (
          <span key={d.label} className="pb-1 text-[11px] font-semibold text-slate-500">
            {d.label}
          </span>
        ))}
        {cells.map((n, i) => {
          if (n === null) return <span key={`e${i}`} />;
          const date = new Date(year, month, n);
          const key = toDayKey(date);
          const list = byDay.get(key) ?? [];
          const done = list.some((s) => s.completed);
          const partial = !done && list.length > 0;
          const goal = GOAL_WEEKDAYS.includes(date.getDay());
          return (
            <span
              key={key}
              title={list.map((s) => s.routineTitle).join(", ")}
              className={`flex aspect-square items-center justify-center rounded-lg text-xs font-medium ${
                done
                  ? "bg-emerald-500 text-emerald-950"
                  : partial
                    ? "bg-emerald-500/30 text-emerald-100"
                    : goal
                      ? "bg-slate-800 text-slate-300"
                      : "bg-slate-950/50 text-slate-600"
              } ${key === todayKey ? "ring-2 ring-white" : ""}`}
            >
              {n}
            </span>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-3 text-[11px] text-slate-400">
        <Legend cls="bg-emerald-500" label="Completado" />
        <Legend cls="bg-emerald-500/30" label="Parcial" />
        <Legend cls="bg-slate-800" label="Día meta" />
      </div>
    </section>
  );
}

function Legend({ cls, label }: { cls: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <i className={`inline-block h-2.5 w-2.5 rounded ${cls}`} /> {label}
    </span>
  );
}
