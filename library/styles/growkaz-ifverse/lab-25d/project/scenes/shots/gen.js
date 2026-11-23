// growkaz-ifverse v3 shot builders (WI03+): blended parametric faces, head badges (numbers / teardrops), ghost text bubbles, new inserts, grade + depth of field.
// WI02 shot builders. Every shot in story/shots.json carries params.k (builder) + data; this file draws them.
// Automatic from the voice timeline: lip-sync for spoken lines, thought threads (style v2 motif) for "-T" lines.
import { E, V, S, registerShot, mood, layer, blurLayer, veil, backdrop, ease, prog, key, clamp, lerp, seg, circle, ring, rr, poly, glow, alpha, shade, text, talkAmount, FONTS, radGrad, linGrad } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, walkPose, bigFace, headPos } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { SETS, SC, GYf, F, lerpCam, table, longTable, chair, cup, steam, cafeCounter, cardboard, drawHorse as drawHorseI, dog as drawDog } from '../sets/world.js';
import { CAST, THREAD, GREEN, YELLOW } from '../cast.js';
import { cap } from './_cap.js';
import { drawChar, bust, mixEx, exP, alphaGroup, filterGroup } from '../chars.js';

const base = new URL('../../timeline/', import.meta.url);
const LINES = await (await fetch(new URL('lines.json', base))).json();
const WALL = await (await fetch(new URL('words_all.json', base))).json();
// GrowKaz kit v1.1.0 bug: brows 'worried' render as angry and 'angry' as worried. Swap them here (kit stays untouched).
const BROW = { sad: 'angry', worried: 'angry', nervous: 'angry', scared: 'angry', cry: 'angry', angry: 'worried', determined: 'worried' };
const fixFace = ex => BROW[ex] ? { brows: BROW[ex] } : undefined;
const TAGOF = id => ({ YOU_TEE: 'YOU', MIRA_EVE: 'MIRA', MIRA_HOME: 'MIRA', ROSA: 'LADY', YOU_CHEF: 'CHEF', YOU_STAR: 'FAMOUS', YOU_TOKYO: 'TOKYO', YOU_40: 'YOU', MIRA_40: 'MIRA', BRIGHT_17: 'BRIGHT', VOLT: 'VOLT' }[id] || id);
let VERT = null; const GQ = [];
// v3.1: the kit's blurLayer draws at identity (ignores the 9:16 wrapper's transform), so vertical frames got the blurred set squashed into the top half.
let _vb = null;
function vblur(g, amount, fn) { if (!VERT || amount <= .3) return blurLayer(g, amount, fn);
  const cv = g.canvas; if (!_vb || _vb.width !== cv.width || _vb.height !== cv.height) { _vb = document.createElement('canvas'); _vb.width = cv.width; _vb.height = cv.height; }
  const x = _vb.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, _vb.width, _vb.height); x.setTransform(g.getTransform()); fn(x);
  const sc = g.getTransform().a; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = `blur(${Math.max(.5, amount * sc * .9)}px)`; g.drawImage(_vb, 0, 0); g.filter = 'none'; g.restore(); }

const MOTIF = (E.shots || []).find(s => s.params?.motif)?.params.motif || 'echo';      // 'echo' (WI02 thoughts) | 'ghost' (WI03 unsent texts)
// expression sequence -> blended parameters (0.22 s cross-fade, so faces MOVE between emotions instead of popping)
function exAt(seq, t, dur) { if (!Array.isArray(seq) || !Array.isArray(seq[0])) return exP(seq || 'neutral');
  let i = 0; for (let k = 0; k < seq.length; k++) if (t / dur >= seq[k][0]) i = k; if (i === 0) return exP(seq[0][1]);
  return mixEx(seq[i - 1][1], seq[i][1], ease.inOut(clamp((t - seq[i][0] * dur) / .22))); }
function seqNum(seq, k) { if (!Array.isArray(seq)) return seq; let v = seq[0][1]; for (const [f, x] of seq) if (k >= f) v = x; return v; }
// ---------- head badges: the impossible rule, drawn the same way every time ----------
function badge(g, x, y, r, b, t, k) {   // b = { k: 'num' | 'tear', v: value | [[frac, value], ...], hot: threshold }
  if (!b) return; const v = seqNum(b.v, k), a = ease.outBack(clamp(prog(t, b.at ?? .05, (b.at ?? .05) + .35))); if (a <= 0 || v == null) return;
  const bob = Math.sin(t * 2.2 + x * .01) * r * .05, by = Math.max(y - r * 1.75 + bob, r * .8 + E.H * .065), str = String(v);   // v3.1: never above the frame / letterbox
  g.save(); g.translate(x, by); g.scale(a, a);
  if (str === '∞') g.rotate(Math.sin(t * 3.1) * .12);
  if (b.k === 'stars') { const n = Math.round(Number(v)), sz = r * .5; rr(g, -sz * 3.2, -sz * .8, sz * 6.4, sz * 1.6, sz * .5); g.fillStyle = 'rgba(18,12,22,.82)'; g.fill();
    for (let i = 0; i < 5; i++) text(g, '★', -sz * 2.4 + i * sz * 1.2, sz * .05, { size: sz * 1.2, font: 'Nunito', weight: 900, color: i < n ? '#ffd47e' : 'rgba(200,200,210,.35)' }); g.restore(); return; }
  if (b.k === 'mem') {   // WI07: a memory picture over the listener's head; "sorry" wipes it (eraser shimmer) and leaves a grey smudge
    const wa = b.wipeAt ?? 1e9, fa = b.fadeAt ?? 1e9, w = prog(t, wa, wa + .6), fd = prog(t, fa, fa + 1.6), W2 = r * 1.9, H2 = r * 1.3;
    if (w < 1 && !b.smudgeOnly) { g.save(); g.globalAlpha *= 1 - (w > .55 ? (w - .55) / .45 : 0); rr(g, -W2 / 2, -H2 / 2, W2, H2, r * .2); g.fillStyle = 'rgba(244,236,223,.95)'; g.fill(); g.strokeStyle = '#ffd47e'; g.lineWidth = r * .08; g.stroke(); memIcon(g, b.icon, r); g.restore();
      if (w > 0) { g.save(); g.globalCompositeOperation = 'lighter'; const sx = -W2 / 2 + W2 * w; g.fillStyle = linGrad(g, sx - r, 0, sx + r * .3, 0, ['rgba(255,255,255,0)', 'rgba(255,255,255,.95)']); g.fillRect(sx - r, -H2 * .7, r * 1.3, H2 * 1.4); for (let i = 0; i < 6; i++) circle(g, sx + Math.sin(i * 2.1 + t * 9) * r * .3, -H2 / 2 + i * H2 / 5, r * .07, '#fff'); g.restore(); } }
    if ((w > .4 || b.smudgeOnly) && fd < 1) { const q = b.smudgeOnly ? 1 : ease.out(prog(t, wa + .25, wa + .9)); g.save(); g.globalAlpha *= q * (1 - fd) * .85; for (const [dx, dy, rr0] of [[-.5, .05, .5], [0, -.12, .62], [.5, .05, .5], [.2, .2, .45], [-.25, .22, .42]]) { g.fillStyle = 'rgba(150,150,160,.75)'; g.beginPath(); g.arc(dx * r * (1 + fd * .6), dy * r - fd * r * .5, rr0 * r * (1 + fd * .5), 0, 7); g.fill(); } g.restore(); }
    g.restore(); return; }
  if (b.k === 'num' || b.k === 'words') { const hot = (b.hot ?? (b.k === 'words' ? 10 : null)) != null && Number(v) <= (b.hot ?? 10), col = b.k === 'words' ? (hot ? '#ff6a4a' : '#f4f0e8') : hot ? '#ff6a4a' : '#ffd47e', fs = r * (str.length > 3 ? .62 : .8), w = Math.max(r * 1.25, fs * .62 * str.length + r * .5);
    glow(g, 0, 0, r * 1.5, col, hot ? .35 : .18); rr(g, -w / 2, -r * .52, w, r * 1.04, r * .3); g.fillStyle = 'rgba(18,12,22,.82)'; g.fill(); g.strokeStyle = col; g.lineWidth = Math.max(2, r * .07); g.stroke();
    text(g, str, 0, r * .04, { size: fs, font: FONTS.ui, weight: 900, color: col }); poly(g, [[-r * .14, r * .5], [r * .14, r * .5], [0, r * .74]], col); }
  else { const col = '#6ec2ff', dr = r * .42; glow(g, 0, 0, r * 1.3, col, .28);
    g.fillStyle = col; g.beginPath(); g.moveTo(0, -dr * 1.5); g.quadraticCurveTo(dr * 1.25, dr * .35, 0, dr); g.quadraticCurveTo(-dr * 1.25, dr * .35, 0, -dr * 1.5); g.fill();
    g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-dr * .3, dr * .1, dr * .16, dr * .3, .5, 0, 7); g.fill();
    if (Number(v) > 1) { const fs = r * .62; rr(g, dr * .7, -fs * .62, fs * .62 * str.length + fs * .5, fs * 1.2, fs * .35); g.fillStyle = 'rgba(18,12,22,.85)'; g.fill(); text(g, str, dr * .7 + (fs * .62 * str.length + fs * .5) / 2, 0, { size: fs, font: FONTS.ui, weight: 900, color: '#bfe4ff' }); } }
  g.restore();
}
function memIcon(g, icon, r) { const s = r / 40; g.save(); g.scale(s, s); g.lineWidth = 5; g.strokeStyle = '#2a2228'; g.fillStyle = '#2a2228';
  if (icon === 'controller') { rr(g, -26, -12, 52, 26, 12); g.fill(); seg(g, [[-6, -14], [6, 14]], 6, '#d8504a'); seg(g, [[6, -14], [-6, 14]], 6, '#d8504a'); }
  else if (icon === 'clock') { g.beginPath(); g.arc(0, 0, 18, 0, 7); g.stroke(); seg(g, [[0, 0], [0, -12]], 4, '#2a2228'); seg(g, [[0, 0], [10, 4]], 4, '#2a2228'); }
  else if (icon === 'wallet') { rr(g, -22, -12, 44, 26, 5); g.fill(); text(g, '£?', 0, 2, { size: 16, font: 'Nunito', weight: 900, color: '#ffd47e' }); }
  else if (icon === 'scooter') { g.beginPath(); g.arc(-16, 10, 7, 0, 7); g.arc(16, 10, 7, 0, 7); g.fill(); seg(g, [[-16, 10], [16, 10]], 5, '#2a2228'); seg(g, [[14, 10], [10, -16]], 5, '#2a2228'); seg(g, [[-24, 14], [24, 4]], 5, '#d8504a'); }
  else if (icon === 'words') { text(g, '“!!”', 0, 0, { size: 26, font: 'Nunito', weight: 900, color: '#d8504a' }); }
  else { circle(g, 0, 0, 10, '#d8504a'); }
  g.restore(); }
// ---------- ghost bubble: an unsent text. Typed as it is spoken, flickering, then deleted. ----------
function ghostLine(gt) { return MOTIF === 'ghost' ? LINES.find(l => l.thought && gt > l.start - .3 && gt < l.end + 1.25) : null; }
function ghostText(l, gt) { const W = WALL.filter(w => w.line === l.id); let str = ''; for (const w of W) { if (gt >= w.t1) str += w.w + ' '; else if (gt >= w.t0) { str += w.w.slice(0, Math.ceil(w.w.length * (gt - w.t0) / Math.max(.05, w.t1 - w.t0))); break; } else break; }
  str = str.trim(); const del = prog(gt, l.end + .55, l.end + 1.05); if (del > 0) str = str.slice(0, Math.floor(str.length * (1 - del))); return [str, del]; }
function ghostBubble(g, x, y, l, gt, o = {}) {   // screen-space bubble; tail points to (x, y)
  if (VERT) { GQ.push(o.scr ? [x, y, l, gt, o] : [(x - VERT.left) * VERT.k, y * VERT.k, l, gt, o]); return; }
  const [str, del] = ghostText(l, gt), a = Math.min(ease.out(prog(gt, l.start - .3, l.start - .05)), 1 - prog(gt, l.end + 1.05, l.end + 1.25)); if (a <= 0) return;
  const sz = o.size || V(54, 60), full = l.text, wFull = Math.min(E.W * .6, measureT(g, full, sz) + sz * 1.6), lines = wrapPx(g, str || ' ', sz, wFull - sz * 1.6), nL = Math.max(lines.length, Math.ceil((measureT(g, full, sz)) / (wFull - sz * 1.6))), h = sz * 1.25 * nL + sz * .9;
  const bx = clamp(x - wFull / 2 + (o.dx || 0), 40, E.W - wFull - 40), by = clamp(y - h - (o.up ?? 46), V(70, 150), E.H * .7), fl = .86 + .14 * Math.sin(gt * 23) * Math.sin(gt * 7.3);
  g.save(); g.globalAlpha *= a * fl;
  rr(g, bx, by, wFull, h, sz * .55); g.fillStyle = 'rgba(70,76,96,.86)'; g.fill(); g.setLineDash([12, 9]); g.strokeStyle = 'rgba(235,240,252,.95)'; g.lineWidth = 4; g.stroke(); g.setLineDash([]);
  if (!o.noTail) poly(g, [[clamp(x, bx + 30, bx + wFull - 30) - 16, by + h - 1], [clamp(x, bx + 30, bx + wFull - 30) + 16, by + h - 1], [clamp(x, bx + 30, bx + wFull - 30), by + h + 22]], 'rgba(70,76,96,.86)');
  lines.forEach((ln, i) => text(g, ln, bx + sz * .8, by + sz * .45 + sz * .62 + i * sz * 1.25, { size: sz, font: 'Nunito', weight: 800, color: '#eef1f8', align: 'left' }));
  if (Math.sin(gt * 9) > 0 || del > 0) { const lw = measureT(g, lines[lines.length - 1] || '', sz); g.fillStyle = '#eef1f8'; g.fillRect(bx + sz * .8 + lw + 6, by + sz * .45 + (lines.length - 1) * sz * 1.25 + sz * .18, 4, sz * .9); }
  text(g, del > 0 ? 'deleting…' : 'not sent', bx + wFull - sz * .5, by + h + sz * .5, { size: sz * .46, font: 'Nunito', weight: 800, italic: true, color: 'rgba(225,230,245,.8)', align: 'right' });
  g.restore();
}
function measureT(g, str, sz) { g.save(); g.font = `800 ${sz}px Nunito`; const w = g.measureText(str).width; g.restore(); return w; }
function wrapPx(g, str, sz, maxW) { const out = []; let cur = ''; for (const w of str.split(' ')) { const nx = (cur + ' ' + w).trim(); if (measureT(g, nx, sz) > maxW && cur) { out.push(cur); cur = w; } else cur = nx; } out.push(cur); return out; }
function toScreen(g, x, y) { const m = g.getTransform(), p = m.transformPoint(new DOMPoint(x, y)), PX = E.PX || 1; return [p.x / PX, p.y / PX]; }
// ---------- grade: vignette + soft key bloom, on every shot (depth and a finished look) ----------
function grade(g, p) {   // v3.3 (world grade from the A6 test): plum multiply vignette + amber (light side) / plum (far side) split tone. Blacks stay black.
  const W = E.W, H = E.H, Lx = (p.lightX ?? -1) < 0 ? -1 : 1; g.save();
  g.globalCompositeOperation = 'multiply'; g.fillStyle = radGrad(g, W / 2, H * .46, H * .3, W * .82, ['rgb(255,252,252)', 'rgb(128,78,128)']); g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'soft-light'; const lg = g.createLinearGradient(Lx < 0 ? 0 : W, 0, Lx < 0 ? W : 0, H * .3);
  lg.addColorStop(0, 'rgba(255,168,72,.6)'); lg.addColorStop(.5, 'rgba(255,168,72,.14)'); lg.addColorStop(1, 'rgba(92,32,112,.4)'); g.fillStyle = lg; g.fillRect(0, 0, W, H);
  g.restore(); }

// ---------- poses ----------
const sit = POSES.sit;
const P = {
  ...POSES,
  sitHands: { ...sit, eF: [30, -112], hF: [72, -112], eB: [24, -112], hB: [64, -110] },
  sitTalk: { ...sit, eF: [28, -116], hF: [54, -142], eB: [24, -112], hB: [64, -110] },
  sitLean: { ...sit, head: [18, -176], sh: [10, -144], eF: [38, -112], hF: [78, -112], eB: [32, -112], hB: [70, -110] },
  sitSmall: { ...sit, head: [2, -172], sh: [-1, -142], eF: [10, -108], hF: [24, -96], eB: [6, -108], hB: [20, -94] },
  sitSad: { ...sit, head: [12, -166], sh: [4, -140], eF: [24, -108], hF: [60, -110], eB: [18, -108], hB: [54, -108] },
  sitLaugh: { ...sit, head: [-4, -184], sh: [-2, -148], eF: [20, -112], hF: [16, -96], eB: [14, -112], hB: [10, -94] },
  sitThink: { ...sit, eF: [30, -122], hF: [20, -160], eB: [24, -112], hB: [64, -110] },
  sitPhone: { ...sit, eF: [26, -120], hF: [34, -154], eB: [10, -110], hB: [30, -84] },
  sitWrite: { ...sit, head: [14, -174], sh: [8, -144], eF: [34, -114], hF: [76, -114], eB: [28, -114], hB: [66, -112] },
  sitReach: { ...sit, head: [16, -178], sh: [10, -146], eF: [54, -124], hF: [104, -122], eB: [24, -112], hB: [64, -110] },
  sitArms: { ...sit, eF: [20, -126], hF: [-4, -132], eB: [14, -124], hB: [4, -130] },
  sitUp: { ...sit, head: [2, -186], sh: [0, -150] },
  sitCheer: { ...sit, eF: [24, -150], hF: [40, -186], eB: [-12, -150], hB: [-20, -186] },
  pointBoth: { ...POSES.point, eB: [20, -150], hB: [42, -160] },
  phoneEar: { ...POSES.stand, eF: [28, -162], hF: [14, -204] }, standPhone: { ...POSES.phone },
  carry: { ...POSES.stand, head: [5, -206], eF: [28, -138], hF: [56, -134], eB: [24, -136], hB: [52, -130] }, hug: { ...POSES.stand, head: [15, -204], sh: [8, -172], eF: [42, -162], hF: [76, -174], eB: [38, -150], hB: [70, -160] },
};
const pose = (n, t, seed) => { const p = typeof n === 'string' ? P[n] || POSES.stand : n; return p; };
function seqVal(seq, k) { if (seq === undefined || seq === null) return undefined; if (!Array.isArray(seq) || !Array.isArray(seq[0])) return seq; let v = seq[0][1]; for (const [f, x] of seq) if (k >= f) v = x; return v; }
function poseSeq(seq, t, dur, seed) {
  if (!Array.isArray(seq)) return breathe(pose(seq || 'stand'), t, 1, seed);
  const pts = seq.map(([f, n]) => [f * dur, pose(n)]);
  return breathe(posesAt(t, pts, .28), t, 1, seed);
}
// ---------- voice timeline ----------
const linesIn = (a, b) => LINES.filter(l => l.end > a && l.start < b);
function talkFor(id, gt) { const tag = TAGOF(id); for (const l of LINES) if (!l.thought && l.tag === tag && gt > l.start - .05 && gt < l.end + .05) return talkAmount(gt, l.start, l.end); return 0; }
// v3 thought language (Vivek + Codex, 2026-11-10): no ribbon. A faint ivory "echo" outline slips off the THINKER's head and settles back,
// the background softens a little, edges darken; the words appear in the caption line in the thought style (_cap.js).
// Strong the first time (barista), fading as viewers learn the rule; none on "I miss him".
export const ECHO = { L003: .2, L008: 1, L016: .8, L019: .75, L024: .55, L028: .5, L039: .45, L041: .4, L049: .4, L052: .35, L055: .3, L057: .3, L066: 0, L081: .3, L083: .3, L088: .25, L096: .2 };
const IVORY = '#efe6d6';
function thoughtEnv(gt) { if (MOTIF === 'ghost') return [null, 0]; const l = LINES.find(l => l.thought && gt > l.start - .35 && gt < l.end + .5); if (!l) return [null, 0];
  const e = Math.min(ease.inOut(prog(gt, l.start - .35, l.start + .05)), 1 - ease.inOut(prog(gt, l.end + .05, l.end + .5))); return [l, e * (ECHO[l.id] ?? .3)]; }
function echo(g, x, y, r, line, gt, side = 1) {
  const k = ECHO[line.id] ?? .3; if (k <= 0) return;
  const q = prog(gt, line.start - .12, line.start + .6); if (q <= 0 || q >= 1) return;
  const a = Math.sin(Math.PI * q) * k, off = Math.sin(Math.PI * q) * r * .16;
  g.save(); g.globalAlpha *= a; g.strokeStyle = IVORY; g.lineWidth = Math.max(2, r * .06);
  g.beginPath(); g.arc(x + side * off, y - off * .35, r * 1.04, 0, Math.PI * 2); g.stroke();
  g.globalAlpha *= .45; g.lineWidth = Math.max(1.5, r * .035); g.beginPath(); g.arc(x + side * off * 1.9, y - off * .7, r * 1.08, 0, Math.PI * 2); g.stroke();
  g.restore();
}
function listenVignette(g, amt) { if (amt <= .01) return; g.save(); g.fillStyle = radGrad(g, E.W / 2, E.H * .48, E.H * .35, E.W * .75, ['rgba(10,4,12,0)', `rgba(10,4,12,${.42 * amt})`]); g.fillRect(0, 0, E.W, E.H); g.restore(); }
function thoughtNow(gt) { return LINES.find(l => l.thought && gt > l.start - .25 && gt < l.end + 1.1); }

// ---------- motif: thought threads ----------
function wordsUpTo(line, gt) { return WALL.filter(w => w.line === line.id && w.t0 <= gt + .02).map(w => w.w); }
function wrap(words, n = 22) { const out = []; let cur = ''; for (const w of words) { if ((cur + ' ' + w).trim().length > n && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); } if (cur) out.push(cur); return out.slice(-3); }
export function thread(g, a, b, line, gt, o = {}) {
  const col = THREAD[line.tag] || '#fff', k = ease.out(prog(gt, line.start - .2, line.start + .6)), fade = 1 - prog(gt, line.end + .4, line.end + 1.1);
  if (k <= 0 || fade <= 0) return;
  const cx = (a[0] + b[0]) / 2, cy = Math.min(a[1], b[1]) - (o.arc ?? 200);
  const pt = s => [(1 - s) ** 2 * a[0] + 2 * (1 - s) * s * cx + s * s * b[0], (1 - s) ** 2 * a[1] + 2 * (1 - s) * s * cy + s * s * b[1]];
  g.save(); g.globalAlpha *= fade; g.globalCompositeOperation = 'lighter';
  const N = 48; for (let i = 0; i < N * k; i++) { const s0 = i / N, s1 = Math.min(k, (i + 1) / N), [x0, y0] = pt(s0), [x1, y1] = pt(s1), w = (o.w ?? 9) * (1 - .6 * s0) * (1 + .15 * Math.sin(gt * 6 + i * .5));
    seg(g, [[x0, y0 + Math.sin(gt * 3 + i * .4) * 3], [x1, y1 + Math.sin(gt * 3 + i * .4 + .4) * 3]], w, alpha(col, .55)); }
  const [hx, hy] = pt(k); glow(g, hx, hy, 46, col, .7); glow(g, a[0], a[1], 70, col, .25);
  g.restore();
  if (k >= 1 && !o.noRing) { g.save(); g.globalAlpha *= fade; FX.rings(g, b[0], b[1], gt - line.start, { count: 2, r0: 20, r1: o.ringR ?? 110, speed: 1.2, color: col, a: .6, w: 3 }); g.restore(); }
  if (o.noText) return;
  const ws = wordsUpTo(line, gt); if (!ws.length) return;
  const m = g.getTransform(), pxs = m.a, tx0 = o.tx ?? a[0], ty0 = o.ty ?? (a[1] - 70);
  const dp = m.transformPoint(new DOMPoint(tx0, ty0)), PX = E.PX || 1;
  const L = wrap(ws, o.wrap ?? 22), sz = o.size ?? V(50, 58), lh = sz * 1.18;
  let sx = dp.x / PX, sy = dp.y / PX - (L.length - 1) * lh;
  const maxW = Math.max(...L.map(l => l.length)) * sz * .5;
  sx = clamp(sx, maxW / 2 + 60, E.W - maxW / 2 - 60); sy = clamp(sy, V(130, 260), E.H * .62 - (L.length - 1) * lh);
  g.save(); g.setTransform(PX, 0, 0, PX, 0, 0);
  L.forEach((s, i) => text(g, s, sx, sy + i * lh, { size: sz, font: FONTS.ui, weight: 900, italic: true, color: shade(col, .55), glow: 24, glowColor: alpha(col, .9), alpha: fade, stroke: sz * .14, strokeColor: 'rgba(20,10,20,.7)' }));
  g.restore();
}
// ---------- overlays ----------
function clockBadge(g, str, t) { const a = ease.out(prog(t, .1, .5)); rr(g, V(60, 60), V(56, 90), 150, 52, 26); g.fillStyle = `rgba(18,12,22,${.55 * a})`; g.fill(); text(g, str, V(135, 135), V(83, 117), { size: 30, font: FONTS.ui, weight: 900, color: S().ui.gold, alpha: a }); }
function rulesBadge(g, n, t, hot) { UI.badge(g, { str: `RULES ${n}`, color: hot ? S().ui.accent : S().ui.gold, a: ease.out(prog(t, 0, .3)) }); }
function freezeTint(g) { g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(80,120,255,.45)'; g.fillRect(0, 0, E.W, E.H); g.restore(); }
function fgBlur(g, kind, t, side = -1, col) {
  vblur(g, 12, g => {
    if (kind === 'shoulder') { const x = side < 0 ? -40 : E.W + 40, y = E.H + 60; g.fillStyle = col || '#0d0a10'; g.beginPath(); g.ellipse(x, y, 520, 330, 0, 0, 7); g.fill(); circle(g, x + side * -60, E.H - 330, 210, S().ink); }
    else if (kind === 'cup') { cup(g, E.W - 260, E.H + 10, 5.5, { sleeve: col }); }
    else if (kind === 'plant') { for (let k = 0; k < 8; k++) circle(g, 60 + (k * 53) % 220, E.H - 80 - (k * 71) % 300, 120, k % 2 ? '#1f3a28' : '#183022'); }
    else if (kind === 'pole') { seg(g, [[E.W * .86, -100], [E.W * .86, E.H + 100]], 60, '#8a8090'); }
    else if (kind === 'audience') { for (let k = 0; k < 14; k++) { const x = -60 + k * 150 + (k % 2) * 40, y = E.H + 40 - (k % 3) * 24; g.fillStyle = '#0d0a10'; g.beginPath(); g.ellipse(x, y + 120, 110, 140, 0, 0, 7); g.fill(); circle(g, x, y - 60, 70, '#0d0a10'); } }
    else if (kind === 'monitor') { rr(g, -120, E.H - 420, 640, 460, 20); g.fillStyle = '#0c0c14'; g.fill(); }
  });
}


// ---------- v3.1 floaters: loose objects in world space (zero gravity, drops) ----------
function floater(g, f, t, GY, p) {
  const da = p.dropAt, q = da != null ? ease.in(clamp((t - da) / .45)) : 0, lift = p.liftAt != null ? ease.out(clamp((t - p.liftAt) / .8)) : 1;
  const ry = f.y ?? -400, y0 = GY + (f.rest ?? 0), yf = lerp(y0, GY + ry + Math.sin(t * 1.3 + (f.x || 0) * .01) * 14, lift), y = lerp(yf, y0, q), rot = (f.r ?? 0) + (q < 1 ? lift * t * (f.spin ?? 0) : 0);
  g.save(); g.translate(f.x, y); g.rotate(q >= 1 ? 0 : rot); const k = f.k;
  if (k === 'paper') { rr(g, -40, -54, 80, 108, 4); g.fillStyle = '#f4efe6'; g.fill(); for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(42,58,122,.5)'; g.fillRect(-28, -38 + i * 18, 56 - i * 8, 4); } }
  else if (k === 'mug') { rr(g, -26, -60, 52, 60, 8); g.fillStyle = f.c || '#e8e2d6'; g.fill(); g.strokeStyle = f.c || '#e8e2d6'; g.lineWidth = 9; g.beginPath(); g.arc(30, -32, 16, -1.2, 1.2); g.stroke(); }
  else if (k === 'cup') { poly(g, [[-20, -70], [20, -70], [15, 0], [-15, 0]], '#f2ece4'); g.fillStyle = '#3a6ea5'; g.fillRect(-19, -46, 38, 18); rr(g, -24, -80, 48, 12, 4); g.fillStyle = '#2a2228'; g.fill(); }
  else if (k === 'plant') { poly(g, [[-36, 0], [36, 0], [46, -70], [-46, -70]], '#b8683a'); for (let i = 0; i < 5; i++) circle(g, -40 + i * 20, -100 - (i % 2) * 24, 30, '#4a7a3a'); }
  else if (k === 'laptop') { rr(g, -80, -60, 160, 100, 6); g.fillStyle = '#2a2a36'; g.fill(); rr(g, -70, -52, 140, 84, 4); g.fillStyle = f.dead ? '#111' : '#9fc0ff'; g.fill(); rr(g, -96, 38, 192, 16, 4); g.fillStyle = '#3a3a46'; g.fill(); }
  else if (k === 'tray') { rr(g, -90, -8, 180, 14, 4); g.fillStyle = '#8a6a4a'; g.fill(); for (let i = 0; i < 4; i++) { g.save(); g.translate(-66 + i * 44, -8); poly(g, [[-14, -50], [14, -50], [10, 0], [-10, 0]], '#f2ece4'); g.fillStyle = '#3a6ea5'; g.fillRect(-13, -34, 26, 12); g.restore(); } }
  else if (k === 'bin') { poly(g, [[-70, 0], [70, 0], [86, -170], [-86, -170]], '#5a6070'); for (let i = -2; i <= 2; i++) seg(g, [[i * 28, -10], [i * 34, -160]], 4, '#4a5060'); if (f.laptop) { g.save(); g.translate(10, -170); g.rotate(-.5); rr(g, -70, -90, 140, 90, 6); g.fillStyle = '#2a2a36'; g.fill(); rr(g, -60, -82, 120, 74, 4); g.fillStyle = '#111'; g.fill(); g.restore(); } }
  else if (k === 'cabinet') { rr(g, -70, -260, 140, 260, 6); g.fillStyle = '#7a8090'; g.fill(); for (let i = 0; i < 3; i++) { rr(g, -58, -248 + i * 84, 116, 72, 4); g.strokeStyle = '#5a6070'; g.lineWidth = 4; g.stroke(); seg(g, [[-16, -214 + i * 84], [16, -214 + i * 84]], 6, '#3a3f4a'); } }
  else if (k === 'coin') { const fall = f.at != null ? clamp((t - f.at) / .5) : 1, yy = lerp(-260, 0, ease.in(fall)); if (t >= (f.at ?? -1)) { glow(g, 0, yy - 20, 50, '#ffd47e', .5); g.fillStyle = '#ffc83a'; g.beginPath(); g.ellipse(0, yy - 20, 20, 20 * Math.abs(Math.cos(t * 6)) + 3, 0, 0, 7); g.fill(); } }
  else if (k === 'ash') { const q = f.at != null ? clamp((t - f.at) / 1.2) : .5; if (q > 0 && q < 1) for (let i = 0; i < 9; i++) circle(g, Math.sin(i * 2.3) * 30 * q, -q * 120 - i * 10, 10 * (1 - q) + 4, `rgba(90,86,96,${(1 - q) * .8})`); if (q > 0 && q < .3) glow(g, 0, 0, 60, '#ff6a2a', .7); }
  else if (k === 'dog') { drawDog(g, 0, 0, t, { f: f.f ?? 1, jump: false }); }
  else if (k === 'bike') { g.scale(f.f ?? 1, 1); for (const dx of [-90, 90]) { g.strokeStyle = '#2a2228'; g.lineWidth = 9; g.beginPath(); g.arc(dx, -55, 55, 0, 7); g.stroke(); } seg(g, [[-90, -55], [-10, -140], [70, -140], [90, -55]], 10, '#3a6ea5'); seg(g, [[-10, -140], [0, -55]], 10, '#3a6ea5'); seg(g, [[70, -140], [80, -175]], 8, '#2a2228'); seg(g, [[60, -175], [100, -175]], 8, '#2a2228'); rr(g, -40, -160, 50, 14, 6); g.fillStyle = '#2a2228'; g.fill(); }
  else if (k === 'cat') { g.scale(f.f ?? 1, 1); g.fillStyle = f.c || '#8a6a5a'; g.beginPath(); g.ellipse(0, -50, 46, 52, 0, 0, 7); g.fill(); circle(g, 0, -118, 34, f.c || '#8a6a5a'); poly(g, [[-30, -140], [-20, -170], [-6, -146]], f.c || '#8a6a5a'); poly(g, [[30, -140], [20, -170], [6, -146]], f.c || '#8a6a5a'); circle(g, -12, -120, 5, '#ffd47e'); circle(g, 12, -120, 5, '#ffd47e'); seg(g, [[40, -20], [80, -60 + Math.sin(t * 3) * 10]], 10, f.c || '#8a6a5a'); }
  else if (k === 'box') { cardboard(g, 0, -60, f.sc ?? 2.2, { label: f.label || '' }); }
  else if (k === 'copier') { rr(g, -130, -230, 260, 230, 10); g.fillStyle = '#c8c8d0'; g.fill(); rr(g, -120, -250, 240, 26, 6); g.fillStyle = '#9a9aa8'; g.fill(); rr(g, -90, -150, 180, 30, 4); g.fillStyle = '#5a5a68'; g.fill(); circle(g, 90, -200, 8, '#3fb950'); }
  else if (k === 'door') { rr(g, -95, -380, 190, 380, 6); g.fillStyle = '#3a2a2a'; g.fill(); const op = f.open != null ? (typeof f.open === 'number' ? f.open : .8) : 0; g.save(); g.transform(1 - op * .7, -op * .12, 0, 1, -85 * (1 - (1 - op * .7)), 0); rr(g, -85, -370, 170, 370, 4); g.fillStyle = '#8a5a3a'; g.fill(); circle(g, 60, -180, 9, '#e8c070'); g.restore(); }
  else if (k === 'plus') { const q = f.at != null ? clamp((t - f.at) / 1.2) : 0; if (t >= (f.at ?? 0) && q < 1) text(g, f.txt || '+1s', 0, -q * 160, { size: 54, font: FONTS.ui, weight: 900, color: '#ffd47e', alpha: 1 - q, glow: 14, glowColor: '#ffd47e' }); }
  else if (k === 'pigeon') { g.scale(f.f ?? 1, 1); g.fillStyle = '#7a7a88'; g.beginPath(); g.ellipse(0, -30, 40, 26, -.2, 0, 7); g.fill(); circle(g, 34, -58, 16, '#6a6a78'); poly(g, [[48, -60], [62, -54], [48, -52]], '#e8a030'); circle(g, 38, -62, 3, '#111'); seg(g, [[-6, -6], [-10, 0]], 4, '#e8a030'); seg(g, [[8, -6], [6, 0]], 4, '#e8a030'); g.fillStyle = '#5a5a68'; g.beginPath(); g.ellipse(-30, -26, 26, 12, .3, 0, 7); g.fill(); }
  else if (k === 'splash') { for (let i = 0; i < 9; i++) { g.fillStyle = '#7a4a2a'; g.beginPath(); g.ellipse(-60 + (i * 37) % 120, -20 + (i * 23) % 60, 16, 26, i, 0, 7); g.fill(); } }
  g.restore();
}

// ---------- v3.1 promise strings (O4): glowing gold string between two wrists; thin over time; snaps; a new one is tied ----------
function pstring(g, A, B, st, t, dur) {
  const k = t / dur, w = seqNum(st.w ?? 1, k), snap = st.snapAt != null ? prog(t, st.snapAt, st.snapAt + .9) : 0, tie = st.tieAt != null ? ease.out(prog(t, st.tieAt, st.tieAt + 1)) : 1;
  const hand = f => [f.x + f.facing * 40 * f.s / 1.6, f.y - (f.y - f.hy) * .5]; const a = A.x != null && A.facing != null ? hand(A) : A, b = B.facing != null ? hand(B) : B;
  const col = st.col || '#ffd47e', sag = st.sag ?? 26, wl = 9 * w;
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  if (snap <= 0) { const ex = lerp(a[0], b[0], tie), ey = lerp(a[1], b[1], tie), mx = (a[0] + ex) / 2, my = (a[1] + ey) / 2 + sag * tie + Math.sin(t * 2) * 6;
    for (const [lw, al] of [[wl * 3.2, .18], [wl * 1.6, .35], [wl * .7, 1]]) { g.strokeStyle = alpha(col, al); g.lineWidth = Math.max(1, lw); g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(mx, my, ex, ey); g.stroke(); }
    if (w < .45) for (let i = 0; i < 5; i++) { const q = (i + .5) / 5, x = (1 - q) ** 2 * a[0] + 2 * (1 - q) * q * mx + q * q * ex, y = (1 - q) ** 2 * a[1] + 2 * (1 - q) * q * my + q * q * ey; circle(g, x + Math.sin(t * 13 + i) * 5, y, 3, alpha(col, .7)); } }
  else { const d = snap * 160; for (const [p0, sgn] of [[a, 1], [b, -1]]) { const mx2 = p0[0] + sgn * (b[0] - a[0]) * .25, my2 = p0[1] + 40 + d; g.strokeStyle = alpha(col, .9 * (1 - snap * .6)); g.lineWidth = Math.max(1, wl * .7); g.beginPath(); g.moveTo(p0[0], p0[1]); g.quadraticCurveTo(mx2, my2, mx2 + sgn * 30, my2 + 60); g.stroke(); }
    if (snap < .5) glow(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag, 90, '#fff3c8', .8 * (1 - snap * 2)); }
  g.restore(); }

// ---------- v3.1 chest ring (WI08): Mira's feeling glows round YOUR chest, with a small label ----------
const FEEL = { NERVOUS: ['#ffd47e', 5], BLANK: ['#f4f0e8', 1], HAPPY: ['#ffd47e', 2], JITTERY: ['#ffb04a', 7], TERRIFIED: ['#ff6a4a', 8], ANNOYED: ['#ff8a5a', 4], WORRIED: ['#c8a8ff', 3], SAD: ['#6ea0e0', 1], SHARED: ['#9fe0ff', 1.2], PROUD: ['#ffd47e', 3], CONTENT: ['#ffe2a8', 1] };
function chestRing(g, x, y, r, c, t, k, lab = true) {
  const L = seqNum(c.v, k); if (!L) return; const [col, sp] = FEEL[L] || ['#ffd47e', 2], pulse = .5 + .5 * Math.sin(t * sp * 2), big = L === 'PROUD' ? 1.4 : 1;
  g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, r * (1.6 + .25 * pulse) * big, col, (L === 'SAD' ? .18 : .28) + .12 * pulse);
  g.strokeStyle = alpha(col, .85); g.lineWidth = Math.max(2, r * .09); g.beginPath(); g.ellipse(x, y, r * (1 + .08 * pulse) * big, r * .7 * (1 + .08 * pulse) * big, 0, 0, 7); g.stroke(); g.restore();
  if (lab && c.label !== false) { const fs = Math.max(16, r * .42), w = measureT(g, L, fs) + fs; let lx = x + r * 1.15, ly = y;
    if (VERT) { const lo = VERT.left + 14, hi = VERT.left + 1080 / VERT.k - 14;   // v3.1: keep the label inside the 9:16 crop
      if (lx + w > hi) lx = x - r * 1.15 - w; if (lx < lo) { lx = Math.max(lo, Math.min(hi - w, x - w / 2)); ly = y + r * .7 + fs * 1.1; } }
    g.save(); rr(g, lx, ly - fs * .7, w, fs * 1.4, fs * .5); g.fillStyle = 'rgba(14,8,16,.75)'; g.fill(); g.strokeStyle = alpha(col, .9); g.lineWidth = 2; g.stroke();
    text(g, L, lx + fs * .5, ly, { size: fs, font: FONTS.ui, weight: 900, color: col, align: 'left' }); g.restore(); } }
// ---------- builder: SCENE (wide / two-shot / OTS / medium) ----------

// ---------- v3.3 FX (week 29 Nov-5 Dec): robot, fire, car, aura, blackout, LIVE chip ----------
function robotFX(g, r, t, GY) { const x = r.x ?? 960, s = r.s ?? 1, st = r.at != null ? ease.out(clamp((t - r.at) / 1.2)) : 1, y = GY + (1 - st) * 300;
  g.save(); g.translate(x, y); g.scale(s, s); const c = r.c || '#241c2c'; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 0, -420, 520, '#ff5a3a', .22); g.restore();   // red haze separates it from the skyline
  poly(g, [[-150, 0], [-120, -420], [120, -420], [150, 0]], c); rr(g, -110, -600, 220, 170, 26); g.fillStyle = c; g.fill(); poly(g, [[-230, -400], [-160, -420], [-150, -150], [-210, -140]], c); poly(g, [[230, -400], [160, -420], [150, -150], [210, -140]], c);
  seg(g, [[0, -600], [0, -660]], 10, c); g.strokeStyle = 'rgba(255,140,110,.75)'; g.lineWidth = 5; rr(g, -110, -600, 220, 170, 26); g.stroke(); g.beginPath(); g.moveTo(-150, 0); g.lineTo(-120, -420); g.lineTo(120, -420); g.lineTo(150, 0); g.stroke(); circle(g, 0, -668, 14, '#e84a3a'); const on = .6 + .4 * Math.sin(t * 6);
  for (const ex of [-48, 48]) { glow(g, ex, -520, 46, '#ff5a3a', .55 * on); circle(g, ex, -520, 16, '#ffb08a'); } g.restore(); }
function fireFX(g, f, t) { const { x, y, w = 160, h = 200 } = f; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y - h * .4, w * 1.4, '#ff7a2a', .45); g.restore();
  for (let i = 0; i < 6; i++) { const ox = x + (i - 2.5) * w / 6, fl = 1 + .18 * Math.sin(t * 9 + i * 1.7), hh = h * (.55 + .45 * Math.abs(Math.sin(i * 2.1))) * fl;
    for (const [col, k] of [['#e8452a', 1], ['#ff9a2a', .7], ['#ffe08a', .4]]) { const bw = w / 7 * k, tx = ox + Math.sin(t * 5 + i) * 10 * k; g.fillStyle = col; g.beginPath(); g.moveTo(ox - bw, y); g.quadraticCurveTo(ox - bw * 1.1, y - hh * k * .55, tx, y - hh * k); g.quadraticCurveTo(ox + bw * 1.1, y - hh * k * .55, ox + bw, y); g.closePath(); g.fill(); } }
  for (let i = 0; i < 5; i++) { const q = ((t * .35 + i / 5) % 1), sx = x + Math.sin(i * 3 + t) * w * .3; circle(g, sx, y - h - q * 260, 26 + q * 40, `rgba(60,50,60,${.35 * (1 - q)})`); } }
function carFX(g, c, GY) { const { x, f = 1 } = c, col = c.c || '#c8463a', cs = c.s ?? 1.55; g.save(); g.translate(x, GY); g.scale(f * cs, cs);
  rr(g, -170, -110, 340, 80, 26); g.fillStyle = col; g.fill(); poly(g, [[-100, -110], [-60, -170], [70, -170], [110, -110]], shade(col, -.15)); poly(g, [[-82, -112], [-52, -160], [0, -160], [0, -112]], '#bfe0f0'); poly(g, [[10, -112], [10, -160], [62, -160], [92, -112]], '#bfe0f0');
  for (const wx of [-100, 100]) { circle(g, wx, -30, 34, '#1a1418'); circle(g, wx, -30, 14, '#8a8a94'); } circle(g, 160, -80, 10, '#ffe8a0'); g.restore(); }
function auraFX(g, a, col, t) { const pulse = .75 + .25 * Math.sin(t * 5 + a.x * .01), cy = a.hy + a.hr * 2.4;
  g.save(); g.globalCompositeOperation = 'lighter'; glow(g, a.x, cy, a.hr * 4.6 * pulse, col, .32); glow(g, a.hx, a.hy, a.hr * 2.2, col, .3);
  for (let i = 0; i < 9; i++) { const q = ((t * .8 + i * .137) % 1), ang = i * 2.39, rad = a.hr * (1.6 + q * 2.4); circle(g, a.x + Math.cos(ang) * rad, cy + Math.sin(ang) * rad * 1.5, 4 * (1 - q) + 1.5, alpha(col, 1 - q)); }
  g.restore(); }
function darkFX(g, d, figs, t, dur, cam) { const amt = seqVal(d.amt ?? 1, t / dur) ?? 1; if (amt <= 0) return; const L = d.light ? figs[d.light] : null;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = amt;   // device pixels: works in 16:9 and in the 9:16 crop
  if (L && L.hd) { const r = (d.r || 260) * L.hd[2], gr = g.createRadialGradient(L.hd[0], L.hd[1], r * .15, L.hd[0], L.hd[1], r); gr.addColorStop(0, 'rgba(6,4,12,0)'); gr.addColorStop(.55, 'rgba(6,4,12,.55)'); gr.addColorStop(1, 'rgba(6,4,12,.94)'); g.fillStyle = gr; }
  else g.fillStyle = 'rgba(6,4,12,.94)';
  g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); }
function liveChip(g, p, t) { const L = p.live; if (!L) return; const x = VERT ? VERT.left + 40 : 60, y = VERT ? 150 : 60, on = Math.floor(t * 1.6) % 2 === 0;
  g.save(); rr(g, x, y, 150, 58, 12); g.fillStyle = '#d8323a'; g.fill(); if (on) circle(g, x + 28, y + 29, 9, '#ffffff');
  text(g, 'LIVE', x + 92, y + 31, { size: 34, font: 'Nunito', weight: 900, color: '#ffffff' });
  if (typeof L === 'string') { rr(g, x + 160, y, Math.max(220, L.length * 19), 58, 12); g.fillStyle = 'rgba(14,10,20,.82)'; g.fill(); text(g, L, x + 160 + Math.max(220, L.length * 19) / 2, y + 31, { size: 28, font: 'Nunito', weight: 800, color: '#ffffff' }); }
  g.restore(); }


// ---------- lab-25d post: lamp-cast character shadows, tilt-shift band, bloom ----------
const _pc = []; function _cv(w, h, i) { const c = _pc[i] || (_pc[i] = document.createElement('canvas')); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c; }
function lampShadow(g, S0, x, y, s, t) { if (!S0.lamps) return; for (const lx of S0.lamps) { const d = x - lx, ad = Math.abs(d); if (ad > 950) continue;   // soft shadow thrown away from each lamp (no canvas filter: 3 stacked polys)
  const k = Math.max(.2, 1 - ad / 950), len = (120 + ad * .55) * s / 1.6, dir = Math.sign(d) || 1, rise = len * .18;
  for (const [wd, a] of [[1.5, .18], [1.0, .24], [.6, .3]]) { g.save(); g.globalAlpha = a * k; g.fillStyle = '#140a14'; g.translate(x, y + 3); g.beginPath();
    g.moveTo(-20 * s * wd, 0); g.lineTo(20 * s * wd, 0); g.lineTo(dir * len + 14 * s * wd, -rise); g.lineTo(dir * len - 14 * s * wd, -rise); g.closePath(); g.fill(); g.restore(); } } }
function post25d(g, p) { const T = p.tshift; if (!T) return; const c = g.canvas, w = c.width, h = c.height;
  const b = _cv(w, h, 0), bc = b.getContext('2d'); bc.globalCompositeOperation = 'source-over'; bc.clearRect(0, 0, w, h); bc.filter = `blur(${(T.blur ?? 9) * w / 1920}px)`; bc.drawImage(c, 0, 0); bc.filter = 'none';
  const [b0, b1] = T.band || [.42, .74], f = T.feather ?? .14; bc.globalCompositeOperation = 'destination-in'; const gr = bc.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#000'); gr.addColorStop(Math.max(0, b0 - f), '#000'); gr.addColorStop(b0, 'rgba(0,0,0,0)'); gr.addColorStop(b1, 'rgba(0,0,0,0)'); gr.addColorStop(Math.min(1, b1 + f), '#000'); gr.addColorStop(1, '#000');
  bc.fillStyle = gr; bc.fillRect(0, 0, w, h);
  const bl = _cv(w >> 2, h >> 2, 1), lc = bl.getContext('2d'); lc.clearRect(0, 0, bl.width, bl.height); lc.filter = 'brightness(.9) contrast(3.2) saturate(1.4) blur(5px)'; lc.drawImage(c, 0, 0, bl.width, bl.height); lc.filter = 'none';
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(b, 0, 0); g.globalCompositeOperation = 'lighter'; g.globalAlpha = T.bloom ?? .32; g.drawImage(bl, 0, 0, w, h); g.restore(); }

function scene(g, t, info) {
  const p = info, dur = info.dur, k = ease.inOut(clamp(t / dur)), gt = info.globalT, frozen = !!p.freeze;
  const c0 = p.cam?.[0] || [960, 560, .75], c1 = p.cam?.[1] || [c0[0] - 20, c0[1], c0[2] * 1.08];
  const cam = p.cam?.[2] ? (k < .5 ? lerpCam(F(...c0), F(...c1), ease.inOut(k * 2)) : lerpCam(F(...c1), F(...p.cam[2]), ease.inOut(k * 2 - 1))) : lerpCam(F(...c0), F(...c1), k); if (p.roll) cam.r = p.roll;
  if (!frozen) { cam.x += Math.sin(t * .7 + (p.seed || 0)) * 3 / cam.z; cam.y += Math.sin(t * .9 + 1) * 2 / cam.z; }
  const dof = p.dof ?? (cam.z >= 1.45 ? Math.min(5, (cam.z - 1.2) * 4) : 0);
  const [thL, thAmt] = frozen ? [null, 0] : thoughtEnv(gt); let S0;
  const drawSet = g => filterGroup(g, 'saturate(1.28) brightness(1.06)', L => { S0 = SETS[p.set](L, frozen ? (p.ft ?? 0) : t, cam, { ...(p.so || {}), frozen, counterAt1: p.set === 'cafe' }); });   // v3.2: no dull rooms (one filter pass, v3.2.1)
  if (thAmt > .03 || dof > .5) vblur(g, Math.max(7 * thAmt, dof), drawSet); else drawSet(g);
  const { GY, CX, M } = S0, rim = { color: (S0.MI || M).rim, dir: p.rimDir || [0, -1], w: 4 }, figs = {};
  layer(g, cam, 1, g => {
    if (p.hub) { chair(g, CX + 210, GY, -1); chair(g, CX - 210, GY, 1); }
    if (p.floaters) for (const f of p.floaters.filter(f => f.back)) floater(g, f, frozen ? (p.ft ?? 0) : t, GY, p);
    if (p.chairs) for (const [x, f] of p.chairs) chair(g, x, GY, f);
    if (p.robot) robotFX(g, p.robot, t, GY); for (const fr of p.fire || []) fireFX(g, fr, frozen ? (p.ft ?? 0) : t); for (const c of p.car || []) carFX(g, c, GY);   // v3.3
    for (const w of p.who || []) {
      const awake = w.id === p.hero || (p.awake || []).includes(w.id), wt = frozen && !awake ? (p.ft ?? 0) : t;
      let x = w.x ?? 0, ps;
      if (w.walk) { const [x0, x1, f0, f1] = w.walk, q = clamp((t / dur - f0) / (f1 - f0)); x = lerp(x0, x1, ease.inOut(q)); ps = q > 0 && q < 1 ? walkPose(t * Math.PI * 2 * (w.slow ? .65 : .9)) : poseSeq(w.pose, wt, dur, w.seed || 1); }
      else ps = poseSeq(w.pose, wt, dur, w.seed || 1);
      const y = (w.y ?? GY) + (seqVal(w.dy, t / dur) || 0), s = (w.s ?? SC), facing = seqVal(w.f, t / dur) ?? 1;
      const fig = { x, y, s, facing, outfit: CAST[w.id], pose: ps, rot: seqVal(w.rot, t / dur), expr: seqVal(w.expr, t / dur) || 'neutral', ex: exAt(w.expr, t, dur), tear: w.tear != null ? prog(t, w.tear * dur, w.tear * dur + 1.4) : undefined, look: seqVal(w.look, t / dur) || [facing * .3, 0],
        talk: frozen && !awake ? 0 : talkFor(w.id, gt), headF: seqVal(w.hf, t / dur), blink: frozen && !awake ? false : (t + (w.seed || 1) * .7) % (2.9 + (w.seed || 1) * .27) > 2.75, rim, prop: w.prop, dim: w.dim, alpha: w.fade != null ? 1 - (seqVal(w.fade, t / dur) || 0) : undefined, shadow: !/sit/.test(JSON.stringify(w.pose || '')) };
      lampShadow(g, S0, x, y, s, t);   // lab-25d
      { const gv = seqVal(w.grey, t / dur) || 0; if (gv > 0) { g.save(); g.filter = `grayscale(${gv}) brightness(${1 - .3 * gv}) contrast(${1 - .2 * gv})`; drawChar(g, w.id, fig, t); g.restore(); } else drawChar(g, w.id, fig, t); }
      if (fig.talk > .05) FX.rings(g, x + facing * 60 * s / SC, y - 190 * s, t, { count: 2, r0: 14, r1: 60, color: '#fff1e6', a: .3 });
      if (w.box) cardboard(g, x + facing * 62 * s, y - 104 * s, 1.25 * s / 1.6, { label: w.box === true ? '' : w.box });
      const [hx, hy, hr] = headPos(fig); figs[w.id] = { hx, hy, hr, x, y, s, facing, badge: w.badge, scr: toScreen(g, hx, hy - hr * 1.5) }; figs[TAGOF(w.id)] = figs[w.id];
    }
    if (p.hub) { const top = table(g, CX, GY); cup(g, CX - 40, top, 1.2, { sleeve: p.sleeve }); cup(g, CX + 60, top, 1.2, { sleeve: p.sleeve2 }); steam(g, CX - 40, top - 40, t, .3, frozen); steam(g, CX + 60, top - 40, t + .4, .3, frozen); if (p.napkin) napkinOnTable(g, CX + (p.napkinX ?? -70), top, p.napkin); }
    if (p.long) { const top = longTable(g, CX - 560, CX + 560, GY); for (const x of [CX - 380, CX - 140, CX + 160, CX + 420]) { rr(g, x - 50, top - 14, 100, 14, 4); g.fillStyle = '#d8d0c8'; g.fill(); } if (p.napkin) napkinOnTable(g, CX - 90, top, p.napkin); }
    if (p.set === 'cafe') cafeCounter(g, frozen ? 0 : t, GY, S0.M, { ...(p.so || {}), frozen });
    if (p.floaters) for (const f of p.floaters.filter(f => !f.back)) floater(g, f, frozen ? (p.ft ?? 0) : t, GY, p);
    // thought echo on the thinker (if in frame)
    if (thL && figs[thL.tag]) { const a = figs[thL.tag]; echo(g, a.hx, a.hy, a.hr, thL, gt, -a.facing); }
    for (const st of p.strings || []) { const A = Array.isArray(st.a) ? st.a : figs[st.a], B = Array.isArray(st.b) ? st.b : figs[st.b]; if (A && B) pstring(g, A, B, st, t, dur); }
    for (const w of p.who || []) if (w.badge) { const a = figs[w.id]; badge(g, a.hx, a.hy, a.hr, w.badge, t, t / dur); }
    for (const w of p.who || []) if (w.umb) { const a = figs[w.id], st = seqVal(w.umb, t / dur), ux = a.x + a.facing * 30 * a.s / 1.6, uy = a.hy - a.hr * 2.2;
      g.save(); seg(g, [[ux, a.y - (a.y - a.hy) * .45], [ux, uy]], 6, '#2a2228');
      if (st === 'open') { const q = w.umbAt != null ? ease.outBack(clamp((t - w.umbAt) / .4)) : 1; g.translate(ux, uy); g.scale(q, q); g.fillStyle = w.umbCol || '#3a6ea5'; g.beginPath(); g.moveTo(-a.hr * 2.6, 0); g.quadraticCurveTo(0, -a.hr * 2.4, a.hr * 2.6, 0); for (let i = 3; i >= -3; i--) g.quadraticCurveTo(i * a.hr * .87 + a.hr * .43, a.hr * .3, i * a.hr * .87 - a.hr * .43 + (i === -3 ? 0 : 0), 0); g.fill(); }
      else { g.translate(ux, uy); poly(g, [[-10, 0], [10, 0], [4, a.hr * 1.6], [-4, a.hr * 1.6]], w.umbCol || '#3a3f52'); }
      g.restore(); }
    for (const w of p.who || []) if (w.chest) { const a = figs[w.id]; chestRing(g, a.x + a.facing * 4, a.hy + a.hr * 2.6, a.hr * .95, w.chest, t, t / dur); }
    for (const b of p.tags || []) badge(g, b.x, b.y, b.r || 38, b, t, t / dur);
    for (const w of p.who || []) { const a = figs[w.id]; if (!a) continue; { const m = g.getTransform(), q = m.transformPoint(new DOMPoint(a.hx, a.hy)); a.hd = [q.x, q.y, Math.hypot(m.a, m.b)]; } const ac = seqVal(w.aura, t / dur); if (ac) auraFX(g, a, ac, t); }   // v3.3 aura + head screen pos
    const gl = p.ghost === false ? null : ghostLine(gt); if (gl) { const a = figs[gl.tag]; p._ghost = a ? [...toScreen(g, a.hx + a.facing * a.hr * 1.2, a.hy - a.hr * 1.3), gl] : [E.W / 2, E.H * .36, gl, true]; } else p._ghost = null;
  });
  if (p.dark) darkFX(g, p.dark, figs, t, dur, cam);   // v3.3 blackout: the lit face is the only light
  if (p.twoGhost) for (const id of ['YOU', 'MIRA']) { const a = figs[id]; if (!a) continue; const fl = .6 + .25 * Math.sin(gt * 21 + a.x), q = ease.out(prog(t, id === 'YOU' ? 1.0 : .3, id === 'YOU' ? 1.5 : .8)); if (q <= 0) continue;
    g.save(); g.globalAlpha *= fl * q; const bw = 150 * cam.z, bh = 62 * cam.z, bx = (a.sx ?? 0), [sx, sy] = [a.scr[0], a.scr[1]]; rr(g, sx - bw / 2, sy - bh, bw, bh, bh * .4); g.fillStyle = 'rgba(126,132,150,.5)'; g.fill(); g.setLineDash([9, 7]); g.strokeStyle = 'rgba(225,230,245,.8)'; g.lineWidth = 3; g.stroke(); g.setLineDash([]); text(g, '· · ·', sx, sy - bh / 2, { size: 30 * cam.z, color: '#eef1f8', weight: 900 }); g.restore(); }
  if (p._ghost) ghostBubble(g, p._ghost[0], p._ghost[1], p._ghost[2], gt, { noTail: p._ghost[3], up: p._ghost[3] ? 0 : 40, scr: !p._ghost[3] });
  if (p.rain) { FX.rain(g, t, { count: 160, color: 'rgba(190,215,255,.55)' }); veil(g, '#1a2236', .18); }
  if (frozen) { FX.drops(g, t, { count: 34, color: '#d8e4ff', rMax: 6, drift: 1.5 }); freezeTint(g); }
  if (!p.day) FX.dust(g, frozen ? 0 : t, { count: 36, color: '#ffe2bd', a: .3 });
  if (p.streak) FX.lensStreak(g, E.W / 2, E.H * .32, E.W * 1.2, '#ffe0b0', .16);
  if (p.fg) fgBlur(g, p.fg, t, p.fgSide ?? -1, p.fgCol);
  listenVignette(g, thAmt);
  if (p.recall) recall(g, t, p);
  if (p.readout) UI.readout(g, { value: p.readout, x: E.W * .92, y: E.H * .19, align: 'right', a: ease.out(prog(t, .3, .7)) });
  overlays(g, t, p);
}
function recall(g, t, p) {
  const L = p.recall.map(id => LINES.find(l => l.id === id)), y0 = E.H * .15;
  { const a = ease.out(prog(t, .1, .5)); rr(g, E.W * .14, y0 - V(50, 60), E.W * .72, V(78, 96) * (L.length - 1) + V(100, 120), 24); g.fillStyle = `rgba(16,8,18,${.55 * a})`; g.fill(); }
  L.forEach((l, i) => { const a = ease.out(prog(t, .2 + i * .35, .7 + i * .35)) * (p.dimOthers && i > 0 ? .35 : 1); if (a <= 0) return;
    text(g, '“' + l.text + '”', E.W / 2, y0 + i * V(78, 96), { size: V(44, 50), font: FONTS.ui, weight: 800, italic: true, color: i === 0 && p.hiFirst ? '#fff6e6' : IVORY, alpha: a, stroke: 6, strokeColor: 'rgba(16,8,18,.7)' }); });
}
function overlays(g, t, p) {
  post25d(g, p); if (!p.day) grade(g, p); liveChip(g, p, t);   // v3.2: daylight shots skip the night vignette (no lift: the black heads must stay black) if (p.label) { const a = Math.min(ease.out(prog(t, .15, .5)), 1 - prog(t, p.dur - .4, p.dur)); text(g, p.label, V(96, 80), E.H - V(150, 260), { size: V(34, 40), font: FONTS.ui, weight: 900, color: '#f4ecdf', align: 'left', alpha: a, stroke: 6, strokeColor: 'rgba(10,6,12,.6)', spacing: 3 }); }
  if (!VERT) { cap(g, p.globalT); vOverlay(g, t, p); }
  if (p.clock && !VERT) clockBadge(g, p.clock, t);
  if (p.rules) { const [a, b] = Array.isArray(p.rules) ? p.rules : [p.rules, p.rules]; const n = Math.round(lerp(a, b, ease.inOut(prog(t, .2, p.dur * .8)))); rulesBadge(g, n, t, n >= 20); }
  if (p.flashIn) { const q = 1 - prog(t, 0, .35); if (q > 0) { g.fillStyle = `rgba(235,242,255,${.6 * q})`; g.fillRect(0, 0, E.W, E.H); } }
}

// ---------- v3.1 screen overlays (premise text, question over the final action, freeze ring); drawn in final screen space, 16:9 or 9:16 ----------
function plate(g, str, x, y, sz, col, a, maxW) { const L = wrapPx(g, str, sz, maxW), lh = sz * 1.12, w = Math.max(...L.map(l => measureT(g, l, sz))) + sz * 1.1, h = lh * L.length + sz * .55;
  g.save(); g.globalAlpha *= a; rr(g, x - w / 2, y - h / 2, w, h, sz * .3); g.fillStyle = 'rgba(14,8,16,.78)'; g.fill(); g.strokeStyle = alpha(col, .9); g.lineWidth = 4; g.stroke();
  L.forEach((l, i) => text(g, l, x, y - h / 2 + sz * .28 + lh * (i + .5), { size: sz, font: FONTS.ui, weight: 900, color: col })); g.restore(); }
function vOverlay(g, t, p) {
  const vert = E.H > E.W, W = E.W, H = E.H, dur = p.dur;
  if (p.hookText) { const [a0, a1] = p.hookT || [0, 2.8], a = Math.min(ease.out(prog(t, a0, a0 + .15)), 1 - prog(t, a1 - .3, a1)), q = ease.outBack(prog(t, a0, a0 + .3));
    if (a > 0) { g.save(); g.translate(W / 2, vert ? 300 : 120); g.scale(q, q); plate(g, p.hookText, 0, 0, vert ? 74 : 56, '#ffd47e', a, vert ? W * .84 : W * .7); g.restore(); } }
  if (p.ask) { const at = p.ask.at ?? Math.max(0, dur - 2.2), a = ease.out(prog(t, at, at + .35));
    if (a > 0) plate(g, p.ask.text, W / 2, vert ? (p.askY ?? 300) : 130, vert ? 62 : 50, '#f4ecdf', a, vert ? W * .86 : W * .7); }
  if (p.fring) { const [f0, f1] = p.fring, q = prog(t, f0, f1); if (t >= f0 - .05 && t <= f1 + .25) { const cx = vert ? W - 130 : W - 150, cy = vert ? 580 : 150, r = vert ? 70 : 62, n = Math.max(0, Math.ceil(5 * (1 - q) - 1e-6));
      g.save(); circle(g, cx, cy, r + 8, 'rgba(14,8,16,.7)'); g.strokeStyle = 'rgba(160,190,255,.3)'; g.lineWidth = 12; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); g.strokeStyle = '#a8c8ff'; g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - q)); g.stroke();
      text(g, String(n), cx, cy + 2, { size: r * 1.05, font: FONTS.ui, weight: 900, color: '#e8f0ff' }); g.restore(); } }
  if (p.stamp) { const a = ease.out(prog(t, .05, .35)); rr(g, vert ? 40 : 60, vert ? 150 : 56, vert ? 300 : 260, 64, 30); g.fillStyle = `rgba(18,12,22,${.6 * a})`; g.fill(); text(g, p.stamp, (vert ? 40 : 60) + (vert ? 150 : 130), (vert ? 150 : 56) + 33, { size: 34, font: FONTS.ui, weight: 900, color: S().ui.gold, alpha: a }); }
}
function napkinOnTable(g, x, top, n) { g.save(); g.translate(x, top - 3); g.fillStyle = '#f4efe6'; poly(g, [[-46, 0], [46, 0], [40, -10], [-40, -10]], '#f4efe6'); g.restore(); }

// ---------- builder: FACE (giant close-up) ----------
function face(g, t, info) {
  const p = info, dur = info.dur, gt = info.globalT, k = t / dur, frozen = !!p.freeze;
  const bc = p.bgCam || [960, 520, 1.5];
  vblur(g, 14, g => SETS[p.set](g, frozen ? 0 : t, F(bc[0] - 40 * k * (p.side ?? 1), bc[1], bc[2]), { ...(p.so || {}), frozen }));
  veil(g, '#120a10', .38);
  const side = p.side ?? 1, cx = E.W / 2 + (p.dx ?? 0) + side * V(-60, 0), cy = E.H * V(p.low ? .5 : .43, .45), r = V(p.low ? 195 : 215, 250) * (1 + (p.push ?? .08) * k);   // framed like the channel image: head + hoodie collar
  const M = mood(p.set === 'office' || p.set === 'lift' ? 'interiorCool' : ['train', 'platform'].includes(p.set) || p.so?.variant === 'dusk' ? 'dusk' : p.so?.variant === 'am' && p.set === 'street' ? 'golden' : 'interiorWarm');
  const talk = frozen ? 0 : talkFor(p.who, gt), tilt = (p.tilt || 0) + Math.sin(t * 1.3) * .012;
  const ex = seqVal(p.expr, k) || 'neutral', exB = exAt(p.expr, t, dur), lk = seqVal(p.look, k) || [side * .25, 0];
  const bob = (p.bob ?? 1) * Math.sin(t * 2.1) * 4 + (p.nod ? Math.max(0, Math.sin(Math.min(1, t / .9) * Math.PI * 2)) * 22 : 0) + (p.swallow != null ? 10 * Math.sin(Math.PI * clamp((t / dur - p.swallow) / .12)) : 0);
  if (p.reflect) { g.save(); g.globalAlpha = .62; g.translate(E.W, 0); g.scale(-1, 1); }
  const fdF = seqVal(p.fade, k) || 0;   // v3.1: fade composited as one layer (alphaGroup), not per part
  const gvF = seqVal(p.grey, k) || 0; if (gvF > 0) { g.save(); g.filter = `grayscale(${gvF}) brightness(${1 - .18 * gvF})`; }
  alphaGroup(g, 1 - fdF, g => bust(g, p.reflect ? E.W - cx : cx, cy + bob, r, p.who, { expr: ex, ex: exB, talk, blink: (t % 3.3) > 3.15, look: lk, rimColor: M.rim, rimSide: side, tilt, t, tear: p.tear != null ? prog(t, p.tear * dur, p.tear * dur + 1.6) : undefined }));
  if (gvF > 0) g.restore();
  if (p.reflect) { g.restore(); veil(g, '#2a4a6a', .28); g.save(); g.globalAlpha = .5; for (const x of [E.W * .18, E.W * .82]) seg(g, [[x, 0], [x, E.H]], 26, '#1a1418'); text(g, 'KETTLE & CRUMB', E.W / 2, E.H * .2, { size: 70, weight: 700, color: 'rgba(242,230,208,.5)', spacing: 8 }); g.restore(); }
  if (p.badge) badge(g, cx, cy + bob - r * .5, r * .5, p.badge, t, k);
  if (p.chest) chestRing(g, cx, cy + bob + r * 1.3, r * .55, p.chest, t, k);
  { const gl = p.ghost === false ? null : ghostLine(gt); if (gl) ghostBubble(g, cx - side * r * (TAGOF(p.who) === gl.tag ? 2.1 : 2.4), cy - r * .15, gl, gt, { noTail: TAGOF(p.who) !== gl.tag, up: 0, size: V(52, 58) }); }
  if (talk > .05) FX.rings(g, cx + side * r * 1.05, cy, t, { count: 2, r0: 30, r1: 140, color: '#fff1e6', a: .3 });
  const [thL, thAmt] = frozen ? [null, 0] : thoughtEnv(gt);
  if (thL && TAGOF(p.who) === thL.tag) echo(g, cx, cy + bob, r, thL, gt, -side);
  listenVignette(g, thAmt * .8);
  if (p.ring) FX.rings(g, cx + side * r, cy, t, { count: 2, r0: 30, r1: 160, speed: .9, color: IVORY, a: .28, w: 2 });
  if (p.bubbles) for (let i = 0; i < 3; i++) { const q = prog(t, .3 + i * .45, .55 + i * .45), q2 = prog(t, .8 + i * .45, 1 + i * .45); if (q > 0 && q2 < 1) { const bx = cx + side * (r * 1.1 + i * 110), by = cy - r * 1.1 - i * 30; UI.bubble(g, bx, by, { w: 110 * ease.outBack(q), h: 64 * ease.outBack(q), str: String(i + 1) }); } }
  if (frozen) { FX.drops(g, t, { count: 30, color: '#d8e4ff', rMax: 6, drift: 1.2 }); freezeTint(g); }
  FX.dust(g, t, { count: 24, color: '#ffe2bd', a: .25 });
  overlays(g, t, p);
}

// ---------- builder: INSERT (hands and props, big and simple) ----------
const HAND = (g, x, y, a, len = 220, w = 46, col = S().ink) => { const c = Math.cos(a), s = Math.sin(a); seg(g, [[x - c * len * 3, y - s * len * 3], [x, y]], w * 1.25, col); seg(g, [[x, y], [x + c * len * .35, y + s * len * .35]], w, col); seg(g, [[x + c * len * .1, y + s * len * .1], [x + c * len * .32 - s * 30, y + s * len * .32 + c * 30]], w * .7, col); };
function sleeveCol(id) { return CAST[id]?.color; }
function insert(g, t, info) {
  const p = info, dur = info.dur, k = t / dur, gt = info.globalT;
  const bc = p.bgCam || [960, 700, 2.2];
  vblur(g, 16, g => SETS[p.set](g, t, F(bc[0] + 30 * k, bc[1], bc[2]), p.so || {})); veil(g, '#140c12', .32);
  const cx = E.W / 2, cy = E.H / 2, ink = S().ink;
  const tableTop = (yy = E.H * .72) => { g.fillStyle = '#2a1c20'; g.fillRect(-100, yy, E.W + 200, E.H); g.fillStyle = 'rgba(255,215,170,.25)'; g.fillRect(-100, yy, E.W + 200, 6); };
  const NAME = { BOSS: 'Boss', MUM: 'Mum', MIRA: 'Mira', PIZZA: 'Slice Palace', JO: 'Jo · group chat', SAM: 'Sam · group chat', COLL: 'Dana (work)', YOU: 'You', LIFT: 'Unknown' };
  const phone = (px, py, sc, draw, o = {}) => { g.save(); g.translate(px, py); g.rotate(o.rot ?? -.03); g.scale(sc, sc); rr(g, -200, -350, 400, 700, 44); g.fillStyle = '#0d0c12'; g.fill(); rr(g, -180, -325, 360, 650, 28); g.fillStyle = o.bg || '#161c2c'; g.fill();
    g.save(); g.beginPath(); rr(g, -180, -325, 360, 650, 28); g.clip(); draw(g); g.restore(); g.restore(); if (!o.noHand) HAND(g, px + 250 * sc, py + 330 * sc, -2.5, 210 * sc, 56 * sc); };
  const hdr = (g, name, sub) => { g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(-180, -325, 360, 78); text(g, name, 0, -288, { size: 28, font: FONTS.ui, weight: 900, color: '#e8eef8' }); if (sub) text(g, sub, 0, -262, { size: 15, font: 'Nunito', weight: 800, color: '#8a94a8' }); };
  const gbub = (g, y, str, a = 1, from) => { const w = Math.min(300, Math.max(90, measureT(g, str, 22) + 34)); g.save(); g.globalAlpha *= a; rr(g, -160, y, w, 50, 18); g.fillStyle = 'rgba(126,132,150,.45)'; g.fill(); g.setLineDash([7, 6]); g.strokeStyle = 'rgba(225,230,245,.7)'; g.lineWidth = 2; g.stroke(); g.setLineDash([]);
    text(g, str, -144, y + 26, { size: 22, font: 'Nunito', weight: 800, color: '#eef1f8', align: 'left' }); if (from) text(g, from, -156, y - 12, { size: 14, font: 'Nunito', weight: 800, color: '#8a94a8', align: 'left' }); g.restore(); };
  switch (p.ins) {
    // ----- v3.1 inserts (narrow: they also read in the 9:16 crop, ~600 px wide around the centre) -----
    case 'comments': {   // an online argument; p.count = [from, to] word counter spinning above the phone
      const n = p.count ? Math.round(lerp(p.count[0], p.count[1], ease.inOut(prog(t, .15, dur * .9)))) : null;
      phone(cx, cy + 150, 1.18, g => { hdr(g, p.ctitle || 'Hot Takes', p.csub || '1,204 comments'); const off = (t * 150) % 84, names = p.names || ['@dev', '@bunlord', '@dev', '@sausage_truth', '@dev', '@m4yo'], said = p.said || ['IT IS A SANDWICH.', 'bread + filling ≠ sandwich', 'Explain a sub then. Go on.', 'a taco is not a sandwich', 'Hinged bread. Case closed.', 'ok fine you win'];
        for (let k = 0; k < 7; k++) { const i = (k + Math.floor(t * 150 / 84)) % 6, y = -230 + k * 84 - off, me = names[i] === (p.me || '@dev'); rr(g, -160, y, 320, 66, 14); g.fillStyle = me ? '#3a2a1c' : '#2a3040'; g.fill(); text(g, names[i], -146, y + 18, { size: 15, font: 'Nunito', weight: 900, color: me ? '#e8743b' : '#8a94a8', align: 'left' }); text(g, said[i], -146, y + 44, { size: 19, font: 'Nunito', weight: 800, color: '#eef1f8', align: 'left' }); } }, { noHand: true });
      HAND(g, cx + 160 + Math.sin(t * 18) * 8, cy + 520, -2.2, 200, 56); HAND(g, cx - 170 - Math.sin(t * 17) * 8, cy + 530, -.95, 200, 56);
      if (n != null) badge(g, cx, cy - 210, 74, { k: 'words', v: n, at: 0 }, t, 0);
      break; }
    case 'contacts': {   // p.rows [[name, days]...], p.delAt (s): the top row breaks into pixels and the list slides up; p.clk [[t, 'HH:MM:SS'], ...]
      const da = p.delAt, q = da != null ? prog(t, da, da + .9) : 0, rows = p.rows || [], clk = seqNum(p.clk || [[0, '']], t);
      phone(cx, cy + (p.low ? 150 : 40), 1.3, g => { g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(-180, -325, 360, 120); text(g, clk, 0, -262, { size: 46, font: FONTS.ui, weight: 900, color: '#e8eef8' }); text(g, 'Contacts', -150, -222, { size: 18, font: 'Nunito', weight: 900, color: '#8a94a8', align: 'left' });
        rows.forEach(([name, days], i) => { const y0 = -180 + i * 92 - (q > 0 ? 92 * ease.inOut(prog(t, da + .5, da + 1.1)) : 0), top = (q > .99 ? i === 1 : i === 0), dying = i === 0 && q > 0;
          if (dying && q >= 1) return; const pulse = top && !dying ? .5 + .5 * Math.sin(t * 7) : 0;
          const lim = VERT ? (790 - (cy + (p.low ? 150 : 40))) / 1.3 : 1e9, cut = clamp(1 - (y0 + 78 - lim) / 46);   // v3.1: in 9:16 rows fade out above the caption band
          if (cut <= 0) return; g.save(); g.globalAlpha *= (dying ? 1 - q : 1) * cut; rr(g, -165, y0, 330, 78, 14); g.fillStyle = pulse ? `rgba(255,90,70,${.18 + .3 * pulse})` : 'rgba(255,255,255,.05)'; g.fill(); if (pulse) { g.strokeStyle = `rgba(255,106,74,${.6 + .4 * pulse})`; g.lineWidth = 3; g.stroke(); }
          circle(g, -128, y0 + 39, 26, ['#5a7ac0', '#c8945a', '#8a5ad6', '#3fb950', '#e8743b'][i % 5]); text(g, name[0], -128, y0 + 40, { size: 24, font: FONTS.ui, weight: 900, color: '#fff' });
          text(g, name, -88, y0 + 30, { size: 24, font: FONTS.ui, weight: 900, color: '#eef1f8', align: 'left' }); text(g, days, -88, y0 + 56, { size: 16, font: 'Nunito', weight: 800, color: pulse ? '#ffb0a0' : '#8a94a8', align: 'left' }); g.restore();
          if (dying) for (let k = 0; k < 46; k++) { const px = -150 + (k * 37) % 300, py = y0 + 10 + (k * 23) % 60 + q * q * (220 + (k % 7) * 60), sz2 = 8 + (k % 3) * 4; g.fillStyle = `rgba(${k % 2 ? '238,241,248' : '255,140,110'},${1 - q})`; g.fillRect(px + Math.sin(k) * q * 40, py, sz2, sz2); } }); }, { noHand: p.noHand });
      break; }
    case 'callscreen': {   // ringing -> name breaks to "Unknown number" at p.delAt -> answered at p.answerAt (timer)
      const clk = seqNum(p.clk || [[0, '']], t), dq = p.delAt != null ? prog(t, p.delAt, p.delAt + .8) : 0, ans = p.answerAt != null && t >= p.answerAt;
      phone(cx, cy + 40, 1.3, g => { g.fillStyle = linGrad(g, 0, -325, 0, 325, ['#24304a', '#121826']); g.fillRect(-180, -325, 360, 650); text(g, clk, 0, -280, { size: 22, font: FONTS.ui, weight: 900, color: '#c8d0e0' });
        const nm = p.name || 'Dad'; g.save(); g.globalAlpha *= 1 - dq; circle(g, 0, -120, 70, '#c8945a'); text(g, nm[0], 0, -118, { size: 64, font: FONTS.ui, weight: 900, color: '#fff' }); text(g, nm, 0, -10, { size: 40, font: FONTS.ui, weight: 900, color: '#fff' }); g.restore();
        if (dq > 0) { for (let k = 0; k < 40; k++) { const px = -90 + (k * 29) % 180, py = -40 + (k * 17) % 50 + dq * dq * (200 + (k % 5) * 50); g.fillStyle = `rgba(238,241,248,${1 - dq})`; g.fillRect(px, py, 9, 9); }
          g.save(); g.globalAlpha *= dq; circle(g, 0, -120, 70, '#5a6070'); text(g, '?', 0, -116, { size: 64, font: FONTS.ui, weight: 900, color: '#fff' }); text(g, 'Unknown number', 0, -10, { size: 34, font: FONTS.ui, weight: 900, color: '#fff' }); g.restore(); }
        if (ans) { const sec = Math.floor(t - p.answerAt); text(g, `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`, 0, 40, { size: 26, font: 'Nunito', weight: 800, color: '#9fe0b0' }); }
        else { text(g, p.incoming ? 'incoming call' : 'calling…', 0, 40, { size: 22, font: 'Nunito', weight: 800, color: '#c8d0e0', alpha: .6 + .4 * Math.sin(t * 5) }); FX.rings(g, 0, -120, t, { count: 3, r0: 70, r1: 170, color: '#9fc0ff', a: .35, w: 3 }); }
        circle(g, 0, 230, 40, ans ? '#d8504a' : '#3fb950'); }, { noHand: p.noHand });
      break; }
    case 'drawing': {   // fridge door close-up: the horse drawing turns the right way up at p.flipAt (Mum's hand)
      g.fillStyle = '#e8e6e2'; g.fillRect(cx - 520, -50, 1040, E.H + 100); seg(g, [[cx + 360, cy - 260], [cx + 360, cy + 40]], 22, '#a8a6a2');
      const fq = p.flipAt != null ? ease.inOut(prog(t, p.flipAt, p.flipAt + .9)) : (p.up ? 1 : 0);
      g.save(); g.translate(cx - 40, cy + 20); g.rotate(Math.PI * (1 - fq)); rr(g, -270, -200, 540, 400, 8); g.fillStyle = '#fbf6ec'; g.fill(); g.restore();
      g.save(); g.translate(cx - 40, cy + 20); g.rotate(Math.PI * (1 - fq)); drawHorseI(g, 0, 20, 1.45); g.restore();
      circle(g, cx - 40, cy - 190, 18, '#d8504a');
      if (p.flipAt != null && t > p.flipAt - .5 && t < p.flipAt + 1.6) HAND(g, cx + 280 - 60 * fq, cy + 180 - 160 * fq, -2.4 + fq * 1.2, 190, 50, p.handCol || '#d8504a');
      break; }
    case 'hand': {   // digits written on a palm as they are read out
      g.fillStyle = '#1a1420'; g.fillRect(-100, -100, E.W + 200, E.H + 200); glow(g, cx, cy, 600, '#ffd59a', .18);
      g.save(); g.translate(cx, cy + 80); g.fillStyle = S().ink; g.beginPath(); g.ellipse(0, 0, 230, 280, 0, 0, 7); g.fill(); for (let k = 0; k < 4; k++) { rr(g, -170 + k * 92, -520 + Math.abs(k - 1.5) * 40, 74, 300, 37); g.fill(); } g.save(); g.rotate(-.9); rr(g, -330, -40, 200, 74, 37); g.fill(); g.restore();
      const str = p.digits || '07700 900 412', n = Math.floor(str.length * prog(t, p.from ?? .2, p.to ?? dur * .9)); text(g, str.slice(0, n), -170, 40, { size: 58, font: 'Nunito', weight: 800, italic: true, color: '#e8eef8', align: 'left' });
      const lw2 = measureT(g, str.slice(0, n), 58); g.restore(); seg(g, [[cx - 170 + lw2, cy + 130], [cx - 60 + lw2, cy + 300]], 16, '#3a6ea5'); circle(g, cx - 170 + lw2, cy + 130, 6, '#e8eef8'); HAND(g, cx - 50 + lw2, cy + 310, -2.2, 130, 44, YELLOW);
      break; }
    case 'reply': {   // p.drafts: each draft typed then deleted, the last one sent (p.to = chat name)
      const D = p.drafts || ['ok'], seg1 = dur / D.length, i = Math.min(D.length - 1, Math.floor(t / seg1)), lt = t - i * seg1, last = i === D.length - 1 && !p.noSend, full = D[i];
      const typed = full.slice(0, Math.ceil(full.length * prog(lt, .05, seg1 * .45))), del = last ? 0 : prog(lt, seg1 * .62, seg1 * .95), str = typed.slice(0, Math.floor(typed.length * (1 - del))), sent = last && lt > seg1 * .6;
      phone(cx, cy + 40, 1.3, g => { hdr(g, p.to || 'Mira', 'online'); if (p.inMsg) { rr(g, -160, -200, 250, 56, 18); g.fillStyle = '#3a3f52'; g.fill(); text(g, p.inMsg, -146, -172, { size: 22, font: 'Nunito', weight: 800, color: '#fff', align: 'left' }); }
        if (sent) { const w = Math.max(70, measureT(g, full, 26) + 40); rr(g, 160 - w, -110, w, 60, 20); g.fillStyle = '#3b82f6'; g.fill(); text(g, full, 160 - w / 2, -80, { size: 26, font: 'Nunito', weight: 800, color: '#fff' }); text(g, 'Delivered', 150, -32, { size: 15, font: 'Nunito', weight: 800, color: '#8a94a8', align: 'right' }); }
        else { rr(g, -165, 190, 262, 64, 22); g.fillStyle = '#232b40'; g.fill(); text(g, str + (Math.sin(gt * 9) > 0 ? '|' : ''), -150, 222, { size: 21, font: 'Nunito', weight: 800, color: '#fff', align: 'left' }); } }, { noHand: false });
      break; }
    case 'photo': {   // a photo message: a very small room
      phone(cx, cy + 40, 1.3, g => { hdr(g, p.sfrom || 'Mira', 'now'); rr(g, -150, -210, 280, 320, 18); g.fillStyle = '#3a3f52'; g.fill(); rr(g, -138, -198, 256, 250, 10); g.fillStyle = '#c8b090'; g.fill(); g.fillStyle = '#e8dcc8'; g.fillRect(-138, -198, 256, 150);
        rr(g, -120, -90, 140, 50, 6); g.fillStyle = '#5a7ac0'; g.fill(); rr(g, 40, -150, 60, 108, 4); g.fillStyle = '#7a5a3a'; g.fill(); rr(g, -60, -180, 70, 50, 4); g.fillStyle = '#9fe0ff'; g.fill(); circle(g, 90, -170, 10, '#f2c21a');
        text(g, p.msg || 'new flat!!', -130, 78, { size: 22, font: 'Nunito', weight: 800, color: '#fff', align: 'left' }); }, { bg: '#141a2a' });
      break; }
    case 'chips': { tableTop(E.H * .78); g.save(); g.translate(cx, E.H * .78 - 40); poly(g, [[-120, -260], [120, -260], [40, 30], [-40, 30]], '#f2ece4'); seg(g, [[-120, -260], [120, -260]], 10, '#d8504a');
      for (let k = 0; k < 14; k++) { const x = -100 + k * 15, h = 90 + (k * 37) % 70; g.save(); g.translate(x, -250); g.rotate((k % 5 - 2) * .1); rr(g, -9, -h, 18, h, 4); g.fillStyle = k % 3 ? '#f2c260' : '#e8a840'; g.fill(); g.restore(); } g.restore();
      steam(g, cx, E.H * .78 - 380, t, .6); HAND(g, cx - 260, E.H * .7, -.3, 200, 52); if (p.second) HAND(g, cx + 300 - 80 * ease.inOut(prog(t, .4, 1.2)), E.H * .5, Math.PI + .3, 200, 48, YELLOW); break; }
    case 'tie': { const q = ease.outBack(prog(t, .1, .5)); g.fillStyle = GREEN; g.fillRect(cx - 520, -50, 1040, E.H + 100); seg(g, [[cx - 80, -20], [cx - 100, 420]], 14, shade(GREEN, -.5)); seg(g, [[cx + 80, -20], [cx + 100, 380]], 14, shade(GREEN, -.5));
      g.save(); g.translate(cx + 40, cy - 120 + (1 - q) * 200); g.rotate(-.08); poly(g, [[-40, 0], [40, 0], [26, 60], [-26, 60]], '#c8302a'); poly(g, [[-26, 60], [26, 60], [70, 460], [0, 540], [-70, 460]], '#d8403a'); for (let k = 0; k < 6; k++) seg(g, [[-60, 140 + k * 60], [60, 100 + k * 60]], 10, 'rgba(255,220,160,.35)'); g.restore();
      HAND(g, cx + 70, cy - 130 + (1 - q) * 200, -1.65, 200, 56); break; }
    case 'fridgelist': {   // WI09: five names on the fridge; lit names glow gold (p.lit = [[anchor/frac, index], ...] already converted to fractions), p.days counter
      g.fillStyle = '#e8e6e2'; g.fillRect(cx - 520, -50, 1040, E.H + 100); seg(g, [[cx + 400, cy - 300], [cx + 400, cy + 100]], 22, '#a8a6a2');
      const names = p.names || ['JO', 'SAM', 'MR. HALE', 'DANNY', 'THEO'], lit = new Set((p.lit || []).filter(([f]) => t / dur >= f).map(([, i]) => i)), mag = p.magnet;
      g.save(); g.translate(cx - 60, cy + 10); g.rotate(-.02); rr(g, -240, -330, 480, 660, 8); g.fillStyle = '#fbf6ec'; g.fill(); circle(g, 0, -312, 16, '#d8504a');
      text(g, p.days == null ? "" : p.days === 0 ? "MIDNIGHT" : `${p.days} ${p.days === 1 ? "DAY" : "DAYS"}`, 0, -250, { size: 44, font: FONTS.ui, weight: 900, color: '#d8504a' });
      names.forEach((n, i) => { const on = lit.has(i), y = -150 + i * 100; if (on) glow(g, 0, y, 230, '#ffd47e', .45); text(g, n, 0, y, { size: 58, font: 'Nunito', weight: 900, italic: true, color: on ? '#d89a10' : '#2a3a7a', glow: on ? 18 : 0, glowColor: '#ffd47e' }); if (mag === i) { circle(g, 0, y, 44, '#3fb950'); circle(g, -10, y - 10, 12, '#9fe0b0'); } });
      g.restore(); break; }
    case 'window': {   // a house window at night in the rain; a dog waiting, tail going
      g.fillStyle = '#2a2430'; g.fillRect(-100, -100, E.W + 200, E.H + 200); rr(g, cx - 380, cy - 300, 760, 560, 12); g.fillStyle = '#ffcf8a'; g.fill(); glow(g, cx, cy, 700, '#ffcf8a', .3);
      g.save(); g.translate(cx - 30, cy + 250); drawDog(g, 0, 0, t, { f: 1, jump: false }); g.restore(); seg(g, [[cx, cy - 300], [cx, cy + 260]], 18, '#3a3040'); seg(g, [[cx - 380, cy - 20], [cx + 380, cy - 20]], 18, '#3a3040');
      rr(g, cx - 440, cy + 250, 880, 60, 8); g.fillStyle = '#4a4050'; g.fill(); FX.rain(g, t, { count: 160, color: 'rgba(190,215,255,.5)' }); break; }
    case 'album': {   // O9: an open photo album; a young Grandpa with enormous 1974 hair
      tableTop(E.H * .86); g.save(); g.translate(cx + (p.dx ?? 0), cy + 40); g.rotate(-.03); rr(g, -460, -300, 920, 600, 12); g.fillStyle = '#5a3a2a'; g.fill(); rr(g, -440, -282, 430, 564, 6); g.fillStyle = '#f4ecdc'; g.fill(); rr(g, 10, -282, 430, 564, 6); g.fill(); seg(g, [[0, -290], [0, 290]], 6, '#3a2418');
      rr(g, -400, -240, 350, 300, 4); g.fillStyle = '#e8d4a8'; g.fill(); for (let i = 0; i < 14; i++) circle(g, -225 + Math.cos(i * .45) * 95, -110 + Math.sin(i * .45) * 70 - 20, 62, '#1a1218'); circle(g, -225, -80, 52, '#1a1218'); rr(g, -268, -96, 86, 22, 8); g.fillStyle = '#ff9a2a'; g.fill();
      text(g, '1974', -225, 105, { size: 40, font: 'Nunito', weight: 900, italic: true, color: '#5a3a2a' }); rr(g, 50, -240, 350, 240, 4); g.fillStyle = '#c8d8e8'; g.fill(); text(g, '1981', 225, 40, { size: 34, font: 'Nunito', weight: 900, italic: true, color: '#5a3a2a' }); g.restore();
      HAND(g, cx + 420, cy + 330, -2.3, 200, 48, '#3a8a5a'); break; }
    case 'pile': {   // the hero's phone: unsent texts pile up; the one being "spoken" types itself at the bottom
      const gl = ghostLine(gt), msgs = p.msgs || [], cnt = p.count ? Math.round(lerp(p.count[0], p.count[1], ease.inOut(prog(t, .2, dur * .85)))) : null;
      phone(cx - (p.side ?? 0) * 260, cy - 150 * (p.sc ?? 1.9), p.sc ?? 1.9, g => { hdr(g, 'Messages', 'not sent');
        const shown = msgs.slice(0, Math.max(1, Math.ceil(msgs.length * prog(t, 0, dur * .7) + (p.pre ?? 1)))); const y0 = 190 - (gl ? 78 : 0);
        shown.slice(-5).reverse().forEach(([from, str], i) => gbub(g, y0 - i * 78, str, (.9 - i * .12) * (.8 + .2 * Math.sin(gt * 19 + i * 2)), from));
        if (gl) { const [str, del] = ghostText(gl, gt); gbub(g, 210, (str || '') + (Math.sin(gt * 9) > 0 ? '|' : ''), .75 + .25 * Math.sin(gt * 23), NAME[gl.tag]); } }, { noHand: p.noHand });
      if (cnt != null) UI.badge(g, { x: VERT ? VERT.left + E.H * 9 / 16 - 30 : undefined, y: VERT ? 150 : undefined, str: `${p.countLabel || 'UNSENT'} ${cnt}`, color: cnt > 100 ? S().ui.accent : S().ui.gold, a: ease.out(prog(t, 0, .3)) });
      break; }
    case 'typing': {   // YOU typing a reply to Mira; p.line = the YOU-T line, p.delT = global time the backspace starts
      const l = LINES.find(x => x.id === p.lid), W = WALL.filter(w => w.line === p.lid); let str = p.full ? l.text : W.filter(w => gt >= w.t0).map(w => w.w).join(' ');
      const del = p.delT != null ? prog(gt, p.delT, p.delT + (p.delDur ?? 1.1)) : 0; if (del > 0) str = l.text.slice(0, Math.floor(l.text.length * (1 - del)));
      phone(cx, cy - 60, 2.0, g => { hdr(g, 'Mira', 'online'); g.translate(0, -120); gbub(g, -70, "I'm not okay", .7 + .2 * Math.sin(gt * 17), '03:02 · not sent');
        rr(g, -165, 190, 262, 64, 22); g.fillStyle = '#232b40'; g.fill(); const lines2 = wrapPx(g, str || '', 21, 226).slice(-2); lines2.forEach((ln, i) => text(g, ln, -150, 212 + i * 24 - (lines2.length - 1) * 4, { size: 21, font: 'Nunito', weight: 800, color: '#ffffff', align: 'left' }));
        if (Math.sin(gt * 9) > 0) { const lw2 = measureT(g, lines2[lines2.length - 1] || '', 21); g.fillStyle = '#fff'; g.fillRect(-148 + lw2, 200 + (lines2.length - 1) * 20, 3, 26); }
        const hot = p.send ? .6 + .4 * Math.sin(t * 6) : .35; circle(g, 136, 222, 30, alpha('#3b82f6', del > 0 ? .25 : hot)); poly(g, [[124, 208], [152, 222], [124, 236]], '#fff');
        if (del > 0) { rr(g, 60, 134, 110, 44, 10); g.fillStyle = alpha('#ff6a4a', .9); g.fill(); text(g, 'DELETE', 115, 157, { size: 17, font: FONTS.ui, weight: 900, color: '#fff' }); } }, { noHand: true });
      const tx = del > 0 ? cx + 250 : cx + 290, ty = del > 0 ? cy + 60 : cy + 30 + (p.send ? Math.sin(t * 3) * 8 : 0); HAND(g, tx + 190, ty + 240, -2.2, 230, 70);
      break; }
    case 'real': {   // a real, sent message: solid blue, no flicker
      const q = ease.outBack(prog(t, p.at ?? .5, (p.at ?? .5) + .4));
      phone(cx, cy + 150, 2.0, g => { hdr(g, p.sfrom || 'Mira', 'now'); if (q > 0) { const L2 = wrapPx(g, p.msg, 24, 250), h = 34 * L2.length + 30; g.save(); g.translate(-150, -120); g.scale(q, q); rr(g, 0, 0, 290, h, 22); g.fillStyle = p.inc ? '#3a3f52' : '#3b82f6'; g.fill(); L2.forEach((ln, i) => text(g, ln, 20, 32 + i * 34, { size: 24, font: 'Nunito', weight: 800, color: '#fff', align: 'left' })); g.restore(); if (!p.inc) text(g, 'Delivered', 130, -120 + h + 22, { size: 15, font: 'Nunito', weight: 800, color: '#8a94a8', align: 'right', alpha: prog(t, 1.1, 1.5) }); } }, { bg: '#141a2a' });
      if (q > 0 && q < 1.05) FX.rings(g, cx, cy, t - (p.at ?? .5), { count: 2, r0: 60, r1: 420, color: '#3b82f6', a: .35, w: 4 });
      break; }
    case 'call': {   // phone call with a face on screen (mum)
      phone(cx - 40, cy + 20, 1.42, g => { g.fillStyle = linGrad(g, 0, -325, 0, 325, ['#6a4a3a', '#3a2a2e']); g.fillRect(-180, -325, 360, 650); for (let k = 0; k < 3; k++) { rr(g, -150 + k * 105, -290, 84, 110, 6); g.fillStyle = ['#8a5a3a', '#7a6a4a', '#8a4a3a'][k]; g.fill(); }
        glow(g, 60, -200, 260, '#ffd59a', .25); const tk = talkFor(p.who || 'MUM', gt); bust(g, 0, 10 + Math.sin(t * 1.7) * 3, 96, p.who || 'MUM', { expr: seqVal(p.expr, k) || 'smile', ex: exAt(p.expr, t, dur), talk: tk, blink: (t % 3.1) > 2.95, look: [0, .1], rimColor: '#ffb45a', rimSide: 1, t });
        if (p.badge) badge(g, 0, 10 - 96 * .52, 96 * .5, p.badge, t, k);
        // v3.1: name + timer at the TOP of the call screen (at the bottom they sat inside the caption band)
        rr(g, -110, -318, 220, 62, 14); g.fillStyle = 'rgba(18,12,22,.55)'; g.fill(); text(g, p.name || 'Mum', 0, -296, { size: 28, font: FONTS.ui, weight: 900, color: '#fff' }); const sec = Math.floor(t + (p.t0 || 4)); text(g, `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`, 0, -268, { size: 18, font: 'Nunito', weight: 800, color: '#d8c8b8' }); }, { rot: .02 });
      break; }
    case 'tree': {   // flashback: the school play
      g.fillStyle = '#1a1220'; g.fillRect(0, 0, E.W, E.H); for (const sx of [-1, 1]) { g.fillStyle = '#8a2a3a'; g.beginPath(); g.moveTo(cx + sx * E.W * .5, 0); g.lineTo(cx + sx * E.W * .26, 0); g.quadraticCurveTo(cx + sx * E.W * .3, E.H * .5, cx + sx * E.W * .36, E.H); g.lineTo(cx + sx * E.W * .5, E.H); g.fill(); }
      g.fillStyle = '#5a4034'; g.fillRect(0, E.H * .78, E.W, E.H * .22); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,230,180,.16)'; g.beginPath(); g.moveTo(cx - 60, 0); g.lineTo(cx + 60, 0); g.lineTo(cx + 330, E.H * .8); g.lineTo(cx - 330, E.H * .8); g.fill(); g.restore();
      const sw = Math.sin(t * 2.4) * .06; g.save(); g.translate(cx, E.H * .78); g.rotate(sw); g.fillStyle = '#6a4a2a'; g.fillRect(-34, -190, 68, 190); for (const [dx, dy, r0] of [[0, -330, 150], [-110, -250, 105], [110, -250, 105]]) circle(g, dx, dy, r0, '#3f8a4a');
      circle(g, 0, -235, 52, S().ink); for (const ex of [-17, 17]) { g.fillStyle = '#f4ecdf'; g.beginPath(); g.ellipse(ex, -240, 6, 12, 0, 0, 7); g.fill(); } g.strokeStyle = '#f4ecdf'; g.lineWidth = 5; g.beginPath(); g.arc(0, -226, 16, .2, Math.PI - .2); g.stroke();
      seg(g, [[-34, -120], [-120, -170 + Math.sin(t * 5) * 14]], 14, '#6a4a2a'); seg(g, [[34, -120], [120, -170 - Math.sin(t * 5) * 14]], 14, '#6a4a2a'); g.restore();
      for (let k = 0; k < 9; k++) circle(g, cx - 720 + k * 180, E.H + 20, 70, '#0e0a12');
      text(g, 'SCHOOL PLAY · AGE 7', cx, E.H * .12, { size: 40, font: FONTS.ui, weight: 900, color: '#ffd47e', alpha: ease.out(prog(t, .2, .6)), spacing: 3 }); break; }
    case 'boxes': { tableTop(E.H * .8); const n = Math.round(lerp(p.n0 ?? 1, p.n ?? 6, ease.inOut(prog(t, dur * .25, dur * .8)))); for (let k = 0; k < n; k++) { const col = k % 3, row = Math.floor(k / 3); g.save(); g.translate(cx - 420 + col * 420, E.H * .8 - row * 300); g.scale(3.6, 3.6); rr(g, -44, -80, 88, 80, 4); g.fillStyle = '#b88a5a'; g.fill(); g.fillStyle = '#9a7048'; g.fillRect(-44, -80, 88, 12); g.fillStyle = '#e8d8b8'; g.fillRect(-8, -80, 16, 80); text(g, ['BOOKS', 'KITCHEN', 'MISC', 'SHOES', 'DESK', 'MUGS'][k], 0, -34, { size: 12, font: 'Nunito', weight: 900, color: '#5a3a20' }); g.restore(); } break; }
    case 'mug': { tableTop(E.H * .7); g.save(); g.translate(cx, E.H * .7); for (const [dx, c, r0] of [[-150, '#3fb950', 150], [130, '#8a8490', 160], [0, '#5a7ac0', 175]]) { g.fillStyle = c; g.beginPath(); g.ellipse(dx, -90, r0, 110, 0, 0, 7); g.fill(); g.fillStyle = shade(c, -.2); g.beginPath(); g.ellipse(dx, -60, r0 * .9, 70, 0, 0, 7); g.fill(); }
      rr(g, -70, -250 - Math.sin(Math.min(1, t) * Math.PI) * 30, 140, 150, 16); g.fillStyle = '#f2ece4'; g.fill(); g.strokeStyle = '#f2ece4'; g.lineWidth = 22; g.beginPath(); g.arc(86, -175, 40, -1.2, 1.2); g.stroke(); circle(g, 0, -170, 26, '#3fb950'); g.restore(); HAND(g, cx - 330, E.H * .52, -.2, 200, 48); HAND(g, cx + 360, E.H * .5, Math.PI + .2, 200, 48, '#141018'); break; }
    case 'kiddraw': { tableTop(E.H * .74); const q = ease.out(prog(t, .05, .6)); g.save(); g.translate(cx, cy + (1 - q) * 120); g.rotate(-.04 + (p.slide ? (1 - q) * .2 : 0)); g.scale(1.45, 1.45);   // v3.3: crayon drawing (WI20 sparks, kids' pictures)
      rr(g, -300, -220, 600, 440, 6); g.fillStyle = '#fbf6ea'; g.fill(); const cr = (pts, c, w = 6) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
      const fig = (x, s, col, glowC) => { if (glowC) { g.save(); g.globalAlpha = .35; circle(g, x, -40 * s, 95 * s, glowC); g.restore(); } circle(g, x, -110 * s, 34 * s, '#222'); cr([[x, -76 * s], [x, 40 * s]], '#222', 7); cr([[x, 40 * s], [x - 30 * s, 120 * s]], '#222', 7); cr([[x, 40 * s], [x + 30 * s, 120 * s]], '#222', 7); cr([[x - 50 * s, -20 * s], [x + 50 * s, -20 * s]], col, 9); };
      fig(-110, 1, '#3e9c4c', p.glow === false ? null : '#ffe06a'); fig(110, .82, '#2a3a5a'); cr([[-60, -20], [70, -16]], '#d8504a', 8);
      const sp = ease.out(prog(t, .5, 1.2)); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, r0 = 150, r1 = 150 + 50 * sp; const ox = i < 5 ? -110 : 100; cr([[ox + Math.cos(a) * r0 * .6, -40 + Math.sin(a) * r0 * .7], [ox + Math.cos(a) * r1 * .6, -40 + Math.sin(a) * r1 * .7]], '#4a8fe8', 5); }
      if (p.caption) text(g, p.caption, 0, 180, { size: 34, font: 'Permanent Marker', color: '#d8504a', alpha: ease.out(prog(t, .9, 1.4)) });
      g.restore(); break; }
    case 'card': { tableTop(E.H * .68); const q = ease.out(prog(t, .1, .7)); g.save(); g.translate(cx, cy - 20 + (1 - q) * 80); g.rotate(-.05); g.scale(1.5, 1.5); rr(g, -330, -210, 660, 420, 14); g.fillStyle = '#f7f1e4'; g.fill(); rr(g, -330, -210, 660, 420, 14); g.strokeStyle = '#3fb950'; g.lineWidth = 8; g.stroke();
      (p.lines || []).forEach((ln, i) => text(g, ln, 0, -90 + i * 86, { size: p.size || 46, font: FONTS.ui, weight: 800, italic: true, color: '#2a3a7a', alpha: ease.out(prog(t, .4 + i * (p.gap ?? .9), .9 + i * (p.gap ?? .9))) })); g.restore(); if (p.hands) { HAND(g, cx - 430, cy + 250, -.9, 180, 46, '#141018'); HAND(g, cx + 430, cy + 250, Math.PI + .9, 180, 46, '#141018'); } break; }
    case 'wallet': { tableTop(E.H * .62); rr(g, cx - 330, E.H * .2, 660, 110, 12); g.fillStyle = '#2a2430'; g.fill(); text(g, 'LOST & FOUND', cx, E.H * .2 + 58, { size: 50, font: FONTS.ui, weight: 900, color: '#ffd47e' }); const q = ease.inOut(prog(t, .2, 1.1)); g.save(); g.translate(cx - 420 + q * 420, E.H * .62 - 26); rr(g, -110, -50, 220, 76, 12); g.fillStyle = '#7a4a2a'; g.fill(); g.fillStyle = '#5a3418'; g.fillRect(-110, -18, 220, 8); circle(g, 80, -12, 10, '#d8b060'); g.restore(); HAND(g, cx - 640 + q * 420, E.H * .56, -.1, 200, 46); FX.snow && FX.snow(g, t, { count: 30 }); break; }
    case 'drums': { tableTop(E.H * .8); g.save(); g.translate(cx, E.H * .8); circle(g, 0, -150, 150, '#2a2430'); circle(g, 0, -150, 120, '#e8e0d0'); circle(g, 0, -150, 30, '#d8504a'); for (const [dx, dy, r0] of [[-230, -200, 80], [230, -200, 80]]) { g.fillStyle = '#3a3440'; g.beginPath(); g.ellipse(dx, dy, r0, 50, 0, 0, 7); g.fill(); g.fillStyle = '#e8e0d0'; g.beginPath(); g.ellipse(dx, dy - 22, r0, 26, 0, 0, 7); g.fill(); }
      for (const [dx, dy] of [[-360, -420], [360, -460]]) { seg(g, [[dx, 0], [dx, dy]], 8, '#8a8490'); g.fillStyle = '#d8b060'; g.beginPath(); g.ellipse(dx, dy + Math.sin(t * 22 + dx) * 6, 120, 16, Math.sin(t * 22 + dx) * .08, 0, 7); g.fill(); } g.restore();
      for (let k = 0; k < 3; k++) FX.rings(g, cx + (k - 1) * 360, E.H * .42, t + k * .3, { count: 2, r0: 40, r1: 260, color: '#ffd47e', a: .35, w: 5 }); text(g, '3 A.M.', cx, E.H * .16, { size: 60, font: FONTS.ui, weight: 900, color: '#ff8a5a', alpha: ease.out(prog(t, .2, .6)) }); break; }
    case 'coins': { tableTop(E.H * .66); rr(g, cx - 300, E.H * .66 - 60, 600, 60, 14); g.fillStyle = '#3a4250'; g.fill(); const n = Math.floor(lerp(0, 140, prog(t, .1, dur * .85))); for (let k = 0; k < Math.min(n, 60); k++) { const x = cx - 270 + (k * 97) % 540, y = E.H * .66 - 66 - (k % 5) * 9; g.fillStyle = k % 3 ? '#c8854a' : '#b0703a'; g.beginPath(); g.ellipse(x, y, 20, 7, 0, 0, 7); g.fill(); }
      HAND(g, cx - 380, E.H * .36 + Math.sin(t * 9) * 10, .5, 200, 46); FX.rain(g, t, { count: 90, color: 'rgba(190,215,255,.5)' }); UI.badge(g, { str: `PENNIES ${n}`, color: S().ui.gold, a: 1 }); break; }
    case 'plant': { tableTop(E.H * .74); g.save(); g.translate(cx, E.H * .74); poly(g, [[-90, 0], [90, 0], [120, -170], [-120, -170]], '#b8683a'); for (let k = 0; k < 6; k++) { const a0 = -1.9 + k * .55 + (k % 2 ? .3 : 0); g.strokeStyle = '#5a6a3a'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -170); g.quadraticCurveTo(Math.cos(a0) * 190, -330, Math.cos(a0) * 300, -190 + Math.sin(t * 1.2 + k) * 6); g.stroke(); } g.restore(); badge(g, cx, E.H * .3, 80, { k: 'num', v: p.v ?? 4, hot: 5 }, t, k); break; }
    case 'cake': { tableTop(); const q = ease.inOut(prog(t, .2, 1.0)); g.save(); g.translate(cx - 360 + q * 380, E.H * .72); g.beginPath(); g.ellipse(0, -14, 230, 50, 0, 0, 7); g.fillStyle = '#efe8de'; g.fill(); poly(g, [[-110, -30], [110, -30], [90, -150], [-90, -150]], '#f29ac0'); g.fillStyle = '#fff3e6'; g.fillRect(-100, -96, 200, 16); circle(g, 0, -168, 22, '#d8504a'); g.restore(); HAND(g, cx - 620 + q * 380, E.H * .66, -.1, 200, 46); break; }
    case 'shelf': { g.save(); g.translate(cx, cy - 40); g.rotate(lerp(.14, 0, ease.outBack(prog(t, dur * .35, dur * .7)))); rr(g, -520, 0, 1040, 44, 8); g.fillStyle = '#5a3a28'; g.fill(); g.restore(); for (const dx of [-420, 420]) circle(g, cx + dx, cy - 18, 12, '#c8c0b0'); HAND(g, cx + 470, cy + 150, -1.9, 170, 46); seg(g, [[cx + 424, cy - 12], [cx + 452, cy + 90]], 14, '#e8a030'); break; }
    case 'coffee': { tableTop(E.H * .7); const q = ease.out(prog(t, .1, .8)); cup(g, cx - 300 + q * 300, E.H * .7, 8, { sleeve: YELLOW }); steam(g, cx - 300 + q * 300, E.H * .7 - 250, t, .5); HAND(g, cx - 560 + q * 300, E.H * .5, -.05, 220, 50); if (p.count) UI.badge(g, { str: p.count, color: S().ui.gold, a: ease.out(prog(t, .3, .6)) }); break; }
    case 'scroll': {   // a long thread scrolling past. v3.1: p.sfrom / p.sub name the thread (was always 'Mira'), p.inOnly = only their grey bubbles; header drawn over the bubbles
      phone(cx, cy + 20, 1.42, g => { const off = (t * 240) % 760; for (let k = 0; k < 16; k++) { const y = 300 - k * 76 + off - 300, me = !p.inOnly && k % 3 !== 1, w = 120 + (k * 53) % 150; if (y < -250) continue; rr(g, me ? 160 - w : -160, y, w, 48, 18); g.fillStyle = me ? '#3b82f6' : '#3a3f52'; g.fill(); }
        g.fillStyle = '#10141f'; g.fillRect(-180, -325, 360, 80); hdr(g, p.sfrom || 'Mira', p.sub || 'since March'); }, { bg: '#10141f' }); break; }
    case 'tape': { tableTop(E.H * .68); g.save(); g.translate(cx, E.H * .68 - 150); ring(g, 0, 0, 150, 70, '#c8a060'); ring(g, 0, 0, 82, 10, '#8a6a3a'); g.rotate(-.2); g.fillStyle = '#d8b878'; g.fillRect(140, -40, 420 * ease.out(prog(t, .2, 1.2)), 70); g.restore(); break; }
    case 'bench': { tableTop(E.H * .82); g.fillStyle = '#5a4034'; rr(g, cx - 620, E.H * .6, 1240, 56, 12); g.fill(); rr(g, cx - 620, E.H * .36, 1240, 48, 12); g.fill(); for (const dx of [-520, 520]) seg(g, [[cx + dx, E.H * .36], [cx + dx, E.H * .82]], 26, '#1c1620');
      g.save(); g.translate(cx + 80, E.H * .6); g.rotate(.5); g.scale(3.4, 3.4); poly(g, [[-16, 0], [16, 0], [34, -70], [-34, -70]], '#e8dcc8'); for (const [dx, dy, c] of [[-22, -92, '#f06a8a'], [4, -104, '#ffd47e'], [26, -88, '#f29ac0'], [-6, -80, '#ff8a5a']]) { circle(g, dx, dy, 15, c); circle(g, dx, dy, 5, '#fff3dc'); } g.restore(); break; }
    case 'ear': { bust(g, cx + 120, cy + 10, 300, 'YOU', { expr: t < dur * .45 ? 'nervous' : 'worried', look: [-.3, 0], rimColor: '#ffb45a', rimSide: 1, t }); const q = ease.outBack(prog(t, .2, .6)); HAND(g, cx - 300 + 20 * q, cy + 70, -.25, 160, 60); FX.rings(g, cx - 330, cy + 60, t, { count: 3, r0: 40, r1: 300, color: '#e8743b', a: .55, w: 4 }); text(g, 'NO MUTE', cx + 520, cy - 300, { size: 40, font: FONTS.ui, weight: 900, color: S().ui.accent, alpha: ease.out(prog(t, .5, .9)) }); break; }
    case 'napkin': {
      tableTop(E.H * .55); const n = p.n ?? 4, lines = ['talk less', 'be funnier', 'be more confident', "don't make everything a joke", 'laugh first', 'stop the story early', 'order cheap', 'agree', 'smile less', 'smile more', 'ask, then listen', "don't interrupt", 'shorter emails', 'no puns', 'nod', 'check the time', 'match the mood', 'compliment shoes', 'never sigh', 'say sorry', 'less hands', 'quieter laugh', 'be easy'];
      g.save(); g.translate(cx - 40, cy + 30); g.rotate(-.06 + (p.flip ? Math.sin(prog(t, .2, 1) * Math.PI) * .1 : 0)); g.fillStyle = '#f4efe6'; rr(g, -330, -300, 660, 600, 10); g.fill();
      for (let y = -250; y < 290; y += 46) { g.fillStyle = 'rgba(120,110,100,.12)'; g.fillRect(-300, y, 600, 2); }
      const shown = p.writeTo ? lerp(p.n0 ?? 0, p.writeTo, ease.inOut(prog(t, .1, dur * .85))) : n; const sz = n > 8 || p.tight ? 22 : 36, step = n > 8 || p.tight ? 24 : 54;
      lines.slice(0, Math.ceil(shown)).forEach((s, i) => { const col = i < 12 ? 0 : 1, yy = -240 + (i % 12) * step + (sz < 30 ? 0 : 0); text(g, `${i + 1}. ${s}`, -300 + col * 310, yy, { size: sz, font: FONTS.ui, weight: 800, italic: true, color: '#2a3a7a', align: 'left', alpha: clamp((shown - i) * 2) }); });
      g.restore();
      if (p.pen) { const i = Math.max(0, Math.min(Math.ceil(shown), 23) - 1), yy = cy + 30 - 240 + (i % 12) * step, px = cx - 40 - 300 + (i >= 12 ? 310 : 0) + Math.min(280, (lines[i] || '').length * sz * .55) + Math.sin(t * 14) * 6;
        seg(g, [[px, yy + 6], [px + 70, yy + 50]], 10, '#e8c070'); circle(g, px, yy + 6, 4, '#2a3a7a'); HAND(g, px + 70, yy + 52, -2.45, 90, 34); }
      if (p.slide) { const q = ease.inOut(prog(t, .1, .9)); g.save(); g.translate(-280 * (1 - q), 0); g.restore(); }
      if (p.blur) veil(g, '#140c12', .25 * prog(t, dur * .5, dur));
      break; }
    case 'menu': { tableTop(); g.save(); g.translate(cx, cy - 10); g.rotate(-.04); rr(g, -330, -260, 660, 480, 12); g.fillStyle = '#f2ebe0'; g.fill();
      [['STEAK & FRIES', '16'], ['TRUFFLE PASTA', '14'], ['SALMON BOWL', '12'], ['SOUP OF THE DAY', '4']].forEach(([a, b], i) => { text(g, a, -280, -170 + i * 100, { size: 36, font: FONTS.ui, weight: 900, color: '#3a2a2a', align: 'left' }); text(g, b, 280, -170 + i * 100, { size: 36, font: FONTS.ui, weight: 900, color: '#3a2a2a', align: 'right' }); });
      const q = ease.inOut(prog(t, .2, dur * .8)); g.restore(); HAND(g, cx + 250, cy - 170 + q * 300 - 10, -2.6, 220, 40); break; }
    case 'cups': { tableTop(); cup(g, cx - 160, E.H * .72, 6, {}); cup(g, cx + 200, E.H * .72, 6, { sleeve: YELLOW }); steam(g, cx - 160, E.H * .72 - 190, t, .4); steam(g, cx + 200, E.H * .72 - 190, t + .3, .4); break; }
    case 'sleeve': { tableTop(); cup(g, cx, E.H * .74, 7, { sleeve: YELLOW, rot: Math.sin(t * 2) * .03 }); HAND(g, cx + 240, E.H * .6 + Math.sin(t * 4) * 12, -2.8, 200, 44); HAND(g, cx - 250, E.H * .62 - Math.sin(t * 4) * 12, -.3, 200, 44); break; }
    case 'phone': { const q = ease.outBack(prog(t, 0, .5)); g.save(); g.translate(cx, cy + 60 + (1 - q) * 300); rr(g, -190, -330, 380, 660, 40); g.fillStyle = '#0d0c12'; g.fill(); rr(g, -170, -300, 340, 600, 24); g.fillStyle = '#1a2236'; g.fill();
      text(g, 'Mira', 0, -260, { size: 32, font: FONTS.ui, weight: 900, color: '#e8eef8' }); const msg = 'Coffee? Rough day.', n = Math.floor(msg.length * prog(t, .5, 1.6));
      if (n > 0) { rr(g, -150, -200, 300, 80, 24); g.fillStyle = '#3a3f52'; g.fill(); text(g, msg.slice(0, n), -130, -160, { size: 28, font: FONTS.ui, weight: 800, color: '#ffffff', align: 'left' }); } else UI.bubble(g, -80, -160, { w: 110, h: 60, color: '#3a3f52' });
      g.restore(); HAND(g, cx + 230, cy + 260, -2.5, 200, 54); break; }
    case 'reach': { tableTop(E.H * .62); cup(g, cx + 360, E.H * .62, 5, { sleeve: YELLOW }); const q = key(t / dur, [[0, 0], [.45, 1], [.65, 1], [1, .1]], ease.inOut); HAND(g, cx - 500 + 420 * q, E.H * .58, -.05, 240, 50); HAND(g, cx + 420, E.H * .56, Math.PI + .05, 240, 50, '#141018'); break; }
    case 'plate': { tableTop(); g.save(); const q = ease.inOut(prog(t, .3, 1.4)); g.translate(cx - 80 + q * 360, E.H * .72); g.beginPath(); g.ellipse(0, -14, 230, 50, 0, 0, 7); g.fillStyle = '#efe8de'; g.fill(); poly(g, [[-60, -40], [60, -40], [40, -110], [-50, -100]], '#c88a5a'); g.restore(); HAND(g, cx - 260 + q * 360, E.H * .66, -.1, 200, 44); break; }
    case 'slide': { tableTop(E.H * .6); const q = ease.inOut(prog(t, .2, dur * .8)); g.save(); g.translate(cx - 420 + q * 420, E.H * .6 - 30); g.rotate(-.1 + q * .1); g.scale(1.6, 1.6); rr(g, -210, -40, 420, 70, 6); g.fillStyle = '#f4efe6'; g.fill(); for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(42,58,122,.6)'; g.fillRect(-180, -28 + i * 14, 300 - i * 40, 4); } g.restore(); HAND(g, cx - 420 + q * 420 - 200, E.H * .6 - 40, -.2, 200, 44); break; }
  }
  overlays(g, t, p);
}

// ---------- builder: BLUEPRINT (the rule) ----------
function blueprint(g, t, info) {
  UI.blueprint(g, {}); const c = UI.bpStroke(), cx = E.W / 2, gy = E.H * .74, gt = info.globalT;
  UI.lineFigure(g, { x: cx - 200, y: gy, s: 2.3, pose: POSES.stand, color: '#e8f0ff' });
  UI.lineFigure(g, { x: cx + 240, y: gy, s: 2.3, pose: POSES.talk, color: '#e8f0ff', facing: -1 });
  const q = ease.out(prog(t, .3, 1.2)); g.save(); g.setLineDash([14, 12]); g.strokeStyle = alpha(S().ui.gold, .9); g.lineWidth = 3; g.beginPath(); g.ellipse(cx - 200, gy - 240, 560 * q, 400 * q, 0, 0, 7); g.stroke(); g.restore();
  UI.dimension(g, t, { x1: cx - 200, y1: gy + 50, x2: cx + 240, y2: gy + 50, str: 'TALKING DISTANCE', start: .6 });
  const lt = prog(t, 1.8, 3.2); if (lt > 0) { const x = cx + 700 - lt * 520; text(g, '“…about you”', cx + 560, gy - 520, { size: 56, font: FONTS.ui, weight: 900, color: '#ffd47e', alpha: ease.out(prog(t, 1.2, 1.6)) }); seg(g, [[cx + 240, gy - 490], [cx - 160, gy - 470]], 4, alpha('#ffd47e', .8 * prog(t, 1.4, 1.9))); }
  const out = prog(t, 3.0, 4.3); if (out > 0) { const x = cx + 900 - out * 420; text(g, 'other thoughts', x + 200, gy - 760, { size: 44, font: FONTS.ui, weight: 800, color: alpha(c, .7) }); if (out > .8) text(g, '✕', cx + 520, gy - 690, { size: 70, color: S().ui.accent }); }
  UI.callout(g, t, { at: [cx - 200, gy - 480], to: [cx - 420, gy - 760], str: 'ONLY THOUGHTS ABOUT YOU', size: 40, start: .9 });
}
// ---------- builder: TOP-DOWN (the table from above) ----------
function topdown(g, t, info) {
  const cx = E.W / 2, cy = E.H / 2, z = 1 + .05 * t / info.dur; g.save(); g.translate(cx, cy); g.scale(z, z); g.translate(-cx, -cy);
  g.fillStyle = '#20161a'; g.fillRect(-100, -100, E.W + 200, E.H + 200); FX.floorLines(g, -100, E.H + 100, 'rgba(0,0,0,.3)', .02);
  glow(g, cx, cy, 520, '#ffd28a', .25); circle(g, cx, cy, 250, '#3a2a2e'); ring(g, cx, cy, 250, 8, '#4e3a3c');
  for (const [x, col] of [[cx - 360, '#4a4550'], [cx + 360, '#3a3040']]) { g.fillStyle = col; g.beginPath(); g.ellipse(x, cy, 110, 150, 0, 0, 7); g.fill(); circle(g, x, cy, 80, S().ink); }
  circle(g, cx + 380, cy - 40, 30, '#141018'); // ponytail
  cup(g, cx - 120, cy + 30, 2.5, {}); cup(g, cx + 130, cy - 20, 2.5, { sleeve: YELLOW });
  g.restore();
  UI.dimension(g, t, { x1: cx - 280, y1: cy + 300, x2: cx + 280, y2: cy + 300, str: '< 1 m', start: .3 });
}
// ---------- builder: TITLE / END ----------
function title(g, t, info) {
  const M = mood('dusk'), cam = { z: 1.06 - .06 * ease.inOut(t / info.dur), y: -20 * t };
  vblur(g, 6, g => SETS[info.set || 'cafe'](g, t, F(...(info.bgCam || [960, 520, .62])), info.so || { variant: 'am' })); veil(g, '#160c14', .55);
  UI.titleCard(g, t, { lines: info.lines || ['WHAT IF…'], dur: info.dur, y: E.H * .42 });
}
function end(g, t, info) {
  UI.endScreen(g, t, { question: info.question || 'What would YOU do?', cast: [] });
  const ids = info.cast || ['MIRA', 'YOU'], GY = E.H * .93, rim = { color: '#ffb45a', dir: [0, -1], w: 4 };
  ids.forEach((id, i) => { const a = ease.out(prog(t, .3 + i * .12, .8 + i * .12)); if (a <= 0) return; const x = E.W / 2 + (i - (ids.length - 1) / 2) * 240, q = id === 'YOU' ? 1.2 : 1;
    drawChar(g, id, { x, y: GY + (1 - a) * 60, s: 1.6 * q, facing: i < ids.length / 2 ? 1 : -1, pose: breathe(id === 'YOU' ? POSES.wave : POSES.stand, t, 1, i + 1), expr: id === 'YOU' ? 'happy' : 'smile', rim, alpha: a, blink: (t + i) % 3.3 > 3.15 }, t); });
}
function charsheet(g, t, info) {
  backdrop(g, ['#2a1c30', '#3b2a4a', '#5a3a50']); const rim = { color: '#ffb45a', dir: [1, -.3], w: 4 };
  const ids = info.ids || ['YOU', 'MIRA', 'MIRA_EVE', 'BARISTA', 'BOSS', 'COLL', 'TRAIN'], names = info.names || ids;
  const ex = info.ex || 'neutral';
  ids.forEach((id, i) => { const x = 150 + i * 270;
    bust(g, x, 230, 78, id, { expr: ex, rimSide: 1, rimColor: '#ffb45a', t });
    drawChar(g, id, { x: x - 55, y: 900, s: 1.45, facing: 1, pose: POSES.stand, expr: ex, rim }, t);
    drawChar(g, id, { x: x + 60, y: 900, s: 1.45, facing: -1, pose: POSES.stand, expr: ex, rim: { ...rim, dir: [-1, -.3] } }, t);
    text(g, names[i], x, 1010, { size: 30, font: FONTS.ui, weight: 900, color: '#f4ecdf' }); });
  text(g, 'expression: ' + ex, E.W / 2, 1060, { size: 24, font: FONTS.ui, weight: 800, color: '#ffd47e' });
}
function faces(g, t, info) {
  backdrop(g, ['#2a1c30', '#3b2a4a']); const L = info.list || ['neutral', 'smile', 'happy', 'laugh', 'tender', 'relief', 'tearsmile', 'surprised', 'shocked', 'confused', 'worried', 'nervous', 'guilty', 'pressed', 'holdback', 'sad', 'hurt', 'teary', 'cry', 'angry', 'wince'];
  L.forEach((e, i) => { const x = 140 + (i % 7) * 275, y = 170 + Math.floor(i / 7) * 350; bust(g, x, y, 78, info.who || 'YOU', { expr: e, rimSide: 1, rimColor: '#ffb45a', t, tear: ['cry', 'teary', 'tearsmile'].includes(e) ? .6 : undefined });
    text(g, e.toUpperCase(), x, y + 215, { size: 26, font: FONTS.ui, weight: 900, color: '#ffd47e' }); });
}
// ---------- vertical (Shorts): the 16:9 stage is drawn 1.78x larger and panned to the subject; captions and bubbles are laid out for 9:16 ----------
function panFor(info, t) { if (info.vx != null) return info.vx; if (info.k === 'face') return 960 - (info.side ?? 1) * 1920 * .06;
  if (info.k === 'scene' && Array.isArray(info.who) && info.cam) { const k = clamp(t / Math.max(.01, info.dur)), c0 = info.cam[0], c1 = info.cam[1] || c0, cx = lerp(c0[0], c1[0], ease.inOut(k)), z = lerp(c0[2], c1[2], ease.inOut(k));
    const gt = info.globalT, sp = LINES.find(l => !l.thought && gt >= l.start - .2 && gt <= l.end + .2 && l.tag !== 'N'), fx = w => (w.walk ? lerp(w.walk[0], w.walk[1], clamp((k - w.walk[2]) / Math.max(.01, w.walk[3] - w.walk[2]))) : w.x) + Math.sin(seqVal(w.rot, k) || 0) * 115;   // v3.1: a lying/tilted figure is framed by its body centre, not its feet
    // v3.1: animals (cat/dog floaters) are subjects too, and an empty cast frames the camera centre (was NaN -> left edge)
    const pets = (info.floaters || []).filter(f => f.k === 'cat' || f.k === 'dog').map(f => ({ id: '_' + f.k, x: f.x }));
    const main = [...info.who.filter(w => !/^X\d/.test(w.id)), ...pets]; if (!main.length && !info.who.length) return 960; const spk = sp && main.find(w => TAGOF(w.id) === sp.tag), xs = (main.length ? main : info.who).map(fx), mid = (Math.min(...xs) + Math.max(...xs)) / 2;
    const span = (Math.max(...xs) - Math.min(...xs)) * z, f = span < 480 ? mid : (spk ? fx(spk) : (main.find(w => w.id === 'YOU') ? fx(main.find(w => w.id === 'YOU')) : mid)); return 960 + (f - cx) * z; }
  return 960; }
function shortEnd(g, t, info) {   // last 2 s of a Short: drawn straight in 9:16
  backdrop(g, ['#2a1630', '#160c1c']); glow(g, E.W / 2, E.H * .42, E.W * .9, '#ff9a5a', .16); const q = ease.outBack(prog(t, .05, .5));
  g.save(); g.translate(E.W / 2, E.H * .36); g.scale(q, q); bust(g, 0, 0, 150, 'YOU', { expr: 'smile', rimColor: '#ffb45a', rimSide: 1, t, blink: (t % 3.3) > 3.15 }); g.restore();
  text(g, 'FULL STORY', E.W / 2, E.H * .58, { size: 92, font: FONTS.ui, weight: 900, color: '#ffd47e', alpha: prog(t, .2, .5), spacing: 4 });
  text(g, 'ON THE CHANNEL', E.W / 2, E.H * .635, { size: 64, font: FONTS.ui, weight: 900, color: '#f4ecdf', alpha: prog(t, .35, .65), spacing: 4 });
  (info.lines || []).forEach((ln, i) => text(g, ln, E.W / 2, E.H * .72 + i * 54, { size: 40, font: 'Nunito', weight: 800, italic: true, color: 'rgba(244,236,223,.85)', alpha: prog(t, .5, .8) }));
}

// ---------- v3.2 KT page: kinetic typography (huashu-art-motion y5 grammar), drawn straight in the frame (16:9 or 9:16) ----------
// p.bg page colour · p.dots moving dot grid · p.tag small chip (top-left) · p.who figures [{id,x,y,s,pose,expr,f,badge}] (x,y fractions, feet at y)
// p.items: {k:'slam'|'rise'|'pop'|'typed'|'marker'|'bignum'|'word', t, at, out, x, y, sz, c, ...}
const KTE = { expoOut: x => x >= 1 ? 1 : 1 - 2 ** (-10 * clamp(x)), expoIn: x => x <= 0 ? 0 : 2 ** (10 * clamp(x) - 10), spring: (t, f = 2.2, d = 10) => t <= 0 ? 0 : 1 - Math.exp(-d * t) * Math.cos(2 * Math.PI * f * t),
  backOut: (x, k = 2.8) => { x = clamp(x); return 1 + (k + 1) * (x - 1) ** 3 + k * (x - 1) ** 2; } };
// v3.2.2: text never leaves the frame. ktFit = scale that keeps `str` (at size sz, times the item's largest zoom `peak`) inside 94 % of the frame width.
function ktFit(g, str, sz, w = 700, font = 'Fredoka', peak = 1) { g.save(); g.font = `${w} ${sz}px ${font}`; const tw = g.measureText(str).width * peak; g.restore(); return Math.min(1, E.W * .94 / Math.max(1, tw)); }
function ktText(g, str, x, y, sz, col, o = {}) { const fit = o.fit ?? ktFit(g, str, sz, o.w || 700, o.font || 'Fredoka', o.peak || 1);
  g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.sc != null) g.scale(o.sc, o.sc); if (fit < 1) g.scale(fit, fit); g.globalAlpha *= o.a ?? 1;
  g.font = `${o.w || 700} ${sz}px ${o.font || 'Fredoka'}`; g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(str, 0, 0); g.restore(); }
function kt(g, t, p) {
  const W = E.W, H = E.H, dur = p.dur, X = v => v <= 1 ? v * W : v, Y = v => v <= 1 ? v * H : v;
  let bump = 1; for (const it of p.items || []) if (it.k === 'slam' || it.k === 'bignum') { const d = t - (it.at ?? 0); if (d >= 0 && d < .5) bump = Math.max(bump, 1 + .035 * Math.exp(-14 * d)); }
  g.save(); g.fillStyle = p.bg || '#FFD23F'; g.fillRect(0, 0, W, H);
  const cx = W / 2 + Math.sin(t / 7 * 6.28) * 5, cy = H / 2 + Math.sin(t / 2.7 * 6.28) * 4; g.translate(cx, cy); g.scale(bump, bump); g.rotate(Math.sin(t / 9 * 6.28) * .006); g.translate(-W / 2, -H / 2);
  if (p.dots !== false) { g.fillStyle = 'rgba(0,0,0,.08)'; const o = (t * 36) % 64; for (let x = -64; x < W + 64; x += 64) for (let y = -64; y < H + 64; y += 64) { g.beginPath(); g.arc(x + o, y + o, 4, 0, 7); g.fill(); } }
  for (const it of (p.items || []).filter(i => i.k === 'bignum')) { const d = t - (it.at ?? 0); if (d < 0) continue; const sc = 1.35 - .35 * KTE.spring(d, 2, 8);
    ktText(g, it.t, X(it.x ?? .62) + d * 14, Y(it.y ?? .7) + d * 10, it.sz ?? 900, it.c || '#000', { sc, a: it.a ?? .1, w: 700 }); }
  for (const w of p.who || []) { const fig = { x: X(w.x), y: Y(w.y), s: w.s ?? 2, facing: w.f ?? 1, pose: POSES[seqVal(w.pose, t / dur) || 'stand'], expr: seqVal(w.expr, t / dur) || 'neutral', ex: exAt(w.expr, t, dur),
      talk: talkFor(w.id, p.globalT), blink: (t + 1.3) % 3.1 > 2.95, look: w.look || [0, 0] };
    const [hx, hy, hr] = drawChar(g, w.id, fig, t); if (w.badge) badge(g, hx, hy, hr, w.badge, t, t / dur); }
  for (const it of p.items || []) {
    if (it.k === 'bignum') continue; const a0 = it.at ?? 0, d = t - a0; if (d < 0) continue;
    let ex = 1, exY = 0, exA = 1; if (it.out != null && t > it.out) { const q = KTE.expoIn((t - it.out) / .18); ex = 1 - .4 * q; exY = 60 * q; exA = 1 - q; if (exA <= 0) continue; }
    const x = X(it.x ?? .5), y = Y(it.y ?? .4) + exY, sz = it.sz ?? 160, c = it.c || '#111111';
    if (it.k === 'slam') { const sp = KTE.spring(d); ktText(g, it.t, x, y, sz, c, { sc: (1.7 - .7 * sp) * ex, rot: (it.rot ?? -.14) * (1 - sp), a: clamp(d / .06) * exA }); }
    else if (it.k === 'rise') { const q = KTE.expoOut(d / .33); g.save(); g.beginPath(); g.rect(0, y - sz * .62, W, sz * 1.24); g.clip(); ktText(g, it.t, x, y + sz * 1.2 * (1 - q), sz, c, { sc: ex, a: exA, w: it.w || 600 }); g.restore(); }
    else if (it.k === 'pop') { const q = KTE.backOut(d / .38); if (it.disc) { g.save(); g.globalAlpha *= exA; g.fillStyle = it.disc; g.beginPath(); g.arc(x, y, sz * .78 * q * ex, 0, 7); g.fill(); g.restore(); } ktText(g, it.t, x, y, sz, c, { sc: q * ex, a: exA }); }
    else if (it.k === 'typed') { const n = Math.min(it.t.length, Math.floor(d * (it.cps ?? 22))), str = it.t.slice(0, n), fs = sz, bw = it.bw ?? W * .78;
      g.save(); g.globalAlpha *= exA; const q = KTE.backOut(d / .3, 1.6); g.translate(x, y); g.scale(q * ex, q * ex); rr(g, -bw / 2, -fs * 1.1, bw, fs * 2.2, 30); g.fillStyle = it.bubble || '#3A86FF'; g.fill();
      ktText(g, str + ((d * 2) % 1 < .5 ? '|' : ''), -bw / 2 + 40, 0, fs, it.c || '#fff', { align: 'left', w: 600 }); g.restore(); }
    else if (it.k === 'marker') { const mk = it.mark ?? a0 + .4, q = KTE.expoOut((t - mk) / .3), key = t > mk + .25 ? 1 + .25 * KTE.spring(t - mk - .25, 2.5, 9) : 1;
      g.save(); g.font = `700 ${sz}px Fredoka`; const tw = g.measureText(it.t).width; g.restore(); const fit = Math.min(1, E.W * .94 / Math.max(1, (tw + 40) * 1.4));   // bar + text fit even at the key-zoom peak
      if (t > mk) { g.save(); g.translate(x, y); g.scale(key * ex * fit, key * ex * fit); g.globalAlpha *= exA; g.fillStyle = it.mc || '#FFD23F'; g.beginPath(); const L = -tw / 2 - 20, R = L + (tw + 40) * q; g.moveTo(L, sz * .42); g.lineTo(R, sz * .42 - (R - L) * .0); g.lineTo(R + sz * .18, -sz * .38); g.lineTo(L + sz * .18, -sz * .38); g.closePath(); g.fill(); g.restore(); }
      const qi = KTE.expoOut(d / .33); g.save(); g.beginPath(); g.rect(0, y - sz * key * .75, W, sz * key * 1.5); g.clip(); ktText(g, it.t, x, y + sz * 1.2 * (1 - qi), sz, c, { sc: key * ex, a: exA, fit }); g.restore(); }
    else if (it.k === 'word') { const sp = KTE.backOut(d / .3, 2); ktText(g, it.t, x, y, sz, c, { sc: sp * ex, a: clamp(d / .05) * exA }); }
  }
  g.restore();
  if (p.tag) { const fs = E.vertical ? 34 : 28; g.save(); g.font = `700 ${fs}px Fredoka`; const w = g.measureText(p.tag).width + fs * 1.2; rr(g, 40, 40, w, fs * 1.7, fs * .85); g.fillStyle = 'rgba(17,17,17,.82)'; g.fill(); g.restore(); ktText(g, p.tag, 40 + w / 2, 40 + fs * .85, fs, '#fff', { w: 700 }); }
  if (p.caps) cap(g, p.globalT);
  if (p.ask || p.hookText) vOverlay(g, t, p);   // v3.2: question / premise plate on KT pages too
}

// ---------- v3.2 OUTRO (sign-off + subscribe), drawn straight in the frame. p.v: 'iris' | 'silent' | 'button' | 'ident' ----------
function outro(g, t, p) {
  const W = E.W, H = E.H, V9 = H > W, dur = p.dur, d = t, hero = (x, y, s, pose, expr, f = 1) => drawChar(g, 'YOU', { x, y, s, facing: f, pose: POSES[pose] || POSES.stand, expr, ex: exP(expr), talk: talkFor('YOU', p.globalT), blink: (t + .4) % 3 > 2.86, look: [0, 0] }, t);
  const U = Math.min(W, H) / 1080;
  if (p.v === 'iris') {   // 1930s cartoon iris-out (lemo-opuscar "Rubber Hose"): warm sunburst, hero waves, iris closes on him, sign-off in hand lettering
    const g0 = g.createRadialGradient(W / 2, H * .55, 10, W / 2, H * .55, Math.max(W, H) * .7); g0.addColorStop(0, '#ffe7a8'); g0.addColorStop(1, '#f2a65a'); g.fillStyle = g0; g.fillRect(0, 0, W, H);
    g.save(); g.translate(W / 2, H * .55); g.rotate(t * .15); g.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.max(W, H), -60 * U); g.lineTo(Math.max(W, H), 60 * U); g.fill(); } g.restore();
    const [hx, hy] = hero(W / 2, H * (V9 ? .7 : .9), (V9 ? 3.2 : 2.6), d > .5 ? 'wave' : 'stand', d > 1.4 ? 'laugh' : 'joy');
    const k = KTE.expoIn(clamp((d - 1.9) / 1.0)), R0 = Math.hypot(W, H), r = lerp(R0, 230 * U, k), kk = clamp((d - 3.2) / .5), rr0 = r * (1 - KTE.expoIn(kk));
    g.save(); g.fillStyle = '#111'; g.beginPath(); g.rect(0, 0, W, H); g.moveTo(hx + Math.max(0, rr0), hy); g.arc(hx, hy, Math.max(0, rr0), 0, Math.PI * 2, true); g.fill('evenodd'); g.restore();
    if (d > 3.6) marker(g, p.line || 'See you between the ifs!', W / 2, H * .45, (V9 ? 64 : 92) * U, '#f6ecd6', -.04, KTE.backOut((d - 3.6) / .4), 1);
    if (d > 4.1) ktText(g, 'SUBSCRIBE', W / 2, H * .58, 64 * U, '#ffd23f', { sc: KTE.backOut((d - 4.1) / .35), w: 700 });
  } else if (p.v === 'silent') {   // 1920s silent-film title card (lemo-opuscar "Silent Film"): flicker, grain, ornate border
    const fl = .9 + .1 * Math.sin(t * 47) * Math.sin(t * 13); g.fillStyle = '#0d0b0a'; g.fillRect(0, 0, W, H);
    g.save(); g.globalAlpha = fl; g.strokeStyle = '#e9dfc8'; const m = 70 * U; g.lineWidth = 6 * U; g.strokeRect(m, m, W - 2 * m, H - 2 * m); g.lineWidth = 2 * U; g.strokeRect(m + 18 * U, m + 18 * U, W - 2 * m - 36 * U, H - 2 * m - 36 * U);
    for (const [cx, cy] of [[m, m], [W - m, m], [m, H - m], [W - m, H - m]]) { g.beginPath(); g.arc(cx, cy, 22 * U, 0, 7); g.stroke(); }
    const a1 = clamp((d - .3) / .5), a2 = clamp((d - 1.5) / .5), a3 = clamp((d - 2.8) / .4);
    ktText(g, 'The End', W / 2, H * .36, 150 * U, '#efe6d2', { a: a1, font: '"Playfair Display"', w: 900 });
    ktText(g, '... or is it?', W / 2, H * .5, 70 * U, '#cfc4ac', { a: a2, font: '"Playfair Display"', w: 900 });
    if (a3 > 0) { g.save(); g.globalAlpha *= a3; const bw = 520 * U, bh = 110 * U; rr(g, W / 2 - bw / 2, H * .64 - bh / 2, bw, bh, 12 * U); g.strokeStyle = '#efe6d2'; g.lineWidth = 4 * U; g.stroke(); g.restore(); ktText(g, 'SUBSCRIBE', W / 2, H * .64, 64 * U, '#efe6d2', { a: a3, font: '"Playfair Display"', w: 900 }); }
    g.restore(); g.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 160; i++) { const x = (Math.sin(i * 91.7 + t * 33) * .5 + .5) * W, y = (Math.sin(i * 47.3 + t * 21) * .5 + .5) * H; g.fillRect(x, y, 2, 2); }
    if (Math.sin(t * 7.3) > .97) { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(W * (.2 + .6 * Math.abs(Math.sin(t))), 0, 3, H); }
  } else if (p.v === 'button') {   // the classic YouTube ask, acted by the hero (huashu pop/slam): he walks in, presses SUBSCRIBE, the bell rings
    g.fillStyle = '#14213D'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.06)'; const o = (t * 36) % 64; for (let x = -64; x < W + 64; x += 64) for (let y = -64; y < H + 64; y += 64) { g.beginPath(); g.arc(x + o, y + o, 4, 0, 7); g.fill(); }
    const walkK = clamp(d / 1.1), hxp = lerp(-.1, V9 ? .32 : .36, KTE.expoOut(walkK)), press = d > 1.6, pk = clamp((d - 1.6) / .12);
    hero(W * hxp, H * (V9 ? .74 : .92), V9 ? 2.8 : 2.4, walkK < 1 ? 'stand' : press ? 'point' : 'stand', press ? 'joy' : 'happy');
    const bx = W * (V9 ? .66 : .64), by = H * (V9 ? .5 : .45), bw = 430 * U, bh = 120 * U, sq = press ? 1 - .14 * Math.exp(-18 * (d - 1.6)) * (pk < 1 ? pk : 1) : KTE.backOut(clamp((d - .4) / .35));
    g.save(); g.translate(bx, by); g.scale(sq, sq); rr(g, -bw / 2, -bh / 2, bw, bh, bh / 2); g.fillStyle = press ? '#5a5a66' : '#e8322a'; g.fill(); g.restore();
    ktText(g, press ? 'SUBSCRIBED ✓' : 'SUBSCRIBE', bx, by, 54 * U, '#fff', { sc: sq, w: 700 });
    if (d > 2.0) { const q = KTE.backOut((d - 2.0) / .35), sw = Math.sin((d - 2.0) * 22) * Math.exp(-3 * (d - 2.0)) * .5; g.save(); g.translate(bx + bw * .62, by - bh * .1); g.scale(q, q); g.rotate(sw); g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(-34 * U, 26 * U); g.quadraticCurveTo(-34 * U, -40 * U, 0, -42 * U); g.quadraticCurveTo(34 * U, -40 * U, 34 * U, 26 * U); g.closePath(); g.fill(); g.beginPath(); g.arc(0, 34 * U, 10 * U, 0, 7); g.fill(); g.restore(); }
    if (d > 2.6) ktText(g, '👍', bx - bw * .1, by + bh * 1.25, 90 * U, '#fff', { sc: KTE.backOut((d - 2.6) / .35) });
    if (d > 3.0) marker(g, p.line || 'New what if every day', V9 ? W / 2 : bx, by - bh * (V9 ? 2.6 : 1.6), (V9 ? 52 : 58) * U, '#c8f04a', -.04, KTE.backOut((d - 3.0) / .3), 1);
  } else {   // 'ident': channel card (logo slam + tagline) + the subscribe / bell / like animation (v3.2.3, Vivek 18 Nov: no dashed end-screen boxes)
    g.fillStyle = '#F4EFE6'; g.fillRect(0, 0, W, H); g.fillStyle = '#FFD23F'; const band = KTE.expoOut(clamp(d / .5)); g.fillRect(0, H * (V9 ? .26 : .18), W * band, H * (V9 ? .2 : .3));
    const lx = V9 ? W / 2 : W * .3;
    ktText(g, 'BETWEEN', lx, H * (V9 ? .32 : .28), 130 * U, '#111', { sc: 1.7 - .7 * KTE.spring(d - .3), a: clamp((d - .3) / .06), w: 700 });
    ktText(g, 'THE IFS', lx, H * (V9 ? .41 : .42), 130 * U, '#111', { sc: 1.7 - .7 * KTE.spring(d - .65), a: clamp((d - .65) / .06), w: 700 });
    if (d > 1.2) ktText(g, 'A new "What if…?" every day', lx, H * (V9 ? .5 : .56), 44 * U, '#333', { a: clamp((d - 1.2) / .3), w: 600 });
    const T_IN = 1.4, T_PRESS = 2.3, T_BELL = 2.7, T_LIKE = 3.3, press = d > T_PRESS;
    hero(V9 ? W * .26 : W * .065, H * (V9 ? .86 : .93), V9 ? 2.4 : 2.0, d > T_PRESS - .35 && d < T_PRESS + 1.2 ? 'point' : 'wave', 'joy');
    const bx = V9 ? W * .62 : W * .72, by = H * (V9 ? .66 : .7), bw = 430 * U, bh = 120 * U;   // on the cream, below the yellow band (bell is yellow)
    if (d > T_IN) {
      const pk = clamp((d - T_PRESS) / .12), sq = press ? 1 - .14 * Math.exp(-18 * (d - T_PRESS)) * (pk < 1 ? pk : 1) : KTE.backOut(clamp((d - T_IN) / .35));
      if (press && d < T_PRESS + .5) { const q = (d - T_PRESS) / .5; g.save(); g.strokeStyle = `rgba(232,50,42,${.5 * (1 - q)})`; g.lineWidth = 6 * U; rr(g, bx - bw / 2 * (1 + .25 * q), by - bh / 2 * (1 + .6 * q), bw * (1 + .25 * q), bh * (1 + .6 * q), bh * .6); g.stroke(); g.restore(); }   // tap ripple
      g.save(); g.translate(bx, by); g.scale(sq, sq); rr(g, -bw / 2, -bh / 2, bw, bh, bh / 2); g.fillStyle = press ? '#5a5a66' : '#e8322a'; g.fill(); g.restore();
      ktText(g, press ? 'SUBSCRIBED ✓' : 'SUBSCRIBE', bx, by, 54 * U, '#fff', { sc: sq, w: 700 });
    }
    if (d > T_BELL) { const q = KTE.backOut((d - T_BELL) / .35), sw = Math.sin((d - T_BELL) * 22) * Math.exp(-3 * (d - T_BELL)) * .5; g.save(); g.translate(bx + bw * .62, by - bh * .1); g.scale(q, q); g.rotate(sw); g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(-34 * U, 26 * U); g.quadraticCurveTo(-34 * U, -40 * U, 0, -42 * U); g.quadraticCurveTo(34 * U, -40 * U, 34 * U, 26 * U); g.closePath(); g.fill(); g.beginPath(); g.arc(0, 34 * U, 10 * U, 0, 7); g.fill(); g.restore(); }
    if (d > T_LIKE) ktText(g, '👍', bx - bw * .1, by + bh * 1.25, 90 * U, '#fff', { sc: KTE.backOut((d - T_LIKE) / .35) });
  }
  if (p.tag) { const fs = V9 ? 34 : 28; g.save(); g.font = `700 ${fs}px Fredoka`; const w = g.measureText(p.tag).width + fs * 1.2; rr(g, 40, 40, w, fs * 1.7, fs * .85); g.fillStyle = 'rgba(17,17,17,.82)'; g.fill(); g.restore(); ktText(g, p.tag, 40 + w / 2, 40 + fs * .85, fs, '#fff', { w: 700 }); }
}
const B0 = { charsheet, faces, scene, face, insert, blueprint, topdown, title, end }, B = { shortEnd };
B.kt = kt; B.outro = outro;
for (const k in B0) B[k] = (g, t, info) => { if (!E.vertical) return B0[k](g, t, info);
  const W0 = E.W, H0 = E.H, kk = H0 / 1080, vis = W0 / kk, left = clamp(panFor(info, t) - vis / 2, 0, 1920 - vis);
  E.W = 1920; E.H = 1080; E.vertical = false; VERT = { left, k: kk }; GQ.length = 0; g.save(); g.scale(kk, kk); g.translate(-left, 0);
  try { B0[k](g, t, info); } finally { g.restore(); E.W = W0; E.H = H0; E.vertical = true; VERT = null; }
  for (const q of GQ) ghostBubble(g, ...q); cap(g, info.globalT); vOverlay(g, t, info); if (info.clock && !info.stamp) vOverlay(g, t, { ...info, hookText: null, ask: null, fring: null, stamp: info.clock }); };

// ---------- v3.2 overlays (borrowed from the ReachMora study): hand-lettered pops, rubber-stamp slam with shake, polaroid freeze ending ----------
const POPC = { lime: '#c8f04a', cream: '#f6ecd6', red: '#ff5a4a', gold: '#ffd25a', sky: '#8fd3ff', pink: '#ff9ac8', white: '#ffffff' };
const backOut = x => { x = clamp(x); const c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
function marker(g, str, x, y, sz, col, rot, sc, a) {
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.scale(sc, sc); g.font = `400 ${sz}px "Permanent Marker"`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = sz * .2; g.strokeStyle = '#18161b'; g.strokeText(str, 0, 0); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillText(str, sz * .05, sz * .07); g.fillStyle = col; g.fillText(str, 0, 0); g.restore();
}
function fxPops(g, t, p) {
  for (const [i, o] of (p.pops || []).entries()) {
    const a0 = o.at ?? 0, t1 = o.to ?? p.dur; if (t < a0) continue;
    const kIn = prog(t, a0, a0 + .28), a = Math.min(clamp(kIn * 3), 1 - prog(t, t1 - .25, t1)); if (a <= 0) continue;
    const x = (o.x ?? .72) <= 1 ? (o.x ?? .72) * E.W : o.x, y = (o.y ?? (.28 + i * .14)) <= 1 ? (o.y ?? (.28 + i * .14)) * E.H : o.y;
    const rot = (o.rot ?? (i % 2 ? .05 : -.06)) + Math.sin((t - a0) * 2.1 + i) * .012, sc = backOut(kIn) * (1 + Math.sin((t - a0) * 3 + i) * .012);
    marker(g, o.t, x, y + Math.sin((t - a0) * 2.4 + i) * 3, o.sz ?? 96, POPC[o.c] || o.c || POPC.lime, rot, sc, a);
  }
}
function slamShake(p, t) { const s = p.slam; if (!s) return null; const d = t - (s.at ?? 0); if (d < .14 || d > .55) return null; const q = 1 - (d - .14) / .41, A = 16 * q * q; return [Math.sin(d * 97) * A, Math.cos(d * 83) * A * .7]; }
function fxSlam(g, t, p) {
  const s = p.slam; if (!s || t < (s.at ?? 0)) return; const d = t - (s.at ?? 0), k = clamp(d / .14), sc = 2.6 - 1.6 * ease.in(k), a = Math.min(clamp(d / .06), 1 - prog(t, (s.to ?? p.dur) - .25, s.to ?? p.dur));
  const x = (s.x ?? .5) <= 1 ? (s.x ?? .5) * E.W : s.x, y = (s.y ?? .42) <= 1 ? (s.y ?? .42) * E.H : s.y, sz = s.sz ?? 110, col = POPC[s.c] || s.c || POPC.red;
  g.save(); g.globalAlpha *= a * (k < 1 ? .8 : .92); g.translate(x, y); g.rotate(s.rot ?? -.12); g.scale(sc, sc); g.font = `700 ${sz}px Fredoka`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(s.t).width + sz * .7, h = sz * 1.25; g.lineWidth = sz * .1; g.strokeStyle = col; rr(g, -w / 2, -h / 2, w, h, sz * .12); g.stroke();
  g.fillStyle = col; g.fillText(s.t, 0, sz * .04);
  g.globalCompositeOperation = 'destination-out'; for (let n = 0; n < 60; n++) { const r = ((n * 7919) % 97) / 97, q = ((n * 104729) % 89) / 89; g.fillRect(-w / 2 + r * w, -h / 2 + q * h, 3 + (n % 4) * 2, 2 + (n % 3)); }   // ink grain
  g.restore();
}
const POLC = {};
function fxPolaroid(g, t, p, drawFn) {
  const o = p.polaroid, a0 = o.at ?? 0, cv = g.canvas, M = g.getTransform();
  let img = POLC[p.id ?? JSON.stringify(o)];
  if (!img) { img = new OffscreenCanvas(cv.width, cv.height); const c2 = img.getContext('2d'); c2.setTransform(M); drawFn(c2, a0, p); POLC[p.id ?? JSON.stringify(o)] = img; }
  const d = t - a0, k = ease.out(clamp(d / .7));
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'blur(10px) brightness(.45)'; g.drawImage(img, 0, 0); g.filter = 'none'; g.restore();
  const W = E.W * lerp(1, .62, k), H = W * E.H / E.W, rot = lerp(0, o.rot ?? -.06, k), cx = E.W / 2, cy = E.H * lerp(.5, .46, k), pad = W * .035, bot = W * .16;
  g.save(); g.translate(cx, cy); g.rotate(rot);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-W / 2 - pad + 14, -H / 2 - pad + 18, W + pad * 2, H + pad + bot);
  g.fillStyle = '#f7f2e8'; g.fillRect(-W / 2 - pad, -H / 2 - pad, W + pad * 2, H + pad + bot);
  g.drawImage(img, 0, 0, cv.width, cv.height, -W / 2, -H / 2, W, H);
  if (o.ring) { const [rx, ry, rr0] = o.ring, q = clamp((d - .7) / .5); if (q > 0) { g.strokeStyle = '#e8332a'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); const X = -W / 2 + rx / 1920 * W, Y = -H / 2 + ry / 1080 * H, R = rr0 / 1920 * W; g.ellipse(X, Y, R * 1.12, R, -.2, -1.2, -1.2 + q * Math.PI * 2.08); g.stroke(); } }
  const ca = clamp((d - .9) / .4); if (ca > 0) marker(g, o.caption || '', 0, H / 2 + bot * .55, W * .062, '#2a2228', 0, 1, ca);
  g.restore();
  if (d < .3) { g.fillStyle = `rgba(255,255,255,${(1 - d / .3) ** 2})`; g.fillRect(0, 0, E.W, E.H); }
}
for (const s of E.shots || []) {
  if (s.params?.k === '3d') continue;
  registerShot(s.id, { draw(g, t, info) { const f = B[info.k]; if (!f) { text(g, 'missing builder ' + info.k, E.W / 2, E.H / 2, { color: '#f44' }); return; }
    if (info.polaroid && t >= (info.polaroid.at ?? 0)) { fxPolaroid(g, t, { ...info, id: s.id }, f); return; }
    const shk = slamShake(info, t); if (shk) { g.save(); g.translate(shk[0], shk[1]); }
    f(g, t, info); if (shk) g.restore();
    fxPops(g, t, info); fxSlam(g, t, info);
    if (info.tag && info.k !== 'kt') { const fs = E.vertical ? 34 : 28; g.save(); g.font = `700 ${fs}px Fredoka`; const w = g.measureText(info.tag).width + fs * 1.2; rr(g, 40, 40, w, fs * 1.7, fs * .85); g.fillStyle = 'rgba(17,17,17,.82)'; g.fill(); g.restore(); ktText(g, info.tag, 40 + w / 2, 40 + fs * .85, fs, '#fff', { w: 700 }); } } });
}
