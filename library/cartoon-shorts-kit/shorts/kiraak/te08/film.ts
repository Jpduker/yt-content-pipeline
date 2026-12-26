// TE08 "మేఘాల మీద గాలిపటం" (the kite that is pulled back): storyboard version. The times are estimates until the voices are recorded.
import DATA from "./lines.json"; import WORDS from "./words.json";
import { at, base, film, shot, type Data, type NShot, type Part, type Word } from "../film";
import { RF, SK } from "../sites"; import { on, dollyIn, creep, tilt, crane, aerial, whip, still, zoomIn, reveal, vertigoPull } from "../moves";
const { sin, abs } = Math, S = (n: string, a: number, keys: NShot["keys"], flow?: NShot["flow"], site: NShot["site"] = "roof", hour: NShot["hour"] = "day"): NShot => ({ ...shot(n, a, site, hour, keys, flow), glide: true }), F = { p: 0.3, q: 0.6 };
const X = RF, B0: [number, number] = [X - 0.35, -1.0], G0: [number, number] = [X + 0.85, -1.35], CH: [number, number, number] = [X + 2.9, 1.0, -3.2];
export default film("TE08", "మేఘాల మీద గాలిపటం", DATA as Data, WORDS as Word[], (s, e, T) => {
  const UP = s("8") - 0.35, DOWN = s("9") - 0.25, UP2 = s("10") - 0.3, GO = e("11") + 0.35, LOOP = T - 0.7, ROOF = ["1 who pulls", "2 the wind", "3 three times", "4 only grandfather", "5 a year ago", "6 cutting them all", "7 only mine"], SKY = ["8 have you eaten"], R2 = ["9 come down"], SKY2 = ["10 let go"], END = ["11 three times", "12 whose string"];
  const tug = (t: number) => { for (const a of [s("3") + 0.3, s("11") + 1.1]) for (let i = 0; i < 3; i++) { const u = t - a - i * 0.45; if (u > 0 && u < 0.35) return sin((u / 0.35) * Math.PI); } return 0; };
  const hold = (t: number): [number, number, number] => [B0[0] + 0.02, 0.84 + 0.12 * tug(t), B0[1] + 0.42];
  return { key: [], names: [["1 who pulls", "boy", "సిద్దిపేట"], ["2 the wind", "girl", "అక్క"]],
    shots: [
      S("1 who pulls", 0, tilt(on([X + 0.2, 1.7, -1.1], { dist: 5.0, az: 4, el: -7, f: 56 }), 2.8, 7)),
      S("2 the wind", s("2") - 0.2, whip(on([X + 0.2, 1.4, -1.1], { dist: 4.6, az: 2, f: 50 }), on([G0[0], 1.25, G0[1]], { dist: 3.2, az: -8, f: 46 }), 1.4, 0.05), F),
      S("3 three times", s("3") - 0.2, zoomIn(on([B0[0] + 0.1, 1.15, B0[1]], { dist: 3.0, az: 6, el: 6, f: 48 }), 1.9, 36), F),
      S("4 only grandfather", s("4") - 0.2, dollyIn(on([B0[0], 1.1, B0[1]], { dist: 3.2, az: 0, f: 46 }), 2.2, 0.6), F),
      S("5 a year ago", s("5") - 0.2, reveal(on([X + 1.8, 1.2, -2.3], { dist: 4.8, az: -10, f: 48 }), 2.3, 1.2), F),
      S("6 cutting them all", s("6") - 0.25, aerial(on([X + 0.9, 1.5, -1.5], { dist: 6.4, az: 6, el: 10, f: 56 }), 3.3, { h: 3.5, back: 3.5, deg: 14 }), F),
      S("7 only mine", s("7") - 0.25, crane(on([X, 1.9, -1.1], { dist: 4.6, az: -4, el: -8, f: 56 }), UP - s("7") + 0.25, { up: 1.4, back: 0.6 }), F),
      S("8 have you eaten", UP, dollyIn(on([SK, 1.35, -2.1], { dist: 5.2, az: 6, f: 50 }), 1.9, 1.0), F, "roof", "morning"),
      S("9 come down", DOWN, vertigoPull(on([B0[0], 1.15, B0[1]], { dist: 3.0, az: -6, el: -4, f: 50 }), 1.5, 1.4), F),
      S("10 let go", UP2, creep(on([SK, 1.3, -2.1], { dist: 3.5, az: -6, f: 46 }), 4.2, 0.6), F, "roof", "morning"),
      S("11 three times", s("11") - 0.35, still(on([B0[0], 1.1, B0[1]], { dist: 2.9, az: 4, el: 2, f: 46 }), 2.2), F),
      S("12 whose string", s("12") - 0.3, crane(on([X + 0.3, 1.7, -1.2], { dist: 5.2, az: 4, el: -6, f: 56 }), LOOP - s("12") + 0.3, { up: 1.8, back: 1.2 }), F),
      S("1 again", LOOP, still(on([X + 0.2, 1.7, -1.1], { dist: 5.0, az: 4, el: -7, f: 56 }), 0.7)),
    ],
    now: (t, n) => (SKY.includes(n) || SKY2.includes(n) ? { kite: [SK + 1.55, 2.2, -2.9] as [number, number, number], reel: [SK + 0.7, -0.6, 0.4] as [number, number, number] } : { kite: (t > GO && t < LOOP ? [X + 2.2 + (t - GO) * 0.8, 4.4 + (t - GO) * 0.9, -6 - (t - GO)] : [X + 1.25, 3.55 - 0.18 * tug(t), -3.6]) as [number, number, number], ...(t > GO && t < LOOP ? {} : { reel: hold(t) }) }),
    parts: () => [
      { id: "boy", sh: [...ROOF, ...R2, ...END, "1 again"], at: B0, yaw: 0.1, B: [[0, "kitereel"], [GO, ""]], beats: [[0, "fly"], [GO, "wavebye", 0.5]], look: [[0, "cam"], [0.9, [X + 1.25, 3.5, -3.6]], [s("2"), "girl"], [s("3"), "cam"], [s("4"), "cam"], [s("5"), "girl"], [s("6"), "uncle"], [s("7") + 0.3, "cam"], [DOWN, "cam"], [s("12"), "cam"]], face: [[0, "shock"], [s("2"), "nervous"], [s("4"), "calm"], [s("5"), "sad"], [s("7"), "deadpan"], [DOWN, "cry"], [s("12"), "tender"]], say: ["1", "3", "4", "7", "9", "11"] },
      { id: "girl", sh: [...ROOF, ...R2, ...END, "1 again"], at: G0, yaw: -0.25, beats: [[0, "chat"], [s("2") - 0.1, "shrug", 0.3], [s("3"), "stern", 0.4], [s("5") - 0.1, "tell", 0.3], [s("6"), "stern", 0.4], [DOWN, "heart", 0.4]], look: [[0, "boy"], [s("2") + 0.3, "cam"], [s("3"), "boy"], [s("5") + 0.7, "cam"], [s("6"), "uncle"], [s("7"), "boy"]], face: [[0, "smile"], [s("2"), "smirk"], [s("4"), "calm"], [s("5"), "sad"], [DOWN, "cry"], [s("12"), "tender"]], say: ["2", "5"] },
      { id: "uncle", sh: ["6 cutting them all", "7 only mine", ...R2, ...END], at: [X + 2.35, -1.9], yaw: -0.5, beats: [[0, "fists"], [s("7"), "stern", 0.4]], look: [[0, "boy"], [s("6") + 0.8, "cam"], [s("7"), "boy"]], face: [[0, "yell"], [s("7") + 0.6, "calm"], [DOWN, "sad"]], say: ["6"] },
      { id: "thatha", sh: [...SKY, ...SKY2], at: [SK, -2.2], yaw: 0.05, sit: { h: 0.42, out: 0.3 }, beats: [[0, "pull"], [s("10") + 0.4, "sittell", 0.5]], look: [[0, "cam"], [e("8"), [SK + 0.7, -0.6, 0.6]], [s("10") + 0.8, "cam"]], face: [[0, "happy"], [s("10"), "tender"]], say: ["8", "10"] },
    ] as Part[],
    poses: { fly: (c) => ({ ...base({ R: at([B0[0] - 0.17, 0.82 + 0.12 * tug(c.t), B0[1] + 0.36]), L: at([B0[0] + 0.17, 0.82 + 0.12 * tug(c.t), B0[1] + 0.36]), lean: -0.06, ht: 0.04 * sin(c.k * 1.9) }) }), wavebye: (c) => base({ R: ["a", 0.42, 0.62 + 0.1 * sin(c.k * 6), 0.3], L: ["c", 0.35, 0.7, 1.4], hn: -0.1 }), pull: (c) => base({ R: at([SK - 0.05, 0.98 + 0.05 * sin(c.t * 3), -1.72]), L: at([SK + 0.22, 0.88 + 0.05 * sin(c.t * 3), -1.66]), lean: 0.1, ht: 0.05 * sin(c.t * 1.4) }), stern: (c) => base({ R: ["a", 0.3, -0.8, 0.12], L: ["a", 0.3, -0.8, 0.12], ht: 0.03 * abs(sin(c.k * 1.8)) }) } };
});
