// How Mine Salting Worked, recreated shot by shot from the reference (cartoon-shorts-kit, WinkLore, MIT). Silent picture: voice, music,
// sound and captions are added afterwards. cast "kit" = white-headed stickmen dressed as the reference, "bti" = the Amber Noir cast in the same clothes.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { talk } from "../../kit/character/motion";
import { solvePose } from "../../kit/character/skeleton";
import { mountWorld } from "./world";
import { perform, pose, PT, seatAt } from "./motion";
import { KIT, BTI_CAST } from "./cast";
import { qa } from "./qa";
import * as S from "./story";
import WORDS from "./words.json";
type V3 = S.V3;
const W30 = (WORDS as { w: string; s: number; e: number }[]).map((w) => ({ t: w.w, f0: Math.round(w.s * 30), f1: Math.max(Math.round(w.s * 30) + 2, Math.round(w.e * 30)) }));
export type SaltProps = { cast?: "kit" | "bti"; qa?: boolean };
const Inner: React.FC<SaltProps> = ({ cast, qa: check }) => {
  const F = useCurrentFrame(), t = F / S.FPS, { camera, scene, gl, advance, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const Wd = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  const [handle] = useState(() => delayRender("skies and textures"));
  useEffect(() => { (async () => { try { await Wd.load(); } catch (e) { console.error(e); } advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); }); })(); }, [Wd, handle, advance]);
  const CAST = cast === "bti" ? BTI_CAST : KIT;
  const wheel = (k: number): V3 => { const s = seatAt([-0.34 + k * 0.14, 0.42], t); return [s.p[0], 1.03, s.p[2]]; };
  const W0: Record<string, V3> = { ...PT, wheelR: wheel(1), wheelL: wheel(-1) };
  const u = S.subAt(t); let c = S.camera(t);
  if (u) { const who = u.on ? perform(t, c.pos, W0).find((w) => w.id === u.on) : undefined; c = S.subCamera(u, t, who) ?? c; }
  cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.fov = c.fov; cam.near = 0.03; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const cp: V3 = [c.pos[0] / S.D_SCALE, c.pos[1] / S.D_SCALE, c.pos[2] / S.D_SCALE];
  const seen = perform(t, c.pos, W0).filter((w) => Math.hypot(w.p[0] - c.pos[0], w.p[2] - c.pos[2]) < 40).map((w) => {
    const sty = CAST[w.id], m = w.talk && t >= w.talk[0] - 0.05 && t < w.talk[1] + 0.05 ? talk(F, W30) : null, P = pose(w, t, sty.width ?? 1, m && m.talking ? m.mouth : undefined);
    const J = solvePose(P, new THREE.Vector3(cp[0] - P.hips[0], cp[1] - P.hips[1] - 1.5, cp[2] - P.hips[2]).normalize()), m2 = (v: THREE.Vector3): V3 => [v.x * S.D_SCALE, v.y * S.D_SCALE, v.z * S.D_SCALE];
    return { w, P, J, sty, ground: w.p[1] / S.D_SCALE, out: { id: w.id, yaw: w.yaw, head: m2(J.head), chest: m2(J.spine(0.62).p), handR: m2(J.handR), handL: m2(J.handL), holdR: w.holdR, holdL: w.holdL, coat: w.coat } };
  });
  if (check) console.error("QA HEADS " + seen.map((s) => s.w.id + ":" + s.out.head.map((v) => v.toFixed(2)).join(",")).join(" "));
  const e = Wd.update(t, cam, seen.map((s) => s.out));
  useLayoutEffect(() => {
    const gs = seen.map((s) => { const env: Env = { cam: cp, light: e.character.key.dir as V3, ground: s.ground, shadow: e.character.shadow, shadowStrength: e.character.shadowStrength, shadowLength: e.character.shadowLength }; return buildCharacter(s.P, s.sty, env); });
    gs.forEach((g) => Wd.chars.add(g)); e.site(); invalidate();
    if (check) { Wd.chars.updateMatrixWorld(true); qa(F, t, cam, scene, Wd.chars, seen.map((s) => ({ id: s.w.id, pose: s.P, J: s.J, headHands: [...s.w.R, ...s.w.L].some(([k, h]) => k > 0.3 && h[0] === "h") })), Object.fromEntries(seen.map((s) => [s.w.id, s.ground]))); }
    return () => gs.forEach((g) => { Wd.chars.remove(g); disposeCharacter(g); });
  });
  return null;
};
/** "10 FT" scribbled in chalk-white with an arrow, bottom left, as the reference does on its last shot */
const TenFeet: React.FC = () => { const F = useCurrentFrame(), t = F / S.FPS, k = S.c01((t - 74.0) / 0.35); if (k <= 0) return null;
  return (<svg width={S.WIDTH} height={S.HEIGHT} style={{ position: "absolute", left: 0, top: 0 }}>
    <g opacity={k} transform={`translate(110 ${S.HEIGHT - 300}) rotate(-6)`} fill="none" stroke="#fbf6ea" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round">
      <path d="M0 0 L24 -10 L24 120" /><path d="M70 -14 C 40 -14 34 120 72 118 C 110 116 104 -16 70 -14" /><path d="M160 -20 L210 -24 M164 -22 L166 118 M164 50 L200 48" /><path d="M240 -26 L300 -30 M270 -28 L272 116" />
      <path d="M340 140 L340 -60 M316 -30 L340 -62 L364 -30" /><path d="M-10 150 L360 150" strokeWidth={6} />
    </g></svg>); };
export const Salting: React.FC<SaltProps> = ({ cast = "kit", qa: check = false }) => (
  <AbsoluteFill style={{ backgroundColor: "#3a2416" }}>
    <ThreeCanvas width={S.WIDTH} height={S.HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 40, near: 0.03, far: 1500 }}><Inner cast={cast} qa={check} /></ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 82% 72% at 50% 48%, rgba(0,0,0,0) 64%, rgba(40,20,8,0.22) 100%)", pointerEvents: "none" }} />
    <TenFeet />
  </AbsoluteFill>
);
