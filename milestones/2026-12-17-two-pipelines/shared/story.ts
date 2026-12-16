// THE ONE STORY for all three pipelines: where everything stands, who does what when, the light, the fog, the boats, the camera.
// three.js space: X along the quay (east), Y up, Z towards the open water. Quay top Y=0, its edge Z=0, house fronts Z=-5, water Y=-1. Metres, seconds.
// Scene rules: a roller touches the wall exactly where the new paint ends; nobody stands on water; an oar ends in the water; a queue stands on the quay.
export type V3 = [number, number, number];
export const T = 41.8, WATER = -1.0, FRONT = -5;
export const L = { l01: [0, 4.72], l02: [4.92, 8.8], l03: [9.0, 10.64], l04: [11.09, 17.07], l05: [17.32, 19.86], l06: [20.16, 25.34], l07: [25.69, 28.25], l08: [28.5, 32.55], l09: [32.85, 34.93], l10: [35.23, 40.61] } as const;
export const c01 = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (a: number, b: number, t: number) => { const u = c01((t - a) / (b - a)); return u * u * (3 - 2 * u); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const mix3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const tri = (x: number) => { const u = ((x % 1) + 1) % 1; return u < 0.5 ? 2 * u : 2 - 2 * u; };

// ------------------------------------------------------------ houses: x = middle of the front, h = eaves height
export type House = { x: number; w: number; h: number; d: number; z: number; y: number; gray: string; col: string; roof: string; row: 0 | 1 };
const H = (x: number, w: number, h: number, gray: string, col: string, roof = "#a8573c"): House => ({ x, w, h, d: 8, z: FRONT, y: 0, gray, col, roof, row: 0 });
export const PINK = "#ff3f97";
export const HOUSES: House[] = [
  H(-26.6, 6.0, 6.0, "#8d949c", "#d8452e"), H(-20.1, 6.2, 5.5, "#a3a8ad", "#1fa396"), H(-13.5, 6.2, 6.3, "#8f969d", "#f58b22"), H(-6.9, 6.2, 5.6, "#a0a6ac", "#2f74d6"),
  H(0, 6.6, 5.6, "#979da4", PINK), H(6.9, 6.2, 6.1, "#8b929a", "#f9c623"), H(13.5, 6.2, 5.7, "#a2a7ad", "#37ab4b"), H(20.1, 6.2, 6.4, "#8f959c", "#7c52c6"), H(26.6, 6.0, 5.6, "#9ea4aa", "#ef6a5a"),
];
export const HERO = 4, SHOP = 6;
const B = (x: number, w: number, h: number, gray: string, col: string): House => ({ x, w, h, d: 8, z: -19, y: 0, gray, col, roof: "#9c5038", row: 1 });
export const BACK: House[] = [B(-23, 7, 9.2, "#9aa0a6", "#f2a53a"), B(-15, 7.4, 8.4, "#868d95", "#4fb0d8"), B(-7, 7.2, 9.6, "#989ea5", "#e85c4a"), B(1, 7.4, 8.8, "#8a9199", "#63bb58"), B(9.2, 7.2, 9.8, "#9ba1a7", "#b565c8"), B(17, 7.4, 8.6, "#878e96", "#f4cf48"), B(25, 7, 9.4, "#959ba2", "#3f8fd0")];
export const TOWER = { x: -11, z: -31, w: 4.2, h: 23 };
export const ALL = [...HOUSES, ...BACK];

/** paint(i, t): how much of wall i is done, from its left edge (0) to its right edge (1); color(i, t): the paint on it */
const SW = (i: number) => 32.95 + [0, 0.05, 0.1, 0.3, 0, 0.6, 0.9, 1.1, 1.15][i];
export const paint = (i: number, t: number): number => {
  if (i >= HOUSES.length) return t >= 28.45 && t < 32.85 ? 1 : t >= 35.2 ? 1 : c01((t - 33.2 - (i - 9) * 0.2) / 0.7);
  if (i === HERO) return t < 2.45 ? lerp(0.42, 1, c01(t / 2.45)) : 1;
  if (t < 28.45) return 0;
  if (t < 32.85) return 1;
  return c01((t - SW(i)) / 1.25);
};
export const color = (i: number, t: number) => (t >= 28.45 && t < 32.85 ? PINK : ALL[i].col);
/** the roller on wall i: contact point while the wall is being painted */
export const roller = (i: number, t: number): V3 | null => {
  const p = paint(i, t); if (p >= 1 || (i !== HERO && t < 32.85) || i >= HOUSES.length) return null;
  const h = HOUSES[i], sp = i === HERO ? 1.15 : 2.4; return [h.x - h.w / 2 + p * h.w, 0.75 + (h.h - 1.35) * tri(t * sp + 0.3 + i * 0.2), FRONT + 0.06];
};

// ------------------------------------------------------------ light and fog
export type Mood = "gray" | "dusk" | "fog" | "gold" | "bright";
/** the colour script: [time, mood, seconds to get there] (0 = on the cut) */
export const LIGHT: [number, Mood, number][] = [[0, "gray", 0], [11.0, "dusk", 0], [13.7, "fog", 1.9], [25.66, "gold", 0], [28.45, "dusk", 0], [32.82, "bright", 0]];
export const light = (t: number): { a: Mood; b: Mood; k: number } => { let i = 0; while (i + 1 < LIGHT.length && LIGHT[i + 1][0] <= t) i++; const [t0, b, d] = LIGHT[i]; return { a: i ? LIGHT[i - 1][1] : b, b, k: d ? sm(t0, t0 + d, t) : 1 }; };
/** 0 clear .. 1 you cannot see 20 m */
export const fog = (t: number) => t < 11 ? 0 : t < 25.66 ? t >= 20.1 && t < 22.17 ? 0.62 : 0.12 + 0.88 * sm(13.6, 15.4, t) - 0.35 * sm(24.35, 25.5, t) : t < 28.45 ? 0 : t < 32.82 ? 0.34 : 0;
/** gone(i): the house has melted into the fog (one by one during line 5; only the pink one stays a smudge) */
const ORDER = [0.0, 0.25, 0.65, 1.35, 9, 1.7, 1.0, 0.45, 0.1];
export const gone = (i: number, t: number) => {
  if (t < 17.2 || t > 25.66) return 0;
  if (i === HERO) return 0.0;
  const k = i < HOUSES.length ? sm(17.75 + ORDER[i], 18.45 + ORDER[i], t) : sm(17.3, 18.2, t); return k;
};
/** how much of the pink still gets through the fog at sea */
export const glow = (t: number) => t < 17.2 || t > 25.66 ? 0 : 1;

// ------------------------------------------------------------ boats: heading 0 = bow to the village (-Z); yaw turns left (counter-clockwise from above)
export type Boat = { id: string; p: [number, number]; yaw: number; row: number; color: string; show: boolean; man: string };
export const BOAT = { L: 5.6, B: 1.35, deck: 0.42, stand: [0, 1.75] as [number, number] };
const strokes = (t: number) => t * 0.62;
export const boats = (t: number): Boat[] => {
  const o: Boat[] = [];
  let p: [number, number] = [4, 25], yaw = 0, row = strokes(t);
  if (t < 11) { p = [8.6, 2.6]; yaw = Math.PI / 2; row = 0; }
  else if (t < 17.2) { p = [4, 23.4 + 0.55 * (Math.min(t, 15.4) - 11)]; yaw = Math.PI; row = strokes(Math.min(t, 15.4)); }
  else if (t < 20.1) { p = [4, 26]; row = 0; }
  else if (t < 23.38) { p = [3, 22]; row = 0; }
  else if (t < 25.66) { const k = sm(24.0, 25.9, t); p = [lerp(2.8, 1.3, k), lerp(16.5, 5.4, k)]; yaw = 0.1 * (1 - k); row = t * 1.35; }
  else if (t < 28.45) { p = [1.3, 3.4]; row = 0; }
  else if (t < 32.82) { p = [0.1, 6.2]; row = 0; }
  else { p = [5.4, 3.0]; yaw = 0; row = 0; }
  o.push({ id: "hero", p, yaw, row, color: "#2f74b8", show: true, man: "husband" });
  const ring = (cx: number, cz: number, r: number, a0: number, w: number): { p: [number, number]; yaw: number } => { const a = a0 + w * t; return { p: [cx + r * Math.cos(a), cz - r * Math.sin(a)], yaw: a }; };
  if (t >= 17.2 && t < 25.66) {
    const a = ring(-7.2, 17.6, 2.0, 0.6, 0.95), b = ring(-5.0, 24.8, 2.0, 2.6, 1.05), far = t < 20.1 || t > 22.17;
    o.push({ id: "b1", ...a, row: t * 1.3, color: "#5c7a4a", show: !far, man: "fisher1" }, { id: "b2", ...b, row: t * 1.3 + 0.4, color: "#8a5a3c", show: !far, man: "fisher2" });
  } else if (t >= 28.45 && t < 32.82) o.push({ id: "b1", p: [-2.35, 8.6], yaw: 0.12, row: 0, color: "#5c7a4a", show: true, man: "fisher1" }, { id: "b2", p: [2.45, 8.0], yaw: -0.14, row: 0, color: "#8a5a3c", show: true, man: "fisher2" });
  else o.push({ id: "b1", p: [-15.3, 3.4], yaw: 0, row: 0, color: "#5c7a4a", show: true, man: "" }, { id: "b2", p: [-9.2, 2.2], yaw: Math.PI / 2 + 0.03, row: 0, color: "#8a5a3c", show: true, man: "" });
  return o;
};
/** local boat point (x right of the keel, z towards the stern) to the world */
export const onBoat = (b: Boat, x: number, z: number): [number, number] => { const c = Math.cos(b.yaw), s = Math.sin(b.yaw); return [b.p[0] + x * c + z * s, b.p[1] - x * s + z * c]; };
/** the oar (Venetian style: he stands at the stern, faces the bow and pushes one oar on the right side). phase 0..1; grip and blade in boat space [x, y above the water, z] */
export const oar = (row: number, resting = false) => {
  const a = 2 * Math.PI * row, push = resting ? 0 : Math.cos(a), lift = resting ? 0 : Math.max(0, -Math.sin(a));
  const grip: V3 = [0.17, 1.62 - 0.1 * lift, 1.22 - 0.2 * push], pin: V3 = [0.74, 0.86, 1.02]; // forcola on the gunwale
  const d: V3 = [pin[0] - grip[0], pin[1] - grip[1], pin[2] - grip[2]], n = Math.hypot(...d); // the blade follows from the lever, then is set to the water line
  const bl: V3 = [1.72, lerp(-0.28, 0.14, lift), 1.6 + 0.95 * push]; void d; void n; return { grip, pin, blade: bl, wet: lift < 0.35 };
};

// ------------------------------------------------------------ people
export type Act = "roll" | "hips" | "crossed" | "shout" | "row" | "hands" | "shrug" | "lantern" | "queue" | "clip" | "idle" | "cheer" | "spot" | "lost";
export type Face = "smug" | "angry" | "shout" | "happy" | "worried" | "shock" | "neutral" | "grin";
/** yaw: 0 = faces the water (+Z, towards the camera), +PI/2 = faces +X */
export type Who = { id: string; p: V3; yaw: number; act: Act; face: Face; on?: string; talk?: boolean; look?: V3; target?: V3 };
const rollWho = (id: string, i: number, t: number): Who | null => { const r = roller(i, t); if (!r) return null; return { id, p: [r[0] + 0.85, 0, -3.55], yaw: Math.PI + 0.35, act: "roll", face: "happy", target: r }; };
export const people = (t: number): Who[] => {
  const o: Who[] = [], bs = boats(t), man = (b: Boat, act: Act, face: Face) => { const [x, z] = onBoat(b, ...BOAT.stand); o.push({ id: b.man, p: [x, WATER + BOAT.deck, z], yaw: b.yaw + Math.PI, act, face, on: b.id }); };
  if (t < 11) {
    const r = rollWho("rosa", HERO, t);
    o.push(r ?? { id: "rosa", p: [t < 3.72 ? lerp(4.15, 3.75, sm(2.45, 2.85, t)) : t < 8.95 ? 2.2 : 1.0, 0, t < 3.72 ? lerp(-3.55, -3.2, sm(2.45, 2.8, t)) : -2.8], yaw: t < 9 ? 0 : -0.35, act: "hips", face: t < 9 ? "happy" : "smug" });
    if (t < 8.95) ["neighbor", "nonna", "lad"].forEach((id, k) => o.push({ id, p: [-5.75 - k * 0.98, 0, -3.3 - (k % 2) * 0.35], yaw: 0.25, act: "crossed", face: "angry", look: [0, 2, -5] }));
    else { o.push({ id: "neighbor", p: [-1.05, 0, -2.75], yaw: 0.45, act: "shout", face: "shout", talk: true }); o.push({ id: "nonna", p: [-4.6, 0, -3.4], yaw: 0.6, act: "crossed", face: "angry" }, { id: "lad", p: [-5.5, 0, -3.7], yaw: 0.6, act: "crossed", face: "angry" }); }
  } else if (t < 25.66) {
    const h = bs[0];
    man(h, t < 15.5 ? "row" : t < 17.2 ? "hands" : t < 20.1 ? "lost" : t < 23.38 ? "spot" : "row", t < 13.9 ? "happy" : t < 15.5 ? "worried" : t < 22.4 ? "worried" : t < 23.38 ? "shock" : "grin");
    for (const b of bs.slice(1)) if (b.show) man(b, "row", "worried");
    if (t > 23.38) o.push({ id: "rosa", p: [3.25, -0.2, 3.9], yaw: 0.1, act: "lantern", face: "happy" });
  } else if (t < 28.45) {
    ["lad", "nonna", "folk1", "folk2", "folk3", "neighbor"].forEach((id, k) => o.push({ id, p: [12.15 - k * 1.12, 0, -3.35 - (k % 2) * 0.12], yaw: 1.05, act: "queue", face: id === "neighbor" ? "angry" : k % 2 ? "neutral" : "happy" }));
    o.push({ id: "keeper", p: [14.75, 0, -3.95], yaw: -0.5, act: "cheer", face: "grin" });
  } else if (t < 32.82) for (const b of bs) man({ ...b }, t < 31.2 ? "lost" : "shrug", "worried");
  else if (t < 35.2) { for (const [id, i] of [["lad", 2], ["neighbor", 3], ["nonna", 5], ["folk2", 6], ["folk1", 7]] as const) { const r = rollWho(id, i, t); const h = HOUSES[i]; o.push(r ?? { id, p: t < SW(i) ? [h.x - h.w / 2 + 0.85, 0, -3.55] : [h.x + h.w / 2 + lerp(0.85, 0.2, sm(SW(i) + 1.25, SW(i) + 1.65, t)), 0, lerp(-3.55, -3.2, sm(SW(i) + 1.25, SW(i) + 1.65, t))], yaw: t < SW(i) ? Math.PI + 0.35 : 0, act: t < SW(i) ? "idle" : "cheer", face: "grin" }); } o.push({ id: "rosa", p: [0.9, 0, -3.0], yaw: 0, act: "cheer", face: "happy" }, { id: "husband", p: [-0.4, 0, -3.1], yaw: 0, act: "cheer", face: "grin" }); }
  else {
    o.push({ id: "rosa", p: [0.35, 0, -2.85], yaw: 0.35, act: "hips", face: t < 39 ? "happy" : "smug" }, { id: "husband", p: [-0.75, 0, -3.05], yaw: 0.2, act: "idle", face: "grin" }, { id: "official", p: [1.6, 0, -2.65], yaw: -0.4, act: "clip", face: "neutral" });
    if (t < 38.35) { o.push({ id: "neighbor", p: [-6.2, 0, -3.2], yaw: 0, act: "cheer", face: "happy" }, { id: "lad", p: [-12.6, 0, -3.1], yaw: 0, act: "cheer", face: "happy" }, { id: "nonna", p: [7.6, 0, -3.1], yaw: 0, act: "cheer", face: "happy" }, { id: "folk1", p: [13, 0, -3], yaw: 0, act: "cheer", face: "grin" }); }
  }
  return o;
};
/** the three paint pots by the shop door and one in every queueing hand are pink */
export const CUTS = [0, 3.72, 4.9, 8.95, 11.0, 17.2, 20.1, 22.17, 23.38, 24.2, 25.66, 28.45, 31.2, 32.82, 35.2, 38.35];
// ------------------------------------------------------------ camera: checkpoints inside each shot; every engine moves between them in its own way
export type Key = { t: number; pos: V3; look: V3; fov: number };
export const CAM: Key[][] = [
  [{ t: 0, pos: [3.9, 2.5, 8.2], look: [0.7, 2.75, -4.6], fov: 47 }, { t: 1.7, pos: [3.6, 1.9, 4.0], look: [1.9, 2.2, -4.4], fov: 46 }, { t: 2.9, pos: [3.5, 1.6, 1.6], look: [3.55, 1.45, -3.4], fov: 41 }, { t: 3.72, pos: [3.5, 1.58, 1.3], look: [3.6, 1.45, -3.4], fov: 41 }],
  [{ t: 3.72, pos: [-5.4, 1.5, 2.6], look: [-6.7, 1.4, -3.4], fov: 41 }, { t: 4.9, pos: [-5.6, 1.5, 2.0], look: [-6.7, 1.4, -3.4], fov: 41 }],
  [{ t: 4.9, pos: [-17, 2.4, 11], look: [-12, 3.6, -5], fov: 50 }, { t: 6.8, pos: [-3, 4.0, 17], look: [-2, 3.6, -5], fov: 50 }, { t: 8.0, pos: [2.5, 6.5, 24], look: [0, 4.0, -5], fov: 50 }, { t: 8.95, pos: [3, 7.5, 27], look: [0, 6.6, -6], fov: 50 }],
  [{ t: 8.95, pos: [-0.6, 1.5, 0.55], look: [-1.05, 1.42, -2.75], fov: 42 }, { t: 10.45, pos: [-0.5, 1.5, 0.35], look: [-1.0, 1.42, -2.75], fov: 42 }, { t: 10.75, pos: [0.25, 1.5, 0.5], look: [0.95, 1.4, -2.8], fov: 42 }, { t: 11.0, pos: [0.27, 1.5, 0.45], look: [0.95, 1.4, -2.8], fov: 42 }],
  [{ t: 11.0, pos: [0.4, 1.7, 31.0], look: [3.6, 1.0, 24.4], fov: 44 }, { t: 13.4, pos: [1.4, 1.5, 31.2], look: [3.9, 0.9, 24.6], fov: 44 }, { t: 15.5, pos: [3.2, 1.3, 30.2], look: [4, 0.75, 24.2], fov: 42 }, { t: 16.5, pos: [3.8, 1.15, 27.4], look: [4, 0.72, 24.0], fov: 38 }, { t: 17.2, pos: [3.82, 1.15, 27.2], look: [4, 0.72, 24.0], fov: 38 }],
  [{ t: 17.2, pos: [6.4, 2.9, 33.2], look: [0.6, 2.6, -5], fov: 47 }, { t: 20.1, pos: [5.6, 2.6, 31.4], look: [0.4, 2.6, -5], fov: 47 }],
  [{ t: 20.1, pos: [-9.8, 17, 40], look: [-6.0, -0.8, 21.2], fov: 45 }, { t: 22.17, pos: [-4.2, 18.5, 39.5], look: [-6.0, -0.8, 21.4], fov: 45 }],
  [{ t: 22.17, pos: [2.1, 1.35, 19.6], look: [3.0, 0.95, 23.7], fov: 38 }, { t: 23.38, pos: [2.35, 1.35, 20.5], look: [3.0, 1.0, 23.7], fov: 36 }],
  [{ t: 23.38, pos: [2.9, 1.3, 19.5], look: [0.5, 2.4, -5], fov: 40 }, { t: 24.2, pos: [2.5, 1.3, 14.5], look: [0.3, 2.4, -5], fov: 40 }],
  [{ t: 24.2, pos: [5.2, 2.5, 23.5], look: [1.8, 1.2, 8], fov: 44 }, { t: 25.66, pos: [4.6, 2.3, 13.2], look: [1.5, 1.2, 1], fov: 44 }],
  [{ t: 25.66, pos: [4.6, 1.55, 1.2], look: [8.2, 1.45, -3.4], fov: 46 }, { t: 27.3, pos: [10.6, 1.8, 2.8], look: [12.4, 2.1, -4.2], fov: 48 }, { t: 28.45, pos: [12.2, 2.1, 4.4], look: [13.2, 2.5, -4.8], fov: 48 }],
  [{ t: 28.45, pos: [-5, 5.6, 29], look: [0, 3.2, -5], fov: 48 }, { t: 31.2, pos: [-0.5, 4.2, 22], look: [0, 2.8, -2], fov: 46 }],
  [{ t: 31.2, pos: [0.9, 1.7, 2.6], look: [0.15, 0.75, 9.0], fov: 46 }, { t: 32.82, pos: [0.5, 1.6, 3.3], look: [0.1, 0.75, 9.0], fov: 45 }],
  [{ t: 32.82, pos: [-8.6, 2.3, 5.2], look: [-9.2, 2.8, -5], fov: 50 }, { t: 35.2, pos: [8.5, 4.2, 11.5], look: [6.5, 3.2, -5], fov: 50 }],
  [{ t: 35.2, pos: [15, 15, 33], look: [1, 2.5, -7], fov: 46 }, { t: 38.35, pos: [4, 19, 41], look: [-1, 3, -8], fov: 46 }],
  [{ t: 38.35, pos: [0.2, 1.6, 2.3], look: [0.42, 1.4, -2.8], fov: 42 }, { t: 40.5, pos: [0.4, 1.6, 1.9], look: [0.42, 1.4, -2.8], fov: 42 }, { t: 41.8, pos: [3.9, 2.5, 8.2], look: [0.7, 2.75, -4.6], fov: 47 }],
];
export const shotAt = (t: number) => { let i = 0; while (i + 1 < CUTS.length && CUTS[i + 1] <= t + 1e-6) i++; return i; };
/** style "glide": one smooth flight through the checkpoints (monotone); style "burst": quick eased moves, then a creeping hold */
export const camera = (t: number, style: "glide" | "burst" = "glide"): Key => {
  const K = CAM[shotAt(t)]; let i = 0; while (i + 2 < K.length && K[i + 1].t <= t) i++;
  const a = K[i], b = K[i + 1], u = c01((t - a.t) / (b.t - a.t));
  if (style === "burst") { const m = Math.min(0.8, 1.25 / (b.t - a.t)), k = u < m ? (1 - (1 - u / m) ** 3) * 0.93 : 0.93 + 0.07 * ((u - m) / (1 - m)); return { t, pos: mix3(a.pos, b.pos, k), look: mix3(a.look, b.look, k), fov: lerp(a.fov, b.fov, k) }; }
  const slope = (f: (k: Key) => number, j: number) => { if (j === 0 || j === K.length - 1) { const p = K[j === 0 ? 0 : j - 1], q = K[j === 0 ? 1 : j]; return K.length === 2 ? (f(q) - f(p)) / (q.t - p.t) : 0.35 * (f(q) - f(p)) / (q.t - p.t); } const d0 = (f(K[j]) - f(K[j - 1])) / (K[j].t - K[j - 1].t), d1 = (f(K[j + 1]) - f(K[j])) / (K[j + 1].t - K[j].t); return d0 * d1 <= 0 ? 0 : (2 * d0 * d1) / (d0 + d1); };
  const h = b.t - a.t, g = (f: (k: Key) => number) => { const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * f(a) + (u3 - 2 * u2 + u) * h * slope(f, i) + (3 * u2 - 2 * u3) * f(b) + (u3 - u2) * h * slope(f, i + 1); };
  return { t, pos: [0, 1, 2].map((c) => g((k) => k.pos[c])) as V3, look: [0, 1, 2].map((c) => g((k) => k.look[c])) as V3, fov: g((k) => k.fov) };
};

// ------------------------------------------------------------ props that stay put (all three sets use the same list)
export const JETTIES = [{ x: 3.3, z0: 0, z1: 5.2, w: 1.7, y: -0.2 }, { x: -17.6, z0: 0, z1: 5.6, w: 1.7, y: -0.2 }];
export const POLES: [number, number, number][] = [[2.25, 5.6, 2.3], [4.4, 5.5, 1.9], [-16.5, 5.9, 2.2], [-18.8, 6.0, 1.8], [-8, 8.2, 2.4], [10.8, 7.4, 2.6], [19, 6.2, 2.1], [-25, 7.6, 2.4]];
export const LAMPS: [number, number][] = [[-10.2, -0.9], [-3.45, -0.75], [10.25, -0.8], [16.9, -0.9], [-23.3, -0.9], [23.4, -0.9]];
export const CRATES: [number, number, number, number][] = [[-8.9, -1.1, 0.7, 0.2], [-9.5, -1.5, 0.6, -0.1], [-9.1, -1.2, 0.5, 0.5], [5.6, -1.0, 0.65, 0.1], [17.8, -4.2, 0.7, 0], [18.5, -4.1, 0.6, 0.3], [-21.5, -1.4, 0.7, 0.1]];
export const BARRELS: [number, number][] = [[6.5, -0.95], [7.15, -1.15], [-12.2, -4.3], [-12.9, -4.35], [21.6, -1.2], [-3.9, -4.4]];
export const PLANTERS: [number, number][] = [[-2.75, -4.55], [-9.4, -4.55], [9.3, -4.55], [16.0, -4.55], [-15.9, -4.55]];
export const POTS: [number, number][] = [[15.6, -4.3], [15.95, -4.1], [16.3, -4.35]];
