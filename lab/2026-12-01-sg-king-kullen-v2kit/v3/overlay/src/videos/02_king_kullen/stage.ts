// 02 King Kullen (SmallGenius test, v2 Premium Light kit). Pillar: "the person everyone ignored".
// Street: sidewalk z 4.6..8.3, mailbox (-12.5, 7.55), street clock (10.6, 7.75), shop door x -1.2..1.2 at z 4.
// Interior: counter x -2.4 z 1.6, aisles back to z -12. Cast: goldman = Michael Cullen, banker = Kroger's president,
// youngman = clerk, paperboy = delivery boy, grandma / woman / shopper / kid = shoppers, rancher + preacher = the doubters.
import {TOTAL, shotAt, W, T, type V3} from '../../engine/core/clock';
import {autoGaze, pathAt, type Key} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number;
  letter: {p: V3; ry: number; flat?: boolean} | null};
import {SHOT_REAL, WORDS_REAL} from './timeline';
const nrm = (x: string) => x.toLowerCase().replace(/[^a-z0-9']/g, '');
/** word frame within a shot; 'word#2' = second occurrence (kit W() only finds the first) */
const at = (s: string, w: string) => { const [wd, n] = w.split('#'); if (!n) return W(s, w); const a = SHOT_REAL[s];
  const hits = WORDS_REAL.filter((q) => q[1] >= a - 0.01 && nrm(q[0]) === nrm(wd)); const h = hits[+n - 1]; if (!h) throw new Error('word ' + w); return Math.round((h[1] - a) * 30); };
const CULLEN = 'goldman';
const CAR_COLS = ['#2f4f6a', '#a8443a', '#3d6b4a', '#c9a227', '#5a3f6e', '#2f4f6a', '#8a5a2a', '#a8443a', '#3d6b4a', '#c9a227', '#5a3f6e', '#2f4f6a'];
const SPOTS = [3.2, -3.4, 9.0, -9.2, 14.6, -15.0, 20.4, -20.8, 26.2, -26.6, 32.0, -32.4];   // parking lane z 9.45, either side of the door

/** a passer-by walking in from off screen along a path, then standing (never appears inside the frame) */
const passer = (who: string, k: Key[], lf: number): PersonP => { const [x, z] = pathAt(k, lf); return {who: who as any, p: [x, 0, z], act: lf < k[k.length - 1][0] ? 'walk' : 'idle', expr: 'smirk', gaze: lf < k[k.length - 1][0] ? undefined : [0, 3.7, 4.3]}; };

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, rt = f / 30, P: PersonP[] = [], K: CarP[] = [], Mt: MeterP[] = [];
  let letter: Stage['letter'] = null, clock = 9;
  switch (s.name) {
    case 'hook': {   // he posts the letter: arm out at the slot on "mailed", then waits for an answer that never comes
      const m = at('hook', 'mailed'), nb = at('hook', 'Nobody');
      P.push({who: CULLEN, p: [-12.05, 0, 6.85], ...seq(lf, [[0, 'present', 'happy'], [m + 6, 'idle', 'happy'], [nb, 'idle', 'worried']]), gaze: [-12.5, 1.0, 7.55]});
      const u = Math.min(1, Math.max(0, (lf - m) / 10));
      if (lf < m + 12) letter = {p: [-12.0 - 0.42 * u, 0.82 + 0.25 * u, 7.05 + 0.25 * u], ry: 0.3};
      break; }
    case 'before': {   // the old store: one clerk behind the counter, grandma waits, a delivery boy leaves with an order
      const dl = at('before', 'delivery');
      P.push({who: 'youngman', p: [-2.4, 0, 0.95], ...seq(lf, [[0, 'talk', 'neutral'], [at('before', 'clerk'), 'idle', 'tired'], [at('before', 'prices'), 'shrug', 'smug']]), gaze: [-2.4, 1, 2.45]});
      P.push({who: 'grandma', p: [-2.4, 0, 2.45], ...seq(lf, [[0, 'present', 'happy'], [at('before', 'prices'), 'idle', 'tired']]), gaze: [-2.4, 1, 0.95]});
      P.push({who: 'kid', p: [-1.0, 0, 2.0], ...seq(lf, [[0, 'idle', 'neutral'], [dl, 'present', 'happy']]), basket: true, gaze: lf < dl ? [-2.4, 1, 0.95] : 'cam'});   // the order is ready: he leaves with grandma in 'idea'
      P.push({who: CULLEN, p: [0.0, 0, -5.2], act: 'idle', expr: 'neutral', gaze: [1.3, 1.2, -5.6]});   // already in the store, at the back of the aisle
      break; }
    case 'idea': {   // Cullen walks up the aisle and lays the idea out on its words; the clerk stays, grandma leaves
      P.push({who: 'youngman', p: [-2.4, 0, 0.95], act: 'idle', expr: 'neutral', gaze: [0.2, 1.2, -2.6]});
      { const [gx, gz] = pathAt([[0, -2.4, 2.45], [40, -0.4, 2.6], [90, -0.1, 6.8]], lf); if (lf < 90) P.push({who: 'grandma', p: [gx, 0, gz], act: lf < 2 ? 'idle' : 'walk', expr: 'happy'}); }
      { const [kx, kz] = pathAt([[10, -1.0, 2.0], [45, 0.35, 2.7], [95, 0.3, 6.9]], lf); if (lf < 95) P.push({who: 'kid', p: [kx, 0, kz], act: lf < 10 ? 'idle' : 'walk', expr: 'happy', basket: true}); }
      const k: Key[] = [[0, 0.0, -5.2], [at('idea', 'crazy') + 8, 0.2, -2.6]];
      const [x, z] = pathAt(k, lf), walking = lf < k[1][0];
      P.push({who: CULLEN, p: [x, 0, z], ...seq(lf, walking ? [[0, 'walk', 'proud']] : [[0, 'eureka', 'happy'], [at('idea', 'giant'), 'present', 'proud'], [at('idea', 'thousand'), 'point', 'happy'],
        [at('idea', 'Cash'), 'cross', 'smug'], [at('idea', 'delivery'), 'shrug', 'smirk'], [at('idea', 'parking'), 'point', 'grin']]),
        gaze: walking ? undefined : lf < at('idea', 'thousand') ? 'cam' : lf < at('idea', 'Cash') ? [1.4, 1.2, -4.0] : lf < at('idea', 'parking') ? 'cam' : [0, 1.0, 4.2]});
      break; }
    case 'letter': {   // at the counter he writes six pages, then holds the envelope up: to the top
      P.push({who: 'youngman', p: [-2.4, 0, 0.95], act: 'idle', expr: 'neutral', gaze: [-1.8, 1.2, 2.45]});
      P.push({who: CULLEN, p: [-1.8, 0, 2.45], ...seq(lf, [[0, 'think', 'neutral'], [at('letter', 'sent'), 'present', 'proud']]), gaze: lf < at('letter', 'sent') ? [-2.4, 1.1, 1.6] : 'cam'});
      letter = lf < at('letter', 'sent') ? {p: [-2.15, 1.075, 1.7], ry: 0.2, flat: true} : {p: [-1.6, 0.6, 2.72], ry: 0.2};   // on the counter while he writes, then in his hand
      break; }
    case 'wait': {   // the street clock races: days pass, he slumps
      clock = 9 + (lf / 30) * 7;
      P.push({who: CULLEN, p: [9.75, 0, 7.05], ...seq(lf, [[0, 'idle', 'neutral'], [at('wait', 'went'), 'tired', 'tired'], [at('wait', 'answered'), 'slump', 'sad']]), gaze: [10.6, 3.4, 7.75]});
      break; }
    case 'quit': {   // he walks off the job, down the block, to an empty garage (the shop sign reads FOR RENT)
      const k: Key[] = [[0, 9.4, 7.0], [at('quit', 'garage') + 10, 0.0, 4.7]];
      const qa = at('quit', 'Queens');
      P.push(passer('rancher', [[qa - 75, -12.0, 6.5], [qa + 15, -1.1, 6.5]], lf));
      P.push(passer('preacher', [[qa - 110, -10.8, 7.4], [qa - 30, 0.4, 7.4], [qa - 15, 1.1, 6.6]], lf));
      const [x, z] = pathAt(k, lf), walking = lf < k[1][0];
      P.push({who: CULLEN, p: [x, 0, z], act: walking ? 'walk' : 'present', expr: walking ? 'neutral' : 'proud', gaze: walking ? undefined : [0, 3.7, 4.3], pace: 1.5});
      break; }
    case 'laugh': {   // two passers-by laugh at the sign; Cullen in the doorway, arms crossed
      const q = at('laugh', 'garage'), q2 = at('laugh', 'delivery');
      P.push({who: 'rancher', p: [-1.1, 0, 6.5], ...seq(lf, [[0, 'idle', 'smirk'], [q, 'point', 'grin']]), gaze: [0, 3.7, 4.3]});
      P.push({who: 'preacher', p: [1.1, 0, 6.6], ...seq(lf, [[0, 'cross', 'smug'], [q2, 'shrug', 'grin']]), gaze: [0, 3.7, 4.3]});
      P.push({who: CULLEN, p: [0.0, 0, 4.7], act: 'cross', expr: 'smug', gaze: [0, 1.2, 6.5]});
      break; }
    case 'open': case 'result': {   // cars arrive: one, then ten, then the whole street; shoppers stream in
      const o1 = Math.round(T('open', 'car') * 30), o2 = Math.round(T('open', 'ten') * 30), o3 = Math.round(T('open', 'whole') * 30);
      SPOTS.forEach((sx, i) => {
        const t0 = i === 0 ? o1 - 40 : i < 6 ? o2 - 40 + (i - 1) * 5 : o3 - 40 + (i - 6) * 4;
        if (f < t0) return; const side = sx > 0 ? 1 : -1, xs = sx + 30 * side, u = Math.min(1, (f - t0) / 40), e = 1 - (1 - u) * (1 - u),
          v = Math.max(0, (u - 0.7) / 0.3), park = v * v * (3 - 2 * v);   // drive in along the far lane, then pull into the spot
        K.push({p: [xs + (sx - xs) * e, 0, 11.6 - 2.15 * park], ry: side > 0 ? 0 : Math.PI, col: CAR_COLS[i]});
      });
      if (s.name === 'open') {
        P.push({who: CULLEN, p: [0.0, 0, 4.7], ...seq(lf, [[0, 'idle', 'neutral'], [at('open', 'car'), 'idle', 'surprised'], [at('open', 'whole'), 'cheer', 'grin']]), gaze: [-6, 1.0, 9.5]});
        P.push({who: 'rancher', p: [-1.1, 0, 6.5], ...seq(lf, [[0, 'idle', 'surprised'], [at('open', 'whole'), 'idle', 'shock']]), gaze: [-8, 1.0, 9.5]});
        P.push({who: 'preacher', p: [1.1, 0, 6.6], ...seq(lf, [[0, 'idle', 'surprised'], [at('open', 'whole'), 'idle', 'shock']]), gaze: [-8, 1.0, 9.5]});
      } else {
        // three shoppers in single file from far off screen, through the door, and they stay inside (never vanish in frame)
        [['woman', -15.0, -30, 0.6, 2.6], ['kid', -16.5, -8, -0.55, 1.3], ['shopper2', -18.0, 14, 0.15, -0.3]].forEach(([who, x0, d, ex, ez], i) => {
          const D = d as number, k: Key[] = [[D, x0 as number, 6.2], [D + 110, -0.2, 6.0], [D + 130, 0.0, 4.6], [D + 165, ex as number, ez as number]];
          const [x, z] = pathAt(k, lf); P.push({who: who as any, p: [x, 0, z], act: lf < D + 165 ? 'walk' : 'idle', expr: 'happy', seed: i});
        });
        // the two doubters shake their heads and walk off down the block (out of frame, never vanish in it)
        { const [rx, rz] = pathAt([[0, -1.1, 6.5], [70, -11.2, 6.6]], lf); P.push({who: 'rancher', p: [rx, 0, rz], act: lf < 70 ? 'walk' : 'idle', expr: 'shock'}); }
        { const [px, pz] = pathAt([[10, 1.1, 6.6], [40, 0.2, 7.2], [95, -10.6, 7.1]], lf); P.push({who: 'preacher', p: [px, 0, pz], act: lf < 10 || lf >= 95 ? 'idle' : 'walk', expr: 'shock'}); }
        { const [cx, cz] = pathAt([[0, 0.0, 4.7], [36, 1.8, 4.85]], lf);
          P.push({who: CULLEN, p: [cx, 0, cz], ...(lf < 36 ? {act: 'walk' as const, expr: 'proud' as const} : seq(lf, [[36, 'proud', 'proud'], [at('result', 'copying'), 'present', 'grin']])), gaze: lf < 36 ? undefined : 'cam'}); }
      }
      break; }
    case 'twist': {   // years later: the president finds the unopened envelope at the bottom of a pile
      const nv = at('twist', 'never'), wt = at('twist', 'worth');
      P.push({who: 'magee', p: [-1.8, 0, 2.45], ...seq(lf, [[0, 'think', 'neutral'], [nv - 4, 'idle', 'shock'], [wt, 'shrug', 'worried']]), gaze: lf < wt ? [-2.1, 1.07, 1.7] : 'cam'});
      letter = {p: [-2.1, 1.075, 1.7], ry: -0.3, flat: true};   // the unopened envelope lies on the counter (was floating at head height)
      break; }
  }
  autoGaze(P, Mt);
  return {people: P, carts: [], extra: [], cars: K, meters: Mt, things: {}, clock, nStoryCars: K.length, letter};
}
