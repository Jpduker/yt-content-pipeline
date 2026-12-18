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
// Every member has a face of their own (eye shape, pupils, lashes, brows) and something you can tell them by from far away (Vivek 2026-12-18).
const GREY = "#cfc8d8";
export const BTI: Record<string, Style3> = {
  // the hero: the hoodie never changes; trousers, shoes, watch and hats change with the story
  you: N(hoodie("#37a049", "#2f8c40"), { sleeves: { color: "#37a049" }, hood: "#37a049", legs: { color: "#34405e" }, shoes: CREAM, watch: "#2a2430" }),
  mira: N([plain("#f7c50c"), { t: "zip", s0: 0, s1: 1.2 }, { t: "band", s0: 0.3, s1: 0.4, color: "#c89a14" }], { sleeves: { color: "#f7c50c" }, legs: { color: "#2a3a5a" }, shoes: BLACK, tail: { color: "#3a2e44", band: "#f7c50c" }, eye: { shape: "oval", pupil: 0.55, lashes: true }, brow: { w: 0.8, arch: 0.02 } }, { size: 0.97 }),
  theo: N([plain("#2a4a86"), { t: "band", s0: 0.5, s1: 0.64, color: "#4a8ae0" }], { sleeves: { color: "#2a4a86", len: 0.42 }, legs: { color: "#5a4e78" }, shoes: "#d8504a", eye: { shape: "round", pupil: 0.62 }, brow: { w: 0.8, len: 0.8 } }, { size: 0.8 }),
  jax: N([...open("#c8323a", CREAM)], { sleeves: { color: "#c8323a" }, legs: { color: "#2e2c38" }, shoes: CREAM, cap: { color: "#f07030", brim: "#a84e1c" }, eye: { shape: "narrow", pupil: 0.6 }, brow: { w: 1.45, arch: 0 } }, { width: 1.08 }),
  mum: N([...open("#d8504a", CREAM), { t: "buttons", ang: 0.42, s0: 0.2, s1: 0.85, n: 4, r: 0.03, color: "#a8302a" }], { sleeves: { color: "#d8504a" }, legs: { color: "#5a4e78" }, shoes: BLACK, bun: "#3a2e44", glasses: true, eye: { shape: "oval", pupil: 0.5, lashes: true }, brow: { w: 0.75, arch: 0.018 } }),
  dad: N([...open("#7a5a3a", "#e8dcc6")], { sleeves: { color: "#7a5a3a" }, legs: { color: "#2a3040" }, shoes: BLACK, mustache: GREY, eye: { shape: "narrow", pupil: 0.5, lid: 0.32 }, brow: { w: 1.5, color: GREY } }, { width: 1.12, size: 1.03 }),
  nana: N([...open("#9a7ad6", "#f7f0e2")], { sleeves: { color: "#9a7ad6" }, legs: { color: "#4a3a5a" }, shoes: "#6a4a3a", bun: GREY, glasses: true, scarf: "#f2c21a", eye: { shape: "round", pupil: 0.42, lashes: true }, brow: { w: 0.7, color: GREY, arch: 0.025 } }, { size: 0.92 }),
  pops: N([...open("#6a7a5a", "#efe2c8")], { sleeves: { color: "#6a7a5a" }, legs: { color: "#3a3a46" }, shoes: "#6a4a3a", cap: { color: "#5a6a7a", brim: "#465462", flat: true }, mustache: GREY, eye: { shape: "narrow", pupil: 0.45 }, brow: { w: 1.3, color: GREY } }, { size: 0.95, width: 1.06 }),
  teen1: N([plain("#8a5ad6"), { t: "band", s0: 0.46, s1: 0.6, color: CREAM }], { sleeves: { color: "#8a5ad6", len: 0.42 }, legs: { color: "#2a3a5a" }, shoes: CREAM, eye: { shape: "oval", pupil: 0.6, lashes: true }, brow: { w: 0.8 } }),
  teen2: N(hoodie("#e8743b", "#cc5f2a"), { sleeves: { color: "#e8743b" }, hood: "#e8743b", legs: { color: "#3a3440" }, shoes: CREAM, eye: { shape: "round", pupil: 0.5 }, brow: { w: 1.1, arch: 0.03 } }, { size: 0.96 }),
  kid1: N([{ t: "stripes", a: "#4aa0d8", b: CREAM }], { sleeves: { color: "#4aa0d8", len: 0.42 }, legs: { color: "#3a3440" }, shoes: "#f2c21a", eye: { shape: "round", pupil: 0.66 }, brow: { w: 0.7, len: 0.8 } }, { size: 0.76 }),
  man1: N([plain("#3f4256"), { t: "shirt", s0: 0.55, half: 0.3, inner: CREAM, tie: "#2f6ab0" }], { sleeves: { color: "#3f4256" }, legs: { color: "#34364a" }, shoes: BLACK, beard: "#5a4c58", eye: { shape: "tall", pupil: 0.5 }, brow: { w: 1.2 } }, { size: 1.03 }),
  woman1: N([plain("#2a8a8a")], { sleeves: { color: "#2a8a8a" }, legs: { color: "#3a3040" }, shoes: BLACK, bun: "#5a3a34", scarf: "#e8a23a", eye: { shape: "oval", pupil: 0.55, lashes: true }, brow: { w: 0.8, arch: 0.02 } }),
  // NEW for the mine story (they stay in the cast for later stories)
  boone: N([plain("#2a8a92"), { t: "band", s0: 0.42, s1: 0.5, color: "#1f6c72" }, { t: "band", s0: 0.58, s1: 0.66, color: "#1f6c72" }], { sleeves: { color: "#2a8a92" }, legs: { color: "#6a4e36" }, shoes: "#5a3a24", beard: "#5a4c58", eye: { shape: "round", pupil: 0.5 }, brow: { w: 1.5, arch: 0.025 } }, { width: 1.1, size: 0.97, hat: { t: "beanie", color: "#f2c21a", band: "#d6a612" } }),
  whit: N([plain("#f4f1ea"), { t: "shirt", s0: 0.5, half: 0.32, inner: "#fff6e6", tie: "#c8323a" }, { t: "buttons", ang: 0.0, s0: 0.15, s1: 0.45, n: 2, r: 0.03, color: "#c9b890" }], { sleeves: { color: "#f4f1ea" }, legs: { color: "#e8e4da" }, shoes: BLACK, mustache: CREAM, eye: { shape: "narrow", pupil: 0.5, lid: 0.3 }, brow: { w: 1.1, arch: 0.03 } }, { width: 1.2, size: 1.02, hat: { t: "top", color: "#f4f1ea", band: "#1c1820" } }),
  prof: N([plain("#7a2a32"), { t: "buttons", ang: 0.0, s0: 0.15, s1: 0.8, n: 4, r: 0.028, color: "#d8b060" }], { sleeves: { color: "#7a2a32" }, legs: { color: "#3a3440" }, shoes: BLACK, glasses: true, eye: { shape: "round", pupil: 0.38 }, brow: { w: 0.7, arch: 0.012, len: 0.9 } }, { size: 0.96, hat: { t: "bowler", color: "#1c1820", band: "#4a3a3a" } }),
  clem: N([...open("#5a4030", "#efe2c8")], { sleeves: { color: "#efe2c8" }, legs: { color: "#3a3a46" }, shoes: "#4a3424", cap: { color: "#2f8c40", brim: "#3fa850", flat: true }, mustache: GREY, eye: { shape: "oval", pupil: 0.48 }, brow: { w: 1.2, color: GREY } }, { width: 1.14, size: 0.94 }),
  otto: N([...open("#4a4e5a", CREAM)], { sleeves: { color: "#4a4e5a" }, legs: { color: "#2e2c38" }, shoes: BLACK, cap: { color: "#1c1820", brim: "#2a2832", flat: true }, eye: { shape: "narrow", pupil: 0.5 }, brow: { w: 1.0 } }, { size: 1.0 }),
};
/** the hero dressed for a story: the hoodie stays, the rest changes */
export const heroFor = (o: { legs?: string; shoes?: string; watch?: string; hat?: Style3["hat"]; cap?: Noir["cap"] }): Style3 => ({ ...BTI.you, hat: o.hat ?? null, noir: { ...BTI.you.noir!, legs: o.legs ? { color: o.legs } : BTI.you.noir!.legs, shoes: o.shoes ?? BTI.you.noir!.shoes, watch: o.watch ?? BTI.you.noir!.watch, cap: o.cap } });
/** who plays whom when the harbour film runs with the BTI cast */
export const HARBOR: Record<string, string> = { rosa: "mira", husband: "you", neighbor: "dad", nonna: "nana", lad: "theo", fisher1: "jax", fisher2: "pops", folk1: "mum", folk2: "teen1", folk3: "teen2", keeper: "woman1", official: "man1" };
