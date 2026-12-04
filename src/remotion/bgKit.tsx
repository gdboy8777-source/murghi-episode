import React from "react";
import { random } from "remotion";
import { C, TOD, Tod } from "./theme";

export const INK = C.ink;

// ───────── sky / sun / moon / stars / clouds ─────────
export const Sky: React.FC<{ tod: Tod; f: number; y1?: number; id?: string }> = ({ tod, f, y1 = 700, id = "sky" }) => {
  const t = TOD[tod];
  const night = tod === "night";
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.top} />
          <stop offset="1" stopColor={t.bot} />
        </linearGradient>
        <radialGradient id={id + "sun"}>
          <stop offset="0" stopColor={t.sun ?? "#fff"} stopOpacity={0.9} />
          <stop offset="0.35" stopColor={t.sun ?? "#fff"} stopOpacity={0.35} />
          <stop offset="1" stopColor={t.sun ?? "#fff"} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-400} y={-300} width={2720} height={y1 + 300} fill={`url(#${id})`} />
      {t.sun && !night && (
        <g>
          <circle cx={1480} cy={t.sunY} r={230} fill={`url(#${id}sun)`} />
          <circle cx={1480} cy={t.sunY} r={62} fill={t.sun} stroke={INK} strokeWidth={4} strokeOpacity={0.35} />
        </g>
      )}
      {night && (
        <g>
          {Array.from({ length: 70 }).map((_, i) => (
            <circle key={i} cx={-300 + random(`sx${i}`) * 2500} cy={-200 + random(`sy${i}`) * 700} r={1.6 + random(`sr${i}`) * 2} fill="#fff6d8" opacity={0.4 + 0.5 * Math.abs(Math.sin(f / 30 + i))} />
          ))}
          <circle cx={1500} cy={190} r={150} fill="#fff6d8" opacity={0.08} />
          <circle cx={1500} cy={190} r={58} fill="#fff1c4" stroke={INK} strokeWidth={4} strokeOpacity={0.4} />
          <circle cx={1522} cy={178} r={50} fill={TOD.night.top} opacity={0.55} />
        </g>
      )}
      {!night && [0, 1, 2, 3].map((i) => {
        const x = ((i * 640 + f * (0.25 + i * 0.07)) % 2900) - 500;
        const y = 90 + i * 60 + (i % 2) * 50;
        return (
          <g key={i} transform={`translate(${x},${y})`} opacity={tod === "day" || tod === "morning" ? 0.95 : 0.7}>
            <path d="M 0,40 Q -8,4 36,10 Q 50,-30 96,-4 Q 140,-22 150,22 Q 190,24 178,50 Z" fill={tod === "dusk" || tod === "evening" ? "#f7c6a6" : "#fffaf0"} stroke={INK} strokeWidth={4} strokeOpacity={0.5} strokeLinejoin="round" />
          </g>
        );
      })}
    </g>
  );
};

// ───────── trees ─────────
export const Palm: React.FC<{ x: number; y: number; s?: number; f: number; seed?: number; col?: string }> = ({ x, y, s = 1, f, seed = 0, col = "#5f8352" }) => {
  const sw = Math.sin(f / 42 + seed) * 2.5;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M -10,0 Q 14,-170 -6,-330 L 8,-330 Q 30,-170 14,0 Z" fill="#a98458" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M -4,${-60 - i * 46} q 14,-4 18,0`} stroke={INK} strokeWidth={3} opacity={0.4} fill="none" />)}
      <g transform={`translate(0,-330) rotate(${sw})`}>
        {[-175, -145, -115, -85, -55, -25, 8, -198].map((a, i) => (
          <path key={i} d="M 0,0 Q 70,-60 150,-10 Q 80,-34 0,10 Z" fill={i % 2 ? col : "#4a6b45"} stroke={INK} strokeWidth={4} strokeLinejoin="round" transform={`rotate(${a + Math.sin(f / 30 + i + seed) * 2})`} />
        ))}
        <circle cx={-6} cy={14} r={11} fill="#8a5a38" stroke={INK} strokeWidth={4} /><circle cx={10} cy={18} r={11} fill="#8a5a38" stroke={INK} strokeWidth={4} />
      </g>
    </g>
  );
};

export const Tree: React.FC<{ x: number; y: number; s?: number; f: number; seed?: number; col?: string }> = ({ x, y, s = 1, f, seed = 0, col = "#5f8352" }) => {
  const sw = Math.sin(f / 50 + seed) * 1.4;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M -22,0 Q -14,-110 -30,-190 L 30,-190 Q 14,-110 24,0 Z" fill="#8a5a38" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <g transform={`rotate(${sw},0,-190)`}>
        {[[-90, -230, 100], [80, -240, 96], [0, -310, 120], [-30, -230, 110], [110, -190, 70], [-120, -180, 70]].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill={i % 2 ? "#4a6b45" : col} stroke={INK} strokeWidth={5} />
        ))}
        <path d="M -60,-330 Q -10,-380 50,-340" stroke="#fff" strokeWidth={6} opacity={0.18} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};

export const Banana: React.FC<{ x: number; y: number; s?: number; f: number; seed?: number }> = ({ x, y, s = 1, f, seed = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M -16,0 L -10,-170 L 10,-170 L 16,0 Z" fill="#7f9a55" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {[-70, -35, 0, 35, 70].map((a, i) => (
      <g key={i} transform={`translate(0,-170) rotate(${a + Math.sin(f / 36 + seed + i) * 3})`}>
        <path d="M 0,0 Q 20,-110 0,-210 Q -26,-110 0,0 Z" fill={i % 2 ? "#5f8352" : "#7ea25d"} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
        <path d="M 0,0 L 0,-200" stroke={INK} strokeWidth={2.5} opacity={0.5} />
      </g>
    ))}
    <path d="M 4,-150 q 40,0 40,34 q -34,0 -40,-34 Z" fill="#a74c5a" stroke={INK} strokeWidth={4} />
  </g>
);

export const Bamboo: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {[-60, -26, 6, 38, 66].map((dx, i) => (
      <g key={i} transform={`rotate(${dx / 14 + Math.sin(f / 60 + i) * 1.2},${dx},0)`}>
        <rect x={dx - 7} y={-520 - (i % 2) * 40} width={14} height={520 + (i % 2) * 40} fill="#8fae5c" stroke={INK} strokeWidth={4} />
        {[0, 1, 2, 3, 4, 5].map((k) => <path key={k} d={`M ${dx - 7},${-80 - k * 85} h 14`} stroke={INK} strokeWidth={4} />)}
        {[0, 1, 2].map((k) => <path key={k} d={`M ${dx},${-420 - k * 30 - (i % 2) * 40} q 40,-14 70,6 q -34,8 -70,-6 Z`} fill="#6b8d4a" stroke={INK} strokeWidth={3} />)}
      </g>
    ))}
  </g>
);

export const Grass: React.FC<{ x0: number; x1: number; y: number; n: number; seed?: string; col?: string }> = ({ x0, x1, y, n, seed = "g", col = "#6f9446" }) => (
  <g stroke={INK} strokeWidth={3} strokeOpacity={0.5}>
    {Array.from({ length: n }).map((_, i) => {
      const x = x0 + random(seed + i) * (x1 - x0);
      const yy = y + random(seed + "y" + i) * 40;
      return <path key={i} d={`M ${x},${yy} l -8,-22 l 8,10 l 4,-26 l 4,26 l 8,-12 l -6,24 Z`} fill={col} />;
    })}
  </g>
);

// ───────── houses ─────────
export const TinHouse: React.FC<{ x: number; y: number; s?: number; lit?: number; f: number; wall?: string; roof?: string; door?: boolean; verandah?: boolean }> = ({ x, y, s = 1, lit = 0, f, wall = "#d8c1a0", roof = "#8e9aa8", door = true, verandah = true }) => {
  const fl = 1 + Math.sin(f / 5.5) * 0.04;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {/* plinth (bhita) */}
      <rect x={-10} y={-10} width={940} height={72} fill="#b98a5c" stroke={INK} strokeWidth={5} />
      <rect x={30} y={-230} width={860} height={222} fill={wall} stroke={INK} strokeWidth={5} />
      <g stroke={INK} strokeWidth={3} opacity={0.18}>{[120, 230, 340, 450, 560, 670, 780].map((px) => <path key={px} d={`M ${px},-228 V -10`} />)}</g>
      {door && (
        <g>
          <rect x={390} y={-200} width={150} height={190} fill="#4b3a3e" stroke={INK} strokeWidth={5} />
          <rect x={402} y={-188} width={126} height={178} fill={lit ? "#ffcf86" : "#2b2230"} opacity={lit ? 0.95 : 1} />
          <path d="M 465,-188 V -10" stroke={INK} strokeWidth={4} />
        </g>
      )}
      {[130, 640].map((wx) => (
        <g key={wx}>
          <rect x={wx} y={-180} width={130} height={100} fill={lit ? "#ffd98a" : "#9fb7c6"} stroke={INK} strokeWidth={5} />
          <path d={`M ${wx + 22},-180 V -80 M ${wx + 44},-180 V -80 M ${wx + 66},-180 V -80 M ${wx + 88},-180 V -80 M ${wx + 110},-180 V -80`} stroke={INK} strokeWidth={3.5} />
          {lit > 0 && <circle cx={wx + 65} cy={-130} r={90 * fl} fill="#ffd98a" opacity={0.18 * lit} />}
        </g>
      ))}
      {verandah && [60, 460, 860].map((px) => <rect key={px} x={px - 8} y={-232} width={16} height={222} fill="#a67c4e" stroke={INK} strokeWidth={4} />)}
      {/* corrugated tin do-chala roof */}
      <path d="M -50,-215 L 90,-340 L 830,-340 L 970,-215 L 930,-200 L 30,-200 Z" fill={roof} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <g stroke={INK} strokeWidth={3} opacity={0.28}>{Array.from({ length: 26 }).map((_, i) => <path key={i} d={`M ${-30 + i * 38},-208 L ${100 + i * 28},-336`} />)}</g>
      <path d="M 90,-340 L 830,-340" stroke={INK} strokeWidth={8} />
      <path d="M -30,-222 L 100,-332" stroke="#fff" strokeWidth={5} opacity={0.22} strokeLinecap="round" />
    </g>
  );
};

export const Shed: React.FC<{ x: number; y: number; s?: number; f: number; fire?: number }> = ({ x, y, s = 1, f, fire = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={20} y={-200} width={14} height={200} fill="#a67c4e" stroke={INK} strokeWidth={4} />
    <rect x={430} y={-200} width={14} height={200} fill="#a67c4e" stroke={INK} strokeWidth={4} />
    <rect x={30} y={-180} width={410} height={150} fill="#cfae84" stroke={INK} strokeWidth={4} />
    <path d="M -20,-190 L 40,-290 L 430,-290 L 490,-190 Z" fill="#c4a35e" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <g stroke={INK} strokeWidth={3} opacity={0.3}>{Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M ${-10 + i * 42},-194 L ${46 + i * 31},-286`} />)}</g>
    <ellipse cx={240} cy={-8} rx={92} ry={22} fill="#8a5f3c" stroke={INK} strokeWidth={4} />
    <path d="M 160,-12 Q 170,-70 240,-72 Q 310,-70 320,-12 Z" fill="#a67c4e" stroke={INK} strokeWidth={5} />
    {fire > 0 && (
      <g>
        <ellipse cx={240} cy={-44} rx={46} ry={22} fill="#2b1d33" />
        {[0, 1, 2].map((i) => <path key={i} d={`M ${208 + i * 32},-40 q ${6 + Math.sin(f / 3 + i) * 5},-${26 + Math.sin(f / 2 + i * 2) * 8} 10,-${44 + i * 4} q 12,24 8,44 Z`} fill={i === 1 ? "#ffd45e" : "#ef7d3b"} stroke={INK} strokeWidth={2.5} />)}
        <circle cx={240} cy={-50} r={110 + Math.sin(f / 4) * 6} fill="#ffb25e" opacity={0.18} />
      </g>
    )}
  </g>
);

export const Fence: React.FC<{ x0: number; x1: number; y: number }> = ({ x0, x1, y }) => (
  <g>
    {Array.from({ length: Math.ceil((x1 - x0) / 46) }).map((_, i) => (
      <rect key={i} x={x0 + i * 46} y={y - 110 - (i % 3) * 8} width={18} height={110 + (i % 3) * 8} rx={4} fill="#b79660" stroke={INK} strokeWidth={4} />
    ))}
    <path d={`M ${x0},${y - 70} H ${x1} M ${x0},${y - 30} H ${x1}`} stroke={INK} strokeWidth={6} />
    <path d={`M ${x0},${y - 70} H ${x1} M ${x0},${y - 30} H ${x1}`} stroke="#8a6a3c" strokeWidth={3} />
  </g>
);

export const Window: React.FC<{ x: number; y: number; w: number; h: number; tod: Tod; f: number; cross?: boolean }> = ({ x, y, w, h, tod, f, cross = true }) => {
  const t = TOD[tod];
  const id = `win-${x}-${y}`;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={t.top} /><stop offset="1" stopColor={t.bot} /></linearGradient>
        <clipPath id={id + "c"}><rect x={x} y={y} width={w} height={h} /></clipPath>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill={`url(#${id})`} />
      <g clipPath={`url(#${id}c)`}>
        {tod === "night" ? (
          <g>
            {Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={x + random("wx" + x + i) * w} cy={y + random("wy" + i) * h * 0.7} r={2} fill="#fff6d8" opacity={0.5 + 0.4 * Math.sin(f / 20 + i)} />)}
            <circle cx={x + w * 0.72} cy={y + h * 0.28} r={20} fill="#fff1c4" />
          </g>
        ) : (
          <circle cx={x + w * 0.75} cy={y + h * 0.35} r={26} fill={t.sun ?? "#fff"} opacity={0.85} />
        )}
        <path d={`M ${x},${y + h} L ${x + w * 0.2},${y + h * 0.66} L ${x + w * 0.45},${y + h} Z M ${x + w * 0.5},${y + h} L ${x + w * 0.8},${y + h * 0.58} L ${x + w},${y + h} Z`} fill="#47634a" opacity={0.55} />
      </g>
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={INK} strokeWidth={8} />
      {cross && <path d={`M ${x + w / 2},${y} V ${y + h} M ${x},${y + h * 0.5} H ${x + w}`} stroke={INK} strokeWidth={7} />}
      <rect x={x - 14} y={y + h} width={w + 28} height={16} rx={4} fill="#a88259" stroke={INK} strokeWidth={5} />
    </g>
  );
};

export const LampGlow: React.FC<{ x: number; y: number; r: number; o: number; f: number }> = ({ x, y, r, o, f }) => {
  const fl = 1 + Math.sin(f / 5.5) * 0.04 + Math.sin(f / 2.3) * 0.02;
  return (
    <g>
      <defs>
        <radialGradient id={`lg-${x}-${y}`}>
          <stop offset="0" stopColor={C.lamp} stopOpacity={0.6 * o} />
          <stop offset="0.5" stopColor={C.lamp} stopOpacity={0.17 * o} />
          <stop offset="1" stopColor={C.lamp} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r * fl} fill={`url(#lg-${x}-${y})`} />
    </g>
  );
};

export const Lantern: React.FC<{ x: number; y: number; f: number; s?: number }> = ({ x, y, f, s = 1 }) => {
  const fl = 1 + Math.sin(f / 5.5) * 0.05;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M -20,0 H 20 M 0,0 V 34" stroke={INK} strokeWidth={5} />
      <path d="M -14,34 H 14 L 20,90 H -20 Z" fill="#ffd98a" stroke={INK} strokeWidth={5} />
      <circle cx={0} cy={66} r={20 * fl} fill="#fff3c4" opacity={0.75} />
      <rect x={-22} y={88} width={44} height={10} rx={3} fill={INK} />
    </g>
  );
};

// foreground (depth 1.45) pieces
export const FgLeaf: React.FC<{ f: number }> = ({ f }) => {
  const sw = Math.sin(f / 38) * 2.5;
  return (
    <g opacity={0.96}>
      <g transform={`translate(1990,1120) rotate(${-28 + sw}) scale(0.62)`}>
        <path d="M 0,0 Q 120,-260 20,-560 Q -150,-300 0,0 Z" fill="#4a6b45" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 0,0 L 18,-540" stroke={INK} strokeWidth={4} opacity={0.5} />
      </g>
      <g transform={`translate(1880,1160) rotate(${-8 - sw}) scale(0.6)`}>
        <path d="M 0,0 Q 100,-220 -10,-480 Q -130,-250 0,0 Z" fill="#5f8352" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      </g>
      <g transform={`translate(-60,1140) rotate(${24 - sw}) scale(0.62)`}>
        <path d="M 0,0 Q -110,-240 -10,-520 Q 140,-280 0,0 Z" fill="#4a6b45" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      </g>
    </g>
  );
};
export const FgPot: React.FC<{ f: number }> = ({ f }) => {
  const sway = Math.sin(f / 38) * 2.5;
  return (
    <g opacity={0.95}>
      <g transform="translate(40,1050)">
        <path d="M -60,0 L 60,0 L 46,150 L -46,150 Z" fill="#6b3e3a" stroke={INK} strokeWidth={6} />
        <rect x={-70} y={-14} width={140} height={26} rx={8} fill="#7e4a42" stroke={INK} strokeWidth={6} />
        <g transform={`rotate(${sway},0,-10)`}>
          {[-40, -18, 0, 20, 42].map((a, i) => (
            <ellipse key={i} cx={a * 3.4} cy={-150 - (i % 2) * 40} rx={34} ry={64} fill={i % 2 ? "#4a6b45" : "#5f8352"} stroke={INK} strokeWidth={5} transform={`rotate(${a * 1.1},${a * 3.4},${-150 - (i % 2) * 40})`} />
          ))}
        </g>
      </g>
    </g>
  );
};
