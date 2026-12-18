// audio.js — tiny WebAudio synth: card snaps, hits, heals, fanfares.
// No audio files, no network; starts only after a user gesture.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t); osc.stop(t + dur);
  } catch { /* sound is decoration; never break the game for it */ }
}

export const sfx = {
  play: () => { tone(520, 0.09, 'triangle', 0.1); tone(780, 0.12, 'triangle', 0.08, 0.05); },
  hit: () => tone(140, 0.18, 'sawtooth', 0.1),
  shield: () => tone(340, 0.16, 'sine', 0.1),
  heal: () => { tone(660, 0.14, 'sine', 0.09); tone(880, 0.18, 'sine', 0.09, 0.1); },
  combo: () => [523, 659, 784].forEach((f, i) => tone(f, 0.16, 'triangle', 0.11, i * 0.07)),
  hurt: () => tone(110, 0.22, 'square', 0.07),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.13, i * 0.13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.32, 'sine', 0.11, i * 0.15)),
};
