// 02 Piggly Wiggly set: the corner grocery (sign + A-frame board from look.ts) on the 1930s block, a stack of wooden-look baskets by the door.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats, Set, Basket, type Mats} from '../../engine/kits/grocery/store';
import {Town} from '../../engine/kits/downtown/town';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '02_piggly_wiggly/voice.wav', bed: '02_piggly_wiggly/bed.wav'};
export const useSetData = () => useMats();
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const STACK: [number, number, number][] = [[1.5, 0.12, 3.3], [1.5, 0.27, 3.3], [1.5, 0.42, 3.3], [1.5, 0.57, 3.3]];
export const SetBefore: React.FC<P> = ({d, f, st, tod}) => (<>
  <Set m={d} f={f} /><Town tod={tod} />
  {STACK.slice(0, st.baskets).map((p, i) => <Basket key={i} m={d} p={p} fill={0} />)}
</>);
export const SetAfter: React.FC<P> = () => null;
