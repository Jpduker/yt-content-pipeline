// One New Year film = its recorded voice (lines.json, words.json) + a list of shots + who does what + what the places do. The motion, the camera and the checks are TE01's (tittu/motion.ts, tittu/story.ts).
import { stage, base, back, sob, HIP, type Part, type St, type Ctx, type Keyed } from "../tittu/motion";
import { cut, c01, lerp, sm, type Shot, type Key, type V3 } from "../tittu/story";
import type { Hand, Who } from "../tittu/pose";
import type { NY, Site } from "./places";
import type { Mood } from "../tittu/pose";
import { role } from "./wardrobe"; import { SQ } from "./sites";
import type { Who as W0 } from "../tittu/pose";
export { c01, lerp, sm, base, back, sob, HIP }; export type { Part, V3, Hand, Keyed, Key };
export type NShot = Shot & { site: Site };
export type Word = { w: string; s: number; e: number; who: string; line: string; lat: string };
export type Data = { T: number; missing: string[]; lines: { id: string; who: string; s: number; e: number }[] };
export type Plan = { shots: NShot[]; parts: (A: (n: string) => number, Z: (n: string) => number) => Part[]; /** what the place does at a moment (the camera, site and hour come from the shot) */ now: (t: number, n: string, A: (n: string) => number) => Partial<NY>; /** caption words that stay yellow */ key: string[]; /** a small name tag over a head: [shot, person, second line (who or which town)], only before the story turns sad */ names?: [string, string, string][]; /** metres each camera steps back along its own view, so that nobody is cut by the edge (fit.mts measures it) */ back?: Record<string, number>;  /** the six townspeople in the back of the square, for the whole film: what they do in the run of square shots that begins with shot n */ crowd?: (n: string, A: (n: string) => number) => { beats: [number, string, number?][]; face: [number, Mood][] }; poses?: Record<string, (c: Ctx) => St>; loose?: (t: number, n: string) => [string, V3, number][]; /** the crowd stands on another site than the square: its name, its middle, the six spots */ ground?: { site: Site; x: number; spots?: typeof CROWD }; /** last word on a person: standing in a boat that rides the waves */ ride?: (w: W0, t: number, n: string) => W0; /** where the bus is; every shot named in `along` has its camera keys measured from the bus and travels with it */ bus?: (t: number) => number; along?: string[] };
export type Film = ReturnType<typeof film>;
export const shot = (n: string, a: number, site: Site, hour: Shot["hour"], keys: Key[], flow?: Shot["flow"], hide?: string[]): NShot => ({ n, a, place: "street", site, hour, keys, flow, hide });
/** where the six townspeople of the background stand: [who, x from the middle of the square, z, turn] */
const CROWD: [string, number, number, number][] = [["x1", -3.15, -3.9, 0.35], ["x2", -2.35, -4.35, -0.1], ["x3", 2.5, -4.1, 0.1], ["x4", 3.3, -3.75, -0.35], ["x5", -4.15, -3.3, 0.45], ["x6", 4.15, -3.5, -0.4]];
const { sin, abs } = Math, W = (p: V3): Hand => ["w", ...p], LAP: Hand = ["c", 0.62, 0.12, 1.75];
/** a hand on a point in the world */
export const at = W;
/** what bodies do in these films, on top of TE01's list */
const MORE: Record<string, (c: Ctx) => St> = {
  // no backpack in these films, so no hand on a strap: both arms are free
  strap: (c) => base({ R: ["a", 0.25, -0.88 + 0.16 * abs(c.sw), 0.12 + c.sw], L: ["a", 0.25, -0.88 + 0.16 * abs(c.sw), 0.12 - c.sw], side: 0.02 * sin(c.t * 1.3), ht: 0.03 * sin(c.k * 2.2) }),
  tell: (c) => base({ R: ["a", 0.3 + 0.05 * sin(c.k * 1.9), -0.52 + 0.1 * sin(c.k * 1.9), 0.44 + 0.3 * c.sw], L: ["a", 0.42 + 0.08 * sin(c.k * 2.7), -0.3 + 0.18 * abs(sin(c.k * 1.85)), 0.52 - 0.4 * c.sw], ht: 0.05 * sin(c.k * 2), hn: 0.04 * sin(c.k * 3.7) }),
  // the money is gone: the right hand goes to the head, the ledger hangs down at the side
  gone: (c) => base({ R: ["h", 0.62, 0.3, 0.9], L: ["a", 0.34, -0.84, 0.2], lean: 0.05, hn: 0.1, ht: 0.05 * sin(c.k * 2) }),
  // two people of the crowd who talk to each other
  chat: (c) => base({ R: ["a", 0.26, -0.88, 0.1], L: ["a", 0.36, -0.42 + 0.12 * sin(c.t * 2.3 + c.seed), 0.42], ht: 0.06 * sin(c.t * 1.7 + c.seed), hn: 0.04 * sin(c.t * 2.3 + c.seed) }),
  // the phone at the ear, the other hand talks or hangs
  call: (c) => base({ R: ["h", 1.02, -0.22, 0.42], L: ["a", 0.3, -0.62 + 0.06 * sin(c.k * 2.4), 0.36], ht: -0.09 + 0.02 * sin(c.k * 1.7), hn: 0.03 * sin(c.k * 2.9), lean: 0.02 }),
  callsad: (c) => base({ R: ["h", 1.02, -0.22, 0.42], L: ["c", 0.4, 0.68, 1.35], ht: -0.1 + 0.02 * sin(c.k * 1.3), hn: 0.13 + 0.04 * sob(c), lean: 0.06, up: -0.012 * sob(c) }),
  lower: (c) => { const k = sm(0, 0.8, c.k); return base({ R: ["a", lerp(0.4, 0.32, k), lerp(0.1, -0.35, k), lerp(0.4, 0.5, k)], L: ["a", 0.24, -0.9, 0.1], hn: 0.08 * k, ht: 0.03 * sin(c.k * 1.4), lean: 0.03 }); },
  // a whole crowd counts and jumps
  count: (c) => base({ R: ["a", 0.4, 0.62 + 0.12 * abs(sin(c.k * 4.2)), 0.22], L: ["a", 0.5, 0.35 + 0.1 * sin(c.k * 8.4), 0.3], hop: 0.07 * abs(sin(c.k * 4.2)), hn: -0.1, ht: 0.06 * sin(c.k * 4.2) }),
  party: (c) => base({ R: ["a", 0.42, 0.7 + 0.1 * sin(c.t * 9 + c.seed), 0.15], L: ["a", 0.42, 0.7 - 0.1 * sin(c.t * 9 + c.seed), 0.15], hop: 0.09 * abs(sin(c.t * 5.2 + c.seed)), hn: -0.12, ht: 0.09 * sin(c.t * 5.2 + c.seed) }),
  // the count that does not end: arms still up, nobody dares to move
  stuck: (c) => { const k = sm(0.2, 1.1, c.k); return base({ R: ["a", 0.42, lerp(0.68, 0.0, k), 0.3], L: ["a", 0.46, lerp(0.42, -0.35, k), 0.3], hn: lerp(-0.12, -0.18, k), lean: -0.03 }); },
  lookup: (c) => base({ R: ["h", 0.72, 0.28, 0.95], L: ["a", 0.26, -0.88, 0.1], hn: -0.16, ht: 0.05 * sin(c.t * 1.1 + c.seed), lean: -0.05 }),
  pointup: (c) => { const k = back(c.k / 0.4); return base({ R: ["a", 0.36, 0.72 * k, 0.32], L: ["a", 0.5, 0.05 + 0.04 * sin(c.k * 5), 0.45], hn: 0.0, lean: 0.03, ht: 0.05 }); },
  one: (c) => { const k = back(c.k / 0.35); return base({ R: ["a", 0.3, 0.42 * k + 0.03 * sin(c.k * 6), 0.5], L: ["a", 0.26, -0.86, 0.14], lean: 0.07, ht: 0.06 * sin(c.k * 2.5) }); },
  // confessions
  bags: (c) => { const k = back(c.k / 0.45), q = 0.04 * sin(c.k * 11) * (c.k < 1.6 ? 1 : 0.3); return base({ R: ["a", 0.5, lerp(-0.6, 0.1, k) + q, 0.55], L: ["a", 0.5, lerp(-0.6, 0.1, k) - q, 0.55], lean: 0.1, hn: 0.08, ht: 0.04 * sin(c.k * 4) }); },
  show: (c) => { const k = back(c.k / 0.4); return base({ R: ["c", 0.5, 0.7, 1.4], L: ["a", 0.4, lerp(-0.6, 0.25, k) + 0.03 * sin(c.k * 9), 0.62], lean: 0.1, hn: 0.05, ht: 0.05 * sin(c.k * 4) }); },
  admit: (c) => base({ R: ["h", 0.85, -0.55, 1.25], L: ["a", 0.42, -0.32 + 0.06 * sin(c.k * 6), 0.5], lean: 0.06, ht: 0.12 * sin(c.k * 2.2), hn: 0.05 }),
  fists: (c) => base({ R: ["a", 0.42, 0.28 + 0.14 * sin(c.k * 12), 0.5], L: ["a", 0.42, 0.28 - 0.14 * sin(c.k * 12), 0.5], lean: 0.14, hop: 0.02 * abs(sin(c.k * 6)), hn: 0.05 * sin(c.k * 12), ht: 0.06 * sin(c.k * 6) }),
  search: (c) => base({ R: ["a", 0.5, -0.1 + 0.1 * sin(c.k * 5), 0.4], L: HIP, lean: 0.05, hy: 0.35 * sin(c.k * 2.6), hn: 0.04 }),
  shy: (c) => base({ R: ["h", 0.75, 0.42, 0.55], L: ["a", 0.3, -0.6, 0.3], lean: 0.07, ht: 0.1 + 0.05 * sin(c.k * 4), hn: 0.1 }),
  // love
  heart: (c) => base({ R: ["c", 0.18, 0.72, 1.45], L: ["c", 0.18, 0.62, 1.55], lean: 0.05, hn: 0.09 + 0.05 * sob(c), up: -0.012 * sob(c), ht: 0.05 * sin(c.t * 1.3) }),
  listen: (c) => base({ R: ["c", 0.3, 0.72, 1.4], L: ["a", 0.22, -0.88, 0.1], lean: -0.05, hn: 0.1 + 0.05 * sob(c), up: -0.012 * sob(c), ht: 0.12 + 0.02 * sin(c.t * 1.2) }),
  empty: (c) => base({ R: ["a", 0.3, -0.42 - 0.1 * sm(1.2, 2.6, c.k), 0.62 - 0.2 * sm(1.2, 2.6, c.k)], L: ["c", 0.35, 0.7, 1.4], hn: 0.05 + 0.1 * sm(1, 2.4, c.k) + 0.04 * sob(c), lean: 0.05, up: -0.012 * sob(c) }),
  open: (c) => { const k = sm(0.1, 0.9, c.k); return base({ R: ["c", 0.6, 0.55, 1.2], L: ["a", lerp(0.45, 0.62, k), lerp(-0.2, -0.3, k), lerp(0.62, 0.1, k)], lean: 0.05 }); },
  // seated: hands on the lap, a story told with one hand
  sitcalm: (c) => base({ R: LAP, L: LAP, lean: 0.04, ht: 0.05 * sin(c.t * 1.1 + c.seed), hn: 0.03 * sin(c.t * 0.9 + c.seed) }),
  sittell: (c) => base({ R: LAP, L: ["a", 0.38, -0.05 + 0.14 * sin(c.k * 3.4), 0.55], lean: 0.05, ht: 0.07 * sin(c.k * 2.1), hn: 0.04 * sin(c.k * 3.4) }),
  sitlean: (c) => base({ R: ["c", 0.3, 0.5, 1.75], L: LAP, lean: 0.12, ht: 0.12, hn: 0.03 + 0.03 * sob(c) }),
  sitlaugh: (c) => base({ R: LAP, L: ["c", 0.35, 0.5, 1.5], lean: -0.03 + 0.03 * sin(c.k * 12), hn: -0.06, ht: 0.05 * sin(c.k * 6) }),
  sneak: (c) => base({ R: ["a", 0.42, 0.0, 0.5], L: ["a", 0.42, 0.05, 0.45], lean: 0.2, up: -0.04, hn: -0.02, ht: 0.05 * sin(c.t * 4) }),
};
export const film = (id: string, title: string, data: Data, words: Word[], plan: (s: (l: string) => number, e: (l: string) => number, T: number) => Plan) => {
  const L = Object.fromEntries(data.lines.map((l) => [l.id, l])), P = plan((l) => L[l].s, (l) => L[l].e, data.T); for (const [n, d] of Object.entries(P.back ?? {})) { const S = P.shots.find((q) => q.n === n)!; S.keys = S.keys.map(([t, p, l, f]): Key => { const v = [0, 1, 2].map((i) => p[i] - l[i]), m = Math.hypot(...v); return [t, [p[0] + (v[0] / m) * d, p[1] + (v[1] / m) * d, p[2] + (v[2] / m) * d], l, f]; }); }
  P.shots.forEach((q) => { if (P.along?.includes(q.n)) q.ride = true; }); const C = cut(P.shots, data.T, P.bus), parts = P.parts(C.A, C.Z), N = P.shots.length, idx = (n: string) => P.shots.findIndex((q) => q.n === n);
  // the crowd: the same six people on the same six spots in every shot of the square
  const G = P.ground ?? { site: "square" as Site, x: SQ }; if (P.crowd) for (let i = 0; i < N; i++) { if (P.shots[i].site !== G.site || (i > 0 && P.shots[i - 1].site === G.site)) continue; let j = i; while (j + 1 < N && P.shots[j + 1].site === G.site) j++; const q = P.crowd(P.shots[i].n, C.A), sh = P.shots.slice(i, j + 1).map((s) => s.n); (G.spots ?? CROWD).forEach(([id, x, z, yaw], k) => parts.push({ id, sh, at: [G.x + x, z], yaw, beats: q.beats.map(([t, p, d]) => [t && t + 0.09 * ((k * 5) % 6), p, d]), look: [[0, "front"]], face: q.face.map(([t, f]) => [t && t + 0.09 * ((k * 5) % 6), f]) })); }
  // nobody pops up or disappears while the camera runs: everybody is on stage for the whole unbroken take, except spirits, who come and go in a column of light
  const span = parts.map((p) => { const I = p.sh.map(idx); let a = Math.min(...I), b = Math.max(...I); const [a1, b1] = [a, b]; while (P.shots[a].flow) a--; while (b + 1 < N && P.shots[b + 1].flow) b++; return { p, a, b, a1, b1 }; });
  for (const s of span) { const twin = span.filter((q) => q !== s && q.p.id === s.p.id); for (const q of twin) { if (q.b1 < s.a1) s.a = Math.max(s.a, q.b1 + 1); if (q.a1 > s.b1) s.b = Math.min(s.b, q.a1 - 1); } const from = P.shots[s.a].a, to = s.b + 1 < N ? P.shots[s.b + 1].a : data.T; if (!(s.p.soul && s.p.from !== undefined)) s.p.from = from; s.p.to = s.p.soul && s.p.to !== undefined ? Math.min(s.p.to, to) : to; }
  // `swap`: the same person goes on as this part from that second, chosen while the camera looks somewhere else (he walks in, next time we see him he sits)
  for (const s of span) if (s.p.swap !== undefined) { const before = span.find((q) => q !== s && q.p.id === s.p.id && q.p.to === s.p.from); if (before) { before.p.to = s.p.swap; s.p.from = s.p.swap; } }
  const { perform } = stage({ parts, words, A: C.A, Z: C.Z, poses: { ...MORE, ...P.poses } });
  const board = (t: number): NY => { const S = P.shots[C.shotAt(t)]; return { name: S.n, place: "street", site: S.site, hour: S.hour, cam: C.camera(t), people: [], hide: S.hide, ...P.now(t, S.n, C.A) }; };
  return { id, title, T: data.T, FPS: 30, FRAMES: Math.round(data.T * 30), SHOTS: P.shots, words, key: P.key, missing: data.missing, ...C, parts, names: P.names ?? [], perform: (t: number, cam: V3): Who[] => (perform as (t: number, cam: V3) => Who[])(t, cam).map((w) => P.ride?.(w, t, P.shots[C.shotAt(t)].n) ?? w).map((w) => ({ ...w, as: role(id, w.id) })), board, loose: (t: number) => P.loose?.(t, P.shots[C.shotAt(t)].n) ?? [] };
};

