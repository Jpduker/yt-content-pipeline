// ENGINE GATES: a version may only be rendered / sent when every gate is 0 (or explicitly waived by the story with a reason).
//   npx tsx --tsconfig src/videos/<id>/tsconfig.json src/engine/check/gates.ts        (render.command runs it first)
// Gates
//   LOGIC     people through people / cars / buildings / meters / tables (check_logic: PP PCAR CC PS PM PT)
//   FLOOR     a standing person, cart or car not on the floor (sunk or floating); a carried basket below the floor
//   CAMIN     camera inside set geometry, a car or a cart, or under the floor (check_framing)
//   CAMFACE   camera closer than 0.5 m to any character's head that is in view (camera inside / grazing a face)
//   CROP      the subject's face cut by the frame (unless the setup is marked ecu)
//   OCCL      the subject hidden behind set geometry / a car / a person for >= 5 frames
//   FGBLOCK   a non-subject in the foreground covering the subject
// Soft warnings (printed, never block): EDGE, OFFC, SIZE, HANDS, FEET, HEADROOM, CAPT, SIGN, MISS
import * as THREE from 'three';
import {TOTAL} from '../core/clock';
import {stage, velocities} from '../core/staging';
import {camAt, applyCam, oldF, charPts, ASPECT} from '../camera/camera';
import {check} from './check_framing';
import {logic} from './check_logic';
import {GATE_WAIVERS} from '@story/solids';
import {STORY} from '@story/story';

const HARD = ['LOGIC', 'FLOOR', 'CAMIN', 'CAMFACE', 'CROP', 'OCCL', 'FGBLOCK', 'POP', 'BEAT'];
type G = {kind: string; key: string; f: number; msg: string};
const out: G[] = [];

// ---- LOGIC ----
for (const i of logic()) out.push({kind: 'LOGIC', key: i.shot, f: i.f, msg: i.msg});

// ---- FLOOR + CAMFACE + POP (every real frame) ----
const POPS = {take: '', prev: new Map<string, boolean>()};
const cam = new THREE.PerspectiveCamera(40, ASPECT, 0.05, 80);
for (let fr = 0; fr < TOTAL; fr++) {
  const rt = fr / 30, f = oldF(rt), st = stage(f), vel = velocities(f, st), c = camAt(rt); applyCam(cam, c);
  // POP (Vivek 2026-12-01): inside one take nobody may appear or vanish while in frame - they walk in / out of the frame instead
  { const take = c.key.replace(/[0-9~]+$/, ''), cnt = new Map<string, number>(), now = new Map<string, boolean>();
    st.people.forEach((p) => { const n = (cnt.get(p.who) ?? 0) + 1; cnt.set(p.who, n);
      const q = new THREE.Vector3(p.p[0], 0.9, p.p[2]).project(cam); now.set(p.who + '#' + n, q.z < 1 && Math.abs(q.x) < 1.05 && Math.abs(q.y) < 1.05); });
    if (POPS.take === take) {
      for (const [id, v] of now) if (!POPS.prev.has(id) && v) out.push({kind: 'POP', key: c.key, f: fr, msg: `${id} appears inside the frame (walk them in from off screen)`});
      for (const [id, v] of POPS.prev) if (!now.has(id) && v) out.push({kind: 'POP', key: c.key, f: fr, msg: `${id} vanishes inside the frame (walk them out)`});
    }
    POPS.take = take; POPS.prev = now; }
  st.people.forEach((p, i) => {
    if (!p.inCar && !p.sit && Math.abs(p.p[1]) > 0.02) out.push({kind: 'FLOOR', key: c.key, f: fr, msg: `${p.who} ${p.p[1] > 0 ? 'floating' : 'sunk'} y=${p.p[1].toFixed(2)}`});
    if (p.bg && Math.abs(p.p[0] - c.p.x) > 32) return;
    const q = charPts(p, f, c.p, vel[i]);
    if (q.basket && q.basket.y < -0.04) out.push({kind: 'FLOOR', key: c.key, f: fr, msg: `${p.who} basket sinks into the floor (bottom y=${q.basket.y.toFixed(2)})`});   // q.basket = basket bottom; <= 4 cm graze is invisible
    const d = q.head.distanceTo(c.p), n = q.head.clone().project(cam);
    if (d < 0.5 && n.z < 1 && Math.abs(n.x) < 1.3 && Math.abs(n.y) < 1.3) out.push({kind: 'CAMFACE', key: c.key, f: fr, msg: `camera ${d.toFixed(2)} m from ${p.who}'s head`});
  });
  st.carts.forEach((k, j) => { if (Math.abs(k.p[1]) > 0.02) out.push({kind: 'FLOOR', key: c.key, f: fr, msg: `cart ${j} y=${k.p[1].toFixed(2)}`}); });
  st.cars.forEach((k, j) => { if (Math.abs(k.p[1]) > 0.02) out.push({kind: 'FLOOR', key: c.key, f: fr, msg: `car ${j} y=${k.p[1].toFixed(2)}`}); });
}

// ---- BEAT (Vivek 2026-12-02, Ricks study): the picture must follow the narration - a new view at least every ~3 s, and
// a real share of the views are the THINGS the line names (props / inserts: 'pos:' or 'prop:' subjects), not just people talking
{ const B = (STORY as any).beats; if (B) {
  const maxHold = B.maxHold ?? 3.2, lastHold = B.lastHold ?? 5.0, minProps = B.minProps ?? 0.3;
  const runs: [string, number, number][] = []; let cur = '', s0 = 0;
  for (let fr = 0; fr <= TOTAL; fr++) { const k = fr < TOTAL ? camAt(fr / 30).key.replace(/~$/, '') : '#end'; if (k !== cur) { if (cur) runs.push([cur, s0, fr]); cur = k; s0 = fr; } }
  runs.forEach(([k, a, b], i) => { const h = (b - a) / 30, lim = i === runs.length - 1 ? lastHold : maxHold;
    if (h > lim) out.push({kind: 'BEAT', key: k, f: a, msg: `one view held ${h.toFixed(1)} s (max ${lim}): show the next thing the narration names`}); });
  const cams = (STORY as any).cams as {subj: string | string[]}[], nP = cams.filter((c) => ([] as string[]).concat(c.subj).some((x) => /^(pos|prop):/.test(x))).length;
  if (nP / cams.length < minProps) out.push({kind: 'BEAT', key: 'story', f: 0, msg: `only ${nP}/${cams.length} views show a prop / insert (need ${Math.round(minProps * 100)} %): film the things the line names`});
} }

// ---- framing (every 2nd real frame) ----
for (const i of check(2, 0, TOTAL)) out.push({kind: i.kind, key: i.key, f: i.f, msg: i.msg});

// ---- report ----
const waived = (g: G) => GATE_WAIVERS.some((w) => w.key === g.key && w.kind === g.kind);
const groups = new Map<string, G[]>();
for (const g of out) { const k = `${g.kind} ${g.key}`; if (!groups.has(k)) groups.set(k, []); groups.get(k)!.push(g); }
let hard = 0, soft = 0, wv = 0;
const lines: string[] = [];
for (const [k, l] of groups) {
  const g = l[0], isHard = HARD.includes(g.kind), w = isHard && waived(g);
  if (isHard && !w) hard += l.length; else if (w) wv += l.length; else soft += l.length;
  lines.push(`${isHard ? (w ? 'WAIVED' : 'FAIL  ') : 'warn  '} ${k.padEnd(22)} x${String(l.length).padStart(3)}  f${l[0].f}-${l[l.length - 1].f}  ${g.msg}`);
}
lines.sort();
console.log(lines.join('\n'));
console.log(`\nGATES: ${hard === 0 ? 'PASS' : 'FAIL'}  hard=${hard}  waived=${wv}  warnings=${soft}`);
process.exit(hard === 0 ? 0 : 1);
