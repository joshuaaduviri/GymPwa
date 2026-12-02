"use client";

import { MUSCLE_LABELS, type MuscleId } from "@/data/routines";

type Shape =
  | { t: "e"; cx: number; cy: number; rx: number; ry: number }
  | { t: "r"; x: number; y: number; w: number; h: number; rx: number };

type RegionKey =
  | "f_shoulders" | "f_chest" | "f_biceps" | "f_forearms" | "f_abs" | "f_lowerAbs"
  | "f_obliques" | "f_hip" | "f_quads"
  | "b_shoulders" | "b_triceps" | "b_forearms" | "b_lowerBack" | "b_gluteMed"
  | "b_glutes" | "b_hamstrings";

const sym = (cx: number, cy: number, rx: number, ry: number): Shape[] => [
  { t: "e", cx, cy, rx, ry },
  { t: "e", cx: 100 - cx, cy, rx, ry },
];

const REGIONS: Record<RegionKey, { view: "front" | "back"; shapes: Shape[] }> = {
  f_shoulders: { view: "front", shapes: sym(29, 40, 7, 6) },
  f_chest: { view: "front", shapes: sym(41.5, 46, 8.5, 7) },
  f_biceps: { view: "front", shapes: sym(25, 55, 4.5, 10) },
  f_forearms: { view: "front", shapes: sym(20.5, 82, 4, 11) },
  f_abs: { view: "front", shapes: [{ t: "r", x: 44, y: 55, w: 12, h: 30, rx: 3 }] },
  f_lowerAbs: { view: "front", shapes: [{ t: "r", x: 44, y: 86, w: 12, h: 11, rx: 4 }] },
  f_obliques: { view: "front", shapes: sym(37, 72, 4, 11) },
  f_hip: { view: "front", shapes: sym(41, 103, 5, 5) },
  f_quads: { view: "front", shapes: sym(41, 123, 6.5, 19) },
  b_shoulders: { view: "back", shapes: sym(29, 40, 7, 6) },
  b_triceps: { view: "back", shapes: sym(25, 55, 4.5, 10) },
  b_forearms: { view: "back", shapes: sym(20.5, 82, 4, 11) },
  b_lowerBack: { view: "back", shapes: [{ t: "r", x: 43, y: 66, w: 14, h: 17, rx: 4 }] },
  b_gluteMed: { view: "back", shapes: sym(37, 89, 6, 5) },
  b_glutes: { view: "back", shapes: sym(42, 99, 8, 8) },
  b_hamstrings: { view: "back", shapes: sym(41, 126, 6.5, 17) },
};

const MUSCLE_REGIONS: Record<MuscleId, RegionKey[]> = {
  glutes: ["b_glutes"],
  gluteMed: ["b_gluteMed"],
  quads: ["f_quads"],
  hamstrings: ["b_hamstrings"],
  chest: ["f_chest"],
  upperChest: ["f_chest"],
  triceps: ["b_triceps"],
  biceps: ["f_biceps"],
  shoulders: ["f_shoulders", "b_shoulders"],
  forearms: ["f_forearms", "b_forearms"],
  core: ["f_abs", "f_lowerAbs", "f_obliques", "b_lowerBack"],
  abs: ["f_abs"],
  lowerAbs: ["f_lowerAbs"],
  obliques: ["f_obliques"],
  lowerBack: ["b_lowerBack"],
  hipStabilizers: ["f_hip", "b_gluteMed"],
};

function ShapeEl({ s, className }: { s: Shape; className: string }) {
  return s.t === "e" ? (
    <ellipse cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} className={className} />
  ) : (
    <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={s.rx} className={className} />
  );
}

function Silhouette() {
  const c = "fill-slate-800";
  return (
    <g>
      <circle cx={50} cy={16} r={10} className={c} />
      <rect x={45.5} y={24} width={9} height={8} className={c} />
      <rect x={31} y={31} width={38} height={56} rx={11} className={c} />
      <rect x={33} y={78} width={34} height={24} rx={9} className={c} />
      {[20, 70].map((x) => (
        <rect key={`ua${x}`} x={x} y={33} width={10} height={35} rx={5} className={c} />
      ))}
      {[16, 75].map((x) => (
        <rect key={`fa${x}`} x={x} y={67} width={9} height={32} rx={4.5} className={c} />
      ))}
      {[20.5, 79.5].map((x) => (
        <circle key={`h${x}`} cx={x} cy={103} r={4} className={c} />
      ))}
      {[34, 52].map((x) => (
        <rect key={`th${x}`} x={x} y={96} width={14} height={50} rx={7} className={c} />
      ))}
      {[35.5, 53.5].map((x) => (
        <rect key={`sh${x}`} x={x} y={146} width={11} height={46} rx={5.5} className={c} />
      ))}
      {[41, 59].map((x) => (
        <ellipse key={`ft${x}`} cx={x} cy={195} rx={6} ry={3.5} className={c} />
      ))}
    </g>
  );
}

export function MuscleMap({
  primary,
  secondary,
  className = "",
}: {
  primary: MuscleId[];
  secondary: MuscleId[];
  className?: string;
}) {
  const level = new Map<RegionKey, "p" | "s">();
  secondary.forEach((m) => MUSCLE_REGIONS[m].forEach((r) => level.set(r, "s")));
  primary.forEach((m) => MUSCLE_REGIONS[m].forEach((r) => level.set(r, "p")));

  const renderView = (view: "front" | "back") => (
    <figure className="flex flex-col items-center">
      <svg viewBox="0 0 100 202" className="h-40 w-auto" role="img" aria-label={`Vista ${view === "front" ? "frontal" : "trasera"}`}>
        <Silhouette />
        {(Object.keys(REGIONS) as RegionKey[])
          .filter((k) => REGIONS[k].view === view)
          .map((k) => {
            const lv = level.get(k);
            const cls = lv === "p" ? "fill-rose-500" : lv === "s" ? "fill-rose-400/35" : "fill-slate-700/70";
            return REGIONS[k].shapes.map((s, i) => <ShapeEl key={`${k}${i}`} s={s} className={cls} />);
          })}
      </svg>
      <figcaption className="mt-1 text-[11px] uppercase tracking-wide text-slate-500">
        {view === "front" ? "Frontal" : "Trasera"}
      </figcaption>
    </figure>
  );

  return (
    <div className={className}>
      <div className="flex justify-center gap-6">
        {renderView("front")}
        {renderView("back")}
      </div>
      <div className="mt-2 flex justify-center gap-4 text-[11px] text-slate-400">
        <span className="flex items-center gap-1.5">
          <i className="inline-block h-2.5 w-2.5 rounded-full bg-rose-500" /> Primario
        </span>
        <span className="flex items-center gap-1.5">
          <i className="inline-block h-2.5 w-2.5 rounded-full bg-rose-400/35" /> Secundario
        </span>
      </div>
    </div>
  );
}

export function MuscleTags({ primary, secondary }: { primary: MuscleId[]; secondary: MuscleId[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {primary.map((m) => (
        <span key={`p${m}`} className="rounded-full bg-rose-500/20 px-2.5 py-1 text-xs font-medium text-rose-300 ring-1 ring-rose-500/40">
          {MUSCLE_LABELS[m]}
        </span>
      ))}
      {secondary.map((m) => (
        <span key={`s${m}`} className="rounded-full bg-slate-800 px-2.5 py-1 text-xs text-slate-400 ring-1 ring-white/5">
          {MUSCLE_LABELS[m]}
        </span>
      ))}
    </div>
  );
}
