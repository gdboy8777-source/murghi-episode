// QA helper: renders still frames with Remotion's renderer.  node scripts/stills.mjs 120,3000 outDir
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const frames = (process.argv[2] || "300").split(",").map(Number);
const out = process.argv[3] || "/tmp/stills";
const serveUrl = await bundle({ entryPoint: path.resolve("src/remotion/index.ts") });
const comp = await selectComposition({ serveUrl, id: "Episode", inputProps: { audio: false } });
for (const f of frames) {
  await renderStill({ composition: comp, serveUrl, frame: f, output: `${out}/f${f}.png`, inputProps: { audio: false }, scale: 0.5, imageFormat: "png" });
  console.log("rendered", f);
}
