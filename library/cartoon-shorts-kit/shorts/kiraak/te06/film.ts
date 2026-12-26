// TE06 "చివరి బస్సు" (the last bus): eleven tickets, twelve people. The passenger without a ticket is the driver who died at this bend; the man at the wheel is his son.
import DATA from "./lines.json"; import WORDS from "./words.json";
import { base, film, sm, lerp, shot, type Data, type Part, type Word } from "../film";
import { HL } from "../sites"; import { EDGE, busDrop } from "../next";
const { sin, PI } = Math, V = 1.7, word = (l: string, i: number) => (WORDS as Word[]).filter((w) => w.line === l)[i].s;
/** windows of the bus, metres from its middle; the door */
const WIN = (i: number) => -2.21 + 1.18 * i, DOOR = -3.5, IN = 0.55;
export default film("TE06", "చివరి బస్సు", DATA as Data, WORDS as Word[], (s, e, T) => {
  const BACK = s("4") - 0.45, BELL = e("6") + 0.35, STOP = s("7") - 0.25, LOOK = word("7", 3) - 0.2, PAST = s("8") - 0.45, FALL = word("8", 7) - 0.15, SON = s("9") - 0.3, SOUL = word("9", 4) - 0.35, NOW = s("11") - 0.45, WHO = word("11", 7) - 0.2, LOOP = T - 0.8;
  const NIGHT = ["1 eleven tickets", "2 every night", "3 are you human"], OLD = ["4 the back seat", "5 get off", "6 after the bend"], CAB = ["9 his son", "10 for him"], ENDS = ["11 twelve tickets", "11 who protects"];
  const HALT = HL - 4.0, TEN = HL - 4.6;
  /** where the bus is: it rolls through the forest, brakes at the missing bridge, and rolls on */
  const bus = (t: number): number => { if (t < BACK) return HL + 26 - V * t; if (t < BELL) return HL + 24 - V * (t - BACK); if (t < PAST) { const d = STOP - BELL, u = Math.min(1, (t - BELL) / d), D = V * 1.6 * d * 0.5; return HALT + D * (1 - u) * (1 - u); } if (t < SON) { const u = Math.max(0, t - FALL); return TEN - 2.6 * u * u; } if (t < NOW) return HL + 25 - V * (t - SON); if (t < LOOP) return HL + 24 - V * (t - NOW); return HL + 26 - V * (t - T); };
  const tilt = (t: number) => (t >= PAST && t < SON ? 0.02 + 0.012 * sin((t - PAST) * 5) * (t < FALL ? 1 : 0) + 0.8 * sm(FALL + 0.1, FALL + 1.5, t) : 0), rolls = (t: number) => (t < BELL || t >= SON ? 1 : 0);
  const on = (o: number, z = IN) => (t: number): [number, number] => [bus(t) + o, z];
  /** somebody in a window */
  const seat = (id: string, i: number, sh: string[], beats: Part["beats"], face: Part["face"], look: Part["look"], y = 0.64, more: Partial<Part> = {}): Part => ({ id, sh, pos: on(WIN(i)), ride: true, y, yaw: 0, beats, face, look, ...more });
  const driver = (sh: string[], face: Part["face"], look: Part["look"], more: Partial<Part> = {}): Part => ({ id: "suri", sh, pos: on(-3.2, -0.6), ride: true, y: 0.8, yaw: -PI / 2, beats: [[0, "drive"]], face, look, ...more });
  return { key: ["పదకొండు.", "పన్నెండు!", "ఎక్కువుంటరు.", "దెయ్యమంటవా?", "ముసలాయన.", "దిగు!", "బ్రిడ్జి", "లేదు!", "పదకొండు", "డ్రైవర్", "కొడుకు.", "భయం.", "రోజూ", "పన్నెండు", "ఎవరు?"],
    names: [["1 eleven tickets", "conductor", "కండక్టర్"], ["3 are you human", "aunty", "అర టికెట్"]],
    bus, along: [...NIGHT, ...OLD, ...CAB, ...ENDS, "1 again"],
    shots: [
      shot("1 eleven tickets", 0, "hill", "storm", [[0, [-2.45, 1.75, 7.9], [-2.45, 1.8, 0], 46], [2.6, [-2.5, 1.75, 6.9], [-2.5, 1.8, 0], 46]]),
      shot("2 every night", s("2") - 0.15, "hill", "storm", [[0, [-1.6, 1.75, 6.9], [-1.6, 1.85, 0], 46], [2.7, [2.75, 1.85, 5.6], [2.75, 1.95, 0], 46], [3.5, [2.9, 1.85, 5.2], [2.9, 1.95, 0], 45]], { p: 0.2, q: 0.6 }),
      shot("3 are you human", s("3a") - 0.35, "hill", "storm", [[0, [-2.95, 1.85, 5.9], [-2.95, 1.85, 0], 45], [2.2, [-2.9, 1.88, 5.5], [-2.9, 1.88, 0], 45], [5, [-2.85, 1.9, 5.2], [-2.85, 1.92, 0], 45]]),
      shot("4 the back seat", BACK, "hill", "storm", [[0, [2.55, 1.85, 5.6], [2.55, 1.95, 0], 45], [3.0, [3.1, 1.9, 4.6], [3.1, 1.98, 0], 44]]),
      shot("5 get off", s("5") - 0.2, "hill", "storm", [[0, [3.1, 1.9, 4.6], [3.1, 1.98, 0], 44], [0.8, [3.1, 1.92, 4.3], [3.1, 2.0, 0], 44]], { p: 0.2, q: 0.3 }),
      shot("6 after the bend", s("6") - 0.4, "hill", "storm", [[0, [3.5, 1.92, 3.6], [3.55, 2.0, 0], 42], [1.8, [3.6, 1.95, 3.1], [3.62, 2.02, 0], 41]], { p: 0.3, q: 0.55 }),
      shot("7 the bell", BELL, "hill", "storm", [[0, [HL - 13.6, 2.6, 8.4], [HL - 6.4, 1.5, 0.4], 50], [STOP - BELL, [HL - 13.2, 2.5, 7.6], [HL - 7.0, 1.45, 0.4], 49], [4, [HL - 12.9, 2.4, 7.0], [HL - 7.2, 1.5, 0.4], 48]]),
      shot("7 no bridge", LOOK, "hill", "storm", [[0, [HL - 15.4, 2.2, 7.6], [HL - 8.7, 1.0, 0.8], 50], [2.2, [HL - 16.4, 3.1, 8.6], [HL - 9.4, 0.55, 0.6], 52]]),
      shot("8 ten years ago", PAST, "hill", "evening", [[0, [HL - 5.7, 1.95, 11.2], [HL - 5.7, 1.6, 0.5], 50], [2.6, [HL - 5.9, 1.85, 10.4], [HL - 5.9, 1.6, 0.5], 50]]),
      shot("8 he stayed", FALL - 0.5, "hill", "evening", [[0, [HL - 1.6, 2.2, 8.4], [HL - 7.0, 1.2, 0.2], 50], [2.0, [HL - 1.9, 2.3, 8.0], [HL - 8.2, 0.6, 0.2], 50]], { p: 0.35, q: 0.6 }),
      shot("9 his son", SON, "hill", "storm", [[0, [-7.8, 1.82, 0.36], [-3.4, 1.98, -0.2], 37], [2.4, [-7.7, 1.82, 0.42], [-3.4, 1.98, -0.16], 36]]),
      shot("10 for him", s("10") - 0.35, "hill", "storm", [[0, [-7.6, 1.82, 0.42], [-3.4, 1.98, -0.15], 35], [3.6, [-7.3, 1.83, 0.44], [-3.4, 1.99, -0.12], 34]], { p: 0.4, q: 0.8 }),
      shot("11 twelve tickets", NOW, "hill", "storm", [[0, [3.1, 1.88, 4.9], [3.1, 1.96, 0], 44], [2.4, [3.1, 1.9, 4.4], [3.1, 1.98, 0], 44]]),
      shot("11 who protects", WHO, "hill", "storm", [[0, [2.7, 1.85, 5.4], [2.7, 1.95, 0], 45], [3.0, [1.75, 2.1, 11.6], [1.75, 2.2, 0], 47]], { p: 0.3, q: 0.8 }),
      shot("1 again", LOOP, "hill", "storm", [[0, [-2.4, 1.75, 8.5], [-2.4, 1.8, 0], 46], [0.8, [-2.45, 1.75, 7.9], [-2.45, 1.8, 0], 46]]),
    ],
    now: (t) => ({ bus: bus(t), busV: rolls(t), tilt: tilt(t), past: t >= PAST && t < SON, beam: t >= FALL + 1.0 && t < SON ? 0 : t >= SON && t < NOW ? 0 : 1, spirits: t >= SON ? ["nanna"] : [], flash: 0 }),
    // whoever stands in the hanging bus goes down with it
    ride: (w, t, n) => (n.startsWith("8") && w.id === "nanna" ? { ...w, y: (w.y ?? 0) + busDrop(bus(t), tilt(t)) + DOOR * Math.tan(tilt(t)) } : w),
    parts: () => [
      // the ride: conductor in the door, his passengers in the windows, the quiet one in the last
      { id: "conductor", sh: NIGHT, pos: on(DOOR, 0.98), ride: true, y: 0.86, yaw: 0.2, R: [[0, "tickets"]], beats: [[0, "tally"], [s("2"), "secret", 0.4], [s("3a") - 0.2, "ask", 0.4], [s("3b") + 0.2, "caught", 0.35]], look: [[0, "cam"], [s("3a") - 0.1, "aunty"], [e("3b") - 0.3, "cam"]], face: [[0, "nervous"], [s("3a"), "nervous"], [s("3b") + 0.3, "shock"]], say: ["1", "2", "3a"] },
      /* right behind the conductor, so that no second head grows out of his shoulder */ driver(NIGHT, [[0, "deadpan"]], [[0, "front"]], { pos: on(-3.75, -0.6) }), driver(["1 again"], [[0, "deadpan"]], [[0, "front"]], { pos: on(-3.75, -0.6) }),
      seat("aunty", 0, NIGHT, [[0, "sill"], [s("3b") - 0.15, "shakefist", 0.3]], [[0, "calm"], [s("3a") + 0.4, "shock"], [s("3b") - 0.1, "scold"]], [[0, "front"], [s("3a"), "conductor"], [s("3b") + 1.2, "cam"], [s("3b") + 1.9, "conductor"]], 0.62, { say: ["3b"], loud: 1.35 }),
      seat("x1", 1, NIGHT, [[0, "sill"]], [[0, "smile"], [s("3b") + 0.2, "shock"]], [[0, "front"], [s("3b"), "aunty"]]), seat("x4", 2, NIGHT, [[0, "sill"]], [[0, "calm"]], [[0, "front"]]), seat("x3", 3, NIGHT, [[0, "sill"]], [[0, "closed"]], [[0, "front"]]), seat("x5", 4, NIGHT, [[0, "sill"]], [[0, "smile"]], [[0, "front"]]),
      seat("nanna", 5, NIGHT, [[0, "sitstill"]], [[0, "deadpan"]], [[0, "front"], [e("2") - 0.9, "cam"]], 0.66),
      // the last seat
      { id: "conductor", sh: OLD, pos: on(WIN(4)), ride: true, y: 0.7, yaw: 0.15, beats: [[0, "secret"], [s("5") - 0.15, "getoff", 0.25], [s("6"), "caught", 0.4]], look: [[0, "cam"], [s("4") + 1.9, "nanna"], [s("4") + 2.5, "cam"], [s("5") - 0.2, "nanna"]], face: [[0, "nervous"], [s("5") - 0.1, "scold"], [s("6") + 0.2, "nervous"]], say: ["4", "5"], loud: 1.15 },
      seat("nanna", 5, OLD, [[0, "sitstill"]], [[0, "deadpan"], [s("6") - 0.2, "calm"]], [[0, "front"], [s("6") - 0.3, "cam"]], 0.66, { say: ["6"] }), seat("x3", 3, OLD, [[0, "sill"]], [[0, "closed"]], [[0, "front"]]), seat("x4", 2, OLD, [[0, "sill"]], [[0, "calm"]], [[0, "front"]]),
      // the bend: the bell rings, the bus stops, there is no bridge
      { id: "conductor", sh: ["7 the bell"], pos: on(DOOR, 0.98), ride: true, y: 0.86, yaw: -0.1, beats: [[0, "hang"], [BELL + 0.5, "caught", 0.3], [s("7") - 0.1, "bellup", 0.3]], look: [[0, "front"], [s("7") - 0.2, "cam"]], face: [[0, "nervous"], [BELL + 0.5, "alarm"]], say: ["7"], loud: 1.25 },
      driver(["7 the bell", "7 no bridge"], [[0, "shock"]], [[0, "front"]]),
      ...["aunty", "x1", "x4", "x3", "x5"].map((id, i) => seat(id, i, ["7 the bell", "7 no bridge"], [[0, "sill"]], [[0, "nervous"], [STOP - 0.3, "shock"]], [[0, "front"]])), seat("nanna", 5, ["7 the bell", "7 no bridge"], [[0, "sitstill"]], [[0, "calm"]], [[0, "front"]], 0.66),
      { id: "conductor", sh: ["7 no bridge"], at: [HL + EDGE + 0.95, 2.1], yaw: -0.75, beats: [[0, "stopall"]], look: [[0, "cam"], [LOOK + 1.0, [HL + EDGE - 4, -1.5, 1]], [LOOK + 2.0, "cam"]], face: [[0, "alarm"]], say: ["7"], loud: 1.3 },
      // ten years ago: everybody is out, the driver sends the last child away from the door
      { id: "nanna", sh: ["8 ten years ago", "8 he stayed"], pos: on(DOOR, 0.98), ride: true, y: 0.86, yaw: 0.25, beats: [[0, "sendoff"], [FALL - 0.35, "wavebye", 0.4]], look: [[0, "x6"], [PAST + 1.6, "front"]], face: [[0, "alarm"], [PAST + 1.8, "tender"]] },
      { id: "x6", sh: ["8 ten years ago", "8 he stayed"], path: [[PAST, HL - 7.4, 2.25], [PAST + 0.2, HL - 7.4, 2.25], [PAST + 1.9, HL - 5.5, 2.75], [T, HL - 5.5, 2.75]], yaw: [[PAST + 1.6, 0.9], [PAST + 2.2, -0.7]], beats: [[0, "runarms"], [PAST + 1.9, "reachout", 0.4]], look: [[0, "front"], [PAST + 2.0, "nanna"]], face: [[0, "alarm"], [PAST + 2.0, "cry"]] },
      ...([["x2", -4.7, 2.5, "freeze"], ["x3", -3.9, 2.9, "reachout"], ["x1", -3.1, 2.45, "freeze"], ["x4", -2.3, 2.85, "sobbing"], ["x5", -1.5, 2.4, "freeze"]] as [string, number, number, string][]).map(([id, x, z, p], i): Part => ({ id, sh: ["8 ten years ago", "8 he stayed"], at: [HL + x, z], yaw: -0.65, beats: [[0, p]], look: [[0, "front"], [PAST + 0.3 + 0.1 * i, "nanna"]], face: [[0, "shock"], [PAST + 1.6 + 0.1 * i, i % 2 ? "sad" : "cry"]] })),
      // tonight again: the son drives, the father stands beside him in a warm light
      driver(CAB, [[0, "nervous"], [s("10") + 1.6, "calm"]], [[0, "front"]], { yaw: -PI / 2 }),
      { id: "nanna", sh: CAB, soul: true, from: SOUL, pos: on(-2.72, 0.3), ride: true, y: 0.8, yaw: -PI / 2, beats: [[0, "guard"]], look: [[0, "suri"], [s("10") - 0.1, "cam"], [s("10") + 1.3, "suri"], [s("10") + 2.1, "cam"]], face: [[0, "tender"]], say: ["10"] },
      // twelve tickets, every night
      { id: "conductor", sh: ENDS, pos: on(WIN(4)), ride: true, y: 0.7, yaw: 0.1, R: [[0, "tickets"]], beats: [[0, "tally"], [word("11", 6) - 0.2, "heart", 0.6]], look: [[0, "cam"], [s("11") + 1.6, "nanna"], [WHO - 0.1, "cam"]], face: [[0, "tender"], [s("11") + 1.4, "smile"]], say: ["11"] },
      seat("nanna", 5, ENDS, [[0, "sitstill"]], [[0, "tender"], [s("11") + 1.8, "smile"]], [[0, "conductor"], [WHO + 0.6, "front"]], 0.66), ...["aunty", "x1", "x4", "x3"].map((id, i) => seat(id, i, ENDS, [[0, "sill"]], [[0, i === 3 ? "closed" : "smile"]], [[0, "front"]])), driver(ENDS, [[0, "calm"]], [[0, "front"]]),
      { id: "conductor", sh: ["1 again"], pos: on(DOOR, 0.98), ride: true, y: 0.86, yaw: 0.2, R: [[0, "tickets"]], beats: [[0, "tally"]], look: [[0, "cam"]], face: [[0, "nervous"]] }, ...["aunty", "x1", "x4", "x3", "x5"].map((id, i) => seat(id, i, ["1 again"], [[0, "sill"]], [[0, i === 3 ? "closed" : i % 2 ? "smile" : "calm"]], [[0, "front"]], i ? 0.64 : 0.62)),
    ] as Part[],
    poses: {
      tally: (c) => base({ R: ["a", 0.3, 0.2, 0.5], L: ["a", 0.42, 0.32 + 0.05 * sin(c.k * 6), 0.4], lean: 0.05, ht: 0.05 * sin(c.k * 3) }),
      secret: (c) => base({ R: ["a", 0.34, 0.12 + 0.03 * sin(c.k * 3), 0.5], L: ["h", 1.0, -0.35, 0.9], lean: 0.08, ht: -0.08 + 0.03 * sin(c.k * 2.4), hn: 0.03 * sin(c.k * 4) }),
      ask: (c) => base({ R: ["a", 0.34, 0.0, 0.5], L: ["a", 0.55, 0.12 + 0.04 * sin(c.k * 5), 0.42], lean: 0.1, ht: 0.1, hn: 0.03 * sin(c.k * 5) }),
      caught: (c) => base({ R: ["a", 0.42, 0.05 + 0.02 * sin(c.t * 14), 0.45], L: ["a", 0.42, 0.1 + 0.02 * sin(c.t * 13), 0.45], lean: -0.12, up: -0.01, ht: -0.06 }),
      shakefist: (c) => base({ R: ["a", 0.4, 0.34 + 0.12 * sin(c.k * 12), 0.5], L: ["c", 0.7, 0.62, 1.15], lean: 0.1, hn: 0.05 * sin(c.k * 12), ht: 0.05 * sin(c.k * 6) }),
      getoff: (c) => base({ R: ["c", 0.6, 0.6, 1.2], L: ["a", 0.62, 0.2 + 0.05 * sin(c.k * 9), 0.32], lean: 0.08, hn: 0.05 * sin(c.k * 9), ht: 0.05 }),
      sitstill: (c) => base({ R: ["c", 0.62, 0.55, 1.15], L: ["c", 0.62, 0.52, 1.15], lean: 0.03, ht: 0.02 * sin(c.t * 0.8) }),
      bellup: (c) => base({ R: ["a", 0.4, 0.62 + 0.04 * sin(c.k * 11), 0.35], L: ["a", 0.5, -0.1, 0.45], lean: 0.03, ht: 0.06 * sin(c.k * 5) }),
      stopall: (c) => base({ R: ["a", 0.72, 0.16 + 0.03 * sin(c.k * 14), 0.25], L: ["a", 0.72, 0.22 + 0.03 * sin(c.k * 13), 0.25], lean: -0.1, up: -0.02, w: 0.2 }),
      sendoff: (c) => base({ R: ["a", 0.4, 0.3 + 0.05 * sin(c.k * 4), 0.4], L: ["a", 0.66, 0.02 + 0.12 * sin(c.k * 8), 0.45], lean: 0.12, hn: 0.04 * sin(c.k * 8) }),
      wavebye: (c) => base({ R: ["c", 0.3, 0.7, 1.4], L: ["a", 0.45, 0.66 + 0.05 * sin(c.k * 5), 0.25], lean: 0.02, hn: 0.05, ht: 0.05 }),
      runarms: (c) => base({ R: ["a", 0.36, -0.2, 0.3 + 0.9 * c.sw], L: ["a", 0.36, -0.2, 0.3 - 0.9 * c.sw], lean: 0.15 }),
      reachout: (c) => base({ R: ["a", 0.3, 0.12 + 0.03 * sin(c.t * 3 + c.seed), 0.62], L: ["c", 0.35, 0.7, 1.4], lean: 0.12, hn: 0.03 }),
      drive: (c) => base({ R: ["a", 0.12, -0.32 + 0.02 * sin(c.k * 3), 0.68], L: ["a", 0.12, -0.32 - 0.02 * sin(c.k * 3), 0.68], lean: 0.08 }),
      guard: (c) => base({ R: ["a", 0.2, -0.85, 0.1], L: ["a", 0.42, -0.25 + 0.05 * sin(c.k * 2.2), 0.42], lean: 0.06, ht: 0.03 * sin(c.k * 2) }),
    } };
});
void lerp;
