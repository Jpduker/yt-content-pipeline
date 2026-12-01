// 02 King Kullen set: the corner grocery (sign + board from look.ts) on the 1930s block, street clock, story cars, the letter.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {lookToon} from '../../engine/look/look';
import {useMats, Set, type Mats} from '../../engine/kits/grocery/store';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {Car} from '../../engine/kits/downtown/street';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '02_king_kullen/voice.wav', bed: '02_king_kullen/bed.wav'};
export const useSetData = () => useMats();
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const box = new THREE.BoxGeometry(1, 1, 1);
/** the six-page letter in its envelope (hero prop): cream envelope, dark flap line, red stamp */
const Letter: React.FC<{p: [number, number, number]; ry: number; flat?: boolean}> = ({p, ry, flat}) => {
  const m = useMemo(() => ({e: lookToon({color: '#f3e6c8'}), i: lookToon({color: '#3a2a2c'}), s: lookToon({color: '#c8323a'})}), []);
  return (<group position={p} rotation={flat ? [-Math.PI / 2, 0, ry] : [0, ry, 0]}>
    <mesh geometry={box} material={m.e} scale={[0.26, 0.16, 0.012]} castShadow />
    <mesh geometry={box} material={m.i} position={[-0.065, 0.035, 0.007]} rotation={[0, 0, -0.55]} scale={[0.15, 0.008, 0.002]} /><mesh geometry={box} material={m.i} position={[0.065, 0.035, 0.007]} rotation={[0, 0, 0.55]} scale={[0.15, 0.008, 0.002]} />
    <mesh geometry={box} material={m.s} position={[0.095, 0.05, 0.007]} scale={[0.04, 0.045, 0.002]} />
  </group>);
};
export const SetBefore: React.FC<P> = ({d, f, st, tod}) => (<>
  <Set m={d} f={f} /><Town tod={tod} /><StreetClock hours={st.clock} />
  {st.cars.map((c, i) => <Car key={i} c={c} />)}
  {st.letter && <Letter p={st.letter.p} ry={st.letter.ry} flat={st.letter.flat} />}
</>);
export const SetAfter: React.FC<P> = () => null;
