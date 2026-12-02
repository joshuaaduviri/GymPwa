"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { EXERCISES, type Step } from "@/data/routines";
import { vibrate, workoutAudio } from "@/lib/audio";

export interface TimerResult {
  activeSec: number;
  roundsCompleted: number;
}

interface Options {
  onComplete?: (r: TimerResult) => void;
}

const TICK_MS = 200;

function playStepStart(step: Step) {
  switch (step.type) {
    case "work":
      workoutAudio.workStart();
      vibrate(200);
      break;
    case "rest":
      workoutAudio.restStart();
      vibrate([80, 60, 80]);
      break;
    case "roundRest":
      workoutAudio.roundRestStart();
      vibrate([80, 60, 80, 60, 80]);
      break;
    case "warmup":
      workoutAudio.restStart();
      break;
  }
}

/**
 * Temporizador de intervalos basado en tiempo real (performance.now),
 * resistente a la ralentización de setInterval en segundo plano.
 */
export function useWorkoutTimer(steps: Step[], { onComplete }: Options = {}) {
  const [index, setIndex] = useState(0);
  const [remainingMs, setRemainingMs] = useState(steps[0]?.durationSec * 1000 || 0);
  const [running, setRunning] = useState(false);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [sideSwitchAt, setSideSwitchAt] = useState<number | null>(null);

  const idxRef = useRef(0);
  const elapsedRef = useRef(0); // ms transcurridos en el paso actual
  const lastTickRef = useRef(0);
  const activeMsRef = useRef(0); // tiempo total activo (sin pausas)
  const lastSecRef = useRef<number | null>(null);
  const sideDoneRef = useRef(false);
  const finishedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const roundsDoneBefore = useCallback(
    (idx: number) => steps.slice(0, idx).filter((s) => s.closesRound).length,
    [steps],
  );

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setRunning(false);
    setFinished(true);
    setRemainingMs(0);
    workoutAudio.complete();
    vibrate([200, 100, 200, 100, 400]);
    onCompleteRef.current?.({
      activeSec: Math.round(activeMsRef.current / 1000),
      roundsCompleted: roundsDoneBefore(steps.length),
    });
  }, [steps, roundsDoneBefore]);

  const goTo = useCallback(
    (idx: number, withSound = true) => {
      const clamped = Math.max(0, Math.min(steps.length - 1, idx));
      idxRef.current = clamped;
      elapsedRef.current = 0;
      lastSecRef.current = null;
      sideDoneRef.current = false;
      lastTickRef.current = performance.now();
      setIndex(clamped);
      setRemainingMs(steps[clamped].durationSec * 1000);
      setSideSwitchAt(null);
      if (withSound) playStepStart(steps[clamped]);
    },
    [steps],
  );

  // Bucle principal
  useEffect(() => {
    if (!running) return;
    lastTickRef.current = performance.now();

    const tick = () => {
      const now = performance.now();
      const dt = now - lastTickRef.current;
      lastTickRef.current = now;
      elapsedRef.current += dt;
      activeMsRef.current += dt;

      // Procesa uno o varios pasos (si la pestaña estuvo en segundo plano)
      for (;;) {
        const step = steps[idxRef.current];
        const dur = step.durationSec * 1000;
        const elapsed = elapsedRef.current;

        // Aviso de cambio de lado a mitad del trabajo en unilaterales
        if (
          step.type === "work" &&
          EXERCISES[step.exerciseId]?.unilateral &&
          !sideDoneRef.current &&
          elapsed >= dur / 2 &&
          elapsed < dur
        ) {
          sideDoneRef.current = true;
          workoutAudio.sideSwitch();
          workoutAudio.say("¡Cambio de lado!");
          vibrate([300, 100, 300]);
          setSideSwitchAt(Date.now());
        }

        // Pitidos 3, 2, 1
        const secLeft = Math.ceil((dur - elapsed) / 1000);
        if (secLeft !== lastSecRef.current) {
          lastSecRef.current = secLeft;
          if (secLeft >= 1 && secLeft <= 3 && elapsed < dur) workoutAudio.countdown();
        }

        if (elapsed < dur) break;

        // Fin del paso
        if (idxRef.current >= steps.length - 1) {
          finish();
          return;
        }
        const overflow = elapsed - dur;
        idxRef.current += 1;
        elapsedRef.current = overflow;
        lastSecRef.current = null;
        sideDoneRef.current = false;
        setSideSwitchAt(null);
        playStepStart(steps[idxRef.current]);
      }

      setIndex(idxRef.current);
      setRemainingMs(steps[idxRef.current].durationSec * 1000 - elapsedRef.current);
    };

    const id = window.setInterval(tick, TICK_MS);
    return () => window.clearInterval(id);
  }, [running, steps, finish]);

  const start = useCallback(() => {
    if (finishedRef.current) return;
    setStarted(true);
    setRunning(true);
    playStepStart(steps[idxRef.current]);
  }, [steps]);

  const toggle = useCallback(() => {
    if (finishedRef.current) return;
    if (!started) return start();
    setRunning((r) => !r);
  }, [started, start]);

  const next = useCallback(() => {
    if (finishedRef.current) return;
    if (idxRef.current >= steps.length - 1) return finish();
    goTo(idxRef.current + 1, running);
  }, [steps.length, goTo, finish, running]);

  const prev = useCallback(() => {
    if (finishedRef.current) return;
    // Si llevamos más de 3 s, reinicia el paso actual; si no, vuelve al anterior
    if (elapsedRef.current > 3000) goTo(idxRef.current, running);
    else goTo(idxRef.current - 1, running);
  }, [goTo, running]);

  return {
    index,
    step: steps[index],
    nextStep: steps[index + 1] as Step | undefined,
    remainingMs: Math.max(0, remainingMs),
    running,
    started,
    finished,
    sideSwitchAt,
    start,
    toggle,
    next,
    prev,
    getActiveSec: () => Math.round(activeMsRef.current / 1000),
    getRoundsCompleted: () => roundsDoneBefore(idxRef.current),
  };
}
