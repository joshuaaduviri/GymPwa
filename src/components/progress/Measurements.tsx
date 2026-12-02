"use client";

import { useState } from "react";
import { Plus, Scale, Trash2 } from "lucide-react";
import { START_WEIGHT_KG, toDayKey, uid, type Measurement } from "@/lib/storage";

type MetricKey = "weight" | "glutes" | "arms" | "chest" | "waist";

const METRICS: { key: MetricKey; label: string; unit: string }[] = [
  { key: "weight", label: "Peso", unit: "kg" },
  { key: "glutes", label: "Glúteos", unit: "cm" },
  { key: "arms", label: "Brazos", unit: "cm" },
  { key: "chest", label: "Pecho", unit: "cm" },
  { key: "waist", label: "Cintura", unit: "cm" },
];

interface Props {
  measurements: Measurement[];
  today: Date;
  onAdd: (m: Measurement) => void;
  onDelete: (id: string) => void;
}

export function Measurements({ measurements, today, onAdd, onDelete }: Props) {
  const lastWeight = [...measurements].reverse().find((m) => m.weight !== undefined)?.weight ?? START_WEIGHT_KG;
  const [form, setForm] = useState<Record<MetricKey, string>>({
    weight: String(lastWeight),
    glutes: "",
    arms: "",
    chest: "",
    waist: "",
  });
  const [day, setDay] = useState(toDayKey(today));
  const [metric, setMetric] = useState<MetricKey>("weight");
  const [showForm, setShowForm] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const parse = (v: string) => {
      const n = parseFloat(v.replace(",", "."));
      return Number.isFinite(n) && n > 0 ? n : undefined;
    };
    const m: Measurement = {
      id: uid(),
      day,
      weight: parse(form.weight),
      glutes: parse(form.glutes),
      arms: parse(form.arms),
      chest: parse(form.chest),
      waist: parse(form.waist),
    };
    if (METRICS.every(({ key }) => m[key] === undefined)) return;
    onAdd(m);
    setForm((f) => ({ ...f, glutes: "", arms: "", chest: "", waist: "" }));
    setShowForm(false);
  };

  const info = METRICS.find((m) => m.key === metric)!;
  let points = measurements
    .filter((m) => m[metric] !== undefined)
    .map((m) => ({ day: m.day, value: m[metric] as number }));
  // El peso inicial (64 kg) es el punto de partida de la gráfica de peso
  if (metric === "weight") points = [{ day: "inicio", value: START_WEIGHT_KG }, ...points];

  return (
    <section className="rounded-3xl bg-slate-900 p-4 ring-1 ring-white/5">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-bold">
          <Scale className="h-5 w-5 text-emerald-400" /> Peso y medidas
        </h3>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1.5 text-sm font-semibold text-emerald-300"
        >
          <Plus className="h-4 w-4" /> Registrar
        </button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="mt-3 space-y-3 rounded-2xl bg-slate-950/50 p-3">
          <label className="block text-xs text-slate-400">
            Fecha
            <input
              type="date"
              value={day}
              max={toDayKey(today)}
              onChange={(e) => setDay(e.target.value)}
              className="mt-1 w-full rounded-xl bg-slate-800 px-3 py-2.5 text-base text-slate-100"
              required
            />
          </label>
          <div className="grid grid-cols-2 gap-2">
            {METRICS.map(({ key, label, unit }) => (
              <label key={key} className="block text-xs text-slate-400">
                {label} ({unit})
                <input
                  inputMode="decimal"
                  value={form[key]}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                  placeholder="opcional"
                  className="mt-1 w-full rounded-xl bg-slate-800 px-3 py-2.5 text-base text-slate-100 placeholder:text-slate-600"
                />
              </label>
            ))}
          </div>
          <button className="w-full rounded-xl bg-emerald-500 py-3 font-bold text-emerald-950">Guardar medida</button>
        </form>
      )}

      <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1">
        {METRICS.map((m) => (
          <button
            key={m.key}
            onClick={() => setMetric(m.key)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${
              metric === m.key ? "bg-slate-100 text-slate-900" : "bg-slate-800 text-slate-400"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <LineChart points={points} unit={info.unit} />

      {measurements.length > 0 && (
        <ul className="mt-3 max-h-48 divide-y divide-white/5 overflow-y-auto text-sm">
          {[...measurements].reverse().map((m) => (
            <li key={m.id} className="flex items-center justify-between py-2">
              <div>
                <p className="text-slate-300">{m.day}</p>
                <p className="text-xs text-slate-500">
                  {METRICS.filter(({ key }) => m[key] !== undefined)
                    .map(({ key, label, unit }) => `${label} ${m[key]} ${unit}`)
                    .join(" · ")}
                </p>
              </div>
              <button
                onClick={() => onDelete(m.id)}
                className="rounded-full p-2 text-slate-500 active:text-red-400"
                aria-label="Eliminar medida"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function LineChart({ points, unit }: { points: { day: string; value: number }[]; unit: string }) {
  if (points.length === 0) {
    return <p className="mt-4 py-8 text-center text-sm text-slate-500">Aún no hay registros de esta medida.</p>;
  }
  const W = 320;
  const H = 130;
  const P = { l: 10, r: 10, t: 18, b: 22 };
  const vals = points.map((p) => p.value);
  let min = Math.min(...vals);
  let max = Math.max(...vals);
  if (max - min < 1) {
    min -= 1;
    max += 1;
  }
  const x = (i: number) => (points.length === 1 ? W / 2 : P.l + (i / (points.length - 1)) * (W - P.l - P.r));
  const y = (v: number) => P.t + (1 - (v - min) / (max - min)) * (H - P.t - P.b);
  const path = points.map((p, i) => `${i ? "L" : "M"}${x(i)},${y(p.value)}`).join(" ");
  const first = points[0].value;
  const last = points[points.length - 1].value;
  const delta = +(last - first).toFixed(1);
  const label = (d: string) => (d === "inicio" ? "Inicio" : d.slice(5).split("-").reverse().join("/"));

  return (
    <div className="mt-3">
      <div className="flex items-baseline justify-between">
        <p className="tabular text-2xl font-black">
          {last} <span className="text-sm font-medium text-slate-400">{unit}</span>
        </p>
        {points.length > 1 && (
          <p className={`tabular text-sm font-semibold ${delta === 0 ? "text-slate-400" : delta > 0 ? "text-sky-300" : "text-amber-300"}`}>
            {delta > 0 ? "+" : ""}
            {delta} {unit} desde el inicio
          </p>
        )}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 w-full" role="img" aria-label="Gráfica de evolución">
        <line x1={P.l} x2={W - P.r} y1={y(min)} y2={y(min)} className="stroke-slate-800" />
        <line x1={P.l} x2={W - P.r} y1={y(max)} y2={y(max)} className="stroke-slate-800" strokeDasharray="3 4" />
        <path d={path} className="fill-none stroke-emerald-400" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p, i) => (
          <circle key={i} cx={x(i)} cy={y(p.value)} r={3.5} className="fill-slate-950 stroke-emerald-400" strokeWidth={2} />
        ))}
        <text x={x(0)} y={H - 6} fontSize={10} className="fill-slate-500" textAnchor={points.length === 1 ? "middle" : "start"}>
          {label(points[0].day)}
        </text>
        {points.length > 1 && (
          <text x={x(points.length - 1)} y={H - 6} fontSize={10} className="fill-slate-500" textAnchor="end">
            {label(points[points.length - 1].day)}
          </text>
        )}
        <text x={W - P.r} y={y(max) - 5} fontSize={10} className="fill-slate-500" textAnchor="end">
          {max.toFixed(1)}
        </text>
      </svg>
    </div>
  );
}
