// Tiny WebAudio synth: no audio files, no network.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, t0, dur, type = 'sine', gain = 0.16) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  const t = a.currentTime + t0;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t); o.stop(t + dur + 0.05);
}
export const sfx = {
  found(streak = 0) { const base = 660 + Math.min(streak, 6) * 60; tone(base, 0, 0.18, 'triangle'); tone(base * 1.5, 0.07, 0.24, 'triangle'); },
  wrong() { tone(160, 0, 0.22, 'sawtooth', 0.07); tone(120, 0.05, 0.26, 'sawtooth', 0.07); },
  hint() { tone(1046, 0, 0.3, 'sine', 0.1); tone(1568, 0.12, 0.34, 'sine', 0.08); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.4, 'triangle', 0.15)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.4, 'triangle', 0.12)); },
  tick() { tone(1200, 0, 0.05, 'square', 0.03); },
};
