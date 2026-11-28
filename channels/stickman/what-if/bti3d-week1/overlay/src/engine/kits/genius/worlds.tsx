// SMALL GENIUS world kit (new channel): six worlds for weeks 2-4, built from the kit's own painted textures + toon boxes.
// Interiors share one ROOM shell (x -4..4, back wall z -6, open toward +z where the camera lives); exteriors sit under a day sky dome.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {drawTiles, drawWallpaper, drawWood, drawBrick, drawPegboard, drawChalk, drawPlaque} from '../../look/draw';
const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 20), sph = new THREE.SphereGeometry(0.5, 18, 12), cone = new THREE.ConeGeometry(0.5, 1, 4);
type V = [number, number, number];
const B: React.FC<{m: THREE.Material; p: V; s: V; r?: V; g?: THREE.BufferGeometry}> = ({m, p, s, r = [0, 0, 0], g = box}) => <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow receiveShadow />;
const T = (c: string) => lookToon({color: c});
const rep = (t: THREE.Texture, x: number, y: number) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };
const plaque = (lines: [string, number, string?][], bg: string) => { try { return new THREE.MeshBasicMaterial({map: (drawPlaque as any)(lines, {bg})}); } catch { return T(bg); } };
const skyTex = () => { const c = document.createElement('canvas'); c.width = 16; c.height = 512; const g = c.getContext('2d')!, gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#4a86d8'); gr.addColorStop(0.55, '#9cc4ee'); gr.addColorStop(0.75, '#f2e6cc'); gr.addColorStop(1, '#f6d9a8'); g.fillStyle = gr; g.fillRect(0, 0, 16, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const chalkTex = (lines: string[]) => { const c = document.createElement('canvas'); c.width = 768; c.height = 256; const g = c.getContext('2d')!; g.fillStyle = '#2d4036'; g.fillRect(0, 0, 768, 256);
  g.fillStyle = 'rgba(240,240,230,.9)'; g.font = '700 54px "Comic Sans MS", "Segoe Print", cursive'; g.textAlign = 'center'; lines.forEach((l, i) => g.fillText(l, 384, 100 + i * 80));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
export const SkyDome: React.FC = () => { const m = useMemo(() => new THREE.MeshBasicMaterial({map: skyTex(), side: THREE.BackSide, fog: false}), []); return <mesh geometry={new THREE.SphereGeometry(150, 24, 16)} material={m} />; };

/** the shared interior shell: floor, back + side walls with a window, ceiling lamps */
const Room: React.FC<{floor: THREE.Material; wall: THREE.Material; trim: string; lamp?: string}> = ({floor, wall, trim, lamp = '#ffe6a8'}) => {   // + sky dome so windows/doors look out on day
  const tm = useMemo(() => T(trim), [trim]), lm = useMemo(() => new THREE.MeshBasicMaterial({color: lamp, fog: false}), [lamp]), gl = useMemo(() => new THREE.MeshBasicMaterial({color: '#bfe0f2', fog: false}), []);
  return (<>
    <SkyDome /><B m={wall} p={[0, -0.06, -1]} s={[60, 0.1, 60]} />
    <mesh geometry={new THREE.PlaneGeometry(8.2, 10.4)} material={floor} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1]} receiveShadow />
    <B m={wall} p={[0, 1.8, -6.05]} s={[8.2, 3.6, 0.1]} /><B m={wall} p={[-4.05, 1.8, -1]} s={[0.1, 3.6, 10.4]} /><B m={wall} p={[4.05, 1.8, -1]} s={[0.1, 3.6, 10.4]} />
    <B m={tm} p={[0, 3.62, -1]} s={[8.2, 0.08, 10.4]} />
    <B m={gl} p={[-4.0, 1.9, -2.5]} s={[0.04, 1.3, 1.8]} /><B m={tm} p={[-3.98, 1.9, -2.5]} s={[0.06, 1.4, 0.08]} /><B m={tm} p={[-3.98, 1.9, -2.5]} s={[0.06, 0.08, 1.9]} />
    {[-2, 0, 2].map((x) => <group key={x}><B m={tm} p={[x, 3.3, -2.5]} s={[0.03, 0.6, 0.03]} /><B m={lm} g={sph} p={[x, 2.95, -2.5]} s={[0.28, 0.2, 0.28]} /></group>)}
  </>);
};

/** W1 Diner & Kitchen: cherry red + chrome cream (1920s-50s). Counter + stools, booths, the kitchen pass, a stove (hero prop). */
export const Diner: React.FC = () => { const m = useMemo(() => ({floor: lookToon({map: rep(drawTiles(), 2, 2.5)}), wall: T('#f4ead6'), red: T('#c8323a'), chrome: T('#dcd6cc'), dark: T('#3a2a2c'), steel: T('#8a8a96'), pie: T('#e8b45a'), glass: new THREE.MeshBasicMaterial({color: '#cfe8f0', transparent: true, opacity: 0.45}), sign: plaque([['DINER', 2.4, '#ffe2a8'], ['OPEN', 0.9, '#c8323a']], '#2a1830')}), []);
  return (<group>
    <Room floor={m.floor} wall={m.wall} trim="#c8323a" />
    <B m={m.red} p={[0, 0.9, -6.0]} s={[8.2, 0.25, 0.04]} />
    <B m={m.dark} p={[0, 1.55, -5.96]} s={[2.4, 0.95, 0.04]} />{/* kitchen pass opening */}
    <B m={m.steel} p={[0, 0.5, -5.4]} s={[1.6, 1.0, 0.7]} />{[-0.4, 0.4].map((x) => <B key={x} m={m.dark} g={cyl} p={[x, 1.02, -5.4]} s={[0.3, 0.04, 0.3]} />)}{/* stove */}
    <B m={m.sign} p={[0, 2.75, -5.98]} s={[2.0, 0.6, 0.04]} />
    <B m={m.chrome} p={[-0.6, 0.55, -1.6]} s={[5.2, 1.1, 0.7]} /><B m={m.red} p={[-0.6, 1.12, -1.6]} s={[5.3, 0.05, 0.8]} />{/* counter */}
    <B m={m.glass} p={[-2.2, 1.35, -1.6]} s={[0.7, 0.4, 0.5]} /><B m={m.pie} g={cyl} p={[-2.2, 1.22, -1.6]} s={[0.4, 0.08, 0.4]} />
    {[-2.8, -1.9, -1.0, -0.1, 0.8, 1.7].map((x) => <group key={x}><B m={m.chrome} g={cyl} p={[x, 0.3, -0.85]} s={[0.06, 0.6, 0.06]} /><B m={m.red} g={cyl} p={[x, 0.62, -0.85]} s={[0.42, 0.1, 0.42]} /></group>)}
    {[-0.6, 1.6].map((z) => <group key={z}><B m={m.red} p={[3.4, 0.55, z]} s={[1.2, 1.1, 0.25]} /><B m={m.chrome} p={[3.4, 0.75, z + 0.7]} s={[1.0, 0.06, 0.9]} /></group>)}
  </group>); };

/** W2 Workshop & Garage: tool-steel blue + sawdust tan (1890s-1940s). Pegboard, bench, lathe, the invention on a stand, roll-up door. */
export const Workshop: React.FC = () => { const m = useMemo(() => ({floor: lookToon({map: rep(drawWood('#b08a5a', {planks: 6}), 2, 2)}), wall: T('#5a7a9a'), peg: lookToon({map: drawPegboard()}), wood: T('#a8784a'), steel: T('#4a5a6e'), brass: T('#c8a24a'), tan: T('#e0c49a'), door: T('#7a8a9a'), light: new THREE.MeshBasicMaterial({color: '#fff1c8', fog: false})}), []);
  return (<group>
    <Room floor={m.floor} wall={m.wall} trim="#2e3a4a" />
    <B m={m.peg} p={[-1.2, 1.9, -5.97]} s={[4.4, 1.4, 0.04]} />
    <B m={m.wood} p={[-1.2, 0.85, -5.55]} s={[4.6, 0.12, 0.8]} />{[-3.3, 0.9].map((x) => <B key={x} m={m.wood} p={[x, 0.4, -5.55]} s={[0.12, 0.8, 0.7]} />)}
    <B m={m.steel} p={[2.6, 0.55, -4.8]} s={[1.6, 0.25, 0.4]} /><B m={m.steel} g={cyl} p={[2.6, 0.85, -4.8]} s={[0.3, 1.4, 0.3]} r={[0, 0, Math.PI / 2]} /><B m={m.steel} p={[2.6, 0.25, -4.8]} s={[0.3, 0.5, 0.3]} />{/* lathe */}
    <B m={m.tan} p={[-3.0, 1.0, -2.6]} s={[1.2, 0.04, 0.9]} r={[0.5, 0, 0]} /><B m={m.wood} p={[-3.0, 0.45, -2.6]} s={[0.1, 0.9, 0.1]} />{/* drafting table */}
    {/* the invention on its stand (story sets what it is) */}
    <B m={m.wood} p={[0.6, 0.35, -2.2]} s={[1.4, 0.7, 0.9]} /><B m={m.brass} g={cyl} p={[0.3, 1.0, -2.2]} s={[0.5, 0.6, 0.5]} /><B m={m.steel} g={cyl} p={[1.0, 1.05, -2.2]} s={[0.7, 0.08, 0.7]} r={[Math.PI / 2, 0, 0]} /><B m={m.steel} p={[0.65, 1.4, -2.2]} s={[0.8, 0.08, 0.08]} />
    <B m={m.light} p={[3.98, 0.6, 0.0]} s={[0.04, 1.2, 2.6]} /><B m={m.door} p={[3.97, 2.0, 0.0]} s={[0.06, 1.7, 2.8]} />{/* roll-up door, half open: daylight underneath */}
    {[[-2.2, 0.15, -0.5], [-1.9, 0.15, -0.2]].map((p, i) => <B key={i} m={m.tan} p={p as V} s={[0.5, 0.3, 0.4]} />)}
  </group>); };

/** W3 Lab & Clinic: clinic mint + lamp amber (1840s-1950s). Bench with microscope and flasks, bottle cabinets, a ward bed + screen. */
export const Lab: React.FC = () => { const m = useMemo(() => ({floor: lookToon({map: rep(drawTiles(), 2, 2.5)}), wall: T('#bfe3d4'), white: T('#f4f1ea'), wood: T('#7a5a3a'), brass: T('#c8a24a'), dark: T('#2a2a30'), amber: new THREE.MeshBasicMaterial({color: '#ffc46a', fog: false}),
    glass: new THREE.MeshBasicMaterial({color: '#cfeef0', transparent: true, opacity: 0.55}), green: T('#5ab08a'), red: T('#c8504a'), screen: T('#e8e0cc')}), []);
  return (<group>
    <Room floor={m.floor} wall={m.wall} trim="#3f9a8c" lamp="#ffd08a" />
    {[-3.0, -1.6, -0.2].map((x) => <group key={x}><B m={m.wood} p={[x, 1.5, -5.75]} s={[1.3, 2.6, 0.45]} /><B m={m.glass} p={[x, 1.6, -5.5]} s={[1.2, 2.3, 0.04]} />
      {[0.8, 1.4, 2.0].map((y) => [-0.4, -0.1, 0.2, 0.45].map((dx, j) => <B key={y + '_' + dx} m={[m.green, m.red, m.brass, m.glass][j]} g={cyl} p={[x + dx, y, -5.7]} s={[0.12, 0.25, 0.12]} />))}</group>)}
    <B m={m.white} p={[-1.0, 0.85, -2.6]} s={[3.2, 0.1, 1.0]} /><B m={m.wood} p={[-1.0, 0.4, -2.6]} s={[3.0, 0.8, 0.9]} />
    <B m={m.dark} g={cyl} p={[-1.6, 1.05, -2.6]} s={[0.22, 0.3, 0.22]} /><B m={m.dark} g={cyl} p={[-1.55, 1.35, -2.6]} s={[0.1, 0.5, 0.1]} r={[0, 0, 0.35]} /><B m={m.brass} g={cyl} p={[-1.45, 1.62, -2.6]} s={[0.14, 0.2, 0.14]} r={[0, 0, 0.35]} />{/* microscope */}
    {[-0.6, -0.3, 0.0].map((x, i) => <group key={x}><B m={m.glass} g={sph} p={[x, 1.02, -2.5]} s={[0.22, 0.22, 0.22]} /><B m={[m.green, m.amber, m.red][i]} g={sph} p={[x, 0.98, -2.5]} s={[0.15, 0.1, 0.15]} /></group>)}
    <B m={m.amber} g={sph} p={[-1.0, 2.2, -2.6]} s={[0.3, 0.22, 0.3]} />
    <B m={m.white} p={[3.0, 0.45, -1.2]} s={[1.0, 0.25, 2.0]} /><B m={m.white} p={[3.0, 0.62, -2.0]} s={[0.8, 0.12, 0.35]} /><B m={m.dark} p={[3.0, 0.2, -1.2]} s={[0.9, 0.4, 1.8]} />{/* ward bed */}
    <B m={m.screen} p={[2.0, 0.9, -0.6]} s={[0.05, 1.6, 1.4]} />
  </group>); };

/** W4 Office & Schoolroom: paper cream + ink navy (1820s-1970s). Blackboard, desks in rows, typewriters, the teacher's desk. */
export const School: React.FC = () => { const m = useMemo(() => ({floor: lookToon({map: rep(drawWood('#9a7a52', {planks: 8}), 2, 2)}), wall: T('#f1e6cc'), navy: T('#2a3a5a'), wood: T('#8a5a32'), board: new THREE.MeshBasicMaterial({map: chalkTex(['why do bottles', 'have round bottoms?'])}), dark: T('#2a2a30'), paper: T('#fbf3e0')}), []);
  return (<group>
    <Room floor={m.floor} wall={m.wall} trim="#2a3a5a" />
    <B m={m.navy} p={[0, 0.5, -6.0]} s={[8.2, 1.0, 0.04]} />
    <B m={m.wood} p={[0, 1.9, -5.96]} s={[4.4, 1.6, 0.06]} /><B m={m.board} p={[0, 1.9, -5.92]} s={[4.1, 1.35, 0.03]} />
    <B m={m.wood} p={[-2.2, 0.45, -4.4]} s={[1.6, 0.9, 0.8]} />{/* teacher's desk */}
    {[-1.5, -0.1].map((z) => [-2.4, -0.8, 0.8, 2.4].map((x, i) => <group key={x + '_' + z}><B m={m.wood} p={[x, 0.55, z]} s={[0.9, 0.06, 0.6]} /><B m={m.dark} p={[x, 0.27, z]} s={[0.8, 0.54, 0.05]} />
      {i % 2 === 0 ? <><B m={m.dark} p={[x, 0.66, z]} s={[0.4, 0.16, 0.3]} /><B m={m.paper} p={[x, 0.82, z - 0.1]} s={[0.24, 0.2, 0.02]} /></> : <B m={m.paper} p={[x + 0.1, 0.59, z]} s={[0.3, 0.01, 0.22]} />}</group>))}
  </group>); };

/** W5 Harbour & Dock: harbour teal + rope ochre (1850s-1960s). Pier, warehouses, a ship hull + cabin, crates, a box container. */
export const Harbour: React.FC = () => { const m = useMemo(() => ({water: lookToon({color: '#2f8a92'}), plank: lookToon({map: rep(drawWood('#9a7448', {planks: 10}), 6, 1)}), brick: lookToon({map: rep(drawBrick('#8a4a32', '#c8b898'), 4, 2)}), hull: T('#7a2a2a'), white: T('#efe6d2'), ochre: T('#c8963a'), crate: T('#a8784a'),
    box: T('#3a6ea5'), dark: T('#2a2a30'), sign: plaque([['HARBOUR CO.', 1.6, '#f2e3c0']], '#27493f')}), []);
  return (<group>
    <SkyDome />
    <mesh geometry={new THREE.PlaneGeometry(400, 400)} material={m.water} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.35, 60]} />
    <B m={m.plank} p={[0, -0.1, -1.0]} s={[30, 0.3, 6]} />{[-12, -6, 0, 6, 12].map((x) => <B key={x} m={m.dark} g={cyl} p={[x, -0.4, 1.9]} s={[0.3, 1.6, 0.3]} />)}
    <B m={m.brick} p={[-6, 3, -8]} s={[10, 6, 4]} /><B m={m.brick} p={[6, 2.5, -8]} s={[9, 5, 4]} /><B m={m.sign} p={[-6, 4.8, -5.95]} s={[5, 0.9, 0.05]} />
    <group position={[-3, 0, 7]}><B m={m.hull} p={[0, 0.2, 0]} s={[9, 1.6, 2.8]} /><B m={m.white} p={[0, 1.05, 0]} s={[9.1, 0.12, 2.9]} /><B m={m.white} p={[-1.5, 1.8, 0]} s={[3, 1.4, 2.2]} /><B m={m.dark} g={cyl} p={[-1.0, 3.0, 0]} s={[0.5, 1.2, 0.5]} /></group>
    {[[2.5, 0.4, -2.5], [3.2, 0.4, -2.4], [2.85, 1.0, -2.45]].map((p, i) => <B key={i} m={m.crate} p={p as V} s={[0.65, 0.65, 0.65]} />)}
    <B m={m.box} p={[6.5, 1.25, -2.8]} s={[6, 2.5, 2.4]} />{/* the box container */}
    {[[-1.2, 0.1, -0.2], [0.2, 0.1, 0.6]].map((p, i) => <B key={i} m={m.ochre} g={cyl} p={p as V} s={[0.6, 0.18, 0.6]} />)}{/* rope coils */}
  </group>); };

/** W6 Farm & Barn: wheat gold + barn red (1830s-1940s). Field rows, barn, silo, windmill, fence, the plough. */
export const Farm: React.FC = () => { const m = useMemo(() => ({soil: T('#8a5a32'), row: T('#c8a24a'), green: T('#6a9a4a'), barn: T('#a8302a'), white: T('#f1e6cc'), roof: T('#4a3a3a'), silo: T('#c8c0b0'), wood: T('#8a6a42'), steel: T('#5a5a66'), grass: T('#9ab85a')}), []);
  return (<group>
    <SkyDome />
    <mesh geometry={new THREE.PlaneGeometry(400, 400)} material={m.grass} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow />
    <B m={m.soil} p={[6, 0.01, 4]} s={[14, 0.04, 14]} />{Array.from({length: 14}, (_, i) => <B key={i} m={i % 2 ? m.row : m.green} p={[6, 0.08, -2.5 + i * 1.0]} s={[14, 0.14, 0.45]} />)}
    <group position={[-4.5, 0, -8]}><B m={m.barn} p={[0, 2.2, 0]} s={[6, 4.4, 5]} /><B m={m.roof} g={cone} p={[0, 5.4, 0]} s={[8.6, 2.2, 7]} r={[0, Math.PI / 4, 0]} /><B m={m.white} p={[0, 1.4, 2.52]} s={[2.4, 2.8, 0.05]} /><B m={m.barn} p={[0, 1.4, 2.55]} s={[2.0, 2.4, 0.05]} /></group>
    <B m={m.silo} g={cyl} p={[0.2, 3.5, -9]} s={[2.2, 7, 2.2]} /><B m={m.roof} g={sph} p={[0.2, 7.0, -9]} s={[2.3, 1.4, 2.3]} />
    <group position={[4, 0, -10]}><B m={m.steel} p={[0, 4, 0]} s={[0.3, 8, 0.3]} />{[0, 1, 2, 3].map((k) => <B key={k} m={m.white} p={[0, 8, 0.25]} s={[0.25, 2.6, 0.05]} r={[0, 0, k * Math.PI / 4 + 0.3]} />)}</group>
    {Array.from({length: 9}, (_, i) => <B key={i} m={m.wood} p={[-6 + i * 1.5, 0.5, -3.2]} s={[0.1, 1.0, 0.1]} />)}<B m={m.wood} p={[0, 0.8, -3.2]} s={[12, 0.08, 0.06]} /><B m={m.wood} p={[0, 0.45, -3.2]} s={[12, 0.08, 0.06]} />
    <group position={[-0.5, 0, -0.5]} rotation={[0, 0.3, 0]}><B m={m.steel} p={[0, 0.25, 0]} s={[1.2, 0.08, 0.3]} r={[0, 0, -0.25]} /><B m={m.steel} p={[0.6, 0.12, 0]} s={[0.5, 0.25, 0.04]} r={[0, 0, 0.6]} /><B m={m.wood} p={[-0.9, 0.55, 0]} s={[1.0, 0.06, 0.06]} r={[0, 0, 0.5]} /></group>{/* the plough */}
  </group>); };
export const GENIUS_WORLDS: Record<string, React.FC> = {diner: Diner, workshop: Workshop, lab: Lab, school: School, harbour: Harbour, farm: Farm};
