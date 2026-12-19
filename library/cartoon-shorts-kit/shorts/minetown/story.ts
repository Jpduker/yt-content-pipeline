// HOW MINE SALTING WORKED, told in the WORLD OF THE HARBOUR FILMS (milestone 2026-12-18): the same colourful town, sea, sky, light and
// lens, with a gold mine in the cliff at the east end of the quay. Shared by the three pipelines (cartoon-shorts-kit, BTI cast, our storykit).
// METRES. The mine portal is the origin: the tunnel runs into the cliff along -Z, the cliff face is z = 0 (east of x = -6), the town's house
// fronts are on z = 0 too (west of x = -8), the quay edge is z = 5 and the sea is beyond. Quay top y = 0, water y = -1. Seconds on the voice.
export type V3 = [number, number, number];
export const FPS = 30, WIDTH = 1080, HEIGHT = 1920, T = 77.4, FRAMES = Math.round(T * FPS), D_SCALE = 0.5, LIFT = 1.0;
export const c01 = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (a: number, b: number, t: number) => { const u = c01((t - a) / (b - a)); return u * u * (3 - 2 * u); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const mix3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

// ------------------------------------------------------------ the set
/** the harbour town (town.ts numbers) is moved by this much: its quay edge lands on z = 5, its east end next to the cliff */
export const TOWN_AT: V3 = [-38, 0, 5];
export const QUAY = 5, WATER = -1, CLIFF_X0 = -6;
export const TUN = { half: 2.9, h: 3.4, end0: -9, end1: -12.1, mouth: 0 };
export const BEAM1 = { z: -0.7, y: 1.74 };                // the low first beam inside the mouth: the top hat hits it
export const SHOP = { x: 13.5 + TOWN_AT[0], z: 0 };     // the assay office (the old paint shop of the harbour film)
export const COUNTER = { x: SHOP.x + 2.0, z: 1.3, y: 0.95 };    // a small table outside, in front of its right window
export const JETTY = { x: 34 + TOWN_AT[0], z0: 5, z1: 10.6, w: 1.7, y: -0.2 };
export const BLAST = 69.62;                              // the dynamite goes off
export const SHOT_AT = 2.27;                             // the shotgun goes off
/** lanterns in the tunnel: [x, y, z] */
export const LANTERNS: V3[] = [[2.4, 2.45, -2.6], [-2.4, 2.45, -5.0], [2.4, 2.45, -7.4], [-2.2, 2.4, -10.8]];
/** where the miner stands to fire, where his partner sits (on a crate) */
export const MPOS: [number, number] = [-0.35, -5.4], BPOS: [number, number] = [1.2, -4.0];
/** shot 0: he faces the camera (deeper in the cut) a little turned; the gun he loads is 0.28 m in front of him */
export const MYAW0 = Math.atan2(-0.95 - MPOS[0], -7.4 - MPOS[1]) + 0.35;
export const GUN0: V3 = [MPOS[0] + 0.28 * Math.sin(MYAW0), 1.05, MPOS[1] + 0.28 * Math.cos(MYAW0)];
/** the gold specks the shotgun puts in the end wall: [x, y] on the wall, size */
export const SPECKS: [number, number, number][] = Array.from({ length: 46 }, (_, i) => { const a = i * 2.39996, r = 0.08 + 0.62 * Math.sqrt((i + 0.5) / 46); return [0.15 + r * Math.cos(a) * 1.05, 1.18 + r * Math.sin(a) * 0.72, 0.018 + 0.016 * ((i * 7) % 5) / 4]; });
export const specks = (t: number) => t < SHOT_AT + 0.08 ? 0 : t < 6.3 ? 1 : t < 8.05 ? 1 - 0.8 * sm(6.5, 7.9, t) : t < 33.15 ? 0.22 : t < BLAST ? 0.42 : 0;

// ------------------------------------------------------------ light: the harbour film's own presets (lights.ts), never new ones
export type Mood = "bright" | "dusk" | "gold";

// ------------------------------------------------------------ the buyer's white boat: rowed in from the sea to the mine jetty
export const BOAT = { L: 5.6, B: 1.35, deck: 0.42, stand: [0, 1.75] as [number, number] };
export type Boat = { id: string; p: [number, number]; yaw: number; row: number; color: string; show: boolean };
const BOAT_PATH: [number, number, number][] = [[24.25, 4.5, 34], [25.4, 1.2, 22], [26.4, -2.0, 13.4], [27.3, -2.55, 9.6]];
export const boats = (t: number): Boat[] => {
  const P = BOAT_PATH, at = (u: number): [number, number] => { if (u <= P[0][0]) return [P[0][1], P[0][2]]; let i = 0; while (i + 2 < P.length && P[i + 1][0] <= u) i++; const a = P[i], b = P[i + 1], k = c01((u - a[0]) / (b[0] - a[0])), e = i === P.length - 2 ? 1 - (1 - k) * (1 - k) : k; return [lerp(a[1], b[1], e), lerp(a[2], b[2], e)]; };
  const p = at(t), q = at(t + 0.05), r = at(t - 0.05), moving = Math.hypot(q[0] - r[0], q[1] - r[1]) > 0.004, end = P[P.length - 1], pr = P[P.length - 2];
  const yaw = moving ? Math.atan2(r[0] - q[0], r[1] - q[1]) : Math.atan2(pr[1] - end[1], pr[2] - end[2]);
  return [
    { id: "white", p, yaw, row: t < 27.3 ? t * 0.62 : 0, color: "#f4f1ea", show: t >= 24.25 },
    { id: "moor1", p: [-12.6, 7.2], yaw: Math.PI / 2 + 0.05, row: 0, color: "#5c7a4a", show: true },
    { id: "moor2", p: [-19.8, 6.6], yaw: Math.PI / 2 - 0.08, row: 0, color: "#8a5a3c", show: true },
  ];
};
/** the oar (he stands at the stern, faces the bow and pushes one oar on the right side). Boat space [x, y above the water, z] */
export const oar = (row: number, resting = false) => {
  const a = 2 * Math.PI * row, push = resting ? 0 : Math.cos(a), lift = resting ? 0 : Math.max(0, -Math.sin(a));
  const grip: V3 = [0.17, 1.62 - 0.1 * lift, 1.22 - 0.2 * push], pin: V3 = [0.74, 0.86, 1.02];
  const blade: V3 = [1.72, lerp(-0.28, 0.14, lift), 1.6 + 0.95 * push]; return { grip, pin, blade };
};

// ------------------------------------------------------------ shots: the harbour film's lens. People are seen whole or to the knee with the
// world around them; close-ups never tighter than 38 degrees. Inside the tunnel the acting and the cameras of the first cut are kept, moved
// with the tunnel (13 m shorter, so daylight from the mouth reaches every shot) and opened up; outside is all new, in the town.
type Key = { t: number; pos: V3; look: V3; fov: number };
const K = (t: number, pos: V3, look: V3, fov = 44): Key => ({ t, pos, look, fov });
export type Shot = { a: number; mood: Mood; keys: Key[]; shake?: [number, number]; insert?: boolean };
/** the inside shots of the first cut: their tunnel was 13 m deeper (dz), their keys were pulled back along the line of sight (pull) */
const IN = (keys: [number, V3, V3, number][], pull = 1.6, dz = 13, dfov = 8): Key[] => keys.map(([t, p, l, f]) => {
  const look: V3 = [l[0], l[1], l[2] + dz], pos: V3 = [look[0] + (p[0] - l[0]) * pull, look[1] + (p[1] - l[1]) * pull, p[2] + dz + (p[2] - l[2]) * (pull - 1)];
  return K(t, pos, look, f + dfov); });
export const SHOTS: Shot[] = [
  { a: 0, mood: "bright", keys: [K(0, [-0.95, 1.38, -7.4], [-0.3, 1.18, -5.3], 40), K(1.07, [-0.85, 1.36, -7.2], [-0.3, 1.16, -5.3], 38)] },                        // he loads the shotgun (the mouth and the sea behind him)
  { a: 1.07, mood: "bright", keys: [K(1.07, [0.75, 1.4, -8.1], [-0.35, 1.0, -5.4], 42), K(2.15, [0.7, 1.38, -7.95], [-0.35, 1.0, -5.4], 40)] },  // gold into the barrel
  { a: 2.15, mood: "bright", keys: [K(2.15, [-1.7, 1.25, -2.2], [0.0, 1.15, -7.6], 42), K(4.45, [-1.6, 1.25, -2.5], [0.05, 1.15, -7.7], 40)], shake: [SHOT_AT, 0.5] },  // fires into the wall
  { a: 4.45, mood: "bright", keys: IN([[4.45, [0.35, 1.1, -19.6], [1.05, 1.0, -17.2], 36], [6.3, [0.38, 1.08, -19.3], [1.05, 1.0, -17.2], 34]], 1.3) },               // his partner watches (the bright mouth behind him)
  { a: 6.3, mood: "bright", keys: [K(6.3, [0.9, 1.0, -5.5], [0.1, 0.55, -9.0], 46), K(8.05, [0.85, 0.98, -5.75], [0.1, 0.55, -9.0], 44)] },             // the gold sinks into the rock
  { a: 8.05, mood: "bright", keys: [K(8.05, [0.85, 1.25, -7.5], [1.15, 1.0, -4.0], 44), K(11.55, [0.85, 1.24, -7.25], [1.15, 1.0, -4.0], 42)] },                 // (a line of the voice)
  { a: 11.55, mood: "bright", keys: [K(11.55, [-0.8, 1.4, -7.7], [-0.35, 1.3, -5.4], 42), K(13.75, [-0.75, 1.38, -7.5], [-0.35, 1.3, -5.4], 40)] },             // (a line of the voice)
  { a: 13.75, mood: "bright", keys: [K(13.75, [-5.5, 7.5, 36], [-4.6, 3.4, 0], 46), K(15.8, [-5.2, 6.8, 32.5], [-4.2, 3.0, 0], 46)] },                           // WIDE: the town, the sea, the cliff; he digs by the mine
  { a: 17.65, mood: "bright", keys: [K(17.65, [1.05, 1.42, -1.5], [1.45, 1.2, 2.0], 46), K(20.45, [1.1, 1.4, -1.2], [1.45, 1.2, 2.0], 44)] },                  // the newspaper: a millionaire comes tomorrow
  { a: 20.45, mood: "dusk", keys: [K(20.45, [COUNTER.x + 3.4, 1.9, COUNTER.z + 4.6], [COUNTER.x - 0.6, 1.3, COUNTER.z - 0.3], 46), K(22.35, [COUNTER.x + 3.0, 1.85, COUNTER.z + 4.2], [COUNTER.x - 0.5, 1.25, COUNTER.z - 0.2], 44)] },  // evening at the assay office
  { a: 22.35, mood: "dusk", insert: true, keys: [K(22.35, [COUNTER.x + 0.95, 1.25, COUNTER.z + 0.55], [COUNTER.x - 0.1, 0.98, COUNTER.z], 38), K(24.25, [COUNTER.x + 0.9, 1.24, COUNTER.z + 0.52], [COUNTER.x - 0.1, 0.98, COUNTER.z], 36)] },  // insert: the last hundred dollars
  { a: 24.25, mood: "gold", keys: [K(24.25, [3.6, 2.2, 6.6], [4.4, 0.5, 33], 30), K(25.0, [3.5, 2.17, 6.5], [2.35, 0.5, 26.2], 33), K(25.8, [3.3, 2.12, 6.35], [0.1, 0.5, 19.2], 37), K(26.6, [3.1, 2.06, 6.2], [-2.1, 0.5, 12.4], 42), K(27.55, [2.9, 2.0, 6.1], [-2.6, 0.6, 10.0], 46)] },  // next morning: the white boat (the lens follows it in)
  { a: 27.55, mood: "gold", keys: [K(27.55, [3.6, 1.6, 4.4], [-0.1, 1.35, 0.2], 44), K(29.65, [3.4, 1.58, 4.2], [0.0, 1.4, 0.0], 42)] },                             // he bangs his head on the first beam
  { a: 29.65, mood: "gold", keys: [K(29.65, [0.55, 1.4, -1.6], [-0.35, 1.25, 2.1], 46), K(33.15, [0.5, 1.38, -1.35], [-0.35, 1.25, 2.1], 44)] },                 // and he brought an expert (from inside the mouth: the quay and the sea behind them)
  { a: 33.15, mood: "gold", keys: [K(33.15, [1.2, 1.3, -5.3], [0.0, 1.1, -8.7], 44), K(35.0, [1.15, 1.28, -5.5], [0.0, 1.1, -8.7], 41)] },         // he chips the wall
  { a: 35.0, mood: "gold", keys: IN([[35.0, [0.95, 1.4, -19.2], [0.15, 1.0, -20.7], 34], [36.5, [0.9, 1.35, -19.4], [0.15, 1.0, -20.7], 32]], 1.5) },               // swirls it in a pan
  { a: 36.5, mood: "gold", insert: true, keys: [K(36.5, [0.55, 1.5, -6.3], [0.2, 1.2, -7.9], 40), K(39.0, [0.52, 1.48, -6.4], [0.2, 1.18, -7.9], 38)] },  // the pan: gold sinks to the bottom
  { a: 39.0, mood: "gold", insert: true, keys: [K(39.0, [0.3, 1.45, -6.9], [0.16, 1.3, -8.0], 40), K(42.6, [0.3, 1.44, -7.0], [0.16, 1.3, -8.0], 38)] },  // the magnifying glass
  { a: 42.6, mood: "gold", keys: [K(42.6, [0.05, 1.36, -7.6], [-0.45, 1.22, -4.7], 42), K(45.15, [0.02, 1.34, -7.35], [-0.45, 1.22, -4.7], 40)] },             // (a line of the voice)
  { a: 45.15, mood: "gold", keys: [K(45.15, [-0.15, 0.95, -6.3], [0.45, 1.5, -3.4], 42), K(47.2, [-0.2, 0.95, -6.15], [0.45, 1.55, -3.4], 40)] },            // the buyer laughs
  { a: 47.2, mood: "gold", keys: [K(47.2, [-0.95, 1.35, -7.1], [0.15, 1.28, -3.8], 44), K(51.2, [-0.9, 1.33, -6.85], [0.15, 1.28, -3.8], 42)] },              // (a line of the voice)
  { a: 51.2, mood: "gold", keys: [K(51.2, [0.55, 1.32, -6.9], [-1.0, 1.2, -3.6], 42), K(54.55, [0.5, 1.3, -6.6], [-1.0, 1.2, -3.6], 40)] },                // (a line of the voice)
  { a: 54.55, mood: "gold", keys: [K(54.55, [-1.6, 1.3, -6.4], [-0.3, 1.1, -3.7], 46), K(56.3, [-1.55, 1.28, -6.2], [-0.3, 1.1, -3.7], 44)] },            // he pays in full
  { a: 56.3, mood: "gold", keys: [K(56.3, [6.2, 2.4, 9.4], [-1.0, 1.2, 2.0], 46), K(58.45, [5.6, 2.3, 9.0], [-6.5, 1.2, 2.6], 46)] },                                 // WIDE: those two run off with the cash, along the quay
  { a: 58.45, mood: "gold", keys: [K(58.45, [0.3, 1.45, -5.4], [-0.25, 1.35, -2.6], 40), K(62.25, [0.25, 1.43, -5.15], [-0.25, 1.35, -2.6], 38)] },          // he stays: dynamite from his jacket
  { a: 62.25, mood: "gold", keys: [K(62.25, [-0.75, 1.42, -4.9], [-0.25, 1.4, -2.6], 36), K(64.3, [-0.7, 1.42, -4.75], [-0.25, 1.42, -2.6], 34)] },         // never mined anything
  { a: 64.3, mood: "gold", insert: true, keys: [K(64.3, [0.85, 1.3, -5.7], [-0.05, 1.3, -3.0], 40), K(65.7, [0.8, 1.3, -5.55], [-0.05, 1.3, -3.0], 38)] },  // he lights the fuse
  { a: 65.7, mood: "gold", keys: [K(65.7, [0.6, 1.6, 1.4], [-0.3, 0.8, -6.5], 46), K(68.3, [0.58, 1.55, 1.2], [-0.3, 0.6, -8.0], 44)] },                             // throws it down the cut
  { a: 68.3, mood: "gold", keys: [K(68.3, [3.6, 1.35, 5.6], [0.3, 1.25, 0.6], 46), K(69.55, [3.5, 1.35, 5.5], [1.2, 1.2, 2.4], 46)] },                               // and runs
  { a: 69.55, mood: "gold", keys: [K(69.55, [-3.5, 6.0, 30], [-2.4, 2.8, 0], 46), K(71.0, [-3.4, 5.8, 29], [-2.3, 2.6, 0], 46)], shake: [BLAST, 0.9] },              // WIDE: the blast out of the mine
  { a: 71.0, mood: "gold", keys: IN([[71.0, [1.0, 1.3, -22.3], [-0.1, 1.2, -25.0], 40], [74.0, [0.95, 1.3, -22.7], [-0.1, 1.2, -25.0], 36]], 1.3) },              // the dust settles: a vein of gold
  { a: 74.0, mood: "gold", keys: IN([[74.0, [0.9, 0.45, -20.6], [-0.2, 0.1, -22.2], 40], [75.6, [1.0, 1.0, -20.2], [-0.2, 0.4, -23.2], 44], [77.4, [1.0, 1.75, -19.4], [-0.1, 0.8, -24.0], 46]], 1.2) },  // ten feet past where the last guy quit
];
export const shotAt = (t: number) => { let i = 0; while (i + 1 < SHOTS.length && SHOTS[i + 1].a <= t + 1e-6) i++; return i; };
/** extra angles inside a shot: a close-up of one person (on = who, off = [side, up, forward] from them) or a fixed camera */
export type Sub = { a: number; b: number; on?: string; off?: V3; look?: number; fov: number; pos?: V3; at?: V3 };
export const SUBS: Sub[] = [
  { a: 0.55, b: 1.07, on: "miner", off: [0.45, 1.45, 1.35], look: 1.3, fov: 34 },
  { a: 3.3, b: 4.45, on: "miner", off: [0.55, 1.38, 1.1], look: 1.25, fov: 38 },
  { a: 5.4, b: 6.3, on: "boone", off: [0.25, 1.0, 1.15], look: 0.9, fov: 32 },
  { a: 9.8, b: 11.55, on: "boone", off: [0.3, 1.0, 1.25], look: 0.92, fov: 32 },
  { a: 15.8, b: 17.65, pos: [1.6, 1.45, 2.6], at: [2.6, 1.25, 0.4], fov: 40 },            // ten years of tally marks on the portal post
  { a: 19.0, b: 20.45, on: "miner", off: [0.35, 1.45, 1.4], look: 1.35, fov: 34 },
  { a: 21.4, b: 22.35, on: "clem", off: [0.8, 1.45, 1.3], look: 1.35, fov: 32 },
  { a: 26.0, b: 27.55, on: "whit", off: [-0.5, 1.2, 1.3], look: 0.85, fov: 34 },
  { a: 31.2, b: 33.15, on: "prof", off: [0.3, 1.45, 1.3], look: 1.38, fov: 30 },
  { a: 41.5, b: 42.6, on: "prof", off: [0.25, 1.45, 1.15], look: 1.38, fov: 30 },
  { a: 44.0, b: 45.15, on: "miner", off: [-0.6, 1.45, 1.2], look: 1.35, fov: 32 },
  { a: 49.9, b: 51.2, on: "whit", off: [0.3, 1.45, 1.3], look: 1.4, fov: 32 },
  { a: 53.0, b: 54.55, on: "boone", off: [-0.3, 1.4, 1.25], look: 1.3, fov: 32 },
  { a: 55.5, b: 56.3, on: "whit", off: [-0.6, 1.3, 1.3], look: 1.15, fov: 36 },
  { a: 60.3, b: 62.25, on: "whit", off: [-0.3, 1.45, 1.15], look: 1.38, fov: 30 },
  { a: 67.2, b: 68.3, on: "whit", off: [0.5, 1.5, 1.3], look: 1.35, fov: 34 },
  { a: 72.6, b: 74.0, pos: [1.0, 1.4, -8.0], at: [0.1, 1.2, -12.0], fov: 40 },
];
export const subAt = (t: number): Sub | null => SUBS.find((u) => t >= u.a - 1e-6 && t < u.b - 1e-6) ?? null;
export const CUTS = [...new Set([...SHOTS.map((s) => s.a), ...SUBS.flatMap((u) => [u.a, u.b])])].sort((a, b) => a - b);
/** inside the tunnel the lens keeps clear of the rock and the timber */
const keepIn = (p: V3): V3 => (p[2] < -0.1 && Math.abs(p[0]) < TUN.half + 1 ? [Math.max(-TUN.half + 0.5, Math.min(TUN.half - 0.5, p[0])), Math.max(0.35, Math.min(TUN.h - 0.55, p[1])), Math.max(TUN.end1 + 0.4, p[2])] : p);
export const subCamera = (u: Sub, t: number, who?: { p: V3; yaw: number }): { pos: V3; look: V3; fov: number } | null => {
  const k = c01((t - u.a) / (u.b - u.a)), drift = 0.06 * (k - 0.5);
  if (u.pos && u.at) return { pos: [u.pos[0], u.pos[1], u.pos[2] + drift], look: u.at, fov: u.fov - 2 * k };
  if (!who || !u.off) return null;
  const f = [Math.sin(who.yaw), Math.cos(who.yaw)], r = [-Math.cos(who.yaw), Math.sin(who.yaw)], o: V3 = [u.off[0] * 2.3, u.off[1], u.off[2] * 2.3];
  const pos: V3 = keepIn([who.p[0] + r[0] * o[0] + f[0] * (o[2] - drift), who.p[1] + o[1], who.p[2] + r[1] * o[0] + f[1] * (o[2] - drift)]);
  return { pos, look: [who.p[0], who.p[1] + (u.look ?? 1.3) - 0.08, who.p[2]], fov: u.fov + 8 - 2 * k };
};
export const camera = (t: number): { pos: V3; look: V3; fov: number } => {
  const s = SHOTS[shotAt(t)], k = s.keys; let i = 0; while (i + 2 < k.length && k[i + 1].t <= t) i++;
  const a = k[i], b = k[i + 1], u = c01((t - a.t) / (b.t - a.t)), e = u * u * (3 - 2 * u), w = k.length > 2 ? e : 0.5 * u + 0.5 * e;   // two keys: a slow steady drift
  let pos = keepIn(mix3(a.pos, b.pos, w)), look = mix3(a.look, b.look, w);
  if (s.shake) { const d = t - s.shake[0]; if (d > 0) { const f = s.shake[1] * Math.exp(-d * 6) * 0.06; pos = [pos[0] + f * Math.sin(d * 71), pos[1] + f * Math.sin(d * 53 + 1), pos[2]]; look = [look[0] + f * Math.sin(d * 61 + 2), look[1] + f * Math.cos(d * 47), look[2]]; } }
  return { pos, look, fov: lerp(a.fov, b.fov, w) };
};
export const mood = (t: number): Mood => SHOTS[shotAt(t)].mood;
