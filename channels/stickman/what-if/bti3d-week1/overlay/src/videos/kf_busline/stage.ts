import {TOTAL, shotAt} from '../../engine/core/clock';
import {seq, type PersonP} from '../../engine/chars/rig';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: any[]; extra: string[]; cars: any[]; meters: any[]; things: {}; clock: number; nStoryCars: number; shot: string};
// one waiting crowd at the stop (BTI cast): the hero, Nana on the bench, a commuter on his phone, a woman walking up, a kid by the news boxes
const CAST: [string, number, number, string, string, any?][] = [
  ['you', 0.9, 2.9, 'idle', 'neutral'], ['nana', -0.9, 2.3, 'idle', 'happy', {sit: true, seatH: 0.46}], ['man1', 2.6, 3.55, 'idle', 'neutral'],
  ['woman1', -4.4, 3.2, 'walk', 'happy'], ['kid1', -7.8, 2.4, 'idle', 'surprised'], ['teen2', 8.2, 2.6, 'idle', 'smirk'],
];
export function stage(f: number): Stage {
  const s = shotAt(f), P: PersonP[] = CAST.map(([who, x, z, act, expr, extra]) => ({who: who as any, p: [x, 0, z], ...seq(s.lf, [[0, act as any, expr as any]]), gaze: 'cam' as const, ...(extra ?? {})}));
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 10, nStoryCars: 0, shot: s.name};
}
