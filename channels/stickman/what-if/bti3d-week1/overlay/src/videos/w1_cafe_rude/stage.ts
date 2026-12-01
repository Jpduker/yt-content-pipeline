// IFVERSE auto-staged Short: all staging lives in story.ts (data); engine/kits/ifverse/auto.ts runs it.
import {TOTAL, shotAt} from '../../engine/core/clock';
import {autoStage, type AutoStage} from '../../engine/kits/ifverse/auto';
import {STORY} from './story';
export {TOTAL, shotAt};
export type Stage = AutoStage;
export const stage = (f: number): Stage => autoStage(STORY, f);
