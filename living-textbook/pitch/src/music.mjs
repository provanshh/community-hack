// An original, royalty-free background track for the pitch video, synthesised from scratch (no samples).
// Bright, upbeat pop at 120 BPM in D major: pad, plucked arpeggio, bass, kick, clap, hats, and a bell hook.
// Usage: node music.mjs <out.wav> [seconds]
import fs from 'node:fs';

const OUT = process.argv[2] || 'music.wav';
const DUR = Number(process.argv[3] || 184);
const SR = 44100, BPM = 120, BEAT = 60 / BPM, BAR = BEAT * 4;
const N = Math.ceil(DUR * SR);
const L = new Float32Array(N), R = new Float32Array(N);

const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);
// D major: I - V - vi - IV  (D, A, Bm, G), then a lift: G - A - Bm - A
const PROG_A = [[62, 66, 69], [57, 61, 64], [59, 62, 66], [55, 59, 62]];
const PROG_B = [[55, 59, 62], [57, 61, 64], [59, 62, 66], [57, 61, 64]];
const chordAt = (bar) => (Math.floor(bar / 4) % 4 === 3 ? PROG_B : PROG_A)[bar % 4];

// section intensity by time: 0 intro, 1 groove, 2 full, 0.5 breakdown
function section(t) {
  if (t < 8) return { pad: 1, arp: 1, bass: 0, kick: 0, hat: 0, clap: 0, bell: 0 };
  if (t < 16) return { pad: 1, arp: 1, bass: 1, kick: 1, hat: 0.6, clap: 0, bell: 0 };
  if (t < 92) return { pad: 1, arp: 1, bass: 1, kick: 1, hat: 1, clap: 1, bell: (t > 46 ? 1 : 0.6) };
  if (t < 104) return { pad: 1, arp: 1, bass: 0.6, kick: 0, hat: 0.5, clap: 0, bell: 0 }; // breakdown (trust)
  if (t < DUR - 10) return { pad: 1, arp: 1, bass: 1, kick: 1, hat: 1, clap: 1, bell: 1 };
  return { pad: 1, arp: 1, bass: 0.6, kick: 0, hat: 0, clap: 0, bell: 0.5 };
}

const add = (i, l, r) => { if (i >= 0 && i < N) { L[i] += l; R[i] += r; } };
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

function note(t0, len, freq, { type = 'sine', vol = 0.2, a = 0.005, d = 0.3, pan = 0, detune = 0, lp = 1 }) {
  const s0 = Math.floor(t0 * SR), n = Math.floor((len + d) * SR);
  let ph = 0, ph2 = 0, y = 0;
  for (let k = 0; k < n; k++) {
    const t = k / SR;
    const env = t < a ? t / a : t < len ? 1 : Math.max(0, 1 - (t - len) / d);
    ph += freq / SR; ph2 += (freq * (1 + detune)) / SR;
    let v;
    if (type === 'saw') v = ((ph % 1) * 2 - 1) * 0.5 + ((ph2 % 1) * 2 - 1) * 0.5;
    else if (type === 'tri') v = 1 - 4 * Math.abs((ph % 1) - 0.5);
    else if (type === 'pluck') v = Math.sin(2 * Math.PI * ph) * Math.exp(-t * 6) + 0.3 * Math.sin(4 * Math.PI * ph) * Math.exp(-t * 10);
    else if (type === 'bell') v = Math.sin(2 * Math.PI * ph) * Math.exp(-t * 3) + 0.4 * Math.sin(2 * Math.PI * ph * 2.76) * Math.exp(-t * 6);
    else v = Math.sin(2 * Math.PI * ph);
    y += lp * (v - y); // one-pole low pass
    const s = y * env * vol;
    add(s0 + k, s * (1 - Math.max(0, pan)), s * (1 + Math.min(0, pan)));
  }
}
function kick(t0, vol) {
  const s0 = Math.floor(t0 * SR); let ph = 0;
  for (let k = 0; k < SR * 0.35; k++) { const t = k / SR; ph += (45 + 110 * Math.exp(-t * 28)) / SR; const s = Math.sin(2 * Math.PI * ph) * Math.exp(-t * 9) * vol; add(s0 + k, s, s); }
}
function noise(t0, len, vol, hp, pan = 0) {
  const s0 = Math.floor(t0 * SR); let prev = 0, y = 0;
  for (let k = 0; k < SR * len; k++) { const t = k / SR; const x = rnd(); const h = x - prev; prev = x; y = hp ? h : y + 0.3 * (x - y); const s = y * Math.exp(-t / (len / 4)) * vol; add(s0 + k, s * (1 - Math.max(0, pan)), s * (1 + Math.min(0, pan))); }
}

const bars = Math.ceil(DUR / BAR);
const HOOK = [74, 76, 78, 81, 78, 76, 74, 71]; // bell motif in D major
for (let b = 0; b < bars; b++) {
  const t = b * BAR; const sec = section(t); const ch = chordAt(b);
  // pad: detuned saws, soft
  for (const m of ch) note(t, BAR - 0.05, midi(m), { type: 'saw', vol: 0.035 * sec.pad, a: 0.3, d: 0.4, detune: 0.004, lp: 0.08, pan: (m % 3 - 1) * 0.3 });
  // arpeggio, 8ths
  const arp = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 12, ch[0] + 24, ch[2] + 12, ch[1] + 12, ch[2] + 12];
  arp.forEach((m, i) => note(t + i * BEAT / 2, 0.12, midi(m), { type: 'pluck', vol: 0.09 * sec.arp, a: 0.002, d: 0.25, pan: i % 2 ? 0.35 : -0.35, lp: 0.5 }));
  // bass: root on 8ths with a push
  if (sec.bass) for (let i = 0; i < 8; i++) note(t + i * BEAT / 2, 0.2, midi(ch[0] - 24 + (i === 7 ? 7 : 0)), { type: 'tri', vol: 0.16 * sec.bass, a: 0.005, d: 0.08, lp: 0.3 });
  for (let i = 0; i < 4; i++) {
    const bt = t + i * BEAT;
    if (sec.kick) kick(bt, 0.5 * sec.kick);
    if (sec.clap && (i === 1 || i === 3)) { noise(bt, 0.18, 0.16 * sec.clap, false); noise(bt + 0.01, 0.12, 0.08 * sec.clap, true); }
    if (sec.hat) { noise(bt + BEAT / 2, 0.05, 0.06 * sec.hat, true, 0.4); noise(bt, 0.03, 0.03 * sec.hat, true, -0.4); }
  }
  // bell hook every other bar
  if (sec.bell && b % 2 === 0) HOOK.forEach((m, i) => note(t + i * BEAT / 2 + (b % 4 === 2 ? BEAT * 0 : 0), 0.15, midi(m + (b % 8 >= 4 ? -2 : 0)), { type: 'bell', vol: 0.05 * sec.bell, a: 0.002, d: 0.6, pan: 0.2 }));
}

// simple stereo delay on everything for space, then master fade in/out and soft clip
const dl = Math.floor(BEAT * 0.75 * SR);
for (let i = N - 1; i >= dl; i--) { L[i] += R[i - dl] * 0.18; R[i] += L[i - dl] * 0.18; }
let peak = 0; for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
const g = 0.9 / peak;
const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  const t = i / SR; const fade = Math.min(1, t / 1.5, (DUR - t) / 4);
  const l = Math.tanh(L[i] * g * 1.1) * fade, r = Math.tanh(R[i] * g * 1.1) * fade;
  buf.writeInt16LE(Math.round(l * 32000), 44 + i * 4); buf.writeInt16LE(Math.round(r * 32000), 46 + i * 4);
}
fs.writeFileSync(OUT, buf);
console.log(`music: ${OUT} (${DUR}s)`);
