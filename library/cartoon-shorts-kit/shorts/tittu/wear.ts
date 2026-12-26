// CLOTHES for the kit's stickmen, hung on the joints the kit solved (group.userData.joints): the kit itself is not touched.
// Everything is a pure function of the pose, redrawn each frame like the character. Units D. Layers from the body outwards:
// bean texture (shirt, saree, kurta, vest) → limbs (sleeves, trousers, shoes) → skirts (lungi, panche, saree) → towel, pallu, garland, bag → head.
import * as THREE from "three";
import { DIM, type Joints } from "../../kit/character/skeleton";
import { paintMat, INK } from "../../kit/character/paint";
type V3 = [number, number, number];
export type Top = { t: "shirt" | "saree" | "kurta" | "vest"; base: string; check?: string; line?: string; stripes?: string; flowers?: string; dots?: string; open?: string; placket?: boolean; pocket?: string; pen?: string; collar?: string; blouse?: string; border?: string; buttons?: string; sheen?: string };
export type Skirt = { color: string; border?: string; check?: string; dots?: string; len: number; wrap?: boolean; pleats?: boolean; flare?: number };
export interface Wear {
  top: Top; sleeves?: { color: string; len: number }; legs?: { color: string }; feet?: { t: "shoe" | "chappal"; color: string }; skirt?: Skirt;
  towel?: { color: string; stripe: string }; headTowel?: { color: string; stripe: string }; pallu?: { color: string; border: string }; garland?: [string, string]; chain?: string; sash?: string; waist?: string;
  bag?: { color: string; strap: string }; backpack?: string; watch?: string; bangles?: string; rings?: string; whistle?: string;
  bun?: string; bunFlower?: string; braid?: string; tiara?: string; turban?: { color: string; band: string; plume: string }; cap?: { color: string; brim: string };
  glasses?: string; sunglasses?: boolean; stache?: string; thinStache?: boolean; bigStache?: boolean; stubble?: boolean; beard?: string; bindi?: string; nose?: string; ears?: string;
}
const cache = new Map<string, unknown>();
const once = <T,>(k: string, f: () => T): T => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k) as T; };
const ink = () => once("ink", () => new THREE.MeshBasicMaterial({ color: INK, toneMapped: false }));
const inner = () => once("inner", () => new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide, toneMapped: false }));
const cloth = (c: string, l: V3) => once(`c${c}${l}`, () => paintMat({ color: c, shade: [0.66, 0.6, 0.78], bright: 0.06, rim: 0.12, paint: 0.6, light: l, side: THREE.DoubleSide }));
const gold = (c: string, l: V3) => once(`g${c}${l}`, () => paintMat({ color: c, shade: [0.8, 0.62, 0.46], bright: 0.1, rim: 0.16, sheen: 0.45, paint: 1, light: l }));
const ball = () => once("ball", () => new THREE.SphereGeometry(1, 20, 14));
const rnd = (i: number) => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
const canvas = (w: number, h: number, f: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")!); const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t; };

// ------------------------------------------------------------ the bean's own texture: u = around (0.5 front), v = height
const topTex = (o: Top) => canvas(1024, 640, (x) => {
  const W = 1024, H = 640, L = DIM.spineLen, X = (a: number) => W * (a / (2 * Math.PI) + 0.5), Y = (s: number) => H * (1 - s / L), T = (0.024 * H) / L;
  x.lineJoin = x.lineCap = "round"; x.fillStyle = o.t === "saree" ? o.blouse! : o.base; x.fillRect(0, 0, W, H);
  const line = (p: [number, number][], w = T, c = INK) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); p.forEach(([a, s], i) => (i ? x.lineTo(X(a), Y(s)) : x.moveTo(X(a), Y(s)))); x.stroke(); };
  if (o.check) { x.globalAlpha = 0.75; x.fillStyle = o.check; for (let i = 0; i < 14; i++) x.fillRect((i / 14) * W, 0, W / 38, H); for (let s = 0.02; s < L; s += 0.19) x.fillRect(0, Y(s + 0.075), W, Y(0) - Y(0.075)); x.globalAlpha = 1; }
  if (o.stripes) { x.fillStyle = o.stripes; for (let s = 0.05; s < L; s += 0.25) x.fillRect(0, Y(s + 0.1), W, Y(0) - Y(0.1)); }
  if (o.line) { x.fillStyle = o.line; for (let i = 0; i < 28; i++) x.fillRect((i / 28) * W + 9, 0, 4, H); if (o.check) for (let s = 0.14; s < L; s += 0.19) x.fillRect(0, Y(s), W, 4); }
  if (o.flowers) for (let i = 0; i < 42; i++) { const cx = rnd(i) * W, cy = rnd(i + 60) * H; x.fillStyle = o.flowers; for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(cx + 13 * Math.cos(k * 1.257), cy + 13 * Math.sin(k * 1.257), 9, 0, 7); x.fill(); } x.fillStyle = "#c8302a"; x.beginPath(); x.arc(cx, cy, 6, 0, 7); x.fill(); }
  if (o.dots && o.t !== "saree") { x.fillStyle = o.dots; for (let i = 0; i < 20; i++) for (let j = 0; j < 9; j++) { x.beginPath(); x.arc(((i + (j % 2) / 2) / 20) * W, (j + 0.5) * (H / 9), 6, 0, 7); x.fill(); } }
  if (o.sheen) { x.globalAlpha = 0.35; x.fillStyle = o.sheen; x.fillRect(X(-0.9), 0, 60, H); x.fillRect(X(0.7), 0, 40, H); x.globalAlpha = 1; }
  if (o.open) { x.fillStyle = o.open; x.beginPath(); x.moveTo(X(0), Y(0.5)); x.lineTo(X(-0.4), Y(L)); x.lineTo(X(0.4), Y(L)); x.closePath(); x.fill(); x.strokeStyle = INK; x.lineWidth = T; x.stroke(); }
  if (o.placket) { line([[0, 0], [0, o.open ? 0.5 : L]]); x.fillStyle = "#fff6e0"; for (let s = 0.14; s < (o.open ? 0.5 : 0.95); s += 0.2) { x.beginPath(); x.arc(X(0.11), Y(s), 8, 0, 7); x.fill(); x.lineWidth = 3; x.strokeStyle = INK; x.stroke(); } }
  if (o.t === "shirt" && (o.collar || o.placket)) for (const k of [-1, 1]) { x.fillStyle = o.collar ?? o.base; x.beginPath(); x.moveTo(X(0), Y(0.94)); x.lineTo(X(k * 0.52), Y(0.84)); x.lineTo(X(k * 0.75), Y(1.1)); x.lineTo(X(k * 0.2), Y(1.15)); x.closePath(); x.fill(); x.lineWidth = T * 0.8; x.strokeStyle = INK; x.stroke(); }
  if (o.pocket) { x.fillStyle = o.pocket; x.fillRect(X(0.42), Y(0.8), 66, 74); x.lineWidth = T * 0.7; x.strokeStyle = INK; x.strokeRect(X(0.42), Y(0.8), 66, 74); if (o.pen) { x.fillStyle = o.pen; x.fillRect(X(0.42) + 42, Y(0.88), 9, 44); } }
  if (o.t === "vest") { x.fillStyle = "#FFFBF4"; for (const k of [-1, 1]) { x.beginPath(); x.ellipse(X(k * 1.5), Y(1.12), 108, 130, 0, 0, 7); x.fill(); x.lineWidth = T * 0.7; x.strokeStyle = INK; x.stroke(); } x.beginPath(); x.ellipse(X(0), Y(1.2), 78, 118, 0, 0, 7); x.fill(); x.stroke(); }
  if (o.t === "kurta") { x.fillStyle = o.line ?? "#e0a020"; x.fillRect(X(-0.1), Y(L), X(0.1) - X(-0.1), Y(0.35) - Y(L)); x.lineWidth = 4; x.strokeStyle = INK; x.strokeRect(X(-0.1), Y(L), X(0.1) - X(-0.1), Y(0.35) - Y(L)); x.fillStyle = o.buttons ?? "#fff"; for (let s = 0.45; s < 1; s += 0.15) { x.beginPath(); x.arc(X(0), Y(s), 8, 0, 7); x.fill(); } }
  if (o.t === "saree") {   // the drape: from the character's right hip up over the left shoulder; blouse shows on the right side of the chest
    const drape = () => { x.beginPath(); x.moveTo(-20, Y(0)); x.lineTo(-20, Y(0.45)); x.lineTo(X(-1.5), Y(0.42)); x.quadraticCurveTo(X(-0.7), Y(0.55), X(-0.18), Y(1.28)); x.lineTo(X(1.45), Y(1.28)); x.quadraticCurveTo(X(1.4), Y(0.7), X(1.9), Y(0.45)); x.lineTo(W + 20, Y(0.45)); x.lineTo(W + 20, Y(0)); x.closePath(); };
    x.fillStyle = o.base; drape(); x.fill(); x.save(); drape(); x.clip();
    if (o.dots) { x.fillStyle = o.dots; for (let i = 0; i < 26; i++) for (let j = 0; j < 9; j++) { x.beginPath(); x.arc(((i + (j % 2) / 2) / 26) * W, (j + 0.5) * (H / 9), 7, 0, 7); x.fill(); } }
    x.strokeStyle = "rgba(60,10,40,0.28)"; x.lineWidth = 6; for (const d of [0.25, 0.55, 0.85]) { x.beginPath(); x.moveTo(X(-1.2 + d), Y(0.2)); x.quadraticCurveTo(X(-0.3 + d), Y(0.6), X(0.1 + d), Y(1.28)); x.stroke(); } x.restore();
    const edge = () => { x.beginPath(); x.moveTo(X(-1.5), Y(0.42)); x.quadraticCurveTo(X(-0.7), Y(0.55), X(-0.18), Y(1.28)); }; edge(); x.lineWidth = 46; x.strokeStyle = INK; x.stroke(); edge(); x.lineWidth = 34; x.strokeStyle = o.border!; x.stroke(); edge(); x.lineWidth = 4; x.strokeStyle = "rgba(160,60,20,0.7)"; x.stroke();
  }
});
const skirtTex = (o: Skirt) => canvas(1024, 512, (x) => { const W = 1024, H = 512; x.fillStyle = o.color; x.fillRect(0, 0, W, H);
  if (o.check) { x.fillStyle = o.check; x.globalAlpha = 0.8; for (let i = 0; i < 16; i++) x.fillRect((i / 16) * W, 0, 12, H); for (let j = 0; j < 7; j++) x.fillRect(0, (j / 7) * H, W, 10); x.globalAlpha = 1; }
  if (o.dots) { x.fillStyle = o.dots; for (let i = 0; i < 22; i++) for (let j = 0; j < 9; j++) { x.beginPath(); x.arc(((i + (j % 2) / 2) / 22) * W, (j + 0.5) * (H / 9), 7, 0, 7); x.fill(); } }
  if (o.pleats) { for (let i = 0; i < 9; i++) { const a = (i - 4) * 26; x.strokeStyle = i % 2 ? "rgba(255,255,255,0.22)" : "rgba(50,10,40,0.38)"; x.lineWidth = 7; x.beginPath(); x.moveTo(W / 2 + a * 0.5, 0); x.lineTo(W / 2 + a, H); x.stroke(); } }
  if (o.border) { x.fillStyle = o.border; x.fillRect(0, H - 66, W, 66); x.fillStyle = "rgba(255,255,255,0.5)"; x.fillRect(0, H - 52, W, 5); x.fillStyle = INK; x.fillRect(0, H - 70, W, 6); }
  if (o.wrap) { const a = W * 0.56; x.strokeStyle = INK; x.lineWidth = 9; x.beginPath(); x.moveTo(a, 0); x.quadraticCurveTo(a + 20, H * 0.5, a - 18, H); x.stroke(); x.strokeStyle = "rgba(60,40,70,0.25)"; x.lineWidth = 7; for (const d of [30, 62, 98]) { x.beginPath(); x.moveTo(a - d, 0); x.quadraticCurveTo(a - d * 0.7, H * 0.4, a - d * 1.2, H * 0.85); x.stroke(); } if (o.border) { x.strokeStyle = o.border; x.lineWidth = 16; x.beginPath(); x.moveTo(a + 14, 0); x.quadraticCurveTo(a + 34, H * 0.5, a - 4, H); x.stroke(); } }
});

type Tr = { dispose: () => void }[];
export interface WearCtx { cam: V3; light: V3; width: number; swing?: number; /** height of the seat in the drawing, when seated */ seat?: number }
/** hangs the clothes on a character built by the kit (call right after buildCharacter, before applySiteLight) */
export function wear(g: THREE.Group, o: Wear, c: WearCtx) {
  const jt = g.userData.joints as Joints, trash = g.userData.trash as Tr, light = c.light, M = DIM, wd = c.width, sw = c.swing ?? 0;
  const mid = jt.spine(0.5).p, toCam = new THREE.Vector3(...c.cam).sub(mid).normalize(), fwd = toCam.clone().multiplyScalar(0.07);
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, own = true) => { if (own) trash.push(geo); const q = new THREE.Mesh(geo, m); g.add(q); return q; };
  const blob = (p: THREE.Vector3, r: number, m: THREE.Material, e = 0.022) => { const a = add(ball(), m, false); a.position.copy(p); a.scale.setScalar(r); if (e) { const b = add(ball(), inner(), false); b.position.copy(p); b.scale.setScalar(r + e); } return a; };
  // frame of the bean at height s (D): centre, tangent, e1 = front, e2 = the character's left; radius of the bean there
  const fr = (s: number) => { const { p, tan } = jt.spine(s / M.spineLen), e1 = jt.front.clone().addScaledVector(tan, -jt.front.dot(tan)).normalize(), e2 = new THREE.Vector3().crossVectors(tan, e1); return { p, tan, e1, e2 }; };
  const rad = (s: number) => { const t = Math.min(1, Math.max(0, (s - M.sb) / (M.st - M.sb))), e = (1 - Math.cos(Math.PI * t)) / 2; let r = M.rmax + (M.rtop - M.rmax) * e; if (s > M.st) r *= Math.sqrt(Math.max(0.05, 1 - ((s - M.st) / (M.spineLen - M.st)) ** 2)); return r * wd; };
  const surf = (a: number, s: number, gap: number) => { const f = fr(s); return f.p.clone().addScaledVector(f.e1, Math.cos(a) * (rad(s) + gap)).addScaledVector(f.e2, Math.sin(a) * (rad(s) + gap)); };

  // --- the bean's drawing
  (g.children[0] as THREE.Mesh).material = once(`top${JSON.stringify(o.top)}${light}`, () => paintMat({ map: topTex(o.top), shade: [0.68, 0.61, 0.8], bright: 0.05, rim: 0.12, paint: 0.5, light }));

  // --- limbs: ink tube, coloured tube one step nearer to the camera (the outline also holds over the body)
  const tube = (p: THREE.Vector3[], k: number, r0: number, r1: number, col: string) => {
    const full = new THREE.CatmullRomCurve3(p, false, "centripetal").getPoints(24), cut = new THREE.CatmullRomCurve3(full.slice(0, Math.max(3, Math.round(24 * k) + 1)), false, "centripetal");
    for (const [e, m, d] of [[0.03, ink(), 0], [0, cloth(col, light), 1]] as [number, THREE.Material, number][]) {
      const N = 26, geo = new THREE.TubeGeometry(cut, N, 1, 16, false), q = geo.attributes.position as THREE.BufferAttribute, n = geo.attributes.normal as THREE.BufferAttribute;
      for (let i = 0; i < q.count; i++) { const t = Math.floor(i / 17) / N, r = r0 + (r1 - r0) * t + e, c0 = cut.getPointAt(t); q.setXYZ(i, c0.x + n.getX(i) * r, c0.y + n.getY(i) * r, c0.z + n.getZ(i) * r); }
      const me = add(geo, m); if (d) me.position.copy(fwd);
      for (const [t, r] of [[0, r0], [1, r1]] as const) { const b = add(ball(), m, false); b.position.copy(cut.getPointAt(t)); if (d) b.position.add(fwd); b.scale.setScalar(r + e); if (t === 1) b.scale.setScalar((r + e) * 0.98); }
    } };
  const arm = (h: THREE.Vector3, e: THREE.Vector3, m: THREE.Vector3) => { const p1 = h.clone().lerp(e, 0.7), p2 = e.clone().lerp(m, 0.5), out: THREE.Vector3[] = []; for (let i = 0; i <= 12; i++) { const t = i / 12, u = 1 - t; out.push(h.clone().multiplyScalar(u * u * u).addScaledVector(p1, 3 * u * u * t).addScaledVector(p2, 3 * u * t * t).addScaledVector(m, t * t * t)); } return out; };
  const aR = arm(jt.shoulderR, jt.elbowR, jt.handR), aL = arm(jt.shoulderL, jt.elbowL, jt.handL);
  if (o.sleeves) for (const a of [aR, aL]) tube(a, o.sleeves.len, 0.085, 0.1, o.sleeves.color);
  if (o.legs) for (const l of [[jt.hipR, jt.kneeR, jt.ankleR], [jt.hipL, jt.kneeL, jt.ankleL]]) tube(l, 0.93, 0.105, 0.085, o.legs.color);
  for (const [a, t] of [[jt.ankleR, jt.toeR], [jt.ankleL, jt.toeL]]) if (o.feet) {
    const dir = t.clone().sub(a).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir), chap = o.feet.t === "chappal", c0 = a.clone().lerp(t, 0.5).add(new THREE.Vector3(0, chap ? 0.052 : 0.084, 0));
    for (const [e, m, d] of [[0.024, ink(), 0], [0, cloth(chap ? "#f3e6cc" : o.feet.color, light), 1.15]] as [number, THREE.Material, number][]) { const s = add(ball(), m, false); s.position.copy(c0).addScaledVector(fwd, d).add(new THREE.Vector3(0, d ? 0.008 : 0, 0)); s.scale.set(0.095 + e, (chap ? 0.034 : 0.07) + e, 0.185 + e); s.quaternion.copy(q); }
    if (chap) { const up = new THREE.Vector3(0, 0.145, 0), low = new THREE.Vector3(0, 0.075, 0), side = new THREE.Vector3().crossVectors(up, dir).normalize().multiplyScalar(0.085), toe = a.clone().addScaledVector(dir, 0.2).add(low);
      for (const k of [-1, 1]) add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a.clone().addScaledVector(dir, 0.04).addScaledVector(side, k).add(low), a.clone().addScaledVector(dir, 0.11).addScaledVector(side, k * 0.6).add(up), toe]), 10, 0.022, 6), cloth(o.feet.color, light)).position.copy(fwd).multiplyScalar(1.7); } }
  const wrist = (a: THREE.Vector3[], t: number) => a[Math.round(t * 12)];
  if (o.watch) { blob(wrist(aL, 0.86).clone().add(fwd), 0.062, cloth(o.watch, light)); blob(wrist(aL, 0.86).clone().addScaledVector(toCam, 0.13), 0.034, gold("#f0dca0", light), 0); }
  if (o.bangles) for (const a of [aR, aL]) for (const [t, col] of [[0.8, o.bangles], [0.88, "#ffcf40"]] as const) { const d = a[11].clone().sub(a[9]).normalize(), r = add(once("bang", () => new THREE.TorusGeometry(0.062, 0.02, 8, 20)), cloth(col, light), false); r.position.copy(a[9]).lerp(a[11], (t - 0.75) / 0.16); r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d); }
  if (o.rings) for (const h of [jt.handR, jt.handL]) for (const k of [-0.03, 0.03]) { const s = blob(h.clone().addScaledVector(toCam, 0.075).add(new THREE.Vector3(k, 0.02, 0)), 0.026, gold(o.rings, light), 0.008); void s; }

  // --- skirts: rings swept from the waist to the hem; every ring is a capsule around both legs, so a stride opens the cloth and no leg comes through
  const skirt = (k: Skirt, sTop: number, extra0 = 0) => {
    const NA = 48, NR = 14, wa = fr(sTop), dirF = jt.front, dirL = jt.right.clone().negate(), r0 = rad(sTop) + 0.01 + extra0;
    const legR = (t: number) => (t < 0.5 ? jt.hipR.clone().lerp(jt.kneeR, t * 2) : jt.kneeR.clone().lerp(jt.ankleR, t * 2 - 1)), legL = (t: number) => (t < 0.5 ? jt.hipL.clone().lerp(jt.kneeL, t * 2) : jt.kneeL.clone().lerp(jt.ankleL, t * 2 - 1));
    const inside = [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].filter((t) => t < k.len).flatMap((t) => [legR(t), legL(t)]);   // the bent legs the cloth has to stay in front of, also in a run
    const make = (e: number) => { const pos: number[] = [], uv: number[] = [], idx: number[] = [];
      for (let j = 0; j <= NR; j++) { const v = j / NR, tl = Math.max(0, v * k.len * 1.12 - 0.12), a = legR(tl), b = legL(tl), m0 = a.clone().add(b).multiplyScalar(0.5), kk = Math.min(1, v * 3.2), ctr = wa.p.clone().lerp(m0, kk * kk * (3 - 2 * kk)); ctr.y = wa.p.y + (m0.y - wa.p.y) * Math.min(1, v * 1.0 + 0.0); const yTop = wa.p.y, yHem = legR(k.len).y * 0.5 + legL(k.len).y * 0.5; ctr.y = yTop + (yHem - yTop) * v; if (c.seat) { const kn = jt.kneeR.y * 0.5 + jt.kneeL.y * 0.5 + 0.1; ctr.y = v < 0.42 ? yTop + (kn - yTop) * Math.sqrt(v / 0.42) : kn + (yHem - kn) * ((v - 0.42) / 0.58) ** 1.25; }   /* seated: the cloth lies flat over the thighs and falls from the knees */
        const half = a.clone().sub(b).multiplyScalar(0.5); half.y = 0; const near = inside.map((q) => ({ x: q.x - ctr.x, z: q.z - ctr.z, w: Math.max(0, Math.min(1, 1.6 - Math.abs(q.y - ctr.y) / 0.11)) })).filter((q) => q.w > 0), push = (d: THREE.Vector3, bean: number) => { const now = Math.max(bean, Math.abs(half.dot(d)) + 0.16); let m = 0; for (const q of near) m = Math.max(m, (q.x * d.x + q.z * d.z + 0.115 - now) * q.w); return m; };
        for (let i = 0; i <= NA; i++) { const an = (i / NA - 0.5) * Math.PI * 2, d = dirF.clone().multiplyScalar(Math.cos(an)).addScaledVector(dirL, Math.sin(an)), bean = r0 * (1 - 0.16 * v) + 0.028 * Math.min(1, v * 9), rr = Math.max(bean, Math.abs(half.dot(d)) + 0.16) + (k.flare ?? 0) * v * v + (k.pleats ? 0.012 * v * Math.cos(an * 18) : 0.01 * v * Math.sin(an * 5)) + e * Math.min(1, 0.45 + v * 5) + push(d, bean);
          const p = ctr.clone().addScaledVector(d, rr).addScaledVector(dirL, sw * 0.12 * v * v); if (j === 0) p.y += e ? 0.012 : 0; if (j === NR) p.y += 0.015 * Math.cos(an * (k.pleats ? 9 : 3)) - (e ? 0.028 : 0); if (c.seat) { const m = jt.hipR.clone().add(jt.hipL).multiplyScalar(0.5), f = (p.x - m.x) * dirF.x + (p.z - m.z) * dirF.z; if (f < 0.46) p.y = Math.max(p.y, c.seat - (e ? 0.012 : 0)); } pos.push(p.x, p.y, p.z); uv.push(i / NA, 1 - v); } }
      for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + NA + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
      const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); ge.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); ge.setIndex(idx); ge.computeVertexNormals(); return ge; };
    const mat = once(`sk${JSON.stringify(k)}${light}`, () => paintMat({ map: skirtTex(k), shade: [0.7, 0.63, 0.82], bright: 0.05, rim: 0.12, paint: 0.6, light, side: THREE.DoubleSide }));
    add(make(0), mat); add(make(0.032), inner());
    { const pts: THREE.Vector3[] = []; for (let i = 0; i < 40; i++) { const an = (i / 40) * Math.PI * 2; pts.push(wa.p.clone().addScaledVector(wa.e1, Math.cos(an) * (r0 + 0.004)).addScaledVector(wa.e2, Math.sin(an) * (r0 + 0.004)).add(new THREE.Vector3(0, 0.004, 0))); } add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 60, 0.011, 6, true), ink()); }
  };
  if (o.skirt) skirt(o.skirt, 0.32);

  // --- ribbons over the body: towel, pallu, sash, straps. path = [angle, height, gap]; width in D across the path
  const ribbon = (pts: THREE.Vector3[], nor: THREE.Vector3[], w: number, col: string, tex?: THREE.Texture) => {
    const cv = new THREE.CatmullRomCurve3(pts, false, "centripetal"), N = 30, make = (e: number, back: number) => { const pos: number[] = [], uv: number[] = [], idx: number[] = [];
      for (let i = 0; i <= N; i++) { const t = i / N, p = cv.getPoint(t), tg = cv.getTangent(t), f = t * (nor.length - 1), a = Math.min(nor.length - 2, Math.floor(f)), n = nor[a].clone().lerp(nor[a + 1], f - a).normalize(), s = new THREE.Vector3().crossVectors(tg, n).normalize();
        for (let j = 0; j <= 4; j++) { const u = j / 4 - 0.5, q = p.clone().addScaledVector(s, u * (w + e * 2)).addScaledVector(n, -Math.abs(u) * Math.abs(u) * 0.1 - back); if (e && i === 0) q.addScaledVector(tg, -e); if (e && i === N) q.addScaledVector(tg, e); pos.push(q.x, q.y, q.z); uv.push(j / 4, t); } }
      for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j, b = a + 5; idx.push(a, b, a + 1, a + 1, b, b + 1); }
      const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); ge.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); ge.setIndex(idx); ge.computeVertexNormals(); return ge; };
    add(make(0, 0), tex ? once(`rb${col}${tex.uuid}${light}`, () => paintMat({ map: tex, shade: [0.68, 0.6, 0.78], bright: 0.05, rim: 0.1, paint: 0.5, light, side: THREE.DoubleSide })) : cloth(col, light));
    add(make(0.03, 0.018), once("ink2", () => new THREE.MeshBasicMaterial({ color: INK, side: THREE.DoubleSide, toneMapped: false }))); };
  const over = (P: [number, number, number][]) => ({ pts: P.map(([a, s, gp]) => surf(a, s, gp)), nor: P.map(([a, s]) => { const f = fr(s); return f.e1.clone().multiplyScalar(Math.cos(a)).addScaledVector(f.e2, Math.sin(a)).addScaledVector(f.tan, s > 1.0 ? 0.9 : 0); }) });
  const bandTex = (c1: string, c2: string) => once(`bt${c1}${c2}`, () => canvas(128, 512, (x) => { x.fillStyle = c1; x.fillRect(0, 0, 128, 512); x.fillStyle = c2; x.fillRect(10, 0, 9, 512); x.fillRect(109, 0, 9, 512); for (const y of [16, 40, 460, 484]) x.fillRect(0, y, 128, 11); }));
  if (o.towel) { const p = over([[0.62, 0.3, 0.05], [0.66, 0.65, 0.045], [0.8, 0.95, 0.06], [1.45, 1.09, 0.1], [2.35, 0.95, 0.07], [2.5, 0.6, 0.05], [2.5, 0.38, 0.05]]); ribbon(p.pts, p.nor, 0.27, o.towel.color, bandTex(o.towel.color, o.towel.stripe)); }
  if (o.pallu) { const p = over([[1.2, 1.02, 0.07], [1.6, 1.08, 0.1], [2.2, 0.98, 0.08], [2.55, 0.7, 0.07], [2.6, 0.35, 0.09], [2.6, 0.02, 0.12]]); p.pts[5].y -= 0.3; p.pts[5].addScaledVector(jt.right, -0.1 * sw); ribbon(p.pts, p.nor, 0.42, o.pallu.color, bandTex(o.pallu.color, o.pallu.border)); }
  if (o.sash) { const p = over([[-0.9, 0.36, 0.05], [-0.4, 0.62, 0.045], [0.25, 0.86, 0.045], [0.95, 1.04, 0.07], [1.6, 1.08, 0.09], [2.3, 0.9, 0.06], [2.8, 0.5, 0.05]]); ribbon(p.pts, p.nor, 0.17, o.sash, bandTex(o.sash, "#ffd23a")); }
  if (o.waist) { const pts: THREE.Vector3[] = []; for (let i = 0; i < 40; i++) pts.push(surf((i / 40) * Math.PI * 2, 0.42, 0.045)); const cv = new THREE.CatmullRomCurve3(pts, true); add(new THREE.TubeGeometry(cv, 60, 0.034, 8, true), gold(o.waist, light)); add(new THREE.TubeGeometry(cv, 60, 0.054, 8, true), inner()); }
  if (o.bag) { const p = over([[2.6, 0.75, 0.04], [1.6, 1.07, 0.08], [0.9, 1.0, 0.055], [0.1, 0.72, 0.045], [-0.6, 0.45, 0.05], [-1.1, 0.3, 0.06]]); ribbon(p.pts, p.nor, 0.08, o.bag.strap);
    const f = fr(0.12), q = surf(-1.15, 0.12, 0.13), m = new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), q.clone().sub(f.p).setY(0).normalize()), new THREE.Vector3(0, 1, 0), q.clone().sub(f.p).setY(0).normalize());
    for (const [e, mt, h, dy, dz] of [[0.028, inner(), 0.34, 0, 0], [0, cloth(o.bag.color, light), 0.34, 0, 0], [0.0, cloth(o.bag.strap, light), 0.13, 0.1, 0.02]] as [number, THREE.Material, number, number, number][]) { const b = add(new THREE.BoxGeometry(0.38 + 2 * e, h + 2 * e, 0.16 + 2 * e), mt); b.quaternion.setFromRotationMatrix(m); b.position.copy(q).add(new THREE.Vector3(0, dy, 0)).addScaledVector(q.clone().sub(f.p).setY(0).normalize(), dz); } }
  if (o.backpack) { const f = fr(0.62), q = surf(Math.PI, 0.62, 0.17), zz = f.e1.clone(), m = new THREE.Matrix4().makeBasis(f.e2, f.tan, zz);
    for (const [e, mt] of [[0.032, inner()], [0, cloth(o.backpack, light)]] as [number, THREE.Material][]) { const b = add(ball(), mt, false); b.scale.set(0.33 + e, 0.42 + e, 0.2 + e); b.quaternion.setFromRotationMatrix(m); b.position.copy(q); }
    for (const k of [-1, 1]) { const p = over([[k * 0.62, 0.42, 0.04], [k * 0.6, 0.75, 0.04], [k * 0.75, 0.98, 0.05], [k * 1.5, 1.09, 0.08]]); ribbon(p.pts, p.nor, 0.085, o.backpack); } }
  if (o.chain) for (const [low, r] of [[0.62, 0.04], [0.78, 0.03]] as const) { const n = 26; for (let i = 0; i <= n; i++) { const a = (i / n - 0.5) * 2, s = 1.06 - (1.06 - low) * (1 - a * a) ** 0.8; blob(surf(a * 0.95, s, 0.04), r, gold(o.chain, light), 0.012); } if (r > 0.035) blob(surf(0, low - 0.07, 0.06), 0.075, gold(o.chain, light), 0.018); }
  if (o.garland) { const n = 34; for (let i = 0; i <= n; i++) { const a = (i / n - 0.5) * 2, s = 1.07 - 0.82 * (1 - Math.abs(a) ** 2.4), p = surf(a * 0.72, s, 0.09); blob(p, 0.072 + 0.012 * (i % 2), cloth(o.garland[i % 4 === 0 ? 1 : 0], light), 0.018); } for (const k of [0, 1, 2]) blob(surf(0, 0.18 - k * 0.09, 0.11), 0.085 - 0.012 * k, cloth(o.garland[(k + 1) % 2], light), 0.02); }
  if (o.whistle) { blob(surf(-0.3, 0.72, 0.06), 0.05, gold(o.whistle, light), 0.015); }

  // --- head pieces, in head coordinates (+y up, +z face)
  const head = g.children.filter((q) => (q as THREE.Group).isGroup).pop() as THREE.Group; if (!head) return;
  const hd = (geo: THREE.BufferGeometry, m: THREE.Material, p: V3, s: V3 | number = 1, r: V3 = [0, 0, 0]) => { const q = new THREE.Mesh(geo, m); q.position.set(...p); if (typeof s === "number") q.scale.setScalar(s); else q.scale.set(...s); q.rotation.set(...r); head.add(q); return q; };
  const hb = (p: V3, s: V3, m: THREE.Material, e = 0.034) => { hd(ball(), m, p, s); hd(ball(), inner(), p, [s[0] + e, s[1] + e, s[2] + e]); };
  const hairM = (c: string) => once(`hm${c}${light}`, () => paintMat({ color: c, shade: [0.62, 0.64, 0.76], bright: 0.06, rim: 0.12, sheen: 0.45, paint: 1, light }));
  if (o.bun) { hb([0.24, 0.47, -0.16], [0.2, 0.18, 0.2], hairM(o.bun)); if (o.bunFlower) for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; hb([0.2 + 0.19 * Math.cos(a), 0.36 + 0.09 * Math.sin(a) + 0.05 * Math.cos(a), -0.02 - 0.12 * Math.sin(a)], [0.052, 0.052, 0.052], cloth(o.bunFlower, light), 0.016); } }
  if (o.braid) { const N = 9; for (let i = 0; i < N; i++) { const t = i / (N - 1); hb([0.5 + 0.09 * Math.sin(t * 2.4) + sw * 0.2 * t * t, -0.02 - 0.92 * t, 0.02 + 0.1 * t], [0.088 - 0.03 * t, 0.085, 0.085 - 0.03 * t], hairM(o.braid), 0.022); if (i % 3 === 1) hb([0.55 + 0.09 * Math.sin(t * 2.4) + sw * 0.2 * t * t, -0.02 - 0.92 * t, 0.12 + 0.1 * t], [0.04, 0.04, 0.03], cloth("#ffffff", light), 0.014); } hb([0.56 + sw * 0.2, -1.0, 0.12], [0.06, 0.05, 0.05], cloth("#e8452e", light), 0.02); }
  if (o.tiara) { for (let i = 0; i <= 12; i++) { const a = (i / 12 - 0.5) * 2.1; hb([0.53 * Math.sin(a), 0.2 + 0.1 * Math.cos(a), 0.5 * Math.cos(a)], [0.03, 0.03, 0.03], gold(o.tiara, light), 0.01); } hb([0, 0.21, 0.52], [0.055, 0.07, 0.03], gold(o.tiara, light), 0.016); hb([0, 0.12, 0.54], [0.028, 0.034, 0.02], cloth("#d81e2c", light), 0.012); }
  if (o.turban) { const T = o.turban, y0 = 0.25; for (const [dy, r, t, a] of [[0, 0.45, 0.135, 0.12], [0.1, 0.4, 0.13, -0.16], [0.2, 0.3, 0.13, 0.12]] as const) { const G = once(`tor${r}${t}`, () => new THREE.TorusGeometry(r, t, 16, 48).rotateX(Math.PI / 2)), G2 = once(`torI${r}${t}`, () => new THREE.TorusGeometry(r, t + 0.032, 16, 48).rotateX(Math.PI / 2)); hd(G, cloth(T.color, light), [0, y0 + dy, 0], 1, [-0.12, 0, a]); hd(G2, inner(), [0, y0 + dy, 0], 1, [-0.12, 0, a]); }
    hb([0, y0 + 0.24, -0.02], [0.3, 0.16, 0.3], cloth(T.color, light)); const S = once("torS", () => new THREE.TorusGeometry(0.5, 0.036, 10, 48).rotateX(Math.PI / 2)); hd(S, gold(T.band, light), [0, y0 - 0.02, 0.02], [1.12, 1, 1.12], [-0.12, 0, 0.05]);
    hb([0, y0 + 0.06, 0.6], [0.08, 0.09, 0.03], gold(T.band, light), 0.02); hb([0, y0 + 0.05, 0.63], [0.036, 0.042, 0.02], cloth("#c8102e", light), 0.01); for (const k of [-0.05, 0, 0.05]) hb([k * 1.2, y0 + 0.3, 0.5 - Math.abs(k)], [0.03, 0.16, 0.025], cloth(T.plume, light), 0.018); }
  if (o.cap) { hb([0, 0.3, -0.01], [0.5, 0.2, 0.5], cloth(o.cap.color, light)); hb([0, 0.19, 0.34], [0.36, 0.035, 0.28], cloth(o.cap.brim, light), 0.03); hb([0, 0.32, 0.5], [0.05, 0.05, 0.025], gold("#ffd23a", light), 0.014); }
  if (o.headTowel) { const T = o.headTowel, m = once(`ht${T.color}${light}`, () => paintMat({ map: canvas(512, 128, (x) => { x.fillStyle = T.color; x.fillRect(0, 0, 512, 128); x.fillStyle = T.stripe; for (let i = 0; i < 22; i++) x.fillRect(i * 24, 0, 7, 128); }), shade: [0.68, 0.6, 0.78], bright: 0.05, paint: 0.6, light }));
    for (const [dy, r, t, a] of [[0.2, 0.44, 0.1, 0.14], [0.27, 0.41, 0.1, -0.14]] as const) { hd(once(`h${r}${t}`, () => new THREE.TorusGeometry(r, t, 14, 48).rotateX(Math.PI / 2)), m, [0, dy, 0], 1, [-0.1, 0, a]); hd(once(`hi${r}${t}`, () => new THREE.TorusGeometry(r, t + 0.03, 14, 48).rotateX(Math.PI / 2)), inner(), [0, dy, 0], 1, [-0.1, 0, a]); } hb([0.5, 0.3, 0.1], [0.12, 0.07, 0.06], m, 0.028); }
  if (o.ears) for (const k of [-1, 1]) { hb([k * 0.495, -0.1, 0.12], [0.036, 0.036, 0.036], gold(o.ears, light), 0.014); hb([k * 0.5, -0.19, 0.12], [0.05, 0.042, 0.05], gold(o.ears, light), 0.014); }

  // --- marks on the face: drawn on the kit's own face canvas (last transparent plane)
  const face = g.children.find((q) => (q as THREE.Mesh).renderOrder === 5) as THREE.Mesh | undefined; if (!face) return;
  const tex = (face.material as THREE.MeshBasicMaterial).map as THREE.CanvasTexture, cv = tex.image as HTMLCanvasElement, x = cv.getContext("2d")!;
  const F = g.userData.faceAt as { dx: number; dy: number; comp: number; ey: number }, N = cv.width, k = N / 1.05, { dx, dy, comp, ey } = F; x.save(); x.setTransform(k, 0, 0, k, N / 2, N / 2); x.lineCap = x.lineJoin = "round";
  const sep = 0.285 * comp, mx = 1.43 * dx, my = 0.158 + dy * 1.1;
  // beard and stubble: only the jaw, from ear to ear under the mouth, never over the cheeks or the eyes; drawn behind the mouth
  if (o.stubble || o.beard) { x.save(); x.beginPath(); x.ellipse(0, 0, 0.485, 0.452, 0, 0, 7); x.clip(); x.globalCompositeOperation = "destination-over"; const jaw = () => { x.beginPath(); x.moveTo(-0.7, 0.15); x.lineTo(mx - 0.44 * comp, 0.15); x.bezierCurveTo(mx - 0.33 * comp, 0.2, mx - 0.27 * comp, 0.255, mx - 0.19 * comp, 0.295); x.quadraticCurveTo(mx, 0.34, mx + 0.19 * comp, 0.295); x.bezierCurveTo(mx + 0.27 * comp, 0.255, mx + 0.33 * comp, 0.2, mx + 0.44 * comp, 0.15); x.lineTo(0.7, 0.15); x.lineTo(0.7, 0.7); x.lineTo(-0.7, 0.7); x.closePath(); };
    if (o.beard) { jaw(); x.lineWidth = 0.022; x.strokeStyle = INK; x.stroke(); jaw(); x.fillStyle = o.beard; x.fill(); } else { x.save(); jaw(); x.clip(); x.fillStyle = "#3a3444"; x.globalAlpha = 0.5; for (let i = 0; i < 260; i++) { x.beginPath(); x.arc(-0.5 + rnd(i) * 1.0, 0.06 + rnd(i + 300) * 0.42, 0.0062, 0, 7); x.fill(); } x.globalAlpha = 0.13; x.fillRect(-0.6, 0, 1.2, 0.6); x.restore(); } x.restore(); }
  if (o.stache) { x.fillStyle = o.stache; x.strokeStyle = INK; x.lineWidth = o.stache === "#1c1620" ? 0 : 0.012; const b = o.bigStache ? 1.7 : 1, th = o.thinStache ? 0.55 : 1; x.beginPath(); x.moveTo(mx, my - 0.082);
    for (const s of [1, -1]) { const e = o.bigStache ? -0.07 : 0.0; if (s === 1) { x.bezierCurveTo(mx + 0.05 * comp, my - 0.11, mx + 0.11 * b * comp, my - 0.085, mx + 0.155 * b * comp, my - 0.05 + e); x.bezierCurveTo(mx + 0.1 * b * comp, my - 0.05 + 0.035 * th * b, mx + 0.04 * comp, my - 0.055 + 0.03 * th * b, mx, my - 0.052 + 0.012 * th); } else { x.bezierCurveTo(mx - 0.04 * comp, my - 0.055 + 0.03 * th * b, mx - 0.1 * b * comp, my - 0.05 + 0.035 * th * b, mx - 0.155 * b * comp, my - 0.05 + e); x.bezierCurveTo(mx - 0.11 * b * comp, my - 0.085, mx - 0.05 * comp, my - 0.11, mx, my - 0.082); } } x.closePath(); x.fill(); if (x.lineWidth && o.stache !== "#1c1620") x.stroke(); }
  if (o.glasses) { x.strokeStyle = o.glasses; x.lineWidth = 0.022; for (const s of [-1, 1]) { x.fillStyle = "rgba(190,225,255,0.28)"; x.beginPath(); x.ellipse(dx + (s * sep) / 2, ey + 0.005, 0.112 * comp, 0.112, 0, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.moveTo(dx + s * (sep / 2 + 0.112 * comp), ey - 0.01); x.lineTo(dx + s * 0.6, ey - 0.05); x.stroke(); } x.beginPath(); x.moveTo(dx - sep / 2 + 0.112 * comp, ey - 0.01); x.quadraticCurveTo(dx, ey - 0.045, dx + sep / 2 - 0.112 * comp, ey - 0.01); x.stroke(); }
  if (o.sunglasses) { x.fillStyle = "#1c1620"; for (const s of [-1, 1]) { x.save(); x.translate(dx + s * 0.13 * comp, -0.33); x.scale(comp, 1); x.beginPath(); x.moveTo(-0.115, -0.05); x.lineTo(0.115, -0.05); x.quadraticCurveTo(0.11, 0.075, 0, 0.075); x.quadraticCurveTo(-0.11, 0.075, -0.115, -0.05); x.fill(); x.strokeStyle = "rgba(255,255,255,0.55)"; x.lineWidth = 0.014; x.beginPath(); x.moveTo(-0.06, -0.025); x.lineTo(-0.02, 0.02); x.stroke(); x.restore(); } x.strokeStyle = "#1c1620"; x.lineWidth = 0.02; x.beginPath(); x.moveTo(-0.5, -0.36); x.lineTo(0.5, -0.36); x.stroke(); }
  if (o.bindi) { x.fillStyle = o.bindi; x.beginPath(); x.arc(dx, ey - 0.165, 0.03, 0, 7); x.fill(); }
  if (o.nose) { x.fillStyle = o.nose; x.strokeStyle = INK; x.lineWidth = 0.008; x.beginPath(); x.arc(mx + 0.05 * comp, my - 0.075, 0.017, 0, 7); x.fill(); x.stroke(); }
  x.restore(); tex.needsUpdate = true;
}
/** where the kit slid the face on the head: the same maths as build.ts, so the marks sit on the features */
export const faceAt = (headTurn: number, head: THREE.Vector3, cam: V3, faceY: number, eyesY: number) => {
  const d = new THREE.Vector3(...cam).sub(head).normalize(), a0 = headTurn - Math.atan2(d.x, d.z), rel = Math.atan2(Math.sin(a0), Math.cos(a0)), a = Math.abs(rel), sg = Math.sign(rel), K = 0.5, G60 = Math.PI / 3, G90 = Math.PI / 2;
  const slide = a <= G60 ? K * Math.sin(a) : a <= G90 ? 0.433 + 0.42 * ((a - G60) / (G90 - G60)) : 0.853 + 0.17 * ((a - G90) / (Math.PI / 4)), comp = Math.max(0.3, 1 - K * Math.min(1, a <= Math.PI / 2 ? Math.sin(a) : 1 + (a - Math.PI / 2)));
  return { dx: (sg * slide) / 2, dy: faceY, comp, ey: eyesY + faceY };
};
