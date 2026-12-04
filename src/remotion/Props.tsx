import React from "react";
import { noise2D } from "@remotion/noise";
import { C } from "./theme";
import { PropId } from "./types";

const INK = C.ink;

// ───────── animals (hens / rooster) – drawn in the same ink + flat-fill style ─────────
export const HenArt: React.FC<{ color: string; f: number; seed: number; mode: "peck" | "walk" | "stand"; crow?: boolean }> = ({ color, f, seed, mode, crow }) => {
  const dark = "#6d3a22";
  const cyc = (f + seed * 17) % 56;
  const peck = mode === "peck" ? (cyc < 14 ? Math.sin((cyc / 14) * Math.PI) : 0) : 0;
  const idle = Math.sin(f / 9 + seed) * 2;
  const step = mode === "walk" ? Math.sin(f * 0.35 + seed) : 0;
  const headRot = peck * 62 + (crow ? -34 : idle);
  const lift = crow ? -10 : 0;
  return (
    <g>
      <ellipse cx={0} cy={4} rx={54} ry={9} fill={C.shadow} />
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 11 + step * s * 7},0)`}>
          <path d="M 0,-24 L 0,-2 M 0,-2 l -9,5 M 0,-2 l 0,7 M 0,-2 l 9,5" stroke={INK} strokeWidth={5} strokeLinecap="round" fill="none" />
          <path d="M 0,-24 L 0,-2 M 0,-2 l -9,5 M 0,-2 l 0,7 M 0,-2 l 9,5" stroke="#e3a83b" strokeWidth={2.4} strokeLinecap="round" fill="none" />
        </g>
      ))}
      <g transform={`translate(0,${lift + peck * 4})`}>
        {/* tail */}
        {[-24, 0, 22].map((a, i) => (
          <path key={i} d="M -34,-52 Q -78,-72 -70,-108 Q -52,-84 -26,-66 Z" fill={i === 1 ? dark : color} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" transform={`rotate(${a},-34,-52)`} />
        ))}
        {/* body */}
        <ellipse cx={0} cy={-48} rx={50} ry={38} fill={color} stroke={INK} strokeWidth={4.5} />
        <path d="M -48,-44 Q -30,-14 10,-12 Q 38,-14 48,-44 Q 20,-20 -48,-44 Z" fill={dark} opacity={0.35} />
        <ellipse cx={-6} cy={-46} rx={26} ry={17} fill={dark} opacity={0.55} stroke={INK} strokeWidth={3} transform="rotate(-12,-6,-46)" />
        <path d="M -24,-48 q 14,8 28,2" stroke={INK} strokeWidth={2.5} fill="none" opacity={0.6} />
        {/* neck + head */}
        <g transform={`translate(30,-62) rotate(${headRot})`}>
          <path d="M -12,10 L -8,-34 L 14,-34 L 20,10 Z" fill={color} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <g transform="translate(6,-44)">
            <circle r={19} fill={color} stroke={INK} strokeWidth={4.5} />
            {[-9, 0, 9].map((x, i) => (
              <circle key={i} cx={x - 2} cy={-19 - (i === 1 ? 4 : 0)} r={7} fill="#d9503f" stroke={INK} strokeWidth={3} />
            ))}
            <path d={crow ? "M 15,-4 L 38,-10 L 17,0 Z" : "M 16,-3 L 36,2 L 16,8 Z"} fill="#f0b24a" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
            {crow && <path d="M 16,2 L 36,10 L 14,8 Z" fill="#f0b24a" stroke={INK} strokeWidth={3} strokeLinejoin="round" />}
            <ellipse cx={8} cy={14} rx={5} ry={8} fill="#d9503f" stroke={INK} strokeWidth={2.5} />
            <circle cx={5} cy={-5} r={4} fill={INK} />
            <circle cx={6.4} cy={-6.4} r={1.4} fill="#fff" />
          </g>
        </g>
      </g>
    </g>
  );
};

export const RoosterArt: React.FC<{ f: number; seed: number; crow: boolean }> = ({ f, seed, crow }) => {
  const sway = Math.sin(f / 11 + seed) * 1.5;
  return (
    <g transform={`rotate(${sway})`}>
      {[-34, -18, -2, 14, 28].map((a, i) => (
        <path key={i} d="M -30,-70 Q -110,-110 -96,-190 Q -64,-130 -22,-84 Z" fill={["#2f7f7a", "#3a6ea5", "#7f9a55", "#2f7f7a", "#a14f63"][i]} stroke={INK} strokeWidth={4} strokeLinejoin="round" transform={`rotate(${a},-30,-70)`} />
      ))}
      <HenArt color="#b4472a" f={f} seed={seed} mode="stand" crow={crow} />
    </g>
  );
};

export const PotArt: React.FC<{ big?: boolean }> = ({ big }) => (
  <g transform={`scale(${big ? 1.3 : 1})`}>
    <ellipse cx={0} cy={4} rx={50} ry={9} fill={C.shadow} />
    <path d="M -34,-62 Q -52,-26 -28,0 L 28,0 Q 52,-26 34,-62 Z" fill="#b5603a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -44,-34 Q 0,-26 44,-34" stroke={INK} strokeWidth={3} opacity={0.4} fill="none" />
    <ellipse cx={0} cy={-62} rx={36} ry={9} fill="#6d3a22" stroke={INK} strokeWidth={5} />
    <path d="M -46,-40 Q -50,-20 -34,-8" stroke="#fff" strokeWidth={4} opacity={0.2} fill="none" strokeLinecap="round" />
  </g>
);

// ───────── held props (origin = hand centre) ─────────
export const HeldProp: React.FC<{ kind: PropId; f: number }> = ({ kind, f }) => {
  const sw = Math.sin(f / 7) * 1.5;
  switch (kind) {
    case "hen2":
      return (
        <g transform={`translate(8,-4) rotate(${sw})`}>
          <g transform="translate(-18,-8) scale(0.62)"><HenArt color="#c9733d" f={f} seed={1} mode="stand" /></g>
          <g transform="translate(40,10) scale(0.42)"><HenArt color="#d6a25b" f={f} seed={2} mode="stand" /></g>
        </g>
      );
    case "hen1":
      return <g transform="translate(10,-4) scale(0.6)"><HenArt color="#c9733d" f={f} seed={1} mode="stand" /></g>;
    case "handi":
      return <g transform="translate(0,-2)"><PotArt /></g>;
    case "handiBig":
      return <g transform="translate(0,-2)"><PotArt big /></g>;
    case "lid":
      return (
        <g transform="translate(0,-6)">
          <circle r={36} fill="#9aa0a8" stroke={INK} strokeWidth={4} />
          <circle r={26} fill="none" stroke={INK} strokeWidth={2.5} opacity={0.4} />
          <circle r={7} fill="#6b7078" stroke={INK} strokeWidth={3} />
          <path d="M -26,-18 Q -10,-30 8,-30" stroke="#fff" strokeWidth={4} opacity={0.4} fill="none" strokeLinecap="round" />
        </g>
      );
    case "khata":
      return (
        <g transform="translate(-4,-22) rotate(-10)">
          <rect x={-28} y={-38} width={56} height={76} rx={4} fill="#7a4a3a" stroke={INK} strokeWidth={4} />
          <rect x={-28} y={-38} width={10} height={76} fill="#5b3428" stroke={INK} strokeWidth={4} />
          <rect x={-12} y={-24} width={30} height={24} rx={3} fill="#fff3df" stroke={INK} strokeWidth={3} />
          <path d="M -7,-16 H 13 M -7,-9 H 9" stroke={INK} strokeWidth={2.5} opacity={0.6} />
        </g>
      );
    case "tray":
      return (
        <g transform="translate(0,-12)">
          <ellipse cx={0} cy={4} rx={86} ry={20} fill="#c79a52" stroke={INK} strokeWidth={4.5} />
          <ellipse cx={0} cy={-2} rx={72} ry={14} fill="#e8c981" stroke={INK} strokeWidth={3} />
          <path d="M -50,-8 Q 0,-34 50,-8 Q 0,2 -50,-8 Z" fill="#fff3d6" stroke={INK} strokeWidth={3} />
        </g>
      );
    case "shirt":
      return (
        <g transform="translate(0,-34) rotate(-6)">
          <path d="M -26,-30 L -10,-36 Q 0,-26 10,-36 L 26,-30 L 40,-6 L 28,2 L 22,-8 L 22,34 L -22,34 L -22,-8 L -28,2 L -40,-6 Z" fill="#fffaf0" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <circle cx={0} cy={-6} r={2.6} fill={INK} /><circle cx={0} cy={8} r={2.6} fill={INK} /><circle cx={0} cy={22} r={2.6} fill={INK} />
          <path d={`M 40,-6 q 18,${14 + sw * 2} 6,40`} stroke="#d9503f" strokeWidth={2.6} fill="none" strokeLinecap="round" />
        </g>
      );
    case "phone":
      return (
        <g transform="translate(6,-20) rotate(14)">
          <rect x={-12} y={-24} width={24} height={46} rx={7} fill="#2b2433" stroke={INK} strokeWidth={3.5} />
          <rect x={-8} y={-19} width={16} height={32} rx={3} fill="#9ad0ff" />
        </g>
      );
    case "plate":
      return (
        <g transform="translate(0,-8)">
          <ellipse rx={46} ry={12} fill="#fffaf0" stroke={INK} strokeWidth={4} />
          <ellipse cx={-10} cy={-3} rx={22} ry={7} fill="#fff3d6" stroke={INK} strokeWidth={2.5} />
          <ellipse cx={18} cy={-3} rx={13} ry={6} fill="#d9503f" stroke={INK} strokeWidth={2.5} />
        </g>
      );
    case "tasbih":
      return (
        <g transform="translate(0,2)">
          {Array.from({ length: 12 }).map((_, i) => (
            <circle key={i} cx={Math.sin(i * 0.5 + f / 30) * 5 + Math.sin(i / 11 * Math.PI) * 6} cy={i * 8} r={4.2} fill="#7a4a3a" stroke={INK} strokeWidth={2} />
          ))}
        </g>
      );
    case "bag":
      return (
        <g transform={`translate(0,0) rotate(${sw})`}>
          <rect x={-26} y={4} width={52} height={60} rx={10} fill="#3b5b8c" stroke={INK} strokeWidth={4} />
          <path d="M -26,26 Q 0,40 26,26" stroke={INK} strokeWidth={3} fill="none" />
          <rect x={-8} y={34} width={16} height={12} rx={3} fill="#e3a83b" stroke={INK} strokeWidth={2.5} />
          <path d="M -14,4 Q 0,-16 14,4" stroke={INK} strokeWidth={4} fill="none" />
        </g>
      );
  }
};

export const Gamcha: React.FC<{ f: number }> = ({ f }) => (
  <g transform={`translate(34,-296) rotate(${-8 + Math.sin(f / 30) * 1.2})`}>
    <path d="M -18,-4 L 18,-4 L 24,86 L -16,86 Z" fill="#d9503f" stroke={INK} strokeWidth={4} />
    <path d="M -17,18 H 20 M -16,44 H 22 M -15,68 H 23 M -6,-4 V 86 M 7,-4 V 86" stroke="#fff3df" strokeWidth={3} opacity={0.8} />
  </g>
);

export const noiseJitter = (id: string, f: number) => noise2D(id, f / 30, 0);
