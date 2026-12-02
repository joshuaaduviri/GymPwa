"use client";

import { useState } from "react";
import { Award, CalendarCheck, Flame, NotebookPen, Trash2 } from "lucide-react";
import { WEEKLY_GOAL } from "@/data/routines";
import { useProgress } from "@/hooks/useProgress";
import { useToday } from "@/hooks/useToday";
import { formatDuration, startOfWeek } from "@/lib/storage";
import { bestWeeklyStreak, daysDoneInWeek, weeklyStreak } from "@/lib/stats";
import { WeekStrip } from "@/components/WeekStrip";
import { LevelSelector } from "@/components/LevelSelector";
import { MonthGrid } from "@/components/progress/MonthGrid";
import { Measurements } from "@/components/progress/Measurements";
import { DataBackup } from "@/components/progress/DataBackup";

export default function ProgressPage() {
  const today = useToday();
  const { data, mounted, update, replace } = useProgress();
  const [showAll, setShowAll] = useState(false);

  // localStorage y Date solo tras montar → sin hydration mismatch
  if (!mounted || !today) {
    return (
      <div className="animate-pulse space-y-4 pt-6">
        <div className="h-8 w-40 rounded-lg bg-slate-800" />
        <div className="h-24 rounded-3xl bg-slate-900" />
        <div className="h-72 rounded-3xl bg-slate-900" />
      </div>
    );
  }

  const completed = data.sessions.filter((s) => s.completed);
  const thisWeek = daysDoneInWeek(data.sessions, startOfWeek(today));
  const streak = weeklyStreak(data.sessions, today);
  const best = bestWeeklyStreak(data.sessions, today);
  const totalMin = Math.round(completed.reduce((a, s) => a + s.durationSec, 0) / 60);
  const history = [...data.sessions].reverse();
  const visible = showAll ? history : history.slice(0, 5);

  const deleteSession = (id: string) => {
    if (!window.confirm("¿Eliminar esta sesión del historial?")) return;
    update((p) => ({ ...p, sessions: p.sessions.filter((s) => s.id !== id) }));
  };

  return (
    <div className="space-y-5 pt-4">
      <header>
        <p className="text-sm text-slate-400">Constancia · 4 días por semana</p>
        <h1 className="text-3xl font-black tracking-tight">Progreso</h1>
      </header>

      <div className="grid grid-cols-3 gap-2">
        <StatCard Icon={Flame} value={streak} label={streak === 1 ? "semana seguida" : "semanas seguidas"} accent="text-orange-400" />
        <StatCard Icon={CalendarCheck} value={completed.length} label="sesiones totales" accent="text-emerald-400" />
        <StatCard Icon={Award} value={best} label="mejor racha" accent="text-amber-300" />
      </div>

      <section className="rounded-3xl bg-slate-900 p-4 ring-1 ring-white/5">
        <div className="mb-3 flex items-baseline justify-between">
          <h3 className="font-bold">Esta semana</h3>
          <p className="tabular text-sm text-slate-300">
            <b className={thisWeek >= WEEKLY_GOAL ? "text-emerald-400" : "text-white"}>{thisWeek}</b>/{WEEKLY_GOAL} días
          </p>
        </div>
        <div className="mb-3 h-2 overflow-hidden rounded-full bg-slate-800">
          <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${Math.min(100, (thisWeek / WEEKLY_GOAL) * 100)}%` }} />
        </div>
        <WeekStrip sessions={data.sessions} today={today} />
        <p className="mt-3 text-xs text-slate-500">
          {thisWeek >= WEEKLY_GOAL
            ? "¡Meta semanal cumplida! 🎉"
            : `Te faltan ${WEEKLY_GOAL - thisWeek} día(s) para la meta. Tiempo total entrenado: ${totalMin} min.`}
        </p>
      </section>

      <MonthGrid sessions={data.sessions} today={today} />

      <LevelSelector level={data.level} onChange={(level) => update((p) => ({ ...p, level }))} />

      <section className="rounded-3xl bg-slate-900 p-4 ring-1 ring-white/5">
        <h3 className="flex items-center gap-2 font-bold">
          <NotebookPen className="h-5 w-5 text-emerald-400" /> Historial
        </h3>
        {history.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">Completa tu primera sesión para verla aquí.</p>
        ) : (
          <ul className="mt-2 divide-y divide-white/5">
            {visible.map((s) => (
              <li key={s.id} className="flex items-start gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">
                    {s.routineTitle}
                    {!s.completed && <span className="ml-2 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-300">Parcial</span>}
                  </p>
                  <p className="tabular text-xs text-slate-400">
                    {new Date(s.date).toLocaleDateString("es-ES", { weekday: "short", day: "numeric", month: "short" })} ·{" "}
                    {formatDuration(s.durationSec)} · {s.roundsCompleted}/{s.totalRounds} vueltas · Nivel {s.level}
                  </p>
                  {s.notes && <p className="mt-1 rounded-lg bg-slate-950/50 p-2 text-xs italic text-slate-300">“{s.notes}”</p>}
                </div>
                <button onClick={() => deleteSession(s.id)} className="rounded-full p-2 text-slate-600 active:text-red-400" aria-label="Eliminar sesión">
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {history.length > 5 && (
          <button onClick={() => setShowAll((v) => !v)} className="mt-1 w-full rounded-xl bg-slate-800 py-2.5 text-sm font-semibold text-slate-300">
            {showAll ? "Ver menos" : `Ver todas (${history.length})`}
          </button>
        )}
      </section>

      <Measurements
        measurements={data.measurements}
        today={today}
        onAdd={(m) =>
          update((p) => ({ ...p, measurements: [...p.measurements, m].sort((a, b) => a.day.localeCompare(b.day)) }))
        }
        onDelete={(id) => update((p) => ({ ...p, measurements: p.measurements.filter((m) => m.id !== id) }))}
      />

      <DataBackup data={data} onImport={replace} />
    </div>
  );
}

function StatCard({
  Icon,
  value,
  label,
  accent,
}: {
  Icon: React.ComponentType<{ className?: string }>;
  value: number;
  label: string;
  accent: string;
}) {
  return (
    <div className="rounded-2xl bg-slate-900 p-3 text-center ring-1 ring-white/5">
      <Icon className={`mx-auto h-5 w-5 ${accent}`} />
      <p className="tabular mt-1 text-2xl font-black">{value}</p>
      <p className="text-[10px] leading-tight text-slate-400">{label}</p>
    </div>
  );
}
