// TE13 "సగం రాజు" (the villain who takes half): storyboard version. The times are estimates until the voices are recorded.
import DATA from "./lines.json"; import WORDS from "./words.json";
import { at, base, film, shot, type Data, type NShot, type Part, type Word } from "../film";
import { TN } from "../sites"; import { on, dollyIn, creep, arc, crash, whip, still, through, crane, reveal, track, follow } from "../moves";
const { sin, abs } = Math, S = (n: string, a: number, keys: NShot["keys"], flow?: NShot["flow"], site: NShot["site"] = "tent", hour: NShot["hour"] = "evening"): NShot => ({ ...shot(n, a, site, hour, keys, flow), glide: true }), F = { p: 0.3, q: 0.6 };
const X = TN, H = X + 17, V0: [number, number] = [X - 0.6, -1.7], A0: [number, number] = [X + 0.95, -1.35];
export default film("TE13", "సగం రాజు", DATA as Data, WORDS as Word[], (s, e, T) => {
  const HALF = e("1") + 0.05, RUN = s("6") - 0.1, HOME = s("7") - 0.3, SEEN = s("9") - 0.4, LOOP = T - 0.7;
  const way = (t: number): [number, number, number] => { const u = Math.max(0, Math.min(1, (t - RUN) / (HOME - RUN))); return [X - 0.6 + 14.6 * u, 1.3, -1.7 + 2.2 * Math.min(1, u * 3)]; };
  const TENT = ["1 one snap", "2 half", "3 who touched", "4 I did", "5 slipper"], LANE = ["6 he runs"], IN = ["7 the child", "8 yours too"], OUT = ["9 the door", "10 used to it", "11 get up", "12 who ate half"];
  const crowd = (sh: string[]): Part[] => ([["x1", -3.5, -2.9, 0.45], ["x2", -2.7, -3.35, 0.2], ["x3", 2.9, -3.6, -0.3], ["x4", 3.7, -1.7, -0.6], ["x5", -3.0, -1.0, 0.8]] as const).map(([id, x, z, yaw]): Part => ({ id, sh, at: [X + x, z], yaw, beats: [[0, "chat"], [HALF, "freeze", 0.3]], look: [[0, "front"], [HALF, [V0[0], 1.5, V0[1]]]], face: [[0, "smile"], [HALF, "shock"]] }));
  return { key: [], names: [["1 one snap", "seth", "విలన్"], ["3 who touched", "aunty", "పెండ్లి అతిథి"]],
    shots: [
      S("1 one snap", 0, crash(on([V0[0], 1.45, V0[1]], { dist: 4.3, az: 8, f: 50 }), 1.9, 0.9, 40)),
      S("2 half", s("2") - 0.25, whip(on([X + 1.5, 0.95, -1.7], { dist: 4.4, az: -4, el: 9, f: 50 }), on([X + 1.7, 1.2, -2.0], { dist: 5.2, az: 10, el: 7, f: 50 }), 2.6, 1.2), F),
      S("3 who touched", s("3") - 0.25, dollyIn(on([A0[0], 1.35, A0[1]], { dist: 3.6, az: -8, el: -5, f: 48 }), 3.4, 0.7), F),
      S("4 I did", s("4") - 0.3, arc(on([X + 0.15, 1.35, -1.5], { dist: 4.0, az: -16, f: 48 }), 1.8, 22), F),
      S("5 slipper", s("5") - 0.2, still(on([X + 0.25, 1.35, -1.5], { dist: 3.9, az: 5, f: 48 }), 2.4), F),
      S("6 he runs", RUN, track((t) => way(t + RUN), HOME - RUN, { dist: 4.8, az: 14, el: 6, f: 52 }), F),
      S("7 the child", HOME, through(s("8") - HOME, on([H - 1.0, 1.5, -1.0], { dist: 3.9, az: 2, f: 50 }), on([H - 0.75, 1.25, -2.6], { dist: 3.3, az: 4, f: 50 })), F),
      S("8 yours too", s("8") - 0.2, creep(on([H - 0.6, 1.0, -3.0], { dist: 3.2, az: 4, el: 8, f: 46 }), 3.4, 0.6), F),
      S("9 the door", SEEN, reveal(on([H - 0.85, 1.3, -1.6], { dist: 4.4, az: -8, f: 50 }), 2.2, 1.0), F),
      S("10 used to it", s("10") - 0.2, still(on([H - 0.6, 1.1, -2.9], { dist: 2.9, az: 6, el: 6, f: 44 }), 1.6), F),
      S("11 get up", s("11") - 0.25, creep(on([H - 0.75, 1.25, -1.9], { dist: 4.6, az: -6, f: 50 }), 4.6, 0.4), F),
      S("12 who ate half", s("12") - 0.4, crane(on([H - 0.6, 1.0, -2.6], { dist: 4.4, az: 0, f: 48 }), LOOP - s("12") + 0.4, { up: 1.6, back: 1.6 }), F),
      S("1 again", LOOP, still(on([V0[0], 1.45, V0[1]], { dist: 4.4, az: 8, f: 50 }), 0.7)),
    ],
    now: (t) => ({ half: t >= HALF && t < LOOP }),
    parts: () => [
      ...crowd([...TENT, "1 again"]),
      { id: "seth", sh: TENT, at: V0, yaw: 0.1, beats: [[0, "jab"], [s("2"), "laugh", 0.3], [s("3"), "smirky", 0.3], [s("5") + 0.3, "stunned", 0.3]], look: [[0, "cam"], [s("3"), "aunty"], [s("4") + 0.3, "cam"], [s("5"), "aunty"]], face: [[0, "smirk"], [s("2"), "happy"], [s("4"), "smirk"], [s("5") + 0.4, "shock"]], say: ["1", "4"] },
      { id: "nanna", sh: TENT, at: [X + 2.75, -1.35], yaw: -0.35, beats: [[0, "chat"], [HALF, "bags", 0.3], [s("3"), "freeze", 0.4]], look: [[0, "aunty"], [HALF, "cam"], [s("3"), "aunty"]], face: [[0, "smile"], [HALF, "yell"], [s("3"), "shock"]], say: ["2"] },
      { id: "aunty", sh: TENT, at: A0, yaw: -0.2, beats: [[0, "stern"], [s("3") - 0.1, "fists", 0.3], [s("4"), "stern", 0.3], [s("5") - 0.1, "windup", 0.35]], look: [[0, "cam"], [s("4"), "seth"], [s("5") + 0.8, "cam"]], face: [[0, "deadpan"], [s("3"), "yell"], [s("4"), "scold"]], say: ["3", "5"], R: [[0, ""], [s("5") - 0.1, "slipper:0:0:-23"]] },
      { id: "seth", sh: LANE, pos: (t) => { const p = way(t); return [p[0], p[2]]; }, yaw: 1.25, beats: [[0, "strap"]], look: [[0, "front"], [RUN + 1, "cam"]], face: [[0, "nervous"]], B: [[0, "platefood"]] },
      { id: "aunty", sh: LANE, pos: (t) => { const p = way(t - 0.75); return [p[0] - 1.1, p[2] - 0.1]; }, yaw: 1.2, beats: [[0, "fists"]], look: [[0, "seth"], [s("6") + 0.4, "cam"]], face: [[0, "yell"]], say: ["6"] },
      { id: "seth", sh: [...IN, ...OUT], at: [H - 1.05, -3.35], yaw: 0.35, sit: { h: 0.12, out: 0.36 }, beats: [[0, "sitcalm"], [s("8") - 0.1, "sittell", 0.4], [SEEN, "sitcalm", 0.4]], look: [[0, "girl"], [s("8") + 1.6, "cam"], [SEEN, "aunty"], [s("10"), "cam"], [s("11"), "aunty"], [s("12"), "girl"]], face: [[0, "tender"], [s("9"), "nervous"], [s("10"), "sad"], [s("11") + 1.5, "tender"]], say: ["8", "10"] },
      { id: "girl", sh: [...IN, ...OUT], at: [H - 0.15, -3.3], yaw: -0.3, sit: { h: 0.12, out: 0.28 }, beats: [[0, "sitcalm"], [s("7") - 0.1, "sittell", 0.3], [s("8"), "sitcalm", 0.4]], look: [[0, "seth"], [s("7") + 0.9, "cam"], [s("8"), "seth"], [SEEN, "aunty"]], face: [[0, "calm"], [s("8") + 1.4, "smile"], [s("11") + 1.8, "happy"]], say: ["7"] },
      { id: "aunty", sh: OUT, at: [H - 1.75, -0.35], yaw: 0.5, beats: [[0, "listen"], [s("11") - 0.1, "tell", 0.4]], look: [[0, "seth"], [s("9") + 0.6, "cam"], [s("10"), "seth"], [s("11") + 1.6, "cam"]], face: [[0, "sad"], [s("11"), "tender"]], say: ["9", "11"], R: [[0, "slipper:0:0:0"]] },
      { id: "seth", sh: ["1 again"], at: V0, yaw: 0.1, beats: [[0, "jab"]], look: [[0, "cam"]], face: [[0, "smirk"]] }, { id: "aunty", sh: ["1 again"], at: A0, yaw: -0.2, beats: [[0, "stern"]], look: [[0, "cam"]], face: [[0, "deadpan"]] },
    ] as Part[],
    poses: { smirky: (c) => base({ R: ["h", 0.75, -0.5, 0.95], L: ["a", 0.3, -0.7, 0.2], lean: -0.04, ht: 0.05 * sin(c.k * 2) }), stern: (c) => base({ R: ["a", 0.3, -0.8, 0.12], L: ["a", 0.3, -0.8, 0.12], ht: 0.03 * sin(c.k * 1.8) }), stunned: (c) => base({ R: ["a", 0.4, -0.2 + 0.02 * sin(c.t * 9), 0.4], L: ["a", 0.4, -0.2 - 0.02 * abs(sin(c.t * 9)), 0.4], lean: -0.1 }) } };
});
