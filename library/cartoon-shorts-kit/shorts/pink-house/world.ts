// The moving world: sea, boats with a standing rower's oar, the paint roller, hand props, gulls, light and fog.
import * as THREE from "three";
import { staticFile } from "remotion";
import { Sea } from "../../kit/sea";
import { inkOutline, INK } from "../../kit/ink";
import { Builder } from "../../kit/builder";
import { texBase, texturesReady } from "../../kit/materials";
import { paintedWood, flatPaint } from "../../kit/painted_wood";
import { Ropes, ropeMat, ropeTime } from "../../kit/rope";
import { applySiteLight, type Lamp } from "../../kit/character/paint";
import { mountLights, skyUrls } from "./lights";
import { buildHarbor, MATS } from "./harbor";
import * as S from "./layout";
import { pole } from "./motion";
type V3 = S.V3;
export type Hands = { id: string; act: string; handR: V3; handL: V3; yaw: number };
const V = (p: V3) => new THREE.Vector3(...p);

export const mountWorld = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  texBase(staticFile("tex/")); gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1; gl.localClippingEnabled = true;
  const root = new THREE.Group(), L = mountLights(scene, gl);
  const sea = new Sea(root, [{ ang: 0.35, len: 17, amp: 0.05 }, { ang: -0.5, len: 9.5, amp: 0.035, phase: 1.7 }, { ang: 1.2, len: 5.2, amp: 0.025, phase: 4.1 }, { ang: -1.4, len: 3.1, amp: 0.015, phase: 2.4 }]);
  const set = new THREE.Group(); set.position.y = S.LIFT; root.add(set);
  const M = MATS(), { houses, lampM } = buildHarbor(set, M);

  // ---------- boats (bow towards -z in boat space) ----------
  const mkBoat = (col: string) => {
    const g = new THREE.Group(), half0 = S.BOAT.L / 2, n = 24;
    const half = (u: number) => (S.BOAT.B / 2) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.6)), 0.62), rim = (u: number) => 0.5 + 0.42 * Math.pow(Math.abs(u), 2.4);
    const prof = [[0, -0.22], [0.55, -0.2], [0.86, 0.05], [1, 1]], pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= n; i++) { const u = -1 + (2 * i) / n; for (let s = -3; s <= 3; s++) { const p = prof[Math.abs(s)], y = p[1] === 1 ? rim(u) : p[1] + (rim(u) - 0.5) * 0.8; pos.push(half(u) * p[0] * Math.sign(s), y, u * half0); uv.push((u * half0) / 1.5, s * 0.22); } }
    for (let i = 0; i < n; i++) for (let s = 0; s < 6; s++) { const a = i * 7 + s, b = a + 1, c = a + 7, d = c + 1; idx.push(a, b, c, b, d, c); }
    const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); ge.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); ge.setIndex(idx); ge.computeVertexNormals();
    const hull = paintedWood({ base: col, metres: 1.5, box: false, width: 0.2, seamWidth: 0.014 }), inn = paintedWood({ base: "#d8b078", metres: 1.5, width: 0.2 });
    const inner = ge.clone(), ip = inner.attributes.position; for (let i = 0; i < ip.count; i++) ip.setXYZ(i, ip.getX(i) * 0.93, ip.getY(i) + (ip.getY(i) < 0.3 ? 0.06 : -0.005), ip.getZ(i) * 0.975);
    const rev: number[] = []; for (let i = 0; i < idx.length; i += 3) rev.push(idx[i], idx[i + 2], idx[i + 1]); inner.setIndex(rev); inner.computeVertexNormals();
    for (const [a, m] of [[ge, hull], [inner, inn]] as [THREE.BufferGeometry, THREE.Material][]) { const me = new THREE.Mesh(a, m); me.castShadow = me.receiveShadow = true; g.add(me); }
    const cream = flatPaint("#f4e6c8", 0.7); for (const s of [-1, 1]) { const pts = Array.from({ length: 25 }, (_, i) => { const u = -1 + i / 12; return new THREE.Vector3(s * half(u) * 0.97, rim(u) + 0.01, u * half0); }); const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.045, 8), cream); t.castShadow = true; g.add(t); }
    // the inner hull's full width at height y: every board is cut to it, so nothing pokes through the hull near the bow and the stern (Vivek 2026-12-18, 11 s)
    const inW = (z: number, y: number) => { const u = z / half0; if (Math.abs(u) >= 1) return 0; const r = rim(u), lv = [-0.16, -0.14 + (r - 0.5) * 0.8, 0.11 + (r - 0.5) * 0.8, r - 0.005], wv = [0, 0.55, 0.86, 1];
      if (y <= lv[0]) return 0; let k = 0; while (k < 2 && y > lv[k + 1]) k++; const f = Math.min(1, (y - lv[k]) / Math.max(1e-4, lv[k + 1] - lv[k])); return 2 * half(u) * 0.93 * (wv[k] + (wv[k + 1] - wv[k]) * f) * 0.94; };
    const slab = (w0: number, h: number, len: number, y: number, zc: number) => { const n = Math.max(1, Math.round(len / 0.12)), d = len / n; for (let j = 0; j < n; j++) { const z = zc - len / 2 + (j + 0.5) * d, w = Math.min(w0, inW(z - d / 2, y - h / 2), inW(z + d / 2, y - h / 2)); if (w > 0.12) B.box(w, h, d + 0.002, inn, 0, y, z, 0.004); } };
    const B = new Builder(); for (let i = 0; i < 18; i++) { const z = -2.3 + i * 0.262; slab(1.72 * half(z / half0), 0.04, 0.25, 0.17, z); } slab(1.02, 0.05, 1.5, S.BOAT.deck - 0.025, 1.65); slab(1.1, 0.06, 0.34, 0.36, 0.2); slab(0.8, 0.05, 1.0, 0.5, -1.75);
    B.box(0.12, 0.4, 0.16, M.dark, 0.7, 0.66, 1.02, 0.03); B.box(0.05, 0.2, 0.07, M.dark, 0.76, 0.86, 0.97, 0.01); B.box(0.5, 0.3, 0.4, M.crate, -0.1, 0.35, -0.7, 0.02); g.add(B.done());
    const rr = new Ropes(); rr.coil([0.05, 0.53, -1.7], 0.24, 5, 0.016); inkOutline(g, { width: 0.016, min: 2.2, max: 6 }); g.add(rr.mesh(ropeMat("#c9a46a"))); root.add(g); return g; };
  const boats: Record<string, THREE.Group> = { hero: mkBoat("#2f74b8"), b1: mkBoat("#5c7a4a"), b2: mkBoat("#8a5a3c") };

  // ---------- sticks that run from point to point ----------
  const stick = (r: number, m: THREE.Material, extra?: THREE.Mesh) => { const g = new THREE.Group(), q = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 10).translate(0, 0.5, 0), m); q.castShadow = true; g.add(q); if (extra) { extra.castShadow = true; g.add(extra); } inkOutline(g, { width: 0.012, min: 2, max: 5 }); root.add(g); return g; };
  const span = (g: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3) => { const d = b.clone().sub(a), l = d.length(); g.position.copy(a); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.scale.set(1, l, 1); };
  const oars = Object.fromEntries(["hero", "b1", "b2"].map((k) => [k, stick(0.03, M.wood, new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.22, 0.03).translate(0, 0.89, 0), M.wood))]));
  const rollers = S.HOUSES.map(() => { const p = stick(0.018, flatPaint("#e8dcc4", 0.7)), hd = new THREE.Group(), c = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.42, 14).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: S.PINK, roughness: 0.5 })); hd.add(c); inkOutline(hd, { width: 0.014, min: 2, max: 5 }); root.add(hd); return { p, hd, c }; });

  // ---------- hand props (grip at the origin) ----------
  const prop = (fn: (B: Builder) => void) => { const B = new Builder(); fn(B); const g = B.done(); inkOutline(g, { width: 0.012, min: 2, max: 5 }); root.add(g); return g; };
  const buckets = ["#2f8fe0", "#f6c12e", "#2fa860", "#e8602a", "#8a4ac0", S.PINK].map((c) => prop((B) => { B.cyl(0.11, 0.24, M.tin, 0, -0.26, 0, [0, 0, 0], 16, 0.125); B.cyl(0.127, 0.1, flatPaint(c, 0.4), 0, -0.25, 0, [0, 0, 0], 16); B.put(new THREE.TorusGeometry(0.115, 0.008, 6, 20, Math.PI), M.iron, [0, -0.14, 0]); }));
  const clip = prop((B) => { B.box(0.34, 0.46, 0.025, M.dark, 0, 0.08, 0, 0.01); B.box(0.29, 0.38, 0.01, flatPaint("#fdfaf0", 0.9), 0, 0.06, 0.018, 0); for (let k = 0; k < 5; k++) B.box(0.22, 0.016, 0.006, M.iron, 0, 0.18 - k * 0.055, 0.026, 0); B.box(0.12, 0.05, 0.03, M.iron, 0, 0.3, 0.02, 0.01); });
  const lant = prop((B) => { B.cyl(0.075, 0.03, M.iron, 0, -0.34, 0); B.cyl(0.08, 0.07, M.iron, 0, -0.07, 0, [0, 0, 0], 12, 0.03); for (let k = 0; k < 4; k++) B.cyl(0.006, 0.22, M.iron, 0.065 * Math.cos(k * 1.571), -0.21, 0.065 * Math.sin(k * 1.571), [0, 0, 0], 6); });
  { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 12), new THREE.MeshStandardMaterial({ color: "#ffd27a", emissive: new THREE.Color("#ff9a2a"), emissiveIntensity: 3 })); f.position.y = -0.21; const l = new THREE.PointLight("#ffb050", 9, 9, 1.6); l.position.y = -0.2; lant.add(f, l); }
  const gullM = new THREE.MeshStandardMaterial({ color: "#f6f4f0", side: THREE.DoubleSide, roughness: 1 });
  const gulls = Array.from({ length: 7 }, () => { const g = new THREE.Group(); for (const s of [-1, 1]) { const ge = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0.1), new THREE.Vector3(0, 0, -0.12), new THREE.Vector3(s * 0.6, 0.1, 0.04)]); ge.computeVertexNormals(); g.add(new THREE.Mesh(ge, gullM)); } g.add(new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6).scale(0.8, 0.8, 2.4), gullM)); root.add(g); return g; });
  // the fog has no horizon: a dome in the fog colour, a little deeper overhead, hides the sky while the fog is in
  const domeG = new THREE.SphereGeometry(300, 24, 16), dc: number[] = []; for (let i = 0; i < domeG.attributes.position.count; i++) { const k = 1 - 0.38 * THREE.MathUtils.smoothstep(domeG.attributes.position.getY(i) / 300, 0.12, 0.8); dc.push(k, k, k + 0.06 * (1 - k)); }
  domeG.setAttribute("color", new THREE.Float32BufferAttribute(dc, 3)); const dome = new THREE.Mesh(domeG, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false })); dome.renderOrder = -8; dome.frustumCulled = false; root.add(dome);
  scene.add(root); const chars = new THREE.Group(); chars.scale.setScalar(S.D_SCALE); chars.position.y = S.LIFT; root.add(chars);

  return { L, chars, load: async () => { await L.load(skyUrls(staticFile)); await texturesReady(); },
    /** boats first (people stand on them). Returns where every boat's own point lands in SET space (quay top = 0) */
    boats: (t: number) => { const out: Record<string, (p: V3) => V3> = {};
      for (const b of S.boats(t)) { const g = boats[b.id], f = sea.floatHull(b.p[0], b.p[1], b.yaw + Math.PI / 2, S.BOAT.L, S.BOAT.B, t + 3); g.visible = b.show; g.position.set(b.p[0], f.y - 0.02, b.p[1]); g.rotation.set(0.6 * f.rz, b.yaw, 0.6 * f.rx, "YXZ"); g.updateMatrixWorld(true);
        out[b.id] = (p) => { const v = V(p).applyMatrix4(g.matrixWorld); return [v.x, v.y - S.LIFT, v.z]; };
        const o = S.oar(b.row, b.row === 0), og = oars[b.id]; og.visible = b.show && !!b.man; span(og, V(o.grip).applyMatrix4(g.matrixWorld), V(o.blade).applyMatrix4(g.matrixWorld)); }
      return out; },
    update: (t: number, cam: THREE.PerspectiveCamera, people: Hands[]) => {
      const l = S.light(t), e = L.blend(l.a, l.b, l.k), fg = S.fog(t), F = scene.fog as THREE.Fog; scene.userData.camera = cam; L.light.fit(cam, 46, 14);
      if (fg > 0) { F.near = F.near * (1 - fg) + 2 * fg; F.far = Math.exp(Math.log(F.far) * (1 - fg) + Math.log(44) * fg); e.sea.fogD = [F.near, F.far]; e.sea.fog = `#${F.color.getHexString()}`; e.sea.stroke *= 1 - 0.6 * fg; }
      dome.visible = fg > 0.01; dome.position.copy(cam.position); (dome.material as THREE.MeshBasicMaterial).color.copy(F.color); (dome.material as THREE.MeshBasicMaterial).opacity = Math.min(1, fg * 1.15);
      const amt = (m: S.Mood) => (l.a === m ? 1 - l.k : 0) + (l.b === m ? l.k : 0), night = Math.min(1, amt("fog") + 0.45 * amt("dusk")); lampM.emissiveIntensity = 2.6 * night; INK.color.set("#1d1420").lerp(new THREE.Color("#141c40"), night);
      houses.forEach(({ u, lit }, i) => { u.uPaint.value = S.paint(i, t); (u.uCol.value as THREE.Color).set(S.color(i, t)); u.uGone.value = S.gone(i, t); u.uKeep.value = i === S.HERO ? 0.45 * S.glow(t) : 0; lit.emissiveIntensity = 1.6 * night; });
      sea.foam = S.boats(t).filter((b) => b.show).map((b) => { const d = [-Math.sin(b.yaw), -Math.cos(b.yaw)], k = S.BOAT.L * 0.46; return { a: [b.p[0] - d[0] * k, b.p[1] - d[1] * k] as [number, number], b: [b.p[0] + d[0] * k, b.p[1] + d[1] * k] as [number, number], r: 0.5 }; });
      sea.foam.push({ a: [-45, -0.1], b: [45, -0.1], r: 0.25 }); sea.update(t + 3, cam, { ...e.sea, sun: e.sun, sunCol: e.sunCol }); ropeTime.value = t;
      rollers.forEach((r, i) => { const q = pole(i, t); r.p.visible = r.hd.visible = !!q; if (!q) return; (r.c.material as THREE.MeshStandardMaterial).color.set(S.color(i, t)); r.hd.position.set(q.head[0], q.head[1] + S.LIFT, q.head[2] + 0.04);
        span(r.p, V([q.end[0], q.end[1] + S.LIFT, q.end[2]]), r.hd.position); });
      for (const g of [...buckets, clip, lant]) g.visible = false; let nb = 0;
      const put = (g: THREE.Object3D, p: V3, dy = 0) => { g.visible = true; g.position.set(p[0], p[1] + S.LIFT + dy, p[2]); };
      for (const w of people) { if (w.act === "queue" && nb < buckets.length) { const b = buckets[nb++]; put(b, w.handR); b.rotation.set(0.1 * Math.sin(t * 3 + nb), w.yaw, 0); }
        if (w.act === "clip") { put(clip, w.handL); clip.rotation.set(-0.35, w.yaw + 0.1, 0); } if (w.act === "lantern") { put(lant, w.handR, -0.03); lant.rotation.z = 0.25 * Math.sin(t * 5 - 0.8); } }
      gulls.forEach((g, i) => { g.visible = fg < 0.2; const a = t * (0.22 + 0.03 * i) + i * 1.3, r = 9 + 2.5 * i; g.position.set(-4 + i * 2 + r * Math.cos(a), 11.5 + 1.1 * i + Math.sin(t + i), -6 + r * 0.8 * Math.sin(a)); g.rotation.y = -a; const fl = 0.5 * Math.sin(t * 9 + i * 2) * Math.max(0, Math.sin(t * 0.9 + i)); g.children[0].rotation.z = -fl; g.children[1].rotation.z = fl; });
      const lamps: Lamp[] = lant.visible ? [{ pos: [lant.position.x / S.D_SCALE, (lant.position.y - S.LIFT - 0.2) / S.D_SCALE, lant.position.z / S.D_SCALE], color: "#ffb050", strength: 1.1, reach: 5 / S.D_SCALE }] : [];
      return { ...e, site: () => applySiteLight(chars, { color: e.character.color, ambient: e.character.ambient, lamps }) };
    } };
};
