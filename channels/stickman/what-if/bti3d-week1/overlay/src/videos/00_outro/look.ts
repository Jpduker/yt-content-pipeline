// 00 outro: Amber Noir, no captions; the iris + sign-off overlay (engine/render/Outro.tsx) runs on top.
import type {Tod} from '../../engine/look/look';
export * from '../../engine/look/amber';
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
export const MOOD = (_f: number) => 0;
export const OUTRO = {line: 'See you between the ifs!', cta: 'SUBSCRIBE', irisIn: [2.6, 2.9], shut: [3.5, 3.7], face: [0.5, 0.29]};
