// HOW MINE SALTING WORKED, recreated shot by shot from the reference (studied with rea-video: 36 shots, see SHOTLIST.md).
// The reference's own sets: a warm lamp-lit timber tunnel (rock walls, candles on sconces, hanging red lanterns, a plank-lined bay),
// the sunny ore yard under the cliff with a western town at its foot, the assay office, a pine-forest mountain road, the SURE THING MINE
// entrance and the gold vein. METRES. The tunnel runs from its mouth (z = 0) into the cliff along -Z; outside is the yard (+Z).
// The assay office is a room at x = 200, the mountain road is at x = -200, the close-up of the gravel is a card at x = 400.
// Times in seconds on the voice (mine/audio/words.json); every shot starts on the word the reference cuts on.
export type V3 = [number, number, number];
export const FPS = 30, WIDTH = 1080, HEIGHT = 1920, T = 77.4, FRAMES = Math.round(T * FPS), D_SCALE = 0.5;
export const c01 = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (a: number, b: number, t: number) => { const u = c01((t - a) / (b - a)); return u * u * (3 - 2 * u); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const mix3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

// ------------------------------------------------------------ the set
export const TUN = { half: 1.75, h: 2.75, end0: -22, end1: -25.1, mouth: 0 };
export const BEAM1 = { z: 0.35, y: 1.74 };               // the portal's low header beam: the top hat hits it
export const SHOP = { x: 200, z: 0 }, ROAD = { x: -200 }, MACRO = { x: 400 };
export const BAY = { z0: -3.6, z1: -9.4 };               // the plank-lined bay of the tunnel
export const BLAST = 69.62;                              // the dynamite goes off
export const SHOT_AT = 2.27;                             // the shotgun goes off
/** hanging red lanterns in the tunnel: [x, y, z] */
export const LANTERNS: V3[] = [[1.25, 2.15, -4.6], [-1.25, 2.15, -8.2], [1.25, 2.15, -12.4], [-1.25, 2.1, -16.6], [1.2, 2.1, -19.9], [-1.2, 2.05, -23.6]];
/** candles on iron sconces on the rock walls: [x, y, z, side] (side 0 = on the end wall) */
export const CANDLES: [number, number, number, number][] = [[1.0, 1.55, -21.75, 0], [-1.62, 1.45, -19.2, -1], [1.62, 1.45, -16.0, 1], [-1.62, 1.45, -12.9, -1], [1.62, 1.5, -11.0, 1], [-1.0, 1.55, -24.85, 0]];
/** where he stands to load and fire, where his buddy sits on the candle crates, the spot on the end wall the gold goes into */
export const MP: [number, number] = [0, -18.6], BP: [number, number] = [-0.95, -20.95];
export const TARGET: V3 = [0.55, 1.2, -22];
export const SPECKS: [number, number, number][] = Array.from({ length: 30 }, (_, i) => { const a = i * 2.39996, r = 0.03 + 0.32 * Math.sqrt((i + 0.5) / 30); return [TARGET[0] + r * Math.cos(a) * 1.05, TARGET[1] + r * Math.sin(a) * 0.8, 0.008 + 0.007 * ((i * 7) % 5) / 4]; });
export const specks = (t: number) => t < SHOT_AT + 0.08 ? 0 : t < 6.6 ? 1 : t < 8.6 ? 1 - 0.85 * sm(6.6, 8.4, t) : t < BLAST ? 0.15 : 0;
/** the yard: the rails come out of the mouth, curve east along the foot of the cliff and end at the tipple over the waste heap */
export const TRACK: V3[] = [[0, 0, -25], [0, 0, 1.6], [0.35, 0, 3.0], [1.6, 0, 3.9], [3.4, 0, 4.1], [7.6, 0, 4.1]];
export const TIPPLE = 7.6;

// ------------------------------------------------------------ light: "lamp" in the tunnel (warm and bright, as the reference), "day" outside, "shop" inside the assay office
export type Mood = "lamp" | "day" | "shop" | "macro";

// ------------------------------------------------------------ shots: one per reference shot (the 3 one-frame flashes are folded in)
type Key = { t: number; pos: V3; look: V3; fov: number };
const K = (t: number, pos: V3, look: V3, fov = 38): Key => ({ t, pos, look, fov });
export type Shot = { a: number; ref: number; mood: Mood; keys: Key[]; shake?: [number, number]; insert?: boolean; ease?: boolean };
const MX = MP[0], MZ = MP[1], BX = BP[0], BZ = BP[1];
export const SHOTS: Shot[] = [
  { a: 0, ref: 1, mood: "lamp", keys: [K(0, [MX, 1.1, MZ + 4.6], [MX, 1.0, MZ], 36), K(0.97, [MX, 1.2, MZ + 3.0], [MX, 1.12, MZ], 32)] },                        // he loads the shotgun in the spotlight
  { a: 0.97, ref: 2, mood: "lamp", insert: true, keys: [K(0.97, [MX + 0.5, 1.55, MZ + 1.05], [MX + 0.12, 1.15, MZ + 0.3], 32), K(1.44, [MX + 0.46, 1.52, MZ + 0.98], [MX + 0.12, 1.12, MZ + 0.3], 29)] },  // gold down the barrel
  { a: 1.44, ref: 3, mood: "lamp", keys: [K(1.44, [MX + 0.25, 1.38, MZ - 1.25], [MX, 1.36, MZ], 30), K(2.2, [MX + 0.22, 1.38, MZ - 1.15], [MX, 1.36, MZ], 28)] },         // the wink, the gun at the camera
  { a: 2.2, ref: 4, mood: "lamp", keys: [K(2.2, [MX + 0.75, 0.95, MZ + 1.3], [TARGET[0], 1.15, -21.6], 46), K(2.6, [0.75, 1.1, -20.1], [TARGET[0], 1.2, -22], 40), K(4.42, [0.65, 1.2, -20.35], [TARGET[0], 1.2, -22], 34)], shake: [SHOT_AT, 0.5], ease: true },  // fired into the wall
  { a: 4.42, ref: 5, mood: "lamp", keys: [K(4.42, [BX + 0.3, 1.05, BZ + 2.5], [BX, 0.95, BZ], 40), K(10.12, [BX + 0.25, 1.05, BZ + 1.75], [BX, 0.98, BZ], 36)] },      // his buddy watches, eating
  { a: 10.12, ref: 6, mood: "lamp", keys: [K(10.12, [BX + 0.35, 1.12, BZ + 1.2], [BX + 0.2, 1.08, BZ - 0.3], 36), K(11.94, [BX + 0.33, 1.12, BZ + 1.1], [BX + 0.2, 1.08, BZ - 0.3], 34)] },  // the buddy, closer
  { a: 11.94, ref: 7, mood: "lamp", keys: [K(11.94, [0.15, 1.2, -14.6], [0, 1.15, -18.2], 38), K(13.77, [0.12, 1.22, -14.9], [0, 1.2, -17.4], 36)] },                 // he walks the rails to camera
  { a: 13.77, ref: 8, mood: "day", keys: [K(13.77, [3.0, 0.9, 7.9], [4.6, 0.75, 4.1], 44), K(17.7, [3.2, 0.95, 7.7], [5.6, 0.75, 4.1], 42)] },                       // ten years of rock: the cart tips at the heap
  { a: 17.7, ref: 8.5, mood: "day", keys: [K(17.7, [-4.0, 1.3, 9.3], [-4.2, 1.2, 5.2], 40), K(20.6, [-4.0, 1.32, 8.6], [-4.2, 1.22, 5.2], 36)] },               // the newspaper in the yard
  { a: 20.6, ref: 9, mood: "shop", keys: [K(20.6, [SHOP.x + 0.1, 1.5, 2.7], [SHOP.x, 1.15, -0.4], 46), K(22.44, [SHOP.x + 0.05, 1.32, 1.45], [SHOP.x, 1.03, 0.45], 42)], ease: true },  // the assay office
  { a: 22.44, ref: 10, mood: "shop", insert: true, keys: [K(22.44, [SHOP.x + 0.05, 1.78, 1.12], [SHOP.x, 1.03, 0.45], 40), K(24.3, [SHOP.x + 0.05, 1.7, 1.08], [SHOP.x, 1.03, 0.45], 37)] },  // the bill and the gold dust
  { a: 24.3, ref: 11, mood: "day", keys: [K(24.3, [ROAD.x + 1.4, 0.55, 2.6], [ROAD.x, 0.9, 30], 40), K(26.6, [ROAD.x + 1.3, 0.6, 2.4], [ROAD.x - 0.2, 1.0, 9], 40), K(27.57, [ROAD.x + 1.1, 0.8, 3.4], [ROAD.x - 0.3, 1.45, 6.2], 34)], ease: true },  // the white car rolls up
  { a: 27.57, ref: 12, mood: "day", keys: [K(27.57, [0.35, 1.55, 2.6], [0.05, 1.65, 0.5], 34), K(29.6, [0.3, 1.5, 3.1], [0.05, 1.55, 0.6], 36), K(31.25, [0.2, 1.4, 5.0], [0.0, 1.3, 0.6], 44)], ease: true },  // bangs his head; the group
  { a: 31.25, ref: 13, mood: "lamp", keys: [K(31.25, [0.45, 1.15, -13.0], [-0.9, 1.1, -14.5], 44), K(35.03, [0.4, 1.17, -13.15], [-0.9, 1.15, -14.5], 40)] },        // the expert smashes a chunk of wall
  { a: 35.03, ref: 14, mood: "lamp", keys: [K(35.03, [0.35, 1.28, -3.9], [0.45, 0.85, -6.3], 40), K(36.55, [0.33, 1.26, -4.1], [0.45, 0.85, -6.3], 37)] },             // swirls it in a pan over the tub
  { a: 36.55, ref: 16, mood: "lamp", insert: true, keys: [K(36.55, [0.46, 1.48, -5.55], [0.45, 0.88, -5.78], 44), K(39.35, [0.46, 1.42, -5.58], [0.45, 0.88, -5.78], 40)] },  // the pan from above
  { a: 39.35, ref: 17, mood: "lamp", keys: [K(39.35, [1.15, 1.32, -5.2], [0.2, 1.2, -6.8], 38), K(40.05, [1.1, 1.32, -5.3], [0.2, 1.2, -6.8], 36)] },              // the magnifying glass comes up
  { a: 40.05, ref: 18, mood: "lamp", insert: true, keys: [K(40.05, [0.62, 1.08, -5.55], [0.45, 0.92, -5.92], 34), K(42.6, [0.58, 1.05, -5.65], [0.45, 0.92, -5.92], 30)] },  // the flakes in the pan
  { a: 42.6, ref: 19, mood: "macro", insert: true, keys: [K(42.6, [MACRO.x, 0.5, 1.15], [MACRO.x, 0.5, 0], 40), K(43.45, [MACRO.x + 0.04, 0.5, 0.82], [MACRO.x + 0.04, 0.5, 0], 40)] },  // the gravel card macro
  { a: 43.45, ref: 22, mood: "lamp", keys: [K(43.45, [0.1, 1.2, -13.0], [-0.95, 1.2, -14.4], 36), K(45.2, [0.08, 1.2, -13.1], [-0.95, 1.2, -14.4], 34)] },   // the expert at the wall with a flake
  { a: 45.2, ref: 23, mood: "lamp", keys: [K(45.2, [-0.55, 1.2, -4.4], [0.35, 1.2, -7.2], 40), K(50.81, [-0.5, 1.22, -4.7], [0.35, 1.25, -7.2], 37)] },            // the rich guy laughs
  { a: 50.81, ref: 24, mood: "lamp", keys: [K(50.81, [-0.6, 1.15, -7.05], [1.1, 1.12, -7.05], 52), K(54.6, [-0.5, 1.15, -7.05], [1.1, 1.12, -7.05], 48)] },        // the two at the calendar wall
  { a: 54.6, ref: 25, mood: "lamp", keys: [K(54.6, [-0.85, 1.2, -4.8], [0.55, 1.0, -7.1], 42), K(57.4, [-0.8, 1.2, -5.0], [0.55, 1.0, -7.1], 39)] },             // he pays up
  { a: 57.4, ref: 26, mood: "day", keys: [K(57.4, [2.4, 1.05, 4.6], [-0.2, 1.3, 0.2], 44), K(58.5, [2.2, 1.05, 4.3], [-0.1, 1.25, 0.5], 44)] },                      // the two run out of the portal
  { a: 58.5, ref: 27, mood: "lamp", keys: [K(58.5, [0.3, 1.3, -4.3], [0.2, 1.2, -7.0], 40), K(64.35, [0.28, 1.35, -5.3], [0.2, 1.32, -7.0], 34)] },              // the dynamite out of his suit
  { a: 64.35, ref: 28, mood: "lamp", insert: true, keys: [K(64.35, [0.55, 1.36, -6.2], [1.02, 1.3, -6.55], 40), K(65.05, [0.55, 1.36, -6.25], [1.02, 1.3, -6.55], 38)] },  // he lights it on the post
  { a: 65.05, ref: 29, mood: "lamp", keys: [K(65.05, [0.3, 1.35, -5.3], [0.5, 1.3, -6.55], 38), K(65.95, [0.3, 1.35, -5.35], [0.5, 1.3, -6.55], 36)] },          // looks at the lit stick
  { a: 65.95, ref: 30, mood: "lamp", keys: [K(65.95, [0.25, 1.55, -5.0], [0.0, 0.8, -12], 42), K(66.2, [0.25, 1.55, -5.05], [0.0, 0.7, -12], 42)] },                // tosses it down the tunnel
  { a: 66.2, ref: 31, mood: "lamp", keys: [K(66.2, [0.85, 0.55, -10.1], [0.0, 0.4, -12.2], 44), K(66.85, [0.85, 0.5, -10.2], [0.0, 0.3, -12.4], 42)] },          // past the cart
  { a: 66.85, ref: 32, mood: "lamp", insert: true, keys: [K(66.85, [0.4, 0.42, -12.0], [0.05, 0.08, -12.75], 44), K(68.3, [0.36, 0.38, -12.15], [0.05, 0.08, -12.75], 40)] },  // the stick on the floor by the shovel
  { a: 68.3, ref: 33, mood: "lamp", keys: [K(68.3, [0.05, 1.42, -0.8], [0.0, 1.35, -4.0], 38), K(69.1, [0.05, 1.42, -0.55], [0.0, 1.35, -3.0], 40)] },               // he runs at the camera
  { a: 69.1, ref: 34, mood: "day", keys: [K(69.1, [4.4, 1.3, 9.6], [0.2, 1.5, 0], 46), K(70.18, [4.3, 1.3, 9.3], [0.3, 1.4, 0.5], 46)], shake: [BLAST, 0.9] },          // BOOM out of the portal
  { a: 70.18, ref: 35, mood: "day", keys: [K(70.18, [2.6, 1.4, 5.6], [0.3, 1.3, 1.0], 46), K(70.65, [2.5, 1.4, 5.4], [0.3, 1.3, 1.0], 46)] },                       // dust fills the frame
  { a: 70.65, ref: 36, mood: "lamp", keys: [K(70.65, [-0.1, 1.1, -22.4], [-0.15, 1.15, -24.7], 54), K(72.4, [-0.1, 1.2, -23.0], [-0.15, 1.2, -24.7], 46), K(73.4, [-0.1, 1.22, -23.1], [-0.15, 1.22, -24.7], 44), K(77.4, [-0.1, 1.15, -22.2], [-0.15, 1.15, -24.7], 56)], ease: true },  // the vein: push in, pull back
];
export const shotAt = (t: number) => { let i = 0; while (i + 1 < SHOTS.length && SHOTS[i + 1].a <= t + 1e-6) i++; return i; };
/** extra angles inside a shot (the reference cuts there): on = follows a person, off = [side, up, forward] in their own frame (metres) */
export type Sub = { a: number; b: number; on?: string; off?: V3; look?: number; pos?: V3; at?: V3; fov: number };
export const SUBS: Sub[] = [
  { a: 0.62, b: 0.97, on: "miner", off: [0.25, 1.0, 1.5], look: 1.15, fov: 38 },                 // close on him, as the reference cuts
  { a: 8.0, b: 10.12, pos: [BP[0] + 0.55, 1.0, BP[1] + 2.4], at: [BP[0] + 0.1, 0.95, BP[1]], fov: 38 },                // the buddy talks
  { a: 33.9, b: 35.03, on: "prof", off: [0.25, 1.38, 1.1], look: 1.34, fov: 32 },                  // the expert smiles
  { a: 61.6, b: 64.35, on: "whit", off: [0.06, 1.4, 1.05], look: 1.38, fov: 32 },                  // close on the rich man
  { a: 68.75, b: 69.1, on: "whit", off: [0, 1.38, 1.05], look: 1.36, fov: 34 },                    // his face as he runs
];
export const subAt = (t: number) => SUBS.find((u) => u.a <= t + 1e-6 && t < u.b - 1e-6);
export const CUTS = [...SHOTS.map((s) => s.a), ...SUBS.flatMap((u) => [u.a, u.b])].sort((a, b) => a - b);
const keepIn = (p: V3): V3 => (p[2] < -0.2 && p[2] > -26 && Math.abs(p[0]) < 3 ? [Math.max(-1.3, Math.min(1.3, p[0])), Math.max(0.3, Math.min(2.2, p[1])), p[2]] : p);
export const subCamera = (u: Sub, t: number, who?: { p: V3; yaw: number }): { pos: V3; look: V3; fov: number } | null => {
  const k = c01((t - u.a) / (u.b - u.a)), drift = 0.05 * (k - 0.5);
  if (u.pos && u.at) return { pos: [u.pos[0], u.pos[1], u.pos[2] + drift], look: u.at, fov: u.fov - 2 * k };
  if (!who || !u.off) return null;
  const f = [Math.sin(who.yaw), Math.cos(who.yaw)], r = [-Math.cos(who.yaw), Math.sin(who.yaw)], o: V3 = [u.off[0] * 1.55, u.off[1], u.off[2] * 1.55];
  const pos = keepIn([who.p[0] + r[0] * o[0] + f[0] * (o[2] - drift), who.p[1] + o[1], who.p[2] + r[1] * o[0] + f[1] * (o[2] - drift)]);
  return { pos, look: [who.p[0], who.p[1] + (u.look ?? 1.3), who.p[2]], fov: u.fov - 2 * k };
};
export const camera = (t: number): { pos: V3; look: V3; fov: number } => {
  const s = SHOTS[shotAt(t)], k = s.keys; let i = 0; while (i + 2 < k.length && k[i + 1].t <= t) i++;
  const a = k[i], b = k[i + 1], u = c01((t - a.t) / (b.t - a.t)), e = u * u * (3 - 2 * u), w = s.ease || k.length > 2 ? e : 0.5 * u + 0.5 * e;
  // the kit's people have big heads: every camera but the inserts stands 1.55x further back from what it looks at (reference framing)
  const P = s.insert ? 1 : 1.55, raw = mix3(a.pos, b.pos, w); let look = mix3(a.look, b.look, w);
  let pos = keepIn([look[0] + (raw[0] - look[0]) * P, raw[1], look[2] + (raw[2] - look[2]) * P]);
  if (s.shake) { const d = t - s.shake[0]; if (d > 0) { const f = s.shake[1] * Math.exp(-d * 6) * 0.06; pos = [pos[0] + f * Math.sin(d * 71), pos[1] + f * Math.sin(d * 53 + 1), pos[2]]; look = [look[0] + f * Math.sin(d * 61 + 2), look[1] + f * Math.cos(d * 47), look[2]]; } }
  return { pos, look, fov: lerp(a.fov, b.fov, w) };
};
export const mood = (t: number): Mood => SHOTS[shotAt(t)].mood;

// ------------------------------------------------------------ the white car on the mountain road: [t, x offset, z], it stops by the camera
export const CAR_PATH: [number, number, number][] = [[24.3, 0.2, 34], [25.6, 0.1, 20], [26.8, -0.1, 10.5], [27.5, -0.2, 8.6]];
export const car = (t: number): { p: [number, number]; yaw: number; speed: number } => {
  const P = CAR_PATH, X = ROAD.x; if (t <= P[0][0]) return { p: [X + P[0][1], P[0][2]], yaw: Math.PI, speed: 0 };
  const at = (u: number): [number, number] => { let i = 0; while (i + 2 < P.length && P[i + 1][0] <= u) i++; const a = P[i], b = P[i + 1], k = c01((u - a[0]) / (b[0] - a[0])), e = i === P.length - 2 ? 1 - (1 - k) * (1 - k) : k; return [X + lerp(a[1], b[1], e), lerp(a[2], b[2], e)]; };
  const p = at(t), q = at(Math.min(t + 0.05, P[P.length - 1][0])), r = at(Math.max(P[0][0], t - 0.05)), dx = q[0] - r[0], dz = q[1] - r[1], sp = Math.hypot(dx, dz) / 0.1;
  return { p, yaw: Math.PI, speed: sp };
};
/** the ore cart in the yard: distance along the track from the mouth, and how far it is tipped (0..1) */
export const cartRun = (t: number) => ({ s: lerp(4.2, 10.6, sm(13.6, 15.6, t)), tip: sm(15.7, 16.4, t) * (1 - sm(17.0, 17.6, t)) });
