// audio.js — all sound is synthesised with WebAudio: card whooshes, hits, coins, a low kiln drone.
// No audio files, no network. Starts lazily on the first user gesture; M toggles mute.

import { G } from './state.js';

let ctx = null;
let master = null;
let droneNodes = null;
let unlocked = false; // becomes true on the first user gesture; before that, stay silent

export function unlockAudio() {
  unlocked = true;
  ensureCtx();
}

function ensureCtx() {
  if (!unlocked) return null;
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = G.muted ? 0 : 0.5;
  master.connect(ctx.destination);
  return ctx;
}

export function setMuted(muted) {
  G.muted = muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
}

function tone({ freq = 440, end = null, type = 'sine', dur = 0.15, gain = 0.2, delay = 0 }) {
  if (!ensureCtx()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (end) osc.frequency.exponentialRampToValueAtTime(Math.max(20, end), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise({ dur = 0.15, gain = 0.2, freq = 1200, q = 0.8, delay = 0 }) {
  if (!ensureCtx()) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

export const sfx = {
  card() { noise({ dur: 0.12, gain: 0.12, freq: 2400 }); },
  select() { tone({ freq: 660, dur: 0.06, gain: 0.06, type: 'triangle' }); },
  hit() { noise({ dur: 0.14, gain: 0.3, freq: 500 }); tone({ freq: 160, end: 60, dur: 0.16, gain: 0.25, type: 'square' }); },
  bigHit() { noise({ dur: 0.3, gain: 0.4, freq: 350 }); tone({ freq: 110, end: 40, dur: 0.35, gain: 0.35, type: 'sawtooth' }); },
  block() { tone({ freq: 320, end: 210, dur: 0.12, gain: 0.15, type: 'triangle' }); noise({ dur: 0.06, gain: 0.08, freq: 3000 }); },
  hurt() { tone({ freq: 220, end: 90, dur: 0.22, gain: 0.28, type: 'sawtooth' }); },
  burn() { noise({ dur: 0.35, gain: 0.14, freq: 900, q: 0.4 }); },
  power() { tone({ freq: 392, dur: 0.3, gain: 0.12, type: 'triangle' }); tone({ freq: 587, dur: 0.4, gain: 0.12, type: 'triangle', delay: 0.09 }); },
  coin() { tone({ freq: 1320, dur: 0.09, gain: 0.1, type: 'square' }); tone({ freq: 1760, dur: 0.16, gain: 0.1, type: 'square', delay: 0.07 }); },
  heal() { tone({ freq: 523, dur: 0.25, gain: 0.1, type: 'sine' }); tone({ freq: 784, dur: 0.35, gain: 0.1, type: 'sine', delay: 0.1 }); },
  death() { tone({ freq: 300, end: 45, dur: 0.7, gain: 0.3, type: 'sawtooth' }); noise({ dur: 0.6, gain: 0.2, freq: 300 }); },
  victory() { [523, 659, 784, 1047].forEach((f, i) => tone({ freq: f, dur: 0.4, gain: 0.14, type: 'triangle', delay: i * 0.13 })); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone({ freq: f, dur: 0.5, gain: 0.14, type: 'triangle', delay: i * 0.18 })); },
  turn() { tone({ freq: 440, dur: 0.08, gain: 0.07, type: 'triangle' }); },
  error() { tone({ freq: 140, dur: 0.12, gain: 0.12, type: 'square' }); },
};

/** A quiet two-oscillator kiln drone under everything; call once after a gesture. */
export function startDrone() {
  if (!ensureCtx() || droneNodes) return;
  const g = ctx.createGain();
  g.gain.value = 0.035;
  const o1 = ctx.createOscillator(); o1.type = 'sine'; o1.frequency.value = 55;
  const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = 82.5;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.015;
  lfo.connect(lfoGain).connect(g.gain);
  o1.connect(g); o2.connect(g); g.connect(master);
  o1.start(); o2.start(); lfo.start();
  droneNodes = { o1, o2, lfo, g };
}
