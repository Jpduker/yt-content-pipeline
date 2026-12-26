// TE10 "నిజం చెప్తేనే గ్రీన్" (the honest traffic light): storyboard version. The times are estimates until the voices are recorded.
import DATA from "./lines.json"; import WORDS from "./words.json";
import { at, base, film, shot, type Data, type NShot, type Part, type Word } from "../film";
import { CR } from "../sites"; import { on, dollyIn, creep, aerial, crash, whip, still, truck, crane, reveal } from "../moves";
const { sin, abs } = Math, S = (n: string, a: number, keys: NShot["keys"], flow?: NShot["flow"], site: NShot["site"] = "cross", hour: NShot["hour"] = "day"): NShot => ({ ...shot(n, a, site, hour, keys, flow), glide: true }), F = { p: 0.3, q: 0.6 };
const X = CR, C0: [number, number] = [X + 1.1, 1.7], CAR = X - 2.3, B1 = X + 0.1, B2 = X + 2.1, EYE: [number, number, number] = [X + 2.75, 4.1, -3.3];
export default film("TE10", "నిజం చెప్తేనే గ్రీన్", DATA as Data, WORDS as Word[], (s, e, T) => {
  const GO = s("10") - 0.1, LOOP = T - 0.7, ALL = ["1 ten hours", "2 it listens", "3 urgent", "4 behind you", "5 exam", "6 the ticket", "7 one man", "8 tomorrow", "9 no tomorrow", "10 green", "11 have you come", "12 to whom", "1 again"];
  const ride = (x: number, z: number) => ({ R: at([x - 0.33, 1.03, z + 0.45]), L: at([x + 0.33, 1.03, z + 0.45]) });
  return { key: [], names: [["1 ten hours", "conductor", "కానిస్టేబుల్"]],
    shots: [
      S("1 ten hours", 0, aerial(on([X + 0.85, 1.45, 1.2], { dist: 4.6, az: -6, el: 5, f: 52 }), 2.9, { h: 5, back: 5, deg: 12 })),
      S("2 it listens", s("2") - 0.2, crash(on([EYE[0] - 0.75, 3.2, -1.6], { dist: 6.2, az: -12, el: -9, f: 52 }), 2.6, 1.3, 40), F),
      S("3 urgent", s("3") - 0.25, truck(on([CAR + 0.5, 1.2, 0.2], { dist: 4.4, az: 4, f: 50 }), 2.2, -0.4), F),
      S("4 behind you", s("4") - 0.2, reveal(on([CAR + 0.15, 1.3, -0.5], { dist: 3.9, az: 12, el: 8, f: 46 }), 2.6, 0.7), F),
      S("5 exam", s("5") - 0.25, truck(on([B1, 1.3, 0.5], { dist: 3.5, az: 6, f: 48 }), 1.5, 0.3), F),
      S("6 the ticket", s("6") - 0.2, whip(on([B1, 1.35, 0.5], { dist: 3.7, az: 4, f: 48 }), on([EYE[0] - 0.6, 3.1, -1.6], { dist: 5.6, az: -14, el: -10, f: 50 }), 2.0, 0.1), F),
      S("7 one man", s("7") - 0.25, creep(on([B2 - 0.4, 1.35, 0.6], { dist: 4.2, az: -6, f: 50 }), 2.1, 0.4), F),
      S("8 tomorrow", s("8") - 0.2, creep(on([B2, 1.4, 0.3], { dist: 3.2, az: -8, f: 46 }), 3.1, 0.5), F),
      S("9 no tomorrow", s("9") - 0.2, dollyIn(on([B2, 1.45, 0.3], { dist: 2.8, az: 4, f: 44 }), 2.7, 0.5), F),
      S("10 green", GO, crane(on([X + 1.7, 2.6, -1.6], { dist: 6.0, az: -8, el: -4, f: 52 }), 3.6, { up: 2.4, back: 2.0 }), F),
      S("11 have you come", s("11") - 0.2, still(on([B2, 1.4, 0.3], { dist: 3.0, az: -12, f: 46 }), 1.4), F),
      S("12 to whom", s("12") - 0.25, creep(on([B2 - 0.25, 1.9, -0.6], { dist: 5.4, az: -6, el: -3, f: 52 }), LOOP - s("12") + 0.2, 0.6), F),
      S("1 again", LOOP, still(on([X + 0.85, 1.45, 1.2], { dist: 9, az: -6, el: 24, f: 52 }), 0.7)),
    ],
    now: (t) => ({ sig: t >= GO && t < LOOP ? "green" : "red" }),
    parts: () => [
      { id: "conductor", sh: ALL, at: C0, yaw: -0.1, beats: [[0, "tell"], [s("2") + 1.2, "pointup", 0.3], [s("3"), "stern", 0.4], [s("7") - 0.1, "tell", 0.3], [s("8"), "listen", 0.4], [GO, "party", 0.3], [s("11"), "heart", 0.5]], look: [[0, "cam"], [s("3"), "seth"], [s("5"), "suri"], [s("7"), "cam"], [s("7") + 1.1, "husband"], [GO, "cam"], [s("11"), "husband"]], face: [[0, "deadpan"], [s("2"), "nervous"], [s("3"), "deadpan"], [s("8"), "sad"], [GO, "happy"], [s("11"), "tender"]], say: ["1", "2", "7", "10"] },
      { id: "seth", sh: ALL, at: [CAR + 0.36, -0.25], y: 0.28, yaw: 0.1, sit: { h: 0.35, out: 0.2 }, beats: [[0, "sitcalm"], [s("3") - 0.1, "sittell", 0.3], [s("4") + 0.2, "sitcalm", 0.3]], look: [[0, "conductor"], [s("3") + 0.5, "cam"], [s("4") + 0.8, "wife"], [GO, "front"]], face: [[0, "nervous"], [s("3"), "sad"], [s("4") + 0.2, "shock"], [GO, "smile"]], say: ["3"], deep: 0.1 },
      { id: "wife", sh: ALL, at: [CAR - 0.4, -0.95], y: 0.32, yaw: 0.15, sit: { h: 0.35, out: 0.2 }, beats: [[0, "sitcalm"], [s("4") - 0.1, "sittell", 0.25]], look: [[0, "seth"], [s("4") + 0.9, "cam"], [s("5"), "seth"]], face: [[0, "deadpan"], [s("4") - 0.1, "yell"], [s("5"), "scold"], [GO, "smile"]], say: ["4"], deep: 0.1 },
      { id: "suri", sh: ALL, at: [B1, 0.38], y: 0.3, yaw: 0.05, sit: { h: 0.52, out: 0.12 }, beats: [[0, "ride1"]], look: [[0, "conductor"], [s("5"), "cam"], [s("6"), EYE], [s("7"), "husband"]], face: [[0, "calm"], [s("5"), "nervous"], [s("6") + 0.4, "shock"], [s("8"), "sad"], [GO, "happy"]], say: ["5"] },
      { id: "husband", sh: ALL, at: [B2, 0.0], y: 0.3, yaw: -0.05, sit: { h: 0.52, out: 0.12 }, beats: [[0, "ride2"], [s("11") - 0.3, "call2", 0.4]], look: [[0, "front"], [s("8"), "cam"], [s("10"), "front"], [s("12"), "cam"]], face: [[0, "sad"], [s("9"), "cry"], [GO + 0.4, "shock"], [s("11"), "tender"]], say: ["8", "9"], R: [[0, ""], [s("11") - 0.2, "phone"]] },
    ] as Part[],
    poses: { ride1: (c) => base({ ...ride(B1, 0.7), lean: 0.1, ht: 0.03 * sin(c.k * 2) }), ride2: (c) => base({ ...ride(B2, 0.3), lean: 0.1, hn: 0.06, ht: 0.03 * sin(c.k * 1.6) }), call2: (c) => base({ R: ["h", 1.02, -0.22, 0.42], L: ride(B2, 0.3).L, lean: 0.06, ht: -0.09 + 0.02 * sin(c.k * 1.7) }), stern: (c) => base({ R: ["a", 0.3, -0.8, 0.12], L: ["a", 0.3, -0.8, 0.12], ht: 0.03 * abs(sin(c.k * 1.8)) }) } };
});
