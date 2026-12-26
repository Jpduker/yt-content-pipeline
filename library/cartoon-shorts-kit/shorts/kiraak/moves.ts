// The camera moves of the channel: 30 named moves (Vivek's director's list, 2026-12-26), each one written once, so that a film asks for "crane" or "orbit" and never types camera numbers.
//   shot("2 the gate", s("2"), "lane", "dusk", crane(on([x, 1.3, z], { dist: 4 }), 3, { up: 2.2, back: 1.5 }), { glide: true })
// What each move makes the viewer feel, and when not to use it: skills/camera-moves/SKILL.md. Every move returns keys (time, camera, look, lens, roll) from second 0 of the shot to `d`.
import type { Key, V3 } from "../tittu/story";
/** a framing: where the camera is, what it looks at, the lens, the tip of the horizon */
export type Fr = { p: V3; l: V3; f: number; r?: number };
const { sin, cos, tan, atan, hypot, PI } = Math, rad = (a: number) => (a * PI) / 180, add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a: V3, b: V3): V3 => add(a, b, -1);
/** stand in front of a subject: metres away, degrees to its right (az) and above it (el) */
export const on = (l: V3, o: { dist?: number; az?: number; el?: number; f?: number; r?: number } = {}): Fr => { const { dist = 3.6, az = 0, el = 4, f = 46, r } = o; return { l, f, r, p: [l[0] + dist * sin(rad(az)) * cos(rad(el)), l[1] + dist * sin(rad(el)), l[2] + dist * cos(rad(az)) * cos(rad(el))] }; };
const key = (t: number, F: Fr): Key => [t, F.p, F.l, F.f, F.r ?? 0], way = (F: Fr): [V3, number] => { const v = sub(F.l, F.p), d = hypot(...v); return [[v[0] / d, v[1] / d, v[2] / d], d]; };
/** to the right of the camera, level */
const side = (F: Fr): V3 => { const [v] = way(F), m = hypot(v[0], v[2]) || 1; return [-v[2] / m, 0, v[0] / m]; };
const both = (F: Fr, v: V3): Fr => ({ ...F, p: add(F.p, v), l: add(F.l, v) }), near = (F: Fr, m: number): Fr => ({ ...F, p: add(F.p, way(F)[0], m) });
const steps = (d: number, n: number, f: (k: number) => Fr): Key[] => Array.from({ length: n + 1 }, (_, i) => key((d * i) / n, f(i / n)));
const turn = (F: Fr, deg: number, up = 0): Fr => { const x = F.p[0] - F.l[0], z = F.p[2] - F.l[2], a = rad(deg); return { ...F, p: [F.l[0] + x * cos(a) + z * sin(a), F.p[1] + up, F.l[2] - x * sin(a) + z * cos(a)] }; };
const swing = (F: Fr, yaw: number, pitch: number): Fr => { const x = F.l[0] - F.p[0], y = F.l[1] - F.p[1], z = F.l[2] - F.p[2], a = rad(-yaw), h = hypot(x, z), X = x * cos(a) + z * sin(a), Z = -x * sin(a) + z * cos(a); return { ...F, l: [F.p[0] + X, F.p[1] + y + h * tan(rad(pitch)), F.p[2] + Z] }; };

// ---- closer and further
/** 1 Dolly in */ export const dollyIn = (F: Fr, d: number, m = 1): Key[] => [key(0, F), key(d, near(F, m))];
/** 2 Dolly out */ export const dollyOut = (F: Fr, d: number, m = 1.4): Key[] => [key(0, F), key(d, near(F, -m))];
/** 14 Slow push: so slow that it is felt, not seen; it gathers a little speed */ export const creep = (F: Fr, d: number, m = 0.45): Key[] => steps(d, 4, (k) => near(F, m * k * k * 0.6 + m * k * 0.4));
/** 23 Zoom in (the camera stands) */ export const zoomIn = (F: Fr, d: number, f = F.f * 0.7): Key[] => [key(0, F), key(d, { ...F, f })];
/** 24 Zoom out */ export const zoomOut = (F: Fr, d: number, f = Math.min(66, F.f * 1.35)): Key[] => [key(0, F), key(d, { ...F, f })];
/** 25 Crash zoom: a quarter of a second, at most one per film */ export const crash = (F: Fr, d: number, at = 0.15, f = F.f * 0.55): Key[] => [key(0, F), key(at, F), key(at + 0.24, { ...F, f }), key(d, { ...F, f: f * 0.985 })];
const vertigo = (F: Fr, d: number, m: number): Key[] => { const D = way(F)[1], w = D * tan(rad(F.f / 2)); return steps(d, 6, (k) => { const q = near(F, m * k); return { ...q, f: (360 / PI) * atan(w / (D - m * k)) }; }); };
/** 11 Dolly zoom: closer while the lens widens; the person keeps the same size, the world behind runs away */ export const dollyZoom = (F: Fr, d: number, m = 1.3): Key[] => vertigo(F, d, m);
/** 26 Vertigo pull: back while the lens narrows; the world behind falls onto the person */ export const vertigoPull = (F: Fr, d: number, m = 3): Key[] => vertigo(F, d, -m);
// ---- the camera turns its head
/** 4 Pan, degrees to the right (minus: left) */ export const pan = (F: Fr, d: number, deg = 30): Key[] => steps(d, 4, (k) => swing(F, deg * k, 0));
/** 5 Tilt, degrees up (minus: down) */ export const tilt = (F: Fr, d: number, deg = 18): Key[] => steps(d, 4, (k) => swing(F, 0, deg * k));
/** 13 Whip pan to another framing, within a third of a second; the drawing blurs it by itself */ export const whip = (F: Fr, to: Fr, d: number, at = 0.5, len = 0.34): Key[] => [key(0, F), key(at, F), key(at + len, to), key(d, near(to, 0.12))];
/** 21 Dutch roll: the horizon tips */ export const roll = (F: Fr, d: number, deg = 9): Key[] => [key(0, F), key(d, { ...near(F, 0.25), r: (F.r ?? 0) + deg })];
// ---- the camera travels
/** 17 Truck, metres to the right (minus: left), facing the same way */ export const truck = (F: Fr, d: number, m = 2): Key[] => [key(0, F), key(d, both(F, add([0, 0, 0], side(F), m)))];
/** 16 Pedestal, metres up (minus: down), facing the same way */ export const pedestal = (F: Fr, d: number, m = 0.8): Key[] => [key(0, F), key(d, both(F, [0, m, 0]))];
/** 6 Crane: up and back while the subject stays in the picture (minus up: it comes down to somebody) */ export const crane = (F: Fr, d: number, o: { up?: number; back?: number; right?: number } = {}): Key[] => { const { up = 2, back = 1.5, right = 0 } = o; return steps(d, 5, (k) => { const q = near(F, -back * k); return { ...q, p: add(add(q.p, side(F), right * k), [0, up * k, 0]) }; }); };
/** 7 Jib: a small arc up or down and a little around */ export const jib = (F: Fr, d: number, o: { up?: number; deg?: number } = {}): Key[] => { const { up = 0.9, deg = 14 } = o; return steps(d, 5, (k) => turn(F, deg * k, up * sin((PI / 2) * k))); };
/** 27 Aerial: high over the place, down towards somebody (or away) */ export const aerial = (F: Fr, d: number, o: { h?: number; back?: number; deg?: number; out?: boolean } = {}): Key[] => { const { h = 9, back = 10, deg = 25, out = false } = o; return steps(d, 6, (q) => { const k = out ? q : 1 - q, e = turn(near(F, -back * k), deg * k, h * k * (0.55 + 0.45 * k)); return { ...e, f: F.f + 8 * k }; }); };
// ---- around somebody
/** 15 Arc: part of a circle, 20 to 60 degrees */ export const arc = (F: Fr, d: number, deg = 35): Key[] => steps(d, Math.max(3, Math.ceil(Math.abs(deg) / 12)), (k) => turn(F, deg * k));
/** 12 Orbit: half a circle and more. Faces must be readable where it lands */ export const orbit = (F: Fr, d: number, deg = 150): Key[] => arc(F, d, deg);
/** 22 A full turn around the subject */ export const full = (F: Fr, d: number, dir: 1 | -1 = 1): Key[] => arc(F, d, 360 * dir);
/** 20 Reveal: it starts behind something and slides out: metres to the right, then a little closer */ export const reveal = (F: Fr, d: number, m = 1.6): Key[] => { const s = side(F); return steps(d, 4, (k) => near({ ...F, p: add(F.p, s, -m * (1 - k)), l: add(F.l, s, -m * 0.55 * (1 - k)) }, 0.35 * k)); };
// ---- with somebody who walks: `who` is the walker's place at a moment of the shot (seconds)
export type Walk = (t: number) => V3; const along = (d: number, who: Walk, at: (p: V3, k: number) => Fr): Key[] => { const n = Math.max(2, Math.ceil(d / 0.4)); return Array.from({ length: n + 1 }, (_, i) => key((d * i) / n, at(who((d * i) / n), i / n))); };
/** 3 Tracking: with the walker, from any side */ export const track = (who: Walk, d: number, o: Parameters<typeof on>[1] = {}): Key[] => along(d, who, (p) => on(p, o));
/** 18 Dolly alongside: exactly beside the walker */ export const alongside = (who: Walk, d: number, dist = 3.4, f = 46): Key[] => track(who, d, { dist, f });
/** 28 Follow: behind the walker, over the shoulder; `az` = where behind is */ export const follow = (who: Walk, d: number, az: number, dist = 2.6): Key[] => track(who, d, { dist, az, el: 10, f: 52 });
/** 29 Lead: in front of the walker, going backwards */ export const lead = (who: Walk, d: number, az: number, dist = 2.8): Key[] => track(who, d, { dist, az, el: 3, f: 48 });
/** 19 Push through: a line of places the camera flies through: a gate, a window, a crowd, a door */ export const through = (d: number, ...F: Fr[]): Key[] => { const L = F.map((q, i) => (i ? hypot(...sub(q.p, F[i - 1].p)) + 0.3 : 0)); let c = 0; const S = L.map((x) => (c += x)); return F.map((q, i) => key((d * S[i]) / c, q)); };
/** 30 Static: the camera stands still and lets the people work */ export const still = (F: Fr, d: number): Key[] => [key(0, F), key(d, F)];
// 8 Handheld, 9 Steadicam, 10 Gimbal are ways of holding the camera, not ways to go: options of the shot
export const HOLD = { handheld: { glide: true, hand: 0.045 }, panic: { glide: true, hand: 0.075 }, steadicam: { glide: true, hand: 0.012 }, gimbal: { glide: true } } as const;
/** one move after the other in the same shot: the next one starts where the last one stopped */
export const then = (...M: Key[][]): Key[] => { let t = 0; const o: Key[] = []; for (const K of M) { K.forEach((k, i) => { if (i || !o.length) o.push([t + k[0], k[1], k[2], k[3], k[4]]); }); t += K[K.length - 1][0]; } return o; };
/** the framing in which a move ends, to begin the next one with it */
export const end = (K: Key[]): Fr => { const k = K[K.length - 1]; return { p: k[1], l: k[2], f: k[3], r: k[4] }; };
