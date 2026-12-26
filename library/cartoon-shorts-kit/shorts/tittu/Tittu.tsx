// "ఈ ఊరిలో ప్రేమ ఉంటేనే తిట్టగలరు": the DESIGN BOARDS (cast, clothes, places, light), one board per frame. The film will be animated in this same world.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { drawPeople } from "./people";
import { mountVillage } from "./world";
import { BOARDS as DESIGN } from "./boards";
import { ART } from "./identity";
import { qa } from "./qa";
import type { Part } from "./pro";
import { Pro } from "./ProStage";
const Inner: React.FC<{ qa?: boolean; look?: number; off?: Part[]; set?: string }> = ({ qa: check, look = 2, off = [], set }) => {
  const BOARDS = set === "art" ? ART : DESIGN;
  const F = useCurrentFrame(), b = BOARDS[Math.min(F, BOARDS.length - 1)], { camera, scene, gl, advance, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const V = useMemo(() => mountVillage(scene, gl), [scene, gl]);
  const [handle] = useState(() => delayRender("skies and fonts", { timeoutInMilliseconds: 230000 }));
  useEffect(() => { (async () => { try { await V.load(); } catch (e) { console.error(e); } advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); }); })(); }, [V, handle, advance]);
  cam.position.set(...b.cam.pos); cam.up.set(0, 1, 0); cam.lookAt(...b.cam.look); cam.fov = b.cam.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  useLayoutEffect(() => {
    const e = V.update(b, cam), d = drawPeople(b.people, b.cam.pos, e, V.chars); V.site(); if (b.studio) { const c = new THREE.Color(b.studio), own = new Set<THREE.Object3D>(); V.chars.traverse((o) => { own.add(o); });
      scene.onBeforeRender = () => { scene.background = c; const f = scene.fog as THREE.Fog | null; if (f) { f.near = 1e5; f.far = 2e5; } scene.traverse((o) => { const m = o as THREE.Mesh & THREE.Sprite & THREE.Line; if ((m.isMesh || m.isSprite || m.isLine) && !own.has(o)) o.visible = false; }); }; } invalidate();
    if (check) { V.chars.updateMatrixWorld(true); qa(F, F, cam, scene, V.chars, d.people, d.ground); }
    return d.dispose;
  });
  return look === 2 && !b.studio ? <Pro V={V} frame={() => ({ hour: b.hour, t: 0, lamp: b.lamp ?? b.heldLamp })} off={off} check={check} /> : null;
};
export const Tittu: React.FC<{ qa?: boolean; look?: number; off?: Part[]; set?: string }> = ({ qa: check = false, look = 2, off = [], set }) => { const { width, height } = useVideoConfig(); return (
  <AbsoluteFill style={{ backgroundColor: "#d8a878" }}>
    <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 40, near: 0.05, far: 1500 }}><Inner qa={check} look={look} off={off} set={set} /></ThreeCanvas>
    {set !== "art" && <AbsoluteFill style={{ background: "radial-gradient(ellipse 82% 72% at 50% 48%, rgba(0,0,0,0) 64%, rgba(30,15,35,0.24) 100%)", pointerEvents: "none" }} />}
  </AbsoluteFill>); };
