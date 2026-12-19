// node shorts/minetown/stills.mjs OUTDIR [scale] [frame,frame,...] [MineKit|MineBti] [qa]: single frames, with the automatic checks when "qa"
import { bundle } from "@remotion/bundler"; import { renderStill, selectComposition, openBrowser } from "@remotion/renderer"; import fs from "node:fs"; import path from "node:path";
const [out, scale = "0.35", list, id = "MineKit", check = ""] = process.argv.slice(2), fr = list ? list.split(",").map(Number) : [30]; fs.mkdirSync(out, { recursive: true });
const inputProps = { cast: id === "MineBti" ? "bti" : "kit", qa: check === "qa" };
const serveUrl = await bundle({ entryPoint: path.resolve("shorts/minetown/index.tsx") }), chromiumOptions = { gl: "angle" }, b = await openBrowser("chrome", { chromiumOptions });
const o = { serveUrl, puppeteerInstance: b, chromiumOptions, timeoutInMilliseconds: 240000, inputProps, onBrowserLog: (l) => { if (l.type === "error") console.log(l.text.startsWith("QA ") ? l.text : "PAGE " + l.text.slice(0, 300)); } };
const composition = await selectComposition({ ...o, id });
for (const f of fr) { const t = Date.now(); await renderStill({ ...o, composition, frame: f, scale: Number(scale), output: `${out}/f${String(f).padStart(4, "0")}.png`, overwrite: true }); console.log("still", f, Date.now() - t, "ms"); }
await b.close({ silent: true }); process.exit(0);
