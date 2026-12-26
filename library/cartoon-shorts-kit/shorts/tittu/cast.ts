// THE CAST of "ఈ ఊరిలో ప్రేమ ఉంటేనే తిట్టగలరు" (in this town only people who love you can scold you): data only.
// Stickman bodies of the kit (white round head, bean, thin ink limbs) dressed as a Telangana village: `Style3` = head, hair, bean;
// `Wear` (wear.ts) = everything that hangs on them: shirts, sarees, lungis, trousers, chappals, towels, garlands, chains, turbans.
import type { Style3 } from "../../kit/character/build";
import type { Wear } from "./wear";
export type Person = { sty: Style3; wear: Wear; te: string; en: string };
const BASE = { stripeA: "#ffffff", stripeB: "#ffffff", bandana: "#ffffff", dots: "#ffffff", hat: null, skin: "#FFFBF4", skinShade: [0.84, 0.81, 0.93] as [number, number, number] };
const BLACK = "#1c1620", GREY = "#b9b4b6";
const P = (te: string, en: string, sty: Partial<Style3>, wear: Wear): Person => ({ te, en, sty: { ...BASE, ...sty } as Style3, wear });

export const CAST: Record<string, Person> = {
  // the hero: city-ready but still a village boy
  suri: P("సూరి", "Suri", { hair: { color: BLACK, theta: 0.86, amp: 0.17, spikes: 7, tufts: 6, vol: 0.03 }, size: 1.05 },
    { top: { t: "shirt", base: "#1fa08f", check: "#0d6b66", line: "#ffd66b", open: "#fff8ea", placket: true }, sleeves: { color: "#1fa08f", len: 0.5 }, legs: { color: "#34508c" }, feet: { t: "shoe", color: "#f4f1ea" }, watch: "#2a2430", backpack: "#e8792a" }),
  // the father: thin, soft, over-polite; washed-out clothes, towel always on the shoulder
  nanna: P("నాన్న", "Nanna", { hair: { color: "#c9c4c4", theta: 0.72, amp: 0.04, spikes: 8 }, width: 0.94, size: 0.99 },
    { top: { t: "shirt", base: "#fdf6e6", line: "#e9dcc0", pocket: "#f3e8cf", pen: "#2f62c9", placket: true }, sleeves: { color: "#fdf6e6", len: 0.62 }, skirt: { color: "#ffffff", border: "#2f8a4a", len: 0.93, wrap: true, flare: 0.05 }, feet: { t: "chappal", color: "#8a5230" }, towel: { color: "#e2453a", stripe: "#fff3da" }, stache: "#8f8a8e", glasses: "#3a2a20" }),
  // the grandmother: tiny, round, loudest person in town
  ammamma: P("అమ్మమ్మ", "Ammamma", { hair: { color: "#e6e2e2", theta: 0.66 }, width: 1.2, size: 0.86 },
    { top: { t: "saree", base: "#c2185b", blouse: "#ffc42e", border: "#ffc42e", dots: "#ff8fb8" }, sleeves: { color: "#ffc42e", len: 0.42 }, skirt: { color: "#c2185b", border: "#ffc42e", len: 0.97, pleats: true, flare: 0.1, dots: "#ff8fb8" }, pallu: { color: "#c2185b", border: "#ffc42e" }, feet: { t: "chappal", color: "#2f74d6" }, bun: "#e6e2e2", bunFlower: "#ff9a1f", glasses: "#2a1a20", bindi: "#c8102e", bangles: "#2fa84f", nose: "#ffcf40", ears: "#ffcf40" }),
  kid: P("మనవడు", "the grandson leaving town", { hair: { color: BLACK, theta: 0.92, amp: 0.1, spikes: 9 }, size: 0.98, width: 0.96 },
    { top: { t: "shirt", base: "#ffd23a", stripes: "#e8792a", collar: "#e8792a" }, sleeves: { color: "#ffd23a", len: 0.48 }, legs: { color: "#5b4a78" }, feet: { t: "shoe", color: "#d8352b" } }),
  // two friends at the tea stall
  raju: P("రాజు", "Raju, friend 1", { hat: { t: "beanie", color: "#e8452e", band: "#ffd23a" }, hair: { color: BLACK, theta: 0.7 }, width: 1.1 },
    { top: { t: "shirt", base: "#6a3fa8", stripes: "#ffb02e" }, sleeves: { color: "#6a3fa8", len: 0.48 }, skirt: { color: "#2f8ac8", check: "#fff1d0", len: 0.55, wrap: true, flare: 0.08 }, feet: { t: "chappal", color: "#e8452e" }, stubble: true }),
  seenu: P("శీను", "Seenu, friend 2", { hair: { color: BLACK, theta: 0.8, amp: 0.05, spikes: 5, vol: 0.09 }, size: 1.06, width: 0.9 },
    { top: { t: "shirt", base: "#ff7a3a", flowers: "#fff2c8", open: "#ffffff", placket: true }, sleeves: { color: "#ff7a3a", len: 0.48 }, legs: { color: "#3a3440" }, feet: { t: "chappal", color: "#2f2a34" }, stache: BLACK, thinStache: true, sunglasses: true }),
  // the moneylender: gold everywhere
  seth: P("వడ్డీ వ్యాపారి", "the moneylender", { hair: { color: BLACK, theta: 0.62, amp: 0.02, spikes: 3 }, width: 1.34, size: 1.04 },
    { top: { t: "shirt", base: "#ffffff", line: "#f0e2b8", placket: true, sheen: "#ffe9a8" }, sleeves: { color: "#ffffff", len: 0.8 }, skirt: { color: "#ffffff", border: "#e0a020", len: 0.96, wrap: true, flare: 0.05 }, feet: { t: "chappal", color: "#6a3a1e" }, towel: { color: "#ffffff", stripe: "#e0a020" }, chain: "#ffc21a", rings: "#ffc21a", stache: BLACK, bigStache: true }),
  // the wedding
  bride: P("పెళ్లికూతురు", "the bride", { hair: { color: BLACK, theta: 0.74 }, size: 0.98 },
    { top: { t: "saree", base: "#d81e2c", blouse: "#1f8a4a", border: "#ffc42e", dots: "#ffd84a" }, sleeves: { color: "#1f8a4a", len: 0.44 }, skirt: { color: "#d81e2c", border: "#ffc42e", len: 0.97, pleats: true, flare: 0.12, dots: "#ffd84a" }, pallu: { color: "#d81e2c", border: "#ffc42e" }, feet: { t: "chappal", color: "#e0a020" }, braid: BLACK, garland: ["#ffffff", "#ff8fb0"], tiara: "#ffc42e", bindi: "#c8102e", bangles: "#2fa84f", nose: "#ffcf40", ears: "#ffcf40", waist: "#ffc42e" }),
  groom: P("పెళ్లికొడుకు", "the groom", { hair: { color: BLACK, theta: 0.9 }, width: 1.02 },
    { top: { t: "kurta", base: "#fff1cf", line: "#e0a020", buttons: "#c8102e" }, sleeves: { color: "#fff1cf", len: 0.92 }, skirt: { color: "#fff8e6", border: "#c8102e", len: 0.95, pleats: true, flare: 0.05 }, feet: { t: "shoe", color: "#c8102e" }, sash: "#c8102e", turban: { color: "#ff7a1f", band: "#ffd23a", plume: "#ffffff" }, garland: ["#ff9a1f", "#ffd23a"], stache: BLACK, thinStache: true }),
  // the bus conductor
  conductor: P("కండక్టర్", "the bus conductor", { hair: { color: "#2a2228", theta: 0.7 }, width: 1.12, size: 1.02 },
    { top: { t: "shirt", base: "#c89a5a", line: "#a87c40", pocket: "#b88a4c", placket: true, collar: "#b88a4c" }, sleeves: { color: "#c89a5a", len: 0.5 }, legs: { color: "#a87c40" }, feet: { t: "shoe", color: "#4a2a1a" }, cap: { color: "#b88a4c", brim: "#4a2e1c" }, bag: { color: "#5a3420", strap: "#7a4a2c" }, stache: "#2a2228", whistle: "#d8dce4" }),
  // townsfolk
  aunty: P("అత్తమ్మ", "bus-stand aunty", { hair: { color: BLACK, theta: 0.7 }, width: 1.12, size: 0.95 },
    { top: { t: "saree", base: "#2f8a4a", blouse: "#ff7a3a", border: "#ff7a3a" }, sleeves: { color: "#ff7a3a", len: 0.42 }, skirt: { color: "#2f8a4a", border: "#ff7a3a", len: 0.97, pleats: true, flare: 0.1, check: "#5fc070" }, pallu: { color: "#2f8a4a", border: "#ff7a3a" }, feet: { t: "chappal", color: "#6a3a1e" }, bun: BLACK, bunFlower: "#ffffff", bindi: "#c8102e", bangles: "#e8452e", ears: "#ffcf40" }),
  farmer: P("రైతు", "farmer", { hair: { color: GREY, theta: 0.8 }, width: 1.0 },
    { top: { t: "vest", base: "#fbf3e2" }, skirt: { color: "#f6ead0", border: "#c8102e", len: 0.6, wrap: true, flare: 0.06 }, feet: { t: "chappal", color: "#5a3420" }, headTowel: { color: "#2f9a5a", stripe: "#fff3da" }, stache: GREY }),
  uncle: P("మామ", "newspaper uncle", { hair: { color: "#6a646a", theta: 0.6 }, width: 1.24 },
    { top: { t: "shirt", base: "#a8d8f0", line: "#6aa8d0", pocket: "#98c8e4", placket: true }, sleeves: { color: "#a8d8f0", len: 0.5 }, legs: { color: "#6a5a48" }, feet: { t: "chappal", color: "#3a2a20" }, glasses: "#2a1a20", stache: "#6a646a" }),
  girl: P("కాలేజీ అమ్మాయి", "college girl", { hair: { color: BLACK, theta: 0.82, amp: 0.05, spikes: 6 }, size: 0.96, width: 0.94 },
    { top: { t: "kurta", base: "#3a7ae0", line: "#ffd23a", dots: "#ffffff" }, sleeves: { color: "#3a7ae0", len: 0.6 }, skirt: { color: "#3a7ae0", border: "#ffd23a", len: 0.45, flare: 0.16, dots: "#ffffff" }, legs: { color: "#ffffff" }, feet: { t: "chappal", color: "#e8452e" }, sash: "#ffd23a", braid: BLACK, bindi: "#c8102e", ears: "#ffcf40" }),
  boy: P("చిన్నోడు", "small boy", { hair: { color: BLACK, theta: 0.9, amp: 0.12, spikes: 8 }, size: 0.66, width: 1.0 },
    { top: { t: "shirt", base: "#ffffff", placket: true, collar: "#d8e4f4" }, sleeves: { color: "#ffffff", len: 0.48 }, skirt: { color: "#2a4a9a", len: 0.36, flare: 0.05 }, feet: { t: "shoe", color: "#2a2430" } }),
};
// New Year 2027 (TE02 to TE04): the people who only come back for a minute, and the man who still owes money
Object.assign(CAST, {
  // the mother, as Suri remembers her from when he was six: young, turmeric yellow and maroon, jasmine in a long plait
  amma: P("అమ్మ", "Amma, Suri's mother", { hair: { color: BLACK, theta: 0.76 }, size: 0.98, width: 0.98 },
    { top: { t: "saree", base: "#ffb52e", blouse: "#8a1f4a", border: "#8a1f4a", dots: "#fff3d0" }, sleeves: { color: "#8a1f4a", len: 0.44 }, skirt: { color: "#ffb52e", border: "#8a1f4a", len: 0.97, pleats: true, flare: 0.1, dots: "#fff3d0" }, pallu: { color: "#ffb52e", border: "#8a1f4a" }, feet: { t: "chappal", color: "#8a1f4a" }, braid: BLACK, bun: BLACK, bunFlower: "#ffffff", bindi: "#c8102e", bangles: "#2fa84f", nose: "#ffcf40", ears: "#ffcf40" }),
  // the grandfather: ten years dead and still furious about his buffalo
  thatha: P("తాత", "Thatha, the grandfather", { hair: { color: "#e6e2e2", theta: 0.7 }, size: 0.98, width: 1.1 },
    { top: { t: "kurta", base: "#fff6e2", line: "#e2cfa0", buttons: "#b8862c" }, sleeves: { color: "#fff6e2", len: 0.9 }, skirt: { color: "#fffaf0", border: "#c8452e", len: 0.94, wrap: true, flare: 0.05 }, feet: { t: "chappal", color: "#6a3a1e" }, sash: "#c8452e", turban: { color: "#e8452e", band: "#ffd23a", plume: "#ffd23a" }, stache: "#e6e2e2", bigStache: true }),
  debtor: P("అప్పు తీసుకున్నోడు", "the man who died owing money", { hair: { color: BLACK, theta: 0.78, amp: 0.07, spikes: 6 }, size: 0.96, width: 0.9 },
    { top: { t: "shirt", base: "#a8cfe8", check: "#7ab0d4", placket: true }, sleeves: { color: "#a8cfe8", len: 0.5 }, skirt: { color: "#8a5ab0", check: "#e8d4ff", len: 0.7, wrap: true, flare: 0.07 }, feet: { t: "chappal", color: "#3a2a20" }, garland: ["#ffffff", "#ffd23a"], thinStache: true, stache: BLACK }),
} satisfies Record<string, Person>);
