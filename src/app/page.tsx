"use client";

import { useEffect, useMemo, useState } from "react";
import { BedDouble, CheckCircle2, Clock, Flame, Play, Repeat } from "lucide-react";
import {
  estimateDurationSec,
  EXERCISES,
  LEVELS,
  nextRoutineAfter,
  ROUTINE_ORDER,
  ROUTINES,
  routineForWeekday,
  totalRoundsFor,
  type RoutineKey,
} from "@/data/routines";
import { useProgress } from "@/hooks/useProgress";
import { useToday } from "@/hooks/useToday";
import { workoutAudio } from "@/lib/audio";
import { toDayKey } from "@/lib/storage";
import { StickFigure } from "@/components/ExerciseDemo";
import { LevelSelector } from "@/components/LevelSelector";
import { WeekStrip } from "@/components/WeekStrip";
import { WorkoutPlayer } from "@/components/WorkoutPlayer";

export default function TodayPage() {
  const now = useToday();
  const { data, mounted, update } = useProgress();
  const [selected, setSelected] = useState<RoutineKey | null>(null);
  const [playing, setPlaying] = useState(false);

  // Permite abrir un día concreto desde la pestaña Rutina: /?dia=martes
  useEffect(() => {
    const dia = new URLSearchParams(window.location.search).get("dia");
    if (dia && dia in ROUTINES) setSelected(dia as RoutineKey);
  }, []);

  const todayRoutine = now ? routineForWeekday(now.getDay()) : null;
  const routine = selected ? ROUTINES[selected] : todayRoutine;
  const isRestDay = now !== null && !todayRoutine;
  const next = now ? nextRoutineAfter(now.getDay()) : null;

  const doneToday = useMemo(
    () => (now ? data.sessions.filter((s) => s.day === toDayKey(now) && s.completed) : []),
    [data.sessions, now],
  );

  if (!now || !mounted) {
    return (
      <div className="animate-pulse space-y-4 pt-6">
        <div className="h-8 w-40 rounded-lg bg-slate-800" />
        <div className="h-64 rounded-3xl bg-slate-900" />
      </div>
    );
  }

  const start = () => {
    workoutAudio.init(); // AudioContext tras el gesto del usuario
    setPlaying(true);
  };

  const dateLabel = now.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="space-y-5 pt-4">
      <header>
        <p className="text-sm capitalize text-slate-400">{dateLabel}</p>
        <h1 className="text-3xl font-black tracking-tight">
          {isRestDay && !selected ? "Día de descanso" : "Entreno de hoy"}
        </h1>
      </header>

      <WeekStrip sessions={data.sessions} today={now} />

      {isRestDay && !selected && next && (
        <section className="rounded-3xl bg-slate-900 p-5 ring-1 ring-white/5">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-sky-500/15 p-3">
              <BedDouble className="h-7 w-7 text-sky-300" />
            </div>
            <div>
              <p className="font-semibold">Hoy toca recuperar 💤</p>
              <p className="text-sm text-slate-400">
                Próximo: <b className="text-slate-200">{next.routine.dayName}</b> ({next.inDays === 1 ? "mañana" : `en ${next.inDays} días`}) · {next.routine.title}
              </p>
            </div>
          </div>
          <p className="mt-3 text-sm text-slate-400">
            Camina, estira suave y bebe agua. El músculo crece mientras descansas. Si aun así quieres entrenar, elige una rutina abajo.
          </p>
        </section>
      )}

      {/* Selector de día */}
      <div className="grid grid-cols-4 gap-2">
        {ROUTINE_ORDER.map((k) => {
          const r = ROUTINES[k];
          const active = routine?.key === k;
          return (
            <button
              key={k}
              onClick={() => setSelected(k)}
              className={`rounded-2xl px-1 py-2.5 text-center transition ${
                active ? "bg-emerald-500 text-emerald-950" : "bg-slate-900 text-slate-300 ring-1 ring-white/5"
              }`}
            >
              <span className="block text-sm font-bold">{r.dayName.slice(0, 3)}</span>
              <span className="block text-[10px] opacity-80">{r.durationLabel}</span>
            </button>
          );
        })}
      </div>

      {routine && (
        <section className="overflow-hidden rounded-3xl bg-slate-900 ring-1 ring-white/5">
          <div className="bg-gradient-to-br from-emerald-600/30 to-transparent p-5">
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${routine.accent}`}>{routine.dayName}</span>
            <h2 className="mt-2 text-2xl font-extrabold">{routine.title}</h2>
            <p className="text-sm text-slate-300">{routine.focus}</p>
            <div className="mt-3 flex flex-wrap gap-3 text-sm text-slate-300">
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-emerald-400" /> ~{Math.round(estimateDurationSec(routine, data.level) / 60)} min
              </span>
              <span className="flex items-center gap-1.5">
                <Repeat className="h-4 w-4 text-emerald-400" /> {totalRoundsFor(routine, data.level)} vueltas
              </span>
              <span className="flex items-center gap-1.5">
                <Flame className="h-4 w-4 text-emerald-400" /> {LEVELS[data.level].name}
              </span>
            </div>
          </div>

          <ul className="divide-y divide-white/5 px-3">
            {routine.blocks.map((b) =>
              b.exercises.map((id, i) => {
                const ex = EXERCISES[id];
                return (
                  <li key={`${b.id}-${id}`} className="flex items-center gap-3 py-2">
                    <div className="h-12 w-16 shrink-0 rounded-xl bg-slate-950/60">
                      <StickFigure demo={ex.demo} frame={0} className="h-full w-full" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {i === 0 && routine.blocks.length > 1 && (
                          <span className="mr-1.5 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">{b.id}</span>
                        )}
                        {ex.name}
                      </p>
                      <p className="truncate text-xs text-slate-500">{ex.cue ?? ex.tips[0]}</p>
                    </div>
                  </li>
                );
              }),
            )}
          </ul>

          <div className="p-4">
            {doneToday.length > 0 && !selected && (
              <p className="mb-3 flex items-center justify-center gap-1.5 text-sm text-emerald-300">
                <CheckCircle2 className="h-4 w-4" /> Ya entrenaste hoy. ¡Bien hecho!
              </p>
            )}
            <button
              onClick={start}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 py-4 text-lg font-bold text-emerald-950 shadow-lg shadow-emerald-500/20 active:scale-[0.98] active:bg-emerald-400"
            >
              <Play className="h-6 w-6" fill="currentColor" /> Iniciar
            </button>
          </div>
        </section>
      )}

      <LevelSelector level={data.level} onChange={(level) => update((p) => ({ ...p, level }))} />

      {playing && routine && (
        <WorkoutPlayer routine={routine} level={data.level} onClose={() => setPlaying(false)} />
      )}
    </div>
  );
}
