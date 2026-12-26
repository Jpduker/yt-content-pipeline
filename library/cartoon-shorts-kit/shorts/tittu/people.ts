// The people of one frame, drawn: pose → the kit's stickman → clothes → tears → what they hold. The boards and the film both use this.
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { solvePose, type Joints } from "../../kit/character/skeleton";
import { CAST } from "./cast";
import { wear, faceAt } from "./wear";
import { poseOf, FACES, D_SCALE, isMix, type V3, type Who } from "./pose";
import { faceFx } from "./facefx";
import { HELD } from "./props";
import type { QAPerson } from "./qa";
const DEG = Math.PI / 180;
/** where the hands end up in the world (m): the lantern's light goes there */
export const handsOf = (w: Who, cam: V3): { R: V3; L: V3 } => { const P = CAST[w.as ?? w.id], size = P.sty.size ?? 1, ps = poseOf(w, cam, P.sty.width ?? 1, size), J = solvePose(ps, new THREE.Vector3(0, 0, 1)), y0 = (w.y ?? 0) / D_SCALE, f = (v: THREE.Vector3): V3 => [(ps.hips[0] + (v.x - ps.hips[0]) * size) * D_SCALE, (y0 + (v.y - y0) * size) * D_SCALE, (ps.hips[2] + (v.z - ps.hips[2]) * size) * D_SCALE]; return { R: f(J.handR), L: f(J.handL) }; };
type Look = { character: { key: { dir: unknown }; shadow: unknown; shadowStrength: unknown; shadowLength: unknown } };
export const drawPeople = (list: Who[], cam: V3, look: Look, chars: THREE.Group) => {
  const cp = cam.map((v) => v / D_SCALE) as V3, C = look.character, light = C.key.dir as V3, people: QAPerson[] = [], ground: Record<string, number> = {};
  const groups = list.map((w) => {
    const P = CAST[w.as ?? w.id], size = P.sty.size ?? 1, ps = poseOf(w, cam, P.sty.width ?? 1, size), y0 = (w.y ?? 0) / D_SCALE;
    const env = { cam: cp, light, ground: y0, shadow: C.shadow, shadowStrength: C.shadowStrength, shadowLength: C.shadowLength } as unknown as Env, angry = !!(FACES[w.face ?? "calm"] as Record<string, unknown>).red, g = buildCharacter(ps, angry ? { ...P.sty, skin: "#ff9c88", skinShade: [0.92, 0.66, 0.68] } : P.sty, env)   /* red with rage: the head itself, so hair and turbans stay on top of it */, jt = g.userData.joints as Joints;
    g.userData.faceAt = faceAt(ps.head?.turn ?? 0, jt.head, cp, ps.head?.faceY ?? 0, ps.face.eyesY ?? 0); wear(g, P.wear, { cam: cp, light, width: P.sty.width ?? 1, swing: w.swing, seat: w.seat ? (w.seat + 0.012) / D_SCALE / size : undefined });
    const mood = FACES[w.face ?? "calm"] as Record<string, unknown>, open = w.mouth ? Math.min(1.1, (w.mouth.h / 0.17) * (w.loud ?? 1)) : 0;
    faceFx(g, "weep" in mood ? { ...mood, weep: { open: w.mouth ? 0.1 + 0.95 * open : (mood.weep as number), shake: w.tilt ? Math.sin(w.tilt * 190) : 0 } } : mood);
    const props: THREE.Object3D[] = [], hold = (h: string, at: THREE.Vector3) => { const [name, rx, ry, rz] = h.split(":"), o = HELD[name](); o.scale.setScalar(1 / D_SCALE / size); o.position.copy(at); o.rotation.set(Number(rx ?? 0) * (Math.abs(Number(rx ?? 0)) > 3.2 ? DEG : 1), (w.yaw ?? 0) + Number(ry ?? 0) * DEG, Number(rz ?? 0) * DEG, "YXZ"); g.add(o); props.push(o); };
    if (w.holdR) hold(w.holdR, jt.handR); if (w.holdL) hold(w.holdL, jt.handL); if (w.holdB) hold(w.holdB, jt.handR.clone().lerp(jt.handL, 0.5));
    if (w.deep) { const d = Math.hypot(jt.head.x - cp[0], jt.head.y - cp[1], jt.head.z - cp[2]), s = (d + w.deep / D_SCALE) / d; g.scale.multiplyScalar(s); g.position.multiplyScalar(s).add(new THREE.Vector3(...cp).multiplyScalar(1 - s)); }
    const id = w.key ?? w.id, near = (h: Who["R"]) => !!h && (isMix(h) ? h.some(([k, q]) => k > 0.3 && q[0] === "h") : h[0] === "h");
    people.push({ id, pose: ps, J: solvePose(ps, new THREE.Vector3(0, 0, 1)), headHands: near(w.R) || near(w.L), props, size, width: P.sty.width ?? 1, y0 }); ground[id] = y0; chars.add(g); return g; });
  return { groups, people, ground, dispose: () => groups.forEach((g) => { chars.remove(g); disposeCharacter(g); }) };
};
