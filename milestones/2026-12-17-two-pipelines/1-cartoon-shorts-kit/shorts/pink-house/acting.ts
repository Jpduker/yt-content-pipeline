// Acts of the shared story -> poses of this kit's skeleton (IK arms and legs). Pure functions of the time.
// Units here: D (1 D = 0.5 m); y = 0 is the floor the person stands on.
import { local, DIM, type Pose3, type V3, type Face as KFace } from "../../kit/character/skeleton";
import { blinkAt } from "../../kit/character/motion";
import type { Who, Face } from "./layout";
import { D_SCALE } from "./layout";
const FACES: Record<Face, KFace> = {
  smug: { eyes: "moon", lid: 0.5, mouth: "smirk", mouthTilt: -0.1, brows: { ang: 0.05, height: 0.02 } },
  angry: { eyes: "moon", lid: 0.62, mouth: "wavy", brows: { ang: -0.32, height: -0.02 } },
  shout: { eyes: "O", mouth: "laugh", mouthOpen: 1, mouthScale: 1.15, brows: { ang: -0.36, height: -0.01 } },
  happy: { eyes: "O", mouth: "smile", brows: { ang: 0.1, height: 0.04 } },
  worried: { eyes: "O", mouth: "wavy", brows: { ang: 0.34, height: 0.05 } },
  shock: { eyes: "big", mouth: "o", brows: { ang: 0.2, height: 0.1 } },
  neutral: { eyes: "moon", lid: 0.75, mouth: "line", brows: { ang: 0, height: 0 } },
  grin: { eyes: "arc", mouth: "laugh", mouthOpen: 0.75, brows: { ang: 0.14, height: 0.05 } },
};
const hash = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 997; return h; };
const FREE = 0.4;
/** hold = world points (m) the hands must be on */
export const pose = (w: Who, t: number, hold: { R?: V3; L?: V3 } = {}, origin: V3 = w.p, mouth?: KFace["talk"]): Pose3 => {
  const D = (p: V3): V3 => [p[0] / D_SCALE, p[1] / D_SCALE, p[2] / D_SCALE];
  const o = D(origin), g = w.yaw, s = hash(w.id), b = Math.sin(t * 2.1 + s), side = s % 2 ? 1 : -1, act = w.act;
  const hop = act === "cheer" ? 0.1 * Math.abs(Math.sin(t * 7.2 + s)) : 0, shake = act === "shout" ? Math.sin(t * 22) * 0.05 : 0;
  const sway = act === "row" ? 0.16 * Math.cos(2 * Math.PI * t * 1.35) : 0;
  const c = local([o[0], o[1] + 1.2 + 0.012 * b + hop, o[2]], g, 0.1 * side, 0, -sway * 0.6);
  const foot = (k: 1 | -1) => {
    if (act === "row") return { p: local([o[0], o[1] + 0.034, o[2]], g, k * 0.28, 0, k > 0 ? 0.3 : -0.28), heading: g - 0.25 * k, toe: 0 };
    const main = k === side, p = local([o[0], o[1] + 0.034 + hop, o[2]], g, k * (main ? 0.3 : 0.36), main ? 0 : DIM.foot * Math.sin(FREE), main ? 0 : 0.2);
    return { p, heading: g - (main ? 0.6 : -0.55) * side, toe: main ? 0 : FREE };
  };
  const H = (r: number, u: number, f: number): V3 => local(c, g, r, u, f), el = (k: number, u = -0.2, f = -0.3) => local([0, 0, 0], g, k, u, f);
  const lf = (k: number): [number, number] => [Math.sin(g) * k, Math.cos(g) * k];
  let hR = H(0.5, 0.3 + 0.02 * b, 0.14), hL = H(-0.5, 0.3 - 0.02 * b, 0.14), lean: [number, number] = [0, 0], eR = el(1), eL = el(-1);
  let head: NonNullable<Pose3["head"]> = { turn: 0, tilt: 0.03 * b };
  switch (act) {
    case "hips": hR = H(0.44, 0.34, 0.16); hL = H(-0.44, 0.34, 0.16); eR = el(1, 0.1, -0.2); eL = el(-1, 0.1, -0.2); lean = lf(-0.06); head = { turn: 0.12 * side, tilt: 0.06 + 0.03 * b }; break;
    case "crossed": hR = H(-0.2, 0.72, 0.46); hL = H(0.2, 0.62, 0.48); eR = el(1, -0.6, 0.2); eL = el(-1, -0.6, 0.2); lean = lf(-0.05); head = { turn: 0.25 * Math.sin(t * 2.6 + s), tilt: 0.04 * side }; break;
    case "shout": hR = H(0.82 + shake, 1.75 + 0.12 * Math.sin(t * 11), 0.2); hL = H(-0.82 + shake, 1.75 - 0.12 * Math.sin(t * 11), 0.2); lean = lf(0.1); head = { turn: 0.1, tilt: shake * 1.4, dy: 0.02 * Math.sin(t * 19) }; break;
    case "hands": { const k = 0.05 * Math.sin(t * 5); hR = H(0.36, 1.42 + k, 0.78); hL = H(-0.36, 1.42 - k, 0.78); eR = el(1, -1, 0); eL = el(-1, -1, 0); head = { turn: 0.12 * Math.sin(t * 3), tilt: 0.05 }; break; }
    case "lost": hR = H(0.42, 1.62, 0.5); eR = el(1, 0.2, 0); head = { turn: 0.45 * Math.sin(t * 2.4 + s), tilt: 0.05 }; break;
    case "spot": hR = H(0.5, 1.15, 0.95); eR = el(1, -0.5, 0); lean = lf(0.1); break;
    case "shrug": hR = H(0.86, 0.98 + 0.04 * b, 0.3); hL = H(-0.86, 0.98 + 0.04 * b, 0.3); eR = el(0.6, -1, 0); eL = el(-0.6, -1, 0); head = { turn: 0, tilt: 0.16 * side, dy: -0.05 }; break;
    case "lantern": hR = H(0.62 + 0.14 * Math.sin(t * 5), 1.72, 0.3); eR = el(1, -0.2, 0); break;
    case "queue": hR = H(0.5, 0.16, 0.16); head = { turn: -0.35 * side * Math.max(0, Math.sin(t * 1.7 + s)), tilt: 0.04 * b }; break;
    case "cheer": { const k = Math.sin(t * 7.2 + s); hR = H(0.72, 1.72 + 0.14 * k, 0.15); hL = H(-0.72, 1.72 - 0.14 * k, 0.15); break; }
    case "clip": hL = H(-0.16, 0.78, 0.5); hR = H(0.5, 1.4 + 0.1 * Math.max(0, Math.sin(t * 6)), 0.46); eR = el(1, -0.7, 0); head = { turn: 0.25, tilt: -0.04 }; break;
    case "roll": lean = lf(0.06); head = { turn: 0, tilt: 0.05 * b }; eR = el(1, -0.5, -0.3); eL = el(-1, -0.5, -0.3); break;
    case "row": lean = lf(0.05 - sway * 0.5); break;
  }
  if (hold.R) hR = D(hold.R);
  if (hold.L) hL = D(hold.L);
  const blinks = Array.from({ length: 14 }, (_, i) => Math.round(s % 50) + i * 97 + (i % 3) * 22);
  let face: KFace = { ...FACES[w.face], blink: blinkAt(Math.round(t * 30), blinks) };
  if (mouth) face = { ...face, mouth: "talk", talk: mouth };
  return { hips: c, turn: g, lean, head, footR: foot(1), footL: foot(-1), handR: hR, handL: hL, elbowPoleR: eR, elbowPoleL: eL,
    kneePoleR: local([0, 0, 0], g, 0.4, 0, 1), kneePoleL: local([0, 0, 0], g, -0.4, 0, 1), face };
};
