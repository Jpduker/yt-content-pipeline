// "ఈ ఊరిలో ప్రేమ ఉంటేనే తిట్టగలరు" (In this town, only love lets you scold): the film. Picture and captions; the sound is mixed by finish.py.
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mountVillage } from "./world";
import { drawPeople, handsOf } from "./people";
import { perform, loose } from "./motion";
import { HELD } from "./props";
import { Captions } from "./Captions";
import { qa, glitches } from "./qa";
import type { Part } from "./pro";
import { Pro, type ProFrame } from "./ProStage";
import * as S from "./story";
const Inner: React.FC<{ qa: boolean; look: number; off: Part[] }> = ({ qa: check, look, off }) => {
  const now = useRef<ProFrame>({ hour: "day", t: 0 });
  const F = useCurrentFrame(), t = F / S.FPS, { camera, scene, gl, advance, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const V = useMemo(() => mountVillage(scene, gl), [scene, gl]);
  const [handle] = useState(() => delayRender("skies, clouds and fonts", { timeoutInMilliseconds: 230000 }));
  useEffect(() => { (async () => { try { await V.load(); } catch (e) { console.error(e); } advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); }); })(); }, [V, handle, advance]);
  const c = S.camera(t); cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  useLayoutEffect(() => {
    const list = perform(t, c.pos), b = S.board(t), torch = list.find((w) => w.holdL === "lantern"); if (torch) { const h = handsOf(torch, c.pos).L; b.heldLamp = [h[0], h[1] - 0.22, h[2]]; }
    now.current = { hour: b.hour, t, lamp: b.lamp ?? b.heldLamp, prev: F > 0 && S.takeAt(t) === S.takeAt(t - 1 / S.FPS) ? S.camera(t - 1 / S.FPS) : undefined };
    const e = V.update(b, cam, t), d = drawPeople(list, c.pos, e, V.chars); V.site(); const things = loose(t).map(([n, p, r]) => { const o = HELD[n](); o.position.set(...p); o.rotation.y = r; o.traverse((m) => { m.castShadow = m.receiveShadow = true; }); scene.add(o); return o; }); invalidate();
    if (check) { glitches(scene, V.chars, b.place + (b.bus !== undefined ? " + bus" : "")); V.chars.updateMatrixWorld(true); qa(F, t, cam, scene, V.chars, d.people, d.ground); }
    return () => { d.dispose(); things.forEach((o) => scene.remove(o)); };
  });
  return look === 2 ? <Pro V={V} frame={() => now.current} off={off} check={check} /> : null;
};
export const Film: React.FC<{ qa?: boolean; captions?: boolean; look?: number; off?: Part[] }> = ({ qa: check = false, captions = true, look = 2, off = [] }) => { const { width, height } = useVideoConfig(); return (
  <AbsoluteFill style={{ backgroundColor: "#d8a878" }}>
    <style>{`@font-face{font-family:"TitluCap";src:url(${staticFile("fonts/Ramabhadra-telugu.woff2")})}`}</style>
    <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 40, near: 0.05, far: 1500 }}><Inner qa={check} look={look} off={off} /></ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 82% 72% at 50% 48%, rgba(0,0,0,0) 64%, rgba(30,15,35,0.24) 100%)", pointerEvents: "none" }} />
    {captions ? <Captions /> : null}
  </AbsoluteFill>); };
