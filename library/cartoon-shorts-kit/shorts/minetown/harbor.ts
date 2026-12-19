// The fixed set: quay, houses (with a paint front and a fog fade each), bell tower, jetties, mooring poles, lamps, crates, washing lines.
// Everything is built in SET space: quay top y = 0, water y = -1.
import * as THREE from "three";
import { inkOutline } from "../../kit/ink";
import { Builder } from "../../kit/builder";
import { paintedWood, paintedStone, paintedMetal, flatPaint } from "../../kit/painted_wood";
import { Ropes, ropeMat } from "../../kit/rope";
import { plaster, fade, houseU } from "./sweep";
import { paving, tiles, stucco, signTex, rnd } from "./textures";
import * as S from "./town";
type V3 = S.V3;

export const MATS = () => ({
  stone: paintedStone({ base: "#b8a994", metres: 5, cracks: 18, seed: 5 }), trim: flatPaint("#f1e7d6", 0.8), wood: paintedWood({ base: "#a8703e", width: 0.18, metres: 2 }),
  dark: paintedWood({ base: "#6e4a34", width: 0.16, metres: 2 }), iron: paintedMetal("#3c4656"), leaf: flatPaint("#4d8c3c", 0.9), barrel: paintedWood({ base: "#b9793c", width: 0.12, metres: 1, vertical: true }),
  crate: paintedWood({ base: "#cf9a58", width: 0.16, metres: 1.2, nails: true }), tin: flatPaint("#b8bcc4", 0.4) });
export type Mats = ReturnType<typeof MATS>;

const buildHouse = (h: (typeof S.ALL)[number], i: number, st: THREE.Texture, tl: THREE.Texture) => {
  const u = houseU(h.w, h.gray), g = new THREE.Group(), r = rnd(101 + i * 13); g.position.set(h.x, h.y, h.z);
  const F = <M extends THREE.Material>(m: M, k: string) => fade(m.clone() as M, u, k);
  // flatPaint materials are cached by colour, so clone before giving them this house's own fade
  const trim = F(flatPaint("#f4ead9", 0.8), "t"), glass = F(flatPaint("#33506a", 0.25), "g"), shut = F(flatPaint(["#4f6a62", "#5a6274", "#6a5a52"][i % 3], 0.75), "s"), stone = F(flatPaint("#9a928c", 0.9), "q");
  const door = F(flatPaint(["#3f5c78", "#7a4636", "#3e6a52", "#6a4a78"][i % 4], 0.6), "d"), leaf = F(flatPaint("#4d8c3c", 0.9), "l"), flower = F(flatPaint(["#e8443a", "#f6c945", "#f4f0e6", "#e878b0"][i % 4], 0.8), "f");
  const roof = fade(new THREE.MeshStandardMaterial({ map: tl, roughness: 0.85 }), u, "r"), lit = fade(new THREE.MeshStandardMaterial({ color: "#8fa8b8", emissive: new THREE.Color("#ffb040"), emissiveIntensity: 0, roughness: 0.3 }), u, "w");
  // the wall is its own mesh in house space: the paint front runs along its x
  const geo = new THREE.BoxGeometry(h.w, h.h, h.d).translate(0, h.h / 2, -h.d / 2), body = new THREE.Mesh(geo, plaster(new THREE.MeshStandardMaterial({ map: st, roughness: 0.92 }), u)); body.castShadow = body.receiveShadow = true; g.add(body);
  const B = new Builder();
  B.box(h.w + 0.1, 0.5, 0.12, stone, 0, 0.25, 0.03, 0.02); B.box(h.w + 0.24, 0.2, 0.3, trim, 0, h.h - 0.06, 0.08, 0.03);
  const win = (x: number, y: number, w: number, hh: number, box: boolean) => {
    B.box(w + 0.2, hh + 0.2, 0.08, trim, x, y, 0.04, 0.02); B.box(w, hh, 0.06, y > 3 && r() < 0.35 ? lit : glass, x, y, 0.07, 0); B.box(0.05, hh, 0.04, trim, x, y, 0.11, 0); B.box(w, 0.05, 0.04, trim, x, y + hh * 0.12, 0.11, 0); B.box(w + 0.34, 0.1, 0.24, trim, x, y - hh / 2 - 0.1, 0.12, 0.02);
    for (const s of [-1, 1]) { const op = 0.12 + r() * 0.2; B.at([x + s * (w / 2 + 0.1), y, 0.09], [0, -s * op, 0], 1, () => { B.box(w * 0.52, hh + 0.06, 0.06, shut, s * w * 0.27, 0, 0, 0.01); for (let k = 0; k < 5; k++) B.box(w * 0.4, 0.035, 0.03, stone, s * w * 0.27, -hh * 0.36 + k * hh * 0.18, 0.04, 0); }); }
    if (box) { B.box(w + 0.2, 0.22, 0.26, stone, x, y - hh / 2 - 0.04, 0.26, 0.03); for (let k = 0; k < 7; k++) { const a = x - w / 2 + ((k + 0.5) * (w + 0.1)) / 7; B.ball(0.13, leaf, a, y - hh / 2 + 0.14, 0.28); B.ball(0.075, flower, a + 0.04, y - hh / 2 + 0.24 + 0.05 * (k % 2), 0.37); } } };
  const nU = h.row ? 3 : h.w > 6.3 ? 3 : 2, ups = h.h > 8 ? [3.9, 6.8] : [h.h - 1.6];
  for (const y of ups) for (let k = 0; k < nU; k++) { const x = ((k + 0.5) / nU - 0.5) * h.w * 0.94; if (i === S.SHOP && y < 4.5) continue; win(x, y, 0.78, 1.3, (k + i) % 2 === 0); }
  if (!h.row) {
    const shop = i === S.SHOP; B.box(1.32, 2.42, 0.1, trim, 0, 1.21, 0.04, 0.02); B.box(1.04, 2.22, 0.08, door, 0, 1.11, 0.08, 0.01); B.box(0.8, 0.5, 0.04, glass, 0, 1.75, 0.13, 0); B.ball(0.05, trim, 0.38, 1.05, 0.16); B.box(1.6, 0.14, 0.5, stone, 0, 0.07, 0.24, 0.03);
    if (shop) for (const x of [-1.95, 1.95]) { B.box(1.9, 1.7, 0.1, trim, x, 1.5, 0.04, 0.02); B.box(1.7, 1.5, 0.06, glass, x, 1.5, 0.08, 0); B.box(2.0, 0.12, 0.4, trim, x, 0.62, 0.16, 0.02);
      const pc = ["#f2c23a", "#c9a24a", "#e8b030", "#b98a3a", "#f6d860"]; for (let k = 0; k < 5; k++) { B.cyl(0.14, 0.26, trim, x - 0.7 + k * 0.35, 0.82, 0.24, [0, 0, 0], 14); B.cyl(0.145, 0.12, F(flatPaint(pc[k], 0.4), "c" + k), x - 0.7 + k * 0.35, 0.82, 0.24, [0, 0, 0], 14); } }
    else for (const s of [-1, 1]) win(s * h.w * 0.32, 1.65, 0.76, 1.2, i % 2 === 0);
  }
  // roof: two tiled slopes with a wide eave, gable walls, a Venetian bell chimney
  const rh = 1.7, e = 0.45, an = Math.atan2(rh, h.d / 2), sl = h.d / 2 / Math.cos(an) + e;
  for (const s of [1, -1]) { const bx = new THREE.BoxGeometry(h.w + 0.5, 0.14, sl), p = bx.attributes.position, uv = bx.attributes.uv; for (let q = 0; q < uv.count; q++) uv.setXY(q, p.getX(q) / 2.4, (-s * p.getZ(q)) / 2.4);
    const mid = (sl / 2) * Math.cos(an), dy = (sl / 2) * Math.sin(an); B.put(bx, roof, [0, h.h + rh - dy + 0.07, -h.d / 2 + s * mid], [s * an, 0, 0]); }
  { const tri = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(h.d, 0), new THREE.Vector2(h.d / 2, rh)]), ge = new THREE.ExtrudeGeometry(tri, { depth: h.w - 0.1, bevelEnabled: false }).rotateY(Math.PI / 2); B.put(ge, stone, [-h.w / 2 + 0.05, h.h, 0]); }
  const cx = (r() - 0.5) * h.w * 0.6; B.box(0.5, 1.5, 0.5, trim, cx, h.h + 1.4, -1.9, 0.02); B.cyl(0.3, 0.55, stone, cx, h.h + 2.35, -1.9, [0, 0, 0], 12, 0.52); B.cyl(0.52, 0.1, roof, cx, h.h + 2.66, -1.9, [0, 0, 0], 12);
  g.add(B.done()); for (const m of new Set(inkOutline(g, { width: 0.022, min: 1.8, max: 5 }).map((c) => c.material as THREE.Material))) fade(m, u, "i");
  return { g, u, lit };
};

export const buildHarbor = (set: THREE.Group, M: Mats) => {
  const pav = new THREE.MeshStandardMaterial({ map: paving(), roughness: 0.9 }), tl = tiles(), st = stucco();
  { const ge = new THREE.PlaneGeometry(45 + S.PAVE_X1, 60).rotateX(-Math.PI / 2), uv = ge.attributes.uv, p = ge.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 4, p.getZ(i) / 4); const top = new THREE.Mesh(ge, pav); top.receiveShadow = true; top.position.set((S.PAVE_X1 - 45) / 2, 0, -30); top.userData.noInk = true; set.add(top); }
  const B = new Builder();
  // quay wall with a light coping and iron bollards
  { const r = rnd(5); for (let x = -45; x < 45;) { const w = 0.9 + r() * 0.7; B.box(w - 0.03, 0.26, 0.7, M.trim, x + w / 2, -0.12, -0.3, 0.04); x += w; } B.box(90, 2.4, 0.5, M.stone, 0, -1.4, -0.3, 0);
    for (let k = 0; k < 14; k++) { const x = -41 + k * 6.3; B.cyl(0.13, 0.5, M.iron, x, 0.25, -0.55, [0, 0, 0], 14, 0.1); B.cyl(0.19, 0.1, M.iron, x, 0.52, -0.55, [0, 0, 0], 14); } }
  const houses = S.ALL.map((h, i) => { const q = buildHouse(h, i, st, tl); set.add(q.g); return q; });
  { const t = S.TOWER, brick = paintedStone({ base: "#b98a78", metres: 6, cracks: 10, seed: 8 }); B.box(t.w, t.h, t.w, brick, t.x, t.h / 2, t.z, 0.05); B.box(t.w + 0.7, 0.5, t.w + 0.7, M.trim, t.x, t.h - 4, t.z); B.box(t.w + 0.7, 0.5, t.w + 0.7, M.trim, t.x, t.h, t.z); for (const s of [-1, 1]) B.box(0.9, 2.4, 0.2, M.iron, t.x + s * 0.9, t.h - 2, t.z + t.w / 2 + 0.02, 0); B.cyl(t.w * 0.74, 5, M.dark, t.x, t.h + 2.7, t.z, [0, Math.PI / 4, 0], 4, 0.05); }
  for (const j of S.JETTIES) { const len = j.z1 - j.z0, n = Math.round(len / 0.24); for (let k = 0; k < n; k++) B.box(j.w + 0.06 * ((k * 7) % 3), 0.07, 0.215, M.wood, j.x, j.y - 0.035, j.z0 + ((k + 0.5) * len) / n, 0.01);
    for (const s of [-1, 1]) { B.box(0.14, 0.16, len, M.dark, j.x + s * (j.w / 2 - 0.12), j.y - 0.15, (j.z0 + j.z1) / 2); for (let k = 0; k < 3; k++) B.cyl(0.1, 2.6, M.dark, j.x + s * (j.w / 2 + 0.06), j.y - 1.0, j.z0 + 0.7 + (k * (len - 1)) / 2, [0, 0, 0], 10); } }
  const red = flatPaint("#c8383a", 0.7), wh = flatPaint("#f4ece0", 0.7); for (const [x, z, h] of S.POLES) for (let k = 0; k < 9; k++) B.cyl(0.11, (h + 1.8) / 9, k % 2 ? red : wh, x, -1.8 + ((k + 0.5) * (h + 1.8)) / 9, z, [0, 0, 0], 12, 0.105);
  for (const [x, z] of S.LAMPS) { B.cyl(0.14, 0.4, M.iron, x, 0.2, z, [0, 0, 0], 10, 0.08); B.cyl(0.05, 3.1, M.iron, x, 1.7, z, [0, 0, 0], 10); B.box(0.34, 0.08, 0.34, M.iron, x, 3.22, z); B.box(0.42, 0.1, 0.42, M.iron, x, 3.72, z); B.cyl(0.22, 0.2, M.iron, x, 3.86, z, [0, 0.78, 0], 4, 0.03); for (const a of [-1, 1]) for (const b of [-1, 1]) B.box(0.03, 0.46, 0.03, M.iron, x + a * 0.14, 3.47, z + b * 0.14, 0); }
  for (const [x, z, s, a] of S.CRATES) B.at([x, x === -9.1 ? 0.7 : 0, z], [0, a, 0], 1, () => { B.box(s, s, s, M.crate, 0, s / 2, 0, 0.02); for (const q of [-1, 1]) B.box(s + 0.05, 0.09, s + 0.05, M.wood, 0, s / 2 + q * s * 0.42, 0, 0.01); });
  const hoop = paintedMetal("#5a6472"); for (const [x, z] of S.BARRELS) { B.cyl(0.27, 0.45, M.barrel, x, 0.225, z, [0, 0, 0], 18, 0.33); B.cyl(0.33, 0.45, M.barrel, x, 0.675, z, [0, 0, 0], 18, 0.27); for (const [y, rr] of [[0.12, 0.31], [0.45, 0.338], [0.78, 0.31]]) B.cyl(rr, 0.06, hoop, x, y, z, [0, 0, 0], 18); }
  const clay = flatPaint("#c8683e", 0.8), yellow = flatPaint("#f2e35a", 0.8); for (const [x, z] of S.PLANTERS) { B.cyl(0.24, 0.45, clay, x, 0.225, z, [0, 0, 0], 14, 0.32); for (let k = 0; k < 9; k++) { const a = k * 2.4; B.ball(0.2, M.leaf, x + 0.2 * Math.cos(a), 0.62 + 0.12 * (k % 3), z + 0.2 * Math.sin(a)); if (k % 2) B.ball(0.07, yellow, x + 0.28 * Math.cos(a), 0.85 + 0.06 * (k % 3), z + 0.16 + 0.1 * Math.sin(a)); } }
  const pink = flatPaint("#f2c23a", 0.3); for (const [x, z] of S.POTS) { B.cyl(0.15, 0.3, M.tin, x, 0.15, z, [0, 0, 0], 16); B.cyl(0.14, 0.02, pink, x, 0.305, z, [0, 0, 0], 16); }
  for (const x of [-5.1, 11.2]) { B.box(1.5, 0.08, 0.42, M.wood, x, 0.46, -4.55, 0.02); for (const s of [-1, 1]) B.box(0.08, 0.46, 0.38, M.dark, x + s * 0.6, 0.23, -4.55, 0.01); }
  // ropes, and washing between the houses
  const R = new Ropes(); R.coil([-4.4, 0, -1.2], 0.36, 6, 0.02); R.coil([8.6, 0, -1.0], 0.34, 6, 0.02);
  const lines = new Ropes(), cols = ["#f6f0e2", "#9ab4d4", "#f6f0e2", "#d8a8a0", "#e8d8a0"];
  for (const [a, b, y] of [[-12, -8.2, 4.9], [8.6, 12.0, 4.9], [15.2, 18.6, 4.9], [-18.6, -15.2, 4.9]] as V3[]) { lines.rope([a, y, -4.3], [b, y, -4.3], { sag: 0.22, r: 0.012 });
    for (let k = 0; k < 5; k++) { const x = a + ((k + 0.7) * (b - a)) / 5.4, q = (x - a) / (b - a), hh = 0.6 + 0.2 * (k % 3); B.box(0.46 + 0.08 * (k % 2), hh, 0.02, flatPaint(cols[k], 0.9), x, y - 0.88 * q * (1 - q) - hh / 2, -4.3, 0); } }
  { const h = S.HOUSES[S.SHOP]; B.box(3.8, 1.3, 0.12, M.dark, h.x, 3.25, S.FRONT + 0.12, 0.03); const m = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.12), new THREE.MeshStandardMaterial({ map: signTex("ASSAY", "#2a6a8a"), roughness: 0.6 })); m.position.set(h.x, 3.25, S.FRONT + 0.19); m.userData.noInk = true; set.add(m); }
  const props = B.done(); set.add(props); inkOutline(props, { width: 0.018, min: 1.8, max: 5.5 });
  set.add(R.mesh(ropeMat("#c9a46a")), lines.mesh(ropeMat("#e6dcc8")));
  const lampM = new THREE.MeshStandardMaterial({ color: "#ffe2a0", emissive: new THREE.Color("#ffb850"), emissiveIntensity: 0 }), LB = new Builder(); for (const [x, z] of S.LAMPS) LB.box(0.25, 0.44, 0.25, lampM, x, 3.47, z, 0); set.add(LB.done(false));
  return { houses, lampM };
};
