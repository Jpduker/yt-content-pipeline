// THE MINE IN THE HARBOUR TOWN. The world of the harbour films, unchanged (sea, sky, light, the town, its boats, gulls and lamps, ink
// outlines), with a gold mine in the cliff at the east end of the quay: portal, a short tunnel lit by daylight from its mouth and a few
// lanterns, timber sets, rails, the salted end face and the vein behind it; the assay office's little table; the white boat; every hand
// prop and effect of the story (the shot, chips, the pan, the dynamite, the blast). Quay top = set y 0, water y -1.
import * as THREE from "three";
import { staticFile } from "remotion";
import { Sea } from "../../kit/sea";
import { inkOutline, INK } from "../../kit/ink";
import { Builder } from "../../kit/builder";
import { texBase, texturesReady } from "../../kit/materials";
import { paintedWood, paintedStone, paintedMetal, flatPaint } from "../../kit/painted_wood";
import { Ropes, ropeMat } from "../../kit/rope";
import { applySiteLight, type Lamp } from "../../kit/character/paint";
import { mountLights, skyUrls, haloTex } from "./lights";
import { buildHarbor, MATS } from "./harbor";
import * as T from "./town";
import * as S from "./story";
import { PT, jarAt, type Prop } from "./motion";
type V3 = S.V3;
const V = (p: V3) => new THREE.Vector3(...p);
export type Held = { id: string; yaw: number; head: V3; handR: V3; handL: V3; holdR: Prop; holdL: Prop };

// ---------- small textures drawn by code
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const FONT = "'Arial Black', Impact, sans-serif";
const sign = (lines: [string, number, string][], bg: string, w = 1024, h = 256, border = "#2a1a10") => canvasTex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = border; g.lineWidth = h * 0.05; g.strokeRect(h * 0.04, h * 0.04, w - h * 0.08, h - h * 0.08);
  for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(60,30,10,${0.06 + 0.04 * (i % 2)})`; g.fillRect(0, (i * h) / 6, w, h / 12); }
  for (const [s, y, c] of lines) { g.fillStyle = c; g.textAlign = "center"; g.textBaseline = "middle"; let f = h * 0.36; g.font = `${f}px ${FONT}`; while (g.measureText(s).width > w * 0.86) { f -= 4; g.font = `${f}px ${FONT}`; } if (y > 0.7 || y < 0.3) { f *= 0.62; g.font = `${f}px ${FONT}`; } g.fillText(s, w / 2, y * h); } });
const plane = (w: number, h: number, map: THREE.Texture, rough = 0.85) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, roughness: rough }));
const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const noise3 = (x: number, y: number, z: number) => Math.sin(x * 1.7 + y * 0.9) * 0.5 + Math.sin(z * 1.3 - x * 0.7 + 1.3) * 0.3 + Math.sin(y * 2.9 + z * 2.3) * 0.2 + Math.sin(x * 5.1 + z * 4.3 + y * 3.7) * 0.12;
const sprite = (color: string, add = false, opacity = 1) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color, transparent: true, opacity, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: !add })); s.frustumCulled = false; return s; };
const puffTex = (() => { let t: THREE.CanvasTexture | null = null; return () => { if (t) return t; t = canvasTex(256, 256, (g) => { const r = rnd(9); for (let i = 0; i < 14; i++) { const x = 128 + (r() - 0.5) * 120, y = 128 + (r() - 0.5) * 100, rr = 40 + r() * 50, gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); } }); return t; }; })();
const puff = (color: string, opacity = 0.8) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), color, transparent: true, opacity, depthWrite: false })); s.frustumCulled = false; return s; };

export const mountWorld = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  texBase(staticFile("tex/")); gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1; gl.localClippingEnabled = true;
  const root = new THREE.Group(), L = mountLights(scene, gl); scene.add(root);
  const sea = new Sea(root, [{ ang: 0.35, len: 17, amp: 0.05 }, { ang: -0.5, len: 9.5, amp: 0.035, phase: 1.7 }, { ang: 1.2, len: 5.2, amp: 0.025, phase: 4.1 }, { ang: -1.4, len: 3.1, amp: 0.015, phase: 2.4 }]);
  // the stage: everything on the quay, lifted 1 m above the water (the harbour film's own numbers)
  const stage = new THREE.Group(); stage.position.y = S.LIFT; root.add(stage);
  const set = new THREE.Group(); stage.add(set);
  // the harbour town itself, exactly as in the films, moved so its east end meets the mine cliff
  const town = new THREE.Group(); town.position.set(...S.TOWN_AT); set.add(town);
  const HM = MATS(), { houses, lampM } = buildHarbor(town, HM);
  houses.forEach(({ u }, i) => { u.uPaint.value = 1; (u.uCol.value as THREE.Color).set(T.ALL[i].col); u.uGone.value = 0; u.uKeep.value = 0; });
  const M = {
    rock: paintedStone({ base: "#b08a62", metres: 3, cracks: 20, seed: 4 }), rockIn: paintedStone({ base: "#c09a70", metres: 2.6, cracks: 24, seed: 8 }), cliff: paintedStone({ base: "#c9a682", metres: 6, cracks: 18, seed: 2 }), cliffD: paintedStone({ base: "#a98c70", metres: 5, cracks: 14, seed: 7 }),
    timber: paintedWood({ base: "#9a6a3e", width: 0.16, metres: 2 }), dark: paintedWood({ base: "#6a4630", width: 0.16, metres: 2 }), crate: paintedWood({ base: "#c8955a", width: 0.15, metres: 1.2, nails: true }),
    plank: paintedWood({ base: "#b07a48", width: 0.2, metres: 2.4 }), floorW: paintedWood({ base: "#8a5e3a", width: 0.22, metres: 3 }), iron: paintedMetal("#4a4e58"), steel: paintedMetal("#8a8e96", { rough: 0.35, metal: 0.6 }),
    dirt: flatPaint("#a88462", 0.95), sand: flatPaint("#e0ae74", 0.95), road: flatPaint("#c48e5c", 0.95), red: flatPaint("#c8392e", 0.55), cactus: flatPaint("#4f8f4a", 0.8), cactusD: flatPaint("#3c7038", 0.8),
    white: flatPaint("#f4f1ea", 0.35), black: flatPaint("#24202a", 0.4), brass: new THREE.MeshStandardMaterial({ color: "#d8a83a", roughness: 0.3, metalness: 0.7 }), cream: flatPaint("#efe2c8", 0.7),
    gold: new THREE.MeshStandardMaterial({ color: "#ffd24a", emissive: new THREE.Color("#ffb020"), emissiveIntensity: 0.9, roughness: 0.25, metalness: 0.6 }),
    glass: new THREE.MeshStandardMaterial({ color: "#cfe6f0", roughness: 0.05, transparent: true, opacity: 0.35 }), leather: flatPaint("#6a3e22", 0.6), green: flatPaint("#3f8a4a", 0.6), tin: flatPaint("#b8bcc4", 0.4),
  };
  const outline = (g: THREE.Object3D, w = 0.014) => inkOutline(g, { width: w, min: 1.6, max: 5 });

  // ================================================================ the tunnel (13 m shorter than the first cut: daylight reaches the face)
  const { half, h: TH } = S.TUN, Z0 = S.TUN.end1 - 1.0, Z1 = 0.6;
  const arch = (th: number, z: number, out = 0): [number, number] => { const n = 0.13 * noise3(th * 3, z * 0.7, th * 1.7 + z * 0.3) + out; return [(half + n) * Math.cos(th), Math.max(0, (TH - 0.2 + n) * Math.sin(th)) + (th < 0.05 || th > Math.PI - 0.05 ? 0 : 0)]; };
  // the claim is an OPEN CUT in the cliff (Vivek 2026-12-19: no dark tunnel): two rock walls that lean back as they rise, open to the sky
  const CUT_SLOPE = 0.2, cutHalf = (y: number) => half + CUT_SLOPE * y, CUT_TOP = (x: number) => (x < 0 ? 9.6 : 11.2);
  for (const sd of [-1, 1]) { const nz = Math.round((Z1 - Z0) / 0.25), ny = 40, H = CUT_TOP(sd), pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= nz; i++) { const z = Z0 + (i * (Z1 - Z0)) / nz; for (let j = 0; j <= ny; j++) { const y = (j / ny) * H, n = 0.22 * noise3(y * 0.6 + sd * 7, z * 0.5, sd * 3) + 0.07 * Math.sin(y * 2.1 + z * 1.7 + sd); pos.push(sd * (cutHalf(y) + n + (y > H - 0.6 ? 0.4 * (y - H + 0.6) : 0)), y - 0.05, z); uv.push(j / ny, z); } }
    for (let i = 0; i < nz; i++) for (let j = 0; j < ny; j++) { const a = i * (ny + 1) + j, b = a + ny + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = M.rockIn.clone(); m.side = THREE.DoubleSide; const w = new THREE.Mesh(g, m); w.receiveShadow = w.castShadow = true; set.add(w); }
  // floor, gravel, rails and sleepers (the rails run out of the mouth into the yard)
  { const B = new Builder(); B.box(half * 2 + 0.4, 0.1, Z1 - Z0, M.dirt, 0, -0.05, (Z0 + Z1) / 2, 0); const r = rnd(5);
    for (let i = 0; i < 260; i++) { const z = Z0 + r() * (Z1 - Z0), x = (r() - 0.5) * (half * 2 - 0.4); if (Math.abs(x) < 0.55) continue; B.ball(0.03 + 0.07 * r() ** 2, r() < 0.5 ? M.rock : M.rockIn, x, 0.0, z, [1, 0.6, 1]); }
    for (let z = S.TUN.end0 + 0.6; z < 4.4; z += 0.55) B.box(0.95, 0.07, 0.16, M.dark, 0, 0.035, z, 0.01);
    for (const x of [-0.3, 0.3]) B.box(0.05, 0.07, 4.4 - S.TUN.end0 - 0.6, M.steel, x, 0.105, (S.TUN.end0 + 0.6 + 4.4) / 2, 0);
    const g = B.done(); outline(g, 0.01); set.add(g); }
  // timber sets every 2.4 m, the low first beam, lanterns
  { const B = new Builder();
    for (let z = -2.4; z > S.TUN.end0 + 0.5; z -= 2.4) { for (const s of [-1, 1]) B.box(0.2, TH - 0.45, 0.2, M.timber, s * (half - 0.35), (TH - 0.45) / 2, z, 0.02); for (const s of [-1, 1]) B.box(0.5, 0.1, 0.1, M.dark, s * (half - 0.55), 2.62, z, 0.01); }
    for (const s of [-1, 1]) B.box(0.2, S.BEAM1.y, 0.2, M.timber, s * (half - 0.35), S.BEAM1.y / 2, S.BEAM1.z, 0.02); B.box(half * 2 - 0.4, 0.22, 0.24, M.dark, 0, S.BEAM1.y + 0.11, S.BEAM1.z, 0.02);
    const g = B.done(); outline(g); set.add(g); }
  const tally = plane(0.18, 0.9, canvasTex(128, 640, (g) => { g.fillStyle = "#9a6a3e"; g.fillRect(0, 0, 128, 640); g.strokeStyle = "#f4ead0"; g.lineWidth = 7; g.lineCap = "round"; for (let k = 0; k < 10; k++) { const y0 = 20 + k * 61; for (let q = 0; q < 4; q++) { g.beginPath(); g.moveTo(22 + q * 22, y0); g.lineTo(24 + q * 22, y0 + 44); g.stroke(); } g.beginPath(); g.moveTo(12, y0 + 38); g.lineTo(108, y0 + 8); g.stroke(); } }));
  // the tally marks of ten years, cut into the portal post
  tally.position.set(half - 0.13, 1.3, 0.485); set.add(tally);
  const lanternGeo = (() => { const B = new Builder(); B.cyl(0.085, 0.035, M.iron, 0, -0.3, 0); B.cyl(0.09, 0.07, M.iron, 0, -0.06, 0, [0, 0, 0], 12, 0.035); for (let k = 0; k < 4; k++) B.cyl(0.007, 0.21, M.iron, 0.07 * Math.cos(k * 1.571), -0.19, 0.07 * Math.sin(k * 1.571), [0, 0, 0], 6); B.put(new THREE.TorusGeometry(0.05, 0.008, 6, 14, Math.PI), M.iron, [0, 0.0, 0]); return B.done(false); })();
  const flameM = new THREE.MeshStandardMaterial({ color: "#ffd27a", emissive: new THREE.Color("#ff9a2a"), emissiveIntensity: 3.2 });
  const lanterns = S.LANTERNS.map((p, i) => { const g = lanternGeo.clone(); g.position.set(...p); const f = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.19, 12), flameM); f.position.y = -0.19;
    const l = new THREE.PointLight("#ffb060", 7, 8, 1.5); l.position.y = -0.2; const halo = sprite("#ffb060", true, 0.5); halo.scale.setScalar(0.9); halo.position.y = -0.19; g.add(f, l, halo); outline(g, 0.01); set.add(g); return { g, l, i }; });
  // the old end face (salted): stands until the blast; the new end with the vein behind it
  const face = (z: number, seed: number, mat: THREE.Material, FH = TH + 0.1) => { const n = 40, pos: number[] = [], idx: number[] = []; pos.push(0, TH * 0.45, z + 0.05);
    for (let j = 0; j <= n; j++) { const th = (j / n) * Math.PI, [x, y] = arch(th, z, 0.06); pos.push(x, y, z); }
    for (let j = 0; j < n; j++) idx.push(0, j + 1, j + 2);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const t = g.toNonIndexed(); const sub = new THREE.BufferGeometry(); { // subdivide by sampling a grid inside the arch, displaced
      const P: number[] = [], I: number[] = [], NX = 34, NY = 30; for (let i = 0; i <= NY; i++) for (let j = 0; j <= NX; j++) { const u = j / NX, v = i / NY, y = v * FH, x = (u - 0.5) * 2 * (cutHalf(y) + 0.3); P.push(x, y, z + 0.16 * noise3(x * 2 + seed, y * 2, seed) + 0.06 * Math.sin(x * 9 + y * 7 + seed)); }
      for (let i = 0; i < NY; i++) for (let j = 0; j < NX; j++) { const a = i * (NX + 1) + j, b = a + NX + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
      sub.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); sub.setIndex(I); sub.computeVertexNormals(); }
    t.dispose(); const m = new THREE.Mesh(sub, mat); m.receiveShadow = m.castShadow = true; return m; };
  const faceM = M.rock.clone(); faceM.side = THREE.DoubleSide; faceM.onBeforeCompile = M.rock.onBeforeCompile; faceM.customProgramCacheKey = M.rock.customProgramCacheKey;
  const oldFace = face(S.TUN.end0, 1, faceM); set.add(oldFace);
  const newFace = face(S.TUN.end1, 5, faceM, 11.6); set.add(newFace);
  // the salted specks on the old face
  const speckM = new THREE.MeshStandardMaterial({ color: "#ffd24a", emissive: new THREE.Color("#ffb020"), emissiveIntensity: 1, roughness: 0.2, metalness: 0.7 });
  const specks = new THREE.Group(); for (const [x, y, s] of S.SPECKS) { const m = new THREE.Mesh(new THREE.CircleGeometry(s, 7), speckM); m.position.set(x, y, S.TUN.end0 + 0.2 + 0.16 * noise3(x * 2 + 1, y * 2, 1) + 0.06 * Math.sin(x * 9 + y * 7 + 1) + 0.03); m.rotation.z = x * 7; specks.add(m); } set.add(specks);
  const glints = Array.from({ length: 10 }, (_, i) => { const s = sprite("#fff0b0", true, 0.9); const q = S.SPECKS[i * 4]; s.position.set(q[0], q[1], S.TUN.end0 + 0.35); s.scale.setScalar(0.12); set.add(s); return s; });
  // the vein: thick as an arm, it snakes across the new face and into the right wall
  const veinCurve = new THREE.CatmullRomCurve3([[-1.7, 0.55, -12.0], [-1.1, 0.8, -12.05], [-0.4, 1.25, -11.98], [0.25, 1.1, -12.02], [0.8, 1.55, -11.95], [1.45, 1.7, -11.6], [1.75, 1.9, -10.9]].map((p) => V(p as V3)));
  // the vein: a band of white quartz across the new face, packed with flat-shaded gold nuggets (not a smooth pipe)
  const vein = new THREE.Group(); { const m = M.gold.clone(); m.color.set("#f6c234"); m.emissive.set("#b86a00"); m.emissiveIntensity = 0.55; m.flatShading = true; m.roughness = 0.3; m.metalness = 0.75;
    const qz = new THREE.MeshStandardMaterial({ color: "#f3ead8", roughness: 0.55, flatShading: true }); const r = rnd(3);
    vein.add(new THREE.Mesh(new THREE.TubeGeometry(veinCurve, 120, 0.16, 10, false).scale(1, 1, 0.35).translate(0, 0, -12.0 * 0.65), qz));
    const put = (p: THREE.Vector3, s: number) => { const n = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), m); n.position.copy(p).add(new THREE.Vector3((r() - 0.5) * 0.05, (r() - 0.5) * 0.12, 0.03 + 0.03 * r())); n.rotation.set(r() * 3, r() * 3, r() * 3); n.scale.set(1, 0.75 + 0.4 * r(), 0.6); vein.add(n); };
    for (let i = 0; i < 70; i++) { const u = i / 69; put(veinCurve.getPoint(u), 0.045 + 0.07 * r() ** 1.5); }
    for (let k = 0; k < 9; k++) { const u = 0.05 + 0.9 * r(), p = veinCurve.getPoint(u), q = p.clone().add(new THREE.Vector3((r() - 0.5) * 0.5, (r() - 0.4) * 0.6, 0.0)); for (let j = 1; j < 6; j++) put(p.clone().lerp(q, j / 6), 0.025 + 0.03 * r()); }
    for (let i = 0; i < 14; i++) { const s = sprite("#fff3c0", true, 0.8); const p = veinCurve.getPoint(i / 13); s.position.copy(p).add(new THREE.Vector3(0, 0, 0.12)); s.scale.setScalar(0.18); s.userData.ph = i * 1.7; vein.add(s); }
    const vl = new THREE.PointLight("#ffc040", 4, 5, 1.6); vl.position.set(0.2, 1.3, -11.4); vein.add(vl); } set.add(vein);
  // the rubble the blast leaves
  const rubble = (() => { const B = new Builder(), r = rnd(11); for (let i = 0; i < 70; i++) { const z = S.TUN.end1 + 0.2 + r() * 3.4, x = (r() - 0.5) * 3.0; B.put(new THREE.IcosahedronGeometry(0.06 + 0.16 * r() ** 2, 0), r() < 0.5 ? M.rock : M.rockIn, [x, 0.04, z], [r() * 3, r() * 3, 0], [1, 0.7, 1]); } const g = B.done(); outline(g, 0.01); return g; })(); set.add(rubble);
  // the old working face's leftovers: his pickaxe, the chalk X; after the blast a tape measure and "10 FT"
  const pickGeo = () => { const B = new Builder(); B.cyl(0.024, 0.9, M.timber, 0, 0, 0, [0, 0, 0], 8); B.put(new THREE.ConeGeometry(0.035, 0.36, 8).rotateZ(-Math.PI / 2), M.iron, [0.18, 0.43, 0]); B.put(new THREE.ConeGeometry(0.035, 0.36, 8).rotateZ(Math.PI / 2), M.iron, [-0.18, 0.43, 0]); B.box(0.08, 0.07, 0.07, M.iron, 0, 0.43, 0, 0.01); const g = B.done(); outline(g, 0.01); return g; };
  const oldPick = pickGeo(); oldPick.position.set(0.55, 0.06, S.TUN.end0 + 0.15); oldPick.rotation.set(Math.PI / 2, 0, 0.4); set.add(oldPick);
  const tape = (() => { const g = new THREE.Group(), len = S.TUN.end0 - S.TUN.end1 - 0.15; const t = canvasTex(1024, 32, (c) => { c.fillStyle = "#f4cc2a"; c.fillRect(0, 0, 1024, 32); c.fillStyle = "#2a2010"; for (let i = 0; i <= 120; i++) { const x = (i / 120) * 1024; c.fillRect(x, 0, 2, i % 12 === 0 ? 22 : 10); } c.font = "bold 16px Arial"; for (let f = 0; f <= 10; f++) c.fillText(String(f), (f / 10) * 1000 + 4, 30); });
    const b = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.06), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 })); b.rotation.set(-Math.PI / 2, 0, Math.PI / 2); b.position.set(0.62, 0.015, (S.TUN.end0 + S.TUN.end1) / 2); g.add(b);
    const cs = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 18), flatPaint("#d83a2a", 0.4)); cs.rotation.x = 0; cs.position.set(0.62, 0.04, S.TUN.end0 + 0.1); g.add(cs);
    const chalk = plane(1.0, 0.5, canvasTex(512, 256, (c) => { c.clearRect(0, 0, 512, 256); c.fillStyle = "rgba(250,245,230,0.92)"; c.font = `150px ${FONT}`; c.textAlign = "center"; c.fillText("10 FT", 256, 170); c.strokeStyle = "rgba(250,245,230,0.9)"; c.lineWidth = 12; c.beginPath(); c.moveTo(60, 220); c.lineTo(452, 220); c.lineTo(420, 200); c.moveTo(452, 220); c.lineTo(420, 240); c.stroke(); }));
    (chalk.material as THREE.MeshStandardMaterial).transparent = true; chalk.position.set(1.62, 1.35, S.TUN.end1 + 1.55); chalk.rotation.y = -Math.PI / 2; g.add(chalk); return g; })(); set.add(tape);
  // the buddy's camp: crate stool, a CANDLES crate with the coffee pot and a tin mug, shovels; the panning tub at the face
  { const B = new Builder(); B.box(0.42, 0.42, 0.42, M.crate, S.BEAM1.z * 0 + 1.2, 0.21, -4.0, 0.02); B.box(0.6, 0.5, 0.5, M.crate, 1.35, 0.25, -2.95, 0.02);
    B.cyl(0.09, 0.2, M.iron, 1.25, 0.6, -2.9, [0, 0, 0], 12, 0.06); B.put(new THREE.TorusGeometry(0.06, 0.012, 6, 12), M.iron, [1.35, 0.62, -2.9], [0, 0, Math.PI / 2]); B.cyl(0.012, 0.12, M.iron, 1.15, 0.66, -2.9, [0, 0, 0.9], 6);
    for (const [z, a] of [[-1.0, 0.18], [-1.3, -0.12]] as [number, number][]) { B.cyl(0.02, 1.2, M.timber, -1.45, 0.62, z, [a, 0, 0.18], 6); B.box(0.24, 0.3, 0.03, M.iron, -1.53, 0.08, z, 0.01, [0, 0, 0.18]); }
    B.cyl(0.42, 0.34, M.dark, 0.82, 0.17, -7.6, [0, 0, 0], 20, 0.36); B.cyl(0.37, 0.02, flatPaint("#5a6e78", 0.1), 0.82, 0.32, -7.6, [0, 0, 0], 20);
    const g = B.done(); outline(g); set.add(g);
    const cand = plane(0.5, 0.2, sign([["CANDLES", 0.5, "#2a1a10"]], "#d8a868", 512, 200)); cand.position.set(1.35, 0.28, -2.69); cand.rotation.y = 0; set.add(cand); }

  // ================================================================ outside: the cliff the mine is cut into, at the east end of the same quay
  // its face stands on z = 0 (the line of the house fronts) and only ever leans back, so nothing pokes onto the quay
  const cliffFace = (x0: number, x1: number, y0: number, y1: number, seed: number, z = 0, mat = M.cliff) => { const nx = Math.max(4, Math.round((x1 - x0) * 3)), ny = Math.max(4, Math.round((y1 - y0) * 3)), ge = new THREE.PlaneGeometry(x1 - x0, y1 - y0, nx, ny), p = ge.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (x0 + x1) / 2, y0v = p.getY(i) + (y0 + y1) / 2, near = 1;
      // a broken skyline (the top row rises and falls), big bulges, softer bumps, ledges every ~2.6 m that step the face back
      const top = y0v > y1 - 0.01 ? 1.6 * noise3(x * 0.22 + seed, 3, seed) + 0.8 * Math.sin(x * 0.7 + seed) : 0, y = y0v + top;
      const bulge = 0.9 + 0.75 * noise3(x * 0.16 + seed, y * 0.18, seed + 2) + 0.28 * noise3(x * 0.6, y * 0.55 + seed, seed * 3) + 0.08 * Math.sin(x * 2.3 + y * 1.9 + seed);
      const ledge = 0.45 * Math.floor(Math.max(0, y - 1.2) / 2.6), slope = Math.max(0, y - 3.5) * 0.16;
      p.setXYZ(i, x, y, z - near * Math.max(0.12, bulge) - near * (ledge + slope) - (1 - near) * 0.02); }
    { const ix = ge.index!.array, keep: number[] = []; for (let k = 0; k < ix.length; k += 3) { let cx = 0, cy = 0; for (let q = 0; q < 3; q++) { cx += p.getX(ix[k + q]); cy += p.getY(ix[k + q]); } cx /= 3; cy /= 3; if (Math.abs(cx) > cutHalf(Math.max(0, cy)) + 0.15) keep.push(ix[k], ix[k + 1], ix[k + 2]); } ge.setIndex(keep); }
    ge.computeVertexNormals(); const m = new THREE.Mesh(ge, mat); m.castShadow = m.receiveShadow = true; set.add(m); return m; };
  cliffFace(-8.3, 0, 0, 9.5, 1); cliffFace(0, 15, 0, 11, 2);
  { const B = new Builder(), r = rnd(21), bush = (x: number, y: number, z: number, s: number) => { for (let k = 0; k < 3; k++) B.ball(s * (0.7 + 0.4 * r()), k ? HM.leaf : flatPaint("#3f7a34", 0.9), x + (r() - 0.5) * s, y + 0.2 * s * k, z + (r() - 0.5) * s * 0.6, [1, 0.75, 1]); };
    // the cliff's mass behind the face, and its green top (like the hills behind the town)
    B.box(3.0, 10.1, 26, M.cliffD, -6.7, 4.4, -15.4, 0.8); B.box(9.6, 11.6, 26, M.cliffD, 10.2, 5.2, -15.4, 0.8); B.box(11, 11, 15, M.cliffD, 0, 5, S.TUN.end1 - 7.9, 0.6); B.box(10, 4, 24, M.cliffD, 10, 9.8, -17, 0.6);
    for (let i = 0; i < 60; i++) { const x = -8 + r() * 23, z = -3 - r() * 22; if (Math.abs(x) < cutHalf(11) + 0.6 && z > S.TUN.end1 - 0.8) continue; bush(x, x < -2 ? 9.6 : 10.6 + (x > 6 ? 2.0 : 0), z, 0.9 + 0.9 * r()); }
    // bushes on the ledges and big rocks on the face (never below 2.9 m next to the portal, never on the quay)
    for (let i = 0; i < 30; i++) { const x = -8 + r() * 22, lv = 1 + Math.floor(r() * 3), y = 1.2 + lv * 2.6 + 0.1; if (Math.abs(x) < cutHalf(y) + 1.0) continue; bush(x, y, -0.55 - lv * 0.45 - Math.max(0, y - 3.5) * 0.16 - 0.4, 0.45 + 0.35 * r()); }
    for (let i = 0; i < 22; i++) { const x = -8 + r() * 23, y = 2.6 + r() * 6.5, s = 0.5 + 0.9 * r(); if (Math.abs(x) < cutHalf(y) + 1.4) continue; B.put(new THREE.IcosahedronGeometry(s, 1), i % 2 ? M.cliff : M.cliffD, [x, y, -0.9 - s * 0.2 - Math.max(0, y - 3.5) * 0.16 - 0.45 * Math.floor(Math.max(0, y - 1.2) / 2.6)], [r(), r(), r()], [1.3, 0.8, 0.8]); }
    // boulders at the foot of the cliff, away from the portal and the people
    for (const [x, s] of [[-6.9, 0.7], [-7.6, 0.45], [7.8, 0.8], [9.0, 0.5], [12.4, 0.9], [13.6, 0.55]] as [number, number][]) B.put(new THREE.IcosahedronGeometry(s, 1), M.cliffD, [x, s * 0.45, -0.45], [x, x * 2, 0], [1.2, 0.8, 0.9]);
    // the headland: the cliff turns out into the sea at the east end of the quay, rocks at its foot in the water
    for (let i = 0; i < 9; i++) { const z = -1 + i * 1.6, x = 15.2 + 0.6 * Math.sin(i * 1.7) + i * 0.15, s = 2.2 + 1.2 * r(); B.put(new THREE.IcosahedronGeometry(s, 1), M.cliff, [x + s * 0.4, s * 0.5 - (z > 5 ? 1.4 : 0) + 3.2 * (1 - i / 9), z], [r(), r(), r()], [1, 1.5 - i * 0.08, 1]); }
    for (let i = 0; i < 14; i++) { const x = 6 + r() * 12, z = 5.6 + r() * 4, s = 0.3 + 0.9 * r() ** 2; B.put(new THREE.IcosahedronGeometry(s, 1), M.cliffD, [x, -1.0 + s * 0.4, z], [r(), r(), r()], [1, 0.7, 1]); }
    const g = B.done(); outline(g, 0.012); set.add(g); }
  { const pav = (town.children.find((c) => (c as THREE.Mesh).isMesh && ((c as THREE.Mesh).geometry as THREE.BufferGeometry).type === "PlaneGeometry") as THREE.Mesh | undefined)?.material as THREE.Material | undefined;
    const ge = new THREE.PlaneGeometry(22, 6.5).rotateX(-Math.PI / 2), uv = ge.attributes.uv, p = ge.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + 5) / 4, p.getZ(i) / 4);
    const top = new THREE.Mesh(ge, pav ?? HM.stone); top.receiveShadow = true; top.position.set(5, 0.002, 1.75); set.add(top);
    const B = new Builder(), r = rnd(6); for (let x = 7; x < 16;) { const w = 0.9 + r() * 0.7; B.box(w - 0.03, 0.26, 0.7, HM.trim, x + w / 2, -0.12, S.QUAY - 0.3, 0.04); x += w; } B.box(9.2, 2.4, 0.5, HM.stone, 11.6, -1.4, S.QUAY - 0.3, 0);
    for (const x of [9.6, 13.4]) { B.cyl(0.13, 0.5, HM.iron, x, 0.25, S.QUAY - 0.55, [0, 0, 0], 14, 0.1); B.cyl(0.19, 0.1, HM.iron, x, 0.52, S.QUAY - 0.55, [0, 0, 0], 14); }
    // ore carts and crates by the portal, a bench against the cliff
    B.at([3.2, 0, 2.3], [0, 0.2, 0], 1, () => { B.box(1.0, 0.62, 1.3, flatPaint("#c8392e", 0.55), 0, 0.62, 0, 0.04); B.box(1.12, 0.08, 1.42, M.iron, 0, 0.95, 0, 0.02); for (const x of [-0.3, 0.3]) for (const z of [-0.42, 0.42]) B.cyl(0.17, 0.08, M.iron, x, 0.2, z, [0, 0, Math.PI / 2], 14); });
    for (const [x, z, s] of [[4.6, 0.8, 0.55], [5.2, 1.05, 0.45], [4.85, 0.75, 0.42]] as V3[]) B.box(s, s, s, M.crate, x, s / 2 + (s < 0.43 ? 0.55 : 0), z, 0.02, [0, x, 0]);
    B.box(1.6, 0.08, 0.42, HM.wood, -4.6, 0.46, 0.55, 0.02); for (const s of [-1, 1]) B.box(0.08, 0.46, 0.38, HM.dark, -4.6 + s * 0.65, 0.23, 0.55, 0.01);
    const g = B.done(); outline(g, 0.014); set.add(g); }
  // the assay office's little table outside its window, and its stool
  { const C = S.COUNTER, B = new Builder(); B.box(1.3, 0.06, 0.65, HM.wood, C.x, C.y - 0.03, C.z, 0.02); for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.box(0.07, C.y - 0.06, 0.07, HM.dark, C.x + sx * 0.56, (C.y - 0.06) / 2, C.z + sz * 0.26, 0.01);
    B.box(0.06, 0.9, 0.04, HM.dark, C.x + 0.9, 0.45, C.z - 0.2, 0.01); const g = B.done(); outline(g, 0.012); set.add(g);
    const sg = plane(0.62, 0.34, sign([["GOLD BOUGHT", 0.42, "#2a1408"], ["& SOLD", 0.8, "#5a2a10"]], "#f2e2b8", 512, 280)); sg.position.set(C.x + 0.9, 1.05, C.z - 0.17); set.add(sg); }
  // the portal and its sign
  { const B = new Builder(); for (const s of [-1, 1]) B.box(0.26, TH + 0.1, 0.26, M.timber, s * (half - 0.13), (TH + 0.1) / 2, 0.35, 0.03); B.box(half * 2 + 0.55, 0.3, 0.32, M.timber, 0, TH + 0.2, 0.35, 0.03);
    for (const s of [-1, 1]) B.box(0.1, 0.6, 0.1, M.dark, s * (half - 0.4), TH - 0.18, 0.4, 0.01, [0, 0, s * 0.75]); const g = B.done(); outline(g); set.add(g);
    const sg = plane(3.3, 0.85, sign([["LAST CHANCE MINE", 0.45, "#2a1408"], ["EST. 1899", 0.83, "#5a2a10"]], "#e8c088")); sg.position.set(0, TH + 0.85, 0.52); set.add(sg);
    const bk = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1.0, 0.08), M.dark); bk.position.set(0, TH + 0.85, 0.46); set.add(bk); outline(bk); }

  // ================================================================ the boats: the white boat the buyer comes in, two boats moored by the town
  const mkBoat = (col: string) => {
    const g = new THREE.Group(), half0 = S.BOAT.L / 2, n = 24;
    const half = (u: number) => (S.BOAT.B / 2) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.6)), 0.62), rim = (u: number) => 0.5 + 0.42 * Math.pow(Math.abs(u), 2.4);
    const prof = [[0, -0.22], [0.55, -0.2], [0.86, 0.05], [1, 1]], pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= n; i++) { const u = -1 + (2 * i) / n; for (let s = -3; s <= 3; s++) { const p = prof[Math.abs(s)], y = p[1] === 1 ? rim(u) : p[1] + (rim(u) - 0.5) * 0.8; pos.push(half(u) * p[0] * Math.sign(s), y, u * half0); uv.push((u * half0) / 1.5, s * 0.22); } }
    for (let i = 0; i < n; i++) for (let s = 0; s < 6; s++) { const a = i * 7 + s, b = a + 1, c = a + 7, d = c + 1; idx.push(a, b, c, b, d, c); }
    const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); ge.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); ge.setIndex(idx); ge.computeVertexNormals();
    const hull = paintedWood({ base: col, metres: 1.5, box: false, width: 0.2, seamWidth: 0.014 }), inn = paintedWood({ base: "#d8b078", metres: 1.5, width: 0.2 });
    const inner = ge.clone(), ip = inner.attributes.position; for (let i = 0; i < ip.count; i++) ip.setXYZ(i, ip.getX(i) * 0.93, ip.getY(i) + (ip.getY(i) < 0.3 ? 0.06 : -0.005), ip.getZ(i) * 0.975);
    const rev: number[] = []; for (let i = 0; i < idx.length; i += 3) rev.push(idx[i], idx[i + 2], idx[i + 1]); inner.setIndex(rev); inner.computeVertexNormals();
    for (const [a, m] of [[ge, hull], [inner, inn]] as [THREE.BufferGeometry, THREE.Material][]) { const me = new THREE.Mesh(a, m); me.castShadow = me.receiveShadow = true; g.add(me); }
    const cream = flatPaint("#f4e6c8", 0.7); for (const s of [-1, 1]) { const pts = Array.from({ length: 25 }, (_, i) => { const u = -1 + i / 12; return new THREE.Vector3(s * half(u) * 0.97, rim(u) + 0.01, u * half0); }); const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.045, 8), cream); t.castShadow = true; g.add(t); }
    // the inner hull's full width at height y: every board is cut to it, so nothing pokes through the hull near the bow and the stern (Vivek 2026-12-18, 11 s)
    const inW = (z: number, y: number) => { const u = z / half0; if (Math.abs(u) >= 1) return 0; const r = rim(u), lv = [-0.16, -0.14 + (r - 0.5) * 0.8, 0.11 + (r - 0.5) * 0.8, r - 0.005], wv = [0, 0.55, 0.86, 1];
      if (y <= lv[0]) return 0; let k = 0; while (k < 2 && y > lv[k + 1]) k++; const f = Math.min(1, (y - lv[k]) / Math.max(1e-4, lv[k + 1] - lv[k])); return 2 * half(u) * 0.93 * (wv[k] + (wv[k + 1] - wv[k]) * f) * 0.94; };
    const slab = (w0: number, h: number, len: number, y: number, zc: number) => { const n = Math.max(1, Math.round(len / 0.12)), d = len / n; for (let j = 0; j < n; j++) { const z = zc - len / 2 + (j + 0.5) * d, w = Math.min(w0, inW(z - d / 2, y - h / 2), inW(z + d / 2, y - h / 2)); if (w > 0.12) B.box(w, h, d + 0.002, inn, 0, y, z, 0.004); } };
    const B = new Builder(); for (let i = 0; i < 18; i++) { const z = -2.3 + i * 0.262; slab(1.72 * half(z / half0), 0.04, 0.25, 0.17, z); } slab(1.02, 0.05, 1.5, S.BOAT.deck - 0.025, 1.65); slab(1.1, 0.06, 0.34, 0.36, 0.2); slab(0.8, 0.05, 1.0, 0.5, -1.75);
    B.box(0.12, 0.4, 0.16, M.dark, 0.7, 0.66, 1.02, 0.03); B.box(0.05, 0.2, 0.07, M.dark, 0.76, 0.86, 0.97, 0.01); B.box(0.5, 0.3, 0.4, M.crate, -0.1, 0.35, -0.7, 0.02); g.add(B.done());
    const rr = new Ropes(); rr.coil([0.05, 0.53, -1.7], 0.24, 5, 0.016); inkOutline(g, { width: 0.016, min: 2.2, max: 6 }); g.add(rr.mesh(ropeMat("#c9a46a"))); stage.add(g); return g; };
  const boats: Record<string, THREE.Group> = Object.fromEntries(S.boats(0).map((b) => [b.id, mkBoat(b.color)]));
  const stick = (r: number, m: THREE.Material, extra?: THREE.Mesh) => { const g = new THREE.Group(), q = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 10).translate(0, 0.5, 0), m); q.castShadow = true; g.add(q); if (extra) { extra.castShadow = true; g.add(extra); } inkOutline(g, { width: 0.012, min: 2, max: 5 }); root.add(g); return g; };
  const span = (g: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3) => { const d = b.clone().sub(a), l = d.length(); g.position.copy(a); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.scale.set(1, l, 1); };
  const oar = stick(0.03, HM.wood, new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.22, 0.03).translate(0, 0.89, 0), HM.wood));
  const rr = new Ropes(); void rr; void ropeMat; void paintedMetal;
  const gullM = new THREE.MeshStandardMaterial({ color: "#f6f4f0", side: THREE.DoubleSide, roughness: 1 });
  const gulls = Array.from({ length: 7 }, () => { const g = new THREE.Group(); for (const s of [-1, 1]) { const ge = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0.1), new THREE.Vector3(0, 0, -0.12), new THREE.Vector3(s * 0.6, 0.1, 0.04)]); ge.computeVertexNormals(); g.add(new THREE.Mesh(ge, gullM)); } g.add(new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6).scale(0.8, 0.8, 2.4), gullM)); root.add(g); return g; });
  // ================================================================ hand props and effects (placed every frame)
  const prop = (fn: (B: Builder) => void, ink = true) => { const B = new Builder(); fn(B); const g = B.done(); if (ink) outline(g, 0.01); const o = new THREE.Group(); o.add(g); stage.add(o); o.visible = false; return o; };
  // along +Y from the origin: the long props point their tip along local +Y
  const gun = prop((B) => { B.cyl(0.022, 0.62, M.iron, -0.018, 0.62, 0, [0, 0, 0], 10); B.cyl(0.022, 0.62, M.iron, 0.018, 0.62, 0, [0, 0, 0], 10); B.box(0.06, 0.34, 0.07, M.timber, 0, 0.42, -0.01, 0.01); B.box(0.07, 0.32, 0.1, M.timber, 0, 0.12, -0.02, 0.02, [0.18, 0, 0]); B.box(0.05, 0.08, 0.06, M.iron, 0, 0.3, 0.03, 0.01); });
  const pick = prop((B) => { B.cyl(0.022, 0.85, M.timber, 0, 0.42, 0, [0, 0, 0], 8); B.put(new THREE.ConeGeometry(0.032, 0.34, 8).rotateZ(-Math.PI / 2), M.iron, [0.17, 0.85, 0]); B.put(new THREE.ConeGeometry(0.032, 0.34, 8).rotateZ(Math.PI / 2), M.iron, [-0.17, 0.85, 0]); B.box(0.08, 0.07, 0.07, M.iron, 0, 0.85, 0, 0.01); });
  const pouch = prop((B) => { B.ball(0.07, M.leather, 0, 0, 0, [1, 1.1, 1]); B.cyl(0.03, 0.05, M.leather, 0, 0.08, 0, [0, 0, 0], 8); B.ball(0.035, M.gold, 0, -0.06, 0.03); });
  const nuggets = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.022, 0), M.gold); m.visible = false; stage.add(m); return m; });
  const paperTex = canvasTex(768, 540, (g) => { g.fillStyle = "#f2ead6"; g.fillRect(0, 0, 768, 540); g.fillStyle = "#2a2420"; g.textAlign = "center"; g.font = `bold 62px Georgia, serif`; g.fillText("THE DUSTY GAZETTE", 384, 72); g.fillRect(30, 92, 708, 5); g.fillRect(30, 102, 708, 2);
    g.font = `bold 66px ${FONT}`; g.fillText("RICH MAN COMING", 384, 190); g.fillText("TO BUY A MINE!", 384, 262); g.font = "italic 30px Georgia, serif"; g.fillText("Arrives tomorrow morning, cash in hand", 384, 312);
    for (let k = 0; k < 6; k++) { g.fillStyle = "#8a8278"; for (let c = 0; c < 3; c++) g.fillRect(40 + c * 240, 345 + k * 30, 210, 8); } g.fillStyle = "#c9bfa8"; g.fillRect(560, 340, 170, 170); });
  const paper = (() => { const o = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.44), new THREE.MeshStandardMaterial({ map: paperTex, roughness: 0.9, side: THREE.DoubleSide })); m.position.y = 0.0; o.add(m); o.visible = false; stage.add(o); return o; })();
  const billTex = canvasTex(512, 220, (g) => { g.fillStyle = "#cfe0bc"; g.fillRect(0, 0, 512, 220); g.strokeStyle = "#3e6a3e"; g.lineWidth = 10; g.strokeRect(10, 10, 492, 200); g.fillStyle = "#3e6a3e"; g.font = `bold 72px ${FONT}`; g.fillText("100", 26, 88); g.fillText("100", 360, 196); g.beginPath(); g.ellipse(256, 110, 56, 70, 0, 0, 7); g.fill(); g.fillStyle = "#cfe0bc"; g.beginPath(); g.ellipse(256, 100, 26, 30, 0, 0, 7); g.fill(); });
  const bill = (() => { const o = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.086), new THREE.MeshStandardMaterial({ map: billTex, roughness: 0.9, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; o.add(m); o.visible = false; stage.add(o); return o; })();
  const jar = prop((B) => { B.cyl(0.055, 0.14, M.glass, 0, 0.07, 0, [0, 0, 0], 14); B.cyl(0.048, 0.07, M.gold, 0, 0.04, 0, [0, 0, 0], 14); B.cyl(0.058, 0.025, M.iron, 0, 0.15, 0, [0, 0, 0], 14); }, false);
  const pan = prop((B) => { B.put(new THREE.CylinderGeometry(0.2, 0.12, 0.05, 24, 1, true), M.iron, [0, 0.025, 0]); B.cyl(0.12, 0.01, M.iron, 0, 0.0, 0, [0, 0, 0], 20); B.cyl(0.185, 0.005, flatPaint("#6a7a80", 0.05), 0, 0.03, 0, [0, 0, 0], 24); });
  const panFlakes = Array.from({ length: 22 }, () => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.008, 6), M.gold); m.rotation.x = -Math.PI / 2; m.visible = false; stage.add(m); return m; });
  const lens = prop((B) => { B.put(new THREE.TorusGeometry(0.07, 0.009, 8, 28), M.brass, [0, 0.16, 0]); B.cyl(0.013, 0.14, M.dark, 0, 0.04, 0, [0, 0, 0], 8); });
  const lensGlass = new THREE.Mesh(new THREE.CircleGeometry(0.068, 28), new THREE.MeshStandardMaterial({ color: "#dff2ff", roughness: 0.02, transparent: true, opacity: 0.18 })); lensGlass.position.y = 0.16; lens.add(lensGlass);
  const flake = (() => { const o = new THREE.Group(), m = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.0025, 9), M.gold); o.add(m); o.visible = false; stage.add(o); return o; })();
  const bigFlakes = Array.from({ length: 5 }, (_, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.0018, 9), M.gold); m.visible = false; m.userData.i = i; stage.add(m); return m; });
  const brief = prop((B) => { B.box(0.42, 0.3, 0.1, M.leather, 0, -0.2, 0, 0.02); B.box(0.12, 0.02, 0.02, M.brass, 0, -0.04, 0, 0); for (const s of [-1, 1]) B.box(0.03, 0.05, 0.03, M.brass, s * 0.06, -0.06, 0, 0); });
  const cash = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.07), new THREE.MeshStandardMaterial({ map: billTex, side: THREE.DoubleSide, roughness: 0.9 })); m.visible = false; stage.add(m); return m; });
  const dyn = prop((B) => { B.cyl(0.028, 0.24, flatPaint("#c8302a", 0.6), 0, 0.12, 0, [0, 0, 0], 12); B.cyl(0.0045, 0.08, M.cream, 0, 0.28, 0, [0, 0, 0], 5); });
  const match = prop((B) => { B.cyl(0.004, 0.08, M.cream, 0, 0.04, 0, [0, 0, 0], 5); B.ball(0.008, flatPaint("#c8302a", 0.6), 0, 0.085, 0); });
  const matchFlame = sprite("#ffb040", true, 0.95); matchFlame.scale.setScalar(0.06); stage.add(matchFlame);
  const spark = sprite("#ffd060", true, 1); spark.scale.setScalar(0.09); stage.add(spark);
  const sparkBits = Array.from({ length: 8 }, () => { const s = sprite("#ffe080", true, 1); s.scale.setScalar(0.02); stage.add(s); return s; });
  const flash = sprite("#ffe0a0", true, 1); stage.add(flash);
  const smoke = Array.from({ length: 4 }, () => { const p = puff("#d8ccc0", 0.6); stage.add(p); return p; });
  const streaks = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 4), M.gold); m.visible = false; stage.add(m); return m; });
  const chips = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.025, 0), M.rockIn); m.visible = false; stage.add(m); return m; });
  const chunk = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 0), M.rock); chunk.visible = false; stage.add(chunk);
  const blastDust = Array.from({ length: 22 }, () => { const p = puff("#c8a07a", 0.85); stage.add(p); return p; });
  const blastRocks = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.08, 0), M.rock); m.visible = false; stage.add(m); return m; });
  const motes = Array.from({ length: 40 }, () => { const s = sprite("#ffe0b0", true, 0.4); s.scale.setScalar(0.03); stage.add(s); return s; });
  const haze = Array.from({ length: 6 }, () => { const p = puff("#a88a70", 0.35); stage.add(p); return p; });
  const stars = Array.from({ length: 3 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, (g) => { g.fillStyle = "#ffe46a"; g.strokeStyle = "#2a1a10"; g.lineWidth = 6; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? 22 : 54; g.lineTo(64 + r * Math.cos(a), 64 + r * Math.sin(a)); } g.closePath(); g.fill(); g.stroke(); }), transparent: true, depthWrite: false })); s.scale.setScalar(0.12); s.frustumCulled = false; stage.add(s); return s; });

  const chars = new THREE.Group(); chars.scale.setScalar(S.D_SCALE); stage.add(chars);
  const up = new THREE.Vector3(0, 1, 0);
  const along = (o: THREE.Object3D, a: THREE.Vector3, dir: THREE.Vector3, roll = 0) => { o.visible = true; o.position.copy(a); o.quaternion.setFromUnitVectors(up, dir.clone().normalize()); if (roll) o.rotateY(roll); };
  const at = (o: THREE.Object3D, p: V3 | THREE.Vector3) => { o.visible = true; if (p instanceof THREE.Vector3) o.position.copy(p); else o.position.set(...p); };

  /** the camera is inside the tunnel */
  const inTunnel = (c: THREE.Vector3) => false && c.z < 0;
  return { L, chars, stage, load: async () => { await L.load(skyUrls(staticFile)); await texturesReady(); },
    /** boats first (people stand on them). Returns where a point of each boat lands in SET space (quay top = 0) */
    boats: (t: number) => { const out: Record<string, (p: V3) => V3> = {};
      for (const b of S.boats(t)) { const g = boats[b.id], f = sea.floatHull(b.p[0], b.p[1], b.yaw + Math.PI / 2, S.BOAT.L, S.BOAT.B, t + 3); g.visible = b.show; g.position.set(b.p[0], f.y - 0.02 - S.LIFT, b.p[1]); g.rotation.set(0.6 * f.rz, b.yaw, 0.6 * f.rx, "YXZ"); g.updateMatrixWorld(true);
        out[b.id] = (p) => { const v = V(p).applyMatrix4(g.matrixWorld); return [v.x, v.y - S.LIFT, v.z]; };
        if (b.id === "white") { const o = S.oar(b.row, b.row === 0); oar.visible = b.show; const inv = stage.matrixWorld.clone().invert(); span(oar, V(o.grip).applyMatrix4(g.matrixWorld).applyMatrix4(inv), V(o.blade).applyMatrix4(g.matrixWorld).applyMatrix4(inv)); } }
      return out; },
    update: (t: number, cam: THREE.PerspectiveCamera, held: Held[]) => {
      scene.userData.camera = cam; const md = S.mood(t), e = L.blend(md, md, 1); const inside = inTunnel(cam.position); L.light.fit(cam, inside ? 16 : 46, inside ? 8 : 14);
      const night = md === "dusk" ? 0.45 : 0; lampM.emissiveIntensity = 2.6 * night; houses.forEach(({ lit }) => (lit.emissiveIntensity = 1.6 * night)); INK.color.set("#1d1420").lerp(new THREE.Color("#141c40"), night);
      lanterns.forEach(({ l, g, i }) => { l.intensity = 4.5 * (1 + 0.06 * Math.sin(t * 9 + i)); g.rotation.z = 0.04 * Math.sin(t * 1.3 + i); });
      sea.foam = S.boats(t).filter((b) => b.show).map((b) => { const d = [-Math.sin(b.yaw), -Math.cos(b.yaw)], k = S.BOAT.L * 0.46; return { a: [b.p[0] - d[0] * k, b.p[1] - d[1] * k] as [number, number], b: [b.p[0] + d[0] * k, b.p[1] + d[1] * k] as [number, number], r: 0.5 }; });
      sea.foam.push({ a: [-83, S.QUAY - 0.1], b: [16, S.QUAY - 0.1], r: 0.25 }); sea.update(t + 3, cam, { ...e.sea, sun: e.sun, sunCol: e.sunCol });
      gulls.forEach((g, i) => { const a = t * (0.22 + 0.03 * i) + i * 1.3, r = 9 + 2.5 * i; g.position.set(-14 + i * 2 + r * Math.cos(a), 10.5 + 1.1 * i + Math.sin(t + i), -1 + r * 0.8 * Math.sin(a)); g.rotation.y = -a; const fl = 0.5 * Math.sin(t * 9 + i * 2) * Math.max(0, Math.sin(t * 0.9 + i)); g.children[0].rotation.z = -fl; g.children[1].rotation.z = fl; });
      // the end faces, specks, vein, rubble, the leftovers
      const after = t >= S.BLAST; oldFace.visible = !after; specks.visible = !after && S.specks(t) > 0.01; speckM.emissiveIntensity = 0.25 + 2.2 * S.specks(t); speckM.color.set("#ffd24a").multiplyScalar(0.5 + 0.5 * S.specks(t));
      glints.forEach((g, i) => { const k = S.specks(t); g.visible = specks.visible && t < 8.05; (g.material as THREE.SpriteMaterial).opacity = k * (0.3 + 0.7 * Math.max(0, Math.sin(t * 5 + i * 1.9))); g.scale.setScalar(0.05 + 0.12 * k); });
      vein.visible = rubble.visible = tape.visible = after; vein.children.forEach((c) => { if ((c as THREE.Sprite).isSprite) { (c as THREE.Sprite).material.opacity = 0.35 + 0.5 * Math.max(0, Math.sin(t * 4 + c.userData.ph)); } });
      oldPick.visible = after;
      // hand props
      for (const o of [gun, pick, pouch, paper, bill, jar, pan, lens, flake, brief, dyn, match]) o.visible = false;
      for (const o of [...nuggets, ...panFlakes, ...bigFlakes, ...cash, ...streaks, ...chips, ...blastRocks]) o.visible = false;
      matchFlame.visible = spark.visible = flash.visible = false; sparkBits.forEach((s) => (s.visible = false)); smoke.forEach((s) => (s.visible = false)); stars.forEach((s) => (s.visible = false));
      let dynTip: THREE.Vector3 | null = null;
      for (const w of held) {
        const R = V(w.handR), Lh = V(w.handL), fwd = new THREE.Vector3(Math.sin(w.yaw), 0, Math.cos(w.yaw)), right = new THREE.Vector3(-Math.cos(w.yaw), 0, Math.sin(w.yaw));
        for (const [kind, H, other] of [[w.holdR, R, Lh], [w.holdL, Lh, R]] as [Prop, THREE.Vector3, THREE.Vector3][]) {
          if (kind === "gunStand") { const b = new THREE.Vector3(H.x - 0.02, 0.05, H.z + 0.01); along(gun, b, H.clone().sub(b).add(new THREE.Vector3(0, 0.3, 0))); gun.scale.setScalar(1); }
          else if (kind === "gunAim") { const d = Lh.clone().sub(R).normalize(); along(gun, R.clone().addScaledVector(d, -0.36), d); }
          else if (kind === "gunShoulder") { const d = new THREE.Vector3(0, 1, 0).addScaledVector(fwd, -0.35).addScaledVector(right, -0.15); along(gun, H.clone().addScaledVector(d, -0.32), d); }
          else if (kind === "pick") { const d = R.distanceTo(Lh) > 0.08 ? R.clone().sub(Lh).normalize() : fwd.clone().add(new THREE.Vector3(0, 0.4, 0)).normalize(); along(pick, Lh.clone().addScaledVector(d, -0.12), d, 0); pick.lookAt; }
          else if (kind === "pouch") { at(pouch, H.clone().add(new THREE.Vector3(0, -0.04, 0))); pouch.rotation.set(0.5, w.yaw, 0.3); }
          else if (kind === "paper") { const m = R.clone().lerp(Lh, 0.5).addScaledVector(fwd, 0.05).add(new THREE.Vector3(0, 0.02, 0)); at(paper, m); paper.rotation.set(-0.08, w.yaw, 0); }
          else if (kind === "bill") { at(bill, H.clone().add(new THREE.Vector3(0, -0.02, 0))); bill.rotation.set(0, w.yaw, 0); }
          else if (kind === "pan") { const m = R.clone().lerp(Lh, 0.5).add(new THREE.Vector3(0, -0.015, 0)); at(pan, m); pan.rotation.set(0.03 * Math.sin(t * 6), 0, 0.03 * Math.cos(t * 6));
            if (t >= 35.0 && t < 39.0) panFlakes.forEach((f, i) => { const a = i * 2.4 + t * (3.2 + i * 0.07), r0 = 0.04 + 0.13 * ((i * 0.37) % 1), r = r0 * (1 - 0.75 * S.sm(36.5, 38.6, t)), y = 0.032 - 0.008 * S.sm(36.5, 38.6, t); f.visible = true; f.position.set(m.x + r * Math.cos(a), m.y + y, m.z + r * Math.sin(a)); f.scale.setScalar(1 + (i % 3) * 0.4); }); }
          else if (kind === "lens") { at(lens, H.clone().add(new THREE.Vector3(0, -0.16, 0))); lens.lookAt(cam.position.clone().setY(lens.position.y)); lens.rotateX(0); }
          else if (kind === "flake") { at(flake, H.clone().add(new THREE.Vector3(0, 0.015, 0))); flake.rotation.set(t < 42.6 ? 0.25 : 1.35, w.yaw, 0); flake.scale.setScalar(t < 42.6 ? 1 : 1.6);
            if (t >= 39.0 && t < 42.6) bigFlakes.forEach((f) => { const i = f.userData.i; f.visible = true; f.position.set(H.x - 0.03 + 0.016 * i, H.y + 0.004 + 0.002 * (i % 2), H.z + 0.01 * (i % 3) - 0.01); f.rotation.set(0.15 * i, i, 0.1); }); }
          else if (kind === "case") { at(brief, H); brief.rotation.set(0, w.yaw + Math.PI / 2, 0.08 * Math.sin(t * 9)); }
          else if (kind === "dyn") { const d = kind === w.holdL ? right.clone().multiplyScalar(-1).add(new THREE.Vector3(0, 0.25, 0)) : new THREE.Vector3(0, 1, 0).addScaledVector(fwd, 0.2); along(dyn, H.clone().addScaledVector(d.normalize(), -0.1), d); dynTip = H.clone().addScaledVector(d.normalize(), 0.22); }
          else if (kind === "match") { along(match, H, new THREE.Vector3(0, 1, 0).addScaledVector(right, 0.6)); matchFlame.visible = t >= 64.55; matchFlame.position.copy(H).addScaledVector(new THREE.Vector3(0, 1, 0).addScaledVector(right, 0.6).normalize(), 0.09); matchFlame.scale.setScalar(0.05 + 0.015 * Math.sin(t * 40)); }
          void other;
        }
      }
      // gold poured into the barrel (s01-s02)
      if (t >= 0.7 && t < 2.15) nuggets.forEach((n, i) => { const t0 = 0.75 + i * 0.22, k = (t - t0) / 0.3; if (k < 0 || k > 1) return; n.visible = true; n.position.set(PT.pour[0] + 0.01 * i % 0.02, PT.pour[1] - 0.06 - k * (PT.pour[1] - 1.02), PT.pour[2] - 0.02 * k); n.rotation.set(t * 7 + i, t * 5, 0); });
      // the shot: muzzle flash, smoke, gold streaks into the wall
      { const d = t - S.SHOT_AT; if (d >= 0 && d < 0.9 && t < 4.45) { const m = held.find((h) => h.holdR === "gunAim"); if (m) { const R = V(m.handR), Lh = V(m.handL), dir = Lh.clone().sub(R).normalize(), mz = R.clone().addScaledVector(dir, 0.95);
        flash.visible = d < 0.09; flash.position.copy(mz).addScaledVector(dir, 0.1); flash.scale.setScalar(0.9 * (1 - d / 0.09) + 0.3);
        smoke.forEach((s, i) => { s.visible = true; s.position.copy(mz).addScaledVector(dir, 0.15 + d * (0.6 + 0.2 * i)).add(new THREE.Vector3(0, d * 0.3, 0)); s.scale.setScalar(0.15 + d * 0.9); (s.material as THREE.SpriteMaterial).opacity = 0.55 * (1 - d / 0.9); });
        streaks.forEach((s, i) => { const k = d / 0.12; if (k > 1) return; const q = S.SPECKS[i * 4]; s.visible = true; s.position.copy(mz).lerp(new THREE.Vector3(q[0], q[1], S.TUN.end0 + 0.25), k); }); } } }
      // pickaxe strikes: chips fly from his working face (s08) and from the end wall (s15), a chunk drops
      { const swings = (t0: number, per: number, x: number, z: number, nx: number, nz: number) => { if (t < t0) return; const ph = ((t - t0) * per) % 1, k = (ph - 0.58) / 0.4; if (k < 0 || k > 1) return; chips.forEach((c, i) => { c.visible = true; const a = i * 2.1, sp = 0.6 + 0.4 * ((i * 0.37) % 1); c.position.set(x + nx * k * sp * 0.6 + Math.cos(a) * 0.3 * k, 1.05 + 1.2 * k * Math.sin(a * 0.7 + 1) * 0.5 - 2.5 * k * k, z + nz * k * sp * 0.6 + Math.sin(a) * 0.3 * k); c.rotation.set(t * 9 + i, t * 7, 0); }); };
        if (t >= 13.75 && t < 16.55) swings(13.75, 1.05, -2.98, 0.05, 0, 1);
        if (t >= 33.15 && t < 35.0) { swings(33.15 - 0.3 / 1.05 + 0.3, 1 / 0.42, 0.15, S.TUN.end0 + 0.15, 0, 1); const k = S.c01((t - 33.5) / 0.6); if (k > 0) { chunk.visible = true; chunk.position.set(0.2, Math.max(0.1, 1.05 - 3 * k * k), S.TUN.end0 + 0.25 + 0.15 * k); chunk.rotation.set(k * 5, k * 3, 0); } } }
      // the bump on the beam: stars around his head
      if (t >= 28.45 && t < 29.6) { const w = held.find((h) => h.id === "whit"); if (w) stars.forEach((s, i) => { s.visible = true; const a = (t - 28.45) * 7 + i * 2.09; s.position.set(w.head[0] + 0.28 * Math.cos(a), w.head[1] + 0.3 + 0.05 * Math.sin(a * 2), w.head[2] + 0.28 * Math.sin(a)); }); }
      // the cash flying behind the two (s24) and the case handover
      if (t >= 56.3 && t < 58.45) { const m = held.find((h) => h.id === "miner"); if (m) cash.forEach((c, i) => { const t0 = 56.4 + i * 0.12, k = t - t0; if (k < 0) return; c.visible = true; const p = V(m.handR), b = m.yaw + Math.PI; c.position.set(p.x + k * 1.8 * Math.sin(b) + 0.3 * Math.sin(i * 3 + k * 4), p.y + 0.4 + k * 1.1 - 0.9 * k * k, p.z + k * 1.8 * Math.cos(b) + 0.3 * Math.cos(i * 2 + k * 3)); c.rotation.set(t * 6 + i, t * 4 + i * 2, t * 3); }); }
      // the shop: the bill on the counter, the jar
      if (t >= 20.45 && t < 24.25) { at(jar, jarAt(t)); if (t >= 21.25) { at(bill, PT.billHand.map((v, i) => v + [0, -0.005, 0][i]) as V3); bill.rotation.set(0, Math.PI + 0.2, 0); } }
      // the lit fuse, in his hand and after the toss: in flight along the tunnel
      if (t >= 64.85 && t < S.BLAST) {
        let tip = dynTip as THREE.Vector3 | null;
        if (t >= 66.25 && t < 68.3) { const k = t - 66.25, p = k < 0.75 ? new THREE.Vector3(-0.2 + 0.4 * k, 1.25 + 1.6 * k - 4.9 * k * k, -2.15 - 5.0 * k) : new THREE.Vector3(0.1, 0.06, -5.9 - 2.5 * (1 - Math.exp(-(k - 0.75) * 2.2)));
          dyn.visible = true; dyn.position.copy(p); dyn.rotation.set(k * 14, k * 3, k < 0.75 ? 0 : Math.PI / 2); tip = p.clone().add(new THREE.Vector3(0, 0.15, 0).applyEuler(dyn.rotation)); }
        if (tip) { spark.visible = true; spark.position.copy(tip); spark.scale.setScalar(0.07 + 0.03 * Math.sin(t * 50)); sparkBits.forEach((s, i) => { s.visible = true; const a = t * 30 + i * 0.8, r = 0.03 + 0.05 * ((t * 7 + i * 0.3) % 1); s.position.set(tip!.x + r * Math.cos(a), tip!.y + r * Math.sin(a * 1.3) + 0.02, tip!.z + r * Math.sin(a)); }); }
      }
      // the blast out of the portal (s30), the dust inside afterwards (s31-s32)
      { const d = t - S.BLAST; blastDust.forEach((p, i) => { const a = i * 2.39996, k = d < 0 ? -1 : d; p.visible = k >= 0; if (!p.visible) return; const sp = 0.7 + 0.3 * ((i * 0.618) % 1), r = (1 - Math.exp(-k * 2.2)) * 7 * sp;
          p.position.set(Math.cos(a) * r * 0.75, 1.2 + Math.abs(Math.sin(a)) * r * 0.55 + k * 0.4, 0.8 + r * (0.7 + 0.3 * Math.cos(a * 1.7))); p.scale.setScalar(1.2 + r * 0.9); (p.material as THREE.SpriteMaterial).opacity = 0.9 * Math.min(1, k * 8) * (1 - S.sm(0.6, 1.45, k)) + 0.0; });
        if (d >= 0 && d < 1.4) { flash.visible = d < 0.12; flash.position.set(0, 1.3, 1.0); flash.scale.setScalar(6 * (1 - d / 0.12)); blastRocks.forEach((b, i) => { b.visible = true; const a = i * 2.1; b.position.set(Math.cos(a) * 4 * d, 1.0 + 6 * d * Math.abs(Math.sin(a)) - 9 * d * d, 0.5 + 8 * d * (0.6 + 0.4 * Math.cos(a))); b.rotation.set(d * 9 + i, d * 7, 0); }); } }
      const dusty = t >= 71.0 ? 1 - S.sm(71.0, 74.5, t) * 0.75 : 0;
      haze.forEach((p, i) => { p.visible = dusty > 0.02; p.position.set(-1 + i * 0.45, 0.6 + 0.35 * (i % 3) + 0.05 * Math.sin(t + i), S.TUN.end1 + 1.5 + 0.3 * Math.sin(i * 2)); p.scale.setScalar(2.2); (p.material as THREE.SpriteMaterial).opacity = 0.32 * dusty; });
      motes.forEach((s, i) => { s.visible = t >= 71.0; const a = i * 2.39996; s.position.set(Math.cos(a) * 1.4, 0.3 + ((i * 0.37 + t * 0.05) % 1) * 2.0, S.TUN.end0 - ((i * 0.618) % 1) * 3.0); (s.material as THREE.SpriteMaterial).opacity = (0.2 + 0.3 * Math.max(0, Math.sin(t * 2 + i))) * (0.4 + 0.6 * dusty); });
      // what the characters read: the light's own colour and ambient, plus the two nearest lanterns inside (the vein after the blast), the lamp at the shop
      const lamps: Lamp[] = [], DL = (p: V3, color: string, strength: number, reach: number): Lamp => ({ pos: [p[0] / S.D_SCALE, p[1] / S.D_SCALE, p[2] / S.D_SCALE], color, strength, reach: reach / S.D_SCALE });
      const cs = new THREE.Vector3(cam.position.x, cam.position.y - S.LIFT, cam.position.z);
      if (inside) { const near = [...S.LANTERNS].sort((a, b) => V(a).distanceTo(cs) - V(b).distanceTo(cs)).slice(0, 2); for (const p of near) lamps.push(DL([p[0], p[1] - 0.2, p[2]], "#ffb060", 0.7, 5)); if (after && cs.z < S.TUN.end0 + 1) lamps.push(DL([0.2, 1.3, S.TUN.end1 + 0.6], "#ffcc40", 0.9, 4.5)); }
      if (md === "dusk") lamps.push(DL([S.COUNTER.x - 1.2, 2.6, S.COUNTER.z + 0.6], "#ffcf8a", 0.6, 6));
      return { ...e, site: () => applySiteLight(chars, { color: e.character.color, ambient: e.character.ambient, lamps }) };
    } };
};
