// 02 Piggly Wiggly: grocery shell + counter + shelf runs (+ the town for the street beats).
import {townSolids} from '../../engine/kits/downtown/townData';
type Box = [number, number, number, number, number, number, string];
const STORE: Box[] = [
  [-4.1, -3.9, 0, 3.6, -14, 4, 'wall L'], [3.9, 4.1, 0, 3.6, -14, 4, 'wall R'], [-4, 4, 0, 3.6, -14.1, -13.9, 'wall back'],
  [-4, -1.2, 0, 3.6, 3.9, 4.25, 'front L'], [1.2, 4, 0, 3.6, 3.9, 4.25, 'front R'], [-1.2, 1.2, 2.6, 3.6, 3.9, 4.25, 'front lintel'],
  [-3.2, -1.6, 0, 1.06, 1.22, 1.98, 'counter'],
  [-1.75, -0.85, 0, 2.2, -11.85, -2.25, 'shelf L'], [0.85, 1.75, 0, 2.2, -11.85, -2.25, 'shelf R'],
  [-4, -3.4, 0, 2.2, 0.55, 2.65, 'wall shelf'], [-2.55, -1.85, 0, 0.6, -1.75, -1.05, 'cans L'], [1.85, 2.55, 0, 0.6, -1.75, -1.05, 'cans R'],
  [3.3, 3.9, 0, 0.65, 3.25, 3.85, 'barrel'],
  [-1.25, -0.8, 0, 2.6, 2.9, 4.15, 'door leaf L'], [0.8, 1.25, 0, 2.6, 2.9, 4.15, 'door leaf R'],
].filter((b) => b.length === 7) as Box[];
export const SOLIDS: Box[] = [...townSolids(), ...STORE];
export const LOGIC_SOLIDS: Box[] = [[1.25, 1.75, 0, 0.9, 3.05, 3.55, 'baskets'] as Box, ...SOLIDS].filter((b) => b[2] < 1.0 && !b[6].startsWith('far car') && !b[6].startsWith('wall') && !b[6].startsWith('front lintel'));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
