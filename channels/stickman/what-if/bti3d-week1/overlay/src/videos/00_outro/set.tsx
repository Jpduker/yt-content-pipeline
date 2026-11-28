// 00 outro set: the overlook (IFVERSE kit) under the Amber Noir sky.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import {Town} from '../../engine/kits/downtown/town';
import {M, Overlook} from '../../engine/kits/ifverse/props';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '00_outro/sfx.wav', bed: null};
export const useSetData = () => useMats();
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({tod}) => { const m = useMemo(M, []); return (<><Town tod={tod} /><Overlook m={m} /></>); };
export const SetAfter: React.FC<P> = () => null;
