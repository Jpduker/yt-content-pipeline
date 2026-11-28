// 02 Piggly Wiggly camera (director's shot list, 03_CAMERA_GRAMMAR): one moving take per beat, push-ins land ON the word,
// pull-backs reveal (the queue, the crowd), travel between subjects instead of cutting. Hard cuts only at place changes.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {
  sign: [[0, 3.7, 4.24], [1.9, 0.5, 0.1]],
  baskets: [[1.5, 0.45, 3.3], 0.45],
  register: [[-2.6, 1.35, 1.6], 0.4],
  cans: [[-2.2, 0.35, -1.4], 0.45],
  board: [[2.6, 0.5, 4.85], 0.5],
};
export const TAKES: Take[] = [
  {name: 'hook', why: 'open on the standoff, push to the clerk on "refused"', keys: [
    K(R.hook, ['youngman', 'woman'], 'MS', -6, 6, 40, {push: 1.05, settle: [0.06, 0.4]}),
    K(T('hook', 'refused') - 0.15, 'youngman', 'MCU', -4, 4, 38, {move: 'arc', lead: 0.25, dur: 0.7, push: 1.04})]},
  {name: 'before', why: 'cut to the counter (place change); list -> the busy clerk', keys: [
    K(R.before, ['youngman', 'grandma'], 'FS', 88, 18, 42, {push: 1.04}),
    K(T('before', 'list') - 0.1, 'grandma', 'MCU', 80, 4, 38, {move: 'pullpush', dur: 0.8}),
    K(T('before', 'scooped') - 0.1, 'youngman', 'MS', 95, 6, 40, {move: 'arc', dur: 0.8, push: 1.04})]},
  {name: 'line', why: 'pull back on "line" to reveal the queue out of the door', keys: [
    K(R.line, ['youngman', 'grandma', 'kid'], 'FS', 140, 18, 50),
]},
  {name: 'line-out', why: 'hard cut outside on "line": the queue spills out of the door', keys: [
    K(T('line', 'line') - 0.1, ['shopper2', 'woman'], 'FS', 70, 10, 62),
    K(T('line', 'door'), ['teacher', 'shopper2', 'woman'], 'FS', 60, 12, 58, {move: 'dolly', dur: 1.2})]},
  {name: 'idea', why: 'Saunders walks in; the camera travels baskets -> price on the cans -> checkout', keys: [
    K(R.idea, 'goldman', 'FS', 8, 6, 42, {push: 1.04}),
    K(T('idea', 'baskets') - 0.15, 'prop:baskets', 'MS', 200, 14, 40, {move: 'arc', dur: 0.7}),
    K(T('idea', 'price') - 0.15, 'arms:goldman', 'MS', 160, 8, 40, {move: 'arc', dur: 0.7}),
    K(T('idea', 'checkout') - 0.15, 'prop:register', 'MS', 25, 12, 40, {move: 'arc', dur: 0.8})]},
  {name: 'laugh', why: 'cut outside (place change); push to each grocer on his line', keys: [
    K(R.laugh, ['banker', 'rancher', 'goldman'], 'WS', 0, 8, 44, {push: 1.04}),
    K(T('laugh', 'Nobody') - 0.15, 'banker', 'MCU', -15, 4, 38, {move: 'pullpush', dur: 0.6}),
    K(T('laugh', "They'll") - 0.15, 'rancher', 'MCU', 15, 4, 38, {move: 'arc', dur: 0.6})]},
  {name: 'name', why: 'tilt up from Saunders to the sign as it flips to PIGGLY WIGGLY', keys: [
    K(R.name, 'goldman', 'MS', 0, 8, 40),
    K(T('name', 'Piggly') - 0.4, 'prop:sign', 'MS', 0, -6, 42, {move: 'pullpush', dur: 0.6, push: 1.05})]},
  {name: 'opening', why: 'cut inside (time change): the smiling clerk refuses; push on "refused"', keys: [
    K(R.opening, ['youngman', 'teacher'], 'MS', -6, 6, 40, {push: 1.05}),
    K(T('opening', 'refused') - 0.15, 'youngman', 'MCU', -4, 4, 38, {move: 'arc', dur: 0.7})]},
  {name: 'grab', why: 'one basket, another, then pull back as everyone grabs one', keys: [
    K(R.grab, ['woman', 'prop:baskets'], 'MS', 205, 10, 40, {push: 1.04}),
    K(T('grab', 'another') - 0.1, ['woman', 'kid'], 'MS', 195, 8, 42, {move: 'arc', dur: 0.6}),
    K(T('grab', 'whole') - 0.2, ['woman', 'kid', 'shopper', 'shopper2', 'grandma'], 'FS', 176, 16, 60, {move: 'dolly', dur: 0.9})]},
  {name: 'result', why: 'cut to the street: the crowd streams in, push to the board on "twelve", then Saunders', keys: [
    K(R.result, ['goldman', 'prop:sign', 'prop:board'], 'FS', 0, 10, 72),
    K(T('result', 'twelve') - 0.2, 'prop:board', 'MS', -15, 6, 40, {move: 'pullpush', dur: 0.8}),
    K(T('result', 'supermarket') - 0.2, 'goldman', 'MS', 5, 6, 40, {move: 'arc', dur: 0.8})]},
  {name: 'twist', why: 'cut close on Saunders; the punchline lands on a push-in and a wink', keys: [
    K(R.twist, 'goldman', 'MS', 0, 4, 40, {push: 1.05}),
    K(T('twist', 'question') - 0.3, 'goldman', 'CU', 0, 2, 36, {move: 'dolly', dur: 0.5, push: 1.04})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
