// AUTOMATIC CHECKS on every frame we look at (only when the composition gets qa: true, never in a real render). Vivek 2026-12-19:
// "cast is occluded, hand cross, pass through objects". Each check prints one line "QA f<frame> <KIND> <who> <detail>":
//  · OCC   a person in frame whose head or chest is hidden from the camera by the set or by somebody else
//  · ARM   an arm (upper arm, forearm or hand) inside the person's own body, or a hand inside the own head when it is not meant to be on it
//  · HIT   a body or head inside the set (walls, timber, crates, the table, the boat) · SINK a foot below the ground it stands on
//  · EDGE  a head cut by the frame edge
import * as THREE from "three";
import { DIM, type Joints, type Pose3 } from "../../kit/character/skeleton";
export type QAPerson = { id: string; pose: Pose3; J: Joints; headHands?: boolean };
const ray = new THREE.Raycaster();
const solidMeshes = (scene: THREE.Object3D, skip: THREE.Object3D) => {
  const out: THREE.Mesh[] = [];
  const walk = (o: THREE.Object3D) => { if (!o.visible || o === skip) return; const m = o as THREE.Mesh;
    if (m.isMesh) { const mat = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.Material & { opacity?: number }; if (mat.side !== THREE.BackSide && !(mat.transparent && (mat.opacity ?? 1) < 0.6) && !(m.geometry.type === "PlaneGeometry" && Math.abs((m.geometry as THREE.PlaneGeometry).parameters?.height ?? 1) > 50)) out.push(m); }
    o.children.forEach(walk); };
  walk(scene); return out; };
const owner = (o: THREE.Object3D, chars: THREE.Object3D) => { let p: THREE.Object3D | null = o; while (p && p.parent !== chars) p = p.parent; return p; };
export const qa = (F: number, t: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, chars: THREE.Group, people: QAPerson[], ground: Record<string, number>) => {
  scene.updateMatrixWorld(true);
  const lines: string[] = [], W = (v: THREE.Vector3) => chars.localToWorld(v.clone()), set = solidMeshes(scene, chars), all = solidMeshes(scene, new THREE.Object3D());
  const groups = chars.children; // one group per person, in the same order as people
  people.forEach((P, i) => {
    const J = P.J, me = groups[i], sp = (u: number) => J.spine(u).p;
    // ---- ARM: points along each arm against the bean (radius from the profile) and the head
    const bodyR = (u: number) => DIM.rmax + (DIM.rtop - DIM.rmax) * u;
    let worst = 0, where = "";
    for (const [s, sh, el, ha] of [["R", J.shoulderR, J.elbowR, J.handR], ["L", J.shoulderL, J.elbowL, J.handL]] as [string, THREE.Vector3, THREE.Vector3, THREE.Vector3][]) {
      const pts: THREE.Vector3[] = []; for (let k = 4; k <= 10; k++) pts.push(sh.clone().lerp(el, k / 10)); for (let k = 1; k <= 10; k++) pts.push(el.clone().lerp(ha, k / 10));
      for (const q of pts) { let best = 9, bu = 0; for (let k = 0; k <= 16; k++) { const u = k / 16, d = q.distanceTo(sp(u)) - bodyR(u); if (d < best) { best = d; bu = u; } }
        const deep = -(best + DIM.stroke); if (deep > worst && bu < 0.92) { worst = deep; where = `${s} arm in body ${(deep * 50).toFixed(0)} cm`; } }
      if (!P.headHands) { const d = ha.distanceTo(J.head) - DIM.headR - DIM.hand; if (-d > worst) { worst = -d; where = `${s} hand in head ${(-d * 50).toFixed(0)} cm`; } } }
    if (worst > 0.04) lines.push(`ARM ${P.id} ${where}`);
    // ---- EDGE and OCC: only for people the camera sees
    const head = W(J.head), chest = W(sp(0.55)), ndc = head.clone().project(cam), seen = ndc.z < 1 && Math.abs(ndc.x) < 1.1 && Math.abs(ndc.y) < 1.1;
    if (!seen) return;
    if (Math.abs(ndc.x) > 0.9 || ndc.y > 0.92) lines.push(`EDGE ${P.id} head at the frame edge (${ndc.x.toFixed(2)}, ${ndc.y.toFixed(2)})`);
    for (const [name, p] of [["head", head], ["chest", chest]] as [string, THREE.Vector3][]) {
      const d = p.clone().sub(cam.position), L = d.length(); ray.set(cam.position, d.normalize()); ray.far = L - 0.16; ray.near = 0.05;
      const hit = ray.intersectObjects(all, false).find((h) => owner(h.object, chars) !== me);
      if (hit) { const who = owner(hit.object, chars); lines.push(`OCC ${P.id} ${name} hidden by ${who ? people[groups.indexOf(who)]?.id ?? "someone" : hit.object.name || hit.object.parent?.name || "the set"} at ${hit.distance.toFixed(2)} m of ${L.toFixed(2)}`); }
    }
  });
  // ---- HIT and SINK: bodies against the set (horizontal feelers from the bean, all round from the head)
  people.forEach((P) => {
    const J = P.J, feel = (o: THREE.Vector3, dirs: THREE.Vector3[], r: number) => { let deep = 0; for (const d of dirs) { ray.set(W(o), d); ray.near = 0; ray.far = r; const h = ray.intersectObjects(set, false)[0]; if (h && r - h.distance > deep) { deep = r - h.distance; what = (h.object.name || h.object.parent?.name || (h.object as THREE.Mesh).geometry?.type || '?') + ' dir ' + d.toArray().map((v) => v.toFixed(1)).join(','); } } return deep; };
    let what = '';
    const ring = Array.from({ length: 12 }, (_, k) => new THREE.Vector3(Math.cos(k * 0.5236), 0, Math.sin(k * 0.5236)));
    const ball = [...ring, new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.7, 0.7, 0), new THREE.Vector3(-0.7, 0.7, 0), new THREE.Vector3(0, 0.7, 0.7), new THREE.Vector3(0, 0.7, -0.7)];
    const b = Math.max(feel(J.spine(0.25).p, ring, DIM.rmax * 0.5 * 0.85), feel(J.spine(0.7).p, ring, DIM.rtop * 0.5 * 0.85)), h = feel(J.head, ball, DIM.headR * 0.5 * 0.8);
    if (b > 0.02) lines.push(`HIT ${P.id} body ${(b * 100).toFixed(0)} cm into the set (${what})`);
    if (h > 0.02) lines.push(`HIT ${P.id} head ${(h * 100).toFixed(0)} cm into the set (${what})`);
    const g = ground[P.id] ?? 0; for (const [s, a] of [["R", J.ankleR], ["L", J.ankleL]] as [string, THREE.Vector3][]) { const y = W(a).y - chars.getWorldPosition(new THREE.Vector3()).y; if (y < g * 0.5 - 0.03) lines.push(`SINK ${P.id} ${s} foot ${((g * 0.5 - y) * 100).toFixed(0)} cm under the ground`); }
  });
  for (const l of lines) console.error(`QA f${String(F).padStart(4, "0")} t${t.toFixed(2)} ${l}`);
  if (!lines.length) console.error(`QA f${String(F).padStart(4, "0")} t${t.toFixed(2)} OK`);
};
