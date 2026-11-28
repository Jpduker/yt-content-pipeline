// 03 One Second camera (kit 03_CAMERA_GRAMMAR): one moving camera; push-ins land ON the word, pull-backs reveal (the laughing crowd,
// the frozen street). ONE hard cut: day -> "every evening" (time change). Whips only for "Jax is too far away" (a look across the block).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {
  car: [[-3.7, 1.0, 9.45], [1.6, 0.9, 0.9]],
  lane: [[-2.7, 1.6, 11.6], [2.5, 1.5, 1.3]],
  bird: [[0.6, 1.8, 6.95], 0.35],
  cup: [[1.0, 0.8, 6.55], 0.25],
  road: [[1.1, 1.0, 12.7], [0.6, 1.0, 6.6]],
};
export const TAKES: Take[] = [
  {name: 'day', why: 'the bus stop at sunset: the group -> push to the hero on "Yours" -> arc to Jax and the car -> Mira -> pigeon -> pull back on the laugh', keys: [
    K(R.hook, ['you', 'mira', 'theo', 'jax'], 'FS', 6, 6, 42, {push: 1.04, settle: [0.06, 0.4]}),
    K(T('yours', 'Yours') - 0.15, 'you', 'MS', -8, 2, 40, {move: 'dolly', dur: 0.6, push: 1.04}),
    K(T('powers', 'Jax') - 0.25, ['jax', 'prop:car'], 'FS', 112, 8, 50, {move: 'arc', dur: 0.9}),
    K(T('mira', 'Mira') - 0.2, ['mira', 'teen1'], 'MS', 15, 4, 42, {move: 'arc', dur: 0.8}),
    K(T('pigeon', 'pigeon') - 0.2, ['you', 'prop:bird'], 'MS', -5, -6, 44, {move: 'arc', dur: 0.8}),
    K(T('laugh', 'laughs') - 0.25, ['jax', 'teen1', 'teen2', 'mira', 'you'], 'FS', 4, 9, 66, {move: 'pullpush', dur: 0.9, sx: -0.06}),
    K(T('laugh', 'calls') - 0.15, 'jax', 'MCU', 15, 2, 38, {move: 'dolly', dur: 0.5}),
    K(T('theo', 'Theo') - 0.2, ['theo', 'you'], 'MS', -12, 6, 42, {move: 'arc', dur: 0.8, push: 1.04})]},
  {name: 'evening', why: 'hard cut: "every evening" (time change). Practice x3, then the accident and the real freeze in one moving take', keys: [
    K(R.practice, ['you', 'theo'], 'MS', 25, 6, 42, {push: 1.05}),
    K(T('cup', 'catch') - 0.2, ['you', 'prop:cup'], 'MS', 10, 4, 40, {move: 'arc', dur: 0.6}),
    K(T('shoe', 'tie') - 0.2, ['theo', 'you'], 'MS', -20, 12, 42, {move: 'arc', dur: 0.6}),
    K(T('cross', 'cross') - 0.2, 'you', 'WS', 180, 14, 50, {move: 'whip', dur: 0.3, track: 4}),
    K(R.ball - 0.1, ['theo', 'you'], 'FS', 60, 8, 50, {move: 'arc', dur: 0.9, track: 8}),
    K(T('bus', 'bus') - 0.15, ['theo', 'prop:lane'], 'FS', 80, 6, 52, {move: 'dolly', dur: 0.6}),
    K(T('far', 'Jax') - 0.15, 'jax', 'MS', 15, 4, 40, {move: 'whip', dur: 0.3}),
    K(T('far', 'Mira') - 0.15, 'mira', 'MS', 0, 4, 40, {move: 'whip', dur: 0.3}),
    K(T('need', 'need') - 0.2, 'you', 'MS', 0, 3, 40, {move: 'dolly', dur: 0.6}),
    K(T('need', 'one') - 0.25, 'you', 'CU', 0, 2, 36, {move: 'dolly', dur: 0.5, push: 1.03}),
    K(T('freeze', 'world') - 0.1, ['you', 'theo'], 'WS', 150, 14, 56, {move: 'arc', dur: 1.0, track: 4}),
    K(T('freeze', 'curb') - 0.2, ['you', 'theo'], 'FS', 20, 6, 46, {move: 'arc', dur: 0.8, track: 8}),
    K(T('after', 'Nobody') - 0.2, ['mira', 'jax', 'teen1', 'teen2', 'you', 'theo'], 'FS', 4, 9, 62, {move: 'pullpush', dur: 0.9}),
    K(T('name', 'Theo') - 0.2, ['theo', 'you'], 'MS', -10, 5, 42, {move: 'arc', dur: 0.8}),
    K(T('name', "hero's") - 0.3, ['theo', 'you'], 'MCU', -6, 3, 38, {move: 'dolly', dur: 0.6, push: 1.04})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
