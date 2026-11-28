// 03 One Second: shop shell (as 02) + the bus-stop bench + pole; the road is open (the bus is staged, not a solid).
import {townSolids} from '../../engine/kits/downtown/townData';
import {OVERLOOK_SOLIDS} from '../../engine/kits/ifverse/props';
type Box = [number, number, number, number, number, number, string];
const STORE: Box[] = [
  [-4.1, -3.9, 0, 3.6, -14, 4, 'wall L'], [3.9, 4.1, 0, 3.6, -14, 4, 'wall R'], [-4, 4, 0, 3.6, -14.1, -13.9, 'wall back'],
  [-4, -1.2, 0, 3.6, 3.9, 4.25, 'front L'], [1.2, 4, 0, 3.6, 3.9, 4.25, 'front R'], [-1.2, 1.2, 2.6, 3.6, 3.9, 4.25, 'front lintel'],
  [-3.2, -1.6, 0, 1.06, 1.22, 1.98, 'counter'],
  [-1.75, -0.85, 0, 2.2, -11.85, -2.25, 'shelf L'], [0.85, 1.75, 0, 2.2, -11.85, -2.25, 'shelf R'],
  [-4, -3.4, 0, 2.2, 0.55, 2.65, 'wall shelf'], [-2.55, -1.85, 0, 0.6, -1.75, -1.05, 'cans L'], [1.85, 2.55, 0, 0.6, -1.75, -1.05, 'cans R'],
  [3.3, 3.9, 0, 0.65, 3.25, 3.85, 'barrel'],
];
const STOP: Box[] = [[1.3, 3.2, 0, 0.95, 4.8, 5.3, 'bench'], [4.33, 4.47, 0, 2.9, 7.88, 8.02, 'bus pole']];
export const SOLIDS: Box[] = [...townSolids().filter((b) => !b[6].startsWith('far car')), ...OVERLOOK_SOLIDS];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0 && !b[6].startsWith('far car') && !b[6].startsWith('wall') && !b[6].startsWith('front lintel'));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'day2', kind: 'FLOOR', why: 'Jax lifts the car (his power) - it is meant to leave the ground'}, {key: 'day2~', kind: 'FLOOR', why: 'car lift'}, {key: 'day3~', kind: 'FLOOR', why: 'car lift'},
  {key: 'evening10', kind: 'FLOOR', why: 'the hero carries Theo (lifted 0.34 m)'}, {key: 'evening11~', kind: 'FLOOR', why: 'carry'},
  {key: 'freeze', kind: 'LOGIC', why: 'the hero holds Theo - their bodies touch on purpose'}, {key: 'evening10', kind: 'OCCL', why: 'carry: Theo is in his arms'},
];
