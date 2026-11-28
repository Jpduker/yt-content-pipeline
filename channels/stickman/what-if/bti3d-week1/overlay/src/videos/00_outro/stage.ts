// 00 outro staging: the hero alone at the overlook rail at sunset, waves to the viewer, then a thumbs-up wink as the iris closes.
import {TOTAL, shotAt} from '../../engine/core/clock';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: any[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
export function stage(f: number): Stage {
  const P: PersonP[] = [{who: 'you', p: [0.6, 0, 6.2], ...seq(f, [[0, 'wave', 'happy'], [62, 'wink', 'grin']]), gaze: 'cam'}];
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 18, nStoryCars: 0};
}
