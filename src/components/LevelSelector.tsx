"use client";

import { TrendingUp } from "lucide-react";
import { LEVELS, type Level } from "@/data/routines";

export function LevelSelector({ level, onChange }: { level: Level; onChange: (l: Level) => void }) {
  return (
    <section className="rounded-3xl bg-slate-900 p-4 ring-1 ring-white/5">
      <h3 className="flex items-center gap-2 font-bold">
        <TrendingUp className="h-5 w-5 text-emerald-400" /> Sobrecarga progresiva
      </h3>
      <div className="mt-3 grid grid-cols-3 gap-2" role="radiogroup" aria-label="Nivel">
        {([1, 2, 3] as Level[]).map((l) => (
          <button
            key={l}
            role="radio"
            aria-checked={level === l}
            onClick={() => onChange(l)}
            className={`rounded-2xl py-3 text-center font-bold transition ${
              level === l ? "bg-emerald-500 text-emerald-950" : "bg-slate-800 text-slate-300"
            }`}
          >
            Nivel {l}
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm text-slate-300">{LEVELS[level].description}</p>
      {LEVELS[level].extraLoadNote && <p className="mt-1 text-xs text-amber-300/90">{LEVELS[level].extraLoadNote}</p>}
      <p className="mt-2 text-xs text-slate-500">
        Sube de nivel cuando completes 2 semanas seguidas con buena técnica y sin quedarte sin aire al final.
      </p>
    </section>
  );
}
