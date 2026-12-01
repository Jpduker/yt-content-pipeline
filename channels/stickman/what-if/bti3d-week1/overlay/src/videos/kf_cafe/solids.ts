import {cafeSolids} from '../../engine/kits/bti/cafe';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = cafeSolids(); export const LOGIC_SOLIDS: Box[] = SOLIDS; export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
