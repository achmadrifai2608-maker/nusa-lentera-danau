// Suara sintesis WebAudio — tanpa berkas audio eksternal
"use strict";
let AC = null, ambienceStarted = false;
function audioCtx() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } }
  if (AC && AC.state === "suspended") AC.resume();
  return AC;
}
function tone(freq, dur, type, vol, slideTo, delay) {
  const ac = audioCtx(); if (!ac) return;
  const t0 = ac.currentTime + (delay || 0);
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type || "sine"; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  g.gain.setValueAtTime(vol || 0.12, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + dur + 0.02);
}
function noiseBurst(dur, vol, freq, delay) {
  const ac = audioCtx(); if (!ac) return;
  const t0 = ac.currentTime + (delay || 0);
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const f = ac.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq || 900; f.Q.value = 0.8;
  const g = ac.createGain(); g.gain.value = vol || 0.15;
  src.connect(f).connect(g).connect(ac.destination); src.start(t0);
}
const Snd = {
  cast() { noiseBurst(0.45, 0.10, 1600); tone(700, 0.4, "sine", 0.03, 180); },
  plop() { tone(320, 0.18, "sine", 0.16, 90); noiseBurst(0.12, 0.08, 700); },
  nibble() { tone(880, 0.07, "sine", 0.05); },
  bite() { tone(1240, 0.12, "square", 0.07); tone(1560, 0.16, "square", 0.07, null, 0.1); noiseBurst(0.2, 0.12, 1100); },
  hook() { tone(520, 0.14, "triangle", 0.14, 980); noiseBurst(0.25, 0.14, 900); },
  reel() { tone(2100 + Math.random() * 600, 0.03, "square", 0.025); },
  strain() { tone(140, 0.2, "sawtooth", 0.035, 110); },
  snap() { noiseBurst(0.15, 0.22, 2800); tone(900, 0.3, "sawtooth", 0.08, 120); },
  splash(big) { noiseBurst(big ? 0.7 : 0.35, big ? 0.26 : 0.14, 650); tone(180, 0.3, "sine", 0.1, 60); },
  coin() { tone(1320, 0.1, "square", 0.06); tone(1760, 0.22, "square", 0.06, null, 0.09); },
  buy() { tone(880, 0.1, "triangle", 0.1); tone(1174, 0.12, "triangle", 0.1, null, 0.09); tone(1568, 0.25, "triangle", 0.1, null, 0.18); },
  deny() { tone(220, 0.2, "square", 0.06, 160); },
  fanfare(rare) {
    const notes = rare ? [523, 659, 784, 1046, 1318] : [523, 659, 784];
    notes.forEach((n, i) => tone(n, 0.32, "triangle", 0.11, null, i * 0.11));
  },
};
function startAmbience() {
  const ac = audioCtx(); if (!ac || ambienceStarted) return;
  ambienceStarted = true;
  // Desis air pelan: derau tersaring rendah yang berayun
  const len = ac.sampleRate * 2, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.03 * w) / 1.03; d[i] = last * 3.2; }
  const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
  const f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 480;
  const g = ac.createGain(); g.gain.value = 0.05;
  const lfo = ac.createOscillator(), lg = ac.createGain();
  lfo.frequency.value = 0.13; lg.gain.value = 0.022;
  lfo.connect(lg).connect(g.gain);
  src.connect(f).connect(g).connect(ac.destination); src.start(); lfo.start();
  // Jangkrik malam berkala saat spot gelap
  setInterval(() => {
    if (spotNow().night > 0.5 && !G.frozen) for (let i = 0; i < 3; i++) tone(4300, 0.05, "sine", 0.012, null, i * 0.09);
  }, 2600);
}
