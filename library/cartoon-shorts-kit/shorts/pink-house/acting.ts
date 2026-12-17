// Acts of the shared story -> poses of this kit's skeleton (IK arms and legs). Pure functions of the time.
// Units here: D (1 D = 0.5 m); y = 0 is the floor the person stands on.
import { local, DIM, type Pose3, type V3, type Face as KFace } from "../../kit/character/skeleton";
import { blinkAt } from "../../kit/character/motion";
import type { Perf, Mix } from "./motion";
import { CAST } from "./cast";
import type { Face } from "./layout";
import { D_SCALE } from "./layout";
const FACES: Record<Face, KFace> = {
  smug: { eyes: "moon", lid: 0.5, mouth: "smirk", mouthTilt: -0.1, brows: { ang: 0.05, height: 0.02 } },
  angry: { eyes: "moon", lid: 0.62, mouth: "wavy", brows: { ang: -0.32, height: -0.02 } },
  shout: { eyes: "O", mouth: "laugh", mouthOpen: 1, mouthScale: 1.15, brows: { ang: -0.36, height: -0.01 } },
  happy: { eyes: "O", mouth: "smile", brows: { ang: 0.1, height: 0.04 } },
  worried: { eyes: "O", mouth: "wavy", brows: { ang: 0.34, height: 0.05 } },
  shock: { eyes: "O", mouth: "o", brows: { ang: 0.2, height: 0.1 } },
  neutral: { eyes: "moon", lid: 0.75, mouth: "line", brows: { ang: 0, height: 0 } },
  grin: { eyes: "arc", mouth: "laugh", mouthOpen: 0.75, brows: { ang: 0.14, height: 0.05 } },
};
const hash = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 997; return h; };
const ARM = (DIM.upperArm + DIM.forearm) * 0.98, LEG = 1.275;
/** the new whole-body motion on this kit's own skeleton. tool = points along the pole or the oar, in the world */
export const pose = (w: Perf, t: number, tool: { pole?: (k: number) => V3; oar?: (k: number) => V3 }, origin: V3 = w.p, mouth?: KFace["talk"]): Pose3 => {
  const D = (p: V3): V3 => [p[0] / D_SCALE, p[1] / D_SCALE, p[2] / D_SCALE], o = D(origin), g = w.yaw, s = hash(w.id), wide = CAST[w.id]?.width ?? 1;
  const foot = (f: Perf["fR"]) => { const d = D(f.p); return { p: [o[0] + d[0], o[1] + 0.034 + d[1], o[2] + d[2]] as V3, heading: f.hd, toe: f.toe }; }, footR = foot(w.fR), footL = foot(w.fL), h = D(w.hip);
  const c: V3 = [o[0] + h[0], o[1] + 1.2 + h[1], o[2] + h[2]], front: V3 = [Math.sin(g), 0, Math.cos(g)], right: V3 = [-Math.cos(g), 0, Math.sin(g)];
  // the hips are never higher than the legs are long: that is the dip of a real step
  for (const [f, k] of [[footR, 1], [footL, -1]] as const) { const x = c[0] + right[0] * k * DIM.hipX, z = c[2] + right[2] * k * DIM.hipX, lim = f.p[1] + Math.sqrt(Math.max(0.5, LEG * LEG - (x - f.p[0]) ** 2 - (z - f.p[2]) ** 2)) - DIM.hipS; if (c[1] > lim) c[1] = lim; }
  const lean: [number, number] = [front[0] * w.lean + right[0] * w.side, front[2] * w.lean + right[2] * w.side], up: V3 = [Math.sin(lean[0]), Math.cos(lean[0]) * Math.cos(lean[1]), Math.sin(lean[1])];
  const on = (r: number, u: number, f: number): V3 => [0, 1, 2].map((i) => c[i] + right[i] * r + up[i] * u + front[i] * f) as V3;
  const hand = (m: Mix, k: 1 | -1): V3 => { const out: V3 = [0, 0, 0], sh = on(k * DIM.shoulderX, DIM.shoulderS, 0);
    for (const [wt, [kind, a, b, d]] of m) { let p: V3;
      if (kind === "a") p = [0, 1, 2].map((i) => sh[i] + (right[i] * k * a + (i === 1 ? b : 0) + front[i] * d) * ARM) as V3;
      else if (kind === "c") p = on(k * a * DIM.rmax * wide, b * DIM.shoulderS, d * DIM.rmax * wide);
      else if (kind === "h") { const q = on(0, DIM.chin + 0.455, 0), y = g + w.head[0]; p = [q[0] + (-Math.cos(y) * k * a + Math.sin(y) * d) * 0.5, q[1] + b * 0.5, q[2] + (Math.sin(y) * k * a + Math.cos(y) * d) * 0.5]; }
      else if (kind === "w") p = D([a, b, d]);
      else if (kind === "p") { const q = D([a, b, d]), v = [q[0] - sh[0], q[1] - sh[1], q[2] - sh[2]], n = Math.hypot(...v); p = [0, 1, 2].map((i) => sh[i] + (v[i] / n) * ARM) as V3; }
      else p = D((kind === "pole" ? tool.pole : tool.oar)!(a));
      for (let i = 0; i < 3; i++) out[i] += wt * p[i]; }
    return out; };
  const elbow = (m: Mix, k: number): V3 => { const out: V3 = [0, 0, 0]; for (const [wt, q] of m) { const v = q[0] === "c" ? (q[1] > 1 ? [k, 0.1, -0.2] : [k, -0.6, 0.2]) : q[0] === "h" ? [k, -0.5, 0.1] : [k * 0.8, -0.6, -0.5], p = local([0, 0, 0], g, v[0], v[1], v[2]); for (let i = 0; i < 3; i++) out[i] += wt * p[i]; } return out; };
  const blinks = Array.from({ length: 14 }, (_, i) => Math.round(s % 50) + i * 97 + (i % 3) * 22);
  let face: KFace = { ...FACES[w.face], blink: blinkAt(Math.round(t * 30), blinks) };
  if (mouth) face = { ...face, mouth: "talk", talk: mouth };
  return { hips: c, turn: g, lean, head: { turn: w.head[0] + (w.on && ((t >= 22.17 && t < 23.38) || (t >= 31.2 && t < 32.82)) ? g : 0),   // the two boat close-ups: the face points where the body does (the kit counts the head turn from the world, not from the body)
      tilt: w.head[2], dy: -0.09 * w.head[1] }, footR, footL, handR: hand(w.R, 1), handL: hand(w.L, -1), elbowPoleR: elbow(w.R, 1), elbowPoleL: elbow(w.L, -1),
    kneePoleR: local([0, 0, 0], g, 0.4, 0, 1), kneePoleL: local([0, 0, 0], g, -0.4, 0, 1), face };
};
