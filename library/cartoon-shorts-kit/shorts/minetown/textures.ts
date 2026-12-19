// Hand-painted textures drawn with canvas: paving, roof tiles, plaster, the shop sign.
import * as THREE from "three";
export const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const canvas = (w: number, h: number, fn: (g: CanvasRenderingContext2D) => void, rep = false) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const rgb = (r: number, g: number, b: number, k: number) => `rgb(${Math.min(255, r * k) | 0},${Math.min(255, g * k) | 0},${Math.min(255, b * k) | 0})`;
/** paving: big slabs with darker joints, a light top edge, a few cracks (1 repeat = 4 m) */
export const paving = () => canvas(1024, 1024, (g) => {
  const r = rnd(77); g.fillStyle = "#7d7268"; g.fillRect(0, 0, 1024, 1024);
  for (let j = 0; j < 8; j++) {
    const ws = Array.from({ length: 6 }, () => 130 + r() * 80), sum = ws.reduce((a, b) => a + b, 0); let x = 0;
    for (const w0 of ws) { const w = (w0 / sum) * 1024, y = j * 128; g.fillStyle = rgb(205, 192, 174, 0.9 + r() * 0.16); g.beginPath(); g.roundRect(x + 4, y + 4, w - 8, 120, 10); g.fill();
      g.fillStyle = "rgba(255,250,235,.35)"; g.fillRect(x + 12, y + 7, w - 24, 7); g.fillStyle = "rgba(90,70,70,.16)"; g.fillRect(x + 10, y + 110, w - 20, 10);
      if (r() < 0.3) { g.strokeStyle = "rgba(80,65,60,.5)"; g.lineWidth = 4; g.beginPath(); const a = x + w * (0.2 + 0.6 * r()); g.moveTo(a, y + 8); g.lineTo(a + 14, y + 50); g.lineTo(a - 6, y + 92); g.stroke(); }
      x += w; }
  } }, true);
/** roof tiles: 8 x 8 rounded clay tiles (1 repeat = 2.4 m) */
export const tiles = () => canvas(512, 512, (g) => {
  const r = rnd(31); g.fillStyle = "#8a4632"; g.fillRect(0, 0, 512, 512);
  for (let j = 7; j >= -1; j--) for (let i = 0; i < 9; i++) { const x = i * 64 - ((j & 1) * 32), y = j * 64; g.fillStyle = rgb(212, 112, 78, 0.86 + r() * 0.26); g.beginPath(); g.roundRect(x + 3, y - 8, 58, 70, [0, 0, 28, 28]); g.fill();
    g.fillStyle = "rgba(255,225,190,.3)"; g.fillRect(x + 12, y + 2, 10, 44); g.strokeStyle = "rgba(70,25,25,.6)"; g.lineWidth = 4; g.stroke(); } }, true);
/** plaster: white with soft stains, hairline cracks and a damp foot; the wall colour multiplies it */
export const stucco = () => canvas(1024, 1024, (g) => {
  const r = rnd(9); g.fillStyle = "#fff"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 46; i++) { const x = r() * 1024, y = r() * 1024, s = 60 + r() * 170, q = g.createRadialGradient(x, y, 0, x, y, s); q.addColorStop(0, "rgba(90,70,110,.10)"); q.addColorStop(1, "rgba(90,70,110,0)"); g.fillStyle = q; g.fillRect(0, 0, 1024, 1024); }
  for (let i = 0; i < 22; i++) { g.strokeStyle = "rgba(70,50,80,.28)"; g.lineWidth = 2 + r() * 3; g.beginPath(); let x = r() * 1024, y = r() * 1024; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 70; y += 20 + r() * 40; g.lineTo(x, y); } g.stroke(); }
  const q = g.createLinearGradient(0, 1024, 0, 760); q.addColorStop(0, "rgba(60,60,90,.32)"); q.addColorStop(1, "rgba(60,60,90,0)"); g.fillStyle = q; g.fillRect(0, 760, 1024, 264); });
export const signTex = (text: string, bg: string) => canvas(1024, 320, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 320); g.strokeStyle = "#fff3d8"; g.lineWidth = 14; g.strokeRect(20, 20, 984, 280); g.fillStyle = "#fff3d8"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "900 190px 'Arial Black', Arial"; g.fillText(text, 512, 172); });
