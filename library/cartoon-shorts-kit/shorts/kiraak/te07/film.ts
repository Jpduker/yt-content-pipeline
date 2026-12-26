// TE07 "పిడుగు పాపారావు" (Thunder Paparao, retired), version 2: it begins in the lane. A demon calls the greatest hero of the world out to fight; he is busy with a burnt pan.
// One connected place: lane, door, table. Hard cuts: 1 into the memory (the same door, years ago), 2 back from it, 3 the loop.
import DATA from "./lines.json"; import WORDS from "./words.json";
import { at, base, film, shot, sm, type Data, type Part, type Word, type V3 } from "../film";
import { FT, LANE_Z as LZ, DOOR_F, WIN_F } from "../sites"; import { PLATE } from "../next"; import { on, creep, dollyIn, dollyOut, crash, roll, arc, through, then, end, still, HOLD } from "../moves";
const F = FT, TB = F - 2.3, D = F + DOOR_F, WN = F + WIN_F, { sin, abs } = Math, word = (l: string, i: number) => (WORDS as Word[]).filter((w) => w.line === l)[i].s;
/** the top of the table, for touch.mts: x from, x to, z from, z to, height */
export const TOPS: [number, number, number, number, number][] = [[TB - 0.85, TB + 0.85, -1.65, -0.85, 0.75]];
export default film("TE07", "పిడుగు పాపారావు", DATA as Data, WORDS as Word[], (s, e, T) => {
  const GO = e("4b") + 0.15, IN0 = e("4a") + 0.3, TABLE = s("5") - 0.55, PUT = s("5") + 0.55, DOOR = word("6a", 4) - 0.2, BACK = s("6c") - 0.4, LOOP = T - 0.8, SHOES = GO + 1.7;
  const LANE = ["1 the lane", "1 the wife", "2 dishes", "2 the window", "3 ash", "3 who sweeps", "3 sorry sister", "4 come in", "4 through the door"], IN = ["5 the table", "6 a hundred times"], NOW = ["6 that day", "7 daddy", "7 me too", "7 wash it", "8 only you"];
  const f0 = on([F - 1.3, 1.95, LZ + 1.3], { dist: 7.0, az: 10, el: 1, f: 50 }), flow = (p: number, q: number) => ({ p, q });
  const S = (n: string, a: number, keys: ReturnType<typeof still>, fl?: { p: number; q: number }, hold: object = HOLD.steadicam, hour: "home" | "evening" = "home") => ({ ...shot(n, a, "flat", hour, keys, fl), ...hold });
  const demon: V3 = [F - 1.55, 1.6, LZ + 1.3], wife: V3 = [D, 1.4, LZ + 0.4];
  return { key: ["పాపారావు!", "రాడు.", "భయమా?", "గిన్నెలు", "గిన్నెలా?!", "పెనం", "బూడిద", "ఊడుస్తరు?", "అమ్మనా?", "సారీ", "తిన్నవా?", "మానేసినవ్?", "వందసార్లు", "అంకుల్,", "మీరెవరు?", "మానేసిన.", "నాన్నా!", "పాప", "కడిగి", "మీరొక్కరే."],
    names: [["1 the lane", "seth", "రాక్షసుడు"], ["2 the window", "suri", "రిటైర్డ్ హీరో"]],
    shots: [
      S("1 the lane", 0, dollyIn(f0, 1.7, 3.0), undefined, HOLD.handheld),                                                                   // anger: hand-held, closer
      S("1 the wife", s("1b") - 0.2, creep(on([F - 1.0, 1.4, LZ + 0.8], { dist: 5.0, az: 3, f: 50 }), 3.6, 0.4), flow(0.3, 0.5)),                // truck to the door: who answers?
      S("2 dishes", s("2a") - 0.2, dollyIn(on(demon, { dist: 3.3, az: 8, el: 0, f: 50 }), 2, 0.5), flow(0.25, 0.4)),                           // his world falls apart
      S("2 the window", s("2b") - 0.35, still(on([WN, 1.42, LZ - 0.4], { dist: 3.2, az: -4, el: 3, f: 46 }), 2), flow(0.2, 0.3)),                // whip to the kitchen window
      S("3 ash", s("3a") - 0.3, roll(on([demon[0], 1.72, demon[2]], { dist: 3.3, az: 10, el: -8, f: 52 }), 2.6, 6), flow(0.2, 0.35), HOLD.handheld),   // whip back, from below, the horizon tips
      S("3 who sweeps", s("3b") - 0.2, arc(on([wife[0] - 0.05, 1.42, wife[2]], { dist: 3.3, az: -14, f: 48 }), 2.8, 14), flow(0.25, 0.4)),       // arc to her: the power changes sides
      S("3 sorry sister", s("3c") - 0.35, dollyOut(on([F - 1.25, 1.45, LZ + 0.9], { dist: 3.7, az: 2, f: 50 }), 1.6, 0.4), flow(0.25, 0.45)),
      S("4 come in", s("4a") - 0.25, creep(on([F - 1.08, 1.45, LZ + 0.8], { dist: 4.9, az: -3, f: 50 }), 3.4, 0.35), flow(0.25, 0.5)),
      // follow them through the door, into the room, until the hero comes with the plate
      S("4 through the door", GO, through(TABLE - GO, { p: [D + 0.15, 1.6, LZ + 4.4], l: [D - 0.2, 1.4, LZ], f: 50 }, { p: [D + 0.05, 1.62, LZ + 2.3], l: [D, 1.4, 1.5], f: 52 }, { p: [D, 1.6, LZ + 0.1], l: [F - 0.12, 1.3, 0], f: 54 }, { p: [D - 0.1, 1.6, LZ - 0.75], l: [F - 0.45, 1.25, -0.7], f: 54 }), flow(0.4, 0.7)),
      S("5 the table", TABLE, creep(on([TB + 0.52, 1.2, -1.3], { dist: 4.6, az: 5, el: 5, f: 50 }), 3.2, 0.4), flow(0.35, 0.7)),
      S("6 a hundred times", s("6a") - 0.35, dollyIn(on([TB + 1.0, 1.45, -0.7], { dist: 3.1, az: -16, f: 46 }), 3.2, 0.6), flow(0.35, 0.7)),
      S("6 the door", DOOR, creep(on([D - 0.4, 1.15, LZ + 0.75], { dist: 4.4, az: 4, el: 4, f: 48 }), BACK - DOOR, 0.7), undefined, HOLD.steadicam, "evening"),
      S("6 that day", BACK, dollyOut(on([TB + 1.02, 1.48, -0.7], { dist: 2.4, az: -18, f: 44 }), 1.7, 0.35)),
      S("7 daddy", s("7a") - 0.35, creep(on([TB + 1.4, 1.2, -0.7], { dist: 3.4, az: -14, f: 48 }), 1.9, 0.2), flow(0.3, 0.45)),
      S("7 me too", s("7b") - 0.4, dollyIn(on([TB, 1.4, -1.9], { dist: 3.5, az: 4, f: 46 }), 2.8, 0.6), flow(0.35, 0.6)),
      S("7 wash it", s("7c") - 0.3, still(on([F - 3.05, 1.4, -1.0], { dist: 3.7, az: 6, f: 50 }), 1.4), flow(0.2, 0.35)),
      S("8 only you", s("8") - 0.45, then(arc(on([TB + 1.35, 1.25, -0.7], { dist: 3.4, az: -26, f: 46 }), 2.6, 14), dollyIn(end(arc(on([TB + 1.35, 1.25, -0.7], { dist: 3.4, az: -26, f: 46 }), 2.6, 14)), LOOP - s("8") - 2.15, 0.5)), flow(0.4, 0.8)),
      S("1 again", LOOP, dollyIn({ ...f0, p: [f0.p[0], f0.p[1], f0.p[2] + 0.5] }, 0.8, 0.5), undefined, HOLD.handheld),
    ],
    now: (t, n) => ({ plate: t >= PUT && t < LOOP && n !== "6 the door" }),
    loose: (t) => (t >= SHOES && t < DOOR ? [["slippers", [D - 0.95, 0.1, LZ + 0.45], 0.4]] : []),
    parts: () => [
      ...[LANE, ["1 again"]].flatMap((sh, i): Part[] => [
        { id: "seth", sh, ...(i ? { at: [demon[0], demon[2]] as [number, number] } : { path: [[GO, demon[0], demon[2]], [GO + 1.05, D - 0.1, LZ + 0.9], [GO + 2.3, D - 0.35, LZ - 0.9], [GO + 3.5, F - 2.2, LZ - 1.7]] as [number, number, number][] }), yaw: i ? 0.35 : [[GO, 0.35], [GO + 0.8, 2.3], [GO + 1.6, 3.1], [GO + 2.2, 3.2], [GO + 2.9, 4.1]],
          beats: i ? [[0, "fists"]] : [[0, "fists"], [s("1c") - 0.1, "search", 0.35], [s("2a") - 0.1, "stunned", 0.3], [s("3a") - 0.15, "party", 0.3], [s("3b") + 0.2, "stunned", 0.35], [s("3c") - 0.35, "shy", 0.45], [GO + 0.3, "strap", 0.4]], look: i ? [[0, "cam"]] : [[0, "cam"], [e("1a") + 0.1, "wife"], [s("1c") + 0.7, "cam"], [s("1d"), "wife"], [s("2a") + 0.4, "cam"], [s("3b") + 0.1, "wife"], [s("4b") - 0.1, "cam"], [GO, "front"]], face: i ? [[0, "yell"]] : [[0, "yell"], [s("1b") + 0.3, "deadpan"], [s("1c"), "smirk"], [s("1d") + 0.4, "shock"], [s("3a") - 0.2, "yell"], [s("3b") + 0.4, "shock"], [s("3c") - 0.4, "coy"], [e("4a") - 0.2, "sad"]], say: ["1a", "1c", "2a", "3a", "3c", "4b"], loud: 1.3 },
        { id: "wife", sh, ...(i ? { at: [wife[0], wife[2]] as [number, number] } : { path: [[IN0, wife[0], wife[2]], [IN0 + 1.1, D - 0.2, LZ - 1.0], [TABLE - 0.1, F - 3.45, -0.55]] as [number, number, number][] }), yaw: i ? -0.25 : [[IN0 - 0.1, -0.25], [IN0 + 0.6, -2.9], [IN0 + 1.6, -2.4], [TABLE - 0.6, -2.4], [TABLE, 0.35]], R: [[0, "ladle:0:0:25"]],
          beats: i ? [[0, "stern"]] : [[0, "stern"], [s("3b") - 0.15, "scold", 0.25], [s("3c"), "stern", 0.4], [IN0, "strapladle", 0.4], [TABLE - 0.3, "stern", 0.4]], look: i ? [[0, "seth"]] : [[0, "seth"], [s("1b") + 0.1, "cam"], [e("1b") + 0.1, "seth"], [s("1d"), "cam"], [e("1d"), "seth"], [word("3b", 2), "cam"], [word("3b", 4) - 0.1, "seth"], [s("4a") + 1.4, "cam"], [e("4a") - 0.5, "seth"], [IN0, "front"], [TABLE - 0.3, "seth"]], face: [[0, "deadpan"], [s("3b") - 0.1, "scold"], [s("3c") + 0.2, "deadpan"], [e("4a") - 0.6, "tender"]], say: ["1b", "1d", "3b", "4a"], loud: 1.25 },
        // he does the dishes at the kitchen window; later he comes with a plate
        { id: "suri", sh, ...(i ? { at: [WN, LZ - 0.95] as [number, number] } : { path: [[s("3b"), WN, LZ - 0.95], [GO, F + 1.75, 0.9], [TABLE - 3.0, F + 1.75, 0.9], [TABLE - 0.02, TB + 1.12, -0.62]] as [number, number, number][] }), yaw: i ? 0 : [[s("3b"), 0], [s("3b") + 0.8, -2.6], [GO, -1.1], [TABLE - 0.4, -1.1], [TABLE, -0.75]], L: i ? [[0, "pan:0:0:32"]] : [[0, "pan:0:0:32"], [s("3b") + 1.2, ""]], R: i ? [[0, "scrub"]] : [[0, "scrub"], [s("3b") + 1.2, ""]], B: i ? undefined : [[0, ""], [s("3b") + 1.3, "platefood"]],
          beats: i ? [[0, "scrubbing"]] : [[0, "scrubbing"], [s("3b") + 1.25, "platecarry", 0.05]], look: i ? [[0, "cam"]] : [[0, "cam"], [s("3b"), "front"], [GO + 1.2, "cam"]], face: [[0, "nervous"], [s("3b"), "smile"]], say: ["2b"], loud: 1.15, deep: 0 },
        ...([["x1", -3.75, 0.95, 0.7], ["x2", -4.35, 0.75, 0.6], ["x3", 3.75, 0.8, -0.6]] as const).map(([id, x, z, yaw]): Part => ({ id, sh, at: [F + x, LZ + z], yaw, beats: [[0, "chat"], [s("3a"), "freeze", 0.4], [s("3c"), "chat", 0.5]], look: [[0, demon]], face: [[0, "nervous"], [s("3a"), "shock"], [s("3c") + 0.2, "smile"]] })) ]),
      // nobody fights on an empty stomach
      { id: "seth", sh: IN, swap: TABLE - 0.86, at: [TB, -2.0], yaw: 0, sit: { h: 0.39, out: 0.2 }, beats: [[0, "tablehands"], [s("5") - 0.1, "tabletell", 0.4], [s("6a") - 0.1, "tablehands", 0.5]], look: [[0, "suri"], [s("5") + 0.7, "cam"], [e("5") - 0.3, "suri"]], face: [[0, "calm"], [s("6a") + 0.6, "sad"]], say: ["5"] },
      { id: "suri", sh: IN, at: [TB + 1.12, -0.62], yaw: -0.75, B: [[0, "platefood"], [PUT, ""]], beats: [[0, "platecarry"], [TABLE + 0.2, "putdown", 0.5], [PUT + 0.2, "holddish", 0.6]], look: [[0, "seth"], [s("6a") + 0.2, "cam"]], face: [[0, "smile"], [s("5") + 0.9, "calm"], [s("6a") + 1.5, "tender"]], say: ["6a"] },
      { id: "wife", sh: IN, at: [F - 3.45, -0.55], yaw: 0.35, R: [[0, "ladle:0:0:25"]], beats: [[0, "stern"]], look: [[0, "seth"], [s("6a"), "suri"]], face: [[0, "tender"]] },
      // the same door, years ago: he comes home from the hundredth war
      { id: "suri", sh: ["6 the door"], at: [D - 0.82, LZ + 1.1], yaw: 0.85, beats: [[0, "open"], [s("6b") + 0.2, "stunned", 0.4], [e("6b") - 0.2, "empty", 0.6]], look: [[0, "girl"]], face: [[0, "happy"], [s("6b") + 0.6, "shock"], [e("6b") - 0.1, "sad"]], say: ["6a"] },
      { id: "girl", sh: ["6 the door"], at: [D + 0.12, LZ + 0.32], y: 0.035, yaw: -0.25, beats: [[0, "listen"], [s("6b") - 0.1, "askup", 0.3]], look: [[0, "suri"], [s("6b") + 0.7, "cam"]], face: [[0, "calm"], [s("6b"), "nervous"]], say: ["6b"], loud: 1.1 },
      // today
      { id: "suri", sh: NOW, at: [TB + 1.12, -0.62], yaw: -0.15, beats: [[0, "holddish"], [s("7a") + 0.15, "hug", 0.45]], look: [[0, "cam"], [s("7a") - 0.05, "girl"], [s("7b") + 0.4, "seth"], [s("8") - 0.1, "cam"], [word("8", 3) - 0.1, "girl"], [word("8", 5) - 0.1, "cam"]], face: [[0, "sad"], [s("7a"), "happy"], [s("8") - 0.4, "tender"]], say: ["6c", "8"] },
      { id: "girl", sh: NOW, path: [[s("7a") - 0.75, F + 0.9, -1.1], [s("7a") + 0.65, TB + 1.68, -0.5]], yaw: [[s("7a") - 0.75, -1.2], [s("7a") + 0.5, -1.2], [s("7a") + 0.9, -0.45]], beats: [[0, "party"], [s("7a") + 0.6, "cling", 0.35]], look: [[0, "suri"], [s("7b") + 0.5, "seth"], [s("8") + 0.5, "suri"], [word("8", 5) - 0.1, "cam"]], face: [[0, "happy"]], say: ["7a"], loud: 1.2 },
      { id: "seth", sh: NOW, at: [TB, -2.0], yaw: 0, sit: { h: 0.39, out: 0.2 }, beats: [[0, "tablehands"], [s("7b") - 0.1, "tabletell", 0.4], [s("7c") + 0.1, "tablejump", 0.25], [e("7c") + 0.4, "tablehands", 0.5]], look: [[0, "suri"], [s("7a") + 0.1, "girl"], [s("7b") + 0.3, "cam"], [s("7c") + 0.1, "wife"], [e("7c") + 0.5, "girl"]], face: [[0, "sad"], [s("7b") - 0.2, "cry"], [s("7c") + 0.15, "shock"], [e("7c") + 0.4, "coy"]], say: ["7b"], loud: 1.1 },
      { id: "wife", sh: NOW, at: [F - 3.45, -0.55], yaw: 0.35, R: [[0, "ladle:0:0:25"]], beats: [[0, "stern"], [s("7c") - 0.15, "scold", 0.25], [e("7c") + 0.2, "stern", 0.4]], look: [[0, "suri"], [s("7b"), "seth"], [s("7c") + 0.5, "cam"], [e("7c") + 0.2, "suri"]], face: [[0, "tender"], [s("7c") - 0.1, "scold"], [e("7c") + 0.3, "tender"]], say: ["7c"], loud: 1.35 },
    ] as Part[],
    poses: {
      stern: (c) => base({ R: ["a", 0.42, 0.06 + 0.03 * sin(c.k * 3), 0.42], L: ["a", 0.3, -0.8, 0.12], lean: 0.05, ht: 0.03 * sin(c.k * 1.8) }),
      strapladle: (c) => base({ R: ["a", 0.4, -0.2, 0.42], L: ["a", 0.25, -0.88 + 0.16 * abs(c.sw), 0.12 - c.sw] }),
      stunned: (c) => base({ R: ["a", 0.4, -0.2 + 0.02 * sin(c.t * 9), 0.4], L: ["a", 0.4, -0.2 - 0.02 * sin(c.t * 9), 0.4], lean: -0.08, ht: -0.05 }),
      // the left hand has the handle of the pan, the sponge goes round on its black inside
      scrubbing: (c) => base({ L: ["a", 0.05, -0.6, 0.5], R: ["a", -0.24 + 0.07 * sin(c.k * 11), -0.06 + 0.07 * Math.cos(c.k * 11), 0.62], hn: 0.04, ht: 0.05 * sin(c.k * 2), lean: 0.05 }),
      platecarry: (c) => base({ R: ["c", 1.02, 0.52, 2.0], L: ["c", 1.02, 0.52, 2.0], lean: 0.03, up: 0.004 * abs(c.sw) }),
      putdown: () => base({ R: at([F + PLATE[0] - 0.1, PLATE[1] + 0.04, PLATE[2] + 0.17]), L: at([F + PLATE[0] + 0.12, PLATE[1] + 0.04, PLATE[2] - 0.15]), lean: 0.3, hn: 0.1 }),
      holddish: (c) => base({ R: ["c", 0.4, 0.7, 1.35], L: ["a", 0.34, -0.7, 0.3], lean: 0.04, ht: 0.04 * sin(c.k * 1.6), hn: 0.03 * sin(c.k * 2.3) }),
      hug: (c) => base({ L: ["a", 0.62, -0.5, 0.2], R: ["c", 0.3, 0.7, 1.4], side: -0.05, lean: 0.03, ht: -0.08 + 0.03 * sin(c.t * 1.4) }),
      cling: (c) => base({ R: ["a", 0.75, 0.2, 0.15], L: ["c", 0.2, 0.75, 1.5], side: 0.08, hop: 0.012 * abs(sin(c.k * 5)), ht: 0.1 }),
      askup: (c) => base({ R: ["h", 0.75, 0.4, 0.55], L: ["a", 0.3, -0.7, 0.2], ht: 0.14 + 0.03 * sin(c.k * 3), hn: -0.06 }),
      // hands of somebody at a table lie on it
      tablehands: () => base({ R: at([TB - 0.36, 0.81, -1.46]), L: at([TB + 0.36, 0.81, -1.46]), lean: 0.08 }),
      tabletell: (c) => base({ R: at([TB - 0.36, 0.81, -1.46]), L: at([TB + 0.5, 1.12 + 0.07 * sin(c.k * 3.4), -1.42]), lean: 0.08, ht: 0.06 * sin(c.k * 2.1), hn: 0.03 * sin(c.k * 3.4) }),
      tablejump: (c) => base({ R: at([TB - 0.42, 1.2, -1.46]), L: at([TB + 0.42, 1.2, -1.46]), lean: -0.06, up: 0.02 * sm(0, 0.2, c.k) }),
    } };
});
