// Every story is a different family in a different town, played by different people: new clothes, a new name, a new head (hair, beard, glasses, hat) and build each time.
// `WARDROBE[film][person]` replaces the clothes of tittu/cast.ts for that film only, HEADS[film][person] the head. `x1`..`x6` are the townspeople in the background.
import { CAST, type Person } from "../tittu/cast";
import type { Wear } from "../tittu/wear";
type Role = { name: string; wear: Partial<Wear> };
type Head = { sty?: Partial<Person["sty"]>; wear?: Partial<Wear> };
const BLACK = "#1c1620";
const shirt = (base: string, more: Partial<Wear["top"]> = {}, len = 0.5): Partial<Wear> => ({ top: { t: "shirt", base, placket: true, ...more }, sleeves: { color: base, len } });
const kurta = (base: string, line: string, buttons: string): Partial<Wear> => ({ top: { t: "kurta", base, line, buttons }, sleeves: { color: base, len: 0.9 } });
const saree = (base: string, border: string, blouse: string, more: { dots?: string; check?: string } = {}): Partial<Wear> => ({ top: { t: "saree", base, blouse, border, dots: more.dots }, sleeves: { color: blouse, len: 0.44 }, skirt: { color: base, border, len: 0.97, pleats: true, flare: 0.1, ...more }, pallu: { color: base, border } });
const dhoti = (border: string, color = "#ffffff"): Wear["skirt"] => ({ color, border, len: 0.94, wrap: true, flare: 0.05 }), lungi = (color: string, check: string, len = 0.6): Wear["skirt"] => ({ color, check, len, wrap: true, flare: 0.07 });
const chappal = (color: string): Wear["feet"] => ({ t: "chappal", color }), shoe = (color: string): Wear["feet"] => ({ t: "shoe", color });

export const WARDROBE: Record<string, Record<string, Role>> = {
  // one minute: a weaving town, everybody in handloom
  TE02: {
    suri: { name: "మహేష్", wear: { ...shirt("#c8323c", { check: "#7a1626", line: "#ffd9a0", open: "#fff8ea" }), legs: { color: "#b08a58" }, feet: shoe("#5a3420"), watch: BLACK, backpack: undefined } },
    nanna: { name: "మల్లయ్య", wear: { ...shirt("#a9cf9a", { line: "#7fae72", pocket: "#97c088", pen: "#c8323c" }, 0.62), skirt: dhoti("#7a3aa8"), towel: { color: "#f2a51e", stripe: "#8a1f4a" }, feet: chappal("#5a3420") } },
    ammamma: { name: "లచ్చవ్వ", wear: { ...saree("#2f8a3a", "#e8322e", "#e8322e", { check: "#79c25a" }), feet: chappal("#8a3a1e"), bunFlower: "#ffffff", bangles: "#e8322e" } },
    amma: { name: "సుజాత", wear: { ...saree("#ff6f8f", "#4a2a8a", "#4a2a8a", { dots: "#ffe3ea" }), feet: chappal("#4a2a8a"), bangles: "#ffc42e" } },
    thatha: { name: "యాదగిరి", wear: { ...kurta("#ffe2b0", "#e0b468", "#8a4a1e"), skirt: dhoti("#2f8a4a", "#fffaf0"), sash: "#2f8a4a", turban: { color: "#2fa05a", band: "#ffffff", plume: "#ffd23a" }, feet: chappal("#6a3a1e") } },
    seth: { name: "నర్సింలు సేట్", wear: { ...shirt("#8a1f3a", { line: "#b8485e", sheen: "#ff9ab0" }, 0.8), skirt: dhoti("#8a1f3a"), towel: { color: "#ffd98a", stripe: "#8a1f3a" }, feet: chappal("#3a2014") } },
    debtor: { name: "పోచయ్య", wear: { ...shirt("#ffd45a", { check: "#e0a02a" }), skirt: lungi("#2f7a8a", "#bfeaf0", 0.7), feet: chappal("#3a2a20") } },
    aunty: { name: "", wear: saree("#6a3fa8", "#ffc42e", "#ffc42e", { check: "#9a72d0" }) }, farmer: { name: "", wear: { headTowel: { color: "#e8452e", stripe: "#fff3da" }, skirt: { color: "#f6ead0", border: "#2f6ad0", len: 0.6, wrap: true, flare: 0.06 } } },
    uncle: { name: "", wear: { ...shirt("#ffb38a", { line: "#e0885a", pocket: "#f2a076" }), legs: { color: "#3a4a6a" } } }, girl: { name: "", wear: { top: { t: "kurta", base: "#ff8a2a", line: "#ffffff", dots: "#fff0c0" }, sleeves: { color: "#ff8a2a", len: 0.6 }, skirt: { color: "#ff8a2a", border: "#ffffff", len: 0.45, flare: 0.16, dots: "#fff0c0" }, legs: { color: "#7a2a5a" }, sash: "#7a2a5a" } },
    boy: { name: "", wear: { ...shirt("#ffe04a", { stripes: "#2f8a4a", collar: "#2f8a4a" }), skirt: { color: "#7a3a20", len: 0.36, flare: 0.05 } } },
  },
  // 11:59: a son in the city, his father at home in a vest and a lungi
  TE03: {
    suri: { name: "రవి", wear: { ...shirt("#ffffff", { stripes: "#6aa8f0", collar: "#ffffff", placket: true }, 0.6), legs: { color: "#4a3a6a" }, feet: shoe("#2a2430"), watch: "#c8322e", backpack: undefined } },
    nanna: { name: "రాజయ్య", wear: { top: { t: "vest", base: "#ffffff" }, sleeves: undefined, skirt: lungi("#2f62c0", "#cfe2ff", 0.9), towel: { color: "#c86a2a", stripe: "#fff3da" }, feet: chappal("#3a2a20") } },
    raju: { name: "గోపి", wear: { ...shirt("#ff5f8a", { stripes: "#ffe04a", placket: false }), skirt: undefined, legs: { color: "#3a4a8a" }, feet: chappal("#2f9a5a") } },
    seenu: { name: "శీను", wear: { ...shirt("#6a3fc8", { flowers: "#ffd84a", open: "#ffffff" }), legs: { color: "#c8b088" }, feet: chappal("#5a3420") } },
    conductor: { name: "యాదయ్య", wear: { bag: { color: "#a82a2a", strap: "#7a1c1c" }, cap: { color: "#8a5a2a", brim: "#3a2014" }, feet: chappal("#3a2014") } },
    aunty: { name: "పద్మక్క", wear: { ...saree("#ffc42e", "#c8323c", "#c8323c", { dots: "#fff3d0" }), feet: chappal("#c8323c"), bunFlower: "#ff8a1f", bangles: "#2f8a4a" } },
    ammamma: { name: "అనసూయమ్మ", wear: { ...saree("#1f9aa8", "#ff8a2a", "#ff8a2a", { dots: "#b8f0f0" }), feet: chappal("#c8452e"), bangles: "#ff8a2a" } },
    seth: { name: "", wear: { ...shirt("#ffe9b0", { line: "#e8c878", sheen: "#ffffff" }, 0.8), skirt: dhoti("#2f8a4a"), towel: { color: "#2f8a4a", stripe: "#ffe9b0" } } }, farmer: { name: "", wear: { headTowel: { color: "#ff8a2a", stripe: "#ffffff" }, skirt: lungi("#8a3a6a", "#ffd0e8", 0.6) } },
    uncle: { name: "", wear: { ...shirt("#c8e08a", { line: "#98b85a", pocket: "#b4d074" }), legs: { color: "#5a3a2a" } } }, girl: { name: "", wear: { top: { t: "kurta", base: "#e8322e", line: "#ffd23a", dots: "#ffd9a0" }, sleeves: { color: "#e8322e", len: 0.6 }, skirt: { color: "#e8322e", border: "#ffd23a", len: 0.45, flare: 0.16, dots: "#ffd9a0" }, legs: { color: "#1f6a5a" }, sash: "#1f6a5a" } },
    boy: { name: "", wear: { ...shirt("#ff9a3a", { collar: "#ffffff" }), skirt: { color: "#3a3a4a", len: 0.36, flare: 0.05 } } },
  },
  // one day back: the last day of the year is a fair, everybody dressed up; the couple in Telugu wedding white, yellow and red
  TE04: {
    suri: { name: "సాయి", wear: { ...kurta("#ffb52e", "#e08a1a", "#8a1f2a"), sleeves: { color: "#ffb52e", len: 0.62 }, legs: { color: "#fffaf0" }, feet: chappal("#7a4a2c"), watch: "#8a1f2a", backpack: undefined } },
    ammamma: { name: "రాజవ్వ", wear: { ...saree("#2f4ac0", "#ff8a2a", "#ff8a2a", { dots: "#c0ccff" }), feet: chappal("#7a3a1e"), bunFlower: "#ffffff", bangles: "#ff8a2a" } },
    seth: { name: "శంకర్ సేట్", wear: { ...shirt("#2f8a6a", { line: "#5ab08e", sheen: "#b0ffe0" }, 0.8), skirt: dhoti("#2f8a6a"), towel: { color: "#ffd23a", stripe: "#c8322e" }, feet: chappal("#6a3a1e") } },
    raju: { name: "భాస్కర్", wear: { ...shirt("#ff7a3a", { stripes: "#fff3d0", placket: false }), skirt: lungi("#c8323c", "#ffd9c0", 0.55), feet: chappal("#2f62c0") } },
    husband: { name: "మల్లేష్", wear: {} }, wife: { name: "సరోజ", wear: {} },
    aunty: { name: "", wear: { ...saree("#8a3fb0", "#ffd23a", "#ffd23a", { dots: "#e8c8ff" }), feet: chappal("#6a2a8a") } }, farmer: { name: "", wear: { skirt: lungi("#2f8a4a", "#d8ffd0", 0.6) } }, uncle: { name: "", wear: { ...shirt("#ff9ab0", { check: "#e8607a" }), legs: { color: "#4a5a3a" } } }, boy: { name: "", wear: { ...shirt("#5ac0f0", { stripes: "#ffffff" }), skirt: { color: "#c8452e", len: 0.36, flare: 0.05 } } },
    nanna: { name: "", wear: { ...shirt("#b8a8e8", { line: "#9080c8", pocket: "#a898dc", pen: "#c8322e" }, 0.62), skirt: dhoti("#c8322e"), towel: { color: "#2f8a4a", stripe: "#fff3da" } } }, girl: { name: "", wear: { top: { t: "kurta", base: "#e84a9a", line: "#ffffff", dots: "#ffd8ec" }, sleeves: { color: "#e84a9a", len: 0.6 }, skirt: { color: "#e84a9a", border: "#ffffff", len: 0.45, flare: 0.16, dots: "#ffd8ec" }, legs: { color: "#4a2a7a" }, sash: "#4a2a7a" } },
  },
  // the old umbrella: Bhogi before sunrise in a river village, shawls and monkey caps against the cold; the same family twenty years earlier in the flood
  TE05: {
    suri: { name: "వంశీ", wear: { ...shirt("#2f8f7a", { check: "#1c5f52", line: "#ffe08a", open: "#ffffff" }, 0.9), legs: { color: "#3a3f5c" }, feet: chappal("#7a4a2c"), watch: "#ffd23a", backpack: undefined } },
    nanna: { name: "వీరయ్య", wear: { ...kurta("#fff3dc", "#e4cfa4", "#c8452e"), skirt: dhoti("#c8452e"), towel: { color: "#b8322e", stripe: "#ffe08a" }, feet: chappal("#5a3420") } },
    husband: { name: "శ్రీను", wear: { ...shirt("#ff8a3a", { flowers: "#fff0c0", open: "#ffffff" }), skirt: undefined, legs: { color: "#3f5a8a" }, feet: chappal("#3a2a20"), watch: BLACK } },
    wife: { name: "లక్ష్మి", wear: { ...saree("#7a2fa0", "#ffb52e", "#ffb52e", { check: "#a868c8" }), feet: chappal("#c8452e"), bangles: "#e8322e" } },
    seth: { name: "గుప్త సేట్", wear: { ...shirt("#ffd86a", { line: "#d8a83a", sheen: "#fff6c8" }, 0.8), skirt: dhoti("#6a2a8a"), towel: { color: "#6a2a8a", stripe: "#ffd86a" }, feet: chappal("#3a2014") } },
    sethpast: { name: "", wear: { ...shirt("#ffd86a", { line: "#d8a83a", sheen: "#fff6c8" }, 0.8), skirt: dhoti("#6a2a8a"), feet: chappal("#3a2014") } },
    ex: { name: "స్వప్న", wear: { top: { t: "kurta", base: "#ff6f9a", line: "#ffffff", dots: "#ffe3ee" }, sleeves: { color: "#ff6f9a", len: 0.6 }, skirt: { color: "#ff6f9a", border: "#ffffff", len: 0.5, flare: 0.16, dots: "#ffe3ee" }, legs: { color: "#ffffff" }, sash: "#ffffff" } },
    father: { name: "", wear: { ...shirt("#dfe6f4", { line: "#a8b6d8", pocket: "#c8d2ea" }, 0.62), skirt: lungi("#a83a3a", "#f0c8b8", 0.8), towel: undefined, feet: chappal("#3a2a20") } },
    child: { name: "", wear: { ...shirt("#ffd23a", { stripes: "#e8582e" }), skirt: { color: "#2f5ab0", len: 0.36, flare: 0.05 }, feet: chappal("#e8582e") } },
    boatman: { name: "", wear: { ...shirt("#5a7a5a", {}, 0.4), skirt: lungi("#4a5a8a", "#a8b8e0", 0.55), headTowel: { color: "#c86a2a", stripe: "#fff3da" } } },
  },
  TE06: {   // Maredumilli, the forest road: conductor Narsing, old driver Veeranna, his son Kiran at the wheel, the aunty with half a ticket
    conductor: { name: "నర్సింగ్", wear: { ...shirt("#c89a5a", { line: "#a87c40", pocket: "#b88a4c", collar: "#b88a4c" }), legs: { color: "#7a5c34" }, feet: shoe("#3a2418"), bag: { color: "#5a3420", strap: "#7a4a2c" }, whistle: "#d8dce4" } },
    nanna: { name: "వీరన్న", wear: { ...shirt("#d8c090", { pocket: "#c0a870", collar: "#c0a870" }, 0.5), legs: { color: "#a08850" }, skirt: undefined, feet: chappal("#5a3a24"), cap: { color: "#c0a870", brim: "#5a4028" }, towel: { color: "#ffffff", stripe: "#2f9a8a" } } },
    suri: { name: "కిరణ్", wear: { ...shirt("#d8c090", { collar: "#c0a870" }), legs: { color: "#5a5030" }, feet: shoe("#2a2024"), watch: "#c8a23a", backpack: undefined } },
    aunty: { name: "రమణమ్మ", wear: { ...saree("#2f9a5a", "#ffc42e", "#c8202e", { check: "#1f7a4a" }), feet: chappal("#c8202e"), bangles: "#ffd23a" } },
  },
  TE07: {   // Hyderabad: Thunder Paparao, retired; Kanakam, his wife; their girl Chinni; the earthquake demon
    suri: { name: "పిడుగు పాపారావు", wear: { top: { t: "shirt", base: "#2f5ad0", open: undefined, sheen: "#8fb4ff", collar: "#ffd23a" }, sleeves: { color: "#2f5ad0", len: 0.95 }, skirt: { ...lungi("#e8b04a", "#c8452e", 0.62), flare: 0.15 }, waist: "#ffd23a", towel: { color: "#c8202e", stripe: "#ffd23a" }, feet: chappal("#c8202e"), backpack: undefined } },
    wife: { name: "కనకం", wear: { ...saree("#d83a7a", "#ffc42e", "#2f8a8a", { dots: "#ffd0e4" }), feet: chappal("#7a3fa8"), bangles: "#2fa84f" } },
    seth: { name: "భూకంపాసురుడు", wear: { top: { t: "kurta", base: "#3a2450", line: "#ff7a1f", buttons: "#ffd23a" }, sleeves: { color: "#3a2450", len: 0.95 }, skirt: { color: "#7a1f2a", border: "#ff9a1f", len: 0.7, flare: 0.12, pleats: true }, waist: "#ffc42e", chain: "#ffc21a", feet: shoe("#2a1a20"), rings: "#ffc21a", towel: undefined } },
    girl: { name: "చిన్ని", wear: { top: { t: "kurta", base: "#ffd23a", line: "#ff6a9a", buttons: "#ffffff" }, sleeves: { color: "#ffd23a", len: 0.5 }, skirt: { color: "#ff8ab8", border: "#ffffff", len: 0.55, flare: 0.2, dots: "#ffffff" }, feet: shoe("#ffffff"), sash: undefined } },
  },
  TE08: {   // Siddipet, Sankranti: Chintu with the kite reel, his sister Pinky, the neighbour Rajanna, Grandfather Mallesham on the clouds
    boy: { name: "చింటు", wear: { ...shirt("#2f9ad8", { stripes: "#ffffff", collar: "#ffffff" }), skirt: { color: "#c8452e", len: 0.36, flare: 0.05 }, feet: chappal("#5a3420") } },
    girl: { name: "పింకి", wear: { top: { t: "kurta", base: "#ff6fa0", line: "#ffe08a", dots: "#fff0f6" }, sleeves: { color: "#ff6fa0", len: 0.6 }, skirt: { color: "#ff6fa0", border: "#ffc42e", len: 0.5, flare: 0.16, dots: "#fff0f6" }, legs: { color: "#5a2a7a" }, sash: "#5a2a7a", feet: chappal("#5a2a7a") } },
    uncle: { name: "రాజన్న", wear: { ...shirt("#8ab84a", { check: "#4a7a2a" }), skirt: lungi("#3a5ab0", "#c8d8ff", 0.7), feet: chappal("#3a2a20") } },
    thatha: { name: "తాత", wear: { ...kurta("#ffffff", "#e8d8b0", "#c8a23a"), skirt: dhoti("#c8a23a", "#ffffff"), towel: { color: "#fff3da", stripe: "#c8a23a" }, sash: undefined, turban: undefined, feet: chappal("#8a6a3a") } },
  },
  TE10: {   // Secunderabad: constable Yadagiri, the businessman and his wife, a student, the son who always said tomorrow
    conductor: { name: "యాదగిరి", wear: { ...shirt("#ffffff", { line: "#d8dce8", pocket: "#eef0f8" }), legs: { color: "#3a4a7a" }, feet: shoe("#2a2024"), cap: { color: "#ffffff", brim: "#2a3a6a" }, whistle: "#d8dce4", bag: undefined } },
    seth: { name: "గుప్తా", wear: { ...shirt("#f2b04a", { open: "#fff8ea", collar: "#f2b04a" }, 0.95), skirt: undefined, legs: { color: "#5a4a3a" }, feet: shoe("#3a2014"), towel: undefined } },
    wife: { name: "లత", wear: { ...saree("#8a3fb8", "#ffc42e", "#2f9a8a", { dots: "#e8c8ff" }), feet: chappal("#7a3fa8"), bangles: "#e8322e" } },
    suri: { name: "బంటి", wear: { ...shirt("#e8452e", { collar: "#ffd23a" }), legs: { color: "#4a5a8a" }, feet: shoe("#f4f4f4"), backpack: undefined, watch: BLACK } },
    husband: { name: "రమేష్", wear: { ...shirt("#dfe8f4", { line: "#8aa0c8", pocket: "#c8d4ea" }), legs: { color: "#3a3a4a" }, feet: shoe("#2a2024"), watch: "#8a94a4" } },
  },
  TE13: {   // Karimnagar: Half-Raju the villain and his little girl, Sattemma the guest nobody crosses, the father of the bride
    seth: { name: "సగం రాజు", wear: { ...kurta("#4a2a8a", "#ffc42e", "#ffc42e"), skirt: undefined, legs: { color: "#1c1620" }, sash: "#ffc42e", towel: { color: "#c8202e", stripe: "#ffc42e" }, feet: shoe("#1c1620") } },
    aunty: { name: "సత్తెమ్మ", wear: { ...saree("#d8202e", "#ffc42e", "#2f8a3a", { check: "#ff7a5a" }), feet: chappal("#8a3a1e"), bangles: "#2fa84f" } },
    nanna: { name: "పెండ్లి తండ్రి", wear: { ...shirt("#fff6e0", { line: "#e8d0a0", sheen: "#ffffff" }, 0.8), skirt: dhoti("#c8202e"), towel: { color: "#ffd98a", stripe: "#c8202e" }, feet: chappal("#5a3420") } },
    girl: { name: "చిట్టి", wear: { top: { t: "kurta", base: "#7ac0d8", line: "#ffffff" }, sleeves: { color: "#7ac0d8", len: 0.5 }, skirt: { color: "#e8b04a", border: "#a8602a", len: 0.5, flare: 0.12 }, legs: undefined, sash: undefined } },
  },
};
const NONE: Partial<Wear> = { stache: undefined, bigStache: undefined, thinStache: undefined, stubble: undefined, beard: undefined, glasses: undefined, sunglasses: undefined, bun: undefined, bunFlower: undefined, braid: undefined, headTowel: undefined, turban: undefined, chain: undefined };
const GR = "#b9b4b6", WH = "#e6e2e2", BR = "#4a2c1c", hair = (color: string, theta: number, more: object = {}) => ({ hair: { color, theta, ...more } }), beanie = (color: string, band: string) => ({ hat: { t: "beanie", color, band } as Person["sty"]["hat"] });
/** the heads: nobody in one film looks like anybody in another one */
export const HEADS: Record<string, Record<string, Head>> = {
  TE02: {   // Sircilla: Mahesh has the spiky hair, his father is thin and grey with glasses
    farmer: { wear: { ...NONE, headTowel: { color: "#e8452e", stripe: "#fff3da" }, stache: GR, bigStache: true } }, boy: { sty: hair(BLACK, 0.8, { amp: 0.04, spikes: 4, vol: 0.05 }) },
  },
  TE03: {   // Nizamabad: Ravi wears glasses and a side parting, his father has a white beard
    suri: { sty: { ...hair(BLACK, 0.74, { vol: 0.08, fall: { phi: 0.55, width: 0.75, length: 0.26 } }), size: 1.07, width: 0.92 }, wear: { ...NONE, glasses: "#2a2430" } },
    nanna: { sty: { ...hair(WH, 0.64, { amp: 0.03, spikes: 6, vol: 0.05 }), width: 1.12, size: 0.98 }, wear: { ...NONE, beard: "#cdc6ca", stache: "#cdc6ca" } },
    raju: { sty: { ...beanie("#2f9a5a", "#ffffff"), width: 1.06 }, wear: { ...NONE, stubble: true } },
    seenu: { sty: hair(BR, 0.84, { amp: 0.08, spikes: 9, tufts: 8, vol: 0.06 }), wear: { ...NONE, sunglasses: true, stache: BLACK, thinStache: true } },
    conductor: { sty: { ...hair(GR, 0.7), width: 1.2, size: 1.0 }, wear: { ...NONE, stache: GR, bigStache: true, glasses: "#5a3a20" } },
    aunty: { sty: { ...hair(BLACK, 0.8), size: 0.99, width: 0.96 }, wear: { ...NONE, braid: BLACK, glasses: "#8a1f2a" } },
    ammamma: { sty: { ...hair("#241a22", 0.62), width: 1.06, size: 0.88 }, wear: { ...NONE, bun: "#241a22", bunFlower: "#ff8a1f", chain: "#ffc21a" } },   // "sixty", she says: freshly dyed hair
    seth: { sty: { ...hair(WH, 0.5), width: 1.2, size: 0.98 }, wear: { ...NONE, beard: GR, stache: GR } }, farmer: { sty: { ...hair(BLACK, 0.78, { amp: 0.05, spikes: 6 }), width: 0.92, size: 1.04 }, wear: { ...NONE, stubble: true, stache: BLACK } },
    uncle: { sty: { ...hair(BR, 0.7, { vol: 0.05 }), width: 1.05 }, wear: { ...NONE, stache: BR } }, girl: { sty: { ...hair(BR, 0.9, { vol: 0.09, amp: 0.03, spikes: 10 }), size: 0.94 }, wear: { ...NONE } }, boy: { sty: { ...beanie("#c8202e", "#ffd23a"), size: 0.7 } },
  },
  TE04: {   // Warangal: Sai has a head full of curls, his grandmother is thin and white-haired without glasses
    suri: { sty: { ...hair("#2a1a16", 0.8, { amp: 0.05, spikes: 14, tufts: 14, vol: 0.11 }), size: 1.0, width: 1.04 }, wear: { ...NONE, stache: "#2a1a16", thinStache: true } },
    ammamma: { sty: { ...hair("#f6f2f2", 0.74), width: 0.98, size: 0.88 }, wear: { ...NONE, braid: "#f2eeee" } },
    seth: { sty: { ...hair(BLACK, 0.6), width: 1.24, size: 0.98 }, wear: { ...NONE, turban: { color: "#ffc42e", band: "#c8202e", plume: "#ffffff" }, stache: BLACK, bigStache: true } },
    raju: { sty: { ...hair(BLACK, 0.76, { amp: 0.09, spikes: 5, vol: 0.05 }), hat: null, width: 1.42, size: 1.02 }, wear: { ...NONE, beard: BLACK, stache: BLACK } },
    aunty: { sty: { ...hair(GR, 0.68), width: 1.2, size: 0.92 }, wear: { ...NONE, bun: GR, glasses: "#2a1a20" } }, farmer: { sty: { ...hair(WH, 0.55), width: 0.95 }, wear: { ...NONE, beard: WH, stache: WH } }, uncle: { sty: { ...hair(BLACK, 0.82, { amp: 0.1, spikes: 6 }), width: 1.0, size: 1.06 }, wear: { ...NONE, stubble: true } },
    nanna: { sty: { ...hair(BLACK, 0.7, { vol: 0.04 }), width: 1.08, size: 1.02 }, wear: { ...NONE, stache: BLACK, bigStache: true } }, girl: { sty: { ...hair(BLACK, 0.7), size: 0.92, width: 0.98 }, wear: { ...NONE, bun: BLACK, bunFlower: "#ff5f8a", glasses: "#7a2a5a" } }, boy: { sty: { ...hair(BR, 0.92, { vol: 0.07 }), size: 0.7 } },
  },
  TE05: {   // Godaripalle: Vamsi has thick combed-back hair and a full beard, his father a bald head and a white moustache; twenty years ago the same father had black hair
    suri: { sty: { ...hair("#201820", 0.8, { vol: 0.1, amp: 0.02, spikes: 5 }), size: 1.03, width: 1.0 }, wear: { ...NONE, beard: "#201820", stache: "#201820" } },
    nanna: { sty: { ...hair(WH, 0.42), width: 1.02, size: 0.96 }, wear: { ...NONE, stache: WH, bigStache: true } },
    husband: { sty: { ...hair(BR, 0.86, { amp: 0.06, spikes: 7, vol: 0.06 }), width: 0.92, size: 1.05 }, wear: { ...NONE, stache: BR, thinStache: true } },
    wife: { sty: { ...hair(BLACK, 0.78), width: 1.05, size: 0.95 }, wear: { ...NONE, bun: BLACK, bunFlower: "#ffffff", bindi: "#e8202a", nose: "#ffcf40", ears: "#ffcf40" } },
    seth: { sty: { ...hair(GR, 0.58), width: 1.32, size: 1.0 }, wear: { ...NONE, glasses: "#c8a23a", chain: "#ffc21a", stache: GR } }, sethpast: { sty: { ...hair(BLACK, 0.62), width: 1.2, size: 1.0 }, wear: { ...NONE, stache: BLACK, chain: "#ffc21a" } },
    ex: { sty: { ...hair("#3a2018", 0.86, { vol: 0.08 }), width: 0.92, size: 0.97 }, wear: { ...NONE, braid: "#3a2018" } },
    father: { sty: { ...hair(BLACK, 0.66, { vol: 0.03 }), width: 1.0, size: 1.0 }, wear: { ...NONE, stache: BLACK, bigStache: true } }, child: { sty: { ...hair("#201820", 0.9, { vol: 0.09, amp: 0.03, spikes: 6 }), size: 0.68 }, wear: { ...NONE } }, boatman: { sty: { ...hair(BLACK, 0.7), width: 1.08, size: 1.02 }, wear: { ...NONE, headTowel: { color: "#c86a2a", stripe: "#fff3da" }, stubble: true } },
  },
  TE06: {   // the ghost at the back has a white beard, his son the same nose for the road but black curls
    conductor: { sty: { ...hair(BLACK, 0.74, { amp: 0.03, spikes: 8, vol: 0.07 }), width: 1.0, size: 1.04 }, wear: { ...NONE, stache: BLACK, thinStache: true } },
    nanna: { sty: { ...hair(WH, 0.6), width: 1.04, size: 0.98 }, wear: { ...NONE, beard: WH, stache: WH } },
    suri: { sty: { ...hair(BLACK, 0.8, { amp: 0.05, spikes: 12, tufts: 12, vol: 0.08 }), width: 0.98, size: 1.0 }, wear: { ...NONE, stubble: true } },
    aunty: { sty: { ...hair(GR, 0.7), width: 1.28, size: 0.94 }, wear: { ...NONE, bun: GR, bunFlower: "#ffffff", glasses: "#2a1a20", bindi: "#c8102e", nose: "#ffcf40" } },
  },
  TE07: {   // the hero has silver temples and a grand moustache; the demon is twice as wide as everybody and wears a crown cloth
    suri: { sty: { ...hair("#4a4048", 0.72, { vol: 0.09, fall: { phi: -0.4, width: 0.6, length: 0.2 } }), width: 1.14, size: 1.04 }, wear: { ...NONE, stache: "#4a4048", bigStache: true } },
    wife: { sty: { ...hair(BLACK, 0.76), width: 1.0, size: 0.95 }, wear: { ...NONE, braid: BLACK, bunFlower: "#ffffff", bindi: "#c8102e", nose: "#ffcf40", ears: "#ffcf40" } },
    seth: { sty: { ...hair(BLACK, 0.7, { amp: 0.14, spikes: 9, tufts: 9, vol: 0.12 }), width: 1.5, size: 1.24 }, wear: { ...NONE, turban: { color: "#c8202e", band: "#ffc42e", plume: "#ff7a1f" }, beard: BLACK, stache: BLACK, ears: "#ffcf40" } },
    girl: { sty: { ...hair(BLACK, 0.84, { vol: 0.05 }), size: 0.72, width: 0.95 }, wear: { ...NONE, braid: BLACK } },
  },
  TE08: {
    boy: { sty: { ...hair(BLACK, 0.92, { vol: 0.08, amp: 0.09, spikes: 9 }), size: 0.74 }, wear: { ...NONE } }, girl: { sty: { ...hair(BR, 0.82), size: 0.84, width: 0.95 }, wear: { ...NONE, braid: BR, bindi: "#c8102e" } },
    uncle: { sty: { ...hair(GR, 0.5), width: 1.3, size: 1.02 }, wear: { ...NONE, stache: GR, bigStache: true } }, thatha: { sty: { ...hair(WH, 0.72, { vol: 0.05 }), width: 1.02, size: 1.0 }, wear: { ...NONE, stache: WH, beard: WH, glasses: "#c8a23a" } },
  },
  TE10: {
    conductor: { sty: { ...hair(BLACK, 0.7), width: 1.16, size: 1.04 }, wear: { ...NONE, stache: BLACK, bigStache: true } }, seth: { sty: { ...hair(BR, 0.55), width: 1.24, size: 1.0 }, wear: { ...NONE, glasses: "#2a1a20", chain: "#ffc21a", thinStache: true, stache: BR } },
    wife: { sty: { ...hair(BLACK, 0.8, { vol: 0.04 }), width: 1.06, size: 0.95 }, wear: { ...NONE, bun: BLACK, bunFlower: "#ff8a1f", bindi: "#c8102e", nose: "#ffcf40", ears: "#ffcf40" } },
    suri: { sty: { ...hair("#3a2018", 0.88, { amp: 0.15, spikes: 8, tufts: 7, vol: 0.06 }), width: 0.94, size: 1.02 }, wear: { ...NONE } }, husband: { sty: { ...hair(BLACK, 0.7, { vol: 0.04 }), width: 0.98, size: 1.02 }, wear: { ...NONE, stubble: true, glasses: "#5a6478" } },
  },
  TE13: {
    seth: { sty: { ...hair(BLACK, 0.86, { amp: 0.24, spikes: 9, tufts: 8, vol: 0.1 }), width: 0.94, size: 1.08 }, wear: { ...NONE, stache: BLACK, thinStache: true, ears: "#ffcf40" } }, aunty: { sty: { ...hair(BLACK, 0.7), width: 1.32, size: 0.98 }, wear: { ...NONE, bun: BLACK, bunFlower: "#ffffff", bindi: "#7a0f2a", nose: "#ffcf40", ears: "#ffcf40", chain: "#ffc21a" } },
    nanna: { sty: { ...hair(GR, 0.5), width: 1.1, size: 0.98 }, wear: { ...NONE, stache: GR, chain: "#ffc21a" } }, girl: { sty: { ...hair(BLACK, 0.86, { amp: 0.07, spikes: 7 }), size: 0.68, width: 0.96 }, wear: { ...NONE, braid: BLACK } },
  },
};
// ten years married: he only counts the days before it, she holds the ladle
Object.assign(CAST, {
  husband: { ...CAST.uncle, te: "మల్లేష్", en: "the husband", sty: { ...CAST.uncle.sty, ...hair(BLACK, 0.56, { amp: 0.02, spikes: 3 }), width: 1.0, size: 0.99 }, wear: { ...CAST.uncle.wear, ...NONE, ...shirt("#5ab0e0", { check: "#2f7ab0", placket: true }), legs: { color: "#6a4a3a" }, feet: chappal("#3a2a20"), stache: BLACK, watch: "#c8a23a" } },
  wife: { ...CAST.aunty, te: "సరోజ", en: "his wife", sty: { ...CAST.aunty.sty, ...hair(BLACK, 0.76), width: 1.26, size: 0.98 }, wear: { ...CAST.aunty.wear, ...NONE, ...saree("#e8452e", "#2f8a4a", "#2f8a4a", { dots: "#ffd9a8" }), feet: chappal("#2f8a4a"), braid: BLACK, bindi: "#7a0f2a", bangles: "#ffd23a", nose: "#ffcf40", ears: "#ffcf40" } },
} satisfies Record<string, Person>);
// people only one film has, on the body of somebody we know
for (const [id, from] of Object.entries({ sethpast: "seth", ex: "girl", father: "nanna", child: "boy", boatman: "farmer" })) CAST[id] ??= CAST[from];
// six townspeople in the background of every square, other ones in every film
const COL: Record<string, string[]> = { TE02: ["#7a5ac8", "#e8a02a", "#2f9a8a", "#c8506a", "#5a8ad0", "#a8b84a"], TE03: ["#e8703a", "#4a9ad8", "#d84a8a", "#6ab04a", "#8a5ab8", "#e0b83a"], TE04: ["#3a9a6a", "#d85a3a", "#5a6ad0", "#e89ab8", "#c8a03a", "#4ab0b8"], TE05: ["#d87a9a", "#4a8a5a", "#e8b04a", "#6a7ad8", "#b85a3a", "#7ac0c8"], TE06: ["#5a7ad8", "#d8703a", "#8a5ab0", "#e8c04a", "#3a8a7a", "#d85a7a"], TE07: ["#c87a3a", "#5a9ad8", "#6ab06a", "#b05ac8", "#d8b04a", "#e86a5a"], TE08: ["#e89a3a", "#4ab0a0", "#d85a7a", "#6a7ad8", "#8ab84a", "#e8c04a"], TE10: ["#5ab0d8", "#e8703a", "#7a9a4a", "#d84a8a", "#e8c04a", "#8a6ad0"], TE13: ["#4a9a8a", "#f09ab0", "#5a7ad8", "#e8b03a", "#c8506a", "#7ac04a"] };
Object.keys(COL).forEach((f, n) => { const k = n % 3, e = Math.floor(n / 3), odd = e % 2 === 1, c = COL[f], D = ["#8a1f3a", "#1f4a8a", "#2f6a3a", "#5a2a6a"][n % 4], H = [BLACK, BR, GR, BR][n % 4];   // e: from the fourth film on the townspeople get other heads too
  WARDROBE[f] ??= {}; const put = (id: string, from: string, sty: object, wear: Partial<Wear>) => { CAST[id] ??= CAST[from]; WARDROBE[f][id] = { name: "", wear: { ...CAST[from].wear, ...NONE, ...wear } }; HEADS[f][id] = { sty: { ...CAST[from].sty, ...sty } }; };
  put("x1", "uncle", { ...hair(H, 0.72 + 0.05 * k + 0.03 * e, { amp: 0.04 * k + 0.02 * e, spikes: 5 }), width: 1.0 + 0.12 * k + 0.05 * e, size: 1.02 }, { ...shirt(c[0], k === 1 ? { stripes: "#fff3da" } : { line: "#ffffff" }), legs: { color: ["#4a4a6a", "#6a5a3a", "#3a4a3a"][k] }, stache: k || odd ? H : undefined, ...(odd ? { thinStache: true } : {}) });
  put("x2", "aunty", { ...hair(k === 2 || odd ? GR : BLACK, 0.72 + 0.02 * e), width: 1.0 + 0.1 * k + 0.08 * e, size: 0.94 }, { ...saree(c[1], D, D, k ? { dots: "#fff3d0" } : { check: "#fff0c0" }), ...(k === 1 || odd ? { bun: odd ? GR : BLACK, bunFlower: odd ? "#ff8a1f" : "#ffffff" } : { braid: k === 2 ? GR : BLACK }) });
  put("x3", "farmer", { ...hair(k === 1 ? BLACK : odd ? GR : WH, 0.7), width: 1.1 - 0.08 * k - 0.1 * e }, { ...shirt(c[2]), skirt: lungi("#f6ead0", D, 0.8), headTowel: k === 1 ? undefined : { color: c[5], stripe: "#ffffff" }, stache: k === 1 ? BLACK : odd ? GR : WH, bigStache: odd || undefined, glasses: k === 1 || odd ? "#2a1a20" : undefined });
  put("x4", "girl", { ...hair(k === 1 || odd ? BR : BLACK, 0.8, { vol: 0.03 * k + 0.02 * e }), size: 0.93 - 0.05 * e }, { top: { t: "kurta", base: c[3], line: "#ffffff", dots: "#fff3da" }, sleeves: { color: c[3], len: 0.6 }, skirt: { color: c[3], border: D, len: 0.5, flare: 0.16, dots: "#fff3da" }, legs: { color: D }, sash: D, ...(k === 1 ? {} : { braid: BLACK }) });
  put("x5", "seenu", { ...hair(H === GR ? BLACK : H, 0.8, { amp: 0.09, spikes: 6 + k, tufts: 3 * k }), width: 0.96, size: 1.04 }, { ...shirt(c[4], k === 2 ? { check: "#2a3a8a" } : { collar: "#ffffff" }), legs: { color: ["#c8b088", "#3a3a4a", "#5a3a2a"][k] }, stubble: k === 0, beard: k === 2 ? BLACK : undefined });
  put("x6", "boy", { ...hair(odd ? BR : BLACK, 0.86, { amp: 0.05 * k + 0.03 * e, spikes: 6 }), size: 0.68 + 0.03 * k + 0.05 * e }, { ...shirt(c[5], { stripes: "#ffffff" }), skirt: { color: D, len: 0.36, flare: 0.05 } }); });
/** who plays this role: the key of the dressed person in CAST */
export const role = (film: string, id: string) => (WARDROBE[film]?.[id] ? `${film}/${id}` : id);
for (const [film, people] of Object.entries(WARDROBE)) for (const [id, r] of Object.entries(people)) { const P = CAST[id], H = HEADS[film][id]; CAST[`${film}/${id}`] = { ...P, te: r.name || P.te, sty: { ...P.sty, ...H?.sty }, wear: { ...P.wear, ...r.wear, ...H?.wear } }; }
