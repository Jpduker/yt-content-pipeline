// The cast of "The Ugliest House in the Harbor": data only, our own designs.
import type { Style3 } from "../../kit/character/build";
const BASE = { stripeA: "#E54826", stripeB: "#F9F0E7", bandana: "#E13525", dots: "#FBEDE6", skin: "#FFF3E3", skinShade: [0.82, 0.78, 0.94] as [number, number, number] };
const apron = (c: string) => ({ t: "panel" as const, s0: 0.0, s1: 0.82, a: 0.75, color: c });
export const CAST: Record<string, Style3> = {
  rosa: { ...BASE, bandana: "#12a5a0", dots: "#FFF6E2", clothes: [{ t: "plain", color: "#ffc02e" }, apron("#fff6e8"), { t: "band", s0: 0.46, s1: 0.56, color: "#12a5a0" }],
    hair: { color: "#4a2a22", theta: 0.9 }, ponytail: { color: "#4a2a22", band: "#12a5a0", length: 0.7 } },
  husband: { ...BASE, stripeA: "#2f62c9", hat: { t: "straw", color: "#f2c65a", band: "#d8352b" }, hair: { color: "#2b2226", theta: 0.8 }, width: 1.08 },
  neighbor: { ...BASE, hat: null, hairs: 3, width: 1.22, mark: { t: "mustache" },
    clothes: [{ t: "plain", color: "#5b4a78" }, { t: "open", s0: 0.3, s1: 1.28, a0: 0.16, a1: 0.32, inner: "#f3ead8" }, { t: "buttons", ang: 0.5, s0: 0.45, s1: 0.9, n: 3, r: 0.04, color: "#f2b92e" }] },
  nonna: { ...BASE, bandana: "#7a2f5c", dots: "#f0c8dc", hair: { color: "#d8d4d0", theta: 0.95 }, size: 0.92, clothes: [{ t: "plain", color: "#3d4a66" }, { t: "band", s0: 0.78, s1: 1.2, color: "#a8476e" }] },
  lad: { ...BASE, stripeA: "#2f9a5a", hat: null, hair: { color: "#d8702a", theta: 0.85, amp: 0.2, spikes: 7 } },
  fisher1: { ...BASE, bandana: "#2f9a5a", dots: "#e8f6ea", clothes: [{ t: "plain", color: "#e8702a" }, { t: "band", s0: 0.1, s1: 0.28, color: "#3a2a2a" }] },
  fisher2: { ...BASE, hat: { t: "straw", color: "#c99a4a", band: "#3a5a9a" }, hair: { color: "#6a4630", theta: 0.8 }, clothes: [{ t: "plain", color: "#8a3a4a" }, { t: "open", s0: 0.3, s1: 1.28, a0: 0.12, a1: 0.28, inner: "#f3ead8" }] },
  folk1: { ...BASE, bandana: "#f2b92e", dots: "#fff6dc", clothes: [{ t: "plain", color: "#c8403a" }, apron("#f6ecd8")] },
  folk2: { ...BASE, hat: null, stripeA: "#e08a2a", hair: { color: "#3a2a2a", theta: 0.85, amp: 0.15, spikes: 5 }, size: 1.05 },
  folk3: { ...BASE, hat: { t: "straw", color: "#e8c878", band: "#8a3a7a" }, hair: { color: "#7a4a2a", theta: 0.9 }, clothes: [{ t: "plain", color: "#2f8aa8" }, { t: "band", s0: 0.4, s1: 0.5, color: "#f6ecd8" }] },
  keeper: { ...BASE, hat: null, clothes: [{ t: "plain", color: "#f3ead8" }, apron("#2f7a5a")], hair: { color: "#5a3a2a", theta: 0.9 }, mark: { t: "mustache" }, width: 1.12 },
  official: { ...BASE, hat: { t: "tricorn", color: "#22306B", trim: "#F2B92E" }, hair: { color: "#b8b0a8", theta: 0.75 }, mark: { t: "mustache" },
    clothes: [{ t: "plain", color: "#27409A" }, { t: "open", s0: 0.5, s1: 1.28, a0: 0.08, a1: 0.26, inner: "#F8EEDF" }, { t: "band", s0: 0.26, s1: 0.4, color: "#E3352B" }] },
};
