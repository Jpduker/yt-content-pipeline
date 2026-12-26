// ONE COMMAND before a film goes to Vivek:   node shorts/kiraak/check.mjs te06 [OUT]
// 1 rules.mts   the review mistakes as rules (new people, no backpack, sad mouths, voices and sound complete, no church bell)
// 2 pops.mts    nobody appears, disappears, jumps or stands inside somebody else     (must be 0)
// 3 audit.mts   hands, heads and feet that jump, sliding feet, crossed hands, faces turned away
// 4 fit.mts     people cut by the edge of the picture
// 5 hands.mts   a held thing that changes hand or owner behind a cut                    (must be 0)
// 6 pictures    one still per 1.2 s with every automatic picture check, only when OUT is given. Then OPEN AND LOOK AT EVERY PICTURE: the checks see geometry, not taste.
// Without a graphics card: GL=swangle BROWSER=/path/to/chrome.
import { spawnSync } from "node:child_process"; import fs from "node:fs";
const [film, out] = process.argv.slice(2); if (!/^te\d\d$/.test(film ?? "")) { console.log("Which film? For example: node shorts/kiraak/check.mjs te05"); process.exit(1); }
const run = (cmd, args) => { const r = spawnSync(cmd, args, { encoding: "utf8", shell: process.platform === "win32", maxBuffer: 1e8 }); return (r.stdout ?? "") + (r.status && !r.stdout ? r.stderr : ""); }, last = (s) => s.trim().split("\n").pop(), sum = [];
for (const [name, file, ok] of [["rules", "rules.mts", (s) => /rules done: 0 to fix/.test(s)], ["pops", "pops.mts", (s) => /pops done: 0 /.test(s)], ["movement", "audit.mts", (s) => /audit done/.test(s)], ["picture edge", "fit.mts", () => true], ["hand-over", "hands.mts", (s) => /: 0 |0 notes|0 to/.test(last(s))]]) { const s = run("npx", ["tsx", `shorts/kiraak/${file}`, film]); console.log(`\n== ${name}\n${s.trim()}`); sum.push(`${ok(s) ? "ok  " : "FIX "} ${name}: ${last(s)}`); }
if (out) { const T = JSON.parse(fs.readFileSync(`shorts/kiraak/${film}/lines.json`, "utf8")).T, N = Math.round(T * 30), F = []; for (let f = 12; f < N; f += 36) F.push(f);
  const s = run("node", ["shorts/kiraak/stills.mjs", out, "0.4", F.join(), film.toUpperCase(), "qa"]), notes = [...new Set(s.split("\n").filter((l) => l.startsWith("QA ") && !/: 0 \(|OK$/.test(l) || l.startsWith("PAGE ")))]; console.log(`\n== pictures (${out})\n${notes.join("\n")}`); const hard = notes.filter((l) => /GLITCH|LOOK|PROP|HIT|SINK|ARM|FACE|PAGE/.test(l)); sum.push(`${hard.length ? "FIX " : "ok  "} pictures: ${F.length} drawn, ${hard.length} notes to fix or explain. Now look at every one.`); }
console.log(`\n${film.toUpperCase()}\n${sum.join("\n")}`); process.exit(sum.some((s) => s.startsWith("FIX")) ? 1 : 0);
