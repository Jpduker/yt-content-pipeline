// BASIC render composition for the free kit: simple light rig + characters + set + captions.
// (The premium version adds ink outlines, grading, AO, bloom, depth of field — not included.)
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, Audio, staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {LOOK_LIGHT, LOOK_SKY, LOOK_FOG, LOOK_GRADE, LOOK_FREEZE, LOOK_POST, TOD_BY_SHOT, setLookPreset, LOOK_PRESET, LOOK_CHAR_TINT, LOOK_LIFE} from '../look/look';
import {shotAt} from '../core/clock';
import {setCharTint} from '../chars/rig';
import {Life} from './Life';
import {TOTAL, warp} from '../core/clock';
import {stage, velocities} from '../core/staging';
import {camAt, applyCam, flashAt, Cam} from '../camera/camera';
import {Character} from '../chars/rig';
import {WORDS, CAPS} from '@story/timeline';
import {AUDIO, SetBefore, SetAfter, useSetData} from '@story/set';
import {KineticCaptions} from './Captions';
import {OutroCard} from './Outro';
import * as STORY_LOOK_V from '@story/look';
export {TOTAL};

const Rig: React.FC<{c: Cam}> = ({c}) => { const {camera} = useThree(); camera.layers.enableAll(); applyCam(camera as THREE.PerspectiveCamera, c); return null; };   // characters live on a separate layer (NOINK)

/** one warm key sun (casts shadows) + cool sky fill + a little ambient — see references/07_BASIC_LIGHT.md */
const Lights: React.FC<{at: THREE.Vector3}> = ({at}) => {
  const L = LOOK_LIGHT, target = React.useMemo(() => new THREE.Object3D(), []);
  target.position.set(at.x, 0, at.z);
  return (<>
    <primitive object={target} />
    <ambientLight intensity={L.ambI} color={L.amb} />
    <hemisphereLight args={[L.skyFill, L.groundFill, L.hemiI]} />
    <directionalLight position={[at.x + L.sunOff[0], L.sunOff[1], at.z + L.sunOff[2]]} target={target} intensity={L.sunI} color={L.sun} castShadow
      shadow-mapSize={[2048, 2048]} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20} shadow-bias={-0.0004} />
  </>);
};

/** captions: 1-3 words, white heavy + black outline, centred at 70 % height */
const Caption: React.FC<{f: number; width: number; height: number}> = ({f, width, height}) => {
  const t = f / 30; let ci = -1;
  for (let i = 0; i < CAPS.length; i++) if (WORDS[CAPS[i][0]][1] <= t) ci = i;
  if (ci < 0) return null;
  const [a, b] = CAPS[ci], end = WORDS[b][2] + 0.6, next = CAPS[ci + 1] ? WORDS[CAPS[ci + 1][0]][1] : 1e9;
  if (t > Math.min(end, next)) return null;
  const txt = WORDS.slice(a, b + 1).map((w) => w[0]).join(' ').toLowerCase(), k = width / 1080;
  return <div style={{position: 'absolute', left: 0, right: 0, top: height * 0.7, transform: 'translateY(-50%)', textAlign: 'center', fontFamily: 'Impact, "Arial Black", sans-serif',
    fontSize: 74 * k, color: '#fff', WebkitTextStroke: `${11 * k}px #000`, paintOrder: 'stroke fill', padding: `0 ${50 * k}px`}}>{txt}</div>;
};

export const Video: React.FC = () => {
  const fr = useCurrentFrame(), {width, height} = useVideoConfig(), rt = fr / 30, f = warp(rt) * 30;
  // IFVERSE time of day: pick the shot's amber preset BEFORE anything reads the look (sky/tint are read while the sets build)
  const tod = TOD_BY_SHOT[shotAt(f).name]; if (tod) { setLookPreset(tod); setCharTint(new THREE.Color(LOOK_CHAR_TINT)); }
  const d = useSetData(), st = stage(f), cc = camAt(rt), cam = cc.p, vel = velocities(f, st), fl = flashAt(rt);
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {AUDIO.voice && <Audio src={staticFile(AUDIO.voice)} />}
      {AUDIO.bed && <Audio src={staticFile(AUDIO.bed)} />}
      {LOOK_POST && <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        {/* brush ink: copy the near-black pixels, shift them toward the screen's bottom-right, lay them over the frame */}
        <filter id="brink" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.64 -5.51 -0.556 0 1.92" result="dk" />
          <feComposite in="SourceGraphic" in2="dk" operator="in" result="ink" />
          <feOffset in="ink" dx={LOOK_POST.ink} dy={LOOK_POST.ink} result="sh" />
          <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="sh" /></feMerge>
        </filter></defs></svg>}
      <AbsoluteFill style={LOOK_POST ? {filter: `url(#brink) saturate(${LOOK_POST.sat}) brightness(${LOOK_POST.bright})`} : {}}>
      <ThreeCanvas width={width} height={height} shadows camera={{fov: 38, near: 0.05, far: 450}}>
        <color key={'bg' + LOOK_PRESET} attach="background" args={[LOOK_SKY.day.cap]} />
        {LOOK_FOG && <fog key={'fog' + LOOK_PRESET} attach="fog" args={[...LOOK_FOG] as any} />}
        <Rig c={cc} />
        <Lights at={cc.anchor} />
        <group key={'set' + LOOK_PRESET}><SetBefore d={d} f={f} st={st} cam={cam} vel={vel} tod="day" /></group>
        <Life kind={LOOK_LIFE} f={fr} at={cc.anchor} />
        {st.people.map((p, i) => <Character key={i} c={p} f={f} cam={cam} vel={vel[i]} />)}
        <SetAfter d={d} f={f} st={st} cam={cam} vel={vel} tod="day" />
      </ThreeCanvas>
      </AbsoluteFill>
      {LOOK_POST && <AbsoluteFill style={{backgroundColor: LOOK_POST.lift, mixBlendMode: 'screen'}} />}
      {LOOK_FREEZE(rt) > 0 && <AbsoluteFill style={{backdropFilter: `saturate(${1 - 0.8 * LOOK_FREEZE(rt)}) brightness(${1 - 0.08 * LOOK_FREEZE(rt)})`, backgroundColor: `rgba(110,140,220,${0.16 * LOOK_FREEZE(rt)})`}} />}
      {LOOK_GRADE && <AbsoluteFill style={{background: `linear-gradient(100deg, ${LOOK_GRADE.warm} 0%, rgba(0,0,0,0) 55%, ${LOOK_GRADE.cool} 100%)`, mixBlendMode: 'soft-light', opacity: 1}} />}
      {LOOK_GRADE && <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 70% at 50% 45%, rgba(0,0,0,0) 55%, ${LOOK_GRADE.vignette} 100%)`, mixBlendMode: 'multiply'}} />}
      {(STORY_LOOK_V as any).OUTRO && <OutroCard t={rt} width={width} height={height} o={(STORY_LOOK_V as any).OUTRO} />}
      {fl > 0 && <AbsoluteFill style={{backgroundColor: '#fff', opacity: fl}} />}
      {(STORY_LOOK_V as any).KINETIC ? <KineticCaptions f={fr} width={width} height={height} pan={Math.max(-1, Math.min(1, (cc as any).vx ?? 0))} /> : <Caption f={fr} width={width} height={height} />}
    </AbsoluteFill>
  );
};
