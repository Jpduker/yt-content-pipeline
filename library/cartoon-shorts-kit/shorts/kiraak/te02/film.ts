// TE02 "ఒక్క నిమిషం" (one minute): on 31 December at midnight the dead of this town come back for one minute, and everybody may call one of them.
import DATA from "./lines.json"; import WORDS from "./words.json";
import { film, shot, sm, type Data, type Part, type Word } from "../film";
import { SQ, RM, WALL_X } from "../places";
const D = RM + WALL_X;
export default film("TE02", "ఒక్క నిమిషం", DATA as Data, WORDS as Word[], (s, e, T) => {
  const LOOP = T - 0.8, CAME = e("5a") + 0.38, POOF = e("3b") + 0.1, OPEN = s("9") + 0.35, LEFT = e("10b") + 0.95, GO2 = s("6a") + 1.9, TOWN = ["3 the rule", "4 only one", "5 my money"];
  return { key: ["నిమిషం", "తాత", "అమ్మ", "అమ్మా", "రెండు", "నాన్నది", "తలుపు", "తిన్నవా", "అట్లనే", "పైసలు", "పిలుస్తవ్"],
    back: { "1 buffalo": 0.25, "2 grandpa": 0.95, "3 the rule": 1.2, "5 my money": 0.5, "6 a whole year": 0.4, "6 you buffalo": 0.95, "7 I call Amma": 0.3, "8 did you eat": 1.0, "9 for everybody": 0.7, "9 but my mother": 1.2, "10 why two": 1.05, "12 I opened it": 0.95, "13 you got old": 1.4, "14 gone": 1.0, "15 who would you call": 1.15, "1 again": 0.25 },
    names: [["1 buffalo", "thatha", "తాత"], ["2 grandpa", "suri", "సిరిసిల్ల"], ["5 my money", "seth", "వడ్డీ వ్యాపారి"], ["6 a whole year", "ammamma", "అమ్మమ్మ"]],
    shots: [
      shot("1 buffalo", 0, "room", "home", [[0, [RM + 0.25, 1.62, 1.05], [RM + 0.25, 1.72, -2.3], 46], [2.4, [RM + 0.25, 1.62, 0.55], [RM + 0.25, 1.78, -2.3], 44]]),
      shot("2 grandpa", s("2a") - 0.12, "room", "home", [[0, [RM - 0.15, 1.42, 2.75], [RM - 0.05, 1.32, -1.2], 44], [2.8, [RM - 0.2, 1.4, 2.35], [RM - 0.1, 1.32, -1.2], 43]]),
      shot("3 the rule", s("2b") - 0.12, "square", "nye", [[0, [SQ, 2.9, 1.6], [SQ, 5.0, -6.4], 42], [1.5, [SQ, 2.5, 2.4], [SQ, 3.6, -6.4], 46], [4.4, [SQ + 0.1, 1.55, 4.0], [SQ + 0.1, 1.5, -2.4], 47], [6.3, [SQ + 0.1, 1.5, 3.5], [SQ + 0.1, 1.45, -2.4], 46]]),
      shot("4 only one", s("2c") - 0.12, "square", "nye", [[0, [SQ + 1.7, 1.4, 1.75], [SQ + 1.6, 1.36, -2], 42], [2, [SQ + 1.7, 1.4, 1.5], [SQ + 1.6, 1.36, -2], 41]]),
      shot("5 my money", s("3a") - 0.28, "square", "nye", [[0, [SQ + 2.95, 1.42, 2.3], [SQ + 2.95, 1.32, -2], 44], [3.0, [SQ + 2.95, 1.4, 1.95], [SQ + 2.95, 1.32, -2], 43]], { p: 0.35, q: 0.4 }),
      shot("6 a whole year", s("4a") - 0.2, "room", "home", [[0, [RM - 0.5, 1.35, 3.4], [RM + 0.05, 1.22, -1.4], 44], [3.2, [RM + 0.1, 1.3, 2.35], [RM + 0.2, 1.2, -1.4], 43]]),
      shot("6 you buffalo", s("4b") - 0.18, "room", "home", [[0, [RM + 0.25, 1.32, 1.75], [RM + 0.28, 1.2, -1.4], 43], [2.8, [RM + 0.25, 1.32, 1.5], [RM + 0.28, 1.2, -1.4], 42]], { p: 0.3, q: 0.4 }),
      shot("7 I call Amma", s("5a") - 0.2, "room", "home", [[0, [RM - 0.05, 1.5, 1.85], [RM - 0.42, 1.36, -1.6], 41], [3.1, [RM - 0.15, 1.46, 1.35], [RM - 0.42, 1.37, -1.6], 40]]),
      shot("8 did you eat", CAME - 0.15, "room", "home", [[0, [RM + 0.1, 1.42, 2.3], [RM + 0.12, 1.3, -1.5], 42], [3.4, [RM + 0.1, 1.4, 1.95], [RM + 0.12, 1.3, -1.5], 41]], { p: 0.35, q: 0.7 }),
      shot("9 for everybody", s("6a") - 0.15, "square", "nye", [[0, [SQ - 0.1, 1.38, 2.9], [SQ - 0.1, 1.28, -2.2], 44], [1.7, [SQ - 0.1, 1.38, 2.7], [SQ - 0.1, 1.3, -2.2], 44]]),
      shot("9 but my mother", GO2, "room", "home", [[0, [RM + 0.12, 1.42, 1.7], [RM + 0.13, 1.32, -1.5], 41], [2.5, [RM + 0.12, 1.42, 1.45], [RM + 0.13, 1.33, -1.5], 41]]),
      shot("10 why two", s("7a") - 0.15, "room", "home", [[0, [RM + 0.1, 1.42, 1.95], [RM + 0.13, 1.32, -1.5], 42], [2.2, [RM + 0.14, 1.42, 1.8], [RM + 0.16, 1.32, -1.5], 42], [5.1, [RM + 0.16, 1.42, 1.65], [RM + 0.16, 1.33, -1.5], 41]], { p: 0.25, q: 0.4 }),
      shot("11 behind the door", s("8") - 0.15, "room", "home", [[0, [D + 0.55, 1.42, 3.0], [D + 0.75, 1.34, -1.2], 43], [3.4, [D + 0.7, 1.4, 1.9], [D + 0.8, 1.34, -1.2], 41], [6.2, [D + 0.74, 1.4, 1.5], [D + 0.82, 1.34, -1.2], 39]], { p: 0.35, q: 2.3, via: [[[RM + 1.5, 1.45, 3.1], [RM + 1.75, 1.36, -1.2]]] }),
      shot("12 I opened it", s("9") - 0.2, "room", "home", [[0, [RM - 0.55, 1.5, 1.95], [D - 0.45, 1.3, -1.1], 44], [2.7, [RM - 0.4, 1.48, 1.75], [D - 0.35, 1.3, -1.1], 43]]),
      shot("13 you got old", s("10a") - 0.6, "room", "home", [[0, [RM + 0.42, 1.42, 1.65], [RM + 0.44, 1.32, -1.5], 42], [1.7, [RM + 0.42, 1.41, 1.45], [RM + 0.44, 1.32, -1.5], 41], [4.2, [RM + 0.44, 1.4, 1.2], [RM + 0.44, 1.33, -1.5], 40]]),
      shot("14 gone", LEFT - 0.12, "room", "home", [[0, [RM + 0.3, 1.42, 1.9], [RM + 0.4, 1.3, -1.5], 42], [1.7, [RM + 0.1, 1.44, 2.9], [RM + 0.2, 1.36, -1.6], 43]], { p: 0.4, q: 0.7 }),
      shot("15 who would you call", s("11") - 0.35, "room", "home", [[0, [RM + 0.1, 1.44, 1.75], [RM + 0.1, 1.36, -1.6], 41], [3.2, [RM + 0.05, 1.42, 1.4], [RM + 0.05, 1.37, -1.6], 40]], { p: 0.3, q: 0.6 }),
      shot("1 again", LOOP, "room", "home", [[0, [RM + 0.25, 1.66, 1.5], [RM + 0.25, 1.68, -2.3], 47], [T - LOOP, [RM + 0.25, 1.62, 1.05], [RM + 0.25, 1.72, -2.3], 46]]),
    ],
    now: (t, n) => ({ photo: n === "1 again" ? t < LOOP + 0.42 : !["1 buffalo", "2 grandpa", "6 a whole year", "6 you buffalo"].includes(n), clock: n.startsWith("9 for") ? 52 + (t - s("6a")) * 5 : Math.min(50, Math.max(0, (t - s("2b")) * 1.5)),
      door: n === "12 I opened it" || n.startsWith("13") || n.startsWith("14") || n.startsWith("15") ? sm(OPEN, OPEN + 0.95, t) : 0, spirits: ["thatha", "amma", "debtor", "farmer", "aunty"],
      puffs: n.startsWith("1 ") ? [[[RM + 0.25, 0.7, -2.0], n === "1 again" ? LOOP + 0.4 : -0.25]] : n.startsWith("3") ? [[[SQ + 0.62, 0, -1.6], s("2b") + 3.2], [[SQ - 1.12, 0, -1.7], s("2b") + 2.7]] : n.startsWith("5") ? [[[SQ + 3.4, 0, -1.5], POOF]] : n.startsWith("7") || n.startsWith("8") ? [[[RM + 0.55, 0, -1.15], CAME]] : n.startsWith("9 for") ? [[[SQ - 0.5, 0, -1.7], s("6a") + 0.75], [[SQ + 0.75, 0, -2.0], s("6a") + 1.05]] : n.startsWith("14") || n.startsWith("13") ? [[[RM + 0.05, 0, -1.15], LEFT]] : [],
      fire: n.startsWith("3") || n.startsWith("4") || n.startsWith("5") || n.startsWith("9 for") ? [s("2b") + 2.2, s("2b") + 3.6, s("2b") + 5.0] : undefined }),
    crowd: (n) => n.startsWith("3") ? { beats: [[0, "lookup"], [s("2b") + 3.6, "adore", 0.5]], face: [[0, "nervous"], [s("2b") + 3.5, "happy"]] } : { beats: [[0, "adore"]], face: [[0, "tender"]] },
    parts: (A) => [
      // 1 out of the picture
      { id: "thatha", sh: ["1 buffalo"], at: [RM + 0.25, -2.24], y: 0.68, yaw: 0, beats: [[0, "fists"]], look: [[0, "cam"]], face: [[0, "yell"]], say: ["1"], loud: 1.4 },
      { id: "thatha", sh: ["1 again"], soul: true, from: LOOP + 0.42, at: [RM + 0.25, -2.24], y: 0.68, yaw: 0, beats: [[0, "fists"]], look: [[0, "cam"]], face: [[0, "yell"]] },
      { id: "suri", sh: ["2 grandpa"], at: [RM - 0.55, -0.5], yaw: 0.12, beats: [[0, "strap"], [s("2a") + 1.0, "shrug", 0.35]], look: [[0, "cam"]], face: [[0, "deadpan"]], say: ["2a"] },
      { id: "thatha", sh: ["2 grandpa"], path: [[A("2 grandpa"), RM + 0.35, -1.35], [A("2 grandpa") + 1.0, RM + 0.6, -1.15], [A("2 grandpa") + 1.7, RM + 0.6, -1.15], [A("3 the rule"), RM + 0.35, -1.0]], yaw: 0.05, beats: [[0, "search"]], look: [[0, "front"]], face: [[0, "rage"]] },
      // 3 midnight: they come back
      { id: "farmer", sh: TOWN, soul: true, from: s("2b") + 3.25, at: [SQ + 0.62, -1.6], yaw: -0.4, beats: [[0, "plead"]], look: [[0, "boy"]], face: [[0, "happy"]] },
      { id: "boy", sh: TOWN, at: [SQ + 0.1, -1.4], yaw: 0.5, beats: [[0, "lookup"], [s("2b") + 3.35, "party", 0.4]], look: [[0, "front"], [s("2b") + 3.3, "farmer"]], face: [[0, "nervous"], [s("2b") + 3.3, "happy"]] },
      { id: "aunty", sh: TOWN, soul: true, from: s("2b") + 2.75, at: [SQ - 1.12, -1.7], yaw: 0.35, beats: [[0, "adore"]], look: [[0, "girl"]], face: [[0, "tender"]] },
      { id: "girl", sh: TOWN, at: [SQ - 0.5, -1.75], yaw: -0.4, beats: [[0, "lookup"], [s("2b") + 2.9, "heart", 0.5]], look: [[0, "front"], [s("2b") + 2.8, "aunty"]], face: [[0, "nervous"], [s("2b") + 2.85, "shock"], [s("2b") + 3.7, "cry"]] },
      { id: "uncle", sh: TOWN, at: [SQ + 0.1, -3.3], yaw: 0, beats: [[0, "lookup"]], look: [[0, [SQ, 4, 0]]], face: [[0, "smile"]] },
      { id: "suri", sh: ["4 only one"], at: [SQ + 1.6, -1.0], yaw: 0.05, beats: [[0, "one"]], look: [[0, "cam"]], face: [[0, "smile"]], say: ["2c"] },
      { id: "seth", sh: ["5 my money"], at: [SQ + 2.5, -1.55], yaw: 0.5, beats: [[0, "fume"], [POOF + 0.1, "gone", 0.4]], look: [[0, "debtor"], [POOF + 0.6, "cam"]], face: [[0, "rage"], [POOF, "shock"], [POOF + 0.65, "sad"]], say: ["3a"], loud: 1.3, L: [[0, "ledger"]] },
      { id: "debtor", sh: ["5 my money"], soul: true, to: POOF + 0.12, at: [SQ + 3.4, -1.5], yaw: -0.42, beats: [[0, "shy"]], look: [[0, "cam"]], face: [[0, "coy"], [s("3b"), "smirk"]], say: ["3b"] },
      // 6 grandmother has waited the whole year
      { id: "ammamma", sh: ["6 a whole year", "6 you buffalo"], at: [RM - 0.15, -1.15], yaw: 0.45, beats: [[0, "hang"], [s("4a") + 1.2, "heart", 0.5], [s("4b") - 0.1, "scold", 0.35], [e("4b") + 0.15, "sobbing", 0.45]], look: [[0, "thatha"]], face: [[0, "tender"], [s("4a") + 1.6, "sad"], [s("4b") - 0.15, "sob"], [e("4b") + 0.1, "cry"]], say: ["4b"], loud: 1.3 },
      { id: "thatha", sh: ["6 a whole year", "6 you buffalo"], at: [RM + 0.62, -1.2], yaw: -0.4, beats: [[0, "hang"], [s("4b") + 0.5, "shy", 0.5], [e("4b") + 0.2, "beg", 0.5]], look: [[0, "ammamma"]], face: [[0, "tender"], [s("4b") + 0.4, "nervous"], [e("4b") + 0.2, "tender"]] },
      // 7 to 10 Amma
      { id: "suri", sh: ["7 I call Amma", "8 did you eat"], at: [RM - 0.4, -1.1], yaw: [[CAME, 0.12], [CAME + 0.6, 0.5]], beats: [[0, "strap"], [s("5a") + 1.6, "heart", 0.6], [CAME + 0.1, "freeze", 0.35], [s("5b") + 0.6, "droop", 0.6]], look: [[0, "cam"], [CAME + 0.05, "amma"]], face: [[0, "tender"], [s("5a") + 1.5, "sad"], [CAME, "shock"], [s("5b") + 0.3, "cry"]], say: ["5a"] },
      { id: "amma", sh: ["8 did you eat"], soul: true, from: CAME + 0.08, path: [[s("5b") - 0.5, RM + 0.55, -1.15], [s("5b") + 0.1, RM + 0.36, -1.12]], yaw: -0.5, beats: [[0, "adore"], [s("5b") + 1.6, "plead", 0.5]], look: [[0, "suri"]], face: [[0, "tender"], [s("5b") + 1.7, "pity"], [e("5b"), "tender"]], say: ["5b"] },
      { id: "farmer", sh: ["9 for everybody"], soul: true, to: s("6a") + 0.8, at: [SQ - 0.5, -1.7], yaw: 0.45, beats: [[0, "wave"]], look: [[0, "boy"]], face: [[0, "tender"]] },
      { id: "boy", sh: ["9 for everybody"], at: [SQ + 0.08, -1.5], yaw: -0.3, beats: [[0, "wave"], [s("6a") + 0.95, "droop", 0.5]], look: [[0, "farmer"]], face: [[0, "smile"], [s("6a") + 0.85, "sad"]] },
      { id: "aunty", sh: ["9 for everybody"], soul: true, to: s("6a") + 1.1, at: [SQ + 0.75, -2.0], yaw: -0.1, beats: [[0, "wave"]], look: [[0, "cam"]], face: [[0, "tender"]] },
      { id: "amma", sh: ["9 but my mother", "10 why two"], at: [RM + 0.52, -1.12], yaw: [[s("7b") + 0.4, -0.35], [s("7b") + 1.4, 0.15]], beats: [[0, "adore"], [s("7b") - 0.1, "one", 0.45], [s("7b") + 1.6, "heart", 0.6]], look: [[0, "suri"], [s("7b") + 1.5, [D + 1, 1.4, 0.4]]], face: [[0, "tender"], [s("7b") + 1.7, "pity"]], say: ["7b"] },
      { id: "suri", sh: ["9 but my mother", "10 why two"], at: [RM - 0.28, -1.1], yaw: 0.45, beats: [[0, "droop"], [s("7a") - 0.1, "plead", 0.5], [s("7b") + 1.5, "freeze", 0.5]], look: [[0, "amma"]], face: [[0, "tender"], [s("7a"), "sad"], [s("7b") + 1.6, "shock"]], say: ["7a"] },
      // 11 the father on the other side of the wall
      { id: "nanna", sh: ["11 behind the door"], at: [D + 0.8, -1.0], yaw: -0.12, beats: [[0, "listen"], [s("8") + 3.4, "heart", 0.7]], look: [[0, [D - 0.5, 1.5, 1.2]], [s("8") + 3.2, "cam"], [s("8") + 4.6, [D - 0.4, 1.2, 1.2]]], face: [[0, "tender"], [s("8") + 1.8, "cry"]] },
      { id: "amma", sh: ["11 behind the door"], at: [RM + 0.52, -1.12], yaw: [[s("8") + 0.1, 0.15], [s("8") + 1.0, -0.2]], beats: [[0, "heart"]], look: [[0, "suri"]], face: [[0, "tender"]] },
      { id: "suri", sh: ["11 behind the door"], at: [RM - 0.28, -1.1], yaw: 0.45, beats: [[0, "freeze"]], look: [[0, "amma"]], face: [[0, "shock"]] },
      // 12 this time the door opens
      { id: "suri", sh: ["12 I opened it"], path: [[OPEN + 0.45, D - 0.72, -0.5], [OPEN + 1.2, D - 1.5, -0.62]], yaw: [[OPEN + 0.5, 0.75], [OPEN + 1.2, 0.5]], beats: [[0, "open"], [OPEN + 1.2, "droop", 0.5]], look: [[0, "front"], [OPEN + 0.7, "cam"]], face: [[0, "sad"], [OPEN + 0.8, "tender"]] },
      { id: "nanna", sh: ["12 I opened it"], at: [D + 0.42, -1.4], yaw: -0.85, beats: [[0, "listen"], [OPEN + 0.5, "freeze", 0.4]], look: [[0, "cam"]], face: [[0, "cry"], [OPEN + 0.45, "shock"], [OPEN + 1.4, "cry"]] },
      // 13 and 14 two people after twenty years
      { id: "amma", sh: ["13 you got old", "14 gone"], soul: true, to: LEFT + 0.05, at: [RM + 0.05, -1.15], yaw: 0.42, beats: [[0, "heart"], [s("10a") - 0.1, "adore", 0.4], [e("10a") + 0.3, "plead", 0.5]], look: [[0, "nanna"]], face: [[0, "tender"], [s("10a") + 0.2, "happy"], [e("10a") + 0.4, "tender"]], say: ["10a"] },
      { id: "nanna", sh: ["13 you got old", "14 gone", "15 who would you call"], path: [[A("13 you got old") - 0.1, RM + 1.2, -1.0], [A("13 you got old") + 0.7, RM + 0.84, -1.12], [LEFT + 1.5, RM + 0.84, -1.12], [LEFT + 2.6, RM + 0.5, -1.55]], yaw: [[LEFT + 1.2, -0.42], [LEFT + 2.4, -0.1]], beats: [[0, "heart"], [s("10b") - 0.1, "plead", 0.5], [LEFT + 0.1, "empty", 0.4], [s("11") + 0.2, "heart", 0.6]], look: [[0, "amma"], [LEFT + 0.9, "cam"]], face: [[0, "cry"], [s("10b") - 0.1, "tender"], [LEFT + 0.1, "sad"], [LEFT + 0.8, "cry"], [s("11") + 0.6, "tender"]], say: ["10b"] },
      { id: "suri", sh: ["14 gone", "15 who would you call"], path: [[LEFT + 0.15, RM - 1.5, -0.6], [LEFT + 1.3, RM - 0.3, -0.95]], yaw: 0.12, beats: [[0, "hang"], [s("11") - 0.1, "tell", 0.5]], look: [[0, "nanna"], [s("11") - 0.3, "cam"]], face: [[0, "sad"], [s("11") - 0.1, "tender"]], say: ["11"] },
    ] as Part[] };
});
