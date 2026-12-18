// THE MINE: tunnel with timber sets, rails and lanterns; the cliff, portal and desert yard outside with the road, the cart, a shack,
// a water tower and cacti; the white car; the shop at x = 200; every hand prop and effect (shot, chips, pan swirl, dust, the blast, the vein).
import * as THREE from "three";
import { staticFile } from "remotion";
import { inkOutline, INK } from "../../kit/ink";
import { Builder } from "../../kit/builder";
import { texturesReady } from "../../kit/materials";
import { paintedWood, paintedStone, paintedMetal, flatPaint } from "../../kit/painted_wood";
import { applySiteLight, type Lamp } from "../../kit/character/paint";
import { mountLights, skyUrls, PRESETS, haloTex } from "../pink-house/lights";
import * as S from "./story";
import { PT, jarAt, seatAt, type Prop } from "./motion";
type V3 = S.V3;
const V = (p: V3) => new THREE.Vector3(...p);
export type Held = { id: string; yaw: number; handR: V3; handL: V3; holdR: Prop; holdL: Prop };

// ---------- the two new lights: inside the tunnel (lanterns) and inside the shop
const P0 = PRESETS as unknown as Record<string, typeof PRESETS.gold>;
P0.lamp = { ...PRESETS.gold, light: { sun: [-0.3, 0.9, 0.3], strength: 0.18, fill: 0.42, warm: "#ffc890", soft: 2.5 }, env: 0.06, bg: 0.0, fog: [3, 26], fogColor: "#24160e", shadow: "#20120a", satur: 0.2,
  skyCol: "#7a5a44", groundCol: "#3a2414", night: 1, character: { shadow: "#140a06", strength: 0.55, length: 0.9, color: "#ffd9a8", ambient: "#6a5866" }, painted: { top: "#1c120c", hor: "#1c120c", paint: 1, halo: 0 } };
P0.shop = { ...PRESETS.gold, light: { sun: [-0.6, 0.6, 0.5], strength: 1.1, fill: 0.9, warm: "#ffd8a0", soft: 2.0 }, env: 0.12, fog: [10, 60], fogColor: "#6a4a30", skyCol: "#c8a078", groundCol: "#6a4a30",
  character: { shadow: "#2a1608", strength: 0.5, length: 1.0, color: "#ffe2bc", ambient: "#9a8494" }, painted: { top: "#3a2a1c", hor: "#3a2a1c", paint: 1, halo: 0 } };
const MOOD: Record<S.Mood, string> = { day: "bright", gold: "gold", lamp: "lamp", shop: "shop" };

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
  gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1;
  const root = new THREE.Group(), L = mountLights(scene, gl); scene.add(root);
  const M = {
    rock: paintedStone({ base: "#8e6646", metres: 3, cracks: 20, seed: 4 }), rockIn: paintedStone({ base: "#7a5638", metres: 2.6, cracks: 24, seed: 8 }), cliff: paintedStone({ base: "#c98a56", metres: 7, cracks: 16, seed: 2 }),
    timber: paintedWood({ base: "#9a6a3e", width: 0.16, metres: 2 }), dark: paintedWood({ base: "#6a4630", width: 0.16, metres: 2 }), crate: paintedWood({ base: "#c8955a", width: 0.15, metres: 1.2, nails: true }),
    plank: paintedWood({ base: "#b07a48", width: 0.2, metres: 2.4 }), floorW: paintedWood({ base: "#8a5e3a", width: 0.22, metres: 3 }), iron: paintedMetal("#4a4e58"), steel: paintedMetal("#8a8e96", { rough: 0.35, metal: 0.6 }),
    dirt: flatPaint("#6e5036", 0.95), sand: flatPaint("#e0ae74", 0.95), road: flatPaint("#c48e5c", 0.95), red: flatPaint("#c8392e", 0.55), cactus: flatPaint("#4f8f4a", 0.8), cactusD: flatPaint("#3c7038", 0.8),
    white: flatPaint("#f4f1ea", 0.35), black: flatPaint("#24202a", 0.4), brass: new THREE.MeshStandardMaterial({ color: "#d8a83a", roughness: 0.3, metalness: 0.7 }), cream: flatPaint("#efe2c8", 0.7),
    gold: new THREE.MeshStandardMaterial({ color: "#ffd24a", emissive: new THREE.Color("#ffb020"), emissiveIntensity: 0.9, roughness: 0.25, metalness: 0.6 }),
    glass: new THREE.MeshStandardMaterial({ color: "#cfe6f0", roughness: 0.05, transparent: true, opacity: 0.35 }), leather: flatPaint("#6a3e22", 0.6), green: flatPaint("#3f8a4a", 0.6), tin: flatPaint("#b8bcc4", 0.4),
  };
  const set = new THREE.Group(); root.add(set);
  const outline = (g: THREE.Object3D, w = 0.014) => inkOutline(g, { width: w, min: 1.6, max: 5 });

  // ================================================================ the tunnel
  const { half, h: TH } = S.TUN, Z0 = -26, Z1 = 0.6;
  const arch = (th: number, z: number, out = 0): [number, number] => { const n = 0.13 * noise3(th * 3, z * 0.7, th * 1.7 + z * 0.3) + out; return [(half + n) * Math.cos(th), Math.max(0, (TH - 0.2 + n) * Math.sin(th)) + (th < 0.05 || th > Math.PI - 0.05 ? 0 : 0)]; };
  { const nz = Math.round((Z1 - Z0) / 0.2), nt = 40, pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= nz; i++) { const z = Z0 + (i * (Z1 - Z0)) / nz; for (let j = 0; j <= nt; j++) { const th = -0.06 + (j / nt) * (Math.PI + 0.12), [x, y] = arch(th, z); pos.push(x, Math.max(-0.05, y + (th < 0 || th > Math.PI ? -0.1 : 0)), z); uv.push(j / nt, z); } }
    for (let i = 0; i < nz; i++) for (let j = 0; j < nt; j++) { const a = i * (nt + 1) + j, b = a + nt + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = M.rockIn.clone(); m.side = THREE.DoubleSide; const w = new THREE.Mesh(g, m); w.receiveShadow = w.castShadow = true; set.add(w); }
  // floor, gravel, rails and sleepers (the rails run out of the mouth into the yard)
  { const B = new Builder(); B.box(half * 2 + 0.4, 0.1, Z1 - Z0, M.dirt, 0, -0.05, (Z0 + Z1) / 2, 0); const r = rnd(5);
    for (let i = 0; i < 260; i++) { const z = Z0 + r() * (Z1 - Z0), x = (r() - 0.5) * 3.3; if (Math.abs(x) < 0.55 && z < 10) continue; B.ball(0.03 + 0.07 * r() ** 2, r() < 0.5 ? M.rock : M.rockIn, x, 0.0, z, [1, 0.6, 1]); }
    for (let z = -21.4; z < 10.5; z += 0.55) B.box(0.95, 0.07, 0.16, M.dark, 0, 0.035, z, 0.01);
    for (const x of [-0.3, 0.3]) B.box(0.05, 0.07, 31.9, M.steel, x, 0.105, (-21.4 + 10.5) / 2, 0);
    const g = B.done(); outline(g, 0.01); set.add(g); }
  // timber sets every 2.4 m, the low first beam, lanterns
  { const B = new Builder();
    for (let z = -2.4; z > -21; z -= 2.4) { for (const s of [-1, 1]) B.box(0.18, 2.3, 0.18, M.timber, s * 1.42, 1.15, z, 0.02); B.box(3.2, 0.2, 0.22, M.timber, 0, 2.38, z, 0.02); for (const s of [-1, 1]) B.box(0.12, 0.5, 0.12, M.dark, s * 1.2, 2.1, z, 0.01, [0, 0, s * 0.7]); }
    for (const s of [-1, 1]) B.box(0.2, S.BEAM1.y, 0.2, M.timber, s * 1.42, S.BEAM1.y / 2, S.BEAM1.z, 0.02); B.box(3.3, 0.22, 0.24, M.dark, 0, S.BEAM1.y + 0.11, S.BEAM1.z, 0.02);
    // the tally marks of ten years on the post beside his working face
    const g = B.done(); outline(g); set.add(g); }
  const tally = plane(0.18, 0.9, canvasTex(128, 640, (g) => { g.fillStyle = "#9a6a3e"; g.fillRect(0, 0, 128, 640); g.strokeStyle = "#f4ead0"; g.lineWidth = 7; g.lineCap = "round"; for (let k = 0; k < 10; k++) { const y0 = 20 + k * 61; for (let q = 0; q < 4; q++) { g.beginPath(); g.moveTo(22 + q * 22, y0); g.lineTo(24 + q * 22, y0 + 44); g.stroke(); } g.beginPath(); g.moveTo(12, y0 + 38); g.lineTo(108, y0 + 8); g.stroke(); } }));
  tally.position.set(-1.32, 1.25, -9.5); tally.rotation.y = Math.PI / 2; set.add(tally);
  const lanternGeo = (() => { const B = new Builder(); B.cyl(0.085, 0.035, M.iron, 0, -0.3, 0); B.cyl(0.09, 0.07, M.iron, 0, -0.06, 0, [0, 0, 0], 12, 0.035); for (let k = 0; k < 4; k++) B.cyl(0.007, 0.21, M.iron, 0.07 * Math.cos(k * 1.571), -0.19, 0.07 * Math.sin(k * 1.571), [0, 0, 0], 6); B.put(new THREE.TorusGeometry(0.05, 0.008, 6, 14, Math.PI), M.iron, [0, 0.0, 0]); return B.done(false); })();
  const flameM = new THREE.MeshStandardMaterial({ color: "#ffd27a", emissive: new THREE.Color("#ff9a2a"), emissiveIntensity: 3.2 });
  const lanterns = S.LANTERNS.map((p, i) => { const g = lanternGeo.clone(); g.position.set(...p); const f = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.19, 12), flameM); f.position.y = -0.19;
    const l = new THREE.PointLight("#ffb060", 7, 8, 1.5); l.position.y = -0.2; const halo = sprite("#ffb060", true, 0.5); halo.scale.setScalar(0.9); halo.position.y = -0.19; g.add(f, l, halo); outline(g, 0.01); set.add(g); return { g, l, i }; });
  // the old end face (salted): stands until the blast; the new end with the vein behind it
  const face = (z: number, seed: number, mat: THREE.Material) => { const n = 40, pos: number[] = [], idx: number[] = []; pos.push(0, TH * 0.45, z + 0.05);
    for (let j = 0; j <= n; j++) { const th = (j / n) * Math.PI, [x, y] = arch(th, z, 0.06); pos.push(x, y, z); }
    for (let j = 0; j < n; j++) idx.push(0, j + 1, j + 2);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const t = g.toNonIndexed(); const sub = new THREE.BufferGeometry(); { // subdivide by sampling a grid inside the arch, displaced
      const P: number[] = [], I: number[] = [], NX = 34, NY = 30; for (let i = 0; i <= NY; i++) for (let j = 0; j <= NX; j++) { const u = j / NX, v = i / NY, x = (u - 0.5) * 2 * (half + 0.2), y = v * (TH + 0.1); P.push(x, y, z + 0.16 * noise3(x * 2 + seed, y * 2, seed) + 0.06 * Math.sin(x * 9 + y * 7 + seed)); }
      for (let i = 0; i < NY; i++) for (let j = 0; j < NX; j++) { const a = i * (NX + 1) + j, b = a + NX + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
      sub.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); sub.setIndex(I); sub.computeVertexNormals(); }
    t.dispose(); const m = new THREE.Mesh(sub, mat); m.receiveShadow = m.castShadow = true; return m; };
  const faceM = M.rock.clone(); faceM.side = THREE.DoubleSide; faceM.onBeforeCompile = M.rock.onBeforeCompile; faceM.customProgramCacheKey = M.rock.customProgramCacheKey;
  const oldFace = face(S.TUN.end0, 1, faceM); set.add(oldFace);
  const newFace = face(S.TUN.end1, 5, faceM); set.add(newFace);
  // the salted specks on the old face
  const speckM = new THREE.MeshStandardMaterial({ color: "#ffd24a", emissive: new THREE.Color("#ffb020"), emissiveIntensity: 1, roughness: 0.2, metalness: 0.7 });
  const specks = new THREE.Group(); for (const [x, y, s] of S.SPECKS) { const m = new THREE.Mesh(new THREE.CircleGeometry(s, 7), speckM); m.position.set(x, y, S.TUN.end0 + 0.2 + 0.16 * noise3(x * 2 + 1, y * 2, 1) + 0.06 * Math.sin(x * 9 + y * 7 + 1) + 0.03); m.rotation.z = x * 7; specks.add(m); } set.add(specks);
  const glints = Array.from({ length: 10 }, (_, i) => { const s = sprite("#fff0b0", true, 0.9); const q = S.SPECKS[i * 4]; s.position.set(q[0], q[1], S.TUN.end0 + 0.35); s.scale.setScalar(0.12); set.add(s); return s; });
  // the vein: thick as an arm, it snakes across the new face and into the right wall
  const veinCurve = new THREE.CatmullRomCurve3([[-1.7, 0.55, -25.0], [-1.1, 0.8, -25.05], [-0.4, 1.25, -24.98], [0.25, 1.1, -25.02], [0.8, 1.55, -24.95], [1.45, 1.7, -24.6], [1.75, 1.9, -23.9]].map((p) => V(p as V3)));
  const vein = new THREE.Group(); { const m = M.gold.clone(); m.color.set("#f0b428"); m.emissive.set("#c87808"); m.emissiveIntensity = 0.9; const tb = new THREE.Mesh(new THREE.TubeGeometry(veinCurve, 120, 0.1, 14, false), m); vein.add(tb);
    const r = rnd(3); for (let i = 0; i < 9; i++) { const u = 0.05 + 0.9 * r(), p = veinCurve.getPoint(u), q = p.clone().add(new THREE.Vector3((r() - 0.5) * 0.5, (r() - 0.4) * 0.6, 0.02)); vein.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p, p.clone().lerp(q, 0.5).add(new THREE.Vector3(0, 0.05, 0)), q]), 20, 0.03 + 0.02 * r(), 8), m)); }
    for (let i = 0; i < 14; i++) { const s = sprite("#fff3c0", true, 0.8); const p = veinCurve.getPoint(i / 13); s.position.copy(p).add(new THREE.Vector3(0, 0, 0.12)); s.scale.setScalar(0.18); s.userData.ph = i * 1.7; vein.add(s); }
    const vl = new THREE.PointLight("#ffc040", 4, 5, 1.6); vl.position.set(0.2, 1.3, -24.4); vein.add(vl); } set.add(vein);
  // the rubble the blast leaves
  const rubble = (() => { const B = new Builder(), r = rnd(11); for (let i = 0; i < 70; i++) { const z = -24.9 + r() * 3.4, x = (r() - 0.5) * 3.0; B.put(new THREE.IcosahedronGeometry(0.06 + 0.16 * r() ** 2, 0), r() < 0.5 ? M.rock : M.rockIn, [x, 0.04, z], [r() * 3, r() * 3, 0], [1, 0.7, 1]); } const g = B.done(); outline(g, 0.01); return g; })(); set.add(rubble);
  // the old working face's leftovers: his pickaxe, the chalk X; after the blast a tape measure and "10 FT"
  const pickGeo = () => { const B = new Builder(); B.cyl(0.024, 0.9, M.timber, 0, 0, 0, [0, 0, 0], 8); B.put(new THREE.ConeGeometry(0.035, 0.36, 8).rotateZ(-Math.PI / 2), M.iron, [0.18, 0.43, 0]); B.put(new THREE.ConeGeometry(0.035, 0.36, 8).rotateZ(Math.PI / 2), M.iron, [-0.18, 0.43, 0]); B.box(0.08, 0.07, 0.07, M.iron, 0, 0.43, 0, 0.01); const g = B.done(); outline(g, 0.01); return g; };
  const oldPick = pickGeo(); oldPick.position.set(0.55, 0.06, -21.85); oldPick.rotation.set(Math.PI / 2, 0, 0.4); set.add(oldPick);
  const tape = (() => { const g = new THREE.Group(), len = S.TUN.end0 - S.TUN.end1 - 0.15; const t = canvasTex(1024, 32, (c) => { c.fillStyle = "#f4cc2a"; c.fillRect(0, 0, 1024, 32); c.fillStyle = "#2a2010"; for (let i = 0; i <= 120; i++) { const x = (i / 120) * 1024; c.fillRect(x, 0, 2, i % 12 === 0 ? 22 : 10); } c.font = "bold 16px Arial"; for (let f = 0; f <= 10; f++) c.fillText(String(f), (f / 10) * 1000 + 4, 30); });
    const b = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.06), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 })); b.rotation.set(-Math.PI / 2, 0, Math.PI / 2); b.position.set(0.62, 0.015, (S.TUN.end0 + S.TUN.end1) / 2); g.add(b);
    const cs = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 18), flatPaint("#d83a2a", 0.4)); cs.rotation.x = 0; cs.position.set(0.62, 0.04, S.TUN.end0 + 0.1); g.add(cs);
    const chalk = plane(1.0, 0.5, canvasTex(512, 256, (c) => { c.clearRect(0, 0, 512, 256); c.fillStyle = "rgba(250,245,230,0.92)"; c.font = `150px ${FONT}`; c.textAlign = "center"; c.fillText("10 FT", 256, 170); c.strokeStyle = "rgba(250,245,230,0.9)"; c.lineWidth = 12; c.beginPath(); c.moveTo(60, 220); c.lineTo(452, 220); c.lineTo(420, 200); c.moveTo(452, 220); c.lineTo(420, 240); c.stroke(); }));
    (chalk.material as THREE.MeshStandardMaterial).transparent = true; chalk.position.set(1.62, 1.35, -23.55); chalk.rotation.y = -Math.PI / 2; g.add(chalk); return g; })(); set.add(tape);
  // the buddy's camp: crate stool, a CANDLES crate with the coffee pot and a tin mug, shovels and a barrel; the panning tub at the face
  { const B = new Builder(); B.box(0.42, 0.42, 0.42, M.crate, S.BEAM1.z * 0 + 1.2, 0.21, -17.0, 0.02); B.box(0.6, 0.5, 0.5, M.crate, 1.35, 0.25, -15.95, 0.02);
    B.cyl(0.09, 0.2, M.iron, 1.25, 0.6, -15.9, [0, 0, 0], 12, 0.06); B.put(new THREE.TorusGeometry(0.06, 0.012, 6, 12), M.iron, [1.35, 0.62, -15.9], [0, 0, Math.PI / 2]); B.cyl(0.012, 0.12, M.iron, 1.15, 0.66, -15.9, [0, 0, 0.9], 6);
    B.cyl(0.38, 0.95, M.dark, 1.3, 0.48, -12.6, [0, 0, 0], 18, 0.34); B.cyl(0.4, 0.05, M.iron, 1.3, 0.8, -12.6, [0, 0, 0], 18); B.cyl(0.4, 0.05, M.iron, 1.3, 0.2, -12.6, [0, 0, 0], 18);
    for (const [z, a] of [[-13.6, 0.18], [-13.9, -0.12]] as [number, number][]) { B.cyl(0.02, 1.2, M.timber, -1.45, 0.62, z, [a, 0, 0.18], 6); B.box(0.24, 0.3, 0.03, M.iron, -1.53, 0.08, z, 0.01, [0, 0, 0.18]); }
    B.cyl(0.42, 0.34, M.dark, 0.82, 0.17, -20.6, [0, 0, 0], 20, 0.36); B.cyl(0.37, 0.02, flatPaint("#5a6e78", 0.1), 0.82, 0.32, -20.6, [0, 0, 0], 20);
    const g = B.done(); outline(g); set.add(g);
    const cand = plane(0.5, 0.2, sign([["CANDLES", 0.5, "#2a1a10"]], "#d8a868", 512, 200)); cand.position.set(1.35, 0.28, -15.69); cand.rotation.y = 0; set.add(cand); }

  // ================================================================ outside: cliff, portal, yard, road, cart, shack, water tower, cacti, far mesas
  { const g = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), M.sand); g.rotation.x = -Math.PI / 2; g.position.set(0, -0.02, 250); g.receiveShadow = true; set.add(g); }
  const cliffWall = (x0: number, x1: number, y0: number, y1: number, seed: number) => { const nx = Math.max(4, Math.round((x1 - x0) * 3)), ny = Math.max(4, Math.round((y1 - y0) * 3)), g = new THREE.PlaneGeometry(x1 - x0, y1 - y0, nx, ny), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (x0 + x1) / 2, y = p.getY(i) + (y0 + y1) / 2, edge = Math.min(1, Math.abs(x) - half < 0.4 && y < TH + 0.3 ? 0 : 1); p.setXYZ(i, x, y, 0.6 * edge * noise3(x * 0.35 + seed, y * 0.4, seed) + 0.25 * edge * Math.sin(x * 1.3 + y * 0.8 + seed) + (y > 6 ? -0.08 * (y - 6) : 0)); }
    g.computeVertexNormals(); const m = new THREE.Mesh(g, M.cliff); m.castShadow = m.receiveShadow = true; set.add(m); };
  cliffWall(-40, -half - 0.05, 0, 16, 1); cliffWall(half + 0.05, 40, 0, 16, 2); cliffWall(-half - 0.2, half + 0.2, TH - 0.05, 16, 3);
  { const B = new Builder(), r = rnd(21); for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * 50, z = 0.8 + r() * 3.5; if (Math.abs(x) < 3.4) continue; const s = 0.3 + 1.6 * r() ** 2; B.put(new THREE.IcosahedronGeometry(s, 1), M.cliff, [x, s * 0.35, z], [r(), r(), r()], [1, 0.7, 1]); }
    for (let i = 0; i < 9; i++) { const x = (r() - 0.5) * 160, z = 70 + r() * 90, w = 14 + 26 * r(), hh = 8 + 16 * r(); B.box(w, hh, w * 0.6, M.cliff, x, hh / 2 - 0.5, z, 0.6); }
    const g = B.done(); outline(g, 0.012); set.add(g); }
  // the portal and its sign
  { const B = new Builder(); for (const s of [-1, 1]) B.box(0.26, TH + 0.1, 0.26, M.timber, s * 1.62, (TH + 0.1) / 2, 0.35, 0.03); B.box(3.9, 0.3, 0.32, M.timber, 0, TH + 0.2, 0.35, 0.03);
    for (const s of [-1, 1]) B.box(0.1, 0.6, 0.1, M.dark, s * 1.35, TH - 0.18, 0.4, 0.01, [0, 0, s * 0.75]); const g = B.done(); outline(g); set.add(g);
    const sg = plane(3.3, 0.85, sign([["LAST CHANCE MINE", 0.45, "#2a1408"], ["EST. 1899", 0.83, "#5a2a10"]], "#e8c088")); sg.position.set(0, TH + 0.85, 0.52); set.add(sg);
    const bk = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1.0, 0.08), M.dark); bk.position.set(0, TH + 0.85, 0.46); set.add(bk); outline(bk); }
  // the road from the hills to the yard
  { const pts = [[60, 62], [30, 34], [15.5, 19.5], [8.6, 12.2], [5.0, 8.6], [2.2, 5.6]].map(([x, z]) => new THREE.Vector3(x, 0, z)), c = new THREE.CatmullRomCurve3(pts), n = 90, pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= n; i++) { const p = c.getPoint(i / n), t = c.getTangent(i / n), s = new THREE.Vector3(-t.z, 0, t.x).normalize(), w = 1.7 + (i / n > 0.92 ? 1.2 : 0); for (const k of [-1, 1]) pos.push(p.x + s.x * w * k, 0.012, p.z + s.z * w * k); }
    for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, M.road); m.material.side = THREE.DoubleSide; m.receiveShadow = true; set.add(m);
    const B = new Builder(); for (let i = 3; i < n - 6; i += 5) { const p = c.getPoint(i / n), t = c.getTangent(i / n), s = new THREE.Vector3(-t.z, 0, t.x).normalize(); B.box(0.12, 1.0, 0.12, M.dark, p.x + s.x * 2.6, 0.5, p.z + s.z * 2.6, 0.01); }
    const g2 = B.done(); outline(g2); set.add(g2); }
  // the ore cart on the rails, the shack with its porch, the water tower, crates and barrels, cacti
  { const B = new Builder();
    B.at([0, 0, 7.0], [0, 0, 0], 1, () => { B.box(1.0, 0.62, 1.3, M.red, 0, 0.62, 0, 0.04); B.box(1.12, 0.08, 1.42, M.iron, 0, 0.95, 0, 0.02); for (const x of [-0.3, 0.3]) for (const z of [-0.42, 0.42]) B.cyl(0.17, 0.08, M.iron, x, 0.2, z, [0, 0, Math.PI / 2], 14); B.box(0.9, 0.08, 1.1, M.iron, 0, 0.3, 0, 0.01); });
    B.at([-8.2, 0, 4.8], [0, 0.35, 0], 1, () => { B.box(3.4, 2.6, 3.0, M.plank, 0, 1.3, 0, 0.03); B.box(3.9, 0.12, 3.8, M.dark, 0, 2.75, 0.2, 0.02, [0.12, 0, 0]); B.box(0.95, 1.9, 0.08, M.dark, 0.4, 0.95, 1.53, 0.01); B.box(0.8, 0.6, 0.06, flatPaint("#2a3a4a", 0.2), -0.95, 1.5, 1.53, 0); B.box(0.96, 0.76, 0.05, M.timber, -0.95, 1.5, 1.51, 0.01);
      B.box(3.6, 0.12, 1.3, M.floorW, 0, 0.3, 2.2, 0.01); for (const x of [-1.6, 1.6]) B.box(0.12, 2.3, 0.12, M.timber, x, 1.3, 2.8, 0.01); B.box(3.7, 0.1, 1.5, M.dark, 0, 2.45, 2.2, 0.01, [0.2, 0, 0]);
      B.cyl(0.3, 0.8, M.dark, 1.3, 0.75, 2.4, [0, 0, 0], 14, 0.27); B.box(0.5, 0.5, 0.5, M.crate, -1.2, 0.6, 2.4, 0.02); });
    B.at([8.4, 0, 3.4], [0, 0, 0], 1, () => { for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.box(0.18, 4.6, 0.18, M.timber, x, 2.3, z, 0.02, [z * 0.05, 0, -x * 0.05]); B.box(2.6, 0.15, 2.6, M.dark, 0, 4.6, 0, 0.02); B.cyl(1.25, 1.8, M.plank, 0, 5.6, 0, [0, 0, 0], 20); B.cyl(1.38, 0.6, M.dark, 0, 6.8, 0, [0, 0, 0], 20, 0.15); for (const y of [4.9, 6.2]) B.cyl(1.27, 0.06, M.iron, 0, y, 0, [0, 0, 0], 20); });
    for (const [x, z, s] of [[2.6, 1.6, 0.5], [3.2, 1.9, 0.42], [-2.6, 1.4, 0.55]] as V3[]) B.box(s, s, s, M.crate, x, s / 2, z, 0.02, [0, x, 0]);
    B.cyl(0.3, 0.85, M.dark, -3.2, 0.42, 2.1, [0, 0, 0], 14, 0.27);
    const cacti: V3[] = [[-12, 0, 11], [14, 0, 17], [-17, 0, 24], [21, 0, 9], [-5, 0, 21], [11, 0, 28], [-26, 0, 14], [28, 0, 22], [5, 0, 34]];
    cacti.forEach(([x, , z], i) => { const hh = 2.6 + (i % 3) * 0.8; B.cyl(0.26, hh, M.cactus, x, hh / 2, z, [0, 0, 0], 12, 0.22); B.ball(0.22, M.cactus, x, hh, z); for (const s of [-1, 1]) { const y = hh * (0.45 + 0.1 * s); B.cyl(0.16, 0.5, M.cactusD, x + s * 0.4, y, z, [0, 0, Math.PI / 2], 10); B.cyl(0.16, 0.8, M.cactus, x + s * 0.62, y + 0.38, z, [0, 0, 0], 10); B.ball(0.16, M.cactus, x + s * 0.62, y + 0.78, z); } });
    const g = B.done(); outline(g); set.add(g);
    const nel = plane(0.8, 0.26, sign([["BETSY", 0.5, "#f4ead0"]], "#a82a22", 512, 160, "#f4ead0")); nel.position.set(0, 0.68, 7.66); set.add(nel);
    const arrow = plane(1.5, 0.4, sign([["MINE  ►", 0.5, "#2a1408"]], "#e0b47c", 640, 170)); arrow.position.set(9.4, 1.35, 14.6); arrow.rotation.y = -0.75; set.add(arrow);
    const ap = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.6, 0.12), M.dark); ap.position.set(9.4, 0.8, 14.55); set.add(ap); outline(ap); }

  // ================================================================ the white car
  const car = new THREE.Group(); const wheels: THREE.Object3D[] = []; let steer: THREE.Vector3[] = [];
  { const B = new Builder();
    B.box(1.62, 0.34, 3.5, M.white, 0, 0.6, -0.15, 0.06); B.box(1.15, 0.42, 1.2, M.white, 0, 0.95, 1.05, 0.08); B.box(1.3, 0.5, 0.12, M.brass, 0, 0.98, 1.68, 0.03);
    for (let k = 0; k < 6; k++) B.box(0.05, 0.42, 0.03, M.black, -0.4 + k * 0.16, 0.98, 1.75, 0);
    for (const s of [-1, 1]) { B.cyl(0.11, 0.16, M.brass, s * 0.62, 1.05, 1.72, [Math.PI / 2, 0, 0], 14); B.cyl(0.08, 0.02, flatPaint("#fff6d0", 0.1), s * 0.62, 1.05, 1.81, [Math.PI / 2, 0, 0], 14); }
    for (const z of [1.15, -1.2]) for (const s of [-1, 1]) B.put(new THREE.TorusGeometry(0.5, 0.11, 8, 18, Math.PI), M.white, [s * 0.86, 0.42, z], [0, Math.PI / 2, 0], [1, 1, 1.4]);
    for (const s of [-1, 1]) B.box(0.26, 0.05, 1.5, M.black, s * 0.92, 0.3, 0.0, 0.01);
    B.box(1.5, 0.2, 0.75, flatPaint("#8a2a2a", 0.6), 0, 0.68, 0.05, 0.05); B.box(1.5, 0.6, 0.14, flatPaint("#8a2a2a", 0.6), 0, 0.95, -0.35, 0.05);
    B.box(1.5, 0.2, 0.8, flatPaint("#8a2a2a", 0.6), 0, 0.68, -0.95, 0.05); B.box(1.55, 0.75, 0.14, M.white, 0, 1.02, -1.45, 0.05);
    B.box(1.45, 0.04, 0.04, M.brass, 0, 1.58, 0.62, 0); for (const s of [-1, 1]) B.box(0.04, 0.45, 0.04, M.brass, s * 0.72, 1.36, 0.62, 0); B.box(1.4, 0.4, 0.02, M.glass, 0, 1.36, 0.62, 0);
    B.cyl(0.02, 0.4, M.black, -0.32, 0.88, 0.5, [0.6, 0, 0], 6); B.put(new THREE.TorusGeometry(0.15, 0.02, 6, 18), M.black, [-0.32, 1.03, 0.4], [0.6 - Math.PI / 2, 0, 0]);
    B.cyl(0.36, 0.14, M.black, 0, 0.62, -1.75, [Math.PI / 2, 0, 0], 16);
    const g = B.done(); outline(g); car.add(g);
    for (const z of [1.15, -1.2]) for (const s of [-1, 1]) { const w = new THREE.Group(), q = new Builder(); q.cyl(0.38, 0.14, M.black, 0, 0, 0, [0, 0, Math.PI / 2], 20); q.cyl(0.25, 0.15, M.white, 0, 0, 0, [0, 0, Math.PI / 2], 20); q.cyl(0.1, 0.16, M.brass, 0, 0, 0, [0, 0, Math.PI / 2], 12); for (let k = 0; k < 8; k++) q.box(0.03, 0.46, 0.03, M.cream, 0, 0, 0, 0, [k * 0.393, 0, 0]);
      const wg = q.done(); outline(wg, 0.01); w.add(wg); w.position.set(s * 0.82, 0.38, z); car.add(w); wheels.push(w); }
    steer = [new THREE.Vector3(-0.46, 1.03, 0.43), new THREE.Vector3(-0.18, 1.03, 0.43)];
    set.add(car); }
  const carDust = Array.from({ length: 8 }, () => { const p = puff("#e2c09a", 0.55); set.add(p); return p; });

  // ================================================================ the shop at x = 200
  { const X = S.SHOP.x, B = new Builder(); B.box(7, 0.1, 7, M.floorW, X, -0.05, 0, 0); B.box(7, 3.4, 0.15, M.plank, X, 1.7, -2.6, 0); for (const s of [-1, 1]) B.box(0.15, 3.4, 7, M.plank, X + s * 3.4, 1.7, 0, 0);
    for (const y of [1.25, 1.85, 2.45]) { B.box(4.6, 0.06, 0.4, M.dark, X, y, -2.35, 0.01); for (let k = 0; k < 11; k++) { const x = X - 2.1 + k * 0.42, c = ["#c8392e", "#3f8a4a", "#2f6ab0", "#e8b030", "#efe2c8"][(k + Math.round(y * 3)) % 5]; if ((k + Math.round(y * 7)) % 4 === 0) B.box(0.26, 0.3, 0.22, flatPaint(c, 0.6), x, y + 0.18, -2.35, 0.02); else B.cyl(0.09, 0.26, flatPaint(c, 0.5), x, y + 0.16, -2.35, [0, 0, 0], 12); } }
    B.box(3.3, 0.06, 0.7, M.timber, X, 1.0, 0.2, 0.02); B.box(3.2, 0.95, 0.6, M.plank, X, 0.48, 0.2, 0.02); for (let k = 0; k < 6; k++) B.box(0.06, 0.8, 0.04, M.dark, X - 1.4 + k * 0.56, 0.48, 0.51, 0);
    B.at([X - 1.0, 1.03, 0.15], [0, 0, 0], 1, () => { B.cyl(0.12, 0.03, M.brass, 0, 0.01, 0, [0, 0, 0], 16); B.cyl(0.02, 0.38, M.brass, 0, 0.2, 0, [0, 0, 0], 8); B.box(0.46, 0.02, 0.02, M.brass, 0, 0.38, 0, 0); for (const s of [-1, 1]) { B.cyl(0.08, 0.02, M.brass, s * 0.22, 0.22, 0, [0, 0, 0], 14); } });
    B.at([X + 1.15, 1.03, 0.05], [0, 0, 0], 1, () => { B.cyl(0.06, 0.03, M.iron, 0, 0.02, 0); B.cyl(0.07, 0.18, M.glass, 0, 0.14, 0, [0, 0, 0], 12, 0.05); });
    B.box(1.1, 0.9, 0.06, flatPaint("#bfe0f0", 0.1), X + 3.31, 1.8, 1.0, 0); B.box(1.2, 1.0, 0.04, M.timber, X + 3.29, 1.8, 1.0, 0, [0, Math.PI / 2, 0]);
    const g = B.done(); outline(g); set.add(g);
    const sg = plane(2.4, 0.5, sign([["ASSAY & GOODS", 0.5, "#2a1408"]], "#e8c088", 1024, 210)); sg.position.set(X, 2.95, -2.5); set.add(sg);
    const lamp = new THREE.PointLight("#ffcf8a", 6, 9, 1.4); lamp.position.set(X + 0.3, 2.6, 0.6); set.add(lamp); }

  // ================================================================ hand props and effects (placed every frame)
  const prop = (fn: (B: Builder) => void, ink = true) => { const B = new Builder(); fn(B); const g = B.done(); if (ink) outline(g, 0.01); const o = new THREE.Group(); o.add(g); root.add(o); o.visible = false; return o; };
  // along +Y from the origin: the long props point their tip along local +Y
  const gun = prop((B) => { B.cyl(0.022, 0.62, M.iron, -0.018, 0.62, 0, [0, 0, 0], 10); B.cyl(0.022, 0.62, M.iron, 0.018, 0.62, 0, [0, 0, 0], 10); B.box(0.06, 0.34, 0.07, M.timber, 0, 0.42, -0.01, 0.01); B.box(0.07, 0.32, 0.1, M.timber, 0, 0.12, -0.02, 0.02, [0.18, 0, 0]); B.box(0.05, 0.08, 0.06, M.iron, 0, 0.3, 0.03, 0.01); });
  const pick = prop((B) => { B.cyl(0.022, 0.85, M.timber, 0, 0.42, 0, [0, 0, 0], 8); B.put(new THREE.ConeGeometry(0.032, 0.34, 8).rotateZ(-Math.PI / 2), M.iron, [0.17, 0.85, 0]); B.put(new THREE.ConeGeometry(0.032, 0.34, 8).rotateZ(Math.PI / 2), M.iron, [-0.17, 0.85, 0]); B.box(0.08, 0.07, 0.07, M.iron, 0, 0.85, 0, 0.01); });
  const pouch = prop((B) => { B.ball(0.07, M.leather, 0, 0, 0, [1, 1.1, 1]); B.cyl(0.03, 0.05, M.leather, 0, 0.08, 0, [0, 0, 0], 8); B.ball(0.035, M.gold, 0, -0.06, 0.03); });
  const nuggets = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.022, 0), M.gold); m.visible = false; root.add(m); return m; });
  const paperTex = canvasTex(768, 540, (g) => { g.fillStyle = "#f2ead6"; g.fillRect(0, 0, 768, 540); g.fillStyle = "#2a2420"; g.textAlign = "center"; g.font = `bold 62px Georgia, serif`; g.fillText("THE DUSTY GAZETTE", 384, 72); g.fillRect(30, 92, 708, 5); g.fillRect(30, 102, 708, 2);
    g.font = `bold 66px ${FONT}`; g.fillText("RICH MAN COMING", 384, 190); g.fillText("TO BUY A MINE!", 384, 262); g.font = "italic 30px Georgia, serif"; g.fillText("Arrives tomorrow morning, cash in hand", 384, 312);
    for (let k = 0; k < 6; k++) { g.fillStyle = "#8a8278"; for (let c = 0; c < 3; c++) g.fillRect(40 + c * 240, 345 + k * 30, 210, 8); } g.fillStyle = "#c9bfa8"; g.fillRect(560, 340, 170, 170); });
  const paper = (() => { const o = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.44), new THREE.MeshStandardMaterial({ map: paperTex, roughness: 0.9, side: THREE.DoubleSide })); m.position.y = 0.0; o.add(m); o.visible = false; root.add(o); return o; })();
  const billTex = canvasTex(512, 220, (g) => { g.fillStyle = "#cfe0bc"; g.fillRect(0, 0, 512, 220); g.strokeStyle = "#3e6a3e"; g.lineWidth = 10; g.strokeRect(10, 10, 492, 200); g.fillStyle = "#3e6a3e"; g.font = `bold 72px ${FONT}`; g.fillText("100", 26, 88); g.fillText("100", 360, 196); g.beginPath(); g.ellipse(256, 110, 56, 70, 0, 0, 7); g.fill(); g.fillStyle = "#cfe0bc"; g.beginPath(); g.ellipse(256, 100, 26, 30, 0, 0, 7); g.fill(); });
  const bill = (() => { const o = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.086), new THREE.MeshStandardMaterial({ map: billTex, roughness: 0.9, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; o.add(m); o.visible = false; root.add(o); return o; })();
  const jar = prop((B) => { B.cyl(0.055, 0.14, M.glass, 0, 0.07, 0, [0, 0, 0], 14); B.cyl(0.048, 0.07, M.gold, 0, 0.04, 0, [0, 0, 0], 14); B.cyl(0.058, 0.025, M.iron, 0, 0.15, 0, [0, 0, 0], 14); }, false);
  const pan = prop((B) => { B.put(new THREE.CylinderGeometry(0.2, 0.12, 0.05, 24, 1, true), M.iron, [0, 0.025, 0]); B.cyl(0.12, 0.01, M.iron, 0, 0.0, 0, [0, 0, 0], 20); B.cyl(0.185, 0.005, flatPaint("#6a7a80", 0.05), 0, 0.03, 0, [0, 0, 0], 24); });
  const panFlakes = Array.from({ length: 22 }, () => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.008, 6), M.gold); m.rotation.x = -Math.PI / 2; m.visible = false; root.add(m); return m; });
  const lens = prop((B) => { B.put(new THREE.TorusGeometry(0.07, 0.009, 8, 28), M.brass, [0, 0.16, 0]); B.cyl(0.013, 0.14, M.dark, 0, 0.04, 0, [0, 0, 0], 8); });
  const lensGlass = new THREE.Mesh(new THREE.CircleGeometry(0.068, 28), new THREE.MeshStandardMaterial({ color: "#dff2ff", roughness: 0.02, transparent: true, opacity: 0.18 })); lensGlass.position.y = 0.16; lens.add(lensGlass);
  const flake = (() => { const o = new THREE.Group(), m = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.0025, 9), M.gold); o.add(m); o.visible = false; root.add(o); return o; })();
  const bigFlakes = Array.from({ length: 5 }, (_, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.0018, 9), M.gold); m.visible = false; m.userData.i = i; root.add(m); return m; });
  const brief = prop((B) => { B.box(0.42, 0.3, 0.1, M.leather, 0, -0.2, 0, 0.02); B.box(0.12, 0.02, 0.02, M.brass, 0, -0.04, 0, 0); for (const s of [-1, 1]) B.box(0.03, 0.05, 0.03, M.brass, s * 0.06, -0.06, 0, 0); });
  const cash = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.07), new THREE.MeshStandardMaterial({ map: billTex, side: THREE.DoubleSide, roughness: 0.9 })); m.visible = false; root.add(m); return m; });
  const dyn = prop((B) => { B.cyl(0.028, 0.24, flatPaint("#c8302a", 0.6), 0, 0.12, 0, [0, 0, 0], 12); B.cyl(0.0045, 0.08, M.cream, 0, 0.28, 0, [0, 0, 0], 5); });
  const match = prop((B) => { B.cyl(0.004, 0.08, M.cream, 0, 0.04, 0, [0, 0, 0], 5); B.ball(0.008, flatPaint("#c8302a", 0.6), 0, 0.085, 0); });
  const matchFlame = sprite("#ffb040", true, 0.95); matchFlame.scale.setScalar(0.06); root.add(matchFlame);
  const spark = sprite("#ffd060", true, 1); spark.scale.setScalar(0.09); root.add(spark);
  const sparkBits = Array.from({ length: 8 }, () => { const s = sprite("#ffe080", true, 1); s.scale.setScalar(0.02); root.add(s); return s; });
  const flash = sprite("#ffe0a0", true, 1); root.add(flash);
  const smoke = Array.from({ length: 4 }, () => { const p = puff("#d8ccc0", 0.6); root.add(p); return p; });
  const streaks = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 4), M.gold); m.visible = false; root.add(m); return m; });
  const chips = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.025, 0), M.rockIn); m.visible = false; root.add(m); return m; });
  const chunk = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 0), M.rock); chunk.visible = false; root.add(chunk);
  const blastDust = Array.from({ length: 22 }, () => { const p = puff("#c8a07a", 0.85); root.add(p); return p; });
  const blastRocks = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.08, 0), M.rock); m.visible = false; root.add(m); return m; });
  const motes = Array.from({ length: 40 }, () => { const s = sprite("#ffe0b0", true, 0.4); s.scale.setScalar(0.03); root.add(s); return s; });
  const haze = Array.from({ length: 6 }, () => { const p = puff("#a88a70", 0.35); root.add(p); return p; });
  const stars = Array.from({ length: 3 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, (g) => { g.fillStyle = "#ffe46a"; g.strokeStyle = "#2a1a10"; g.lineWidth = 6; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? 22 : 54; g.lineTo(64 + r * Math.cos(a), 64 + r * Math.sin(a)); } g.closePath(); g.fill(); g.stroke(); }), transparent: true, depthWrite: false })); s.scale.setScalar(0.12); s.frustumCulled = false; root.add(s); return s; });

  const chars = new THREE.Group(); chars.scale.setScalar(S.D_SCALE); root.add(chars);
  const up = new THREE.Vector3(0, 1, 0);
  const along = (o: THREE.Object3D, a: THREE.Vector3, dir: THREE.Vector3, roll = 0) => { o.visible = true; o.position.copy(a); o.quaternion.setFromUnitVectors(up, dir.clone().normalize()); if (roll) o.rotateY(roll); };
  const at = (o: THREE.Object3D, p: V3 | THREE.Vector3) => { o.visible = true; if (p instanceof THREE.Vector3) o.position.copy(p); else o.position.set(...p); };

  return { L, chars, steer, load: async () => { await L.load(skyUrls(staticFile)); await texturesReady(); },
    update: (t: number, cam: THREE.PerspectiveCamera, held: Held[]) => {
      const md = S.mood(t), e = L.blend(MOOD[md] as never, MOOD[md] as never, 1); scene.userData.camera = cam; L.light.fit(cam, md === "lamp" ? 12 : 40, md === "lamp" ? 6 : 12);
      const inside = md === "lamp", shop = md === "shop"; INK.color.set(inside ? "#120a08" : "#1d1420");
      lanterns.forEach(({ l, g, i }) => { l.intensity = inside ? 7 * (1 + 0.06 * Math.sin(t * 9 + i)) : 0; g.rotation.z = 0.04 * Math.sin(t * 1.3 + i); });
      // the end faces, specks, vein, rubble, the leftovers
      const after = t >= S.BLAST; oldFace.visible = !after; specks.visible = !after && S.specks(t) > 0.01; speckM.emissiveIntensity = 0.25 + 2.2 * S.specks(t); speckM.color.set("#ffd24a").multiplyScalar(0.5 + 0.5 * S.specks(t));
      glints.forEach((g, i) => { const k = S.specks(t); g.visible = specks.visible && t < 8.05; (g.material as THREE.SpriteMaterial).opacity = k * (0.3 + 0.7 * Math.max(0, Math.sin(t * 5 + i * 1.9))); g.scale.setScalar(0.05 + 0.12 * k); });
      vein.visible = rubble.visible = tape.visible = after; vein.children.forEach((c) => { if ((c as THREE.Sprite).isSprite) { (c as THREE.Sprite).material.opacity = 0.35 + 0.5 * Math.max(0, Math.sin(t * 4 + c.userData.ph)); } });
      oldPick.visible = after;
      // the car
      const cr = S.car(t), shown = t >= 24.25 && (md === "gold" || md === "day"); car.visible = shown; car.position.set(cr.p[0], 0, cr.p[1]); car.rotation.y = cr.yaw; wheels.forEach((w) => { w.rotation.x = (t - 24.25) * 0 + (S.car(t).speed > 0.05 ? -t * 9 : -26.9 * 9); });
      carDust.forEach((p, i) => { const k = ((t * 1.6 + i / 8) % 1), back = new THREE.Vector3(-Math.sin(cr.yaw), 0, -Math.cos(cr.yaw)); p.visible = shown && cr.speed > 1; p.position.set(cr.p[0] + back.x * (1.9 + k * 2.6), 0.3 + k * 0.6, cr.p[1] + back.z * (1.9 + k * 2.6)); p.scale.setScalar(0.6 + 1.6 * k); (p.material as THREE.SpriteMaterial).opacity = 0.5 * (1 - k) * Math.min(1, cr.speed / 6); });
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
        if (t >= 13.75 && t < 16.55) swings(13.75, 1.05, -1.62, -11.3, 1, 0.2);
        if (t >= 33.15 && t < 35.0) { swings(33.15 - 0.3 / 1.05 + 0.3, 1 / 0.42, 0.15, -21.85, 0, 1); const k = S.c01((t - 33.5) / 0.6); if (k > 0) { chunk.visible = true; chunk.position.set(0.2, Math.max(0.1, 1.05 - 3 * k * k), -21.75 + 0.15 * k); chunk.rotation.set(k * 5, k * 3, 0); } } }
      // the bump on the beam: stars around his head
      if (t >= 28.45 && t < 29.6) { const w = held.find((h) => h.id === "whit"); if (w) stars.forEach((s, i) => { s.visible = true; const a = (t - 28.45) * 7 + i * 2.09; s.position.set(w.handR[0] * 0 + 0.15 + 0.28 * Math.cos(a), 1.95 + 0.05 * Math.sin(a * 2), -0.2 + 0.28 * Math.sin(a)); }); }
      // the cash flying behind the two (s24) and the case handover
      if (t >= 56.3 && t < 58.45) { const m = held.find((h) => h.id === "miner"); if (m) cash.forEach((c, i) => { const t0 = 56.4 + i * 0.12, k = t - t0; if (k < 0) return; c.visible = true; const p = V(m.handR); c.position.set(p.x - k * 1.8 * Math.sin(0.47) + 0.3 * Math.sin(i * 3 + k * 4), p.y + 0.4 + k * 1.1 - 0.9 * k * k, p.z - k * 1.8 * Math.cos(0.47) + 0.3 * Math.cos(i * 2 + k * 3)); c.rotation.set(t * 6 + i, t * 4 + i * 2, t * 3); }); }
      // the shop: the bill on the counter, the jar
      if (t >= 20.45 && t < 24.25) { at(jar, jarAt(t)); if (t >= 21.25) { at(bill, PT.billHand.map((v, i) => v + [0, -0.005, 0][i]) as V3); bill.rotation.set(0, Math.PI + 0.2, 0); } }
      // the lit fuse, in his hand and after the toss: in flight along the tunnel
      if (t >= 64.85 && t < S.BLAST) {
        let tip = dynTip as THREE.Vector3 | null;
        if (t >= 66.25 && t < 68.3) { const k = t - 66.25, p = k < 0.75 ? new THREE.Vector3(-0.2 + 0.4 * k, 1.25 + 1.6 * k - 4.9 * k * k + 0.0, -5.15 - 5.0 * k) : new THREE.Vector3(0.1, 0.06, -8.9 - 3.4 * (k - 0.75) * (1 - 0.25 * (k - 0.75)));
          dyn.visible = true; dyn.position.copy(p); dyn.rotation.set(k * 14, k * 3, k < 0.75 ? 0 : Math.PI / 2); tip = p.clone().add(new THREE.Vector3(0, 0.15, 0).applyEuler(dyn.rotation)); }
        if (tip) { spark.visible = true; spark.position.copy(tip); spark.scale.setScalar(0.07 + 0.03 * Math.sin(t * 50)); sparkBits.forEach((s, i) => { s.visible = true; const a = t * 30 + i * 0.8, r = 0.03 + 0.05 * ((t * 7 + i * 0.3) % 1); s.position.set(tip!.x + r * Math.cos(a), tip!.y + r * Math.sin(a * 1.3) + 0.02, tip!.z + r * Math.sin(a)); }); }
      }
      // the blast out of the portal (s30), the dust inside afterwards (s31-s32)
      { const d = t - S.BLAST; blastDust.forEach((p, i) => { const a = i * 2.39996, k = d < 0 ? -1 : d; p.visible = k >= 0 && md !== "lamp"; if (!p.visible) return; const sp = 0.7 + 0.3 * ((i * 0.618) % 1), r = (1 - Math.exp(-k * 2.2)) * 7 * sp;
          p.position.set(Math.cos(a) * r * 0.75, 1.2 + Math.abs(Math.sin(a)) * r * 0.55 + k * 0.4, 0.8 + r * (0.7 + 0.3 * Math.cos(a * 1.7))); p.scale.setScalar(1.2 + r * 0.9); (p.material as THREE.SpriteMaterial).opacity = 0.9 * Math.min(1, k * 8) * (1 - S.sm(0.6, 1.45, k)) + 0.0; });
        if (d >= 0 && d < 1.4 && md !== "lamp") { flash.visible = d < 0.12; flash.position.set(0, 1.3, 1.0); flash.scale.setScalar(6 * (1 - d / 0.12)); blastRocks.forEach((b, i) => { b.visible = true; const a = i * 2.1; b.position.set(Math.cos(a) * 4 * d, 1.0 + 6 * d * Math.abs(Math.sin(a)) - 9 * d * d, 0.5 + 8 * d * (0.6 + 0.4 * Math.cos(a))); b.rotation.set(d * 9 + i, d * 7, 0); }); } }
      const dusty = t >= 71.0 ? 1 - S.sm(71.0, 74.5, t) * 0.75 : 0;
      haze.forEach((p, i) => { p.visible = dusty > 0.02; p.position.set(-1 + i * 0.45, 0.6 + 0.35 * (i % 3) + 0.05 * Math.sin(t + i), -23.6 + 0.3 * Math.sin(i * 2)); p.scale.setScalar(2.2); (p.material as THREE.SpriteMaterial).opacity = 0.32 * dusty; });
      motes.forEach((s, i) => { s.visible = t >= 71.0; const a = i * 2.39996; s.position.set(Math.cos(a) * 1.4, 0.3 + ((i * 0.37 + t * 0.05) % 1) * 2.0, -22.0 - ((i * 0.618) % 1) * 3.0); (s.material as THREE.SpriteMaterial).opacity = (0.2 + 0.3 * Math.max(0, Math.sin(t * 2 + i))) * (0.4 + 0.6 * dusty); });
      // what the characters read: light colour, ambient and the two nearest lamps (lanterns inside, the vein after the blast)
      const lamps: Lamp[] = [];
      if (inside) { const c = cam.position, near = [...S.LANTERNS].sort((a, b) => V(a).distanceTo(c) - V(b).distanceTo(c)).slice(0, after && c.z < -20 ? 1 : 2); for (const p of near) lamps.push({ pos: [p[0], p[1] - 0.2, p[2]], color: "#ffb060", strength: 1.0, reach: 5.5 }); if (after && c.z < -20) lamps.push({ pos: [0.2, 1.3, -24.6], color: "#ffcc40", strength: 1.1, reach: 4.5 }); }
      if (shop) lamps.push({ pos: [S.SHOP.x + 0.3, 2.6, 0.6], color: "#ffcf8a", strength: 0.6, reach: 6 });
      return { ...e, site: () => applySiteLight(chars, { color: e.character.color, ambient: e.character.ambient, lamps }) };
    } };
};
