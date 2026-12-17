// The Pink Prison Cell, made with cartoon-shorts-kit (WinkLore, MIT): the kit's sun, painted sky and pen line, its painted shading on our rigged 3D cast.
// Who does what, the props and the cameras come from pink-cell/film.py (public/pink-cell). Captions and sound are added afterwards.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { palette, mountLight, paintedSky } from "../../kit/light";
import { INK, inkOutline } from "../../kit/ink";
import film from "../../public/pink-cell/film.json";
type Ref = [number, number, string];
const url = (f: string) => staticFile("pink-cell/" + f);
const view = (b: ArrayBuffer, r: Ref) => r[2] === "f32" ? new Float32Array(b, r[0], r[1]) : r[2] === "u32" ? new Uint32Array(b, r[0], r[1]) : new Uint8Array(b, r[0], r[1]);
const buf = async (f: string) => (await fetch(url(f))).arrayBuffer(), jsn = async (f: string) => (await fetch(url(f))).json();

// ---------------------------------------------------------------- light per place
type Mood = { sun: [number, number, number]; k: number; warm: string; fill: number; sky: string; ground: string; soft: number; expo: number; ink: string; shade: string; lit: string; lamps: [number, number, number, string, number, number][] };
const MOOD: Record<string, Mood> = {
  block: { sun: [-0.62, 0.42, 0.95], k: 2.9, warm: "#ffeccb", fill: 1.25, sky: "#c4d4f6", ground: "#e2b9c4", soft: 2.6, expo: 1, ink: "#2a1a22", shade: "#b9a2c4", lit: "#fffaf0", lamps: [[0, 4.7, 2.9, "#ffcf80", 10, 6], [0, 2.4, -1.7, "#ffc2d6", 5.5, 4.2]] },
  cell: { sun: [-0.55, 0.40, 1.0], k: 2.7, warm: "#fff0d8", fill: 1.45, sky: "#e2defa", ground: "#f0b4c8", soft: 3, expo: 1, ink: "#2e1a24", shade: "#c8a4bc", lit: "#fffbf2", lamps: [[0, 2.5, -1.6, "#ffd2de", 4.5, 4.2]] },
  shop: { sun: [-0.6, 0.72, 0.85], k: 2.5, warm: "#ffe0b0", fill: 1.05, sky: "#b4c8f2", ground: "#d8a878", soft: 2.6, expo: 1, ink: "#2a1a18", shade: "#b49ab4", lit: "#fff6e4", lamps: [[0, 2.0, .15, "#ffc878", 5, 3.6]] },
  office: { sun: [0.55, 0.65, -0.35], k: 0.5, warm: "#86a4ff", fill: 0.42, sky: "#5468c8", ground: "#3a3278", soft: 3, expo: 1, ink: "#120e22", shade: "#5a5aa4", lit: "#ffdcae", lamps: [[-.55, 1.25, .15, "#ffb860", 3.6, 2.8], [.30, 1.1, .55, "#ff92b8", 1.6, 2.0]] },
  nightcell: { sun: [-0.5, 0.5, 1.0], k: 0.75, warm: "#ffb880", fill: 0.52, sky: "#6a74da", ground: "#7a3c80", soft: 3, expo: 1, ink: "#160f26", shade: "#6c5aac", lit: "#ffdcc4", lamps: [[.5, 1.9, -2.7, "#86a8ff", 5, 4.5], [0, 2.5, -1.2, "#ff94bc", 3, 4]] },
  yard: { sun: [-0.55, 0.66, 0.66], k: 3.6, warm: "#fff0d6", fill: 1.4, sky: "#dbe6fa", ground: "#f3dcbc", soft: 1.5, expo: 1, ink: "#2e1a10", shade: "#a8b0dc", lit: "#fffaf0", lamps: [] },
};

// ---------------------------------------------------------------- the kit's painted skin and cloth (kit/character/paint.ts, shortened), with the set's lamps and its cast shadow
const charMat = (map: THREE.Texture, face: boolean) => {
  const m = new THREE.ShaderMaterial({ lights: false, uniforms: { uMap: { value: map }, uOff: { value: new THREE.Vector2() }, uRep: { value: new THREE.Vector2(face ? 1 / 6 : 1, face ? 1 / 4 : 1) }, uL: { value: new THREE.Vector3() }, uShade: { value: new THREE.Color() }, uLit: { value: new THREE.Color() }, uP: { value: [new THREE.Vector3(), new THREE.Vector3()] }, uC: { value: [new THREE.Vector3(), new THREE.Vector3()] }, uR: { value: [1, 1] }, uPaint: { value: face ? 0 : 0.4 } },
    vertexShader: "uniform vec2 uOff,uRep; varying vec3 vN,vW; varying vec2 vU; void main(){ vU = uv*uRep+uOff; vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; vN = mat3(modelMatrix)*normal; gl_Position = projectionMatrix*viewMatrix*w; }",
    fragmentShader: `uniform sampler2D uMap; uniform vec3 uL,uShade,uLit,uP[2],uC[2]; uniform float uR[2],uPaint; varying vec3 vN,vW; varying vec2 vU;
void main(){ vec3 b = texture2D(uMap, vU).rgb; vec3 N = normalize(vN), V = normalize(cameraPosition - vW), L = normalize(uL);
  float q = 0.10 * sin(vW.x * 23.0 + vW.y * 9.0) * sin(vW.y * 17.0 + vW.z * 13.0) * uPaint, nl = dot(N, L) + q;
  float s = max(smoothstep(0.35, -0.7, nl), 0.8 * smoothstep(0.02, -0.16, nl)); vec3 c = b * mix(uLit, uShade, s);
  c += 0.05 * smoothstep(0.15, 1.0, nl); c += 0.20 * pow(1.0 - max(dot(N, V), 0.0), 3.0) * max(nl, 0.0) * uLit;
  for (int i = 0; i < 2; i++) { vec3 d = uP[i] - vW; float r = length(d), a = 1.0 - smoothstep(0.0, uR[i], r); c += b * uC[i] * a * a * smoothstep(-0.25, 0.7, dot(N, d / max(r, 1e-4))); }
  c *= mix(0.80, 1.0, smoothstep(-0.02, 0.35, vW.y)); gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0); }` }); return m; };

class Person {
  g = new THREE.Group(); V; N; NI; wi; ww; R0; p0; k; nb; pos; nor; nin; face; mats: THREE.ShaderMaterial[];
  constructor(h: any, b: ArrayBuffer, body: THREE.Texture, face: THREE.Texture) {
    const f = (r: Ref) => view(b, r) as Float32Array; this.V = f(h.v); this.N = f(h.n); this.NI = f(h.ni); this.wi = view(b, h.wi) as Uint32Array; this.ww = f(h.ww); this.R0 = f(h.R0); this.p0 = f(h.p0); this.k = h.k; this.nb = h.nb;
    const dyn = (a: Float32Array) => { const q = new THREE.BufferAttribute(new Float32Array(a), 3); q.setUsage(THREE.DynamicDrawUsage); return q; }; this.pos = dyn(this.V); this.nor = dyn(this.N); this.nin = dyn(this.NI);
    const ge = new THREE.BufferGeometry(); ge.setAttribute("position", this.pos); ge.setAttribute("normal", this.nor); ge.setAttribute("uv", new THREE.BufferAttribute(f(h.u), 2)); const ix = view(b, h.f) as Uint32Array; ge.setIndex(new THREE.BufferAttribute(ix, 1)); ge.addGroup(0, h.split, 0); ge.addGroup(h.split, ix.length - h.split, 1);
    this.mats = [charMat(body, false), charMat(face, true)]; this.face = this.mats[1]; const me = new THREE.Mesh(ge, this.mats); me.frustumCulled = false; me.castShadow = true; this.g.add(me);
    // the pen line hangs on an invisible twin
    const gi = new THREE.BufferGeometry(); gi.setAttribute("position", this.pos); gi.setAttribute("normal", this.nin); gi.setIndex(new THREE.BufferAttribute(view(b, h.ink) as Uint32Array, 1)); const tw = new THREE.Mesh(gi, new THREE.MeshLambertMaterial({ colorWrite: false, depthWrite: false })); tw.frustumCulled = false; this.g.add(tw); inkOutline(tw, { width: 0.0105, min: 1.3, max: 6 }); gi.setAttribute("nInk", this.nin);
  }
  pose(R: Float32Array, p: Float32Array) {
    const nb = this.nb, A = new Float32Array(nb * 12), R0 = this.R0, p0 = this.p0;
    for (let b = 0; b < nb; b++) { const r = b * 9, o = b * 12; for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) A[o + i * 4 + j] = R[r + i * 3] * R0[r + j * 3] + R[r + i * 3 + 1] * R0[r + j * 3 + 1] + R[r + i * 3 + 2] * R0[r + j * 3 + 2]; A[o + i * 4 + 3] = p[b * 3 + i] - (A[o + i * 4] * p0[b * 3] + A[o + i * 4 + 1] * p0[b * 3 + 1] + A[o + i * 4 + 2] * p0[b * 3 + 2]); } }
    const V = this.V, N = this.N, NI = this.NI, P = this.pos.array as Float32Array, Q = this.nor.array as Float32Array, S = this.nin.array as Float32Array, K = this.k, M = new Float32Array(12);
    for (let v = 0, n = V.length / 3; v < n; v++) { M.fill(0); for (let k = 0; k < K; k++) { const w = this.ww[v * K + k]; if (!w) continue; const o = this.wi[v * K + k] * 12; for (let q = 0; q < 12; q++) M[q] += w * A[o + q]; }
      const a = v * 3, x = V[a], y = V[a + 1], z = V[a + 2];
      for (let i = 0; i < 3; i++) { const m = i * 4; P[a + i] = M[m] * x + M[m + 1] * y + M[m + 2] * z + M[m + 3]; Q[a + i] = M[m] * N[a] + M[m + 1] * N[a + 1] + M[m + 2] * N[a + 2]; S[a + i] = M[m] * NI[a] + M[m + 1] * NI[a + 1] + M[m + 2] * NI[a + 2]; }
      const l = Math.hypot(S[a], S[a + 1], S[a + 2]) || 1; S[a] /= l; S[a + 1] /= l; S[a + 2] /= l; }
    this.pos.needsUpdate = this.nor.needsUpdate = this.nin.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- the set
const DET: Record<string, [string, number, number, number]> = { plaster: ["white_plaster_rough_01", 1.7, .55, .5], concrete: ["concrete_wall_006", 2.2, .55, .5], floor: ["concrete_pavement", 2.4, .5, .4], brick: ["red_brick", 2.4, .8, .8], asphalt: ["asphalt_02", 3, .6, .6], wood: ["weathered_planks", 1.2, .7, .5], grass: ["park_dirt", 4.5, .7, .8], leaf: ["park_dirt", 1.4, .7, .8] };
const NOINK = new Set(["stripw", "gfillw", "gfillp", "swirl", "stream", "led", "dust", "whand", "ceil", "pw"]), OPEN = new Set(["ceil", "front"]);
const mountCell = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  gl.toneMapping = THREE.NoToneMapping; const P = palette("#efe2c4", "#1fb3bd", "#ffb050"), light = mountLight(scene, gl, P, { sun: [-.5, .5, 1], map: 4096 }); const PP = palette("#efe2c4", "#1fb3bd", "#ffb050"); PP.skyTop = new THREE.Color("#2f86e4"); PP.horizon = new THREE.Color("#dff0fb"); const sky = paintedSky(scene, PP, light.sunDir, { halo: .4 });
  const lamps = [0, 1].map(() => { const l = new THREE.PointLight("#fff", 0, 5, 1.2); scene.add(l); return l; }), TL = new THREE.TextureLoader(), texs = new Map<string, THREE.Texture>(), mats = new Map<string, THREE.Material>(), pool = new Map<string, THREE.Group[]>(), people = new Map<string, Person>(), shots = new Map<number, ArrayBuffer>(); let world: any, wb: ArrayBuffer, cur = -1;
  const tex = async (f: string, srgb = true, rep = true) => { const t = await TL.loadAsync(url(f)); if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; texs.set(f, t); };
  const mat = (k: string): THREE.Material => { const old = mats.get(k); if (old) return old; let m: THREE.Material;
    if (k.startsWith("tex:")) { const t = texs.get(k.slice(4) + ".png")!; m = k === "tex:led" ? new THREE.MeshBasicMaterial({ map: t }) : new THREE.MeshStandardMaterial({ map: t, roughness: .8 }); }
    else if (k.startsWith("glow:")) m = new THREE.MeshBasicMaterial({ map: texs.get(k.slice(5) + ".png")! });
    else { const [c, kind, r] = world.mats[k] as [string, string, number], col = new THREE.Color(c), d = DET[kind];
      if (kind === "light") m = new THREE.MeshBasicMaterial({ color: col });
      else if (d) { const s = new THREE.MeshStandardMaterial({ color: col, roughness: kind === "floor" ? .7 : r }); const cl = (n: string) => { const t = texs.get(n)!.clone(); t.repeat.setScalar(1 / d[1]); t.needsUpdate = true; return t; }; s.map = cl(`d_${d[0]}.jpg`); s.normalMap = cl(`n_${d[0]}.jpg`); s.normalScale.setScalar(d[3] * (k.startsWith("cp") ? .5 : 1)); const a = (d[2] * (k.startsWith("cp") ? .5 : 1)).toFixed(3); s.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", `diffuseColor.rgb *= mix(1.0, texture2D(map, vMapUv).r * 2.0, ${a});`); }; s.customProgramCacheKey = () => "det" + a; m = s; }
      else m = new THREE.MeshStandardMaterial({ color: col, roughness: kind === "gloss" ? .3 : Math.max(.45, r), metalness: kind === "steel" ? .25 : 0 }); }
    mats.set(k, m); return m; };
  const geo = new Map<string, [THREE.BufferGeometry, string][]>();
  const inst = (g: string, n: number) => { let L = pool.get(g); if (!L) pool.set(g, L = []); while (L.length <= n) { const o = new THREE.Group(); let q = geo.get(g);
      if (!q) { q = world.groups[g].map((p: any) => { const b = new THREE.BufferGeometry(); b.setAttribute("position", new THREE.BufferAttribute(view(wb, p.v) as Float32Array, 3)); b.setAttribute("normal", new THREE.BufferAttribute(view(wb, p.n) as Float32Array, 3)); b.setAttribute("uv", new THREE.BufferAttribute(view(wb, p.u) as Float32Array, 2)); b.setIndex(new THREE.BufferAttribute(view(wb, p.f) as Uint32Array, 1)); return [b, p.m]; }); geo.set(g, q!); }
      for (const [b, m] of q!) { const me = new THREE.Mesh(b, mat(m)); me.castShadow = !OPEN.has(g) && !g.startsWith("pw") && !["lamp", "lampoff", "bulb"].includes(m); me.receiveShadow = true; o.add(me); }
      if (!NOINK.has(g.replace(/\d+$/, ""))) inkOutline(o, { width: 0.0095, min: 1.1, max: 5 }); o.matrixAutoUpdate = false; scene.add(o); L.push(o); } return L[n]; };
  return {
    load: async () => { world = await jsn("world.json"); wb = await buf("world.bin"); const names = new Set<string>(); for (const g of Object.values(world.groups) as any[]) for (const p of g) if (/^(tex|glow):/.test(p.m)) names.add(p.m.split(":")[1]);
      await Promise.all([...names].map((n) => tex(n + ".png", true, n === "led"))); await Promise.all(Object.values(DET).flatMap(([n]) => [tex(`d_${n}.jpg`, false), tex(`n_${n}.jpg`, false)])); const L = texs.get("led.png")!; L.repeat.set(.25, .125); L.generateMipmaps = false; L.minFilter = THREE.LinearFilter; },
    need: async (f: number) => { const s = film.shots.find((q) => f >= q.f0 && f < q.f1)!; if (!shots.has(s.i)) { if (shots.size > 3) shots.clear(); shots.set(s.i, await buf(`s${String(s.i).padStart(2, "0")}.bin`)); }
      for (const n of s.actors) if (!people.has(n)) { const [h, b, bt, ft] = await Promise.all([jsn(`cast_${n}.json`), buf(`cast_${n}.bin`), TL.loadAsync(url(n + "_body.png")), TL.loadAsync(url(n + "_face.png"))]); for (const t of [bt, ft]) { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; } const p = new Person(h, b, bt, ft); scene.add(p.g); people.set(n, p); } },
    play: (f: number, cam: THREE.PerspectiveCamera) => { const s = film.shots.find((q) => f >= q.f0 && f < q.f1)! as any, b = shots.get(s.i)!, j = f - s.f0, n = s.f1 - s.f0, E = MOOD[s.light], D = s.data;
      if (s.i !== cur) { cur = s.i; for (const L of pool.values()) for (const o of L) o.visible = false; for (const p of people.values()) p.g.visible = false;
        for (const g of s.sets) { const o = inst(g, 0); o.visible = true; }
        light.move(new THREE.Vector3(...E.sun)); light.sun.color.set(E.warm); light.sun.intensity = E.k; light.sun.shadow.radius = E.soft; light.sky.color.set(E.sky); light.sky.groundColor.set(E.ground); light.sky.intensity = E.fill; INK.color.set(E.ink); sky.visible = s.light === "yard"; scene.background = new THREE.Color(s.light === "yard" ? "#dff0fb" : s.light === "office" || s.light === "nightcell" ? "#1c2a5c" : "#b4dcf4"); scene.fog = s.light === "yard" ? new THREE.Fog("#cfe6f6", 60, 260) : null;
        lamps.forEach((l, i) => { const q = E.lamps[i]; l.intensity = q ? q[4] : 0; if (q) { l.position.set(q[0], q[1], q[2]); l.color.set(q[3]); l.distance = q[5] * 1.6; } }); }
      const M = view(b, D.M) as Float32Array, cnt: Record<string, number> = {};
      s.props.forEach((g: string, k: number) => { const o = inst(g, (cnt[g] = (cnt[g] ?? -1) + 1)), a = (k * n + j) * 13; o.visible = M[a + 12] > .5; o.matrix.set(M[a], M[a + 1], M[a + 2], M[a + 9], M[a + 3], M[a + 4], M[a + 5], M[a + 10], M[a + 6], M[a + 7], M[a + 8], M[a + 11], 0, 0, 0, 1); o.matrixWorldNeedsUpdate = true; });
      if (D.led) { const c = (view(b, D.led) as Uint8Array)[j]; texs.get("led.png")!.offset.set((c % 4) / 4, 1 - (Math.floor(c / 4) + 1) / 8); }
      s.actors.forEach((w: string, k: number) => { const p = people.get(w)!, q = D.a[k], nb = p.nb; p.g.visible = true; p.pose((view(b, q.R) as Float32Array).subarray(j * nb * 9, (j + 1) * nb * 9), (view(b, q.p) as Float32Array).subarray(j * nb * 3, (j + 1) * nb * 3)); const c = (view(b, q.c) as Uint8Array)[j]; p.face.uniforms.uOff.value.set((c % 6) / 6, 1 - (Math.floor(c / 6) + 1) / 4);
        for (const m of p.mats) { const u = m.uniforms; u.uL.value.set(...E.sun).normalize(); u.uShade.value.set(E.shade).convertLinearToSRGB(); u.uLit.value.set(E.lit).convertLinearToSRGB(); if (s.light === "office" || s.light === "nightcell") u.uLit.value.multiplyScalar(s.light === "office" ? .62 : .72); [0, 1].forEach((i) => { const L = E.lamps[i]; u.uR.value[i] = L ? L[5] : 1; if (L) { u.uP.value[i].set(L[0], L[1], L[2]); const cc = new THREE.Color(L[3]).convertLinearToSRGB(), kk = (s.light === "office" ? .16 : s.light === "nightcell" ? .09 : .018) * L[4]; u.uC.value[i].set(cc.r * kk, cc.g * kk, cc.b * kk); } else u.uC.value[i].set(0, 0, 0); }); } });
      const C = (view(b, D.C) as Float32Array).subarray(j * 7, j * 7 + 7); cam.position.set(C[0], C[1], C[2]); cam.up.set(0, 1, 0); cam.lookAt(C[3], C[4], C[5]); cam.fov = C[6]; cam.near = .04; cam.far = 1200; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); light.fit(cam, s.light === "yard" ? 42 : 11, s.light === "yard" ? 13 : 7); },
  };
};

const Inner: React.FC = () => {
  const f = useCurrentFrame(), { camera, scene, gl, advance } = useThree(), W = useMemo(() => mountCell(scene, gl), [scene, gl]), [first] = useState(() => delayRender("world")), [ready, setReady] = useState(false);
  useEffect(() => { W.load().then(() => { setReady(true); continueRender(first); }).catch((e) => console.error(e)); }, [W, first]);
  useLayoutEffect(() => { if (!ready) return; const h = delayRender("frame " + f); let live = true; W.need(f).then(() => { if (live) { W.play(f, camera as THREE.PerspectiveCamera); advance(performance.now()); advance(performance.now()); } requestAnimationFrame(() => continueRender(h)); }).catch((e) => { console.error(String(e)); }); return () => { live = false; }; }, [f, ready, W, camera, advance]);
  return null;
};
export const Cell: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#15182a" }}>
    <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 45, near: 0.04, far: 1200 }}><Inner /></ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 46%, rgba(0,0,0,0) 60%, rgba(30,15,35,0.26) 100%)", pointerEvents: "none" }} />
  </AbsoluteFill>
);
