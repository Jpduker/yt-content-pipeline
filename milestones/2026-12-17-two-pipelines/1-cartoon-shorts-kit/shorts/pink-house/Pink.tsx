// The Ugliest House in the Harbor, made with cartoon-shorts-kit (WinkLore, MIT). Times, places and cameras come from story.ts.
// Captions and sound are added afterwards, the same way for all three versions.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { talk } from "../../kit/character/motion";
import { solvePose } from "../../kit/character/skeleton";
import { mountWorld } from "./world";
import { pose } from "./acting";
import { CAST } from "./cast";
import * as S from "./layout";
type V3 = S.V3;
const SHOUT = ([["My", 9.07, 9.33], ["eyes", 9.35, 9.78], ["Paint", 9.8, 10.04], ["it", 10.05, 10.16], ["back", 10.17, 10.6]] as [string, number, number][]).map(([t, a, b]) => ({ t, f0: Math.round(a * 30), f1: Math.round(b * 30) }));
const mixV = (a: V3, b: V3, k: number): V3 => [S.lerp(a[0], b[0], k), S.lerp(a[1], b[1], k), S.lerp(a[2], b[2], k)];

const Inner: React.FC = () => {
  const F = useCurrentFrame(), t = F / S.FPS, { camera, scene, gl, advance, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  const [handle] = useState(() => delayRender("skies and textures"));
  useEffect(() => { (async () => { try { await W.load(); } catch (e) { console.error(e); } advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); }); })(); }, [W, handle, advance]);
  const at = W.boats(t), c = S.camera(t, "glide");
  cam.position.set(c.pos[0], c.pos[1] + S.LIFT, c.pos[2]); cam.up.set(0, 1, 0); cam.lookAt(c.look[0], c.look[1] + S.LIFT, c.look[2]); cam.fov = c.fov; cam.near = 0.08; cam.far = 2500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const cp: V3 = [c.pos[0] / S.D_SCALE, c.pos[1] / S.D_SCALE, c.pos[2] / S.D_SCALE], bs = S.boats(t);
  const seen = S.people(t).map((w) => {
    let o: V3 = w.p; const hold: { R?: V3; L?: V3 } = {};
    if (w.on) { const b = bs.find((q) => q.id === w.on)!, f = at[w.on], oar = S.oar(b.row, b.row === 0); o = f([S.BOAT.stand[0], S.BOAT.deck, S.BOAT.stand[1]]);
      const along = (k: number) => f(mixV(oar.grip, oar.blade, k));
      if (w.act === "row") { hold.L = along(0.02); hold.R = along(0.13); } else if (w.act === "lost" || w.act === "spot") hold.L = along(0.02); }
    if (w.act === "roll" && w.target) { const r = w.target as V3, a: V3 = [o[0] + 0.02, o[1] + 0.9, o[2] - 0.38], d = Math.hypot(r[0] - a[0], r[1] - a[1], r[2] - a[2]); hold.R = a; hold.L = mixV(a, r, 0.36 / d); }
    const m = w.talk ? talk(F, SHOUT) : null, P = pose(w, t, hold, o, m && m.talking ? m.mouth : undefined);
    const J = solvePose(P, new THREE.Vector3(cp[0] - P.hips[0], cp[1] - P.hips[1] - 1.5, cp[2] - P.hips[2]).normalize()), m2 = (v: THREE.Vector3): V3 => [v.x * S.D_SCALE, v.y * S.D_SCALE, v.z * S.D_SCALE];
    return { w, P, ground: o[1] / S.D_SCALE, out: { id: w.id, act: w.act, yaw: w.yaw, handR: m2(J.handR), handL: m2(J.handL) } };
  });
  const e = W.update(t, cam, seen.map((s) => s.out));
  useLayoutEffect(() => {
    const gs = seen.map((s) => { const env: Env = { cam: cp, light: e.character.key.dir as V3, ground: s.ground, shadow: e.character.shadow, shadowStrength: e.character.shadowStrength, shadowLength: e.character.shadowLength }; return buildCharacter(s.P, CAST[s.w.id] ?? CAST.folk1, env); });
    gs.forEach((g) => W.chars.add(g)); e.site(); invalidate();
    return () => gs.forEach((g) => { W.chars.remove(g); disposeCharacter(g); });
  });
  return null;
};
export const Pink: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#b9c5d0" }}>
    <ThreeCanvas width={S.WIDTH} height={S.HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 45, near: 0.08, far: 2500 }}><Inner /></ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0,0,0,0) 62%, rgba(30,15,35,0.28) 100%)", pointerEvents: "none" }} />
  </AbsoluteFill>
);
