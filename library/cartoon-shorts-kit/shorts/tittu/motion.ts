// WHO DOES WHAT in "ఈ ఊరిలో ప్రేమ ఉంటేనే తిట్టగలరు", and the whole-body motion that does it. Same system as the kit's other films: a foot stays planted
// until the body has moved away and then takes one step, hips over the standing foot, a head that leads, arms that act on the words. Pure functions of the time.
import * as S from "./story";
import { blinkAt, talk, type Word } from "../../kit/character/motion";
import { type Hand, type Mix, type Mood, type Who, type FootW, type V3 } from "./pose";
import { WED, WELL } from "./world";
import WORDS from "./words.json";
const { sin, cos, abs, PI } = Math, { c01, lerp, sm, A, Z, s: on, e: off } = S;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), wrap = (a: number) => Math.atan2(sin(a), cos(a)), up = (x: number) => Math.max(0, sin(x));
export const back = (u: number) => { const x = c01(u) - 1; return 1 + 1.6 * x * x * x + 0.6 * x * x; };   // eases in, a little overshoot, settles
const mix3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

// ------------------------------------------------------------ what a body can do
export type St = { R: Hand; L: Hand; lean: number; side: number; up: number; hop: number; hy: number; hn: number; ht: number; w: number; s: number; fwd: number };
const NUM = ["lean", "side", "up", "hop", "hy", "hn", "ht", "w", "s", "fwd"] as const;
export type Ctx = { t: number; k: number; sw: number; sp: number; seed: number };
export const base = (o: Partial<St>): St => ({ R: ["a", 0.24, -0.92, 0.08], L: ["a", 0.24, -0.92, 0.08], lean: 0, side: 0, up: 0, hop: 0, hy: 0, hn: 0, ht: 0, w: 0.14, s: 0.03, fwd: 0, ...o });
export const HIP: Hand = ["c", 1.2, 0.3, 0.45], W = (p: V3): Hand => ["w", ...p], BAG: Hand = ["a", 0.5, -0.85, 0.03], STRAP: Hand = ["c", 0.72, 0.9, 1.25];
export const sob = (c: Ctx) => 0.5 + 0.5 * sin(c.t * 8.4 + c.seed * 2), FOLD: Hand = ["c", 0.15, 0.62, 1.6];
const WIND: Partial<St> = { R: ["a", 0.42, 0.78, -0.2], L: ["a", 0.5, 0.05, 0.5], lean: -0.14, side: -0.05, hn: -0.05, w: 0.13, s: -0.2 };
const RIM = 1.0;   // the hand on the stones of the well (m)
export const NW: [number, number] = [WELL - 0.36, -1.66];
export const POSE: Record<string, (c: Ctx) => St> = {
  hang: (c) => base({ R: ["a", 0.24 + 0.08 * c.sp, -0.92 + 0.2 * abs(c.sw), 0.06 + c.sw], L: ["a", 0.24 + 0.08 * c.sp, -0.92 + 0.2 * abs(c.sw), 0.06 - c.sw], side: 0.02 * sin(c.t * 1.4 + c.seed) }),
  // --- Ammamma
  throw: (c) => { const f = sm(0.12, S.THROW + 0.02, c.k), g = sm(S.THROW, S.THROW + 0.35, c.k), m = sin(PI * f); return base({ R: ["a", lerp(0.42, 0.2, f), lerp(0.78, 0.5, f) + 0.12 * m - 0.75 * g, lerp(-0.2, 0.8, f) - 0.25 * g], L: ["a", 0.5, lerp(0.05, -0.4, f), lerp(0.5, -0.35, f)], lean: lerp(-0.14, 0.3, f) - 0.12 * g, side: lerp(-0.05, 0.05, f), hn: lerp(-0.05, 0.1, f), w: 0.13, s: -0.2 }); },
  windup: (c) => { const d = sm(0, 0.42, c.k), r = sm(0.52, 1.2, c.k), D = base({ R: ["a", 0.1, -0.95, 0.5], L: ["c", 1.1, 0.1, 0.9], lean: 0.75, up: -0.24, hn: 0.1, w: 0.13, s: -0.2 }), U = base(WIND), H = base({ R: HIP, L: HIP, w: 0.13, s: -0.2 }), k = d * (1 - r), n = { ...U }; for (const q of NUM) n[q] = lerp(lerp(H[q], D[q], d), U[q], r); n.R = r > 0.001 ? ["a", lerp(0.1, 0.42, r), lerp(-0.95, 0.78, r), lerp(0.5, -0.2, r) + 0.5 * k * r] : D.R; return n; },
  scold: (c) => base({ R: ["a", 0.38, 0.42 + 0.14 * sin(c.k * 13), 0.5 + 0.1 * sin(c.k * 13 + 0.6)], L: HIP, lean: 0.12 + 0.03 * sin(c.k * 13), ht: 0.05 * sin(c.k * 6), hn: 0.05 * sin(c.k * 13), hop: 0.015 * abs(sin(c.k * 6.5)) }),
  inhale: (c) => { const k = sm(0.1, 2.0, c.k); return base({ R: ["c", 1.2 + 0.25 * k, 0.32 + 0.1 * k, 0.4 - 0.5 * k], L: ["c", 1.2 + 0.25 * k, 0.32 + 0.1 * k, 0.4 - 0.5 * k], lean: -0.05 - 0.2 * k, up: 0.035 * k, hn: -0.35 * k, ht: 0.03 * sin(c.t * 9) * k }); },
  blast: (c) => base({ R: ["a", 0.55, -0.35 + 0.03 * sin(c.t * 41), -0.35], L: ["a", 0.55, -0.35 + 0.03 * sin(c.t * 37), -0.35], lean: 0.3 + 0.015 * sin(c.t * 43), up: 0.02, hn: -0.05, ht: 0.03 * sin(c.t * 47), w: 0.17, s: 0.12 }),
  // --- crying town
  hanky: (c) => base({ R: ["h", 0.42 + 0.05 * sin(c.t * 5), -0.2, 1.9], L: ["c", 0.8, 0.45, 1.25], lean: 0.05, up: -0.012 * sob(c), hn: 0.08 + 0.06 * sob(c), side: 0.02 * sin(c.t * 2) }),
  sobbing: (c) => base({ R: ["c", 0.35, 0.74, 1.4], L: ["a", 0.28, -0.85, 0.12], lean: 0.07, up: -0.014 * sob(c), hn: 0.07 + 0.06 * sob(c), ht: 0.05 * sin(c.t * 2.1 + c.seed) }),
  wipe: (c) => base({ R: ["h", 0.6 - 0.14 * sin(c.t * 6), -0.12, 1.9], L: ["c", 0.75, 0.4, 1.25], lean: 0.05, up: -0.012 * sob(c), hn: 0.06 + 0.05 * sob(c) }),
  adore: (c) => base({ R: ["h", 0.62, -0.42, 1.8], L: ["c", 0.35, 0.72, 1.45], lean: 0.03, ht: 0.12 + 0.05 * sin(c.k * 3), hn: 0.03 + 0.04 * sob(c), up: -0.01 * sob(c) }),
  reading: (c) => base({ R: ["c", 1.12, 0.72, 1.95], L: ["c", 1.12, 0.72, 1.95], lean: -0.02, up: -0.01 * sob(c), hn: 0.12 + 0.05 * sob(c) }),
  // --- Suri
  strap: (c) => base({ R: STRAP, L: ["a", 0.26, -0.9 + 0.16 * abs(c.sw), 0.08 - c.sw], side: 0.02 * sin(c.t * 1.3), ht: 0.03 * sin(c.k * 2.2) }),
  tell: (c) => base({ R: STRAP, L: ["a", 0.42 + 0.08 * sin(c.k * 2.7), -0.3 + 0.18 * up(c.k * 3.7), 0.52 - 0.4 * c.sw], ht: 0.05 * sin(c.k * 2), hn: 0.04 * sin(c.k * 3.7) }),
  shrug: (c) => { const r = back(c.k / 0.35) * (1 - 0.4 * sm(0.8, 1.3, c.k)); return base({ R: ["a", 0.6, -0.2 + 0.3 * r, 0.42], L: ["a", 0.6, -0.2 + 0.3 * r, 0.42], lean: -0.03, up: 0.012 * r, ht: 0.14 * r }); },
  whisper: (c) => base({ R: ["h", 1.02, -0.5, 1.5], L: ["a", 0.3, -0.4, 0.45], lean: 0.12, hn: 0.06, ht: -0.08 + 0.02 * sin(c.k * 5) }),
  uneasy: (c) => base({ R: ["a", 0.42, -0.02 + 0.03 * sin(c.t * 9), 0.55], L: ["a", 0.42, 0.05 + 0.03 * sin(c.t * 9 + 1), 0.55], lean: -0.1, up: -0.015, ht: 0.03 * sin(c.t * 5) }),
  droop: (c) => base({ R: ["a", 0.22, -0.92, 0.14], L: ["a", 0.22, -0.92, 0.14], lean: 0.08, up: -0.015, hn: 0.16 + 0.02 * sin(c.t * 1.5), ht: 0.05 * sin(c.t * 0.9 + c.seed) }),
  bagdown: () => base({ R: BAG, L: ["c", 0.6, 0.5, 1.35], lean: 0.12, side: 0.1, up: -0.13, hn: 0.15, w: 0.13 }),
  bag: (c) => base({ R: BAG, L: STRAP, side: -0.03, up: -0.004 * abs(c.sw), ht: 0.02 * sin(c.t * 2) }),
  runbag: (c) => base({ R: BAG, L: ["a", 0.42, -0.1 - 0.3 * c.sw, 0.3 - 0.9 * c.sw], lean: 0.16, hn: 0.05 }),
  lamp: (c) => base({ R: STRAP, L: ["a", 0.42, -0.2 + 0.02 * sin(c.t * 3), 0.62], lean: 0.07, hn: 0.03, ht: 0.04 * sin(c.k * 1.6) }),
  window: (c) => base({ R: ["c", 0.6, 0.8, 1.1], L: ["h", 0.6 - 0.14 * sin(c.t * 5.5), -0.12, 1.9], lean: 0.05, up: -0.012 * sob(c), hn: 0.05 + 0.05 * sob(c), ht: 0.04 * sin(c.t * 2.3) }),
  sill: (c) => base({ R: ["c", 0.7, 0.7, 1.1], L: ["c", 0.7, 0.66, 1.1], lean: 0.06, up: -0.012 * sob(c), hn: 0.03 + 0.04 * sob(c), ht: 0.04 * sin(c.t * 1.8) }),
  // --- friends, moneylender, wedding
  tea: (c) => base({ R: ["a", 0.32, -0.32 + 0.03 * sin(c.k * 6), 0.6], L: ["a", 0.34, 0.3 + 0.12 * sin(c.k * 12), 0.52], lean: 0.1, hn: 0.05 * sin(c.k * 12), ht: 0.04 * sin(c.k * 6) }),
  tealaugh: (c) => base({ R: ["a", 0.36, -0.4, 0.55], L: ["c", 0.3, 0.45, 1.4], lean: -0.1 + 0.05 * sin(c.k * 14), up: 0.01 * sin(c.k * 14), hn: -0.12, ht: 0.05 * sin(c.k * 7) }),
  jab: (c) => base({ R: ["a", 0.32, 0.36 + 0.12 * sin(c.k * 12), 0.52], L: HIP, lean: 0.08, hn: 0.05 * sin(c.k * 12), ht: -0.04 * sin(c.k * 6) }),
  laugh: (c) => base({ R: ["c", 0.35, 0.45, 1.4], L: HIP, lean: -0.12 + 0.05 * sin(c.k * 14), up: 0.01 * sin(c.k * 14), hn: -0.14, ht: 0.06 * sin(c.k * 7) }),
  coo: (c) => base({ R: ["a", 0.55, -0.2, 0.42], L: ["a", 0.42, -0.32 + 0.05 * sin(c.k * 4), 0.5], lean: 0.1 + 0.02 * sin(c.k * 4), side: 0.008 * sin(c.t * 34), ht: 0.12 * sin(c.k * 2.4), hn: 0.04 * sin(c.k * 4.4) }),
  fume: (c) => base({ R: ["a", 0.55, -0.2, 0.42], L: ["a", 0.42, -0.34, 0.5], lean: 0.05, side: 0.012 * sin(c.t * 38), up: 0.006 * sin(c.t * 33), hn: 0.02 }),
  beg: (c) => base({ R: ["c", 0.16, 0.7 + 0.03 * sin(c.k * 8), 1.65], L: ["c", 0.16, 0.7 + 0.03 * sin(c.k * 8), 1.65], lean: 0.12, hn: -0.03 + 0.05 * sin(c.k * 8), ht: 0.08 }),
  shake: (c) => base({ R: ["c", 0.75, 0.62 + 0.03 * sin(c.t * 44), 1.4], L: ["c", 0.75, 0.62 + 0.03 * sin(c.t * 41), 1.4], side: 0.012 * sin(c.t * 40), lean: -0.05, up: -0.015, ht: 0.035 * sin(c.t * 46), hn: 0.03 * sin(c.t * 21) }),
  gone: (c) => base({ R: ["a", 0.24, -0.9, 0.12], L: ["h", 0.5, 0.3, 1.7], lean: 0.05, hn: 0.12, ht: 0.05 * sin(c.k * 2) }),
  // --- Nanna: soft, bowing, over-polite; at the well a different man
  fold: (c) => base({ R: FOLD, L: FOLD, lean: 0.1 + 0.03 * sin(c.t * 2.2), hn: 0.05 + 0.03 * sin(c.t * 2.2), up: -0.008 }),
  plead: (c) => base({ R: ["a", 0.3 + 0.04 * sin(c.k * 2.5), -0.3 + 0.07 * sin(c.k * 3), 0.52], L: ["c", 0.4, 0.68, 1.35], lean: 0.09, hn: 0.04 + 0.03 * sob(c), ht: 0.05 * sin(c.k * 1.7), up: -0.01 * sob(c) }),
  chair: (c) => base({ L: W(S.chairBack(c.t, 1)), R: ["a", 0.4, -0.5 + 0.1 * c01(c.k), 0.4], lean: 0.2, hn: 0.05 }),
  serve: (c) => base({ L: W(S.chairBack(c.t, 1)), R: ["a", 0.3, -0.3 + 0.03 * sin(c.k * 4), 0.68], lean: 0.24 + 0.03 * sin(c.k * 4), hn: 0.05 + 0.03 * sin(c.k * 4), ht: 0.06 }),
  well: (c) => { const j = up(c.k * 5.2); return base({ R: W([NW[0] - 0.42, RIM, -1.17]), L: W([NW[0] + 0.42, RIM, -1.21]), lean: 0.4 + 0.1 * j, side: 0.02 * sin(c.t * 21) * j, hn: 0.25 + 0.12 * j, ht: 0.04 * sin(c.k * 5.2), w: 0.17 }); },
  wellsoft: (c) => base({ R: W([NW[0] - 0.42, RIM, -1.17]), L: ["c", 0.45, 0.74, 1.35], lean: 0.32, hn: 0.12, ht: 0.12 + 0.03 * sin(c.k * 2), w: 0.17 }),
  rope: (c) => base({ R: W([S.ROPE_HAND[0], S.ROPE_HAND[1] - 0.05 * sin(c.k * 1.6), S.ROPE_HAND[2]]), L: W([WELL + 0.8, 1.0, -1.1]), lean: 0.5, hn: 0.34, ht: -0.05 + 0.03 * sin(c.k * 1.3), w: 0.17 }),
  mark: (c) => base({ R: W([WELL - 0.7, 0.99 - 0.1 * up(c.k * 7), -1.12]), L: W([WELL - 0.02, 1.0, -1.19]), lean: 0.93, hn: 0.3, ht: 0.05 * sin(c.k * 1.6), w: 0.17 }),
  wave: (c) => base({ R: ["a", 0.45, 0.62 + 0.05 * sin(c.k * 7), 0.2 + 0.05 * sin(c.k * 7)], L: ["c", 0.35, 0.7, 1.35], hn: -0.06, ht: 0.06 * sin(c.k * 3.5) }),
  runcry: (c) => base({ R: ["a", 0.38, 0.45 + 0.13 * sin(c.k * 12), 0.4], L: ["a", 0.42, -0.35 - 0.3 * c.sw, 0.2 - 1.1 * c.sw], lean: 0.17, hn: -0.05 + 0.04 * sin(c.k * 12), ht: 0.05 * sin(c.k * 6) }),
  freeze: (c) => base({ R: ["c", 0.4, 0.8, 1.4], L: ["a", 0.5, -0.45, 0.3], lean: -0.05, up: 0.006, ht: 0.03 * sin(c.k * 2) }),
  // --- the town
  clap: (c) => { const q = abs(sin(c.t * 9.5 + c.seed)); return base({ R: ["c", 0.1 + 0.62 * q, 0.76, 1.65], L: ["c", 0.1 + 0.62 * q, 0.76, 1.65], hop: 0.02 * abs(sin(c.t * 4.75 + c.seed)), ht: 0.07 * sin(c.t * 4.75 + c.seed), lean: -0.03 }); },
  pity: (c) => base({ R: ["h", 0.8, -0.28, 0.75], L: ["c", 0.3, 0.42, 1.3], ht: 0.14 + 0.07 * sin(c.t * 2.6 + c.seed), hn: 0.05, side: 0.03 * sin(c.t * 1.3 + c.seed) }),
  honey: (c) => base({ R: ["c", 0.14, 0.66, 1.62], L: ["c", 0.14, 0.66, 1.62], lean: 0.16 + 0.05 * sin(c.k * 5), hn: 0.06 + 0.05 * sin(c.k * 5), ht: 0.12 * sin(c.k * 2.5) }),
  angry: (c) => base({ R: ["a", 0.36, 0.4 + 0.12 * sin(c.k * 13), 0.45], L: HIP, lean: 0.12, side: 0.01 * sin(c.t * 36), hn: 0.03 }),
  lean: (c) => base({ R: ["a", 0.4, -0.1 + 0.08 * up(c.k * 4), 0.6], L: ["c", 0.9, 0.6, 1.1], lean: 0.18, hn: 0.05 * sin(c.k * 4), ht: 0.1 * sin(c.k * 2.2) }),
  ears: () => base({ R: W([S.BX - 0.25 - 0.2, 0.92, 2.53]), L: W([S.BX - 0.25 + 0.2, 0.92, 2.53]), lean: 0.16, up: -0.02, hn: 0.05 }),
  play: (c) => base({ R: ["a", 0.5, 0.35 + 0.15 * sin(c.k * 9), 0.2], L: ["a", 0.5, 0.35 - 0.15 * sin(c.k * 9), 0.2], hop: 0.05 * abs(sin(c.k * 6)), ht: 0.08 * sin(c.k * 4.5) }),
};

// ------------------------------------------------------------ the parts: who is where in each shot
export type Keyed<T> = [number, T][];
export type Look = "cam" | "front" | V3 | (string & {});   // a name = look at that person
export type Part = { id: string; sh: string[]; /** kiraak/film.ts: takes over from the earlier part of the same person at this second */ swap?: number; b?: number; at?: [number, number]; path?: [number, number, number][]; pos?: (t: number) => [number, number]; y?: number; ride?: boolean; yaw?: number | [number, number][]; beats: [number, string, number?][]; look?: Keyed<Look>; face: Keyed<Mood>; say?: string[]; loud?: number; /** seconds: on stage earlier or later than the shots it is written for (the camera is already or still travelling there) */ from?: number; to?: number; /** a spirit: `from` and `to` are the moments they come and go, inside a column of golden light (kiraak) */ soul?: boolean; R?: Keyed<string>; L?: Keyed<string>; B?: Keyed<string>; deep?: number;
  /** seated: `at` is where the hips are, on a seat this high (m); the feet stand on the floor in front of it, `out` m ahead */ sit?: { h: number; out?: number };
  /** a second name for the same person in one picture (two Suris) */ key?: string };
const a0 = { slip: 0, crowd: A("2 the crowd"), aunty: A("2 aunty"), rule: A("3 the rule"), honey: A("3 honey"), fr: A("4 friends"), sh: A("5 moneylender"), dg: A("5 danger"), wd: A("6 wedding"), gr: A("6 groom"), cx: A("6 cancelled"), hm: A("7 Suri"), wt: A("7 the waiter"), pt: A("7 pity"), en: A("8 enough"), ni: A("8 that night"), we: A("9 the shouts"), so: A("9 have you eaten"), mk: A("10 the marks"), wy: A("11 why"), bc: A("11 because"), bl: A("12 the bus leaves"), rn: A("13 running"), co: A("14 the conductor"), ap: A("14 applause"), cr: A("14 but I cry"), hr: A("15 the horn"), lo: S.LOOP };
const LAMP = "lantern", CASE = "suitcase:0:90", PAPER = "paper:-0.18:180", STOPPED = S.BX;
const LATE = a0.co + 1.0, GO1 = off("12") - 1.95, ON = off("12") + 0.1, R1 = S.STOP0 - 0.15, beside = (t: number) => S.busX(t) + 0.2 + 0.1 * sin((t - a0.rn) * 1.7);
/** Nanna along the road: he waves, he runs beside the window, the bus brakes and he overshoots to the door */
const NRUN = (t: number): [number, number] => { if (t < ON) return [lerp(0.42, beside(ON), sm(GO1, ON + 0.35, t) / sm(GO1, ON + 0.35, ON)), 2.35]; if (t < R1) return [beside(t), 2.35]; const T = LATE + 0.1 - R1, u = c01((t - R1) / T), x0 = beside(R1), v = ((beside(R1) - beside(R1 - 0.02)) / 0.02) * T, u2 = u * u, u3 = u2 * u; return [(2 * u3 - 3 * u2 + 1) * x0 + (u3 - 2 * u2 + u) * v + (3 * u2 - 2 * u3) * (STOPPED - 2.5), 2.35]; };
export const PARTS: Part[] = [
  // 1 the slipper
  { id: "ammamma", sh: ["1 slipper"], path: [[0, 0.62, -0.5], [1.25, 0.62, -0.5], [3.4, 0.68, 0.55]], yaw: -0.12, beats: [[0, "throw"], [1.0, "scold", 0.4]], look: [[0, "cam"]], face: [[0, "yell"]], say: ["1"], loud: 1.45, R: [[0, "slipper:0:0:-23"], [S.THROW, ""]] },
  { id: "kid", sh: ["1 slipper"], b: 2.75, path: [[0, -0.5, 0.9], [0.1, -0.5, 0.9], [2.75, -1.3, 5.0]], yaw: -0.2, beats: [[0, "runbag"]], look: [[0, "cam"], [0.9, [0.4, 1.6, 6]]], face: [[0, "nervous"], [0.95, "shock"], [1.5, "nervous"]], R: [[0, CASE]] },
  { id: "ammamma", sh: ["1 again"], at: [0.62, -0.5], yaw: -0.12, beats: [[0, "windup"]], look: [[0, [0.8, 0, 0.6]], [S.LOOP + 0.6, "cam"]], face: [[0, "yell"]], R: [[0, ""], [S.LOOP + 0.45, "slipper:0:0:-23"]] },
  { id: "kid", sh: ["1 again"], at: [-0.5, 0.9], yaw: -0.2, beats: [[0, "bag"], [S.LOOP + 0.9, "runbag", 0.5]], look: [[0, "cam"]], face: [[0, "nervous"]], R: [[0, CASE]] },
  // 2 the whole bus stand cries
  { id: "aunty", sh: ["2 the crowd", "2 aunty"], at: [-0.78, -2.3], yaw: 0.22, beats: [[0, "hanky"], [on("2b") + 0.15, "adore", 0.4]], look: [[0, "front"], [on("2b") - 0.2, "cam"]], face: [[0, "sob"], [on("2b"), "cry"]], say: ["2b"], loud: 1.1, R: [[0, "hanky"]] },
  { id: "farmer", sh: ["2 the crowd", "2 aunty"], at: [0.05, -2.2], yaw: 0, beats: [[0, "wipe"]], look: [[0, "front"]], face: [[0, "sob"]] },
  { id: "uncle", sh: ["2 the crowd"], at: [0.86, -2.35], yaw: -0.2, beats: [[0, "reading"]], look: [[0, [0.6, 1.2, 2]]], face: [[0, "sob"]], B: [[0, PAPER]] },
  { id: "girl", sh: ["2 the crowd", "2 aunty"], at: [-0.36, -3.35], yaw: 0.1, beats: [[0, "sobbing"]], look: [[0, "front"]], face: [[0, "cry"]] },
  { id: "conductor", sh: ["2 the crowd"], at: [0.55, -3.4], yaw: -0.1, beats: [[0, "wipe"]], look: [[0, "front"]], face: [[0, "cry"]] },
  // 3 the rule of the town
  { id: "suri", sh: ["3 the rule"], path: [[a0.rule, 7.9, 0.95], [a0.honey, 10.9, 0.95]], yaw: 1.2, beats: [[0, "tell"]], look: [[0, "cam"], [a0.rule + 1.5, [6.4, 1.3, 2.4]], [a0.rule + 2.2, "cam"]], face: [[0, "smirk"], [on("3a") + 1.4, "smile"]], say: ["3a"] },
  { id: "aunty", sh: ["3 the rule"], at: [5.3, 0.75], yaw: 1.35, beats: [[0, "scold"]], look: [[0, "front"]], face: [[0, "yell"]] },
  { id: "boy", sh: ["3 the rule"], at: [4.7, -0.5], yaw: 1.2, beats: [[0, "play"]], look: [[0, "cam"]], face: [[0, "happy"]] },
  { id: "farmer", sh: ["3 honey"], at: [2.35, -1.2], yaw: 0.72, beats: [[0, "angry"], [on("3b") + 1.0, "honey", 0.3]], look: [[0, [3.4, 1.35, -0.6]]], face: [[0, "rage"], [on("3b") + 0.95, "coy"]] },
  { id: "uncle", sh: ["3 honey"], at: [3.5, -1.2], yaw: -0.72, beats: [[0, "angry"], [on("3b") + 1.35, "honey", 0.3]], look: [[0, [2.4, 1.35, -0.6]]], face: [[0, "rage"], [on("3b") + 1.3, "coy"]] },
  // 4 best friends
  { id: "raju", sh: ["4 friends"], to: a0.sh + 0.55, at: [-9.72, -1.95], yaw: 0.5, beats: [[0, "tea"], [off("4a") + 0.1, "tealaugh", 0.35]], look: [[0, "suri"], [on("4c"), "cam"]], face: [[0, "yell"], [off("4a"), "happy"]], say: ["4a"], loud: 1.2, R: [[0, "glass"]] },
  { id: "suri", sh: ["4 friends"], to: a0.sh + 0.05, at: [-8.9, -2.15], beats: [[0, "strap"], [on("4c") - 0.1, "shrug", 0.3]], look: [[0, [-9.7, 1.4, -1]], [on("4b") - 0.3, [-8.1, 1.4, -1]], [on("4c") - 0.15, "cam"]], face: [[0, "smile"], [on("4b"), "happy"], [on("4c") - 0.1, "smile"]], say: ["4c"] },
  { id: "seenu", sh: ["4 friends"], to: a0.sh + 0.55, at: [-8.06, -1.95], yaw: -0.5, beats: [[0, "hang"], [on("4b") - 0.5, "laugh", 0.3], [on("4b"), "jab", 0.25], [off("4b"), "laugh", 0.3]], look: [[0, "suri"], [on("4c"), "cam"]], face: [[0, "smirk"], [on("4b") - 0.45, "happy"]], say: ["4b"], loud: 1.15 },
  // 5 the moneylender
  { id: "seth", sh: ["5 moneylender", "5 danger"], from: a0.sh - 0.45, at: [-16.2, -2.35], yaw: -0.4, beats: [[0, "coo"], [off("5a"), "fume", 0.3]], look: [[0, "suri"]], face: [[0, "rage"]], say: ["5a"], R: [[0, "stick:0:0:4"]], L: [[0, "ledger"]] },
  { id: "suri", sh: ["5 moneylender", "5 danger"], from: a0.sh + 0.05, at: [-17.4, -1.8], yaw: 0.4, beats: [[0, "uneasy"], [on("5b") - 0.1, "whisper", 0.25]], look: [[0, [-16.2, 1.45, -1.4]], [on("5b") - 0.15, "cam"]], face: [[0, "nervous"]], say: ["5b"] },
  // 6 the wedding
  { id: "bride", sh: ["6 wedding", "6 groom", "6 cancelled"], path: [[a0.cx, WED - 0.55, -2.0], [a0.cx + 0.25, WED - 0.55, -2.0], [a0.hm, WED - 1.3, -1.8]], y: 0.58, yaw: [[a0.cx, 0.5], [a0.cx + 0.45, -0.6]], beats: [[0, "beg"], [a0.cx, "sobbing", 0.45]], look: [[0, [WED + 0.5, 1.95, -1.5]], [a0.cx + 0.05, "front"]], face: [[0, "pity"], [a0.cx, "cry"]], say: ["6a"] },
  { id: "groom", sh: ["6 wedding", "6 groom", "6 cancelled"], at: [WED + 0.6, -2.0], y: 0.58, yaw: -0.3, beats: [[0, "shake"], [a0.cx + 0.2, "gone", 0.45]], look: [[0, [WED - 0.5, 1.95, -1.5]], [on("6b") - 0.1, "cam"], [on("6b") + 1.0, [WED - 0.5, 1.95, -1.0]], [a0.cx + 0.75, "cam"]], face: [[0, "nervous"], [a0.cx, "shock"], [a0.cx + 0.8, "sad"]], say: ["6b"] },
  // 7 home
  { id: "suri", sh: ["7 Suri", "7 the waiter"], to: a0.pt + 0.7, path: [[a0.wt, 19.0, -3.0], [a0.wt + 0.05, 19.0, -3.0], [a0.wt + 0.65, 19.12, -3.2]], yaw: [[a0.wt, -0.03], [a0.wt + 0.7, -0.8]], beats: [[0, "tell"], [on("7a") + 1.6, "droop", 0.5]], look: [[0, "cam"], [on("7a") + 1.4, "nanna"], [on("7a") + 2.3, "cam"], [a0.wt - 0.1, "nanna"], [on("7b") + 1.0, "cam"]], face: [[0, "deadpan"], [on("7a") + 1.6, "sad"]], say: ["7a"] },
  { id: "nanna", sh: ["7 Suri", "7 the waiter"], to: a0.pt + 0.7, path: [[a0.wt - 0.75, 17.95, -4.15], [a0.wt + 0.1, 17.7, -3.85], [a0.wt + 0.15, 17.7, -3.85], [a0.wt + 1.0, 17.62, -3.25]], yaw: [[a0.wt - 0.75, 0.3], [a0.wt + 0.1, 0.85]], beats: [[0, "fold"], [a0.wt - 0.35, "chair", 0.5], [a0.wt + 1.0, "serve", 0.45]], look: [[0, "suri"], [on("7a") + 1.5, "cam"], [a0.wt - 0.6, [18.4, 0.8, -3.9]], [a0.wt + 0.45, "suri"]], face: [[0, "tender"]], say: ["7b"] },
  { id: "aunty", sh: ["7 pity"], from: a0.pt - 0.4, at: [23.2, -6.0], y: 0.35, yaw: -0.8, beats: [[0, "pity"]], look: [[0, "cam"]], face: [[0, "pity"]], deep: 0.26 },
  { id: "farmer", sh: ["7 pity"], from: a0.pt - 0.4, at: [23.2, -6.95], y: 0.3, yaw: -0.8, beats: [[0, "pity"]], look: [[0, "cam"]], face: [[0, "cry"]], deep: 0.26 },
  { id: "girl", sh: ["7 pity"], from: a0.pt - 0.4, at: [23.2, -5.15], y: 0.35, yaw: -0.8, beats: [[0, "sobbing"]], look: [[0, "cam"]], face: [[0, "pity"]], deep: 0.26 },
  // 8 enough
  { id: "suri", sh: ["8 enough"], path: [[a0.en, 18.44, -2.72], [S.LIFT + 0.25, 18.44, -2.72], [a0.ni + 0.5, 18.52, -1.95]], yaw: 0.05, beats: [[0, "droop"], [on("8a") + 1.35, "bagdown", 0.6], [S.LIFT, "bag", 0.45]], look: [[0, [17.4, 1.2, 0]], [on("8a") + 0.5, "cam"], [on("8a") + 1.4, [18.0, 0.4, -2.2]], [S.LIFT + 0.1, "cam"]], face: [[0, "sad"], [on("8a") + 0.4, "deadpan"], [S.LIFT, "smirk"]], R: [[0, ""], [S.LIFT - 0.02, CASE]] },
  { id: "nanna", sh: ["8 enough"], at: [19.6, -4.55], yaw: -0.2, beats: [[0, "fold"]], look: [[0, "suri"]], face: [[0, "sad"]] },
  // 8-11 the old well
  { id: "suri", sh: ["8 that night", "9 the shouts", "9 have you eaten"], to: S.WELL_IN, path: [[a0.ni, WELL + 3.95, -2.5], [a0.we + 0.8, WELL + 1.02, -2.75]], yaw: [[a0.we, -0.95], [a0.we + 0.9, -0.35]], beats: [[0, "lamp"]], look: [[0, "front"], [a0.ni + 1.2, [WELL, 1.2, -1.2]]], face: [[0, "nervous"], [a0.ni + 1.5, "shock"], [on("9b"), "sad"]], L: [[0, LAMP]] },
  { id: "nanna", sh: ["8 that night", "9 the shouts", "9 have you eaten"], to: a0.mk + 0.62, at: NW, yaw: 0.05, beats: [[0, "well"], [off("9a") + 0.05, "wellsoft", 0.6]], look: [[0, "front"]], face: [[0, "shout"], [off("9a") + 0.1, "sad"], [on("9b") - 0.1, "tender"]], say: ["9a", "9b"], loud: 1.3, deep: 0.26 },
  { id: "nanna", sh: ["10 the marks"], from: a0.mk + 0.62, to: S.WELL_UP, at: [WELL - 0.34, -1.55], y: 0.4, beats: [[0, "mark"]], look: [[0, [WELL - 0.3, 0.2, -0.9]], [on("10") + 2.0, "front"]], face: [[0, "sad"], [on("10") + 2.4, "cry"]] },
  { id: "suri", sh: ["10 the marks"], from: a0.mk + 0.62, to: S.WELL_UP, at: [WELL + 0.46, -1.6], y: 0.4, yaw: -0.05, beats: [[0, "rope"]], look: [[0, [WELL + 0.1, 0.0, -0.6]]], face: [[0, "shock"], [on("10") + 1.7, "sad"], [on("10") + 3.0, "cry"]] },
  { id: "nanna", sh: ["11 why", "11 because"], from: S.WELL_UP, at: [WELL - 0.62, 2.1], yaw: 0.6, beats: [[0, "fold"], [on("11b") + 1.4, "plead", 0.5], [off("11b") - 0.9, "sobbing", 0.5]], look: [[0, "suri"], [on("11b") - 0.35, [WELL - 0.2, 0.7, 3.2]], [on("11b") + 1.4, [WELL + 0.55, 1.4, 3.9]]], face: [[0, "sad"], [on("11b") + 0.2, "cry"]], say: ["11b"] },
  { id: "suri", sh: ["11 why", "11 because"], from: S.WELL_UP, at: [WELL + 0.66, 2.1], yaw: -0.6, beats: [[0, "plead"], [on("11b"), "droop", 0.6]], look: [[0, "nanna"]], face: [[0, "sad"], [on("11b") + 2.6, "cry"]], say: ["11a"] },
  // 12-15 the bus
  { id: "suri", sh: ["12 the bus leaves", "13 running", "14 the conductor", "14 applause", "14 but I cry", "15 the horn"], pos: (t) => [S.busX(t) - 1.05, 0.7], ride: true, y: 0.69, yaw: 0, beats: [[0, "sill"], [a0.cr, "sill"]], look: [[0, "nanna"], [a0.cr + 0.1, "cam"], [a0.hr, [S.BX - 1.3, 1.2, 2.4]]], face: [[0, "sad"], [a0.bl + 1.6, "cry"], [a0.rn, "sob"], [a0.ap, "cry"], [a0.cr, "sob"], [a0.hr, "cry"], [S.HORN, "shock"], [S.HORN_END, "tender"]], deep: 0.26 },
  { id: "nanna", sh: ["12 the bus leaves", "13 running", "14 the conductor", "14 applause"], to: a0.hr - 0.4, pos: NRUN, yaw: [[a0.bl, -0.35], [off("12") - 2.0, -0.35], [off("12") - 1.5, -1.0], [LATE - 0.1, -1.0], [LATE + 0.5, -0.35]], beats: [[0, "wave"], [off("12") - 1.85, "runcry", 0.45], [LATE - 0.1, "freeze", 0.45], [a0.ap + 0.3, "sobbing", 0.45]],
    look: [[0, "suri"], [off("12") - 1.7, "front"], [a0.rn, [-99, 4, 40]], [on("13") + 1.0, "cam"], [on("13") + 1.9, [-99, 6, 40]], [LATE, [STOPPED - 3.35, 1.95, 1.3]], [off("14a") - 0.7, "cam"]], face: [[0, "tender"], [off("12") - 2.2, "cry"], [off("12") - 1.5, "sob"], [LATE, "shock"], [a0.ap + 0.2, "cry"]], say: ["13"], loud: 1.25 },
  { id: "conductor", sh: ["12 the bus leaves", "13 running", "14 the conductor", "14 applause", "14 but I cry"], pos: (t) => [S.busX(t) - 3.35, 0.98], ride: true, y: 0.86, yaw: 0.3, beats: [[0, "lean"], [a0.ap, "clap", 0.45]], look: [[0, "nanna"], [a0.ap, "cam"]], face: [[0, "smile"], [a0.co - 0.2, "smirk"], [a0.ap, "happy"]], say: ["14a"], L: [[0, "tickets"], [a0.ap, ""]] },
  // the town comes running, claps, and makes way for the camera
  ...([["farmer", -5.8, -4.05, -4.6, 2.2, 0.3, "happy"], ["raju", -5.1, -3.38, -3.9, 2.6, 0.25, "happy"], ["aunty", -0.1, -1.62, -2.0, 2.55, -0.25, "cry"], ["girl", 0.7, -0.78, 0.35, 2.2, -0.3, "happy"]] as [string, number, number, number, number, number, Mood][]).map(([id, x0, x1, x2, z, yaw, f]): Part => ({ id, sh: ["14 applause"], from: a0.ap - 0.55, to: a0.hr - 0.42, path: [[a0.ap - 0.55, STOPPED + x0, z], [a0.ap + 0.65, STOPPED + x1, z], [a0.cr - 0.45, STOPPED + x1, z], [a0.cr + 0.3, STOPPED + x2, z]], yaw, beats: [[0, "clap"]], look: [[0, "cam"]], face: [[0, f]] })),
  { id: "ammamma", sh: ["15 the horn"], from: a0.hr - 0.4, path: [[a0.hr - 0.4, S.BX - 2.5, 2.35], [a0.hr + 0.45, S.BX - 1.3, 2.35]], yaw: 0.12, beats: [[0, "hang"], [a0.hr + 0.4, "inhale", 0.5], [S.HORN - 0.14, "blast", 0.2], [S.HORN_END, "windup", 0.3]], look: [[0, "front"], [S.HORN - 0.15, "cam"], [S.HORN_END + 0.1, [S.BX - 1.2, 0, 3.2]]], face: [[0, "coy"], [S.HORN - 0.12, "shout"], [S.HORN_END, "smirk"], [S.HORN_END + 0.6, "yell"]], R: [[0, ""], [S.HORN_END + 0.45, "slipper:0:0:-23"]] },
  { id: "boy", sh: ["15 the horn"], from: a0.hr - 0.4, at: [S.BX - 0.25, 2.4], yaw: 0, beats: [[0, "hang"]], look: [[0, "ammamma" as Look], [S.HORN - 0.1, "cam"]], face: [[0, "smile"], [S.HORN - 1.0, "nervous"], [S.HORN, "shock"], [S.HORN_END + 0.3, "smile"]] },
  { id: "uncle", sh: ["15 the horn"], from: a0.hr - 0.4, at: [S.BX - 0.25, 2.04], yaw: 0, beats: [[0, "ears"]], look: [[0, [S.BX - 1.3, 1.2, 2.6]], [S.HORN - 0.4, "cam"]], face: [[0, "nervous"], [S.HORN_END + 0.3, "sad"]] },
];
const track = (K: [number, number][], t: number) => { if (t <= K[0][0]) return K[0][1]; for (let i = 0; i + 1 < K.length; i++) if (t < K[i + 1][0]) return lerp(K[i][1], K[i + 1][1], sm(K[i][0], K[i + 1][0], t)); return K[K.length - 1][1]; };
const trap = (u: number) => { const e = 0.25, k = 1 / (1 - e); u = c01(u); return u < e ? (k * u * u) / (2 * e) : u < 1 - e ? k * (u - e / 2) : 1 - (k * (1 - u) ** 2) / (2 * e); };
const along = (K: [number, number, number][], t: number): [number, number] => { if (t <= K[0][0]) return [K[0][1], K[0][2]]; for (let i = 0; i + 1 < K.length; i++) if (t < K[i + 1][0]) { const u = trap((t - K[i][0]) / (K[i + 1][0] - K[i][0])); return [lerp(K[i][1], K[i + 1][1], u), lerp(K[i][2], K[i + 1][2], u)]; } const e = K[K.length - 1]; return [e[1], e[2]]; };

type Span = Part & { a: number; e: number; n: number };
type Foot = FootW;
type Sim = { t0: number; F: { R: Foot; L: Foot }[] };
/** THE ENGINE, one per film: who does what (`parts`), the recorded words, when each shot starts (A) and ends (Z), and poses only this film has */
export const stage = (o: { parts: Part[]; words: unknown; A: (n: string) => number; Z: (n: string) => number; poses?: Record<string, (c: Ctx) => St> }) => {
const poses = { ...POSE, ...o.poses };
// ------------------------------------------------------------ the parts at one moment
const placeAt = (pt: Span, t: number): { x: number; z: number; yaw: number } => { const tt = clamp(t, pt.a, pt.e - 1e-3), q = pt.pos ? pt.pos(tt) : pt.path ? along(pt.path, tt) : pt.at!; return { x: q[0], z: q[1], yaw: typeof pt.yaw === "number" ? pt.yaw : pt.yaw ? track(pt.yaw, tt) : 0 }; };
const SPANS: Span[] = o.parts.map((p, n) => ({ ...p, n, a: p.from ?? Math.min(...p.sh.map(o.A)), e: p.to ?? Math.min(p.b ?? 1e9, Math.max(...p.sh.map(o.Z))) }));
const keyed = <T,>(K: Keyed<T>, t: number): T => { let v = K[0][1]; for (const [t0, x] of K) if (t >= t0) v = x; return v; };
// ------------------------------------------------------------ feet: they stand still until the body has moved away, then take one step
const SIMS = new Map<string, Sim>(), DT = 1 / 120;
const stanceOf = (pt: Span, t: number) => { let i = 0; while (i + 1 < pt.beats.length && pt.beats[i + 1][0] <= t) i++; const a = poses[pt.beats[i][1]]({ t, k: 0, sw: 0, sp: 0, seed: 0 }); return [a.w, a.s]; };
const simulate = (pt: Span): Sim => {
  const id = pt.id, key = `${id}|${pt.n}`, had = SIMS.get(key); if (had) return had;
  const side = id.length % 2 ? 1 : -1;
  const here = (t: number): V3 => { const q = placeAt(pt, t); return [q.x, q.z, q.yaw]; };
  const rest = (k: 1 | -1, t: number): V3 => { const [x, z, g] = here(t), [w, s] = stanceOf(pt, Math.min(t, pt.e - 1e-3)), f = k === side ? s : -s; return [x - cos(g) * k * w + sin(g) * f, z + sin(g) * k * w + cos(g) * f, g - k * 0.32]; };
  type A = { p: V3; a: V3; b: V3; t0: number; d: number; on: boolean; lift: number };
  const mk = (k: 1 | -1): A => ({ p: rest(k, pt.a), a: rest(k, pt.a), b: rest(k, pt.a), t0: 0, d: 0.2, on: false, lift: 0 }), R = mk(1), L = mk(-1), F: Sim["F"] = []; let last = 0;
  const spd = (t: number) => { const a = here(t - 0.04), b = here(t + 0.04); return Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.08; };
  const q0 = here(pt.a), q1 = here(pt.a + 0.1), dx = (q1[0] - q0[0]) / 0.1, dz = (q1[1] - q0[1]) / 0.1;
  if (Math.hypot(dx, dz) > 0.5) { R.p = [R.p[0] - dx * 0.1, R.p[1] - dz * 0.1, R.p[2]]; L.p = [L.p[0] + dx * 0.08, L.p[1] + dz * 0.08, L.p[2]]; }
  for (let n = 0; n <= Math.ceil((pt.e - pt.a) / DT) + 2; n++) {
    const t = pt.a + n * DT, sp = Math.max(spd(t), spd(t + 0.1)), go = sp > 0.15;
    for (const f of [R, L]) if (f.on && t >= f.t0 + f.d) { f.on = false; f.p = f.b; }
    if (!R.on && !L.on && !pt.ride) {
      const d = go ? clamp(0.34 / Math.max(1, sp * 0.8), 0.12, 0.27) : 0.26;
      const err = (f: A, k: 1 | -1) => { const q = rest(k, t + (go ? d : 0.12)); return Math.hypot(q[0] - f.p[0], q[1] - f.p[1]) + 0.16 * abs(wrap(q[2] - f.p[2])) + (last === k ? -0.04 : 0); };
      const e1 = err(R, 1), e2 = err(L, -1), k: 1 | -1 = e1 >= e2 ? 1 : -1, f = k === 1 ? R : L;
      if (Math.max(e1, e2) > (go ? 0.1 : 0.06)) { const q = rest(k, t + d * (go ? 2 : 1)); f.on = true; f.t0 = t; f.d = d; f.a = f.p; f.b = [q[0], q[1], f.p[2] + wrap(q[2] - f.p[2])]; f.lift = Math.min(0.16, 0.05 + 0.3 * Math.hypot(f.b[0] - f.a[0], f.b[1] - f.a[1])); last = k; }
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
const LINES: Record<string, Word[]> = {}; for (const w of o.words as { w: string; s: number; e: number; line: string; lat: string }[]) (LINES[w.line] ??= []).push({ t: w.lat, f0: Math.round(w.s * 30), f1: Math.max(Math.round(w.s * 30) + 2, Math.round(w.e * 30)) });
/** the open mouth of one frame: the kit's mouth shapes, averaged over five frames, so that it never snaps open or shut for a single one; between two words of a line it rests nearly closed instead of falling back to the face of the mood */
const speak = (f: number, own: Word[]): Who["mouth"] | null => { const lines: [number, number][] = []; for (const w of own) { const q = lines[lines.length - 1]; if (q && w.f0 - q[1] < 14) q[1] = Math.max(q[1], w.f1); else lines.push([w.f0, w.f1]); } if (!lines.some(([a, b]) => f >= a - 1 && f <= b + 1)) return null;
  let w = 0, h = 0, best = -1, m = talk(f, own).mouth; [1, 2, 3, 2, 1].forEach((k, i) => { const q = talk(f + i - 2, own).mouth; w += (k * q.w) / 9; h += (k * q.h) / 9; const v = k * (0.02 + q.h); if (v > best) { best = v; m = q; } }); return { ...m, w, h: Math.max(h, 0.018) }; };
const perform = (t: number, camPos: V3): Who[] => {
  const here = SPANS.filter((p) => t >= p.a - 1e-6 && t < p.e - 1e-6), F0 = Math.round(t * S.FPS);
  const where = (id: string): V3 => { const p = here.find((q) => q.id === id); if (!p) return [0, 1.4, 0]; const q = placeAt(p, t); return [q.x, (p.y ?? 0) + (id === "ammamma" ? 1.15 : 1.4), q.z]; };
  return here.map((pt): Who => {
    const id = pt.id, seed = hash(id) % 7, F = footAt(simulate(pt), t), { x, z, yaw } = placeAt(pt, t), pos = (u: number) => { const q = placeAt(pt, u); return [q.x, q.z]; }, still = !!pt.ride || !!pt.sit, sit = pt.sit, seat = sit ? sit.h - 0.6 + 0.04 : 0;
    const p0 = pos(t - 0.05), p1 = pos(t + 0.05), vx = still ? 0 : (p1[0] - p0[0]) / 0.1, vz = still ? 0 : (p1[1] - p0[1]) / 0.1, sp = Math.hypot(vx, vz), vf = vx * sin(yaw) + vz * cos(yaw), dir = sp > 0.1 ? [vx / sp, vz / sp] : [sin(yaw), cos(yaw)];
    const ahead = (f: FootW) => (f.p[0] - x) * dir[0] + (f.p[2] - z) * dir[1], sw = clamp((ahead(F.L) - ahead(F.R)) * 1.2, -0.6, 0.6) * c01(sp * 1.5), ctx = (k: number): Ctx => ({ t, k, sw, sp: c01(sp / 1.5), seed });
    let cur: (St & { mR: Mix; mL: Mix }) | null = null;
    for (const [t0, name, d0 = 0] of pt.beats) { const d = d0 && Math.max(d0, d0 < 0.25 ? d0 : 0.42), tb = t0 < pt.a ? pt.a : t0; if (tb > t + 1e-6) break; const n = poses[name](ctx(t - tb)), k = d ? back((t - tb) / d) : 1, a = cur; if (!a || t - tb >= d) { cur = { ...n, mR: [[1, n.R]], mL: [[1, n.L]] }; continue; }
      const mx = (p: Mix, h: Hand): Mix => [...p.map(([c, q]): [number, Hand] => [c * (1 - k), q]), [k, h]], m = { ...n, mR: mx(a.mR, n.R), mL: mx(a.mL, n.L) }; for (const q of NUM) m[q] = lerp(a[q], n[q], k); cur = m; }
    const q = cur!, breath = sin(t * 1.7 + seed), eyeY = (pt.y ?? 0) + seat + (id === "boy" ? 0.95 : id === "ammamma" ? 1.2 : 1.42);
    const LK: Keyed<Look> = pt.look ?? [[0, "front"]], tgt = (l: Look): [number, number] => { if (l === "front") return [0, 0]; const P = l === "cam" ? camPos : typeof l === "string" ? where(l) : l, ex = P[0] - x, ez = P[2] - z; return [clamp(wrap(Math.atan2(ex, ez) - yaw), -1.2, 1.2), clamp(-Math.atan2(P[1] - eyeY, Math.hypot(ex, ez)) * 0.6, -0.4, 0.35)]; };
    let hd = tgt(LK[0][1]); for (const [t0, l] of LK.slice(1)) if (t > t0) { const k = sm(t0, t0 + 0.32, t), n = tgt(l); hd = [lerp(hd[0], n[0], k), lerp(hd[1], n[1], k)]; }
    const air = still ? 0 : F.R.p[1] > 0.004 ? -1 : F.L.p[1] > 0.004 ? 1 : 0, shift = air * 0.022 * Math.min(1, (F.R.p[1] + F.L.p[1]) * 18), sd = shift + (sp < 0.2 && !still ? 0.012 * sin(t * 1.1 + seed) : 0) - 0.12 * q.side;
    const own = (pt.say ?? []).flatMap((l) => LINES[l] ?? []), m = own.length ? speak(F0, own) : null, blinks = Array.from({ length: 40 }, (_, i) => Math.round((hash(id) * 7) % 50) + i * 97 + (i % 3) * 23);
    const rf = (f: FootW, k: 1 | -1): FootW => sit ? { p: [x - cos(yaw) * k * 0.1 + sin(yaw) * (sit.out ?? 0.3), 0, z + sin(yaw) * k * 0.1 + cos(yaw) * (sit.out ?? 0.3)], hd: yaw - k * 0.25, toe: 0 } : still ? { p: [x - k * 0.13, q.hop, z + 0.02], hd: yaw - k * 0.3, toe: 0 } : { ...f, p: [f.p[0], f.p[1] + q.hop, f.p[2]], toe: f.toe + (q.hop > 0.015 ? 0.5 * c01(q.hop * 12) : 0) };
    const pick = (K?: Keyed<string>) => (K ? keyed(K, t) : "") || undefined;
    return { id, key: pt.key, at: [x - cos(yaw) * sd, z + sin(yaw) * sd], y: pt.y, yaw, R: q.mR, L: q.mL, face: keyed(pt.face, t), look: [hd[0] + q.hy, hd[1] + q.hn], tilt: q.ht + 0.02 * breath, lean: q.lean + 0.05 * clamp(vf, -1.8, 1.8), side: q.side + 0.4 * shift + 0.03 * clamp(-vx * cos(yaw) + vz * sin(yaw), -1.8, 1.8), up: seat + q.up + 0.004 * breath, hop: q.hop, fwd: q.fwd,
      footW: { R: rf(F.R, 1), L: rf(F.L, -1) }, holdR: pick(pt.R), holdL: pick(pt.L), holdB: pick(pt.B), says: !!pt.say, mouth: m ?? undefined, loud: pt.loud, blink: blinkAt(F0, blinks), swing: sw * 0.6, deep: pt.deep, seat: sit?.h };
  });
};
return { perform };
};
export const { perform } = stage({ parts: PARTS, words: WORDS, A, Z });
/** things that stand on the ground for a while: [what, where (m), turn] */
export const loose = (t: number): [string, V3, number][] => S.SHOTS[S.shotAt(t)].n === "8 enough" && t < S.LIFT - 0.02 ? [["suitcase", [S.CASE_AT[0], S.CASE_AT[1], S.CASE_AT[2]], PI / 2]] : [];
