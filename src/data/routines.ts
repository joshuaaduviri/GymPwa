// ─────────────────────────────────────────────────────────────
//  Datos de la rutina: músculos, ejercicios y días de entrenamiento
// ─────────────────────────────────────────────────────────────

export type MuscleId =
  | "glutes"
  | "gluteMed"
  | "quads"
  | "hamstrings"
  | "chest"
  | "upperChest"
  | "triceps"
  | "biceps"
  | "shoulders"
  | "forearms"
  | "core"
  | "abs"
  | "lowerAbs"
  | "obliques"
  | "lowerBack"
  | "hipStabilizers";

export const MUSCLE_LABELS: Record<MuscleId, string> = {
  glutes: "Glúteos",
  gluteMed: "Glúteo medio",
  quads: "Cuádriceps",
  hamstrings: "Isquiotibiales",
  chest: "Pecho",
  upperChest: "Pecho superior/interior",
  triceps: "Tríceps",
  biceps: "Bíceps",
  shoulders: "Hombros",
  forearms: "Antebrazos",
  core: "Core profundo",
  abs: "Recto abdominal",
  lowerAbs: "Abdomen inferior",
  obliques: "Oblicuos",
  lowerBack: "Lumbar",
  hipStabilizers: "Estabilizadores de cadera",
};

export type Equipment = "mat" | "dumbbells" | "dumbbells3kg" | "chair";

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  mat: "Alfombra",
  dumbbells: "2× 1.5 kg",
  dumbbells3kg: "3 kg (ambas pesas)",
  chair: "Silla / cama firme",
};

/** Clave de la ilustración SVG (ver src/components/ExerciseDemo.tsx) */
export type DemoKey =
  | "mobility"
  | "reverseLunge"
  | "pushUp"
  | "inclinePushUp"
  | "gluteBridge"
  | "singleLegBridge"
  | "curlExtension"
  | "bicepCurl"
  | "overheadExtension"
  | "plank"
  | "plankTilt"
  | "bulgarianSplitSquat"
  | "sideLyingAbduction"
  | "reverseCrunch"
  | "bicycleCrunch"
  | "benchDips"
  | "shoulderTaps";

export interface Exercise {
  id: string;
  name: string;
  nameEn?: string;
  /** Indicación corta que aparece bajo el nombre (p. ej. "alternando") */
  cue?: string;
  primary: MuscleId[];
  secondary: MuscleId[];
  equipment: Equipment[];
  /** Nota de material/ejecución */
  equipmentNote?: string;
  tips: string[];
  mistake: string;
  /** Si es unilateral, el temporizador avisa "¡Cambio de lado!" a mitad del trabajo */
  unilateral?: boolean;
  demo: DemoKey;
}

export const EXERCISES: Record<string, Exercise> = {
  mobility: {
    id: "mobility",
    name: "Movilidad articular",
    cue: "Cuello, hombros, cadera, rodillas y tobillos",
    primary: [],
    secondary: ["shoulders", "hipStabilizers"],
    equipment: ["mat"],
    tips: [
      "Círculos amplios y lentos con hombros y brazos.",
      "Rotaciones de cadera y rodillas, 5 por lado.",
      "Respira profundo y suelta tensiones.",
    ],
    mistake: "Hacer movimientos bruscos o rebotes con el cuerpo en frío.",
    demo: "mobility",
  },

  // ── Lunes / Sábado ─────────────────────────────────────────
  reverseLunge: {
    id: "reverseLunge",
    name: "Zancada atrás con peso",
    nameEn: "Reverse Lunge",
    cue: "Alternando piernas",
    primary: ["glutes", "quads"],
    secondary: ["hamstrings"],
    equipment: ["dumbbells"],
    tips: [
      "Da un paso largo atrás y baja hasta que la rodilla casi toque el suelo.",
      "Empuja con el talón de la pierna delantera para subir.",
      "Torso ligeramente inclinado adelante = más glúteo.",
    ],
    mistake: "Dejar que la rodilla delantera se vaya hacia dentro.",
    demo: "reverseLunge",
  },
  pushUp: {
    id: "pushUp",
    name: "Flexiones de pecho",
    nameEn: "Push-ups",
    cue: "Rodillas apoyadas si hace falta",
    primary: ["chest", "triceps"],
    secondary: ["shoulders", "core"],
    equipment: ["mat"],
    tips: [
      "Manos un poco más abiertas que los hombros.",
      "Cuerpo en línea recta de cabeza a talones (o rodillas).",
      "Codos a unos 45° del torso, no abiertos en T.",
    ],
    mistake: "Hundir la cadera o sacar el culo hacia arriba.",
    demo: "pushUp",
  },
  gluteBridge: {
    id: "gluteBridge",
    name: "Puente de glúteo con peso",
    nameEn: "Glute Bridge",
    cue: "3 kg sobre la cadera · pausa 1 s arriba",
    primary: ["glutes"],
    secondary: ["hamstrings", "lowerBack"],
    equipment: ["mat", "dumbbells3kg"],
    equipmentNote: "Coloca ambas pesas (3 kg) sobre la cadera.",
    tips: [
      "Talones cerca del glúteo, empuja con ellos.",
      "Aprieta fuerte el glúteo 1 s arriba.",
      "Mete ligeramente la pelvis (retroversión) al subir.",
    ],
    mistake: "Arquear la zona lumbar en lugar de subir con el glúteo.",
    demo: "gluteBridge",
  },
  curlExtension: {
    id: "curlExtension",
    name: "Superserie: Curl de bíceps + Extensión de tríceps",
    cue: "Alterna 3 reps de curl y 3 reps de extensión",
    primary: ["biceps", "triceps"],
    secondary: ["forearms", "shoulders"],
    equipment: ["dumbbells"],
    tips: [
      "Codos pegados al cuerpo en el curl.",
      "En la extensión, codos apuntando al techo y quietos.",
      "Controla la bajada: 2–3 s.",
    ],
    mistake: "Balancear el cuerpo para subir las pesas.",
    demo: "curlExtension",
  },
  plank: {
    id: "plank",
    name: "Plancha abdominal",
    nameEn: "Plank",
    primary: ["core"],
    secondary: ["shoulders", "glutes"],
    equipment: ["mat"],
    tips: [
      "Codos bajo los hombros, antebrazos paralelos.",
      "Aprieta glúteos y abdomen como si te fueran a golpear.",
      "Respira de forma continua, no aguantes el aire.",
    ],
    mistake: "Dejar caer la cadera y cargar la zona lumbar.",
    demo: "plank",
  },

  // ── Martes ─────────────────────────────────────────────────
  bulgarianSplitSquat: {
    id: "bulgarianSplitSquat",
    name: "Sentadilla búlgara",
    nameEn: "Bulgarian Split Squat",
    cue: "20 s por pierna (o zancada atrás profunda)",
    primary: ["glutes", "quads"],
    secondary: ["hamstrings"],
    equipment: ["chair", "dumbbells"],
    unilateral: true,
    tips: [
      "Pie trasero sobre la silla, pie delantero bien adelantado.",
      "Baja vertical, como un ascensor.",
      "Inclina un poco el torso para enfatizar el glúteo.",
    ],
    mistake: "Pie delantero demasiado cerca de la silla (rodilla sobrecargada).",
    demo: "bulgarianSplitSquat",
  },
  singleLegBridge: {
    id: "singleLegBridge",
    name: "Puente de glúteo a una pierna",
    cue: "20 s por pierna · 1.5 kg en cadera",
    primary: ["glutes"],
    secondary: ["hamstrings"],
    equipment: ["mat", "dumbbells"],
    equipmentNote: "Una pesa de 1.5 kg sobre la cadera.",
    unilateral: true,
    tips: [
      "Empuja con el talón de la pierna apoyada.",
      "Cadera nivelada: que no se incline hacia un lado.",
      "Pausa 1 s arriba apretando el glúteo.",
    ],
    mistake: "Rotar la pelvis hacia el lado de la pierna elevada.",
    demo: "singleLegBridge",
  },
  sideLyingAbduction: {
    id: "sideLyingAbduction",
    name: "Abducción de cadera tumbado de lado",
    cue: "20 s por lado",
    primary: ["gluteMed"],
    secondary: ["hipStabilizers"],
    equipment: ["mat"],
    unilateral: true,
    tips: [
      "Pierna de arriba estirada y ligeramente hacia atrás.",
      "Punta del pie mirando al frente o un poco hacia abajo.",
      "Sube lento y baja aún más lento.",
    ],
    mistake: "Girar el pie hacia el techo (trabaja el flexor, no el glúteo).",
    demo: "sideLyingAbduction",
  },
  reverseCrunch: {
    id: "reverseCrunch",
    name: "Crunch invertido",
    nameEn: "Reverse Crunch",
    primary: ["lowerAbs"],
    secondary: ["abs"],
    equipment: ["mat"],
    tips: [
      "Rodillas a 90°, lleva las rodillas al pecho despegando la cadera.",
      "Lumbar pegada al suelo durante todo el ejercicio.",
      "Baja controlando, sin impulso.",
    ],
    mistake: "Balancear las piernas usando inercia.",
    demo: "reverseCrunch",
  },
  plankTilt: {
    id: "plankTilt",
    name: "Plancha frontal con retroversión pélvica",
    primary: ["core"],
    secondary: ["glutes", "shoulders"],
    equipment: ["mat"],
    tips: [
      "Mete la pelvis como si quisieras llevar el ombligo a la nariz.",
      "Aprieta glúteos al máximo.",
      "Empuja el suelo con los antebrazos.",
    ],
    mistake: "Subir la cadera demasiado para descansar.",
    demo: "plankTilt",
  },
  bicycleCrunch: {
    id: "bicycleCrunch",
    name: "Bicycle crunches lentos",
    primary: ["obliques", "abs"],
    secondary: [],
    equipment: ["mat"],
    tips: [
      "Lleva el hombro (no el codo) hacia la rodilla contraria.",
      "Pierna estirada a ras del suelo, sin tocarlo.",
      "Lento: 2 s por lado.",
    ],
    mistake: "Tirar del cuello con las manos.",
    demo: "bicycleCrunch",
  },

  // ── Jueves ─────────────────────────────────────────────────
  slowPushUp: {
    id: "slowPushUp",
    name: "Flexiones clásicas lentas",
    cue: "Bajada en 3 s",
    primary: ["chest"],
    secondary: ["shoulders", "triceps", "core"],
    equipment: ["mat"],
    tips: [
      "Cuenta 3 s al bajar y sube en 1 s.",
      "Pecho cerca del suelo en cada repetición.",
      "Si no puedes, apoya las rodillas pero mantén la bajada lenta.",
    ],
    mistake: "Hacer medias repeticiones por ir rápido.",
    demo: "pushUp",
  },
  inclinePushUp: {
    id: "inclinePushUp",
    name: "Flexiones inclinadas (o Diamante)",
    cue: "Manos en la silla · o diamante en el suelo",
    primary: ["upperChest", "triceps"],
    secondary: ["shoulders"],
    equipment: ["chair", "mat"],
    tips: [
      "Inclinadas: manos en el borde de una silla estable.",
      "Diamante: índices y pulgares juntos bajo el pecho.",
      "Codos pegados para más tríceps.",
    ],
    mistake: "Usar una silla que se desliza o se puede volcar.",
    demo: "inclinePushUp",
  },
  bicepCurl: {
    id: "bicepCurl",
    name: "Curl de bíceps estricto",
    cue: "Subida 1 s · bajada 3 s",
    primary: ["biceps"],
    secondary: ["forearms"],
    equipment: ["dumbbells"],
    tips: [
      "Codos fijos al costado del cuerpo.",
      "Gira la palma hacia arriba al subir (supinación).",
      "Baja contando 3 segundos.",
    ],
    mistake: "Mover los codos hacia delante o balancear el torso.",
    demo: "bicepCurl",
  },
  overheadExtension: {
    id: "overheadExtension",
    name: "Extensión de tríceps sobre la cabeza",
    cue: "Ambas pesas juntas (3 kg) con dos manos",
    primary: ["triceps"],
    secondary: [],
    equipment: ["dumbbells3kg"],
    equipmentNote: "Junta las dos pesas y sujétalas con ambas manos.",
    tips: [
      "Codos cerca de la cabeza apuntando al techo.",
      "Baja el peso detrás de la nuca, sube estirando del todo.",
      "Abdomen firme para no arquear la espalda.",
    ],
    mistake: "Abrir los codos hacia los lados.",
    demo: "overheadExtension",
  },
  benchDips: {
    id: "benchDips",
    name: "Fondos en silla",
    nameEn: "Bench Dips",
    primary: ["triceps"],
    secondary: ["shoulders", "chest"],
    equipment: ["chair"],
    tips: [
      "Manos en el borde de la silla, dedos hacia delante.",
      "Espalda pegada a la silla al bajar.",
      "Baja hasta 90° de codo, no más.",
    ],
    mistake: "Bajar demasiado y forzar el hombro.",
    demo: "benchDips",
  },
  shoulderTaps: {
    id: "shoulderTaps",
    name: "Plancha tocando hombros",
    nameEn: "Shoulder Taps",
    primary: ["core", "shoulders"],
    secondary: ["triceps"],
    equipment: ["mat"],
    tips: [
      "Plancha alta con pies algo separados para estabilidad.",
      "Toca el hombro contrario sin mover la cadera.",
      "Ritmo lento y controlado.",
    ],
    mistake: "Balancear la cadera de lado a lado.",
    demo: "shoulderTaps",
  },
};

// ─────────────────────────────────────────────────────────────
//  Días de rutina
// ─────────────────────────────────────────────────────────────

export interface Block {
  id: string;
  name: string;
  rounds: number;
  workSec: number;
  restSec: number;
  roundRestSec: number;
  exercises: string[];
}

export type RoutineKey = "lunes" | "martes" | "jueves" | "sabado";

export interface Routine {
  key: RoutineKey;
  /** 0 = domingo … 6 = sábado (Date.getDay()) */
  weekday: number;
  dayName: string;
  short: string;
  title: string;
  focus: string;
  durationLabel: string;
  warmupSec: number;
  blocks: Block[];
  accent: string; // clase de color tailwind para chips
}

const LUNES_CIRCUIT = [
  "reverseLunge",
  "pushUp",
  "gluteBridge",
  "curlExtension",
  "plank",
];

export const ROUTINES: Record<RoutineKey, Routine> = {
  lunes: {
    key: "lunes",
    weekday: 1,
    dayName: "Lunes",
    short: "L",
    title: "Activación Rápida",
    focus: "Cuerpo completo · circuito corto",
    durationLabel: "10–12 min",
    warmupSec: 60,
    accent: "bg-sky-500/15 text-sky-300",
    blocks: [
      {
        id: "circuito",
        name: "Circuito",
        rounds: 2,
        workSec: 40,
        restSec: 20,
        roundRestSec: 60,
        exercises: LUNES_CIRCUIT,
      },
    ],
  },
  martes: {
    key: "martes",
    weekday: 2,
    dayName: "Martes",
    short: "M",
    title: "Glúteos y Abdomen",
    focus: "Tren inferior + core",
    durationLabel: "20–25 min",
    warmupSec: 60,
    accent: "bg-pink-500/15 text-pink-300",
    blocks: [
      {
        id: "A",
        name: "Bloque A",
        rounds: 3,
        workSec: 40,
        restSec: 20,
        roundRestSec: 60,
        exercises: [
          "bulgarianSplitSquat",
          "singleLegBridge",
          "sideLyingAbduction",
          "reverseCrunch",
        ],
      },
      {
        id: "B",
        name: "Bloque B · Remate Core",
        rounds: 2,
        workSec: 30,
        restSec: 15,
        roundRestSec: 45,
        exercises: ["plankTilt", "bicycleCrunch"],
      },
    ],
  },
  jueves: {
    key: "jueves",
    weekday: 4,
    dayName: "Jueves",
    short: "J",
    title: "Pecho y Brazos",
    focus: "Tren superior + core",
    durationLabel: "20–25 min",
    warmupSec: 60,
    accent: "bg-violet-500/15 text-violet-300",
    blocks: [
      {
        id: "A",
        name: "Bloque A",
        rounds: 3,
        workSec: 40,
        restSec: 20,
        roundRestSec: 60,
        exercises: ["slowPushUp", "inclinePushUp", "bicepCurl", "overheadExtension"],
      },
      {
        id: "B",
        name: "Bloque B · Remate Brazos/Core",
        rounds: 2,
        workSec: 30,
        restSec: 15,
        roundRestSec: 45,
        exercises: ["benchDips", "shoulderTaps"],
      },
    ],
  },
  sabado: {
    key: "sabado",
    weekday: 6,
    dayName: "Sábado",
    short: "S",
    title: "Circuito Completo",
    focus: "Cuerpo completo · 4 vueltas",
    durationLabel: "20–25 min",
    warmupSec: 60,
    accent: "bg-amber-500/15 text-amber-300",
    blocks: [
      {
        id: "circuito",
        name: "Circuito",
        rounds: 4,
        workSec: 40,
        restSec: 20,
        roundRestSec: 60,
        exercises: LUNES_CIRCUIT,
      },
    ],
  },
};

export const ROUTINE_ORDER: RoutineKey[] = ["lunes", "martes", "jueves", "sabado"];

/** Días de la semana empezando en lunes, para el calendario */
export const WEEK_DAYS = [
  { label: "L", name: "Lunes", weekday: 1 },
  { label: "M", name: "Martes", weekday: 2 },
  { label: "X", name: "Miércoles", weekday: 3 },
  { label: "J", name: "Jueves", weekday: 4 },
  { label: "V", name: "Viernes", weekday: 5 },
  { label: "S", name: "Sábado", weekday: 6 },
  { label: "D", name: "Domingo", weekday: 0 },
] as const;

export const GOAL_WEEKDAYS = [1, 2, 4, 6];
export const WEEKLY_GOAL = 4;

export function routineForWeekday(weekday: number): Routine | null {
  return ROUTINE_ORDER.map((k) => ROUTINES[k]).find((r) => r.weekday === weekday) ?? null;
}

export function nextRoutineAfter(weekday: number): { routine: Routine; inDays: number } {
  for (let i = 1; i <= 7; i++) {
    const r = routineForWeekday((weekday + i) % 7);
    if (r) return { routine: r, inDays: i };
  }
  return { routine: ROUTINES.lunes, inDays: 1 };
}

// ─────────────────────────────────────────────────────────────
//  Sobrecarga progresiva (niveles)
// ─────────────────────────────────────────────────────────────

export type Level = 1 | 2 | 3;

export const LEVELS: Record<Level, { name: string; description: string; extraLoadNote?: string }> = {
  1: { name: "Nivel 1 · Base", description: "40 s trabajo / 20 s descanso" },
  2: { name: "Nivel 2", description: "45 s trabajo / 15 s descanso (+5 s / −5 s)" },
  3: {
    name: "Nivel 3",
    description: "Tiempos de nivel 2 + 1 vuelta extra por bloque",
    extraLoadNote:
      "Carga extra opcional: mochila con libros en zancadas, búlgaras y puentes; o pausa de 2 s en la parte más difícil.",
  },
};

/** Aplica el nivel a un bloque: devuelve tiempos y vueltas efectivos */
export function applyLevel(block: Block, level: Level): Block {
  if (level === 1) return block;
  const workSec = block.workSec + 5;
  const restSec = Math.max(10, block.restSec - 5);
  const rounds = level === 3 ? block.rounds + 1 : block.rounds;
  return { ...block, workSec, restSec, rounds };
}

// ─────────────────────────────────────────────────────────────
//  Construcción de pasos del temporizador
// ─────────────────────────────────────────────────────────────

export type StepType = "warmup" | "work" | "rest" | "roundRest";

export interface Step {
  type: StepType;
  durationSec: number;
  exerciseId: string;
  /** Ejercicio que viene a continuación (para descansos) */
  nextExerciseId?: string;
  blockIndex: number;
  blockName: string;
  round: number; // 1-based
  totalRounds: number;
  exerciseIndex: number; // dentro del bloque
  exercisesInBlock: number;
  /** true si al terminar este paso se completa una vuelta */
  closesRound?: boolean;
}

export function buildSteps(routine: Routine, level: Level): Step[] {
  const steps: Step[] = [];
  const blocks = routine.blocks.map((b) => applyLevel(b, level));
  const firstEx = blocks[0].exercises[0];

  steps.push({
    type: "warmup",
    durationSec: routine.warmupSec,
    exerciseId: "mobility",
    nextExerciseId: firstEx,
    blockIndex: -1,
    blockName: "Calentamiento",
    round: 0,
    totalRounds: 0,
    exerciseIndex: 0,
    exercisesInBlock: 0,
  });

  blocks.forEach((block, bi) => {
    for (let r = 1; r <= block.rounds; r++) {
      block.exercises.forEach((exId, ei) => {
        const base = {
          blockIndex: bi,
          blockName: block.name,
          round: r,
          totalRounds: block.rounds,
          exerciseIndex: ei,
          exercisesInBlock: block.exercises.length,
        };
        const isLastEx = ei === block.exercises.length - 1;
        const isLastRound = r === block.rounds;
        const isLastBlock = bi === blocks.length - 1;

        // El último trabajo de cada vuelta "cierra" la vuelta (para contar vueltas completadas)
        steps.push({
          ...base,
          type: "work",
          durationSec: block.workSec,
          exerciseId: exId,
          closesRound: isLastEx,
        });

        if (!isLastEx) {
          steps.push({
            ...base,
            type: "rest",
            durationSec: block.restSec,
            exerciseId: exId,
            nextExerciseId: block.exercises[ei + 1],
          });
        } else if (!(isLastRound && isLastBlock)) {
          const nextEx = isLastRound ? blocks[bi + 1].exercises[0] : block.exercises[0];
          steps.push({
            ...base,
            type: "roundRest",
            durationSec: block.roundRestSec,
            exerciseId: exId,
            nextExerciseId: nextEx,
          });
        }
      });
    }
  });

  return steps;
}

export function totalRoundsFor(routine: Routine, level: Level): number {
  return routine.blocks.reduce((acc, b) => acc + applyLevel(b, level).rounds, 0);
}

export function estimateDurationSec(routine: Routine, level: Level): number {
  return buildSteps(routine, level).reduce((acc, s) => acc + s.durationSec, 0);
}
