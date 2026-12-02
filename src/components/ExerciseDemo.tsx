"use client";

import type { DemoKey } from "@/data/routines";

/**
 * Ilustraciones SVG de cada ejercicio.
 * Una figura articulada (vista lateral) se interpola entre posturas clave con
 * animaciones SMIL nativas: sin imágenes externas y sin coste de JS por frame.
 * F = extremidad cercana (brillante), B = extremidad lejana (atenuada).
 */

type P = [number, number];

interface Pose {
  neck: P;
  hip: P;
  elbowF: P;
  handF: P;
  elbowB: P;
  handB: P;
  kneeF: P;
  footF: P;
  kneeB: P;
  footB: P;
}

interface Chair {
  x: number; // borde izquierdo del asiento
  w: number;
  seatY: number;
  backSide: "left" | "right";
}

interface DemoSpec {
  frames: Pose[];
  /** segundos por ciclo completo */
  dur: number;
  dumbbell?: "hands" | "hip" | "twoHand";
  chair?: Chair;
  mat?: boolean;
  phases: [string, string];
  /** índices de frames para las miniaturas "Inicio" / "Final" */
  phaseFrames?: [number, number];
}

// ── Posturas base ────────────────────────────────────────────
const STAND: Pose = {
  neck: [100, 24],
  hip: [100, 64],
  elbowF: [102, 46],
  handF: [103, 66],
  elbowB: [98, 46],
  handB: [97, 66],
  kneeF: [102, 92],
  footF: [102, 120],
  kneeB: [98, 92],
  footB: [98, 120],
};

const CURL_TOP: Pose = { ...STAND, elbowF: [102, 46], handF: [112, 28], elbowB: [98, 46], handB: [108, 28] };
const OVERHEAD_BENT: Pose = { ...STAND, elbowF: [106, 2], handF: [90, 14], elbowB: [102, 2], handB: [86, 14] };
const OVERHEAD_EXT: Pose = { ...STAND, elbowF: [106, 2], handF: [108, -18], elbowB: [102, 2], handB: [104, -18] };

const PUSH_TOP: Pose = {
  neck: [140, 78],
  hip: [100, 94],
  elbowF: [141, 99],
  handF: [142, 120],
  elbowB: [137, 99],
  handB: [136, 120],
  kneeF: [70, 106],
  footF: [40, 118],
  kneeB: [70, 107],
  footB: [42, 119],
};
const PUSH_BOTTOM: Pose = {
  ...PUSH_TOP,
  neck: [140, 104],
  hip: [100, 110],
  kneeF: [70, 114],
  kneeB: [70, 115],
  elbowF: [124, 100],
  elbowB: [120, 101],
};

const PLANK: Pose = {
  neck: [135, 98],
  hip: [97, 106],
  elbowF: [136, 118],
  handF: [156, 118],
  elbowB: [132, 118],
  handB: [152, 118],
  kneeF: [68, 112],
  footF: [40, 118],
  kneeB: [68, 113],
  footB: [42, 119],
};

const BRIDGE_DOWN: Pose = {
  neck: [60, 112],
  hip: [100, 114],
  elbowF: [78, 118],
  handF: [96, 112],
  elbowB: [76, 118],
  handB: [94, 112],
  kneeF: [126, 92],
  footF: [140, 119],
  kneeB: [124, 93],
  footB: [138, 119],
};
const BRIDGE_UP: Pose = {
  ...BRIDGE_DOWN,
  hip: [100, 92],
  elbowF: [80, 104],
  handF: [96, 88],
  elbowB: [78, 105],
  handB: [94, 89],
  kneeF: [130, 86],
  kneeB: [128, 87],
};

const DEMOS: Record<DemoKey, DemoSpec> = {
  mobility: {
    frames: [
      STAND,
      { ...STAND, elbowF: [104, 4], handF: [106, -16], elbowB: [96, 4], handB: [94, -16] },
    ],
    dur: 3,
    phases: ["Brazos abajo", "Brazos arriba"],
  },
  reverseLunge: {
    frames: [
      STAND,
      {
        neck: [92, 41],
        hip: [86, 80],
        elbowF: [93, 62],
        handF: [94, 82],
        elbowB: [90, 62],
        handB: [89, 82],
        kneeF: [108, 94],
        footF: [102, 120],
        kneeB: [72, 106],
        footB: [48, 116],
      },
    ],
    dur: 2.6,
    dumbbell: "hands",
    phases: ["De pie", "Rodilla trasera abajo"],
  },
  pushUp: {
    frames: [PUSH_TOP, PUSH_BOTTOM],
    dur: 3,
    mat: true,
    phases: ["Brazos extendidos", "Pecho abajo"],
  },
  inclinePushUp: {
    frames: [
      {
        neck: [148, 50],
        hip: [109, 78],
        elbowF: [149, 70],
        handF: [150, 90],
        elbowB: [146, 70],
        handB: [146, 90],
        kneeF: [79, 98],
        footF: [50, 119],
        kneeB: [79, 99],
        footB: [52, 119],
      },
      {
        neck: [140, 74],
        hip: [104, 92],
        elbowF: [124, 80],
        handF: [150, 90],
        elbowB: [121, 81],
        handB: [146, 90],
        kneeF: [77, 105],
        footF: [50, 119],
        kneeB: [77, 106],
        footB: [52, 119],
      },
    ],
    dur: 2.6,
    chair: { x: 138, w: 40, seatY: 90, backSide: "right" },
    phases: ["Arriba", "Pecho al borde"],
  },
  gluteBridge: {
    frames: [BRIDGE_DOWN, BRIDGE_UP],
    dur: 2.6,
    mat: true,
    dumbbell: "hip",
    phases: ["Cadera abajo", "Cadera arriba (pausa 1 s)"],
  },
  singleLegBridge: {
    frames: [
      { ...BRIDGE_DOWN, kneeF: [128, 104], footF: [154, 96] },
      { ...BRIDGE_UP, kneeF: [128, 84], footF: [156, 78] },
    ],
    dur: 2.6,
    mat: true,
    dumbbell: "hip",
    phases: ["Cadera abajo", "Cadera arriba"],
  },
  curlExtension: {
    frames: [STAND, CURL_TOP, STAND, OVERHEAD_BENT, OVERHEAD_EXT, OVERHEAD_BENT],
    dur: 6,
    dumbbell: "hands",
    phases: ["Curl de bíceps", "Extensión de tríceps"],
    phaseFrames: [1, 4],
  },
  bicepCurl: {
    frames: [STAND, CURL_TOP],
    dur: 3,
    dumbbell: "hands",
    phases: ["Brazos abajo", "Curl arriba"],
  },
  overheadExtension: {
    frames: [
      { ...OVERHEAD_BENT, handB: [90, 14] },
      { ...OVERHEAD_EXT, handB: [108, -18] },
    ],
    dur: 2.8,
    dumbbell: "twoHand",
    phases: ["Peso tras la nuca", "Brazos estirados"],
  },
  plank: {
    frames: [PLANK, { ...PLANK, hip: [97, 105] }],
    dur: 3,
    mat: true,
    phases: ["Línea recta", "Mantén y respira"],
  },
  plankTilt: {
    frames: [PLANK, { ...PLANK, hip: [97, 101], kneeF: [68, 110], kneeB: [68, 111] }],
    dur: 3,
    mat: true,
    phases: ["Plancha neutra", "Retroversión pélvica"],
  },
  bulgarianSplitSquat: {
    frames: [
      {
        neck: [100, 26],
        hip: [98, 66],
        elbowF: [101, 48],
        handF: [102, 68],
        elbowB: [97, 48],
        handB: [96, 68],
        kneeF: [106, 94],
        footF: [110, 120],
        kneeB: [82, 90],
        footB: [54, 92],
      },
      {
        neck: [97, 45],
        hip: [92, 84],
        elbowF: [98, 67],
        handF: [99, 87],
        elbowB: [94, 67],
        handB: [93, 87],
        kneeF: [118, 96],
        footF: [110, 120],
        kneeB: [80, 110],
        footB: [54, 92],
      },
    ],
    dur: 2.8,
    dumbbell: "hands",
    chair: { x: 22, w: 36, seatY: 94, backSide: "left" },
    phases: ["Arriba", "Abajo"],
  },
  sideLyingAbduction: {
    frames: [
      {
        neck: [52, 108],
        hip: [100, 110],
        elbowF: [70, 112],
        handF: [76, 120],
        elbowB: [34, 118],
        handB: [26, 104],
        kneeF: [130, 109],
        footF: [160, 111],
        kneeB: [130, 113],
        footB: [160, 116],
      },
      {
        neck: [52, 108],
        hip: [100, 110],
        elbowF: [70, 112],
        handF: [76, 120],
        elbowB: [34, 118],
        handB: [26, 104],
        kneeF: [128, 96],
        footF: [156, 82],
        kneeB: [130, 113],
        footB: [160, 116],
      },
    ],
    dur: 2.4,
    mat: true,
    phases: ["Piernas juntas", "Pierna arriba"],
  },
  reverseCrunch: {
    frames: [
      {
        neck: [50, 112],
        hip: [95, 114],
        elbowF: [70, 118],
        handF: [90, 119],
        elbowB: [68, 118],
        handB: [88, 119],
        kneeF: [100, 86],
        footF: [126, 86],
        kneeB: [98, 87],
        footB: [124, 87],
      },
      {
        neck: [50, 112],
        hip: [98, 106],
        elbowF: [70, 118],
        handF: [90, 119],
        elbowB: [68, 118],
        handB: [88, 119],
        kneeF: [84, 82],
        footF: [108, 72],
        kneeB: [82, 83],
        footB: [106, 73],
      },
    ],
    dur: 2.6,
    mat: true,
    phases: ["Rodillas a 90°", "Rodillas al pecho"],
  },
  bicycleCrunch: {
    frames: [
      {
        neck: [64, 100],
        hip: [100, 112],
        elbowF: [72, 86],
        handF: [54, 90],
        elbowB: [70, 88],
        handB: [54, 92],
        kneeF: [112, 88],
        footF: [134, 98],
        kneeB: [128, 106],
        footB: [156, 102],
      },
      {
        neck: [66, 101],
        hip: [100, 112],
        elbowF: [74, 87],
        handF: [56, 91],
        elbowB: [72, 89],
        handB: [56, 93],
        kneeF: [128, 106],
        footF: [156, 102],
        kneeB: [112, 88],
        footB: [134, 98],
      },
    ],
    dur: 3.2,
    mat: true,
    phases: ["Codo → rodilla", "Cambia de lado"],
  },
  benchDips: {
    frames: [
      {
        neck: [72, 48],
        hip: [76, 88],
        elbowF: [71, 68],
        handF: [66, 88],
        elbowB: [69, 68],
        handB: [64, 88],
        kneeF: [104, 92],
        footF: [108, 120],
        kneeB: [102, 93],
        footB: [106, 120],
      },
      {
        neck: [74, 66],
        hip: [78, 106],
        elbowF: [56, 72],
        handF: [66, 88],
        elbowB: [54, 73],
        handB: [64, 88],
        kneeF: [104, 96],
        footF: [108, 120],
        kneeB: [102, 97],
        footB: [106, 120],
      },
    ],
    dur: 2.6,
    chair: { x: 30, w: 36, seatY: 88, backSide: "left" },
    phases: ["Brazos estirados", "Codos a 90°"],
  },
  shoulderTaps: {
    frames: [
      PUSH_TOP,
      { ...PUSH_TOP, elbowF: [128, 92], handF: [138, 80] },
      PUSH_TOP,
      { ...PUSH_TOP, elbowB: [126, 92], handB: [136, 80] },
    ],
    dur: 3.2,
    mat: true,
    phases: ["Plancha alta", "Toca el hombro"],
    phaseFrames: [0, 1],
  },
};

// ── Utilidades ───────────────────────────────────────────────
function headOf(p: Pose): P {
  const dx = p.neck[0] - p.hip[0];
  const dy = p.neck[1] - p.hip[1];
  const len = Math.hypot(dx, dy) || 1;
  return [p.neck[0] + (dx / len) * 13, p.neck[1] + (dy / len) * 13];
}

const pts = (...ps: P[]) => ps.map((p) => `${p[0]},${p[1]}`).join(" ");

type Segment = (p: Pose) => string;
const SEG = {
  torso: (p: Pose) => pts(p.neck, p.hip),
  armF: (p: Pose) => pts(p.neck, p.elbowF, p.handF),
  armB: (p: Pose) => pts(p.neck, p.elbowB, p.handB),
  legF: (p: Pose) => pts(p.hip, p.kneeF, p.footF),
  legB: (p: Pose) => pts(p.hip, p.kneeB, p.footB),
} satisfies Record<string, Segment>;

function hipDumbbell(p: Pose): P {
  return [p.hip[0] - 2, p.hip[1] - 6];
}

interface AnimProps {
  frames: Pose[];
  dur: number;
  animate: boolean;
}

function animValues<T>(frames: Pose[], fn: (p: Pose) => T, fmt: (v: T) => string) {
  const vals = [...frames, frames[0]].map((f) => fmt(fn(f)));
  return vals.join(";");
}

function splineAttrs(n: number) {
  const segs = n; // frames.length transiciones (incluye volver al primero)
  const keyTimes = Array.from({ length: segs + 1 }, (_, i) => (i / segs).toFixed(4)).join(";");
  const keySplines = Array.from({ length: segs }, () => "0.45 0 0.55 1").join(";");
  return { keyTimes, keySplines, calcMode: "spline" as const };
}

function Limb({ seg, frames, dur, animate, className }: AnimProps & { seg: Segment; className?: string }) {
  const sp = splineAttrs(frames.length);
  return (
    <polyline points={seg(frames[0])} className={className}>
      {animate && frames.length > 1 && (
        <animate
          attributeName="points"
          values={animValues(frames, seg, (v) => v)}
          dur={`${dur}s`}
          repeatCount="indefinite"
          {...sp}
        />
      )}
    </polyline>
  );
}

function Dot({
  get,
  frames,
  dur,
  animate,
  r,
  className,
}: AnimProps & { get: (p: Pose) => P; r: number; className?: string }) {
  const first = get(frames[0]);
  const sp = splineAttrs(frames.length);
  const many = animate && frames.length > 1;
  return (
    <circle cx={first[0]} cy={first[1]} r={r} className={className}>
      {many && (
        <>
          <animate attributeName="cx" values={animValues(frames, get, (v) => String(v[0]))} dur={`${dur}s`} repeatCount="indefinite" {...sp} />
          <animate attributeName="cy" values={animValues(frames, get, (v) => String(v[1]))} dur={`${dur}s`} repeatCount="indefinite" {...sp} />
        </>
      )}
    </circle>
  );
}

function ChairShape({ c }: { c: Chair }) {
  const backX = c.backSide === "left" ? c.x : c.x + c.w;
  return (
    <g className="stroke-slate-500" strokeWidth={3} strokeLinecap="round" fill="none">
      <line x1={c.x} y1={c.seatY} x2={c.x + c.w} y2={c.seatY} strokeWidth={4} />
      <line x1={c.x + 3} y1={c.seatY} x2={c.x + 3} y2={122} />
      <line x1={c.x + c.w - 3} y1={c.seatY} x2={c.x + c.w - 3} y2={122} />
      <line x1={backX} y1={c.seatY} x2={backX} y2={c.seatY - 38} />
    </g>
  );
}

interface FigureProps {
  demo: DemoKey;
  /** Si se indica, muestra la postura fija de ese frame (sin animación) */
  frame?: number;
  className?: string;
  title?: string;
}

export function StickFigure({ demo, frame, className = "", title }: FigureProps) {
  const spec = DEMOS[demo];
  const animate = frame === undefined;
  const frames = animate ? spec.frames : [spec.frames[Math.min(frame, spec.frames.length - 1)]];
  const common = { frames, dur: spec.dur, animate };

  return (
    <svg viewBox="0 -30 200 158" className={className} role="img" aria-label={title ?? spec.phases.join(" → ")}>
      {/* suelo y colchoneta */}
      <line x1={6} y1={123} x2={194} y2={123} className="stroke-slate-700" strokeWidth={2} />
      {spec.mat && <rect x={22} y={120} width={156} height={4} rx={2} className="fill-emerald-900/70" />}
      {spec.chair && <ChairShape c={spec.chair} />}

      <g strokeLinecap="round" strokeLinejoin="round" fill="none">
        {/* extremidades lejanas */}
        <g className="stroke-slate-400/45" strokeWidth={6}>
          <Limb seg={SEG.legB} {...common} />
          <Limb seg={SEG.armB} {...common} />
        </g>
        {/* torso y extremidades cercanas */}
        <g className="stroke-slate-100" strokeWidth={7}>
          <Limb seg={SEG.torso} {...common} />
          <Limb seg={SEG.legF} {...common} />
          <Limb seg={SEG.armF} {...common} />
        </g>
      </g>
      <Dot get={headOf} r={9} className="fill-slate-100" {...common} />

      {/* mancuernas */}
      {spec.dumbbell === "hands" && (
        <>
          <Dot get={(p) => p.handB} r={4.5} className="fill-amber-500/50" {...common} />
          <Dot get={(p) => p.handF} r={5} className="fill-amber-400" {...common} />
        </>
      )}
      {spec.dumbbell === "twoHand" && <Dot get={(p) => p.handF} r={7} className="fill-amber-400" {...common} />}
      {spec.dumbbell === "hip" && <Dot get={hipDumbbell} r={6} className="fill-amber-400" {...common} />}
    </svg>
  );
}

/** Demostración completa: animación grande + 2 fases (inicio / final) */
export function ExerciseDemo({ demo, compact = false }: { demo: DemoKey; compact?: boolean }) {
  const spec = DEMOS[demo];
  const [a, b] = spec.phaseFrames ?? [0, 1];
  if (compact) return <StickFigure demo={demo} className="h-full w-full" />;
  return (
    <div className="space-y-2">
      <div className="rounded-2xl bg-slate-900/80 p-2 ring-1 ring-white/5">
        <StickFigure demo={demo} className="mx-auto h-44 w-full" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        {[a, b].map((f, i) => (
          <div key={i} className="rounded-xl bg-slate-900/60 p-1.5 ring-1 ring-white/5">
            <StickFigure demo={demo} frame={f} className="h-20 w-full" />
            <p className="text-center text-[11px] text-slate-400">
              <span className="font-semibold text-slate-300">{i + 1}.</span> {spec.phases[i]}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
