// TE04 "ఒక్క రోజు" (one day back): on the last day of the year this town may live one day of the old year again. Grandmother asks for the day the power went.
import DATA from "./lines.json"; import WORDS from "./words.json";
import { base, film, shot, sm, type Data, type Part, type Word } from "../film";
import { SQ, YD } from "../places";
const EMPTY = base({});
export default film("TE04", "ఒక్క రోజు", DATA as Data, WORDS as Word[], (s, e, T) => {
  const LOOP = T - 0.8, JUMP = e("1b") - 0.35, PULL = e("9a") + 0.05, LAMP: [number, number, number] = [YD - 1.22, 0.6, -2.35];
  return { key: ["ఫ్రీ", "ఒక్క", "బిర్యానీ", "జూన్", "పద్నాలుగు", "కరెంట్", "మూడు", "గంటలు", "గుర్తు", "ఫ్యూజ్", "తర్వాతేమైంది", "అమ్మమ్మ"],
    back: { "1 one day free": 0.9, "1 biryani": 1.1, "2 the rule": 1.0, "3 the husband": 1.25, "4 the job": 1.5, "5 June 14": 0.6, "5 what day": 1.0, "6 no power": 1.0, "7 three hours": 1.3, "8 I forgot": 1.5, "9 the fuse": 0.6, "9 who was it": 1.1, "10 and then": 0.8, "11 which day": 0.6, "1 again": 1.1 },
    names: [["1 one day free", "seth", "వరంగల్"], ["1 biryani", "raju", "బిర్యానీ ప్రేమికుడు"], ["2 the rule", "suri", "మన హీరో"], ["3 the husband", "husband", "పెళ్లై పదేళ్లు"], ["5 June 14", "ammamma", "అమ్మమ్మ"]],
    shots: [
      shot("1 one day free", 0, "square", "nye", [[0, [SQ + 0.35, 1.35, 2.9], [SQ + 0.35, 1.95, -3], 52], [2.8, [SQ + 0.25, 1.38, 2.1], [SQ + 0.25, 1.75, -3], 50]]),
      shot("1 biryani", s("1b") - 0.1, "square", "nye", [[0, [SQ - 0.75, 1.4, 1.9], [SQ - 0.75, 1.5, -3], 48], [1.8, [SQ - 0.6, 1.42, 1.5], [SQ - 0.55, 1.45, -3], 47]], { p: 0.3, q: 0.4 }),
      shot("2 the rule", s("2") - 0.15, "square", "nye", [[0, [SQ - 2.9, 1.42, 3.2], [SQ - 3.2, 1.38, -1], 44], [4.2, [SQ - 0.1, 1.42, 3.2], [SQ - 0.4, 1.42, -1], 45], [5.9, [SQ, 1.6, 3.5], [SQ - 0.1, 1.85, -2], 49]]),
      shot("3 the husband", s("3a") - 0.15, "square", "nye", [[0, [SQ + 0.75, 1.42, 1.4], [SQ + 0.75, 1.36, -2.5], 44], [2.6, [SQ + 0.75, 1.4, 1.1], [SQ + 0.75, 1.34, -2.5], 43]]),
      shot("4 the job", s("4") - 0.2, "square", "nye", [[0, [SQ + 0.1, 1.45, 1.9], [SQ + 0.1, 1.4, -2], 42], [2.6, [SQ + 0.1, 1.44, 1.6], [SQ + 0.1, 1.38, -2], 41], [4.0, [SQ + 0.12, 1.35, 1.4], [SQ + 0.12, 1.3, -2], 41]]),
      shot("5 June 14", s("5a") - 0.2, "square", "nye", [[0, [SQ + 0.5, 1.2, 0.95], [SQ + 0.52, 1.16, -2], 40], [1.5, [SQ + 0.5, 1.22, 1.15], [SQ + 0.5, 1.25, -2], 42]], { p: 0.25, q: 0.35 }),
      shot("5 what day", s("5b") - 0.15, "square", "nye", [[0, [SQ + 0.12, 1.42, 2.0], [SQ + 0.12, 1.4, -2], 44], [3.0, [SQ + 0.05, 1.42, 1.6], [SQ + 0.05, 1.42, -2.2], 44]]),
      shot("6 no power", s("6") - 0.3, "yard", "night", [[0, [YD - 2.6, 1.75, 1.6], [YD - 2.4, 1.0, -3], 46], [2.6, [YD - 1.5, 1.75, 2.2], [YD - 1.2, 1.0, -3], 47], [5.3, [YD - 0.3, 1.6, 1.0], [YD - 0.1, 0.95, -3], 44]]),
      shot("7 three hours", s("7") - 0.2, "yard", "night", [[0, [YD + 0.0, 1.45, 0.75], [YD - 0.02, 0.92, -3], 43], [4.0, [YD - 0.05, 1.42, 0.4], [YD - 0.05, 0.92, -3], 41]], { p: 0.35, q: 0.6 }),
      shot("8 I forgot", s("8") - 0.25, "square", "nye", [[0, [SQ + 0.12, 1.42, 1.5], [SQ + 0.12, 1.34, -2], 42], [2.2, [SQ + 0.1, 1.4, 1.1], [SQ + 0.1, 1.35, -2], 41]]),
      shot("9 the fuse", s("9a") - 0.25, "square", "nye", [[0, [SQ + 3.6, 1.5, 1.9], [SQ + 4.5, 1.36, -2.4], 45], [2.6, [SQ + 4.1, 1.48, 1.2], [SQ + 4.72, 1.38, -2.4], 42], [3.4, [SQ + 3.4, 1.9, 2.6], [SQ + 3.4, 2.1, -4], 50]]),
      shot("9 who was it", s("9b") - 0.3, "square", "nye", [[0, [SQ + 0.15, 1.42, 2.1], [SQ + 0.1, 1.36, -2], 45], [1.7, [SQ + 0.1, 1.4, 1.6], [SQ + 0.08, 1.36, -2], 43]]),
      shot("10 and then", s("10") - 0.4, "yard", "night", [[0, [YD - 0.1, 1.5, 1.35], [YD - 0.05, 0.93, -3], 43], [2.2, [YD - 0.02, 1.45, 0.75], [YD, 0.93, -3], 42], [4.2, [YD, 1.42, 0.4], [YD - 0.02, 0.93, -3], 41]]),
      shot("11 which day", s("11") - 0.3, "yard", "night", [[0, [YD + 0.05, 1.42, 0.8], [YD + 0.05, 0.95, -3], 42], [3.6, [YD - 0.1, 1.75, 2.0], [YD - 0.1, 1.3, -3], 47]], { p: 0.35, q: 0.6 }),
      shot("1 again", LOOP, "square", "nye", [[0, [SQ + 0.35, 1.35, 3.3], [SQ + 0.35, 2.0, -3], 52], [T - LOOP, [SQ + 0.35, 1.35, 2.9], [SQ + 0.35, 1.95, -3], 52]]),
    ],
    now: (t, n) => ({ clock: -1800, cal: ["9 the fuse", "8 I forgot"].includes(n) ? "14 జూన్" : n === "1 biryani" ? "12 మార్చి" : n === "3 the husband" ? "5 మే" : n === "5 June 14" ? (t > s("5a") - 0.1 ? "14 జూన్" : "31 డిసెంబర్") : n === "5 what day" ? "14 జూన్" : "31 డిసెంబర్", flare: n === "1 biryani" ? sm(JUMP, JUMP + 0.5, t) * (1 - sm(JUMP + 0.6, JUMP + 1.1, t)) : n === "5 June 14" ? sm(s("5a") - 0.1, s("5a") + 0.2, t) * (1 - 0.7 * sm(s("5a") + 0.3, s("5a") + 1, t)) : 0,
      dark: t >= PULL && t < s("11") + 2.6 && ["9 the fuse", "9 who was it"].includes(n) ? 1 : 0, box: n === "9 the fuse" ? sm(s("9a") + 0.95, s("9a") + 1.55, t) : 0, lamp: n.startsWith("6") || n.startsWith("7") || n.startsWith("10") || n.startsWith("11") ? LAMP : undefined, hung: n.startsWith("6") || n.startsWith("7") || n.startsWith("10") || n.startsWith("11") }),
    crowd: (n) => n.startsWith("8") ? { beats: [[0, "chat"], [PULL + 0.1, "shake", 0.45]], face: [[0, "smile"], [PULL + 0.1, "nervous"]] } : { beats: [[0, "clap"], [s("2") - 0.15, "chat", 0.6]], face: [[0, "happy"], [s("2"), "smile"]] },
    parts: (A) => { const y = A("6 no power"), r = A("2 the rule"); return [
      // 1 the stall with the giant calendar
      { id: "seth", sh: ["1 one day free", "1 biryani"], at: [SQ + 1.05, -1.55], yaw: -0.15, beats: [[0, "party"], [s("1a") + 1.2, "coo", 0.45]], look: [[0, "cam"], [s("1b"), "raju"]], face: [[0, "happy"]], say: ["1a"], loud: 1.25 },
      { id: "raju", sh: ["1 one day free", "1 biryani"], soul: true, to: JUMP + 1.0, path: [[JUMP - 0.1, SQ - 0.55, -1.15], [JUMP + 1.2, SQ + 0.0, -3.5]], yaw: [[JUMP - 0.15, 0.1], [JUMP + 0.3, 0.75]], beats: [[0, "clap"], [s("1b") - 0.1, "count", 0.35], [JUMP, "party", 0.3]], look: [[0, "seth"], [s("1b") - 0.15, "cam"]], face: [[0, "happy"]], say: ["1b"], loud: 1.3 },
      { id: "seth", sh: ["1 again"], at: [SQ + 1.05, -1.55], yaw: -0.15, beats: [[0, "party"]], look: [[0, "cam"]], face: [[0, "happy"]] },
      { id: "raju", sh: ["1 again"], at: [SQ - 0.55, -1.15], yaw: 0.1, beats: [[0, "clap"]], look: [[0, "seth"]], face: [[0, "happy"]] },
      // 2 the queue
      { id: "suri", sh: ["2 the rule"], path: [[r, SQ - 3.5, 0.75], [r + 4.2, SQ - 0.75, 0.75], [r + 6.2, SQ - 0.7, 0.75]], yaw: [[r + 3.6, 0.75], [r + 4.3, 0.1]], beats: [[0, "tell"], [r + 4.3, "one", 0.45]], look: [[0, "cam"]], face: [[0, "smirk"], [r + 2.5, "smile"]], say: ["2"] },
      ...([["farmer", -3.9, -1.5, 0.3, "adore", "smile"], ["aunty", -3.0, -1.6, 0.3, "admit", "smile"], ["uncle", -2.1, -1.5, 0.3, "lookup", "smile"], ["girl", -1.35, -1.75, 0.2, "clap", "happy"], ["boy", -4.6, -1.0, 0.4, "party", "happy"]] as [string, number, number, number, string, "smile" | "happy"][]).map(([id, x, z, yaw, p, f]) => ({ id, sh: ["2 the rule", "3 the husband"], at: [SQ + x, z] as [number, number], yaw, beats: [[0, p]] as [number, string][], look: [[0, "front"]] as [number, "front"][], face: [[0, f]] as [number, "smile" | "happy"][] })),
      // 3 ten years married: his favourite day is the day before that
      { id: "husband", sh: ["2 the rule", "3 the husband"], at: [SQ + 0.3, -1.4], yaw: 0.2, beats: [[0, "clap"], [s("3a") - 0.15, "party"], [s("3b") - 0.05, "shake", 0.45]], look: [[0, "cam"], [s("3b") - 0.05, "wife"]], face: [[0, "happy"], [s("3b"), "nervous"]], say: ["3a"], loud: 1.2 },
      { id: "wife", sh: ["2 the rule", "3 the husband"], at: [SQ + 1.2, -1.45], yaw: -0.4, R: [[0, "ladle:0:0:38"]], beats: [[0, "strap"], [s("3a") + 0.75, "freeze", 0.3], [s("3b") - 0.08, "angry", 0.3]], look: [[0, "cam"], [s("3a") + 0.7, "husband"]], face: [[0, "smile"], [s("3a") + 0.75, "shock"], [s("3b") - 0.05, "yell"]], say: ["3b"], loud: 1.4 },
      // 4 and 5 Suri has a plan, grandmother has another one
      { id: "suri", sh: ["4 the job", "5 June 14", "5 what day"], at: [SQ - 0.42, -1.2], yaw: 0.12, beats: [[0, "tell"], [s("4") + 2.5, "droop", 0.5], [s("5a") + 0.3, "freeze", 0.4], [s("5b") - 0.1, "shrug", 0.35]], look: [[0, "cam"], [s("4") + 2.6, "ammamma"], [s("5b") - 0.1, "cam"], [s("5b") + 1.5, "ammamma"]], face: [[0, "happy"], [s("4") + 2.6, "nervous"], [s("5b") - 0.1, "deadpan"]], say: ["4", "5b"] },
      { id: "ammamma", sh: ["4 the job", "5 June 14", "5 what day"], at: [SQ + 0.52, -1.15], yaw: -0.05, beats: [[0, "fold"], [s("5a") - 0.1, "heart", 0.4]], look: [[0, "front"], [s("4") + 2.6, "cam"]], face: [[0, "coy"], [s("4") + 2.4, "tender"], [s("5b") + 0.2, "coy"]], say: ["5a"] },
      { id: "seth", sh: ["2 the rule", "3 the husband", "4 the job", "5 June 14", "5 what day"], at: [SQ + 1.95, -2.2], yaw: -0.2, beats: [[0, "uneasy"]], look: [[0, "ammamma"]], face: [[0, "nervous"]] },
      // 6 and 7 that evening: no light, no phone, everybody in the yard
      { id: "ammamma", sh: ["6 no power", "7 three hours"], at: [YD - 0.4, -2.82], yaw: 0.2, sit: { h: 0.39, out: 0.33 }, beats: [[0, "sittell"]], look: [[0, "suri"], [s("7") + 1.2, "cam"], [s("7") + 2.9, "suri"]], face: [[0, "happy"], [s("7") - 0.1, "tender"]], say: ["7"] },
      { id: "suri", sh: ["6 no power", "7 three hours"], at: [YD + 0.36, -2.82], yaw: -0.2, sit: { h: 0.39, out: 0.33 }, beats: [[0, "sitlaugh"], [s("7"), "sitlean", 0.6]], look: [[0, "ammamma"]], face: [[0, "happy"], [s("7") + 0.2, "tender"]] },
      { id: "nanna", sh: ["6 no power"], at: [YD - 2.85, -3.2], yaw: 0.2, sit: { h: 0.39, out: 0.33 }, beats: [[0, "sitcalm"]], look: [[0, [YD - 1.2, 1.2, -0.6]]], face: [[0, "smile"]] },
      { id: "girl", sh: ["6 no power"], at: [YD - 2.1, -3.2], yaw: 0.1, sit: { h: 0.39, out: 0.33 }, beats: [[0, "sitlaugh"]], look: [[0, [YD - 1.2, 1.2, -0.6]]], face: [[0, "happy"]] },
      // 8 and 9 the present again
      { id: "suri", sh: ["8 I forgot"], at: [SQ - 0.42, -1.2], yaw: 0.12, beats: [[0, "heart"], [s("8") + 0.7, "droop", 0.5]], look: [[0, "ammamma"], [s("8") + 0.3, "cam"]], face: [[0, "sad"]], say: ["8"] },
      { id: "ammamma", sh: ["8 I forgot"], at: [SQ + 0.52, -1.15], yaw: -0.05, beats: [[0, "heart"]], look: [[0, "suri"]], face: [[0, "tender"]] },
      { id: "suri", sh: ["9 the fuse"], path: [[A("9 the fuse") - 0.3, SQ + 3.3, -1.7], [s("9a") + 0.7, SQ + 4.42, -1.82]], yaw: [[s("9a") - 0.2, 1.0], [s("9a") + 0.5, 0.55]], beats: [[0, "sneak"], [s("9a") + 0.5, "reachbox", 0.45], [PULL, "gotit", 0.35]], look: [[0, "cam"], [s("9a") + 0.7, [SQ + 5.1, 1.42, -2.0]], [PULL - 0.5, "cam"]], face: [[0, "smirk"], [PULL, "happy"]], say: ["9a"], L: [[0, ""], [PULL, "fuse"]] },
      { id: "seth", sh: ["9 who was it"], at: [SQ + 0.05, -1.2], yaw: 0, beats: [[0, "fists"]], look: [[0, "cam"]], face: [[0, "yell"]], say: ["9b"], loud: 1.35 },
      { id: "wife", sh: ["9 who was it"], at: [SQ + 0.85, -2.1], yaw: -0.2, beats: [[0, "shake"]], look: [[0, "front"]], face: [[0, "nervous"]] },
      { id: "husband", sh: ["9 who was it"], at: [SQ - 0.75, -2.1], yaw: 0.2, beats: [[0, "shake"]], look: [[0, "front"]], face: [[0, "nervous"]] },
      // 10 and 11 the same evening, once more
      { id: "ammamma", sh: ["10 and then", "11 which day"], at: [YD - 0.4, -2.82], yaw: 0.2, sit: { h: 0.39, out: 0.33 }, beats: [[0, "sitcalm"], [e("10") + 0.15, "sittell", 0.5]], look: [[0, "suri"]], face: [[0, "tender"], [e("10") - 0.2, "cry"], [e("10") + 0.9, "tender"]] },
      { id: "suri", sh: ["10 and then", "11 which day"], at: [YD + 0.36, -2.82], yaw: -0.2, sit: { h: 0.39, out: 0.33 }, beats: [[0, "sitlean"], [s("11") - 0.1, "sittell", 0.5]], look: [[0, "ammamma"], [s("11") - 0.2, "cam"]], face: [[0, "tender"]], say: ["10", "11"] },
    ] as Part[]; },
    poses: { reachbox: (c) => ({ ...EMPTY, R: ["c", 0.7, 0.4, 1.2], L: ["w", SQ + 4.79 + 0.18 * sm(1.0, 1.4, c.k), 1.42 + 0.02 * Math.sin(c.k * 9) * sm(1.4, 1.6, c.k), -2.15 + 0.12 * sm(0.45, 0.7, c.k) * (1 - sm(0.95, 1.4, c.k))], lean: 0.04, hn: 0.02 }), gotit: (c) => ({ ...EMPTY, R: ["h", 0.62, -0.35, 1.5], L: ["a", 0.4, 0.3 + 0.03 * Math.sin(c.k * 6), 0.4], lean: 0.02, ht: 0.08 }) } };
});
