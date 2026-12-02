"use client";

/**
 * Sonidos generados con Web Audio API (sin archivos MP3).
 * El AudioContext se crea SOLO tras un gesto del usuario (clic en "Iniciar").
 */
class WorkoutAudio {
  private ctx: AudioContext | null = null;
  muted = false;

  /** Debe llamarse desde un manejador de clic */
  init() {
    if (typeof window === "undefined") return;
    try {
      if (!this.ctx) {
        const Ctor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) return;
        this.ctx = new Ctor();
      }
      if (this.ctx.state === "suspended") void this.ctx.resume();
      // "Desbloquea" iOS con un buffer silencioso
      const buffer = this.ctx.createBuffer(1, 1, 22050);
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(this.ctx.destination);
      src.start(0);
    } catch {
      this.ctx = null;
    }
  }

  get ready() {
    return !!this.ctx;
  }

  private tone(freq: number, startOffset: number, duration: number, type: OscillatorType = "sine", volume = 0.25) {
    if (!this.ctx || this.muted) return;
    try {
      if (this.ctx.state === "suspended") void this.ctx.resume();
      const t0 = this.ctx.currentTime + startOffset;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + duration + 0.05);
    } catch {
      /* ignorar */
    }
  }

  /** Pitido corto de cuenta atrás (3, 2, 1) */
  countdown() {
    this.tone(880, 0, 0.12, "square", 0.12);
  }

  /** Inicio de trabajo: dos tonos ascendentes, enérgico */
  workStart() {
    this.tone(988, 0, 0.14, "square", 0.14);
    this.tone(1319, 0.16, 0.32, "square", 0.16);
  }

  /** Inicio de descanso: tono grave descendente */
  restStart() {
    this.tone(660, 0, 0.18, "sine", 0.3);
    this.tone(440, 0.2, 0.35, "sine", 0.3);
  }

  /** Descanso entre vueltas: tres tonos suaves */
  roundRestStart() {
    this.tone(523, 0, 0.16, "triangle", 0.3);
    this.tone(659, 0.18, 0.16, "triangle", 0.3);
    this.tone(523, 0.36, 0.3, "triangle", 0.3);
  }

  /** ¡Cambio de lado! — alerta distintiva */
  sideSwitch() {
    this.tone(1175, 0, 0.1, "sawtooth", 0.1);
    this.tone(1568, 0.12, 0.1, "sawtooth", 0.1);
    this.tone(1175, 0.24, 0.1, "sawtooth", 0.1);
    this.tone(1568, 0.36, 0.18, "sawtooth", 0.1);
  }

  /** Sesión completada: arpegio */
  complete() {
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, i * 0.15, 0.35, "triangle", 0.28));
    this.tone(1319, 0.65, 0.6, "triangle", 0.25);
  }

  /** Voz opcional (si el sistema la soporta) */
  say(text: string) {
    if (this.muted || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "es-ES";
      u.rate = 1.05;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch {
      /* ignorar */
    }
  }
}

export const workoutAudio = new WorkoutAudio();

export function vibrate(pattern: number | number[]) {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(pattern);
  } catch {
    /* ignorar */
  }
}
