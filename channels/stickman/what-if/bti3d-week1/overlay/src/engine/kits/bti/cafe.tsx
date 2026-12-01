// BTI world B: "Cafe" - a corner coffee shop at dusk, inside + its street front.
// Interior x -6..6, z -5 (back wall) .. 3 (glass front), ceiling 3.6. Outside: sidewalk z 3..7, curb 7, road 7..12.
// Places: 'counter' (-2.5, -1.9) customer side, 'barista' (-2.5, -4.2) behind the counter, 'table' (2.6, -0.6),
//         'window' (0, 2.2) window bar, 'door' (4.6, 2.4), 'outside' (1, 4.8) on the sidewalk.
// Theme: deep teal room, cream wainscot, amber pendant lamps; dusk sky through the glass.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {WB, T, rng, texSign, texPoster, texShop, texBrick, type V3} from './kit';
import {car} from './busline';
import {paintSky} from '../downtown/town';
import {LOOK_SKY} from '../../look/look';
import {drawTiles} from '../../look/draw';

export const CAFE_PLACES: Record<string, V3> = {counter: [-2.5, 0, -1.9], barista: [-2.5, 0, -4.2], table: [2.6, 0, -0.6], window: [0, 0, 2.2], door: [4.6, 0, 2.4], outside: [1, 0, 4.8]};
type Box = [number, number, number, number, number, number, string];
const TABLES: [number, number][] = [[2.6, -0.9], [4.6, -2.8], [0.6, -0.2], [4.4, 0.9]];
const TEAL = '#1f6a6e', CREAM = '#f2e4cc', WOOD = '#9a5a3a', DARK = '#2a2030', BRASS = '#d8a84a';

/** chalk menu board with real lines */
const menuTex = () => { const c = document.createElement('canvas'); c.width = 768; c.height = 512; const g = c.getContext('2d')!; const rr = rng(31);
  g.fillStyle = '#2d4036'; g.fillRect(0, 0, 768, 512); for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(255,255,255,${rr() * 0.06})`; g.fillRect(rr() * 768, rr() * 512, 2 + rr() * 6, 1 + rr() * 2); } g.fillStyle = '#f6f1e4'; g.textAlign = 'left'; g.font = '700 46px Permanent Marker, Poppins, sans-serif'; g.fillText('COFFEE', 40, 70);
  const items: [string, string][] = [['espresso', '2.50'], ['flat white', '3.80'], ['latte', '4.20'], ['cocoa', '3.50'], ['tea', '2.20'], ['croissant', '2.90']];
  g.font = '600 32px Poppins, sans-serif'; items.forEach(([n, p], i) => { g.fillStyle = '#f6f1e4'; g.fillText(n, 50, 130 + i * 58); g.fillStyle = '#ffcf7a'; g.fillText(p, 560, 130 + i * 58); });
  g.strokeStyle = '#f6f1e4'; g.lineWidth = 3; g.beginPath(); g.moveTo(40, 90); g.lineTo(300, 90); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
/** framed picture */
const picTex = (seed: number) => { const c = document.createElement('canvas'); c.width = 128; c.height = 160; const g = c.getContext('2d')!; const r = rng(seed);
  const gr = g.createLinearGradient(0, 0, 0, 160); gr.addColorStop(0, ['#f2a86a', '#6aa8c8', '#e87a8a'][seed % 3]); gr.addColorStop(1, ['#7a3a5a', '#2a3a6a', '#3a2a5a'][seed % 3]); g.fillStyle = gr; g.fillRect(0, 0, 128, 160);
  g.fillStyle = 'rgba(255,240,210,.85)'; g.beginPath(); g.arc(40 + r() * 50, 50 + r() * 30, 14 + r() * 10, 0, 7); g.fill(); g.fillStyle = 'rgba(30,14,40,.6)'; g.beginPath(); g.moveTo(0, 160); g.lineTo(0, 110); g.lineTo(50, 80 + r() * 20); g.lineTo(90, 105); g.lineTo(128, 90); g.lineTo(128, 160); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const rep = (t: THREE.Texture) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

function chair(w: WB, x: number, z: number, ry: number) {
  const dx = Math.sin(ry), dz = Math.cos(ry);
  w.cyl(x, 0.46, z, 0.22, 0.05, WOOD, {seg: 18}); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) w.cyl(x + a * 0.14, 0.22, z + b * 0.14, 0.022, 0.44, DARK, {ink: 0.008});
  w.box(x - dx * 0.2, 0.75, z - dz * 0.2, 0.42, 0.5, 0.04, WOOD, {rot: [0, ry, 0], ink: 0.012}); for (const s of [-1, 1]) w.cyl(x - dx * 0.2 + Math.cos(ry) * s * 0.18, 0.62, z - dz * 0.2 - Math.sin(ry) * s * 0.18, 0.02, 0.3, DARK, {ink: 0.006});
}
function cup(w: WB, x: number, y: number, z: number, col = '#f6efe2') { w.cyl(x, y + 0.05, z, 0.045, 0.1, col, {ink: 0.006, r2: 0.05}); w.cyl(x, y + 0.098, z, 0.042, 0.004, '#6a3a22', {ink: false}); w.cyl(x, y + 0.006, z, 0.08, 0.012, col, {ink: 0.005}); }

function interior(w: WB, r: () => number) {
  const tiles = rep(drawTiles()); tiles.repeat.set(1, 1);
  w.box(0, -0.05, -1, 12.4, 0.1, 8.4, '#ffffff', {map: tiles, uv: [1, 1], ink: false});
  // walls: teal plaster above a cream panelled wainscot; ceiling with beams
  for (const [x, z, wd, d] of [[0, -5.1, 12.4, 0.2], [-6.1, -1, 0.2, 8.4], [6.1, -1, 0.2, 8.4]] as [number, number, number, number][]) {
    w.box(x, 2.25, z, wd, 2.7, d, '#ffffff', {map: T.stuccoTeal(), uv: [1, 1], ink: 0.03}); w.box(x, 0.5, z, wd, 1.0, d + 0.02, CREAM, {ink: 0.02}); w.box(x, 1.02, z, wd, 0.06, d + 0.08, WOOD, {ink: 0.012}); }
  for (let k = 0; k < 10; k++) w.box(-5.5 + k * 1.22, 0.5, -4.98, 0.04, 0.8, 0.02, '#d8c8b0', {ink: false});   // wainscot panel lines
  w.box(0, 3.65, -1, 12.4, 0.1, 8.4, '#3a2a3a', {ink: false}); for (let k = 0; k < 5; k++) w.box(-5 + k * 2.5, 3.5, -1, 0.22, 0.22, 8.2, WOOD, {ink: 0.02});
  w.solid(-6.3, 6.3, 0, 3.7, -5.3, -4.95, 'back wall'); w.solid(-6.3, -5.95, 0, 3.7, -5.3, 3, 'left wall'); w.solid(5.95, 6.3, 0, 3.7, -5.3, 3, 'right wall');
  // ---- counter (x -5.6..0.4, z -3.6..-2.8): planked front, marble top, pastry case, machine, grinder, register, tip jar ----
  w.box(-2.6, 0.425, -3.2, 6.0, 0.85, 0.8, '#ffffff', {map: T.planks(), uv: [1, 1.1]}); w.box(-2.6, 0.88, -3.15, 6.2, 0.06, 0.95, '#efe6da', {ink: 0.015});
  w.box(-2.6, 0.06, -2.78, 6.0, 0.12, 0.04, DARK, {ink: false}); w.solid(-5.7, 0.5, 0, 0.95, -3.7, -2.65, 'counter');
  // pastry case: glass box with trays of croissants + muffins, lit inside
  w.box(-0.7, 1.2, -3.1, 1.3, 0.6, 0.7, '#cfe6ff', {glass: true, ink: false}); w.box(-0.7, 0.92, -3.1, 1.32, 0.04, 0.72, DARK); w.box(-0.7, 1.51, -3.1, 1.32, 0.04, 0.72, DARK);
  for (const y of [0.97, 1.23]) { w.box(-0.7, y, -3.1, 1.2, 0.02, 0.6, '#c8c0b8', {ink: false}); for (let k = 0; k < 5; k++) w.sphere(-1.18 + k * 0.24, y + 0.05, -3.1 + (r() - 0.5) * 0.2, 0.07, y < 1.05 ? '#e0a050' : '#8a4a3a', {sy: 0.55, ink: 0.006}); }
  w.box(-0.7, 1.47, -3.1, 1.2, 0.03, 0.6, '#fff2d0', {glow: true, ink: false});
  // espresso machine: chrome body, group heads, portafilters, steam wands, cups stacked on top
  w.box(-3.6, 1.2, -3.35, 1.1, 0.6, 0.5, '#c8c8d8'); w.box(-3.6, 1.2, -3.09, 0.9, 0.36, 0.02, '#8a2a3a', {ink: false});
  for (const dx of [-0.28, 0.28]) { w.cyl(-3.6 + dx, 1, -3.02, 0.06, 0.12, '#2a2030'); w.box(-3.6 + dx, 0.95, -2.92, 0.05, 0.03, 0.22, '#2a2030', {ink: 0.005}); }
  w.cyl(-3.05, 1.1, -3.0, 0.012, 0.35, '#c8c8d8', {rot: [0.3, 0, 0], ink: 0.004}); for (let k = 0; k < 6; k++) cup(w, -3.95 + (k % 3) * 0.14, 1.5 + Math.floor(k / 3) * 0.1, -3.4);
  w.cyl(-4.5, 1.1, -3.35, 0.1, 0.38, '#2a2030'); w.cyl(-4.5, 1.37, -3.35, 0.12, 0.2, '#6a3a22', {r2: 0.06}); w.cyl(-4.5, 1.48, -3.35, 0.12, 0.02, '#c8c8d8');   // grinder + hopper
  w.box(-1.8, 1.02, -3.2, 0.36, 0.22, 0.32, '#2a2030'); w.box(-1.8, 1.17, -3.12, 0.3, 0.16, 0.03, '#6affc0', {glow: true, ink: false, rot: [-0.4, 0, 0]});   // register + screen
  w.cyl(-1.35, 0.99, -2.85, 0.06, 0.16, '#cfe6ff', {glass: true, ink: false}); w.card(-1.35, 1.02, -2.79, 0.1, 0.06, 0, texSign([['TIPS', 1.6, '#2a2030']], '#f2e4cc', {w: 128, h: 64}));
  for (let k = 0; k < 3; k++) w.box(-5.2 + k * 0.3, 0.99, -2.95, 0.18, 0.16, 0.12, ['#c8423a', '#e8b040', '#3a8a8a'][k], {ink: 0.006});   // syrups
  // back wall: menu boards, shelves of mugs + coffee bags, a clock, the kitchen door
  const menu = menuTex(); w.box(-3.0, 2.75, -4.98, 2.5, 1.5, 0.05, WOOD); w.card(-3.0, 2.75, -4.94, 2.35, 1.38, 0, menu);
  w.box(-0.6, 2.75, -4.98, 1.4, 1.5, 0.05, WOOD); w.card(-0.6, 2.75, -4.94, 1.28, 1.38, 0, texPoster('NEW', 'honey latte', '#2d4036', '#ffcf7a', 11));
  for (const y of [1.55, 2.0]) { w.box(-4.4, y, -4.85, 2.0, 0.05, 0.3, WOOD); for (let k = 0; k < 8; k++) { if (y > 1.8) w.box(-5.25 + k * 0.24, y + 0.13, -4.85, 0.16, 0.22, 0.1, ['#c8423a', '#3a2a2a', '#e8b040', '#2a6a8a'][k % 4], {ink: 0.006}); else cup(w, -5.25 + k * 0.24, y + 0.03, -4.85, ['#f6efe2', '#e87a6a', '#6aa8c8'][k % 3]); } }
  w.cyl(1.5, 2.9, -4.97, 0.3, 0.06, '#f6efe2', {rot: [Math.PI / 2, 0, 0], seg: 24}); w.box(1.5, 2.95, -4.92, 0.02, 0.18, 0.01, DARK, {ink: false}); w.box(1.57, 2.88, -4.92, 0.14, 0.02, 0.01, DARK, {ink: false});
  w.box(4.5, 1.15, -4.97, 1.1, 2.3, 0.06, WOOD); w.box(4.5, 1.7, -4.93, 0.5, 0.35, 0.02, '#ffd890', {glow: true, ink: false}); w.cyl(4.85, 1.1, -4.9, 0.04, 0.04, BRASS, {ink: false});
  // pendant lamps over the counter and tables (glowing bulbs under cone shades)
  for (const [x, z] of [[-4.2, -3.0], [-2.4, -3.0], [-0.6, -3.0], [2.6, -0.9], [4.6, -2.8], [0.6, -0.2], [4.4, 0.9]]) {
    w.cyl(x, 3.2, z, 0.008, 0.8, DARK, {ink: false}); w.cyl(x, 2.75, z, 0.32, 0.25, '#1f4a4e', {r2: 0.05, seg: 18}); w.sphere(x, 2.6, z, 0.09, '#ffe0a0', {glow: true, ink: false}); }
  // tables + chairs + cups / plates
  for (const [x, z] of TABLES) { w.cyl(x, 0.74, z, 0.42, 0.04, '#efe6da', {seg: 24}); w.cyl(x, 0.37, z, 0.05, 0.72, DARK); w.cyl(x, 0.02, z, 0.25, 0.04, DARK);
    for (const sd of [-1, 1]) chair(w, x + sd * 0.66, z + 0.12, 0);   // seats face the room's front: a seated (camera-facing) person never has the chair back across them
    cup(w, x - 0.12, 0.76, z + 0.05); w.cyl(x + 0.14, 0.77, z - 0.08, 0.12, 0.01, '#f6efe2', {ink: 0.005}); w.sphere(x + 0.14, 0.8, z - 0.08, 0.05, '#e0a050', {sy: 0.5, ink: 0.004});
    w.solid(x - 0.45, x + 0.45, 0, 0.8, z - 0.45, z + 0.45, 'table'); }
  // plants, coat rack, pictures, bookshelf on the right wall
  for (const [x, z, s] of [[5.5, -4.5, 1.0], [-5.5, 2.4, 0.8], [5.5, 2.3, 0.7]] as [number, number, number][]) { w.cyl(x, 0.28 * s, z, 0.26 * s, 0.56 * s, '#c86a4a', {r2: 0.3 * s}); w.cyl(x, 0.9 * s, z, 0.02, 0.9 * s, '#4a3a2a', {ink: false});
    for (let k = 0; k < 10; k++) w.sphere(x + (r() - 0.5) * 0.7 * s, (1.1 + r() * 0.9) * s, z + (r() - 0.5) * 0.6 * s, 0.17 * s, ['#3a7a62', '#2f6a58', '#4a8a6a'][k % 3], {sy: 0.6, ink: 0.008});
    w.solid(x - 0.35, x + 0.35, 0, 2.0 * s, z - 0.35, z + 0.35, 'plant'); }
  w.cyl(-5.6, 0.9, 0.6, 0.03, 1.8, DARK); for (let k = 0; k < 4; k++) w.box(-5.6 + Math.cos(k * 1.57) * 0.13, 1.72, 0.6 + Math.sin(k * 1.57) * 0.13, 0.2, 0.025, 0.025, DARK, {rot: [0, k * 1.57, 0.4], ink: false});
  w.box(-5.45, 1.35, 0.6, 0.3, 0.6, 0.5, '#c8423a', {ink: 0.012}); w.solid(-5.85, -5.3, 0, 1.8, 0.35, 0.85, 'coat rack');   // a red coat hanging
  for (let k = 0; k < 4; k++) { const z = -3.8 + k * 1.25; w.box(5.97, 2.2, z, 0.04, 0.72, 0.58, WOOD); w.card(5.94, 2.2, z, 0.5, 0.62, -Math.PI / 2, picTex(k + 2)); }
  for (let k = 0; k < 3; k++) { const y = 0.5 + k * 0.45; w.box(-5.85, y, -2.0, 0.3, 0.04, 1.6, WOOD); for (let j = 0; j < 9; j++) w.box(-5.85, y + 0.15, -2.7 + j * 0.16, 0.22, 0.24 + r() * 0.06, 0.1, ['#c8423a', '#e8b040', '#2a6a8a', '#6a3a5a', '#f2e4cc'][Math.floor(r() * 5)], {ink: 0.004}); }
  w.solid(-6.0, -5.65, 0, 1.6, -2.85, -1.15, 'bookshelf');
}

function front(w: WB, r: () => number) {
  // the glass front at z 3: brick piers, a low sill, mullions, glass, gold window lettering, the door at x 4.6
  for (const x of [-6.1, 6.1]) w.box(x, 1.85, 3.1, 0.6, 3.7, 0.4, '#ffffff', {map: T.brickRed(), uv: [1, 1]});
  w.box(0, 3.35, 3.1, 12.8, 0.9, 0.4, '#ffffff', {map: T.brickRed(), uv: [1, 1]}); w.box(-1, 0.25, 3.05, 10.2, 0.5, 0.3, CREAM);
  for (const x of [-5.75, -2.6, 0.6, 3.75]) w.box(x, 1.65, 3.05, 0.1, 2.9, 0.12, DARK, {ink: 0.012});
  w.box(-1, 2.92, 3.05, 10.2, 0.08, 0.12, DARK); w.box(-1, 1.65, 3.0, 9.4, 2.3, 0.02, '#cfe6ff', {glass: true, ink: false});
  w.card(-1, 2.3, 3.06, 4.2, 0.55, 0, texSign([["MIRA'S  COFFEE", 1.5, '#e8b040']], 'rgba(0,0,0,0)', {w: 1024, h: 140}), {alpha: true});
  w.box(4.85, 1.2, 3.05, 1.2, 2.4, 0.08, WOOD); w.box(4.85, 1.45, 3.0, 0.9, 1.6, 0.02, '#cfe6ff', {glass: true, ink: false}); w.cyl(4.38, 1.15, 2.95, 0.03, 0.3, BRASS, {ink: false});
  w.solid(-6.3, 4.2, 0, 3.7, 2.9, 3.3, 'glass front'); w.solid(5.4, 6.4, 0, 3.7, 2.9, 3.3, 'pier');
  // window bar inside + stools
  w.box(-1.5, 1.05, 2.65, 8.0, 0.06, 0.45, WOOD); for (let k = 0; k < 3; k++) w.box(-5 + k * 3.5, 0.52, 2.75, 0.06, 1.0, 0.25, DARK);
  for (let k = 0; k < 5; k++) { const x = -4.6 + k * 1.6; w.cyl(x, 0.72, 1.85, 0.17, 0.05, '#c8423a', {seg: 16}); w.cyl(x, 0.36, 1.85, 0.025, 0.7, DARK); w.cyl(x, 0.3, 1.85, 0.14, 0.015, DARK, {ink: false}); }
  w.solid(-5.6, 2.6, 0, 1.1, 2.4, 2.9, 'window bar');
  cup(w, -3.1, 1.08, 2.62); cup(w, 0.2, 1.08, 2.65, '#e87a6a');
  // outside: awning, sign, sidewalk with an A-board + a bistro table, lamp, curb, road, a parked car, buildings opposite
  w.box(-0.4, 3.05, 3.9, 11.6, 0.08, 1.7, '#c8423a', {rot: [0.3, 0, 0]}); for (let k = 0; k < 24; k++) w.box(-6 + k * 0.48, 2.72, 4.72, 0.24, 0.24, 0.03, k % 2 ? '#c8423a' : CREAM, {ink: false});
  w.box(-1, 3.6, 3.34, 4.8, 0.55, 0.08, DARK); w.card(-1, 3.6, 3.39, 4.6, 0.48, 0, texSign([["MIRA'S COFFEE", 1.8, '#ffcf7a']], '#2a2030', {w: 1024, h: 110}), {glow: true});
  w.box(0, -0.05, 5, 30, 0.1, 4, '#ffffff', {map: T.paving(), uv: [2, 2], ink: false}); w.box(0, 0, 7.0, 30, 0.16, 0.22, '#b8a8b0', {ink: 0.02});
  w.box(0, -0.12, 9.6, 30, 0.1, 5, '#ffffff', {map: T.asphalt(), uv: [4, 4], ink: false}); for (const dz of [-0.08, 0.08]) w.box(0, -0.065, 10.6 + dz, 30, 0.005, 0.1, '#e8b040', {ink: false});
  w.box(2.6, 0.5, 4.2, 0.6, 0.95, 0.05, DARK, {rot: [0.2, 0, 0]}); w.card(2.6, 0.52, 4.24, 0.5, 0.78, 0, texSign([['TODAY', 0.8, '#fff6e0'], ['HONEY', 0.8, '#ffcf7a'], ['LATTE', 0.8, '#fff6e0']], '#2d4036', {w: 256, h: 380}), {rot: [0.2, 0, 0]});
  w.cyl(-3.4, 0.72, 4.6, 0.3, 0.03, DARK, {seg: 18}); w.cyl(-3.4, 0.36, 4.6, 0.03, 0.72, DARK); for (const dx of [-0.5, 0.5]) chair(w, -3.4 + dx, 4.6, dx > 0 ? -1.57 : 1.57);
  w.solid(-4.1, -2.7, 0, 0.9, 4.2, 5.0, 'bistro table'); w.solid(2.3, 2.9, 0, 1.0, 4.0, 4.4, 'a-board');
  w.cyl(7.5, 2.3, 6.6, 0.06, 4.6, DARK); w.sphere(7.5, 4.45, 6.6, 0.2, '#ffd98a', {glow: true, ink: false}); w.cyl(7.5, 4.6, 6.6, 0.3, 0.2, DARK, {r2: 0.08});
  const c = car(w, -4, 8.3, 0, '#3a6ea5', r); for (const m of c.children) w.B.set('cafecar' + m.uuid, {geos: [(m as THREE.Mesh).geometry], mat: (m as THREE.Mesh).material as THREE.Material, cast: true});
  for (let i = 0; i < 5; i++) { const x0 = -14 + i * 6, h = 8 + r() * 6; w.box(x0 + 3, h / 2, 16, 5.9, h, 4, '#ffffff', {map: [T.brickBrown, T.stuccoOchre, T.brickCream, T.stuccoLilac, T.brickRed][i](), uv: [1, 1], ink: 0.04});
    w.card(x0 + 3, 1.6, 13.97, 4.6, 2.0, Math.PI, texShop((['deli', 'books', 'phones', 'laundry', 'pharmacy'] as const)[i], i), {glow: true});
    for (let fl = 1; fl < h / 3; fl++) for (let k = 0; k < 3; k++) w.card(x0 + 1.2 + k * 1.8, 1.2 + fl * 3, 13.97, 1.0, 1.5, Math.PI, r() < 0.45 ? T.winLit() : T.winDark()); }
  // leaves near the door + on the sidewalk
  const lc = ['#d8843a', '#c8423a', '#e8b040', '#8a5a3a', '#f2e6d0'];
  for (let i = 0; i < 400; i++) w.box((r() - 0.5) * 24, 0.005, 3.4 + r() * 3.5, 0.06 + r() * 0.06, 0.01, 0.05, lc[Math.floor(r() * 5)], {ink: false, rot: [0, r() * 3, 0], shadow: false});
}


function dressing(w: WB, r: () => number) {
  // subway tiles behind the counter (cream, dark grout) + a brass rail
  const sub = rep(texBrick('#efe8dc', '#6a5a5a', 21)); w.box(-2.6, 1.45, -4.96, 6.2, 0.9, 0.03, '#ffffff', {map: sub, uv: [0.5, 0.5], ink: false});
  w.box(-2.6, 1.92, -4.92, 6.2, 0.04, 0.06, BRASS, {ink: 0.006});
  // string lights along the right wall and over the window
  const sag = (x0: number, z0: number, x1: number, z1: number, y: number, n: number) => { for (let k = 0; k <= n; k++) { const t = k / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, yy = y - Math.sin(t * Math.PI * 3) ** 2 * 0.18;
    w.sphere(x, yy, z, 0.035, ['#ffd98a', '#ffb070', '#fff0c0'][k % 3], {glow: true, ink: false}); if (k < n) w.box((x + (x1 - x0) / n / 2), yy, z + (z1 - z0) / n / 2, Math.hypot(x1 - x0, z1 - z0) / n, 0.008, 0.008, DARK, {ink: false, rot: [0, -Math.atan2(z1 - z0, x1 - x0), 0]}); } };
  sag(5.9, -4.6, 5.9, 2.6, 3.25, 24); sag(-5.8, 2.75, 3.8, 2.75, 3.15, 30);
  // more pictures (a gallery wall on the left above the bookshelf) + a neon sign
  for (let k = 0; k < 5; k++) { const z = -4.2 + k * 0.9, y = 2.4 + (k % 2) * 0.35, s = 0.4 + (k % 3) * 0.12; w.box(-5.97, y, z, 0.04, s * 1.2, s, WOOD); w.card(-5.94, y, z, s * 0.85, s * 1.05, Math.PI / 2, picTex(k + 7)); }
  w.card(2.6, 2.6, -4.94, 1.6, 0.5, 0, texSign([['open late', 1.6, '#ff7ab0']], 'rgba(0,0,0,0)', {w: 512, h: 160, font: 'Permanent Marker, Poppins, sans-serif'}), {glow: true, alpha: true});
  // hanging plants from the beams
  for (const [x, z] of [[-5, -1.2], [-2.5, 1.2], [2.5, 1.6], [5, -0.5]]) { w.cyl(x, 3.15, z, 0.006, 0.6, DARK, {ink: false}); w.cyl(x, 2.78, z, 0.17, 0.22, '#d87a5a', {r2: 0.2});
    for (let k = 0; k < 9; k++) { const a = k * 0.7; w.sphere(x + Math.cos(a) * 0.18, 2.75 - (k % 3) * 0.16 - r() * 0.1, z + Math.sin(a) * 0.18, 0.07, ['#3a7a62', '#4a8a6a', '#2f6a58'][k % 3], {ink: 0.005}); } }
  // table dressing: sugar jar, napkin holder, a bud vase
  for (const [x, z] of TABLES) { w.cyl(x + 0.05, 0.81, z + 0.22, 0.04, 0.1, '#cfe6ff', {glass: true, ink: false}); w.cyl(x + 0.05, 0.87, z + 0.22, 0.042, 0.02, '#c8c8d8');
    w.box(x - 0.2, 0.8, z + 0.2, 0.12, 0.09, 0.05, '#c8c8d8', {ink: 0.004}); w.box(x - 0.2, 0.82, z + 0.2, 0.1, 0.07, 0.03, '#f6efe2', {ink: false});
    w.cyl(x + 0.25, 0.83, z + 0.15, 0.025, 0.14, '#6aa8c8', {ink: 0.004}); w.sphere(x + 0.25, 0.94, z + 0.15, 0.04, ['#e8504a', '#f2c24a', '#e87aa0'][Math.floor(r() * 3)], {ink: 0.004}); }
  // window bar dressing: cups, a laptop, a folded newspaper, a phone
  w.box(-4.2, 1.09, 2.62, 0.4, 0.02, 0.28, '#3a3a48', {ink: 0.004}); w.box(-4.2, 1.22, 2.5, 0.4, 0.26, 0.02, '#3a3a48', {rot: [-0.3, 0, 0], ink: 0.004}); w.box(-4.2, 1.22, 2.49, 0.34, 0.2, 0.005, '#8ab8ff', {glow: true, ink: false, rot: [-0.3, 0, 0]});
  w.box(1.4, 1.09, 2.66, 0.36, 0.02, 0.26, '#efe8dc', {ink: 0.003, rot: [0, 0.3, 0]}); cup(w, 1.9, 1.08, 2.62, '#6aa8c8');
  // counter dressing: cookie jar, to-go cup stacks, a cake stand with a dome
  w.cyl(-5.2, 1.02, -2.95, 0.11, 0.22, '#cfe6ff', {glass: true, ink: false}); for (let k = 0; k < 4; k++) w.cyl(-5.2, 0.95 + k * 0.045, -2.95, 0.08, 0.02, '#c8844a', {ink: false});
  for (let k = 0; k < 3; k++) w.cyl(-2.2 + k * 0.14, 1.03, -3.45, 0.045, 0.28, '#f2e4cc', {r2: 0.05, ink: 0.004});
  w.cyl(0.0, 0.95, -2.95, 0.02, 0.12, '#c8c8d8', {ink: false}); w.cyl(0.0, 1.02, -2.95, 0.18, 0.02, '#f6efe2', {ink: 0.004}); w.sphere(0.0, 1.1, -2.95, 0.13, '#e8a0b0', {sy: 0.6, ink: 0.004}); w.sphere(0.0, 1.12, -2.95, 0.19, '#dff0ff', {glass: true, ink: false});
  // a plant shelf above the windows, inside
  w.box(-1, 2.98, 2.7, 9.8, 0.05, 0.25, WOOD); for (let k = 0; k < 12; k++) { const x = -5.5 + k * 0.85; w.cyl(x, 3.08, 2.7, 0.07, 0.14, ['#d87a5a', '#f2e4cc', '#6aa8c8'][k % 3], {r2: 0.08, ink: 0.004}); w.sphere(x, 3.2, 2.7, 0.1, ['#3a7a62', '#4a8a6a'][k % 2], {ink: 0.005}); }
}

export function buildCafe() {
  const w = new WB(), r = rng(77); interior(w, r); front(w, r); dressing(w, r);
  const group = w.build();
  const skyT = paintSky(LOOK_SKY.day); skyT.repeat.set(2, 1);
  const sky = new THREE.Mesh(new THREE.CylinderGeometry(120, 120, 120, 48, 1, true), new THREE.MeshBasicMaterial({map: skyT, side: THREE.BackSide, fog: false})); sky.position.set(0, 40, 0); group.add(sky);
  return {group, solids: w.solids};
}
export function cafeSolids(): Box[] {
  const o: Box[] = [[-6.3, 6.3, 0, 3.7, -5.3, -4.95, 'back wall'], [-6.3, -5.95, 0, 3.7, -5.3, 3, 'left wall'], [5.95, 6.3, 0, 3.7, -5.3, 3, 'right wall'],
    [-5.7, 0.5, 0, 0.95, -3.7, -2.65, 'counter'], [-4.2, -3.0, 0.85, 1.55, -3.65, -3.05, 'espresso machine'], [-2.05, -1.55, 0.85, 1.2, -3.4, -3.0, 'till'], [-6.3, 4.2, 0, 3.7, 2.9, 3.3, 'glass front'], [5.4, 6.4, 0, 3.7, 2.9, 3.3, 'pier'], [-5.6, 2.6, 0, 1.1, 2.4, 2.9, 'window bar'],
    [-5.85, -5.3, 0, 1.8, 0.35, 0.85, 'coat rack'], [-6.0, -5.65, 0, 1.6, -2.85, -1.15, 'bookshelf'], [-4.1, -2.7, 0, 0.9, 4.2, 5.0, 'bistro table'], [2.3, 2.9, 0, 1.0, 4.0, 4.4, 'a-board'],
    [5.15, 5.85, 0, 2.0, -4.85, -4.15, 'plant'], [-5.85, -5.15, 0, 1.6, 2.05, 2.75, 'plant'], [5.15, 5.85, 0, 1.4, 1.95, 2.65, 'plant'], [-6.2, -1.8, 0, 1.5, 7.4, 9.2, 'parked car']];
  for (const [x, z] of TABLES) o.push([x - 0.45, x + 0.45, 0, 0.8, z - 0.45, z + 0.45, 'table']);
  // 2026-12-01: chairs are solid for the camera too (a camera inside a chair back filled a whole hook frame)
  for (const [x, z] of TABLES) for (const sd of [-1, 1]) o.push([x + sd * 0.66 - 0.25, x + sd * 0.66 + 0.25, 0, 1.0, z + 0.12 - 0.3, z + 0.12 + 0.25, 'chair']);
  return o;
}
/** the cafe set + warm practical lights (interior: no sun, lamps + a purple fill) */
export const Cafe: React.FC = () => {
  const set = useMemo(buildCafe, []);
  return (<>
    <primitive object={set.group} />
    {[[-2.4, -3.0], [2.6, -0.9], [4.6, -2.8], [0.6, -0.2]].map(([x, z], i) => <pointLight key={i} position={[x, 2.4, z]} intensity={9} distance={7} decay={2} color="#ffc878" />)}
    <pointLight position={[0, 3.0, -1.5]} intensity={5} distance={12} decay={2} color="#8a7ae0" />
  </>);
};
