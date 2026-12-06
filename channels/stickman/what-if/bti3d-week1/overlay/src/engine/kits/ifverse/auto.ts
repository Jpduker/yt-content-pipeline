// IFVERSE auto-staging + auto-camera: a BTI Short is DATA (story.ts: StoryData) - this file turns it into stage(f) and TAKES.
// Times ("When") are seconds after the shot start (number) or a spoken word of that shot ('word', 'word#2'), optionally '+0.3' / '-0.2'.
import {shotAt, T, SHOT_REAL, END_REAL, type V3} from '../../core/clock';
import {SHOT_START} from '@story/timeline';
import {pathAt, autoGaze, type Key} from '../../core/staging';
import {seq, type PersonP} from '../../chars/rig';
import {K, type Take, type Props} from '../../camera/takes_api';
import {PLACES_SEATS} from '../bti/places_data';
export type When = number | string;
export type PSpec = {who: string; at?: [number, number]; seq?: [When, string, string][]; gaze?: 'cam' | string | V3; talk?: [When, When];
  path?: [When, number, number][]; pace?: number; carry?: {by: string; from: When; dx?: number; dy?: number}; view?: string; dir?: 1 | -1; pointUp?: boolean; sit?: boolean; y?: number};
export type PropSpec = {kind: string; at?: V3; path?: [When, number, number, number][]; from?: When; to?: When; text?: string; ry?: number; s?: number; col?: string; n?: number};
export type ShotSpec = {name: string; place: string; people: PSpec[]; props?: PropSpec[]};
export type FreezeSpec = {from: When; to: When; shot: string; shotTo?: string; tail?: number; movers: string[]};
export type CamKey = {shot: string; at?: When; subj: string[]; size: string; az: number; el: number; fov: number; move?: string; dur?: number; push?: number; track?: number; sx?: number; why?: string};
export type StoryData = {id: string; world: string; shots: ShotSpec[]; freezes?: FreezeSpec[]; cams: CamKey[]; camProps?: Props; emph?: string[]; waivers?: {key: string; kind: string; why: string}[]};

/** When -> absolute real seconds */
export function tw(shot: string, w: When | undefined): number {
  if (w === undefined) return SHOT_REAL[shot];
  if (typeof w === 'number') return SHOT_REAL[shot] + w;
  const m = /^([^+#]+?)(?:#(\d+))?([+-][\d.]+)?$/.exec(w)!; const word = m[1], n = m[2] ? +m[2] : 1, off = m[3] ? +m[3] : 0;
  if (word === 'start') return SHOT_REAL[shot] + off;
  if (word === 'end') { const ks = Object.entries(SHOT_REAL).sort((a, b) => a[1] - b[1]), i = ks.findIndex((k) => k[0] === shot); return (i + 1 < ks.length ? ks[i + 1][1] : END_REAL) + off; }
  return T(shot, word, n) + off;
}
const memo = new Map<string, number>(); const twc = (shot: string, w: When | undefined) => { const k = shot + '|' + String(w); let v = memo.get(k); if (v === undefined) { v = tw(shot, w); memo.set(k, v); } return v; };

/** seats of the IFVERSE worlds: [x0, x1, seat-front z] (bench at the overlook bus stop) */
export const SEATS: [number, number, number, number?][] = [[1.3, 3.2, 5.28],
  // town2 (BTI worlds v1): Busline stop bench (seat 0.45 m), cafe chairs beside each table (seat 0.46 m, cafe at x + 300), window-bar stools (0.72 m)
  [-1.7, 0.9, 2.17, 0.42], ...([[2.6, -0.9], [4.6, -2.8], [0.6, -0.2], [4.4, 0.9]] as [number, number][]).flatMap(([x, z]) => [[300 + x - 0.9, 300 + x - 0.42, z + 0.34, 0.44], [300 + x + 0.42, 300 + x + 0.9, z + 0.34, 0.44]] as [number, number, number, number][]),
  ...[0, 1, 2, 3, 4].map((k) => [300 - 4.6 + k * 1.6 - 0.2, 300 - 4.6 + k * 1.6 + 0.2, 2.02, 0.7] as [number, number, number, number]), ...PLACES_SEATS];
export type AutoStage = {people: PersonP[]; carts: any[]; extra: string[]; cars: any[]; meters: any[]; things: {}; clock: number; nStoryCars: number; props: {kind: string; p: V3; t: number; text?: string; ry?: number; s?: number; col?: string; n?: number}[]; shot: string};

function raw(D: StoryData, f: number): AutoStage {
  const s = shotAt(f), sh = D.shots.find((x) => x.name === s.name) ?? D.shots[0], rt = f / 30, t0 = SHOT_REAL[sh.name], P: PersonP[] = [], pos: Record<string, V3> = {};
  // RULE (28 Nov, Vivek): a sitter must sit ON the seat, never behind it - the 2D body plane goes just in front of the seat edge
  const seatH: Record<string, number> = {}; const seatSnap = (x: number, z: number, sit?: boolean, who = ''): [number, number] => { if (!sit) return [x, z]; for (const b of SEATS) if (x > b[0] - 0.1 && x < b[1] + 0.1 && Math.abs(z - b[2]) < 0.6) { seatH[who] = b[3] ?? 0.3; return [x, b[2] + 0.13]; } return [x, z]; };
  const place = (p: PSpec): V3 => {
    if (p.path) { const keys: Key[] = p.path.map(([w, x, z]) => [Math.round(twc(sh.name, w) * 30), x, z]); const [x, z] = pathAt(keys, f); return [x, p.y ?? 0, z]; }
    const [sx, sz] = seatSnap(p.at![0], p.at![1], p.sit, p.who); return [sx, p.y ?? 0, sz];
  };
  const moving = (p: PSpec) => { if (!p.path) return false; const a = twc(sh.name, p.path[0][0]), b = twc(sh.name, p.path[p.path.length - 1][0]); return rt > a + 0.05 && rt < b - 0.02; };
  for (const p of sh.people) pos[p.who] = place(p);
  for (const p of sh.people) {
    let at = place(p);
    if (p.carry && rt >= twc(sh.name, p.carry.from)) { const b = pos[p.carry.by]; at = [b[0] + (p.carry.dx ?? 0.32), p.carry.dy ?? 0.34, b[2] + 0.05]; }
    const list: [number, any, any][] = (p.seq ?? [[0, 'idle', 'neutral']]).map(([w, a, e]) => [Math.round((twc(sh.name, w) - t0) * 30), a, e]);
    const q = seq(s.lf, list), walking = moving(p);
    const gz = p.gaze === undefined ? undefined : p.gaze === 'cam' ? 'cam' : typeof p.gaze === 'string' ? ([pos[p.gaze]?.[0] ?? 0, 1.25, pos[p.gaze]?.[2] ?? 0] as V3) : p.gaze;
    const talk = p.talk ? rt >= twc(sh.name, p.talk[0]) && rt < twc(sh.name, p.talk[1]) : undefined;
    P.push({who: p.who as any, p: at, ...q, ...(walking ? {act: 'walk' as any, from: undefined, k: 1} : {}), pace: p.pace ?? 1.45, ...(gz ? {gaze: gz} : {}), ...(talk !== undefined ? {talk} : {}),
      ...(p.view ? {view: p.view as any} : {}), ...(p.dir ? {dir: p.dir} : {}), ...(p.pointUp ? {pointUp: true} : {}), ...(p.sit ? {sit: true, seatH: seatH[p.who] ?? 0.3} : {})});
  }
  const props = (sh.props ?? []).filter((pr) => (pr.from === undefined || rt >= twc(sh.name, pr.from)) && (pr.to === undefined || rt < twc(sh.name, pr.to))).map((pr) => {
    const x = {text: pr.text, ry: pr.ry, s: pr.s, col: pr.col, n: pr.n, age: pr.from === undefined ? 99 : rt - twc(sh.name, pr.from)};
    if (!pr.path) return {kind: pr.kind, p: pr.at!, t: rt - t0, ...x};
    const ks = pr.path.map(([w, x, y, z]) => [twc(sh.name, w), x, y, z]); let p: V3 = [ks[0][1], ks[0][2], ks[0][3]];
    for (let i = 1; i < ks.length; i++) if (rt >= ks[i - 1][0]) { const u = Math.min(1, Math.max(0, (rt - ks[i - 1][0]) / Math.max(1e-3, ks[i][0] - ks[i - 1][0]))), e = u * u * (3 - 2 * u);
      p = [ks[i - 1][1] + (ks[i][1] - ks[i - 1][1]) * e, ks[i - 1][2] + (ks[i][2] - ks[i - 1][2]) * e, ks[i - 1][3] + (ks[i][3] - ks[i - 1][3]) * e]; }
    return {kind: pr.kind, p, t: rt - t0, ...x};
  });
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 18, nStoryCars: 0, props, shot: sh.name};
}
let FZ: {a: number; b: number; movers: string[]}[] | null = null;
export const freezeSpans = (D: StoryData) => (FZ ??= (D.freezes ?? []).map((z) => ({a: twc(z.shot, z.from), b: twc(z.shotTo ?? z.shot, z.to) + (z.tail ?? 0.7), movers: z.movers})));
export const freezeLevel = (D: StoryData, rt: number) => { let v = 0; for (const {a, b} of freezeSpans(D)) v = Math.max(v, Math.min(1, (rt - a) / 0.1, (b - rt) / 0.25)); return Math.max(0, v); };
/** frozen world: inside a freeze everything holds the freeze's first frame except the movers */
export function autoStage(D: StoryData, f: number): AutoStage {
  const rt = f / 30, z = freezeSpans(D).find(({a, b}) => rt >= a && rt <= b);
  if (!z) return raw(D, f);
  const f0 = Math.round(z.a * 30), now = raw(D, f), held = raw(D, f0), mv = (p: PersonP) => z.movers.includes(p.who);
  return {...held, people: [...held.people.filter((p) => !mv(p)).map((p) => ({...p, fz: f0})), ...now.people.filter(mv)],
    props: [...held.props.filter((p) => !z.movers.includes('prop:' + p.kind)), ...now.props.filter((p) => z.movers.includes('prop:' + p.kind))]};
}
/** camera: one take per place (hard cut only when the place changes), keys land on their word (lead 0.15 s, eased moves) */
export function autoTakes(D: StoryData): Take[] {
  const takes: Take[] = []; let cur: Take | null = null, place = '';
  D.cams.forEach((c, i) => {
    const sh = D.shots.find((s) => s.name === c.shot)!, at = c.at === undefined ? SHOT_REAL[c.shot] : twc(c.shot, c.at);
    const subj = c.subj.map((s) => (s.startsWith('prop:') || D.shots.some((x) => x.people.some((p) => p.who === s)) ? s : s));
    if (!cur || sh.place !== place) { place = sh.place; cur = {name: `${place.replace(/[^a-z]/g, '')}${String.fromCharCode(97 + takes.length)}`, why: c.why ?? '', keys: []}; takes.push(cur); cur.keys.push(K(SHOT_START[c.shot] / 30, subj, c.size as any, c.az, c.el, c.fov, {push: c.push ?? 1.04, ...(c.sx ? {sx: c.sx} : {}), ...(c.track ? {track: c.track} : {})})); if (c.at === undefined) return; }
    cur.keys.push(K(at - 0.15, subj, c.size as any, c.az, c.el, c.fov, {move: (c.move ?? 'arc') as any, dur: c.dur ?? 0.7, ...(c.push ? {push: c.push} : {}), ...(c.sx ? {sx: c.sx} : {}), ...(c.track ? {track: c.track} : {})}));
  });
  return takes;
}
