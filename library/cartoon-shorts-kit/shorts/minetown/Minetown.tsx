// How Mine Salting Worked, in the world of the harbour films (cartoon-shorts-kit, WinkLore, MIT). Silent picture: voice, music, sound
// and captions are added afterwards, the same way as the harbour films. cast "kit" = harbour-style people, "bti" = the Amber Noir cast.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { talk } from "../../kit/character/motion";
import { solvePose } from "../../kit/character/skeleton";
import { mountWorld } from "./world";
import { perform, pose, PT, type Perf } from "./motion";
import { KIT, BTI_CAST } from "./cast";
import { qa } from "./qa";
import * as S from "./story";
import WORDS from "./words.json";
type V3 = S.V3;
const W30 = (WORDS as { w: string; s: number; e: number }[]).map((w) => ({ t: w.w, f0: Math.round(w.s * 30), f1: Math.max(Math.round(w.s * 30) + 2, Math.round(w.e * 30)) }));
const rot = (v: V3, a: number): V3 => [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)];

export type MineProps = { cast?: "kit" | "bti"; qa?: boolean };
const Inner: React.FC<MineProps> = ({ cast, qa: check }) => {
  const F = useCurrentFrame(), t = F / S.FPS, { camera, scene, gl, advance, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const Wd = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  const [handle] = useState(() => delayRender("skies and textures"));
  useEffect(() => { (async () => { try { await Wd.load(); } catch (e) { console.error(e); } advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); }); })(); }, [Wd, handle, advance]);
  const CAST = cast === "bti" ? BTI_CAST : KIT;
  // the boats first: people on the white boat ride it; the boatman's hands hold the oar
  const at = Wd.boats(t), wb = S.boats(t)[0], o = S.oar(wb.row, wb.row === 0);
  const W0: Record<string, V3> = { ...PT, oarR: at.white(o.grip), oarL: at.white([o.grip[0] - 0.05, o.grip[1] - 0.22, o.grip[2] + 0.1]), row: [wb.row, 0, 0] };
  const onBoat = (w: Perf): Perf => { if (!w.on) return w; const y = wb.yaw, f = at.white([w.p[0], S.BOAT.deck - (Math.abs(w.p[2]) < 1.3 ? 0.23 : 0), w.p[2]]);
    return { ...w, p: f, yaw: w.yaw + y, hip: rot(w.hip, y), fR: { ...w.fR, p: rot(w.fR.p, y), hd: w.fR.hd + y }, fL: { ...w.fL, p: rot(w.fL.p, y), hd: w.fL.hd + y } }; };
  const u = S.subAt(t); let c = S.camera(t);
  if (u) { const who = u.on ? perform(t, c.pos, W0).map(onBoat).find((w) => w.id === u.on) : undefined; c = S.subCamera(u, t, who) ?? c; }
  cam.position.set(c.pos[0], c.pos[1] + S.LIFT, c.pos[2]); cam.up.set(0, 1, 0); cam.lookAt(c.look[0], c.look[1] + S.LIFT, c.look[2]); cam.fov = c.fov; cam.near = 0.05; cam.far = 2500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const cp: V3 = [c.pos[0] / S.D_SCALE, c.pos[1] / S.D_SCALE, c.pos[2] / S.D_SCALE];
  const seen = perform(t, c.pos, W0).map(onBoat).filter((w) => Math.hypot(w.p[0] - c.pos[0], w.p[2] - c.pos[2]) < 60).map((w) => {
    const sty = CAST[w.id], m = w.talk && t >= w.talk[0] - 0.05 && t < w.talk[1] + 0.05 ? talk(F, W30) : null, P = pose(w, t, sty.width ?? 1, m && m.talking ? m.mouth : undefined);
    const J = solvePose(P, new THREE.Vector3(cp[0] - P.hips[0], cp[1] - P.hips[1] - 1.5, cp[2] - P.hips[2]).normalize()), m2 = (v: THREE.Vector3): V3 => [v.x * S.D_SCALE, v.y * S.D_SCALE, v.z * S.D_SCALE];
    return { w, P, J, sty, ground: w.p[1] / S.D_SCALE, out: { id: w.id, yaw: w.yaw, head: m2(J.head), handR: m2(J.handR), handL: m2(J.handL), holdR: w.holdR, holdL: w.holdL } };
  });
  const e = Wd.update(t, cam, seen.map((s) => s.out));
  useLayoutEffect(() => {
    const gs = seen.map((s) => { const env: Env = { cam: cp, light: e.character.key.dir as V3, ground: s.ground, shadow: e.character.shadow, shadowStrength: e.character.shadowStrength, shadowLength: e.character.shadowLength }; return buildCharacter(s.P, s.sty, env); });
    gs.forEach((g) => Wd.chars.add(g)); e.site(); invalidate();
    if (check) { Wd.chars.updateMatrixWorld(true); qa(F, t, cam, scene, Wd.chars, seen.map((s) => ({ id: s.w.id, pose: s.P, J: s.J, headHands: [...s.w.R, ...s.w.L].some(([k, h]) => k > 0.3 && h[0] === "h") })), Object.fromEntries(seen.map((s) => [s.w.id, s.ground]))); }
    return () => gs.forEach((g) => { Wd.chars.remove(g); disposeCharacter(g); });
  });
  return null;
};
export const Minetown: React.FC<MineProps> = ({ cast = "kit", qa: check = false }) => (
  <AbsoluteFill style={{ backgroundColor: "#b9c5d0" }}>
    <ThreeCanvas width={S.WIDTH} height={S.HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 45, near: 0.05, far: 2500 }}><Inner cast={cast} qa={check} /></ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0,0,0,0) 62%, rgba(30,15,35,0.28) 100%)", pointerEvents: "none" }} />
  </AbsoluteFill>
);
