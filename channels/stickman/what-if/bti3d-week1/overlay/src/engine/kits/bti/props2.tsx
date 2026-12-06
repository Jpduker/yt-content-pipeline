// BTI props v2 (2026-12-06): a woven phone basket and a torch that flashes (3 flashes = "I'm okay").
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 18);
/** wicker basket (0.42 x 0.18 x 0.3) with three phones standing in it */
export const Basket: React.FC<{p: [number, number, number]}> = ({p}) => {
  const m = useMemo(() => ({w: lookToon({color: '#c8904a'}), d: lookToon({color: '#8a5a2a'}), ph: lookToon({color: '#1c1820'}), s: new THREE.MeshBasicMaterial({color: '#8ad4ff'}), c: [lookToon({color: '#c8423a'}), lookToon({color: '#3a6ea5'}), lookToon({color: '#f2c21a'})]}), []);
  return <group position={p}>
    <mesh geometry={box} material={m.w} position={[0, 0.09, 0]} scale={[0.42, 0.18, 0.3]} castShadow />
    {[0, 1, 2, 3].map((k) => <mesh key={k} geometry={box} material={m.d} position={[0, 0.03 + k * 0.045, 0.152]} scale={[0.43, 0.012, 0.01]} />)}
    <mesh geometry={box} material={m.d} position={[0, 0.2, 0]} scale={[0.44, 0.03, 0.32]} />
    {[-0.12, 0, 0.12].map((x, k) => <group key={k} position={[x, 0.22, -0.02 + k * 0.03]} rotation={[0, 0, (k - 1) * 0.18]}>
      <mesh geometry={box} material={m.c[k]} scale={[0.08, 0.15, 0.015]} /><mesh geometry={box} material={m.ph} position={[0, 0, 0.009]} scale={[0.068, 0.13, 0.005]} /></group>)}
  </group>;
};
/** torch held up: body + a glowing lens and beam cone that flash 3 times per 2.4 s cycle when t > 0 */
export const Torch: React.FC<{p: [number, number, number]; t: number}> = ({p, t}) => {
  const m = useMemo(() => ({b: lookToon({color: '#3a6ea5'}), lens: new THREE.MeshBasicMaterial({color: '#fff2c0', fog: false, toneMapped: false}),
    beam: new THREE.MeshBasicMaterial({color: '#ffe8a0', transparent: true, opacity: 0.35, depthWrite: false, fog: false, blending: THREE.AdditiveBlending})}), []);
  const u = ((t % 2.4) + 2.4) % 2.4, on = u < 1.5 && (u % 0.5) < 0.3;
  return <group position={p}>
    <mesh geometry={cyl} material={m.b} rotation={[Math.PI / 2, 0, 0]} scale={[0.06, 0.24, 0.06]} castShadow />
    <mesh geometry={cyl} material={on ? m.lens : m.b} position={[0, 0, -0.125]} rotation={[Math.PI / 2, 0, 0]} scale={[0.075, 0.02, 0.075]} />
    {on && <mesh geometry={new THREE.ConeGeometry(0.9, 6, 20, 1, true)} material={m.beam} position={[0, 0, -3.15]} rotation={[-Math.PI / 2, 0, 0]} />}
    {on && <pointLight position={[0, 0, -0.3]} intensity={4} distance={4} decay={2} color="#ffe8a0" />}
  </group>;
};
/** a handwritten message card (cup note / sign) - kind "msg:<text>" in the spec; pops in over 0.2 s and bobs gently */
const msgTex = (txt: string) => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d')!;
  g.fillStyle = '#fbf3e2'; g.strokeStyle = '#2a1030'; g.lineWidth = 12; g.beginPath(); (g as any).roundRect(10, 10, 492, 236, 30); g.fill(); g.stroke();
  g.fillStyle = '#2a1030'; g.textAlign = 'center'; g.textBaseline = 'middle'; const words = txt.split(' '); const lines: string[] = []; let cur = '';
  g.font = '700 50px "Permanent Marker", Poppins, sans-serif'; for (const w of words) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > 440 && cur) { lines.push(cur); cur = w; } else cur = t; } lines.push(cur);
  lines.forEach((l, i) => g.fillText(l, 256, 128 + (i - (lines.length - 1) / 2) * 60));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
export const Msg: React.FC<{p: [number, number, number]; t: number; text: string}> = ({p, t, text}) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({map: msgTex(text), transparent: true, fog: false, toneMapped: false}), [text]);
  const s = Math.min(1, Math.max(0, t) * 5); return <mesh geometry={new THREE.PlaneGeometry(0.62, 0.31)} material={m} position={[p[0], p[1] + 0.025 * Math.sin(t * 2.2), p[2]]} scale={[s, s, s]} />;
};
/** a dark blind pulled over a lit window ("the window stays dark") */
export const Shade: React.FC<{p: [number, number, number]}> = ({p}) => { const m = useMemo(() => lookToon({color: '#2a2040'}), []); return <mesh geometry={box} material={m} position={p} scale={[1.5, 2.3, 0.02]} />; };
