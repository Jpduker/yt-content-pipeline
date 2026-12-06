import type {Tod} from '../../engine/look/look';
import {freezeLevel} from '../../engine/kits/ifverse/auto';
import {STORY} from './story';
export * from '../../engine/look/amber';
export const TOD: [number, Tod][] = [[0, 'day']];
export const TOD_BY_SHOT: Record<string, string> = (STORY as any).tod ?? {};
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
export const MOOD = (_f: number) => 0;
export const EMPH = STORY.emph ?? [];
export const freezeAt = (rt: number) => freezeLevel(STORY, rt);
