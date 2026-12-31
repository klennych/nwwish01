"use client";

let sharedFireworkCtx: AudioContext | null = null;
let sharedNoiseBuf: AudioBuffer | null = null;
let sharedCrackCurve: Float32Array<ArrayBuffer> | null = null;

function getOrCreateSharedCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedFireworkCtx || sharedFireworkCtx.state === "closed") {
    sharedFireworkCtx = new AudioCtx();
    sharedNoiseBuf = null;
  }
  return sharedFireworkCtx;
}

/**
 * Call during any user gesture anywhere in the app so Chrome/Edge unlocks
 * the firework AudioContext ahead of the automatic 3s 2027 ignition.
 */
export function primeFireworkAudio(): void {
  const ctx = getOrCreateSharedCtx();
  if (ctx && ctx.state === "suspended") {
    void ctx.resume().catch(() => {});
  }
}

/**
 * Real-time Web Audio API Firework & Firecracker Sound Engine.
 * Uses pure shaped gunpowder noise ("shhhhh..." rockets & crisp "POP!" snaps),
 * sharing the pre-unlocked AudioContext so playback starts automatically at 3s.
 */
export class FireworkSoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private masterGain: GainNode | null = null;
  private echoInput: GainNode | null = null;
  private crackCurve: Float32Array<ArrayBuffer> | null = null;
  private enabled = true;

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(val: boolean): void {
    this.enabled = val;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(val ? 0.68 : 0, this.ctx.currentTime, 0.04);
    }
  }

  public async unlock(): Promise<boolean> {
    const ctx = getOrCreateSharedCtx();
    if (!ctx) return false;

    if (this.ctx !== ctx || !this.masterGain) {
      this.ctx = ctx;
      this.masterGain = ctx.createGain();
      this.masterGain.gain.value = this.enabled ? 0.68 : 0;

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -4;
      compressor.knee.value = 18;
      compressor.ratio.value = 2.2;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.18;

      this.masterGain.connect(compressor);
      compressor.connect(ctx.destination);

      this.echoInput = ctx.createGain();
      this.echoInput.gain.value = 0.28;

      const delayL = ctx.createDelay(1.0);
      delayL.delayTime.value = 0.19;
      const delayR = ctx.createDelay(1.0);
      delayR.delayTime.value = 0.31;

      const echoFilter = ctx.createBiquadFilter();
      echoFilter.type = "lowpass";
      echoFilter.frequency.value = 1100;

      const echoFeedback = ctx.createGain();
      echoFeedback.gain.value = 0.24;

      this.echoInput.connect(echoFilter);
      echoFilter.connect(delayL);
      echoFilter.connect(delayR);
      delayL.connect(echoFeedback);
      echoFeedback.connect(delayR);
      delayL.connect(this.masterGain);
      delayR.connect(this.masterGain);

      if (!sharedNoiseBuf) {
        sharedNoiseBuf = this.createNoiseBuffer(ctx);
      }
      if (!sharedCrackCurve) {
        sharedCrackCurve = this.createCrackCurve();
      }
      this.noiseBuffer = sharedNoiseBuf;
      this.crackCurve = sharedCrackCurve;
    }

    if (ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }
    return ctx.state === "running";
  }

  public getState(): AudioContextState | "uninitialized" {
    return this.ctx ? this.ctx.state : "uninitialized";
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private createCrackCurve(): Float32Array<ArrayBuffer> {
    const n = 512;
    const curve = new Float32Array(new ArrayBuffer(n * 4));
    for (let i = 0; i < n; i += 1) {
      const x = (i * 2) / n - 1;
      curve[i] = Math.tanh(x * 3.6);
    }
    return curve;
  }

  private playSinglePop(
    startTime: number,
    pan: number,
    peakGain: number,
    centerFreq: number,
    decaySec: number
  ): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 450;

    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(centerFreq, startTime);
    bp.Q.value = 1.6;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.0018);
    gain.gain.exponentialRampToValueAtTime(0.0005, startTime + decaySec);

    const panner = this.ctx.createStereoPanner();
    panner.pan.value = Math.max(-0.95, Math.min(0.95, pan));

    src.connect(hp);
    hp.connect(bp);
    bp.connect(gain);
    gain.connect(panner);
    panner.connect(this.masterGain);
    if (this.echoInput) {
      panner.connect(this.echoInput);
    }

    src.start(startTime);
    src.stop(startTime + decaySec + 0.02);
  }

  public playLaunch(pan = 0, ascentSec = 0.82): void {
    if (!this.enabled || !this.ctx || !this.masterGain || !this.noiseBuffer) return;
    if (this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => {});
    }
    if (this.ctx.state !== "running") return;

    const now = this.ctx.currentTime;
    const dur = Math.max(0.45, Math.min(1.4, ascentSec));
    const panVal = Math.max(-0.85, Math.min(0.85, pan));
    const panner = this.ctx.createStereoPanner();
    panner.pan.value = panVal;
    panner.connect(this.masterGain);
    if (this.echoInput) {
      panner.connect(this.echoInput);
    }

    // Pure textured gunpowder propellant "shhhhhhh..." rising rush (no horn oscillators)
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(1100, now);
    hp.frequency.exponentialRampToValueAtTime(2400, now + dur);

    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 0.8;
    bp.frequency.setValueAtTime(2200, now);
    bp.frequency.exponentialRampToValueAtTime(5200, now + dur);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.045);
    gain.gain.setValueAtTime(0.18, now + dur * 0.55);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(hp);
    hp.connect(bp);
    bp.connect(gain);
    gain.connect(panner);
    src.start(now);
    src.stop(now + dur + 0.04);

    // Subtle fuse tail micro-sizzle ("shh-tsh-tsh") while climbing
    const sparkTicks = Math.max(4, Math.floor(dur * 8));
    for (let i = 0; i < sparkTicks; i += 1) {
      const t = now + (i / sparkTicks) * (dur * 0.85) + Math.random() * 0.04;
      this.playSinglePop(
        t,
        panVal + (Math.random() - 0.5) * 0.15,
        0.05 + Math.random() * 0.04,
        3600 + Math.random() * 2400,
        0.022
      );
    }
  }

  public playExplosion(
    pan = 0,
    intensity: "gentle" | "grand" | "spectacular" = "spectacular"
  ): void {
    if (!this.enabled || !this.ctx || !this.masterGain || !this.noiseBuffer) return;
    if (this.ctx.state !== "running") return;

    const now = this.ctx.currentTime;
    const panVal = Math.max(-0.9, Math.min(0.9, pan));
    const scale = intensity === "gentle" ? 0.58 : intensity === "grand" ? 0.82 : 1.0;

    // 1. Sharp crisp gunpowder POP! shockwave crack
    this.playSinglePop(now, panVal, 0.72 * scale, 1350 + Math.random() * 650, 0.065);
    this.playSinglePop(now + 0.012, panVal, 0.45 * scale, 2600 + Math.random() * 900, 0.05);

    // 2. Short non-tonal deep air thump (70Hz -> 24Hz over 110ms)
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(72, now);
    osc.frequency.exponentialRampToValueAtTime(24, now + 0.14);

    const boomGain = this.ctx.createGain();
    boomGain.gain.setValueAtTime(0.36 * scale, now);
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    const boomPan = this.ctx.createStereoPanner();
    boomPan.pan.value = panVal;

    osc.connect(boomGain);
    boomGain.connect(boomPan);
    boomPan.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.2);

    // 3. Airy expanding "shhh-boom" sky burst
    const burst = this.ctx.createBufferSource();
    burst.buffer = this.noiseBuffer;

    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(1900, now);
    lp.frequency.exponentialRampToValueAtTime(160, now + 0.78);

    const burstGain = this.ctx.createGain();
    burstGain.gain.setValueAtTime(0.45 * scale, now);
    burstGain.gain.exponentialRampToValueAtTime(0.001, now + 0.82);

    burst.connect(lp);
    lp.connect(burstGain);
    burstGain.connect(boomPan);
    if (this.echoInput) boomPan.connect(this.echoInput);
    burst.start(now);
    burst.stop(now + 0.85);

    // 4. Crisp firecracker crackle shower trailing the explosion
    const crackleCount = intensity === "gentle" ? 10 : intensity === "grand" ? 16 : 24;
    for (let i = 0; i < crackleCount; i += 1) {
      const delay = 0.06 + Math.random() * 0.78;
      const cPan = panVal + (Math.random() - 0.5) * 0.55;
      const peak = (0.14 + Math.random() * 0.18) * scale;
      const freq = 1500 + Math.random() * 3600;
      this.playSinglePop(now + delay, cPan, peak, freq, 0.045 + Math.random() * 0.035);
    }
  }

  /** Plays a rapid staccato firecracker string ("pat-pat-pa-pat!") */
  public playFirecrackerCluster(
    pan = 0,
    count = 14,
    intensity: "gentle" | "grand" | "spectacular" = "spectacular"
  ): void {
    if (!this.enabled || !this.ctx || !this.masterGain || !this.noiseBuffer) return;
    if (this.ctx.state !== "running") return;

    const now = this.ctx.currentTime;
    const scale = intensity === "gentle" ? 0.55 : intensity === "grand" ? 0.8 : 1.0;

    let offset = 0;
    for (let i = 0; i < count; i += 1) {
      offset += 0.045 + Math.random() * 0.075;
      const cPan = pan + (Math.random() - 0.5) * 0.65;
      const peak = (0.24 + Math.random() * 0.22) * scale;
      const freq = 1200 + Math.random() * 3400;
      this.playSinglePop(now + offset, cPan, peak, freq, 0.036 + Math.random() * 0.028);
    }
  }

  public dispose(): void {
    // Keep shared AudioContext alive so replays & subsequent visits stay auto-unlocked;
    // simply disconnect this instance's gain node cleanly.
    if (this.masterGain) {
      try {
        this.masterGain.disconnect();
      } catch {
        // ignore
      }
    }
    this.masterGain = null;
    this.echoInput = null;
    this.ctx = null;
  }
}
