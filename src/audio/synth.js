const MUTE_KEY = 'hug_sim_2026_muted';

class MinimalSynth {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem(MUTE_KEY) === 'true';
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  unlock() {
    this.ensureContext();
  }

  isMuted() {
    return this.muted;
  }

  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem(MUTE_KEY, String(this.muted));
    if (!this.muted) {
      this.ensureContext();
      this.blip();
    }
    return this.muted;
  }

  tone(freq, duration = 0.08, type = 'sine', gainVal = 0.055, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.015);
  }

  blip() {
    this.tone(480, 0.045, 'sine', 0.045);
  }

  step() {
    this.tone(180, 0.035, 'triangle', 0.03);
  }

  invite() {
    this.tone(440, 0.1, 'sine', 0.05, 0);
    this.tone(659.25, 0.14, 'sine', 0.05, 0.07);
  }

  suppress() {
    this.tone(392, 0.08, 'triangle', 0.05, 0);
    this.tone(523.25, 0.1, 'sine', 0.045, 0.06);
  }

  pat() {
    this.tone(196, 0.06, 'triangle', 0.065, 0);
    this.tone(185, 0.06, 'triangle', 0.065, 0.11);
    this.tone(175, 0.06, 'triangle', 0.065, 0.22);
  }

  fail() {
    this.tone(246.94, 0.14, 'triangle', 0.055, 0);
    this.tone(196.0, 0.22, 'triangle', 0.055, 0.12);
  }

  whistle() {
    this.tone(880, 0.12, 'sine', 0.045, 0);
    this.tone(987.77, 0.15, 'sine', 0.04, 0.08);
  }

  levelPass() {
    this.tone(440, 0.1, 'sine', 0.05, 0);
    this.tone(554.37, 0.12, 'sine', 0.05, 0.09);
    this.tone(659.25, 0.2, 'sine', 0.055, 0.18);
  }

  achievement() {
    this.tone(523.25, 0.09, 'sine', 0.05, 0);
    this.tone(783.99, 0.16, 'sine', 0.05, 0.08);
  }

  fanfare() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, idx) => {
      this.tone(n, idx === notes.length - 1 ? 0.34 : 0.11, 'sine', 0.055, idx * 0.1);
    });
  }
}

export const synth = new MinimalSynth();
