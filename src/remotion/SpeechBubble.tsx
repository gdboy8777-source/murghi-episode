import React from "react";
import { Easing, interpolate, spring } from "remotion";
import { noise2D } from "@remotion/noise";
import { headTopPos } from "./actors";
import { BUBBLES, CHARS } from "./script";
import { Point, Shot } from "./types";
import { C, FPS, H, W } from "./theme";
import { FONT } from "./fonts";

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/**
 * Speech bubbles replace subtitles (style rule #3).
 * The tail always points at the speaker's head – projected through the live (handheld) camera.
 * Bubbles only exist for quoted dialogue; the narrator's voice-over has no on-screen text.
 */
export const Bubbles: React.FC<{ frame: number; shot: Shot; project: (p: Point) => Point }> = ({ frame: f, shot, project }) => {
  return (
    <>
      {BUBBLES.map((b, i) => {
        const appear = b.start - 3;
        const vanish = b.end + 12;
        if (f < appear || f > vanish) return null;
        const actor = shot.cast.find((c) => c.id === b.who);
        if (!actor) return null;

        const chars = [...b.text].length;
        const fs = chars > 110 ? 36 : chars > 70 ? 40 : chars > 40 ? 44 : 48;
        const cw = fs * 0.6;
        const maxW = chars > 110 ? 1020 : chars > 70 ? 880 : 780;
        const w = clamp(chars * cw + 120, 340, maxW);
        const lines = Math.ceil((chars * cw) / (w - 84));
        const h = lines * fs * 1.34 + 48;

        const head = project(headTopPos(shot, actor, f));
        const half = w / 2;
        const cx = clamp(head.x, 36 + half, W - 36 - half);
        const bottom = clamp(head.y - 26, h + 40, H - 40);
        const tailBase = clamp(head.x - (cx - half), 56, w - 56);
        const off = clamp(head.x - (cx - half) - tailBase, -70, 70);

        const pop = spring({ frame: f - appear, fps: FPS, config: { damping: 11, stiffness: 190, mass: 0.6 } });
        const out = interpolate(f, [b.end + 2, vanish], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
        const scale = (0.45 + pop * 0.55) * (0.92 + out * 0.08);
        const wob = noise2D("bub" + i, f / 22, 0) * 0.9;

        const words = b.text.split(" ");
        const prog = interpolate(f, [b.start, b.start + (b.end - b.start) * 0.78], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const shown = Math.ceil(prog * words.length);
        const who = CHARS[b.who];

        return (
          <div
            key={i}
            style={{
              position: "absolute", left: cx - half, bottom: H - bottom, width: w, opacity: out,
              transform: `rotate(${wob}deg) scale(${scale})`, transformOrigin: `${tailBase + off}px calc(100% + 38px)`,
            }}
          >
            <div
              style={{
                position: "relative", boxSizing: "border-box", minHeight: h, padding: "22px 34px 22px", background: C.paper,
                border: `5px solid ${C.ink}`, borderRadius: 38, boxShadow: `7px 9px 0 rgba(43,29,51,0.22)`,
                fontFamily: FONT, fontWeight: 600, fontSize: fs, lineHeight: 1.34, color: C.ink, textAlign: "center",
                borderStyle: b.phone ? "dashed" : "solid",
              }}
            >
              <div
                style={{
                  position: "absolute", top: -24, left: 24, padding: "2px 18px 4px", background: who.color, color: "#fff",
                  border: `4px solid ${C.ink}`, borderRadius: 999, fontSize: 26, fontWeight: 700, lineHeight: 1.3,
                }}
              >
                {b.phone ? "📞 " : ""}{who.name}
              </div>
              {words.map((wd, k) => (
                <span key={k} style={{ visibility: k < shown ? "visible" : "hidden" }}>
                  {wd}
                  {k < words.length - 1 ? " " : ""}
                </span>
              ))}
            </div>
            <svg width={52} height={46} viewBox="0 0 52 46" style={{ position: "absolute", left: tailBase - 26, top: "calc(100% - 7px)", overflow: "visible" }}>
              <path d={`M 4,0 L ${26 + off},40 L 48,0`} fill={C.paper} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
              <rect x={7} y={-4} width={38} height={8} fill={C.paper} />
            </svg>
          </div>
        );
      })}
    </>
  );
};
