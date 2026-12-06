// BASIC look for the free kit: flat toon materials + one simple light rig + plain sky.
// (The premium light/colour/grade layer is NOT included — this file only makes the engine run and look clean.)
import * as THREE from 'three';
import * as STORY_LOOK from '@story/look';
const SL = STORY_LOOK as any;   // IFVERSE: a story may override the light rig, sky, ramp, ground and grade

/** experiment switch kept for compatibility (always off in the kit) */
export const X = (_k: string) => false;
export const V5 = false;
export type Tod = 'day' | 'golden' | 'workshop' | 'indoor';

/** 3-step hard toon ramp: shadow / mid / lit */
export const LOOK_RAMP = (() => {
  const d = new Uint8Array(SL.RAMP ?? [110, 110, 130, 255, 190, 190, 200, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();

/** one simple rig: warm key sun from the front-side (~40° up), cool sky fill, a little ambient */
import {PRESETS, type Preset} from './amber_tod';
/** IFVERSE time of day: the story's TOD_BY_SHOT picks an amber preset per shot (amber_tod.ts). Everything below is MUTATED IN PLACE by
 *  setLookPreset(), so kits that read these objects while they build (sky, tint) and the render (light, fog, grade, post) all follow. */
export const TOD_BY_SHOT: Record<string, string> = SL.TOD_BY_SHOT ?? {};
export let LOOK_PRESET = 'base';
export const LOOK_LIGHT = {...(SL.LIGHT ?? {sun: '#fff3e0', sunI: 3.5, sunOff: [8, 9, 7] as [number, number, number], skyFill: '#a9c4ee', groundFill: '#c9a983', hemiI: 0.9, amb: '#ffffff', ambI: 0.25})};

type Sky = {stops: [number, string][]; cap: string; skyline: [string, string]; cloud: string; cloudShade: string; glow?: [number, string]};
const SKY: Sky = {stops: [[0, '#4a86d8'], [0.6, '#9cc4ee'], [1, '#e8eff4']], cap: '#4a86d8', skyline: ['rgba(160,184,220,.7)', 'rgba(140,164,206,.75)'], cloud: 'rgba(255,255,255,.95)', cloudShade: 'rgba(170,182,220,.45)'};
const SKY2: Sky = {...(SL.SKY ?? SKY)};
export const LOOK_SKY: Record<Tod, Sky> = {day: SKY2, golden: SKY2, workshop: SKY2, indoor: SKY2};

/** colours are used as given (no harmonising) */
export const lookPal = (c: string) => c;
let TINT: [string, number] | null = SL.TINT ?? null;   // IFVERSE: world colours pulled toward one hue (dusk), characters untouched
export const lookColor = (c: THREE.ColorRepresentation) => { const k = new THREE.Color(c); return TINT ? k.lerp(new THREE.Color(TINT[0]), TINT[1]) : k; };
export const lookHex = (c: string) => '#' + new THREE.Color(c).getHexString();
export const lookToon = (o: THREE.MeshToonMaterialParameters, _gloss = 0) => new THREE.MeshToonMaterial({...o, ...(o.color !== undefined && TINT && !(o as any).keep ? {color: lookColor(o.color as THREE.ColorRepresentation)} : {}), gradientMap: LOOK_RAMP});

/** ground colours + shadow-map size used by the kits */
export const LOOK_PREM = {shadow: {extent: 20, mapSize: 2048, dist: 40, far: 90}, asphalt: SL.GROUND?.asphalt ?? '#5c5e6c', sidewalk: SL.GROUND?.sidewalk ?? '#b9b3a8'};
/** IFVERSE: optional fog + screen grade (vignette / split tone) */
export const LOOK_FOG: [string, number, number] | null = SL.FOG ? [...SL.FOG] as [string, number, number] : null;
export const LOOK_FREEZE: (rt: number) => number = SL.freezeAt ?? (() => 0);
export const LOOK_GRADE: {vignette: string; warm: string; cool: string; warmA: number; coolA: number} | null = SL.GRADE ? {...SL.GRADE} : null;
export const todAt = (_f: number): Tod => 'day';
/** POST v3 (measured vs Ricks Clips 2026-12-01, cmp/measure.py): the 3D frame only, captions untouched.
 *  sat: global saturation (BTI amber was 62 % vs RC 42 %), bright: exposure lift (L* 23 vs RC 46, kept noir), lift: screen-blended black floor
 *  (black p2 1.7 vs RC 14 = crushed), ink: px the dark outlines grow toward the SCREEN bottom-right (RC 3.8x heavier BR than TL, ours 1.0x). */
export const LOOK_POST: {sat: number; bright: number; lift: string; ink: number} | null = SL.POST === null ? null : {sat: 0.84, bright: 1.16, lift: '#110c17', ink: 2.4, ...(SL.POST ?? {})};

export let LOOK_CHAR_TINT = '#ffffff';
export let LOOK_LIFE: Preset['life'] = undefined;
/** switch the whole look to a time-of-day preset (no-op when already active). Call at the top of every frame, before the scene renders. */
export function setLookPreset(name: string) {
  if (name === LOOK_PRESET) return; const P = PRESETS[name]; if (!P) return; LOOK_PRESET = name;
  Object.assign(LOOK_LIGHT, P.light); for (const k of Object.keys(SKY2)) delete (SKY2 as any)[k]; Object.assign(SKY2, P.sky);
  TINT = P.tint; if (LOOK_FOG) { LOOK_FOG[0] = P.fog[0]; LOOK_FOG[1] = P.fog[1]; LOOK_FOG[2] = P.fog[2]; }
  if (LOOK_GRADE) Object.assign(LOOK_GRADE, P.grade); if (LOOK_POST) Object.assign(LOOK_POST, P.post);
  LOOK_CHAR_TINT = P.charTint; LOOK_LIFE = P.life;
}
