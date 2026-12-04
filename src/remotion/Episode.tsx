import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame } from "remotion";
import Character from "./Character";
import { BackLayer, FrontLayer, MidLayer } from "./Backgrounds";
import { Bubbles } from "./SpeechBubble";
import { Soundtrack } from "./Soundtrack";
import { HenArt, PotArt, RoosterArt } from "./Props";
import { actorState, handheld, headTopPos } from "./actors";
import { CHARS, DURATION, SHOTS, SHOT_RANGES, shotIndexAt } from "./script";
import { Point, Shot } from "./types";
import { C, FPS, H, TOD, W } from "./theme";
import { FONT } from "./fonts";
import "./fonts";

export type EpisodeProps = {
  /** 0 = tripod, 1 = natural handheld, 2 = documentary shaky */
  handheld: number;
  bubbles: boolean;
  boil: boolean; // hand-drawn "line boil" on characters
  grain: boolean;
  audio: boolean;
};
export const defaultEpisodeProps: EpisodeProps = { handheld: 1, bubbles: true, boil: true, grain: true, audio: true };

function cameraAt(shot: Shot, p: number) {
  const k = shot.cam;
  if (k.length === 1) return { cx: k[0][1], cy: k[0][2], z: k[0][3] };
  let i = 0;
  while (i < k.length - 2 && p >= k[i + 1][0]) i++;
  const a = k[i], b = k[i + 1];
  const t = interpolate(p, [a[0], b[0]], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  return { cx: a[1] + (b[1] - a[1]) * t, cy: a[2] + (b[2] - a[2]) * t, z: a[3] + (b[3] - a[3]) * t };
}

const GRADE: Record<string, [string, number]> = {
  morning: ["255,214,150", 0.16],
  day: ["255,236,200", 0.1],
  dusk: ["255,140,80", 0.3],
  evening: ["120,60,120", 0.4],
  night: ["16,26,84", 0.66],
};

export const Episode: React.FC<Partial<EpisodeProps>> = (props) => {
  const p = { ...defaultEpisodeProps, ...props };
  const f = useCurrentFrame();

  const si = shotIndexAt(f);
  const shot = SHOTS[si];
  const range = SHOT_RANGES[si];
  const prog = (f - range.from) / Math.max(1, range.to - range.from);

  const base = cameraAt(shot, prog);
  const tense = shot.id === "s17" || shot.id === "s27" ? 1.7 : 1;
  const hd = handheld(f, p.handheld * tense);
  const z = base.z * hd.zoom;

  const layerTransform = (depth: number) => {
    const zd = 1 + (z - 1) * depth;
    const cxd = W / 2 + (base.cx - W / 2) * depth;
    const cyd = H / 2 + (base.cy - H / 2) * depth;
    return `translate(${W / 2 + hd.dx}px, ${H / 2 + hd.dy}px) rotate(${hd.rot}deg) scale(${zd}) translate(${-cxd}px, ${-cyd}px)`;
  };
  const project = (pt: Point): Point => {
    const r = (hd.rot * Math.PI) / 180;
    const x = (pt.x - base.cx) * z;
    const y = (pt.y - base.cy) * z;
    return { x: W / 2 + hd.dx + x * Math.cos(r) - y * Math.sin(r), y: H / 2 + hd.dy + x * Math.sin(r) + y * Math.cos(r) };
  };

  // draw order = depth (feet y)
  type Item = { y: number; node: React.ReactNode };
  const items: Item[] = [];
  shot.cast.forEach((a) => {
    const st = actorState(shot, a, f);
    items.push({ y: st.y, node: <Character key={a.id} shot={shot} a={a} frame={f} uid={`${shot.id}-${a.id}`} /> });
  });
  (shot.animals ?? []).forEach((an, i) => {
    const s = an.s ?? 1;
    const seed = an.seed ?? i;
    const crow = an.kind === "rooster" && f - range.from > 6 && f - range.from < 70;
    const wander = an.mode === "walk" ? Math.sin(f / 50 + seed) * 60 : an.mode === "peck" || !an.mode ? Math.sin(f / 90 + seed * 3) * 22 : 0;
    const dir = (an.flip ? -1 : 1) * (an.mode === "walk" ? Math.sign(Math.cos(f / 50 + seed)) || 1 : 1);
    items.push({
      y: an.y,
      node: (
        <g key={"an" + i} transform={`translate(${an.x + wander},${an.y}) scale(${s * dir},${s})`}>
          {an.kind === "rooster" ? <RoosterArt f={f} seed={seed} crow={crow} /> : an.kind === "pot" ? <PotArt /> : <HenArt color={an.color ?? "#c9733d"} f={f} seed={seed} mode={an.mode ?? "peck"} />}
        </g>
      ),
    });
  });
  items.sort((a, b) => a.y - b.y);

  // dips between scenes / final fade
  const next = SHOTS[si + 1];
  const dipIn = shot.fadeIn ? interpolate(f - range.from, [0, shot.fadeIn], [1, 0], { extrapolateRight: "clamp" }) : 0;
  const dipOut = next?.fadeIn ? interpolate(f, [range.to - next.fadeIn, range.to], [0, 1], { extrapolateLeft: "clamp" }) : 0;
  const dip = Math.max(dipIn, dipOut);
  const fade =
    interpolate(f, [0, 10], [0, 1], { extrapolateRight: "clamp" }) *
    interpolate(f, [DURATION - 60, DURATION - 2], [1, 0], { extrapolateLeft: "clamp" });

  const boilId = `boil-${Math.floor(f / 3) % 3}`;
  const [gc, ga] = GRADE[shot.tod];
  const worldSvg = (children: React.ReactNode) => (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>{children}</svg>
  );

  // chip card (time / place) + title
  const cardAge = f - range.from;
  const showCard = shot.card && shot.id !== "s00" && cardAge < 150;
  const cardPop = spring({ frame: cardAge, fps: FPS, config: { damping: 12, stiffness: 160, mass: 0.7 } });
  const cardOut = interpolate(cardAge, [120, 150], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const titleIn = spring({ frame: f - 2, fps: FPS, config: { damping: 12, stiffness: 120, mass: 0.9 } });
  const titleOut = interpolate(f, [100, 128], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: "#120d1c", overflow: "hidden" }}>
      {p.audio && <Soundtrack />}
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          {[0, 1, 2].map((s) => (
            <filter key={s} id={`boil-${s}`} x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency="0.018 0.022" numOctaves={2} seed={s * 7 + 3} result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale={4.2} xChannelSelector="R" yChannelSelector="G" />
            </filter>
          ))}
          <filter id="grain-f" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(f / 2) % 9} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
      </svg>

      <AbsoluteFill style={{ opacity: fade }}>
        {/* world: room + characters share one transform so feet never slide */}
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: layerTransform(1) }}>
          {worldSvg(
            <>
              <BackLayer shot={shot} frame={f} p={prog} />
              <g filter={p.boil ? `url(#${boilId})` : undefined}>{items.map((it) => it.node)}</g>
              <MidLayer shot={shot} frame={f} p={prog} />
            </>,
          )}
        </div>

        {/* foreground plane: parallax depth */}
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: layerTransform(1.45), pointerEvents: "none" }}>
          {worldSvg(<FrontLayer shot={shot} frame={f} />)}
        </div>

        {/* cosy grade + vignette */}
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse at 48% 48%, rgba(${gc},${ga * 0.45}) 0%, rgba(${gc},${ga * 0.8}) 58%, rgba(${gc},${Math.min(0.85, ga * 1.25)}) 100%), radial-gradient(ellipse at 45% 45%, rgba(255,214,150,0.08) 0%, rgba(0,0,0,0) 55%, rgba(43,24,52,0.4) 100%)`,
            mixBlendMode: "multiply",
          }}
        />
        {p.grain && (
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.09, mixBlendMode: "multiply" }}>
            <rect width={W} height={H} filter="url(#grain-f)" />
          </svg>
        )}

        {/* name pills (family introduction) */}
        {shot.tags &&
          shot.cast.map((a, k) => {
            const t = f - (range.from + 26 + k * 46);
            if (t < 0) return null;
            const pop = spring({ frame: t, fps: FPS, config: { damping: 11, stiffness: 190, mass: 0.6 } });
            const pt = project(headTopPos(shot, a, f));
            const ch = CHARS[a.id];
            return (
              <div key={a.id} style={{ position: "absolute", left: pt.x, top: pt.y - 40, transform: `translate(-50%,-100%) scale(${0.4 + pop * 0.6})`, transformOrigin: "50% 100%", opacity: Math.min(1, pop) }}>
                <div style={{ padding: "4px 22px 8px", background: ch.color, color: "#fff", border: `5px solid ${C.ink}`, borderRadius: 999, fontFamily: FONT, fontWeight: 700, fontSize: 34, whiteSpace: "nowrap", boxShadow: "5px 7px 0 rgba(43,29,51,0.25)" }}>{ch.tag}</div>
              </div>
            );
          })}

        {showCard && (
          <div style={{ position: "absolute", left: 64, top: 56, transform: `scale(${0.6 + cardPop * 0.4}) rotate(${-2 + cardPop * 2}deg)`, transformOrigin: "0 0", opacity: cardOut * Math.min(1, cardPop) }}>
            <div style={{ padding: "10px 34px 14px", background: C.paper, border: `5px solid ${C.ink}`, borderRadius: 24, boxShadow: "8px 10px 0 rgba(43,29,51,0.9)", fontFamily: FONT, fontWeight: 700, fontSize: 52, color: C.ink }}>{shot.card}</div>
          </div>
        )}
        {f < 130 && (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "flex-start", justifyContent: "center", paddingTop: 120, opacity: titleOut * Math.min(1, titleIn) }}>
            <div style={{ transform: `scale(${0.7 + titleIn * 0.3}) rotate(${(1 - titleIn) * -3}deg)`, padding: "18px 56px 26px", background: C.paper, border: `7px solid ${C.ink}`, borderRadius: 44, boxShadow: "12px 14px 0 rgba(43,29,51,0.9)", fontFamily: FONT, fontWeight: 700, fontSize: 104, color: C.ink, textAlign: "center" }}>
              দুই বউয়ের জন্য দুইটা মুরগি
              <div style={{ fontSize: 34, fontWeight: 600, color: "#8d4457", marginTop: 4 }}>একটা বড় · একটা ছোট</div>
            </div>
          </div>
        )}

        {p.bubbles && <Bubbles frame={f} shot={shot} project={project} />}

        {dip > 0.001 && <AbsoluteFill style={{ background: TOD.night.top, opacity: dip }} />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
