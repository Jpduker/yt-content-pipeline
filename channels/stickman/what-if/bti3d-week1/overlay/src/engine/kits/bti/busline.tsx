// BTI world A: "Busline" - one modern city block at amber dusk, built for the bus stories (and any street scene).
// Layout (metres): street runs along x; buildings face +z with their fronts at z = 0; far sidewalk z 0..4.5; curb 4.5;
// road z 4.5..12.5 (bus lane next to the far curb, centre line z 8.5); near sidewalk z 12.5..16; near-side facades at z 16.5.
// The bus stop sits at x -2.2..2.2, z 1.4..3.2. Crosswalk at x 22..26. Places for stories:
//   'stop' (0, 2.6)   'shopfront' (-9, 2.0)   'corner' (24, 3.0)   'nearwalk' (0, 14)   'road' (bus lane, z 6.2)
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {WB, T, rng, texSign, texShop, texPoster, type V3} from './kit';
import {paintSky} from '../downtown/town';
import {LOOK_SKY} from '../../look/look';

export const PLACES: Record<string, V3> = {stop: [0, 0, 2.6], shopfront: [-9, 0, 2.0], corner: [24, 0, 3.0], nearwalk: [0, 0, 14], road: [0, 0, 6.2]};
type Bld = {x0: number; x1: number; floors: number; skin: () => THREE.Texture; shop: Parameters<typeof texShop>[0]; name: string; sign: string; signFg: string; awn: string; trim: string};
const BLDS: Bld[] = [
  {x0: -32, x1: -23, floors: 4, skin: T.brickRed, shop: 'deli', name: 'BAKERY', sign: '#3a2440', signFg: '#ffcf7a', awn: '#c8423a', trim: '#efe2cf'},
  {x0: -23, x1: -14, floors: 3, skin: T.stuccoTeal, shop: 'laundry', name: 'LAUNDRY', sign: '#f2e6d0', signFg: '#2a5a7a', awn: '#2a6a8a', trim: '#f2e6d0'},
  {x0: -14, x1: -5, floors: 5, skin: T.brickBrown, shop: 'pharmacy', name: 'PHARMACY', sign: '#1f5a4a', signFg: '#e8fff0', awn: '#2a8a6a', trim: '#e8dcc8'},
  {x0: -5, x1: 5, floors: 4, skin: T.brickCream, shop: 'deli', name: 'CORNER DELI', sign: '#7a2a3a', signFg: '#ffe2a8', awn: '#d8603a', trim: '#5a3a48'},
  {x0: 5, x1: 14, floors: 3, skin: T.stuccoOchre, shop: 'phones', name: 'PHONE REPAIR', sign: '#2a2a6a', signFg: '#e0e4ff', awn: '#4a4ac0', trim: '#f2e6d0'},
  {x0: 14, x1: 23, floors: 5, skin: T.brickRed, shop: 'cafe', name: 'COFFEE', sign: '#2a1a24', signFg: '#ffb86a', awn: '#3a2a3a', trim: '#efe2cf'},
  {x0: 23, x1: 32, floors: 4, skin: T.stuccoLilac, shop: 'books', name: 'BOOKS', sign: '#f2e6d0', signFg: '#6a2a5a', awn: '#a84a7a', trim: '#f2e6d0'},
];
const GF = 3.6, FL = 3.1;
const LAMPS_F = [-28, -18, -4, 6, 18, 30], LAMPS_N = [-22, -10, 12, 24], TREES_F = [-26, -12, 9, 16], TREES_N = [-16, 4, 20], PLANTERS = [-7, 2.5, 13.5];
const CARS: [number, string][] = [[-15, '#3a6ea5'], [-8.5, '#d8d0c8'], [9.5, '#c8423a'], [16, '#2a2a3a'], [-27, '#e8b040']];
/** far-curb parking (x) - the bus-stop zone x -7..9 stays clear for the bus */
const CARS_F: [number, string][] = [[13.5, '#4a5aa8'], [19.5, '#e8a84a'], [-34, '#8a8a9a']];   // the curb from x -30 to 9 stays clear: cameras need the lane in front of the shops   // ground floor, upper floor heights
export const bldTop = (b: Bld) => GF + b.floors * FL;

/** stripy awning canvas */
const awnTex = (col: string) => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d')!;
  for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? col : '#f4ead8'; g.fillRect(i * 16, 0, 16, 64); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

function building(w: WB, b: Bld, r: () => number) {
  const W = b.x1 - b.x0, cx = (b.x0 + b.x1) / 2, H = bldTop(b), skin = b.skin();
  // body + facade skin (world-mapped brick / stucco)
  w.box(cx, H / 2, -4.2, W - 0.1, H, 8, '#ffffff', {map: skin, uv: [1, 1], ink: 0.04});
  w.solid(b.x0, b.x1, 0, H, -8.2, 0, 'building ' + b.name);
  // pilasters at the party walls + a cornice + a base course
  for (const x of [b.x0 + 0.2, b.x1 - 0.2]) w.box(x, H / 2, 0.08, 0.4, H, 0.25, b.trim);
  w.box(cx, H + 0.25, 0.25, W + 0.1, 0.5, 0.8, b.trim); w.box(cx, H + 0.6, 0.1, W - 0.4, 0.2, 0.5, b.trim);
  w.box(cx, GF + 0.12, 0.2, W - 0.3, 0.25, 0.45, b.trim);
  // ---- ground floor shopfront ----
  const sw = W - 1.4; const shop = texShop(b.shop, Math.floor(r() * 99));
  w.card(cx - 0.6, 1.55, 0.03, sw - 2.2, 2.1, 0, shop, {glow: true});   // the lit interior behind the glass
  w.box(cx - 0.6, 0.3, 0.12, sw - 2.0, 0.6, 0.22, b.trim);   // stall riser
  for (let k = 0; k <= 3; k++) w.box(cx - 0.6 - (sw - 2.2) / 2 + k * (sw - 2.2) / 3, 1.55, 0.1, 0.08, 2.2, 0.12, b.trim);   // mullions
  w.box(cx - 0.6, 2.66, 0.1, sw - 2.0, 0.1, 0.14, b.trim);
  const dx = cx + sw / 2 - 0.4;   // the door
  w.box(dx, 1.15, 0.0, 1.15, 2.3, 0.1, '#2a1e2a'); w.card(dx, 1.25, 0.06, 0.8, 1.9, 0, shop, {glow: true}); w.box(dx, 1.15, 0.08, 1.25, 2.4, 0.06, b.trim, {ink: 0.02});
  w.box(dx + 0.28, 1.1, 0.14, 0.06, 0.35, 0.06, '#d8b060');   // handle
  // sign board + awning
  w.box(cx, 3.05, 0.22, sw, 0.7, 0.12, b.sign); w.card(cx, 3.05, 0.29, sw - 0.3, 0.6, 0, texSign([[b.name, 1.6, b.signFg]], b.sign, {w: 1024, h: 160}));
  const aw = awnTex(b.awn); w.box(cx - 0.6, 2.95, 0.9, sw - 2.0, 0.08, 1.5, '#ffffff', {map: aw, uv: [0.5, 2], rot: [0.32, 0, 0]});
  w.box(cx - 0.6, 2.62, 1.6, sw - 2.0, 0.3, 0.05, b.awn);
  // ---- upper floors: windows with frames, sills, lintels; AC units, flower boxes, a balcony ----
  const nWin = Math.max(2, Math.round(W / 2.6)), step = (W - 1.2) / nWin;
  for (let fl = 0; fl < b.floors; fl++) {
    const y = GF + 0.4 + fl * FL + 1.0;
    for (let k = 0; k < nWin; k++) {
      const x = b.x0 + 0.6 + step * (k + 0.5), q = r();
      const map = q < 0.34 ? (q < 0.17 ? T.winLit() : T.winLit2()) : q < 0.55 ? T.winBlind() : q < 0.7 ? T.winPlant() : T.winDark();
      w.box(x, y, -0.06, 1.2, 1.75, 0.12, '#2a1e30', {ink: false});   // reveal
      w.card(x, y, 0.005, 1.05, 1.6, 0, map, {glow: q < 0.34});
      w.box(x, y - 0.92, 0.12, 1.4, 0.1, 0.3, b.trim); w.box(x, y + 0.92, 0.07, 1.36, 0.16, 0.18, b.trim);   // sill + lintel
      for (const s of [-1, 1]) w.box(x + s * 0.6, y, 0.05, 0.08, 1.75, 0.1, b.trim, {ink: 0.015});
      const z2 = r();
      if (z2 < 0.18) { w.box(x + 0.3, y - 0.65, 0.35, 0.7, 0.42, 0.5, '#c8c0c8'); for (let g = 0; g < 4; g++) w.box(x + 0.3, y - 0.65 + (g - 1.5) * 0.08, 0.61, 0.6, 0.02, 0.02, '#6a6070', {ink: false}); }   // AC unit
      else if (z2 < 0.34) { w.box(x, y - 0.8, 0.32, 1.2, 0.22, 0.3, '#8a4a3a'); for (let g = 0; g < 5; g++) w.sphere(x - 0.48 + g * 0.24, y - 0.62, 0.32, 0.11, ['#d8504a', '#f2c24a', '#e87aa0', '#4a8a6a'][Math.floor(r() * 4)], {ink: 0.012}); }   // flower box
    }
    if (fl === 1 && r() < 0.5) { const bx = b.x0 + 0.6 + step * 0.5; w.box(bx + step / 2, GF + fl * FL + 0.42, 0.55, step * 1.6, 0.1, 1.0, b.trim);   // balcony slab + rail
      for (let k = 0; k <= 10; k++) w.box(bx + step / 2 - step * 0.8 + k * step * 0.16, GF + fl * FL + 0.85, 1.0, 0.04, 0.8, 0.04, '#2a2030', {ink: false});
      w.box(bx + step / 2, GF + fl * FL + 1.27, 1.0, step * 1.6, 0.06, 0.08, '#2a2030', {ink: 0.012}); }
  }
  // roof furniture
  if (r() < 0.6) { const x = b.x0 + 1.5 + r() * (W - 3); w.boxB(x, H, -3, 1.2, 1.4, 1.2, '#8a7a8a'); w.cyl(x, H + 1.6, -3, 0.12, 0.5, '#5a4a5a'); }   // chimney / vent
  if (r() < 0.5) for (let k = 0; k < 3; k++) w.cyl(b.x0 + 2 + k * 0.4, H + 1.2 + k * 0.3, -1.5, 0.025, 2.4 + k * 0.6, '#3a2a3a', {ink: 0.01});   // antennas
}

function fireEscape(w: WB, x0: number, x1: number, floors: number) {
  for (let fl = 0; fl < floors; fl++) { const y = GF + fl * FL + 0.2;
    w.box((x0 + x1) / 2, y, 0.8, x1 - x0, 0.08, 1.2, '#2a2030', {ink: 0.012});
    for (let k = 0; k <= 12; k++) w.box(x0 + k * (x1 - x0) / 12, y + 0.5, 1.38, 0.03, 0.95, 0.03, '#2a2030', {ink: false});
    w.box((x0 + x1) / 2, y + 0.98, 1.38, x1 - x0, 0.05, 0.05, '#2a2030', {ink: 0.01});
    if (fl < floors - 1) { const len = Math.hypot(x1 - x0 - 0.6, FL), a = Math.atan2(FL, x1 - x0 - 0.6) * (fl % 2 ? -1 : 1);   // stair flight
      w.box((x0 + x1) / 2, y + FL / 2, 0.75, len, 0.06, 0.7, '#2a2030', {rot: [0, 0, a], ink: 0.012}); }
  }
}

function lamp(w: WB, x: number, z: number) {
  w.cyl(x, 0.15, z, 0.16, 0.3, '#2a2234'); w.cyl(x, 2.4, z, 0.06, 4.6, '#2a2234', {r2: 0.045});
  w.box(x + (z < 8 ? 0 : 0), 4.65, z + (z < 8 ? 0.5 : -0.5), 0.08, 0.08, 1.0, '#2a2234', {ink: 0.012});
  w.cyl(x, 4.5, z + (z < 8 ? 0.95 : -0.95), 0.28, 0.22, '#2a2234', {r2: 0.08});
  w.sphere(x, 4.33, z + (z < 8 ? 0.95 : -0.95), 0.17, '#ffd98a', {glow: true, ink: false, sy: 0.6});
  w.solid(x - 0.2, x + 0.2, 0, 4.7, z - 0.2, z + 0.2, 'lamp');
}
function tree(w: WB, x: number, z: number, r: () => number) {
  w.box(x, 0.06, z, 1.3, 0.12, 1.3, '#5a3a3a', {ink: 0.02}); for (const s of [-1, 1]) { w.box(x + s * 0.62, 0.1, z, 0.08, 0.2, 1.3, '#3a2a34', {ink: false}); w.box(x, 0.1, z + s * 0.62, 1.3, 0.2, 0.08, '#3a2a34', {ink: false}); }   // tree pit grate
  w.cyl(x, 1.5, z, 0.12, 3.0, '#5a3a40', {r2: 0.08});
  const cols = ['#3a6a62', '#2f5a58', '#4a7a6a', '#5a4a6a'];   // teal-plum foliage: green never leads in the Amber world
  for (let k = 0; k < 9; k++) w.sphere(x + (r() - 0.5) * 1.6, 3.2 + r() * 1.4, z + (r() - 0.5) * 1.2, 0.55 + r() * 0.35, cols[Math.floor(r() * 4)], {ink: 0.025});
  w.solid(x - 0.25, x + 0.25, 0, 3.0, z - 0.25, z + 0.25, 'tree');
}
function shelter(w: WB) {
  const x0 = -2.2, x1 = 2.2, zb = 1.5, zf = 3.2, h = 2.55;
  for (const x of [x0, x1]) for (const z of [zb, zf]) w.box(x, h / 2, z, 0.1, h, 0.1, '#2a2a3a', {ink: 0.015});
  w.box(0, h + 0.06, (zb + zf) / 2 + 0.1, x1 - x0 + 0.5, 0.12, zf - zb + 0.6, '#3a3048', {ink: 0.03}); w.box(0, h + 0.15, zf + 0.35, x1 - x0 + 0.5, 0.18, 0.06, '#d8603a');   // roof + fascia
  w.card(0, h + 0.15, zf + 0.39, 2.4, 0.16, 0, texSign([['BUS STOP  12  HARBOR', 1.2, '#2a1a24']], '#d8603a', {w: 1024, h: 80}));
  // glass back + side panes (tinted, see-through), with frames
  const glass = new THREE.MeshToonMaterial({color: '#9ab8d8', transparent: true, opacity: 0.28});
  void glass;
  w.box(0, 1.35, zb, x1 - x0, 1.9, 0.03, '#b8d0f0', {glass: true, ink: false}); w.box(x0, 1.35, (zb + zf) / 2 - 0.3, 0.03, 1.9, 1.0, '#b8d0f0', {glass: true, ink: false});
  w.box(0, 0.38, zb, x1 - x0, 0.05, 0.06, '#2a2a3a'); w.box(0, 2.32, zb, x1 - x0, 0.05, 0.06, '#2a2a3a');
  // lit ad box on the right end
  w.box(x1 - 0.05, 1.35, (zb + zf) / 2, 0.22, 1.9, 1.25, '#2a2a3a'); w.card(x1 + 0.07, 1.35, (zb + zf) / 2, 1.05, 1.7, Math.PI / 2, texPoster('SUMMER', 'is coming', '#e86a4a', '#fff3d8', 4), {glow: true});
  // bench: slats on two legs
  for (let k = 0; k < 4; k++) w.box(-0.4, 0.45, 1.85 + k * 0.1, 2.6, 0.04, 0.08, '#c8844a', {ink: 0.01});
  for (let k = 0; k < 2; k++) w.box(-0.4, 0.72 + k * 0.12, 1.72, 2.6, 0.08, 0.04, '#c8844a', {ink: 0.01});
  for (const x of [-1.5, 0.7]) { w.box(x, 0.22, 1.98, 0.06, 0.44, 0.45, '#2a2a3a'); w.box(x, 0.62, 1.72, 0.06, 0.4, 0.05, '#2a2a3a'); }
  w.solid(x0, x1, 0, h, zb - 0.05, zb + 0.05, 'shelter glass'); w.solid(-1.7, 0.9, 0, 0.5, 1.6, 2.2, 'stop bench'); w.solid(x1 - 0.2, x1 + 0.1, 0, 2.4, 1.6, 3.1, 'ad box');
  // the stop pole + timetable + bin
  w.cyl(-3.7, 1.5, 4.0, 0.05, 3.0, '#2a2a3a'); w.card(-3.7, 2.85, 4.04, 0.55, 0.55, 0, texSign([['12', 2.2, '#fff6e0']], '#d8603a', {w: 256, h: 256}));
  w.box(-3.7, 1.6, 4.0, 0.36, 0.55, 0.05, '#f2e6d0');   // the stop pole stands west of the shelter, clear of the deli door
  w.cyl(-2.9, 0.45, 3.9, 0.28, 0.9, '#3a5a4a', {r2: 0.3}); w.cyl(-2.9, 0.92, 3.9, 0.3, 0.06, '#2a3a34');
  w.solid(-3.8, -3.6, 0, 3.0, 3.9, 4.1, 'stop pole'); w.solid(-3.2, -2.6, 0, 0.95, 3.6, 4.2, 'bin');
}

/** a modern car (facing +x when ry = 0), body length ~4.2 m */
export function car(w: WB, x: number, z: number, ry: number, col: string, r: () => number) {
  const g = new WB(); const L = 4.2, Wd = 1.8;
  g.box(0, 0.62, 0, L, 0.62, Wd, col, {ink: 0.03});   // lower body
  g.box(-0.25, 1.17, 0, 2.2, 0.5, Wd - 0.18, col, {ink: 0.03}); g.box(0.98, 1.0, 0, 0.5, 0.22, Wd - 0.22, col, {rot: [0, 0, -0.55], ink: 0.02});   // cabin + windscreen base
  g.box(-0.25, 1.17, 0, 2.05, 0.38, Wd - 0.14, '#2a3048', {ink: false});   // window band
  for (const s of [-1, 1]) { g.box(-0.25, 1.17, s * (Wd / 2 - 0.07), 0.07, 0.4, 0.03, col, {ink: false}); g.box(0.2, 0.68, s * (Wd / 2 + 0.005), 0.03, 0.45, 0.01, '#2a2030', {ink: false}); }   // pillar + door seam
  for (const s of [-1, 1]) g.box(0.55, 1.0, s * (Wd / 2 + 0.07), 0.16, 0.1, 0.12, col, {ink: 0.012});   // mirrors
  for (const [wx, wz] of [[1.35, 1], [1.35, -1], [-1.35, 1], [-1.35, -1]]) { g.cyl(wx, 0.34, wz * (Wd / 2 - 0.08), 0.34, 0.24, '#1e1a24', {rot: [Math.PI / 2, 0, 0], seg: 18}); g.cyl(wx, 0.34, wz * (Wd / 2 + 0.05), 0.2, 0.02, '#c8c0d0', {rot: [Math.PI / 2, 0, 0], ink: false}); }
  for (const s of [-1, 1]) { g.box(L / 2 + 0.005, 0.78, s * 0.62, 0.02, 0.16, 0.34, '#fff2c8', {glow: true, ink: false}); g.box(-L / 2 - 0.005, 0.8, s * 0.65, 0.02, 0.14, 0.3, '#ff3a4a', {glow: true, ink: false}); }
  g.box(L / 2 + 0.05, 0.42, 0, 0.1, 0.18, Wd - 0.1, '#2a2030', {ink: 0.012}); g.box(-L / 2 - 0.05, 0.42, 0, 0.1, 0.18, Wd - 0.1, '#2a2030', {ink: 0.012});   // bumpers
  g.box(L / 2 + 0.11, 0.45, 0, 0.01, 0.12, 0.45, '#f2ead8', {ink: false});
  const grp = g.build(); grp.position.set(x, 0, z); grp.rotation.y = ry;
  for (const m of grp.children) { const mm = m as THREE.Mesh; mm.geometry.applyMatrix4(new THREE.Matrix4().compose(grp.position, new THREE.Quaternion().setFromEuler(grp.rotation), new THREE.Vector3(1, 1, 1))); }
  grp.position.set(0, 0, 0); grp.rotation.set(0, 0, 0);
  void r; return grp;
}

/** the city bus (facing -x when dir = -1): 11 m, two doors, lit route sign, seats seen through the windows. Built once, positioned per frame. */
/** door side: -1 = doors on -z (kerb side when it stops at the far kerb, facing -x: right-hand traffic) */
export function busGroup(doorSide = -1): THREE.Group {
  const g = new WB(); const L = 11, Wd = 2.5, Hh = 3.0, col = '#e8a83a';
  g.box(0, 0.35 + Hh / 2, 0, L, Hh, Wd, col, {ink: 0.04});
  g.box(0, 0.45, 0, L - 0.2, 0.25, Wd + 0.02, '#3a2a3a', {ink: false});   // skirt
  g.box(0, 3.05, 0, L - 0.8, 0.12, Wd + 0.02, '#f2e6d0', {ink: false});   // roof stripe
  g.boxB(1.5, 0.35 + Hh, 0, 2.6, 0.35, 1.8, '#d8d0d8');   // roof AC pod
  for (const s of [-1, 1]) {   // side: window band with pillars, seats behind
    g.box(0.4, 2.3, s * (Wd / 2 + 0.005), L - 2.6, 1.15, 0.02, '#2a3058', {ink: false});
    for (let k = 0; k < 7; k++) g.box(-4.2 + k * 1.45, 2.3, s * (Wd / 2 + 0.015), 0.12, 1.2, 0.02, col, {ink: false});
    for (let k = 0; k < 6; k++) g.box(-3.6 + k * 1.45, 1.85, s * (Wd / 2 - 0.35), 0.5, 0.6, 0.5, '#c84a5a', {ink: 0.012});   // seat backs seen through glass
    g.box(0, 1.25, s * (Wd / 2 + 0.01), L - 0.4, 0.16, 0.02, '#c8423a', {ink: false});   // livery stripe
    g.card(1.4, 1.65, s * (Wd / 2 + 0.03), 2.4, 0.7, s > 0 ? 0 : Math.PI, texPoster('CITY ZOO', 'open late', '#4a8ac0', '#fff3d8', 9), {});
  }
  // front (at -x): big windscreen, lit route sign, lights; doors on the +z side
  g.box(-L / 2 - 0.005, 2.1, 0, 0.02, 1.7, Wd - 0.2, '#3a4070', {ink: false});
  g.card(-L / 2 - 0.03, 3.0, 0, 1.9, 0.32, -Math.PI / 2, texSign([['12  HARBOR', 1.5, '#ffb030']], '#1a1418', {w: 1024, h: 160}), {glow: true});
  for (const s of [-1, 1]) { g.box(-L / 2 - 0.02, 0.85, s * 0.85, 0.03, 0.22, 0.35, '#fff2c8', {glow: true, ink: false}); g.box(L / 2 + 0.02, 0.9, s * 0.95, 0.03, 0.3, 0.2, '#ff3a4a', {glow: true, ink: false}); }
  g.box(-L / 2 - 0.08, 0.55, 0, 0.14, 0.3, Wd, '#2a2030', {ink: 0.015});
  for (const dxx of [-4.3, 0.9]) { g.box(dxx, 1.55, doorSide * (Wd / 2 + 0.02), 1.2, 2.3, 0.03, '#2a3058', {ink: false}); g.box(dxx, 1.55, doorSide * (Wd / 2 + 0.035), 0.05, 2.3, 0.02, '#2a2030', {ink: false}); }   // doors
  for (const wx of [-3.2, 3.4]) for (const s of [-1, 1]) { g.cyl(wx, 0.5, s * (Wd / 2 - 0.15), 0.5, 0.34, '#1e1a24', {rot: [Math.PI / 2, 0, 0], seg: 20}); g.cyl(wx, 0.5, s * (Wd / 2 + 0.03), 0.28, 0.02, '#c8c0d0', {rot: [Math.PI / 2, 0, 0], ink: false}); }
  return g.build();
}

function streetBits(w: WB, r: () => number) {
  // ground: far sidewalk, curbs, road, near sidewalk
  w.box(0, -0.05, 2.25, 100, 0.1, 4.5, '#ffffff', {map: T.paving(), uv: [2, 2], ink: false});
  w.box(0, -0.05, 14.25, 100, 0.1, 3.5, '#ffffff', {map: T.paving(), uv: [2, 2], ink: false});
  for (const z of [4.45, 12.55]) w.box(0, 0.0, z, 100, 0.16, 0.22, '#b8a8b0', {ink: 0.02});
  w.box(0, -0.12, 8.5, 100, 0.1, 8, '#ffffff', {map: T.asphalt(), uv: [4, 4], ink: false});
  w.box(0, -0.1, 16.5 + 25, 100, 0.1, 50, '#4a3a4a', {ink: false});
  // markings: double yellow centre, dashed lane line, bus-lane text, crosswalk, stop line
  for (const dz of [-0.08, 0.08]) w.box(0, -0.065, 8.5 + dz, 100, 0.005, 0.1, '#e8b040', {ink: false, noTint: false});
  for (let x = -48; x < 48; x += 4) w.box(x, -0.065, 10.5, 2.0, 0.005, 0.12, '#f2ead8', {ink: false});
  w.box(-9, -0.065, 6.3, 3.2, 0.005, 1.0, '#f2ead8', {ink: false, map: texSign([['BUS', 2.0, '#f2ead8']], '#4a3a50', {w: 512, h: 160}), uv: [3.2, 1.0]});
  for (let k = 0; k < 8; k++) w.box(22.3 + k * 0.5, -0.065, 8.5, 0.3, 0.005, 7.8, '#f2ead8', {ink: false});
  for (const z of [4.7, 12.3]) w.box(21.6, -0.065, z === 4.7 ? 6.6 : 10.4, 0.25, 0.005, 3.8, '#f2ead8', {ink: false});
  // road wear: two darker tyre tracks per lane, oil stains, patch seams, a pair of cones by a roadwork patch
  for (const z of [5.6, 6.8, 9.6, 11.0]) w.box(0, -0.066, z, 100, 0.003, 0.45, '#3e3048', {ink: false});
  for (let i = 0; i < 26; i++) w.cyl((r() - 0.5) * 90, -0.064, 5.2 + r() * 6.8, 0.2 + r() * 0.5, 0.004, '#2e2236', {ink: false, seg: 12});
  for (let i = 0; i < 6; i++) { const x = (r() - 0.5) * 80; w.box(x, -0.065, 8.5 + (r() - 0.5) * 6, 0.04, 0.004, 1.5 + r() * 2, '#2a2030', {ink: false, rot: [0, r() * 3, 0]}); }
  w.box(-20, -0.063, 10.9, 3.0, 0.004, 1.6, '#55446a', {ink: false}); for (const x of [-21.8, -18.2]) { w.cyl(x, 0.3, 10.9, 0.05, 0.6, '#ff7a3a', {r2: 0.03}); w.box(x, 0.02, 10.9, 0.4, 0.04, 0.4, '#2a2030'); w.cyl(x, 0.38, 10.9, 0.045, 0.1, '#f2ead8', {ink: false}); }
  // manholes + drains
  for (const [x, z] of [[-14, 7.2], [6, 9.8], [18, 6.6]]) { w.cyl(x, -0.06, z, 0.38, 0.02, '#3a2e3a', {ink: 0.01}); w.cyl(x, -0.05, z, 0.3, 0.02, '#4a3a48', {ink: false}); }
  for (const x of [-20, -4, 11, 28]) { w.box(x, -0.06, 4.7, 0.9, 0.02, 0.4, '#2a2030', {ink: 0.01}); for (let k = 0; k < 6; k++) w.box(x - 0.35 + k * 0.14, -0.05, 4.7, 0.04, 0.02, 0.36, '#5a4a58', {ink: false}); }
  // lamps + trees + street furniture
  for (const x of LAMPS_F) lamp(w, x, 4.05);
  for (const x of LAMPS_N) lamp(w, x, 12.95);
  for (const x of TREES_F) tree(w, x, 3.4, r);
  for (const x of TREES_N) tree(w, x, 13.8, r);
  // hydrant
  const hy = (x: number, z: number) => { w.cyl(x, 0.3, z, 0.15, 0.6, '#c83a3a'); w.sphere(x, 0.62, z, 0.15, '#c83a3a'); w.cyl(x, 0.4, z, 0.06, 0.4, '#c83a3a', {rot: [0, 0, Math.PI / 2]}); w.cyl(x, 0.66, z, 0.04, 0.12, '#e8d0a0'); w.solid(x - 0.2, x + 0.2, 0, 0.7, z - 0.2, z + 0.2, 'hydrant'); };
  hy(7.5, 4.0); hy(-6.5, 13.2);
  // newspaper boxes + mailbox
  for (const [k, col] of [['#2a6ac0', 0], ['#e8b040', 1], ['#c83a3a', 2]].map((v, i) => [i, v[0]] as const)) { const x = -6.4 + k * 0.62; w.boxB(x, 0, 3.75, 0.52, 1.05, 0.48, col); w.box(x, 0.8, 3.995, 0.4, 0.3, 0.02, '#e8eef8', {ink: false}); w.solid(x - 0.27, x + 0.27, 0, 1.05, 3.5, 4.0, 'newsbox'); }
  w.boxB(-11.5, 0, 3.9, 0.55, 1.15, 0.55, '#2a4a9a'); w.cyl(-11.5, 1.15, 3.9, 0.28, 0.55, '#2a4a9a', {rot: [Math.PI / 2, 0, 0], seg: 16}); w.solid(-11.8, -11.2, 0, 1.4, 3.6, 4.2, 'mailbox');
  // bike rack + two bikes
  for (let k = 0; k < 4; k++) w.box(9.6 + k * 0.5, 0.42, 3.3, 0.05, 0.84, 0.6, '#2a2a3a', {ink: 0.01});
  const bike = (x: number, col: string) => { for (const dz of [-0.45, 0.45]) { w.cyl(x, 0.36, 3.3 + dz, 0.34, 0.04, '#1e1a24', {rot: [0, 0, Math.PI / 2], ink: false, seg: 20}); w.cyl(x, 0.36, 3.3 + dz, 0.3, 0.05, '#3a3040', {rot: [0, 0, Math.PI / 2], ink: false}); }
    w.box(x, 0.62, 3.3, 0.05, 0.05, 0.9, col, {ink: 0.01}); w.box(x, 0.5, 3.05, 0.05, 0.5, 0.05, col, {rot: [0.5, 0, 0], ink: 0.01}); w.box(x, 0.86, 2.85, 0.4, 0.04, 0.04, '#2a2030', {ink: false}); w.box(x, 0.84, 3.6, 0.12, 0.05, 0.22, '#2a2030', {ink: false}); };
  bike(9.85, '#d84a5a'); bike(10.85, '#3aa8c0'); w.solid(9.4, 11.3, 0, 1.0, 2.8, 3.8, 'bikes');
  // traffic lights at the crosswalk
  const tl = (x: number, z: number, ry: number) => { w.cyl(x, 1.8, z, 0.07, 3.6, '#2a2a3a'); w.box(x, 3.3, z, 0.36, 1.0, 0.3, '#2a2a3a', {rot: [0, ry, 0]});
    const [ox, oz] = [Math.sin(ry) * 0.16, Math.cos(ry) * 0.16]; w.sphere(x + ox, 3.62, z + oz, 0.1, '#5a2a2a', {ink: false}); w.sphere(x + ox, 3.3, z + oz, 0.1, '#5a4a2a', {ink: false}); w.sphere(x + ox, 2.98, z + oz, 0.11, '#5affb0', {glow: true, ink: false});
    w.solid(x - 0.15, x + 0.15, 0, 3.8, z - 0.15, z + 0.15, 'traffic light'); };
  tl(21.4, 4.2, 0); tl(26.6, 12.8, Math.PI);
  // near-sidewalk foreground dressing: planters, bollards, a bench, a sandwich board
  for (const x of PLANTERS) { w.box(x, 0.35, 13.4, 1.6, 0.7, 0.7, '#8a5a4a', {map: T.planks(), uv: [1, 0.7]}); for (let k = 0; k < 6; k++) w.sphere(x - 0.6 + k * 0.24, 0.8 + r() * 0.15, 13.4 + (r() - 0.5) * 0.3, 0.2 + r() * 0.08, ['#3a6a62', '#5a4a6a', '#d8607a', '#f2c24a'][Math.floor(r() * 4)], {ink: 0.015}); w.solid(x - 0.8, x + 0.8, 0, 1.0, 13.05, 13.75, 'planter'); }
  for (let x = -40; x < 40; x += 5.5) if (Math.abs(x - 2.5) > 1.5 && Math.abs(x + 7) > 1.5 && Math.abs(x - 13.5) > 1.5) { w.cyl(x, 0.45, 12.85, 0.09, 0.9, '#2a2a3a'); w.cyl(x, 0.92, 12.85, 0.1, 0.06, '#d8b060', {ink: false}); }
  w.box(-2.5, 0.48, 15.4, 2.2, 0.06, 0.5, '#c8844a', {map: T.planks(), uv: [1, 0.5]}); for (const x of [-3.4, -1.6]) w.box(x, 0.24, 15.4, 0.08, 0.48, 0.45, '#2a2a3a'); w.box(-2.5, 0.8, 15.62, 2.2, 0.5, 0.06, '#c8844a', {map: T.planks(), uv: [1, 0.5]});
  w.box(-9.4, 0.55, 3.0, 0.7, 1.0, 0.05, '#2a2030', {rot: [0.18, 0.3, 0]}); w.card(-9.38, 0.58, 3.04, 0.6, 0.8, 0.3, texSign([['TODAY', 0.9, '#fff6e0'], ['FRESH', 0.9, '#ffcf7a'], ['BAGELS', 0.9, '#fff6e0']], '#2d4036', {w: 256, h: 340}), {rot: [0.18, 0, 0]});
  // litter + leaves near the curbs and in the gutters (small, unlinked: no ink)
  const lc = ['#d8843a', '#c8423a', '#e8b040', '#8a5a3a', '#f2e6d0', '#6a4a5a'];
  for (let i = 0; i < 1400; i++) { const nearSide = r() < 0.55, z = nearSide ? 12.7 + r() * 3.0 : 0.3 + r() * 4.0 + (r() < 0.3 ? 4.3 : 0), x = (r() - 0.5) * 90;
    const s = 0.05 + r() * 0.09; w.box(x, 0.005 + r() * 0.01, z, s, 0.012, s * 0.7, lc[Math.floor(r() * 6)], {ink: false, rot: [0, r() * 3, 0], shadow: false}); }
  for (let i = 0; i < 40; i++) { const x = (r() - 0.5) * 80, z = r() < 0.5 ? 4.8 + r() * 0.5 : 12.0 + r() * 0.4; w.box(x, -0.062, z, 0.4 + r() * 0.8, 0.004, 0.15 + r() * 0.25, '#6a5a8a', {ink: false, rot: [0, r(), 0]}); }   // puddles in the gutters: lighter (sky reflection), never holes
}

function skyline(w: WB, r: () => number) {
  // mid-distance towers behind the block (lit windows), and near-side facades (seen on reverse shots)
  for (let i = 0; i < 16; i++) { const x = -60 + i * 8 + r() * 3, h = 18 + r() * 26, d = -16 - r() * 18, wd = 5 + r() * 4;
    w.box(x, h / 2, d, wd, h, 5, ['#4a2a5a', '#3a2450', '#55305e', '#432856'][i % 4], {ink: 0.05});
    for (let fl = 1; fl < h / 3; fl++) for (let k = 0; k < Math.floor(wd / 1.5); k++) if (r() < 0.35) w.box(x - wd / 2 + 0.75 + k * 1.5, fl * 3, d + 2.52, 0.6, 0.9, 0.02, r() < 0.7 ? '#ffc87a' : '#ff9a6a', {glow: true, ink: false}); }
  for (let i = 0; i < 8; i++) { const x0 = -40 + i * 10, h = 9 + r() * 8; w.box(x0 + 5, h / 2, 20.5, 9.9, h, 8, '#ffffff', {map: [T.brickRed, T.stuccoTeal, T.brickBrown, T.stuccoOchre][i % 4](), uv: [1, 1], ink: 0.04});
    for (let fl = 0; fl < 3; fl++) for (let k = 0; k < 3; k++) w.card(x0 + 2 + k * 3, 2 + fl * 3, 16.48, 1.1, 1.6, Math.PI, r() < 0.4 ? T.winLit() : T.winDark(), {glow: false}); }
}

/** the static set, built once */
export function buildBusline(): {group: THREE.Group; solids: [number, number, number, number, number, number, string][]} {
  const w = new WB(), r = rng(42);
  BLDS.forEach((b) => building(w, b, r));
  fireEscape(w, -13.2, -9.2, 4);
  // water tower on the pharmacy roof
  { const H = bldTop(BLDS[2]), x = -8, z = -4; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) w.cyl(x + a * 0.9, H + 1.2, z + b * 0.9, 0.07, 2.4, '#3a2a3a');
    w.cyl(x, H + 3.4, z, 1.3, 2.4, '#ffffff', {map: T.planksDark(), uv: [1, 1]}); w.cyl(x, H + 5.0, z, 0.1, 0.9, '#5a3a3a', {r2: 1.45}); }
  shelter(w); streetBits(w, r); skyline(w, r);
  for (const [x, col] of CARS) {
    const c = car(w, x, 11.4, 0, col, r); w.solid(x - 2.2, x + 2.2, 0, 1.5, 10.4, 12.4, 'parked car'); for (const m of c.children) w.B.set('car' + x + m.uuid, {geos: [(m as THREE.Mesh).geometry], mat: (m as THREE.Mesh).material as THREE.Material, cast: true}); }
  for (const [x, col] of CARS_F) { const c = car(w, x, 5.6, Math.PI, col, r); for (const m of c.children) w.B.set('carF' + x + m.uuid, {geos: [(m as THREE.Mesh).geometry], mat: (m as THREE.Mesh).material as THREE.Material, cast: true}); }
  const group = w.build();
  // painted sky (the Amber sky of the IFVERSE look) on a far cylinder + cap
  const skyT = paintSky(LOOK_SKY.day); skyT.repeat.set(2, 1);
  const sky = new THREE.Mesh(new THREE.CylinderGeometry(190, 190, 150, 48, 1, true), new THREE.MeshBasicMaterial({map: skyT, side: THREE.BackSide, fog: false})); sky.position.set(0, 55, 10); group.add(sky);
  const cap = new THREE.Mesh(new THREE.CircleGeometry(190, 32), new THREE.MeshBasicMaterial({color: LOOK_SKY.day.cap, side: THREE.DoubleSide, fog: false})); cap.rotation.x = Math.PI / 2; cap.position.set(0, 130, 10); group.add(cap);
  return {group, solids: w.solids};
}

/** the set + practical lights; the bus (x position, door 0..1) is optional */
export const Busline: React.FC<{bus?: {x: number; z?: number} | null}> = ({bus}) => {
  const set = useMemo(buildBusline, []), busG = useMemo(() => busGroup(), []);
  return (<>
    <primitive object={set.group} />
    {bus && <primitive object={busG} position={[bus.x, 0, bus.z ?? 6.2]} />}
    {/* a warm pool under every shop awning: the sidewalk in front of each shop is lit like a stage (shopfronts sit in the building's shade) */}
    {BLDS.map((b, i) => <pointLight key={'shop' + i} position={[(b.x0 + b.x1) / 2, 2.5, 2.2]} intensity={16} distance={8} decay={2} color="#ffcf96" />)}
    <pointLight position={[-4, 4.2, 5.0]} intensity={18} distance={11} decay={2} color="#ffc878" />
    <pointLight position={[6, 4.2, 5.0]} intensity={18} distance={11} decay={2} color="#ffc878" />
    <pointLight position={[1.9, 1.4, 2.4]} intensity={1.5} distance={3} decay={2} color="#ff9a7a" />
  </>);
};
/** the same solids without building any texture (the gates run in node, where there is no canvas) */
type Box = [number, number, number, number, number, number, string];
export function buslineSolids(): Box[] {
  const o: Box[] = [];
  for (const b of BLDS) o.push([b.x0, b.x1, 0, bldTop(b), -8.2, 0.3, 'building ' + b.name]);
  o.push([-2.2, 2.2, 0, 2.6, 1.45, 1.55, 'shelter glass'], [-2.25, -2.15, 0, 2.6, 1.45, 3.25, 'shelter post L'], [2.15, 2.25, 0, 2.6, 1.45, 3.25, 'shelter post R'],
    [-1.7, 0.9, 0, 0.5, 1.6, 2.2, 'stop bench'], [2.0, 2.3, 0, 2.4, 1.6, 3.1, 'ad box'], [-3.8, -3.6, 0, 3.0, 3.9, 4.1, 'stop pole'], [-3.2, -2.6, 0, 0.95, 3.6, 4.2, 'bin']);
  for (const x of LAMPS_F) o.push([x - 0.2, x + 0.2, 0, 4.7, 3.85, 4.25, 'lamp']); for (const x of LAMPS_N) o.push([x - 0.2, x + 0.2, 0, 4.7, 12.75, 13.15, 'lamp']);
  for (const x of TREES_F) o.push([x - 0.25, x + 0.25, 0, 3.0, 3.15, 3.65, 'tree']); for (const x of TREES_N) o.push([x - 0.25, x + 0.25, 0, 3.0, 13.55, 14.05, 'tree']);
  o.push([7.3, 7.7, 0, 0.7, 3.8, 4.2, 'hydrant'], [-6.7, -6.3, 0, 0.7, 13.0, 13.4, 'hydrant'], [-6.7, -4.9, 0, 1.05, 3.5, 4.0, 'newsboxes'], [-11.8, -11.2, 0, 1.4, 3.6, 4.2, 'mailbox'],
    [9.4, 11.3, 0, 1.0, 2.8, 3.8, 'bikes'], [21.25, 21.55, 0, 3.8, 4.05, 4.35, 'traffic light'], [26.45, 26.75, 0, 3.8, 12.65, 12.95, 'traffic light'], [-3.7, -1.3, 0, 1.0, 15.1, 15.7, 'bench'], [-9.8, -9.0, 0, 1.0, 2.8, 3.2, 'sandwich board']);
  for (const x of PLANTERS) o.push([x - 0.8, x + 0.8, 0, 1.0, 13.05, 13.75, 'planter']);
  for (const [x] of CARS) o.push([x - 2.2, x + 2.2, 0, 1.5, 10.4, 12.4, 'parked car']);
  for (const [x] of CARS_F) o.push([x - 2.2, x + 2.2, 0, 1.5, 4.6, 6.6, 'parked car']);
  for (let i = 0; i < 8; i++) o.push([-40 + i * 10, -30 + i * 10, 0, 9, 16.5, 24.5, 'near building']);
  return o;
}
