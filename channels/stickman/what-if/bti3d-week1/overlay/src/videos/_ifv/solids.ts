import {worldSolids} from '../../engine/kits/ifverse/world';
import {STORY} from './story';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = worldSolids(STORY.world);
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0 && !b[6].startsWith('far car') && !b[6].includes('bench') && !['table', 'window bar', 'chair'].includes(b[6]));   // people sit ON the bench
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = STORY.waivers ?? [];
