// One person in one drawing: where they stand and what the body does → the kit's skeleton pose. Metres in, D out.
import { local, DIM, type Pose3, type Face as KFace, type Foot } from "../../kit/character/skeleton";
export type V3 = [number, number, number];
export const D_SCALE = 0.5;
/** a: arm lengths from its own shoulder [outward, up, forward] · c: on the trunk [half widths out, 0 hip..1 shoulder, half depths forward] · h: head radii from the head centre · w: a point in the world (m) */
export type Hand = ["a" | "c" | "h" | "w", number, number, number];
/** a hand on its way from one place to the next: weights and places */
export type Mix = [number, Hand][];
export type FootW = { p: V3; hd: number; toe: number };
export type Mood = keyof typeof FACES;
export const FACES = {
  closed: { eyes: "line", lid: 0.1, mouth: "line", mouthScale: 0.7, brows: { ang: -0.15, height: 0.02 } },
  calm: { eyes: "moon", lid: 0.8, mouth: "line", brows: { ang: 0, height: 0 } }, deadpan: { eyes: "moon", lid: 0.5, mouth: "line", mouthScale: 0.8, brows: { ang: 0.05, height: 0.03 } },
  smile: { eyes: "moon", lid: 0.85, mouth: "smile", brows: { ang: 0.12, height: 0.04 } }, happy: { eyes: "arc", mouth: "laugh", mouthOpen: 0.8, brows: { ang: 0.14, height: 0.05 } },
  // fear for somebody and a loving telling-off: "shout" and "yell" have a laughing mouth and belong to comedy only
  alarm: { eyes: "O", mouth: "o", mouthOpen: 1.2, mouthScale: 1.25, brows: { ang: 0.4, height: 0.08 } }, scold: { eyes: "O", mouth: "o", mouthOpen: 1.2, mouthScale: 1.25, brows: { ang: -0.36, height: 0.0 } },
  shout: { eyes: "chevron", mouth: "laugh", mouthOpen: 1.5, mouthScale: 1.5, brows: { ang: -0.36, height: 0.03 } }, yell: { eyes: "moon", lid: 0.7, mouth: "laugh", mouthOpen: 1.5, mouthScale: 1.35, brows: { ang: -0.36, height: 0.0 } },
  // crying: the kit's own mouths all curve up or stay level, so the mouth is drawn in facefx.ts (weep), corners down
  cry: { eyes: "moon", lid: 0.42, mouth: "line", mouthScale: 0.001, brows: { ang: 0.46, height: 0.05 }, tears: 1, weep: 0.05 }, sob: { eyes: "chevron", mouth: "line", mouthScale: 0.001, brows: { ang: 0.5, height: 0.05 }, tears: 1, weep: 0.75 },
  tender: { eyes: "moon", lid: 0.75, mouth: "smile", mouthScale: 0.85, brows: { ang: 0.38, height: 0.04 } }, sad: { eyes: "moon", lid: 0.6, mouth: "line", mouthScale: 0.001, brows: { ang: 0.42, height: 0.03 }, weep: 0 }, shock: { eyes: "O", mouth: "o", mouthOpen: 1.2, brows: { ang: 0.22, height: 0.1 } },
  nervous: { eyes: "O", mouth: "teeth", mouthOpen: 0.6, mouthScale: 0.95, brows: { ang: 0.38, height: 0.06 }, sweat: 1 }, rage: { eyes: "moon", lid: 0.6, mouth: "smile", mouthScale: 1.35, brows: { ang: -0.42, height: -0.02 }, red: 1 }, coy: { eyes: "line", mouth: "smile", mouthScale: 0.9, brows: { ang: 0.15, height: 0.05 }, blush: 1 },
  wink: { eyes: "moon", lid: 0.7, mouth: "smirk", mouthTilt: -0.12, brows: { ang: 0.12, height: 0.05 }, wink: 1 }, smirk: { eyes: "moon", lid: 0.55, mouth: "smirk", mouthTilt: -0.12, brows: { ang: 0.08, height: 0.05 } }, pity: { eyes: "moon", lid: 0.6, mouth: "line", mouthScale: 0.001, brows: { ang: 0.42, height: 0.05 }, weep: 0 },
} as const satisfies Record<string, unknown>;
export type Who = { id: string; key?: string; /** the dressed person of this film in CAST (kiraak/wardrobe.ts), when it is not `id` */ as?: string; at: [number, number]; y?: number; yaw?: number; R?: Hand | Mix; L?: Hand | Mix; face?: Mood; look?: "cam" | V3 | [number, number]; tilt?: number; lean?: number; side?: number; up?: number; fwd?: number; w?: number; s?: number;
  /** feet given by hand: [right, up, forward, toe] in m from `at` */ feet?: [[number, number, number, number], [number, number, number, number]]; holdR?: string; holdL?: string; swing?: number; bend?: number; elbR?: V3; elbL?: V3;
  /** held with both hands, in the middle between them */ holdB?: string;
  /** feet in the world (m, y above the ground they stand on): the film's planted feet */ footW?: { R: FootW; L: FootW };
  /** this person has a line in this shot: keep the face turned to us */ says?: boolean;
  /** the open mouth of this frame while talking */ mouth?: KFace["talk"]; loud?: number; blink?: number; hop?: number;
  /** metres the drawing is pushed away from the lens without changing on screen: the kit draws a face 0.25 m in front of the real one, which must not land on a rail or a wall between us and the person */ deep?: number; /** seated on something this high (m): the skirt lies on it and only falls in front of the edge */ seat?: number };
/** how far a head may turn away from the lens (radians): past a three-quarter view the kit squeezes the eyes and the mouth onto the rim of the head and nobody can read them */
export const SIDE = { talk: 0.52, quiet: 0.74 };
const soft = (a: number, lim: number) => { const s = Math.sign(a), v = Math.abs(a), k = lim * 0.55; return v <= k ? a : s * (k + (lim - k) * (1 - Math.exp(-(v - k) / (lim - k)))); };
export const isMix = (h: Hand | Mix): h is Mix => Array.isArray(h[0]);
const { sin, cos } = Math, HANG: Hand = ["a", 0.24, -0.92, 0.1], clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), wrap = (a: number) => Math.atan2(sin(a), cos(a));
export const poseOf = (w: Who, cam: V3, wide: number, size: number): Pose3 => {
  // the kit scales a character from its feet (style.size): hands are asked for in the unscaled drawing
  const g = w.yaw ?? 0, o: V3 = [w.at[0] / D_SCALE, (w.y ?? 0) / D_SCALE, w.at[1] / D_SCALE], front: V3 = [sin(g), 0, cos(g)], right: V3 = [-cos(g), 0, sin(g)], m = 1 / D_SCALE;
  const st = w.w ?? 0.15, ss = w.s ?? 0.03, ft = w.feet ?? [[st, 0, ss, 0], [-st, 0, -ss, 0]];
  const foot = (f: [number, number, number, number], k: number): Foot => ({ p: [o[0] + (right[0] * f[0] + front[0] * f[2]) * m, o[1] + 0.034 + f[1] * m, o[2] + (right[2] * f[0] + front[2] * f[2]) * m], heading: g - k * 0.3, toe: f[3] });
  const LEG = 1.275;
  const c: V3 = [o[0] + front[0] * (w.fwd ?? 0) * m, o[1] + 1.2 + ((w.up ?? 0) + (w.hop ?? 0)) * m, o[2] + front[2] * (w.fwd ?? 0) * m];
  // a planted foot stays on its spot although the kit scales the drawing around the hips
  const fw = (f: FootW): Foot => ({ p: [c[0] + (f.p[0] * m - c[0]) / size, o[1] + 0.034 + (f.p[1] * m) / size, c[2] + (f.p[2] * m - c[2]) / size], heading: f.hd, toe: f.toe });
  const footR = w.footW ? fw(w.footW.R) : foot(ft[0], 1), footL = w.footW ? fw(w.footW.L) : foot(ft[1], -1);
  const low = c[1] - (w.footW ? 0.07 : 9);   // walking: the hips dip a little, a leg left far behind goes up on its toes instead of pulling the whole body down
  for (const [f, k] of [[footR, 1], [footL, -1]] as const) { const x = c[0] + right[0] * k * DIM.hipX, z = c[2] + right[2] * k * DIM.hipX, lim = f.p[1] + Math.sqrt(Math.max(0.3, LEG * LEG - (x - f.p[0]) ** 2 - (z - f.p[2]) ** 2)) - DIM.hipS; if (c[1] > lim) c[1] = Math.max(lim, low); }
  const le = w.lean ?? 0, sd = w.side ?? 0, lean: [number, number] = [front[0] * le + right[0] * sd, front[2] * le + right[2] * sd], up: V3 = [sin(lean[0]), cos(lean[0]) * cos(lean[1]), sin(lean[1])];
  const on = (r: number, u: number, f: number): V3 => [0, 1, 2].map((i) => c[i] + right[i] * r + up[i] * u + front[i] * f) as V3, ARM = (DIM.upperArm + DIM.forearm) * 0.98;
  let hy = 0, hn = 0; const hx = c[0] * D_SCALE, hz = c[2] * D_SCALE, eye = (o[1] + 3.0 * size) * D_SCALE;
  if (w.look) { if (w.look !== "cam" && w.look.length === 2) [hy, hn] = w.look as [number, number]; else { const P = w.look === "cam" ? cam : (w.look as V3), ex = P[0] - hx, ez = P[2] - hz; hy = clamp(wrap(Math.atan2(ex, ez) - g), -1.35, 1.35); hn = clamp(-Math.atan2(P[1] - eye, Math.hypot(ex, ez)) * 0.6, -0.4, 0.4); } }
  { const az = Math.atan2(cam[0] - hx, cam[2] - hz), rel = wrap(g + hy - az); hy = wrap(az + soft(rel, w.says ? SIDE.talk : SIDE.quiet) - g); }
  const one = ([k, a, b, d]: Hand, s: 1 | -1): V3 => { if (k === "a") { const sh = on(s * DIM.shoulderX, DIM.shoulderS, 0); return [0, 1, 2].map((i) => sh[i] + (right[i] * s * a + (i === 1 ? b : 0) + front[i] * d) * ARM) as V3; }
    if (k === "c") return on(s * a * DIM.rmax * wide, b * DIM.shoulderS, d * DIM.rmax * wide);
    if (k === "h") { const q = on(0, DIM.chin + 0.455, 0), y = g + hy; return [q[0] + (-cos(y) * s * a + sin(y) * d) * 0.5, q[1] + b * 0.5, q[2] + (sin(y) * s * a + cos(y) * d) * 0.5]; }
    const p: V3 = [a * m, b * m, d * m]; return [c[0] + (p[0] - c[0]) / size, o[1] + (p[1] - o[1]) / size, c[2] + (p[2] - c[2]) / size]; };
  const mixOf = (h: Hand | Mix): Mix => (isMix(h) ? h : [[1, h]]), sum = (h: Mix, f: (q: Hand) => V3): V3 => { const r: V3 = [0, 0, 0]; for (const [k, q] of h) { const p = f(q); for (let i = 0; i < 3; i++) r[i] += k * p[i]; } return r; };
  const R = mixOf(w.R ?? HANG), L = mixOf(w.L ?? HANG), hand = (h: Mix, s: 1 | -1) => sum(h, (q) => one(q, s)), pole = (h: Mix, k: number, u?: V3) => sum(h, (q) => pole1(q, k, u)), pole1 = (h: Hand, k: number, u?: V3): V3 => { const v: V3 = u ?? (h[0] === "c" ? (h[1] > 0.9 ? [k, 0.1, -0.3] : [k, -0.6, 0.1]) : h[0] === "h" ? [k, -0.5, 0.1] : [k * 0.8, -0.6, -0.5]); return local([0, 0, 0], g, v[0], v[1], v[2]); };
  return { hips: c, turn: g, lean, bend: [front[0] * (w.bend ?? 0), front[2] * (w.bend ?? 0)], head: { turn: g + hy, tilt: w.tilt ?? 0, dy: -0.09 * hn, faceY: 0.22 * hn, swing: w.swing ?? 0 }, footR, footL, handR: hand(R, 1), handL: hand(L, -1), elbowPoleR: pole(R, 1, w.elbR), elbowPoleL: pole(L, -1, w.elbL),
    kneePoleR: local([0, 0, 0], g, 0.4, 0, 1), kneePoleL: local([0, 0, 0], g, -0.4, 0, 1), face: { ...(FACES[w.face ?? "calm"] as unknown as KFace), ...(w.blink ? { blink: w.blink } : {}), ...(w.mouth && !("weep" in FACES[w.face ?? "calm"]) ? { mouth: "talk" as const, mouthScale: 1, talk: w.face === "alarm" || w.face === "scold" ? { w: Math.min(0.15, w.mouth.w) * (w.loud ?? 1), h: w.mouth.h * (w.loud ?? 1), round: 1 as const } /* a wide open mouth with teeth reads as laughing */ : { ...w.mouth, w: w.mouth.w * (w.loud ?? 1), h: w.mouth.h * (w.loud ?? 1) } } : {}) } };
};
