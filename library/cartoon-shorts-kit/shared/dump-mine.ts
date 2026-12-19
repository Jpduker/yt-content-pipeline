// The mine story's staging, frame by frame at 24 fps, for our Blender pipeline: the same cameras, people, boats and props as the kit.
// Everything is moved into the harbour's own space (the town at its place in the harbour films): x + 38, z - 5.
import fs from "fs";
import * as S from "../winklore/shorts/minetown/story";
import { perform, PT, jarAt, caseAt, type Perf } from "../winklore/shorts/minetown/motion";
type V3 = [number, number, number];
const DX = -S.TOWN_AT[0], DZ = -S.TOWN_AT[2], H = (p: V3): V3 => [p[0] + DX, p[1], p[2] + DZ];
const rot = (v: V3, a: number): V3 => [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)];
const FPS = 24, n = Math.round(S.T * FPS), FR: unknown[] = [];
for (let f = 0; f <= n; f++) {
  const t = f / FPS, wb = S.boats(t)[0], o = S.oar(wb.row, wb.row === 0);
  const white = (p: V3): V3 => { const r = rot(p, wb.yaw); return [wb.p[0] + r[0], -1.02 + p[1], wb.p[1] + r[2]]; };
  const W0: Record<string, V3> = { ...PT, oarR: white(o.grip), oarL: white([o.grip[0] - 0.05, o.grip[1] - 0.22, o.grip[2] + 0.1]), row: [wb.row, 0, 0] };
  const onBoat = (w: Perf): Perf => { if (!w.on) return w; const y = wb.yaw, q = white([w.p[0], S.BOAT.deck - (Math.abs(w.p[2]) < 1.3 ? 0.23 : 0), w.p[2]]);
    return { ...w, p: q, yaw: w.yaw + y, hip: rot(w.hip, y), fR: { ...w.fR, p: rot(w.fR.p, y), hd: w.fR.hd + y }, fL: { ...w.fL, p: rot(w.fL.p, y), hd: w.fL.hd + y } }; };
  const u = S.subAt(t); let c = S.camera(t);
  if (u) { const who = u.on ? perform(t, c.pos, W0).map(onBoat).find((w) => w.id === u.on) : undefined; c = S.subCamera(u, t, who) ?? c; }
  const mix = (m: Perf["R"]) => m.map(([k, h]) => [k, h[0] === "w" ? ["w", ...H([h[1], h[2], h[3]])] : h]);
  const people = perform(t, c.pos, W0).map(onBoat).map((w) => ({ ...w, p: H(w.p), R: mix(w.R), L: mix(w.L) }));
  FR.push({ t, cam: [H(c.pos), H(c.look), c.fov], shot: S.shotAt(t), sub: u ? S.CUTS.indexOf(u.a) : -1, mood: S.mood(t), specks: S.specks(t), people,
    boats: S.boats(t).map((b) => ({ id: b.id, p: [b.p[0] + DX, b.p[1] + DZ], yaw: b.yaw, row: b.row, show: b.show, color: b.color })),
    oar: [H(white(o.grip)), H(white(o.blade))], jar: H(jarAt(t)), case: H(caseAt(t)) });
}
const out = new URL("../ours/storykit/stories/minetown/track24.json", import.meta.url); fs.mkdirSync(new URL(".", out), { recursive: true });
fs.writeFileSync(out, JSON.stringify({ fps: FPS, nf: n, T: S.T, cuts: S.CUTS, shift: [DX, DZ], tun: S.TUN, beam1: S.BEAM1, lanterns: S.LANTERNS.map(H), counter: H([S.COUNTER.x, S.COUNTER.y, S.COUNTER.z]), jetty: S.JETTY, blast: S.BLAST, shot: S.SHOT_AT, boat: S.BOAT, frames: FR },
  (k, v) => (typeof v === "number" ? Math.round(v * 1e4) / 1e4 : v)));
console.log(n, "frames");
