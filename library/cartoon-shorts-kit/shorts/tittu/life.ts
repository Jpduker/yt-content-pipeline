// What moves in the sky: clouds from a real volume of density (make_clouds.py) and birds with bones.
import * as THREE from "three";
import { staticFile } from "remotion";
import { once } from "./props";
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), { sin, cos, PI } = Math;

// ------------------------------------------------------------ clouds: big cards far away; the shader tints light and shade by the hour
export type SkyTint = { lit: string; shade: string; haze: string; op: number };
export const TINT: Record<string, SkyTint> = {
  morning: { lit: "#fff6e6", shade: "#c9a9bd", haze: "#ffdcae", op: 0.97 }, day: { lit: "#ffffff", shade: "#9db4dc", haze: "#dcecf6", op: 0.98 }, wedding: { lit: "#ffffff", shade: "#a4b6dc", haze: "#dcecf6", op: 0.96 },
  evening: { lit: "#ffe2c0", shade: "#a886b4", haze: "#ffb888", op: 0.95 }, night: { lit: "#8fa6ec", shade: "#2f4694", haze: "#5a78cc", op: 0.7 },
  bhogi: { lit: "#ffb890", shade: "#5a4f9a", haze: "#e88a72", op: 0.9 }, storm: { lit: "#7f93bd", shade: "#2a3860", haze: "#5f7cae", op: 0.9 } };
// [picture, azimuth in degrees from straight ahead (-z), height above the horizon in degrees, width in degrees, mirrored]
const PLACE: [number, number, number, number, number][] = [[0, -16, 13.5, 30, 1], [1, 17, 17, 23, 1], [4, 52, 12, 34, -1], [2, -54, 11, 34, 1], [3, 1, 28, 15, 1], [5, -34, 25, 11, -1], [2, 21, 6.6, 20, -1], [4, -30, 6.2, 18, -1], [5, 38, 27, 11, 1], [1, 88, 14, 28, -1], [0, -92, 13, 32, -1], [3, 124, 13, 26, 1], [2, -130, 12, 32, 1], [0, 165, 13, 32, 1], [5, -5, 7, 9, 1], [3, -20, 38, 14, -1]];
export const mountClouds = (scene: THREE.Scene) => {
  const g = new THREE.Group(), U = { uLit: { value: new THREE.Color() }, uShade: { value: new THREE.Color() }, uHaze: { value: new THREE.Color() }, uOp: { value: 1 } }, tex: (THREE.Texture | null)[] = [null, null, null, null, null, null], R = 640, cards: { m: THREE.Mesh; p: (typeof PLACE)[number] }[] = [];
  for (const p of PLACE) { const w = 2 * R * Math.tan((p[3] * PI) / 360), m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide, uniforms: { ...U, uMap: { value: null } },
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform sampler2D uMap; uniform vec3 uLit; uniform vec3 uShade; uniform vec3 uHaze; uniform float uOp; varying vec2 vUv; void main(){ vec4 t = texture2D(uMap, vUv); vec3 c = mix(uShade, uLit, smoothstep(0.02, 0.88, t.r)); c = mix(uHaze, c, smoothstep(0.05, 0.42, vUv.y) * 0.7 + 0.3); gl_FragColor = vec4(c, t.a * uOp); \n#include <colorspace_fragment>\n }" }));
    m.renderOrder = -7; m.frustumCulled = false; g.add(m); cards.push({ m, p }); }
  scene.add(g);
  return { load: async () => { await Promise.all(tex.map(async (_, i) => { const t = await new THREE.TextureLoader().loadAsync(staticFile(`tittu/cloud-${i}.png`)); t.anisotropy = 4; t.colorSpace = THREE.NoColorSpace; tex[i] = t; })); for (const { m, p } of cards) (m.material as THREE.ShaderMaterial).uniforms.uMap.value = tex[p[0]]; },
    update: (hour: string, t: number, cam: THREE.Vector3) => { const k = TINT[hour] ?? TINT.day; U.uLit.value.set(k.lit); U.uShade.value.set(k.shade); U.uHaze.value.set(k.haze); U.uOp.value = k.op;
      for (const { m, p } of cards) { const a = ((p[1] + t * 0.05) * PI) / 180, e = (p[2] * PI) / 180; m.position.set(cam.x + R * sin(a) * cos(e), R * sin(e), cam.z - R * cos(a) * cos(e)); m.lookAt(cam); m.scale.set(p[4], 1, 1); } } };
};

// ------------------------------------------------------------ birds: body, neck, head and beak, a tail fan, and two wings of two bones each with separate flight feathers
type Kind = "egret" | "parakeet" | "pigeon";
const COL: Record<Kind, { body: string; belly: string; wing: string; tip: string; beak: string; leg: string }> = {
  egret: { body: "#ffffff", belly: "#eef0f6", wing: "#ffffff", tip: "#dfe4ee", beak: "#ffb01f", leg: "#3a3440" }, parakeet: { body: "#58c23c", belly: "#9be05a", wing: "#3fa83a", tip: "#2a7a5a", beak: "#e8352e", leg: "#8a7a6a" }, pigeon: { body: "#8f98ae", belly: "#b4bccc", wing: "#a4adc0", tip: "#4a5068", beak: "#3a3440", leg: "#e0607a" } };
const mat = (c: string) => once(`bird${c}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, side: THREE.DoubleSide }));
const shape = (P: number[][], m: THREE.Material) => { const pos: number[] = []; for (const f of P) for (let i = 3; i + 5 < f.length; i += 3) pos.push(f[0], f[1], f[2], f[i], f[i + 1], f[i + 2], f[i + 3], f[i + 4], f[i + 5]); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return { g, m }; };
/** one feather lying along x from the root, `l` long, pointing back by `b`, `w` wide: a pointed blade */
const feather = (x: number, z: number, l: number, out: number, w: number, y = 0): number[] => { const dx = sin(out), dz = -cos(out), sx = cos(out), sz = sin(out); return [x - sx * w * 0.35, y, z - sz * w * 0.35, x - sx * w * 0.5 + dx * l * 0.55, y - 0.004, z - sz * w * 0.5 + dz * l * 0.55, x + dx * l, y - 0.012, z + dz * l, x + sx * w * 0.5 + dx * l * 0.6, y - 0.004, z + sz * w * 0.5 + dz * l * 0.6, x + sx * w * 0.4, y, z + sz * w * 0.4]; };
const parts = (k: Kind) => once(`birdparts${k}`, () => { const long = k === "egret", tail = k === "parakeet", c = COL[k];
  const prof = [[0, -0.34], [0.035, -0.3], [0.075, -0.18], [0.1, -0.02], [0.095, 0.1], [0.06, 0.2], [0.03, 0.26], [0, 0.28]].map(([r, z]) => new THREE.Vector2(r, z)), body = new THREE.LatheGeometry(prof, 16).rotateX(PI / 2);
  const inner: number[][] = [], tip: number[][] = [], outer: number[][] = [], tail1: number[][] = [];
  for (let i = 0; i < 7; i++) inner.push(feather(0.03 + i * 0.05, 0.03, 0.27 + 0.012 * i, 0.04 + 0.03 * i, 0.075, -0.002 * i)); inner.push([0, 0.012, 0.1, 0.2, 0.02, 0.13, 0.36, 0.012, 0.09, 0.36, 0, -0.06, 0, 0, -0.08]);
  for (let i = 0; i < 9; i++) (i > 4 ? tip : outer).push(feather(0.02 + i * 0.042, 0.03 - i * 0.004, 0.3 + 0.022 * i, 0.22 + 0.145 * i, 0.062, -0.002 * i)); outer.push([0, 0.012, 0.09, 0.2, 0.012, 0.075, 0.4, 0.004, 0.02, 0.36, 0, -0.03, 0, 0, -0.06]);
  for (let i = -3; i <= 3; i++) tail1.push(feather(i * 0.012, -0.28, (tail ? 0.46 - 0.07 * Math.abs(i) : long ? 0.16 : 0.24), i * (tail ? 0.05 : 0.13), 0.05, -0.002 * Math.abs(i)));
  return { body, inner: shape(inner, mat(c.wing)).g, outer: shape(outer, mat(c.wing)).g, tip: shape(tip, mat(c.tip)).g, tail: shape(tail1, mat(c.tip)).g }; });
const ell = once("birdball", () => new THREE.SphereGeometry(1, 14, 10)), cone = once("birdcone", () => new THREE.ConeGeometry(1, 1, 8).rotateX(PI / 2));
export const makeBird = (k: Kind) => { const g = new THREE.Group(), p = parts(k), c = COL[k], put = (o: THREE.Object3D, ge: THREE.BufferGeometry, m: THREE.Material, at: [number, number, number] = [0, 0, 0], s: [number, number, number] = [1, 1, 1], r: [number, number, number] = [0, 0, 0]) => { const q = new THREE.Mesh(ge, m); q.position.set(...at); q.scale.set(...s); q.rotation.set(...r); q.castShadow = true; o.add(q); return q; };
  put(g, p.body, mat(c.body)); put(g, ell, mat(c.belly), [0, -0.03, 0.02], [0.078, 0.068, 0.17]); const head = new THREE.Group(); head.position.set(0, 0.03, 0.24); g.add(head); const egret = k === "egret";
  if (egret) { put(head, ell, mat(c.body), [0, -0.01, 0.03], [0.045, 0.05, 0.075]); put(head, ell, mat(c.body), [0, 0.045, 0.05], [0.032, 0.05, 0.04], [0.5, 0, 0]); }
  const hz = egret ? 0.09 : 0.05, hy = egret ? 0.075 : 0.02; put(head, ell, mat(c.body), [0, hy, hz], [0.052, 0.05, 0.062]); put(head, cone, mat(c.beak), [0, hy - 0.01, hz + (egret ? 0.12 : 0.07)], egret ? [0.014, 0.016, 0.14] : [0.022, 0.024, 0.055]); for (const s of [-1, 1]) put(head, ell, mat("#17131a"), [s * 0.044, hy + 0.012, hz + 0.024], [0.011, 0.012, 0.012]);
  if (k === "parakeet") { const ring = put(head, once("birdring", () => new THREE.TorusGeometry(0.05, 0.008, 6, 18)), mat("#e8507a"), [0, 0.012, 0.012]); ring.rotation.x = 0.3; }
  const tail = new THREE.Group(); g.add(tail); put(tail, p.tail, mat(c.tip)); for (const s of [-1, 1]) put(g, ell, mat(c.leg), [s * 0.025, -0.05, -0.32], [0.009, 0.009, egret ? 0.17 : 0.05]);
  const wings = [-1, 1].map((s) => { const side = new THREE.Group(); side.scale.x = s; g.add(side); const a = new THREE.Group(); a.position.set(0.07, 0.045, 0.06); side.add(a); put(a, p.inner, mat(c.wing)); const b = new THREE.Group(); b.position.set(0.36, 0, 0); a.add(b); put(b, p.outer, mat(c.wing)); put(b, p.tip, mat(c.tip)); return { a, b }; });
  /** phase 0..1 of one wing beat, glide 0..1: the shoulder leads, the wrist follows a quarter of a beat later and folds on the way up */
  const flap = (ph: number, glide = 0, power = 1) => { const w = 2 * PI * ph, up = sin(w), wrist = sin(w - 1.1), fold = Math.max(0, cos(w)); for (const { a, b } of wings) { a.rotation.set(0.1 * cos(w) * (1 - glide), 0.16 * fold * (1 - glide), (0.12 + 0.72 * power * up) * (1 - glide) + 0.1 * glide); b.rotation.set(0.14 * cos(w) * (1 - glide), 0.55 * fold * (1 - glide), (-0.18 + 0.62 * power * wrist) * (1 - glide) - 0.12 * glide); } tail.rotation.x = 0.08 * cos(w) * (1 - glide); head.position.y = 0.03 + 0.014 * up * (1 - glide); return -0.035 * up * (1 - glide); };
  return { g, flap }; };
export type Bird = { kind: Kind; size: number; /** place in m, heading from its movement */ at: (t: number) => [number, number, number]; rate: number; seed: number; glides?: boolean; power?: number };
export const mountBirds = (parent: THREE.Object3D, L: Bird[]) => { const B = L.map((b) => { const m = makeBird(b.kind); parent.add(m.g); return { ...b, ...m }; });
  return (t: number, on = true) => { for (const b of B) { const p = b.at(t), q = b.at(t + 0.06), o = b.at(t - 0.06), d = V(q[0] - o[0], q[1] - o[1], q[2] - o[2]); b.g.visible = on; const cyc = (t * 0.23 + b.seed * 0.37) % 1, gl = b.glides ? Math.max(0, Math.min(1, (cyc - 0.62) * 9)) * Math.max(0, Math.min(1, (0.97 - cyc) * 12)) : 0, dy = b.flap((t * b.rate + b.seed * 0.618) % 1, gl, b.power ?? 1);
      b.g.position.set(p[0], p[1] + dy * b.size, p[2]); b.g.scale.setScalar(b.size); const yaw = Math.atan2(d.x, d.z), fl = Math.hypot(d.x, d.z) || 1e-3, e = V(q[0] - 2 * p[0] + o[0], 0, q[2] - 2 * p[2] + o[2]); b.g.rotation.set(-Math.atan2(d.y, fl) * 0.8, yaw, Math.max(-0.5, Math.min(0.5, (e.x * cos(yaw) - e.z * sin(yaw)) * -6)), "YXZ"); } }; };
