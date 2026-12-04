import React from "react";
import { noise2D } from "@remotion/noise";
import { ActorCfg, CharId, Shot } from "./types";
import { C, EMOTIONS, Emotion } from "./theme";
import { Arm, FORE, HEAD_CENTER, UPPER, actorState, armsAt, blinkAt, emotionAt, gazeAt, handLocal, holdAt, holdHand, mouthAt, speakEnv } from "./actors";
import { Gamcha, HeldProp } from "./Props";

type Look = {
  skin: string;
  headwear: "scarf" | "hair" | "pigtails" | "topi" | "longhair";
  cloth: string; // scarf or hair colour
  hairBack?: string;
  top: string;
  topLight: string;
  bottom: "lungi" | "dress" | "saree" | "pants" | "coat";
  bottomColor: string;
  hem: string;
  brow: string;
  glasses?: boolean;
  wrinkles?: boolean;
  lashes?: boolean;
  flower?: boolean;
  moustache?: boolean;
  beard?: string;
  nosePin?: boolean;
  earrings?: boolean;
  ribbon?: string;
  scarfBorder?: string;
  forearm: "sleeve" | "skin";
  cane?: boolean;
  gamcha?: boolean;
  stethoscope?: boolean;
};

const INK = C.ink;
const SW = 5;

export const LOOKS: Record<CharId, Look> = {
  narr6: { skin: "#f0cca6", headwear: "pigtails", cloth: "#2b1d33", ribbon: "#d9503f", top: "#d9503f", topLight: "#f2a3a0", bottom: "dress", bottomColor: "#d9503f", hem: "#fff3df", brow: INK, lashes: true, forearm: "sleeve" },
  narr4: { skin: "#f0cca6", headwear: "pigtails", cloth: "#2b1d33", ribbon: "#e3a83b", top: "#e3a83b", topLight: "#f4d37a", bottom: "dress", bottomColor: "#e3a83b", hem: "#fff3df", brow: INK, lashes: true, forearm: "sleeve" },
  narrA: { skin: "#f0cca6", headwear: "longhair", cloth: "#2b1d33", top: "#4f7fa8", topLight: "#8db3d1", bottom: "dress", bottomColor: "#4f7fa8", hem: "#f4dca0", brow: INK, lashes: true, forearm: "sleeve" },
  dadi: { skin: "#d6b38e", headwear: "scarf", cloth: "#efe5d3", scarfBorder: "#8d4457", hairBack: "#a39ca6", top: "#efe5d3", topLight: "#cdbfa6", bottom: "saree", bottomColor: "#e7dac2", hem: "#8d4457", brow: "#8b8591", wrinkles: true, forearm: "sleeve" },
  jahanara: { skin: "#dfb48c", headwear: "scarf", cloth: "#2f7f7a", scarfBorder: "#e3a83b", top: "#2f7f7a", topLight: "#6bb3a8", bottom: "saree", bottomColor: "#2a6e69", hem: "#e3a83b", brow: INK, lashes: true, forearm: "sleeve" },
  salma: { skin: "#e8bd96", headwear: "scarf", cloth: "#e3a83b", scarfBorder: "#a14f63", top: "#a14f63", topLight: "#d79aa9", bottom: "dress", bottomColor: "#a14f63", hem: "#f4dca0", brow: INK, lashes: true, nosePin: true, forearm: "sleeve" },
  jamal: { skin: "#d8a678", headwear: "hair", cloth: "#2b1d33", top: "#ece1c6", topLight: "#cfc3a4", bottom: "lungi", bottomColor: "#3b5b8c", hem: "#e8d9b8", brow: INK, moustache: true, gamcha: true, forearm: "sleeve" },
  kamal: { skin: "#d8a678", headwear: "hair", cloth: "#2b1d33", top: "#7f9a55", topLight: "#a9bf7c", bottom: "pants", bottomColor: "#4a4558", hem: "#2b1d33", brow: INK, glasses: true, forearm: "sleeve" },
  gossip: { skin: "#dcae85", headwear: "scarf", cloth: "#d9503f", scarfBorder: "#fff3df", top: "#7f9a55", topLight: "#a9bf7c", bottom: "saree", bottomColor: "#6d8748", hem: "#d9503f", brow: INK, lashes: true, earrings: true, forearm: "sleeve" },
  doctor: { skin: "#d8a678", headwear: "hair", cloth: "#2b1d33", top: "#f4f1ea", topLight: "#dcd6ca", bottom: "coat", bottomColor: "#3b4a6b", hem: "#dcd6ca", brow: INK, glasses: true, stethoscope: true, forearm: "sleeve" },
  shop: { skin: "#c99467", headwear: "topi", cloth: "#2b1d33", beard: "#4a3f55", top: "#f2ead8", topLight: "#d8cfb8", bottom: "lungi", bottomColor: "#2f7f7a", hem: "#e8d9b8", brow: INK, forearm: "sleeve" },
  jahanaraO: { skin: "#d8b08a", headwear: "scarf", cloth: "#5f8f8a", scarfBorder: "#e3a83b", hairBack: "#a39ca6", top: "#5f8f8a", topLight: "#9cc1ba", bottom: "saree", bottomColor: "#4f7d78", hem: "#e3a83b", brow: "#8b8591", glasses: true, wrinkles: true, cane: true, forearm: "sleeve" },
  jamalO: { skin: "#d0a074", headwear: "hair", cloth: "#b7b0bb", top: "#ece1c6", topLight: "#cfc3a4", bottom: "lungi", bottomColor: "#3b5b8c", hem: "#e8d9b8", brow: "#8b8591", moustache: true, wrinkles: true, gamcha: true, forearm: "sleeve" },
};

// ───────── helpers ─────────
function blendEmotion(a: ActorCfg, f: number) {
  const n = 7;
  const acc = { browY: 0, browAngle: 0, lid: 0, blush: 0 };
  for (let k = 0; k < n; k++) {
    const e = EMOTIONS[emotionAt(a, f - k * 2)];
    acc.browY += e.browY / n; acc.browAngle += e.browAngle / n; acc.lid += e.lid / n; acc.blush += e.blush / n;
  }
  return acc;
}
const shade = (hex: string, amt: number) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
};

const Seg: React.FC<{ len: number; color: string }> = ({ len, color }) => (
  <rect x={-6.5} y={-6} width={13} height={len + 8} rx={6.5} fill={color} stroke={INK} strokeWidth={4} />
);
const ArmShape: React.FC<{ side: "L" | "R"; arm: Arm; look: Look }> = ({ side, arm, look }) => {
  const s = side === "L" ? -1 : 1;
  return (
    <g transform={`translate(${s * 50},-287) rotate(${-s * arm.a})`}>
      <g transform={`translate(0,${UPPER}) rotate(${-s * arm.b})`}>
        <Seg len={FORE} color={look.forearm === "skin" ? look.skin : look.top} />
        <circle cy={FORE + 2} r={11.5} fill={look.skin} stroke={INK} strokeWidth={4} />
      </g>
      <Seg len={UPPER} color={look.top} />
    </g>
  );
};

// ───────── face ─────────
const Eye: React.FC<{ uid: string; side: -1 | 1; look: Look; lid: number; px: number; py: number }> = ({ uid, side, look, lid, px, py }) => {
  const rx = 19, ry = 22;
  const L = Math.max(-0.2, Math.min(1, lid));
  const lidY = -ry + 2 * ry * L;
  const clip = `eye-${uid}-${side}`;
  return (
    <g transform={`translate(${side * 40},-2)`}>
      <clipPath id={clip}><ellipse rx={rx} ry={ry} /></clipPath>
      <ellipse rx={rx} ry={ry} fill="#fffdf6" />
      <g clipPath={`url(#${clip})`}>
        <circle cx={px} cy={py} r={11.5} fill={INK} />
        <circle cx={px + 3.5} cy={py - 4.5} r={3.6} fill="#fff" />
        {L > 0.01 && <rect x={-rx - 3} y={-ry - 3} width={rx * 2 + 6} height={lidY + ry + 3} fill={look.skin} />}
      </g>
      <ellipse rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={4} />
      {L > 0.04 && <path d={`M ${-rx},${lidY} Q 0,${lidY + 3} ${rx},${lidY}`} stroke={INK} strokeWidth={4} fill="none" />}
      {look.lashes && <path d={`M ${side * 16},-15 l ${side * 10},-8 M ${side * 19},-8 l ${side * 10},-3`} stroke={INK} strokeWidth={3.5} strokeLinecap="round" />}
      {look.glasses && <circle r={29} fill="rgba(255,255,255,0.18)" stroke={INK} strokeWidth={3.5} />}
    </g>
  );
};

const Mouth: React.FC<{ shape: string; speaking: boolean; rest: string }> = ({ shape, speaking, rest }) => {
  const dark = "#5a2330";
  const line = { stroke: INK, strokeWidth: 4.5, fill: "none", strokeLinecap: "round" as const };
  if (!speaking) {
    if (rest === "smile") return <path d="M -24,-2 Q 0,22 24,-2" {...line} />;
    if (rest === "frown") return <path d="M -17,9 Q 0,-5 17,9" {...line} />;
    if (rest === "o") return <ellipse rx={10} ry={13} fill={dark} stroke={INK} strokeWidth={4} />;
    return <path d="M -14,3 Q 0,6 14,3" {...line} />;
  }
  switch (shape) {
    case "A":
      return (<g><ellipse rx={17} ry={15} fill={dark} stroke={INK} strokeWidth={4} /><ellipse cy={8} rx={10} ry={5} fill="#e0707f" /></g>);
    case "O":
      return <ellipse rx={10} ry={12} fill={dark} stroke={INK} strokeWidth={4} />;
    case "E":
      return <path d="M -22,0 Q 0,14 22,0 Q 0,-4 -22,0 Z" fill={dark} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
    case "teeth":
      return (<g><path d="M -21,-2 Q 0,18 21,-2 Q 0,-6 -21,-2 Z" fill={dark} stroke={INK} strokeWidth={4} strokeLinejoin="round" /><path d="M -15,-1 Q 0,-4 15,-1 L 13,4 Q 0,2 -13,4 Z" fill="#fffdf6" /></g>);
    default:
      return <path d="M -13,2 Q 0,8 13,2" {...line} />;
  }
};

const Head: React.FC<{ shot: Shot; a: ActorCfg; look: Look; f: number; uid: string }> = ({ shot, a, look, f, uid }) => {
  const id = a.id;
  const g = gazeAt(shot, a, f);
  const em = blendEmotion(a, f);
  const emotion: Emotion = emotionAt(a, f);
  const rest = EMOTIONS[emotion].mouth;
  const m = mouthAt(id, f);
  const blink = blinkAt(id, f);
  const lid = em.lid + blink * (1 - em.lid);
  const env = speakEnv(id, f);

  const turn = g.headX * 0.9;
  const fx = turn * 30;
  const fy = g.headY * 10;
  const tilt =
    (a.tilt ?? 0) + g.headX * 2.5 + noise2D(id + "t", f / 40, 0) * 1.8 +
    (emotion === "worried" ? 3 : emotion === "tired" ? -3 : 0) + Math.sin(f / 5.5) * 1.6 * env;
  const bob = Math.sin(f / 4.3) * 2.2 * env;
  const px = g.eyeX * 8.5;
  const py = g.eyeY * 9;

  const RX = 104, RY = 110;
  const holeCx = fx * 0.35;
  const hairCap = (
    <g>
      <path clipPath={`url(#head-${uid})`} d="M -120,-20 C -124,-134 124,-134 120,-20 C 104,-66 70,-84 30,-72 C 6,-96 -40,-80 -64,-62 C -86,-50 -104,-38 -120,-20 Z" fill={look.cloth} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M -60,-100 Q -10,-122 40,-104" stroke="#fff" strokeWidth={5} opacity={0.28} fill="none" strokeLinecap="round" />
    </g>
  );

  return (
    <g transform={`translate(${turn * 8},${-HEAD_CENTER + bob}) rotate(${tilt},0,100)`}>
      {look.hairBack && <circle cx={-92} cy={-98} r={38} fill={look.hairBack} stroke={INK} strokeWidth={SW} />}
      {look.headwear === "longhair" && (
        <path d="M -116,-30 C -150,60 -130,170 -86,196 L 86,196 C 130,170 150,60 116,-30 Z" fill={look.cloth} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      )}
      {look.headwear === "pigtails" &&
        [-1, 1].map((s) => (
          <g key={s}>
            <path d={`M ${s * 100},-20 C ${s * 170},0 ${s * 176},90 ${s * 128},120 C ${s * 120},60 ${s * 112},20 ${s * 96},10 Z`} fill={look.cloth} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
            <rect x={s * 100 - 10} y={-4} width={20} height={20} rx={7} fill={look.ribbon} stroke={INK} strokeWidth={3.5} transform={`rotate(${s * 18},${s * 100},6)`} />
          </g>
        ))}
      {(look.headwear === "hair" || look.headwear === "topi") && (
        <g>
          <circle cx={-RX + 2} cy={10} r={19} fill={look.skin} stroke={INK} strokeWidth={SW} />
          <circle cx={RX - 2} cy={10} r={19} fill={look.skin} stroke={INK} strokeWidth={SW} />
          <path d={`M ${-RX},10 q 8,-2 10,8 M ${RX},10 q -8,-2 -10,8`} stroke={INK} strokeWidth={3} fill="none" />
        </g>
      )}

      {/* head base + flat toon shadow (light from the right) */}
      <clipPath id={`head-${uid}`}><ellipse rx={RX} ry={RY} /></clipPath>
      <ellipse rx={RX} ry={RY} fill={look.skin} />
      <g clipPath={`url(#head-${uid})`}>
        <ellipse rx={RX} ry={RY} fill={shade(look.skin, -34)} opacity={0.5} />
        <ellipse cx={15} cy={-8} rx={RX} ry={RY} fill={look.skin} />
      </g>
      <ellipse rx={RX} ry={RY} fill="none" stroke={INK} strokeWidth={SW} />

      {/* face */}
      <g transform={`translate(${fx},${fy})`}>
        <circle cx={-62} cy={38} r={20} fill={C.blush} opacity={em.blush} />
        <circle cx={62} cy={38} r={20} fill={C.blush} opacity={em.blush} />
        {look.wrinkles && (
          <g stroke={INK} strokeWidth={2.5} opacity={0.55} fill="none" strokeLinecap="round">
            <path d="M -48,-72 Q 0,-82 48,-72" /><path d="M -40,-62 Q 0,-70 40,-62" />
            <path d="M -66,-8 l -14,-6 M -66,2 l -16,2" /><path d="M 66,-8 l 14,-6 M 66,2 l 16,2" />
            <path d="M -34,60 q -6,12 0,24 M 34,60 q 6,12 0,24" />
          </g>
        )}
        <Eye uid={uid} side={-1} look={look} lid={lid} px={px} py={py} />
        <Eye uid={uid} side={1} look={look} lid={lid} px={px} py={py} />
        {look.glasses && <path d="M -11,-4 Q 0,-12 11,-4" stroke={INK} strokeWidth={3.5} fill="none" />}
        <g transform={`translate(-40,${-46 + em.browY}) rotate(${-em.browAngle})`}><path d="M -19,2 Q 0,-8 19,0" stroke={look.brow} strokeWidth={7} fill="none" strokeLinecap="round" /></g>
        <g transform={`translate(40,${-46 + em.browY}) rotate(${em.browAngle})`}><path d="M -19,0 Q 0,-8 19,2" stroke={look.brow} strokeWidth={7} fill="none" strokeLinecap="round" /></g>
        <path d={`M ${turn * 4},12 Q ${turn * 4 - 9},32 ${turn * 4 + 5},34`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        {look.nosePin && <circle cx={turn * 4 + 14} cy={28} r={4.6} fill="#f0b24a" stroke={INK} strokeWidth={2} />}
        {look.beard && (
          <path d="M -86,34 Q -100,124 0,132 Q 100,124 86,34 Q 62,58 34,52 Q 0,62 -34,52 Q -62,58 -86,34 Z" fill={look.beard} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" clipPath={`url(#head-${uid})`} />
        )}
        {look.moustache && (
          <path d="M -30,52 Q -14,40 0,48 Q 14,40 30,52 Q 14,58 0,53 Q -14,58 -30,52 Z" fill={look.cloth} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        )}
        <g transform="translate(0,66)"><Mouth shape={m.shape} speaking={m.speaking} rest={rest} /></g>
      </g>

      {/* hair / scarf / cap */}
      {look.headwear === "scarf" ? (
        <g>
          <path
            fillRule="evenodd" fill={look.cloth} stroke={INK} strokeWidth={SW} strokeLinejoin="round"
            d={`M -122,-6 C -134,-100 -70,-146 0,-146 C 70,-146 134,-100 122,-6 L 130,108 Q 104,142 56,132 L -56,132 Q -104,142 -130,108 Z
                M ${holeCx - 90},4 a 90,100 0 1,0 180,0 a 90,100 0 1,0 -180,0 Z`}
          />
          {look.scarfBorder && <ellipse cx={holeCx} cy={4} rx={96} ry={106} fill="none" stroke={look.scarfBorder} strokeWidth={8} opacity={0.9} />}
          <path d="M -108,-76 Q -60,-120 -8,-126" stroke="#fff" strokeWidth={5} opacity={0.2} fill="none" strokeLinecap="round" />
          {look.flower && (
            <g transform="translate(-84,-92)">
              {[0, 72, 144, 216, 288].map((r) => (<ellipse key={r} cx={0} cy={-13} rx={8} ry={12} fill="#ffd45e" stroke={INK} strokeWidth={3} transform={`rotate(${r})`} />))}
              <circle r={7} fill="#d9503f" stroke={INK} strokeWidth={3} />
            </g>
          )}
        </g>
      ) : (
        <g>
          {hairCap}
          {look.headwear === "topi" && (
            <g>
              <path d="M -92,-62 C -96,-152 96,-152 92,-62 Q 0,-88 -92,-62 Z" fill="#f6f1e4" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
              <path d="M -66,-80 Q 0,-100 66,-80 M -76,-100 Q 0,-122 76,-100" stroke={INK} strokeWidth={2.5} opacity={0.45} fill="none" />
            </g>
          )}
        </g>
      )}
      {look.earrings && [-1, 1].map((s) => <circle key={s} cx={s * 112} cy={78} r={8} fill="#f0b24a" stroke={INK} strokeWidth={3} />)}
    </g>
  );
};

// ───────── body ─────────
const Character: React.FC<{ shot: Shot; a: ActorCfg; frame: number; uid: string }> = ({ shot, a, frame: f, uid }) => {
  const id = a.id;
  const st = actorState(shot, a, f);
  if (!st.visible) return null;
  const look = LOOKS[id];

  if (a.head) {
    // lying in bed: only the head shows above the blanket
    return (
      <g transform={`translate(${st.x},${st.y}) scale(${st.scale})`}>
        <g transform={`translate(0,${HEAD_CENTER - 130})`}>
          <Head shot={shot} a={a} look={look} f={f} uid={uid} />
        </g>
      </g>
    );
  }

  const arms = armsAt(shot, a, f, !!look.cane);
  const seed = id.length * 7;
  const breathe = 1 + Math.sin(f / 21 + seed) * 0.013;
  const sway = Math.sin(f / 67 + seed) * 3 + noise2D(id + "w", f / 50, 2) * 2;
  const stride = st.walk ? Math.sin(st.walk * 0.42) : 0;
  const bob = st.walk ? Math.abs(stride) * -7 : 0;
  const hL = handLocal("L", arms.L);
  const hR = handLocal("R", arms.R);

  const hold = holdAt(a, f);
  const side = hold ? holdHand(hold, a) : null;
  const isLungi = look.bottom === "lungi";
  const isPants = look.bottom === "pants" || look.bottom === "coat";
  const hemY = isLungi ? -48 : -52;

  return (
    <g transform={`translate(${st.x},${st.y}) scale(${st.scale})`}>
      <ellipse cx={0} cy={6} rx={92} ry={15} fill={C.shadow} />
      <g transform={`translate(${sway},${bob})`}>
        {/* legs + shoes */}
        {[-1, 1].map((s) => {
          const swing = stride * 18 * s;
          const lift = st.walk ? Math.max(0, stride * s) * 12 : 0;
          return (
            <g key={s} transform={`translate(${s * 24 + swing},${-lift})`}>
              <rect x={-6} y={-70} width={12} height={64} rx={5} fill={look.skin} stroke={INK} strokeWidth={4} />
              {isPants && <rect x={-13} y={-160} width={26} height={150} rx={9} fill={look.bottomColor} stroke={INK} strokeWidth={4.5} />}
              <path d="M -17,-4 Q -17,-17 -2,-15 Q 14,-14 19,-5 Q 20,3 12,3 L -13,3 Q -18,3 -17,-4 Z" fill={INK} />
            </g>
          );
        })}

        {look.cane && (
          <g>
            <path d={`M ${hL.x},${hL.y} L ${hL.x - 6},0`} stroke={INK} strokeWidth={11} strokeLinecap="round" />
            <path d={`M ${hL.x},${hL.y} L ${hL.x - 6},0`} stroke="#b07a45" strokeWidth={5} strokeLinecap="round" />
          </g>
        )}

        {/* lower garment */}
        {isLungi ? (
          <g>
            <defs>
              <pattern id={`chk-${uid}`} width={26} height={26} patternUnits="userSpaceOnUse">
                <rect width={26} height={26} fill={look.bottomColor} />
                <rect width={13} height={26} fill="#fff" opacity={0.2} />
                <rect width={26} height={13} fill="#fff" opacity={0.2} />
              </pattern>
            </defs>
            <path d="M -50,-158 L 50,-158 L 62,-48 L -62,-48 Z" fill={`url(#chk-${uid})`} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
            <path d="M -61,-58 L 61,-58 L 62,-48 L -62,-48 Z" fill={look.hem} stroke={INK} strokeWidth={3} />
          </g>
        ) : look.bottom === "coat" ? (
          <g>
            <path d="M -52,-170 L -62,-72 L 62,-72 L 52,-170 Z" fill={look.top} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
            <path d="M 0,-170 V -72" stroke={INK} strokeWidth={3} opacity={0.5} />
            <path d="M -48,-112 h 26 v 22 h -26 Z" fill="none" stroke={INK} strokeWidth={3} opacity={0.5} />
          </g>
        ) : isPants ? null : (
          <g>
            <path d={`M -50,-162 Q -76,-100 -84,${hemY} L 84,${hemY} Q 76,-100 50,-162 Z`} fill={look.bottomColor} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
            <path d={`M -83,${hemY - 10} L 83,${hemY - 10} L 84,${hemY} L -84,${hemY} Z`} fill={look.hem} stroke={INK} strokeWidth={3} />
          </g>
        )}

        {/* torso */}
        <g transform={`translate(0,-150) scale(1,${breathe}) translate(0,150)`}>
          <clipPath id={`torso-${uid}`}><path d="M -54,-285 Q 0,-308 54,-285 L 48,-148 L -48,-148 Z" /></clipPath>
          <path d="M -54,-285 Q 0,-308 54,-285 L 48,-148 L -48,-148 Z" fill={look.top} />
          <g clipPath={`url(#torso-${uid})`}>
            <rect x={-60} y={-300} width={34} height={160} fill={shade(look.top, -30)} opacity={0.4} />
            {look.bottom === "saree" && <path d="M -54,-290 L -18,-290 L 56,-170 L 56,-140 L 10,-140 Z" fill={look.topLight} opacity={0.75} />}
            {look.bottom === "dress" && <path d="M -30,-290 L 30,-290 L 22,-250 L -22,-250 Z" fill={look.topLight} opacity={0.55} />}
            {(look.bottom === "lungi" || look.bottom === "pants") && (
              <g>
                <path d="M 0,-296 L 0,-148" stroke={INK} strokeWidth={3} opacity={0.5} />
                <circle cx={9} cy={-250} r={3} fill={INK} /><circle cx={9} cy={-214} r={3} fill={INK} /><circle cx={9} cy={-178} r={3} fill={INK} />
              </g>
            )}
            {look.bottom === "coat" && <path d="M 0,-296 L 0,-148 M -30,-290 L 0,-250 L 30,-290" stroke={INK} strokeWidth={3} fill="none" opacity={0.55} />}
          </g>
          <path d="M -54,-285 Q 0,-308 54,-285 L 48,-148 L -48,-148 Z" fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        </g>

        {look.stethoscope && (
          <g>
            <path d="M -24,-300 Q -40,-220 0,-212 Q 40,-220 24,-300" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
            <circle cx={0} cy={-208} r={11} fill="#9aa0a8" stroke={INK} strokeWidth={4} />
          </g>
        )}

        {/* neck */}
        <rect x={-15} y={-312} width={30} height={30} fill={look.skin} stroke={INK} strokeWidth={4} />
        <rect x={-11} y={-314} width={22} height={10} fill={look.skin} />

        <g>
          <ArmShape side="L" arm={arms.L} look={look} />
          <ArmShape side="R" arm={arms.R} look={look} />
        </g>
        <Head shot={shot} a={a} look={look} f={f} uid={uid} />

        {look.gamcha && <Gamcha f={f} />}

        {/* held prop – attached to the hand with forward kinematics */}
        {hold && (
          <g transform={side === "both" ? `translate(${(hL.x + hR.x) / 2},${(hL.y + hR.y) / 2})` : side === "L" ? `translate(${hL.x},${hL.y})` : `translate(${hR.x},${hR.y})`}>
            <HeldProp kind={hold} f={f} />
          </g>
        )}
      </g>
    </g>
  );
};

export default Character;
