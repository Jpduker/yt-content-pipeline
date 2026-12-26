// A small name tag that points at a head: the name big, below it who that is or the town. One tag at a time, a second and a half, never over a face or a caption.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { CAST } from "../tittu/cast";
import { poseOf, D_SCALE, type V3 } from "../tittu/pose";
import { solvePose } from "../../kit/character/skeleton";
import { role } from "./wardrobe";
import { c01, type Film } from "./film";
export const Names: React.FC<{ film: Film }> = ({ film: S }) => {
  const t = useCurrentFrame() / S.FPS, { width, height } = useVideoConfig(), cam = useMemo(() => new THREE.PerspectiveCamera(), []);
  const i = S.shotAt(t), n = S.SHOTS[i].n, tag = S.names.find((q) => q[0] === n); if (!tag) return null;
  const a = S.SHOTS[i].a + 0.25, b = Math.min(a + 2.1, (S.SHOTS[i + 1]?.a ?? S.T) - 0.05); if (t < a || t > b) return null;
  const c = S.camera(t), w = S.perform(t, c.pos).find((q) => q.id === tag[1]); if (!w) return null;
  cam.fov = c.fov; cam.aspect = width / height; cam.near = 0.1; cam.position.set(...c.pos); cam.lookAt(...c.look); if (c.roll) cam.rotateZ((c.roll * Math.PI) / 180); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const P = CAST[role(S.id, w.id)], size = P.sty.size ?? 1, ps = poseOf(w, c.pos, P.sty.width ?? 1, size), J = solvePose(ps, new THREE.Vector3(0, 0, 1)), y0 = (w.y ?? 0) / D_SCALE;
  const top = 0.52 + (P.wear.turban || P.wear.bun || P.wear.cap ? 0.2 : 0.06), at = (dy: number): V3 => [(ps.hips[0] + (J.head.x - ps.hips[0]) * size) * D_SCALE, (y0 + (J.head.y + dy - y0) * size) * D_SCALE, (ps.hips[2] + (J.head.z - ps.hips[2]) * size) * D_SCALE];
  const p = new THREE.Vector3(...at(top)).project(cam), x = (p.x * 0.5 + 0.5) * width, y = (0.5 - p.y * 0.5) * height, half = 215, X = Math.max(half + 30, Math.min(width - half - 30, x)), Y = Math.max(height * 0.16, y - 16);
  const k = c01((t - a) / 0.22), o = c01((b - t) / 0.16), pop = 1 + 0.14 * Math.sin(k * Math.PI);
  return (<AbsoluteFill style={{ pointerEvents: "none" }}><div style={{ position: "absolute", left: X, top: Y, transform: `translate(-50%,-100%) scale(${(0.6 + 0.4 * k) * pop})`, transformOrigin: `${50 + ((x - X) / (2 * half)) * 100}% 100%`, opacity: Math.min(k * 2, o) }}>
    <div style={{ background: "#fff6e0", border: "7px solid #3a1030", borderRadius: 26, padding: "10px 30px 8px", textAlign: "center", fontFamily: '"TitluCap"', color: "#c8202e", fontSize: 68, lineHeight: 1.25, whiteSpace: "nowrap", boxShadow: "0 8px 0 rgba(36,8,30,.55)" }}>{P.te}<div style={{ fontSize: 46, lineHeight: 1.3, color: "#3a1030" }}>{tag[2]}</div></div>
    <svg width="44" height="30" viewBox="0 0 44 30" style={{ position: "absolute", top: "calc(100% - 7px)", left: `calc(50% + ${Math.max(-half + 40, Math.min(half - 40, x - X))}px - 22px)` }}><path d="M3 0L22 26L41 0Z" fill="#fff6e0" stroke="#3a1030" strokeWidth="7" strokeLinejoin="round" /><path d="M8 0H36" stroke="#fff6e0" strokeWidth="9" /></svg>
  </div></AbsoluteFill>);
};
