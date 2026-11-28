// 03 One Second: the corner-shop street at sunset (store kit + downtown kit) + IFVERSE props: bus stop (pole, sign, bench),
// a modern city bus, a pigeon, a paper cup, Theo's ball. All toon materials (LOOK ramp), no imported models.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {lookToon} from '../../engine/look/look';
import {useMats, Set, type Mats} from '../../engine/kits/grocery/store';
import {Town} from '../../engine/kits/downtown/town';
import {Car} from '../../engine/kits/downtown/street';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '03_one_second/voice.wav', bed: '03_one_second/bed.wav'};
export const useSetData = () => useMats();
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 18), sph = new THREE.SphereGeometry(0.5, 16, 12);
const M = () => ({
  bus: lookToon({color: '#e8e2d6'}), stripe: lookToon({color: '#2f8a8a'}), glass: lookToon({color: '#3a2a4a'}), lit: new THREE.MeshBasicMaterial({color: '#ffd27a', fog: false}),
  tire: lookToon({color: '#1c1820'}), pole: lookToon({color: '#5a4a5e'}), sign: lookToon({color: '#ffb347'}), wood: lookToon({color: '#8a4a3a'}), iron: lookToon({color: '#2a2030'}),
  bird: lookToon({color: '#8a8aa6'}), birdD: lookToon({color: '#5a5a78'}), beak: lookToon({color: '#f2b234'}), cup: lookToon({color: '#f4efe4'}), cupB: lookToon({color: '#c8323a'}),
  ball: lookToon({color: '#f2c21a'}), lot: lookToon({color: '#3a2440'}), ballS: lookToon({color: '#3a6ea5'}), blob: new THREE.MeshBasicMaterial({color: '#1a0c20', transparent: true, opacity: 0.3, depthWrite: false}),
});
const signTex = () => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!;
  g.fillStyle = '#ffb347'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = '#2a1830'; g.stroke();
  g.fillStyle = '#2a1830'; g.font = '900 92px Impact, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BUS', 128, 136);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const Bus: React.FC<{x: number; z: number; m: ReturnType<typeof M>; spin: number}> = ({x, z, m, spin}) => (   // 9 m city bus driving +x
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
const Pigeon: React.FC<{p: [number, number, number]; flap: number; m: ReturnType<typeof M>}> = ({p, flap, m}) => (
  <group position={p}>
    <mesh geometry={sph} material={m.bird} scale={[0.26, 0.16, 0.16]} /><mesh geometry={sph} material={m.bird} position={[0.13, 0.07, 0]} scale={[0.11, 0.11, 0.11]} />
    <mesh geometry={box} material={m.beak} position={[0.2, 0.06, 0]} scale={[0.05, 0.02, 0.025]} />
    {[-1, 1].map((s) => <mesh key={s} geometry={box} material={m.birdD} position={[0, 0.03, s * 0.12]} rotation={[s * (0.3 + 0.9 * Math.sin(flap)), 0, 0]} scale={[0.18, 0.015, 0.26]} />)}
  </group>);
export const SetBefore: React.FC<P> = ({d, f, st, tod}) => {
  const m = useMemo(M, []), st2 = useMemo(signTex, []);
  return (<>
    <Town tod={tod} />
    {/* IFVERSE: no shop - the gap between the BAKERY and HATS blocks is an open overlook: low rail, a dark lot, the skyline beyond */}
    <mesh geometry={box} material={m.lot} position={[0, -0.02, -8]} scale={[8.2, 0.04, 24.6]} receiveShadow />
    <mesh geometry={box} material={m.wood} position={[0, 0.95, 4.35]} scale={[8.2, 0.08, 0.08]} castShadow />
    <mesh geometry={box} material={m.wood} position={[0, 0.55, 4.35]} scale={[8.2, 0.05, 0.05]} />
    {Array.from({length: 11}, (_, i) => -4.0 + i * 0.8).map((x) => <mesh key={x} geometry={box} material={m.iron} position={[x, 0.48, 4.35]} scale={[0.07, 0.96, 0.07]} castShadow />)}
    {st.cars.map((c, i) => <Car key={i} c={c} />)}
    {/* bus stop: pole + round sign at the curb, bench against the shop window */}
    <mesh geometry={cyl} material={m.pole} position={[4.4, 1.3, 7.95]} scale={[0.07, 2.6, 0.07]} castShadow />
    <mesh geometry={new THREE.CircleGeometry(0.32, 28)} material={new THREE.MeshBasicMaterial({map: st2, side: THREE.DoubleSide})} position={[4.4, 2.55, 8.0]} />
    <mesh geometry={box} material={m.wood} position={[2.25, 0.45, 5.05]} scale={[1.9, 0.07, 0.45]} castShadow /><mesh geometry={box} material={m.wood} position={[2.25, 0.78, 4.85]} scale={[1.9, 0.32, 0.06]} />
    {[1.45, 3.05].map((x) => <mesh key={x} geometry={box} material={m.iron} position={[x, 0.22, 5.05]} scale={[0.06, 0.44, 0.42]} />)}
    {st.bus && <Bus x={st.bus[0]} z={st.bus[1]} m={m} spin={st.bus[0] / 0.5} />}
    {st.pigeon && <Pigeon p={st.pigeon} flap={st.flap} m={m} />}
    {st.cup && <group position={st.cup}><mesh geometry={cyl} material={m.cup} scale={[0.09, 0.14, 0.09]} /><mesh geometry={cyl} material={m.cupB} position={[0, 0.02, 0]} scale={[0.092, 0.04, 0.092]} /></group>}
    {st.ball && <group position={st.ball}><mesh geometry={sph} material={m.ball} scale={[0.24, 0.24, 0.24]} castShadow /><mesh geometry={sph} material={m.ballS} scale={[0.245, 0.06, 0.245]} /></group>}
  </>);
};
export const SetAfter: React.FC<P> = () => null;
