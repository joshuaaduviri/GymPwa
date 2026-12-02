"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Info,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Sun,
  SunDim,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  buildSteps,
  EXERCISES,
  LEVELS,
  totalRoundsFor,
  type Level,
  type Routine,
  type Step,
} from "@/data/routines";
import { useWorkoutTimer, type TimerResult } from "@/hooks/useWorkoutTimer";
import { useWakeLock } from "@/hooks/useWakeLock";
import { useProgress } from "@/hooks/useProgress";
import { workoutAudio } from "@/lib/audio";
import { formatDuration, toDayKey, uid, type Session } from "@/lib/storage";
import { StickFigure } from "./ExerciseDemo";
import { EquipmentTags, TechniqueTips } from "./ExerciseDetail";
import { MuscleTags } from "./MuscleMap";

const PHASE: Record<Step["type"], { label: string; bg: string; ring: string; text: string }> = {
  warmup: { label: "Calentamiento", bg: "bg-indigo-950", ring: "stroke-indigo-400", text: "text-indigo-300" },
  work: { label: "¡Trabajo!", bg: "bg-emerald-950", ring: "stroke-emerald-400", text: "text-emerald-300" },
  rest: { label: "Descanso", bg: "bg-sky-950", ring: "stroke-sky-400", text: "text-sky-300" },
  roundRest: { label: "Descanso de vuelta", bg: "bg-orange-950", ring: "stroke-orange-400", text: "text-orange-300" },
};

interface Props {
  routine: Routine;
  level: Level;
  onClose: () => void;
}

export function WorkoutPlayer({ routine, level, onClose }: Props) {
  const steps = useMemo(() => buildSteps(routine, level), [routine, level]);
  const totalRounds = useMemo(() => totalRoundsFor(routine, level), [routine, level]);
  const { data, update } = useProgress();

  const [savedId, setSavedId] = useState<string | null>(null);
  const [result, setResult] = useState<TimerResult | null>(null);
  const [notes, setNotes] = useState("");
  const [notesSaved, setNotesSaved] = useState(false);
  const [showExit, setShowExit] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [now, setNow] = useState(0);

  const saveSession = (r: TimerResult, completed: boolean) => {
    const d = new Date();
    const session: Session = {
      id: uid(),
      date: d.toISOString(),
      day: toDayKey(d),
      routineKey: routine.key,
      routineTitle: `${routine.dayName} · ${routine.title}`,
      durationSec: r.activeSec,
      roundsCompleted: r.roundsCompleted,
      totalRounds,
      level,
      completed,
    };
    update((p) => ({ ...p, sessions: [...p.sessions, session] }));
    return session.id;
  };

  const timer = useWorkoutTimer(steps, {
    onComplete: (r) => {
      setResult(r);
      setSavedId(saveSession(r, true)); // registro automático
    },
  });

  // Audio: aplicar preferencia de silencio
  useEffect(() => {
    workoutAudio.muted = data.muted;
  }, [data.muted]);

  // Pantalla encendida mientras la sesión esté activa
  const wake = useWakeLock(data.keepAwake && !timer.finished);

  // Arranque automático (el AudioContext ya se inicializó con el clic en "Iniciar")
  useEffect(() => {
    timer.start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Bloquea el scroll del fondo
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // Reloj para ocultar el aviso de cambio de lado
  useEffect(() => {
    if (!timer.sideSwitchAt) return;
    setNow(Date.now());
    const id = window.setTimeout(() => setNow(Date.now()), 2600);
    return () => window.clearTimeout(id);
  }, [timer.sideSwitchAt]);
  const showSideBanner = timer.sideSwitchAt !== null && now - timer.sideSwitchAt < 2500;

  const toggleMute = () => update((p) => ({ ...p, muted: !p.muted }));
  const toggleAwake = () => update((p) => ({ ...p, keepAwake: !p.keepAwake }));

  const requestExit = () => {
    if (timer.finished) return onClose();
    if (timer.running) timer.toggle();
    setShowExit(true);
  };

  const savePartial = () => {
    const r = { activeSec: timer.getActiveSec(), roundsCompleted: timer.getRoundsCompleted() };
    saveSession(r, false);
    onClose();
  };

  const saveNotes = () => {
    if (!savedId) return;
    update((p) => ({
      ...p,
      sessions: p.sessions.map((s) => (s.id === savedId ? { ...s, notes: notes.trim() || undefined } : s)),
    }));
    setNotesSaved(true);
  };

  // ── Pantalla de sesión completada ──────────────────────────
  if (timer.finished && result) {
    return (
      <div className="pt-safe pb-safe fixed inset-0 z-50 overflow-y-auto bg-gradient-to-b from-emerald-900 to-slate-950">
        <div className="mx-auto flex min-h-full max-w-md flex-col px-5 py-8">
          <div className="flex flex-col items-center text-center">
            <div className="rounded-full bg-amber-400/20 p-5 ring-4 ring-amber-400/30">
              <Trophy className="h-14 w-14 text-amber-300" />
            </div>
            <h2 className="mt-5 text-3xl font-black text-white">¡Completado!</h2>
            <p className="mt-1 text-emerald-200">
              {routine.dayName} · {routine.title}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-3 text-center">
            <Stat label="Duración" value={formatDuration(result.activeSec)} />
            <Stat label="Vueltas" value={`${result.roundsCompleted}/${totalRounds}`} />
            <Stat label="Nivel" value={String(level)} />
          </div>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-sm text-emerald-300">
            <Check className="h-4 w-4" /> Sesión guardada en tu progreso
          </p>

          <label className="mt-8 block text-sm font-semibold text-slate-200" htmlFor="notes">
            Notas rápidas
          </label>
          <textarea
            id="notes"
            value={notes}
            onChange={(e) => {
              setNotes(e.target.value);
              setNotesSaved(false);
            }}
            rows={3}
            placeholder="¿Cómo te sentiste? ¿Subir de nivel? ¿Alguna molestia?"
            className="mt-2 w-full rounded-2xl bg-slate-900/80 p-3 text-base text-slate-100 ring-1 ring-white/10 placeholder:text-slate-500 focus:outline-none focus:ring-emerald-500"
          />
          <button
            onClick={saveNotes}
            disabled={!notes.trim() || notesSaved}
            className="mt-3 w-full rounded-2xl bg-slate-800 py-3.5 font-semibold text-slate-100 disabled:opacity-50"
          >
            {notesSaved ? "Notas guardadas ✓" : "Guardar notas"}
          </button>

          <button onClick={onClose} className="mt-auto w-full rounded-2xl bg-emerald-500 py-4 text-lg font-bold text-emerald-950 active:bg-emerald-400">
            Terminar
          </button>
        </div>
      </div>
    );
  }

  // ── Pantalla del temporizador ──────────────────────────────
  const { step, nextStep } = timer;
  const phase = PHASE[step.type];
  const exercise = EXERCISES[step.exerciseId];
  const upcoming = step.nextExerciseId ? EXERCISES[step.nextExerciseId] : undefined;
  const showcase = step.type === "work" || step.type === "warmup" ? exercise : upcoming ?? exercise;
  const secLeft = Math.ceil(timer.remainingMs / 1000);
  const progress = 1 - timer.remainingMs / (step.durationSec * 1000);
  const R = 88;
  const C = 2 * Math.PI * R;
  const stepNumber = timer.index + 1;

  return (
    <div className={`pt-safe pb-safe fixed inset-0 z-50 flex flex-col transition-colors duration-500 ${phase.bg}`}>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col overflow-y-auto px-4">
        {/* Cabecera */}
        <header className="flex items-center justify-between py-2">
          <button onClick={requestExit} aria-label="Salir" className="rounded-full bg-black/30 p-3">
            <X className="h-5 w-5" />
          </button>
          <div className="text-center text-xs text-white/70">
            <p className="font-semibold text-white">{routine.title}</p>
            <p>
              {step.type === "warmup" ? "Movilidad" : `${step.blockName} · Vuelta ${step.round}/${step.totalRounds}`}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={toggleAwake}
              aria-label="Mantener pantalla encendida"
              className={`rounded-full p-3 ${data.keepAwake ? "bg-amber-400/20 text-amber-300" : "bg-black/30 text-white/60"}`}
              title={wake.supported ? (wake.active ? "Pantalla encendida" : "Pantalla normal") : "No soportado en este navegador"}
            >
              {data.keepAwake ? <Sun className="h-5 w-5" /> : <SunDim className="h-5 w-5" />}
            </button>
            <button onClick={toggleMute} aria-label={data.muted ? "Activar sonido" : "Silenciar"} className="rounded-full bg-black/30 p-3">
              {data.muted ? <VolumeX className="h-5 w-5 text-white/60" /> : <Volume2 className="h-5 w-5" />}
            </button>
          </div>
        </header>

        {/* Barra de progreso global */}
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/30">
          <div className="h-full bg-white/70 transition-all" style={{ width: `${(timer.index / steps.length) * 100}%` }} />
        </div>
        <p className="mt-1 text-right text-[11px] text-white/50 tabular">
          Paso {stepNumber}/{steps.length}
        </p>

        {/* Fase */}
        <p className={`mt-1 text-center text-sm font-bold uppercase tracking-[0.2em] ${phase.text}`}>
          {timer.running || !timer.started ? phase.label : "En pausa"}
        </p>
        <h2 className="mt-1 text-center text-2xl font-extrabold leading-tight text-white">
          {step.type === "work" || step.type === "warmup" ? exercise.name : `Siguiente: ${upcoming?.name ?? ""}`}
        </h2>
        {(step.type === "work" || step.type === "warmup") && exercise.cue && (
          <p className="mt-1 text-center text-sm text-white/60">{exercise.cue}</p>
        )}

        {/* Temporizador circular */}
        <div className="relative mx-auto mt-3 h-56 w-56 shrink-0">
          <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90">
            <circle cx={100} cy={100} r={R} className="fill-none stroke-black/30" strokeWidth={12} />
            <circle
              cx={100}
              cy={100}
              r={R}
              className={`fill-none ${phase.ring} transition-[stroke-dashoffset] duration-200 ease-linear`}
              strokeWidth={12}
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={C * (1 - Math.min(1, Math.max(0, progress)))}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`tabular text-7xl font-black ${secLeft <= 3 ? "text-white" : "text-white/95"}`}>{secLeft}</span>
            <span className="text-xs text-white/50">segundos</span>
          </div>
          {showSideBanner && (
            <div className="absolute inset-x-[-1rem] top-1/2 -translate-y-1/2 animate-pulse rounded-2xl bg-fuchsia-500 py-3 text-center text-2xl font-black text-white shadow-2xl">
              ¡Cambio de lado!
            </div>
          )}
        </div>

        {/* Demostración */}
        <div className="mt-3 rounded-2xl bg-black/25 p-2">
          <StickFigure demo={showcase.demo} className="mx-auto h-32 w-full" />
          <div className="flex items-center justify-between px-1">
            <MuscleTags primary={showcase.primary} secondary={[]} />
            <button onClick={() => setShowInfo(true)} className="flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-xs" aria-label="Ver técnica">
              <Info className="h-3.5 w-3.5" /> Técnica
            </button>
          </div>
        </div>

        {step.type === "work" && nextStep && (
          <p className="mt-2 text-center text-xs text-white/50">
            Después: {nextStep.type === "roundRest" ? "descanso de vuelta" : nextStep.type === "rest" ? "descanso" : EXERCISES[nextStep.exerciseId].name}
          </p>
        )}
        {level === 3 && step.type === "work" && (
          <p className="mt-2 text-center text-[11px] text-amber-300/80">{LEVELS[3].extraLoadNote}</p>
        )}
      </div>

      {/* Controles */}
      <div className="mx-auto grid w-full max-w-md grid-cols-3 items-center gap-4 px-6 pb-3 pt-2">
        <button onClick={timer.prev} aria-label="Anterior" className="mx-auto rounded-full bg-black/30 p-4 active:scale-95">
          <SkipBack className="h-7 w-7" />
        </button>
        <button
          onClick={timer.toggle}
          aria-label={timer.running ? "Pausar" : "Reanudar"}
          className="mx-auto rounded-full bg-white p-6 text-slate-950 shadow-xl active:scale-95"
        >
          {timer.running ? <Pause className="h-9 w-9" fill="currentColor" /> : <Play className="h-9 w-9" fill="currentColor" />}
        </button>
        <button onClick={timer.next} aria-label="Siguiente" className="mx-auto rounded-full bg-black/30 p-4 active:scale-95">
          <SkipForward className="h-7 w-7" />
        </button>
      </div>

      {/* Hoja de técnica */}
      {showInfo && (
        <div className="fixed inset-0 z-[60] flex items-end bg-black/60" onClick={() => setShowInfo(false)}>
          <div className="pb-safe mx-auto max-h-[80dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-slate-900 p-5" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-start justify-between gap-3">
              <h3 className="text-lg font-bold">{showcase.name}</h3>
              <button onClick={() => setShowInfo(false)} className="rounded-full bg-slate-800 p-2" aria-label="Cerrar">
                <X className="h-4 w-4" />
              </button>
            </div>
            <EquipmentTags exercise={showcase} />
            <div className="mt-4">
              <TechniqueTips exercise={showcase} />
            </div>
            <div className="mt-4">
              <MuscleTags primary={showcase.primary} secondary={showcase.secondary} />
            </div>
          </div>
        </div>
      )}

      {/* Confirmación de salida */}
      {showExit && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-6">
          <div className="w-full max-w-sm rounded-3xl bg-slate-900 p-5 text-center">
            <h3 className="text-lg font-bold">¿Terminar la sesión?</h3>
            <p className="mt-1 text-sm text-slate-400">
              Llevas {formatDuration(timer.getActiveSec())} y {timer.getRoundsCompleted()} vuelta(s) completada(s).
            </p>
            <div className="mt-5 space-y-2">
              <button onClick={() => setShowExit(false)} className="w-full rounded-2xl bg-emerald-500 py-3.5 font-bold text-emerald-950">
                Continuar entrenando
              </button>
              {timer.getRoundsCompleted() > 0 && (
                <button onClick={savePartial} className="w-full rounded-2xl bg-slate-800 py-3.5 font-semibold">
                  Guardar como sesión parcial
                </button>
              )}
              <button onClick={onClose} className="w-full rounded-2xl py-3 text-sm text-red-300">
                Salir sin guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-black/30 p-3 ring-1 ring-white/10">
      <p className="tabular text-2xl font-black text-white">{value}</p>
      <p className="text-[11px] uppercase tracking-wide text-white/60">{label}</p>
    </div>
  );
}
