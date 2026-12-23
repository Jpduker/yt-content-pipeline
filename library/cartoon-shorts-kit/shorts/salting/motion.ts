// WHO DOES WHAT in the mine story, and the whole-body motion that does it (the harbour film's motion system: planted feet that only move
// by taking a step, hips over the standing foot, a head that leads, arms that act on the words). Calmer than the harbour film (Vivek 2026-12-18:
// "sometimes cast moves too fast"): slower blends, smaller idle swings, walks at an easy pace. Pure functions of the time.
import * as S from "./story";
import { local, DIM, type Pose3, type Face as KFace } from "../../kit/character/skeleton";
import { blinkAt } from "../../kit/character/motion";
type V3 = [number, number, number];
const sin = Math.sin, cos = Math.cos, abs = Math.abs, PI = Math.PI;
const c01 = S.c01, lerp = S.lerp, sm = S.sm, clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const mix3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const back = (u: number) => { const x = c01(u) - 1; return 1 + 1.6 * x * x * x + 0.6 * x * x; };   // eases in, a little overshoot, settles
const wrap = (a: number) => Math.atan2(sin(a), cos(a)), up = (x: number) => Math.max(0, sin(x));

// ------------------------------------------------------------ faces
export type Face = "neutral" | "smug" | "happy" | "worried" | "shock" | "grin" | "laugh" | "angry" | "nervous" | "focus" | "sad" | "wince" | "wink";
const FACES: Record<Face, KFace & Record<string, unknown>> = {
  neutral: { eyes: "moon", lid: 0.8, mouth: "line", brows: { ang: 0, height: 0 } },
  smug: { eyes: "moon", lid: 0.5, mouth: "smirk", mouthTilt: -0.1, brows: { ang: 0.08, height: 0.03 } },
  happy: { eyes: "O", mouth: "smile", brows: { ang: 0.1, height: 0.04 }, blush: 0.6 },
  worried: { eyes: "O", mouth: "wavy", brows: { ang: 0.34, height: 0.05 } },
  nervous: { eyes: "O", mouth: "teeth", mouthOpen: 0.5, mouthScale: 0.9, brows: { ang: 0.36, height: 0.06 }, sweat: 1 },
  shock: { eyes: "O", mouth: "o", mouthOpen: 1, brows: { ang: 0.22, height: 0.11 } },
  grin: { eyes: "arc", mouth: "laugh", mouthOpen: 0.7, brows: { ang: 0.14, height: 0.05 }, blush: 0.5 },
  laugh: { eyes: "line", mouth: "laugh", mouthOpen: 1, mouthScale: 1.2, brows: { ang: 0.18, height: 0.07 }, blush: 0.8 },
  angry: { eyes: "moon", lid: 0.62, mouth: "wavy", brows: { ang: -0.32, height: -0.02 }, anger: 1 },
  focus: { eyes: "moon", lid: 0.55, mouth: "line", mouthScale: 0.7, brows: { ang: -0.18, height: -0.01 } },
  sad: { eyes: "moon", lid: 0.7, mouth: "wavy", mouthScale: 0.8, brows: { ang: 0.3, height: 0.02 } },
  wince: { eyes: "line", mouth: "teeth", mouthOpen: 0.7, brows: { ang: -0.3, height: -0.02 } },
  wink: { eyes: "moon", lid: 0.55, mouth: "smirk", mouthTilt: -0.12, brows: { ang: 0.12, height: 0.04 }, wink: 1 },
};

// ------------------------------------------------------------ hands: where a hand wants to be
// a: arm lengths from its own shoulder [outward, up, forward] · c: on the trunk [outward half widths, 0 hip..1 shoulder, forward half depths]
// h: head radii from the middle of the head [outward, up, forward] · w: a point in the world (metres)
export type Hand = ["a" | "c" | "h" | "w", number, number, number];
export type Mix = [number, Hand][];
type St = { R: Hand; L: Hand; lean: number; side: number; up: number; hop: number; hy: number; hn: number; ht: number; w: number; s: number; tap: number; fwd: number };
const NUM = ["lean", "side", "up", "hop", "hy", "hn", "ht", "w", "s", "tap", "fwd"] as const;
type Ctx = { t: number; k: number; sw: number; sp: number; seed: number; W: Record<string, V3> };
const base = (o: Partial<St>): St => ({ R: ["a", 0.2, -0.93, 0.08], L: ["a", 0.2, -0.93, 0.08], lean: 0, side: 0, up: 0, hop: 0, hy: 0, hn: 0, ht: 0, w: 0.15, s: 0.03, tap: 0, fwd: 0, ...o });
const HIP: Hand = ["c", 1.2, 0.35, 0.4];
const W = (c: Ctx, k: string, d: V3 = [0, 0, 0]): Hand => { const p = c.W[k] ?? [0, 1, 0]; return ["w", p[0] + d[0], p[1] + d[1], p[2] + d[2]]; };
const SIT = { up: -0.26, fwd: -0.1 };   // hips on a 0.42 m crate top, the feet on the floor in front of it

const POSE: Record<string, (c: Ctx) => St> = {
  hang: (c) => base({ R: ["a", 0.2 + 0.08 * c.sp, -0.93 + 0.2 * abs(c.sw), 0.06 + c.sw], L: ["a", 0.2 + 0.08 * c.sp, -0.93 + 0.2 * abs(c.sw), 0.06 - c.sw], side: 0.02 * sin(c.t * 1.4 + c.seed) }),
  run: (c) => base({ R: ["a", 0.28, -0.45 + 0.35 * c.sw, 0.25 + 1.4 * c.sw], L: ["a", 0.28, -0.45 - 0.35 * c.sw, 0.25 - 1.4 * c.sw], lean: 0.28, hn: 0.1 }),
  runcase: (c) => base({ R: ["a", 0.18, -0.85, 0.12 + 0.5 * c.sw], L: ["a", 0.28, -0.45 - 0.35 * c.sw, 0.25 - 1.4 * c.sw], lean: 0.26, hn: 0.1 }),
  runhat: (c) => base({ R: ["h", 0.25, 1.05, 0.15], L: ["a", 0.28, -0.45 - 0.35 * c.sw, 0.25 - 1.4 * c.sw], lean: 0.26, hn: 0.12 }),
  crossed: (c) => base({ R: ["c", -0.55, 0.74, 1.26], L: ["c", -0.55, 0.62, 1.31], lean: -0.06, side: 0.025 * sin(c.k * 1.6 + c.seed), tap: up(c.k * 9 + c.seed) * (sin(c.k * 1.2 + c.seed) > 0.2 ? 1 : 0), w: 0.16 }),
  hips: (c) => base({ R: HIP, L: HIP, lean: -0.05, side: 0.06 * sin(c.k * 1.9), ht: 0.08 * sin(c.k * 1.9 + 0.6), w: 0.18 }),
  shrug: (c) => { const r = back(c.k / 0.35) * (1 - 0.3 * sm(1.0, 1.5, c.k)); return base({ R: ["a", 0.62, -0.15 + 0.3 * r, 0.42], L: ["a", 0.62, -0.15 + 0.3 * r, 0.42], lean: -0.04, up: -0.04 + 0.045 * r, ht: 0.18 * r, hn: -0.05, w: 0.17 }); },
  talk: (c) => base({ R: ["a", 0.42 + 0.1 * sin(c.k * 3.1), -0.25 + 0.16 * up(c.k * 4.2), 0.55], L: HIP, lean: 0.03, side: -0.04, ht: 0.06 * sin(c.k * 2.2), hn: 0.05 * sin(c.k * 4.2), w: 0.17 }),
  talk2: (c) => base({ R: ["a", 0.5 + 0.08 * sin(c.k * 3), -0.2 + 0.14 * up(c.k * 3.8), 0.5], L: ["a", 0.5 - 0.08 * sin(c.k * 3.4), -0.28 + 0.12 * up(c.k * 3.8 + 1), 0.48], lean: 0.02, ht: 0.06 * sin(c.k * 2), hn: 0.05 * sin(c.k * 3.8), w: 0.17 }),
  nod: (c) => base({ R: ["c", 0.5, 0.45, 1.3], L: ["c", 0.5, 0.42, 1.3], lean: 0.05, hn: 0.15 * sin(c.k * 13), up: -0.02 * abs(sin(c.k * 13)), w: 0.15 }),
  cover: (c) => base({ R: ["h", 0.62, 0.55, 0.2], L: ["h", 0.62, 0.55, 0.2], lean: -0.16, up: -0.04, hy: 0.1 * sin(c.k * 9), hn: 0.1, w: 0.17 }),
  rub: (c) => base({ R: ["h", 0.4 + 0.08 * sin(c.k * 10), 0.95, 0.1], L: HIP, lean: 0.06, hn: 0.12, ht: 0.06 * sin(c.k * 5), w: 0.16 }),
  laugh: (c) => base({ R: ["c", 0.2, 0.35, 1.4], L: ["c", 0.3, 0.4, 1.35], lean: -0.2 + 0.06 * sin(c.k * 15), up: -0.02 + 0.025 * sin(c.k * 15), hn: -0.2, ht: 0.06 * sin(c.k * 7.5), w: 0.18 }),
  glasses: (c) => base({ R: ["h", 0.18, 0.06, 1.15], L: ["c", 0.3, 0.55, 1.3], hn: -0.06, ht: 0.05, w: 0.16 }),
  point: (c) => base({ R: ["a", 0.3, 0.08 + 0.04 * sin(c.k * 8), 0.9], L: HIP, lean: 0.05, hn: 0.04, w: 0.17 }),
  cheer: (c) => { const q = abs(sin(c.k * 5.5)); return base({ R: ["a", 0.46, 0.7 + 0.1 * sin(c.k * 11), 0.15], L: ["a", 0.46, 0.7 - 0.1 * sin(c.k * 11), 0.15], hop: 0.1 * q, up: -0.07 * (1 - q) ** 2, lean: -0.05, w: 0.16 }); },
  awe: (c) => base({ R: ["a", 0.5, 0.05, 0.55], L: ["a", 0.5, 0.05, 0.55], lean: 0.06, up: -0.03, hn: -0.05, w: 0.18 }),
  // --- the mine story's own actions
  sit: (c) => base({ R: ["a", 0.12, -0.42, 0.62], L: ["c", 0.9, 0.12, 1.4], ...SIT, lean: 0.12 + 0.02 * sin(c.t * 1.3), hn: 0.02 * sin(c.t * 1.1 + 1), w: 0.2, s: 0.22 }),
  sittalk: (c) => base({ R: ["a", 0.12, -0.42, 0.62], L: ["a", 0.45 + 0.08 * sin(c.k * 3), -0.2 + 0.12 * up(c.k * 3.6), 0.5], ...SIT, lean: 0.08, ht: 0.06 * sin(c.k * 2), hn: 0.05 * sin(c.k * 3.6), w: 0.2, s: 0.22 }),
  sitshrug: (c) => { const r = back(c.k / 0.35) * (1 - 0.3 * sm(1.0, 1.5, c.k)); return base({ R: ["a", 0.5, -0.2 + 0.28 * r, 0.5], L: ["a", 0.6, -0.15 + 0.3 * r, 0.42], ...SIT, lean: 0.04, ht: 0.16 * r, w: 0.2, s: 0.22 }); },
  seat: () => base({ R: ["a", 0.15, -0.6, 0.55], L: ["a", 0.15, -0.6, 0.55], up: -0.56, fwd: -0.2, w: 0.14, s: 0.25 }),
  drive: (c) => base({ R: W(c, "wheelR"), L: W(c, "wheelL"), up: -0.56, fwd: -0.2, lean: 0.05, w: 0.14, s: 0.25 }),
  load: (c) => { const p = c01(c.k / 0.5); return base({ L: W(c, "gunGrip"), R: W(c, "pour", [0, 0.06 * (1 - p), 0]), lean: 0.08, hn: 0.22, w: 0.17 }); },
  aim: (c) => { const r = c.W.recoil ? c.W.recoil[0] : 0; return base({ R: ["a", -0.05, -0.12, 0.5 - 0.12 * r], L: ["a", -0.32, -0.05 + 0.25 * r, 0.93 - 0.1 * r], lean: 0.08 - 0.22 * r, side: 0.04, hn: 0.12 - 0.2 * r, hy: 0.12, up: -0.03, w: 0.2, s: 0.16 }); },
  shoulder: (c) => base({ R: ["a", 0.05, 0.05, 0.12], L: HIP, lean: -0.03, side: 0.03 * sin(c.t * 1.3 + c.seed), w: 0.17 }),
  shouldertalk: (c) => base({ R: ["a", 0.05, 0.05, 0.12], L: ["a", 0.48 + 0.08 * sin(c.k * 3.2), -0.25 + 0.14 * up(c.k * 4), 0.5], lean: 0.02, ht: 0.06 * sin(c.k * 2.4), hn: 0.05 * sin(c.k * 4), w: 0.17 }),
  pick: (c) => { const ph = (c.k * 1.05) % 1, s = ph < 0.55 ? sm(0, 0.55, ph) : 1 - sm(0.55, 0.72, ph); return base({ R: ["a", 0.05, lerp(-0.2, 0.78, s), lerp(0.85, 0.2, s)], L: ["a", -0.22, lerp(-0.35, 0.6, s), lerp(0.75, 0.25, s)], lean: lerp(0.24, -0.08, s), up: -0.05 * (1 - s), hn: lerp(0.18, -0.1, s), w: 0.24, s: 0.2 }); },
  pickrest: (c) => base({ R: ["a", 0.1, -0.55, 0.42], L: ["a", -0.05, -0.62, 0.45], lean: 0.02, hn: 0.03 * sin(c.t * 1.2), w: 0.2, s: 0.14 }),
  strike: (c) => { const s = c.k < 0.3 ? sm(0, 0.3, c.k) : 1 - sm(0.3, 0.42, c.k); return base({ R: ["a", 0.05, lerp(-0.2, 0.8, s), lerp(0.85, 0.2, s)], L: ["a", -0.22, lerp(-0.35, 0.62, s), lerp(0.75, 0.25, s)], lean: lerp(0.28, -0.1, s), up: -0.06 * (1 - s), hn: lerp(0.2, -0.1, s), w: 0.24, s: 0.2 }); },
  paper: (c) => base({ R: ["c", 0.95, 0.95, 2.6], L: ["c", 0.95, 0.95, 2.6], lean: -0.04, hn: 0.02 * sin(c.t * 1.3), w: 0.17 }),
  slap: (c) => { const s = sm(0, 0.28, c.k); return base({ R: W(c, "billHand", [0, 0.18 * (1 - s), 0]), L: HIP, lean: 0.12 * s, w: 0.17 }); },
  counter: (c) => base({ R: W(c, "billHand"), L: W(c, "counterL"), lean: 0.14, hn: 0.12, w: 0.17 }),
  slide: (c) => base({ R: W(c, "jar", [0, 0.05, 0]), L: ["c", 0.6, 0.6, 1.4], lean: 0.12, hn: 0.15, w: 0.17 }),
  pan: (c) => { const r = 0.035 * sin(c.t * 6), q = 0.035 * cos(c.t * 6); return base({ R: W(c, "panR", [r, 0, q]), L: W(c, "panL", [r, 0, q]), lean: 0.16, hn: 0.32, w: 0.18 }); },
  lens: (c) => base({ R: W(c, "lens"), L: W(c, "panOne"), lean: 0.14, hn: 0.3, w: 0.17 }),
  hold: (c) => base({ R: ["c", 0.6, 0.82, 2.4], L: HIP, lean: 0.02, hn: 0.02, w: 0.17 }),
  showflake: (c) => base({ R: ["a", 0.2, 0.15, 0.62], L: HIP, lean: 0.06, hn: -0.03, ht: 0.05 * sin(c.k * 3), w: 0.17 }),
  givecase: (c) => base({ R: W(c, "caseGive", [0, 0.06, 0]), L: W(c, "caseGive", [0.05, 0.06, 0.12]), lean: 0.06, hn: 0.12, w: 0.18 }),
  takecase: (c) => base({ R: W(c, "caseTake"), L: ["a", 0.3, -0.5, 0.5], lean: 0.06, hop: 0.03 * up(c.k * 9), w: 0.18 }),
  reach: (c) => { const s = sm(0, 0.6, c.k); return base({ R: ["c", lerp(0.4, 0.2, s), lerp(0.85, 0.8, s), lerp(1.2, 1.0, s)], L: ["c", 0.75, 0.86, 1.6 - 0.4 * s], lean: 0.02, hn: 0.12, w: 0.18 }); },
  dyn: (c) => base({ R: ["a", 0.25, 0.1 + 0.04 * sin(c.k * 2), 0.55], L: HIP, lean: -0.03, hn: -0.05, hy: 0.1, w: 0.18 }),
  dynshrug: (c) => { const r = back(c.k / 0.35) * (1 - 0.3 * sm(1.0, 1.5, c.k)); return base({ R: ["a", 0.35, -0.05 + 0.2 * r, 0.5], L: ["a", 0.62, -0.15 + 0.3 * r, 0.42], up: -0.03 + 0.04 * r, ht: 0.18 * r, hn: 0.05, w: 0.18 }); },
  light: (c) => base({ R: W(c, "dynHand"), L: HIP, lean: 0.1, hn: 0.1, w: 0.18 }),
  toss: (c) => { const s = sm(0.0, 0.55, c.k), f = sm(0.55, 0.85, c.k); return base({ R: ["a", 0.15, lerp(-0.6, -0.15, s) + 0.75 * f, lerp(0.1, -0.55, s) + 1.4 * f], L: ["a", 0.5, -0.4, 0.3], lean: lerp(0.15, 0.0, s) + 0.18 * f, up: -0.08 * s * (1 - f), hn: 0.18, w: 0.22, s: 0.12 }); },
  crouch: (c) => base({ R: ["h", 0.62, 0.55, 0.2], L: ["h", 0.62, 0.55, 0.2], up: -0.35, lean: 0.35, hn: 0.15, w: 0.24, s: 0.1 }),
  spotted: (c) => base({ R: ["a", 0.55, 0.5 + 0.05 * sin(c.k * 8), 0.45], L: ["a", 0.5, 0.45, 0.35], lean: 0.08, hop: 0.05 * abs(sin(c.k * 7)), w: 0.17 }),
  // --- recreated from the reference
  eat: (c) => { const b = up(c.t * 2.4 + 0.8) ** 3; return base({ R: ["h", lerp(0.5, 0.18, b), lerp(-1.0, -0.42, b), lerp(0.9, 1.15, b)], L: ["c", 0.9, 0.12, 1.4], ...SIT, lean: 0.1 + 0.04 * b, hn: 0.05 * b, w: 0.2, s: 0.22 }); },
  push: (c) => base({ R: ["a", 0.12, -0.2, 0.95], L: ["a", 0.12, -0.2, 0.95], lean: 0.32, up: -0.05, hn: -0.1, w: 0.2, s: 0.2 }),
  sad: (c) => base({ R: ["a", 0.15, -0.88, 0.2], L: ["a", 0.15, -0.88, 0.2], lean: 0.1, up: -0.02, hn: 0.2, w: 0.16 }),
  seatwave: (c) => base({ R: ["a", 0.45, 0.72 + 0.06 * sin(c.k * 9), 0.2 + 0.12 * sin(c.k * 9)], L: ["a", 0.15, -0.6, 0.55], up: -0.42, fwd: -0.15, lean: -0.05, w: 0.14, s: 0.25 }),
  takecash: (c) => { const s = sm(0, 0.45, c.k); return base({ R: ["a", 0.1, lerp(-0.3, 0.05, s), lerp(0.85, 0.45, s)], L: ["c", 0.75, 0.55, 1.35], lean: 0.1 * (1 - s), hop: 0.04 * up(c.k * 10) * s, w: 0.18 }); },
  runcash: (c) => base({ R: ["a", 0.3, 0.45 + 0.15 * c.sw, 0.4], L: ["a", 0.28, -0.45 - 0.35 * c.sw, 0.25 - 1.4 * c.sw], lean: 0.26, hn: 0.05 }),
  opencoat: (c) => { const s = sm(0, 0.4, c.k); return base({ R: ["c", lerp(0.7, 1.55, s), 0.82, lerp(1.25, 1.1, s)], L: ["c", lerp(0.7, 1.55, s), 0.82, lerp(1.25, 1.1, s)], lean: -0.05, hn: -0.05, w: 0.18 }); },
  pulldyn: (c) => { const s = sm(0, 0.6, c.k); return base({ R: ["c", lerp(-0.5, 0.9, s), lerp(0.7, 1.0, s), lerp(1.2, 1.9, s)], L: ["c", 1.55, 0.82, 1.1], lean: 0.02, hn: 0.12, w: 0.18 }); },
  dynface: (c) => base({ R: ["h", 0.95, -0.05 + 0.04 * sin(c.k * 2), 0.55], L: HIP, lean: -0.03, hn: -0.04, ht: 0.06, w: 0.18 }),
};

// ------------------------------------------------------------ the parts: who is where in each shot (the reference's staging, shot by shot)
type Beat = [number, string, number?];
type Look = [number, "cam" | "front" | V3];
export type Prop = "gunStand" | "gunAim" | "gunShoulder" | "pouch" | "sandwich" | "pick" | "paper" | "bill" | "pan" | "pan1" | "lens" | "flake" | "case" | "cash" | "dyn" | "match" | "none";
export type Part = { a: number; b: number; at?: [number, number]; path?: [number, number, number][]; yaw?: number | [number, number][]; beats: Beat[]; look?: Look[]; face: [number, Face][]; talk?: [number, number]; holdR?: [number, Prop][]; holdL?: [number, Prop][]; seat?: [number, number]; bench?: boolean; hat?: [number, number, number][]; coat?: [number, number][] };
const toward = (from: [number, number], to: [number, number]) => Math.atan2(to[0] - from[0], to[1] - from[1]);
const CAM = (i: number): [number, number] => { const p = S.SHOTS[i].keys[0].pos; return [p[0], p[2]]; };
const sh = (i: number) => S.SHOTS[i].a, eh = (i: number) => (i + 1 < S.SHOTS.length ? S.SHOTS[i + 1].a : S.T);
const MP = S.MP, BP = S.BP, TG = S.TARGET, X = S.SHOP.x;
/** the yard cart: x along the rails at the foot of the cliff (z = 4.1); he pushes from behind it */
export const cartX = (t: number) => lerp(2.55, 6.55, sm(13.85, 15.65, t));
const WALLX = -0.9, WALLZ = -14.5;                 // the expert's rock face
const RICH: [number, number] = [0.25, -7.0];         // the rich guy's spot in the plank bay
export const PARTS: Record<string, Part[]> = {
  miner: [
    { a: sh(0), b: eh(1), at: MP, yaw: 0, beats: [[0, "load"]], look: [[0, [MP[0] + 0.12, 1.25, MP[1] + 0.3]], [0.62, "cam"], [0.95, [MP[0] + 0.12, 1.25, MP[1] + 0.3]]], face: [[0, "smug"]], holdL: [[0, "gunStand"]], holdR: [[0, "pouch"]] },
    { a: sh(2), b: eh(3), at: MP, yaw: PI, beats: [[0, "aim"]], look: [[0, "cam"], [2.05, TG]], face: [[0, "smug"], [1.62, "wink"], [2.0, "focus"], [S.SHOT_AT, "wince"], [S.SHOT_AT + 0.4, "grin"]], holdR: [[0, "gunAim"]] },
    { a: sh(6), b: eh(6), path: [[11.94, 0, -19.4], [13.6, 0, -17.6]], yaw: 0, beats: [[0, "shoulder"], [12.5, "shouldertalk", 0.4]], look: [[0, "cam"]], face: [[0, "smug"], [12.85, "wink"], [13.3, "smug"]], talk: [11.8, 13.4], holdR: [[0, "gunShoulder"]] },
    { a: sh(7), b: eh(7), path: [[13.77, 1.75, 4.1], [13.85, 1.75, 4.1], [15.65, 5.75, 4.1]], yaw: [[13.77, PI / 2], [16.4, PI / 2], [16.9, toward([5.75, 4.1], CAM(7))]], beats: [[0, "push"], [15.7, "push", 0.3], [16.45, "sad", 0.4]], look: [[0, [9, 1.0, 4.1]], [16.6, "cam"]], face: [[0, "focus"], [16.3, "sad"]] },
    { a: sh(8), b: eh(8), at: [-4.75, 5.35], yaw: toward([-4.75, 5.35], CAM(8)) + 0.1, beats: [[0, "paper"]], look: [[0, "cam"], [18.6, [-3.8, 1.3, 5.4]], [19.5, "cam"]], face: [[0, "shock"], [18.9, "grin"]], holdR: [[0, "paper"]] },
    { a: sh(9), b: eh(10), at: [X + 0.6, -0.25], yaw: -PI / 2 + 0.2, beats: [[0, "hang"], [21.15, "slap", 0.15], [21.6, "counter", 0.4]], look: [[0, [X - 0.6, 1.4, -0.3]], [21.0, "cam"], [21.5, [X, 1.02, 0.1]]], face: [[0, "focus"], [21.2, "smug"]], holdR: [[0, "bill"], [21.4, "none"]] },
    { a: sh(12), b: eh(12), at: [1.5, 2.0], yaw: toward([1.5, 2.0], [0.2, 5.0]) - 0.2, beats: [[0, "hips"], [28.6, "nod", 0.3]], look: [[0, [0.2, 1.6, 0.6]], [29.4, "cam"]], face: [[0, "grin"], [28.5, "nervous"], [29.6, "grin"]] },
    { a: sh(21), b: eh(21), at: [1.1, -7.4], yaw: -PI / 2 - 0.2, beats: [[0, "nod"]], look: [[0, "cam"]], face: [[0, "nervous"]] },
    { a: sh(22), b: eh(22), at: [0.75, -7.75], yaw: -PI / 2 + 0.45, beats: [[0, "hang"], [55.9, "takecash", 0.3]], look: [[0, [0.0, 1.0, -6.8]]], face: [[0, "grin"]], holdR: [[0, "none"], [56.1, "cash"]] },
    { a: sh(23), b: eh(23), path: [[57.4, 0.25, -1.4], [58.5, 1.9, 3.4]], yaw: [[57.4, 0.4]], beats: [[0, "runcash"]], look: [[0, "front"]], face: [[0, "grin"]], holdR: [[0, "cash"]] },
  ],
  boone: [
    { a: sh(4), b: eh(5), at: BP, bench: true, yaw: 0.18, beats: [[0, "eat"], [8.0, "sittalk", 0.35], [10.0, "sitshrug", 0.25], [11.3, "sit", 0.4]], look: [[0, [MP[0], 1.3, MP[1]]], [5.6, [TG[0], TG[1], TG[2]]], [8.0, [MP[0], 1.4, MP[1]]]], face: [[0, "neutral"], [6.0, "worried"], [8.0, "shock"], [10.5, "nervous"]], talk: [8.05, 10.95], holdR: [[0, "sandwich"], [7.9, "none"]] },
    { a: sh(8), b: eh(8), path: [[17.7, -2.3, 6.1], [18.45, -3.75, 5.4]], yaw: [[17.7, toward([-2.3, 6.1], [-3.75, 5.4])], [18.4, toward([-3.75, 5.4], CAM(8)) - 0.15]], beats: [[0, "hang"], [18.5, "hips", 0.4]], look: [[0, [-4.6, 1.3, 5.4]], [19.2, "cam"]], face: [[0, "neutral"], [18.6, "shock"], [19.6, "grin"]] },
    { a: sh(12), b: eh(12), at: [0.95, 1.45], yaw: toward([0.95, 1.45], [0.2, 5.0]) - 0.1, beats: [[0, "hang"], [28.5, "cover", 0.2], [29.2, "hang", 0.4]], look: [[0, [0.0, 1.6, 0.6]], [29.4, "cam"]], face: [[0, "happy"], [28.45, "wince"], [29.5, "happy"]] },
    { a: sh(21), b: eh(21), at: [1.1, -6.75], yaw: -PI / 2 + 0.2, beats: [[0, "nod"], [52.75, "talk", 0.3], [54.0, "nod", 0.3]], look: [[0, "cam"]], face: [[0, "nervous"], [52.75, "grin"]], talk: [52.78, 53.9] },
    { a: sh(22), b: eh(22), at: [0.95, -6.65], yaw: -PI / 2 - 0.1, beats: [[0, "hang"], [55.45, "takecash", 0.3]], look: [[0, [0.0, 1.0, -6.8]]], face: [[0, "shock"], [55.5, "grin"]], holdR: [[0, "none"], [55.7, "cash"]] },
    { a: sh(23), b: eh(23), path: [[57.4, -0.35, -0.9], [58.5, 1.25, 3.7]], yaw: [[57.4, 0.38]], beats: [[0, "runcash"]], look: [[0, "front"]], face: [[0, "grin"]], holdR: [[0, "cash"]] },
  ],
  whit: [
    { a: sh(11), b: eh(11), seat: [0.34, -0.95], yaw: 0, beats: [[0, "seatwave"]], look: [[0, "front"], [26.2, "cam"]], face: [[0, "happy"]] },
    { a: sh(12), b: eh(12), path: [[27.57, 0.25, 2.3], [28.42, 0.05, 0.62], [29.1, -0.2, 1.15]], yaw: [[27.57, PI], [28.5, PI], [29.0, toward([-0.2, 1.15], [0.2, 5.0])]], beats: [[0, "hang"], [28.45, "cover", 0.12], [29.3, "rub", 0.3]], look: [[0, [0, 1.65, -2]], [29.1, "cam"]], face: [[0, "smug"], [28.44, "wince"], [29.6, "happy"]], hat: [[28.42, 0, 0], [28.48, -0.55, 0.06], [29.0, -0.3, 0.04]] },
    { a: sh(20), b: eh(20), at: RICH, yaw: toward(RICH, CAM(20)), beats: [[0, "laugh"], [47.25, "talk2", 0.35], [49.85, "laugh", 0.3]], look: [[0, "cam"]], face: [[0, "laugh"], [47.25, "happy"], [49.9, "laugh"]], talk: [47.27, 50.6] },
    { a: sh(22), b: eh(22), at: [0.0, -6.8], yaw: toward([0.0, -6.8], CAM(22)) + 1.0, beats: [[0, "givecase"], [55.9, "hips", 0.4]], look: [[0, [1.0, 1.3, -6.9]]], face: [[0, "happy"]], holdR: [[0, "case"], [55.9, "none"]] },
    { a: sh(24), b: eh(24), at: RICH, yaw: toward(RICH, CAM(24)), beats: [[0, "hips"], [59.6, "opencoat", 0.35], [60.4, "pulldyn", 0.3], [61.2, "dynface", 0.35]], look: [[0, "cam"], [60.3, [0.35, 1.3, -6.8]], [61.3, "cam"]], face: [[0, "smug"], [60.5, "grin"], [62.4, "smug"]], holdR: [[0, "none"], [60.5, "dyn"]], coat: [[59.6, 0], [60.0, 1], [61.0, 1], [61.4, 0]] },
    { a: sh(25), b: eh(26), at: [0.5, -6.55], yaw: PI / 2, beats: [[0, "light"], [65.05, "dynface", 0.2]], look: [[0, [1.25, 1.3, -6.55]], [65.1, "cam"]], face: [[0, "focus"], [65.1, "shock"], [65.5, "grin"]], holdR: [[0, "dyn"]] },
    { a: sh(27), b: eh(27), at: [0.15, -6.0], yaw: PI, beats: [[0, "toss"]], look: [[0, [0.0, 0.6, -12]]], face: [[0, "grin"]], holdR: [[0, "dyn"], [66.15, "none"]] },
    { a: sh(30), b: eh(30), path: [[68.3, 0, -4.9], [69.1, 0, -2.0]], yaw: 0, beats: [[0, "runhat"]], look: [[0, "front"]], face: [[0, "shock"]] },
    { a: sh(31), b: eh(31), path: [[69.1, 0.15, -0.6], [69.75, 1.0, 2.4], [70.1, 1.25, 3.1]], yaw: [[69.1, 0.3]], beats: [[0, "runhat"], [69.75, "crouch", 0.15]], look: [[0, "front"]], face: [[0, "shock"], [70.0, "wince"]] },
    { a: sh(33), b: eh(33), at: [-0.4, -24.25], yaw: toward([-0.4, -24.25], [0.05, -21.5]), beats: [[0, "hang"], [71.4, "awe", 0.4], [73.2, "cheer", 0.4], [75.2, "laugh", 0.4]], look: [[0, [0.1, 1.3, -25]], [71.2, [0.1, 1.4, -25]], [72.6, "cam"]], face: [[0, "shock"], [71.3, "shock"], [72.9, "grin"], [75.2, "laugh"]] },
  ],
  prof: [
    { a: sh(11), b: eh(11), seat: [-0.34, -0.95], yaw: 0, beats: [[0, "seat"]], look: [[0, "front"]], face: [[0, "neutral"]] },
    { a: sh(12), b: eh(12), at: [0.38, 1.85], yaw: toward([0.38, 1.85], [0.2, 5.0]), beats: [[0, "crossed"], [30.2, "glasses", 0.35], [31.0, "crossed", 0.4]], look: [[0, [0.0, 1.6, 0.8]], [30.0, "cam"]], face: [[0, "neutral"], [30.3, "smug"]] },
    { a: sh(13), b: eh(13), at: [WALLX, WALLZ], yaw: [[31.25, toward([WALLX, WALLZ], CAM(13)) - 0.75], [33.9, toward([WALLX, WALLZ], CAM(13)) - 0.75], [34.2, toward([WALLX, WALLZ], CAM(13))]], beats: [[0, "pickrest"], [32.4, "strike", 0.2], [33.6, "pickrest", 0.3]], look: [[0, [-1.75, 1.1, -14.5]], [33.9, "cam"]], face: [[0, "focus"], [33.95, "smug"]], holdR: [[0, "pick"]] },
    { a: sh(14), b: eh(17), at: [0.45, -6.35], yaw: 0, beats: [[0, "pan"], [39.35, "lens", 0.3]], look: [[0, [0.45, 0.88, -5.78]], [39.5, [0.45, 0.95, -5.85]]], face: [[0, "focus"]], holdR: [[0, "pan"], [39.35, "lens"]], holdL: [[0, "none"], [39.35, "pan1"]] },
    { a: sh(19), b: eh(19), at: [WALLX + 0.1, WALLZ + 0.1], yaw: toward([WALLX + 0.1, WALLZ + 0.1], CAM(19)) - 0.3, beats: [[0, "showflake"]], look: [[0, "cam"]], face: [[0, "angry"]], holdR: [[0, "flake"]] },
    { a: sh(20), b: eh(20), at: [-0.7, -7.95], yaw: toward([-0.7, -7.95], CAM(20)) + 0.3, beats: [[0, "crossed"]], look: [[0, [RICH[0], 1.5, RICH[1]]]], face: [[0, "angry"]] },
  ],
  otto: [{ a: sh(11), b: eh(11), seat: [-0.34, 0.12], yaw: 0, beats: [[0, "drive"]], look: [[0, "front"]], face: [[0, "neutral"]] }],
  clem: [{ a: sh(9), b: eh(10), at: [X - 0.6, -0.35], yaw: PI / 2 - 0.15, beats: [[0, "crossed"], [21.6, "slide", 0.35], [23.4, "crossed", 0.4]], look: [[0, [X + 0.6, 1.45, -0.25]], [21.7, [X, 1.02, 0.4]], [23.2, [X + 0.6, 1.45, -0.25]]], face: [[0, "smug"], [21.7, "grin"]] }],
};
/** the cast: who plays whom */
export const ROLE: Record<string, string> = { miner: "miner", boone: "boone", whit: "whit", prof: "prof", otto: "otto", clem: "clem" };

// ------------------------------------------------------------ world points the hands reach for: the props sit exactly there
export const PT = {
  gunGrip: [MP[0] + 0.12, 0.92, MP[1] + 0.3] as V3, pour: [MP[0] + 0.12, 1.36, MP[1] + 0.3] as V3,
  billHand: [X + 0.12, 1.04, 0.05] as V3, counterL: [X + 0.18, 1.03, -0.45] as V3,
  // facing +z his right hand is on the -x side: right hand left of centre, left hand right of it, so the arms never cross
  panR: [0.27, 0.9, -5.85] as V3, panL: [0.63, 0.9, -5.85] as V3, lens: [0.46, 1.05, -5.97] as V3, panOne: [0.7, 0.88, -5.95] as V3,
  dynHand: [1.08, 1.3, -6.55] as V3, post: [1.36, 1.3, -6.55] as V3,
  cartGrip: [0, 0.98, 4.1] as V3,
};
export const jarAt = (t: number): V3 => [lerp(X - 0.18, X - 0.02, sm(21.8, 22.4, t)), 1.03, lerp(0.15, 0.55, sm(21.8, 22.4, t))];
export const caseAt = (t: number): V3 => [lerp(0.32, 0.5, sm(54.7, 55.3, t)), 0.92, -6.8];

// ------------------------------------------------------------ the parts at one moment
const part = (id: string, t: number): Part | null => (PARTS[id] ?? []).find((p) => t >= p.a - 1e-6 && t < p.b - 1e-6) ?? null;
const keyed = <T,>(K: [number, T][], t: number): T => { let v = K[0][1]; for (const [t0, x] of K) if (t >= t0) v = x; return v; };
const track = (K: [number, number][], t: number) => { if (t <= K[0][0]) return K[0][1]; for (let i = 0; i + 1 < K.length; i++) if (t < K[i + 1][0]) return lerp(K[i][1], K[i + 1][1], sm(K[i][0], K[i + 1][0], t)); return K[K.length - 1][1]; };
const trap = (u: number) => { const e = 0.25, k = 1 / (1 - e); u = c01(u); return u < e ? (k * u * u) / (2 * e) : u < 1 - e ? k * (u - e / 2) : 1 - (k * (1 - u) ** 2) / (2 * e); };
const along = (K: [number, number, number][], t: number): [number, number] => { if (t <= K[0][0]) return [K[0][1], K[0][2]]; for (let i = 0; i + 1 < K.length; i++) if (t < K[i + 1][0]) { const u = trap((t - K[i][0]) / (K[i + 1][0] - K[i][0])); return [lerp(K[i][1], K[i + 1][1], u), lerp(K[i][2], K[i + 1][2], u)]; } const e = K[K.length - 1]; return [e[1], e[2]]; };
/** the car: where a seat is in the world, and the car's heading */
export const seatAt = (s: [number, number], t: number): { p: V3; yaw: number } => { const c = S.car(t), cy = cos(c.yaw), sy = sin(c.yaw); return { p: [c.p[0] + s[0] * cy + s[1] * sy, 0.34, c.p[1] - s[0] * sy + s[1] * cy], yaw: c.yaw }; };
const placeAt = (pt: Part, t: number): { p: V3; yaw: number } => {
  if (pt.seat) return seatAt(pt.seat, t);
  const tt = clamp(t, pt.a, pt.b - 1e-3), q = pt.path ? along(pt.path, tt) : pt.at!;
  const yaw = typeof pt.yaw === "number" ? pt.yaw : pt.yaw ? track(pt.yaw, tt) : 0;
  return { p: [q[0], 0, q[1]], yaw };
};

// ------------------------------------------------------------ feet: they stand still until the body has moved away, then take one step
export type Foot = { p: V3; hd: number; toe: number };
type Sim = { t0: number; F: { R: Foot; L: Foot }[] };
const SIMS = new Map<string, Sim>(), DT = 1 / 120;
const stanceOf = (pt: Part, t: number) => { let i = 0; while (i + 1 < pt.beats.length && pt.beats[i + 1][0] <= t) i++; const a = POSE[pt.beats[i][1]]({ t, k: 0, sw: 0, sp: 0, seed: 0, W: {} }); return [a.w, a.s]; };
const simulate = (id: string, pt: Part): Sim => {
  const key = `${id}|${pt.a}`, had = SIMS.get(key); if (had) return had;
  const side = id.length % 2 ? 1 : -1;
  const here = (t: number): V3 => { const q = placeAt(pt, t); return [q.p[0], q.p[2], q.yaw]; };
  const rest = (k: 1 | -1, t: number): V3 => { const [x, z, g] = here(t), [w, s] = stanceOf(pt, Math.min(t, pt.b - 1e-3)), f = k === side ? s : -s; return [x - cos(g) * k * w + sin(g) * f, z + sin(g) * k * w + cos(g) * f, g - k * 0.32]; };
  type A = { p: V3; a: V3; b: V3; t0: number; d: number; on: boolean; lift: number };
  const mk = (k: 1 | -1): A => ({ p: rest(k, pt.a), a: rest(k, pt.a), b: rest(k, pt.a), t0: 0, d: 0.2, on: false, lift: 0 }), R = mk(1), L = mk(-1), F: Sim["F"] = []; let last = 0;
  const spd = (t: number) => { const a = here(t - 0.04), b = here(t + 0.04); return Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.08; };
  const q0 = here(pt.a), q1 = here(pt.a + 0.1), dx = (q1[0] - q0[0]) / 0.1, dz = (q1[1] - q0[1]) / 0.1;
  if (Math.hypot(dx, dz) > 0.5) { R.p = [R.p[0] - dx * 0.1, R.p[1] - dz * 0.1, R.p[2]]; L.p = [L.p[0] + dx * 0.08, L.p[1] + dz * 0.08, L.p[2]]; }
  for (let n = 0; n <= Math.ceil((pt.b - pt.a) / DT) + 2; n++) {
    const t = pt.a + n * DT, sp = Math.max(spd(t), spd(t + 0.1)), go = sp > 0.15;
    for (const f of [R, L]) if (f.on && t >= f.t0 + f.d) { f.on = false; f.p = f.b; }
    if (!R.on && !L.on && !pt.seat) {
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
export type Perf = { id: string; p: V3; yaw: number; face: Face; talk?: [number, number]; R: Mix; L: Mix; lean: number; side: number; hip: V3; head: V3; fR: Foot; fL: Foot; holdR: Prop; holdL: Prop; hat: [number, number]; seated: boolean; coat: number };
export const perform = (t: number, camPos: V3, W0: Record<string, V3>): Perf[] => Object.keys(PARTS).flatMap((id) => {
  const pt = part(id, t); if (!pt) return [];
  const seed = hash(id) % 7, F = footAt(simulate(id, pt), t), pl = placeAt(pt, t), yaw = pl.yaw, [x, , z] = pl.p, seated = !!pt.seat || !!pt.bench;
  const pos = (u: number) => { const q = placeAt(pt, clamp(u, pt.a, pt.b - 1e-3)); return [q.p[0], q.p[2]]; };
  const p0 = pos(t - 0.05), p1 = pos(t + 0.05), vx = seated ? 0 : (p1[0] - p0[0]) / 0.1, vz = seated ? 0 : (p1[1] - p0[1]) / 0.1, sp = Math.hypot(vx, vz), vf = vx * sin(yaw) + vz * cos(yaw);
  const ahead = (f: Foot) => (f.p[0] - x) * sin(yaw) + (f.p[2] - z) * cos(yaw), sw = clamp((ahead(F.L) - ahead(F.R)) * 1.2, -0.6, 0.6) * c01(sp * 1.5);
  const Wd = { ...W0, recoil: [c01(1 - (t - S.SHOT_AT) / 0.35) * (t >= S.SHOT_AT ? 1 : 0), 0, 0] as V3, jar: jarAt(t), caseGive: caseAt(t), caseTake: [caseAt(t)[0] + 0.12, 0.95, -6.8] as V3 };
  const ctx = (k: number): Ctx => ({ t, k, sw, sp: c01(sp / 1.5), seed, W: Wd });
  let cur: (St & { mR: Mix; mL: Mix }) | null = null;
  for (const [t0, name, d = 0] of pt.beats) {
    const tb = t0 < pt.a ? pt.a : t0; if (tb > t) break;
    const n = POSE[name](ctx(t - tb)), k = d ? back((t - tb) / d) : 1, a = cur;
    if (!a || t - tb >= d) { cur = { ...n, mR: [[1, n.R]], mL: [[1, n.L]] }; continue; }
    const mx = (p: Mix, h: Hand): Mix => [...p.map(([c, s]): [number, Hand] => [c * (1 - k), s]), [k, h]], m = { ...n, mR: mx(a.mR, n.R), mL: mx(a.mL, n.L) };
    for (const q of NUM) m[q] = lerp(a[q], n[q], k);
    cur = m;
  }
  const q = cur!, breath = sin(t * 1.7 + seed);
  const LK: Look[] = pt.look ?? [[0, "front"]], tgt = (l: Look[1]): [number, number] => {
    if (l === "front") return [0, 0];
    const P = l === "cam" ? camPos : l, ex = P[0] - x, ez = P[2] - z;
    return [clamp(wrap(Math.atan2(ex, ez) - yaw), -1.2, 1.2), clamp(-Math.atan2(P[1] - 1.35, Math.hypot(ex, ez)) * 0.6, -0.4, 0.3)]; };
  let hd = tgt(LK[0][1]); for (const [t0, l] of LK.slice(1)) if (t > t0) { const k = sm(t0, t0 + 0.3, t), n = tgt(l); hd = [lerp(hd[0], n[0], k), lerp(hd[1], n[1], k)]; }
  const air = F.R.p[1] > 0.004 ? -1 : F.L.p[1] > 0.004 ? 1 : 0, shift = air * 0.024 * Math.min(1, (F.R.p[1] + F.L.p[1]) * 18), sd = shift + (sp < 0.2 ? 0.016 * sin(t * 1.1 + seed) : 0) - 0.12 * q.side;
  const b0 = pos(t - 0.12), b1 = pos(t + 0.12), af = seated ? 0 : clamp((((b1[0] - 2 * x + b0[0]) * sin(yaw) + (b1[1] - 2 * z + b0[1]) * cos(yaw)) / 0.0144), -9, 9);
  const left = id.length % 2 === 0;
  const seatFoot = (k: 1 | -1): Foot => ({ p: [x + cos(yaw) * -k * 0.13 + sin(yaw) * 0.32, 0, z - sin(yaw) * -k * 0.13 + cos(yaw) * 0.32], hd: yaw, toe: 0 });
  const FF = seated ? { R: seatFoot(1), L: seatFoot(-1) } : F;
  const foot = (f: Foot, taps: boolean): Foot => ({ p: [f.p[0] - x, f.p[1] + q.hop, f.p[2] - z], hd: f.hd, toe: f.toe + (q.hop > 0.02 ? 0.5 * c01(q.hop * 12) : 0) - (taps ? 0.4 * c01(q.tap) : 0) });
  const hat = pt.hat ? (() => { let v: [number, number] = [0, 0]; for (const [t0, a, b] of pt.hat) if (t >= (t0 < pt.a ? pt.a : t0)) v = [a, b]; return v; })() : [0, 0] as [number, number];
  return [{ id, p: [x, pl.p[1], z], yaw, face: keyed(pt.face, t), talk: pt.talk, R: q.mR, L: q.mL,
    lean: q.lean + 0.06 * clamp(vf, -1.6, 1.6) + 0.014 * af, side: q.side + 0.4 * shift, hip: [-cos(yaw) * sd + sin(yaw) * q.fwd, q.up + q.hop + 0.005 * breath, sin(yaw) * sd + cos(yaw) * q.fwd],
    head: [hd[0] + q.hy, hd[1] + q.hn, q.ht + 0.025 * breath], fR: foot(FF.R, !left), fL: foot(FF.L, left),
    holdR: pt.holdR ? keyed(pt.holdR, t) : "none", holdL: pt.holdL ? keyed(pt.holdL, t) : "none", hat, seated, coat: pt.coat ? track(pt.coat, t) : 0 }];
});

// ------------------------------------------------------------ acting: a performance → the kit's skeleton pose (units D)
const ARM = (DIM.upperArm + DIM.forearm) * 0.98, LEG = 1.275;
export const pose = (w: Perf, t: number, wide: number, mouth?: KFace["talk"]): Pose3 => {
  const D = (p: V3): V3 => [p[0] / S.D_SCALE, p[1] / S.D_SCALE, p[2] / S.D_SCALE], o = D(w.p), g = w.yaw, s = hash(w.id);
  const foot = (f: Foot) => { const d = D(f.p); return { p: [o[0] + d[0], o[1] + 0.034 + d[1], o[2] + d[2]] as V3, heading: f.hd, toe: f.toe }; }, footR = foot(w.fR), footL = foot(w.fL), h = D(w.hip);
  const c: V3 = [o[0] + h[0], o[1] + 1.2 + h[1], o[2] + h[2]], front: V3 = [sin(g), 0, cos(g)], right: V3 = [-cos(g), 0, sin(g)];
  if (!w.seated) for (const [f, k] of [[footR, 1], [footL, -1]] as const) { const x = c[0] + right[0] * k * DIM.hipX, z = c[2] + right[2] * k * DIM.hipX, lim = f.p[1] + Math.sqrt(Math.max(0.5, LEG * LEG - (x - f.p[0]) ** 2 - (z - f.p[2]) ** 2)) - DIM.hipS; if (c[1] > lim) c[1] = lim; }
  const lean: [number, number] = [front[0] * w.lean + right[0] * w.side, front[2] * w.lean + right[2] * w.side], upv: V3 = [sin(lean[0]), cos(lean[0]) * cos(lean[1]), sin(lean[1])];
  const on = (r: number, u: number, f: number): V3 => [0, 1, 2].map((i) => c[i] + right[i] * r + upv[i] * u + front[i] * f) as V3;
  const hand = (m: Mix, k: 1 | -1): V3 => { const out: V3 = [0, 0, 0], shd = on(k * DIM.shoulderX, DIM.shoulderS, 0);
    for (const [wt, [kind, a, b, d]] of m) { let p: V3;
      if (kind === "a") p = [0, 1, 2].map((i) => shd[i] + (right[i] * k * a + (i === 1 ? b : 0) + front[i] * d) * ARM) as V3;
      else if (kind === "c") p = on(k * a * DIM.rmax * wide, b * DIM.shoulderS, d * DIM.rmax * wide);
      else if (kind === "h") { const q = on(0, DIM.chin + 0.455, 0), y = g + w.head[0]; p = [q[0] + (-cos(y) * k * a + sin(y) * d) * 0.5, q[1] + b * 0.5, q[2] + (sin(y) * k * a + cos(y) * d) * 0.5]; }
      else p = D([a, b, d]);
      for (let i = 0; i < 3; i++) out[i] += wt * p[i]; }
    return out; };
  const elbow = (m: Mix, k: number): V3 => { const out: V3 = [0, 0, 0]; for (const [wt, q] of m) { const v = q[0] === "c" ? (q[1] > 1 ? [k, 0.1, -0.2] : [k, -0.6, 0.2]) : q[0] === "h" ? [k, -0.5, 0.1] : [k * 0.8, -0.6, -0.5], p = local([0, 0, 0], g, v[0], v[1], v[2]); for (let i = 0; i < 3; i++) out[i] += wt * p[i]; } return out; };
  const blinks = Array.from({ length: 30 }, (_, i) => Math.round(s % 50) + i * 107 + (i % 3) * 23);
  let face: KFace = { ...(FACES[w.face] as KFace), blink: w.face === "laugh" ? 0 : blinkAt(Math.round(t * 30), blinks) };
  if (mouth) face = { ...face, mouth: "talk", talk: mouth };
  return { hips: c, turn: g, lean, head: { turn: w.head[0] + g, tilt: w.head[2], dy: -0.09 * w.head[1], hatTilt: w.hat[0], hatY: w.hat[1] }, footR, footL, handR: hand(w.R, 1), handL: hand(w.L, -1),
    elbowPoleR: elbow(w.R, 1), elbowPoleL: elbow(w.L, -1), kneePoleR: local([0, 0, 0], g, 0.4, 0, 1), kneePoleL: local([0, 0, 0], g, -0.4, 0, 1), face };
};
