"use client";

let activeGlobalPiano: PianoMusicEngine | null = null;

function registerGlobalPiano(instance: PianoMusicEngine): void {
  if (activeGlobalPiano && activeGlobalPiano !== instance) {
    activeGlobalPiano.stop();
  }
  activeGlobalPiano = instance;
}

function clearGlobalPiano(instance: PianoMusicEngine): void {
  if (activeGlobalPiano === instance) {
    activeGlobalPiano = null;
  }
}

const PIANO_PATTERN: Array<{ bass?: number; note?: number; dur: number; vel: number }> = [
  // Bar 1: Dmaj9
  { bass: 146.83, note: 587.33, dur: 2.2, vel: 0.68 },
  { note: 220.0, dur: 1.4, vel: 0.42 },
  { note: 329.63, dur: 1.4, vel: 0.46 },
  { note: 659.25, dur: 1.9, vel: 0.64 },
  { note: 369.99, dur: 1.4, vel: 0.42 },
  { note: 739.99, dur: 2.0, vel: 0.7 },
  // Bar 2: A/C#
  { bass: 138.59, note: 659.25, dur: 2.2, vel: 0.66 },
  { note: 220.0, dur: 1.4, vel: 0.4 },
  { note: 277.18, dur: 1.4, vel: 0.44 },
  { note: 554.37, dur: 1.9, vel: 0.6 },
  { note: 440.0, dur: 1.4, vel: 0.42 },
  { note: 587.33, dur: 2.0, vel: 0.62 },
  // Bar 3: Bm7
  { bass: 123.47, note: 587.33, dur: 2.2, vel: 0.68 },
  { note: 185.0, dur: 1.4, vel: 0.4 },
  { note: 246.94, dur: 1.4, vel: 0.45 },
  { note: 739.99, dur: 1.9, vel: 0.68 },
  { note: 369.99, dur: 1.4, vel: 0.42 },
  { note: 880.0, dur: 2.1, vel: 0.72 },
  // Bar 4: Gmaj9
  { bass: 98.0, note: 739.99, dur: 2.4, vel: 0.68 },
  { note: 196.0, dur: 1.5, vel: 0.42 },
  { note: 246.94, dur: 1.5, vel: 0.45 },
  { note: 659.25, dur: 1.9, vel: 0.64 },
  { note: 369.99, dur: 1.5, vel: 0.42 },
  { note: 587.33, dur: 2.4, vel: 0.62 },
];

/**
 * Single-instance Acoustic Felt Piano Web Audio Synthesizer.
 * Uses hardware-clock lookahead scheduling so route transitions and animations never cut notes.
 */
export class PianoMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private convolver: ConvolverNode | null = null;
  private timerId: number | null = null;
  private step = 0;
  private nextNoteTime = 0;
  private running = false;
  private sessionId = 0;

  public isRunning(): boolean {
    return this.running;
  }

  public start(volume = 0.6): void {
    if (this.running && this.ctx && this.ctx.state !== "closed") {
      if (this.ctx.state === "suspended") {
        void this.ctx.resume().catch(() => {});
      }
      this.setVolume(volume);
      return;
    }

    this.stop();
    if (typeof window === "undefined") return;

    registerGlobalPiano(this);
    const mySession = ++this.sessionId;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(Math.max(0.04, volume * 0.55), ctx.currentTime + 0.5);

    const dry = ctx.createGain();
    dry.gain.value = 0.78;

    const wet = ctx.createGain();
    wet.gain.value = 0.22;

    const convolver = ctx.createConvolver();
    convolver.buffer = this.createHallImpulse(ctx, 1.8, 2.8);

    dry.connect(master);
    convolver.connect(wet);
    wet.connect(master);
    master.connect(ctx.destination);

    this.ctx = ctx;
    this.masterGain = master;
    this.dryGain = dry;
    this.wetGain = wet;
    this.convolver = convolver;
    this.running = true;
    this.step = 0;
    this.nextNoteTime = ctx.currentTime + 0.05;

    const scheduleAhead = () => {
      if (!this.running || !this.ctx || mySession !== this.sessionId) return;
      if (this.ctx.state === "suspended") {
        void this.ctx.resume().catch(() => {});
        return;
      }

      // If tab was backgrounded, snap nextNoteTime forward instead of bursting
      if (this.nextNoteTime < this.ctx.currentTime - 0.5) {
        this.nextNoteTime = this.ctx.currentTime + 0.05;
      }

      while (this.nextNoteTime < this.ctx.currentTime + 0.35) {
        const item = PIANO_PATTERN[this.step % PIANO_PATTERN.length];
        this.step += 1;
        if (item.bass) this.playPianoNoteAt(item.bass, item.vel * 0.8, item.dur + 0.3, this.nextNoteTime);
        if (item.note) this.playPianoNoteAt(item.note, item.vel * 0.85, item.dur, this.nextNoteTime);
        this.nextNoteTime += 0.6;
      }
    };

    const startScheduler = () => {
      if (mySession !== this.sessionId || !this.running || !this.ctx) return;
      this.nextNoteTime = this.ctx.currentTime + 0.05;
      scheduleAhead();
      this.timerId = window.setInterval(scheduleAhead, 140);
    };

    if (ctx.state === "suspended") {
      void ctx.resume().then(startScheduler).catch(() => {});
    } else {
      startScheduler();
    }
  }

  public setVolume(volume: number): void {
    if (!this.ctx || !this.masterGain) return;
    this.masterGain.gain.setTargetAtTime(
      Math.max(0.02, volume * 0.55),
      this.ctx.currentTime,
      0.12
    );
  }

  public stop(): void {
    this.running = false;
    this.sessionId += 1;
    clearGlobalPiano(this);
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.ctx) {
      try {
        void this.ctx.close();
      } catch {
        // ignore
      }
      this.ctx = null;
      this.masterGain = null;
      this.dryGain = null;
      this.wetGain = null;
      this.convolver = null;
    }
  }

  private playPianoNoteAt(freq: number, velocity: number, duration: number, startTime: number): void {
    if (!this.ctx || !this.dryGain || !this.convolver) return;

    const noteGain = this.ctx.createGain();
    noteGain.gain.setValueAtTime(0.0001, startTime);
    noteGain.gain.linearRampToValueAtTime(velocity * 0.22, startTime + 0.016);
    noteGain.gain.exponentialRampToValueAtTime(velocity * 0.08, startTime + 0.32);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(Math.min(3400, freq * 4.2), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(300, freq * 1.3), startTime + duration * 0.85);

    const harmonics: Array<{ ratio: number; amp: number }> = [
      { ratio: 1, amp: 1.0 },
      { ratio: 2, amp: 0.32 },
      { ratio: 3, amp: 0.1 },
    ];

    harmonics.forEach((h) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = h.ratio === 1 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq * h.ratio, startTime);

      const hGain = this.ctx.createGain();
      hGain.gain.value = h.amp;
      osc.connect(hGain);
      hGain.connect(filter);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.04);
    });

    filter.connect(noteGain);
    noteGain.connect(this.dryGain);
    noteGain.connect(this.convolver);
  }

  private createHallImpulse(ctx: AudioContext, seconds: number, decay: number): AudioBuffer {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const impulse = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch += 1) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i += 1) {
        const env = Math.pow(1 - i / length, decay);
        data[i] = (Math.random() * 2 - 1) * env;
      }
    }
    return impulse;
  }
}
