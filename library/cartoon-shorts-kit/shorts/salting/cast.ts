// Who plays whom, dressed EXACTLY as the reference (rea-video study, VIDEO.md cast): "kit" = the cartoon-shorts-kit's white-headed
// stickmen (the reference's own kind of people), "bti" = the Amber Noir cast in the same clothes.
//  prospector: brown ranger hat with a round brass badge, red plaid shirt, tan suspenders · buddy: mustard knit beanie, black fringe, teal sweater
//  rich guy: white top hat with a black band, black hair at the sides, big black mustache, white double-breasted coat, black buttons, red rose
//  expert: black bowler, grey hair at the sides, round glasses, plum frock coat · assay clerk: green eyeshade, black vest, white shirt
import type { Style3 } from "../../kit/character/build";
import type { Layer } from "../../kit/character/paint";
import { CAST as HARBOR } from "../pink-house/cast";
import { BTI } from "../bti/cast";
const BASE = { stripeA: "#E54826", stripeB: "#F9F0E7", bandana: "#E13525", dots: "#FBEDE6", skin: "#FDFCF8", skinShade: [0.86, 0.84, 0.92] as [number, number, number] };
const DRESS: Record<string, { clothes: Layer[]; hat: Style3["hat"]; hair?: Style3["hair"]; mark?: Style3["mark"]; width?: number; size?: number }> = {
  miner: { hat: { t: "cowboy", color: "#8a5a32", band: "#5a3a1e", badge: "#e0b040" }, width: 1.02,
    clothes: [{ t: "plaid", a: "#cf3a2c", b: "#5e1a16", n: 16 }, { t: "straps", color: "#c99a62", ang: 0.42 }, { t: "buttons", ang: 0.0, s0: 0.25, s1: 0.75, n: 3, r: 0.025, color: "#f0d8a0" }] },
  boone: { hat: { t: "beanie", color: "#dca42a", band: "#c48c1c" }, hair: { color: "#17131a", theta: 0.55, amp: 0.05, spikes: 9 }, width: 1.14, size: 0.97,
    clothes: [{ t: "plain", color: "#36a58c" }, { t: "band", s0: 1.12, s1: 1.3, color: "#1f6e5c" }, { t: "zip", s0: 0.85, s1: 1.25 }] },
  whit: { hat: { t: "top", color: "#f7f5ef", band: "#17131a" }, mark: { t: "mustache" }, width: 1.08, size: 1.07,
    clothes: [{ t: "plain", color: "#f7f5ef" }, { t: "zip", s0: 0.0, s1: 1.28 }, { t: "buttons", ang: 0.24, s0: 0.15, s1: 0.95, n: 4, r: 0.042, color: "#17131a" }, { t: "buttons", ang: -0.24, s0: 0.15, s1: 0.95, n: 4, r: 0.042, color: "#17131a" }, { t: "buttons", ang: -0.55, s0: 1.08, s1: 1.08, n: 1, r: 0.075, color: "#d8243a" }] },
  prof: { hat: { t: "bowler", color: "#1d1a20", band: "#2c262c" }, hair: { color: "#a9a4aa", theta: 0.6 }, mark: { t: "glasses" }, width: 0.98, size: 0.98,
    clothes: [{ t: "plain", color: "#6e2a4a" }, { t: "zip", s0: 0.0, s1: 1.28 }, { t: "buttons", ang: 0.12, s0: 0.3, s1: 0.95, n: 3, r: 0.03, color: "#2a1420" }, { t: "pocket", color: "#5a2038" }] },
  clem: { hat: { t: "visor", color: "#3a9a44" }, hair: { color: "#17131a", theta: 0.6 }, width: 1.1,
    clothes: [{ t: "plain", color: "#26222c" }, { t: "shirt", s0: 0.62, half: 0.36, inner: "#f4f1ea", tie: "#2a6a3a" }, { t: "buttons", ang: 0.0, s0: 0.15, s1: 0.55, n: 3, r: 0.028, color: "#c9b890" }] },
};
export const KIT: Record<string, Style3> = {
  ...Object.fromEntries(Object.entries(DRESS).map(([k, d]) => [k, { ...BASE, ...d } as Style3])),
  otto: { ...HARBOR.fisher2, skin: BASE.skin, hat: { t: "cowboy", color: "#6a6a6a", band: "#2a2a2a" }, clothes: [{ t: "stripes", a: "#2a2a30", b: "#f4f1ea" }] },
};
const sleeve: Record<string, string> = { miner: "#cf3a2c", boone: "#36a58c", whit: "#f7f5ef", prof: "#6e2a4a", clem: "#f4f1ea" };
const legs: Record<string, string> = { miner: "#4a4a6a", boone: "#5a4a3a", whit: "#f0ede4", prof: "#2e2a30", clem: "#2e2a30" };
export const BTI_CAST: Record<string, Style3> = {
  ...Object.fromEntries(Object.entries(DRESS).map(([k, d]) => { const b = k === "miner" ? BTI.you : BTI[k] ?? BTI.boone; return [k, { ...b, hat: d.hat, clothes: d.clothes, width: d.width ?? b.width, size: d.size ?? b.size,
    noir: { ...b.noir!, sleeves: { color: sleeve[k] }, legs: { color: legs[k] }, cap: undefined, hood: undefined, glasses: k === "prof", mustache: k === "whit" ? "#f4efe4" : undefined, beard: undefined } } as Style3]; })),
  otto: BTI.otto,
};
