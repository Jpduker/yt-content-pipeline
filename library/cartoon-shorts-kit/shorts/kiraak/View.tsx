// Draws a New Year film: the places (places.ts), the people of its plan and the captions, through the channel's standard drawing (look 2, tittu/pro.ts).
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mountKiraak } from "./places";
import { drawPeople } from "../tittu/people";
import { HELD } from "../tittu/props";
import { Captions } from "../tittu/Captions";
import { qa, glitches } from "../tittu/qa";
import type { Part } from "../tittu/pro";
import { Pro, type ProFrame } from "../tittu/ProStage";
import { Names } from "./Names";
import type { Film } from "./film";
const Inner: React.FC<{ film: Film; qa: boolean; look: number; off: Part[] }> = ({ film: S, qa: check, look, off }) => {
  const now = useRef<ProFrame>({ hour: "nye", t: 0 }), F = useCurrentFrame(), t = F / S.FPS, { camera, scene, gl, advance, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const V = useMemo(() => mountKiraak(scene, gl, S.id, off), [scene, gl, S.id]), [handle] = useState(() => delayRender("skies, clouds and fonts", { timeoutInMilliseconds: 230000 }));
  useEffect(() => { (async () => { try { await V.load(); V.ready(); } catch (e) { console.error(e); } advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); }); })(); }, [V, handle, advance]);
  const c = S.camera(t); cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); if (c.roll) cam.rotateZ((c.roll * Math.PI) / 180); cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  useLayoutEffect(() => {
    const list = S.perform(t, c.pos), b = S.board(t); now.current = { hour: b.hour, t, lamp: b.lamp, prev: F > 0 && S.takeAt(t) === S.takeAt(t - 1 / S.FPS) ? S.camera(t - 1 / S.FPS) : undefined };
    const e = V.update(b, cam, t, list), ov = V.over(), d = drawPeople(list, c.pos, e, V.chars); V.site(); now.current.fx = ov.fx; if (ov.lamp) { now.current.lamp = ov.lamp; now.current.lampK = ov.k; } const things = S.loose(t).map(([n, p, r]) => { const o = HELD[n](); o.position.set(...p); o.rotation.y = r; o.traverse((m) => { m.castShadow = m.receiveShadow = true; }); scene.add(o); return o; }); invalidate();
    if (check) { glitches(scene, V.chars, b.site + (b.cal ? " + calendar" : "") + (b.dark ? " dark" : "")); V.chars.updateMatrixWorld(true); qa(F, t, cam, scene, V.chars, d.people, d.ground); }
    return () => { d.dispose(); things.forEach((o) => scene.remove(o)); };
  });
  return look === 2 ? <Pro V={V} frame={() => now.current} off={off} check={check} /> : null;
};
export const View: React.FC<{ film: Film; qa?: boolean; captions?: boolean; look?: number; off?: Part[] }> = ({ film, qa: check = false, captions = true, look = 2, off = [] }) => { const { width, height } = useVideoConfig(); return (
  <AbsoluteFill style={{ backgroundColor: "#141a44" }}>
    <style>{`@font-face{font-family:"TitluCap";src:url(${staticFile("fonts/Ramabhadra-telugu.woff2")})}`}</style>
    <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 40, near: 0.05, far: 1500 }}><Inner film={film} qa={check} look={look} off={off} /></ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 82% 72% at 50% 48%, rgba(0,0,0,0) 64%, rgba(20,12,45,0.24) 100%)", pointerEvents: "none" }} />
    {captions ? <Names film={film} /> : null}
    {captions ? <Captions script={film} /> : null}
  </AbsoluteFill>); };
