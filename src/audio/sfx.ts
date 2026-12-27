/**
 * High-fidelity procedural Web Audio SFX + original 132 BPM dimensional lab synth groove.
 * Zero external audio assets; fails silently if Web Audio is unavailable.
 */
class SfxManager {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private masterGain: GainNode | null = null;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private nextNoteTime = 0;
  muted = false;

  private ensureContext(): AudioContext | null {
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 1;
        this.masterGain.connect(this.ctx.destination);
        this.buildNoiseBuffer();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private buildNoiseBuffer(): void {
    if (!this.ctx) return;
    const len = Math.floor(this.ctx.sampleRate * 0.4);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.muted ? 0 : 1, this.ctx.currentTime);
    }
    return this.muted;
  }

  /** Original subtle 132 BPM dimensional lab bass + arpeggio pulse */
  startMusic(): void {
    if (this.musicTimer !== null) return;
    this.musicTimer = window.setInterval(() => {
      if (this.muted) return;
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running' || !this.masterGain) return;

      const stepSec = 60 / 132 / 2; // 8th notes
      if (this.nextNoteTime < ctx.currentTime) {
        this.nextNoteTime = ctx.currentTime + 0.04;
      }

      const bassSeq = [73.42, 0, 73.42, 87.31, 65.41, 0, 82.41, 0]; // D2 minor groove
      const arpSeq = [293.66, 349.23, 440.0, 523.25, 440.0, 349.23, 329.63, 261.63];

      while (this.nextNoteTime < ctx.currentTime + 0.16) {
        const idx = this.musicStep % 8;
        const bass = bassSeq[idx];
        if (bass > 0) {
          this.scheduleFilteredTone(
            'sawtooth',
            bass,
            bass * 0.96,
            stepSec * 0.85,
            0.022,
            260,
            this.nextNoteTime
          );
        }
        // Subtle glassy arp pluck on alternating steps
        if (this.musicStep % 2 === 0) {
          const arp = arpSeq[(this.musicStep >> 1) % arpSeq.length];
          this.scheduleTone('triangle', arp, arp, stepSec * 0.55, 0.014, this.nextNoteTime);
        }
        // Soft hat tick on offbeats
        if (idx % 2 === 1) {
          this.scheduleNoise(0.03, 5200, 0.01, this.nextNoteTime);
        }
        this.nextNoteTime += stepSec;
        this.musicStep += 1;
      }
    }, 100);
  }

  stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private scheduleTone(
    type: OscillatorType,
    startFreq: number,
    endFreq: number,
    duration: number,
    volume: number,
    when: number
  ): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(startFreq, when);
      if (endFreq !== startFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), when + duration);
      }
      gain.gain.setValueAtTime(volume, when);
      gain.gain.exponentialRampToValueAtTime(0.0008, when + duration);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(when);
      osc.stop(when + duration + 0.015);
    } catch {
      // Ignore scheduling errors
    }
  }

  private scheduleFilteredTone(
    type: OscillatorType,
    startFreq: number,
    endFreq: number,
    duration: number,
    volume: number,
    cutoff: number,
    when: number
  ): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;
    try {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(startFreq, when);
      if (endFreq !== startFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), when + duration);
      }
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoff * 1.4, when);
      filter.frequency.exponentialRampToValueAtTime(cutoff * 0.6, when + duration);
      gain.gain.setValueAtTime(volume, when);
      gain.gain.exponentialRampToValueAtTime(0.0008, when + duration);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(when);
      osc.stop(when + duration + 0.015);
    } catch {
      // Ignore scheduling errors
    }
  }

  private scheduleNoise(
    duration: number,
    filterFreq: number,
    volume: number,
    when: number,
    endFreq?: number
  ): void {
    const ctx = this.ctx;
    if (!ctx || !this.noiseBuffer || !this.masterGain) return;
    try {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 1.6;
      filter.frequency.setValueAtTime(filterFreq, when);
      if (endFreq) {
        filter.frequency.exponentialRampToValueAtTime(Math.max(60, endFreq), when + duration);
      }
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, when);
      gain.gain.exponentialRampToValueAtTime(0.0008, when + duration);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(when);
      src.stop(when + duration + 0.015);
    } catch {
      // Ignore noise errors
    }
  }

  private tone(
    type: OscillatorType,
    startFreq: number,
    endFreq: number,
    duration: number,
    volume: number,
    delay = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.scheduleTone(type, startFreq, endFreq, duration, volume, ctx.currentTime + delay);
  }

  playHover(): void {
    this.tone('sine', 760, 920, 0.035, 0.028);
  }

  playStep(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.scheduleNoise(0.028, 920, 0.022, ctx.currentTime);
  }

  playJump(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.scheduleTone('square', 220, 480, 0.09, 0.055, t);
    this.scheduleTone('triangle', 320, 620, 0.07, 0.04, t);
    this.scheduleNoise(0.045, 1600, 0.024, t, 600);
  }

  playLand(impactSpeed = 240): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const scale = Math.min(1.3, Math.max(0.45, impactSpeed / 520));
    this.scheduleTone('triangle', 125, 48, 0.07, 0.065 * scale, t);
    this.scheduleNoise(0.035, 420, 0.028 * scale, t);
  }

  playDash(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.scheduleNoise(0.16, 2400, 0.11, t, 380);
    this.scheduleTone('sawtooth', 540, 120, 0.14, 0.075, t);
    this.scheduleTone('triangle', 920, 280, 0.09, 0.045, t);
  }

  playDashRecharge(): void {
    this.tone('sine', 1320, 1320, 0.055, 0.03, 0);
    this.tone('sine', 1760, 1760, 0.08, 0.034, 0.045);
  }

  playPortalPlace(type: 'A' | 'B'): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    if (type === 'A') {
      this.scheduleTone('sine', 420, 960, 0.11, 0.075, t);
      this.scheduleTone('triangle', 630, 1280, 0.09, 0.04, t + 0.01);
    } else {
      this.scheduleTone('sine', 330, 740, 0.11, 0.075, t);
      this.scheduleTone('triangle', 495, 990, 0.09, 0.04, t + 0.01);
    }
    this.scheduleNoise(0.05, type === 'A' ? 2800 : 2100, 0.03, t);
  }

  /** Dull mechanical click + muted buzz for invalid non-panel shots */
  playPortalInvalid(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.scheduleTone('triangle', 140, 62, 0.07, 0.095, t);
    this.scheduleTone('square', 92, 54, 0.05, 0.045, t + 0.014);
    this.scheduleNoise(0.035, 340, 0.04, t);
  }

  playPortalWarp(exitSpeed = 300): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const pitchBoost = Math.min(1.45, Math.max(0.95, exitSpeed / 520));
    this.scheduleNoise(0.18, 600, 0.08, t, 2600 * pitchBoost);
    this.scheduleTone('sine', 260 * pitchBoost, 1040 * pitchBoost, 0.14, 0.08, t);
    this.scheduleTone('triangle', 760, 260, 0.15, 0.055, t + 0.03);
  }

  playRadioChirp(): void {
    this.tone('square', 1180, 1180, 0.025, 0.026, 0);
    this.tone('square', 1520, 1520, 0.028, 0.024, 0.03);
  }

  playEchoSpawn(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.scheduleNoise(0.18, 500, 0.075, t, 2200);
    this.scheduleTone('triangle', 220, 660, 0.16, 0.06, t);
    this.scheduleTone('sine', 440, 293, 0.14, 0.04, t + 0.04);
  }

  playSizeShift(newSize: 'MINI' | 'NORMAL'): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    if (newSize === 'MINI') {
      this.scheduleTone('sine', 520, 1480, 0.14, 0.07, t);
      this.scheduleTone('triangle', 780, 1960, 0.12, 0.045, t + 0.01);
      this.scheduleNoise(0.08, 2600, 0.03, t);
    } else {
      this.scheduleTone('triangle', 960, 260, 0.16, 0.075, t);
      this.scheduleTone('sine', 340, 680, 0.12, 0.045, t + 0.02);
      this.scheduleNoise(0.1, 900, 0.035, t);
    }
  }

  playGravityFlip(newDir: 1 | -1): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    if (newDir === -1) {
      // Rising magnetic hum into inverted gravity
      this.scheduleTone('triangle', 190, 640, 0.16, 0.075, t);
      this.scheduleTone('sine', 380, 960, 0.14, 0.045, t + 0.01);
      this.scheduleNoise(0.12, 1200, 0.038, t, 2800);
    } else {
      // Descending pull back to normal gravity
      this.scheduleTone('triangle', 580, 175, 0.16, 0.075, t);
      this.scheduleTone('sine', 840, 260, 0.14, 0.045, t + 0.01);
      this.scheduleNoise(0.12, 2400, 0.038, t, 700);
    }
  }

  playStomp(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.scheduleTone('square', 180, 580, 0.11, 0.075, t);
    this.scheduleTone('triangle', 340, 720, 0.09, 0.06, t + 0.02);
    this.scheduleNoise(0.06, 900, 0.05, t);
  }

  playCheckpoint(): void {
    this.tone('triangle', 523.25, 523.25, 0.09, 0.075, 0);
    this.tone('triangle', 659.25, 659.25, 0.1, 0.075, 0.065);
    this.tone('sine', 783.99, 1046.5, 0.22, 0.085, 0.13);
  }

  playCrystal(): void {
    this.tone('sine', 587, 587, 0.09, 0.075, 0);
    this.tone('sine', 880, 880, 0.11, 0.075, 0.07);
    this.tone('sine', 1174, 1174, 0.18, 0.085, 0.14);
    this.tone('triangle', 1760, 1760, 0.22, 0.045, 0.18);
  }

  playDeath(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.scheduleNoise(0.22, 1200, 0.12, t, 180);
    this.scheduleTone('sawtooth', 260, 56, 0.26, 0.1, t);
    this.scheduleTone('square', 180, 44, 0.2, 0.06, t + 0.04);
  }

  playClear(): void {
    this.tone('square', 440, 440, 0.09, 0.065, 0);
    this.tone('square', 554, 554, 0.09, 0.065, 0.08);
    this.tone('square', 659, 659, 0.11, 0.065, 0.16);
    this.tone('square', 880, 880, 0.3, 0.08, 0.25);
    this.tone('triangle', 1318, 1318, 0.34, 0.05, 0.27);
  }
}

export const sfx = new SfxManager();
