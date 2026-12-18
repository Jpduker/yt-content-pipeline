// How Mine Salting Worked · Between the Ifs in the cartoon-shorts-kit look (Amber Noir cast). Silent picture: voice, music, sound and captions are added afterwards.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env, type Style3 } from "../../kit/character/build";
import { talk } from "../../kit/character/motion";
import { solvePose } from "../../kit/character/skeleton";
import { BTI, heroFor } from "../bti/cast";
import { mountWorld } from "./world";
import { perform, pose, PT, seatAt } from "./motion";
import * as S from "./story";
import WORDS from "./words.json";
type V3 = S.V3;
export const CAST: Record<string, Style3> = {
  miner: heroFor({ legs: "#3a5a8a", shoes: "#6a4026", watch: "#2a2430", hat: { t: "cowboy", color: "#8a5a32", band: "#4a2e1a" } }),
  boone: BTI.boone, whit: BTI.whit, prof: BTI.prof, clem: BTI.clem, otto: BTI.otto,
};
const W30 = (WORDS as { w: string; s: number; e: number }[]).map((w) => ({ t: w.w, f0: Math.round(w.s * 30), f1: Math.max(Math.round(w.s * 30) + 2, Math.round(w.e * 30)) }));
const Inner: React.FC = () => {
  const F = useCurrentFrame(), t = F / S.FPS, { camera, scene, gl, advance, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const Wd = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  const [handle] = useState(() => delayRender("skies and textures"));
  useEffect(() => { (async () => { try { await Wd.load(); } catch (e) { console.error(e); } advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); }); })(); }, [Wd, handle, advance]);
  const car = S.car(t), wheel = (k: number): V3 => { const s = seatAt([-0.32 + k * 0.14, 0.45], t); return [s.p[0], 1.03, s.p[2]]; };
  const W0: Record<string, V3> = { ...PT, wheelR: wheel(1), wheelL: wheel(-1) }; void car;
  const u = S.subAt(t); let c = S.camera(t);
  if (u) { const who = u.on ? perform(t, c.pos, W0).find((w) => w.id === u.on) : undefined; c = S.subCamera(u, t, who) ?? c; }
  cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.fov = c.fov; cam.near = 0.03; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const cp: V3 = [c.pos[0] / S.D_SCALE, c.pos[1] / S.D_SCALE, c.pos[2] / S.D_SCALE];
  const seen = perform(t, c.pos, W0).filter((w) => Math.hypot(w.p[0] - c.pos[0], w.p[2] - c.pos[2]) < 40).map((w) => {
    const sty = CAST[w.id], m = w.talk && t >= w.talk[0] - 0.05 && t < w.talk[1] + 0.05 ? talk(F, W30) : null, P = pose(w, t, sty.width ?? 1, m && m.talking ? m.mouth : undefined);
    const J = solvePose(P, new THREE.Vector3(cp[0] - P.hips[0], cp[1] - P.hips[1] - 1.5, cp[2] - P.hips[2]).normalize()), m2 = (v: THREE.Vector3): V3 => [v.x * S.D_SCALE, v.y * S.D_SCALE, v.z * S.D_SCALE];
    return { w, P, sty, ground: w.p[1] / S.D_SCALE, out: { id: w.id, yaw: w.yaw, handR: m2(J.handR), handL: m2(J.handL), holdR: w.holdR, holdL: w.holdL } };
  });
  const e = Wd.update(t, cam, seen.map((s) => s.out));
  useLayoutEffect(() => {
    const gs = seen.map((s) => { const env: Env = { cam: cp, light: e.character.key.dir as V3, ground: s.ground, shadow: e.character.shadow, shadowStrength: e.character.shadowStrength, shadowLength: e.character.shadowLength }; return buildCharacter(s.P, s.sty, env); });
    gs.forEach((g) => Wd.chars.add(g)); e.site(); invalidate();
    return () => gs.forEach((g) => { Wd.chars.remove(g); disposeCharacter(g); });
  });
  return null;
};
export const Mine: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#24160e" }}>
    <ThreeCanvas width={S.WIDTH} height={S.HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 40, near: 0.03, far: 1500 }}><Inner /></ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0,0,0,0) 60%, rgba(25,12,6,0.32) 100%)", pointerEvents: "none" }} />
  </AbsoluteFill>
);
