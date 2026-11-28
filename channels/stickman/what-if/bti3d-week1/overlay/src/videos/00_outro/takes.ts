// 00 outro camera: one slow push on the hero (face held at the iris centre, 50 % / 36 %).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {};
export const TAKES: Take[] = [{name: 'outro', why: 'hold the hero, slow push into the iris', keys: [K(R.outro, 'you', 'MS', 0, 4, 40, {push: 1.12})]}];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
