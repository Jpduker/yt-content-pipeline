// 02 King Kullen camera (kit 03_CAMERA_GRAMMAR): one moving camera per place; hard cuts only for the time jumps
// (hook -> "back then" inside; inside -> the street clock; the twist "years later"). Push-ins land on the word.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R, SHOT_START as S0} from './timeline';
export const PROPS: Props = {
  mailbox: [[-12.5, 1.0, 7.55], 0.45], clock: [[10.6, 3.4, 7.75], 0.5], sign: [[0, 3.7, 4.24], [1.9, 0.5, 0.1]], board: [[2.6, 0.5, 4.85], 0.5],
  letter: [[-2.1, 1.08, 1.7], 0.2], counter: [[-2.4, 1.1, 1.6], [0.8, 0.2, 0.4]], shelves: [[1.3, 1.2, -4.0], [0.5, 1.0, 1.5]], lane: [[-8.0, 0.9, 9.45], [6.0, 0.8, 1.0]],
};
export const TAKES: Take[] = [
  {name: 'mailbox', why: 'open on the letter going into the mailbox, push to his face on "Nobody"', keys: [
    K(R.hook, ['goldman', 'prop:mailbox'], 'MS', 20, 4, 44, {push: 1.04}),
    K(T('hook', 'supermarket') - 0.3, 'goldman', 'MS', -25, 6, 44, {move: 'arc', dur: 1.2}),   // orbit round him while the idea is named
    K(T('hook', 'Nobody') - 0.2, 'goldman', 'MCU', 10, 3, 40, {move: 'dolly', dur: 0.7})]},
  {name: 'store', why: 'hard cut (time jump "Back then"): the old counter, the delivery boy, then Cullen up the aisle and back to the counter', keys: [
    K(S0.before / 30, ['youngman', 'grandma'], 'MS', 100, 16, 58, {push: 1.04}),
    K(T('before', 'clerk') - 0.3, ['youngman', 'grandma'], 'MS', 125, 14, 56, {move: 'arc', dur: 1.3}),
    K(T('before', 'delivery') - 0.3, ['kid'], 'MS', 80, 14, 50, {move: 'arc', dur: 1.1}),
    K(R.idea, 'goldman', 'FS', 0, 6, 50, {move: 'arc', dur: 1.2}),
    K(T('idea', 'crazy') - 0.3, 'goldman', 'FS', 28, 8, 50, {move: 'arc', dur: 1.2}),
    K(T('idea', 'giant') - 0.2, 'goldman', 'MS', 4, 4, 42, {move: 'dolly', dur: 0.6}),
    K(T('idea', 'thousand') - 0.2, 'goldman', 'MS', -12, 8, 48, {move: 'arc', dur: 1.0}),
    K(T('idea', 'Cash') - 0.25, 'goldman', 'MS', 18, 6, 46, {move: 'arc', dur: 1.0}),
    K(T('idea', 'parking') - 0.2, 'goldman', 'MCU', 40, 3, 42, {move: 'dolly', dur: 0.6})]},
  {name: 'counter', why: 'hard cut (time passes): he writes the six pages at the counter, holds up the envelope on "sent"', keys: [
    K(S0.letter / 30, 'goldman', 'MS', 90, 10, 50, {push: 1.04}),
    K(T('letter', 'sent') - 0.2, 'goldman', 'MCU', 100, 4, 44, {move: 'dolly', dur: 0.6})]},
  {name: 'street', why: 'hard cut to the street clock (days pass), then one camera down the block to the garage, the laugh, the cars, the result', keys: [
    K(S0.wait / 30, ['goldman', 'prop:clock'], 'FS', 12, 4, 50, {push: 1.04}),
    K(T('wait', 'went') - 0.3, ['goldman', 'prop:clock'], 'FS', -22, 6, 50, {move: 'arc', dur: 1.3}),
    K(T('wait', 'answered') - 0.2, 'goldman', 'MCU', 14, 3, 40, {move: 'dolly', dur: 0.6}),
    K(R.quit, 'goldman', 'FS', 10, 6, 50, {move: 'arc', dur: 1.2, track: 8}),
    K(T('quit', 'moved') - 0.3, 'goldman', 'FS', 40, 8, 52, {move: 'arc', dur: 1.3, track: 8}),
    K(T('quit', 'garage') - 0.2, ['goldman', 'prop:sign'], 'FS', 0, 4, 54, {move: 'pullpush', dur: 0.9}),
    K(R.laugh, ['rancher', 'preacher', 'goldman'], 'FS', 0, 6, 54, {move: 'arc', dur: 1.1}),
    K(T('laugh', 'garage') - 0.3, ['rancher', 'preacher'], 'FS', 35, 8, 52, {move: 'arc', dur: 1.1}),
    K(T('laugh', 'delivery') - 0.2, 'preacher', 'MCU', 15, 2, 40, {move: 'dolly', dur: 0.5}),
    K(T('open', 'doors') - 0.2, ['goldman', 'prop:sign'], 'FS', 0, 2, 54, {move: 'pullpush', dur: 0.8}),
    K(T('open', 'car') - 0.2, ['goldman', 'rancher', 'preacher'], 'FS', 70, 22, 60, {move: 'arc', dur: 1.2}),
    K(T('open', 'whole') - 0.2, ['goldman', 'rancher', 'preacher'], 'FS', -55, 16, 60, {move: 'pullpush', dur: 1.0}),
    K(R.result, ['goldman', 'prop:board'], 'FS', -10, 16, 60, {move: 'dolly', dur: 1.0}),
    K(T('result', 'seventeen') - 0.2, ['prop:board'], 'MS', 30, 14, 44, {move: 'dolly', dur: 0.6}),
    K(T('result', 'chains') - 0.3, 'goldman', 'MS', 60, 8, 46, {move: 'arc', dur: 1.2}),
    K(T('result', 'copying') - 0.2, 'goldman', 'MS', 35, 4, 42, {move: 'arc', dur: 1.0})]},
  {name: 'office', why: 'hard cut (years later): the president finds the letter; push on "never", hold the shrug', keys: [
    K(S0.twist / 30, ['magee', 'prop:letter'], 'MS', 90, 8, 50, {push: 1.04}),
    K(T('twist', 'never') - 0.25, 'magee', 'MCU', 100, 3, 44, {move: 'dolly', dur: 0.6}),
    K(T('twist', 'worth') - 0.2, 'magee', 'CU', 95, 2, 44, {move: 'dolly', dur: 0.5})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
