// BTI life layer (2026-12-05): always-on ambient motion per time of day - snow, spring petals, sunlit dust motes, night fireflies.
// Deterministic from the frame (no randomness between renders). Lives in a box that follows the camera's anchor.
import React, {useMemo} from 'react';
import * as THREE from 'three';
type Kind = 'snow' | 'petals' | 'motes' | 'fireflies';
const CFG: Record<Kind, {n: number; size: number; col: string; fall: number; sway: number; op: number; add: boolean}> = {
  snow: {n: 1600, size: 0.13, col: '#fbf7ff', fall: 0.9, sway: 0.35, op: 0.95, add: false},
  petals: {n: 260, size: 0.075, col: '#ffb8a8', fall: 0.45, sway: 0.9, op: 0.95, add: false},
  motes: {n: 320, size: 0.035, col: '#ffe2a0', fall: -0.05, sway: 0.25, op: 0.7, add: true},
  fireflies: {n: 120, size: 0.07, col: '#ffc860', fall: -0.02, sway: 0.5, op: 0.9, add: true},
};
const disc = (() => { if (typeof document === 'undefined') return null; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t; })();
// ground cover: patchy snow dusting (winter) / fallen petals (spring) on the sidewalks and road
const coverTex = (kind: 'snow' | 'petals') => { if (typeof document === 'undefined') return null; const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d')!;
  let s = 99991; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  if (kind === 'snow') { for (let i = 0; i < 900; i++) { const x = r() * 512, y = r() * 512, rr = 6 + r() * 34; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(255,252,255,${0.35 + r() * 0.4})`); gr.addColorStop(1, 'rgba(255,252,255,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); } }
  else { const cols = ['#ffb8b0', '#ffd0c8', '#f8a0a8', '#fff0e8']; for (let i = 0; i < 700; i++) { g.save(); g.translate(r() * 512, r() * 512); g.rotate(r() * 6.3); g.fillStyle = cols[i % 4]; g.globalAlpha = 0.85; g.beginPath(); g.ellipse(0, 0, 3 + r() * 2.5, 1.8 + r() * 1.2, 0, 0, 7); g.fill(); g.restore(); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
const COVER: Record<string, THREE.Texture | null> = {};
const Cover: React.FC<{kind: 'snow' | 'petals'; at: THREE.Vector3}> = ({kind, at}) => {
  const tex = COVER[kind] ?? (COVER[kind] = coverTex(kind));
  if (!tex) return null;
  // BTI worlds v2: Elm Park (x 600) gets one big patch on the grass; other v2 sets are interiors / a roof (no cover)
  const park = Math.abs(at.x - 600) < 40;
  // town2 street: far sidewalk top y 0 (z < 4.34), road top y -0.07 (z 4.56..12.44), near sidewalk y 0 (z > 12.66)
  const strips: [number, number, number][] = park ? [[-12, 14, 0.04]] : [[-6, 4.34, 0.006], [4.56, 12.44, -0.064], [12.66, 30, 0.006]];
  const texs = React.useMemo(() => strips.map(([z0, z1]) => { const t = tex.clone(); t.needsUpdate = true; const k = kind === 'snow' ? 7 : 4; t.repeat.set(120 / k, (z1 - z0) / k); return t; }), [tex, park]);
  if (!park && Math.abs(at.x) > 70) return null;
  return <group>{strips.map(([z0, z1, y], i) => <mesh key={i} position={[park ? 600 : 0, y, (z0 + z1) / 2]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
    <planeGeometry args={[120, z1 - z0]} />
    <meshBasicMaterial map={texs[i]} transparent depthWrite={false} opacity={kind === 'snow' ? (i === 1 ? 0.5 : 0.72) : (i === 1 ? 0.3 : 0.75)} color={kind === 'snow' ? '#f6eefa' : '#ffffff'} fog toneMapped={false} />
  </mesh>)}</group>;
};
export const Life: React.FC<{kind?: Kind; f: number; at: THREE.Vector3}> = ({kind, f, at}) => {
  const C = kind ? CFG[kind] : null;
  const seeds = useMemo(() => { if (!C) return null; let s = 1234567; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); return Array.from({length: C.n}, () => [r(), r(), r(), r()]); }, [kind]);
  const geo = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((C?.n ?? 1) * 3), 3)); return g; }, [kind]);
  if (!C || !seeds) return null;
  const t = f / 30, W = 22, H = 9, D = 22, P = geo.attributes.position as THREE.BufferAttribute;
  seeds.forEach(([a, b, c, d], i) => {
    const sp = C.fall * (0.6 + 0.8 * d), y = ((b * H - sp * t) % H + H) % H;
    const x = at.x - W / 2 + a * W + Math.sin(t * (0.6 + d) + i) * C.sway, z = at.z - D / 2 + c * D + Math.cos(t * (0.5 + a) + i * 0.7) * C.sway * 0.6;
    P.setXYZ(i, x, y + (kind === 'fireflies' ? 0.3 : 0), z);
  });
  P.needsUpdate = true;
  const tw = kind === 'fireflies' || kind === 'motes' ? 0.75 + 0.25 * Math.sin(t * 5) : 1;
  return <group>{(kind === 'snow' || kind === 'petals') && <Cover kind={kind} at={at} />}<points geometry={geo} frustumCulled={false} renderOrder={5}>
    <pointsMaterial size={C.size} color={C.col} map={disc ?? undefined} transparent opacity={C.op * tw} depthWrite={false} sizeAttenuation fog={kind === 'snow'} toneMapped={false}
      blending={C.add ? THREE.AdditiveBlending : THREE.NormalBlending} alphaTest={0.02} />
  </points></group>;
};
