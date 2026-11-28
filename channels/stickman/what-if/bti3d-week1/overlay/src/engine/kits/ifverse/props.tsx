// IFVERSE kit: the BTI bus-stop overlook (gap between the BAKERY and HATS blocks of the downtown kit) + modern props.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
type Box = [number, number, number, number, number, number, string];
const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 18), sph = new THREE.SphereGeometry(0.5, 16, 12);
export const M = () => ({
  bus: lookToon({color: '#e8e2d6'}), stripe: lookToon({color: '#2f8a8a'}), glass: lookToon({color: '#3a2a4a'}), lit: new THREE.MeshBasicMaterial({color: '#ffd27a', fog: false}),
  tire: lookToon({color: '#1c1820'}), pole: lookToon({color: '#5a4a5e'}), sign: lookToon({color: '#ffb347'}), wood: lookToon({color: '#8a4a3a'}), iron: lookToon({color: '#2a2030'}),
  bird: lookToon({color: '#8a8aa6'}), birdD: lookToon({color: '#5a5a78'}), beak: lookToon({color: '#f2b234'}), cup: lookToon({color: '#f4efe4'}), cupB: lookToon({color: '#c8323a'}),
  ball: lookToon({color: '#f2c21a'}), lot: lookToon({color: '#3a2440'}), ballS: lookToon({color: '#3a6ea5'}), blob: new THREE.MeshBasicMaterial({color: '#1a0c20', transparent: true, opacity: 0.3, depthWrite: false}),
});
export const signTex = () => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!;
  g.fillStyle = '#ffb347'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = '#2a1830'; g.stroke();
  g.fillStyle = '#2a1830'; g.font = '900 92px Impact, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BUS', 128, 136);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
export const Bus: React.FC<{x: number; z: number; m: ReturnType<typeof M>; spin: number}> = ({x, z, m, spin}) => (   // 9 m city bus driving +x
  <group position={[x, 0, z]}>
    <mesh geometry={box} material={m.bus} position={[0, 1.75, 0]} scale={[9, 2.9, 2.5]} castShadow receiveShadow />
    <mesh geometry={box} material={m.stripe} position={[0, 1.05, 0]} scale={[9.02, 0.32, 2.52]} />
    <mesh geometry={box} material={m.glass} position={[-0.2, 2.35, 0]} scale={[8.2, 0.95, 2.54]} />
    {[-3.4, -2.2, -1.0, 0.2, 1.4, 2.6].map((u) => <mesh key={u} geometry={box} material={m.lit} position={[u, 2.35, 0]} scale={[0.9, 0.7, 2.56]} />)}
    <mesh geometry={box} material={m.glass} position={[4.51, 2.0, 0]} scale={[0.04, 1.7, 2.2]} />
    {[-1, 1].map((s) => <mesh key={s} geometry={sph} material={m.lit} position={[4.52, 0.75, s * 0.85]} scale={[0.12, 0.26, 0.26]} />)}
    <mesh geometry={box} material={m.sign} position={[4.52, 3.0, 0]} scale={[0.05, 0.32, 1.6]} />
    {[-3.0, 2.9].map((u) => [-1, 1].map((s) => <mesh key={u + '_' + s} geometry={cyl} material={m.tire} position={[u, 0.5, s * 1.2]} rotation={[Math.PI / 2, spin, 0]} scale={[1.0, 0.36, 1.0]} />))}
    <mesh geometry={new THREE.CircleGeometry(1, 20)} material={m.blob} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} scale={[5, 1.6, 1]} />
  </group>);
export const Pigeon: React.FC<{p: [number, number, number]; flap: number; m: ReturnType<typeof M>}> = ({p, flap, m}) => (
  <group position={p}>
    <mesh geometry={sph} material={m.bird} scale={[0.26, 0.16, 0.16]} /><mesh geometry={sph} material={m.bird} position={[0.13, 0.07, 0]} scale={[0.11, 0.11, 0.11]} />
    <mesh geometry={box} material={m.beak} position={[0.2, 0.06, 0]} scale={[0.05, 0.02, 0.025]} />
    {[-1, 1].map((s) => <mesh key={s} geometry={box} material={m.birdD} position={[0, 0.03, s * 0.12]} rotation={[s * (0.3 + 0.9 * Math.sin(flap)), 0, 0]} scale={[0.18, 0.015, 0.26]} />)}
  </group>);

/** the overlook: dark lot, low rail at z 4.35, bus-stop bench + pole (x 0.95-3.55 / 4.4) */
export const Overlook: React.FC<{m: ReturnType<typeof M>}> = ({m}) => { const st2 = useMemo(signTex, []);
  return (<>
    {/* IFVERSE: no shop - the gap between the BAKERY and HATS blocks is an open overlook: low rail, a dark lot, the skyline beyond */}
    <mesh geometry={box} material={m.lot} position={[0, -0.02, -8]} scale={[8.2, 0.04, 24.6]} receiveShadow />
    <mesh geometry={box} material={m.wood} position={[0, 0.95, 4.35]} scale={[8.2, 0.08, 0.08]} castShadow />
    <mesh geometry={box} material={m.wood} position={[0, 0.55, 4.35]} scale={[8.2, 0.05, 0.05]} />
    {Array.from({length: 11}, (_, i) => -4.0 + i * 0.8).map((x) => <mesh key={x} geometry={box} material={m.iron} position={[x, 0.48, 4.35]} scale={[0.07, 0.96, 0.07]} castShadow />)}
    {/* bus stop: pole + round sign at the curb, bench against the shop window */}
    <mesh geometry={cyl} material={m.pole} position={[4.4, 1.3, 7.95]} scale={[0.07, 2.6, 0.07]} castShadow />
    <mesh geometry={new THREE.CircleGeometry(0.32, 28)} material={new THREE.MeshBasicMaterial({map: st2, side: THREE.DoubleSide})} position={[4.4, 2.55, 8.0]} />
    <mesh geometry={box} material={m.wood} position={[2.25, 0.27, 5.05]} scale={[1.9, 0.06, 0.45]} castShadow /><mesh geometry={box} material={m.wood} position={[2.25, 0.56, 4.85]} scale={[1.9, 0.3, 0.06]} />
    {[1.45, 3.05].map((x) => <mesh key={x} geometry={box} material={m.iron} position={[x, 0.13, 5.05]} scale={[0.06, 0.26, 0.42]} />)}
  </>); };
export const OVERLOOK_SOLIDS: Box[] = [[-4.1, 4.1, 0, 1.0, 4.28, 4.42, 'rail'], [1.3, 3.2, 0, 0.72, 4.8, 5.3, 'bench'], [4.33, 4.47, 0, 2.9, 7.88, 8.02, 'bus pole']];
export const Cup: React.FC<{p: [number, number, number]; m: ReturnType<typeof M>}> = ({p, m}) => <group position={p}><mesh geometry={cyl} material={m.cup} scale={[0.09, 0.14, 0.09]} /><mesh geometry={cyl} material={m.cupB} position={[0, 0.02, 0]} scale={[0.092, 0.04, 0.092]} /></group>;
export const Ball: React.FC<{p: [number, number, number]; m: ReturnType<typeof M>}> = ({p, m}) => <group position={p}><mesh geometry={sph} material={m.ball} scale={[0.24, 0.24, 0.24]} castShadow /><mesh geometry={sph} material={m.ballS} scale={[0.245, 0.06, 0.245]} /></group>;
/** small hand props for auto-staged stories */
export const Phone: React.FC<{p: [number, number, number]}> = ({p}) => { const m = useMemo(() => ({b: lookToon({color: '#1c1820'}), s: new THREE.MeshBasicMaterial({color: '#8ad4ff'})}), []);
  return <group position={p}><mesh geometry={box} material={m.b} scale={[0.08, 0.15, 0.012]} /><mesh geometry={box} material={m.s} position={[0, 0, 0.007]} scale={[0.068, 0.13, 0.002]} /></group>; };
export const Letter: React.FC<{p: [number, number, number]}> = ({p}) => { const m = useMemo(() => lookToon({color: '#f4ead6'}), []); return <mesh geometry={box} material={m} position={p} scale={[0.2, 0.14, 0.01]} />; };
export const Gift: React.FC<{p: [number, number, number]}> = ({p}) => { const m = useMemo(() => ({b: lookToon({color: '#c8323a'}), r: lookToon({color: '#f2c21a'})}), []);
  return <group position={p}><mesh geometry={box} material={m.b} scale={[0.26, 0.2, 0.26]} castShadow /><mesh geometry={box} material={m.r} scale={[0.27, 0.21, 0.05]} /><mesh geometry={box} material={m.r} scale={[0.05, 0.21, 0.27]} /></group>; };
export const Flower: React.FC<{p: [number, number, number]}> = ({p}) => { const m = useMemo(() => ({s: lookToon({color: '#3e9c4c'}), f: lookToon({color: '#f29ac0'}), c: lookToon({color: '#f2c21a'})}), []);
  return <group position={p} scale={[1.7, 1.7, 1.7]}><mesh geometry={cyl} material={m.s} scale={[0.014, 0.3, 0.014]} position={[0, 0.15, 0]} /><mesh geometry={sph} material={m.f} position={[0, 0.32, 0]} scale={[0.11, 0.085, 0.11]} />{[0, 1, 2, 3, 4].map((k) => <mesh key={k} geometry={sph} material={m.f} position={[0.07 * Math.cos(k * 1.256), 0.32, 0.07 * Math.sin(k * 1.256)]} scale={[0.07, 0.05, 0.07]} />)}<mesh geometry={sph} material={m.c} position={[0, 0.34, 0.03]} scale={[0.05, 0.05, 0.05]} /></group>; };
export const Bell: React.FC<{p: [number, number, number]; t: number}> = ({p, t}) => { const m = useMemo(() => new THREE.MeshBasicMaterial({color: '#ffcf4a', fog: false}), []), s = Math.min(1, t * 6) * (1 + 0.15 * Math.sin(t * 30) * Math.exp(-t * 4));
  return <group position={p} scale={[s, s, s]} rotation={[0, 0, 0.35 * Math.sin(t * 22) * Math.exp(-t * 3)]}><mesh geometry={new THREE.ConeGeometry(0.09, 0.13, 16)} material={m} /><mesh geometry={sph} material={m} position={[0, -0.075, 0]} scale={[0.035, 0.035, 0.035]} /></group>; };
const noteTex = (() => { let t: THREE.CanvasTexture | null = null; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = 256; c.height = 180; const g = c.getContext('2d')!;
  g.fillStyle = '#fbf3e2'; g.strokeStyle = '#2a1030'; g.lineWidth = 10; g.beginPath(); g.roundRect(8, 8, 240, 130, 26); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(60, 134); g.lineTo(46, 172); g.lineTo(98, 134); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fbf3e2'; g.fillRect(52, 126, 44, 12);
  g.fillStyle = '#b8a8c0'; [[34, 44, 180], [34, 72, 150], [34, 100, 110]].forEach(([x, y, w]) => { g.beginPath(); g.roundRect(x, y, w, 12, 6); g.fill(); });
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }; })();
/** an unsent text: a glowing speech-bubble card (always faces +z, gently bobbing) */
export const Note: React.FC<{p: [number, number, number]; t: number}> = ({p, t}) => { const m = useMemo(() => new THREE.MeshBasicMaterial({map: noteTex(), transparent: true, fog: false}), []);
  const s = Math.min(1, t * 5); return <mesh geometry={new THREE.PlaneGeometry(0.4, 0.28)} material={m} position={[p[0], p[1] + 0.03 * Math.sin(t * 2.4 + p[0] * 7), p[2]]} scale={[s, s, s]} />; };
/** a modern hatchback (BTI is today): long axis = x, centre on the ground */
export const ModernCar: React.FC<{p: [number, number, number]; col?: string; ry?: number}> = ({p, col = '#3a6ea5', ry = 0}) => {
  const m = useMemo(() => ({b: lookToon({color: col}), g: lookToon({color: '#2a2034'}), t: lookToon({color: '#1c1820'}), l: new THREE.MeshBasicMaterial({color: '#ffe2a8', fog: false}), r: new THREE.MeshBasicMaterial({color: '#e8404a', fog: false})}), [col]);
  return (<group position={p} rotation={[0, ry, 0]}>
    <mesh geometry={box} material={m.b} position={[0, 0.62, 0]} scale={[3.9, 0.62, 1.72]} castShadow receiveShadow />
    <mesh geometry={box} material={m.b} position={[-0.25, 1.17, 0]} scale={[2.3, 0.52, 1.56]} castShadow />
    <mesh geometry={box} material={m.g} position={[-0.25, 1.18, 0]} scale={[2.2, 0.4, 1.58]} />
    {[-1, 1].map((s) => <mesh key={'l' + s} geometry={box} material={m.l} position={[1.96, 0.72, s * 0.62]} scale={[0.03, 0.14, 0.3]} />)}
    {[-1, 1].map((s) => <mesh key={'r' + s} geometry={box} material={m.r} position={[-1.96, 0.74, s * 0.62]} scale={[0.03, 0.12, 0.3]} />)}
    {[-1.25, 1.25].map((x) => [-1, 1].map((s) => <mesh key={x + '_' + s} geometry={cyl} material={m.t} position={[x, 0.34, s * 0.82]} rotation={[Math.PI / 2, 0, 0]} scale={[0.68, 0.2, 0.68]} />))}
  </group>);
};
export const Sweet: React.FC<{p: [number, number, number]}> = ({p}) => { const m = useMemo(() => ({b: lookToon({color: '#f2c21a'}), w: lookToon({color: '#e8404a'})}), []);
  return <group position={p}><mesh geometry={sph} material={m.b} scale={[0.07, 0.05, 0.05]} />{[-1, 1].map((s) => <mesh key={s} geometry={new THREE.ConeGeometry(0.03, 0.05, 6)} material={m.w} position={[s * 0.055, 0, 0]} rotation={[0, 0, s * Math.PI / 2]} />)}</group>; };
