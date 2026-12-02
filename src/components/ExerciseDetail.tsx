"use client";

import { AlertTriangle, CheckCircle2, Dumbbell, Repeat } from "lucide-react";
import { EQUIPMENT_LABELS, type Exercise } from "@/data/routines";
import { ExerciseDemo } from "./ExerciseDemo";
import { MuscleMap, MuscleTags } from "./MuscleMap";

export function EquipmentTags({ exercise }: { exercise: Exercise }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {exercise.equipment.map((e) => (
        <span key={e} className="flex items-center gap-1 rounded-lg bg-amber-500/10 px-2 py-1 text-xs text-amber-300 ring-1 ring-amber-500/25">
          <Dumbbell className="h-3 w-3" /> {EQUIPMENT_LABELS[e]}
        </span>
      ))}
      {exercise.unilateral && (
        <span className="flex items-center gap-1 rounded-lg bg-fuchsia-500/10 px-2 py-1 text-xs text-fuchsia-300 ring-1 ring-fuchsia-500/25">
          <Repeat className="h-3 w-3" /> Unilateral · aviso de cambio
        </span>
      )}
    </div>
  );
}

export function TechniqueTips({ exercise }: { exercise: Exercise }) {
  return (
    <div className="space-y-2">
      <ul className="space-y-1.5">
        {exercise.tips.map((t) => (
          <li key={t} className="flex gap-2 text-sm text-slate-300">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            {t}
          </li>
        ))}
      </ul>
      <p className="flex gap-2 rounded-xl bg-red-500/10 p-2.5 text-sm text-red-200 ring-1 ring-red-500/20">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
        <span>
          <b className="font-semibold">Evita:</b> {exercise.mistake}
        </span>
      </p>
    </div>
  );
}

export function ExerciseDetail({ exercise }: { exercise: Exercise }) {
  return (
    <div className="space-y-4">
      <ExerciseDemo demo={exercise.demo} />
      <EquipmentTags exercise={exercise} />
      {exercise.equipmentNote && <p className="text-xs text-slate-400">{exercise.equipmentNote}</p>}
      <section>
        <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Técnica</h4>
        <TechniqueTips exercise={exercise} />
      </section>
      {(exercise.primary.length > 0 || exercise.secondary.length > 0) && (
        <section>
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Músculos</h4>
          <MuscleTags primary={exercise.primary} secondary={exercise.secondary} />
          <MuscleMap primary={exercise.primary} secondary={exercise.secondary} className="mt-3" />
        </section>
      )}
    </div>
  );
}
