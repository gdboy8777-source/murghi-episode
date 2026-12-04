import { useEffect, useMemo, useRef, useState } from "react";
import { Player, PlayerRef } from "@remotion/player";
import { Episode, defaultEpisodeProps } from "./remotion/Episode";
import { CHARS, DURATION, LINES, SFX, SHOTS, SHOT_RANGES, BUBBLES } from "./remotion/script";
import { FPS, H, W } from "./remotion/theme";

const BG_NAME: Record<string, string> = {
  yard: "গ্রামের উঠান (টিনের দোচালা, কলাগাছ, নারকেল, বাঁশঝাড়)",
  kitchen: "মাটির রান্নাঘর (চুলা, হাঁড়ি, কাঠ, তাক)",
  dining: "ঘরের খাওয়ার জায়গা (নিচু টেবিল, জানালা, আলমারি)",
  jroom: "বড় চাচির ঘর (খাট, মশারি, সেলাইয়ের ঝুড়ি)",
  living: "বর্তমানের বসার ঘর (সোফা, পর্দা, ল্যাম্প)",
  corridor: "সদর হাসপাতালের বারান্দা (জরুরি দরজা, বেঞ্চ)",
  ward: "হাসপাতাল ওয়ার্ড (বেড, স্যালাইন, মনিটর)",
  market: "ঈদের মুরগির বাজার (স্টল, বাঁশের খাঁচা, দাঁড়িপাল্লা)",
  fields: "ধানক্ষেত ও দুই বাড়ি (আলের রেখা)",
  split: "স্প্লিট-স্ক্রিন ফোন কল (দুই ঘর)",
};
const TOD_NAME: Record<string, string> = { morning: "সকাল", day: "দিন", dusk: "বিকাল", evening: "সন্ধ্যা", night: "রাত" };

const tc = (f: number) => {
  const s = Math.floor(f / FPS);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

function camMove(k: (typeof SHOTS)[number]["cam"]) {
  const a = k[0], b = k[k.length - 1];
  const dz = b[3] - a[3];
  const dx = Math.abs(b[1] - a[1]);
  const parts: string[] = [];
  if (dz > 0.08) parts.push("পুশ-ইন");
  else if (dz < -0.08) parts.push("পুল-আউট");
  if (dx > 160) parts.push(b[1] > a[1] ? "প্যান ডানে" : "প্যান বাঁয়ে");
  if (!parts.length) parts.push("প্রায় স্থির + হ্যান্ডহেল্ড");
  return `${parts.join(" + ")} (জুম ${a[3].toFixed(2)} → ${b[3].toFixed(2)})`;
}

const RULES = [
  ["ফ্ল্যাট ম্যাট রঙ + একটাই আউটলাইন", "বেগুনি-কালি #2B1D33, স্ট্রোক ৫/৪/৩px। ক্যারেক্টারে কোনো গ্রেডিয়েন্ট নেই।"],
  ["লাইন-বয়েল", "প্রতি ৩ ফ্রেমে feTurbulence + feDisplacementMap (scale≈4) – হাতে আঁকা কাঁপুনি।"],
  ["বিশাল গোল মাথা, ছোট হাত-পা", "rx104/ry110 মাথা, সবার গালে ব্লাশ, ডান দিক থেকে আলো – বাঁয়ে একটা ফ্ল্যাট শ্যাডো।"],
  ["সাবটাইটেল নেই → স্পিচ বাবল", "শুধু উদ্ধৃত সংলাপ বাবল হয়; লেজ সবসময় বক্তার মাথার দিকে (লাইভ ক্যামেরা প্রজেকশন)।"],
  ["প্রাকৃতিক ইন্টারঅ্যাকশন", "চোখ আগে, মাথা পরে; শ্রোতা বক্তার ৭ ফ্রেম আগেই তাকায়; অসম ব্লিঙ্ক; শ্বাস; হাতের ইশারা।"],
  ["৩ স্তরের ডেপথ + হ্যান্ডহেল্ড", "পেছনের ঘর, মাটির সমতলে ক্যারেক্টার, ১.৪৫× প্যারালাক্স ফোরগ্রাউন্ড; ক্যামেরা নয়েজ + ঝাঁকুনি।"],
  ["উষ্ণ ভিনিয়েট + হালকা গ্রেইন", "সময় অনুযায়ী (সকাল/দিন/বিকাল/সন্ধ্যা/রাত) গ্রেড; ভারী ব্লার নেই।"],
  ["ফাইল আর্কিটেকচার অপরিবর্তিত", "theme · script(ডেটা) · actors · Character · Backgrounds · SpeechBubble · Episode · Root"],
];

type Tab = "video" | "board" | "sync" | "rules";

export default function App() {
  const ref = useRef<PlayerRef>(null);
  const [tab, setTab] = useState<Tab>("video");
  const [cur, setCur] = useState(0);

  const seek = (f: number) => {
    setTab("video");
    window.scrollTo({ top: 0, behavior: "smooth" });
    ref.current?.seekTo(f);
    ref.current?.play();
  };

  const sfxByShot = useMemo(
    () =>
      SHOTS.map((s, i) => {
        const { from, to } = SHOT_RANGES[i];
        const list = SFX.filter((c) => LINES[c.line].s >= from && LINES[c.line].s < to).map((c) => `${c.file} (${Math.round(c.vol * 100)}%)`);
        return [...(s.bed ? [`${s.bed[0]} bed (${Math.round(s.bed[1] * 100)}%)`] : []), ...list];
      }),
    [],
  );

  const tabBtn = (t: Tab, label: string) => (
    <button
      onClick={() => setTab(t)}
      className={`pill cursor-pointer text-lg transition ${tab === t ? "bg-ink text-cream" : "bg-cream hover:bg-mustard"}`}
    >
      {label}
    </button>
  );

  return (
    <div className="min-h-screen pb-16">
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 pt-6">
        <div>
          <h1 className="text-3xl font-bold leading-tight sm:text-4xl">দুই বউয়ের জন্য দুইটা মুরগি 🐔🐓</h1>
          <p className="text-base opacity-75">ছায়া-কাট স্টাইল · Remotion কোড-অ্যানিমেশন · ১৩ মিনিট ৩৪ সেকেন্ডের পূর্ণ গল্প</p>
        </div>
        <nav className="flex flex-wrap gap-2">
          {tabBtn("video", "▶ ভিডিও")}
          {tabBtn("board", "🎬 স্টোরিবোর্ড")}
          {tabBtn("sync", "⏱ ন্যারেশন সিঙ্ক")}
          {tabBtn("rules", "🎨 স্টাইল রুলস")}
        </nav>
      </header>

      <main className="mx-auto mt-5 max-w-6xl px-4">
        <div className={tab === "video" ? "" : "hidden"}>
          <div className="card overflow-hidden p-2">
            <Player
              ref={ref}
              component={Episode}
              inputProps={defaultEpisodeProps}
              durationInFrames={DURATION}
              fps={FPS}
              compositionWidth={W}
              compositionHeight={H}
              controls
              clickToPlay
              spaceKeyToPlayOrPause
              style={{ width: "100%", aspectRatio: "16 / 9", borderRadius: 14, overflow: "hidden" }}
              acknowledgeRemotionLicense
              initialFrame={0}
              showVolumeControls
              numberOfSharedAudioTags={14}
              moveToBeginningWhenEnded
            />
          </div>
          <SceneStrip cur={cur} setCur={setCur} playerRef={ref} seek={seek} />
          <p className="mt-3 text-sm opacity-70">
            টিপস: ▶ চাপলে নরেশন + ইফেক্ট একসাথে চলবে (সাউন্ড অন করুন)। নিচের সিন-চিপে ক্লিক করলে সেই দৃশ্যে লাফ দেবে। ভিডিও ফাইল চাইলে: <code className="rounded bg-cream px-1">npx remotion render src/remotion/index.ts Episode out/episode.mp4</code>
          </p>
        </div>

        {tab === "board" && (
          <section>
            <div className="card mb-5 p-5">
              <h2 className="mb-1 text-2xl font-bold">স্টোরিবোর্ড – {SHOTS.length}টি শট</h2>
              <p className="opacity-80">
                প্রতিটি শটের সময় আসল অডিওর সাইলেন্স-গ্যাপ + স্ক্রিপ্টের ১৯৭ লাইনের ফোর্সড-অ্যালাইনমেন্ট থেকে নেওয়া। ক্যামেরা, ক্যারেক্টার, লোকেশন ও SFX (সব কম ভলিউমে) প্রতিটি কার্ডে দেওয়া আছে। কার্ডে ক্লিক করলে সেই শট চলবে।
              </p>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              {SHOTS.map((s, i) => {
                const r = SHOT_RANGES[i];
                const bubbles = BUBBLES.filter((b) => b.start >= r.from && b.start < r.to).length;
                return (
                  <button key={s.id} onClick={() => seek(r.from)} className="card cursor-pointer p-4 text-left transition hover:-translate-y-0.5">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="pill bg-ink text-cream">শট {i + 1}</span>
                      <span className="pill bg-mustard">{tc(r.from)} – {tc(r.to)}</span>
                      <span className="pill bg-cream">{TOD_NAME[s.tod]}</span>
                      {bubbles > 0 && <span className="pill bg-teal text-white">💬 {bubbles}</span>}
                    </div>
                    <h3 className="text-xl font-bold">{s.name}</h3>
                    <p className="mt-1 text-sm opacity-80">“{LINES[s.l0].t.replace(/"/g, "").slice(0, 70)}…”</p>
                    <dl className="mt-3 space-y-1 text-sm">
                      <div><b>📍 লোকেশন:</b> {BG_NAME[s.bg]}</div>
                      <div className="flex flex-wrap items-center gap-1">
                        <b>🎭 ক্যারেক্টার:</b>
                        {s.cast.length === 0 && <span>মুরগি / দৃশ্য (ক্যারেক্টার নেই)</span>}
                        {s.cast.map((c) => (
                          <span key={c.id} className="rounded-full border-2 border-ink px-2 text-white" style={{ background: CHARS[c.id].color }}>{CHARS[c.id].name}</span>
                        ))}
                      </div>
                      <div><b>🎥 ক্যামেরা:</b> {camMove(s.cam)}</div>
                      <div><b>🔊 সাউন্ড:</b> {sfxByShot[i].length ? sfxByShot[i].join(" · ") : "—"}</div>
                      <div><b>📝 নোট:</b> {s.note}</div>
                    </dl>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {tab === "sync" && (
          <section className="card p-4">
            <h2 className="mb-1 text-2xl font-bold">ন্যারেশন ↔ স্ক্রিপ্ট সিঙ্ক ({LINES.length} লাইন)</h2>
            <p className="mb-3 text-sm opacity-75">প্রতি লাইনের শুরু/শেষ ফ্রেম অডিও থেকে মাপা। 💬 মানে ওই লাইনের সংলাপ স্পিচ-বাবলে দেখানো হয়।</p>
            <div className="max-h-[70vh] overflow-auto rounded-xl border-2 border-ink">
              {LINES.map((l) => (
                <button key={l.i} onClick={() => seek(l.s)} className="flex w-full cursor-pointer items-start gap-3 border-b border-ink/15 px-3 py-2 text-left hover:bg-mustard/30">
                  <span className="w-28 shrink-0 font-mono text-sm opacity-70">{tc(l.s)} · f{l.s}</span>
                  <span className="flex-1">{l.t}</span>
                  {BUBBLES.some((b) => b.line === l.i) && <span>💬</span>}
                </button>
              ))}
            </div>
          </section>
        )}

        {tab === "rules" && (
          <section className="grid gap-5 md:grid-cols-2">
            <div className="card p-5 md:col-span-2">
              <h2 className="mb-1 text-2xl font-bold">যে স্টাইল-রুলস কঠোরভাবে মানা হয়েছে</h2>
              <p className="opacity-80">আপনার দেওয়া “Chhaya-Cut” প্যাকেজের টোকেন, ইন্টারঅ্যাকশন নিয়ম ও ফাইল-আর্কিটেকচার অপরিবর্তিত; শুধু নতুন ক্যারেক্টার, ব্যাকগ্রাউন্ড ও প্রপ যোগ হয়েছে।</p>
            </div>
            {RULES.map(([a, b], i) => (
              <div key={i} className="card p-4"><div className="text-lg font-bold">{i + 1}. {a}</div><div className="mt-1 text-sm opacity-80">{b}</div></div>
            ))}
            <div className="card p-5 md:col-span-2">
              <h3 className="mb-2 text-xl font-bold">নতুন ক্যারেক্টার (গল্প অনুযায়ী)</h3>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(CHARS) as (keyof typeof CHARS)[]).map((k) => (
                  <span key={k} className="rounded-full border-[3px] border-ink px-3 py-0.5 font-semibold text-white" style={{ background: CHARS[k].color }}>{CHARS[k].tag}</span>
                ))}
              </div>
              <h3 className="mb-1 mt-4 text-xl font-bold">রেফারেন্স রিসার্চ (ওয়েব)</h3>
              <p className="text-sm opacity-85">
                বাংলাদেশি গ্রামের বাড়ির গঠন: উঁচু মাটির ভিটা (bhita), টিনের দোচালা ছাদ, বারান্দা, বাঁশঝাড়, আম-নিম-কলা-নারকেল গাছ, উঠানের এক কোণে ছাউনির নিচে মাটির চুলা, বাঁশের বেড়া ও ঘেরা উঠান – এই বৈশিষ্ট্যগুলো দিয়েই উঠান, রান্নাঘর ও ধানক্ষেতের দৃশ্য সাজানো হয়েছে। হাসপাতালের জন্য সদর হাসপাতালের সবুজাভ দেয়াল, বেঞ্চ, স্যালাইন স্ট্যান্ড ও ECG মনিটর; বাজারের জন্য রঙিন ছাউনি-স্টল, বাঁশের মুরগির খাঁচা ও দাঁড়িপাল্লা।
              </p>
              <h3 className="mb-1 mt-4 text-xl font-bold">সাউন্ড ডিজাইন</h3>
              <p className="text-sm opacity-85">
                সব SFX কোডে সিন্থেসাইজ করা (scripts/gen-sfx.mjs): মুরগির কঁক, মোরগের ডাক, ঝিঁঝিঁ, পাখি, হাওয়া, চুলার আগুন, হাঁড়ির ঢাকনার ঠুংঠাং, দরজা, পায়ের শব্দ, হাসপাতালের বিপ, ফোনের রিং, বাজারের গুঞ্জন ইত্যাদি। ন্যারেশন ১০০%, অ্যাম্বিয়েন্স ৪–১২%, স্পট-ইফেক্ট ৬–২৪% – ভয়েসের নিচে থাকে।
              </p>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function SceneStrip({ cur, setCur, playerRef, seek }: { cur: number; setCur: (n: number) => void; playerRef: React.RefObject<PlayerRef | null>; seek: (f: number) => void }) {
  // keep the highlighted chip in sync with playback
  useEffect(() => {
    const id = setInterval(() => {
      const f = playerRef.current?.getCurrentFrame() ?? 0;
      let k = 0;
      for (let i = 0; i < SHOT_RANGES.length; i++) if (f >= SHOT_RANGES[i].from) k = i;
      setCur(k);
    }, 400);
    return () => clearInterval(id);
  }, [playerRef, setCur]);
  return (
    <div className="scroll-x mt-4 flex gap-2 overflow-x-auto pb-2">
      {SHOTS.map((s, i) => (
        <button key={s.id} onClick={() => seek(SHOT_RANGES[i].from)} className={`pill shrink-0 cursor-pointer whitespace-nowrap text-sm ${cur === i ? "bg-ink text-cream" : "bg-cream hover:bg-mustard"}`}>
          {i + 1}. {s.name.length > 22 ? s.name.slice(0, 22) + "…" : s.name}
        </button>
      ))}
    </div>
  );
}
