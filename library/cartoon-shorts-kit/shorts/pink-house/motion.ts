// WHOLE-BODY MOTION for the harbour story. The world, the cast, the cameras, the light and the timing stay exactly as they were; this file only moves people.
// Pure functions of the time. Feet are planted on the ground and only move by taking a step; arms, hips, spine and head act on the words of the voice.
// Both pipelines play this: the kit reads it directly (acting.ts), Blender reads it from track24.json (shared/dump.mjs).
import * as S from "./story.ts";
type V3 = [number, number, number];
/** where a hand wants to be. a: arm lengths from its own shoulder [outward, up, forward] · c: on the trunk [outward in half widths, 0 hip .. 1 shoulder, forward in half depths]
 *  h: head radii from the middle of the head [outward, up, forward] · w: a point in the world · p: arm stretched towards a point in the world · pole / oar: share along the tool from its grip */
export type Hand = ["a" | "c" | "h" | "w" | "p" | "pole" | "oar", number, number, number];
export type Mix = [number, Hand][];
type St = { R: Hand; L: Hand; lean: number; side: number; up: number; hop: number; hy: number; hn: number; ht: number; w: number; s: number; tap: number; fwd: number };
const NUM = ["lean", "side", "up", "hop", "hy", "hn", "ht", "w", "s", "tap", "fwd"] as const;
export type Foot = { p: V3; hd: number; toe: number };
export type Perf = { id: string; p: V3; yaw: number; act: S.Act; face: S.Face; on?: string; talk?: boolean; R: Mix; L: Mix; lean: number; side: number; hip: V3; head: V3; fR: Foot; fL: Foot; house?: number };
const sin = Math.sin, cos = Math.cos, abs = Math.abs, PI = Math.PI;
const c01 = (v: number) => Math.max(0, Math.min(1, v)), lerp = (a: number, b: number, k: number) => a + (b - a) * k, sm = (a: number, b: number, t: number) => { const k = c01((t - a) / Math.max(1e-6, b - a)); return k * k * (3 - 2 * k); };
const mix3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)], clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const back = (u: number) => { const x = c01(u) - 1; return 1 + 2.1 * x * x * x + 1.1 * x * x; };   // quick, a little too far, then it settles
const wrap = (a: number) => Math.atan2(sin(a), cos(a)), up = (x: number) => Math.max(0, sin(x));
type Ctx = { t: number; k: number; sw: number; sp: number; row: number; seed: number; reach: number };
const base = (o: Partial<St>): St => ({ R: ["a", 0.2, -0.93, 0.08], L: ["a", 0.2, -0.93, 0.08], lean: 0, side: 0, up: 0, hop: 0, hy: 0, hn: 0, ht: 0, w: 0.15, s: 0.03, tap: 0, fwd: 0, ...o });
const HIP: Hand = ["c", 1.2, 0.35, 0.4], OAR: Hand = ["oar", 0.02, 0, 0];

// ------------------------------------------------------------ poses: what the whole body does (k = seconds inside the pose, sw = swing of the walk)
const POSE: Record<string, (c: Ctx) => St> = {
  hang: (c) => base({ R: ["a", 0.2 + 0.1 * c.sp, -0.93 + 0.25 * abs(c.sw), 0.06 + c.sw], L: ["a", 0.2 + 0.1 * c.sp, -0.93 + 0.25 * abs(c.sw), 0.06 - c.sw], side: 0.03 * sin(c.t * 1.9 + c.seed) }),
  march: (c) => base({ R: ["a", 0.3, -0.62, 0.3 + 1.5 * c.sw], L: ["a", 0.3, -0.62, 0.3 - 1.5 * c.sw], lean: 0.2, hn: 0.12 }),
  paint: (c) => base({ R: ["pole", 0, 0, 0], L: ["pole", 0.3, 0, 0], lean: 0.2 - 0.36 * c.reach, up: -0.1 * (1 - c.reach) + 0.02 * c.reach, hn: 0.25 - 0.6 * c.reach, w: 0.17, s: 0.05 }),
  staff: (c) => base({ R: ["pole", 0, 0, 0], L: HIP, lean: -0.07, side: 0.07 * sin(c.k * 3.1), ht: 0.1 * sin(c.k * 3.1 + 0.5), hn: -0.08 + 0.1 * up(c.k * 6.2), w: 0.17 }),
  pump: (c) => base({ R: ["pole", 0, 0, 0], L: ["a", 0.5, 0.72 + 0.16 * sin(c.k * 8), 0.2], hop: 0.1 * abs(sin(c.k * 8)), up: -0.05 * (1 - abs(sin(c.k * 8))), ht: 0.12 * sin(c.k * 4) }),
  hips: (c) => base({ R: HIP, L: HIP, lean: -0.06, side: 0.085 * sin(c.k * 2.7), ht: 0.11 * sin(c.k * 2.7 + 0.6), w: 0.18 }),
  crossed: (c) => base({ R: ["c", -0.55, 0.74, 1.26], L: ["c", -0.55, 0.62, 1.31], lean: -0.07, side: 0.03 * sin(c.k * 2.2 + c.seed), hy: 0.32 * sin(c.k * 6.5) * up(c.k * 1.1 + c.seed), hn: 0.06, tap: up(c.k * 13 + c.seed) * (sin(c.k * 1.7 + c.seed) > -0.3 ? 1 : 0), w: 0.16 }),
  cover: (c) => base({ R: ["h", 0.52, 0.06, 1.8], L: ["h", 0.52, 0.06, 1.8], lean: -0.2, side: 0.07 * sin(c.k * 17), up: -0.06, hy: 0.16 * sin(c.k * 15), hn: 0.12, w: 0.17 }),
  jab: (c) => { const j = 0.5 + 0.5 * sin(c.k * 14); return base({ R: ["p", -2.3, 2.1 + 0.3 * j, -4.6], L: ["a", 0.55, 0.25 + 0.2 * j, 0.45], lean: 0.12 + 0.06 * j, side: -0.1, up: -0.03 * j, hn: 0.06 * j, w: 0.2 }); },
  jabL: (c) => { const j = 0.5 + 0.5 * sin(c.k * 14); return base({ L: ["p", 3.2, 2.5 + 0.35 * j, -4.6], R: ["a", 0.5, -0.45 + 0.2 * j, 0.5], lean: 0.1 + 0.07 * j, side: 0.09, up: -0.03 * j, hn: 0.06 * j, hy: 0.12, w: 0.2 }); },
  rage: (c) => { const q = sin(c.k * 12); return base({ R: ["a", 0.52 + 0.04 * sin(c.k * 31), 0.68 + 0.16 * q, 0.2], L: ["a", 0.52 + 0.04 * sin(c.k * 29), 0.68 - 0.16 * q, 0.2], lean: 0.1, side: 0.06 * q, up: -0.05 * abs(q), hop: 0.03 * up(c.k * 12), ht: 0.05 * sin(c.k * 26), w: 0.21, tap: up(c.k * 12) }); },
  facepalm: (c) => base({ R: ["h", 0.25, 0.2, 1.85], L: HIP, lean: 0.12, up: -0.03, hn: 0.22, hy: 0.14 * sin(c.k * 5) }),
  throwup: (c) => { const y = 0.45 - 0.6 * c01(c.k * 1.4 - 0.5); return base({ R: ["a", 0.75, y, 0.2], L: ["a", 0.75, y, 0.2], lean: -0.1, up: 0.01, ht: 0.12 }); },
  wave: (c) => base({ R: ["a", 0.5 + 0.22 * sin(c.k * 12), 0.78, 0.15], L: HIP, side: -0.08, ht: 0.1 + 0.04 * sin(c.k * 12), w: 0.17 }),
  row: (c) => { const a = 2 * PI * c.row, p = cos(a), l = Math.max(0, -sin(a)); return base({ R: ["oar", 0.13, 0, 0], L: OAR, lean: -0.06 + 0.17 * p, side: -0.05 * sin(a) - 0.05, up: -0.012 - 0.035 * abs(p) + 0.02 * l, fwd: -0.08 + 0.09 * p, hn: 0.1 - 0.16 * p, ht: 0.05 * sin(a), w: 0.15, s: 0.17 }); },
  ownhand: (c) => { const n = sm(0.35, 1.2, c.k); return base({ R: ["h", 0.42 + 0.34 * sin(c.k * 9) * (1 - 0.4 * n), 0.1 * sin(c.k * 4.5), 2.15 - 0.3 * n], L: OAR, lean: -0.08 + 0.14 * n, up: -0.02 - 0.03 * n, hn: 0.04, hy: 0.1 * sin(c.k * 4.5), ht: 0.12 * sin(c.k * 3), w: 0.16, s: 0.06 }); },
  scratch: (c) => base({ R: ["h", 0.86 + 0.05 * sin(c.k * 16), 0.62 + 0.1 * sin(c.k * 16), 0.45], L: OAR, lean: 0.02, side: 0.06 * sin(c.k * 1.9), hy: 0.7 * sin(c.k * 2.3 + c.seed), ht: 0.13, w: 0.16 }),
  shade: (c) => base({ R: ["h", 0.55, 0.12, 1.5], L: OAR, lean: 0.16, up: -0.04, hy: 0.45 * sin(c.k * 3.2), hn: -0.02, w: 0.16, s: 0.08 }),
  spotted: (c) => base({ R: ["a", 0.62, 0.66 + 0.06 * sin(c.k * 18), 0.4], L: ["a", 0.55, 0.6 + 0.1 * sin(c.k * 14), 0.2], lean: 0.1, hop: 0.07 * abs(sin(c.k * 9)), up: -0.05 * (1 - abs(sin(c.k * 9))), w: 0.17, s: 0.06 }),
  lantern: (c) => { const q = sin(c.k * 6); return base({ R: ["a", 0.36 + 0.3 * q, 0.74 + 0.06 * cos(c.k * 12), 0.15], L: ["a", 0.5 - 0.22 * q, 0.7, 0.15], side: 0.1 * q, hop: 0.07 * abs(q), up: -0.04 * (1 - abs(q)), ht: -0.08 * q, w: 0.17 }); },
  bucket: (c) => base({ R: ["a", 0.16, -0.95, 0.12 + 0.6 * c.sw + 0.05 * sin(c.t * 2.6 + c.seed)], L: ["a", 0.2, -0.93, 0.06 - c.sw], side: 0.05 + 0.05 * sin(c.t * 2.3 + c.seed), ht: 0.07 * sin(c.t * 2.3 + c.seed + 0.7), tap: up(c.t * 11 + c.seed) * (sin(c.t * 1.3 + c.seed * 2) > 0.3 ? 1 : 0) }),
  peek: (c) => base({ R: ["a", 0.2, -0.92, 0.1], L: ["a", 0.45, -0.75, 0.1], side: 0.28, hop: 0.045, hy: -0.25, ht: 0.2 + 0.05 * sin(c.k * 7), w: 0.13 }),
  beckon: (c) => { const q = sin(c.k * 9); return base({ R: ["a", 0.5 - 0.22 * q, 0.35 + 0.3 * q, 0.45], L: ["a", 0.75, 0.25, 0.2], lean: -0.06, side: 0.08 * sin(c.k * 4.5), hop: 0.03 * abs(q), hn: 0.1 * q, ht: 0.1 * sin(c.k * 4.5), w: 0.2 }); },
  pointL: (c) => base({ R: ["a", 0.92, 0.3 + 0.05 * sin(c.k * 9), 0.15], L: OAR, lean: 0.06, side: 0.1, hy: 0.2, ht: 0.06 * sin(c.k * 8), w: 0.17 }),
  pointR: (c) => base({ L: ["a", 0.92, 0.3 + 0.05 * sin(c.k * 9), 0.15], R: HIP, lean: 0.06, side: -0.1, hy: -0.2, ht: 0.06 * sin(c.k * 8), w: 0.17 }),
  shrug: (c) => { const r = back(c.k / 0.3) * (1 - 0.25 * sm(0.9, 1.3, c.k)); return base({ R: ["a", 0.66, -0.15 + 0.3 * r, 0.42], L: ["a", 0.66, -0.15 + 0.3 * r, 0.42], lean: -0.04, up: -0.05 + 0.055 * r, ht: 0.2 * r, hn: -0.05, w: 0.17 }); },
  cheer: (c) => { const q = abs(sin(c.k * 7.2)); return base({ R: ["a", 0.46, 0.72 + 0.14 * sin(c.k * 14.4), 0.12], L: ["a", 0.46, 0.72 - 0.14 * sin(c.k * 14.4), 0.12], hop: 0.15 * q, up: -0.09 * (1 - q) ** 2, lean: -0.05, ht: 0.1 * sin(c.k * 7.2), w: 0.16 }); },
  cheerL: (c) => { const q = abs(sin(c.k * 7.2)); return base({ R: ["a", 0.3, -0.9, 0.12 + 0.12 * sin(c.k * 7.2)], L: ["a", 0.5, 0.74 + 0.1 * sin(c.k * 14.4), 0.12], hop: 0.11 * q, up: -0.08 * (1 - q) ** 2, lean: -0.05, side: 0.05, ht: 0.1 * sin(c.k * 7.2), w: 0.16 }); },
  dance: (c) => { const q = sin(c.k * 7.2); return base({ R: ["a", 0.6, 0.35 + 0.35 * q, 0.25], L: ["a", 0.6, 0.35 - 0.35 * q, 0.25], side: 0.15 * q, hop: 0.06 * abs(q), up: -0.05 * (1 - abs(q)), ht: -0.14 * q, w: 0.17 }); },
  highfive: () => base({ R: ["w", 0.275, 1.45, -2.98], L: ["a", 0.5, -0.5, -0.2], hop: 0.03, lean: 0.06, w: 0.14 }),
  write: (c) => base({ L: ["c", 0.1, 0.72, 1.35], R: ["c", 0.16 + 0.12 * sin(c.k * 19), 0.86 + 0.07 * sin(c.k * 7), 1.75], lean: 0.05, hn: 0.22 + 0.05 * sin(c.k * 5), ht: 0.05 * sin(c.k * 3), w: 0.16 }),
  halt: (c) => base({ L: ["c", 0.1, 0.66, 1.35], R: ["a", 0.28, 0.55 + 0.05 * sin(c.k * 12), 0.72], lean: -0.03, up: 0.01, hn: -0.06, hy: 0.13 * sin(c.k * 12), w: 0.18 }),
  laugh: (c) => base({ R: ["c", 0.15, 0.4, 1.35], L: ["a", 0.5, -0.1 + 0.1 * sin(c.k * 16), 0.35], lean: -0.14 + 0.05 * sin(c.k * 16), up: -0.02 + 0.02 * sin(c.k * 16), hn: -0.14, ht: 0.07 * sin(c.k * 8), w: 0.18 }),
  tada: (c) => base({ R: ["a", 0.8, 0.45 + 0.06 * sin(c.k * 6), 0.1], L: HIP, side: -0.11, ht: 0.12, lean: -0.05, w: 0.18 }),
};

// ------------------------------------------------------------ who does what: beats = [second, pose, seconds to get there]
type Beat = [number, string, number?];
type Key3 = [number, number, number];   // [second, x, z]
type Look = [number, "cam" | "front" | "tool" | V3];
type Part = { a: number; b: number; beats: Beat[]; path?: Key3[]; yaw?: [number, number][]; look?: Look[] };
const PINKH: V3 = [0, 3.2, -5];
/** place k in the line outside the paint shop: everybody moves up twice, one after the other */
const queue = (k: number, beats: Beat[], look: Look[]): Part => { const x = 12.15 - k * 1.12, z = -3.35 - (k % 2) * 0.12, a = 26.05 + 0.1 * k, b = 27.15 + 0.1 * k; return { a: 25.66, b: 28.45, path: [[a, x - 1.12, z], [a + 0.5, x - 0.56, z], [b, x - 0.56, z], [b + 0.5, x, z]], yaw: [[25.66, 1.05]], beats, look }; };
/** a wall painter: he covers the middle of the wall on foot, the long pole does the rest */
const DONE = (i: number) => 32.95 + [0, 0.05, 0.1, 0.3, 0, 0.6, 0.9, 1.1, 1.15][i] + 1.25;
const painter = (i: number): Part => ({ a: 32.82, b: 35.2, beats: [[0, "paint"], [DONE(i) + 0.02, "pump", 0.35]], yaw: [[DONE(i), -2.15], [DONE(i) + 0.45, 0.15]], look: [[0, "tool"], [DONE(i), "cam"]] });
const PARTS: Record<string, Part[]> = {
  rosa: [
    { a: 0, b: 3.72, beats: [[0, "paint"], [2.5, "staff", 0.4]], yaw: [[0, -1.95], [2.42, -1.95], [2.95, 0.05]], look: [[0, "cam"], [0.62, "tool"], [1.75, "cam"], [2.15, "tool"], [2.6, "cam"]] },
    { a: 3.72, b: 8.95, beats: [[0, "hips"], [6.1, "wave", 0.25], [7.5, "hips", 0.3]], yaw: [[5.9, 0], [6.2, -0.45], [7.5, -0.45], [7.8, 0]], look: [[0, "front"]] },
    { a: 8.95, b: 11, beats: [[0, "hips"], [10.5, "shrug", 0.2], [10.82, "hips", 0.2]], yaw: [[0, -0.35]], look: [[0, "cam"]] },
    { a: 23.38, b: 25.66, beats: [[0, "lantern"]] },
    { a: 32.82, b: 35.2, beats: [[0, "dance"], [34.0, "highfive", 0.22], [34.42, "cheer", 0.25]], path: [[33.6, 0.9, -3.0], [34.02, 0.71, -3.0]], yaw: [[33.6, 0], [34.0, -1.15], [34.4, -1.15], [34.7, 0]], look: [[0, "cam"], [33.8, [-0.1, 1.5, -3]], [34.45, "cam"]] },
    { a: 35.2, b: 38.35, beats: [[0, "dance"], [36.6, "wave", 0.3]] },
    { a: 38.35, b: 41.8, beats: [[0, "hips"], [39.75, "shrug", 0.25], [40.75, "hips", 0.3]], yaw: [[0, 0.35], [39.2, 0.35], [39.5, 0.1]], look: [[0, "cam"], [38.75, [1.6, 1.5, -2.65]], [39.55, "cam"]] },
  ],
  neighbor: [
    { a: 0, b: 8.95, beats: [[0, "hang"], [3.8, "crossed", 0.3], [5.4, "jab", 0.3], [6.2, "march", 0.3], [8.1, "crossed", 0.35]], path: [[6.25, -5.75, -3.3], [8.1, -3.5, -2.9]], yaw: [[0, 0.25], [5.3, 0.25], [5.6, 0.8], [6.2, 0.9], [6.4, 1.35], [8.1, 1.2], [8.4, 0.5]], look: [[0, "cam"], [5.3, PINKH], [8.2, "cam"]] },
    { a: 8.95, b: 11, beats: [[0, "march"], [9.06, "cover", 0.16], [9.76, "jabL", 0.16], [10.14, "rage", 0.16]], path: [[8.95, -1.95, -3.0], [9.42, -1.05, -2.75]], yaw: [[8.95, 0.95], [9.35, 0.3]], look: [[0, "cam"]] },
    queue(5, [[0, "bucket"], [26.9, "facepalm", 0.3], [27.7, "bucket", 0.3]], [[0, [14, 1.5, -4]], [26.9, "cam"]]),
    painter(3),
    { a: 35.2, b: 38.35, beats: [[0, "hang"], [37.4, "wave", 0.3]], path: [[35.3, -7.6, -3.1], [37.3, -5.4, -3.1]], yaw: [[35.2, 1.4], [37.2, 1.4], [37.6, 0]] },
  ],
  nonna: [
    { a: 0, b: 11, beats: [[0, "crossed"], [5.7, "facepalm", 0.3], [7.0, "crossed", 0.35]], look: [[0, "cam"]] },
    queue(1, [[0, "bucket"], [26.8, "peek", 0.3], [27.5, "bucket", 0.3]], [[0, [14, 1.4, -4]], [26.7, "cam"]]), painter(5),
    { a: 35.2, b: 38.35, beats: [[0, "wave"]] },
  ],
  lad: [
    { a: 0, b: 11, beats: [[0, "hang"], [4.05, "crossed", 0.3], [6.4, "throwup", 0.2], [7.3, "crossed", 0.35]], look: [[0, [-6.7, 1.3, -3.2]], [4.2, "cam"]] },
    queue(0, [[0, "bucket"], [27.75, "cheerL", 0.25]], [[0, [14.7, 1.5, -4]]]), painter(2),
    { a: 35.2, b: 38.35, beats: [[0, "cheer"]] },
  ],
  husband: [
    { a: 11, b: 17.2, beats: [[0, "row"], [15.45, "ownhand", 0.35]], look: [[0, "front"], [13.7, [-10, 2, 10]], [14.5, [16, 2, 12]], [15.3, "cam"]] },
    { a: 17.2, b: 20.1, beats: [[0, "scratch"]] },
    { a: 22.17, b: 23.38, beats: [[0, "shade"], [22.55, "spotted", 0.2]], look: [[0, "front"], [22.5, "cam"]] },
    { a: 23.38, b: 25.66, beats: [[0, "row"]] },
    { a: 28.45, b: 32.82, beats: [[0, "scratch"], [29.35, "pointL", 0.3], [30.05, "pointR", 0.3], [30.75, "scratch", 0.3], [31.35, "shrug", 0.25]], look: [[0, "front"], [31.2, "cam"], [31.85, [3, 1, 8]], [32.2, [-3, 1, 8]], [32.5, "cam"]] },
    { a: 32.82, b: 35.2, beats: [[0, "dance"], [34.0, "highfive", 0.22], [34.42, "cheer", 0.25]], path: [[33.6, -0.4, -3.1], [34.02, -0.16, -3.02]], yaw: [[33.6, 0], [34.0, 1.15], [34.4, 1.15], [34.7, 0]], look: [[0, "cam"], [33.8, [0.6, 1.5, -3]], [34.45, "cam"]] },
    { a: 35.2, b: 38.35, beats: [[0, "cheer"], [36.6, "dance", 0.3]] },
    { a: 38.35, b: 41.8, beats: [[0, "laugh"], [40.1, "tada", 0.3]], look: [[0, [0.4, 1.4, -2.8]], [40.0, "cam"]] },
  ],
  fisher1: [{ a: 20, b: 22.2, beats: [[0, "row"]] }, { a: 28.45, b: 32.82, beats: [[0, "shade"], [29.9, "scratch", 0.3], [31.5, "shrug", 0.25]] }],
  fisher2: [{ a: 20, b: 22.2, beats: [[0, "row"]] }, { a: 28.45, b: 32.82, beats: [[0, "scratch"], [29.6, "shade", 0.3], [31.6, "shrug", 0.25]] }],
  folk1: [queue(2, [[0, "bucket"]], [[0, "cam"], [26.5, [14, 1.5, -4]]]), painter(7), { a: 35.2, b: 38.35, beats: [[0, "hang"], [37.2, "cheer", 0.3]], path: [[35.2, 14.4, -3], [37.1, 12.4, -3]], yaw: [[35.2, -1.4], [37.0, -1.4], [37.4, 0]] }],
  folk2: [queue(3, [[0, "bucket"], [26.2, "peek", 0.3], [26.9, "bucket", 0.3]], [[0, "cam"], [27, [14, 1.5, -4]]]), painter(6)],
  folk3: [queue(4, [[0, "bucket"]], [[0, [6.4, 1.6, -3.3]], [26.6, "cam"]])],
  keeper: [{ a: 25.66, b: 28.45, beats: [[0, "beckon"]], look: [[0, "cam"]] }],
  official: [{ a: 35.2, b: 41.8, beats: [[0, "write"], [39.5, "halt", 0.22], [40.4, "write", 0.3]], yaw: [[0, -0.4], [39.3, -0.4], [39.6, -0.15]], look: [[0, [1.5, 0.9, -2.2]], [39.45, "cam"], [40.5, [1.5, 0.9, -2.2]]] }],
};
const part = (id: string, t: number): Part => (PARTS[id] ?? []).find((p) => t >= p.a - 1e-6 && t < p.b - 1e-6) ?? { a: Math.floor(t), b: Math.floor(t) + 1, beats: [[0, "hang"]] };
const track = (K: [number, number][], t: number) => { if (t <= K[0][0]) return K[0][1]; for (let i = 0; i + 1 < K.length; i++) if (t < K[i + 1][0]) return lerp(K[i][1], K[i + 1][1], sm(K[i][0], K[i + 1][0], t)); return K[K.length - 1][1]; };
/** gets going, walks at one speed, stops */
const trap = (u: number) => { const e = 0.2, k = 1 / (1 - e); u = c01(u); return u < e ? (k * u * u) / (2 * e) : u < 1 - e ? k * (u - e / 2) : 1 - (k * (1 - u) ** 2) / (2 * e); };
const along = (K: Key3[], t: number): [number, number] => { if (t <= K[0][0]) return [K[0][1], K[0][2]]; for (let i = 0; i + 1 < K.length; i++) if (t < K[i + 1][0]) { const u = trap((t - K[i][0]) / (K[i + 1][0] - K[i][0])); return [lerp(K[i][1], K[i + 1][1], u), lerp(K[i][2], K[i + 1][2], u)]; } const e = K[K.length - 1]; return [e[1], e[2]]; };

// ------------------------------------------------------------ the wall painters and their pole
const ROLL: Record<string, number> = { rosa: S.HERO, lad: 2, neighbor: 3, nonna: 5, folk2: 6, folk1: 7 };
const houseOf = (id: string, t: number) => { const i = ROLL[id]; return i === undefined ? -1 : id === "rosa" ? (t < 3.72 ? i : -1) : t >= 32.82 && t < 35.2 ? i : -1; };
const doneAt = (i: number) => (i === S.HERO ? 2.45 : DONE(i));
/** where the roller touches the wall; when the wall is done it is the last place it touched */
const contact = (i: number, t: number): V3 => { const r = S.roller(i, Math.min(t, doneAt(i) - 1e-3)); return (r ?? [S.HOUSES[i].x - S.HOUSES[i].w / 2, 1.2, S.FRONT + 0.06]) as V3; };
const root = (id: string, pt: Part, p: V3, t: number): [number, number] => {
  const i = houseOf(id, t);
  if (i >= 0 && id === "rosa") { const r = contact(i, t), k = trap((t - 2.4) / 0.6); return [lerp(r[0] + 0.85, 3.75, k), lerp(-3.55, -3.2, k)]; }
  if (i >= 0) { const h = S.HOUSES[i], r = contact(i, t), e = doneAt(i); return [h.x + 0.42 * (r[0] - h.x) + 0.55, lerp(-3.55, -3.15, sm(e, e + 0.5, t))]; }
  return pt.path ? along(pt.path, t) : [p[0], p[2]];
};
/** the pole: roller head, lower end, the point where the first hand holds it and its direction */
export const pole = (i: number, t: number): { head: V3; end: V3; grip: V3; u: V3 } | null => {
  const id = Object.keys(ROLL).find((k) => ROLL[k] === i); if (!id || houseOf(id, t) !== i) return null;
  const e = doneAt(i), r = contact(i, t), pt = part(id, t), [x, z] = root(id, pt, [0, 0, 0], t), k = sm(e, e + 0.42, t), g = pt.yaw ? track(pt.yaw, t) : 0, hero = i === S.HERO;
  const pump = hero ? 0 : 0.16 * abs(sin(Math.max(0, t - e - 0.02) * 8)) * k, g1: V3 = [x + 0.34 * sin(g), 1.0, z + 0.34 * cos(g)], g2: V3 = [x - 0.36, 1.08 + pump, z + 0.12], h2: V3 = [x - 0.36 + (hero ? 0.03 : 0.1 * sin((t - e) * 8)), 2.4 + pump, z + 0.1];
  const grip = mix3(g1, g2, k), head = mix3(r, h2, k), n = Math.hypot(head[0] - grip[0], head[1] - grip[1], head[2] - grip[2]), u: V3 = [(head[0] - grip[0]) / n, (head[1] - grip[1]) / n, (head[2] - grip[2]) / n], tail = lerp(0.3, hero ? 1.0 : 0.45, k);
  return { head, grip, u, end: [grip[0] - u[0] * tail, grip[1] - u[1] * tail, grip[2] - u[2] * tail] };
};

// ------------------------------------------------------------ feet: they stand still until the body has moved away, then take one step. Simulated once per person and shot
type Sim = { t0: number; F: { R: Foot; L: Foot }[] };
const SIMS = new Map<string, Sim>(), DT = 1 / 120;
const who = (id: string, t: number) => S.people(t).find((p) => p.id === id);
const stance = (pt: Part, t: number) => { let i = 0; while (i + 1 < pt.beats.length && pt.beats[i + 1][0] <= t) i++; const a = POSE[pt.beats[i][1]]({ t, k: 0, sw: 0, sp: 0, row: 0, seed: 0, reach: 0 }); return [a.w, a.s]; };
const simulate = (id: string, pt: Part, W: S.Who): Sim => {
  const key = `${id}|${pt.a}|${pt.beats[0][1]}`, had = SIMS.get(key); if (had) return had;
  const side = id.length % 2 ? 1 : -1;
  const here = (t: number): V3 => { if (W.on) return [0, 0, 0]; const tt = clamp(t, pt.a, pt.b - 1e-3), w = pt.path || houseOf(id, tt) >= 0 ? W : who(id, tt) ?? W, [x, z] = root(id, pt, w.p as V3, tt); return [x, z, pt.yaw ? track(pt.yaw, tt) : w.yaw]; };
  const rest = (k: 1 | -1, t: number): V3 => { const [x, z, g] = here(t), [w, s] = stance(pt, Math.min(t, pt.b - 1e-3)), f = k === side ? s : -s; return [x - cos(g) * k * w + sin(g) * f, z + sin(g) * k * w + cos(g) * f, g - k * 0.42]; };
  type A = { p: V3; a: V3; b: V3; t0: number; d: number; on: boolean; lift: number };
  const mk = (k: 1 | -1): A => ({ p: rest(k, pt.a), a: rest(k, pt.a), b: rest(k, pt.a), t0: 0, d: 0.2, on: false, lift: 0 }), R = mk(1), L = mk(-1), F: Sim["F"] = []; let last = 0;
  const spd = (t: number) => { const a = here(t - 0.04), b = here(t + 0.04); return Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.08; };
  // already walking on the first frame: the feet start one behind and one ahead
  const q0 = here(pt.a), q1 = here(pt.a + 0.1), dx = (q1[0] - q0[0]) / 0.1, dz = (q1[1] - q0[1]) / 0.1;
  if (Math.hypot(dx, dz) > 0.5) { R.p = [R.p[0] - dx * 0.12, R.p[1] - dz * 0.12, R.p[2]]; L.p = [L.p[0] + dx * 0.1, L.p[1] + dz * 0.1, L.p[2]]; }
  for (let n = 0; n <= Math.ceil((pt.b - pt.a) / DT) + 2; n++) {
    const t = pt.a + n * DT, sp = Math.max(spd(t), spd(t + 0.1)), go = sp > 0.15;
    for (const f of [R, L]) if (f.on && t >= f.t0 + f.d) { f.on = false; f.p = f.b; }
    if (!R.on && !L.on) {
      const d = go ? clamp(0.3 / Math.max(1, sp * 0.95), 0.13, 0.24) : 0.22;
      const err = (f: A, k: 1 | -1) => { const q = rest(k, t + (go ? d : 0.12)); return Math.hypot(q[0] - f.p[0], q[1] - f.p[1]) + 0.16 * abs(wrap(q[2] - f.p[2])) + (last === k ? -0.04 : 0); };
      const e1 = err(R, 1), e2 = err(L, -1), k: 1 | -1 = e1 >= e2 ? 1 : -1, f = k === 1 ? R : L;
      if (Math.max(e1, e2) > (go ? 0.1 : 0.055)) { const q = rest(k, t + d * (go ? 2 : 1)); f.on = true; f.t0 = t; f.d = d; f.a = f.p; f.b = [q[0], q[1], f.p[2] + wrap(q[2] - f.p[2])]; f.lift = Math.min(0.15, 0.05 + 0.3 * Math.hypot(f.b[0] - f.a[0], f.b[1] - f.a[1])); last = k; }
    }
    const out = (f: A): Foot => { if (!f.on) return { p: [f.p[0], 0, f.p[1]], hd: f.p[2], toe: 0 }; const q = c01((t - f.t0) / f.d), e = q * q * (3 - 2 * q); return { p: [lerp(f.a[0], f.b[0], e), f.lift * sin(PI * Math.pow(q, 0.85)), lerp(f.a[1], f.b[1], e)], hd: lerp(f.a[2], f.b[2], e), toe: 0.9 * sin(PI * q) * (1 - q) - 0.45 * sin(PI * c01((q - 0.6) / 0.4)) }; };
    F.push({ R: out(R), L: out(L) });
  }
  const s = { t0: pt.a, F }; SIMS.set(key, s); return s;
};
const mixFoot = (a: Foot, b: Foot, u: number): Foot => ({ p: mix3(a.p, b.p, u), hd: lerp(a.hd, b.hd, u), toe: lerp(a.toe, b.toe, u) });
const footAt = (s: Sim, t: number) => { const x = clamp((t - s.t0) / DT, 0, s.F.length - 1.001), i = Math.floor(x); return { R: mixFoot(s.F[i].R, s.F[i + 1].R, x - i), L: mixFoot(s.F[i].L, s.F[i + 1].L, x - i) }; };
const hash = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 997; return h; };

// ------------------------------------------------------------ everybody at one moment
export const perform = (t: number): Perf[] => S.people(t).map((w) => {
  const id = w.id, pt = part(id, t), seed = hash(id) % 7, F = footAt(simulate(id, pt, w), t), boat = w.on ? S.boats(t).find((q) => q.id === w.on) : undefined, hi = houseOf(id, t), yaw = !w.on && pt.yaw ? track(pt.yaw, t) : w.yaw;
  const pos = (u: number): [number, number] => (w.on ? [0, 0] : root(id, pt, w.p as V3, clamp(u, pt.a, pt.b - 1e-3))), [x, z] = pos(t), g0 = w.on ? 0 : yaw, p0 = pos(t - 0.05), p1 = pos(t + 0.05), vx = (p1[0] - p0[0]) / 0.1, vz = (p1[1] - p0[1]) / 0.1, sp = Math.hypot(vx, vz), vf = vx * sin(g0) + vz * cos(g0);
  const ahead = (f: Foot) => (f.p[0] - x) * sin(g0) + (f.p[2] - z) * cos(g0), sw = clamp((ahead(F.L) - ahead(F.R)) * 1.25, -0.6, 0.6) * c01(sp * 1.5);
  const ctx = (k: number): Ctx => ({ t, k, sw, sp: c01(sp / 1.5), row: boat ? boat.row : 0, seed, reach: hi >= 0 ? c01((contact(hi, t)[1] - 0.75) / (S.HOUSES[hi].h - 1.35)) : 0 });
  // blend through the beats
  let cur: (St & { mR: Mix; mL: Mix }) | null = null;
  for (const [t0, name, d = 0] of pt.beats) {
    if (t0 > t) break;
    const n = POSE[name](ctx(t - Math.max(t0, pt.a))), k = d ? back((t - t0) / d) : 1, a: (St & { mR: Mix; mL: Mix }) | null = cur;
    if (!a || t - t0 >= d) { cur = { ...n, mR: [[1, n.R]], mL: [[1, n.L]] }; continue; }
    const mx = (p: Mix, h: Hand): Mix => [...p.map(([c, s]): [number, Hand] => [c * (1 - k), s]), [k, h]], m = { ...n, mR: mx(a.mR, n.R), mL: mx(a.mL, n.L) };
    for (const q of NUM) m[q] = lerp(a[q], n[q], k);
    cur = m;
  }
  const q = cur!, breath = sin(t * 2.1 + seed);
  // the head leads: where the person looks
  const LK: Look[] = pt.look ?? [[0, "front"]], cam = S.camera(t).pos, tgt = (l: Look[1]): [number, number] => {
    if (l === "front") return [0, 0];
    const P = l === "cam" ? cam : l === "tool" ? (hi >= 0 ? contact(hi, t) : PINKH) : l, X = w.on ? w.p : [x, 0, z], ex = P[0] - X[0], ez = P[2] - X[2];
    return [clamp(wrap(Math.atan2(ex, ez) - yaw), -1.25, 1.25), clamp(-Math.atan2(P[1] - X[1] - 1.45, Math.hypot(ex, ez)) * 0.6, -0.35, 0.2)]; };
  let hd = tgt(LK[0][1]); for (const [t0, l] of LK.slice(1)) if (t > t0) { const k = sm(t0, t0 + 0.22, t), n = tgt(l); hd = [lerp(hd[0], n[0], k), lerp(hd[1], n[1], k)]; }
  // weight: the hips go over the foot that stands, and the body leans into the start and the stop
  const air = F.R.p[1] > 0.004 ? -1 : F.L.p[1] > 0.004 ? 1 : 0, shift = air * 0.028 * Math.min(1, (F.R.p[1] + F.L.p[1]) * 18), sd = shift + (sp < 0.2 ? 0.022 * sin(t * 1.25 + seed) : 0) - 0.12 * q.side;
  const b0 = pos(t - 0.12), b1 = pos(t + 0.12), af = clamp((((b1[0] - 2 * x + b0[0]) * sin(g0) + (b1[1] - 2 * z + b0[1]) * cos(g0)) / 0.0144), -9, 9);
  const left = w.id.length % 2 === 0, turn = (p: V3): V3 => (w.on ? [p[0] * cos(yaw) + p[2] * sin(yaw), p[1], -p[0] * sin(yaw) + p[2] * cos(yaw)] : p);   // feet in a boat turn with the boat
  const foot = (f: Foot, taps: boolean): Foot => ({ p: turn([f.p[0] - x, f.p[1] + q.hop, f.p[2] - z]), hd: f.hd + (w.on ? yaw : 0), toe: f.toe + (q.hop > 0.02 ? 0.5 * c01(q.hop * 12) : 0) - (taps ? 0.45 * c01(q.tap) : 0) });
  return { id, p: w.on ? (w.p as V3) : [x, w.p[1], z], yaw, act: hi >= 0 ? "roll" : w.act === "roll" ? "idle" : w.act, face: w.face, on: w.on, talk: w.talk, house: hi >= 0 ? hi : undefined, R: q.mR, L: q.mL,
    lean: q.lean + 0.07 * clamp(vf, -1.6, 1.6) + 0.016 * af, side: q.side + 0.4 * shift, hip: turn([-cos(g0) * sd + sin(g0) * q.fwd, q.up + q.hop + 0.006 * breath, sin(g0) * sd + cos(g0) * q.fwd]),
    head: [hd[0] + q.hy, hd[1] + q.hn, q.ht + 0.03 * breath], fR: foot(F.R, !left), fL: foot(F.L, left) };
});
