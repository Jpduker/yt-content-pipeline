// BTI world kit (2026-12-01): an imperative builder for dense, inked toon sets in the Amber look.
// Every piece is collected into buckets and merged once (one mesh per material), so a set with thousands of parts renders fast.
// Rules from the world brief (BTI-PLAN-DEC-v2 + the "coded Ricks" prompt):
//  - toon materials on the look ramp (shadows never go black); colours run through lookColor (the Amber tint)
//  - ink: a back-faced shell a few cm bigger than each solid (#2a2230), thinner on small parts
//  - surfaces painted on canvas (brick, planks, paving, asphalt, signs, windows) and mapped in world units
//  - emissive parts (lit windows, lamps, lightboxes) are unlit and skip the tint so they glow
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {LOOK_RAMP, lookColor} from '../../look/look';

export const INK_COL = '#2a2230';
export type V3 = [number, number, number];
type Opt = {glass?: boolean; map?: THREE.Texture; uv?: [number, number]; rot?: V3; ink?: number | false; glow?: boolean; shadow?: boolean; alpha?: boolean; noTint?: boolean; key?: string};

const BOX = new THREE.BoxGeometry(1, 1, 1);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color(), _s = new THREE.Vector3(), _p = new THREE.Vector3();

/** the set builder: add parts, then build() -> one THREE.Group of merged meshes (+ solids for the gates) */
export class WB {
  B = new Map<string, {geos: THREE.BufferGeometry[]; mat: THREE.Material; cast: boolean}>();
  solids: [number, number, number, number, number, number, string][] = [];
  private bucket(key: string, mk: () => THREE.Material, cast: boolean) {
    let b = this.B.get(key); if (!b) { b = {geos: [], mat: mk(), cast}; this.B.set(key, b); } return b;
  }
  private colorize(g: THREE.BufferGeometry, col: string, tint: boolean) {
    const n = g.attributes.position.count, a = new Float32Array(n * 3); _c.copy(tint ? lookColor(col) : new THREE.Color(col));
    for (let i = 0; i < n; i++) a.set([_c.r, _c.g, _c.b], i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  }
  /** world-space UVs (1 texture repeat = uv[0] x uv[1] metres) */
  private worldUV(g: THREE.BufferGeometry, uv: [number, number]) {
    const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < P.count; i++) { const nx = Math.abs(N.getX(i)), ny = Math.abs(N.getY(i)), x = P.getX(i), y = P.getY(i), z = P.getZ(i);
      if (ny > 0.7) U.setXY(i, x / uv[0], -z / uv[1]); else if (nx > 0.7) U.setXY(i, z / uv[0], y / uv[1]); else U.setXY(i, x / uv[0], y / uv[1]); }
  }
  /** add any geometry (unit-ish) with a world matrix */
  add(geo: THREE.BufferGeometry, mat: THREE.Matrix4, col: string, o: Opt = {}, hull?: THREE.BufferGeometry) {
    let g = (geo.index ? geo.toNonIndexed() : geo.clone()); g.applyMatrix4(mat);
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (o.map && o.uv) this.worldUV(g, o.uv);
    this.colorize(g, col, !o.glow && !o.noTint);
    const mk = o.glass ? () => new THREE.MeshBasicMaterial({vertexColors: true, transparent: true, opacity: 0.18, depthWrite: false, fog: true}) : o.glow ? () => new THREE.MeshBasicMaterial({vertexColors: true, map: o.map ?? null, toneMapped: false, fog: false, transparent: !!o.alpha})
      : () => new THREE.MeshToonMaterial({vertexColors: true, map: o.map ?? null, gradientMap: LOOK_RAMP, transparent: !!o.alpha, alphaTest: o.alpha ? 0.4 : 0, side: o.alpha ? THREE.DoubleSide : THREE.FrontSide});
    const key = (o.key ?? '') + (o.glass ? 'glass:' : o.glow ? 'glow:' : 'toon:') + (o.map ? o.map.uuid : 'plain') + (o.alpha ? ':a' : '');
    this.bucket(key, mk, o.shadow !== false && !o.glow).geos.push(g);
    if (hull && o.ink !== false) {
      let h = (hull.index ? hull.toNonIndexed() : hull.clone()); h.applyMatrix4(mat);
      for (const k of Object.keys(h.attributes)) if (k !== 'position') h.deleteAttribute(k);
      this.bucket('ink', () => new THREE.MeshBasicMaterial({color: INK_COL, side: THREE.BackSide, fog: true}), false).geos.push(h);
    }
  }
  /** an inked box: centre (x,y,z), size (w,h,d) */
  box(x: number, y: number, z: number, w: number, h: number, d: number, col: string, o: Opt = {}) {
    _e.set(...(o.rot ?? [0, 0, 0])); _q.setFromEuler(_e); _m.compose(_p.set(x, y, z), _q, _s.set(w, h, d));
    const t = o.ink === false ? 0 : (o.ink ?? Math.min(0.035, 0.18 * Math.min(w, h, d) + 0.004));
    const hull = t > 0 ? new THREE.BoxGeometry(1 + 2 * t / w, 1 + 2 * t / h, 1 + 2 * t / d) : undefined;
    this.add(BOX, _m.clone(), col, o, hull);
  }
  /** a box standing on the ground (y = bottom) */
  boxB(x: number, y0: number, z: number, w: number, h: number, d: number, col: string, o: Opt = {}) { this.box(x, y0 + h / 2, z, w, h, d, col, o); }
  /** inked cylinder (axis y unless rot), radius r, height h, centre */
  cyl(x: number, y: number, z: number, r: number, h: number, col: string, o: Opt & {seg?: number; r2?: number} = {}) {
    const seg = o.seg ?? 16, r2 = o.r2 ?? r;
    _e.set(...(o.rot ?? [0, 0, 0])); _q.setFromEuler(_e); _m.compose(_p.set(x, y, z), _q, _s.set(1, 1, 1));
    const t = o.ink === false ? 0 : (o.ink ?? Math.min(0.03, 0.3 * Math.min(r, r2) + 0.004));
    this.add(new THREE.CylinderGeometry(r2, r, h, seg), _m.clone(), col, o, t > 0 ? new THREE.CylinderGeometry(r2 + t, r + t, h + 2 * t, seg) : undefined);
  }
  sphere(x: number, y: number, z: number, r: number, col: string, o: Opt & {sy?: number} = {}) {
    _m.compose(_p.set(x, y, z), _q.identity(), _s.set(1, o.sy ?? 1, 1));
    const t = o.ink === false ? 0 : (o.ink ?? Math.min(0.03, 0.3 * r));
    this.add(new THREE.SphereGeometry(r, 14, 10), _m.clone(), col, o, t > 0 ? new THREE.SphereGeometry(r + t, 14, 10) : undefined);
  }
  /** a flat textured card (signs, posters, windows): centre, size, facing rotation y; unlit if glow */
  card(x: number, y: number, z: number, w: number, h: number, ry: number, map: THREE.Texture, o: Opt = {}) {
    _e.set(o.rot?.[0] ?? 0, ry, 0); _q.setFromEuler(_e); _m.compose(_p.set(x, y, z), _q, _s.set(w, h, 1));
    this.add(new THREE.PlaneGeometry(1, 1), _m.clone(), '#ffffff', {...o, map, ink: false, noTint: o.noTint ?? !!o.glow});
  }
  solid(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, name: string) { this.solids.push([x0, x1, y0, y1, z0, z1, name]); }
  build(): THREE.Group {
    const grp = new THREE.Group();
    for (const [k, b] of this.B) {
      const geo = mergeGeometries(b.geos); if (!geo) continue;
      const m = new THREE.Mesh(geo, b.mat); m.castShadow = b.cast; m.receiveShadow = k !== 'ink' && !k.startsWith('glow'); m.frustumCulled = false;
      if ((b.mat as any).transparent) m.renderOrder = 2;
      grp.add(m);
    }
    return grp;
  }
}

/** seeded random */
export const rng = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

// ---------------- canvas textures ----------------
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const tx = (c: HTMLCanvasElement, rep = true) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const speck = (g: CanvasRenderingContext2D, w: number, h: number, n: number, a: number, r: () => number, cols = ['#000', '#fff']) => {
  for (let i = 0; i < n; i++) { g.globalAlpha = a * r(); g.fillStyle = cols[i % cols.length]; const s = 1 + r() * 3; g.fillRect(r() * w, r() * h, s, s); } g.globalAlpha = 1; };
const memo = <T,>(f: () => T) => { let v: T | null = null; return () => (v ??= f()); };

/** brick, 1 repeat = 1 m (12 courses), with mortar, colour variation, soot at random */
export const texBrick = (base: string, mortar = '#c8b0a0', seed = 3) => { const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = mortar; g.fillRect(0, 0, 512, 512); const bh = 512 / 12, bw = 512 / 4;
  for (let row = 0; row < 12; row++) for (let i = -1; i < 5; i++) { const x = i * bw + (row % 2) * bw / 2, y = row * bh;
    _c.set(base).offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.1, (r() - 0.5) * 0.09); g.fillStyle = '#' + _c.getHexString(); g.fillRect(x + 3, y + 3, bw - 6, bh - 6);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + 3, y + bh - 8, bw - 6, 5); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x + 3, y + 3, bw - 6, 3); }
  speck(g, 512, 512, 1600, 0.25, r); return tx(c); };
/** stucco / painted render with streaks */
export const texStucco = (base: string, seed = 5) => { const [c, g] = cv(256, 256), r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.05})`; g.fillRect(r() * 256, r() * 256, 2 + r() * 4, 20 + r() * 80); }
  speck(g, 256, 256, 2500, 0.18, r); return tx(c); };
/** wooden planks (rep = 1 m, n planks) */
export const texPlanks = (base: string, n = 6, seed = 7) => { const [c, g] = cv(256, 256), r = rng(seed); const ph = 256 / n;
  for (let i = 0; i < n; i++) { _c.set(base).offsetHSL(0, (r() - 0.5) * 0.08, (r() - 0.5) * 0.08); g.fillStyle = '#' + _c.getHexString(); g.fillRect(0, i * ph, 256, ph);
    g.strokeStyle = 'rgba(40,20,10,.25)'; g.lineWidth = 1; for (let k = 0; k < 4; k++) { g.beginPath(); const y = i * ph + r() * ph; g.moveTo(0, y); g.bezierCurveTo(80, y + 4, 170, y - 4, 256, y); g.stroke(); }
    g.fillStyle = 'rgba(30,14,10,.55)'; g.fillRect(0, i * ph, 256, 2); }
  return tx(c); };
/** concrete paving slabs, 1 repeat = 2 m (2 x 2 slabs) */
export const texPaving = (base: string, seed = 9) => { const [c, g] = cv(512, 512), r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { _c.set(base).offsetHSL(0, 0, (r() - 0.5) * 0.06); g.fillStyle = '#' + _c.getHexString(); g.fillRect(i * 256 + 3, j * 256 + 3, 250, 250); }
  g.strokeStyle = 'rgba(30,14,30,.55)'; g.lineWidth = 5; for (let k = 0; k <= 2; k++) { g.beginPath(); g.moveTo(k * 256, 0); g.lineTo(k * 256, 512); g.moveTo(0, k * 256); g.lineTo(512, k * 256); g.stroke(); }
  for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(30,14,30,.3)'; g.lineWidth = 1.5; g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); }
  speck(g, 512, 512, 4000, 0.22, r); for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(20,10,20,${0.08 + r() * 0.1})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 8 + r() * 30, 5 + r() * 18, r() * 3, 0, 7); g.fill(); }   // gum + stains
  return tx(c); };
/** asphalt with aggregate, cracks and patches, 1 repeat = 4 m */
export const texAsphalt = (base: string, seed = 11) => { const [c, g] = cv(512, 512), r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  speck(g, 512, 512, 9000, 0.3, r, ['#000', '#fff', '#3a2a3a']);
  for (let i = 0; i < 5; i++) { _c.set(base).offsetHSL(0, 0, -0.012); g.fillStyle = '#' + _c.getHexString(); g.beginPath(); g.ellipse(r() * 512, r() * 512, 30 + r() * 70, 20 + r() * 40, r() * 3, 0, 7); g.fill(); }   // soft patches (hard dark squares read as holes)
  for (let i = 0; i < 10; i++) { g.strokeStyle = 'rgba(10,4,12,.45)'; g.lineWidth = 1.5; g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (r() - 0.5) * 50; y += (r() - 0.5) * 50; g.lineTo(x, y); } g.stroke(); }
  return tx(c); };
/** a sign board: lines of text, centred */
export const texSign = (lines: [string, number, string?][], bg: string, o: {w?: number; h?: number; border?: string; font?: string} = {}) => {
  const W = o.w ?? 1024, H = o.h ?? 256, [c, g] = cv(W, H); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  if (o.border) { g.strokeStyle = o.border; g.lineWidth = H * 0.06; g.strokeRect(H * 0.05, H * 0.05, W - H * 0.1, H - H * 0.1); }
  const tot = lines.reduce((a, l) => a + l[1], 0); let y = (H - tot * H * 0.36) / 2;
  for (const [t, s, col] of lines) { const fs = H * 0.36 * s; g.font = `900 ${fs}px ${o.font ?? 'Poppins, Arial Black, sans-serif'}`; g.fillStyle = col ?? '#fff6e0'; g.textAlign = 'center'; g.textBaseline = 'top';
    let k = 1; while (g.measureText(t).width * k > W * 0.88) k *= 0.95; g.save(); g.translate(W / 2, y); g.scale(k, 1); g.fillText(t, 0, 0); g.restore(); y += fs; }
  return tx(c, false); };
/** a lit (or dark) apartment window seen from the street: frame, glass, curtains / blinds / room glow */
export const texWindow = (kind: 'lit' | 'dark' | 'blind' | 'plant', seed = 1) => { const [c, g] = cv(128, 192), r = rng(seed);
  if (kind === 'lit') { const gr = g.createLinearGradient(0, 0, 0, 192); gr.addColorStop(0, '#ffd890'); gr.addColorStop(1, '#ff9a50'); g.fillStyle = gr; g.fillRect(0, 0, 128, 192);
    g.fillStyle = 'rgba(120,50,60,.55)'; g.fillRect(70 + r() * 30, 100, 30, 92); g.fillStyle = 'rgba(90,30,60,.6)'; g.beginPath(); g.ellipse(40, 40, 22, 14, 0, 0, 7); g.fill();   // furniture + lamp shade
    g.fillStyle = '#c85a6a'; g.fillRect(0, 0, 26, 192); g.fillRect(102, 0, 26, 192); }
  else { const gr = g.createLinearGradient(0, 0, 0, 192); gr.addColorStop(0, '#5a4a8a'); gr.addColorStop(0.5, '#2a2048'); gr.addColorStop(1, '#3a2850'); g.fillStyle = gr; g.fillRect(0, 0, 128, 192);
    g.fillStyle = 'rgba(255,190,150,.22)'; g.beginPath(); g.moveTo(10, 0); g.lineTo(60, 0); g.lineTo(20, 192); g.lineTo(0, 192); g.fill();   // sky reflection streak
    if (kind === 'blind') { g.fillStyle = 'rgba(230,200,180,.85)'; for (let y = 0; y < 110; y += 10) g.fillRect(0, y, 128, 7); }
    if (kind === 'plant') { g.fillStyle = '#3a6a5a'; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(30 + r() * 70, 150 + r() * 20, 14, 8, r() * 3, 0, 7); g.fill(); } } }
  g.strokeStyle = '#efe4d4'; g.lineWidth = 10; g.strokeRect(5, 5, 118, 182); g.lineWidth = 6; g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 192); g.moveTo(0, 96); g.lineTo(128, 96); g.stroke();
  return tx(c, false); };
/** shop interior seen through the glass (warm, shelves, people-free) */
export const texShop = (kind: 'deli' | 'laundry' | 'pharmacy' | 'cafe' | 'phones' | 'books', seed = 2) => { const [c, g] = cv(512, 256), r = rng(seed);
  const pal: Record<string, [string, string, string]> = {deli: ['#ffcf8a', '#c8603a', '#7a3a2a'], laundry: ['#d8f0ff', '#6aa8d0', '#3a5a8a'], pharmacy: ['#e8fff0', '#4ab88a', '#2a6a5a'],
    cafe: ['#ffd09a', '#b8643a', '#6a3a2a'], phones: ['#e0e4ff', '#6a6ae0', '#3a3a8a'], books: ['#ffe0a8', '#a8503a', '#5a3048']};
  const [l, m, d] = pal[kind]; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, l); gr.addColorStop(1, m); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  g.fillStyle = d; for (let s = 0; s < 3; s++) { g.fillRect(0, 70 + s * 55, 512, 6); for (let x = 4; x < 512; x += 10 + r() * 12) { _c.set(['#e85a4a', '#f2c24a', '#4a8ae0', '#5ac08a', '#f0e8d8'][Math.floor(r() * 5)]); g.fillStyle = '#' + _c.getHexString(); g.fillRect(x, 70 + s * 55 - 14 - r() * 18, 7, 32); } g.fillStyle = d; }
  g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 6; i++) g.fillRect(40 + i * 80, 8, 40, 6);   // ceiling lights
  g.fillStyle = 'rgba(40,20,40,.55)'; g.fillRect(300, 150, 140, 106);   // counter
  return tx(c, false); };
/** poster / ad (lightbox) */
export const texPoster = (title: string, sub: string, bg: string, fg = '#fff3d8', seed = 4) => { const [c, g] = cv(256, 384), r = rng(seed);
  const gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, bg); _c.set(bg).offsetHSL(0.05, 0, -0.15); gr.addColorStop(1, '#' + _c.getHexString()); g.fillStyle = gr; g.fillRect(0, 0, 256, 384);
  g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.arc(128, 150, 60 + r() * 15, 0, 7); g.fill(); g.fillStyle = 'rgba(40,20,40,.35)'; g.fillRect(0, 230, 256, 154);
  g.fillStyle = fg; g.textAlign = 'center'; g.font = '900 44px Poppins, Arial Black, sans-serif'; g.fillText(title, 128, 290); g.font = '700 22px Poppins, Arial, sans-serif'; g.fillText(sub, 128, 330);
  return tx(c, false); };
export const T = {
  brickRed: memo(() => texBrick('#a8483a', '#c9a898', 3)), brickBrown: memo(() => texBrick('#7a4a3a', '#b89a88', 8)), brickCream: memo(() => texBrick('#d8b898', '#a88878', 13)),
  stuccoRose: memo(() => texStucco('#d88a8a', 5)), stuccoTeal: memo(() => texStucco('#4a8a8a', 6)), stuccoOchre: memo(() => texStucco('#d8a050', 7)), stuccoLilac: memo(() => texStucco('#9a7ab8', 8)),
  paving: memo(() => texPaving('#a88a92', 9)), asphalt: memo(() => texAsphalt('#4a3a50', 11)), planks: memo(() => texPlanks('#b8784a', 6, 7)), planksDark: memo(() => texPlanks('#6a4a3a', 8, 17)),
  winLit: memo(() => texWindow('lit', 1)), winLit2: memo(() => texWindow('lit', 5)), winDark: memo(() => texWindow('dark', 2)), winBlind: memo(() => texWindow('blind', 3)), winPlant: memo(() => texWindow('plant', 4)),
};
