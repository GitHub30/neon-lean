/**
 * Zero-asset Web Audio API synthesizer for tactile proof feedback.
 * Lazily initializes AudioContext on first user interaction.
 */

let ctx = null;
let enabled = true;

function getCtx() {
  if (!enabled || typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ctx) ctx = new AudioCtx();
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

export function setSoundEnabled(val) {
  enabled = Boolean(val);
}

export function isSoundEnabled() {
  return enabled;
}

function playTone(freq, duration, type = 'sine', gainPeak = 0.08, delay = 0) {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playStepSound() {
  playTone(523.25, 0.09, 'triangle', 0.07, 0);
  playTone(659.25, 0.08, 'sine', 0.05, 0.045);
}

export function playErrorSound() {
  playTone(196, 0.14, 'sawtooth', 0.04, 0);
  playTone(164.81, 0.16, 'sawtooth', 0.035, 0.07);
}

export function playVictorySound() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => {
    playTone(n, 0.22, 'triangle', 0.075, idx * 0.075);
  });
}

export function playClickSound() {
  playTone(440, 0.045, 'sine', 0.04, 0);
}
