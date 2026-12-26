// npx tsx shorts/kiraak/rules.mts te05: the mistakes Vivek found once, as rules a film cannot pass without. FAIL = must be fixed, LOOK = check it by eye. (Movement: audit.mts, pops.mts, fit.mts. Pictures: stills.mjs ... qa.)
import fs from "node:fs"; import path from "node:path"; import { FILMS, type FilmId } from "./films"; import { WARDROBE, HEADS } from "./wardrobe"; import { FACES, type Mood } from "../tittu/pose";
const id = process.argv[2] as FilmId, S = FILMS[id], ID = id.toUpperCase(), dir = path.join("shorts", "kiraak", id); let bad = 0, look = 0;
const fail = (s: string) => { bad++; console.log("FAIL", s); }, eye = (s: string) => { look++; console.log("LOOK", s); };
// new people in every film: no name twice, no head twice, no outfit twice
const mine = WARDROBE[ID] ?? {}; if (!Object.keys(mine).length) fail("no clothes and names for this film in wardrobe.ts");
for (const [other, people] of Object.entries(WARDROBE)) { if (other === ID) continue; const names = new Map(Object.entries(people).filter(([, r]) => r.name).map(([k, r]) => [r.name, k])), wear = new Set(Object.values(people).map((r) => JSON.stringify(r.wear)).filter((x) => x.length > 30)), heads = new Set(Object.values(HEADS[other] ?? {}).map((h) => JSON.stringify(h)).filter((x) => x.length > 60));
  for (const [who, r] of Object.entries(mine)) { if (r.name && names.has(r.name)) fail(`${who} is called ${r.name}, like ${names.get(r.name)} in ${other}`); if (wear.has(JSON.stringify(r.wear))) fail(`${who} wears the clothes of somebody in ${other}`); } for (const [who, h] of Object.entries(HEADS[ID] ?? {})) if (heads.has(JSON.stringify(h))) fail(`${who} has the head of somebody in ${other}`); }
// no backpack without a reason in the story
for (const p of S.parts) if ((mine[p.id]?.wear as { backpack?: unknown } | undefined)?.backpack) fail(`${p.id} wears a backpack`);
if (!("suri" in mine) || !("backpack" in (mine.suri.wear as object))) fail("the hero's backpack is not switched off (backpack: undefined in wardrobe.ts)");
// a crying or sad face has its mouth down, always
for (const m of ["cry", "sob", "sad"] as Mood[]) if (!("weep" in FACES[m])) fail(`the face "${m}" has no downturned mouth`);
// moods must exist
for (const p of S.parts) for (const [, m] of p.face ?? []) if (!(m in FACES)) fail(`${p.id}: there is no face "${m}"`);
// "shout" and "yell" have a laughing mouth: comedy only. After the last name tag the film is serious: use "alarm" (fear) or "scold" (angry love)
{ const tags = new Set((S as unknown as { names?: [string, string, string][] }).names?.map((n) => n[0]) ?? []), lastFunny = Math.max(-1, ...S.SHOTS.map((q, i) => (tags.has(q.n) ? i : -1))), at = (n: string) => S.SHOTS.findIndex((q) => q.n === n);
  if (lastFunny >= 0) for (const p of S.parts) for (const [t, m] of p.face ?? []) { const own = p.sh.map(at), t0 = Math.max(t, S.SHOTS[Math.min(...own)].a); if ((m === "shout" || m === "yell") && t0 >= (S.SHOTS[lastFunny + 1]?.a ?? S.T) && own.some((i) => i > lastFunny)) eye(`${p.id} has the laughing face "${m}" in the serious half (${t0.toFixed(1)} s)`); } }
// voices, sound, length
const d = JSON.parse(fs.readFileSync(path.join(dir, "lines.json"), "utf8")) as { T: number; missing: string[]; lines: { id: string }[] }; if (d.missing.length) fail("not recorded yet: " + d.missing.join(", "));
if (!fs.existsSync(path.join(dir, "sound", "film-sound.m4a"))) fail("sound/film-sound.m4a is missing: run sound.py"); else if (fs.statSync(path.join(dir, "sound", "film-sound.m4a")).mtimeMs < fs.statSync(path.join(dir, "lines.json")).mtimeMs) fail("the sound is older than the voices: run sound.py again");
for (const l of d.lines) if (!S.parts.some((p) => p.say?.includes(l.id)) && !fs.readFileSync(path.join(dir, "film.ts"), "utf8").includes(`"${l.id}"`)) eye(`line ${l.id}: nobody in the picture says it`);
// no church bell
const snd = fs.readFileSync("shorts/kiraak/sound.py", "utf8"), fn = snd.split(`def ${id}(m):`)[1]?.split("\ndef ")[0] ?? ""; if (!fn) fail(`sound.py has no part for ${id}`); if (/church|"bell", (?!BELL|w\(|e\()/.test(fn)) fail("a church bell in the sound");
// rhythm: the hook in the first 1.5 s, a new picture at least every 5 s, long takes next to hard cuts
if (d.lines.length && S.parts.length) { const s0 = (d.lines[0] as { s?: number }).s ?? 0; if (s0 > 1.5) eye(`the first word comes at ${s0.toFixed(1)} s`); }
S.SHOTS.forEach((q, i) => { const e = S.SHOTS[i + 1]?.a ?? S.T; if (e - q.a > 6.5) eye(`shot "${q.n}" is ${(e - q.a).toFixed(1)} s long`); }); if (!S.SHOTS.some((q) => q.flow)) eye("no unbroken camera take in this film");
console.log(`rules done: ${bad} to fix, ${look} to look at`); process.exit(bad ? 1 : 0);
