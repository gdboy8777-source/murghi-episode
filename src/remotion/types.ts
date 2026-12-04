import { Emotion } from "./theme";
import type { Tod } from "./theme";

export type CharId =
  | "narr6" | "narr4" | "narrA" | "dadi" | "jahanara" | "salma" | "jamal" | "kamal" | "gossip" | "doctor" | "shop" | "jahanaraO" | "jamalO";
export type Point = { x: number; y: number };
export type BgId = "yard" | "kitchen" | "dining" | "jroom" | "living" | "corridor" | "ward" | "market" | "fields" | "split";
export type PropId = "hen2" | "handi" | "lid" | "khata" | "tray" | "shirt" | "phone" | "plate" | "tasbih" | "bag" | "hen1" | "handiBig";
export type Target = CharId | "cam" | "down" | "up" | "left" | "right" | Point;

/** value that can change at narration-line boundaries: single value or [[fromLineIndex, value], ...] */
export type ByLine<T> = T | Array<[number, T]>;

export type ActorCfg = {
  id: CharId;
  x: number;
  y?: number;
  s?: number; // extra scale
  emo?: ByLine<Emotion>;
  look?: ByLine<Target>;
  hold?: ByLine<PropId | null>;
  hand?: "L" | "R";
  walk?: { x1: number; y1?: number; from: number; to: number }; // frames relative to shot start
  head?: boolean; // only head (lying in bed)
  tilt?: number;
  hide?: [number, number]; // shot-relative frames when invisible
};

export type AnimalCfg = {
  kind: "hen" | "rooster" | "chick" | "pot";
  x: number;
  y: number;
  s?: number;
  color?: string;
  seed?: number;
  flip?: boolean;
  mode?: "peck" | "walk" | "stand";
  tie?: boolean;
};

export type Shot = {
  id: string;
  name: string; // storyboard title (Bangla)
  l0: number; // first narration line index
  l1: number; // last narration line index
  bg: BgId;
  bgVariant?: string;
  tod: Tod;
  cast: ActorCfg[];
  animals?: AnimalCfg[];
  cam: Array<[number, number, number, number]>; // [t 0..1, cx, cy, zoom]
  fadeIn?: number; // dip-from-dark frames
  card?: string; // time/location chip
  tags?: boolean; // show name pills (family intro)
  bed?: [string, number]; // ambience loop + volume
  note: string; // director's note for storyboard
  fg?: "leaf" | "pot" | "none";
};
export type Bubble = { line: number; who: CharId; to: CharId; text: string; start: number; end: number; phone?: boolean };
export type SfxCue = { line: number; off: number; file: string; vol: number; dur?: number };
export type { Emotion, Tod };
