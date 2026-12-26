// npx tsx shorts/kiraak/audit.mts te02: the motion of the whole film, every frame, without drawing it. Prints jumps (a hand, head or foot that moves faster than
// a body can between two frames of one shot), planted feet that slide, and hands that swap sides (crossed arms).
import * as THREE from "three";
import { poseOf, D_SCALE } from "../tittu/pose"; import { CAST } from "../tittu/cast"; import { FILMS, type FilmId } from "./films"; import { solvePose } from "../../kit/character/skeleton";
const { perform, camera, shotAt, takeAt, SHOTS, FRAMES, FPS } = FILMS[process.argv[2] as FilmId];
const worst = new Map<string, [number, number, string]>(), note = (k: string, v: number, f: number, s: string) => { const w = worst.get(k); if (!w || v > w[0]) worst.set(k, [v, f, s]); };
let prev = new Map<string, { J: ReturnType<typeof solvePose>; y: [number, number]; ride: boolean }>(), last = -1;
for (let F = 0; F < FRAMES; F++) { const t = F / FPS, i = shotAt(t), cam = camera(t).pos, now: typeof prev = new Map(); if (takeAt(t) !== last) prev = new Map(); last = takeAt(t);
  for (const w of perform(t, cam)) { const P = CAST[w.as ?? w.id], ps = poseOf(w, cam, P.sty.width ?? 1, P.sty.size ?? 1), J = solvePose(ps, new THREE.Vector3(0, 0, 1)), id = `${SHOTS[i].n} | ${w.id}`, y0 = (w.y ?? 0) / D_SCALE;
    const y: [number, number] = [J.ankleR.y - y0, J.ankleL.y - y0], ride = false; now.set(w.id, { J, y, ride }); const q = prev.get(w.id);
    const g = w.yaw ?? 0, side = (v: THREE.Vector3) => -(v.x - ps.hips[0]) * Math.cos(g) + (v.z - ps.hips[2]) * Math.sin(g); if (side(J.handR) < side(J.handL) - 0.04) note(`${id} | hands crossed`, side(J.handL) - side(J.handR), F, "D");
    for (const v of [J.handR, J.handL, J.head, J.ankleR, J.ankleL]) if (!Number.isFinite(v.x + v.y + v.z)) note(`${id} | NaN`, 1, F, "");
    if (!q) continue; const v = (a: THREE.Vector3, b: THREE.Vector3) => a.distanceTo(b) * D_SCALE * FPS;
    if (v(J.handR, q.J.handR) > 5.5) note(`${id} | right hand jumps`, v(J.handR, q.J.handR), F, "m/s"); if (v(J.handL, q.J.handL) > 5.5) note(`${id} | left hand jumps`, v(J.handL, q.J.handL), F, "m/s"); if (v(J.head, q.J.head) > 3.2) note(`${id} | head jumps`, v(J.head, q.J.head), F, "m/s"); if (!ride) for (const [a, b, k] of [[J.ankleR, q.J.ankleR, 0], [J.ankleL, q.J.ankleL, 1]] as const) { if (v(a, b) > 7) note(`${id} | foot jumps`, v(a, b), F, "m/s"); if (y[k] < 0.05 && q.y[k] < 0.05 && v(a, b) > 0.35) note(`${id} | foot slides`, v(a, b), F, "m/s"); } }
  prev = now; }
for (const [k, [v, f, u]] of worst) console.log(k, v.toFixed(2), u, "at frame", f); // the camera: inside one take it never jumps
for (let F = 1; F < FRAMES; F++) { const a = (F - 1) / FPS, b = F / FPS; if (takeAt(a) !== takeAt(b)) continue; const p = camera(a), q = camera(b), v = Math.hypot(...p.pos.map((x, k) => q.pos[k] - x)) * FPS, d = (c: typeof p) => new THREE.Vector3(...c.look).sub(new THREE.Vector3(...c.pos)).normalize(), w = (d(p).angleTo(d(q)) * 180) / Math.PI * FPS; if (v > 17) console.log("CAMERA too fast", v.toFixed(1), "m/s at frame", F); if (w > 300) console.log("CAMERA turns too fast", w.toFixed(0), "degrees/s at frame", F); }
// faces: nobody is turned past a three-quarter view (SIDE)
for (let F = 0; F < FRAMES; F += 3) { const t = F / FPS, cam = camera(t).pos; for (const w of perform(t, cam)) { const P = CAST[w.as ?? w.id], ps = poseOf(w, cam, P.sty.width ?? 1, P.sty.size ?? 1), a = (ps.head?.turn ?? 0) - Math.atan2(cam[0] / D_SCALE - ps.hips[0], cam[2] / D_SCALE - ps.hips[2]), r = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); if (r > (w.says ? 0.6 : 0.82)) note(`${SHOTS[shotAt(t)].n} | ${w.id} | SIDE face turned away`, r, F, "rad"); } }
for (const [k, [v, f, u]] of worst) if (k.includes("SIDE")) console.log(k, v.toFixed(2), u, "at frame", f);
console.log("takes:", takeAt(FRAMES / FPS) + 1); console.log("audit done:", worst.size, "notes");
