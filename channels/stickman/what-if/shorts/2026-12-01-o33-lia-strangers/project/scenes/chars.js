// WI02 characters: our own heads, hair, hats and faces on top of the kit body, so a character looks the SAME in wide shots and close-ups.
// HERO RULE (Vivek, 2026-11-10, strict): the hero matches the channel image (Gemini_Generated_Image_g8xao4g8xao4g8xa.jfif):
// smooth round black head, no hair, no cap; tall white oval eyes; short thin brows; small curved smile; green hoodie, hood down around the neck,
// drawstrings; warm amber rim light. Never change it per shot.
import { E, S, circle, seg, rr, poly, glow, alpha, shade, mix, lerp } from '/engine/core.js';
import { drawFigure, headPos, POSES } from '/engine/rig2d.js';
import { CAST } from './cast.js';

const FEAT = '#f4ecdf';
// ---------- face v3: parametric, so expressions BLEND and read on a phone (JP 2026-11-11: "emotions were not conveyed") ----------
// bl brow lift · bt brow tilt (+ inner end up = sad/worried, − = angry) · ab one brow up · eh/ew eye size · lt top lid · lb bottom lid (cheeks)
// mc mouth curve (+ smile, − frown) · mw width · mo open · am crooked mouth · wob wobble · press pressed lips · tw tears welling · sw sweat · dr droop (head + shoulders)
const Z = { bl: 0, bt: 0, ab: 0, eh: 1, ew: 1, lt: 0, lb: 0, mc: .25, mw: .85, mo: 0, am: 0, wob: 0, press: 0, tw: 0, sw: 0, dr: 0 };
export const EX = {
  neutral: {}, smile: { mc: .62, mw: 1.05, lb: .14 }, happy: { mc: .95, mw: 1.12, mo: .45, lb: .5, bl: .06 }, joy: { mc: 1, mw: 1.22, mo: .75, lb: .8, bl: .12 },
  laugh: { mc: 1, mw: 1.2, mo: .95, lb: .95, lt: .1, bl: .1 }, tender: { mc: .5, mw: .92, bt: .4, bl: .05, lt: .2, lb: .18 }, relief: { mc: .45, bt: .35, lt: .4, eh: .92, dr: .15 },
  flat: { mc: 0, lt: .32, bl: -.04 }, pressed: { mc: 0, mw: .62, eh: 1.06, bl: .04, bt: .2, press: 1 }, holdback: { mc: -.1, mw: .6, press: 1, bt: .7, bl: .05, tw: .5, dr: .2 },
  surprised: { eh: 1.28, ew: 1.1, bl: .17, mo: .38, mw: .5, mc: 0 }, shocked: { eh: 1.45, ew: 1.16, bl: .24, mo: .75, mw: .62, mc: 0 }, awe: { eh: 1.32, bl: .19, mo: .25, mw: .45, mc: .2 },
  sad: { bt: .85, bl: .03, eh: .9, lt: .28, mc: -.65, mw: .8, dr: .6 }, hurt: { bt: 1.1, bl: .07, lt: .16, mc: -.5, mw: .72, wob: .7, tw: .6, dr: .45 },
  teary: { bt: 1, bl: .05, lt: .22, mc: -.3, mw: .75, wob: .5, tw: 1, dr: .35 }, cry: { bt: 1.1, lt: 1, mc: -.85, mo: .22, tw: 1, dr: .8 },
  worried: { bt: .8, bl: .06, eh: 1.06, mc: -.22, wob: .5, mw: .8, dr: .15 }, nervous: { bt: .6, bl: .05, eh: 1.1, mc: -.05, wob: .9, mw: .9, sw: 1 }, scared: { bt: .9, bl: .16, eh: 1.32, mo: .3, wob: .6, mc: -.2 },
  guilty: { bt: .7, lt: .38, mc: -.28, mw: .62, dr: .5 }, confused: { ab: .9, mc: -.12, am: .5, mw: .7 }, thinking: { ab: .55, mc: .05, mw: .6, lt: .12 },
  angry: { bt: -.9, lt: .28, mc: -.45, mw: .8, bl: -.07 }, determined: { bt: -.55, lt: .16, mc: .1, mw: .7 }, smirk: { am: 1, mc: .42, lt: .16, mw: .9 },
  sleepy: { lt: .78, mc: .1, bl: -.05, dr: .3 }, wince: { lt: .62, lb: .5, bt: .7, mc: -.3, mw: .9, wob: .4 }, tearsmile: { mc: .6, mw: 1, bt: .7, bl: .05, lb: .3, tw: .9 },
};
export const exP = e => typeof e === 'string' ? { ...Z, ...(EX[e] || {}) } : { ...Z, ...(e || {}) };
export function mixEx(a, b, k) { const A = exP(a), B = exP(b), o = {}; for (const key in Z) o[key] = A[key] + (B[key] - A[key]) * k; return o; }
export function face(g, x, y, r, o = {}) {
  const f = o.facing ?? 1, front = !!o.front, P = exP(o.ex || o.expr), name = typeof o.expr === 'string' ? o.expr : '';
  const lk = o.look || (name === 'thinking' ? [.6, -.7] : name === 'guilty' ? [0, .7] : [0, 0]), talk = o.talk || 0, ink = S().ink;
  const cx = x + (front ? 0 : f * r * .30) + lk[0] * r * .05, cy = y - r * .02 + lk[1] * r * .04 + P.dr * r * .03;
  const ey = cy - r * .12, sep = front ? r * .30 : r * .25;
  const eyes = front ? [[cx - sep, 1, -1], [cx + sep, 1, 1]] : [[cx - f * r * .2, .78, -f], [cx + f * r * .26, 1, f]];   // [x, scale, outer side]
  const lw = r * .085, col = FEAT;
  if (o.mask) { const mx = front ? cx : cx + f * r * .03; g.fillStyle = o.mask; g.beginPath(); g.ellipse(mx, ey, front ? r * .66 : r * .52, r * .26, 0, 0, 7); g.fill();   // v3.3: half mask (GREY)
    g.fillStyle = alpha('#ffffff', .12); g.beginPath(); g.ellipse(mx, ey - r * .1, front ? r * .5 : r * .4, r * .07, 0, 0, 7); g.fill(); }
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.shadowColor = 'rgba(255,252,245,.75)'; g.shadowBlur = r * .16;   // v3.2: features glow softly
  eyes.forEach(([ex0, sx, out], i) => {
    const w = r * .088 * sx * P.ew, h = r * .17 * P.eh, px = ex0 + lk[0] * r * .035, py = ey + lk[1] * r * .03;
    const lt = o.blink ? 1 : P.lt;
    // v3.2 eyes (Gemini sheets): only glowing white shapes on the black head — never ink lids or cheek circles.
    if (lt >= .95) { g.strokeStyle = col; g.lineWidth = lw * .9; g.beginPath(); g.moveTo(px - w * 1.25, py + h * .25); g.quadraticCurveTo(px, py + h * (.25 + .3 * (P.mc < 0 ? 1 : -.6)), px + w * 1.25, py + h * .25); g.stroke(); }
    else if (P.lb > .45) { g.strokeStyle = col; g.lineWidth = lw * 1.05; g.beginPath(); g.moveTo(px - w * 1.35, py + h * .35); g.quadraticCurveTo(px, py - h * .75, px + w * 1.35, py + h * .35); g.stroke(); }   // happy: ^ arcs
    else {
      const top = py - h + 2 * h * lt, bot = py + h - 2 * h * P.lb * .78, tl = P.bt * h * .5 * out;
      g.save(); g.shadowBlur = 0; g.beginPath(); g.moveTo(px - w * 2, top - tl); g.lineTo(px + w * 2, top + tl); g.lineTo(px + w * 2, bot); g.lineTo(px - w * 2, bot); g.closePath(); g.clip();
      g.fillStyle = col; g.beginPath(); g.ellipse(px, py, w, h, 0, 0, Math.PI * 2); g.fill(); g.restore();
      if (P.tw > .05) { g.fillStyle = `rgba(150,205,255,${.9 * P.tw})`; g.beginPath(); g.ellipse(px, py + h * .55, w * .75, h * .3, 0, 0, Math.PI * 2); g.fill(); }
    }
    if (o.lashes && lt < .95 && P.lb < .6) seg(g, [[px + out * w * .95, py - h * .5], [px + out * w * 1.6, py - h * .72]], lw * .5, col);
    if (o.glasses) { g.strokeStyle = alpha(col, .9); g.lineWidth = lw * .45; g.beginPath(); g.arc(ex0, ey, r * .2 * sx, 0, Math.PI * 2); g.stroke(); }
    // brow
    if (name !== 'sleepy') { const bw = r * .14 * sx, by = ey - r * (.3 + .05 * (P.eh - 1) * 4) - P.bl * r + (i === 1 ? -P.ab * r * .13 : P.ab * r * .035);
      const inner = -out, yi = by - P.bt * r * .085, yo = by + P.bt * r * .045;
      seg(g, [[ex0 + inner * bw, yi], [ex0 + out * bw, yo]], lw * .85, col); }
  });
  if (o.glasses) seg(g, [[eyes[0][0] + r * .2 * eyes[0][1] * (front ? 1 : f), ey], [eyes[1][0] - r * .2 * (front ? 1 : f), ey]], lw * .4, alpha(col, .9));
  // mouth
  const my = cy + r * .33, mx = cx + (front ? 0 : f * r * .05); let mw = r * .235 * P.mw, mo = P.mo, mc = P.mc;
  if (talk > .05) { mo = Math.max(mo * .5, .12 + .62 * talk); mw *= .78 + .1 * (1 - talk); mc *= .6; }
  const xl = mx - mw, xr = mx + mw, yl = my - mc * r * .05 + P.am * r * .02, yr = my - mc * r * .05 - P.am * r * .075, cyy = my + mc * r * .17;
  if (mo > .06) { g.fillStyle = col; g.beginPath(); g.moveTo(xl, yl); g.quadraticCurveTo(mx, my + mc * r * .06 - mo * r * .03, xr, yr); g.quadraticCurveTo(mx, cyy + mo * r * .3, xl, yl); g.closePath(); g.fill(); g.strokeStyle = col; g.lineWidth = lw * .5; g.stroke(); }
  else { g.strokeStyle = col; g.lineWidth = lw * (P.press > .5 ? 1.2 : 1); g.beginPath(); const N = 14, tt = (o.t || 0);
    for (let i = 0; i <= N; i++) { const q = i / N, xx = (1 - q) ** 2 * xl + 2 * (1 - q) * q * mx + q * q * xr, yy = (1 - q) ** 2 * yl + 2 * (1 - q) * q * cyy + q * q * yr + Math.sin(q * Math.PI * 3 + tt * 9) * P.wob * r * .022; i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); }
    g.stroke();
    if (P.press > .5) { seg(g, [[xl - r * .03, yl - r * .025], [xl, yl + r * .015]], lw * .6, col); seg(g, [[xr + r * .03, yr - r * .025], [xr, yr + r * .015]], lw * .6, col); } }
  if (P.sw > .5) { g.fillStyle = 'rgba(170,215,255,.9)'; g.beginPath(); const sx0 = cx + (front ? r * .62 : -f * r * .1), sy0 = cy - r * .52; g.moveTo(sx0, sy0 - r * .12); g.quadraticCurveTo(sx0 + r * .08, sy0 + r * .02, sx0, sy0 + r * .07); g.quadraticCurveTo(sx0 - r * .08, sy0 + r * .02, sx0, sy0 - r * .12); g.fill(); }
  if (o.tear != null && o.tear > 0) { const q = Math.min(1, o.tear), ex0 = eyes[1][0], h = r * .17 * P.eh; g.fillStyle = 'rgba(170,215,255,.95)'; const ty = ey + h * .9 + q * r * .5, tr = r * .05 * Math.min(1, q * 4);
    g.beginPath(); g.moveTo(ex0, ty - tr * 2.2); g.quadraticCurveTo(ex0 + tr * 1.3, ty, ex0, ty + tr); g.quadraticCurveTo(ex0 - tr * 1.3, ty, ex0, ty - tr * 2.2); g.fill(); }
  g.restore();
}

// ---------- hair / hats (drawn in world space around a head at (x,y) radius r) ----------
// back: -1 = behind the head is to the left. front: front-facing bust.
function tail(g, pts, w0, w1, fill) {   // tapered stroke along a quadratic (root, ctrl, tip)
  const [[x0, y0], [x1, y1], [x2, y2]] = pts, N = 18, L = [], R = [];
  for (let i = 0; i <= N; i++) { const t = i / N, x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * x1 + t * t * x2, y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * y1 + t * t * y2;
    const dx = 2 * (1 - t) * (x1 - x0) + 2 * t * (x2 - x1), dy = 2 * (1 - t) * (y1 - y0) + 2 * t * (y2 - y1), n = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * t ** .8) / 2;
    L.push([x - dy / n * w, y + dx / n * w]); R.push([x + dy / n * w, y - dx / n * w]); }
  g.fillStyle = fill; g.beginPath(); [...L, ...R.reverse()].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill();
  circle(g, x2, y2, w1 / 2, fill);
}
export const HAIR = {
  // Mira: high ponytail with a yellow scrunchie, tapered, swinging slightly; same design in wide shots and close-ups
  ponytail: { behind(g, x, y, r, back, o) { const sw = Math.sin((o.t || 0) * 2.2) * r * .06, ink = S().ink;
      const P = [[x + back * r * .62, y - r * .72], [x + back * r * 1.55, y - r * .55 + sw * .3], [x + back * r * 1.18 + sw, y + r * 1.05]];
      if (o.rim) tail(g, P.map(([a, b]) => [a + o.rim[0], b + o.rim[1]]), r * .5, r * .14, o.rimCol);
      tail(g, P, r * .5, r * .14, ink); },
    front(g, x, y, r, back, o) { const c = o.tie || '#f2c21a'; g.save(); g.translate(x + back * r * .93, y - r * .66); g.rotate(back * .9); rr(g, -r * .1, -r * .17, r * .2, r * .34, r * .08); g.fillStyle = c; g.fill(); g.fillStyle = shade(c, -.25); g.fillRect(-r * .1, -r * .02, r * .2, r * .06); g.restore(); } },
  bun: { behind(g, x, y, r, back) { circle(g, x + back * r * .55, y - r * .9, r * .42, S().ink); } },
  beanie: { front(g, x, y, r, back, o) { const c = o.color || '#f29ac0', d = shade(c, -.28), top = y - r * .5;
      g.save(); g.beginPath(); g.rect(x - r * 1.3, y - r * 1.4, r * 2.6, r * .92); g.clip(); circle(g, x - back * r * .04, y - r * .02, r * 1.07, c); g.restore();
      for (let i = -3; i <= 3; i++) seg(g, [[x + i * r * .26, top - r * .12], [x + i * r * .22, y - r * .95]], r * .035, alpha(d, .5));
      rr(g, x - r * 1.1, top - r * .16, r * 2.2, r * .24, r * .1); g.fillStyle = d; g.fill(); circle(g, x - back * r * .15, y - r * 1.12, r * .2, shade(c, .2)); } },
  headband: { behind(g, x, y, r, back) { circle(g, x + back * r * .6, y - r * .82, r * .36, S().ink); },
    front(g, x, y, r, back, o) { const c = o.color || '#8a5ad6'; g.save(); g.beginPath(); g.arc(x, y, r * 1.02, 0, Math.PI * 2); g.clip(); g.fillStyle = c; g.fillRect(x - r * 1.2, y - r * .66, r * 2.4, r * .2); g.restore(); } },
  capBack: { front(g, x, y, r, back, o) { const c = o.color || '#e8743b';
      g.save(); g.beginPath(); g.rect(x - r * 1.3, y - r * 1.4, r * 2.6, r * 1.0); g.clip(); circle(g, x, y - r * .02, r * 1.05, c); g.restore();
      if (!o.front) seg(g, [[x + back * r * .55, y - r * .42], [x + back * r * 1.5, y - r * .34]], r * .2, shade(c, -.3));
      else rr(g, x - r * .3, y - r * .5, r * .6, r * .1, r * .05), g.fillStyle = shade(c, -.3), g.fill();
      g.strokeStyle = alpha('#fff', .35); g.lineWidth = r * .06; g.beginPath(); g.arc(x, y - r * .1, r * .8, Math.PI * 1.2, Math.PI * 1.45); g.stroke(); } },
  cap: { front(g, x, y, r, back, o) { const c = o.color || '#2a2430'; g.save(); g.beginPath(); g.rect(x - r * 1.3, y - r * 1.4, r * 2.6, r * 1.0); g.clip(); circle(g, x, y, r * 1.04, c); g.restore(); if (!o.front) seg(g, [[x - back * r * .4, y - r * .42], [x - back * r * 1.4, y - r * .34]], r * .2, shade(c, -.2)); } },
  bunTop: { behind(g, x, y, r, back) { circle(g, x + back * r * .2, y - r * 1.02, r * .4, S().ink); } },
  flatcap: { front(g, x, y, r, back, o) { const c = o.color || '#2aa6a0'; g.save(); g.beginPath(); g.rect(x - r * 1.4, y - r * 1.5, r * 2.8, r * .98); g.clip(); g.fillStyle = c; g.beginPath(); g.ellipse(x - back * r * .08, y - r * .1, r * 1.12, r * 1.02, 0, 0, Math.PI * 2); g.fill(); g.restore();
      seg(g, [[x - back * r * .5, y - r * .52], [x - back * r * 1.35, y - r * .44]], r * .16, shade(c, -.3)); rr(g, x - r * 1.05, y - r * .6, r * 2.1, r * .12, r * .05); g.fillStyle = shade(c, -.25); g.fill(); } },
  peaked: { front(g, x, y, r, back, o) { const c = o.color || '#1f8a8a'; g.save(); g.beginPath(); g.rect(x - r * 1.4, y - r * 1.6, r * 2.8, r * 1.02); g.clip(); circle(g, x, y - r * .05, r * 1.08, c); g.restore();
      rr(g, x - r * 1.08, y - r * .66, r * 2.16, r * .2, r * .06); g.fillStyle = shade(c, -.4); g.fill(); seg(g, [[x - back * r * .3, y - r * .5], [x - back * r * 1.3, y - r * .4]], r * .17, '#15151c');
      circle(g, x - back * r * .1, y - r * .95, r * .1, '#ffd47e'); } },
  // v3.2 wardrobe accessories (Gemini sheets): fedora, chef hat, safety goggles, beanie+puffer hood
  fedora: { front(g, x, y, r, back, o) { const c = o.color || '#8a7660', d = shade(c, -.3), ink = '#1a1114';
      g.lineJoin = 'round'; g.fillStyle = c; g.strokeStyle = ink; g.lineWidth = r * .07;
      g.beginPath(); g.ellipse(x, y - r * .62, r * 1.45, r * .26, -back * .06, 0, 7); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(x - r * .78, y - r * .66); g.quadraticCurveTo(x - r * .8, y - r * 1.38, x - r * .2, y - r * 1.32); g.quadraticCurveTo(x, y - r * 1.2, x + r * .2, y - r * 1.32); g.quadraticCurveTo(x + r * .8, y - r * 1.38, x + r * .78, y - r * .66); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = d; g.fillRect(x - r * .78, y - r * .86, r * 1.56, r * .18); } },
  chefhat: { front(g, x, y, r, back, o) { const ink = '#1a1114'; g.fillStyle = '#f6f4f0'; g.strokeStyle = ink; g.lineWidth = r * .07;
      g.beginPath(); g.rect(x - r * .62, y - r * 1.25, r * 1.24, r * .55); g.fill(); g.stroke();
      for (const [dx, dy, rr0] of [[-.5, -1.45, .42], [0, -1.62, .48], [.5, -1.45, .42]]) { g.beginPath(); g.arc(x + dx * r, y + dy * r, rr0 * r, 0, 7); g.fill(); g.stroke(); }
      g.fillRect(x - r * .58, y - r * 1.3, r * 1.16, r * .2); } },
  goggles: { front(g, x, y, r, back, o) { const ink = '#1a1114', cx = x + (o.front ? 0 : -back * r * .3); g.strokeStyle = ink; g.lineWidth = r * .08;
      g.beginPath(); g.moveTo(x - r, y - r * .22); g.lineTo(x + r, y - r * .22); g.stroke(); g.fillStyle = 'rgba(200,225,240,.45)';
      rr(g, cx - r * .62, y - r * .4, r * 1.24, r * .38, r * .14); g.fill(); g.stroke(); } },
  // v3.1 accessories (drawn in the head's frame; neck at y + r)
  headphonesNeck: { front(g, x, y, r, back, o) { const c = o.color || '#4a8fe8', ny = y + r * (o.front ? 1.12 : 1.02);
      g.strokeStyle = shade(c, -.35); g.lineWidth = r * .1; g.beginPath(); g.ellipse(x, ny - r * .02, r * .78, r * .28, 0, Math.PI * .05, Math.PI * .95); g.stroke();
      for (const s of [-1, 1]) { g.save(); g.translate(x + s * r * .74, ny - r * .06); rr(g, -r * .2, -r * .26, r * .4, r * .52, r * .16); g.fillStyle = c; g.fill(); rr(g, -r * .12, -r * .18, r * .24, r * .36, r * .1); g.fillStyle = shade(c, -.3); g.fill(); g.restore(); } } },
  scarf: { front(g, x, y, r, back, o) { const c = o.color || '#e8743b', ny = y + r * (o.front ? 1.1 : 1.0);
      rr(g, x - r * .78, ny - r * .2, r * 1.56, r * .36, r * .16); g.fillStyle = c; g.fill(); g.fillStyle = shade(c, -.25); for (let i = -2; i <= 2; i++) g.fillRect(x + i * r * .3 - r * .03, ny - r * .18, r * .06, r * .32);
      const sx = x + (o.front ? r * .35 : back * -r * .25); rr(g, sx - r * .14, ny, r * .28, r * .85, r * .08); g.fillStyle = c; g.fill(); g.fillStyle = shade(c, -.25); g.fillRect(sx - r * .14, ny + r * .7, r * .28, r * .06); } },
  clipBun: { behind(g, x, y, r, back) { circle(g, x + back * r * .5, y - r * .86, r * .36, S().ink); },
    front(g, x, y, r, back, o) { const c = o.color || '#d8504a'; g.save(); g.translate(x + back * r * .62, y - r * .62); g.rotate(back * .7); rr(g, -r * .2, -r * .07, r * .4, r * .14, r * .06); g.fillStyle = c; g.fill(); circle(g, 0, 0, r * .08, shade(c, .3)); g.restore(); } },
  stache: { behind(g, x, y, r, back) { const c = '#b8b4b0'; for (const s of [-1, 1]) { g.fillStyle = c; g.beginPath(); g.ellipse(x + s * r * .92, y - r * .05, r * .2, r * .42, 0, 0, 7); g.fill(); } },
    front(g, x, y, r, back, o) { const c = '#625e5c', mx = x + (o.front ? 0 : -back * r * .34), my = y + r * .15;
      g.fillStyle = c; g.beginPath(); g.ellipse(mx - r * .12, my, r * .15, r * .05, .3, 0, 7); g.fill(); g.beginPath(); g.ellipse(mx + r * .12, my, r * .15, r * .05, -.3, 0, 7); g.fill(); } },
  lanyard: { front(g, x, y, r, back, o) { const c = o.color || '#1f8a8a', ny = y + r * (o.front ? 1.1 : 1.0); seg(g, [[x - r * .5, ny], [x, ny + r * 1.1]], r * .08, c); seg(g, [[x + r * .5, ny], [x, ny + r * 1.1]], r * .08, c); rr(g, x - r * .2, ny + r * 1.08, r * .4, r * .5, r * .05); g.fillStyle = '#f4f0e8'; g.fill(); } },
  curly: { behind(g, x, y, r, back) { for (let i = 0; i < 7; i++) { const a = Math.PI * (1.05 + i * .13); circle(g, x + Math.cos(a) * r * .9, y + Math.sin(a) * r * .9, r * .32, S().ink); } } },
};
// per character head spec: hair/hat + colour, lashes
export const HEAD = {
  YOU: {}, BRIGHT: {}, BRIGHT_17: {}, GREY: { mask: '#a8a8b4' }, VOLT: {}, OFFICER: { hair: 'peaked', color: '#1e2a44' }, REPORTER: { hair: 'curly', lashes: true }, MIRA_40: { hair: 'ponytail', tie: '#9a9490', lashes: true },
  TWIN: {}, YOU_FIT: { hair: 'headband', color: '#ffffff' }, YOU_40: { glasses: true }, YOU_CHEF: { hair: 'chefhat' }, YOU_STAR: { glasses: true }, YOU_TOKYO: {}, YOU_CARD: {},
  MIRA: { hair: 'ponytail', tie: '#f2c21a', lashes: true }, MIRA_EVE: { hair: 'ponytail', tie: '#f2c21a', lashes: true },
  BARISTA: { hair: 'capBack', color: '#e8743b' }, BOSS: {}, COLL: { hair: 'headband', color: '#8a5ad6', lashes: true },
  TRAIN: { hair: 'beanie', color: '#f29ac0', lashes: true },
  MIRA_HOME: { hair: 'ponytail', tie: '#f2c21a', lashes: true }, MUM: { hair: 'bunTop', lashes: true, glasses: true }, NEIGH: { hair: 'flatcap', color: '#2aa6a0' },
  DRIVER: { hair: 'peaked', color: '#1f8a8a' }, LIFT: { hair: 'curly', lashes: true }, YOU_REF: {},
  THEO: { hair: 'headphonesNeck', color: '#4a8fe8' }, DEV: { hair: 'scarf', color: '#e8743b' }, PIA: { hair: 'clipBun', color: '#d8504a', lashes: true },
  DAD: { hair: 'stache', color: '#b8b4b0', glasses: true }, INTERN: { hair: 'lanyard', color: '#1f8a8a' }, KID: { hair: 'bun', lashes: true }, SAMI: { hair: 'cap', color: '#3a6ea5' }, OMAR: {}, PIP: { hair: 'bun', lashes: true }, CLEANER: { hair: 'beanie', color: '#3a6ea5' }, GUS: { hair: 'stache' }, INES: { hair: 'curly', lashes: true }, RAJ: {}, TIA: { hair: 'clipBun', color: '#3fb950', lashes: true }, LEO: {}, DAVE: { glasses: true }, NADIA: { hair: 'bunTop', lashes: true }, ROSA: { hair: 'bun', lashes: true }, JO: { hair: 'cap', color: '#3a6ea5' }, SAM: { hair: 'curly', lashes: true }, WALT: { hair: 'flatcap', color: '#6a6a74' }, ZOE: { hair: 'bunTop', lashes: true }, ELI: {}, JAY: { hair: 'curly' }, GRANDPA: { hair: 'flatcap', color: '#5a4a3a', glasses: true }, NEW: { hair: 'lanyard', color: '#e05a9a', lashes: true }, LILA: { hair: 'bunTop', lashes: true }, MA: { hair: 'curly', lashes: true }, BRO: { hair: 'beanie', color: '#e8743b' },
  DETECTIVE: { hair: 'fedora', color: '#8a7660' }, CHEF: { hair: 'chefhat' }, SCI: { hair: 'goggles' }, PUFFER: { hair: 'beanie', color: '#4a4852' }, TRACK: {}, TEE: {},
  GRAN: { hair: 'bunTop', lashes: true, glasses: true }, KAI: { hair: 'curly' }, LIA: { hair: 'clipBun', color: '#ffd23f', lashes: true }, BEN: {},
  NOAH: { hair: 'cap', color: '#2a2430' }, ZARA: { hair: 'curly', lashes: true },
  LEO: {}, MAYA: { hair: 'bun', lashes: true }, NINA: { hair: 'curly', lashes: true }, OLI: { hair: 'cap', color: '#3a6ea5' },
  AVA: { hair: 'bun', lashes: true }, AVA_OLD: { hair: 'bunTop', lashes: true, glasses: true }, NANA: { hair: 'bunTop', lashes: true, glasses: true }, POPS: { hair: 'flatcap', color: '#6a5a4a' }, JUN: {},
  RAFA: {}, TOM: { hair: 'curly' }, LILY: { hair: 'bun', lashes: true },
  X1: {}, X2: { hair: 'cap', color: '#2a2430' }, X3: { hair: 'curly' }, X4: { hair: 'bun', lashes: true }, X5: { hair: 'beanie', color: '#3a3040' },
};


// ---------- v3.2 puppet (2026-11-17) — matches Vivek's Gemini model sheets (characters/Gemini_Generated_Image_{cj2b,tvt3,bsv2}*.jfif):
// flat MATTE black head (no shading), glowing white features, chunky outlined garments with one flat shadow tone, THIN stick limbs,
// black ball hands, and a soft peach glow just behind the whole silhouette (top-right). Same pose skeleton as the kit rig (feet y=0, ~240 tall).
export const INK = '#1a1114', OL = 2.2, HEADC = '#120a0d', GLOW = '#ffb08a', EDGE = 'rgba(240,140,95,.8)';
export const PHEAD = 37, PHEADY = -2;
const SKIN = {};
function tube(g, pts, w, col) { seg(g, pts, w + OL * 2, INK); seg(g, pts, w, col); }
function blob(g, path, col, ol = OL) { g.fillStyle = col; path(); g.fill(); g.strokeStyle = INK; g.lineWidth = ol * 2; g.lineJoin = 'round'; path(); g.stroke(); }
const STICK = 4.2;
let SILP = false; function stickLimb(g, pts, c) { if (!SILP) seg(g, pts, STICK, c); }   // no glow on the thin limbs (as in the sheets)
function wear(id, of) {
  const top = !of.top || of.top === 'none' ? 'sweater' : of.top;
  const col = !of.top || of.top === 'none' ? (of.headColor ? shade(of.headColor, -.25) : '#4a4452') : (of.color || '#4a4452');
  const pants = of.pants ?? ({ suit: col, tshirt: '#5a5272', chef: '#80808a', track: shade(col, -.05), sweater: null }[top] ?? null);
  return { top, col, pants, shorts: top === 'track' };
}
function torso(g, p, top) {   // outline path of the upper garment
  const [sx, sy] = p.sh, [hx, hy] = p.hip, W = top === 'puffer' ? 36 : top === 'hoodie' ? 31 : top === 'tshirt' ? 28 : 27;
  const bot = hy + ({ trench: 52, lab: 50, hoodie: 6, puffer: 4, suit: 14, chef: 12 }[top] ?? 2), Wb = top === 'trench' || top === 'lab' ? W + 9 : top === 'hoodie' ? W + 1 : W - 1;
  return () => { g.beginPath(); g.moveTo(sx - W, sy + 12); g.quadraticCurveTo(sx - W + 1, sy - 8, sx - 9, sy - 10); g.lineTo(sx + 9, sy - 10); g.quadraticCurveTo(sx + W - 1, sy - 8, sx + W, sy + 12);
    g.quadraticCurveTo(hx + W + 3, (sy + bot) / 2, hx + Wb, bot); g.quadraticCurveTo(hx, bot + 4, hx - Wb, bot); g.quadraticCurveTo(hx - W - 3, (sy + bot) / 2, sx - W, sy + 12); g.closePath(); };
}
function sleeveEnd(a, b, k) { return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; }
function puppetParts(g, id, o, p0, sil, mode = 'fill') {
  SILP = !!sil || mode === 'fill'; const OUT = !sil && mode === 'out';
  // front-on body (as in the sheets): spread the side-view rig's arms to the two shoulders and the legs to the two hips
  const sh = (pt, dx) => [pt[0] + dx, pt[1]], AX = 33, LX = 10;
  const hang = (h) => Math.abs(h[0] - p0.sh[0]) < 16 && h[1] > p0.sh[1] + 30, aB = hang(p0.hB) ? AX : AX * .4, aF = hang(p0.hF) ? AX : AX * .4;
  const p = { ...p0, eB: sh(p0.eB, -aB), hB: sh(p0.hB, -aB), eF: sh(p0.eF, aF), hF: sh(p0.hF, aF), kB: sh(p0.kB, -LX), fB: sh(p0.fB, -LX - 2), kF: sh(p0.kF, LX), fF: sh(p0.fF, LX + 2), shB: sh(p0.sh, -Math.min(aB, AX - 8)), shF: sh(p0.sh, Math.min(aF, AX - 8)), hipB: sh(p0.hip, -LX), hipF: sh(p0.hip, LX) };
  const of = CAST[id] || {}, { top, col, pants, shorts } = wear(id, of), C = c => sil || c, K = sil || INK, dk = shade(col, -.28);
  const longSl = !['tshirt'].includes(top), slW = top === 'puffer' ? 21 : 16;
  const T = (pts, w, c) => sil ? seg(g, pts, w + OL * 2, sil) : OUT ? seg(g, pts, w + OL * 2, INK) : seg(g, pts, w, c);
  const B = (path, c) => { const cc = sil || (OUT ? INK : c); g.fillStyle = cc; path(); g.fill(); if (sil || OUT) { g.strokeStyle = cc; g.lineWidth = OL * 2; g.lineJoin = 'round'; path(); g.stroke(); } };
  // ---- legs (far, then near)
  const leg = (h, k, ft, far) => {
    if (pants && !shorts) { T([h, k, ft], 15, C(far ? shade(pants, -.2) : pants)); B(() => { g.beginPath(); g.ellipse(ft[0] + 5, ft[1] - 3, 10, 5, 0, 0, 7); }, INK); return; }
    if (shorts) { const kn = sleeveEnd(h, k, .75); T([h, kn], 17, C(far ? shade(pants, -.2) : pants)); stickLimb(g, [kn, k, ft], K); }
    else if (OUT) seg(g, [h, k, ft], STICK, INK);
    if (OUT) seg(g, [[ft[0] - 2, ft[1] - 1.5], [ft[0] + 10, ft[1] - 1.5]], 5.5, K);
  };
  leg(p.hipB, p.kB, p.fB, true);
  // ---- far arm
  const arm = (e, h, far) => { const sc = far ? dk : col, wr = sleeveEnd(e, h, .8), S0 = far ? p.shB : p.shF;
    if (!longSl && OUT) seg(g, [sleeveEnd(S0, e, .5), e, h], STICK, INK);
    if (longSl) T([S0, e, wr], slW, C(sc)); else T([S0, sleeveEnd(S0, e, .55)], 17, C(sc));
    circle(g, h[0], h[1], 7.5 + (sil || OUT ? OL : 0), sil || INK); };
  arm(p.eB, p.hB, true);
  leg(p.hipF, p.kF, p.fF, false);
  // ---- hood roll behind the neck
  if (top === 'hoodie') B(() => { g.beginPath(); g.ellipse(p.sh[0] - 3, p.sh[1] - 8, 24, 11, -.08, 0, 7); }, C(dk));
  if (top === 'puffer') B(() => { g.beginPath(); g.ellipse(p.sh[0], p.sh[1] - 8, 26, 12, 0, 0, 7); }, C('#a8a6ae'));
  // ---- torso
  const path = torso(g, p, top); B(path, C(col));
  if (!sil && !OUT) {
    g.save(); path(); g.clip();
    g.fillStyle = dk; g.globalAlpha = .55; g.fillRect(p.sh[0] - 60, p.sh[1] - 30, 44, 220); g.globalAlpha = 1;      // one flat shadow tone on the back side
    const [sx, sy] = p.sh, [hx, hy] = p.hip;
    if (top === 'hoodie') {
      seg(g, [[sx + 1, sy - 2], [sx + 1, sy + 26]], 1.6, '#f4efe8'); seg(g, [[sx + 9, sy - 2], [sx + 9, sy + 24]], 1.6, '#f4efe8');
      seg(g, [[sx + 1, sy + 26], [sx + 1, sy + 30]], 2.6, '#f4efe8'); seg(g, [[sx + 9, sy + 24], [sx + 9, sy + 28]], 2.6, '#f4efe8');
      g.fillStyle = shade(col, -.08); g.strokeStyle = INK; g.lineWidth = 2.2; g.beginPath(); g.moveTo(hx - 24, hy + 6); g.lineTo(hx - 15, hy - 18); g.quadraticCurveTo(hx, hy - 21, hx + 15, hy - 18); g.lineTo(hx + 24, hy + 6); g.fill(); g.stroke();   // kangaroo pocket
    }
    if (top === 'suit') { poly(g, [[sx - 6, sy - 10], [sx + 10, sy - 10], [sx + 2, sy + 30]], '#f2eef2'); poly(g, [[sx, sy - 8], [sx + 5, sy - 8], [sx + 6, sy + 22], [sx + 2.5, sy + 28], [sx - 1, sy + 22]], of.color2 || '#3a6ea5');
      g.strokeStyle = INK; g.lineWidth = 1.8; g.beginPath(); g.moveTo(sx - 9, sy - 9); g.lineTo(sx + 2, sy + 34); g.lineTo(sx + 13, sy - 9); g.stroke(); g.beginPath(); g.moveTo(sx + 2, sy + 34); g.lineTo(hx + 2, hy + 14); g.stroke(); }
    if (top === 'tshirt') { g.fillStyle = INK; g.beginPath(); g.ellipse(sx + 2, sy - 10, 10, 6, 0, 0, Math.PI); g.fill(); }
    if (top === 'trench' || top === 'lab') { seg(g, [[sx + 3, sy - 6], [hx + 5, hy + 50]], 1.8, INK); poly(g, [[sx - 6, sy - 10], [sx + 3, sy + 18], [sx + 12, sy - 10]], top === 'lab' ? '#3a3a42' : shade(col, -.35));
      if (top === 'trench') { g.fillStyle = shade(col, -.3); g.fillRect(hx - 40, hy - 6, 80, 6); } }
    if (top === 'puffer') for (let k = 1; k < 4; k++) seg(g, [[sx - 40, sy + k * 22 - 4], [sx + 40, sy + k * 22 - 4]], 1.6, alpha(INK, .7));
    if (top === 'track') { seg(g, [[sx + 2, sy - 8], [hx + 2, hy + 2]], 1.6, '#e8e6ee'); }
    if (top === 'chef') { for (const yy of [8, 22, 36]) { circle(g, sx - 6, sy + yy, 1.8, INK); circle(g, sx + 10, sy + yy, 1.8, INK); } g.fillStyle = '#3a3a44'; g.fillRect(hx - 30, hy - 8, 60, 48); }
    g.restore();
  }
  // ---- hood collar sits on the shoulders, under the head
  if (top === 'hoodie') { B(() => { g.beginPath(); g.ellipse(p.sh[0], p.sh[1] - 7, 29, 13, 0, 0, 7); }, C(shade(col, -.14))); if (!sil && !OUT) { g.fillStyle = INK; g.beginPath(); g.moveTo(p.sh[0] - 7, p.sh[1] - 2); g.lineTo(p.sh[0] + 7, p.sh[1] - 2); g.lineTo(p.sh[0], p.sh[1] + 9); g.closePath(); g.fill(); } }
  // ---- near arm, neck, head
  arm(p.eF, p.hF, false);
  if (top === 'track' && !sil && !OUT) { const e = p.eF; seg(g, [[p.sh[0] + 4, p.sh[1]], sleeveEnd(e, p.hF, .75)], 1.6, '#e8e6ee'); }
  const hx = p.head[0], hy = p.head[1] + PHEADY;
  if (sil || OUT) circle(g, hx, hy, PHEAD + OL, sil || INK); else circle(g, hx, hy, PHEAD, HEADC);
}
export function puppetHead(o) { const p = o.pose || POSES.stand, s = o.s ?? 1, f = o.facing ?? 1; let x = p.head[0], y = p.head[1] + PHEADY;
  if (o.rot) { const [hx, hy] = p.hip, c = Math.cos(o.rot), sn = Math.sin(o.rot); [x, y] = [hx + (x - hx) * c - (y - hy) * sn, hy + (x - hx) * sn + (y - hy) * c]; }
  return [o.x + x * f * s, o.y + y * s, PHEAD * s]; }
export function drawPuppet(g, id, o) {
  const p = o.pose || POSES.stand, s = o.s ?? 1, f = o.facing ?? 1;
  const tf = (dx, dy) => { g.translate(o.x + dx, o.y + dy); g.scale(f * s, s); if (o.rot) { g.translate(p.hip[0], p.hip[1]); g.rotate(o.rot); g.translate(-p.hip[0], -p.hip[1]); } };
  const OF = CAST[id] || {};
  g.save();
  if (OF.cape) { g.save(); tf(0, 0); const sw = Math.sin((o.t ?? 0) * 2.2 + (o.x || 0) * .01) * 6, [sx, sy] = p.sh, [hx, hy] = p.hip;   // v3.3: cape (BRIGHT, VOLT)
    poly(g, [[sx - 14, sy - 10], [sx + 8, sy - 12], [hx - 26 + sw, hy + 62], [hx - 70 + sw * 1.6, hy + 54]], shade(OF.cape, -.12)); poly(g, [[sx - 14, sy - 10], [sx + 2, sy - 11], [hx - 46 + sw, hy + 60], [hx - 70 + sw * 1.6, hy + 54]], OF.cape); g.restore(); }
  if (o.shadow !== false && !o.rot) { g.fillStyle = 'rgba(10,4,12,.22)'; g.beginPath(); g.ellipse(o.x, o.y + 2, 38 * s, 6 * s, 0, 0, 7); g.fill(); }
  filterGroup(g, `blur(${3.2 * s}px)`, L => { L.save(); const g0 = g; g = L; tf(3.6 * s, -3 * s); puppetParts(L, id, o, p, alpha(GLOW, .7)); g = g0; L.restore(); });     // soft peach glow behind the silhouette (top-right)
  g.save(); tf(1.7 * s, -1.5 * s); puppetParts(g, id, o, p, EDGE); g.restore();                                                 // thin warm edge line (as in the sheets)
  g.save(); tf(0, 0); puppetParts(g, id, o, p, null, 'out'); puppetParts(g, id, o, p, null, 'fill');
  if (OF.emblem) { const ex = p.sh[0] + 6, ey = p.sh[1] + 34; circle(g, ex, ey, 15, INK); circle(g, ex, ey, 12.5, OF.emblemColor || '#fff1b8');   // v3.3: chest emblem
    if (OF.emblem === 'bolt') poly(g, [[ex + 2, ey - 10], [ex - 6, ey + 2], [ex, ey + 2], [ex - 3, ey + 10], [ex + 6, ey - 3], [ex, ey - 3]], INK);
    else poly(g, Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 4.2 : 9.5; return [ex + Math.cos(a) * rr, ey + Math.sin(a) * rr]; }), INK); }
  g.restore();
  g.restore();
}
// v3.2.1 speed: a canvas filter set on g re-runs for EVERY draw call (8x slower frames). filterGroup draws fn
// unfiltered into a scratch layer, then composites it once through the filter. Same look, one filter pass.
const _FL = [];
export function filterGroup(g, filter, fn) {
  if (!filter || filter === 'none') return fn(g);
  const W = g.canvas.width, H = g.canvas.height, d = filterGroup.depth = (filterGroup.depth || 0) + 1;
  try {
    let L = _FL[d];
    if (!L || L.canvas.width !== W || L.canvas.height !== H) { const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(W, H) : Object.assign(document.createElement('canvas'), { width: W, height: H }); L = _FL[d] = c.getContext('2d'); }
    L.setTransform(1, 0, 0, 1, 0, 0); L.globalAlpha = 1; L.globalCompositeOperation = 'source-over'; L.filter = 'none'; L.clearRect(0, 0, W, H); L.setTransform(g.getTransform());
    const r = fn(L), f0 = g.filter;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = (f0 && f0 !== 'none' ? f0 + ' ' : '') + filter; g.drawImage(L.canvas, 0, 0); g.restore();
    return r;
  } finally { filterGroup.depth = d - 1; }
}
// ---------- full figure: kit body + our head ----------
// v3.1: group opacity. Drawing a figure part-by-part with globalAlpha < 1 lets the neck, body and
// headphones show through the face (WI11 fading people). Draw opaque into a scratch layer, then composite once.
const _AL = [];
export function alphaGroup(g, a, fn) {
  if (a >= .999) return fn(g); if (a <= .001) return;
  const W = g.canvas.width, H = g.canvas.height, d = alphaGroup.depth = (alphaGroup.depth || 0) + 1;
  try {
    let L = _AL[d];
    if (!L || L.canvas.width !== W || L.canvas.height !== H) { const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(W, H) : Object.assign(document.createElement('canvas'), { width: W, height: H }); L = _AL[d] = c.getContext('2d'); }
    L.setTransform(1, 0, 0, 1, 0, 0); L.globalAlpha = 1; L.filter = 'none'; L.clearRect(0, 0, W, H); L.setTransform(g.getTransform()); L.filter = g.filter || 'none';
    fn(L);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'none'; g.globalAlpha *= a; g.drawImage(L.canvas, 0, 0); g.restore();
  } finally { alphaGroup.depth = d - 1; }
}
export function drawChar(g, id, fig, t = 0) {
  if (fig.alpha != null && fig.alpha < .999) return alphaGroup(g, fig.alpha, L => drawChar(L, id, { ...fig, alpha: null }, t));
  const H = HEAD[id] || {}, of = { ...CAST[id], head: 'none' }, f = fig.facing ?? 1;
  const o = { ...fig, outfit: of, expr: 'neutral', face: { brows: null } };
  const PUP = !fig.kit; const [hx, hy, hr] = PUP ? puppetHead(o) : headPos(o), rim = fig.rim, rw = (rim?.w ?? 4);
  const rimOff = rim ? [rim.dir[0] * rw * 1.2, rim.dir[1] * rw * 1.2] : null;
  const hair = H.hair && HAIR[H.hair];
  g.save(); if (fig.alpha != null) g.globalAlpha *= fig.alpha;
  if (hair?.behind) hair.behind(g, hx, hy, hr, -f, { t, rim: rimOff, rimCol: rim?.color, ...H });
  if (PUP) drawPuppet(g, id, { ...o, rimColor: rim?.color }); else { drawFigure(g, o); circle(g, hx, hy, hr * .995, S().ink); }
  const droop = exP(fig.ex || fig.expr).dr, hrot = droop * .16 * f;
  g.save(); if (fig.rot) { g.translate(hx, hy); g.rotate(fig.rot); g.translate(-hx, -hy); }   // v3.1: body rotation turns the face about the head centre (it used to swing off the head)
  if (hrot) { g.translate(hx, hy + hr); g.rotate(hrot); g.translate(-hx, -hy - hr); }
  face(g, hx, hy, hr, { facing: fig.headF ?? f, expr: fig.expr, ex: fig.ex, talk: fig.talk, blink: fig.blink, look: fig.look, lashes: H.lashes, glasses: H.glasses, mask: H.mask, tear: fig.tear, t });
  if (hair?.front) hair.front(g, hx, hy, hr, -f, { ...H, t });
  g.restore(); g.restore();
  return [hx, hy, hr];
}

// ---------- close-up bust (matches the channel image) ----------
export function bust(g, cx, cy, r, id, o = {}) {
  const H = HEAD[id] || {}, C = CAST[id] || {}, ink = S().ink, side = o.rimSide ?? 1, rc = GLOW, hairSide = o.hairSide ?? -side;
  const DR = exP(o.ex || o.expr).dr;
  g.save(); g.translate(cx, cy + DR * r * .07); g.rotate((o.tilt || 0) + DR * .07 * side);
  const sy = r * (1.02 + DR * .05), shW = r * (1.45 - DR * .06);
  // shoulders / clothes
  const torso = (fill, grow = 0) => { g.fillStyle = fill; g.beginPath(); g.moveTo(-shW - grow, r * 3.2); g.lineTo(-shW - grow, sy + r * .62); g.quadraticCurveTo(-shW * .95 - grow, sy - grow, -r * .45, sy - r * .05 - grow); g.lineTo(r * .45, sy - r * .05 - grow); g.quadraticCurveTo(shW * .95 + grow, sy - grow, shW + grow, sy + r * .62); g.lineTo(shW + grow, r * 3.2); g.closePath(); g.fill(); };
  const top = C.top, col = C.color || ink;
  g.fillStyle = ink; g.fillRect(-r * .22, r * .6, r * .44, sy - r * .45);          // neck (behind the collar)
  const hair = H.hair && HAIR[H.hair];
  if (hair?.behind) hair.behind(g, 0, 0, r, hairSide, { t: o.t, rim: [side * r * .05, -r * .02], rimCol: rc, ...H });
  // rim behind body + head
  { const g0 = g; filterGroup(g0, `blur(${r * .03}px)`, L => { g = L; L.save(); L.translate(side * r * .05, -r * .04); torso(alpha(GLOW, .85)); circle(L, 0, 0, r * 1.02, alpha(GLOW, .85)); L.restore(); }); g = g0; }
  g.fillStyle = ink; g.fillRect(-r * .22, r * .6, r * .44, sy - r * .45);
  torso(INK, r * .05);   // v3.2 ink outline
  if (top === 'hoodie') {
    torso(col); g.save(); g.beginPath(); g.rect(side > 0 ? -r * 3 : r * .55, -r, r * 2.45, r * 5); g.clip(); torso(alpha(shade(col, -.3), .5)); g.restore();
    g.fillStyle = shade(col, -.32); g.beginPath(); g.ellipse(0, sy + r * .05, r * .95, r * .34, 0, 0, Math.PI * 2); g.fill();       // hood bunched round the neck
    g.fillStyle = col; g.beginPath(); g.ellipse(0, sy + r * .18, r * .78, r * .26, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = shade(col, -.45); g.lineWidth = r * .045; g.lineCap = 'round';
    g.beginPath(); g.ellipse(0, sy + r * .1, r * .82, r * .28, 0, Math.PI * .05, Math.PI * .95); g.stroke();
    seg(g, [[-r * .2, sy + r * .3], [-r * .25, sy + r * .85]], r * .035, shade(col, -.5)); seg(g, [[r * .2, sy + r * .3], [r * .24, sy + r * .8]], r * .035, shade(col, -.5));   // drawstrings
    seg(g, [[-shW * .82, sy + r * .9], [-shW * .78, r * 3]], r * .04, shade(col, -.35)); seg(g, [[shW * .82, sy + r * .9], [shW * .78, r * 3]], r * .04, shade(col, -.35));     // seams
  } else if (top === 'trench') {
    torso(col); poly(g, [[-r * .42, sy - r * .02], [0, sy + r * .9], [r * .42, sy - r * .02]], ink);
    g.strokeStyle = shade(col, -.35); g.lineWidth = r * .05; g.beginPath(); g.moveTo(-r * .45, sy); g.lineTo(-r * .62, sy + r * .55); g.lineTo(-r * .1, sy + r * 1.1); g.moveTo(r * .45, sy); g.lineTo(r * .62, sy + r * .55); g.lineTo(r * .1, sy + r * 1.1); g.stroke();
  } else if (top === 'suit') {
    torso(col); poly(g, [[-r * .35, sy - r * .02], [0, sy + r * 1.0], [r * .35, sy - r * .02]], '#e8e4ee'); poly(g, [[-r * .08, sy + r * .02], [r * .08, sy + r * .02], [r * .1, sy + r * .85], [0, sy + r * .98], [-r * .1, sy + r * .85]], C.color2 || '#3a6ea5');
  } else if (top === 'tshirt') {
    torso(col); g.fillStyle = ink; g.beginPath(); g.ellipse(0, sy + r * .02, r * .44, r * .2, 0, 0, Math.PI); g.fill();
  } else if (top && top !== 'none') { torso(col); g.fillStyle = INK; g.beginPath(); g.ellipse(0, sy + r * .02, r * .44, r * .2, 0, 0, Math.PI); g.fill();   // v3.2: sweater/track/puffer/chef/lab busts keep their colour
    if (top === 'track') seg(g, [[0, sy + r * .15], [0, r * 3]], r * .04, '#e8e6ee'); if (top === 'puffer') for (let k = 1; k < 4; k++) seg(g, [[-shW, sy + k * r * .45], [shW, sy + k * r * .45]], r * .03, alpha(INK, .6)); }
  else torso(ink);
  circle(g, 0, 0, r * 1.03, INK); circle(g, 0, 0, r, HEADC);
  face(g, 0, 0, r, { front: true, expr: o.expr, ex: o.ex, talk: o.talk, blink: o.blink, look: o.look, lashes: H.lashes, glasses: H.glasses, mask: H.mask, tear: o.tear, t: o.t });
  if (hair?.front) hair.front(g, 0, 0, r, hairSide, { ...H, front: true, t: o.t });
  g.restore();
}
