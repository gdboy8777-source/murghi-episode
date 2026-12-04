// Procedural SFX generator (deterministic, no samples needed). Run: node scripts/gen-sfx.mjs <outDir>
// Writes 22.05kHz mono 16-bit WAVs which are then compressed to mp3 with ffmpeg.
import fs from "node:fs";
import path from "node:path";

const SR = 22050;
const out = process.argv[2] || "/tmp/sfx";
fs.mkdirSync(out, { recursive: true });

let seed = 1234567;
const rnd = () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const R = (a, b) => a + (b - a) * rnd();
const buf = (sec) => new Float32Array(Math.floor(sec * SR));
const noise = (n) => { const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = rnd() * 2 - 1; return o; };

// RBJ biquad
function biquad(x, type, f0, Q = 0.7) {
  const w0 = (2 * Math.PI * f0) / SR, c = Math.cos(w0), s = Math.sin(w0), al = s / (2 * Q);
  let b0, b1, b2, a0 = 1 + al, a1 = -2 * c, a2 = 1 - al;
  if (type === "lp") { b0 = (1 - c) / 2; b1 = 1 - c; b2 = (1 - c) / 2; }
  else if (type === "hp") { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = (1 + c) / 2; }
  else { b0 = al; b1 = 0; b2 = -al; } // bp
  const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}
const mix = (dst, src, at, g = 1) => { const o = Math.floor(at * SR); for (let i = 0; i < src.length && o + i < dst.length; i++) if (o + i >= 0) dst[o + i] += src[i] * g; };
const env = (n, a, d, curve = 3) => { const e = new Float32Array(n); const A = Math.max(1, a * SR); for (let i = 0; i < n; i++) e[i] = Math.min(1, i / A) * Math.pow(1 - i / n, curve) * (d ?? 1); return e; };
const mul = (x, e) => { for (let i = 0; i < x.length; i++) x[i] *= e[i]; return x; };

// glottal-ish voiced source with pitch curve fn(t)->Hz, formants list [[f,Q,g]]
function voice(sec, f0fn, formants, breath = 0.05) {
  const n = Math.floor(sec * SR), x = new Float32Array(n); let ph = 0;
  for (let i = 0; i < n; i++) {
    const f = f0fn(i / SR); ph += f / SR; if (ph > 1) ph -= 1;
    x[i] = (ph < 0.5 ? ph * 4 - 1 : 3 - ph * 4) * 0.8 + (ph * 2 - 1) * 0.2 + (rnd() * 2 - 1) * breath;
  }
  const o = new Float32Array(n);
  for (const [f, q, g] of formants) { const y = biquad(x, "bp", f, q); for (let i = 0; i < n; i++) o[i] += y[i] * g; }
  return o;
}
function normalize(x, peak = 0.85) { let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); const g = m > 0 ? peak / m : 1; for (let i = 0; i < x.length; i++) x[i] *= g; return x; }
function loopFade(x, xf = 0.5) { // make loopable: crossfade tail into head
  const n = Math.floor(xf * SR), L = x.length - n, y = x.slice(0, L);
  for (let i = 0; i < n; i++) { const t = i / n; y[i] = x[i] * t + x[L + i] * (1 - t); }
  return y;
}
function writeWav(name, x) {
  const n = x.length, b = Buffer.alloc(44 + n * 2);
  b.write("RIFF", 0); b.writeUInt32LE(36 + n * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(x[i] * 32767))), 44 + i * 2);
  fs.writeFileSync(path.join(out, name + ".wav"), b);
}

// ───────── single cluck / sequence ─────────
function cluck(base, len) {
  const v = voice(len, (t) => base * (1.25 - 0.55 * (t / len)) * (1 + 0.04 * Math.sin(t * 90)), [[900, 5, 1], [1700, 6, 0.8], [2600, 8, 0.4]], 0.12);
  return mul(v, env(v.length, 0.006, 1, 1.6));
}
function henSeq(total, n = 6) {
  const x = buf(total); let t = 0.05;
  for (let i = 0; i < n; i++) {
    const last = i === n - 1; const len = last ? R(0.28, 0.42) : R(0.06, 0.11);
    mix(x, cluck(R(520, 720) * (last ? 1.15 : 1), len), t, last ? 0.9 : 0.7);
    t += len + R(0.07, 0.17);
    if (i === n - 3) t += R(0.1, 0.2);
  }
  return x;
}
{
  const x = buf(4.2);
  mix(x, henSeq(2, 6), 0.0, 1); mix(x, henSeq(2.4, 5), 1.1, 0.8); mix(x, henSeq(1.8, 4), 2.3, 0.7);
  writeWav("hens", normalize(x));
  const y = buf(1.8); mix(y, henSeq(1.8, 5), 0, 1); writeWav("cluck", normalize(y));
}
// ───────── rooster ─────────
{
  const phrase = (len, f0, f1, vib) => voice(len, (t) => (f0 + (f1 - f0) * Math.pow(t / len, 0.8)) * (1 + vib * Math.sin(t * 38)), [[700, 4, 1], [1500, 5, 1], [2900, 7, 0.6]], 0.03);
  const x = buf(2.6);
  const a = phrase(0.32, 520, 760, 0.01); mix(x, mul(a, env(a.length, 0.02, 1, 0.4)), 0.05);
  const b = phrase(0.34, 780, 960, 0.01); mix(x, mul(b, env(b.length, 0.02, 1, 0.4)), 0.42);
  const c = phrase(0.5, 940, 1020, 0.02); mix(x, mul(c, env(c.length, 0.02, 1, 0.5)), 0.82);
  const d = phrase(0.8, 1000, 480, 0.03); mix(x, mul(d, env(d.length, 0.02, 1, 0.9)), 1.4);
  writeWav("rooster", normalize(x));
}
// ───────── crickets (loop 8s) ─────────
{
  const x = buf(8.5);
  for (let v = 0; v < 5; v++) {
    const fr = R(4200, 5200), per = R(0.9, 1.5), rate = R(26, 34);
    for (let c = 0; c < 8.5 / per; c++) {
      const st = c * per + R(0, 0.3);
      for (let k = 0; k < 3; k++) {
        const len = 0.11, s = buf(len);
        for (let i = 0; i < s.length; i++) { const t = i / SR; s[i] = Math.sin(2 * Math.PI * fr * t) * (0.5 + 0.5 * Math.sin(2 * Math.PI * rate * t)) * Math.sin((Math.PI * i) / s.length); }
        mix(x, s, st + k * 0.15, 0.18);
      }
    }
  }
  writeWav("crickets", normalize(loopFade(x), 0.7));
}
// ───────── birds (loop 8s) ─────────
{
  const x = buf(8.5);
  for (let i = 0; i < 26; i++) {
    const base = R(2200, 4200), nn = 2 + Math.floor(rnd() * 4), st = R(0, 8);
    for (let k = 0; k < nn; k++) {
      const len = R(0.06, 0.14), s = buf(len), dir = rnd() > 0.5 ? 1 : -1; let ph = 0;
      for (let j = 0; j < s.length; j++) { const t = j / s.length; ph += (base * (1 + dir * 0.35 * t) + 300 * Math.sin(t * 25)) / SR; s[j] = Math.sin(2 * Math.PI * ph) * Math.sin(Math.PI * t); }
      mix(x, s, st + k * (len + 0.04), 0.5);
    }
  }
  writeWav("birds", normalize(loopFade(x), 0.7));
}
// ───────── wind / village air (loop) ─────────
{
  const n = Math.floor(9 * SR); const w = biquad(noise(n), "lp", 500, 0.7); const w2 = biquad(noise(n), "bp", 900, 0.8);
  for (let i = 0; i < n; i++) { const t = i / SR; const g = 0.55 + 0.45 * Math.sin(t * 0.9) * Math.sin(t * 0.37 + 1); w[i] = (w[i] * 1.2 + w2[i] * 0.4) * g; }
  writeWav("wind", normalize(loopFade(w), 0.6));
}
// ───────── footsteps on dirt ─────────
{
  const x = buf(2.6);
  for (let i = 0; i < 5; i++) {
    const s = mul(biquad(noise(Math.floor(0.14 * SR)), "lp", 1400, 0.7), env(Math.floor(0.14 * SR), 0.003, 1, 4));
    const th = buf(0.14); for (let j = 0; j < th.length; j++) th[j] = Math.sin(2 * Math.PI * 90 * (j / SR)) * Math.pow(1 - j / th.length, 5) * 0.8;
    mix(x, s, 0.1 + i * 0.5 + R(-0.02, 0.02), 1); mix(x, th, 0.1 + i * 0.5, 1);
  }
  writeWav("steps", normalize(x));
}
// ───────── pot-lid clank ─────────
{
  const x = buf(1.6);
  const parts = [[780, 1], [1290, 0.8], [2130, 0.7], [3180, 0.5], [4650, 0.35]];
  const hit = (at, g) => { for (const [f, a] of parts) { const s = buf(1.0); for (let i = 0; i < s.length; i++) { const t = i / SR; s[i] = Math.sin(2 * Math.PI * f * (1 + 0.003 * R(-1, 1)) * t) * Math.exp(-t * (5 + f / 500)) * a; } mix(x, s, at, g * 0.35); } };
  hit(0, 1); hit(0.17, 0.55); hit(0.3, 0.35); hit(0.4, 0.2);
  writeWav("clank", normalize(x));
}
// ───────── stove: low roar + crackle (loop) ─────────
{
  const n = Math.floor(7 * SR); const roar = biquad(noise(n), "lp", 380, 0.7);
  for (let i = 0; i < n; i++) roar[i] *= 0.35 + 0.15 * Math.sin(i / SR * 3.1);
  const x = roar;
  for (let k = 0; k < 90; k++) { const len = Math.floor(R(0.004, 0.02) * SR); const s = mul(biquad(noise(len), "hp", R(1500, 4000), 0.7), env(len, 0.0005, 1, 3)); mix(x, s, R(0, 6.5), R(0.4, 1.4)); }
  writeWav("stove", normalize(loopFade(x), 0.7));
}
// ───────── sizzle (cooking in pot) ─────────
{
  const n = Math.floor(6.5 * SR); const x = biquad(noise(n), "hp", 3500, 0.7);
  for (let i = 0; i < n; i++) x[i] *= 0.25 + 0.1 * Math.sin(i / SR * 5);
  for (let k = 0; k < 120; k++) { const len = Math.floor(R(0.003, 0.01) * SR); mix(x, mul(biquad(noise(len), "hp", 2500, 0.7), env(len, 0.0005, 1, 3)), R(0, 6), R(0.5, 1.5)); }
  writeWav("sizzle", normalize(loopFade(x), 0.6));
}
// ───────── door close (thud + creak) ─────────
{
  const x = buf(1.8);
  const creak = voice(0.7, (t) => 140 + 60 * Math.sin(t * 9) + t * 120, [[500, 6, 1], [1100, 8, 0.7]], 0.25);
  mix(x, mul(creak, env(creak.length, 0.1, 1, 0.6)), 0, 0.5);
  const th = buf(0.5); for (let j = 0; j < th.length; j++) th[j] = (Math.sin(2 * Math.PI * 65 * (j / SR)) * 0.9 + (rnd() * 2 - 1) * 0.3) * Math.pow(1 - j / th.length, 6);
  mix(x, biquad(th, "lp", 400, 0.7), 0.72, 1.4);
  writeWav("door", normalize(x));
}
// ───────── hospital monitor beep + hum + tick (loop 6s) ─────────
{
  const x = buf(6.5);
  for (let i = 0; i < 6; i++) { const s = buf(0.1); for (let j = 0; j < s.length; j++) s[j] = Math.sin(2 * Math.PI * 960 * (j / SR)) * Math.sin(Math.PI * (j / s.length)); mix(x, s, 0.2 + i * 1.0, 0.5); }
  for (let j = 0; j < x.length; j++) x[j] += Math.sin(2 * Math.PI * 100 * (j / SR)) * 0.04 + Math.sin(2 * Math.PI * 200 * (j / SR)) * 0.015;
  writeWav("hospital", normalize(loopFade(x, 0.5), 0.7));
  const t = buf(6.5);
  for (let i = 0; i < 6; i++) { const len = Math.floor(0.03 * SR); mix(t, mul(biquad(noise(len), "bp", 2200, 3), env(len, 0.0005, 1, 3)), 0.5 + i * 1.0, 0.9); }
  writeWav("tick", normalize(loopFade(t, 0.5), 0.6));
}
// ───────── phone ring ─────────
{
  const x = buf(3.6);
  const ring = (at) => { const s = buf(0.4); for (let j = 0; j < s.length; j++) { const t = j / SR; s[j] = (Math.sin(2 * Math.PI * 440 * t) + Math.sin(2 * Math.PI * 480 * t)) * (0.6 + 0.4 * Math.sin(2 * Math.PI * 22 * t)) * Math.min(1, j / 200) * Math.min(1, (s.length - j) / 200); } mix(x, s, at, 0.5); };
  ring(0.1); ring(0.6); ring(2.2); ring(2.7);
  writeWav("phone", normalize(x, 0.7));
}
// ───────── rice tray shake ─────────
{
  const x = buf(2.2);
  for (let k = 0; k < 160; k++) { const len = Math.floor(R(0.004, 0.012) * SR); const e = 0.5 + 0.5 * Math.sin((k / 160) * Math.PI * 4); mix(x, mul(biquad(noise(len), "bp", R(2500, 6000), 1.5), env(len, 0.0005, 1, 3)), (k / 160) * 2.0, e); }
  writeWav("grain", normalize(x, 0.7));
}
// ───────── crowd murmur (village chatter, loop) ─────────
{
  const x = buf(9);
  for (let v = 0; v < 7; v++) {
    const f0 = R(105, 230); let t = R(0, 0.5);
    while (t < 8.8) {
      const len = R(0.12, 0.32), vw = [[R(380, 800), 5, 1], [R(1000, 2300), 7, 0.7], [R(2400, 3200), 8, 0.3]];
      const s = voice(len, (tt) => f0 * (1 + 0.1 * Math.sin(tt * 14 + v)), vw, 0.04);
      mix(x, mul(s, env(s.length, 0.03, 1, 0.8)), t, 0.4);
      t += len + (rnd() < 0.2 ? R(0.3, 0.9) : R(0.01, 0.08));
    }
  }
  writeWav("murmur", normalize(loopFade(x), 0.7));
}
// ───────── plates / spoon clink ─────────
{
  const x = buf(2.0);
  [[0.05, 3100], [0.45, 2500], [0.62, 3600], [1.2, 2800], [1.45, 3300]].forEach(([at, f]) => {
    const s = buf(0.35); for (let j = 0; j < s.length; j++) { const t = j / SR; s[j] = (Math.sin(2 * Math.PI * f * t) + 0.5 * Math.sin(2 * Math.PI * f * 2.76 * t) + 0.3 * Math.sin(2 * Math.PI * f * 5.4 * t)) * Math.exp(-t * 22); }
    mix(x, s, at, R(0.5, 1));
  });
  writeWav("plates", normalize(x, 0.7));
}
// ───────── cloth rustle / thread ─────────
{
  const n = Math.floor(1.4 * SR); const x = biquad(noise(n), "bp", 3000, 0.6);
  for (let i = 0; i < n; i++) x[i] *= Math.pow(Math.sin((Math.PI * i) / n), 2) * (0.5 + 0.5 * Math.sin(i / SR * 22));
  writeWav("cloth", normalize(x, 0.6));
}
// ───────── emotional low drone (loop) ─────────
{
  const n = Math.floor(10 * SR); const x = new Float32Array(n);
  [[110, 1], [164.8, 0.6], [220.4, 0.5], [277.2, 0.25]].forEach(([f, a], k) => { for (let i = 0; i < n; i++) { const t = i / SR; x[i] += Math.sin(2 * Math.PI * f * t + Math.sin(t * 0.3 + k)) * a * (0.7 + 0.3 * Math.sin(t * 0.6 + k * 2)); } });
  writeWav("drone", normalize(loopFade(x, 1.0), 0.6));
}
// ───────── whoosh (transition) ─────────
{
  const n = Math.floor(0.9 * SR), x = new Float32Array(n), src = noise(n);
  for (let i = 0; i < n; i++) { const t = i / n; const f = 300 + 3500 * Math.sin(Math.PI * t); const s = biquad(src.subarray(i, Math.min(n, i + 1)), "bp", f, 1); x[i] = src[i] * Math.sin(Math.PI * t) ** 2 * 0.5; }
  writeWav("whoosh", normalize(biquad(x, "bp", 1400, 0.5), 0.6));
}
// ───────── soft chime (time card) + bicycle bell ─────────
{
  const x = buf(2.4);
  [[880, 1], [1318, 0.6], [1760, 0.4], [2637, 0.2]].forEach(([f, a]) => { const s = buf(2.2); for (let j = 0; j < s.length; j++) { const t = j / SR; s[j] = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 2.2) * a; } mix(x, s, 0, 0.5); });
  writeWav("chime", normalize(x, 0.7));
  const y = buf(0.9);
  [0, 0.14].forEach((at) => [[2350, 1], [3180, 0.7], [4700, 0.4]].forEach(([f, a]) => { const s = buf(0.6); for (let j = 0; j < s.length; j++) { const t = j / SR; s[j] = Math.sin(2 * Math.PI * f * t) * (0.7 + 0.3 * Math.sin(2 * Math.PI * 45 * t)) * Math.exp(-t * 9) * a; } mix(y, s, at, 0.5); }));
  writeWav("bell", normalize(y, 0.7));
}
// ───────── sigh / breath (emotional) ─────────
{
  const n = Math.floor(1.6 * SR); const x = biquad(noise(n), "bp", 1200, 0.6);
  for (let i = 0; i < n; i++) x[i] *= Math.pow(Math.sin((Math.PI * i) / n), 2) * 0.8;
  writeWav("sigh", normalize(x, 0.5));
}
console.log("sfx written to", out);
