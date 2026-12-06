// BTI worlds v2 (2026-12-06): five story sets for the week of Dec 7, built with the WB kit (inked toon parts, painted canvas surfaces).
// Each set has its own local origin and sits far along x (never in view together; a story cuts between them).
// The camera lives on +z (az 0 = looking toward -z). Interiors have no ceiling (stage sets) and a solid front wall far out on +z.
//   PARK   x 600   Elm Park: path along x (z -0.5..2.5), benches facing +z at z -1.2, lamps, big trees, pond, fountain, swings, hedges, skyline
//   HOME   x 900   family flat: kitchen + dining (x -7..-1), living room (x 1..7), window wall at z -5, front wall z 12
//   HOSP   x 1200  hospital double room: bed A (x -3.2), bed B (x 3.2), window between (pigeons land on the sill outside), door right
//   SCHOOL x 1500  classroom: chalkboard on the back wall, teacher desk, two rows of desks + chairs, windows on the left wall
//   ROOF   x 1800  apartment rooftop at night: parapet, water tower, string lights, chairs; across the gap (z -12) Mr Okoro's balcony
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {WB, T, rng, texSign, texPoster, texShop, texBrick, texStucco, texPlanks, texWindow, type V3} from './kit';
import {paintSky} from '../downtown/town';
import {LOOK_SKY} from '../../look/look';
import {drawTiles} from '../../look/draw';

type Box = [number, number, number, number, number, number, string];
import {PARK_X, HOME_X, HOSP_X, SCHOOL_X, ROOF_X, PARK_SEATS, HOME_SEATS, HOSP_SEATS, SCHOOL_SEATS, ROOF_SEATS, PLACES_SEATS} from './places_data';
export {PARK_X, HOME_X, HOSP_X, SCHOOL_X, ROOF_X, PLACES_SEATS};
const INKC = '#2a2230', WOOD = '#9a5a3a', DARK = '#2a2030', CREAM = '#f2e4cc', BRASS = '#d8a84a';
const sh = (o: Box[], dx: number): Box[] => o.map((b) => [b[0] + dx, b[1] + dx, b[2], b[3], b[4], b[5], b[6]] as Box);
const merge = (w: WB, g: THREE.Group, key: string) => { for (const m of g.children) w.B.set(key + m.uuid, {geos: [(m as THREE.Mesh).geometry], mat: (m as THREE.Mesh).material as THREE.Material, cast: true}); };
const skyRing = (group: THREE.Group, r = 150, y = 50) => {
  const skyT = paintSky(LOOK_SKY.day); skyT.repeat.set(2, 1);
  const sky = new THREE.Mesh(new THREE.CylinderGeometry(r, r, r, 48, 1, true), new THREE.MeshBasicMaterial({map: skyT, side: THREE.BackSide, fog: false})); sky.position.set(0, y, 0); group.add(sky);
  const cap = new THREE.Mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshBasicMaterial({color: LOOK_SKY.day.cap, side: THREE.DoubleSide, fog: false})); cap.rotation.x = Math.PI / 2; cap.position.set(0, y + r / 2 - 1, 0); group.add(cap);
};
const cvTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep = false) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
/** grass with blades, clover and worn patches; 1 repeat = 3 m */
const texGrass = (seed = 3) => cvTex(512, 512, (g) => { const r = rng(seed); g.fillStyle = '#6a8a4a'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '40,70,40' : '150,160,80'},${0.12 + r() * 0.12})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 60, 12 + r() * 30, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 5000; i++) { g.strokeStyle = ['#4a6a3a', '#7a9a52', '#8aa85a', '#5a7a42'][i % 4]; g.lineWidth = 1.5; const x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - 4 - r() * 6); g.stroke(); }
  for (let i = 0; i < 70; i++) { g.fillStyle = ['#f6efe2', '#f2c24a', '#e87aa0'][i % 3]; g.beginPath(); g.arc(r() * 512, r() * 512, 2 + r() * 2, 0, 7); g.fill(); } }, true);
/** gravel path, 1 repeat = 2 m */
const texGravel = (seed = 5) => cvTex(256, 256, (g) => { const r = rng(seed); g.fillStyle = '#c8a886'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3500; i++) { g.fillStyle = ['#a88a6a', '#e0c8a8', '#8a6a5a', '#f2dcc0'][i % 4]; const s = 1 + r() * 3; g.fillRect(r() * 256, r() * 256, s, s); } }, true);
/** water with ripples */
const texWater = () => cvTex(256, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5a7aa8'); gr.addColorStop(1, '#3a5a8a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const r = rng(8); g.strokeStyle = 'rgba(255,230,200,.45)'; g.lineWidth = 2; for (let i = 0; i < 40; i++) { const x = r() * 256, y = r() * 256; g.beginPath(); g.ellipse(x, y, 8 + r() * 20, 2 + r() * 3, 0, 0, Math.PI); g.stroke(); } }, true);
/** wallpaper: soft stripes with a small motif */
const texPaper = (base: string, stripe: string, seed = 2) => cvTex(256, 256, (g) => { const r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 32) { g.fillStyle = stripe; g.fillRect(x, 0, 10, 256); }
  for (let i = 0; i < 24; i++) { g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(16 + (i % 8) * 32 + 5, 20 + Math.floor(i / 8) * 90 + r() * 10, 4, 0, 7); g.fill(); } }, true);
const texLino = (a: string, b: string) => cvTex(256, 256, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 64, j * 64, 64, 64); }
  const r = rng(4); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.06})`; g.fillRect(r() * 256, r() * 256, 2, 2); } g.strokeStyle = 'rgba(40,30,40,.25)'; g.lineWidth = 2; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 64, 0); g.lineTo(k * 64, 256); g.moveTo(0, k * 64); g.lineTo(256, k * 64); g.stroke(); } }, true);
/** framed family photo */
const texPhoto = (seed: number) => cvTex(128, 160, (g) => { const r = rng(seed); const gr = g.createLinearGradient(0, 0, 0, 160); gr.addColorStop(0, ['#f2a86a', '#8ac0e0', '#e8a0b0', '#c8d880'][seed % 4]); gr.addColorStop(1, '#5a3a5a'); g.fillStyle = gr; g.fillRect(0, 0, 128, 160);
  const n = 1 + (seed % 3); for (let k = 0; k < n; k++) { const x = 30 + k * (70 / n) + r() * 10, s = 0.8 + r() * 0.4; g.fillStyle = '#16121c'; g.beginPath(); g.arc(x, 70, 16 * s, 0, 7); g.fill(); g.fillStyle = ['#3e9c4c', '#d8504a', '#9a7ad6', '#e8a23a'][(seed + k) % 4]; g.fillRect(x - 14 * s, 88, 28 * s, 60); g.fillStyle = '#fbf3e2'; g.fillRect(x - 6, 66, 3, 6); g.fillRect(x + 3, 66, 3, 6); } });
/** chalkboard with real writing */
const texBoard = () => cvTex(1024, 384, (g) => { const r = rng(12); g.fillStyle = '#2d4036'; g.fillRect(0, 0, 1024, 384); for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.05})`; g.fillRect(r() * 1024, r() * 384, 3 + r() * 9, 1 + r() * 3); }
  g.fillStyle = 'rgba(246,241,228,.92)'; g.font = '700 54px "Permanent Marker", Poppins, sans-serif'; g.fillText('Tuesday 8 Dec', 40, 70); g.font = '600 44px "Permanent Marker", Poppins, sans-serif';
  g.fillText('12 x 4 = 48', 60, 150); g.fillText('7 x 8 = 56', 60, 215); g.fillText('9 x 9 = ?', 60, 280); g.fillStyle = 'rgba(255,207,122,.95)'; g.fillText('Homework: p. 42', 600, 150);
  g.fillStyle = 'rgba(246,241,228,.9)'; g.beginPath(); g.arc(800, 260, 50, 0, 7); g.lineWidth = 5; g.strokeStyle = 'rgba(246,241,228,.85)'; g.stroke(); g.fillText(':)', 778, 275); });
/** heart monitor screen */
const texMonitor = () => cvTex(256, 160, (g) => { g.fillStyle = '#0e1a1e'; g.fillRect(0, 0, 256, 160); g.strokeStyle = '#6affc0'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 90);
  for (let x = 0; x < 256; x += 64) { g.lineTo(x + 20, 90); g.lineTo(x + 28, 40); g.lineTo(x + 36, 120); g.lineTo(x + 42, 90); g.lineTo(x + 64, 90); } g.stroke();
  g.fillStyle = '#6affc0'; g.font = '700 30px Poppins, sans-serif'; g.fillText('72', 190, 36); g.fillStyle = '#ffcf7a'; g.font = '700 22px Poppins, sans-serif'; g.fillText('98%', 20, 140); });
const texClock = (h: number, m: number) => cvTex(128, 128, (g) => { g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fillStyle = '#fbf3e0'; g.fill(); g.lineWidth = 6; g.strokeStyle = DARK; g.stroke();
  for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; g.fillStyle = DARK; g.fillRect(64 + Math.sin(a) * 50 - 2, 64 - Math.cos(a) * 50 - 2, 4, 4); }
  const hand = (a: number, l: number, w: number) => { g.lineWidth = w; g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + Math.sin(a) * l, 64 - Math.cos(a) * l); g.stroke(); };
  hand((h % 12 + m / 60) / 12 * 6.283, 30, 6); hand(m / 60 * 6.283, 46, 4); });
const texRug = () => cvTex(256, 256, (g) => { g.fillStyle = '#a8443a'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#f2c24a'; g.lineWidth = 10; g.strokeRect(14, 14, 228, 228); g.strokeStyle = '#f4ead6'; g.lineWidth = 4; g.strokeRect(34, 34, 188, 188);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { g.fillStyle = (i + j) % 2 ? '#2f6f73' : '#f2c24a'; g.beginPath(); g.moveTo(60 + i * 34, 50 + j * 34); g.lineTo(74 + i * 34, 64 + j * 34); g.lineTo(60 + i * 34, 78 + j * 34); g.lineTo(46 + i * 34, 64 + j * 34); g.fill(); } });

// ---------------- shared furniture ----------------
function lampPost(w: WB, x: number, z: number) { w.cyl(x, 1.9, z, 0.07, 3.8, DARK); w.cyl(x, 0.15, z, 0.16, 0.3, DARK); w.box(x, 3.9, z, 0.36, 0.5, 0.36, DARK); w.box(x, 3.85, z, 0.26, 0.36, 0.26, '#ffe0a0', {glow: true, ink: false}); w.cyl(x, 4.2, z, 0.26, 0.12, DARK, {r2: 0.05}); }
function bigTree(w: WB, x: number, z: number, s: number, r: () => number, cols = ['#5a7a42', '#4a6a3a', '#7a8a4a', '#c8843a']) {
  w.cyl(x, 1.4 * s, z, 0.22 * s, 2.8 * s, '#6a4a3a', {r2: 0.16 * s}); for (let k = 0; k < 3; k++) { const a = r() * 6.28; w.cyl(x + Math.cos(a) * 0.5 * s, 2.7 * s, z + Math.sin(a) * 0.5 * s, 0.07 * s, 1.3 * s, '#6a4a3a', {rot: [Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6]}); }
  for (let k = 0; k < 14; k++) w.sphere(x + (r() - 0.5) * 2.6 * s, (3.2 + r() * 1.8) * s, z + (r() - 0.5) * 2.2 * s, (0.7 + r() * 0.5) * s, cols[Math.floor(r() * cols.length)], {sy: 0.8, ink: 0.03});
}
function parkBench(w: WB, x: number, z: number, ry = 0) {
  const c = Math.cos(ry), s = Math.sin(ry);
  w.box(x, 0.45, z, 2.0, 0.06, 0.48, WOOD, {rot: [0, ry, 0], map: T.planks(), uv: [1, 0.5]});
  w.box(x - s * 0.24, 0.78, z - c * 0.24, 2.0, 0.42, 0.06, WOOD, {rot: [0.12 * c, ry, 0], map: T.planks(), uv: [1, 0.4]});
  for (const d of [-0.85, 0.85]) { w.box(x + c * d, 0.22, z - s * d, 0.08, 0.44, 0.5, DARK, {rot: [0, ry, 0]}); w.box(x + c * d - s * 0.24, 0.62, z - s * d - c * 0.24, 0.06, 0.4, 0.06, DARK, {rot: [0, ry, 0]}); }
}
function pot(w: WB, x: number, z: number, s: number, r: () => number, col = '#c86a4a') { w.cyl(x, 0.25 * s, z, 0.25 * s, 0.5 * s, col, {r2: 0.3 * s}); for (let k = 0; k < 9; k++) w.sphere(x + (r() - 0.5) * 0.6 * s, (0.6 + r() * 0.6) * s, z + (r() - 0.5) * 0.5 * s, 0.17 * s, ['#3a7a62', '#4a8a6a', '#2f6a58'][k % 3], {sy: 0.7, ink: 0.008}); }
function chairW(w: WB, x: number, z: number, ry: number, col = WOOD, seatH = 0.46) {
  const dx = Math.sin(ry), dz = Math.cos(ry);
  w.box(x, seatH, z, 0.46, 0.05, 0.44, col, {rot: [0, ry, 0]}); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) w.cyl(x + a * 0.19, seatH / 2, z + b * 0.18, 0.022, seatH, DARK, {ink: 0.008});
  w.box(x - dx * 0.21, seatH + 0.3, z - dz * 0.21, 0.44, 0.55, 0.04, col, {rot: [0, ry, 0], ink: 0.012});
}
function cup(w: WB, x: number, y: number, z: number, col = '#f6efe2') { w.cyl(x, y + 0.05, z, 0.045, 0.1, col, {ink: 0.006, r2: 0.05}); w.cyl(x, y + 0.098, z, 0.042, 0.004, '#6a3a22', {ink: false}); }
function skylineRing(w: WB, r: () => number, cx: number, cz: number, rad: number, n: number, hMin: number, hMax: number) {
  for (let i = 0; i < n; i++) { const a = Math.PI * (0.05 + 0.9 * i / (n - 1)), x = cx + Math.cos(a) * rad * 1.3, z = cz - Math.sin(a) * rad, h = hMin + r() * (hMax - hMin), wd = 6 + r() * 6;
    w.box(x, h / 2 - 2, z, wd, h, 6, ['#4a2a5a', '#3a2450', '#55305e', '#432856', '#5a3a5a'][i % 5], {ink: 0.05});
    for (let fl = 1; fl < h / 3; fl++) for (let k = 0; k < Math.floor(wd / 1.6); k++) if (r() < 0.4) w.box(x - wd / 2 + 0.8 + k * 1.6, fl * 3 - 2, z + 3.02, 0.7, 1.0, 0.02, r() < 0.7 ? '#ffc87a' : '#ff9a6a', {glow: true, ink: false}); }
}

// ================= PARK =================
const PARK_TREES: [number, number, number][] = [[-7, -5, 1.2], [0, -7.5, 1.4], [6.5, -5.5, 1.15], [-14, -6, 1.3], [13, -7, 1.3], [-18, 2, 1.2], [18, 1, 1.25], [-9, 10, 1.1], [10, 11, 1.2]];
const PARK_LAMPS = [-6, 0.5, 6, -13, 13];
function parkSolids(): Box[] {
  const o: Box[] = [[-4.05, -1.95, 0, 0.95, -1.5, -0.7, 'park bench'], [1.95, 4.05, 0, 0.95, -1.5, -0.7, 'park bench'], [-12.05, -9.95, 0, 0.95, -1.5, -0.7, 'park bench'],
    [8.0, 13.0, 0, 0.4, -4.4, -0.9, 'pond'], [-10.2, -7.8, 0, 2.2, 3.8, 6.2, 'fountain'], [14.5, 17.5, 0, 2.4, 3.2, 4.4, 'swings'], [-25, 25, 0, 1.0, -13.4, -12.6, 'hedge']];
  for (const [x, z, s] of PARK_TREES) o.push([x - 0.3 * s, x + 0.3 * s, 0, 3.0 * s, z - 0.3 * s, z + 0.3 * s, 'tree']);
  for (const x of PARK_LAMPS) o.push([x - 0.18, x + 0.18, 0, 4.2, -1.95, -1.6, 'lamp']);
  return o;
}
function buildPark() {
  const w = new WB(), r = rng(606);
  w.box(0, -0.05, 0, 90, 0.1, 70, '#ffffff', {map: texGrass(), uv: [3, 3], ink: false});
  w.box(0, -0.02, 1.0, 70, 0.06, 3.0, '#ffffff', {map: texGravel(), uv: [2, 2], ink: false}); for (const z of [-0.55, 2.55]) w.box(0, 0.0, z, 70, 0.06, 0.12, '#b8a898', {ink: 0.01});
  w.box(-9, -0.02, 4.5, 3.0, 0.06, 7.0, '#ffffff', {map: texGravel(9), uv: [2, 2], ink: false});   // side path to the fountain
  // benches (backs to the trees, facing the path / camera), bins, lamps
  for (const x of [-3, 3, -11]) { parkBench(w, x, -1.1, 0); }
  for (const x of [-5, 5]) { w.cyl(x, 0.4, -1.3, 0.25, 0.8, '#3a5a4a', {seg: 14}); w.cyl(x, 0.82, -1.3, 0.27, 0.05, DARK); }
  for (const x of PARK_LAMPS) lampPost(w, x, -1.78);
  // pond with reeds, ducks, a little wooden jetty
  w.cyl(10.5, -0.04, -2.6, 2.6, 0.06, '#ffffff', {map: texWater(), uv: [3, 3], ink: false, seg: 32}); w.cyl(10.5, -0.02, -2.6, 2.8, 0.06, '#8a7a6a', {ink: 0.02, seg: 32});
  for (let i = 0; i < 26; i++) { const a = r() * 6.28; w.cyl(10.5 + Math.cos(a) * 2.7, 0.35, -2.6 + Math.sin(a) * 2.3, 0.02, 0.7 + r() * 0.3, '#6a8a4a', {ink: false}); }
  for (const [x, z] of [[9.6, -2.2], [11.4, -3.0]]) { w.sphere(x, 0.08, z, 0.16, '#f4efe4', {sy: 0.6, ink: 0.01}); w.sphere(x + 0.12, 0.22, z, 0.08, '#3a7a4a', {ink: 0.008}); w.box(x + 0.21, 0.21, z, 0.07, 0.03, 0.04, '#f2b234', {ink: false}); }
  // fountain
  w.cyl(-9, 0.3, 5, 1.2, 0.6, '#c8b8a8', {seg: 28}); w.cyl(-9, 0.58, 5, 1.05, 0.04, '#5a7aa8', {ink: false, seg: 28}); w.cyl(-9, 1.1, 5, 0.18, 1.0, '#c8b8a8'); w.cyl(-9, 1.65, 5, 0.5, 0.12, '#c8b8a8', {seg: 20}); w.sphere(-9, 1.95, 5, 0.18, '#c8b8a8');
  // swings
  for (const x of [14.6, 17.4]) { w.cyl(x, 1.2, 3.8, 0.06, 2.6, '#c83a3a', {rot: [0, 0, x < 16 ? -0.15 : 0.15]}); } w.cyl(16, 2.4, 3.8, 0.06, 3.0, '#c83a3a', {rot: [0, 0, Math.PI / 2]});
  for (const x of [15.4, 16.6]) { w.cyl(x - 0.15, 1.6, 3.8, 0.01, 1.5, DARK, {ink: false}); w.cyl(x + 0.15, 1.6, 3.8, 0.01, 1.5, DARK, {ink: false}); w.box(x, 0.85, 3.8, 0.45, 0.04, 0.18, '#f2c21a'); }
  // trees, hedges, flower beds, fence
  for (const [x, z, s] of PARK_TREES) bigTree(w, x, z, s, r);
  w.box(0, 0.5, -13, 50, 1.0, 0.8, '#4a6a3a', {ink: 0.03}); for (let i = 0; i < 40; i++) w.sphere(-24 + i * 1.23, 1.0, -13 + (r() - 0.5) * 0.3, 0.45, ['#4a6a3a', '#5a7a42'][i % 2], {ink: 0.02});
  for (const [x, z] of [[-6, -3], [4.5, -3.2], [-16, -2.5]]) { w.box(x, 0.1, z, 2.6, 0.2, 1.0, '#6a4a3a', {ink: 0.015}); for (let k = 0; k < 14; k++) w.sphere(x - 1.1 + r() * 2.2, 0.28, z - 0.35 + r() * 0.7, 0.1, ['#e8504a', '#f2c24a', '#e87aa0', '#f4efe4', '#9a7ad6'][k % 5], {ink: 0.006}); }
  for (let x = -24; x <= 24; x += 1.2) w.box(x, 0.55, -14.2, 0.06, 1.1, 0.06, DARK, {ink: false}); w.box(0, 1.0, -14.2, 48, 0.05, 0.05, DARK, {ink: false}); w.box(0, 0.3, -14.2, 48, 0.05, 0.05, DARK, {ink: false});
  // park sign + notice board
  w.box(-1.5, 1.0, -2.4, 0.08, 2.0, 0.08, DARK); w.box(-0.6, 1.0, -2.4, 0.08, 2.0, 0.08, DARK); w.card(-1.05, 1.75, -2.36, 1.2, 0.5, 0, texSign([['ELM PARK', 1.6, '#ffcf7a']], '#2d4036', {w: 512, h: 200, border: '#ffcf7a'}));
  // city beyond the park
  skylineRing(w, r, 0, -15, 40, 12, 14, 40);
  for (let i = 0; i < 10; i++) { const x = -40 + i * 9, h = 9 + r() * 6; w.box(x, h / 2, 30, 8.6, h, 6, '#ffffff', {map: [T.brickRed, T.stuccoTeal, T.brickBrown, T.stuccoOchre, T.stuccoLilac][i % 5](), uv: [1, 1], ink: 0.04});
    for (let fl = 0; fl < h / 3 - 1; fl++) for (let k = 0; k < 3; k++) w.card(x - 2.6 + k * 2.6, 2 + fl * 3, 26.97, 1.1, 1.6, Math.PI, r() < 0.4 ? T.winLit() : T.winDark()); }
  // leaves on the grass + path
  const lc = ['#d8843a', '#c8423a', '#e8b040', '#8a5a3a'];
  for (let i = 0; i < 700; i++) w.box((r() - 0.5) * 40, 0.012, -4 + r() * 10, 0.07, 0.01, 0.05, lc[i % 4], {ink: false, rot: [0, r() * 3, 0], shadow: false});
  const group = w.build(); skyRing(group, 160, 50); return group;
}

// ================= HOME =================
function homeSolids(): Box[] {
  return [[-7.3, 7.3, 0, 3.2, -5.4, -5.0, 'back wall'], [-7.6, -7.2, 0, 3.2, -5.4, 12.4, 'left wall'], [7.2, 7.6, 0, 3.2, -5.4, 12.4, 'right wall'], [-7.6, 7.6, 0, 3.2, 12.0, 12.4, 'front wall'],
    [-7.0, -1.2, 0, 0.95, -5.0, -4.2, 'kitchen counter'], [-7.0, -6.2, 0, 2.0, -5.0, -4.1, 'fridge'], [-5.0, -2.2, 0, 0.8, -2.0, -0.85, 'table'],
    [2.4, 5.4, 0, 0.95, -4.6, -3.2, 'sofa'], [3.0, 4.8, 0, 0.45, -2.6, -1.8, 'coffee table'], [6.6, 7.2, 0, 2.0, -3.2, -1.0, 'bookshelf'], [5.6, 6.8, 0, 2.2, -4.9, -3.8, 'tree'], [0.2, 0.8, 0, 1.8, -4.9, -4.3, 'lamp'],
    [5.9, 6.7, 0, 0.9, -1.7, -0.9, 'armchair'], ...[-4.55, -3.6, -2.65].flatMap((x) => [[x - 0.25, x + 0.25, 0, 1.05, -0.97, -0.85, 'chair'], [x - 0.25, x + 0.25, 0, 0.48, -0.97, -0.52, 'chair'], [x - 0.25, x + 0.25, 0, 1.05, -2.35, -1.88, 'chair']] as Box[])];
}
function buildHome() {
  const w = new WB(), r = rng(909);
  const floor = texPlanks('#b8784a', 8, 31); w.box(0, -0.05, 3.5, 15, 0.1, 18, '#ffffff', {map: floor, uv: [1.2, 1.2], ink: false});
  const paper = texPaper('#e8c8a8', '#dcb894', 3), paper2 = texPaper('#c8a0a0', '#b88a8a', 5);
  // walls (wainscot + paper), back wall windows, a door on the left wall
  w.box(-3.6, 1.6, -5.2, 7.6, 3.2, 0.3, '#ffffff', {map: paper, uv: [1, 1], ink: 0.03}); w.box(3.6, 1.6, -5.2, 7.6, 3.2, 0.3, '#ffffff', {map: paper2, uv: [1, 1], ink: 0.03});
  for (const x of [-7.4, 7.4]) w.box(x, 1.6, 3.5, 0.3, 3.2, 17.8, '#ffffff', {map: x < 0 ? paper : paper2, uv: [1, 1], ink: 0.03});
  w.box(0, 1.6, 12.2, 15, 3.2, 0.3, '#ffffff', {map: paper2, uv: [1, 1], ink: 0.03});
  w.box(0, 0.45, -5.03, 14.6, 0.9, 0.04, CREAM, {ink: 0.01}); w.box(0, 0.92, -5.0, 14.6, 0.05, 0.08, WOOD, {ink: 0.008}); w.box(0, 0.06, -5.02, 14.6, 0.12, 0.06, WOOD, {ink: false});
  for (const x of [-7.23, 7.23]) { w.box(x, 0.45, 3.5, 0.04, 0.9, 17.6, CREAM, {ink: 0.01}); w.box(x, 0.92, 3.5, 0.08, 0.05, 17.6, WOOD, {ink: 0.008}); }
  // windows: one over the sink, a big one behind the sofa (sky beyond: real sky ring outside)
  const win = (cx: number, wd: number, y: number, h: number) => { w.box(cx, y, -5.2, wd + 0.3, h + 0.3, 0.34, CREAM, {ink: 0.02}); w.box(cx, y, -5.2, wd, h, 0.4, '#cfe6ff', {glass: true, ink: false});
    w.box(cx, y, -5.0, 0.06, h, 0.06, CREAM, {ink: false}); w.box(cx, y, -5.0, wd, 0.06, 0.06, CREAM, {ink: false}); w.box(cx, y - h / 2 - 0.1, -4.95, wd + 0.4, 0.06, 0.2, CREAM); };
  // cut the wall where windows are: draw the wall in pieces would be costly; instead a sky card behind the glass (window looks out)
  const view = cvTex(512, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); LOOK_SKY.day.stops.forEach(([k, c]) => gr.addColorStop(k, c)); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
    const rr = rng(3); for (let i = 0; i < 14; i++) { const x = i * 40 + rr() * 10, h = 60 + rr() * 120; g.fillStyle = ['#5a3a6a', '#4a2a5a', '#6a4a6a'][i % 3]; g.fillRect(x, 256 - h, 36, h); for (let k = 0; k < 10; k++) if (rr() < 0.4) { g.fillStyle = '#ffc87a'; g.fillRect(x + 4 + (k % 3) * 10, 256 - h + 8 + Math.floor(k / 3) * 18, 6, 9); } } });
  w.card(-3.9, 1.95, -5.0, 2.4, 1.3, 0, view, {glow: true}); win(-3.9, 2.4, 1.95, 1.3);
  w.card(3.9, 1.85, -5.0, 3.2, 1.7, 0, view, {glow: true}); win(3.9, 3.2, 1.85, 1.7);
  for (const s of [-1, 1]) { w.box(3.9 + s * 1.95, 1.75, -4.92, 0.5, 2.6, 0.08, '#c8423a', {ink: 0.012}); } w.box(3.9, 3.0, -4.9, 4.4, 0.05, 0.05, BRASS, {ink: false});
  w.box(-7.2, 1.1, 2.5, 0.1, 2.2, 1.1, WOOD); w.cyl(-7.12, 1.05, 2.1, 0.035, 0.04, BRASS, {rot: [0, 0, Math.PI / 2], ink: false});   // front door
  for (let k = 0; k < 4; k++) { w.box(-7.15, 1.7, 3.5 + k * 0.3, 0.06, 0.06, 0.06, BRASS, {ink: false}); } w.box(-7.05, 1.35, 3.65, 0.2, 0.7, 0.4, '#3a6ea5', {ink: 0.01}); w.box(-7.05, 1.4, 4.2, 0.2, 0.6, 0.35, '#c8423a', {ink: 0.01});   // coats
  // ---- kitchen: counter run, sink, stove, fridge, upper cabinets, kettle, fruit bowl ----
  w.box(-4.1, 0.45, -4.6, 5.8, 0.9, 0.75, '#ffffff', {map: texPlanks('#6a8a8a', 4, 9), uv: [1, 1]}); w.box(-4.1, 0.93, -4.6, 5.9, 0.06, 0.8, '#efe6da', {ink: 0.012});
  for (let k = 0; k < 6; k++) w.box(-6.6 + k * 0.95, 0.5, -4.21, 0.02, 0.7, 0.02, DARK, {ink: false});
  w.box(-3.9, 0.94, -4.6, 0.8, 0.04, 0.5, '#9aa0b0', {ink: 0.006}); w.cyl(-3.9, 1.12, -4.85, 0.02, 0.3, '#c8c8d8', {ink: 0.004}); w.box(-3.9, 1.26, -4.75, 0.04, 0.03, 0.22, '#c8c8d8', {ink: false});
  w.box(-2.2, 0.97, -4.6, 0.8, 0.02, 0.55, DARK); for (const [dx, dz] of [[-0.18, -0.12], [0.18, -0.12], [-0.18, 0.12], [0.18, 0.12]]) w.cyl(-2.2 + dx, 0.985, -4.6 + dz, 0.1, 0.01, '#5a4a58', {ink: false});
  w.cyl(-2.38, 1.08, -4.48, 0.13, 0.16, '#c8423a', {r2: 0.1}); w.box(-2.2, 0.45, -4.21, 0.7, 0.5, 0.02, '#2a2030', {ink: false});   // pot + oven door
  w.box(-6.6, 1.0, -4.55, 0.8, 2.0, 0.8, '#e8e4ea'); w.box(-6.25, 1.3, -4.14, 0.04, 0.5, 0.04, '#9aa0b0', {ink: false}); w.box(-6.6, 1.45, -4.14, 0.76, 0.02, 0.02, '#9aa0b0', {ink: false});
  for (let k = 0; k < 5; k++) w.card(-6.75 + (k % 3) * 0.16, 1.1 + Math.floor(k / 3) * 0.2, -4.13, 0.1, 0.12, 0, texPhoto(k + 3));   // drawings on the fridge
  for (const x of [-5.5, -4.6, -2.6, -1.8]) { w.box(x, 2.5, -4.85, 0.85, 0.75, 0.38, '#6a8a8a', {ink: 0.012}); w.box(x + 0.3, 2.3, -4.65, 0.04, 0.12, 0.03, BRASS, {ink: false}); }
  w.cyl(-5.3, 1.05, -4.6, 0.11, 0.2, '#e8b040', {r2: 0.08}); w.box(-5.15, 1.08, -4.6, 0.04, 0.1, 0.03, DARK, {ink: false});   // kettle
  w.cyl(-1.6, 0.99, -4.5, 0.2, 0.08, '#f6efe2', {r2: 0.14}); for (let k = 0; k < 5; k++) w.sphere(-1.6 + (r() - 0.5) * 0.22, 1.06, -4.5 + (r() - 0.5) * 0.18, 0.06, ['#e8504a', '#f2c24a', '#7ab04a'][k % 3], {ink: 0.005});
  w.card(-1.3, 2.4, -5.02, 0.5, 0.5, 0, texClock(7, 5), {});
  // ---- dining table + chairs + bowls ----
  w.box(-3.6, 0.76, -1.4, 2.8, 0.06, 1.1, '#ffffff', {map: T.planks(), uv: [1, 0.6]}); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) w.box(-3.6 + a * 1.25, 0.37, -1.4 + b * 0.42, 0.08, 0.74, 0.08, WOOD);
  w.box(-3.6, 0.8, -1.4, 2.0, 0.01, 0.5, '#e8d8c0', {ink: false});   // runner
  for (const x of [-4.55, -3.6, -2.65]) { chairW(w, x, -0.72, 0); chairW(w, x, -2.1, Math.PI); w.cyl(x, 0.82, -1.15, 0.14, 0.05, '#f6efe2', {r2: 0.1, ink: 0.005}); w.cyl(x, 0.84, -1.15, 0.11, 0.01, '#e8a050', {ink: false}); }
  w.cyl(-3.6, 0.86, -1.5, 0.05, 0.14, '#f2e4cc', {ink: 0.004}); w.sphere(-3.6, 0.98, -1.5, 0.03, '#ffd98a', {glow: true, ink: false});   // candle
  w.cyl(-3.6, 2.6, -1.4, 0.01, 1.0, DARK, {ink: false}); w.cyl(-3.6, 2.05, -1.4, 0.35, 0.22, '#e8b040', {r2: 0.12}); w.sphere(-3.6, 1.92, -1.4, 0.08, '#ffe0a0', {glow: true, ink: false});
  // ---- living room: sofa, cushions, coffee table, rug, floor lamp, bookshelf, armchair, photos, December tree ----
  w.box(4.0, -0.0, -2.2, 4.2, 0.012, 3.0, '#ffffff', {map: texRug(), uv: [4.2, 3.0], ink: false});
  w.box(3.9, 0.25, -3.9, 3.0, 0.4, 1.2, '#3a6a7a'); w.box(3.9, 0.47, -3.8, 2.8, 0.14, 1.0, '#4a7a8a', {ink: 0.012}); w.box(3.9, 0.85, -4.42, 3.0, 0.75, 0.3, '#3a6a7a');
  for (const s of [-1, 1]) w.box(3.9 + s * 1.5, 0.6, -3.9, 0.25, 0.65, 1.2, '#3a6a7a');
  w.box(2.9, 0.72, -4.15, 0.5, 0.4, 0.14, '#f2c24a', {rot: [0, 0.2, 0.15], ink: 0.01}); w.box(4.9, 0.72, -4.15, 0.5, 0.4, 0.14, '#d8504a', {rot: [0, -0.2, -0.15], ink: 0.01});
  w.box(3.9, 0.42, -2.2, 1.8, 0.06, 0.8, WOOD); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) w.box(3.9 + a * 0.8, 0.2, -2.2 + b * 0.32, 0.06, 0.4, 0.06, DARK);
  cup(w, 3.5, 0.45, -2.1); w.box(4.3, 0.47, -2.25, 0.4, 0.04, 0.3, '#3a6ea5', {rot: [0, 0.3, 0], ink: 0.004}); w.box(4.32, 0.5, -2.25, 0.36, 0.02, 0.26, '#f4efe4', {rot: [0, 0.3, 0], ink: false});   // books
  w.cyl(0.5, 0.9, -4.6, 0.025, 1.8, DARK); w.cyl(0.5, 0.03, -4.6, 0.2, 0.04, DARK); w.cyl(0.5, 1.8, -4.6, 0.3, 0.35, '#f2e4cc', {r2: 0.2}); w.sphere(0.5, 1.7, -4.6, 0.08, '#ffe0a0', {glow: true, ink: false});
  w.box(6.95, 1.0, -2.1, 0.5, 2.0, 2.1, WOOD); for (let s = 0; s < 4; s++) { const y = 0.3 + s * 0.48; w.box(6.75, y, -2.1, 0.06, 0.04, 2.0, DARK, {ink: false}); for (let j = 0; j < 11; j++) w.box(6.8, y + 0.17, -3.0 + j * 0.17, 0.25, 0.28 + r() * 0.06, 0.12, ['#c8423a', '#e8b040', '#2a6a8a', '#6a3a5a', '#f2e4cc', '#3e9c4c'][Math.floor(r() * 6)], {ink: 0.004}); }
  w.box(6.3, 0.25, -1.3, 0.9, 0.4, 0.9, '#c8843a'); w.box(6.3, 0.75, -1.72, 0.9, 0.7, 0.18, '#c8843a'); for (const s of [-1, 1]) w.box(6.3 + s * 0.45, 0.52, -1.3, 0.16, 0.45, 0.9, '#b8743a');
  for (let k = 0; k < 6; k++) { const x = 1.6 + k * 0.55, y = 2.55 + (k % 2) * 0.32; w.box(x, y, -5.02, 0.4, 0.5, 0.04, WOOD); w.card(x, y, -4.99, 0.32, 0.42, 0, texPhoto(k)); }
  // December tree with lights + gifts
  w.cyl(6.2, 0.2, -4.35, 0.25, 0.4, '#c8423a', {r2: 0.3}); for (let k = 0; k < 4; k++) w.cyl(6.2, 0.75 + k * 0.38, -4.35, 0.75 - k * 0.17, 0.6, '#2f6a58', {r2: 0.05, seg: 12});
  for (let k = 0; k < 26; k++) { const t = r(), a = r() * 6.28, y = 0.6 + t * 1.5, rad = (0.75 - t * 0.6) * 0.95; w.sphere(6.2 + Math.cos(a) * rad, y, -4.35 + Math.abs(Math.sin(a)) * rad, 0.035, ['#ffd98a', '#ff7a6a', '#8ad4ff'][k % 3], {glow: true, ink: false}); }
  w.sphere(6.2, 2.25, -4.35, 0.08, '#ffe08a', {glow: true, ink: false});
  for (const [x, z, c] of [[5.7, -3.95, '#3a6ea5'], [6.6, -3.9, '#f2c21a'], [6.0, -3.7, '#c8423a']] as [number, number, string][]) { w.box(x, 0.13, z, 0.3, 0.26, 0.3, c, {ink: 0.008}); w.box(x, 0.13, z, 0.06, 0.27, 0.31, '#f4efe4', {ink: false}); }
  pot(w, -0.6, -4.6, 1.1, r); pot(w, 1.2, 11.6, 1.0, r);
  // front wall dressing (seen on reverse shots): shelf, picture, radiator
  w.box(0, 0.45, 11.95, 2.0, 0.7, 0.15, '#e8e4ea'); for (let k = 0; k < 9; k++) w.box(-0.8 + k * 0.2, 0.45, 11.86, 0.06, 0.6, 0.02, '#c8c4ca', {ink: false});
  w.box(3, 1.9, 12.0, 1.6, 1.0, 0.05, WOOD); w.card(3, 1.9, 11.96, 1.4, 0.85, Math.PI, texPoster('HOME', 'est. 1998', '#2f6f73', '#ffcf7a', 3));
  const group = w.build(); skyRing(group, 120, 40); return group;
}

// ================= HOSPITAL =================
function hospSolids(): Box[] {
  return [[-6.3, 6.3, 0, 3.2, -5.2, -4.8, 'back wall'], [-6.6, -6.2, 0, 3.2, -5.2, 11.4, 'left wall'], [6.2, 6.6, 0, 3.2, -5.2, 11.4, 'right wall'], [-6.6, 6.6, 0, 3.2, 11.0, 11.4, 'front wall'],
    [-4.2, -2.2, 0, 0.75, -4.7, -2.4, 'bed'], [2.2, 4.2, 0, 0.75, -4.7, -2.4, 'bed'], [-5.2, -4.5, 0, 0.8, -4.7, -4.0, 'bedside'], [4.5, 5.2, 0, 0.8, -4.7, -4.0, 'bedside'],
    [-1.75, -1.45, 0, 2.0, -3.4, -3.1, 'iv stand'], [1.45, 1.75, 0, 2.0, -3.4, -3.1, 'iv stand'], [-0.4, 0.4, 0, 1.0, -1.3, -0.5, 'chair'], [5.8, 6.2, 0, 1.6, -1.6, -0.6, 'sink']];
}
function bed(w: WB, x: number, blanket: string) {
  w.box(x, 0.5, -3.55, 1.9, 0.18, 2.2, '#e8e4ea'); w.box(x, 0.62, -3.4, 1.85, 0.08, 1.8, blanket, {ink: 0.01}); w.box(x, 0.66, -4.4, 1.0, 0.14, 0.4, '#f6f4f8', {ink: 0.01});
  w.box(x, 0.85, -4.7, 2.0, 0.9, 0.08, '#c8ccd8'); w.box(x, 0.55, -2.42, 2.0, 0.5, 0.06, '#c8ccd8');
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { w.cyl(x + a * 0.85, 0.2, -3.55 + b * 1.0, 0.03, 0.4, '#9aa0b0', {ink: false}); w.sphere(x + a * 0.85, 0.05, -3.55 + b * 1.0, 0.06, DARK, {ink: false}); }
  for (const s of [-1, 1]) w.box(x + s * 1.0, 0.8, -3.4, 0.04, 0.04, 1.2, '#9aa0b0', {ink: false});
}
function buildHosp() {
  const w = new WB(), r = rng(1212);
  w.box(0, -0.05, 3, 13, 0.1, 17, '#ffffff', {map: texLino('#d8e8e0', '#c8d8d0'), uv: [1.2, 1.2], ink: false});
  const wall = texStucco('#d8e8e4', 41);
  for (const [x0, x1, y0, y1] of [[-6.3, -1.5, 0, 3.2], [1.5, 6.3, 0, 3.2], [-1.5, 1.5, 0, 0.95], [-1.5, 1.5, 2.85, 3.2]]) w.box((x0 + x1) / 2, (y0 + y1) / 2, -5.0, x1 - x0, y1 - y0, 0.3, '#ffffff', {map: wall, uv: [1, 1], ink: 0.03});   // back wall with a real window opening
  for (const x of [-6.4, 6.4]) w.box(x, 1.6, 3, 0.3, 3.2, 16.6, '#ffffff', {map: wall, uv: [1, 1], ink: 0.03}); w.box(0, 1.6, 11.2, 13, 3.2, 0.3, '#ffffff', {map: wall, uv: [1, 1], ink: 0.03});
  w.box(0, 0.6, -4.83, 12.4, 0.06, 0.06, '#7ab0a0', {ink: false}); w.box(0, 0.06, -4.83, 12.4, 0.12, 0.05, '#7ab0a0', {ink: false});
  // window between the beds with a deep outside sill (pigeons land at z -5.35, y 1.2); city view card behind
  const view = cvTex(512, 384, (g) => { const gr = g.createLinearGradient(0, 0, 0, 384); LOOK_SKY.day.stops.forEach(([k, c]) => gr.addColorStop(k, c)); g.fillStyle = gr; g.fillRect(0, 0, 512, 384);
    const rr = rng(6); for (let i = 0; i < 12; i++) { const x = i * 45 + rr() * 10, h = 90 + rr() * 160; g.fillStyle = ['#5a3a6a', '#4a2a5a', '#6a4a6a'][i % 3]; g.fillRect(x, 384 - h, 40, h); for (let k = 0; k < 14; k++) if (rr() < 0.45) { g.fillStyle = '#ffc87a'; g.fillRect(x + 5 + (k % 3) * 11, 384 - h + 8 + Math.floor(k / 3) * 20, 6, 10); } } });
  w.card(0, 1.9, -6.4, 4.4, 3.0, 0, view, {glow: true}); w.box(0, 1.9, -4.95, 2.8, 1.8, 0.04, '#cfe6ff', {glass: true, ink: false});
  for (const s of [-1, 1]) w.box(s * 1.45, 1.9, -5.0, 0.12, 2.0, 0.4, '#f4f2f6', {ink: 0.012}); w.box(0, 2.85, -5.0, 3.0, 0.12, 0.4, '#f4f2f6', {ink: 0.012}); w.box(0, 0.95, -5.0, 3.0, 0.1, 0.4, '#f4f2f6', {ink: 0.012});
  w.box(0, 1.0, -5.42, 3.2, 0.08, 0.5, '#c8c0c8', {ink: 0.012}); w.box(0, 1.9, -4.98, 0.06, 1.8, 0.05, '#f4f2f6', {ink: false});
  w.box(0, 0.93, -4.75, 3.0, 0.05, 0.3, '#f4f2f6'); w.cyl(-0.9, 1.05, -4.75, 0.08, 0.14, '#6aa8c8', {ink: 0.004}); for (let k = 0; k < 5; k++) w.sphere(-0.9 + (r() - 0.5) * 0.12, 1.2 + r() * 0.08, -4.75, 0.05, ['#e8504a', '#f2c24a', '#e87aa0'][k % 3], {ink: 0.004});   // get-well flowers
  w.card(0.6, 1.08, -4.75, 0.3, 0.2, 0, texSign([['GET', 0.9, '#c8423a'], ['WELL', 0.9, '#c8423a']], '#fff6e0', {w: 128, h: 96}));
  // beds, curtains on ceiling rails, monitors, IV stands, bedside tables, call buttons
  bed(w, -3.2, '#7ab0c8'); bed(w, 3.2, '#e8b070');
  for (const x of [-5.4, 5.4]) { w.box(x, 2.95, -2.4, 0.05, 0.05, 4.6, '#9aa0b0', {ink: false}); for (let k = 0; k < 6; k++) w.box(x + (k % 2 ? 0.04 : -0.04), 1.75, -4.3 + k * 0.22, 0.04, 2.3, 0.24, '#8ac0b8', {ink: 0.006}); }
  for (const x of [-3.2, 3.2]) { w.box(x, 2.0, -4.83, 0.7, 0.45, 0.1, DARK); w.card(x, 2.0, -4.77, 0.62, 0.38, 0, texMonitor(), {glow: true}); w.box(x - 0.6, 1.4, -4.84, 0.9, 0.06, 0.06, '#9aa0b0', {ink: false}); }
  for (const x of [-1.6, 1.6]) { w.cyl(x, 1.0, -3.25, 0.02, 2.0, '#9aa0b0', {ink: 0.004}); w.cyl(x, 0.03, -3.25, 0.25, 0.04, '#9aa0b0', {ink: 0.004}); w.box(x, 1.85, -3.25, 0.2, 0.3, 0.06, '#dff0ff', {ink: 0.004}); w.cyl(x, 1.35, -3.25, 0.006, 0.8, '#dff0ff', {ink: false}); }
  for (const x of [-4.85, 4.85]) { w.boxB(x, 0, -4.35, 0.65, 0.78, 0.6, '#d8d4dc'); w.box(x, 0.5, -4.04, 0.5, 0.02, 0.02, DARK, {ink: false}); cup(w, x - 0.12, 0.78, -4.3); w.cyl(x + 0.15, 0.86, -4.3, 0.05, 0.16, '#cfe6ff', {glass: true, ink: false}); }
  // visitor chair, a second soft chair by the door, sink + towel dispenser, sanitizer, clock, door with porthole, chart clipboards
  chairW(w, 0, -0.85, 0, '#6aa8a0'); chairW(w, 5.0, 0.45, -Math.PI / 2, '#6aa8a0');
  w.boxB(6.0, 0, -1.1, 0.4, 0.85, 0.9, '#e8e4ea'); w.box(6.0, 0.9, -1.1, 0.45, 0.06, 0.95, '#f6f4f8'); w.box(6.17, 1.6, -1.1, 0.08, 0.5, 0.4, '#f6f4f8'); w.box(6.17, 1.25, -1.6, 0.08, 0.2, 0.1, '#7ab0a0');
  w.card(-6.22, 2.5, -1.0, 0.5, 0.5, Math.PI / 2, texClock(2, 58)); w.box(6.2, 1.1, 3.5, 0.1, 2.2, 1.3, '#7ab0a0'); w.cyl(6.17, 1.65, 3.5, 0.18, 0.04, '#cfe6ff', {rot: [0, 0, Math.PI / 2], ink: false}); w.box(6.12, 1.05, 3.0, 0.05, 0.05, 0.25, '#9aa0b0', {ink: false});
  for (const x of [-3.2, 3.2]) { w.box(x + 0.6, 0.62, -2.39, 0.3, 0.4, 0.02, '#f4efe4', {ink: 0.004}); w.box(x + 0.6, 0.8, -2.38, 0.1, 0.04, 0.02, '#9aa0b0', {ink: false}); }
  w.card(-6.22, 1.6, 3.0, 1.0, 1.3, Math.PI / 2, texPoster('WASH', 'your hands', '#2a8a8a', '#fff3d8', 5)); w.card(-6.22, 1.7, 6.0, 0.9, 1.2, Math.PI / 2, texPoster('SMILE', 'it helps', '#e8a23a', '#fff3d8', 7));
  // ceiling light strips (floating panels, glow)
  pot(w, -5.6, 10.4, 1.0, r, '#7ab0a0');
  // the building outside (seen from the roof shots / sill close-ups) - brick band under the window
  w.box(0, 0.5, -5.45, 3.6, 0.9, 0.3, '#ffffff', {map: T.brickCream(), uv: [1, 1], ink: false});
  const group = w.build(); skyRing(group, 120, 40); return group;
}

// ================= SCHOOL =================
function schoolSolids(): Box[] {
  const o: Box[] = [[-7.3, 7.3, 0, 3.4, -5.4, -5.0, 'back wall'], [-7.6, -7.2, 0, 3.4, -5.4, 12.4, 'left wall'], [7.2, 7.6, 0, 3.4, -5.4, 12.4, 'right wall'], [-7.6, 7.6, 0, 3.4, 12.0, 12.4, 'front wall'],
    [3.4, 5.6, 0, 0.8, -3.6, -2.6, 'teacher desk'], [-7.1, -6.4, 0, 1.6, -4.0, 4.0, 'cubbies'], [6.3, 7.1, 0, 2.0, 0.0, 3.0, 'lockers']];
  for (const z of [-1.3, 4.2]) for (const x of [-4.5, -1.5, 1.5]) o.push([x - 0.55, x + 0.55, 0, 0.72, z - 0.3, z + 0.1, 'desk'], [x - 0.25, x + 0.25, 0, 1.0, z + 0.3, z + 0.42, 'chair'], [x - 0.25, x + 0.25, 0, 0.45, z + 0.3, z + 0.75, 'chair']);
  return o;
}
function buildSchool() {
  const w = new WB(), r = rng(1515);
  w.box(0, -0.05, 3.5, 15, 0.1, 18, '#ffffff', {map: texLino('#e8d8b8', '#d8c098'), uv: [1.5, 1.5], ink: false});
  const wall = texStucco('#f0d8a8', 51); w.box(0, 1.7, -5.2, 15, 3.4, 0.3, '#ffffff', {map: wall, uv: [1, 1], ink: 0.03});
  for (const x of [-7.4, 7.4]) w.box(x, 1.7, 3.5, 0.3, 3.4, 17.8, '#ffffff', {map: wall, uv: [1, 1], ink: 0.03}); w.box(0, 1.7, 12.2, 15, 3.4, 0.3, '#ffffff', {map: wall, uv: [1, 1], ink: 0.03});
  w.box(0, 0.5, -5.03, 14.6, 1.0, 0.04, '#2f6f73', {ink: 0.01}); w.box(0, 1.02, -5.0, 14.6, 0.05, 0.08, WOOD, {ink: 0.008});
  // chalkboard + chalk tray, alphabet strip, clock, flag of drawings
  w.box(-0.5, 2.0, -5.02, 6.4, 1.6, 0.06, WOOD); w.card(-0.5, 2.0, -4.98, 6.2, 1.45, 0, texBoard()); w.box(-0.5, 1.2, -4.92, 6.2, 0.05, 0.14, WOOD); for (let k = 0; k < 4; k++) w.box(-2.5 + k * 0.4, 1.24, -4.9, 0.12, 0.03, 0.03, ['#f6f1e4', '#ffcf7a', '#8ad4ff', '#f29ac0'][k], {ink: false});
  const abc = cvTex(1024, 96, (g) => { g.fillStyle = '#fff6e0'; g.fillRect(0, 0, 1024, 96); g.font = '900 64px Poppins, sans-serif'; 'ABCDEFGHIJKLM'.split('').forEach((c, i) => { g.fillStyle = ['#c8423a', '#2a6a8a', '#3e9c4c', '#e8a23a'][i % 4]; g.fillText(c, 14 + i * 78, 72); }); });
  w.card(-0.5, 3.1, -4.98, 6.2, 0.4, 0, abc); w.card(4.2, 2.6, -4.98, 0.5, 0.5, 0, texClock(10, 10));
  for (let k = 0; k < 7; k++) { w.card(-6.3 + k * 0.9, 2.9 - (k % 2) * 0.08, 11.96, 0.7, 0.9, Math.PI, texPhoto(k + 1)); }
  for (let k = 0; k < 5; k++) w.card(-7.2, 2.4, -3.6 + k * 1.1, 0.8, 1.0, Math.PI / 2, texPoster(['READ', 'BE KIND', 'MATHS', 'SPACE', 'ART'][k], ['every day', 'always', 'is fun', 'explore', 'create'][k], ['#c8423a', '#3e9c4c', '#2a6a8a', '#3a2a6a', '#e8a23a'][k], '#fff3d8', k + 2));
  // windows on the right wall (sky beyond), lockers under them
  const view = cvTex(512, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); LOOK_SKY.day.stops.forEach(([k, c]) => gr.addColorStop(k, c)); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
    const rr = rng(9); for (let i = 0; i < 8; i++) { g.fillStyle = ['#5a7a42', '#4a6a3a'][i % 2]; g.beginPath(); g.ellipse(i * 70 + rr() * 20, 230, 50, 60, 0, 0, 7); g.fill(); } });
  for (const z of [-3.2, 4.2]) { w.card(7.2, 2.2, z, 2.6, 1.6, -Math.PI / 2, view, {glow: true}); w.box(7.22, 2.2, z, 0.2, 1.7, 2.7, '#cfe6ff', {glass: true, ink: false}); for (const d of [-1.35, 0, 1.35]) w.box(7.18, 2.2, z + d, 0.1, 1.75, 0.08, CREAM, {ink: false}); w.box(7.15, 1.32, z, 0.25, 0.08, 2.8, CREAM); }
  for (let k = 0; k < 5; k++) { w.boxB(6.7, 0, 0.3 + k * 0.6, 0.7, 1.9, 0.58, ['#c8423a', '#2a6a8a', '#e8a23a'][k % 3]); w.box(6.34, 1.5, 0.3 + k * 0.6, 0.02, 0.3, 0.3, DARK, {ink: false}); w.box(6.34, 1.0, 0.45 + k * 0.6, 0.03, 0.12, 0.03, '#c8c8d8', {ink: false}); }
  // cubbies on the left wall with bags
  w.boxB(-6.75, 0, 0, 0.65, 1.5, 8, WOOD); for (let k = 0; k < 8; k++) for (let j = 0; j < 2; j++) { w.box(-6.42, 0.4 + j * 0.65, -3.5 + k, 0.02, 0.5, 0.85, '#5a3a2a', {ink: false}); if (r() < 0.7) w.box(-6.45, 0.4 + j * 0.65, -3.5 + k, 0.1, 0.4, 0.5, ['#c8423a', '#3e9c4c', '#e8a23a', '#3a6ea5', '#9a5ad6'][Math.floor(r() * 5)], {ink: 0.008}); }
  // teacher desk with apple, books, a mug, a globe
  w.box(4.5, 0.75, -3.1, 2.2, 0.08, 1.0, WOOD); w.box(4.5, 0.38, -3.55, 2.1, 0.7, 0.08, WOOD); for (const s of [-1, 1]) w.box(4.5 + s * 1.0, 0.38, -3.1, 0.1, 0.74, 0.95, WOOD);
  w.sphere(3.9, 0.86, -2.9, 0.08, '#d8302a', {ink: 0.006}); w.cyl(3.9, 0.95, -2.9, 0.008, 0.05, '#4a3a2a', {ink: false}); for (let k = 0; k < 3; k++) w.box(4.6, 0.82 + k * 0.05, -3.2, 0.45, 0.05, 0.32, ['#3a6ea5', '#c8423a', '#e8b040'][k], {ink: 0.004});
  cup(w, 5.2, 0.79, -3.0, '#e87a6a'); w.cyl(5.4, 0.83, -3.35, 0.05, 0.1, DARK); w.sphere(5.4, 1.05, -3.35, 0.18, '#3a8ac0', {ink: 0.008}); w.cyl(5.4, 1.05, -3.35, 0.19, 0.03, '#7ab04a', {ink: false});
  // student desks + chairs (chair in front of each desk, so seated kids face the camera with the desk behind)
  for (const z of [-1.3, 4.2]) for (const x of [-4.5, -1.5, 1.5]) { w.box(x, 0.68, z - 0.1, 1.1, 0.05, 0.6, '#d8b078'); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) w.cyl(x + a * 0.5, 0.34, z - 0.1 + b * 0.25, 0.02, 0.68, '#5a6070', {ink: 0.004});
    w.box(x - 0.2, 0.72, z - 0.15, 0.35, 0.03, 0.25, ['#f4efe4', '#3a6ea5', '#e8b040'][Math.floor(r() * 3)], {rot: [0, r() - 0.5, 0], ink: 0.004}); w.cyl(x + 0.3, 0.71, z - 0.2, 0.015, 0.16, '#e8b040', {rot: [0, 0, Math.PI / 2], ink: false});
    chairW(w, x, z + 0.55, 0, ['#c8423a', '#2a6a8a', '#3e9c4c'][Math.floor(r() * 3)], 0.42); }
  for (const z of [-3.0, 0.0, 3.0, 6.0]) w.box(0, 3.3, z, 6, 0.04, 0.4, '#fff8e8', {glow: true, ink: false});
  pot(w, -6.0, -4.5, 1.0, r); pot(w, 6.6, -4.4, 0.9, r, '#2a6a8a');
  const group = w.build(); skyRing(group, 120, 40); return group;
}

// ================= ROOF =================
function roofSolids(): Box[] {
  return [[-9, 9, 0, 1.0, -6.4, -5.8, 'parapet'], [-9.4, -8.8, 0, 1.0, -6.4, 10, 'parapet'], [8.8, 9.4, 0, 1.0, -6.4, 10, 'parapet'], [-9, 9, 0, 1.0, 9.6, 10.2, 'parapet'],
    [-6.6, -3.4, 0, 6.0, -5.6, -3.0, 'water tower'], [4.0, 7.0, 0, 2.8, -5.6, -3.4, 'stair hut'], [6.0, 8.0, 0, 1.2, 1.0, 2.6, 'ac unit'], [-1.4, -0.6, 0, 0.75, -2.7, -1.9, 'side table'], [-2.45, -1.95, 0, 1.0, -2.75, -2.28, 'chair'], [-0.05, 0.45, 0, 1.0, -2.75, -2.28, 'chair'],
    [-30, 30, -30, 3.0, -16, -12.8, 'building across']];
}
function buildRoof() {
  const w = new WB(), r = rng(1818);
  const deck = cvTex(256, 256, (g) => { const rr = rng(2); g.fillStyle = '#8a7a88'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 4000; i++) { g.fillStyle = ['#7a6a78', '#9a8a98', '#6a5a68'][i % 3]; g.fillRect(rr() * 256, rr() * 256, 2, 2); }
    g.strokeStyle = 'rgba(40,30,40,.35)'; g.lineWidth = 3; for (let k = 0; k <= 2; k++) { g.beginPath(); g.moveTo(k * 128, 0); g.lineTo(k * 128, 256); g.moveTo(0, k * 128); g.lineTo(256, k * 128); g.stroke(); } }, true);
  w.box(0, -0.05, 2, 18.8, 0.1, 16.6, '#ffffff', {map: deck, uv: [2, 2], ink: false});
  // the building we stand on (walls down to the street, brick) + parapets with a cap
  w.box(0, -12, -6.1, 19, 24, 0.6, '#ffffff', {map: T.brickRed(), uv: [1, 1], ink: 0.04}); for (const x of [-9.1, 9.1]) w.box(x, -12, 1.9, 0.6, 24, 16.6, '#ffffff', {map: T.brickRed(), uv: [1, 1], ink: 0.04});
  for (const [x, z, wd, d] of [[0, -6.1, 18.8, 0.6], [-9.1, 1.9, 0.6, 16.6], [9.1, 1.9, 0.6, 16.6], [0, 9.9, 18.8, 0.6]] as [number, number, number, number][]) { w.box(x, 0.45, z, wd, 0.9, d, '#ffffff', {map: T.brickRed(), uv: [1, 1], ink: 0.03}); w.box(x, 0.94, z, wd + 0.1, 0.08, d + 0.1, '#c8b8a8', {ink: 0.015}); }
  // water tower on legs
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) w.cyl(-5 + a * 1.1, 1.5, -4.3 + b * 1.0, 0.08, 3.0, DARK);
  w.cyl(-5, 4.1, -4.3, 1.5, 2.3, '#ffffff', {map: T.planksDark(), uv: [1, 1]}); w.cyl(-5, 5.6, -4.3, 0.1, 0.8, '#5a3a3a', {r2: 1.65}); for (const y of [3.3, 4.9]) w.cyl(-5, y, -4.3, 1.53, 0.06, DARK, {ink: false});
  // stair hut with a lit door, a lamp over it, AC unit, antenna, vents
  w.box(5.5, 1.3, -4.5, 3.0, 2.6, 2.2, '#ffffff', {map: T.brickBrown(), uv: [1, 1], ink: 0.03}); w.box(5.5, 2.65, -4.5, 3.2, 0.12, 2.4, DARK);
  w.box(5.0, 1.05, -3.38, 0.95, 2.05, 0.04, '#ffd890', {glow: true, ink: false}); w.box(5.0, 1.05, -3.36, 1.05, 2.15, 0.03, WOOD, {ink: 0.01}); w.box(5.0, 1.05, -3.3, 0.9, 2.0, 0.02, '#6a4a3a', {rot: [0, -1.0, 0], ink: false});
  w.sphere(5.0, 2.35, -3.3, 0.1, '#ffe0a0', {glow: true, ink: false});
  w.boxB(7.0, 0, 1.8, 1.8, 1.1, 1.4, '#c8c0c8'); for (let g = 0; g < 6; g++) w.box(6.1, 0.55, 1.3 + g * 0.2, 0.02, 0.9, 0.05, '#6a6070', {ink: false}); w.cyl(7.0, 1.12, 1.8, 0.45, 0.04, '#6a6070');
  w.cyl(-7.5, 2.5, 5, 0.04, 5.0, DARK); for (let k = 0; k < 4; k++) w.box(-7.5, 3.4 + k * 0.5, 5, 0.9 - k * 0.15, 0.03, 0.03, DARK, {ink: false}); w.sphere(-7.5, 5.05, 5, 0.06, '#ff3a4a', {glow: true, ink: false});
  for (const [x, z] of [[2.5, -5.2], [-8.2, 0], [3.5, 8.8]]) { w.cyl(x, 0.4, z, 0.18, 0.8, '#9aa0b0'); w.cyl(x, 0.85, z, 0.3, 0.12, '#9aa0b0', {r2: 0.2}); }
  // string lights over the sitting corner, two folding chairs, a side table with a lantern + cups, potted plants, a blanket
  const poles: [number, number][] = [[-3.6, -3.0], [1.8, -3.0], [1.8, 1.4], [-3.6, 1.4]]; for (const [x, z] of poles) { w.cyl(x, 1.3, z, 0.04, 2.6, DARK); }
  const sag = (x0: number, z0: number, x1: number, z1: number, y: number, n: number) => { for (let k = 0; k <= n; k++) { const t = k / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, yy = y - Math.sin(t * Math.PI) * 0.35;
    w.sphere(x, yy, z, 0.045, ['#ffd98a', '#ffb070', '#fff0c0'][k % 3], {glow: true, ink: false}); } };
  for (let i = 0; i < 4; i++) { const [a, b] = [poles[i], poles[(i + 1) % 4]]; sag(a[0], a[1], b[0], b[1], 2.55, 16); } sag(-3.6, -3.0, 1.8, 1.4, 2.55, 20);
  chairW(w, -2.2, -2.5, 0, '#3a6ea5', 0.44); chairW(w, 0.2, -2.5, 0, '#c8423a', 0.44);
  w.cyl(-1.0, 0.36, -2.3, 0.35, 0.72, '#6a4a3a', {seg: 16}); w.cyl(-1.0, 0.74, -2.3, 0.38, 0.04, WOOD, {seg: 16}); cup(w, -1.15, 0.76, -2.2); cup(w, -0.85, 0.76, -2.4, '#e87a6a');
  w.box(-2.2, 0.5, -2.35, 0.5, 0.06, 0.4, '#e8a23a', {ink: 0.006});
  for (const [x, z, s] of [[-8.2, -5.2, 1.1], [3.0, -5.3, 0.9], [8.2, 5.0, 1.0], [-8.2, 8.8, 0.9], [1.0, -5.4, 0.8]] as [number, number, number][]) pot(w, x, z, s, r);
  // laundry line with clothes on the right
  w.cyl(8.3, 1.0, -1.5, 0.03, 2.0, DARK); w.cyl(8.3, 1.0, 5.5, 0.03, 2.0, DARK); w.box(8.3, 1.95, 2, 0.01, 0.01, 7, '#e8e4ea', {ink: false});
  for (let k = 0; k < 6; k++) w.box(8.3, 1.6, -0.6 + k * 1.1, 0.02, 0.6, 0.55, ['#f4efe4', '#3a6ea5', '#e8a23a', '#c8423a'][k % 4], {ink: 0.006});
  // ACROSS THE GAP: Mr Okoro's building, facade at z -13, his balcony (floor y 0, x 1..5, z -12.9..-11.6) with a lit window and a chair
  w.box(0, -12.9, -15, 60, 34.2, 4, '#ffffff', {map: T.stuccoTeal(), uv: [1, 1], ink: 0.05}); w.box(0, 4.3, -14.8, 60.4, 0.3, 4.4, CREAM, {ink: 0.03});   // a low block: the dawn sky shows above it
  for (let fl = -3; fl < 1; fl++) for (let k = 0; k < 14; k++) { const x = -26 + k * 4, y = 1.6 + fl * 3.1; if (fl === 0 && Math.abs(x - 3) < 2.5) continue;
    const q = r(); w.card(x, y, -12.97, 1.3, 1.8, 0, q < 0.4 ? T.winLit() : q < 0.55 ? T.winBlind() : T.winDark(), {glow: q < 0.4}); w.box(x, y - 1.0, -12.9, 1.5, 0.1, 0.2, CREAM, {ink: 0.01}); }
  w.card(3, 1.3, -12.96, 1.6, 2.4, 0, T.winLit2(), {glow: true}); w.box(3, 1.3, -12.92, 1.8, 2.6, 0.06, CREAM, {ink: 0.012});   // his window (the one that answers)
  w.box(3, -0.08, -12.2, 4.4, 0.16, 1.6, '#c8b8a8', {ink: 0.02}); w.box(3, 0.22, -11.5, 4.4, 0.44, 0.22, '#8a5a3a', {ink: 0.012}); for (let k = 0; k < 16; k++) w.sphere(1.0 + k * 0.27, 0.5, -11.5, 0.11, ['#e8504a', '#f2c24a', '#3e9c4c', '#e87aa0'][k % 4], {ink: 0.006});   // low flower box (no bars across his face)
  for (const s of [-1, 1]) for (let k = 0; k <= 5; k++) w.box(3 + s * 2.2, 0.45, -12.9 + k * 0.28, 0.03, 0.9, 0.03, DARK, {ink: false});
  pot(w, 1.4, -12.6, 0.7, r); pot(w, 4.6, -12.6, 0.6, r, '#3a6ea5');
  // the street far below in the gap (dark, with car lights) and the city all around
  w.box(0, -24, -9.4, 60, 0.1, 6.2, '#2a2030', {ink: false}); for (let i = 0; i < 8; i++) w.box(-20 + i * 6, -23.9, -9.4 + (i % 2 ? 1.2 : -1.2), 1.2, 0.05, 0.5, i % 2 ? '#ffe0a0' : '#ff5a5a', {glow: true, ink: false});
  skylineRing(w, r, 0, -20, 60, 14, 20, 60);
  for (let i = 0; i < 10; i++) { const x = -45 + i * 10, h = 8 + r() * 30; w.box(x, h / 2 - 24, 30 + r() * 10, 9, h, 8, ['#4a2a5a', '#3a2450', '#55305e'][i % 3], {ink: 0.05}); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = -4 + i * 7, h = 20 + r() * 14; w.box(s * 22, h / 2 - 24, z, 8, h, 6, ['#4a2a5a', '#55305e'][i % 2], {ink: 0.05}); for (let fl = 0; fl < h / 3; fl++) for (let k = 0; k < 3; k++) if (r() < 0.4) w.box(s * 22 - s * 4.02, fl * 3 - 23, z - 2 + k * 2, 0.02, 1.0, 0.7, '#ffc87a', {glow: true, ink: false}); }
  const group = w.build(); skyRing(group, 170, 40); return group;
}

// ---------------- registry ----------------
export function placesSolids(): Box[] {
  return [...sh(parkSolids(), PARK_X), ...sh(homeSolids(), HOME_X), ...sh(hospSolids(), HOSP_X), ...sh(schoolSolids(), SCHOOL_X), ...sh(roofSolids(), ROOF_X)];
}
/** which sets a story needs: pass the x positions its people and cameras use (null = all) */
export const Places: React.FC<{only?: string[] | null}> = ({only}) => {
  const want = (k: string) => !only || only.includes(k);
  const park = useMemo(() => (want('park') ? buildPark() : null), []), home = useMemo(() => (want('home') ? buildHome() : null), []), hosp = useMemo(() => (want('hosp') ? buildHosp() : null), []);
  const school = useMemo(() => (want('school') ? buildSchool() : null), []), roof = useMemo(() => (want('roof') ? buildRoof() : null), []);
  return (<>
    {park && <group position={[PARK_X, 0, 0]}><primitive object={park} />{PARK_LAMPS.map((x) => <pointLight key={x} position={[x, 3.7, -1.5]} intensity={10} distance={9} decay={2} color="#ffcf96" />)}</group>}
    {home && <group position={[HOME_X, 0, 0]}><primitive object={home} />
      <pointLight position={[-3.6, 2.0, -1.4]} intensity={9} distance={7} decay={2} color="#ffc878" /><pointLight position={[0.5, 1.7, -4.2]} intensity={6} distance={6} decay={2} color="#ffd8a0" />
      <pointLight position={[6.2, 1.4, -3.8]} intensity={3} distance={4} decay={2} color="#ffb070" /><pointLight position={[2, 2.8, 3]} intensity={6} distance={14} decay={2} color="#ffe0c0" /></group>}
    {hosp && <group position={[HOSP_X, 0, 0]}><primitive object={hosp} />
      <pointLight position={[0, 3.0, -2.5]} intensity={10} distance={10} decay={2} color="#e8f4ff" /><pointLight position={[-3.2, 2.0, -3.8]} intensity={3} distance={4} decay={2} color="#6affc0" /><pointLight position={[0, 2.9, 3]} intensity={7} distance={12} decay={2} color="#f2f6ff" /></group>}
    {school && <group position={[SCHOOL_X, 0, 0]}><primitive object={school} />
      <pointLight position={[0, 3.1, -2]} intensity={10} distance={12} decay={2} color="#fff2d8" /><pointLight position={[0, 3.1, 4]} intensity={8} distance={12} decay={2} color="#fff2d8" /></group>}
    {roof && <group position={[ROOF_X, 0, 0]}><primitive object={roof} />
      <pointLight position={[-1, 2.4, -0.8]} intensity={9} distance={8} decay={2} color="#ffcf8a" /><pointLight position={[5.0, 2.2, -2.8]} intensity={5} distance={5} decay={2} color="#ffd890" />
      <pointLight position={[3, 1.8, -11.6]} intensity={6} distance={5} decay={2} color="#ffd890" /></group>}
  </>);
};
