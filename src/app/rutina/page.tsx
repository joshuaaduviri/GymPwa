"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown, Play, Timer } from "lucide-react";
import { applyLevel, EXERCISES, ROUTINE_ORDER, ROUTINES, routineForWeekday, type RoutineKey } from "@/data/routines";
import { useProgress } from "@/hooks/useProgress";
import { ExerciseDetail } from "@/components/ExerciseDetail";
import { StickFigure } from "@/components/ExerciseDemo";
import { MuscleTags } from "@/components/MuscleMap";

export default function RoutinePage() {
  const { data, mounted } = useProgress();
  const [day, setDay] = useState<RoutineKey>("lunes");
  const [open, setOpen] = useState<string | null>(null);

  // Preselecciona el día actual (solo en cliente)
  useEffect(() => {
    const r = routineForWeekday(new Date().getDay());
    if (r) setDay(r.key);
  }, []);

  const routine = ROUTINES[day];
  const level = mounted ? data.level : 1;

  return (
    <div className="space-y-5 pt-4">
      <header>
        <p className="text-sm text-slate-400">4 días · Lunes, Martes, Jueves y Sábado</p>
        <h1 className="text-3xl font-black tracking-tight">Rutina</h1>
      </header>

      <div className="grid grid-cols-4 gap-2 rounded-2xl bg-slate-900 p-1.5 ring-1 ring-white/5">
        {ROUTINE_ORDER.map((k) => (
          <button
            key={k}
            onClick={() => {
              setDay(k);
              setOpen(null);
            }}
            className={`rounded-xl py-2.5 text-sm font-bold transition ${
              day === k ? "bg-emerald-500 text-emerald-950" : "text-slate-400"
            }`}
          >
            {ROUTINES[k].dayName.slice(0, 3)}
          </button>
        ))}
      </div>

      <section>
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${routine.accent}`}>
          {routine.dayName} · {routine.durationLabel}
        </span>
        <h2 className="mt-2 text-2xl font-extrabold">{routine.title}</h2>
        <p className="text-sm text-slate-400">
          1 min de movilidad articular + {routine.blocks.length > 1 ? "2 bloques" : "circuito"}
          {level > 1 && <span className="text-amber-300"> · tiempos ajustados a nivel {level}</span>}
        </p>
      </section>

      {routine.blocks.map((rawBlock) => {
        const block = applyLevel(rawBlock, level);
        return (
          <section key={block.id} className="space-y-2">
            <div className="flex items-end justify-between">
              <h3 className="font-bold">{block.name}</h3>
              <p className="flex items-center gap-1 text-xs text-slate-400">
                <Timer className="h-3.5 w-3.5" />
                {block.rounds} vueltas · {block.workSec}s / {block.restSec}s · {block.roundRestSec}s entre vueltas
              </p>
            </div>

            {block.exercises.map((id, i) => {
              const ex = EXERCISES[id];
              const key = `${block.id}-${id}`;
              const isOpen = open === key;
              return (
                <article key={key} className="overflow-hidden rounded-2xl bg-slate-900 ring-1 ring-white/5">
                  <button
                    onClick={() => setOpen(isOpen ? null : key)}
                    className="flex w-full items-center gap-3 p-3 text-left"
                    aria-expanded={isOpen}
                  >
                    <div className="h-14 w-20 shrink-0 rounded-xl bg-slate-950/60">
                      <StickFigure demo={ex.demo} frame={0} className="h-full w-full" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold leading-tight">
                        <span className="text-slate-500">{i + 1}.</span> {ex.name}
                      </p>
                      {ex.nameEn && <p className="text-xs text-slate-500">{ex.nameEn}</p>}
                      <div className="mt-1.5">
                        <MuscleTags primary={ex.primary} secondary={[]} />
                      </div>
                    </div>
                    <ChevronDown className={`h-5 w-5 shrink-0 text-slate-500 transition ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                  {isOpen && (
                    <div className="border-t border-white/5 p-4">
                      {ex.cue && <p className="mb-3 text-sm font-medium text-emerald-300">{ex.cue}</p>}
                      <ExerciseDetail exercise={ex} />
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        );
      })}

      <Link
        href={`/?dia=${routine.key}`}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 py-4 text-lg font-bold text-emerald-950 active:bg-emerald-400"
      >
        <Play className="h-5 w-5" fill="currentColor" /> Entrenar {routine.dayName}
      </Link>
    </div>
  );
}
