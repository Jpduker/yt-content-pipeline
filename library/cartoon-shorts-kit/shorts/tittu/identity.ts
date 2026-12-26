// Channel art (profile picture and banner): cut-out people on black (even) and on white (odd), then the two backdrops from the village itself.
import type { Board } from "./world";
import type { Who } from "./pose";
import { WELL } from "./world";
import { CAST } from "./cast";
import "../kiraak/wardrobe";
// the channel's mascot: Suri as in TE01, without the backpack
CAST.mascot = { ...CAST.suri, wear: { ...CAST.suri.wear, backpack: undefined } };
const X = 18.4, Z = 0, two = (name: string, cam: Board["cam"], people: Who[], fly?: Board["fly"]): Board[] => ["#000000", "#ffffff"].map((studio) => ({ name, place: "street", hour: "morning", cam, people, studio, fly }));
const BX = 0, BAN: Board["cam"] = { pos: [BX, 1.5, 9], look: [BX, 1.12, -8], fov: 30 };
export const ART: Board[] = [
  ...two("suri grin", { pos: [X, 1.42, 3.4], look: [X, 1.42, 0], fov: 19 }, [{ id: "suri", at: [X, Z], face: "happy", R: ["a", 0.5, 0.75, 0.25], look: "cam" }]),
  ...two("suri sob", { pos: [X, 1.42, 3.4], look: [X, 1.42, 0], fov: 19 }, [{ id: "suri", at: [X, Z], face: "sob", look: "cam" }]),
  ...two("ammamma slipper", { pos: [X, 1.25, 3.8], look: [X, 1.25, 0], fov: 18 }, [{ id: "ammamma", at: [X, Z], face: "yell", R: ["a", 0.5, 0.62, 0.2], L: ["c", 1.2, 0.2, 0.5], holdR: "slipper:0:0:-23", look: "cam" }]),
  ...two("suri and ammamma", { pos: [X, 1.34, 3.9], look: [X, 1.34, 0], fov: 23 }, [{ id: "ammamma", at: [X + 0.4, Z - 0.1], face: "yell", R: ["a", 0.5, 0.62, 0.2], holdR: "slipper:0:0:-23", look: "cam" }, { id: "suri", at: [X - 0.36, Z + 0.1], face: "nervous", look: "cam" }]),
  ...two("left group", { pos: [X, 1.15, 6.2], look: [X, 0.95, 0], fov: 23 }, [{ id: "suri", at: [X + 1.25, Z + 0.2], yaw: 0.1, face: "smile", R: ["a", 0.45, 0.6, 0.3], look: "cam" }, { id: "ammamma", at: [X + 0.45, Z], yaw: 0.12, face: "yell", R: ["a", 0.5, 0.62, 0.2], L: ["c", 1.2, 0.2, 0.5], holdR: "slipper:0:0:-23", look: "cam" }, { id: "raju", at: [X - 0.4, Z - 0.1], yaw: 0.12, face: "happy", R: ["a", 0.35, -0.2, 0.62], holdR: "glass", look: "cam" }, { id: "seth", at: [X - 1.3, Z], yaw: 0.15, face: "rage", R: ["a", 0.42, -0.45, 0.45], L: ["a", 0.3, -0.3, 0.55], holdR: "stick", holdL: "ledger", look: "cam" }]),
  ...two("right group", { pos: [X, 1.15, 6.2], look: [X, 0.95, 0], fov: 23 }, [{ id: "nanna", at: [X - 1.25, Z + 0.2], yaw: -0.1, face: "tender", R: ["c", 0.13, 0.62, 1.6], L: ["c", 0.13, 0.62, 1.6], look: "cam" }, { id: "conductor", at: [X - 0.42, Z], yaw: -0.12, face: "smirk", L: ["a", 0.5, 0.5, 0.25], holdL: "tickets", look: "cam" }, { id: "bride", at: [X + 0.4, Z - 0.1], yaw: -0.12, face: "pity", R: ["c", 0.35, 0.55, 1.5], look: "cam" }, { id: "groom", at: [X + 1.25, Z], yaw: -0.15, face: "nervous", look: "cam" }]),
  { name: "village", place: "street", hour: "morning", cam: { pos: [-9, 6.2, 17], look: [1.5, 3.1, -8], fov: 34 }, bus: 9.5, move: { auto: [-16.5, 0.2, 0.1] }, people: [] },
  { name: "night", place: "well", hour: "night", cam: { pos: [WELL, 1.5, 7.5], look: [WELL, 1.9, 0], fov: 40 }, lamp: [WELL + 0.02, 1.18, 1.28], hung: true, people: [] },
  // v2 (2026-12-25): one face that laughs on one half and cries on the other = what the channel does. The banner is the same street twice, laughing by day and crying by night.
  ...two("mascot laughs", { pos: [X, 1.46, 3.4], look: [X, 1.46, 0], fov: 17 }, [{ id: "suri", as: "mascot", at: [X, Z], face: "happy", look: "cam" }]),
  ...two("mascot cries", { pos: [X, 1.46, 3.4], look: [X, 1.46, 0], fov: 17 }, [{ id: "suri", as: "mascot", at: [X, Z], face: "sob", look: "cam" }]),
  { name: "banner day", place: "street", hour: "morning", cam: BAN, people: [
    { id: "suri", as: "mascot", at: [BX - 1.3, 2], yaw: 0.12, face: "happy", R: ["c", 0.35, 0.55, 1.5], look: "cam" }, { id: "ammamma", at: [BX - 1.95, 1.95], yaw: 0.15, face: "yell", R: ["a", 0.28, 0.72, 0.25], L: ["c", 1.2, 0.2, 0.5], holdR: "slipper:0:0:-23", look: "cam" },
    { id: "raju", at: [BX - 2.72, 1.75], yaw: 0.18, face: "happy", R: ["a", 0.35, -0.2, 0.62], holdR: "glass", look: "cam" }, { id: "wife", at: [BX - 3.3, 1.5], yaw: 0.2, face: "happy", R: ["c", 0.35, 0.6, 1.5], look: "cam" }] },
  { name: "banner night", place: "street", hour: "night", cam: BAN, people: [
    { id: "suri", as: "mascot", at: [BX + 1.3, 2], yaw: -0.12, face: "sob", R: ["c", 0.3, 0.7, 1.45], look: "cam" }, { id: "nanna", at: [BX + 1.92, 1.85], yaw: -0.15, face: "cry", R: ["c", 0.13, 0.62, 1.6], L: ["c", 0.13, 0.62, 1.6], look: "cam" },
    { id: "amma", at: [BX + 2.53, 1.9], yaw: -0.18, face: "cry", R: ["c", 0.2, 0.7, 1.45], look: "cam" }, { id: "thatha", at: [BX + 3.13, 1.7], yaw: -0.2, face: "sob", look: "cam" }] },
];
