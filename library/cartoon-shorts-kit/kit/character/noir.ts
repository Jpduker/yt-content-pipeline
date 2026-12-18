// character · noir: the AMBER NOIR cast of "Between the Ifs" drawn with this kit. Everything else (body, motion, world, light) stays the kit's own.
// Black round head, tall cream oval eyes, short cream brows, small cream mouth, amber rim on the lit edge, sleeves, trousers, shoes, hood, bun, cap, glasses.
// A style without `noir` is drawn exactly as before.
import * as THREE from "three";
import type { Face, Joints } from "./skeleton";
import { paintMat } from "./paint";

export interface Noir {
  rim?: string;                                   // amber edge on the lit side
  sleeves?: { color: string; len?: number };      // 1 = to the wrist, 0.4 = T-shirt
  legs?: { color: string };                       // trousers (missing = ink legs like the hero's)
  shoes?: string;
  hood?: string;                                  // hood down, around the neck
  scarf?: string;
  bun?: string;
  tail?: { color: string; band: string };         // high ponytail on the side of the head
  cap?: { color: string; brim: string; flat?: boolean };
  glasses?: boolean; mustache?: string;
  /** a FACE OF ONE'S OWN (Vivek 2026-12-18): eye shape, pupils, lashes, brows; missing = the hero's tall plain cream ovals */
  eye?: { shape?: "oval" | "round" | "narrow" | "tall"; pupil?: number; lashes?: boolean; lid?: number };
  brow?: { w?: number; color?: string; arch?: number; len?: number };
  beard?: string;      // stubble / short beard on the lower face
  watch?: string;      // wrist watch on the left wrist (strap colour)
}
/** extra face marks that any expression can carry (read from the face object, all optional) */
export type FaceFx = { blush?: number; sweat?: number; anger?: number; tongue?: boolean; sparkle?: number };
export const HEAD = "#16121c", FEAT = "#fbf3e2", RIM = "#ffb347", NOIR_INK = "#100c14";
type Ctx = CanvasRenderingContext2D;

const bar = (x: Ctx, pts: [number, number][], w: number) => {
  x.lineWidth = w; x.lineCap = "round"; x.lineJoin = "round"; x.beginPath(); x.moveTo(...pts[0]);
  if (pts.length === 3) x.quadraticCurveTo(...pts[1], ...pts[2]); else x.lineTo(...pts[1]); x.stroke();
};

/** The face: the kit's expressions redrawn with the hero's features. Same canvas and same sliding as paint.ts drawFace. */
export function drawNoirFace(face: Face, dx: number, dy: number, comp: number, o: Noir): HTMLCanvasElement {
  const N = 512, c = document.createElement("canvas"); c.width = c.height = N; const x = c.getContext("2d")!, k = N / 1.05;
  x.translate(N / 2, N / 2); x.scale(k, k); x.save(); x.beginPath(); x.ellipse(0, 0, 0.488, 0.454, 0, 0, 7); x.clip();
  x.strokeStyle = x.fillStyle = FEAT;
  const ey = (face.eyesY ?? 0) + dy - 0.02, sep = 0.31 * comp, ab = 1 - Math.min(1, Math.max(0, face.blink ?? 0));
  for (const side of [-1, 1]) {
    x.save(); x.translate(dx + (side * sep) / 2, ey); x.scale(comp, 1);
    const E = o.eye ?? {}, sh = E.shape ?? "tall", wide = face.eyes === "O" || face.eyes === "big" || face.eyes === "ring" || face.eyes === "blank";
    const SZ = sh === "round" ? [0.066, 0.07] : sh === "oval" ? [0.06, 0.08] : sh === "narrow" ? [0.066, 0.05] : [0.044, 0.082], rx = SZ[0] * (wide ? 1.15 : 1), ry = SZ[1] * (wide ? 1.17 : 1);
    const b = face.brows ?? { ang: 0, height: wide ? 0.03 : 0 }, Bw = o.brow ?? {}, bl = 0.066 * (Bw.len ?? 1), ba = Bw.arch ?? 0.009;
    x.save(); x.translate(0, -Math.max(0.142, ry + 0.06) - b.height); x.rotate(side * b.ang); if (Bw.color) x.strokeStyle = Bw.color; bar(x, [[-bl, 0.004], [0, -ba], [bl, 0.004]], 0.028 * (Bw.w ?? 1)); x.strokeStyle = FEAT; x.restore();
    const shut = ab < 0.12 || face.eyes === "line";
    if (shut) bar(x, [[-0.05, 0.005], [0, 0.02], [0.05, 0.005]], 0.022);
    else if (face.eyes === "arc") bar(x, [[-0.055, 0.03], [0, -0.07], [0.055, 0.03]], 0.026);
    else if (face.eyes === "chevron") { x.lineWidth = 0.026; x.lineJoin = "round"; x.lineCap = "round"; x.beginPath(); x.moveTo(side * 0.05, -0.05); x.lineTo(-side * 0.045, 0); x.lineTo(side * 0.05, 0.05); x.stroke(); }
    else {
      x.save(); x.beginPath();
      // "moon" (half shut) keeps the tall oval and lowers a flat lid over it
      const lid = face.eyes === "moon" ? Math.min(1, 0.45 + 0.6 * (face.lid ?? 0.75)) : 1, top = -ry + 2 * ry * (1 - lid);
      const lid2 = Math.max(top, E.lid ? -ry + 2 * ry * E.lid : -1);
      x.rect(-0.2, lid2, 0.4, 0.5); x.clip(); x.beginPath(); x.ellipse(0, 0, rx, ry * ab, 0, 0, 7); x.fill();
      if (E.pupil && ab > 0.3) {   // a dark pupil with a light catch: looks where the face slides
        const pr = rx * E.pupil, lk = face.look ?? [0, 0]; x.fillStyle = HEAD; x.beginPath(); x.ellipse(lk[0] * rx * 0.35, ry * 0.12 + lk[1] * ry * 0.3, pr, Math.min(pr * 1.18, ry * ab * 0.9), 0, 0, 7); x.fill();
        x.fillStyle = FEAT; x.beginPath(); x.arc(lk[0] * rx * 0.35 - pr * 0.35, ry * 0.12 - pr * 0.45, pr * 0.3, 0, 7); x.fill(); }
      x.restore();
      if (lid2 > -ry + 0.002 && ab > 0.12) bar(x, [[-rx * 1.1, lid2 + 0.004], [rx * 1.1, lid2 - 0.004 * side]], 0.02);   // the heavy lid line
      if (E.lashes && ab > 0.12) { x.lineWidth = 0.016; x.lineCap = "round"; for (const q of [0, 1]) { const a = -0.5 - q * 0.45; x.beginPath(); x.moveTo(side * rx * Math.cos(a), ry * Math.sin(a)); x.lineTo(side * (rx * Math.cos(a) + 0.03), ry * Math.sin(a) - 0.03); x.stroke(); } }
    }
    if (o.glasses) { x.lineWidth = 0.013; x.beginPath(); x.ellipse(0, 0, 0.118, 0.12, 0, 0, 7); x.stroke(); }
    x.restore();
  }
  if (o.glasses) { x.lineWidth = 0.013; x.beginPath(); x.moveTo(dx - sep / 2 + 0.118 * comp, ey); x.lineTo(dx + sep / 2 - 0.118 * comp, ey); x.stroke(); }
  x.save(); x.translate(1.3 * dx + (face.mouthX ?? 0) * comp, 0.18 + dy * 1.1); x.rotate(face.mouthTilt ?? 0); x.scale(comp * 1.25, 1.25);
  const s = face.mouthScale ?? 1, open = face.mouthOpen ?? 1, m = face.mouth;
  if (o.mustache) { x.fillStyle = o.mustache; for (const g of [-1, 1]) { x.beginPath(); x.moveTo(0, -0.066); x.bezierCurveTo(g * 0.06, -0.1, g * 0.13, -0.05, g * 0.165, -0.02); x.bezierCurveTo(g * 0.1, -0.01, g * 0.05, -0.022, 0, -0.03); x.closePath(); x.fill(); } x.fillStyle = FEAT; }
  const crescent = (w: number, h: number) => { x.beginPath(); x.moveTo(-w / 2, -0.012); x.quadraticCurveTo(0, 0.012, w / 2, -0.012); x.quadraticCurveTo(w * 0.36, h, 0, h); x.quadraticCurveTo(-w * 0.36, h, -w / 2, -0.012); x.closePath(); x.fill(); };
  if (m === "smile") bar(x, [[-0.075 * s, -0.008], [0, 0.05], [0.075 * s, -0.008]], 0.025);
  else if (m === "smirk") bar(x, [[-0.055 * s, 0.012], [0.02, 0.024], [0.06 * s, -0.012]], 0.025);
  else if (m === "line") bar(x, [[-0.055 * s, 0], [0.055 * s, 0]], 0.025);
  else if (m === "wavy") { x.lineWidth = 0.024; x.lineCap = "round"; x.beginPath(); x.moveTo(-0.08 * s, 0.012); x.bezierCurveTo(-0.04 * s, -0.035, -0.02 * s, -0.02, 0, 0); x.bezierCurveTo(0.02 * s, 0.02, 0.04 * s, 0.035, 0.08 * s, -0.012); x.stroke(); }
  else if (m === "o") { x.beginPath(); x.ellipse(0, 0.01, 0.034 * s, 0.045 * open, 0, 0, 7); x.fill(); }
  else if (m === "teeth") { crescent(0.2 * s, 0.085 * open); x.strokeStyle = HEAD; x.lineWidth = 0.009; for (const q of [-0.3, -0.1, 0.1, 0.3]) { x.beginPath(); x.moveTo(q * 0.2 * s, -0.02); x.lineTo(q * 0.2 * s, 0.1); x.stroke(); } }
  else if (m === "laugh") { crescent(0.19 * s, 0.125 * open); if (open > 0.4) { x.save(); x.clip(); x.fillStyle = "#e8606e"; x.beginPath(); x.ellipse(0, 0.125 * open, 0.05 * s, 0.04 * open, 0, 0, 7); x.fill(); x.restore(); } }
  else if (m === "talk") { const h = face.talk ?? { w: 0.12, h: 0 }; if (h.h < 0.015) bar(x, [[-h.w / 2.2, 0], [h.w / 2.2, 0]], 0.024); else if (h.round) { x.beginPath(); x.ellipse(0, h.h * 0.35, h.w / 2.3, h.h / 2, 0, 0, 7); x.fill(); } else crescent(h.w * 0.9, Math.max(0.03, h.h * 0.9)); }
  x.restore();
  const fx = face as Face & FaceFx;
  if (o.beard) { x.save(); x.fillStyle = o.beard; x.globalAlpha = 0.75; x.beginPath(); x.ellipse(1.3 * dx, 0.12 + dy, 0.34, 0.3, 0, 0.12 * Math.PI, 0.88 * Math.PI); x.ellipse(1.3 * dx, 0.1 + dy, 0.2, 0.13, 0, 0.92 * Math.PI, 0.08 * Math.PI, true); x.closePath(); x.fill(); x.restore(); }
  if (fx.blush) { x.save(); x.globalAlpha = 0.45 * fx.blush; x.fillStyle = "#ff7a5c"; for (const g of [-1, 1]) { x.beginPath(); x.ellipse(dx + g * sep * 0.78, 0.1 + dy, 0.07, 0.04, 0, 0, 7); x.fill(); } x.restore(); }
  if (fx.anger) { x.save(); x.globalAlpha = fx.anger; x.strokeStyle = "#ff4a3a"; x.lineWidth = 0.022; x.lineCap = "round"; x.translate(dx + 0.24, -0.3 + dy); for (const r of [0, 1, 2, 3]) { x.save(); x.rotate(r * Math.PI / 2); bar(x, [[0.018, 0.012], [0.05, 0.03], [0.06, 0.06]], 0.022); x.restore(); } x.restore(); }
  if (fx.sweat) { x.save(); x.globalAlpha = Math.min(1, fx.sweat); x.fillStyle = "#9fd8ff"; x.translate(dx + 0.3, -0.2 + dy + 0.06 * fx.sweat); x.beginPath(); x.moveTo(0, -0.06); x.quadraticCurveTo(0.04, 0.0, 0.0, 0.03); x.quadraticCurveTo(-0.04, 0.0, 0, -0.06); x.fill(); x.restore(); }
  x.restore(); return c;
}
export function noirFaceTex(face: Face, dx: number, dy: number, comp: number, o: Noir): THREE.Texture { const t = new THREE.CanvasTexture(drawNoirFace(face, dx, dy, comp, o)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

const cache = new Map<string, unknown>();
const once = <T,>(k: string, f: () => T): T => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k) as T; };
const flat = (c: string) => once(`flat${c}`, () => new THREE.MeshBasicMaterial({ color: c, toneMapped: false }));
const cloth = (c: string, light: [number, number, number]) => once(`cloth${c}${light}`, () => paintMat({ color: c, shade: [0.62, 0.56, 0.74], bright: 0.06, rim: 0.12, paint: 0.6, light }));
const ball = () => once("ball", () => new THREE.SphereGeometry(1, 40, 28));

/** Screen direction of the rim: towards the light, a little up, and a step away from the camera so only the edge shows. */
export function rimOffset(toCam: THREE.Vector3, light: [number, number, number], size = 1): THREE.Vector3 {
  const r = new THREE.Vector3(0, 1, 0).cross(toCam).normalize(), u = toCam.clone().cross(r), s = new THREE.Vector3(...light).dot(r) < 0 ? -1 : 1;
  return r.multiplyScalar(0.036 * s * size).addScaledVector(u, 0.014 * size).addScaledVector(toCam, -0.05);
}
const along = (p: THREE.Vector3[], k: number) => new THREE.CatmullRomCurve3(new THREE.CatmullRomCurve3(p, false, "centripetal").getPoints(24).slice(0, Math.max(3, Math.round(24 * k) + 1)), false, "centripetal");

/** Sleeves, trousers, shoes, hood and scarf over the kit's ink limbs. arms/legs: the same points the ink strokes use. */
export function dress(g: THREE.Group, trash: { dispose: () => void }[], jt: Joints, o: Noir, arms: THREE.Vector3[][], light: [number, number, number], toCam: THREE.Vector3, neck: { p: THREE.Vector3; tan: THREE.Vector3; e1: THREE.Vector3 }, width: number) {
  const ro = rimOffset(toCam, light), ink = flat(NOIR_INK), rim = flat(o.rim ?? RIM), fwd = toCam.clone().multiplyScalar(0.1);
  const put = (geo: THREE.BufferGeometry, m: THREE.Material, at?: THREE.Vector3) => { const q = new THREE.Mesh(geo, m); if (at) q.position.copy(at); g.add(q); return q; };
  const blob = (p: THREE.Vector3, r: number, m: THREE.Material) => put(ball(), m, p).scale.setScalar(r);
  // solid ink tube, coloured tube a step nearer to the camera, amber tube behind towards the light: outline and rim hold over the body too
  const tube = (p: THREE.Vector3[], k: number, r: number, color: string) => {
    const c = along(p, k), ends = [c.getPoint(0), c.getPoint(1)];
    for (const [q, m, d] of [[r + 0.032, ink, null], [r, cloth(color, light), fwd], [r + 0.03, rim, ro]] as [number, THREE.Material, THREE.Vector3 | null][]) {
      const t = new THREE.TubeGeometry(c, 32, q, 20, false); trash.push(t); put(t, m, d ?? undefined); for (const e of ends) blob(d ? e.clone().add(d) : e, q, m); }
  };
  if (o.sleeves) for (const a of arms) tube(a, (o.sleeves.len ?? 1) * 0.88, 0.078, o.sleeves.color);
  for (const [h, k, a, t] of [[jt.hipR, jt.kneeR, jt.ankleR, jt.toeR], [jt.hipL, jt.kneeL, jt.ankleL, jt.toeL]]) {
    if (o.legs) tube([h, k, a], 0.9, 0.07, o.legs.color);
    if (o.shoes) {
      const dir = t.clone().sub(a).normalize(), c = a.clone().lerp(t, 0.5).add(new THREE.Vector3(0, 0.03, 0)), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
      for (const [e, m, d] of [[0.026, ink, null], [0, cloth(o.shoes, light), fwd]] as [number, THREE.Material, THREE.Vector3 | null][]) { const s = put(ball(), m, d ? c.clone().add(d) : c); s.scale.set(0.085 + e, 0.07 + e, 0.175 + e); s.quaternion.copy(q); }
    }
  }
  if (o.watch && arms[1]) { const a = arms[1], w = a[a.length - 1].clone().lerp(a[a.length - 2], 0.18);
    for (const [e, m, d] of [[0.024, ink, null], [0, cloth(o.watch, light), fwd]] as [number, THREE.Material, THREE.Vector3 | null][]) blob(d ? w.clone().add(d) : w, 0.075 + e, m);
    blob(w.clone().addScaledVector(toCam, 0.14), 0.04, flat("#e8d8a8")); }
  const collar = o.hood ?? o.scarf;
  if (collar) {   // a soft roll around the neck, thicker and lower at the back for the hood
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), neck.tan), R = 0.3 * width, T = o.hood ? 0.115 : 0.095, c = neck.p.clone().addScaledVector(neck.e1, o.hood ? -0.05 : 0);
    for (const [e, m, d] of [[0.034, ink, null], [0, cloth(collar, light), fwd], [0.032, rim, ro]] as [number, THREE.Material, THREE.Vector3 | null][]) {
      const s = put(once(`roll${T + e}${R}`, () => new THREE.TorusGeometry(R, T + e, 24, 72)), m, d ? c.clone().add(d) : c); s.quaternion.copy(q); }
  }
}

/** Bun and cap: in head coordinates (origin at the centre, +z the face), added to the kit's head group. */
export function headwear(head: THREE.Group, o: Noir, light: [number, number, number]) {
  const inner = once("inner", () => new THREE.MeshBasicMaterial({ color: NOIR_INK, side: THREE.BackSide, toneMapped: false }));
  const rimIn = once(`rimIn${o.rim ?? RIM}`, () => new THREE.MeshBasicMaterial({ color: o.rim ?? RIM, side: THREE.BackSide, toneMapped: false }));
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, p: [number, number, number], s: [number, number, number], rx = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(...p); q.scale.set(...s); q.rotation.x = rx; head.add(q); };
  if (o.bun) { add(ball(), cloth(o.bun, light), [-0.05, 0.53, -0.08], [0.17, 0.155, 0.17]); add(ball(), inner, [-0.05, 0.53, -0.08], [0.205, 0.19, 0.205]); add(ball(), rimIn, [-0.05, 0.53, -0.08], [0.218, 0.203, 0.218]); }
  if (o.tail) {   // leaves the head high on the side, hangs past the chin; the silhouette reads from the front and from behind
    const c = new THREE.CatmullRomCurve3(([[-0.3, 0.36, -0.12], [-0.52, 0.5, -0.14], [-0.68, 0.3, -0.14], [-0.7, -0.1, -0.12], [-0.6, -0.44, -0.08]] as [number, number, number][]).map((p) => new THREE.Vector3(...p)));
    const geo = (e: number) => once(`tail${e}`, () => { const g = new THREE.TubeGeometry(c, 40, 1, 16, false), q = g.attributes.position as THREE.BufferAttribute, n = g.attributes.normal as THREE.BufferAttribute;
      for (let i = 0; i < q.count; i++) { const t = Math.floor(i / 17) / 40, r = 0.035 + 0.075 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.95)) + e, p = c.getPointAt(t); q.setXYZ(i, p.x + n.getX(i) * r, p.y + n.getY(i) * r, p.z + n.getZ(i) * r); } return g; });
    add(geo(0), cloth(o.tail.color, light), [0, 0, 0], [1, 1, 1]); add(geo(0.03), inner, [0, 0, 0], [1, 1, 1]); add(geo(0.045), rimIn, [0, 0, 0], [1, 1, 1]);
    add(ball(), cloth(o.tail.band, light), [-0.43, 0.46, -0.13], [0.125, 0.125, 0.125]); add(ball(), inner, [-0.43, 0.46, -0.13], [0.155, 0.155, 0.155]);
  }
  if (o.cap) {
    const dome = once("dome", () => new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2)), f = o.cap.flat, h = f ? 0.36 : 0.46, y = f ? 0.17 : 0.12;
    const m = once(`cap${o.cap.color}${light}`, () => paintMat({ color: o.cap!.color, shade: [0.66, 0.58, 0.72], bright: 0.06, rim: 0.12, sheen: 0.4, paint: 1, light, side: THREE.DoubleSide }));
    add(dome, m, [0, y, -0.01], [0.525, h, 0.525], -0.12); add(dome, inner, [0, y - 0.03, -0.01], [0.56, h + 0.065, 0.56], -0.12);
    add(ball(), cloth(o.cap.brim, light), [0, y + 0.035, 0.52], [0.36, 0.034, f ? 0.17 : 0.27], 0.12); add(ball(), inner, [0, y + 0.035, 0.52], [0.392, 0.064, (f ? 0.17 : 0.27) + 0.032], 0.12);
  }
}
