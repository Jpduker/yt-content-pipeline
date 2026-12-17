// BETWEEN THE IFS · the Amber Noir cast for cartoon-shorts-kit. Data only; colours from the channel's cast (engine/chars/charparts.ts) and the channel image.
// HERO RULE: "you" = smooth round black head, no hair, tall cream oval eyes, short brows, green hoodie with the hood down. Never change him.
import type { Style3 } from "../../kit/character/build";
import type { Layer } from "../../kit/character/paint";
import { HEAD, type Noir } from "../../kit/character/noir";
const N = (clothes: Layer[], noir: Noir, more: Partial<Style3> = {}): Style3 => ({ stripeA: "#000000", stripeB: "#000000", bandana: "#000000", dots: "#000000", skin: HEAD, skinShade: [0.8, 0.76, 0.9], hat: null, clothes, noir, ...more });
const plain = (color: string): Layer => ({ t: "plain", color });
const hoodie = (c: string, dark: string): Layer[] => [plain(c), { t: "pocket", color: dark }, { t: "strings", color: "#f4efe4" }];
const open = (c: string, inner: string): Layer[] => [plain(c), { t: "open", s0: 0.0, s1: 1.28, a0: 0.2, a1: 0.34, inner }];
const BLACK = "#1c1820", CREAM = "#f4efe4";
export const BTI: Record<string, Style3> = {
  you: N(hoodie("#37a049", "#2f8c40"), { sleeves: { color: "#37a049" }, hood: "#37a049" }),
  mira: N([plain("#f7c50c"), { t: "zip", s0: 0, s1: 1.2 }, { t: "band", s0: 0.3, s1: 0.4, color: "#c89a14" }], { sleeves: { color: "#f7c50c" }, legs: { color: "#2a3a5a" }, shoes: BLACK, tail: { color: "#3a2e44", band: "#f7c50c" } }, { size: 0.97 }),
  theo: N([plain("#2a4a86"), { t: "band", s0: 0.5, s1: 0.64, color: "#4a8ae0" }], { sleeves: { color: "#2a4a86", len: 0.42 }, legs: { color: "#5a4e78" }, shoes: "#d8504a" }, { size: 0.8 }),
  jax: N([...open("#c8323a", CREAM)], { sleeves: { color: "#c8323a" }, legs: { color: "#2e2c38" }, shoes: CREAM, cap: { color: "#f07030", brim: "#a84e1c" } }, { width: 1.08 }),
  mum: N([...open("#d8504a", CREAM), { t: "buttons", ang: 0.42, s0: 0.2, s1: 0.85, n: 4, r: 0.03, color: "#a8302a" }], { sleeves: { color: "#d8504a" }, legs: { color: "#5a4e78" }, shoes: BLACK, bun: "#3a2e44", glasses: true }),
  dad: N([...open("#7a5a3a", "#e8dcc6")], { sleeves: { color: "#7a5a3a" }, legs: { color: "#2a3040" }, shoes: BLACK, mustache: "#cfc8d8" }, { width: 1.12, size: 1.03 }),
  nana: N([...open("#9a7ad6", "#f7f0e2")], { sleeves: { color: "#9a7ad6" }, legs: { color: "#4a3a5a" }, shoes: "#6a4a3a", bun: "#cfc8d8", glasses: true, scarf: "#f2c21a" }, { size: 0.92 }),
  pops: N([...open("#6a7a5a", "#efe2c8")], { sleeves: { color: "#6a7a5a" }, legs: { color: "#3a3a46" }, shoes: "#6a4a3a", cap: { color: "#5a6a7a", brim: "#465462", flat: true }, mustache: "#cfc8d8" }, { size: 0.95, width: 1.06 }),
  teen1: N([plain("#8a5ad6"), { t: "band", s0: 0.46, s1: 0.6, color: CREAM }], { sleeves: { color: "#8a5ad6", len: 0.42 }, legs: { color: "#2a3a5a" }, shoes: CREAM }),
  teen2: N(hoodie("#e8743b", "#cc5f2a"), { sleeves: { color: "#e8743b" }, hood: "#e8743b", legs: { color: "#3a3440" }, shoes: CREAM }, { size: 0.96 }),
  kid1: N([{ t: "stripes", a: "#4aa0d8", b: CREAM }], { sleeves: { color: "#4aa0d8", len: 0.42 }, legs: { color: "#3a3440" }, shoes: "#f2c21a" }, { size: 0.76 }),
  man1: N([plain("#3f4256"), { t: "shirt", s0: 0.55, half: 0.3, inner: CREAM, tie: "#2f6ab0" }], { sleeves: { color: "#3f4256" }, legs: { color: "#34364a" }, shoes: BLACK }, { size: 1.03 }),
  woman1: N([plain("#2a8a8a")], { sleeves: { color: "#2a8a8a" }, legs: { color: "#3a3040" }, shoes: BLACK, bun: "#5a3a34", scarf: "#e8a23a" }),
};
/** who plays whom when the harbour film runs with the BTI cast */
export const HARBOR: Record<string, string> = { rosa: "mira", husband: "you", neighbor: "dad", nonna: "nana", lad: "theo", fisher1: "jax", fisher2: "pops", folk1: "mum", folk2: "teen1", folk3: "teen2", keeper: "woman1", official: "man1" };
