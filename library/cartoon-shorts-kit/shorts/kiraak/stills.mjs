// node shorts/kiraak/stills.mjs OUTDIR [scale] [frame,frame,...] [TE02|TE03|TE04] [qa]: single frames of a film, with the automatic checks when "qa".
// On a computer with a graphics card nothing else is needed; without one: GL=swangle, and BROWSER=/path/to/chrome when Remotion cannot download its own.
import { bundle } from "@remotion/bundler"; import { renderStill, selectComposition, openBrowser } from "@remotion/renderer"; import fs from "node:fs"; import path from "node:path";
// SERVE=<folder> reuses a bundle, LOOK=2 is the upgraded drawing (pro.ts), OFF=ao,fog,... switches parts of it off.
const [out, scale = "0.35", list = "0", id = "TE02", check = ""] = process.argv.slice(2), browserExecutable = process.env.BROWSER || null; fs.mkdirSync(out, { recursive: true });
const serveUrl = process.env.SERVE || await bundle({ entryPoint: path.resolve("shorts/kiraak/index.tsx") }), chromiumOptions = { gl: process.env.GL ?? "angle" }, b = await openBrowser("chrome", { chromiumOptions, browserExecutable });
const o = { serveUrl, puppeteerInstance: b, chromiumOptions, browserExecutable, timeoutInMilliseconds: 240000, inputProps: { qa: check === "qa", look: Number(process.env.LOOK ?? 2), off: (process.env.OFF ?? "").split(",").filter(Boolean) }, onBrowserLog: (l) => { if (l.type === "error") console.log(l.text.startsWith("QA ") ? l.text : "PAGE " + l.text.slice(0, 400)); } };
const composition = await selectComposition({ ...o, id });
for (const f of list.split(",").map(Number)) { const t = Date.now(); await renderStill({ ...o, composition, frame: f, scale: Number(scale), output: `${out}/${id}-${String(f).padStart(4, "0")}.png`, overwrite: true }); console.log("frame", f, Date.now() - t, "ms"); }
await b.close({ silent: true }); process.exit(0);
