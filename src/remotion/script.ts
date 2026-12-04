import { NARRATION, TOTAL_FRAMES } from "../data/narration";
import { ActorCfg, AnimalCfg, Bubble, CharId, Shot, SfxCue } from "./types";

// ───────────── EPISODE SCRIPT (pure data) ─────────────
// Story: "দুই বউয়ের জন্য দুইটা মুরগি" – everything below is DATA that drives the Remotion composition.
export const DURATION = TOTAL_FRAMES;
export const LINES = NARRATION.map(([s, e, t, atoms], i) => ({ i, s, e, t, atoms }));

export const CHARS: Record<CharId, { name: string; tag: string; color: string; scale: number }> = {
  narr6: { name: "আমি", tag: "আমি", color: "#d9503f", scale: 0.66 },
  narr4: { name: "আমি", tag: "আমি (৪ বছর)", color: "#d9503f", scale: 0.54 },
  narrA: { name: "আমি", tag: "আমি", color: "#d9503f", scale: 0.98 },
  dadi: { name: "দাদী", tag: "দাদী · হাসনা বেগম", color: "#8d4457", scale: 0.9 },
  jahanara: { name: "বড় চাচি", tag: "বড় চাচি · জাহানারা", color: "#2f7f7a", scale: 0.97 },
  salma: { name: "মা", tag: "আমার মা · সালমা", color: "#b4562f", scale: 0.97 },
  jamal: { name: "জামাল চাচা", tag: "বড় ছেলে · জামাল", color: "#3b5b8c", scale: 1.0 },
  kamal: { name: "বাবা", tag: "ছোট ছেলে · কামাল", color: "#7f9a55", scale: 1.0 },
  gossip: { name: "পাড়ার চাচি", tag: "পাড়ার চাচি", color: "#c2453a", scale: 0.95 },
  doctor: { name: "ডাক্তার", tag: "ডাক্তার", color: "#5a6f8f", scale: 1.0 },
  shop: { name: "দোকানদার", tag: "দোকানদার", color: "#c28a1f", scale: 1.0 },
  jahanaraO: { name: "বড় চাচি", tag: "বড় চাচি", color: "#2f7f7a", scale: 0.93 },
  jamalO: { name: "জামাল চাচা", tag: "জামাল চাচা", color: "#3b5b8c", scale: 0.95 },
};

// ───────────── DIALOGUE → SPEECH BUBBLES (no subtitles in this style) ─────────────
// [narration line, speaker, addressee, phone?]
const SPEECH: Array<[number, CharId, CharId, boolean?]> = [
  [14, "gossip", "dadi"],
  [33, "dadi", "jahanara"], [34, "jahanara", "dadi"], [35, "dadi", "jahanara"], [37, "jahanara", "dadi"], [38, "dadi", "jahanara"],
  [39, "jahanara", "dadi"], [40, "dadi", "jahanara"], [42, "jahanara", "dadi"], [44, "dadi", "jahanara"],
  [54, "jahanara", "salma"], [55, "salma", "jahanara"], [56, "jahanara", "salma"], [58, "salma", "jahanara"], [60, "jahanara", "salma"],
  [64, "dadi", "narr6"], [66, "dadi", "salma"], [68, "dadi", "salma"], [69, "salma", "dadi"], [70, "dadi", "salma"],
  [72, "narr6", "salma"], [73, "salma", "narr6"],
  [76, "jamal", "jahanara"], [77, "jahanara", "jamal"],
  [80, "jamal", "kamal"], [81, "kamal", "jamal"], [82, "jamal", "kamal"],
  [88, "narr6", "jahanara"], [90, "jahanara", "narr6"], [91, "narr6", "jahanara"], [93, "jahanara", "narr6"], [94, "narr6", "jahanara"], [97, "jahanara", "narr6"],
  [112, "jahanara", "doctor"],
  [118, "salma", "jahanara"], [120, "jahanara", "salma"], [121, "salma", "jahanara"], [123, "jahanara", "salma"],
  [125, "jahanara", "salma"], [126, "salma", "jahanara"], [128, "jahanara", "salma"],
  [143, "jahanara", "narr6"], [144, "narr6", "jahanara"], [145, "jahanara", "narr6"],
  [149, "narrA", "salma"], [150, "salma", "narrA"], [151, "narrA", "salma"], [154, "salma", "narrA"], [155, "narrA", "salma"], [157, "salma", "narrA"],
  [158, "narrA", "salma"], [161, "salma", "narrA"], [162, "narrA", "salma"], [164, "salma", "narrA"],
  [169, "narrA", "shop"], [171, "shop", "narrA"],
  [176, "jahanaraO", "narrA", true], [177, "narrA", "jahanaraO", true], [178, "jahanaraO", "narrA", true], [179, "narrA", "jahanaraO", true],
  [181, "jahanaraO", "narrA", true], [183, "jahanaraO", "narrA", true], [184, "narrA", "jahanaraO", true], [185, "jahanaraO", "narrA", true],
  [187, "narrA", "salma"], [189, "salma", "narrA"],
];

export const BUBBLES: Bubble[] = SPEECH.map(([line, who, to, phone]) => {
  const L = LINES[line];
  const m = L.t.match(/"([^"]+)"/)!;
  const idx = L.t.indexOf('"');
  let start = L.s;
  if (idx > 2) {
    const target = L.s + (idx / L.t.length) * (L.e - L.s);
    const near = L.atoms.filter((a) => Math.abs(a - target) < 50).sort((a, b) => Math.abs(a - target) - Math.abs(b - target))[0];
    start = near ?? Math.round(target);
  }
  return { line, who, to, text: m[1], start, end: L.e, phone };
});

// ───────────── SHOTS ─────────────
const c = (id: CharId, x: number, o: Partial<ActorCfg> = {}): ActorCfg => ({ id, x, ...o });
const hen = (x: number, y: number, o: Partial<AnimalCfg> = {}): AnimalCfg => ({ kind: "hen", x, y, ...o });

export const SHOTS: Shot[] = [
  {
    id: "s00", name: "টাইটেল – ভোরের উঠান", l0: 0, l1: 0, bg: "yard", tod: "morning", card: "দুই বউয়ের জন্য দুইটা মুরগি",
    cast: [],
    animals: [hen(560, 880, { s: 1.5, color: "#c9733d", seed: 1 }), hen(1300, 910, { s: 0.95, color: "#d6a25b", seed: 2 }), { kind: "rooster", x: 960, y: 860, s: 1.2, seed: 3 }],
    cam: [[0, 960, 600, 1.12], [1, 960, 600, 1.02]], bed: ["birds", 0.1], fg: "leaf",
    note: "ভোরের উঠান, একটা বড় ও একটা ছোট মুরগি; মোরগ ডাকে। টাইটেল চিপ।",
  },
  {
    id: "s01", name: "ঈদের রান্না – বড় হাঁড়ি, ছোট হাঁড়ি", l0: 1, l1: 3, bg: "kitchen", tod: "day",
    cast: [c("jahanara", 650, { emo: "neutral", hold: "handi", look: "down" }), c("salma", 1330, { emo: "happy", hold: "handiBig", look: "cam" })],
    cam: [[0, 960, 580, 1.0], [1, 980, 590, 1.18]], bed: ["stove", 0.12],
    note: "দুই হাঁড়ি পাশাপাশি – বড়টা ছোট বউয়ের হাতে, ছোটটা বড় বউয়ের হাতে। আস্তে ক্যামেরা পুশ-ইন।",
  },
  {
    id: "s02", name: "দুই ভাই মুখ ফিরিয়ে", l0: 4, l1: 5, bg: "yard", tod: "day",
    cast: [c("jamal", 540, { emo: "grumpy", look: "left" }), c("kamal", 1390, { emo: "grumpy", look: "right" }), c("narr6", 960, { emo: "worried", look: [[4, "jamal"], [5, "kamal"]] })],
    animals: [hen(880, 975, { s: 1.0, seed: 4, mode: "peck" }), hen(1050, 985, { s: 0.7, color: "#d6a25b", seed: 5, mode: "peck" })],
    cam: [[0, 960, 580, 1.0], [0.6, 960, 600, 1.1], [1, 960, 640, 1.3]], bed: ["birds", 0.07],
    note: "দুই ভাই পিঠ ঘুরিয়ে; মাঝখানে ছোট্ট আমি। ক্যামেরা ধীরে মাঝের শিশুর দিকে।",
  },
  {
    id: "s03", name: "মাংসের টুকরা বনাম মানুষের কষ্ট", l0: 6, l1: 7, bg: "yard", tod: "evening",
    cast: [c("narr6", 930, { emo: [[6, "happy"], [7, "tired"]], hold: "plate", look: [[6, "down"], [7, "cam"]] }), c("narrA", 1380, { emo: "tired", look: "left" })],
    cam: [[0, 930, 700, 1.5], [0.7, 930, 700, 1.55], [1, 1130, 600, 1.15]], bed: ["crickets", 0.06],
    note: "ছোট আমি প্লেটে মাংসের টুকরা গুনে; ‘এখন বুঝি’ – বড় আমি ফ্রেমে ঢোকে।",
  },
  {
    id: "s04", name: "পরিবার পরিচয় (নাম-ট্যাগ)", l0: 8, l1: 9, bg: "yard", tod: "morning", tags: true,
    cast: [c("dadi", 330), c("jamal", 640, { emo: "neutral" }), c("kamal", 960, { emo: "happy" }), c("jahanara", 1260, { emo: "neutral" }), c("salma", 1530, { emo: "happy" }), c("narr6", 1130, { y: 990, emo: "happy" })],
    cam: [[0, 520, 600, 1.15], [0.55, 1000, 600, 1.12], [1, 1020, 590, 1.0]], bed: ["birds", 0.08],
    note: "সবাই লাইনে; কথক যার নাম বলে তার মাথার ওপরে নাম-পিল ভেসে ওঠে। ক্যামেরা বাঁ থেকে ডানে প্যান।",
  },
  {
    id: "s05", name: "গ্রামের কথা – সন্তান নেই", l0: 10, l1: 13, bg: "yard", tod: "day",
    cast: [c("jahanara", 650, { emo: "worried", look: "down" }), c("gossip", 1380, { emo: "neutral", look: "jahanara" })],
    cam: [[0, 700, 600, 1.2], [1, 1000, 590, 1.12]], bed: ["murmur", 0.1],
    note: "পাড়ার ফিসফিস; বড় চাচি মাথা নিচু করে শোনেন।",
  },
  {
    id: "s06", name: "‘বংশে বাতি জ্বলব কবে?’", l0: 14, l1: 15, bg: "yard", tod: "day",
    cast: [c("gossip", 620, { emo: "neutral" }), c("dadi", 1140, { emo: [[14, "neutral"], [15, "happy"]] }), c("jahanara", 1650, { y: 905, s: 0.9, emo: "worried", look: "down" })],
    cam: [[0, 900, 580, 1.12], [1, 1180, 590, 1.28]], bed: ["murmur", 0.06],
    note: "চাচির প্রশ্ন, দাদীর অবহেলার হাসি, আর পেছনে দূরে বড় চাচি – সব এক ফ্রেমে।",
  },
  {
    id: "s07", name: "চালের ডালা ভেতরে নিয়ে যাওয়া", l0: 16, l1: 16, bg: "yard", bgVariant: "rice", tod: "day",
    cast: [c("jahanara", 760, { emo: [[16, "worried"]], hold: "tray", look: "down", walk: { x1: 1560, from: 170, to: 290 } })],
    cam: [[0, 900, 600, 1.25], [0.5, 900, 600, 1.2], [1, 1300, 590, 1.1]], bed: ["birds", 0.06],
    note: "উঠানে চাল শুকানো; কথাটা শুনে কারও দিকে না তাকিয়ে ডালা নিয়ে ঘরে ঢুকে যান।",
  },
  {
    id: "s08", name: "পুরান খাতার হিসাব", l0: 17, l1: 18, bg: "jroom", tod: "day",
    cast: [c("jahanara", 760, { emo: "neutral", hold: "khata", hand: "L", look: "down" }), c("dadi", 1380, { emo: "neutral", look: "jahanara" })],
    cam: [[0, 860, 600, 1.2], [1, 1000, 580, 1.1]], bed: ["wind", 0.05],
    note: "খাতায় হিসাব লেখেন; দাদীও তাঁকে ছাড়া হিসাব বোঝেন না।",
  },
  {
    id: "s09", name: "জামাল চাচার নীরবতা", l0: 19, l1: 21, bg: "yard", tod: "evening",
    cast: [c("jahanara", 650, { emo: "worried", look: "jamal" }), c("jamal", 1260, { emo: "tired", look: [[19, "down"], [21, "left"]] })],
    cam: [[0, 960, 580, 1.0], [1, 960, 590, 1.3]], bed: ["crickets", 0.07],
    note: "বড় চাচি তাকিয়ে আছেন, জামাল চাচা চোখ নামিয়ে চুপ। ধীরে পুশ-ইন।",
  },
  {
    id: "s10", name: "আমাদের ঘর – দাদীর আদর", l0: 22, l1: 24, bg: "dining", tod: "day",
    cast: [c("dadi", 720, { emo: "happy", look: "narr6" }), c("narr6", 1020, { emo: "happy", look: "dadi" }), c("salma", 1330, { emo: "happy", look: "narr6" })],
    cam: [[0, 960, 600, 1.0], [1, 900, 640, 1.3]], bed: ["wind", 0.04],
    note: "দাদীর আদরের নাতনি; সবার চোখ ছোট্ট আমির দিকে।",
  },
  {
    id: "s11", name: "বড় চাচির আদর – জামা, তেল", l0: 25, l1: 25, bg: "dining", tod: "morning",
    cast: [c("narr6", 930, { emo: "happy", look: "jahanara" }), c("jahanara", 1230, { emo: "happy", hold: "shirt", look: "narr6" })],
    cam: [[0, 1050, 640, 1.3], [1, 1050, 640, 1.4]], bed: ["birds", 0.05],
    note: "স্কুলের জামা গুছিয়ে দেন, মাথায় তেল দেন – নিঃশব্দ যত্ন।",
  },
  {
    id: "s12", name: "দাদী দেখতেন না", l0: 26, l1: 29, bg: "dining", tod: "day",
    cast: [c("dadi", 640, { emo: "happy", look: "narr6" }), c("narr6", 960, { emo: "happy", look: "dadi" }), c("jahanara", 1560, { y: 925, s: 0.92, emo: "tired", hold: "tray", look: "down" })],
    cam: [[0, 780, 600, 1.15], [0.55, 800, 600, 1.15], [1, 1450, 590, 1.35]], bed: ["drone", 0.05],
    note: "ফ্রেমের বাঁয়ে আদর, ডানে একা কাজ করা বড় চাচি – ক্যামেরা ধীরে তাঁর দিকে যায়।",
  },
  {
    id: "s13", name: "ঈদের আগের দিন – দুই মুরগি", l0: 30, l1: 32, bg: "yard", tod: "day", card: "ঈদের আগের দিন",
    cast: [c("dadi", 1800, { emo: "neutral", hold: "hen2", look: "jahanara", walk: { x1: 1150, from: 0, to: 190 } }), c("jahanara", 640, { emo: "neutral", look: [[30, "right"], [32, "dadi"]] })],
    animals: [hen(420, 985, { s: 0.8, seed: 7, mode: "peck" })],
    cam: [[0, 1300, 600, 1.05], [1, 980, 590, 1.18]], bed: ["birds", 0.07],
    note: "দাদী বাজার থেকে দুইটা মুরগি নিয়ে ঢোকেন; মুরগির কঁক-কঁক।",
  },
  {
    id: "s14", name: "‘এইটা ছোট বউয়ের, ওইটা তোর’", l0: 33, l1: 36, bg: "yard", tod: "day",
    cast: [c("dadi", 1190, { emo: "neutral", hold: "hen2", look: "jahanara" }), c("jahanara", 700, { emo: [[33, "neutral"], [34, "worried"], [36, "worried"]], look: "dadi" })],
    cam: [[0, 960, 580, 1.15], [0.5, 900, 580, 1.3], [1, 980, 580, 1.4]], bed: ["birds", 0.05],
    note: "দুই-শট; প্রতিটি সংলাপে হালকা পুশ-ইন, চোখে চোখ।",
  },
  {
    id: "s15", name: "‘আমার ভাগও ছোট হইব?’", l0: 37, l1: 40, bg: "yard", tod: "day",
    cast: [c("dadi", 1190, { emo: [[37, "neutral"], [38, "grumpy"]], hold: "hen2", look: "jahanara" }), c("jahanara", 700, { emo: [[37, "worried"], [39, "worried"], [40, "grumpy"]], look: "dadi" })],
    cam: [[0, 1000, 580, 1.3], [1, 950, 580, 1.45]], bed: ["drone", 0.05],
    note: "টান টান বিতর্ক; ক্যামেরা আরও কাছে।",
  },
  {
    id: "s16", name: "বড় চাচির কষ্টের কথা", l0: 41, l1: 42, bg: "yard", tod: "day",
    cast: [c("jahanara", 760, { emo: [[41, "worried"], [42, "worried"]], look: "dadi" }), c("dadi", 1550, { y: 960, emo: "grumpy", hold: "hen2", look: "jahanara" })],
    cam: [[0, 800, 560, 1.5], [1, 760, 560, 1.7]], bed: ["drone", 0.06],
    note: "বড় চাচির ক্লোজ-আপ; লম্বা সংলাপে ধীরে ঘনিয়ে আসা।",
  },
  {
    id: "s17", name: "‘থাকবি না, চইলা যাস’", l0: 43, l1: 45, bg: "yard", tod: "day",
    cast: [c("dadi", 1150, { emo: "grumpy", hold: "hen2", look: "jahanara" }), c("jahanara", 700, { emo: [[43, "worried"], [45, "tired"]], look: [[43, "dadi"], [45, "down"]] })],
    cam: [[0, 1100, 560, 1.55], [0.55, 1100, 560, 1.45], [1, 800, 580, 1.3]], bed: ["drone", 0.07],
    note: "দাদীর রাগ; হ্যান্ডহেল্ড কাঁপুনি বাড়ে; বড় চাচি আর কিছু বলেন না।",
  },
  {
    id: "s18", name: "ঢাকনা হাতে বেরিয়ে যাওয়া", l0: 46, l1: 46, bg: "kitchen", tod: "day",
    cast: [c("jahanara", 1100, { emo: "tired", hold: "lid", look: "down", walk: { x1: -200, from: 40, to: 150 } })],
    cam: [[0, 960, 580, 1.05], [1, 700, 580, 1.2]], bed: ["stove", 0.1],
    note: "শুধু ঢাকনাটা হাতে নিয়ে নিঃশব্দে রান্নাঘর থেকে বেরিয়ে যান।",
  },
  {
    id: "s19", name: "জামাল চাচা সব শুনছিলেন", l0: 47, l1: 47, bg: "yard", tod: "day",
    cast: [c("jamal", 1250, { emo: "tired", look: "left" }), c("jahanara", 1900, { y: 905, s: 0.9, emo: "tired", hold: "lid", look: "down", walk: { x1: -250, from: 0, to: 140 } })],
    cam: [[0, 1100, 580, 1.2], [1, 1230, 580, 1.4]], bed: ["wind", 0.05],
    note: "জামাল চাচা উঠানে; সব শুনছেন, কিছু বলেন না – পেছন দিয়ে বড় চাচি চলে যান।",
  },
  {
    id: "s20", name: "দুপুরে দুই হাঁড়ি", l0: 48, l1: 51, bg: "kitchen", tod: "day", card: "সেদিন দুপুরে",
    cast: [c("jahanara", 520, { emo: [[48, "neutral"], [50, "tired"]], hold: [[48, null], [49, "handi"], [51, null]], look: [[48, "dadi"], [50, "down"]] }), c("dadi", 960, { emo: "neutral", hold: [[48, "handiBig"], [49, null]], look: [[48, "salma"], [49, "jahanara"]] }), c("salma", 1400, { emo: "neutral", hold: [[49, "handiBig"]], look: "dadi" })],
    animals: [{ kind: "pot", x: 500, y: 975, s: 1 }],
    cam: [[0, 960, 580, 1.05], [0.5, 800, 600, 1.2], [1, 560, 640, 1.45]], bed: ["stove", 0.1],
    note: "দাদী বড় হাঁড়ি মায়ের হাতে, ছোটটা বড় চাচির হাতে; ঢাকনা খুলে তাকিয়ে থাকেন, তারপর মাটিতে নামান।",
  },
  {
    id: "s21", name: "‘সালমা, তোরে একটা কথা জিগাই?’", l0: 52, l1: 60, bg: "kitchen", tod: "day",
    cast: [c("jahanara", 700, { emo: [[52, "worried"], [59, "happy"], [60, "tired"]], look: "salma" }), c("salma", 1300, { emo: [[52, "worried"], [57, "tired"]], look: "jahanara" })],
    animals: [{ kind: "pot", x: 560, y: 985, s: 1 }],
    cam: [[0, 1000, 580, 1.1], [0.3, 950, 570, 1.3], [0.7, 1000, 570, 1.35], [1, 800, 580, 1.4]], bed: ["stove", 0.07],
    note: "দরজায় মা, মাটিতে হাঁড়ি। চোখ-চোখি, থমকে থাকা, তারপর ‘বাদই দেই’।",
  },
  {
    id: "s22", name: "হাঁড়ি নিয়ে নিজের ঘরে", l0: 61, l1: 61, bg: "yard", tod: "day",
    cast: [c("jahanara", 700, { emo: "tired", hold: "handi", look: "down", walk: { x1: 1850, from: 20, to: 120 } })],
    cam: [[0, 800, 600, 1.15], [1, 1300, 600, 1.1]], bed: ["wind", 0.05],
    note: "মাথা নিচু করে নিজের ঘরের দিকে হাঁটা; শেষে দরজা বন্ধের শব্দ।",
  },
  {
    id: "s23", name: "দুপুরের খাওয়া – বন্ধ দরজা", l0: 62, l1: 65, bg: "dining", bgVariant: "closedDoor", tod: "day",
    cast: [c("dadi", 700, { emo: "happy", look: [[62, "narr6"], [65, "right"]] }), c("narr6", 1000, { emo: "happy", hold: "plate", look: "dadi" }), c("salma", 1290, { emo: "neutral", look: "down" }), c("kamal", 1500, { emo: "neutral", look: "down" })],
    cam: [[0, 960, 620, 1.1], [0.7, 960, 620, 1.2], [1, 1480, 560, 1.2]], bed: ["wind", 0.04],
    note: "নাতনির পাতে বড় টুকরা; ক্যামেরা ধীরে ডানে – বড় চাচির ঘরের বন্ধ দরজা।",
  },
  {
    id: "s24", name: "‘নিজের পোলাপান থাকলে বুঝত’", l0: 66, l1: 71, bg: "dining", bgVariant: "closedDoor", tod: "day",
    cast: [c("dadi", 800, { emo: "grumpy", look: "salma" }), c("salma", 1250, { emo: [[66, "neutral"], [69, "worried"], [71, "tired"]], look: [[66, "dadi"], [71, "down"]] }), c("narr6", 1020, { y: 990, emo: "worried", look: "salma" })],
    cam: [[0, 1000, 600, 1.2], [1, 1030, 590, 1.35]], bed: ["drone", 0.05],
    note: "দাদীর কঠিন কথা; মা ভাতের দিকে তাকিয়ে থাকেন।",
  },
  {
    id: "s25", name: "‘বড় চাচির ঘরে মাংস কম ক্যান?’", l0: 72, l1: 73, bg: "dining", bgVariant: "closedDoor", tod: "day",
    cast: [c("narr6", 900, { emo: "worried", hold: "plate", look: "salma" }), c("salma", 1220, { emo: "tired", hold: "plate", look: "narr6" })],
    cam: [[0, 1060, 640, 1.4], [1, 1060, 640, 1.5]], bed: ["wind", 0.04],
    note: "শিশুর নিষ্পাপ প্রশ্ন; মা উত্তর না দিয়ে পাতে মাংস তুলে দেন।",
  },
  {
    id: "s26", name: "ঈদের পরদিনও কথা নেই", l0: 74, l1: 78, bg: "jroom", bgVariant: "closedDoor", tod: "dusk", card: "ঈদের পরদিন",
    cast: [c("jahanara", 650, { emo: [[74, "tired"], [77, "grumpy"]], hold: "shirt", look: [[74, "down"], [76, "jamal"]] }), c("jamal", 1330, { emo: [[74, "neutral"], [78, "tired"]], look: [[74, "jahanara"], [78, "down"]] })],
    cam: [[0, 960, 580, 1.0], [0.5, 1000, 580, 1.25], [1, 1000, 580, 1.35]], bed: ["crickets", 0.06],
    note: "জামাল চাচা বোঝাতে আসেন; ‘তুমি তো কিছু কইলা না’ – উত্তরহীন নীরবতা।",
  },
  {
    id: "s27", name: "দুই ভাইয়ের ঝগড়া", l0: 79, l1: 83, bg: "yard", tod: "dusk",
    cast: [c("jamal", 720, { emo: "grumpy", look: "kamal" }), c("kamal", 1220, { emo: [[79, "grumpy"], [83, "tired"]], look: "jamal" })],
    cam: [[0, 960, 580, 1.15], [1, 960, 575, 1.4]], bed: ["drone", 0.07],
    note: "দুই ভাই মুখোমুখি; ক্যামেরা আরও কাছে, কাঁপুনি বেশি।",
  },
  {
    id: "s28", name: "হাসি থেমে গেল বাড়িতে", l0: 84, l1: 85, bg: "yard", tod: "evening",
    cast: [c("salma", 480, { emo: "tired", look: "right" }), c("jahanara", 1430, { emo: "tired", look: "left" }), c("narr6", 960, { emo: "worried", look: [[84, "salma"], [85, "jahanara"]] })],
    cam: [[0, 960, 600, 1.35], [1, 960, 580, 1.0]], bed: ["crickets", 0.07],
    note: "দুই বউয়ের মাঝখানে ছোট্ট আমি; ক্যামেরা পুল-আউট করে ফাঁকটা দেখায়।",
  },
  {
    id: "s29", name: "চাচির ঘরে বোতাম সেলাই", l0: 86, l1: 91, bg: "jroom", tod: "dusk",
    cast: [c("narr6", 820, { emo: "worried", look: "jahanara" }), c("jahanara", 1240, { emo: [[86, "neutral"], [89, "happy"], [91, "neutral"]], hold: "shirt", look: [[86, "down"], [88, "narr6"]] })],
    cam: [[0, 1000, 600, 1.15], [1, 1020, 600, 1.3]], bed: ["wind", 0.04],
    note: "সন্ধ্যার আলো; স্কুলের জামার বোতাম সেলাই করতে করতে ছোট্ট প্রশ্ন।",
  },
  {
    id: "s30", name: "‘মানুষের কি মন থাকে না?’", l0: 92, l1: 99, bg: "jroom", tod: "dusk",
    cast: [c("narr6", 820, { emo: [[92, "worried"], [98, "tired"]], look: "jahanara" }), c("jahanara", 1240, { emo: [[92, "tired"], [95, "worried"], [99, "neutral"]], hold: "shirt", look: [[92, "narr6"], [95, "down"], [97, "narr6"], [99, "down"]] })],
    cam: [[0, 1040, 600, 1.3], [0.7, 1150, 590, 1.55], [1, 1150, 590, 1.5]], bed: ["drone", 0.05],
    note: "সংলাপের শেষ বাক্যে ক্যামেরা চাচির মুখে; শিশু উত্তর দিতে পারে না।",
  },
  {
    id: "s31", name: "চার বছর আগে – মায়ের স্বীকারোক্তি", l0: 100, l1: 102, bg: "living", tod: "night", card: "চার বছর আগের কথা",
    cast: [c("narrA", 700, { emo: "neutral", look: "salma" }), c("salma", 1270, { emo: "tired", look: [[100, "down"], [102, "narrA"]] })],
    cam: [[0, 960, 580, 1.05], [1, 1000, 590, 1.3]], bed: ["drone", 0.06], fadeIn: 14,
    note: "রাতের ঘর; মা অনেক পরে সেই রাতের কথা বলেন – ফ্ল্যাশব্যাকের শুরু।",
  },
  {
    id: "s32", name: "রাতে জ্বর, পেটে ব্যথা", l0: 103, l1: 104, bg: "jroom", bgVariant: "night", tod: "night", fadeIn: 14,
    cast: [c("narr4", 600, { y: 905, head: true, emo: "tired", tilt: -6, look: "up" }), c("salma", 1050, { emo: "worried", look: "narr4" })],
    cam: [[0, 800, 640, 1.25], [1, 780, 700, 1.5]], bed: ["tick", 0.08],
    note: "চার বছরের আমি বিছানায় জ্বরে; মা দুশ্চিন্তায়।",
  },
  {
    id: "s33", name: "সদর হাসপাতাল – জরুরি অপারেশন", l0: 105, l1: 105, bg: "ward", tod: "night",
    cast: [c("narr4", 560, { y: 905, head: true, emo: "tired", tilt: -5 }), c("doctor", 1130, { emo: "worried", look: "salma" }), c("salma", 1470, { emo: "worried", look: "doctor" })],
    cam: [[0, 900, 600, 1.1], [1, 1100, 590, 1.3]], bed: ["hospital", 0.08],
    note: "ডাক্তার জানান – জরুরি অপারেশন ও রক্ত লাগবে।",
  },
  {
    id: "s34", name: "বারান্দায় একা মা", l0: 106, l1: 109, bg: "corridor", tod: "night",
    cast: [c("salma", 1180, { emo: [[106, "worried"], [108, "tired"]], look: [[106, "down"], [108, "doctor"], [109, "right"]] }), c("doctor", -150, { emo: "worried", look: "salma", walk: { x1: 700, from: 240, to: 330 } })],
    cam: [[0, 1100, 600, 1.2], [0.6, 1000, 590, 1.15], [1, 1250, 590, 1.3]], bed: ["hospital", 0.07],
    note: "বাবা ঢাকায়; মায়ের রক্ত মেলে না – খবর যায় বড় চাচির কাছে।",
  },
  {
    id: "s35", name: "বড় চাচি ছুটে আসেন", l0: 110, l1: 113, bg: "corridor", tod: "night",
    cast: [c("salma", 430, { emo: "worried", look: "jahanara" }), c("doctor", 900, { emo: [[110, "worried"], [113, "happy"]], look: [[110, "salma"], [112, "jahanara"]] }), c("jahanara", 1900, { emo: "worried", look: [[110, "salma"], [112, "doctor"]], walk: { x1: 1350, from: 0, to: 110 } })],
    cam: [[0, 1100, 600, 1.1], [0.55, 1150, 590, 1.3], [1, 1050, 590, 1.3]], bed: ["hospital", 0.07],
    note: "কিছু জিজ্ঞেস না করে সোজা ডাক্তারের কাছে – ‘আমার রক্ত পরীক্ষা করেন’। রক্ত মিলে যায়।",
  },
  {
    id: "s36", name: "রক্ত দান", l0: 114, l1: 116, bg: "ward", bgVariant: "blood", tod: "night",
    cast: [c("narr4", 540, { y: 905, head: true, emo: "tired", tilt: -5 }), c("jahanara", 1190, { emo: "tired", look: "narr4", tilt: 4 })],
    cam: [[0, 900, 600, 1.1], [1, 1000, 580, 1.4]], bed: ["hospital", 0.08],
    note: "রক্তের ব্যাগ ভরে ওঠে; দুর্বল শরীরেও বড় চাচি হাসপাতাল ছাড়েন না।",
  },
  {
    id: "s37", name: "‘কিছু কইতে হইব না’", l0: 117, l1: 121, bg: "corridor", tod: "night",
    cast: [c("salma", 700, { emo: "tired", look: "jahanara" }), c("jahanara", 1260, { emo: [[117, "tired"], [120, "happy"]], look: "salma", tilt: 3 })],
    cam: [[0, 980, 590, 1.2], [1, 980, 590, 1.4]], bed: ["hospital", 0.06],
    note: "রাতের বারান্দা; মা কৃতজ্ঞতা খুঁজে পান না, বড় চাচি শুধু বলেন – কিছু কইতে হইব না।",
  },
  {
    id: "s38", name: "মাথায় হাত বুলানো", l0: 122, l1: 124, bg: "ward", tod: "night",
    cast: [c("narr4", 560, { y: 905, head: true, emo: "tired", tilt: -4 }), c("jahanara", 960, { emo: "happy", look: [[122, "narr4"], [124, "salma"]], tilt: 4 }), c("salma", 1400, { emo: "worried", look: "jahanara" })],
    cam: [[0, 780, 620, 1.35], [0.6, 800, 620, 1.45], [1, 1050, 600, 1.3]], bed: ["hospital", 0.07],
    note: "ঘুমন্ত শিশুর মাথায় হাত; তারপর মাকে আলাদা করে ডাকা।",
  },
  {
    id: "s39", name: "‘রক্ত দেওনের কথা কইস না’", l0: 125, l1: 129, bg: "corridor", tod: "night",
    cast: [c("jahanara", 720, { emo: [[125, "neutral"], [128, "worried"]], look: "salma", tilt: 3 }), c("salma", 1230, { emo: [[125, "worried"], [129, "tired"]], look: [[125, "jahanara"], [129, "down"]] })],
    cam: [[0, 960, 590, 1.3], [0.55, 760, 590, 1.55], [1, 1180, 590, 1.55]], bed: ["drone", 0.06],
    note: "দুজনের আলাদা কথা; লম্বা সংলাপে ক্লোজ-আপ, শেষে মায়ের প্রতিশ্রুতি।",
  },
  {
    id: "s40", name: "চার বছর পর – মায়ের ভয়", l0: 130, l1: 135, bg: "yard", tod: "day", card: "চার বছর পর – আরেক ঈদ", fadeIn: 14,
    cast: [c("salma", 880, { emo: [[130, "tired"], [132, "worried"]], look: [[130, "right"], [133, "down"]] }), c("dadi", 1380, { y: 880, s: 0.8, emo: "grumpy", look: "jahanara" }), c("jahanara", 1640, { y: 880, s: 0.8, emo: "worried", look: "dadi" })],
    cam: [[0, 1000, 600, 1.0], [1, 900, 620, 1.5]], bed: ["drone", 0.07],
    note: "সামনে মা চুপ; পেছনে ছোট করে সেই ঝগড়া। কারণ শুধু প্রতিশ্রুতি না – ভয়।",
  },
  {
    id: "s41", name: "আগের মতো আদর, ফাঁকটা থেকেই গেল", l0: 136, l1: 136, bg: "yard", tod: "evening",
    cast: [c("jahanara", 1130, { emo: "happy", look: "narr6" }), c("narr6", 840, { emo: "happy", look: "jahanara" }), c("salma", 1620, { y: 910, s: 0.88, emo: "tired", look: "left" })],
    cam: [[0, 1000, 620, 1.2], [1, 1300, 600, 1.1]], bed: ["crickets", 0.06],
    note: "চাচি আদর করেন, আর দূরে মা একা।",
  },
  {
    id: "s42", name: "দাদীর পর – আলাদা বাড়ি", l0: 137, l1: 140, bg: "fields", tod: "dusk",
    cast: [c("jahanara", 960, { y: 800, s: 0.46, emo: "tired", hold: "bag", look: "right", walk: { x1: 1480, y1: 790, from: 40, to: 420 } }), c("jamal", 910, { y: 805, s: 0.48, emo: "tired", look: "right", walk: { x1: 1440, y1: 795, from: 40, to: 420 } }), c("salma", 410, { y: 830, s: 0.5, emo: "tired", look: "right" }), c("kamal", 520, { y: 830, s: 0.5, emo: "tired", look: "left" })],
    cam: [[0, 960, 560, 1.0], [1, 960, 580, 1.15]], bed: ["wind", 0.08],
    note: "দুই ভাই জমি ভাগ করে আলাদা বাড়িতে; মাঝখানে আলের রেখা – দূরত্ব বড় হয় না, কিন্তু আসা-যাওয়া থেমে যায়।",
  },
  {
    id: "s43", name: "স্কুলের পথে বড় চাচি", l0: 141, l1: 147, bg: "yard", bgVariant: "road", tod: "morning", fadeIn: 12,
    cast: [c("narr6", 800, { s: 1.12, emo: [[141, "happy"], [144, "neutral"], [146, "happy"]], hold: "bag", hand: "L", look: "jahanara" }), c("jahanara", 1250, { emo: [[141, "happy"], [145, "grumpy"], [146, "happy"]], look: "narr6" })],
    cam: [[0, 1000, 600, 1.05], [1, 1020, 600, 1.3]], bed: ["birds", 0.08],
    note: "পথে দেখা, হালকা ঠাট্টা – ‘মিথ্যা কস না তো?’ – আর মাথায় হাত।",
  },
  {
    id: "s44", name: "‘মা, কেন বলো নাই?’", l0: 148, l1: 152, bg: "living", tod: "evening", card: "অনেক বছর পরে", fadeIn: 14,
    cast: [c("narrA", 700, { emo: "neutral", look: "salma" }), c("salma", 1250, { emo: [[148, "tired"], [150, "tired"]], look: [[148, "narrA"], [152, "right"]] })],
    cam: [[0, 960, 590, 1.1], [0.7, 1000, 590, 1.3], [1, 1150, 590, 1.35]], bed: ["wind", 0.05],
    note: "বহু বছর পরে সন্ধ্যার ঘর; মা জানালার বাইরে অনেকক্ষণ তাকিয়ে থাকেন।",
  },
  {
    id: "s45", name: "‘তখন ভয় পাইছিলাম’", l0: 153, l1: 157, bg: "living", tod: "evening",
    cast: [c("narrA", 700, { emo: [[153, "neutral"], [155, "worried"]], look: "salma" }), c("salma", 1250, { emo: "tired", look: [[153, "right"], [154, "narrA"], [157, "down"]] })],
    cam: [[0, 1180, 590, 1.3], [1, 1100, 590, 1.5]], bed: ["drone", 0.06],
    note: "মায়ের স্বীকারোক্তি; ‘জানি’ – একটা শব্দের ভার।",
  },
  {
    id: "s46", name: "‘পুরান কথা বাদ দে’", l0: 158, l1: 165, bg: "living", tod: "evening",
    cast: [c("narrA", 700, { emo: "worried", look: "salma" }), c("salma", 1250, { emo: [[158, "tired"], [161, "worried"], [164, "tired"], [165, "tired"]], look: [[158, "down"], [161, "narrA"], [165, "right"]] })],
    cam: [[0, 1000, 590, 1.3], [0.6, 1230, 590, 1.55], [1, 1100, 590, 1.2]], bed: ["drone", 0.06],
    note: "ক্ষমা চাওয়ার কথা; উত্তর ছিল ‘পুরান কথা বাদ দে’। মা আর কিছু বলেন না।",
  },
  {
    id: "s47", name: "বুড়ো দম্পতি", l0: 166, l1: 166, bg: "yard", tod: "evening",
    cast: [c("jahanaraO", 700, { emo: "tired", look: "down" }), c("jamalO", 1150, { emo: "tired", look: "left" })],
    cam: [[0, 960, 600, 1.0], [1, 920, 610, 1.3]], bed: ["crickets", 0.07],
    note: "বড় চাচি লাঠি-হাতে আগের মতো হাঁটতে পারেন না; জামাল চাচাও ঘরের বাইরে যান না।",
  },
  {
    id: "s48", name: "বাজারে সমান মাপের মুরগি", l0: 167, l1: 171, bg: "market", tod: "day", card: "এখন", fadeIn: 12,
    cast: [c("narrA", 640, { emo: [[167, "neutral"], [169, "neutral"]], look: [[167, "shop"]] }), c("shop", 1330, { emo: [[167, "neutral"], [170, "happy"]], look: "narrA" })],
    cam: [[0, 960, 590, 1.0], [0.6, 980, 590, 1.2], [1, 1000, 590, 1.3]], bed: ["murmur", 0.1],
    note: "ঈদের আগের বাজার; ‘ভাই, দুইটা এক মাপের দেন’ – দোকানদার হাসে।",
  },
  {
    id: "s49", name: "দুই সমান মুরগি নিয়ে ফেরা", l0: 172, l1: 174, bg: "yard", tod: "evening",
    cast: [c("narrA", 1800, { emo: "neutral", hold: "hen2", look: "left", walk: { x1: 900, from: 0, to: 220 } })],
    cam: [[0, 1300, 600, 1.1], [1, 960, 600, 1.25]], bed: ["crickets", 0.06],
    note: "দুইটা সমান মুরগি; একটা মায়ের বাড়ি, আরেকটা বড় চাচির।",
  },
  {
    id: "s50", name: "ফোনে বড় চাচি – ‘এক সাইজের পাইছস?’", l0: 175, l1: 181, bg: "split", tod: "evening",
    cast: [c("narrA", 560, { emo: "neutral", hold: "phone", hand: "R", look: "right" }), c("jahanaraO", 1400, { emo: [[175, "neutral"], [178, "happy"], [181, "happy"]], hold: "phone", hand: "R", look: "left" })],
    cam: [[0, 960, 580, 1.0], [0.5, 960, 580, 1.1], [1, 960, 580, 1.15]], bed: ["wind", 0.04],
    note: "স্ক্রিন দুই ভাগ – আমার ঘর ও বড় চাচির ঘর; ফোনের তার ধরে সংযোগ।",
  },
  {
    id: "s51", name: "‘তোর মা কেমন আছে?’", l0: 182, l1: 185, bg: "split", tod: "evening",
    cast: [c("narrA", 560, { emo: "neutral", hold: "phone", hand: "R", look: "right" }), c("jahanaraO", 1400, { emo: "tired", hold: "phone", hand: "R", look: "left" })],
    cam: [[0, 960, 580, 1.1], [1, 960, 580, 1.25]], bed: ["wind", 0.04],
    note: "বড় চাচি জানতে চান মায়ের খবর – ‘আমার কথা মনে হইলে একদিন আইসা বইসা যাইতে’।",
  },
  {
    id: "s52", name: "‘যামু একদিন’", l0: 186, l1: 189, bg: "living", tod: "night",
    cast: [c("narrA", 700, { emo: "neutral", look: "salma" }), c("salma", 1250, { emo: [[186, "neutral"], [188, "tired"]], look: [[186, "narrA"], [189, "down"]] })],
    cam: [[0, 960, 590, 1.1], [1, 1150, 590, 1.4]], bed: ["drone", 0.05],
    note: "মা কিছুক্ষণ চুপ – ‘যামু একদিন’ – কিন্তু কবে?",
  },
  {
    id: "s53", name: "মায়ের নীরবতা ও রক্তের ঋণ", l0: 190, l1: 192, bg: "ward", bgVariant: "blood", tod: "night", card: "চার বছর বয়সে", fadeIn: 14,
    cast: [c("narr4", 540, { y: 905, head: true, emo: "tired", tilt: -5 }), c("jahanara", 1150, { emo: "tired", look: "narr4", tilt: 4 }), c("salma", 1540, { y: 930, s: 0.9, emo: "worried", look: "jahanara" })],
    cam: [[0, 960, 600, 1.1], [1, 1000, 590, 1.35]], bed: ["hospital", 0.06],
    note: "রক্তের ঋণ আর মায়ের চুপ থাকা – একসাথে এক ফ্রেমে।",
  },
  {
    id: "s54", name: "আজও আগের মতো আদর", l0: 193, l1: 193, bg: "jroom", tod: "day", fadeIn: 14,
    cast: [c("jahanaraO", 1220, { emo: "happy", look: "narrA" }), c("narrA", 820, { emo: "happy", look: "jahanaraO" })],
    cam: [[0, 1000, 600, 1.15], [1, 1020, 600, 1.35]], bed: ["birds", 0.05],
    note: "চাচি আজও আগের মতোই আদর করেন – কিন্তু মায়ের সঙ্গে সম্পর্কটা ফেরেনি।",
  },
  {
    id: "s55", name: "দুই মুরগি – হিসাব শেষ হয়নি", l0: 194, l1: 195, bg: "yard", tod: "dusk",
    cast: [],
    animals: [hen(740, 900, { s: 1.5, color: "#c9733d", seed: 11, mode: "peck" }), hen(1180, 900, { s: 1.5, color: "#c9733d", seed: 12, mode: "peck" }), hen(1500, 960, { s: 0.7, seed: 13, color: "#d6a25b" })],
    cam: [[0, 960, 720, 1.5], [1, 960, 640, 1.15]], bed: ["crickets", 0.06],
    note: "ঈদের সেই দুই মুরগি – এবার দুইটাই এক মাপের।",
  },
  {
    id: "s56", name: "শেষ ছবি – দুই বাড়ির বাতি", l0: 196, l1: 196, bg: "fields", tod: "night",
    cast: [],
    cam: [[0, 960, 640, 1.25], [1, 960, 560, 1.0]], bed: ["crickets", 0.07],
    note: "রাতের মাঠ; দুই বাড়ির বাতি, মাঝখানে ফাঁকা আল – হিসাব এখনো শেষ হয়নি। ধীরে ফেড-আউট।",
  },
];

// resolve shot frame ranges: each shot starts at the first narration line it owns
export const SHOT_RANGES = SHOTS.map((s, i) => {
  const from = i === 0 ? 0 : LINES[s.l0].s;
  const to = i === SHOTS.length - 1 ? DURATION : LINES[SHOTS[i + 1].l0].s;
  return { from, to };
});

export function shotIndexAt(f: number): number {
  for (let i = SHOTS.length - 1; i >= 0; i--) if (f >= SHOT_RANGES[i].from) return i;
  return 0;
}
export function lineAt(f: number): number {
  let r = 0;
  for (let i = 0; i < LINES.length; i++) {
    if (f >= LINES[i].s) r = i;
    else break;
  }
  return r;
}

// ───────────── SFX (volumes deliberately LOW – narration stays on top) ─────────────
// line = narration line index, off = seconds after that line starts
export const SFX: SfxCue[] = [
  { line: 0, off: 0.2, file: "rooster", vol: 0.16 },
  { line: 0, off: 1.0, file: "hens", vol: 0.1 },
  { line: 0, off: 0, file: "chime", vol: 0.1 },
  { line: 3, off: 1.0, file: "hens", vol: 0.08 },
  { line: 4, off: 6.5, file: "sigh", vol: 0.1 },
  { line: 8, off: 0.5, file: "chime", vol: 0.05 },
  { line: 14, off: 0.3, file: "murmur", vol: 0.1, dur: 4.5 },
  { line: 16, off: 4.5, file: "grain", vol: 0.14 },
  { line: 16, off: 6.5, file: "steps", vol: 0.1 },
  { line: 17, off: 3.0, file: "cloth", vol: 0.08 },
  { line: 25, off: 2.0, file: "cloth", vol: 0.08 },
  { line: 30, off: 0.0, file: "steps", vol: 0.1 },
  { line: 30, off: 0.3, file: "hens", vol: 0.14 },
  { line: 32, off: 0.5, file: "cluck", vol: 0.1 },
  { line: 43, off: 0.0, file: "whoosh", vol: 0.1 },
  { line: 45, off: 0.2, file: "sigh", vol: 0.1 },
  { line: 46, off: 0.6, file: "clank", vol: 0.22 },
  { line: 46, off: 1.2, file: "steps", vol: 0.1 },
  { line: 47, off: 0.0, file: "steps", vol: 0.08 },
  { line: 48, off: 0.0, file: "chime", vol: 0.06 },
  { line: 49, off: 1.0, file: "clank", vol: 0.12 },
  { line: 51, off: 0.4, file: "clank", vol: 0.2 },
  { line: 61, off: 0.2, file: "steps", vol: 0.1 },
  { line: 61, off: 3.6, file: "door", vol: 0.24 },
  { line: 62, off: 0.5, file: "plates", vol: 0.12 },
  { line: 64, off: 0.5, file: "plates", vol: 0.1 },
  { line: 73, off: 0.5, file: "plates", vol: 0.1 },
  { line: 76, off: 0.0, file: "door", vol: 0.1 },
  { line: 80, off: 2.5, file: "drone", vol: 0.1, dur: 8 },
  { line: 87, off: 0.5, file: "cloth", vol: 0.08 },
  { line: 99, off: 0.3, file: "cloth", vol: 0.08 },
  { line: 100, off: 0.0, file: "whoosh", vol: 0.14 },
  { line: 100, off: 0.4, file: "chime", vol: 0.08 },
  { line: 103, off: 0.2, file: "sigh", vol: 0.12 },
  { line: 105, off: 0.0, file: "whoosh", vol: 0.1 },
  { line: 108, off: 0.8, file: "steps", vol: 0.1 },
  { line: 110, off: 0.0, file: "steps", vol: 0.14 },
  { line: 114, off: 0.0, file: "sigh", vol: 0.08 },
  { line: 122, off: 0.4, file: "cloth", vol: 0.07 },
  { line: 130, off: 0.0, file: "whoosh", vol: 0.14 },
  { line: 130, off: 0.4, file: "chime", vol: 0.08 },
  { line: 130, off: 1.0, file: "hens", vol: 0.06 },
  { line: 137, off: 1.0, file: "wind", vol: 0.1, dur: 10 },
  { line: 138, off: 2.0, file: "steps", vol: 0.1 },
  { line: 141, off: 0.0, file: "bell", vol: 0.1 },
  { line: 148, off: 0.0, file: "chime", vol: 0.08 },
  { line: 152, off: 0.3, file: "sigh", vol: 0.1 },
  { line: 167, off: 0.0, file: "bell", vol: 0.1 },
  { line: 167, off: 0.8, file: "hens", vol: 0.16 },
  { line: 168, off: 1.0, file: "cluck", vol: 0.12 },
  { line: 169, off: 1.5, file: "hens", vol: 0.1 },
  { line: 172, off: 0.0, file: "steps", vol: 0.1 },
  { line: 172, off: 1.0, file: "cluck", vol: 0.1 },
  { line: 175, off: 0.0, file: "phone", vol: 0.18 },
  { line: 186, off: 0.0, file: "steps", vol: 0.06 },
  { line: 190, off: 0.2, file: "whoosh", vol: 0.1 },
  { line: 194, off: 0.2, file: "hens", vol: 0.12 },
  { line: 194, off: 2.5, file: "rooster", vol: 0.07 },
  { line: 196, off: 0.0, file: "chime", vol: 0.1 },
];
