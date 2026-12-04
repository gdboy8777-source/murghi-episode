import React from "react";
import { random } from "remotion";
import { C, TOD, Tod } from "./theme";
import { Shot } from "./types";
import { FONT } from "./fonts";
import { HenArt, PotArt } from "./Props";
import { Bamboo, Banana, FgLeaf, FgPot, Grass, INK, LampGlow, Lantern, Fence, Palm, Shed, Sky, TinHouse, Tree, Window } from "./bgKit";

type BG = { tod: Tod; f: number; v?: string; shot: Shot; p: number };
const lampOf = (tod: Tod) => TOD[tod].lamp;
const bedXOf = (shot: Shot) => shot.cast.find((c) => c.id === "narr4")?.x ?? 600;

// ═════════════ YARD (উঠান) – raised plinth, tin do-chala house, kitchen shed, banana, palms, bamboo ═════════════
const Yard: React.FC<BG> = ({ tod, f, v }) => {
  const lamp = lampOf(tod);
  const dusk = tod === "dusk" || tod === "evening" || tod === "night";
  return (
    <g>
      <Sky tod={tod} f={f} y1={660} />
      {/* far tree line */}
      <g opacity={0.9}>
        {[-300, -60, 220, 1020, 1330, 1620, 1900, 2200].map((x, i) => (
          <circle key={i} cx={x} cy={600} r={110 + (i % 3) * 20} fill={i % 2 ? "#6f8f6a" : "#7f9d72"} stroke={INK} strokeWidth={4} strokeOpacity={0.4} />
        ))}
        <rect x={-400} y={600} width={2720} height={70} fill="#6f8f6a" />
      </g>
      <Palm x={1010} y={690} s={0.9} f={f} seed={1} />
      <Palm x={1560} y={680} s={1.05} f={f} seed={2} />
      <Palm x={1850} y={690} s={0.8} f={f} seed={3} />
      <Bamboo x={-120} y={700} s={0.9} f={f} />
      <Tree x={1180} y={690} s={0.8} f={f} seed={4} col="#6a9150" />
      {/* ground */}
      <defs>
        <linearGradient id="yground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c9a572" /><stop offset="1" stopColor="#a47d4e" /></linearGradient>
      </defs>
      <rect x={-400} y={690} width={2720} height={700} fill="url(#yground)" />
      <rect x={-400} y={650} width={2720} height={50} fill="#8fae5c" />
      <Grass x0={-300} x1={2200} y={668} n={46} seed="yg" />
      <line x1={-400} x2={2320} y1={700} y2={700} stroke={INK} strokeWidth={6} />
      <g fill="#dcc08e" stroke={INK} strokeOpacity={0.15} strokeWidth={3}>
        <ellipse cx={500} cy={880} rx={380} ry={50} /><ellipse cx={1400} cy={940} rx={420} ry={60} /><ellipse cx={980} cy={1040} rx={500} ry={50} />
      </g>
      {v === "road" && <path d="M 600,700 L 1320,700 L 1960,1120 L -80,1120 Z" fill="#dcc08e" stroke={INK} strokeOpacity={0.3} strokeWidth={4} />}
      <Fence x0={-400} x1={20} y={700} />
      <TinHouse x={30} y={640} s={0.98} f={f} lit={lamp > 0.6 ? 1 : lamp > 0.3 ? 0.5 : 0} />
      <Shed x={1330} y={655} s={1.0} f={f} fire={1} />
      <Banana x={1230} y={700} s={0.95} f={f} seed={1} />
      <Banana x={1290} y={706} s={0.7} f={f} seed={4} />
      {/* tube-well */}
      <g transform="translate(1100,700)">
        <rect x={-30} y={-30} width={60} height={30} fill="#9aa0a8" stroke={INK} strokeWidth={5} />
        <rect x={-9} y={-150} width={18} height={124} fill="#6b7078" stroke={INK} strokeWidth={5} />
        <path d="M -9,-140 H -60 L -70,-120" stroke={INK} strokeWidth={9} strokeLinecap="round" fill="none" />
        <path d="M -9,-140 H 40 Q 50,-120 38,-100" stroke="#6b7078" strokeWidth={9} strokeLinecap="round" fill="none" />
      </g>
      {v === "rice" && (
        <g>
          <ellipse cx={800} cy={830} rx={420} ry={60} fill="#e8c981" stroke={INK} strokeWidth={5} />
          <ellipse cx={800} cy={826} rx={380} ry={48} fill="#fff1c9" />
          {Array.from({ length: 120 }).map((_, i) => <circle key={i} cx={800 + (random("ra" + i) - 0.5) * 700} cy={826 + (random("rb" + i) - 0.5) * 80} r={2.4} fill="#e0b862" />)}
        </g>
      )}
      {dusk && <LampGlow x={420} y={540} r={500} o={lamp * 0.7} f={f} />}
      {tod === "night" && Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={200 + random("ff" + i) * 1600 + Math.sin(f / 30 + i) * 30} cy={700 + random("fy" + i) * 300 + Math.cos(f / 25 + i) * 20} r={3.4} fill="#e8ff9a" opacity={0.4 + 0.5 * Math.abs(Math.sin(f / 12 + i))} />)}
    </g>
  );
};

// ═════════════ KITCHEN (রান্নাঘর) – mud walls, chula, pots, shelf, firewood ═════════════
const Kitchen: React.FC<BG> = ({ tod, f }) => {
  const steam = (cx: number, cy: number, k: number) =>
    [0, 1, 2].map((i) => {
      const t = ((f * 0.9 + i * 24 + k * 11) % 72) / 72;
      return <circle key={i} cx={cx + Math.sin(t * 6 + i) * 14} cy={cy - t * 150} r={14 + t * 26} fill="#fffaf0" opacity={0.5 * (1 - t)} />;
    });
  return (
    <g>
      <rect x={-400} y={-300} width={2720} height={1000} fill="#c7a077" />
      <g fill="#b88f68" opacity={0.7}>{[[200, 160, 160, 90], [820, 520, 220, 80], [1500, 220, 200, 110], [1800, 560, 150, 70]].map(([x, y, w, h], i) => <ellipse key={i} cx={x} cy={y} rx={w} ry={h} />)}</g>
      <rect x={-400} y={-300} width={2720} height={380} fill="#6a4a38" />
      <g stroke={INK} strokeWidth={5}>{[-300, 200, 700, 1200, 1700].map((x) => <path key={x} d={`M ${x},80 L ${x + 120},-300`} />)}</g>
      <rect x={-400} y={70} width={2720} height={16} fill="#4b3a3e" stroke={INK} strokeWidth={5} />
      <rect x={-400} y={650} width={2720} height={50} fill="#b88f68" />
      <rect x={-400} y={700} width={2720} height={700} fill="#a9825a" />
      <g stroke={INK} strokeOpacity={0.12} strokeWidth={3}>{[780, 860, 960, 1080].map((y) => <line key={y} x1={-400} x2={2320} y1={y} y2={y} />)}</g>
      <line x1={-400} x2={2320} y1={700} y2={700} stroke={INK} strokeWidth={6} />
      {/* window to the yard */}
      <rect x={760} y={190} width={230} height={290} fill={TOD[tod === "night" ? "night" : "day"].bot} stroke={INK} strokeWidth={8} />
      <path d="M 760,480 L 640,700 L 1110,700 L 990,480 Z" fill="#fff3c4" opacity={0.14} />
      <path d="M 875,190 V 480 M 760,335 H 990" stroke={INK} strokeWidth={7} />
      <circle cx={900} cy={260} r={22} fill="#fff6c9" opacity={0.9} />
      <path d="M 760,480 L 800,400 L 850,480 Z M 900,480 L 960,380 L 990,480 Z" fill="#6f8f6a" opacity={0.7} />
      {/* shelf with pots */}
      <rect x={110} y={330} width={520} height={16} rx={4} fill="#8a5a38" stroke={INK} strokeWidth={5} />
      <rect x={140} y={346} width={14} height={50} fill="#8a5a38" stroke={INK} strokeWidth={4} /><rect x={580} y={346} width={14} height={50} fill="#8a5a38" stroke={INK} strokeWidth={4} />
      {[[190, 0.55], [310, 0.7], [440, 0.5], [550, 0.62]].map(([x, s], i) => <g key={i} transform={`translate(${x},330) scale(${s})`}><PotArt /></g>)}
      {/* hanging ladles */}
      <path d="M 660,120 V 230" stroke={INK} strokeWidth={5} />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${690 + i * 30},150) rotate(${Math.sin(f / 40 + i) * 2})`}>
          <path d="M 0,0 V 110" stroke={INK} strokeWidth={5} /><ellipse cx={0} cy={124} rx={16} ry={20} fill="#9aa0a8" stroke={INK} strokeWidth={4} />
        </g>
      ))}
      <path d="M 640,150 H 780" stroke={INK} strokeWidth={6} />
      {/* water pitcher (kolshi) */}
      <g transform="translate(1000,700)">
        <path d="M -40,-100 Q -70,-40 -40,0 H 40 Q 70,-40 40,-100 Q 50,-120 20,-130 H -20 Q -50,-120 -40,-100 Z" fill="#c9733d" stroke={INK} strokeWidth={5} />
      </g>
      {/* firewood */}
      <g transform="translate(120,700)">
        {[[0, 0], [60, 0], [120, 0], [30, -46], [90, -46], [60, -92]].map(([x, y], i) => <circle key={i} cx={x} cy={y - 24} r={30} fill="#8a5a38" stroke={INK} strokeWidth={5} />)}
        {[[0, 0], [60, 0], [120, 0], [30, -46], [90, -46], [60, -92]].map(([x, y], i) => <circle key={i} cx={x} cy={y - 24} r={13} fill="#c9a06a" stroke={INK} strokeWidth={3} />)}
      </g>
      {/* chula (mud stove) with two pots */}
      <g>
        <path d="M 1170,700 L 1214,556 L 1648,556 L 1700,700 Z" fill="#b88b62" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <ellipse cx={1431} cy={556} rx={218} ry={26} fill="#8a6a4c" stroke={INK} strokeWidth={5} />
        <path d="M 1360,700 Q 1360,626 1431,622 Q 1502,626 1502,700 Z" fill="#2b1d33" stroke={INK} strokeWidth={5} />
        {[0, 1, 2].map((i) => <path key={i} d={`M ${1396 + i * 34},700 q ${Math.sin(f / 3 + i) * 6},-${34 + Math.sin(f / 2 + i * 2) * 10} 4,-${60 + i * 6} q 18,34 12,60 Z`} fill={i === 1 ? "#ffd45e" : "#ef7d3b"} stroke={INK} strokeWidth={3} />)}
        <g transform="translate(1330,566) scale(1.25)"><PotArt /></g>
        <g transform="translate(1540,570) scale(0.95)"><PotArt /></g>
        {steam(1330, 440, 0)}{steam(1540, 460, 1)}
        <circle cx={1431} cy={640} r={260 + Math.sin(f / 4) * 8} fill="#ffb25e" opacity={0.16} />
      </g>
      <Lantern x={560} y={430} f={f} />
      <LampGlow x={560} y={500} r={520} o={0.7} f={f} />
    </g>
  );
};

// ═════════════ shared interior shell ═════════════
const Shell: React.FC<{ wall: string; floor: string; shade?: string }> = ({ wall, floor, shade = C.wallShade }) => (
  <g>
    <defs><linearGradient id={`fl-${floor}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={floor} /><stop offset="1" stopColor="#8f6540" /></linearGradient></defs>
    <rect x={-400} y={-300} width={2720} height={1000} fill={wall} />
    <rect x={-400} y={650} width={2720} height={50} fill={shade} />
    <rect x={-400} y={700} width={2720} height={700} fill={`url(#fl-${floor})`} />
    <g stroke={INK} strokeOpacity={0.14} strokeWidth={3}>
      {[760, 830, 920, 1030, 1160, 1300].map((y) => <line key={y} x1={-400} x2={2320} y1={y} y2={y} />)}
      {[-300, 100, 480, 800, 1100, 1400, 1760, 2200].map((x, i) => <line key={x} x1={960 + (x - 960) * 0.55} y1={700} x2={x * 1.1 - 100} y2={1380} opacity={i % 2 ? 0.7 : 1} />)}
    </g>
    <line x1={-400} x2={2320} y1={700} y2={700} stroke={INK} strokeWidth={6} />
  </g>
);

const Door: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x} y={218} width={240} height={482} fill="#4b3a3e" stroke={INK} strokeWidth={6} />
    <rect x={x + 14} y={232} width={212} height={468} fill="#6e8f86" stroke={INK} strokeWidth={5} />
    <g stroke={INK} strokeWidth={4} fill="#5d7e76"><rect x={x + 32} y={258} width={176} height={190} rx={6} /><rect x={x + 32} y={472} width={176} height={190} rx={6} /></g>
    <circle cx={x + 40} cy={470} r={10} fill="#e6c36c" stroke={INK} strokeWidth={3} />
  </g>
);

const Bed: React.FC<{ x: number; color?: string }> = ({ x, color = "#f1e7da" }) => (
  <g>
    <rect x={x - 210} y={640} width={34} height={330} rx={6} fill="#8a5a38" stroke={INK} strokeWidth={5} />
    <rect x={x + 470} y={800} width={28} height={170} rx={5} fill="#8a5a38" stroke={INK} strokeWidth={5} />
    <rect x={x - 176} y={866} width={656} height={56} fill={color} stroke={INK} strokeWidth={5} />
    <rect x={x - 196} y={920} width={690} height={26} rx={4} fill="#8a5a38" stroke={INK} strokeWidth={5} />
    <ellipse cx={x} cy={852} rx={104} ry={38} fill="#fffaf0" stroke={INK} strokeWidth={5} />
  </g>
);
const Blanket: React.FC<{ x: number; color: string }> = ({ x, color }) => (
  <g>
    <path d={`M ${x - 90},900 Q ${x + 200},846 ${x + 490},890 L ${x + 494},948 L ${x - 90},948 Z`} fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d={`M ${x + 40},888 Q ${x + 60},920 ${x + 30},946 M ${x + 230},872 Q ${x + 250},910 ${x + 220},946`} stroke={INK} strokeWidth={3} opacity={0.35} fill="none" />
  </g>
);

const Frame: React.FC<{ x: number; y: number; w?: number; h?: number }> = ({ x, y, w = 150, h = 190 }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={6} fill="#f6efe2" stroke={INK} strokeWidth={5} />
    <rect x={x + 20} y={y + 24} width={w - 40} height={h * 0.52} fill="#9bb57a" stroke={INK} strokeWidth={4} />
    <path d={`M ${x + 20},${y + 24 + h * 0.52} L ${x + w * 0.4},${y + 70} L ${x + w * 0.62},${y + 100} L ${x + w * 0.76},${y + 84} L ${x + w - 20},${y + 24 + h * 0.52} Z`} fill="#6b8d5a" />
    <circle cx={x + w * 0.74} cy={y + 52} r={11} fill="#f6c453" />
  </g>
);
const Almirah: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x} y={250} width={250} height={450} fill="#8a5a38" stroke={INK} strokeWidth={6} />
    <rect x={x + 16} y={268} width={104} height={414} fill="#a67c4e" stroke={INK} strokeWidth={4} /><rect x={x + 130} y={268} width={104} height={414} fill="#a67c4e" stroke={INK} strokeWidth={4} />
    <circle cx={x + 108} cy={470} r={7} fill="#e6c36c" stroke={INK} strokeWidth={3} /><circle cx={x + 142} cy={470} r={7} fill="#e6c36c" stroke={INK} strokeWidth={3} />
  </g>
);
const Clock: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <g transform={`translate(${x},${y})`}>
    <circle r={50} fill="#fffaf0" stroke={INK} strokeWidth={6} />
    {[0, 90, 180, 270].map((a) => <path key={a} d="M 0,-42 V -34" stroke={INK} strokeWidth={4} transform={`rotate(${a})`} />)}
    <path d="M 0,0 V -26" stroke={INK} strokeWidth={5} strokeLinecap="round" transform={`rotate(${(f / 60) * 6})`} />
    <path d="M 0,0 V -36" stroke={INK} strokeWidth={3} strokeLinecap="round" transform={`rotate(${(f / 6) * 6})`} />
  </g>
);

// ═════════════ DINING ROOM ═════════════
const Dining: React.FC<BG> = ({ tod, f, v }) => (
  <g>
    <Shell wall={C.wall} floor="#b98a5c" />
    <Window x={1010} y={130} w={280} h={290} tod={tod === "night" ? "night" : tod} f={f} />
    <path d="M 1010,436 L 880,700 L 1420,700 L 1290,436 Z" fill="#fff3c4" opacity={0.1} />
    <Frame x={640} y={150} />
    <Clock x={450} y={230} f={f} />
    <rect x={1420} y={170} width={120} height={160} rx={4} fill="#fffaf0" stroke={INK} strokeWidth={5} />
    <rect x={1420} y={170} width={120} height={36} fill="#d9503f" stroke={INK} strokeWidth={5} />
    <g fill={INK} opacity={0.45}>{Array.from({ length: 12 }).map((_, i) => <rect key={i} x={1434 + (i % 4) * 26} y={222 + Math.floor(i / 4) * 30} width={14} height={14} rx={3} />)}</g>
    <Almirah x={60} />
    {v === "closedDoor" ? <Door x={1660} /> : <Almirah x={1620} />}
  </g>
);
const DiningMid: React.FC<BG> = () => (
  <g>
    <rect x={540} y={806} width={1100} height={34} rx={6} fill="#b07a45" stroke={INK} strokeWidth={5} />
    <rect x={556} y={840} width={1068} height={46} fill="#8a5a38" stroke={INK} strokeWidth={5} />
    {[560, 1580].map((x) => <rect key={x} x={x} y={886} width={26} height={90} rx={5} fill="#8a5a38" stroke={INK} strokeWidth={5} />)}
    <rect x={560} y={800} width={1060} height={14} fill="#fffaf0" stroke={INK} strokeWidth={4} opacity={0.9} />
    {[680, 880, 1130, 1380].map((x, i) => (
      <g key={x}>
        <ellipse cx={x} cy={800} rx={56} ry={13} fill="#fffaf0" stroke={INK} strokeWidth={4} />
        <ellipse cx={x - 8} cy={796} rx={26} ry={7} fill={i % 2 ? "#fff3d6" : "#d9503f"} stroke={INK} strokeWidth={2.5} />
      </g>
    ))}
  </g>
);

// ═════════════ JAHANARA'S ROOM / BEDROOM ═════════════
const JRoom: React.FC<BG> = ({ tod, f, v, shot }) => {
  const night = v === "night";
  const bx = bedXOf(shot);
  const lamp = lampOf(tod);
  return (
    <g>
      <Shell wall={night ? "#d9c6aa" : "#e6d3b6"} floor="#a97a52" />
      <Window x={1010} y={130} w={280} h={290} tod={tod} f={f} />
      <Frame x={640} y={160} w={130} h={170} />
      {night ? (
        <Bed x={bx} color="#f1e7da" />
      ) : (
        <g>
          <rect x={56} y={420} width={34} height={410} rx={6} fill="#8a5a38" stroke={INK} strokeWidth={5} />
          <rect x={80} y={560} width={400} height={84} rx={8} fill="#f1e7da" stroke={INK} strokeWidth={5} />
          <rect x={80} y={640} width={400} height={26} fill="#c9876a" stroke={INK} strokeWidth={5} />
          <rect x={112} y={512} width={120} height={50} rx={22} fill="#fffaf0" stroke={INK} strokeWidth={5} />
          <rect x={452} y={620} width={26} height={210} rx={5} fill="#8a5a38" stroke={INK} strokeWidth={5} />
          <path d="M 56,200 H 500 M 56,200 L 40,640 M 500,200 L 520,640" stroke={INK} strokeWidth={4} opacity={0.5} fill="none" />
          <path d="M 56,200 L 40,640 L 120,640 Z M 500,200 L 520,640 L 430,640 Z" fill="#fffaf0" opacity={0.4} stroke={INK} strokeWidth={3} />
        </g>
      )}
      {/* sewing basket on stool */}
      <g transform="translate(1180,700)">
        <rect x={-50} y={-60} width={100} height={60} rx={6} fill="#a67c4e" stroke={INK} strokeWidth={5} />
        <path d="M -40,-60 Q 0,-110 40,-60 Z" fill="#d9503f" stroke={INK} strokeWidth={4} />
        <circle cx={-10} cy={-84} r={9} fill="#fff3df" stroke={INK} strokeWidth={3} /><circle cx={16} cy={-80} r={9} fill="#e3a83b" stroke={INK} strokeWidth={3} />
      </g>
      <Almirah x={1450} />
      {v === "closedDoor" && <Door x={1700} />}
      {night && <LampGlow x={1180} y={560} r={600} o={0.5} f={f} />}
      {!night && lamp > 0.2 && <LampGlow x={880} y={420} r={700} o={lamp * 0.6} f={f} />}
      <Lantern x={900} y={260} f={f} />
    </g>
  );
};

// ═════════════ LIVING ROOM (present day) ═════════════
const Living: React.FC<BG> = ({ tod, f }) => (
  <g>
    <Shell wall="#dde5d2" floor="#b08a63" shade="#c9d3bd" />
    <Window x={1200} y={150} w={250} h={290} tod={tod} f={f} />
    <path d="M 1190,130 Q 1160,300 1170,520 H 1090 Q 1110,300 1100,130 Z M 1460,130 Q 1490,300 1480,520 H 1560 Q 1540,300 1550,130 Z" fill="#d9847f" stroke={INK} strokeWidth={5} />
    <rect x={640} y={230} width={320} height={14} rx={4} fill="#8a5a38" stroke={INK} strokeWidth={5} />
    {[670, 770, 860].map((x, i) => <g key={x}><rect x={x} y={150 + i * 4} width={70} height={80 - i * 4} rx={4} fill="#fffaf0" stroke={INK} strokeWidth={4} /><rect x={x + 10} y={162 + i * 4} width={50} height={46 - i * 4} fill={["#9bb57a", "#e3a83b", "#7fb8d9"][i]} /></g>)}
    <Clock x={460} y={220} f={f} />
    <g>
      <rect x={50} y={520} width={520} height={190} rx={22} fill="#a14f63" stroke={INK} strokeWidth={6} />
      <rect x={30} y={600} width={90} height={160} rx={22} fill="#8d4457" stroke={INK} strokeWidth={6} /><rect x={500} y={600} width={90} height={160} rx={22} fill="#8d4457" stroke={INK} strokeWidth={6} />
      <rect x={110} y={620} width={390} height={100} rx={14} fill="#b9657a" stroke={INK} strokeWidth={5} />
      <rect x={140} y={540} width={110} height={70} rx={18} fill="#e3a83b" stroke={INK} strokeWidth={5} />
    </g>
    <g transform="translate(1700,700)">
      <rect x={-6} y={-380} width={12} height={380} fill="#6b7078" stroke={INK} strokeWidth={5} />
      <path d="M -60,-380 L 60,-380 L 40,-460 L -40,-460 Z" fill="#fff3c4" stroke={INK} strokeWidth={5} />
      <ellipse cx={0} cy={0} rx={50} ry={10} fill="#6b7078" stroke={INK} strokeWidth={5} />
    </g>
    <LampGlow x={1700} y={300} r={520} o={0.2 + lampOf(tod) * 0.7} f={f} />
    <g transform="translate(1860,700)">
      <path d="M -50,0 L 50,0 L 38,100 L -38,100 Z" fill="#6b3e3a" stroke={INK} strokeWidth={5} />
      {[-30, 0, 30].map((a, i) => <ellipse key={i} cx={a * 1.8} cy={-90 - (i % 2) * 24} rx={24} ry={64} fill={i % 2 ? "#4a6b45" : "#5f8352"} stroke={INK} strokeWidth={4} transform={`rotate(${a},${a * 1.8},${-90})`} />)}
    </g>
  </g>
);

// ═════════════ HOSPITAL ═════════════
const Hospital: React.FC<{ ward: boolean } & BG> = ({ ward, f, tod, v, shot, p }) => {
  const flick = 0.85 + 0.15 * Math.abs(Math.sin(f / 7)) * (f % 97 < 4 ? 0.4 : 1);
  const bx = bedXOf(shot);
  const jx = (shot.cast.find((c) => c.id === "jahanara")?.x ?? 1190) + 80;
  const beat = (f % 30) / 30;
  const ecg = Array.from({ length: 40 }).map((_, i) => {
    const t = (i / 40 + beat) % 1;
    const y = t > 0.46 && t < 0.5 ? -26 : t >= 0.5 && t < 0.54 ? 18 : 0;
    return `${i === 0 ? "M" : "L"} ${i * 4},${y}`;
  }).join(" ");
  return (
    <g>
      <Shell wall="#d3e4da" floor={ward ? "#d9d5c5" : "#d6d2c2"} shade="#8fb5a8" />
      <rect x={-400} y={520} width={2720} height={130} fill="#8fb5a8" />
      <line x1={-400} x2={2320} y1={520} y2={520} stroke={INK} strokeWidth={5} />
      <rect x={-400} y={-300} width={2720} height={360} fill="#e9efe9" />
      <g opacity={flick}>
        <rect x={720} y={40} width={480} height={26} rx={8} fill="#fffdf0" stroke={INK} strokeWidth={5} />
        <path d="M 720,66 L 640,360 H 1280 L 1200,66 Z" fill="#fffbd8" opacity={0.12} />
      </g>
      {ward ? (
        <g>
          <Window x={1330} y={150} w={250} h={260} tod="night" f={f} />
          <path d="M -400,110 H 2320" stroke={INK} strokeWidth={5} />
          {[1620, 1760, 1900].map((x, i) => <path key={x} d={`M ${x},112 Q ${x - 30},300 ${x - 10},560 H ${x + 80} Q ${x + 90},300 ${x + 70},112 Z`} fill={i % 2 ? "#a9c7d9" : "#bcd6e3"} stroke={INK} strokeWidth={4} />)}
          {/* monitor */}
          <g transform="translate(760,330)">
            <rect x={-6} y={0} width={12} height={380} fill="#6b7078" stroke={INK} strokeWidth={4} />
            <rect x={-110} y={-110} width={220} height={140} rx={12} fill="#2b2433" stroke={INK} strokeWidth={6} />
            <rect x={-96} y={-96} width={192} height={96} rx={6} fill="#0e1a1c" />
            <g transform="translate(-78,-48)"><path d={ecg} stroke="#7fffa0" strokeWidth={3.5} fill="none" strokeLinejoin="round" /></g>
            <circle cx={78} cy={18} r={5} fill={beat < 0.12 ? "#ff6a5e" : "#5a2b2b"} />
          </g>
          <Bed x={bx} color="#eaf0f2" />
          {/* IV stand */}
          <g transform={`translate(${v === "blood" ? 1330 : bx + 420},0)`}>
            <rect x={-5} y={330} width={10} height={640} fill="#9aa0a8" stroke={INK} strokeWidth={4} />
            <path d="M -50,960 H 50 M -40,970 L 0,930 L 40,970" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
            <path d="M -50,330 H 50" stroke={INK} strokeWidth={6} />
            {v === "blood" ? (
              <g>
                <rect x={-34} y={342} width={68} height={110} rx={16} fill="#f4e3e3" stroke={INK} strokeWidth={5} />
                <rect x={-30} y={452 - 106 * Math.min(1, 0.25 + p * 0.75)} width={60} height={106 * Math.min(1, 0.25 + p * 0.75)} rx={14} fill="#c62f3b" />
                <rect x={-34} y={342} width={68} height={110} rx={16} fill="none" stroke={INK} strokeWidth={5} />
                <path d={`M 0,452 Q 0,640 ${jx - 1330 + 40},760 T ${jx - 1330},810`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
                <path d={`M 0,452 Q 0,640 ${jx - 1330 + 40},760 T ${jx - 1330},810`} stroke="#c62f3b" strokeWidth={4} fill="none" strokeLinecap="round" />
              </g>
            ) : (
              <g>
                <rect x={-30} y={342} width={60} height={96} rx={14} fill="#e8f2f8" stroke={INK} strokeWidth={5} />
                <rect x={-24} y={392} width={48} height={40} rx={10} fill="#bcd9ea" />
                <path d="M 0,438 V 560" stroke={INK} strokeWidth={4} />
                {[0, 1].map((i) => <circle key={i} cx={0} cy={460 + (((f * 2 + i * 40) % 80))} r={4} fill="#bcd9ea" stroke={INK} strokeWidth={2} />)}
              </g>
            )}
          </g>
        </g>
      ) : (
        <g>
          <g>
            <rect x={110} y={250} width={220} height={450} fill="#f6f2e8" stroke={INK} strokeWidth={6} />
            <rect x={130} y={272} width={180} height={190} rx={6} fill="#9fb7c6" stroke={INK} strokeWidth={4} />
            <rect x={1580} y={250} width={220} height={450} fill="#f6f2e8" stroke={INK} strokeWidth={6} />
            <rect x={1600} y={272} width={180} height={190} rx={6} fill="#9fb7c6" stroke={INK} strokeWidth={4} />
          </g>
          <g>
            <rect x={810} y={250} width={300} height={450} fill="#e8e2d2" stroke={INK} strokeWidth={6} />
            <path d="M 960,250 V 700" stroke={INK} strokeWidth={5} />
            <rect x={840} y={290} width={100} height={130} rx={6} fill="#a8c2d0" stroke={INK} strokeWidth={4} /><rect x={980} y={290} width={100} height={130} rx={6} fill="#a8c2d0" stroke={INK} strokeWidth={4} />
            <rect x={840} y={170} width={240} height={56} rx={8} fill="#d9503f" stroke={INK} strokeWidth={5} />
            <text x={960} y={212} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={38} fill="#fff">জরুরি</text>
          </g>
          <rect x={380} y={110} width={380} height={64} rx={10} fill="#fffaf0" stroke={INK} strokeWidth={5} />
          <text x={570} y={156} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={40} fill={C.ink}>সদর হাসপাতাল</text>
          <Clock x={1380} y={230} f={f} />
          {/* bench */}
          <g transform="translate(1180,700)">
            <rect x={0} y={-90} width={380} height={18} rx={5} fill="#9aa0a8" stroke={INK} strokeWidth={5} />
            <rect x={0} y={-150} width={380} height={50} rx={6} fill="#9aa0a8" stroke={INK} strokeWidth={5} />
            {[14, 350].map((x) => <rect key={x} x={x} y={-72} width={14} height={72} fill="#6b7078" stroke={INK} strokeWidth={4} />)}
          </g>
        </g>
      )}
      <LampGlow x={960} y={90} r={700} o={0.35} f={f} />
      {tod === "night" && null}
    </g>
  );
};
const WardMid: React.FC<BG> = ({ shot, v }) => {
  const bx = bedXOf(shot);
  if (!shot.cast.some((c) => c.id === "narr4")) return null;
  return <Blanket x={bx} color={v === "night" || shot.bg === "jroom" ? "#d98a7a" : "#a9c7d9"} />;
};

// ═════════════ MARKET (বাজার) ═════════════
const Market: React.FC<BG> = ({ tod, f }) => (
  <g>
    <Sky tod={tod} f={f} y1={640} />
    <rect x={-400} y={600} width={2720} height={100} fill="#8c9a76" />
    {/* back stalls */}
    {[{ x: 30, c: "#d9503f" }, { x: 640, c: "#e3a83b" }, { x: 1250, c: "#2f7f7a" }].map(({ x, c }, k) => (
      <g key={x}>
        <rect x={x + 40} y={330} width={14} height={370} fill="#8a5a38" stroke={INK} strokeWidth={4} /><rect x={x + 520} y={330} width={14} height={370} fill="#8a5a38" stroke={INK} strokeWidth={4} />
        <rect x={x + 54} y={440} width={466} height={260} fill="#d8c1a0" stroke={INK} strokeWidth={4} />
        <path d={`M ${x},330 L ${x + 80},230 H ${x + 500} L ${x + 580},330 Z`} fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${x + 40 + i * 100},330 L ${x + 90 + i * 70},232`} stroke="#fff3df" strokeWidth={14} opacity={0.5} />)}
        {Array.from({ length: 5 }).map((_, i) => <circle key={i} cx={x + 110 + i * 90} cy={640} r={26} fill={["#d9503f", "#e3a83b", "#7f9a55", "#a14f63", "#e3a83b"][(i + k) % 5]} stroke={INK} strokeWidth={4} />)}
        <path d={`M ${x + 120},330 V 380`} stroke={INK} strokeWidth={3} /><circle cx={x + 120} cy={396} r={14 + Math.sin(f / 6 + k) } fill="#fff3c4" stroke={INK} strokeWidth={3} />
      </g>
    ))}
    {/* crowd silhouettes */}
    {[120, 400, 780, 1090, 1500, 1800].map((x, i) => (
      <g key={x} transform={`translate(${x + Math.sin(f / 40 + i) * 14},700)`} opacity={0.75}>
        <ellipse cx={0} cy={-150} rx={30} ry={34} fill={["#8d4457", "#3b5b8c", "#7f9a55", "#a14f63", "#2f7f7a", "#b4562f"][i]} stroke={INK} strokeWidth={4} />
        <path d="M -40,0 Q -44,-120 0,-120 Q 44,-120 40,0 Z" fill={["#a14f63", "#d8cfb8", "#e3a83b", "#7f9a55", "#d9503f", "#6bb3a8"][i]} stroke={INK} strokeWidth={4} />
      </g>
    ))}
    <rect x={-400} y={700} width={2720} height={700} fill="#b99362" />
    <g fill="#d3b27f" stroke={INK} strokeOpacity={0.15} strokeWidth={3}><ellipse cx={600} cy={900} rx={420} ry={60} /><ellipse cx={1500} cy={1000} rx={400} ry={60} /></g>
    <line x1={-400} x2={2320} y1={700} y2={700} stroke={INK} strokeWidth={6} />
    <rect x={760} y={340} width={440} height={52} rx={10} fill="#fffaf0" stroke={INK} strokeWidth={5} />
    <text x={980} y={378} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={32} fill={C.ink}>দেশি মুরগি · ঈদ বাজার</text>
    {/* bamboo cage with hens */}
    <g transform="translate(1590,800)">
      <rect x={-130} y={-260} width={260} height={260} fill="#d9bd85" opacity={0.55} stroke={INK} strokeWidth={5} />
      {[-130, -87, -43, 0, 43, 87, 130].map((x) => <path key={x} d={`M ${x},-260 V 0`} stroke={INK} strokeWidth={5} />)}
      {[-190, -120, -50].map((y) => <path key={y} d={`M -130,${y - 0} H 130`} stroke={INK} strokeWidth={4} />)}
      <g transform="translate(-60,-6) scale(0.62)"><HenArt color="#c9733d" f={f} seed={5} mode="peck" /></g>
      <g transform="translate(40,-6) scale(0.5)"><HenArt color="#d6a25b" f={f} seed={6} mode="peck" /></g>
      <g transform="translate(-10,-130) scale(0.46)"><HenArt color="#8a5a38" f={f} seed={7} mode="peck" /></g>
      <path d="M -140,-260 H 140" stroke={INK} strokeWidth={9} />
    </g>
  </g>
);
const MarketMid: React.FC<BG> = ({ f }) => (
  <g>
    <rect x={1000} y={806} width={800} height={36} rx={6} fill="#b07a45" stroke={INK} strokeWidth={5} />
    <rect x={1018} y={842} width={764} height={120} fill="#8a5a38" stroke={INK} strokeWidth={5} />
    {[1100, 1280, 1460, 1640].map((x) => <path key={x} d={`M ${x},842 V 962`} stroke={INK} strokeWidth={3} opacity={0.4} />)}
    {/* hanging scale */}
    <g transform={`translate(1160,806) rotate(${Math.sin(f / 18) * 3})`}>
      <path d="M 0,0 V -60 M -50,-20 H 50" stroke={INK} strokeWidth={5} />
      <path d="M -50,-20 L -64,16 H -36 Z M 50,-20 L 36,16 H 64 Z" fill="#9aa0a8" stroke={INK} strokeWidth={4} />
    </g>
  </g>
);

// ═════════════ FIELDS (ধানক্ষেত, দুই বাড়ি) ═════════════
const Fields: React.FC<BG> = ({ tod, f }) => {
  const lamp = lampOf(tod);
  const lit = lamp > 0.6 ? 1 : lamp > 0.3 ? 0.5 : 0;
  return (
    <g>
      <Sky tod={tod} f={f} y1={590} />
      <g opacity={0.95}>
        {[-200, 100, 400, 700, 1000, 1300, 1600, 1900, 2200].map((x, i) => <circle key={i} cx={x} cy={560} r={90 + (i % 3) * 22} fill={i % 2 ? "#6f8f6a" : "#7f9d72"} stroke={INK} strokeWidth={4} strokeOpacity={0.35} />)}
        <rect x={-400} y={560} width={2720} height={40} fill="#6f8f6a" />
      </g>
      <Palm x={720} y={610} s={0.6} f={f} seed={1} />
      <Palm x={1190} y={610} s={0.55} f={f} seed={2} />
      <defs><linearGradient id="fgrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9bb860" /><stop offset="1" stopColor="#6f9446" /></linearGradient></defs>
      <rect x={-400} y={590} width={2720} height={800} fill="url(#fgrass)" />
      {/* rice paddies in perspective */}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <path d={`M -400,${600 + i * 70} H 2320`} stroke={INK} strokeWidth={3} opacity={0.2} />
          {Array.from({ length: 30 }).map((_, k) => <path key={k} d={`M ${-300 + k * 90 + (i % 2) * 40},${620 + i * 72} q 6,-${16 + i * 3} 12,0`} stroke="#fff3a0" strokeWidth={3} fill="none" opacity={0.55} />)}
        </g>
      ))}
      {/* boundary (ail) path between the two homes */}
      <path d="M 920,596 L 1000,596 L 1380,1100 L 540,1100 Z" fill="#dcc08e" stroke={INK} strokeWidth={4} strokeOpacity={0.35} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={956 - i * 6 - 6} y={620 + i * 90} width={12 + i * 3} height={34 + i * 12} fill="#8a5a38" stroke={INK} strokeWidth={4} />)}
      <TinHouse x={90} y={640} s={0.42} f={f} lit={lit} door verandah />
      <TinHouse x={1440} y={640} s={0.42} f={f} lit={lit} wall="#d2c0a2" roof="#7d8aa0" door verandah />
      <Tree x={50} y={640} s={0.4} f={f} seed={3} />
      <Tree x={1860} y={640} s={0.42} f={f} seed={4} />
      {lamp > 0.3 && <LampGlow x={290} y={560} r={420} o={lamp} f={f} />}
      {lamp > 0.3 && <LampGlow x={1640} y={560} r={420} o={lamp} f={f + 20} />}
      {tod === "night" && Array.from({ length: 18 }).map((_, i) => <circle key={i} cx={100 + random("fe" + i) * 1700 + Math.sin(f / 30 + i) * 30} cy={700 + random("fz" + i) * 300 + Math.cos(f / 25 + i) * 20} r={3.6} fill="#e8ff9a" opacity={0.4 + 0.5 * Math.abs(Math.sin(f / 12 + i))} />)}
    </g>
  );
};

// ═════════════ SPLIT SCREEN – phone call ═════════════
const Split: React.FC<BG> = ({ tod, f, shot, p }) => (
  <g>
    <g>
      <clipPath id="splitL"><rect x={-400} y={-300} width={1360} height={1700} /></clipPath>
      <g clipPath="url(#splitL)"><Living tod={tod} f={f} shot={shot} p={p} /></g>
      <clipPath id="splitR"><rect x={960} y={-300} width={1360} height={1700} /></clipPath>
      <g clipPath="url(#splitR)"><g transform="translate(400,0)"><JRoom tod={tod} f={f} shot={shot} p={p} v="phone" /></g></g>
    </g>
    <rect x={950} y={-300} width={20} height={1700} fill={C.ink} />
    <path d="M 560,300 Q 760,120 960,200 T 1400,300" stroke={C.ink} strokeWidth={5} strokeDasharray="4 12" fill="none" strokeLinecap="round" />
    {[0, 1, 2].map((i) => {
      const t = ((f * 0.012 + i / 3) % 1);
      const x = 560 + t * 840;
      const y = 300 - Math.sin(t * Math.PI) * 120 + (t > 0.5 ? 0 : 0);
      return <circle key={i} cx={x} cy={y} r={9} fill="#e3a83b" stroke={C.ink} strokeWidth={3} opacity={0.9} />;
    })}
  </g>
);

// ═════════════ PUBLIC API ═════════════
export const BackLayer: React.FC<{ shot: Shot; frame: number; p: number }> = ({ shot, frame: f, p }) => {
  const a: BG = { tod: shot.tod, f, v: shot.bgVariant, shot, p };
  switch (shot.bg) {
    case "yard": return <Yard {...a} />;
    case "kitchen": return <Kitchen {...a} />;
    case "dining": return <Dining {...a} />;
    case "jroom": return <JRoom {...a} />;
    case "living": return <Living {...a} />;
    case "corridor": return <Hospital ward={false} {...a} />;
    case "ward": return <Hospital ward {...a} />;
    case "market": return <Market {...a} />;
    case "fields": return <Fields {...a} />;
    case "split": return <Split {...a} />;
  }
};

export const MidLayer: React.FC<{ shot: Shot; frame: number; p: number }> = ({ shot, frame: f, p }) => {
  const a: BG = { tod: shot.tod, f, v: shot.bgVariant, shot, p };
  if (shot.bg === "dining" && shot.bgVariant === "closedDoor") return <DiningMid {...a} />;
  if (shot.bg === "market") return <MarketMid {...a} />;
  if (shot.bg === "ward" || (shot.bg === "jroom" && shot.bgVariant === "night")) return <WardMid {...a} />;
  return null;
};

export const FrontLayer: React.FC<{ shot: Shot; frame: number }> = ({ shot, frame: f }) => {
  const kind = shot.fg ?? (["yard", "market", "fields"].includes(shot.bg) ? "leaf" : "pot");
  if (kind === "none") return null;
  return kind === "leaf" ? <FgLeaf f={f} /> : <FgPot f={f} />;
};

export { Banana, Bamboo, Fence };
