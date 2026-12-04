import React from "react";
import { Audio, Sequence, interpolate } from "remotion";
import narrationUrl from "../assets/narration.mp3";
import { DURATION, LINES, SFX, SHOTS, SHOT_RANGES } from "./script";

import { SFX_FILES } from "./sfxFiles";
const sfx = (name: string) => SFX_FILES[name];

/** ambience beds: consecutive shots that share the same loop are merged into one continuous run */
type Run = { file: string; from: number; to: number; parts: { from: number; to: number; v: number }[] };
const RUNS: Run[] = (() => {
  const runs: Run[] = [];
  SHOTS.forEach((s, i) => {
    if (!s.bed) return;
    const { from, to } = SHOT_RANGES[i];
    const last = runs[runs.length - 1];
    if (last && last.file === s.bed[0] && last.to === from) {
      last.to = to;
      last.parts.push({ from, to, v: s.bed[1] });
    } else runs.push({ file: s.bed[0], from, to, parts: [{ from, to, v: s.bed[1] }] });
  });
  return runs;
})();

const FADE = 24;
const bedVolume = (run: Run) => (rel: number) => {
  const f = run.from + rel;
  const part = run.parts.find((p) => f >= p.from && f < p.to) ?? run.parts[run.parts.length - 1];
  const idx = run.parts.indexOf(part);
  let v = part.v;
  const prev = run.parts[idx - 1];
  if (prev && f - part.from < FADE) v = interpolate(f - part.from, [0, FADE], [prev.v, part.v]);
  const inEnv = interpolate(rel, [0, FADE], [0, 1], { extrapolateRight: "clamp" });
  const outEnv = interpolate(f, [run.to - FADE, run.to], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return v * inEnv * outEnv;
};

export const Soundtrack: React.FC = () => (
  <>
    {/* narration (full volume) */}
    <Audio src={narrationUrl} volume={1} />

    {/* ambience beds – very low */}
    {RUNS.map((r, i) => (
      <Sequence key={"bed" + i} from={r.from} durationInFrames={r.to - r.from}>
        <Audio src={sfx(r.file)} loop volume={bedVolume(r)} />
      </Sequence>
    ))}

    {/* spot effects (chicken, pot clank, steps, door, phone …) – low, under the voice */}
    {SFX.map((c, i) => {
      const from = LINES[c.line].s + Math.round(c.off * 30);
      if (from >= DURATION) return null;
      const dur = c.dur ? Math.round(c.dur * 30) : 90;
      return (
        <Sequence key={"sfx" + i} from={from} durationInFrames={c.dur ? dur : 30 * 8} layout="none">
          <Audio
            src={sfx(c.file)}
            volume={(rel) => (c.dur ? c.vol * interpolate(rel, [0, 10, dur - 20, dur], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : c.vol)}
          />
        </Sequence>
      );
    })}
  </>
);
