// HOW MINE SALTING WORKED · Between the Ifs, cartoon-shorts-kit look with the Amber Noir cast. Where and when everything is.
// three.js space, METRES: the tunnel runs from its mouth (z = 0) into the hill along -Z; outside is the desert yard (+Z). Floor y = 0.
// The shop is a separate room at x = 200. Times in seconds on the voice (mine/audio/words.json).
export type V3 = [number, number, number];
export const FPS = 30, WIDTH = 1080, HEIGHT = 1920, T = 77.4, FRAMES = Math.round(T * FPS), D_SCALE = 0.5;
export const c01 = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (a: number, b: number, t: number) => { const u = c01((t - a) / (b - a)); return u * u * (3 - 2 * u); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const mix3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

// ------------------------------------------------------------ the set
export const TUN = { half: 1.75, h: 2.75, end0: -22, end1: -25.1, mouth: 0 };
export const BEAM1 = { z: -0.95, y: 1.74 };            // the low first beam: the top hat hits it
export const SHOP = { x: 200, z: 0 };
export const BLAST = 69.62;                              // the dynamite goes off
export const SHOT_AT = 2.27;                             // the shotgun goes off
/** lanterns in the tunnel: [x, y, z] */
export const LANTERNS: V3[] = [[1.3, 1.95, -3.6], [-1.3, 1.95, -9.6], [1.3, 1.95, -15.6], [-1.25, 1.95, -20.2], [1.2, 1.9, -24.0]];
/** the gold specks the shotgun puts in the end wall: [x, y] on the wall, size */
export const SPECKS: [number, number, number][] = Array.from({ length: 46 }, (_, i) => { const a = i * 2.39996, r = 0.08 + 0.62 * Math.sqrt((i + 0.5) / 46); return [0.15 + r * Math.cos(a) * 1.05, 1.18 + r * Math.sin(a) * 0.72, 0.018 + 0.016 * ((i * 7) % 5) / 4]; });
/** how bright the specks are: they flash in on the shot, then sink into the rock */
export const specks = (t: number) => t < SHOT_AT + 0.08 ? 0 : t < 6.3 ? 1 : t < 8.05 ? 1 - 0.8 * sm(6.5, 7.9, t) : t < 33.15 ? 0.22 : t < BLAST ? 0.42 : 0;

// ------------------------------------------------------------ light: "day" outside, "noon" for the yard, "lamp" inside the tunnel, "shop"
export type Mood = "lamp" | "day" | "gold" | "shop";

// ------------------------------------------------------------ shots: [start, mood, camera keys [t, pos, look, fov]]
type Key = { t: number; pos: V3; look: V3; fov: number };
const K = (t: number, pos: V3, look: V3, fov = 38): Key => ({ t, pos, look, fov });
export type Shot = { a: number; mood: Mood; keys: Key[]; shake?: [number, number]; pull?: number };
/** close-ups of hands and props: the camera stays where it was set */
export const INSERTS = new Set([1, 10, 16, 17, 26]);
// tunnel landmarks used by the cameras
const GUN: V3 = [-0.35, 0, -18.4], BOONE: V3 = [1.05, 0, -17.2];
export const SHOTS: Shot[] = [
  { a: 0, mood: "lamp", keys: [K(0, [0.85, 1.32, -16.65], [-0.45, 1.12, -18.6], 36), K(1.07, [0.65, 1.28, -17.05], [-0.42, 1.1, -18.6], 32)] },                       // s01 he loads the shotgun
  { a: 1.07, mood: "lamp", keys: [K(1.07, [-0.05, 1.62, -17.6], [-0.33, 1.05, -18.12], 30), K(2.15, [-0.1, 1.56, -17.72], [-0.33, 1.05, -18.12], 26)], pull: 2.6 },           // s02 insert: gold into the barrel
  { a: 2.15, mood: "lamp", keys: [K(2.15, [1.35, 1.0, -15.4], [-0.3, 1.15, -20.6], 44), K(4.45, [1.25, 1.05, -16.0], [-0.2, 1.15, -20.8], 40)], shake: [SHOT_AT, 0.5] },  // s03 fires into the wall
  { a: 4.45, mood: "lamp", keys: [K(4.45, [0.35, 1.1, -19.6], [1.05, 1.0, -17.2], 36), K(6.3, [0.38, 1.08, -19.3], [1.05, 1.0, -17.2], 33)], pull: 1.0 },  // s04 buddy watches
  { a: 6.3, mood: "lamp", keys: [K(6.3, [0.25, 1.25, -20.3], [0.15, 1.18, -22], 40), K(8.05, [0.22, 1.22, -20.75], [0.15, 1.18, -22], 36)] },                       // s05 the gold vanishes into the rock
  { a: 8.05, mood: "lamp", keys: [K(8.05, [1.25, 1.12, -15.2], [0.25, 1.0, -17.9], 40), K(11.55, [1.15, 1.1, -15.45], [0.2, 1.0, -17.9], 37)] },                   // s06 "So, we're shooting gold into a gold mine?"
  { a: 11.55, mood: "lamp", keys: [K(11.55, [0.55, 1.35, -16.55], [-0.35, 1.3, -18.35], 30), K(13.75, [0.5, 1.33, -16.75], [-0.35, 1.3, -18.35], 27)] },          // s07 "You see, it's called salting."
  { a: 13.75, mood: "lamp", keys: [K(13.75, [0.9, 1.45, -7.9], [-1.0, 1.05, -11.4], 42), K(17.65, [0.75, 1.35, -8.6], [-1.0, 1.05, -11.3], 37)] },                  // s08 ten years of rock
  { a: 17.65, mood: "day", keys: [K(17.65, [2.3, 1.35, 8.6], [0.9, 1.25, 4.6], 34), K(20.45, [2.1, 1.32, 8.2], [0.9, 1.25, 4.6], 31)] },                             // s09 newspaper: tomorrow
  { a: 20.45, mood: "shop", keys: [K(20.45, [203.2, 1.55, 3.0], [200.0, 1.0, 0.1], 40), K(22.35, [202.9, 1.5, 2.7], [200.0, 1.0, 0.1], 37)], pull: 1.0 },                     // s10 shop: last hundred bucks
  { a: 22.35, mood: "shop", keys: [K(22.35, [199.3, 1.5, 0.95], [200.15, 1.03, 0.4], 34), K(24.25, [199.35, 1.47, 0.9], [200.15, 1.03, 0.4], 30)], pull: 1.0 },  // s11 insert: the bill and the jar of dust
  { a: 24.25, mood: "gold", keys: [K(24.25, [8.5, 0.75, 17.5], [14, 1.2, 18], 40), K(25.8, [8.0, 0.8, 16.5], [7.5, 1.1, 10.5], 40), K(27.55, [7.6, 0.85, 15.6], [4.6, 1.15, 8.6], 38)] },  // s12 the white car rolls up
  { a: 27.55, mood: "gold", keys: [K(27.55, [0.6, 1.3, -3.4], [0.0, 1.55, -0.4], 42), K(29.65, [0.55, 1.28, -3.3], [0.0, 1.6, -0.6], 40)], pull: 1.0 },  // s13 bangs his head on the first beam
  { a: 29.65, mood: "gold", keys: [K(29.65, [1.7, 1.38, 4.6], [0.55, 1.28, 2.0], 34), K(33.15, [1.6, 1.36, 4.2], [0.55, 1.28, 2.0], 31)] },                        // s14 the expert
  { a: 33.15, mood: "lamp", keys: [K(33.15, [1.45, 1.25, -19.0], [-0.1, 1.15, -21.9], 44), K(35.0, [1.35, 1.22, -19.4], [-0.1, 1.15, -21.9], 41)] },               // s15 he smashes the wall
  { a: 35.0, mood: "lamp", keys: [K(35.0, [0.95, 1.4, -19.2], [0.15, 1.0, -20.7], 34), K(36.5, [0.9, 1.35, -19.4], [0.15, 1.0, -20.7], 31)] },                     // s16 swirls it in a pan
  { a: 36.5, mood: "lamp", keys: [K(36.5, [0.48, 1.52, -20.3], [0.2, 1.0, -20.95], 40), K(39.0, [0.45, 1.48, -20.35], [0.2, 0.98, -20.95], 36)], pull: 1.0 },  // s17 insert: flakes spin to the bottom
  { a: 39.0, mood: "lamp", keys: [K(39.0, [0.02, 1.36, -20.1], [0.16, 1.24, -20.75], 30), K(42.6, [0.04, 1.34, -20.2], [0.16, 1.24, -20.75], 26)] },               // s18 insert: under the magnifying glass
  { a: 42.6, mood: "lamp", keys: [K(42.6, [0.45, 1.4, -18.3], [0.05, 1.25, -20.6], 36), K(45.15, [0.4, 1.38, -18.55], [0.05, 1.25, -20.6], 33)] },                 // s19 somebody shot this gold
  { a: 45.15, mood: "lamp", keys: [K(45.15, [-0.2, 0.85, -17.3], [0.75, 1.35, -19.3], 38), K(47.2, [-0.25, 0.85, -17.5], [0.75, 1.4, -19.3], 35)] },               // s20 the rich guy laughs
  { a: 47.2, mood: "lamp", keys: [K(47.2, [-0.6, 1.3, -16.8], [0.5, 1.25, -19.6], 38), K(51.2, [-0.5, 1.28, -17.2], [0.5, 1.25, -19.6], 35)] },                    // s21 "Why would anyone…"
  { a: 51.2, mood: "lamp", keys: [K(51.2, [0.9, 1.3, -17.0], [-0.65, 1.2, -19.4], 38), K(54.55, [0.85, 1.28, -17.3], [-0.65, 1.2, -19.4], 35)] },                  // s22 "Completely insane."
  { a: 54.55, mood: "lamp", keys: [K(54.55, [1.5, 1.25, -17.9], [-0.1, 1.05, -19.6], 38), K(56.3, [1.4, 1.22, -18.1], [-0.1, 1.05, -19.6], 35)] },                 // s23 he pays up
  { a: 56.3, mood: "gold", keys: [K(56.3, [5.5, 1.1, 12.5], [0.5, 1.3, 1.0], 44), K(58.45, [5.2, 1.12, 12.0], [1.5, 1.2, 5.0], 44)] },                             // s24 those two bolt with the money
  { a: 58.45, mood: "lamp", keys: [K(58.45, [0.3, 1.45, -3.2], [-0.25, 1.35, -5.5], 34), K(62.25, [0.25, 1.42, -3.5], [-0.25, 1.35, -5.5], 30)] },                 // s25 the dynamite out of the suit
  { a: 62.25, mood: "lamp", keys: [K(62.25, [-0.85, 1.4, -3.9], [-0.2, 1.4, -5.6], 30), K(64.3, [-0.8, 1.42, -4.0], [-0.2, 1.42, -5.6], 27)] },                    // s26 never mined a day in his life
  { a: 64.3, mood: "lamp", keys: [K(64.3, [-0.05, 1.42, -4.85], [-0.05, 1.3, -5.42], 30), K(65.7, [-0.04, 1.42, -4.9], [-0.05, 1.3, -5.42], 27)], pull: 3.0 },               // s27 insert: he lights it
  { a: 65.7, mood: "lamp", keys: [K(65.7, [-1.0, 1.45, -3.3], [0.2, 0.6, -12], 44), K(68.3, [-0.95, 1.42, -3.5], [0.1, 0.4, -14], 42)], pull: 1.0 },  // s28 down the tunnel like a firecracker
  { a: 68.3, mood: "gold", keys: [K(68.3, [2.8, 1.2, 7.5], [0.2, 1.3, 0.5], 42), K(69.55, [2.7, 1.2, 7.3], [0.4, 1.25, 1.5], 42)] },                                // s29 and runs
  { a: 69.55, mood: "gold", keys: [K(69.55, [6.5, 2.0, 15.5], [0, 2.2, 0], 46), K(71.0, [6.3, 2.0, 15.0], [0, 2.0, 0], 46)], shake: [BLAST, 0.9], pull: 1.35 },               // s30 BOOM, the dust
  { a: 71.0, mood: "lamp", keys: [K(71.0, [1.0, 1.3, -22.3], [-0.1, 1.2, -25.0], 40), K(74.0, [0.95, 1.3, -22.7], [-0.1, 1.2, -25.0], 36)] },                       // s31 a vein of real gold
  { a: 74.0, mood: "lamp", keys: [K(74.0, [0.9, 0.45, -20.6], [-0.2, 0.1, -22.2], 40), K(75.6, [1.0, 1.0, -20.2], [-0.2, 0.4, -23.2], 44), K(77.4, [1.0, 1.75, -19.4], [-0.1, 0.8, -24.0], 46)] },  // s32 ten feet past where he gave up
];
export const shotAt = (t: number) => { let i = 0; while (i + 1 < SHOTS.length && SHOTS[i + 1].a <= t + 1e-6) i++; return i; };
/** extra angles inside the longer shots (about 50 shots in all): "on" follows a person (off = [side, up, forward] in their own frame,
 *  look = the height looked at), or fixed pos/look. The acting never changes: only the camera cuts. */
export type Sub = { a: number; b: number; on?: string; off?: V3; look?: number; pos?: V3; at?: V3; fov: number };
export const SUBS: Sub[] = [
  { a: 0.55, b: 1.07, on: "miner", off: [0.45, 1.45, 1.35], look: 1.3, fov: 34 },
  { a: 3.3, b: 4.45, on: "miner", off: [-0.85, 1.38, 1.05], look: 1.25, fov: 38 },
  { a: 5.4, b: 6.3, on: "boone", off: [0.25, 1.0, 1.15], look: 0.9, fov: 32 },
  { a: 9.8, b: 11.55, on: "boone", off: [0.3, 1.0, 1.25], look: 0.92, fov: 32 },
  { a: 15.8, b: 17.65, pos: [-0.5, 1.32, -8.95], at: [-1.32, 1.22, -9.5], fov: 40 },
  { a: 19.0, b: 20.45, on: "miner", off: [0.35, 1.45, 1.4], look: 1.35, fov: 34 },
  { a: 21.4, b: 22.35, on: "clem", off: [0.3, 1.45, 1.3], look: 1.35, fov: 32 },
  { a: 26.0, b: 27.55, on: "whit", off: [1.0, 1.65, 1.2], look: 1.0, fov: 34 },
  { a: 31.2, b: 33.15, on: "prof", off: [0.3, 1.45, 1.3], look: 1.38, fov: 30 },
  { a: 41.5, b: 42.6, on: "prof", off: [0.25, 1.45, 1.15], look: 1.38, fov: 30 },
  { a: 44.0, b: 45.15, on: "miner", off: [0.3, 1.45, 1.2], look: 1.35, fov: 32 },
  { a: 49.9, b: 51.2, on: "whit", off: [0.3, 1.45, 1.3], look: 1.4, fov: 32 },
  { a: 53.0, b: 54.55, on: "boone", off: [-0.3, 1.4, 1.25], look: 1.3, fov: 32 },
  { a: 55.5, b: 56.3, on: "whit", off: [-0.6, 1.3, 1.3], look: 1.15, fov: 36 },
  { a: 60.3, b: 62.25, on: "whit", off: [-0.3, 1.45, 1.15], look: 1.38, fov: 30 },
  { a: 67.2, b: 68.3, on: "whit", off: [0.5, 1.5, 1.3], look: 1.35, fov: 34 },
  { a: 72.6, b: 74.0, pos: [1.0, 1.4, -21.0], at: [0.1, 1.2, -25.0], fov: 36 },
];
export const subAt = (t: number) => SUBS.find((u) => u.a <= t + 1e-6 && t < u.b - 1e-6);
export const CUTS = [...SHOTS.map((s) => s.a), ...SUBS.flatMap((u) => [u.a, u.b])].sort((a, b) => a - b);
/** the camera for an extra angle: who = where that person stands and faces */
export const subCamera = (u: Sub, t: number, who?: { p: V3; yaw: number }): { pos: V3; look: V3; fov: number } | null => {
  const k = c01((t - u.a) / (u.b - u.a)), drift = 0.06 * (k - 0.5);
  if (u.pos && u.at) return { pos: [u.pos[0], u.pos[1], u.pos[2] + drift], look: u.at, fov: u.fov - 2 * k };
  if (!who || !u.off) return null;
  const f = [Math.sin(who.yaw), Math.cos(who.yaw)], r = [-Math.cos(who.yaw), Math.sin(who.yaw)], o: V3 = [u.off[0] * 2.3, u.off[1], u.off[2] * 2.3];
  let pos: V3 = [who.p[0] + r[0] * o[0] + f[0] * (o[2] - drift), who.p[1] + o[1], who.p[2] + r[1] * o[0] + f[1] * (o[2] - drift)];
  if (pos[2] < 0.6 && pos[0] < 150) pos = [Math.max(-1.05, Math.min(1.05, pos[0])), Math.max(0.35, Math.min(2.15, pos[1])), Math.max(-24.7, pos[2])];
  return { pos, look: [who.p[0], who.p[1] + (u.look ?? 1.3) - 0.08, who.p[2]], fov: u.fov + 4 - 2 * k };
};
export const camera = (t: number): { pos: V3; look: V3; fov: number } => {
  const s = SHOTS[shotAt(t)], k = s.keys; let i = 0; while (i + 2 < k.length && k[i + 1].t <= t) i++;
  const a = k[i], b = k[i + 1], u = c01((t - a.t) / (b.t - a.t)), e = u * u * (3 - 2 * u), w = k.length > 2 ? e : 0.5 * u + 0.5 * e;   // two keys: a slow steady drift
  let pos = mix3(a.pos, b.pos, w), look = mix3(a.look, b.look, w);
  // every key was set 1.9x too close: pull back along the line of sight (inserts stay close); inside the tunnel the camera keeps clear of the walls and the timber
  const pull = s.pull ?? (INSERTS.has(SHOTS.indexOf(s)) ? 1.0 : 1.9); pos = [look[0] + (pos[0] - look[0]) * pull, look[1] + (pos[1] - look[1]) * pull, look[2] + (pos[2] - look[2]) * pull];
  if (pos[2] < 0.6 && pos[0] < 150) pos = [Math.max(-1.05, Math.min(1.05, pos[0])), Math.max(0.35, Math.min(2.15, pos[1])), pos[2]];
  if (s.shake) { const d = t - s.shake[0]; if (d > 0) { const f = s.shake[1] * Math.exp(-d * 6) * 0.06; pos = [pos[0] + f * Math.sin(d * 71), pos[1] + f * Math.sin(d * 53 + 1), pos[2]]; look = [look[0] + f * Math.sin(d * 61 + 2), look[1] + f * Math.cos(d * 47), look[2]]; } }
  return { pos, look, fov: lerp(a.fov, b.fov, w) };
};
export const mood = (t: number) => SHOTS[shotAt(t)].mood;

// ------------------------------------------------------------ the white car: path on the road [t, x, z], it stops at the yard
export const CAR_PATH: [number, number, number][] = [[24.25, 26, 30], [25.3, 15.5, 19.5], [26.2, 8.6, 12.2], [26.9, 5.6, 9.6]];
export const car = (t: number): { p: [number, number]; yaw: number; speed: number } => {
  const P = CAR_PATH; if (t <= P[0][0]) return { p: [P[0][1], P[0][2]], yaw: Math.atan2(P[1][1] - P[0][1], P[1][2] - P[0][2]), speed: 0 };
  const at = (u: number): [number, number] => { let i = 0; while (i + 2 < P.length && P[i + 1][0] <= u) i++; const a = P[i], b = P[i + 1], k = c01((u - a[0]) / (b[0] - a[0])), e = i === P.length - 2 ? 1 - (1 - k) * (1 - k) : k; return [lerp(a[1], b[1], e), lerp(a[2], b[2], e)]; };
  const p = at(t), q = at(Math.min(t + 0.05, P[P.length - 1][0])), r = at(Math.max(P[0][0], t - 0.05)), dx = q[0] - r[0], dz = q[1] - r[1], sp = Math.hypot(dx, dz) / 0.1;
  const end = P[P.length - 1], prev = P[P.length - 2];
  return { p, yaw: sp > 0.05 ? Math.atan2(dx, dz) : Math.atan2(end[1] - prev[1], end[2] - prev[2]), speed: sp };
};
export const CAR_SHOW = (t: number) => t >= 24.25 && t < 27.55;
