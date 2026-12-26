// TE03 "11:59": in this town the new year only comes when everybody has admitted the lies they told all year. The last lie is "I'm fine".
import DATA from "./lines.json"; import WORDS from "./words.json";
import { film, shot, at, base, sob, type Data, type Part, type Word } from "../film";
import { SQ, RM, CT, WALL_X } from "../places";
const D = RM + WALL_X;
export default film("TE03", "11:59", DATA as Data, WORDS as Word[], (s, e, T) => {
  const LOOP = T - 0.8, BELL = e("8") + 1.2, HUG = e("8") + 0.15, STOP = e("1a") - 0.5, LAST = s("7") + 2.05;
  return { key: ["అబద్ధాలు", "అబద్ధం", "గడియారం", "నిజం", "రెండు", "ఖాళీగున్నది", "బాగలేను", "బాగున్న", "ఎనభై", "తొమ్మిదే", "ఆఖరి"],
    poses: { // father and son, arm in arm: the near arms go behind each other's back, the outer hands are free
      hugR: (c) => base({ R: ["c", 0.35, 0.7, 1.4], L: at([RM + 1.42, 1.0, -0.98]), side: -0.05, ht: 0.16, hn: 0.08 + 0.04 * sob(c), up: -0.01 * sob(c) }), hugL: (c) => base({ L: ["c", 0.35, 0.72, 1.4], R: at([RM + 0.98, 1.05, -0.98]), side: 0.05, ht: -0.18, hn: 0.14 + 0.05 * sob(c), up: -0.012 * sob(c) }) },
    back: { "1 three two one": 1.6, "1 it stopped": 0.5, "2 the rule": 1.0, "3 the conductor": 0.4, "3 the slippers": 1.0, "3 five minutes": 1.0, "5 I'm fine": 0.3, "6 two plates": 0.2, "8 home": 1.3, "9 the bell": 1.2, "9 my age": 1.3, "10 who do you lie to": 1.4, "1 again": 1.6 },
    names: [["1 three two one", "raju", "నిజామాబాద్"], ["3 the conductor", "conductor", "కండక్టర్"], ["3 the slippers", "seenu", "చెప్పులు పోయినోడు"], ["3 five minutes", "aunty", "ఎప్పుడూ లేటే"], ["5 from the city", "suri", "హైదరాబాద్"]],
    shots: [
      shot("1 three two one", 0, "square", "nye", [[0, [SQ, 1.5, 3.7], [SQ, 2.3, -4], 52], [1.4, [SQ, 1.45, 3.1], [SQ, 2.0, -4], 50], [4.2, [SQ - 0.1, 1.4, 2.0], [SQ - 0.12, 1.6, -4], 46]]),
      shot("1 it stopped", s("1b") - 0.12, "square", "nye", [[0, [SQ + 1.02, 1.15, 1.75], [SQ + 0.72, 2.05, -3.4], 48], [2.2, [SQ + 1.02, 1.15, 1.5], [SQ + 0.68, 2.15, -3.4], 48]]),
      shot("2 the rule", s("2") - 0.12, "square", "nye", [[0, [SQ - 1.6, 1.42, 2.6], [SQ - 2.0, 1.36, -1.4], 44], [3.6, [SQ + 0.5, 1.42, 2.5], [SQ + 0.1, 1.36, -1.4], 44], [5.8, [SQ + 0.7, 1.9, 2.9], [SQ + 0.35, 2.7, -4.4], 48]]),
      shot("3 the conductor", s("3a") - 0.15, "square", "nye", [[0, [SQ - 2.5, 1.4, 1.5], [SQ - 2.5, 1.24, -1.6], 42], [2.3, [SQ - 2.5, 1.38, 1.2], [SQ - 2.5, 1.24, -1.6], 42]]),
      shot("3 the slippers", s("3b") - 0.12, "square", "nye", [[0, [SQ + 0.05, 1.42, 1.7], [SQ + 0.05, 1.3, -1.6], 43], [2.6, [SQ + 0.05, 1.4, 1.4], [SQ + 0.05, 1.3, -1.6], 42]], { p: 0.3, q: 0.42 }),
      shot("3 five minutes", s("3c") - 0.15, "square", "nye", [[0, [SQ + 2.75, 1.4, 1.75], [SQ + 2.75, 1.26, -1.6], 43], [3.0, [SQ + 2.75, 1.38, 1.4], [SQ + 2.75, 1.26, -1.6], 42]], { p: 0.32, q: 0.42 }),
      shot("4 still 11:59", s("4") - 0.15, "square", "nye", [[0, [SQ + 0.3, 1.9, 3.1], [SQ + 0.1, 2.6, -5.0], 50], [2.4, [SQ, 3.3, 0.6], [SQ, 4.7, -6.4], 40]], { p: 0.35, q: 0.6 }),
      shot("5 from the city", s("5a") - 0.2, "city", "nye", [[0, [CT + 0.9, 1.6, 3.4], [CT + 0.35, 1.9, -3], 46], [4.2, [CT + 0.35, 1.5, 1.95], [CT + 0.1, 1.5, -3], 43]]),
      shot("5 I'm fine", s("5b") - 0.2, "room", "home", [[0, [RM + 0.35, 1.45, 1.35], [RM + 0.25, 1.36, -1.6], 41], [2.4, [RM + 0.35, 1.44, 1.15], [RM + 0.25, 1.36, -1.6], 40]]),
      shot("6 the truth", s("6a") - 0.25, "city", "nye", [[0, [CT - 0.05, 1.46, 1.3], [CT + 0.02, 1.38, -2], 41], [2.0, [CT - 0.02, 1.44, 1.0], [CT + 0.02, 1.38, -2], 40]]),
      shot("6 two plates", s("6b") - 0.55, "room", "home", [[0, [RM + 0.2, 1.42, 1.1], [RM + 0.22, 1.34, -1.6], 40], [1.6, [RM + 0.2, 1.42, 1.2], [RM + 0.22, 1.32, -1.6], 41], [4.0, [RM + 0.1, 1.5, 3.1], [RM + 0.12, 1.24, -1.6], 45], [6.3, [RM + 0.28, 1.52, 1.75], [RM + 0.24, 1.0, -1.2], 43]]),
      shot("7 not moving", s("7") - 0.2, "square", "nye", [[0, [SQ + 0.35, 4.2, -2.6], [SQ, 5.2, -6.4], 38], [1.9, [SQ + 0.2, 4.4, -3.3], [SQ, 5.28, -6.4], 36]]),
      shot("7 my lie", LAST, "city", "nye", [[0, [CT + 0.1, 1.46, 1.35], [CT + 0.02, 1.38, -2], 41], [2.6, [CT + 0.06, 1.44, 0.85], [CT + 0.02, 1.39, -2], 39]]),
      shot("8 home", s("8") - 1.0, "room", "home", [[0, [D + 0.35, 1.5, 2.9], [D + 0.15, 1.3, -1.2], 45], [1.5, [RM + 1.5, 1.42, 1.85], [RM + 1.4, 1.32, -1.2], 43], [4.0, [RM + 1.25, 1.42, 1.45], [RM + 1.2, 1.32, -1.2], 41]]),
      shot("9 the bell", BELL - 0.1, "square", "nye", [[0, [SQ, 4.1, -2.8], [SQ, 5.3, -6.4], 40], [0.5, [SQ, 4.0, -2.4], [SQ, 5.3, -6.4], 41], [2.6, [SQ, 1.9, 4.2], [SQ, 2.5, -3], 52]]),
      shot("9 my age", s("9b") - 0.2, "square", "nye", [[0, [SQ + 0.1, 1.25, 1.75], [SQ + 0.1, 1.24, -1.6], 44], [2.8, [SQ + 0.08, 1.22, 1.35], [SQ + 0.08, 1.2, -1.6], 43]], { p: 0.3, q: 0.45 }),
      shot("10 who do you lie to", s("10") - 0.4, "room", "home", [[0, [RM + 0.2, 1.46, 2.5], [RM + 0.2, 1.24, -1.4], 44], [3.4, [RM + 0.2, 1.42, 1.7], [RM + 0.2, 1.3, -1.4], 42]]),
      shot("1 again", LOOP, "square", "nye", [[0, [SQ, 1.55, 4.1], [SQ, 2.4, -4], 52], [T - LOOP, [SQ, 1.5, 3.7], [SQ, 2.3, -4], 52]]),
    ],
    now: (t, n) => ({ clock: n === "1 three two one" ? Math.min(-0.6, -3.4 + t * 0.95) : n === "1 again" ? -3.4 - (T - t) : t >= BELL - 0.1 ? Math.min(40, Math.max(-0.6, (t - BELL) * 4)) : -0.6 + 0.16 * Math.max(0, Math.sin(t * 9)), plates: true, mother: true, photo: true, fire: t >= BELL ? [BELL + 0.25, BELL + 0.9, BELL + 1.7] : undefined, door: n === "8 home" ? 1 : 0 }),
    crowd: (n, A) => n.startsWith("1 three") ? { beats: [[0, "party"], [STOP + 0.15, "stuck", 0.5], [A("2 the rule"), "lookup", 0.6], [A("3 the conductor"), "chat", 0.6]], face: [[0, "happy"], [STOP + 0.3, "nervous"]] } : n.startsWith("9") ? { beats: [[0, "lookup"], [BELL + 0.4, "party", 0.6]], face: [[0, "nervous"], [BELL + 0.4, "happy"]] } : { beats: [[0, n === "1 again" ? "party" : "lookup"]], face: [[0, n === "1 again" ? "happy" : "nervous"]] },
    parts: (A) => { const B = BELL - 0.1, q = A("2 the rule"), Q2 = A("3 the conductor"); return [
      // 1 the count
      { id: "raju", sh: ["1 three two one", "1 it stopped"], at: [SQ - 0.12, -0.8], yaw: 0.05, beats: [[0, "count"], [STOP, "stuck", 0.45]], look: [[0, "cam"], [STOP + 0.1, [SQ, 6, 2]]], face: [[0, "yell"], [e("1a") - 0.02, "shock"]], say: ["1a"], loud: 1.35 },
      { id: "girl", sh: ["1 three two one", "1 it stopped"], at: [SQ - 0.95, -1.7], yaw: 0.2, beats: [[0, "party"], [STOP + 0.15, "stuck", 0.5]], look: [[0, "cam"]], face: [[0, "happy"], [STOP + 0.3, "nervous"]] },
      { id: "girl", sh: ["1 again"], at: [SQ - 0.95, -1.7], yaw: 0.2, beats: [[0, "party"]], look: [[0, "cam"]], face: [[0, "happy"]] },
      { id: "seenu", sh: ["1 three two one", "1 it stopped"], at: [SQ + 0.35, -2.3], yaw: -0.2, beats: [[0, "party"], [STOP + 0.1, "stuck", 0.5]], look: [[0, "cam"]], face: [[0, "happy"], [STOP + 0.3, "shock"]] },
      { id: "seenu", sh: ["1 again"], at: [SQ + 0.35, -2.3], yaw: -0.2, beats: [[0, "party"]], look: [[0, "cam"]], face: [[0, "happy"]] },
      { id: "boy", sh: ["1 three two one"], at: [SQ + 0.42, -0.55], yaw: -0.1, beats: [[0, "party"], [STOP + 0.2, "stuck", 0.5]], look: [[0, "cam"]], face: [[0, "happy"], [STOP + 0.3, "shock"]] },
      { id: "boy", sh: ["1 again"], at: [SQ + 0.42, -0.55], yaw: -0.1, beats: [[0, "party"]], look: [[0, "cam"]], face: [[0, "happy"]] },
      { id: "farmer", sh: ["1 three two one", "1 it stopped"], at: [SQ - 0.75, -2.9], yaw: 0.1, beats: [[0, "clap"], [STOP + 0.2, "stuck", 0.5]], look: [[0, "cam"]], face: [[0, "happy"], [STOP + 0.3, "nervous"]] },
      { id: "raju", sh: ["1 again"], at: [SQ - 0.12, -0.8], yaw: 0.05, beats: [[0, "count"]], look: [[0, "cam"]], face: [[0, "happy"]] },
      { id: "suri", sh: ["1 three two one", "1 it stopped"], at: [SQ + 0.95, -1.3], yaw: -0.1, beats: [[0, "clap"], [STOP + 0.15, "freeze", 0.4], [s("1b") - 0.12, "pointup"]], look: [[0, "cam"], [e("1b") - 0.3, [SQ + 0.4, 3, 2]]], face: [[0, "happy"], [STOP + 0.3, "nervous"]], say: ["1b"] },
      // 2 the rule, on a walk through the waiting town
      { id: "suri", sh: ["2 the rule"], path: [[q, SQ - 2.3, 0.0], [q + 3.6, SQ - 0.2, 0.0], [Q2, SQ - 0.15, 0.0]], yaw: [[q + 3.0, 0.75], [q + 3.7, 0.1]], beats: [[0, "tell"], [q + 4.0, "pointup", 0.5]], look: [[0, "cam"]], face: [[0, "smirk"], [q + 2.4, "smile"]], say: ["2"] },
      { id: "uncle", sh: ["2 the rule"], at: [SQ - 2.75, -2.6], yaw: 0.2, beats: [[0, "lookup"]], look: [[0, "front"]], face: [[0, "nervous"]] },
      { id: "aunty", sh: ["2 the rule"], at: [SQ - 1.55, -2.1], yaw: 0.1, beats: [[0, "shy"]], look: [[0, "front"]], face: [[0, "nervous"]] },
      { id: "seth", sh: ["2 the rule"], at: [SQ + 0.95, -1.9], yaw: -0.2, beats: [[0, "uneasy"]], look: [[0, "suri"]], face: [[0, "nervous"]] },
      // 3 confessions
      { id: "conductor", sh: ["3 the conductor"], at: [SQ - 2.5, -1.3], yaw: 0.02, beats: [[0, "hang"], [s("3a") - 0.1, "bags", 0.4]], look: [[0, "cam"]], face: [[0, "nervous"], [e("3a"), "coy"]], say: ["3a"], loud: 1.15, R: [[0, "coinbag"]], L: [[0, "coinbag"]] },
      { id: "raju", sh: ["3 the slippers"], at: [SQ - 0.38, -1.3], yaw: 0.35, beats: [[0, "hang"], [s("3b") - 0.05, "show", 0.35]], look: [[0, "seenu"], [e("3b") - 0.1, "cam"]], face: [[0, "nervous"], [e("3b"), "coy"]], say: ["3b"], loud: 1.15, L: [[0, "slippers"]] },
      { id: "seenu", sh: ["3 the slippers"], at: [SQ + 0.5, -1.35], yaw: -0.4, beats: [[0, "hang"], [s("3b") + 1.1, "freeze", 0.35], [e("3b") + 0.05, "angry", 0.35]], look: [[0, "raju"]], face: [[0, "smile"], [s("3b") + 1.1, "shock"], [e("3b") + 0.05, "rage"]] },
      { id: "aunty", sh: ["3 five minutes"], at: [SQ + 2.4, -1.3], yaw: 0.12, beats: [[0, "admit"], [s("3c") + 1.9, "shy", 0.45]], look: [[0, "cam"]], face: [[0, "smile"], [s("3c") + 1.9, "nervous"], [e("3c"), "coy"]], say: ["3c"] },
      { id: "uncle", sh: ["3 five minutes"], at: [SQ + 3.25, -1.45], yaw: -0.2, beats: [[0, "fold"]], look: [[0, "cam"], [s("3c") + 1.9, "aunty"]], face: [[0, "deadpan"], [e("3c"), "rage"]] },
      ...([["girl", -1.15, -2.3, 0.15], ["farmer", 1.35, -2.4, -0.15]] as [string, number, number, number][]).map(([id, x, z, yaw]) => ({ id, sh: ["4 still 11:59"], at: [SQ + x, z] as [number, number], yaw, beats: [[0, "lookup"]] as [number, string][], look: [[0, "front"]] as [number, "front"][], face: [[0, "nervous"]] as [number, "nervous"][] })),
      // 5 to 7 two phones
      { id: "suri", sh: ["5 from the city", "6 the truth"], at: [CT + 0.05, -1.4], yaw: [[A("6 the truth") - 0.5, -0.12], [A("6 the truth") - 0.4, 0.08]], beats: [[0, "call"]], look: [[0, "cam"], [A("6 the truth") - 0.1, [CT + 0.5, 1.3, 2]], [s("6a") + 0.6, "cam"]], face: [[0, "tender"], [s("5a") + 2.6, "smile"], [A("6 the truth") - 0.1, "sad"]], say: ["5a", "6a"], R: [[0, "phone"]] },
      { id: "nanna", sh: ["5 I'm fine", "6 two plates"], at: [RM + 0.25, -1.62], yaw: 0.03, beats: [[0, "call"], [e("5b") + 0.25, "callsad", 0.6]], look: [[0, "cam"], [e("5b") + 0.3, [RM + 0.6, 0.6, 0.6]], [s("6b") - 0.05, "cam"], [s("6b") + 1.1, [RM - 0.9, 1.3, 1.4]], [s("6b") + 3.4, [RM + 0.4, 0.6, 0.2]]], face: [[0, "smile"], [e("5b") + 0.25, "sad"], [s("6b") + 0.9, "cry"]], say: ["5b", "6b"], R: [[0, "phone"]], deep: 0.12 },
      { id: "suri", sh: ["7 my lie"], at: [CT + 0.05, -1.4], yaw: 0.02, beats: [[0, "callsad"], [LAST + 0.7, "lower", 0.6]], look: [[0, "cam"]], face: [[0, "sad"], [e("7") - 0.5, "cry"]], say: ["7"], R: [[0, "phone"]] },
      // 8 he goes home: the town has all the time in the world, the clock is standing still
      { id: "suri", sh: ["8 home"], path: [[s("8") - 1.0, D + 0.55, -0.95], [s("8") - 0.15, RM + 1.68, -0.92], [HUG, RM + 1.68, -0.92], [HUG + 0.7, RM + 1.46, -0.8]], yaw: [[s("8") - 0.35, -1.0], [s("8") + 0.05, -0.45], [HUG, -0.45], [HUG + 0.4, -0.08]], beats: [[0, "strap"], [s("8") - 0.1, "droop", 0.5], [HUG, "hugL", 0.5]], look: [[0, "nanna"], [HUG + 0.1, "front"]], face: [[0, "sad"], [s("8") + 0.8, "cry"], [HUG + 0.1, "sob"]], say: ["8"] },
      { id: "nanna", sh: ["8 home"], at: [RM + 0.95, -0.82], yaw: [[HUG, 0.5], [HUG + 0.4, 0.08]], beats: [[0, "freeze"], [s("8") + 0.9, "heart", 0.5], [HUG + 0.05, "hugR", 0.5]], look: [[0, "suri"], [HUG + 0.1, "front"]], face: [[0, "shock"], [s("8") + 0.3, "cry"]] },
      // 9 midnight at last
      ...([["raju", -1.22, -0.95, 0.15, "happy"], ["seenu", 1.5, -1.9, -0.15, "happy"], ["girl", -0.85, -1.95, 0.2, "happy"], ["boy", 1.15, -0.8, -0.1, "happy"], ["conductor", 0.35, -3.1, -0.2, "happy"], ["aunty", -1.6, -3.0, 0.2, "happy"], ["farmer", -0.55, -2.6, 0.05, "happy"]] as [string, number, number, number, "happy"][]).map(([id, x, z, yaw, f]) => ({ id, sh: ["9 the bell"], at: [SQ + x, z] as [number, number], yaw, beats: [[0, "lookup"], [B + 0.5, "party", 0.6], ...(id === "raju" || id === "girl" ? [[s("9b") - 0.1, "clap", 0.45], [e("9b") - 0.1, "freeze", 0.35]] : [])] as [number, string, number?][], look: (id === "raju" || id === "girl" ? [[0, "cam"], [s("9b"), "ammamma"]] : [[0, "cam"]]) as [number, string][], face: [[0, "shock"], [B + 0.5, f]] as [number, "shock" | "happy"][], ...(id === "raju" ? { say: ["9a"], loud: 1.35 } : {}) })),
      { id: "ammamma", sh: ["9 my age"], at: [SQ + 0.08, -1.0], yaw: 0, beats: [[0, "lookup"], [B + 0.6, "clap", 0.5], [s("9b") - 0.25, "admit", 0.45], [s("9b") + 1.6, "one", 0.4]], look: [[0, "cam"]], face: [[0, "nervous"], [B + 0.5, "happy"], [s("9b") - 0.2, "coy"], [s("9b") + 1.7, "happy"]], say: ["9b"], loud: 1.15 },
      { id: "seth", sh: ["9 my age"], at: [SQ + 0.82, -1.9], yaw: -0.25, beats: [[0, "lookup"], [B + 0.6, "clap", 0.5], [s("9b") - 0.2, "laugh", 0.45], [e("9b") - 0.1, "freeze", 0.35]], look: [[0, "cam"], [s("9b"), "ammamma"]], face: [[0, "nervous"], [B + 0.5, "happy"], [e("9b") - 0.15, "shock"]] },
      // 10 two plates, two people
      { id: "nanna", sh: ["10 who do you lie to"], at: [RM + 0.62, -1.62], yaw: -0.15, beats: [[0, "heart"]], look: [[0, "suri"]], face: [[0, "tender"]], deep: 0.12 },
      { id: "suri", sh: ["10 who do you lie to"], at: [RM - 0.12, -1.62], yaw: 0.08, beats: [[0, "strap"], [s("10") + 0.1, "tell", 0.5]], look: [[0, "nanna"], [s("10") - 0.1, "cam"]], face: [[0, "tender"]], say: ["10"], deep: 0.12 },
    ] as Part[]; } };
});
