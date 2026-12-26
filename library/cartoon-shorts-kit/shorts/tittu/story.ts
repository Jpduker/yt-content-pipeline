// The film "ఈ ఊరిలో ప్రేమ ఉంటేనే తిట్టగలరు": when each shot starts (tied to the recorded voice in lines.json), where the camera is, where the bus, the props and the light are.
import DATA from "./lines.json";
import { WED, WELL, type Board, type Place } from "./world";
import type { Hour } from "./lights";
export type V3 = [number, number, number];
export const FPS = 30, T = DATA.T, FRAMES = Math.round(T * FPS), D_SCALE = 0.5;
export const c01 = (v: number) => Math.max(0, Math.min(1, v)), lerp = (a: number, b: number, k: number) => a + (b - a) * k, sm = (a: number, b: number, t: number) => { const k = c01((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const LN = Object.fromEntries(DATA.lines.map((l) => [l.id, l])); export const s = (id: string) => LN[id].s, e = (id: string) => LN[id].e;
export const HORN = e("15a") + 0.12, HORN_END = HORN + 0.95, LOOP = e("15b") - 0.12, GO = s("12") + 0.75, STOP0 = e("13") - 0.35, STOP1 = STOP0 + 0.95, V = 1.75;
/** where the bus is: it pulls out, drives, brakes */
export const busX = (t: number) => { const acc = 1.6, d = (u: number) => (u <= 0 ? 0 : u < acc ? (V * u * u) / (2 * acc) : V * (u - acc / 2)), dec = STOP1 - STOP0; if (t <= STOP0) return 0.5 - d(t - GO); const u = Math.min(t, STOP1) - STOP0; return 0.5 - d(STOP0 - GO) - V * (u - (u * u) / (2 * dec)); };
export const BX = busX(T);      // where it stops
export type Key = [number, V3, V3, number, number?];   // time, camera, what it looks at, lens (degrees), roll (degrees, the horizon tips)
export type Shot = { n: string; a: number; place: Place; hour: Hour; keys: Key[]; /** the camera runs through its keys in one smooth line instead of stopping at each one (moves.ts) */ glide?: boolean; /** an operator holds the camera: metres it drifts, 0.02 calm to 0.06 panic */ hand?: number; hide?: string[]; bus?: boolean; ride?: boolean;
  /** no cut into this shot: the camera travels here from the shot before, from p seconds before its start to q seconds after, through the places in `via` */ flow?: { p: number; q: number; via?: [V3, V3][] } };
const D = (n: string, a: number, place: Place, hour: Hour, keys: Key[], o: Partial<Shot> = {}): Shot => ({ n, a, place, hour, keys, ...o });
const B = BX, K1: Key = [0, [0.1, 1.0, 4.4], [0.1, 1.32, -3], 50];
export const SHOTS: Shot[] = [
  D("1 slipper", 0, "street", "morning", [K1, [1.4, [0.1, 1.0, 4.4], [0.1, 1.32, -3], 50], [3.4, [0.42, 1.1, 2.9], [0.6, 1.2, -3], 46]], { hide: ["buffalo"] }),
  D("2 the crowd", s("2a") - 0.12, "street", "morning", [[0, [-0.2, 1.4, 3.0], [-0.05, 1.22, -4], 46], [1.5, [0.3, 1.4, 2.85], [0.12, 1.22, -4], 46]]),
  D("2 aunty", s("2b") - 0.42, "street", "morning", [[0, [-0.62, 1.32, 0.35], [-0.75, 1.22, -2.3], 44], [2.6, [-0.68, 1.3, 0.08], [-0.77, 1.24, -2.3], 42]], { flow: { p: 0.3, q: 0.5 } }),
  D("3 the rule", s("3a") - 0.1, "street", "day", [[0, [10.9, 1.35, 3.0], [6.2, 1.42, 0.1], 46], [4.3, [13.9, 1.35, 3.0], [9.2, 1.42, 0.1], 46]], { hide: ["hens", "hen2"] }),
  D("3 honey", s("3b") - 0.1, "street", "day", [[0, [2.9, 1.35, 3.4], [2.9, 1.18, -2], 42], [2.7, [2.9, 1.32, 2.95], [2.9, 1.18, -2], 41]], { hide: ["buffalo"] }),
  D("4 friends", s("4a") - 0.12, "street", "day", [[0, [-8.9, 1.45, 3.1], [-8.9, 1.38, -4], 46], [1.2, [-8.9, 1.42, 2.7], [-8.9, 1.36, -4], 45], [3.4, [-8.9, 1.42, 2.35], [-8.9, 1.34, -4], 45]]),
  D("5 moneylender", s("5a") - 0.16, "street", "day", [[0, [-16.75, 1.4, 3.1], [-16.75, 1.36, -4], 46], [3, [-16.75, 1.38, 2.5], [-16.75, 1.34, -4], 46]], { flow: { p: 0.42, q: 0.52, via: [[[-12.9, 1.55, 3.5], [-13.3, 1.42, -3.6]]] } }),
  D("5 danger", s("5b") - 0.1, "street", "day", [[0, [-17.15, 1.42, 0.55], [-17.3, 1.36, -1.8], 44], [1, [-17.18, 1.42, 0.4], [-17.32, 1.36, -1.8], 44]], { flow: { p: 0.25, q: 0.35 } }),
  D("6 wedding", s("6a") - 0.2, "wedding", "wedding", [[0, [WED, 1.8, 4.3], [WED, 1.95, -3], 48], [1.9, [WED, 1.75, 3.5], [WED, 1.86, -3], 46]]),
  D("6 groom", s("6b") - 0.12, "wedding", "wedding", [[0, [WED + 0.45, 1.9, 1.0], [WED + 0.6, 1.88, -2], 42], [1.7, [WED + 0.48, 1.9, 0.75], [WED + 0.6, 1.9, -2], 41]], { flow: { p: 0.25, q: 0.4 } }),
  D("6 cancelled", s("6c") - 0.08, "wedding", "wedding", [[0, [WED, 1.8, 3.4], [WED, 1.9, -3], 47], [1.2, [WED, 1.9, 4.5], [WED, 2.0, -3], 48]], { flow: { p: 0.2, q: 0.55 } }),
  D("7 Suri", s("7a") - 0.2, "street", "day", [[0, [18.78, 1.5, 1.0], [18.66, 1.32, -3.4], 43], [2.0, [18.76, 1.48, 0.55], [18.68, 1.33, -3.4], 42]]),
  D("7 the waiter", s("7b") - 0.1, "street", "day", [[0, [18.55, 1.5, 1.35], [18.42, 1.1, -3.7], 44], [2.0, [18.5, 1.48, 0.95], [18.4, 1.12, -3.7], 43]], { flow: { p: 0.35, q: 0.5 } }),
  D("7 pity", s("7c") - 0.06, "street", "day", [[0, [19.9, 1.7, -3.75], [23.2, 1.8, -6.05], 55], [2.0, [20.15, 1.7, -3.95], [23.2, 1.82, -6.05], 54]], { flow: { p: 0.35, q: 0.65, via: [[[20.5, 1.66, -0.9], [21.8, 1.35, -5.4]]] } }),
  D("8 enough", s("8a") - 0.2, "street", "evening", [[0, [18.4, 1.35, 1.7], [18.8, 1.1, -3.6], 44], [3.6, [18.42, 1.35, 1.4], [18.75, 1.14, -3.6], 44]], { hide: ["chair"] }),
  D("8 that night", s("8b") - 0.12, "well", "night", [[0, [WELL + 3.6, 1.35, 2.7], [WELL + 3.2, 1.3, -2.6], 45], [2.5, [WELL + 2.5, 1.45, 2.5], [WELL + 1.9, 1.32, -2.6], 45]]),
  D("9 the shouts", s("9a") - 0.12, "well", "night", [[0, [WELL + 0.3, 2.35, 4.8], [WELL + 0.3, 1.22, -2], 47], [2.6, [WELL + 0.2, 2.25, 4.0], [WELL + 0.22, 1.2, -2], 46]], { flow: { p: 0.45, q: 0.8 } }),
  D("9 have you eaten", s("9b") - 0.4, "well", "night", [[0, [WELL - 0.15, 1.75, 1.75], [WELL - 0.36, 1.18, -1.6], 40], [1.5, [WELL - 0.18, 1.72, 1.45], [WELL - 0.36, 1.18, -1.6], 40]], { flow: { p: 0.25, q: 0.5 } }),
  D("10 the marks", s("10") - 0.18, "well", "night", [[0, [WELL + 0.05, -1.95, 0.78], [WELL - 0.05, -0.75, -1.1], 72], [0.9, [WELL + 0.05, -1.95, 0.78], [WELL - 0.05, -0.75, -1.1], 72], [2.9, [WELL, -1.75, 0.85], [WELL + 0.04, 0.25, -0.9], 72], [4.4, [WELL, -1.6, 0.9], [WELL + 0.04, 0.35, -0.9], 71]], { flow: { p: 0.24, q: 1.15, via: [[[WELL + 0.02, 1.66, 0.45], [WELL - 0.12, -0.7, -1.12]]] } }),
  D("11 why", s("11a") - 0.4, "well", "night", [[0, [WELL, 1.35, 6.3], [WELL, 1.36, 0], 42], [2.4, [WELL, 1.35, 5.9], [WELL, 1.36, 0], 41]], { flow: { p: 0.62, q: 1.35, via: [[[WELL, 0.75, 0.45], [WELL + 0.02, 5.2, -3.2]], [[WELL, 1.95, 1.3], [WELL, 3.6, -6]]] } }),
  D("11 because", s("11b") - 0.16, "well", "night", [[0, [WELL + 0.35, 1.4, 4.9], [WELL - 0.62, 1.3, 2.1], 40], [2.4, [WELL + 0.25, 1.4, 4.6], [WELL - 0.62, 1.3, 2.1], 38], [4.9, [WELL + 0.2, 1.4, 4.4], [WELL - 0.62, 1.32, 2.1], 36]], { flow: { p: 0.3, q: 0.7 } }),
  D("12 the bus leaves", s("12") - 0.45, "street", "morning", [[0, [-0.15, 1.75, 8.2], [-0.15, 1.75, 0], 46], [1.4, [-0.25, 1.75, 7.9], [-0.25, 1.72, 0], 46], [3.6, [-2.85, 1.72, 7.5], [-2.85, 1.72, 0], 45]], { bus: true, hide: ["buffalo", "auto"] }),
  D("13 running", s("13") - 0.42, "street", "morning", [[0, [-0.42, 1.72, 7.3], [-0.42, 1.72, 0], 43], [1.6, [-0.42, 1.7, 6.6], [-0.42, 1.72, 0], 42], [4, [-0.42, 1.7, 6.3], [-0.42, 1.72, 0], 42]], { bus: true, ride: true, hide: ["buffalo", "auto"], flow: { p: 0.35, q: 0.5 } }),
  D("14 the conductor", s("14a") - 0.1, "street", "morning", [[0, [B - 2.75, 1.7, 7.0], [B - 2.75, 1.68, 0], 42], [1.7, [B - 2.88, 1.68, 6.4], [B - 2.88, 1.66, 0], 41], [3.2, [B - 2.8, 1.6, 5.9], [B - 2.8, 1.58, 0], 41]], { bus: true, hide: ["buffalo", "auto"], flow: { p: 0.45, q: 0.75 } }),
  D("14 applause", s("14b") - 0.12, "street", "morning", [[0, [B - 2.45, 1.8, 10.4], [B - 2.45, 1.75, 0], 46], [1.8, [B - 2.45, 1.85, 10.9], [B - 2.45, 1.8, 0], 46]], { bus: true, hide: ["buffalo", "auto"], flow: { p: 0.35, q: 0.65 } }),
  D("14 but I cry", s("14b") + 1.75, "street", "morning", [[0, [B - 1.05, 1.75, 4.6], [B - 1.05, 1.86, 0], 38], [1.3, [B - 1.05, 1.78, 4.2], [B - 1.05, 1.88, 0], 37]], { bus: true, hide: ["buffalo", "auto"], flow: { p: 0.35, q: 0.55 } }),
  D("15 the horn", s("15a") - 0.12, "street", "morning", [[0, [B - 0.72, 1.3, 7.1], [B - 0.72, 1.5, 0], 43], [2.2, [B - 0.72, 1.3, 6.5], [B - 0.72, 1.52, 0], 42], [2.6, [B - 0.72, 1.32, 7.0], [B - 0.72, 1.75, 0], 47]], { bus: true, hide: ["buffalo", "auto"], flow: { p: 0.25, q: 0.65 } }),
  D("1 again", LOOP, "street", "morning", [[0, [0.42, 1.08, 4.9], [0.35, 1.3, -3], 50], [T - LOOP, K1[1], K1[2], K1[3]]], { hide: ["buffalo"] }),
];
type Cam = { pos: V3; look: V3; fov: number; roll?: number };
/** a smooth line through values at uneven times; it starts and lands softly, and never stops in between */
const run = (T: number[], v: number[], u: number) => { const n = T.length; if (n < 2 || u <= T[0]) return v[0]; if (u >= T[n - 1]) return v[n - 1]; let i = 0; while (T[i + 1] <= u) i++; const h = T[i + 1] - T[i], m = (j: number) => { if (j <= 0 || j >= n - 1) return 0; const a = (v[j] - v[j - 1]) / (T[j] - T[j - 1]), b = (v[j + 1] - v[j]) / (T[j + 1] - T[j]); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); }, k = (u - T[i]) / h, k2 = k * k, k3 = k2 * k; return (2 * k3 - 3 * k2 + 1) * v[i] + (k3 - 2 * k2 + k) * h * m(i) + (3 * k2 - 2 * k3) * v[i + 1] + (k3 - k2) * h * m(i + 1); };
/** the small unrest of a hand-held camera */
const drift = (t: number, k: number) => Math.sin(t * 2.3 + k * 1.7) * 0.5 + Math.sin(t * 3.9 + k * 4.1) * 0.3 + Math.sin(t * 7.1 + k * 2.9) * 0.2;
const mix = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
/** the camera of one film, from its list of shots */
export const cut = (SHOTS: Shot[], T: number, rideX: (t: number) => number = () => 0) => {
const shotAt = (t: number) => { let i = 0; while (i + 1 < SHOTS.length && SHOTS[i + 1].a <= t + 1e-6) i++; return i; };
const A = (n: string) => SHOTS.find((q) => q.n === n)!.a, Z = (n: string) => { const i = SHOTS.findIndex((q) => q.n === n); return i + 1 < SHOTS.length ? SHOTS[i + 1].a : T; };
/** one shot's own move: go, land, hold */
const own = (S: Shot, t: number): Cam => { const u = t - S.a, K = S.keys, dx = S.ride ? rideX(t) : 0; let p: V3, l: V3, fov: number, roll: number;
  if (S.glide) { const T = K.map((k) => k[0]), at = (f: (k: Key) => number) => run(T, K.map(f), u); p = [0, 1, 2].map((q) => at((k) => k[1][q])) as V3; l = [0, 1, 2].map((q) => at((k) => k[2][q])) as V3; fov = at((k) => k[3]); roll = at((k) => k[4] ?? 0); }
  else { let i = 0; while (i + 1 < K.length && K[i + 1][0] <= u) i++; const a = K[i], b = K[Math.min(i + 1, K.length - 1)], k = b === a ? 0 : sm(a[0], b[0], u); p = mix(a[1], b[1], k); l = mix(a[2], b[2], k); fov = lerp(a[3], b[3], k); roll = lerp(a[4] ?? 0, b[4] ?? 0, k); }
  if (S.hand) { const h = S.hand; p = [p[0] + h * drift(t, 1), p[1] + h * 0.7 * drift(t, 2), p[2]]; l = [l[0] + h * 1.6 * drift(t, 3), l[1] + h * 1.2 * drift(t, 4), l[2]]; roll += h * 14 * drift(t, 5); }
  return { pos: [p[0] + dx, p[1], p[2]], look: [l[0] + dx, l[1], l[2]], fov, roll }; };
/** a smooth line through points (Catmull-Rom), k 0..1 */
const thread = (P: V3[], k: number): V3 => { const n = P.length - 1, x = Math.min(n - 1e-6, Math.max(0, k * n)), i = Math.floor(x), u = x - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)]; return [0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u * u * u)) as V3; };
/** the camera moves, lands and holds; between two shots joined by `flow` it travels without a cut */
const camera = (t: number): Cam => { const i = shotAt(t); for (const j of [i, i + 1]) { const S = SHOTS[j], f = S?.flow; if (!f || t < S.a - f.p || t > S.a + f.q) continue; const k = sm(S.a - f.p, S.a + f.q, t), A0 = own(SHOTS[j - 1], t), B0 = own(S, t), v = f.via ?? []; return { pos: thread([A0.pos, ...v.map((q) => q[0]), B0.pos], k), look: thread([A0.look, ...v.map((q) => q[1]), B0.look], k), fov: lerp(A0.fov, B0.fov, k), roll: lerp(A0.roll ?? 0, B0.roll ?? 0, k) }; } return own(SHOTS[i], t); };
/** the unbroken take this moment belongs to: shots joined by `flow` share a number */
const takeAt = (t: number) => { let n = 0; for (let i = 1; i <= shotAt(t); i++) if (!SHOTS[i].flow) n++; return n; };
return { shotAt, A, Z, camera, takeAt };
};
export const { shotAt, A, Z, camera, takeAt } = cut(SHOTS, T, busX);
// ---- props with a life of their own
export const THROW = 0.42, HIT = 1.12;
/** the slipper in the air: out of her hand, over his head, past the lens */
export const slipper = (t: number): { p: V3; r: V3 } | null => { if (t < THROW || t > HIT + 0.35 || shotAt(t) !== 0) return null; const u = (t - THROW) / (HIT - THROW); return { p: [lerp(0.98, -0.42, u), 1.42 + 0.62 * u - 0.5 * u * u, lerp(-0.62, 3.5, u)], r: [-0.4 - 9.5 * u, 0.4 + 2 * u, 0.6 + 3 * u] }; };
/** the chair he pulls out like a waiter */
export const chair = (t: number): [number, number, number] => { const a = A("7 the waiter"), k = t < a - 6 ? 0 : sm(a + 0.15, a + 1.0, t); return [lerp(18.5, 18.42, k), lerp(-4.35, -3.75, k), Math.PI - 0.35]; };
export const chairBack = (t: number, side: number): V3 => { const [x, z, r] = chair(t), lx = side * 0.17, lz = -0.245; return [x + lx * Math.cos(r) + lz * Math.sin(r), 0.93, z - lx * Math.sin(r) + lz * Math.cos(r)]; };
export const CASE_AT: V3 = [18.02, 0.44, -2.72], LIFT = s("8a") + 2.75;
/** when the lantern changes hands at the well: the camera sees neither place at these two moments */
export const WELL_IN = A("10 the marks") - 0.26, WELL_UP = A("11 why") + 0.12, ROPE_HAND: V3 = [WELL + 0.17, 1.5, -1.12];
export const board = (t: number): Board => { const S = SHOTS[shotAt(t)], c = camera(t), night = S.hour === "night", f = slipper(t), i = S.n;
  return { name: S.n, place: S.place, hour: S.hour, cam: c, people: [], bus: S.bus ? busX(t) : undefined, fly: f?.p, flyRot: f?.r, hide: night && t >= WELL_IN && t < WELL_UP ? [...(S.hide ?? []), "bucket"] : S.hide, startle: i === "15 the horn" ? HORN : undefined, startleX: B - 3, move: { chair: chair(t), buffalo: i === "2 the crowd" || i === "2 aunty" ? [4.4, -3.6, 0] : [4.2, -3.35, 0.1] },
    // the lantern at the well, always held by something: Suri's hand until the camera is over the rim, then the bucket's rope (his hand on the other end), then it stands on the rim
    lamp: !night ? undefined : t >= WELL_UP ? [WELL + 0.02, 1.07, 1.28] : t >= WELL_IN ? [WELL + 0.52, lerp(0.72, -0.32, sm(WELL_IN + 0.5, WELL_IN + 3.0, t)), -0.5] : undefined, hung: night && t >= WELL_IN, rope: night && t >= WELL_IN && t < WELL_UP ? ROPE_HAND : undefined, busV: S.bus ? (busX(t + 0.02) - busX(t - 0.02)) / 0.04 : 0 }; };
