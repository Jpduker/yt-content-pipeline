// lab-25d: 2.5D diorama street (inspired by the "2.5D pixel art" grammar: flat figures in a lit 3D set, high 3/4 view, practical lights with
// shadows, fog between depths; tilt-shift + bloom live in gen.js post). Our v3.3 colours and characters, no pixel art.
import { E, mood, layer, backdrop, rr, seg, circle, poly, glow, alpha, shade, mix, text, rng, linGrad, radGrad } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { GYf } from './world.js';
const P = (g, pts, c) => poly(g, pts, c);
function box(g, x, w, h, d, base, col, camX, lit, M, seed = 1) {   // a 3D box standing on the back row: front face + roof + one side face toward the camera centre
  const lean = Math.max(-1, Math.min(1, (x + w / 2 - camX) / 600)), sx = -lean * d * .6, top = base - h, dy = -d * .42;
  const side = sx > 0 ? [[x + w, base], [x + w + sx, base + dy], [x + w + sx, top + dy], [x + w, top]] : [[x, base], [x + sx, base + dy], [x + sx, top + dy], [x, top]];
  P(g, side, shade(col, -.32));
  P(g, [[x, top], [x + w, top], [x + w + sx, top + dy], [x + sx, top + dy]], shade(col, .22));   // roof, seen from above
  rr(g, x, top, w, h, 2); g.fillStyle = col; g.fill();
  const r = rng(seed); for (let yy = top + 26; yy < base - 70; yy += 58) for (let xx = x + 22; xx < x + w - 40; xx += 52) { const on = r() < lit; rr(g, xx, yy, 30, 36, 3); g.fillStyle = on ? M.practical : shade(col, -.25); g.fill(); if (on) glow(g, xx + 15, yy + 18, 34, M.practical, .18); }
  rr(g, x + w / 2 - 28, base - 86, 56, 86, 4); g.fillStyle = shade(col, -.45); g.fill();
}
export function lampPost(g, x, y, s, t, M) { const fl = 1 + .06 * Math.sin(t * 7 + x) + .04 * Math.sin(t * 13.3 + x * .3);
  seg(g, [[x, y], [x, y - 300 * s]], 9 * s, '#1c1420'); rr(g, x - 20 * s, y - 340 * s, 40 * s, 44 * s, 6 * s); g.fillStyle = '#2a1e26'; g.fill();
  rr(g, x - 14 * s, y - 334 * s, 28 * s, 32 * s, 4 * s); g.fillStyle = '#ffe2a8'; g.fill();
  g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y - 318 * s, 120 * s * fl, M.practical, .55); glow(g, x, y - 318 * s, 40 * s, '#fff4d8', .8); g.restore(); }
export function dio(g, t, cam, o = {}) {
  const GY = GYf(), CX = E.W / 2, camX = CX + (cam.x || 0), M = { ...mood('dusk'), sky: ['#241432', '#5e2a52', '#c45a3a', '#ffb05a'], practical: '#ffc878', key: '#ffb347', rim: '#ffb347', fog: '#7a4a6a' };
  const HY = GY - 250, lamps = o.lamps || [700, 1260];
  layer(g, cam, .1, g => { backdrop(g, M.sky); FX.sun(g, CX - 260, HY - 260, 80, '#ffe0a8', '#ff9a4a', 4); });
  layer(g, cam, .3, g => { FX.skyline(g, { x: -E.W, y: HY - 60, w: E.W * 3.6, minH: 80, maxH: 260, color: '#3a1a3a', windowColor: alpha(M.practical, .7), lit: .12, seed: 71 });
    g.fillStyle = linGrad(g, 0, HY - 260, 0, HY, [alpha(M.fog, 0), alpha(M.fog, .55)]); g.fillRect(-E.W * 2, HY - 260, E.W * 6, 262); });
  layer(g, cam, .75, g => {   // back row of 3D houses (fogged a little)
    const cols = ['#5a3448', '#6a3a40', '#4a3a5a', '#5e4038', '#4a3048', '#6a4440'];
    for (let i = 0; i < 9; i++) { const x = -700 + i * 400, w = 300 + (i % 3) * 40; box(g, x, w, 300 + ((i * 7) % 4) * 60, 280, HY + 40, cols[i % cols.length], camX, .32, M, i + 3); }
    g.fillStyle = alpha(M.fog, .22); g.fillRect(-E.W * 2, HY - 520, E.W * 6, 560); });
  layer(g, cam, 1, g => {   // the floor: perspective cobbles from the house line down past the camera
    g.fillStyle = linGrad(g, 0, HY + 40, 0, E.H + 200, ['#4a2c38', '#6a3e40', '#5a3438']); g.fillRect(-E.W * 2, HY + 40, E.W * 6, E.H * 2);
    const VPx = camX, VPy = HY - 700; g.strokeStyle = 'rgba(30,12,24,.35)'; g.lineWidth = 2;
    for (let k = 1; k < 22; k++) { const yy = HY + 40 + Math.pow(k / 21, 1.7) * (E.H + 260 - HY); g.beginPath(); g.moveTo(-E.W * 2, yy); g.lineTo(E.W * 4, yy); g.stroke(); }
    for (let k = -30; k <= 30; k++) { const xb = VPx + k * 150; g.beginPath(); g.moveTo(VPx + (xb - VPx) * .18, HY + 40); g.lineTo(VPx + (xb - VPx) * 2.4, E.H + 400); g.stroke(); }
    for (const lx of lamps) { const fl = 1 + .05 * Math.sin(t * 7 + lx); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = radGrad(g, lx, GY + 10, 0, 330 * fl, [alpha(M.practical, .42), alpha(M.practical, 0)]); g.beginPath(); g.ellipse(lx, GY + 10, 340 * fl, 110 * fl, 0, 0, 7); g.fill(); g.restore(); }
    for (const lx of lamps) lampPost(g, lx, GY - 40, 1.1, t, M);
    if (o.bench != null) { const bx = o.bench, bw = 300 * (o.benchS ?? 1); P(g, [[bx - bw / 2, GY - 84], [bx + bw / 2, GY - 84], [bx + bw / 2 - 20, GY - 110], [bx - bw / 2 + 20, GY - 110]], '#7a5444');
      rr(g, bx - bw / 2, GY - 84, bw, 16, 4); g.fillStyle = '#5a4034'; g.fill(); rr(g, bx - bw / 2 + 10, GY - 150, bw - 20, 14, 4); g.fillStyle = '#5a4034'; g.fill(); for (const dx of [-bw / 2 + 30, bw / 2 - 30]) seg(g, [[bx + dx, GY - 70], [bx + dx, GY + 4]], 10, '#1c1620'); }
    if (o.stop != null) { seg(g, [[o.stop, GY - 20], [o.stop, GY - 430]], 12, '#2a1a24'); circle(g, o.stop, GY - 450, 46, '#2a1a24'); circle(g, o.stop, GY - 450, 38, '#d8a040'); text(g, 'BUS', o.stop, GY - 448, { size: 30, font: 'Nunito', weight: 900, color: '#2a1a24' }); }
  });
  return { GY, CX, M, lamps, dio: true };
}
