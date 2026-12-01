import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {front: [[0.5, 1.8, 3.3], [2.4, 1.5, 0.5]], counter: [[-2.6, 1.3, -3.2], [3, 0.6, 0.5]]};
// low, wide lens (fov 54-64, lens at knee-chest height) as the world brief asks
export const TAKES: Take[] = [
  {name: 'wide', keys: [K(R.wide, ['woman1', 'you', 'dad'], 'FS', 32, 10, 62)]},
  {name: 'counter', keys: [K(R.counter, ['woman1', 'you'], 'MS', 12, 4, 54)]},
  {name: 'table', keys: [K(R.table, ['mira', 'man1'], 'FS', -20, 6, 58)]},
  {name: 'window', keys: [K(R.window, ['teen1'], 'MS', 8, 4, 56)]},
  {name: 'outside', keys: [K(R.outside, 'prop:front', 'FS', 10, 5, 64)]},
];
export const KICKS: Kick[] = []; export const WHIPS: Whip[] = []; export const FLASHES: Flash[] = [];
