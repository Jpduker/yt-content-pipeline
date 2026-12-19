// Who plays whom in the mine story. "kit": new people drawn in the harbour film's own style (same BASE, same kind of clothes and hats).
// (a line of the voice): the Between the Ifs (Amber Noir) cast; the miner is the hero, in his green hoodie, dressed for this story below the hoodie.
import type { Style3 } from "../../kit/character/build";
import { CAST as HARBOR } from "../pink-house/cast";
import { BTI, heroFor } from "../bti/cast";
const BASE = { stripeA: "#E54826", stripeB: "#F9F0E7", bandana: "#E13525", dots: "#FBEDE6", skin: "#FFF3E3", skinShade: [0.82, 0.78, 0.94] as [number, number, number] };
const apron = (c: string) => ({ t: "panel" as const, s0: 0.0, s1: 0.82, a: 0.75, color: c });
export const KIT: Record<string, Style3> = {
  miner: { ...BASE, stripeA: "#b8542a", hat: { t: "cowboy", color: "#9a6a3a", band: "#4a2e1a" }, hair: { color: "#3a2a22", theta: 0.85 }, mark: { t: "mustache" }, width: 1.06,
    clothes: [{ t: "plain", color: "#c8642e" }, { t: "band", s0: 0.0, s1: 0.18, color: "#3a4a6a" }, { t: "open", s0: 0.3, s1: 1.28, a0: 0.12, a1: 0.26, inner: "#f3ead8" }] },
  boone: { ...BASE, bandana: "#2a8a92", dots: "#e6f6f2", hat: null, hair: { color: "#c8823a", theta: 0.85, amp: 0.18, spikes: 6 }, width: 1.12,
    clothes: [{ t: "plain", color: "#3f7fae" }, { t: "band", s0: 0.42, s1: 0.5, color: "#2a5a82" }, { t: "band", s0: 0.58, s1: 0.66, color: "#2a5a82" }] },
  whit: { ...BASE, hat: { t: "top", color: "#f4f1ea", band: "#c8323a" }, hair: { color: "#b8b0a8", theta: 0.75 }, mark: { t: "mustache" }, width: 1.18,
    clothes: [{ t: "plain", color: "#f4f1ea" }, { t: "open", s0: 0.45, s1: 1.28, a0: 0.08, a1: 0.24, inner: "#fff6e6" }, { t: "buttons", ang: 0.0, s0: 0.15, s1: 0.45, n: 2, r: 0.035, color: "#d8b060" }] },
  prof: { ...BASE, hat: { t: "bowler", color: "#3a2a2e", band: "#7a2a32" }, hair: { color: "#5a4a40", theta: 0.8 }, size: 0.96,
    clothes: [{ t: "plain", color: "#7a2a32" }, { t: "buttons", ang: 0.0, s0: 0.15, s1: 0.8, n: 4, r: 0.028, color: "#d8b060" }] },
  otto: { ...HARBOR.fisher2, hat: { t: "straw", color: "#e2b45a", band: "#2a5a9a" }, clothes: [{ t: "plain", color: "#2f8aa8" }, { t: "band", s0: 0.4, s1: 0.5, color: "#f6ecd8" }] },
  clem: { ...BASE, hat: null, clothes: [{ t: "plain", color: "#f3ead8" }, apron("#2f5a8a")], hair: { color: "#2a2226", theta: 0.9 }, mark: { t: "mustache" }, width: 1.1 },
  // townsfolk on the quay
  f1: HARBOR.folk1, f2: HARBOR.fisher1, f3: HARBOR.nonna, f4: HARBOR.lad, f5: HARBOR.folk3,
};
export const BTI_CAST: Record<string, Style3> = {
  miner: heroFor({ legs: "#3a5a8a", shoes: "#6a4026", watch: "#2a2430", hat: { t: "cowboy", color: "#8a5a32", band: "#4a2e1a" } }),
  boone: BTI.boone, whit: BTI.whit, prof: BTI.prof, clem: BTI.clem, otto: BTI.otto,
  f1: BTI.woman1, f2: BTI.man1, f3: BTI.nana, f4: BTI.kid1, f5: BTI.pops,
};
