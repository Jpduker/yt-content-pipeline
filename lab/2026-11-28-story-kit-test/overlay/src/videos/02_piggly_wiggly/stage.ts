// 02 Piggly Wiggly staging: who stands where per frame. Store interior: door at z = 4 (x -1.2..1.2), counter at x -2.4 z 1.6,
// aisles go back toward z -12. Street: sidewalk z 4.6..8. Cast: goldman = Clarence Saunders, youngman = the clerk,
// grandma / woman / shopper / shopper2 / kid / teacher = shoppers, banker + rancher = the other grocers.
import {TOTAL, shotAt, W, type V3} from '../../engine/core/clock';
import {autoGaze, pathAt, type Key} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; baskets: number};

const SAUNDERS = 'goldman', CLERK = 'youngman';
const LINE: [string, V3][] = [['grandma', [-2.4, 0, 2.45]], ['kid', [-1.6, 0, 2.9]], ['shopper', [-0.8, 0, 3.35]], ['teacher', [-0.1, 0, 3.95]], ['shopper2', [0.15, 0, 4.85]], ['woman', [0.45, 0, 5.75]]];
const at = (s: string, w: string) => W(s, w);

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], K: CarP[] = [], Mt: MeterP[] = [];
  let baskets = 4;
  const counterClerk = (o: Partial<PersonP> = {}): PersonP => ({who: CLERK, p: [-2.4, 0, 0.95], act: 'idle', expr: 'neutral', gaze: [-2.4, 1, 2.45], ...o});
  switch (s.name) {
    case 'hook':   // the clerk stands by the shelves, arms crossed, politely NOT fetching; the shopper with her list can't believe it
      P.push({who: CLERK, p: [0.35, 0, -4.7], ...seq(lf, [[0, 'idle', 'smug'], [at('hook', 'refused') - 4, 'cross', 'smug']]), gaze: [-0.35, 1, -3.8]});
      P.push({who: 'woman', p: [-0.35, 0, -3.8], ...seq(lf, [[0, 'present', 'happy'], [at('hook', 'refused') + 2, 'shrug', 'shock']]), gaze: [0.35, 1, -4.7]});
      break;
    case 'before': {   // the old way: list over the counter, clerk scoops, weighs and wraps while grandma waits
      const busy = at('before', 'scooped');
      P.push(counterClerk({...seq(lf, [[0, 'talk', 'neutral'], [busy - 3, 'tired', 'tired']]), talk: lf < busy}));
      P.push({who: 'grandma', p: [-2.4, 0, 2.45], ...seq(lf, [[0, 'present', 'happy'], [busy, 'idle', 'tired']]), gaze: [-2.4, 1, 0.95]});
      break; }
    case 'line':   // pull back: one clerk, one list, a line out of the door
      P.push(counterClerk({act: 'tired', expr: 'tired'}));
      LINE.forEach(([who, p], i) => P.push({who: who as any, p, act: i % 2 ? 'tired' : 'idle', expr: i === 1 ? 'sad' : 'tired', gaze: [-2.4, 1, 1.0], seed: i}));
      break;
    case 'idea': {   // Saunders walks in from the aisle and presents each change on its word
      const k: Key[] = [[0, 0.9, -1.6], [at('idea', 'took') + 18, 0.2, 1.4]];
      const [x, z] = pathAt(k, lf), walking = lf < k[1][0];
      P.push({who: SAUNDERS, p: [x, 0, z], ...seq(lf, walking ? [[0, 'walk', 'proud']] : [[0, 'present', 'proud'], [at('idea', 'price'), 'point', 'happy'], [at('idea', 'checkout'), 'present', 'proud']]),
        gaze: walking ? undefined : lf < at('idea', 'price') ? [1.5, 0.5, 3.3] : lf < at('idea', 'checkout') ? [2.2, 0.4, -1.4] : [-2.6, 1.3, 1.6]});
      break; }
    case 'laugh': {   // outside on the sidewalk: two rival grocers laugh at the idea; Saunders in the doorway
      const q1 = at('laugh', 'Nobody'), q2 = at('laugh', "They'll");
      P.push({who: 'banker', p: [-1.05, 0, 6.4], ...seq(lf, [[0, 'idle', 'smug'], [q1, 'point', 'grin'], [q2, 'cheer', 'grin']]), talk: lf >= q1 && lf < q2, gaze: [0, 1.4, 4.6]});
      P.push({who: 'rancher', p: [1.0, 0, 6.55], ...seq(lf, [[0, 'cross', 'smirk'], [q2, 'point', 'grin']]), talk: lf >= q2, gaze: [0, 1.4, 4.6]});
      P.push({who: SAUNDERS, p: [0.0, 0, 4.65], act: 'cross', expr: 'smug', gaze: [0, 1.2, 6.5]});
      break; }
    case 'name': {   // the sign flips to PIGGLY WIGGLY on the word; the grocers stop laughing
      const nm = at('name', 'Piggly');
      P.push({who: SAUNDERS, p: [0.0, 0, 4.65], ...seq(lf, [[0, 'idle', 'smirk'], [nm - 6, 'present', 'proud']]), gaze: lf < nm ? [0, 3.7, 4.3] : 'cam'});
      P.push({who: 'banker', p: [-1.05, 0, 6.4], ...seq(lf, [[0, 'cheer', 'grin'], [nm + 4, 'idle', 'shock']]), gaze: [0, 3.7, 4.3]});
      P.push({who: 'rancher', p: [1.0, 0, 6.55], ...seq(lf, [[0, 'point', 'grin'], [nm + 6, 'idle', 'surprised']]), gaze: [0, 3.7, 4.3]});
      break; }
    case 'opening': {   // opening day: the clerk smiles, arms crossed; a shopper points at a shelf - "you fetch it"
      const rf = at('opening', 'refused');
      P.push({who: CLERK, p: [0.35, 0, -4.7], ...seq(lf, [[0, 'idle', 'happy'], [rf - 4, 'cross', 'happy']]), gaze: [-0.35, 1, -3.8]});
      P.push({who: 'teacher', p: [-0.35, 0, -3.8], ...seq(lf, [[0, 'point', 'happy'], [rf + 3, 'shrug', 'surprised']]), gaze: [0.35, 1, -4.7], pointUp: false});
      break; }
    case 'grab': {   // one basket, then another, then everyone: the stack by the door empties
      const g1 = at('grab', 'grabbed'), g2 = at('grab', 'another'), g3 = at('grab', 'whole');
      baskets = lf < g1 ? 4 : lf < g2 ? 3 : lf < g3 ? 2 : 0;
      P.push({who: 'woman', p: [1.0, 0, 2.75], ...seq(lf, [[0, 'idle', 'neutral'], [g1, 'proud', 'happy']]), basket: lf >= g1, gaze: lf < g1 ? [1.5, 0.5, 3.3] : 'cam'});
      P.push({who: 'kid', p: [0.25, 0, 3.15], ...seq(lf, [[0, 'idle', 'surprised'], [g2, 'bounce', 'grin']]), basket: lf >= g2, gaze: [1.5, 0.5, 3.3]});
      P.push({who: 'shopper', p: [-0.55, 0, 2.7], ...seq(lf, [[0, 'idle', 'neutral'], [g3, 'cheer', 'happy']]), basket: lf >= g3});
      P.push({who: 'shopper2', p: [-1.25, 0, 3.1], ...seq(lf, [[0, 'idle', 'neutral'], [g3 + 4, 'cheer', 'grin']]), basket: lf >= g3 + 4});
      P.push({who: 'grandma', p: [1.95, 0, 2.35], ...seq(lf, [[0, 'idle', 'happy'], [g3 + 8, 'proud', 'happy']]), basket: lf >= g3 + 8});
      break; }
    case 'result': {   // the street: shoppers stream in with baskets, the A-frame board says 1922 · 1,200 STORES
      baskets = 0;
      [['woman', -6.0, 0], ['kid', -7.2, 14], ['shopper', -9.6, 22], ['shopper2', -8.6, 30]].forEach(([who, x0, d], i) => {
        const k: Key[] = [[d as number, x0 as number, [5.7, 6.9, 6.25, 7.05][i]], [(d as number) + 70, [1.0, 0.25, -0.5, -1.15][i], 5.0 + (i % 2) * 0.5]];
        if (lf < (d as number) - 25) return; const [x, z] = pathAt(k, lf); P.push({who: who as any, p: [x, 0, z], act: lf < k[1][0] ? 'walk' : 'idle', expr: 'happy', basket: true, seed: i});
      });
      P.push({who: SAUNDERS, p: [3.4, 0, 4.8], ...seq(lf, [[0, 'proud', 'proud'], [at('result', 'supermarket'), 'present', 'grin']]), gaze: 'cam'});
      break; }
    case 'twist': {   // close on Saunders: the punchline, a wink on "question"
      const q = at('twist', 'question');
      P.push({who: SAUNDERS, p: [0.0, 0, 1.6], ...seq(lf, [[0, 'think', 'smirk'], [at('twist', 'said'), 'talk', 'smug'], [q - 2, 'wink', 'grin']]), talk: lf >= at('twist', 'said') && lf < q + 10, gaze: 'cam'});
      break; }
  }
  autoGaze(P, Mt);
  return {people: P, carts: [], extra: [], cars: K, meters: Mt, things: {}, clock: 9, nStoryCars: 0, baskets};
}
