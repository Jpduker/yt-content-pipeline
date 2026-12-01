import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {block: [[0, 4, 1], [14, 4, 3]], bus: [[12, 1.6, 6.2], [5.5, 1.6, 1.3]], busfront: [[6.9, 1.6, 6.2], [0.8, 1.4, 1.3]], shelter: [[0, 1.3, 2.3], [2.4, 1.3, 1.0]]};
// low, wide lens (fov 54-64, lens at knee-chest height) as the world brief asks
export const TAKES: Take[] = [
  {name: 'wide', keys: [K(R.wide, ['you', 'nana', 'man1', 'kid1'], 'FS', -62, 9, 64)]},
  {name: 'stop', keys: [K(R.stop, ['you', 'nana'], 'FS', -76, 3, 58)]},
  {name: 'through', keys: [K(R.through, ['you', 'man1', 'nana'], 'FS', 70, 4, 60)]},
  {name: 'lane', keys: [K(R.lane, ['prop:busfront', 'you', 'man1'], 'FS', 8, 6, 62)]},
  {name: 'two', keys: [K(R.two, ['you', 'nana'], 'MS', -35, 5, 54)]},
];
export const KICKS: Kick[] = []; export const WHIPS: Whip[] = []; export const FLASHES: Flash[] = [];
