// ───────────── STYLE TOKENS ─────────────
// Everything visual lives here so an AI agent can re-skin a whole episode by editing one file.

export const W = 1920;
export const H = 1080;
export const FPS = 30;

export const C = {
  ink: "#2b1d33", // aubergine ink (instead of plain brown/black)
  inkSoft: "rgba(43,29,51,0.55)",
  wall: "#ecdfcc",
  wallShade: "#dccbb2",
  floor: "#b98a5c",
  floorDark: "#9a6f46",
  night: "#27345a",
  nightDeep: "#18203d",
  lamp: "#ffc97a",
  paper: "#fffaf0",
  shadow: "rgba(110,52,72,0.16)",
  blush: "#e8788a",
};

export type Emotion =
  | "neutral"
  | "happy"
  | "worried"
  | "grumpy"
  | "surprised"
  | "tired";

export type MouthShape = "closed" | "A" | "O" | "E" | "teeth";

export const EMOTIONS: Record<
  Emotion,
  { browY: number; browAngle: number; lid: number; mouth: "smile" | "frown" | "flat" | "o"; blush: number }
> = {
  neutral: { browY: 0, browAngle: 0, lid: 0.05, mouth: "flat", blush: 0.25 },
  happy: { browY: -5, browAngle: 7, lid: 0.18, mouth: "smile", blush: 0.5 },
  worried: { browY: -7, browAngle: 15, lid: 0.12, mouth: "frown", blush: 0.2 },
  grumpy: { browY: 3, browAngle: -13, lid: 0.32, mouth: "frown", blush: 0.15 },
  surprised: { browY: -16, browAngle: 2, lid: -0.15, mouth: "o", blush: 0.3 },
  tired: { browY: 0, browAngle: 9, lid: 0.45, mouth: "flat", blush: 0.2 },
};

// ───────────── TIME-OF-DAY GRADES (same palette family as Chhaya-Cut) ─────────────
export type Tod = "morning" | "day" | "dusk" | "evening" | "night";
export const TOD: Record<Tod, { top: string; bot: string; tint: string; sun?: string; sunY: number; lamp: number }> = {
  morning: { top: "#9fd0d6", bot: "#f6dfb4", tint: "rgba(255,226,170,0.10)", sun: "#fff0b8", sunY: 250, lamp: 0 },
  day: { top: "#7fb8d9", bot: "#e7ecd2", tint: "rgba(255,244,214,0.06)", sun: "#fff6c9", sunY: 170, lamp: 0 },
  dusk: { top: "#6d5a8c", bot: "#f0a874", tint: "rgba(255,150,90,0.20)", sun: "#ffd29a", sunY: 560, lamp: 0.35 },
  evening: { top: "#3d3f73", bot: "#c9787c", tint: "rgba(120,70,120,0.22)", sun: "#f3a477", sunY: 640, lamp: 0.7 },
  night: { top: "#18203d", bot: "#27345a", tint: "rgba(30,44,100,0.30)", sunY: 0, lamp: 1 },
};
