// 03 One Second (Between the Ifs, IFVERSE 3D test): A6 "Amber Noir" sunset - plum sky, low amber sun behind the skyline, lit windows,
// plum toon shadows, amber key from screen-left/back, soft-light split grade + plum vignette. Freeze = desaturate + cool.
import type {Tod} from '../../engine/look/look';
import {T} from '../../engine/core/clock';
export * from '../../engine/look/amber';
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
export const MOOD = (_f: number) => 0;
/** freeze 0..1 per real second: the world loses its colour while time is stopped */
const FZ: [number, number][] = [];
export const freezeSpans = () => {
  if (!FZ.length) {
    const span = (a: number, b: number) => FZ.push([a, b]);
    span(T('yours', 'one') - 0.05, T('yours', 'second') + 0.85);                // the hook demo
    span(T('pigeon', 'one'), T('pigeon', 'second') + 0.8);                     // the pigeon
    span(T('cup', 'catch') - 0.1, T('cup', 'cup') + 0.6); span(T('shoe', 'tie') - 0.1, T('shoe', 'shoe') + 0.6); span(T('cross', 'cross') - 0.1, T('cross', 'street') + 0.6);
    span(T('freeze', 'world') - 0.15, T('freeze', 'curb') + 0.6);              // the real one
  }
  return FZ;
};
export const freezeAt = (rt: number) => {
  freezeSpans(); let v = 0; for (const [a, b] of FZ) v = Math.max(v, Math.min(1, (rt - a) / 0.1, (b - rt) / 0.25)); return Math.max(0, v);
};
export const SIGNS: [string, number, string?][][] = [[['CORNER SHOP', 2.2, '#ffe2a8'], ['OPEN LATE', 0.8, '#ffb347']]];
export const BOARD: [string, number, string?][] = [['BUS', 1.4, '#ffe2a8'], ['12', 1.8, '#ffb347']];
// IFVERSE world dressing: dusk tint on every set colour, the tower behind the overlook removed (open vista), towers as plum silhouettes
export const EMPH = ['sixteen', 'one', 'second', 'one-second', 'strength', 'stops'];
