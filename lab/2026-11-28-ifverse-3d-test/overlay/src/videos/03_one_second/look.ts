// 03 One Second (Between the Ifs, IFVERSE 3D test): A6 "Amber Noir" sunset - plum sky, low amber sun behind the skyline, lit windows,
// plum toon shadows, amber key from screen-left/back, soft-light split grade + plum vignette. Freeze = desaturate + cool.
import type {Tod} from '../../engine/look/look';
import {T} from '../../engine/core/clock';
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
export const MOOD = (_f: number) => 0;
export const LIGHT = {sun: '#ffb46a', sunI: 3.1, sunOff: [-9, 5.5, -10] as [number, number, number], skyFill: '#b07ab8', groundFill: '#5a2e4a', hemiI: 1.25, amb: '#ffd9c0', ambI: 0.35};
export const SKY = {stops: [[0, '#2e1a48'], [0.38, '#7a2f6e'], [0.62, '#d8546a'], [0.8, '#ff9a4a'], [1, '#ffc46a']] as [number, string][], cap: '#2a1844',
  skyline: ['rgba(92,44,104,.92)', 'rgba(58,28,74,.97)'] as [string, string], cloud: 'rgba(255,170,150,.28)', cloudShade: 'rgba(120,60,120,.25)', glow: [0.78, 'rgba(255,190,110,.55)'] as [number, string],
  sun: [[0.24, 0.66, 70, 'rgba(255,200,120,.75)'], [0.74, 0.66, 70, 'rgba(255,200,120,.75)']] as [number, number, number, string][], sunCore: '#ffe6a0', lit: 'rgba(255,205,110,.9)'};
export const RAMP = [96, 64, 116, 255, 186, 150, 182, 255, 255, 244, 234, 255];
export const GROUND = {asphalt: '#4a3250', sidewalk: '#9a7a86'};
export const FOG: [string, number, number] = ['#8a4a7a', 28, 140];
export const GRADE = {vignette: 'rgba(40,14,48,.85)', warm: 'rgba(255,165,80,.55)', cool: 'rgba(70,40,130,.5)', warmA: 1, coolA: 1};
/** freeze 0..1 per real second: the world loses its colour while time is stopped */
const FZ: [number, number][] = [];
export const freezeSpans = () => {
  if (!FZ.length) {
    const span = (a: number, b: number) => FZ.push([a, b]);
    span(T('yours', 'one') - 0.05, T('yours', 'second') + 0.55);                // the hook demo
    span(T('pigeon', 'one'), T('pigeon', 'second') + 0.5);                     // the pigeon
    span(T('cup', 'catch') - 0.1, T('cup', 'cup') + 0.35); span(T('shoe', 'tie') - 0.1, T('shoe', 'shoe') + 0.35); span(T('cross', 'cross') - 0.1, T('cross', 'street') + 0.35);
    span(T('freeze', 'world') - 0.15, T('freeze', 'curb') + 0.25);              // the real one
  }
  return FZ;
};
export const freezeAt = (rt: number) => {
  freezeSpans(); let v = 0; for (const [a, b] of FZ) v = Math.max(v, Math.min(1, (rt - a) / 0.12, (b - rt) / 0.15)); return Math.max(0, v);
};
export const SIGNS: [string, number, string?][][] = [[['CORNER SHOP', 2.2, '#ffe2a8'], ['OPEN LATE', 0.8, '#ffb347']]];
export const BOARD: [string, number, string?][] = [['BUS', 1.4, '#ffe2a8'], ['12', 1.8, '#ffb347']];
// IFVERSE world dressing: dusk tint on every set colour, the tower behind the overlook removed (open vista), towers as plum silhouettes
export const TINT: [string, number] = ['#4a2458', 0.38];
export const HIDE_TOWERS = [3];
export const TOWER_COLS = ['#4a2a5a', '#3a2450', '#55305e', '#432856', '#3a2a52'];
