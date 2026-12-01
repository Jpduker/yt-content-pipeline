import {buslineSolids} from '../../engine/kits/bti/busline';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = buslineSolids(); export const LOGIC_SOLIDS: Box[] = SOLIDS; export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
