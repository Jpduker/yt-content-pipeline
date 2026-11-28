// 03 One Second: the corner-shop street at sunset (store kit + downtown kit) + IFVERSE props: bus stop (pole, sign, bench),
// a modern city bus, a pigeon, a paper cup, Theo's ball. All toon materials (LOOK ramp), no imported models.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {lookToon} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import {M, Bus, Pigeon, Overlook, Cup, Ball, ModernCar} from '../../engine/kits/ifverse/props';
import {Town} from '../../engine/kits/downtown/town';
import {Car} from '../../engine/kits/downtown/street';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '03_one_second/voice.wav', bed: '03_one_second/bed.wav'};
export const useSetData = () => useMats();
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({st, tod}) => {
  const m = useMemo(M, []);
  return (<>
    <Town tod={tod} /><Overlook m={m} />
    {st.cars.map((c, i) => <ModernCar key={i} p={c.p as any} col={c.col} />)}
    {st.bus && <Bus x={st.bus[0]} z={st.bus[1]} m={m} spin={st.bus[0] / 0.5} />}
    {st.pigeon && <Pigeon p={st.pigeon} flap={st.flap} m={m} />}
    {st.cup && <Cup p={st.cup} m={m} />}
    {st.ball && <Ball p={st.ball} m={m} />}
  </>);
};
export const SetAfter: React.FC<P> = () => null;
