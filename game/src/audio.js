// audio.js — small WebAudio voices: clicks with weight, locks that answer,
// a bright chime for a found tide shell. No audio files; every sound is a
// few oscillators shaped by an envelope.

let ctx = null;

export function wakeAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
}

function tone(freq, at, dur, type = "sine", gain = 0.12) {
  if (!ctx) return;
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function clickSound() { tone(620, 0, 0.07, "triangle", 0.06); }
export function pickupSound() { tone(523, 0, 0.12, "triangle", 0.1); tone(784, 0.07, 0.16, "triangle", 0.1); }
export function shellSound() { tone(1318, 0, 0.14, "sine", 0.09); tone(1760, 0.08, 0.2, "sine", 0.08); }
export function dialSound(step = 0) { tone(300 + step * 60, 0, 0.08, "square", 0.045); }
export function keypadSound(n) { tone(440 + n * 40, 0, 0.09, "sine", 0.09); }
export function errorSound() { tone(148, 0, 0.22, "sawtooth", 0.07); tone(139, 0.1, 0.26, "sawtooth", 0.07); }
export function unlockSound() {
  tone(392, 0, 0.14, "triangle", 0.11);
  tone(587, 0.1, 0.14, "triangle", 0.11);
  tone(880, 0.2, 0.3, "triangle", 0.12);
}
export function doorSound() {
  [262, 330, 392, 523].forEach((f, i) => tone(f, i * 0.13, 0.55, "triangle", 0.12));
  tone(1046, 0.55, 0.7, "sine", 0.1);
}
export function rainTickSound() { tone(1800 + Math.random() * 600, 0, 0.03, "sine", 0.012); }
