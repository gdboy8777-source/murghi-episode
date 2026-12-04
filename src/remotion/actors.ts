import { Easing, interpolate, random } from "remotion";
import { noise2D } from "@remotion/noise";
import { BUBBLES, CHARS, LINES, SHOTS, SHOT_RANGES, lineAt } from "./script";
import { ActorCfg, ByLine, CharId, PropId, Shot, Target, Point } from "./types";
import { Emotion, MouthShape } from "./theme";

export const HEAD_CENTER = 405; // head centre above the feet (local units)

export function pick<T>(spec: ByLine<T> | undefined, line: number, fallback: T): T {
  if (spec === undefined) return fallback;
  if (Array.isArray(spec) && spec.length > 0 && Array.isArray(spec[0])) {
    let v: T = (spec as Array<[number, T]>)[0][1];
    for (const [from, val] of spec as Array<[number, T]>) if (line >= from) v = val;
    return v;
  }
  return spec as T;
}

// ─────────── position / visibility ───────────
export type ActorState = { x: number; y: number; scale: number; visible: boolean; walk: number };

export function actorState(shot: Shot, a: ActorCfg, f: number): ActorState {
  const si = SHOTS.indexOf(shot);
  const start = SHOT_RANGES[si].from;
  const base = CHARS[a.id].scale * (a.s ?? 1);
  const y0 = a.y ?? 950;
  let x = a.x;
  let y = y0;
  let walk = 0;
  if (a.walk) {
    const t = interpolate(f - start, [a.walk.from, a.walk.to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.sin) });
    x = a.x + (a.walk.x1 - a.x) * t;
    y = y0 + ((a.walk.y1 ?? y0) - y0) * t;
    if (t > 0 && t < 1) walk = f - start - a.walk.from;
  }
  const hidden = a.hide && f - start >= a.hide[0] && f - start < a.hide[1];
  return { x, y, scale: base, visible: !hidden, walk };
}

export function headPos(shot: Shot, a: ActorCfg, f: number): Point {
  const s = actorState(shot, a, f);
  return { x: s.x, y: s.y - HEAD_CENTER * s.scale };
}
export function headTopPos(shot: Shot, a: ActorCfg, f: number): Point {
  const s = actorState(shot, a, f);
  return { x: s.x, y: s.y - 548 * s.scale };
}

// ─────────── emotion / hold ───────────
export function emotionAt(a: ActorCfg, f: number): Emotion {
  return pick<Emotion>(a.emo, lineAt(f), "neutral");
}
export function holdAt(a: ActorCfg, f: number): PropId | null {
  return pick<PropId | null>(a.hold, lineAt(f), null);
}

// ─────────── eye contact / gaze ───────────
function resolve(shot: Shot, me: ActorCfg, t: Target, f: number): Point {
  const mp = headPos(shot, me, f);
  if (typeof t === "object") return t;
  switch (t) {
    case "cam": return { x: mp.x, y: mp.y };
    case "down": return { x: mp.x, y: mp.y + 420 };
    case "up": return { x: mp.x + 80, y: mp.y - 420 };
    case "left": return { x: mp.x - 700, y: mp.y + 30 };
    case "right": return { x: mp.x + 700, y: mp.y + 30 };
  }
  const o = shot.cast.find((c) => c.id === t);
  return o ? headPos(shot, o, f) : { x: mp.x, y: mp.y };
}

function aside(shot: Shot, me: ActorCfg, f: number, seed: number, up: boolean): Point {
  const mp = headPos(shot, me, f);
  const dir = random(`${me.id}-dir-${seed}`) > 0.5 ? 1 : -1;
  return up ? { x: mp.x + dir * 260, y: mp.y - 190 } : { x: mp.x + dir * 380, y: mp.y + 110 };
}

function rawTarget(shot: Shot, me: ActorCfg, f: number): Point {
  const line = lineAt(f);
  const own = pick<Target | undefined>(me.look as ByLine<Target | undefined>, line, undefined);
  const mine = BUBBLES.find((b) => b.who === me.id && f >= b.start && f <= b.end);
  if (mine) {
    const t = f - mine.start;
    if (t < 9) return aside(shot, me, f, mine.start, true);
    const beat = Math.floor(f / 46);
    if (f % 46 < 8 && beat % 3 === 1 && mine.end - f > 14) return aside(shot, me, f, beat, false);
    return resolve(shot, me, mine.to, f);
  }
  const other = BUBBLES.find((b) => b.who !== me.id && f >= b.start - 7 && f <= b.end + 6 && shot.cast.some((c) => c.id === b.who));
  if (other) {
    const beat = Math.floor(f / 52);
    const phase = (f + Math.floor(random(me.id) * 30)) % 52;
    if (phase < 9 && beat % 3 === 2 && f - other.start > 20 && other.end - f > 20) return aside(shot, me, f, beat + 50, false);
    return resolve(shot, me, other.who, f);
  }
  if (own !== undefined) {
    const idle = (f + Math.floor(random(me.id + "i") * 60)) % 140;
    if (idle < 9 && (own === "cam" || typeof own === "string" && shot.cast.some((c) => c.id === own))) return aside(shot, me, f, Math.floor(f / 140), idle < 4);
    return resolve(shot, me, own, f);
  }
  const others = shot.cast.filter((c) => c.id !== me.id);
  if (others.length) return resolve(shot, me, others[0].id, f);
  return resolve(shot, me, "cam", f);
}

function smoothTarget(shot: Shot, me: ActorCfg, f: number, n: number): Point {
  const start = SHOT_RANGES[SHOTS.indexOf(shot)].from;
  let sx = 0, sy = 0, k = 0;
  for (; k < n; k++) {
    const p = rawTarget(shot, me, Math.max(start, f - k));
    sx += p.x; sy += p.y;
  }
  return { x: sx / n, y: sy / n };
}

export type Gaze = { eyeX: number; eyeY: number; headX: number; headY: number; target: Point };
export function gazeAt(shot: Shot, me: ActorCfg, f: number): Gaze {
  const mp = headPos(shot, me, f);
  const eye = smoothTarget(shot, me, f, 4);
  const head = smoothTarget(shot, me, f, 15);
  const norm = (p: Point) => ({ x: (p.x - mp.x) / (Math.abs(p.x - mp.x) + 240), y: (p.y - mp.y) / (Math.abs(p.y - mp.y) + 240) });
  const e = norm(eye);
  const h = norm(head);
  const sx = (random(`${me.id}sx${Math.floor(f / 17)}`) - 0.5) * 0.12;
  const sy = (random(`${me.id}sy${Math.floor(f / 23)}`) - 0.5) * 0.1;
  return { eyeX: e.x + sx, eyeY: e.y + sy, headX: h.x, headY: h.y, target: eye };
}

// ─────────── blink ───────────
export function blinkAt(id: CharId, f: number): number {
  const P = 104;
  const k = Math.floor(f / P);
  const start = k * P + Math.floor(random(`${id}b${k}`) * 80);
  const d = f - start;
  if (d >= 0 && d < 6) return 1 - Math.abs(d - 2.5) / 3;
  return 0;
}

// ─────────── mouth (moves ONLY while the character's own quote is spoken) ───────────
export function mouthAt(id: CharId, f: number): { shape: MouthShape; speaking: boolean } {
  const b = BUBBLES.find((x) => x.who === id && f >= x.start && f <= x.end);
  if (!b) return { shape: "closed", speaking: false };
  const idx = Math.floor((f - b.start) / 3);
  if (idx % 9 === 8) return { shape: "closed", speaking: true };
  const r = random(`${id}m${idx}`);
  const shape: MouthShape = r < 0.36 ? "A" : r < 0.55 ? "O" : r < 0.82 ? "E" : "teeth";
  return { shape, speaking: true };
}

export function speakEnv(id: CharId, f: number): number {
  const l = BUBBLES.find((x) => x.who === id && f >= x.start - 4 && f <= x.end + 8);
  if (!l) return 0;
  return Math.min(1, (f - (l.start - 4)) / 8, (l.end + 8 - f) / 10);
}

// ─────────── body language ───────────
export type Arm = { a: number; b: number };
export type Arms = { L: Arm; R: Arm };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mixArm = (x: Arm, y: Arm, t: number): Arm => ({ a: lerp(x.a, y.a, t), b: lerp(x.b, y.b, t) });

// forward-kinematic poses that keep a prop attached to the hand
const HOLD: Record<PropId, { hand: "L" | "R" | "both"; pose: Arm }> = {
  hen2: { hand: "R", pose: { a: 26, b: 40 } },
  hen1: { hand: "R", pose: { a: 26, b: 40 } },
  handi: { hand: "R", pose: { a: 22, b: 45 } },
  handiBig: { hand: "both", pose: { a: 18, b: 28 } },
  lid: { hand: "R", pose: { a: 24, b: 55 } },
  khata: { hand: "L", pose: { a: 30, b: 50 } },
  tray: { hand: "both", pose: { a: 30, b: 40 } },
  shirt: { hand: "R", pose: { a: 30, b: 55 } },
  phone: { hand: "R", pose: { a: 140, b: 34 } },
  plate: { hand: "R", pose: { a: 24, b: 45 } },
  tasbih: { hand: "L", pose: { a: 14, b: 26 } },
  bag: { hand: "L", pose: { a: 8, b: 6 } },
};
export function holdHand(p: PropId, a: ActorCfg): "L" | "R" | "both" {
  const h = HOLD[p].hand;
  return h === "both" ? "both" : a.hand ?? h;
}

export function armsAt(_shot: Shot, a: ActorCfg, f: number, cane: boolean): Arms {
  const id = a.id;
  const env = speakEnv(id, f);
  const n1 = noise2D(id + "a1", f / 14, 0);
  const n2 = noise2D(id + "a2", f / 11, 3);
  const rest: Arms = { L: { a: 7, b: 3 }, R: { a: 7, b: 3 } };
  const talk: Arms = { L: { a: 10 + n2 * 4, b: 8 }, R: { a: 22 + n1 * 10, b: 62 + n2 * 38 } };
  let L = mixArm(rest.L, talk.L, env);
  let R = mixArm(rest.R, talk.R, env);
  if (cane) L = { a: 22, b: 2 };
  const hp = holdAt(a, f);
  if (hp) {
    const h = HOLD[hp];
    const side = holdHand(hp, a);
    const hold: Arm = { a: h.pose.a + n1 * 1.6, b: h.pose.b + n2 * 2 };
    if (side === "both") { L = hold; R = hold; }
    else if (side === "L") L = hold;
    else R = hold;
    if (hp === "phone") R = { a: 140 + n1 * 2, b: 34 + n2 * 3 };
  }
  return { L, R };
}

export const SHOULDER = { x: 50, y: -287 };
export const UPPER = 72;
export const FORE = 66;
export function handLocal(side: "L" | "R", arm: Arm): Point {
  const s = side === "L" ? -1 : 1;
  const t1 = (arm.a * Math.PI) / 180;
  const t2 = ((arm.a + arm.b) * Math.PI) / 180;
  const ex = s * SHOULDER.x + s * Math.sin(t1) * UPPER;
  const ey = SHOULDER.y + Math.cos(t1) * UPPER;
  return { x: ex + s * Math.sin(t2) * FORE, y: ey + Math.cos(t2) * FORE };
}

// ─────────── handheld camera (stateless) ───────────
export const IMPACTS: number[] = [LINES[44].s + 4, LINES[61].s + 108];
export function handheld(f: number, intensity: number) {
  const t = f / 30;
  const i = intensity;
  const dx = (noise2D("hx", t * 0.55, 0) * 11 + noise2D("hx2", t * 1.9, 5) * 4.5) * i;
  const dy = (noise2D("hy", t * 0.6, 1) * 9 + noise2D("hy2", t * 2.3, 7) * 3.5) * i;
  const rot = (noise2D("hr", t * 0.45, 2) * 0.55 + noise2D("hr2", t * 1.7, 9) * 0.18) * i;
  const zoom = 1 + (noise2D("hz", t * 0.35, 3) * 0.006 + Math.sin(t * 1.3) * 0.0025) * i;
  let kx = 0, ky = 0, kr = 0;
  for (const imp of IMPACTS) {
    const hit = f - imp;
    if (hit >= 0 && hit < 26) {
      const d = Math.exp(-hit / 6) * Math.sin(hit * 1.7) * i;
      kx += d * 14; ky += d * 9; kr += d * 0.7;
    }
  }
  return { dx: dx + kx, dy: dy + ky, rot: rot + kr, zoom };
}
