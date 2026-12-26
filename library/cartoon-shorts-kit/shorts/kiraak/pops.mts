// npx tsx shorts/kiraak/pops.mts te02: who appears, disappears or jumps to another place while the camera runs (inside one unbroken take, in the picture). Spirits may, in their column of light.
import * as THREE from "three"; import { FILMS, type FilmId } from "./films";
const S = FILMS[process.argv[2] as FilmId], cam = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.1, 200); let n = 0;
type P = ReturnType<typeof S.perform>[number]; let old = new Map<string, P>();
for (let F = 0; F < S.FRAMES; F++) { const t = F / S.FPS, c = S.camera(t), now = new Map(S.perform(t, c.pos).map((w) => [w.id, w])); cam.position.set(...c.pos); cam.fov = c.fov; cam.lookAt(...c.look); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const dB = (S.board(Math.max(0, t - 1 / S.FPS)).bus ?? 0) - (S.board(t).bus ?? 0); /* whoever rides is measured from the bus */ const seen = (w: P) => { const p = new THREE.Vector3(w.at[0], (w.y ?? 0) + 0.9, w.at[1]).project(cam); return p.z < 1 && Math.abs(p.x) < 1.25; }, soul = (id: string, at: number) => S.parts.some((p) => p.id === id && p.soul && (Math.abs((p.from ?? -9) - at) < 0.1 || Math.abs((p.to ?? -9) - at) < 0.1)), say = (l: string) => { n++; console.log(`f${F} t${t.toFixed(2)} ${S.SHOTS[S.shotAt(t)].n} | ${l}`); };
  if (F && S.takeAt(t) === S.takeAt(t - 1 / S.FPS)) { for (const [id, w] of now) { const o = old.get(id); if (!o) { if (seen(w) && !soul(id, t)) say(`${id} appears`); } else if (Math.hypot(o.at[0] - w.at[0] - (S.parts.some((p) => p.ride && p.id === id && t >= (p.from ?? 0) && t < (p.to ?? S.T)) ? dB : 0), o.at[1] - w.at[1]) > 0.15 && (seen(w) || seen(o))) say(`${id} jumps`); } for (const [id, o] of old) if (!now.has(id) && seen(o) && !soul(id, t)) say(`${id} disappears`); }
  // nobody stands inside somebody else
  if (F % 10 === 0) { const L = [...now.values()]; L.forEach((a, i) => L.slice(i + 1).forEach((b) => { if (Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]) < 0.36 && (seen(a) || seen(b)) && !S.board(t).name.startsWith("8 home")) say(`${a.id} and ${b.id} are in one place`); })); }
  old = now; }
console.log("pops done:", n, "notes");
