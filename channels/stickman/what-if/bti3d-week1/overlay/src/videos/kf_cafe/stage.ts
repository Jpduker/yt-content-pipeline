import {TOTAL, shotAt} from '../../engine/core/clock';
import {seq, type PersonP} from '../../engine/chars/rig';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: any[]; extra: string[]; cars: any[]; meters: any[]; things: {}; clock: number; nStoryCars: number; shot: string};
// one waiting crowd at the stop (BTI cast): the hero, Nana on the bench, a commuter on his phone, a woman walking up, a kid by the news boxes
const CAST: [string, number, number, string, string, any?][] = [
  ['woman1', -2.6, -4.0, 'talk', 'happy'], ['you', -3.1, -2.1, 'idle', 'neutral'], ['dad', -1.7, -2.2, 'cross', 'smug'],
  ['mira', 3.26, -0.43, 'talk', 'happy', {sit: true, seatH: 0.48}], ['teen1', -1.4, 2.16, 'idle', 'neutral', {sit: true, seatH: 0.74}], ['man1', 3.94, -2.33, 'idle', 'neutral', {sit: true, seatH: 0.48}],
];
export function stage(f: number): Stage {
  const s = shotAt(f), P: PersonP[] = CAST.map(([who, x, z, act, expr, extra]) => ({who: who as any, p: [x, 0, z], ...seq(s.lf, [[0, act as any, expr as any]]), gaze: 'cam' as const, ...(extra ?? {})}));
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 10, nStoryCars: 0, shot: s.name};
}
