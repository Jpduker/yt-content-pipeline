// 02 King Kullen: warm day. Shop sign: GROCERY (the old store) -> FOR RENT (the empty garage) -> KING KULLEN on "doors opened".
import type {Tod} from '../../engine/look/look';
import {T} from '../../engine/core/clock';
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: ['before', 'idea', 'letter', 'twist'] as string[], centre: [0, 0.5] as [number, number], pool: [0, 0, 0.8] as [number, number, number],
  lamp: [0, 2.3, 0.8] as [number, number, number], lampPt: [0, 2.25, 0.8] as [number, number, number], cool: [0, 2.2, 3.5] as [number, number, number], warm: [0, 2.7, -1] as [number, number, number]};
export const MOOD = (_f: number) => 0;
export const SIGNS: [string, number, string?][][] = [
  [['GROCERY', 3, '#f6e7b4'], ['FRESH  ·  CANNED  ·  DELIVERY', 0.8, '#e9b64a']],
  [['FOR RENT', 2.6, '#f6e7b4'], ['GARAGE  ·  INQUIRE WITHIN', 0.8, '#e9b64a']],
  [['KING KULLEN', 2.3, '#f6e7b4'], ["WORLD'S GREATEST PRICE WRECKER", 0.75, '#e9b64a']],
];
let F1 = -1, F2 = -1;
export const signAt = (f: number) => { if (F1 < 0) { F1 = Math.round(T('quit', 'quit') * 30); F2 = Math.round(T('open', 'doors') * 30); } return f >= F2 ? 2 : f >= F1 ? 1 : 0; };
export const BOARD: [string, number, string?][] = [['1936', 1.6, '#f2e3c0'], ['17', 1.6, '#f6e7b4'], ['STORES', 1.0, '#f2e3c0']];
