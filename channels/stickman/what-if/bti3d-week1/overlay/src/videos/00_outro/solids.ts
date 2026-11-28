import {townSolids} from '../../engine/kits/downtown/townData';
import {OVERLOOK_SOLIDS} from '../../engine/kits/ifverse/props';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...townSolids().filter((b) => !b[6].startsWith('far car')), ...OVERLOOK_SOLIDS];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0 && !b[6].startsWith('far car'));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
