import type {Kick, Whip, Flash, Props} from '../../engine/camera/takes_api';
import {autoTakes} from '../../engine/kits/ifverse/auto';
import {STORY} from './story';
export const PROPS: Props = STORY.camProps ?? {};
export const TAKES = autoTakes(STORY);
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
