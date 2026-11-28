// 03 One Second (IFVERSE 3D test): staging. The bus stop sits on the corner-shop sidewalk (z 4.6-8), the road is z 8.3-18.
// Time freezes: every one-second freeze holds the whole world at the freeze's first frame except the hero (and whoever he carries).
import {TOTAL, shotAt, W, T, type V3} from '../../engine/core/clock';
import {autoGaze, pathAt, type Key} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import {freezeSpans} from './look';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: any[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number;
  bus: [number, number] | null; pigeon: V3 | null; flap: number; cup: V3 | null; ball: V3 | null};
// home marks (x, z) at the bus stop
const HOME: Record<string, [number, number]> = {you: [1.4, 6.3], mira: [2.65, 5.75], theo: [0.55, 6.75], jax: [-0.5, 6.2], teen1: [3.65, 6.55], teen2: [-1.5, 5.8]};
const at = (who: string, act: string, expr: string, o: Partial<PersonP> = {}): PersonP => ({who: who as any, p: [HOME[who][0], 0, HOME[who][1]], act: act as any, expr: expr as any, ...o});
const LANE = 11.6, BUSX0 = -40;

function raw(f: number): Stage {
  const s = shotAt(f), lf = s.lf, rt = f / 30, P: PersonP[] = [], K: CarP[] = [], Mt: MeterP[] = [];
  let bus: [number, number] | null = null, pigeon: V3 | null = null, cup: V3 | null = null, ball: V3 | null = null, flap = f * 0.9;
  const liftCar = (y: number) => K.push({p: [-3.7, y, 9.45], ry: 0, col: '#3a6ea5'});
  const crowd = (exprs: Record<string, string> = {}, acts: Record<string, string> = {}) => ['mira', 'jax', 'teen1', 'teen2'].forEach((w) => P.push(at(w, acts[w] ?? 'idle', exprs[w] ?? 'neutral')));
  switch (s.name) {
    case 'hook': {   // the bus stop at sunset, everyone waiting
      crowd({mira: 'happy', jax: 'smug', teen1: 'neutral', teen2: 'happy'});
      P.push(at('you', 'idle', 'neutral', {gaze: 'cam'}), at('theo', 'bounce', 'happy'));
      liftCar(0); break; }
    case 'yours': {   // the hero's power: a pigeon flies past and hangs
      crowd(); P.push(at('you', 'point', 'smirk', {lf, pointUp: true}), at('theo', 'idle', 'happy'));
      pigeon = [-1.4 + (lf / 30) * 1.4, 1.8, 6.95]; liftCar(0); break; }
    case 'powers': {   // Jax lifts the parked car over his head
      const L = W('powers', 'lift'), y = Math.min(1, Math.max(0, (lf - L) / 14));
      P.push({who: 'jax', p: [-1.35, 0, 8.75], ...seq(lf, [[0, 'idle', 'smug'], [L - 4, 'cheer', 'proud']]), gaze: 'cam'});
      liftCar(y * y * (3 - 2 * y) * 1.05);
      ['mira', 'teen1', 'teen2'].forEach((w) => P.push(at(w, 'idle', 'surprised')));
      P.push(at('you', 'idle', 'surprised'), at('theo', 'cheer', 'grin')); break; }
    case 'mira': {   // Mira hears a lie across the street: teen1 lies, she smirks
      liftCar(0); P.push(at('mira', 'think', 'smirk', {gaze: [HOME.teen1[0], 1.3, HOME.teen1[1]]}), at('teen1', 'talk', 'fake', {talk: true, gaze: [HOME.mira[0], 1.3, HOME.mira[1]]}));
      P.push(at('jax', 'cross', 'smug'), at('teen2', 'idle', 'happy'), at('you', 'idle', 'neutral'), at('theo', 'idle', 'neutral')); break; }
    case 'pigeon': {   // the hero's turn: a pigeon hangs for one second; nobody is impressed
      liftCar(0); crowd({mira: 'neutral', jax: 'smirk', teen1: 'tired', teen2: 'neutral'});
      P.push(at('you', 'present', 'happy', {gaze: [3.3, 2.3, 7.3]}), at('theo', 'idle', 'surprised', {gaze: [3.3, 2.3, 7.3]}));
      pigeon = [-0.6 + (lf / 30) * 1.0, 1.75, 6.95]; break; }
    case 'laugh': {   // the bus stop laughs; Jax points: "One-Second"
      liftCar(0); const c = W('laugh', 'calls');
      P.push(at('jax', 'point', 'grin', {lf, gaze: [HOME.you[0], 1.4, HOME.you[1]]}), at('teen1', 'cheer', 'grin'), at('teen2', 'bounce', 'grin'), at('mira', 'idle', 'worried'));
      P.push(at('you', ...(lf < c ? ['idle', 'surprised'] : ['slump', 'sad']) as [string, string]), at('theo', 'idle', 'neutral')); break; }
    case 'theo': {   // even Theo says it
      liftCar(0); P.push(at('theo', 'point', 'grin', {lf, gaze: [HOME.you[0], 1.4, HOME.you[1]]}), at('you', 'slump', 'tired', {gaze: [HOME.theo[0], 0.9, HOME.theo[1]]}));
      P.push(at('jax', 'idle', 'smug'), at('teen1', 'idle', 'happy'), at('mira', 'idle', 'worried')); break; }
    case 'practice': case 'cup': case 'shoe': case 'cross': {   // evenings: just the hero and Theo (Jax's car is gone)
      if (s.name === 'practice') P.push(at('you', 'think', 'neutral'), at('theo', 'idle', 'tired'));
      if (s.name === 'cup') { const c = W('cup', 'falling'); const fall = Math.min(1, Math.max(0, (lf - c + 6) / 14));
        cup = lf < W('cup', 'cup') + 18 ? [0.95, 0.95 - 0.8 * fall * fall, 6.6] : [1.12, 0.98, 6.45];
        P.push(at('you', lf < W('cup', 'cup') + 18 ? 'idle' : 'present', lf < W('cup', 'cup') + 18 ? 'worried' : 'proud'), at('theo', lf < W('cup', 'cup') + 18 ? 'shrug' : 'cheer', lf < W('cup', 'cup') + 18 ? 'shock' : 'grin', {lf})); }
      if (s.name === 'shoe') P.push(at('you', lf < W('shoe', 'shoe') + 16 ? 'idle' : 'proud', 'smirk'), at('theo', lf < W('shoe', 'shoe') + 16 ? 'idle' : 'surprised', lf < W('shoe', 'shoe') + 16 ? 'neutral' : 'surprised'));
      if (s.name === 'cross') { const [x, z] = pathAt([[0, 1.4, 6.3], [6, 1.4, 7.6], [W('cross', 'street') + 4, -0.3, 18.7]], lf);
        P.push({who: 'you', p: [x, 0, z], act: 'walk', expr: 'smirk', pace: 2.2}, at('theo', 'idle', lf < W('cross', 'street') ? 'neutral' : 'shock')); }
      break; }
    case 'ball': case 'bus': case 'far': case 'need': case 'freeze': case 'after': case 'name': {
      const fb = Math.round(T('ball', 'ball') * 30), fr = Math.round(T('freeze', 'world') * 30), fc = Math.round(T('freeze', 'curb') * 30);
      // the ball rolls off the curb, Theo runs after it; the bus comes along the lane and brakes after the freeze
      const bl = Math.min(1, Math.max(0, (f - fb) / 40)); ball = [0.7 + 0.3 * bl, 0.24, 7.0 + 4.2 * (1 - (1 - bl) * (1 - bl))];
      const tRun = pathAt([[fb + 12, HOME.theo[0], HOME.theo[1]], [fb + 52, 0.9, 10.85]], f);
      const vBus = 7.0, xFreeze = -5.1, xStop = -4.4;
      const bx = f <= fr ? xFreeze - (fr - f) / 30 * vBus : Math.min(xStop, xFreeze + (1 - Math.exp(-(f - fc) / 12)) * (xStop - xFreeze) * (f > fc ? 1 : 0));
      bus = [Math.max(BUSX0, bx), LANE];
      const carry = f >= fr;   // from the freeze on, the hero has Theo
      const youKeys: Key[] = [[fr + 3, HOME.you[0], HOME.you[1]], [Math.round(T('freeze', 'road') * 30), 0.65, 10.45], [Math.round(T('freeze', 'brother') * 30), 0.65, 10.45], [fc, 1.1, 7.55]];
      const [yx, yz] = pathAt(youKeys, f), walking = f > fr + 3 && f < fc && !(f > T('freeze', 'road') * 30 && f < T('freeze', 'brother') * 30);
      if (s.name === 'freeze' || f >= fr) {
        P.push({who: 'you', p: [yx, 0, yz], act: walking ? 'walk' : f >= fc ? 'proud' : 'pull', expr: f >= fc ? 'proud' : 'neutral', pace: 1.3, ...(f >= fc ? {gaze: 'cam' as const} : {})});
        const lifted = f >= T('freeze', 'lift') * 30;
        P.push({who: 'theo', p: lifted && f < fc ? [yx + 0.32, 0.34, yz + 0.05] : f >= fc ? [yx - 0.55, 0, yz + 0.15] : [0.9, 0, 10.85], act: f >= fc ? 'cheer' : 'idle', expr: f >= fc ? 'grin' : 'shock', ...(f >= fc ? {lf: f - fc} : {})});
      } else {
        P.push(at('you', s.name === 'need' ? 'eureka' : 'idle', s.name === 'need' ? 'angry' : s.name === 'ball' ? 'neutral' : 'shock', {lf, ...(s.name === 'need' ? {gaze: 'cam' as const} : {})}));
        P.push({who: 'theo', p: [tRun[0], 0, tRun[1]], act: f > fb + 12 && f < fb + 52 ? 'walk' : 'idle', expr: f < fb + 52 ? 'happy' : 'shock', pace: 1.8});
      }
      // Jax far down the block, Mira at the bench
      const late = s.name === 'after' || s.name === 'name';
      P.push({who: 'jax', p: late ? [-0.6, 0, 6.6] : [-9.0, 0, 6.4], act: late ? 'proud' : s.name === 'far' ? 'shrug' : 'idle', expr: late ? 'happy' : 'shock', lf});
      P.push(at('mira', late ? 'cheer' : s.name === 'far' ? 'idle' : 'idle', late ? 'grin' : s.name === 'far' ? 'shock' : 'neutral', {lf}));
      if (late) P.push(at('teen1', 'cheer', 'grin', {lf}), at('teen2', 'proud', 'happy'));
      break; }
  }
  autoGaze(P, Mt);
  return {people: P, carts: [], extra: [], cars: K, meters: Mt, things: {}, clock: 18, nStoryCars: K.length, bus, pigeon, flap, cup, ball};
}
/** frozen world: inside a freeze span everything holds its first frame except the hero (and Theo once the hero has him) */
export function stage(f: number): Stage {
  const rt = f / 30, sp = freezeSpans().find(([a, b]) => rt >= a && rt <= b);
  if (!sp) return raw(f);
  const f0 = Math.round(sp[0] * 30), now = raw(f), held = raw(f0);
  const mover = (p: PersonP) => p.who === 'you' || (p.who === 'theo' && now.people.some((q) => q.who === 'you') && rt >= T('freeze', 'lift'));
  const people = [...held.people.filter((p) => !mover(p)).map((p) => ({...p, fz: f0})), ...now.people.filter(mover)];
  return {...held, people, cup: held.cup && rt > (sp[0] + sp[1]) / 2 && sp[0] < T('cup', 'cup') + 0.5 && sp[1] > T('cup', 'catch') ? [1.12, 0.98, 6.45] : held.cup, flap: held.flap};
}
