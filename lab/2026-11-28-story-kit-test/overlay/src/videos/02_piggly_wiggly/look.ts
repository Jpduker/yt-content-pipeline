// 02 Piggly Wiggly (1916): warm day store. The shop sign reads GROCERY until the word "Piggly" in beat `name`, then PIGGLY WIGGLY.
import type {Tod} from '../../engine/look/look';
import {T} from '../../engine/core/clock';
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: ['hook', 'before', 'line', 'idea', 'opening', 'grab', 'twist'] as string[], centre: [0, 0.5] as [number, number], pool: [0, 0, 0.8] as [number, number, number],
  lamp: [0, 2.3, 0.8] as [number, number, number], lampPt: [0, 2.25, 0.8] as [number, number, number], cool: [0, 2.2, 3.5] as [number, number, number], warm: [0, 2.7, -1] as [number, number, number]};
export const MOOD = (_f: number) => 0;
export const SIGNS: [string, number, string?][][] = [
  [['GROCERY', 3, '#f6e7b4'], ['FRESH  ·  CANNED  ·  DRY GOODS', 0.8, '#e9b64a']],
  [['PIGGLY WIGGLY', 2.3, '#f6e7b4'], ['ALL OVER THE WORLD', 0.8, '#e9b64a']],
];
let NAME_F = -1;
/** sign variant per real frame: the new name lands on the spoken word "Piggly" */
export const signAt = (f: number) => { if (NAME_F < 0) NAME_F = Math.round(T('name', 'Piggly') * 30); return f >= NAME_F ? 1 : 0; };
export const BOARD: [string, number, string?][] = [['1922', 1.6, '#f2e3c0'], ['1,200', 1.4, '#f6e7b4'], ['STORES', 1.0, '#f2e3c0']];
