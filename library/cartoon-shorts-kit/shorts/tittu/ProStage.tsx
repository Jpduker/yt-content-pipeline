// The channel's standard drawing (look 2, pro.ts: noise, normals, roughness, occlusion, soft shadows, light through leaves, reflections, caustics, rim light, fog, bloom, film curve)
// for the boards and the film. Every Telugu short draws through this component; `off` exists only to compare.
import { useMemo } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import type { mountVillage } from "./world";
import type { Hour } from "./lights";
import { mountPro, type Part, type ProIn } from "./pro";
export type ProFrame = { hour: Hour; t: number; lamp?: [number, number, number]; lampK?: number; fx?: ProIn["fx"]; /** the camera one frame ago, for motion blur in fast moves */ prev?: ProIn["prev"] };
export const Pro: React.FC<{ V: ReturnType<typeof mountVillage>; frame: () => ProFrame; off?: Part[]; check?: boolean }> = ({ V, frame, off = [], check }) => {
  const { scene, gl, camera } = useThree(), P = useMemo(() => mountPro(gl, scene, V.chars, V.front, V.groundMats, V.wellWall(), off), [gl, scene, V]);
  useFrame(() => { const f = frame(); P.render(camera as THREE.PerspectiveCamera, { ...f, sun: V.light.sun, sunDir: V.light.sunDir }); if (check) for (const l of P.check()) console.error(`QA LOOK t${f.t.toFixed(2)} ${l}`); }, 1); return null; };
