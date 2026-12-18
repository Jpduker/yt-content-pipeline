// The whole BTI cast side by side, drawn by the kit: check it after every change to cast.ts or noir.ts.
import React, { useLayoutEffect } from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import type { Face, V3 } from "../../kit/character/skeleton";
import { stance } from "../../examples/pirate_ship/acting";
import { BTI, heroFor } from "./cast";
export const MINER = heroFor({ legs: "#3a5a8a", shoes: "#6a4026", watch: "#2a2430", hat: { t: "cowboy", color: "#8a5a32", band: "#4a2e1a" } });
const ALLC = [...Object.values(BTI), MINER];
const FACES: Face[] = [{ eyes: "O", mouth: "smile" }, { eyes: "moon", lid: 0.4, mouth: "line" }, { eyes: "arc", mouth: "laugh" }, { eyes: "O", mouth: "o", brows: { ang: 0.16, height: 0.05 } }, { eyes: "moon", lid: 0.8, mouth: "smirk", brows: { ang: -0.2, height: 0 } }, { eyes: "O", mouth: "wavy", brows: { ang: 0.3, height: 0.02 } }, { eyes: "O", mouth: "teeth" }];
const Inner: React.FC<{ turn: number }> = ({ turn }) => {
  const { camera, scene, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera, cp: V3 = [0, -0.6, 36];
  cam.position.set(...cp); cam.lookAt(0, -0.6, 0); cam.fov = 22; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  useLayoutEffect(() => {
    const gs = ALLC.map((s, i) => { const row = Math.floor(i / 7), n = Math.min(7, ALLC.length - row * 7), x = ((i - row * 7) - (n - 1) / 2) * 2.1, y = 3.6 - row * 4.3;
      const P = stance({ at: [0, 0], turn, weight: i % 2 ? 1 : -1, handR: [0.55, 0.3, 0.1], handL: i % 3 === 0 ? [-0.75, 1.75, 0.2] : [-0.55, 0.3, 0.1], head: {}, face: FACES[(i + row) % 7] });
      const env: Env = { cam: [cp[0] - x, cp[1] - y, cp[2]], light: [0.6, 0.6, 0.5], shadow: "#3a2a50", shadowStrength: 0.35 }, g = buildCharacter(P, s, env), w = new THREE.Group(); w.add(g); w.position.set(x, y, 0); w.userData.g = g; return w; });
    gs.forEach((g) => scene.add(g)); invalidate(); return () => gs.forEach((g) => { scene.remove(g); disposeCharacter(g.userData.g); });
  });
  return null;
};
export const Sheet: React.FC<{ turn?: number }> = ({ turn = 0.35 }) => (
  <AbsoluteFill style={{ background: "linear-gradient(#cfe3f2, #f3dcbc)" }}><ThreeCanvas width={1920} height={1080} gl={{ antialias: true, alpha: true }} camera={{ near: 0.1, far: 100 }}><Inner turn={turn} /></ThreeCanvas></AbsoluteFill>
);
