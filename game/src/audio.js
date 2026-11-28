// Synthesised sound: gobbles, stings and a cheerful farm loop. No audio files.
let ctx = null;
let muted = false;
let musicTimer = null;
let musicStep = 0;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'square', vol = 0.08, slideTo = null, delay = 0) {
  const ac = audio();
  if (!ac || muted) return;
  const start = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
  gain.gain.setValueAtTime(vol, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(start);
  osc.stop(start + dur + 0.02);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() {
  return muted;
}

// Short descending gobble: the turkey's voice.
export function gobble() {
  tone(620, 0.09, 'square', 0.07, 380);
  tone(560, 0.09, 'square', 0.07, 320, 0.08);
  tone(500, 0.12, 'square', 0.07, 260, 0.16);
}
export function dashWhoosh() {
  tone(300, 0.14, 'sawtooth', 0.04, 900);
}
export function spottedSting() {
  tone(880, 0.1, 'square', 0.09);
  tone(880, 0.14, 'square', 0.09, null, 0.11);
}
export function knifeThrow() {
  tone(1400, 0.12, 'sawtooth', 0.05, 500);
}
export function hurtThud() {
  tone(160, 0.18, 'sawtooth', 0.11, 70);
  gobble();
}
export function cornChime() {
  tone(880, 0.08, 'sine', 0.09);
  tone(1175, 0.1, 'sine', 0.09, null, 0.07);
}
export function featherChime() {
  tone(1047, 0.09, 'sine', 0.09);
  tone(1319, 0.09, 'sine', 0.09, null, 0.08);
  tone(1568, 0.14, 'sine', 0.09, null, 0.16);
}
export function closeShave() {
  tone(1568, 0.07, 'triangle', 0.08);
  tone(2093, 0.1, 'triangle', 0.08, null, 0.06);
}
export function stageFanfare() {
  [523, 659, 784, 1047].forEach((freq, i) => tone(freq, 0.14, 'triangle', 0.09, null, i * 0.09));
}
export function caughtSting() {
  [392, 370, 349, 311].forEach((freq, i) => tone(freq, 0.2, 'sawtooth', 0.08, null, i * 0.16));
}
export function escapedFanfare() {
  [523, 659, 784, 1047, 784, 1047].forEach((freq, i) => tone(freq, 0.16, 'triangle', 0.09, null, i * 0.11));
  gobble();
}

// Gentle plucked loop under the action; starts after first user gesture.
const MELODY = [392, 494, 587, 494, 440, 587, 494, 392, 330, 392, 440, 392];
export function startMusic() {
  if (musicTimer || !audio()) return;
  musicTimer = setInterval(() => {
    if (muted) return;
    tone(MELODY[musicStep % MELODY.length], 0.22, 'triangle', 0.028);
    musicStep += 1;
  }, 260);
}
