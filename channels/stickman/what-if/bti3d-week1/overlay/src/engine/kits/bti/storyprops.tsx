// BTI story props v1 (2026-12-02): the things the narration names, built so the viewer can SEE the line.
// Ricks Clips study: a visual beat every ~2 s, and most beats are a prop that carries the information (a sign, a price,
// a screen, a key). Every prop here takes optional `text` ('LINE ONE|LINE TWO'), `ry` (yaw, radians), `s` (scale), `col`.
// Spec: props=[{'kind': 'board', 'at': [x, 0, z], 'text': 'FREE BREAD|MONDAYS', 'ry': 0.3}]  (y = floor or a table top)
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {WB, texSign} from './kit';

export type StoryProp = {kind: string; p: [number, number, number]; t: number; text?: string; ry?: number; s?: number; col?: string; n?: number; age?: number};
/** a prop that arrives 'from' a word pops in with a short overshoot (Ricks: info props bounce in, never just blink on) */
const popIn = (a = 99) => { const u = Math.min(1, Math.max(0, a / 0.32)); return u >= 1 ? 1 : 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2); };
const lines = (text: string | undefined, col: string, big = 1): [string, number, string?][] => (text ?? '').split('|').filter(Boolean).map((t, i) => [t, (i === 0 ? 1.15 : 0.85) * big, col]);
const LOAF = '#c8843a', LOAF_D = '#8a5226', CRUST = '#e0a860';

function loaf(g: WB, x: number, y: number, z: number, ry = 0, k = 1) {   // a crusty loaf: body + 3 scores
  for (const u of [-0.07, 0, 0.07]) g.sphere(x + u * k * Math.cos(ry), y + 0.07 * k, z - u * k * Math.sin(ry), 0.13 * k, u ? LOAF_D : LOAF, {sy: 0.6});
  for (const u of [-0.07, 0, 0.07]) g.box(x + u * k * Math.cos(ry), y + 0.135 * k, z - u * k * Math.sin(ry), 0.018 * k, 0.012 * k, 0.09 * k, CRUST, {rot: [0, ry + 0.5, 0], ink: false});
}
/** build one prop as a THREE.Group around its local origin (floor at y=0, front faces +z before ry) */
export function buildProp(kind: string, text?: string, col?: string, n = 0): {g: THREE.Group; h: number} {
  const g = new WB();
  switch (kind) {
    case 'board': {   // sidewalk A-frame chalkboard, 0.7 x 1.05 m
      g.box(0, 0.52, -0.08, 0.7, 1.05, 0.04, '#6a4a32', {rot: [-0.16, 0, 0]}); g.box(0, 0.52, 0.08, 0.7, 1.05, 0.04, '#6a4a32', {rot: [0.16, 0, 0]});
      g.card(0, 0.55, 0.115, 0.6, 0.86, 0, texSign(lines(text, '#fff6e0'), col ?? '#24362e', {w: 512, h: 740, border: '#d8d0c0'}), {rot: [0.16, 0, 0]}); return {g: g.build(), h: 1.05}; }
    case 'poster': {  // flat wall sign / banner, 1.6 x 0.8 m, bottom at y (mount it at the height you want)
      g.box(0, 0.4, -0.02, 1.66, 0.86, 0.03, '#2a2230'); g.card(0, 0.4, 0.0, 1.6, 0.8, 0, texSign(lines(text, '#2a2230'), col ?? '#ffe2a8', {w: 1024, h: 512, border: '#c8323a'})); return {g: g.build(), h: 0.86}; }
    case 'card': {    // a big standing number card on an easel: the "screen" that states a fact (price, count, total)
      for (const s of [-1, 1]) g.box(s * 0.32, 0.6, 0.06, 0.04, 1.2, 0.04, '#5a4a5e', {rot: [0.12, 0, 0]}); g.box(0, 0.6, -0.12, 0.04, 1.2, 0.04, '#5a4a5e', {rot: [-0.25, 0, 0]});
      g.box(0, 1.05, 0.02, 0.86, 0.62, 0.03, '#2a2230'); g.card(0, 1.05, 0.04, 0.8, 0.56, 0, texSign(lines(text, col ?? '#2a2230', 1.1), '#fff8ec', {w: 768, h: 538, border: col ?? '#2a2230'})); return {g: g.build(), h: 1.36}; }
    case 'table': {   // folding market table 1.6 x 0.7, top at 0.78, red-white cloth
      g.box(0, 0.76, 0, 1.6, 0.04, 0.7, '#f4efe4'); g.box(0, 0.62, 0.36, 1.62, 0.3, 0.01, '#c8323a', {ink: false});
      for (const sx of [-0.7, 0.7]) for (const sz of [-0.28, 0.28]) g.box(sx, 0.37, sz, 0.04, 0.74, 0.04, '#3a3040'); return {g: g.build(), h: 0.78}; }
    case 'loaves': {  // a pile of N loaves (default 9) in a low wooden tray, 1.2 x 0.5
      g.box(0, 0.03, 0, 1.2, 0.06, 0.5, '#8a5a3a'); const N = n || 9;
      for (let i = 0; i < N; i++) { const row = i % 3, col2 = Math.floor(i / 3); loaf(g, -0.4 + col2 * 0.4 + (row % 2) * 0.05, 0.06 + (row === 2 ? 0.08 : 0), -0.14 + row * 0.14, 0.2 * (i % 2)); }
      return {g: g.build(), h: 0.3}; }
    case 'crate': {   // wooden bakery crate full of loaves, 0.8 x 0.5 x 0.4 (stackable: put the next at y + 0.4)
      g.box(0, 0.2, 0, 0.8, 0.4, 0.5, '#9a6a42'); for (const y of [0.12, 0.28]) g.box(0, y, 0.255, 0.8, 0.05, 0.01, '#6a4428', {ink: false});
      for (let i = 0; i < 4; i++) loaf(g, -0.27 + i * 0.18, 0.36, 0, 1.57, 0.85); return {g: g.build(), h: 0.52}; }
    case 'loaf': { loaf(g, 0, 0, 0, 0, 1.6); return {g: g.build(), h: 0.25}; }
    case 'bag': {     // supermarket sliced bread in a plastic bag with a label
      g.box(0, 0.13, 0, 0.42, 0.26, 0.22, '#f4f0e8', {ink: 0.012}); g.box(0.24, 0.13, 0, 0.08, 0.1, 0.12, '#2f6ab0');
      g.card(0, 0.14, 0.112, 0.38, 0.2, 0, texSign(lines(text ?? 'SUPERMART|WHITE', '#ffffff'), col ?? '#2f6ab0', {w: 512, h: 270})); return {g: g.build(), h: 0.27}; }
    case 'socks': {   // a basket of odd socks with a hand-written tag
      g.cyl(0, 0.16, 0, 0.34, 0.32, '#b8884a', {r2: 0.28} as any); const C = ['#c8323a', '#2f8a8a', '#f2c21a', '#7a4aa0', '#e8e2d6', '#3a6ea5'];
      for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 0.18 * ((i % 3) / 2); g.box(Math.cos(a) * r, 0.34 + (i % 2) * 0.04, Math.sin(a) * r, 0.08, 0.06, 0.24, C[i % C.length], {rot: [0, a, 0.4]}); }
      if (text) g.card(0, 0.18, 0.345, 0.4, 0.2, 0, texSign(lines(text, '#2a2230'), '#fff3d8', {w: 512, h: 256})); return {g: g.build(), h: 0.45}; }
    case 'sockwall': { // a pegboard covered in odd socks, 2.4 x 1.6, bottom at y
      g.box(0, 0.8, -0.03, 2.4, 1.6, 0.04, '#d8c8a8'); const C = ['#c8323a', '#2f8a8a', '#f2c21a', '#7a4aa0', '#e8e2d6', '#3a6ea5', '#e07a3a', '#5a8a3a'];
      for (let i = 0; i < 42; i++) { const cx = -1.05 + (i % 7) * 0.35, cy = 0.2 + Math.floor(i / 7) * 0.24; g.box(cx, cy, 0, 0.09, 0.2, 0.02, C[(i * 5) % C.length], {rot: [0, 0, ((i * 37) % 7 - 3) * 0.12], ink: 0.008}); }
      if (text) g.card(0, 1.48, 0.01, 1.2, 0.22, 0, texSign(lines(text, '#fff6e0'), '#2a2230', {w: 1024, h: 190})); return {g: g.build(), h: 1.6}; }
    case 'clock': {   // a round clock on a short post; text = 'H:MM'
      const [hh, mm] = (text ?? '12:00').split(':').map(Number); g.cyl(0, 0.9, 0, 0.04, 1.8, '#3a3040');
      g.cyl(0, 2.0, 0.0, 0.32, 0.08, '#f4efe4', {rot: [Math.PI / 2, 0, 0]} as any); g.cyl(0, 2.0, -0.02, 0.36, 0.06, '#2a2230', {rot: [Math.PI / 2, 0, 0]} as any);
      const ah = -((hh % 12) + mm / 60) / 12 * Math.PI * 2, am = -mm / 60 * Math.PI * 2;
      g.box(Math.sin(-ah) * 0.09, 2.0 + Math.cos(-ah) * 0.09, 0.05, 0.04, 0.2, 0.02, '#2a2230', {rot: [0, 0, ah], ink: false});
      g.box(Math.sin(-am) * 0.13, 2.0 + Math.cos(-am) * 0.13, 0.055, 0.03, 0.28, 0.02, '#c8323a', {rot: [0, 0, am], ink: false}); return {g: g.build(), h: 2.36}; }
    case 'paper': {   // a newspaper on a stand / in a rack, headline text
      g.box(0, 0.5, 0, 0.5, 1.0, 0.3, '#2f6ab0'); g.card(0, 0.86, 0.152, 0.44, 0.3, 0, texSign(lines(text ?? 'THE DAILY|LAST EDITION', '#2a2230', 0.9), '#f4efe4', {w: 512, h: 350})); return {g: g.build(), h: 1.0}; }
    case 'book': {    // a big hardback book standing on a small stand, title text on the cover
      g.box(0, 0.38, 0, 0.3, 0.76, 0.3, '#5a4a5e'); g.box(0, 0.98, 0.0, 0.34, 0.44, 0.06, col ?? '#2f8a8a', {rot: [-0.15, 0, 0]});
      g.card(0, 0.98, 0.035, 0.3, 0.4, 0, texSign(lines(text ?? 'MY STORY', '#fff6e0', 0.9), col ?? '#2f8a8a', {w: 384, h: 512}), {rot: [-0.15, 0, 0]}); return {g: g.build(), h: 1.22}; }
    case 'tag': {     // a sticky note / receipt pinned at chest height on a post
      g.cyl(0, 0.6, 0, 0.025, 1.2, '#3a3040'); g.card(0, 1.25, 0.03, 0.34, 0.3, 0, texSign(lines(text, '#2a2230', 0.9), col ?? '#ffe27a', {w: 512, h: 450})); return {g: g.build(), h: 1.4}; }
    default: { g.box(0, 0.2, 0, 0.4, 0.4, 0.4, '#ff00ff'); return {g: g.build(), h: 0.4}; }
  }
}
export const PROP_KINDS = ['board', 'poster', 'card', 'table', 'loaves', 'crate', 'loaf', 'bag', 'socks', 'sockwall', 'clock', 'paper', 'book', 'tag'];
/** half-extent of each prop's framing box [hx, hy, hz] + centre height, for 'pos:' camera subjects and the BEAT gate */
export const PROP_BOX: Record<string, [number, number, number, number]> = {board: [0.4, 0.55, 0.3, 0.55], poster: [0.85, 0.45, 0.1, 0.4], card: [0.45, 0.35, 0.2, 1.05], table: [0.82, 0.4, 0.38, 0.4],
  loaves: [0.62, 0.15, 0.27, 0.15], crate: [0.42, 0.27, 0.27, 0.27], loaf: [0.28, 0.12, 0.16, 0.1], bag: [0.28, 0.14, 0.14, 0.13], socks: [0.36, 0.24, 0.36, 0.22],
  sockwall: [1.22, 0.82, 0.1, 0.8], clock: [0.38, 0.38, 0.1, 2.0], paper: [0.27, 0.5, 0.17, 0.75], book: [0.22, 0.3, 0.2, 0.98], tag: [0.2, 0.2, 0.1, 1.25]};

export const StoryPropMesh: React.FC<{pr: StoryProp}> = ({pr}) => {
  const {g} = useMemo(() => buildProp(pr.kind, pr.text, pr.col, pr.n), [pr.kind, pr.text, pr.col, pr.n]);
  return <primitive object={g} position={pr.p} rotation={[0, pr.ry ?? 0, 0]} scale={(pr.s ?? 1) * Math.max(0.001, popIn(pr.age))} />;
};
