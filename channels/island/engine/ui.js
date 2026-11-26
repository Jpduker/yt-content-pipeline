// 2D overlay for Island Shorts/long-forms: hook plate, narration subtitles, dialogue box (typed), closing question, fades.
// Authored in a logical space (portrait 1080×1920 / landscape 1920×1080) and scaled onto the real canvas.
const cv = document.getElementById('ov'), g = cv.getContext('2d');
let TL = null, W = 1080, H = 1920, portrait = true;
let CX = 495;   // the ONE horizontal centre for centred overlays (safe-area centre in 9:16). Box and text must share it (Vivek 2026-11-24: plate text was off-centre)
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };

// Name tags: the first time a character is on screen in a video, a small "NAME · who they are" card slides in (viewers meet the cast in any order).
// shot.tags = [{ name, role, t?, big? }] overrides for that shot; cast entry tag: false skips one; timeline.tags === false turns it off.
const ROLES = { gus: ['GUS', 'the lighthouse keeper'], mabel: ['MABEL', 'his cat · the real detective'], pip: ['PIP', 'a gull who sees everything'], rollo: ['ROLLO', 'a very hungry mouse'],
  wren: ['OLD WREN', 'the postmistress · keeper of old tales'], dunn: ['DUNN', 'the harbour master'], marlo: ['MARLO', 'the ferry pilot'],
  crane: ['SILAS CRANE', 'a salvage merchant'], fenwick: ['MR FENWICK', 'the council assessor'], stranger: ['THE STRANGER', 'who is she?'] };
let TAGS = [];
function buildTags() {
  TAGS = []; if (TL.tags === false) return; const seen = new Set();
  TL.shots.forEach((s, i) => {
    if (s.insert) return;   // an insert is a full-frame close-up: no name cards over it (2026-11-26, S83: GUS card on the ledger page)
    const t0 = s.a + (i === 0 && TL.hook ? Math.max(.6, (TL.hookEnd || 0) + .2) : .7);
    if (s.tags) { s.tags.forEach((g, j) => TAGS.push({ t: s.a + (g.t ?? (.7 + j * 1.2)), d: Math.min(g.d || 3.4, s.b - s.a - (g.t ?? (.7 + j * 1.2)) - .5), name: g.name, role: g.role, big: g.big, slot: j })); (s.tagsSeen || []).forEach(k => seen.add(k)); return; }
    let j = 0; for (const k in (s.cast || {})) { if (!ROLES[k] || seen.has(k) || s.cast[k].tag === false) continue; seen.add(k); const tt = t0 + j * 1.1, end = s.cam && s.cam.punch ? Math.min(s.b, s.a + s.cam.punch.t - .05) : s.b, dd = Math.min(3.2 + Math.max(0, 2.2 - j * 1.1), end - tt - .5); if (dd > 1.0) { TAGS.push({ t: tt, d: dd, name: ROLES[k][0], role: ROLES[k][1], slot: j, who: k }); j++; } else seen.delete(k); }   // a name card never outlives its shot (else it sits over the next one) }
  });
}
// Name card (2026-11-24, Vivek: "the names appear in the same place every time… move them near the respective character, near the head").
// The card sits just above the character's head with a small pointer down to it, and follows them as the camera moves. If there is
// no room above (frame top, a plate, another card, another character) it tries above-left/right, then beside the head. Cards for
// places or custom tags (no character) keep the old top-left slot.
let SCR = {};
const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
function tagSize(v) {   // card width/height from its text (cached: the same on every frame)
  if (v.bw) return; const k = v.big ? 1.3 : 1; g.save();
  g.font = `600 ${Math.round(36 * k)}px Cinzel`; const nw = g.measureText(v.name).width; g.font = `italic 500 ${Math.round(30 * k)}px "Cormorant Garamond"`; const rw = g.measureText(v.role).width;
  g.restore(); v.k = k; v.bw = Math.max(nw, rw) + 52 * k; v.bh = 88 * k;
}
const S0f = () => portrait ? SAFE : { x0: 40, x1: W - 40, y0: 40, y1: H - 40 };
function tagRect(v, c, side) {   // where v's card sits on `side` of its character's screen box c (clamped into the safe area, above the caption band)
  const bw = v.bw, bh = v.bh, gap = 22, S0 = S0f(), hx = (c.x0 + c.x1) / 2 * W, top = c.y0 * H, mid = (c.y0 * .7 + c.y1 * .3) * H;
  const p = { down: [hx - bw / 2, top - gap - bh], left: [c.x1 * W + gap, mid - bh / 2], right: [c.x0 * W - gap - bw, mid - bh / 2] }[side];
  const yMax = portrait ? 1140 - bh : S0.y1 - 6 - bh;   // never down into the caption / dialogue band
  return { x: Math.min(Math.max(p[0], S0.x0 + 6), S0.x1 - 6 - bw), y: Math.min(Math.max(p[1], S0.y0 + 6), yMax), w: bw, h: bh, x0: p[0], y0: p[1], hx, top, mid };
}
// the side is chosen ONCE per card, from the scene when the card is fully in (deterministic, so every render worker agrees); cards already
// on screen at that moment are obstacles too (2026-11-25: two cards for two characters standing close drew on top of each other)
function decideTag(v) {
  if (v.side) return; tagSize(v);
  // the card waits until its character is actually in frame (2026-11-25: S41 the Stranger walks in from below the frame; her card
  // showed over empty sea); never in frame while the card would be up → no card
  const inF = o => o && (o.x0 + o.x1) / 2 > .04 && (o.x0 + o.x1) / 2 < .96 && o.y1 > .12 && o.y0 < .86;
  let tc = v.t + .5, S1 = (window.__screenAt && window.__screenAt(tc)) || SCR;
  while (!inF(S1[v.who]) && tc < v.t + v.d - .8) { tc += .25; S1 = (window.__screenAt && window.__screenAt(tc)) || SCR; }
  const c1 = S1[v.who]; if (!inF(c1)) { v.side = 'down'; v.skip = true; return; }
  if (tc > v.t + .5) { const sh = tc - .5 - v.t; v.t += sh; v.d -= sh; }
  const obs = [];   // [rect, weight]
  if (TL.hook && tc < TL.hookEnd) obs.push([{ x: 100, y: 280, w: 790, h: 280 }, 3]); if (TL.ask && v.t + v.d > TL.askAt) obs.push([{ x: 100, y: 280, w: 790, h: 280 }, 3]);
  obs.push([{ x: 0, y: (portrait ? 1150 : H - 320), w: W, h: 320 }, 3]);   // captions / dialogue band
  for (const [kk, o] of Object.entries(S1)) obs.push([{ x: o.x0 * W, y: o.y0 * H, w: (o.x1 - o.x0) * W, h: (o.y1 - o.y0) * H }, 2]);   // every body, its own included
  for (const u of TAGS) {   // earlier cards still up at tc
    if (u === v || !u.who || u.t > v.t || (u.t === v.t && TAGS.indexOf(u) > TAGS.indexOf(v)) || u.t + u.d + .5 < tc) continue;
    decideTag(u); if (u.skip || !S1[u.who]) continue; const r = tagRect(u, S1[u.who], u.side); obs.push([{ x: r.x - 8, y: r.y - 8, w: r.w + 16, h: r.h + 16 }, 2]);
  }
  let b1 = null;
  for (const dir of ['down', 'left', 'right']) { const r = tagRect(v, c1, dir);
    const bad = obs.reduce((m, [o, wt]) => Math.max(m, hit(r, o) ? wt : 0), 0) + (Math.abs(r.x - r.x0) > v.bw * .5 || Math.abs(r.y - r.y0) > 40 ? 1 : 0);
    if (!b1 || bad < b1.bad) b1 = { dir, bad }; if (!bad) break; }
  v.side = b1.dir; v.skip = b1.bad >= 2;   // every place would cover someone or another card: better no card than a card over them
  // ...and for as long as it stays up (2026-11-26, S51: Gus walked into his own card): if a body moves under it later, end it before then
  if (!v.skip) for (let ts = tc + .25; ts < v.t + v.d + .5; ts += .25) {   // fully faded by the last clear sample
    const S2 = (window.__screenAt && window.__screenAt(ts)) || SCR, c2 = S2[v.who]; if (!c2) break;
    const r2 = tagRect(v, c2, v.side), over = Object.values(S2).some(o => hit(r2, { x: o.x0 * W, y: o.y0 * H, w: (o.x1 - o.x0) * W, h: (o.y1 - o.y0) * H }));
    if (over) { v.d = Math.max(.9, ts - .75 - v.t); break; } }
}
let FR = [], FRt = -1;   // cards drawn in the current frame
function nameTag(t, v) {
  if (t !== FRt) { FR = []; FRt = t; }
  if (v.who && !v.side && t >= v.t && SCR[v.who]) decideTag(v);   // may move v.t later (character not in frame yet), so before the fade
  const a = ss(seg(t, v.t, v.t + .45)) * (1 - ss(seg(t, v.t + v.d, v.t + v.d + .5))); if (a <= 0) return;
  tagSize(v); const k = v.k, bw = v.bw, bh = v.bh, c = v.who && SCR[v.who];
  g.save(); g.textBaseline = 'alphabetic';
  if (!c) {   // a place / custom card: old fixed slot, top-left
    const x = 84 - (1 - a) * 20, y = (portrait ? 600 : 110) + (v.slot || 0) * 118 * k; tagCard(x, y, bw, bh, k, v, a, null); g.restore(); return; }
  decideTag(v); if (v.skip) { g.restore(); return; }
  const r = tagRect(v, c, v.side);
  for (const o of FR) if (hit({ x: r.x - 6, y: r.y - 6, w: r.w + 12, h: r.h + 12 }, o)) r.y = Math.max(S0f().y0 + 6, o.y - bh - 10);   // safety net: stack above a card already drawn
  if (FR.some(o => hit(r, o))) { g.restore(); return; }
  FR.push({ x: r.x, y: r.y, w: bw, h: bh });
  tagCard(r.x, r.y + (1 - a) * 10, bw, bh, k, v, a, { dir: v.side, hx: Math.min(Math.max(r.hx, r.x + 24), r.x + bw - 24), hy: r.top, mid: r.mid });
  g.restore();
}
function tagCard(x, y, bw, bh, k, v, a, ptr) {
  box('tag', x, y, bw, bh); UIR[UIR.length - 1].n = v.name; UIR[UIR.length - 1].who = v.who || null;
  g.globalAlpha = a; g.fillStyle = 'rgba(8,10,20,.9)'; g.strokeStyle = 'rgba(214,190,130,.95)'; g.lineWidth = 2;
  g.beginPath(); g.roundRect(x, y, bw, bh, 10 * k);
  g.fill(); g.stroke();
  if (ptr) {   // small pointer from the card to the head
    g.beginPath();
    if (ptr.dir === 'down') { const px = ptr.hx; g.moveTo(px - 11, y + bh - 1); g.lineTo(px, y + bh + 14); g.lineTo(px + 11, y + bh - 1); }
    else if (ptr.dir === 'left') { const py = Math.min(Math.max(ptr.mid, y + 20), y + bh - 20); g.moveTo(x + 1, py - 11); g.lineTo(x - 14, py); g.lineTo(x + 1, py + 11); }
    else { const py = Math.min(Math.max(ptr.mid, y + 20), y + bh - 20); g.moveTo(x + bw - 1, py - 11); g.lineTo(x + bw + 14, py); g.lineTo(x + bw - 1, py + 11); }
    g.closePath(); g.fillStyle = 'rgba(8,10,20,.9)'; g.fill(); g.stroke();
    g.fillStyle = 'rgba(8,10,20,1)'; if (ptr.dir === 'down') g.fillRect(ptr.hx - 10, y + bh - 3, 20, 4);   // hide the border line under the pointer's mouth
  }
  g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 6; const cx = x + bw / 2;
  g.font = `600 ${Math.round(36 * k)}px Cinzel`; g.fillStyle = '#e8cf8f'; g.fillText(v.name, cx, y + 40 * k); txt('tag', v.name, cx, y + 28 * k, 36 * k);
  g.font = `italic 500 ${Math.round(30 * k)}px "Cormorant Garamond"`; g.fillStyle = '#f3ead6'; g.fillText(v.role, cx, y + 74 * k); txt('tag', v.role, cx, y + 64 * k, 30 * k);
}
export async function overlayReady(timeline, aspect) {
  TL = timeline; portrait = aspect < 1; W = portrait ? 1080 : 1920; H = portrait ? 1920 : 1080; buildTags();
  CX = portrait ? (SAFE.x0 + SAFE.x1) / 2 : W / 2;
  await Promise.all(['500 40px Cinzel', '700 40px Cinzel', 'italic 500 40px "Cormorant Garamond"', '600 40px "Cormorant Garamond"', '500 40px "Cormorant Garamond"'].map(f => document.fonts.load(f)));
}
function wrap(text, maxW) {
  const words = text.split(' '), lines = []; let cur = '';
  for (const w of words) { const tr = cur ? cur + ' ' + w : w; if (g.measureText(tr).width > maxW && cur) { lines.push(cur); cur = w; } else cur = tr; }
  if (cur) lines.push(cur); return lines;
}
function ornament(cx, y, w, a) {
  g.save(); g.globalAlpha = a; g.lineWidth = 1.5;
  for (const s of [-1, 1]) { const gr = g.createLinearGradient(cx, 0, cx + s * w, 0); gr.addColorStop(0, 'rgba(226,201,137,1)'); gr.addColorStop(1, 'rgba(226,201,137,0)'); g.strokeStyle = gr; g.beginPath(); g.moveTo(cx + s * 14, y); g.lineTo(cx + s * w, y); g.stroke(); }
  g.fillStyle = '#e2c989'; g.beginPath(); g.moveTo(cx, y - 5); g.lineTo(cx + 5, y); g.lineTo(cx, y + 5); g.lineTo(cx - 5, y); g.closePath(); g.fill(); g.restore();
}
// A gold-bordered plate with centred italic text (hook at the start, question at the end)
function plate(text, y, a, o = {}) {
  if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle';
  const fs = o.size || (portrait ? 60 : 54); g.font = `italic 500 ${fs}px "Cormorant Garamond"`;
  const maxW = (portrait ? 840 : 1100), lines = wrap(text, maxW - 80), lh = fs * 1.12, bh = lines.length * lh + 64 + (o.label ? 36 : 0), bw = Math.min(maxW, Math.max(...lines.map(l => g.measureText(l).width)) + 110);
  const x = CX - bw / 2, yy = y - bh / 2 + (1 - a) * 12; if (a > .05) box(o.k || 'plate', x, yy, bw, bh);
  const gr = g.createLinearGradient(0, yy, 0, yy + bh); gr.addColorStop(0, 'rgba(14,18,34,.88)'); gr.addColorStop(1, 'rgba(6,8,18,.92)');
  g.fillStyle = gr; g.fillRect(x, yy, bw, bh); g.strokeStyle = 'rgba(214,190,130,.9)'; g.lineWidth = 2; g.strokeRect(x + 1, yy + 1, bw - 2, bh - 2); g.strokeStyle = 'rgba(214,190,130,.35)'; g.lineWidth = 1; g.strokeRect(x + 7, yy + 7, bw - 14, bh - 14);
  g.fillStyle = '#e2c989'; for (const [px, py] of [[x, yy], [x + bw, yy], [x, yy + bh], [x + bw, yy + bh]]) { g.beginPath(); g.moveTo(px, py - 6); g.lineTo(px + 6, py); g.lineTo(px, py + 6); g.lineTo(px - 6, py); g.closePath(); g.fill(); }
  let ty = yy + 32 + (o.label ? 36 : 0) + lh / 2;
  if (o.label) { g.font = '500 26px Cinzel'; g.fillStyle = '#d8c28e'; g.fillText(o.label.split('').join(String.fromCharCode(8202)), CX, yy + 40); g.font = `italic 500 ${fs}px "Cormorant Garamond"`; }
  g.fillStyle = '#f6f0e2'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 8;
  for (const l of lines) { g.fillText(l, CX, ty); txt(o.k || 'plate', l, CX, ty, fs); ty += lh; }
  g.restore();
}
// —— CAPTIONS v2 (2026-11-18): built from forced-alignment word times (tools/words.py). A caption is a phrase of ≤ 4 words / ≤ 24 chars that
// never crosses a sentence end; it appears on its first word and leaves on its last (+.25 s, or earlier when the next phrase starts), so two
// captions are never on screen together. The spoken word is gold, words already said are cream, words still to come are dim.
// Placement: inside the YouTube Shorts safe area (above the title/description overlay, left of the button column).
export const SAFE = { x0: 60, x1: 930, y0: 230, y1: 1440 };   // portrait 1080×1920, approximate Shorts UI-free zone (checked by tools/audit)
const UIR = []; window.__ui = UIR;   // every drawn UI element registers its box here each frame (for the audit)
const box = (k, x, y, w, h) => UIR.push({ k, x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) });
// text lines register too, so the audit can prove they are centred inside their box and do not spill out of it
const txt = (k, line, cx, cy, fs) => { const w = g.measureText(line).width; UIR.push({ k: 'text', of: k, x: Math.round(cx - w / 2), y: Math.round(cy - fs / 2), w: Math.round(w), h: Math.round(fs) }); };
function phrases(v) {
  if (v._ph) return v._ph; const W_ = v.w && v.w.length ? v.w : [[v.sub, v.t, v.t + (v.d || 2)]], out = []; let cur = [];
  for (const w of W_) { cur.push(w); const txt = cur.map(x => x[0]).join(' '), end = /[.!?…]["”’]?$/.test(w[0]), soft = /[,;:—]$/.test(w[0]);
    if (end || cur.length >= 4 || txt.length >= 24 || (soft && cur.length >= 2)) { out.push(cur); cur = []; } }
  if (cur.length) out.push(cur); return (v._ph = out);
}
function allPhrases() { if (TL._ph) return TL._ph; const P = []; for (const s of TL.shots) for (const v of s.vo) if (!v.dlg) for (const ws of phrases(v)) { ws.cut = s.b; P.push(ws); } P.sort((a, b) => a[0][1] - b[0][1]); return (TL._ph = P); }
function captions(t) {   // a caption never crosses a cut (2026-11-18 review: 'Rollo sneezed.' sat on the next shot)
  const P = allPhrases(); let i = -1;
  for (let k = 0; k < P.length; k++) { const a = P[k][0][1] - .06, nx = k + 1 < P.length ? P[k + 1][0][1] - .06 : Infinity, dn = (TL._dl || (TL._dl = TL.shots.flatMap(s => s.vo.filter(v => v.dlg).map(v => v.t - .3)))).find(x => x > a) ?? Infinity, b = Math.min(P[k][P[k].length - 1][2] + .25, nx, P[k].cut ?? Infinity, dn); if (t >= a && t < b) { i = k; break; } }
  if (i < 0) return; const ws = P[i], a = ss(seg(t, ws[0][1] - .06, ws[0][1] + .06));
  g.save(); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const fs = portrait ? 64 : 54; g.font = `italic 600 ${fs}px "Cormorant Garamond"`;
  const sp = g.measureText(' ').width, widths = ws.map(w => g.measureText(w[0]).width), tw = widths.reduce((x, y) => x + y, 0) + sp * (ws.length - 1);
  const cx = CX, y = portrait ? 1250 : H - 96; let x = cx - tw / 2;
  g.globalAlpha = a; box('caption', cx - tw / 2 - 20, y - fs, tw + 40, fs + 18);   // no shade behind captions (Vivek 2026-11-19: 'feels off'); a dark outline keeps them readable
  g.shadowColor = 'rgba(0,0,0,.95)'; g.shadowBlur = 10; g.shadowOffsetY = 3;
  g.lineJoin = 'round'; g.lineWidth = Math.max(4, fs * .14); g.strokeStyle = 'rgba(4,5,10,.88)';
  ws.forEach((w, j) => { const said = t >= w[2], now = t >= w[1] - .03 && t < w[2]; g.strokeText(w[0], x, y); g.fillStyle = now ? '#ffd36e' : said ? '#f6f0e2' : 'rgba(246,240,226,.62)'; g.fillText(w[0], x, y); x += widths[j] + sp; });
  g.restore();
}
function dialogue(t, v) {
  // in on the first word, out .45 s after the last, but fully gone before the next dialogue box starts to come in
  // (2026-11-25: CH02 S27, two lines of the Stranger .6 s apart drew two boxes on top of each other for a frame)
  const d = v.d || 3, nt = (TL._dlt || (TL._dlt = TL.shots.flatMap(s => s.vo.filter(u => u.dlg).map(u => u.t)).sort((x, y) => x - y))).find(x => x > v.t + .01) ?? Infinity;
  const o1 = Math.min(v.t + d + .45, nt - .26), o0 = Math.min(v.t + d + .2, o1 - .12);
  const a = ss(seg(t, v.t - .25, v.t)) * (1 - ss(seg(t, o0, o1)));
  if (a <= 0) return;
  g.save(); g.globalAlpha = a;
  const bw = portrait ? 840 : 1180, bh = portrait ? 250 : 210, x = portrait ? SAFE.x0 + 10 : W / 2 - bw / 2, y = (portrait ? 1160 : H - 300) + (1 - a) * 14; box('dialogue', x, y - 22, bw, bh + 22);
  const gr = g.createLinearGradient(0, y, 0, y + bh); gr.addColorStop(0, 'rgba(14,18,34,.86)'); gr.addColorStop(1, 'rgba(6,8,18,.9)');
  g.fillStyle = gr; g.fillRect(x, y, bw, bh); g.strokeStyle = 'rgba(214,190,130,.9)'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, bw - 2, bh - 2); g.strokeStyle = 'rgba(214,190,130,.35)'; g.lineWidth = 1; g.strokeRect(x + 7, y + 7, bw - 14, bh - 14);
  g.fillStyle = '#e2c989'; for (const [px, py] of [[x, y], [x + bw, y], [x, y + bh], [x + bw, y + bh]]) { g.beginPath(); g.moveTo(px, py - 6); g.lineTo(px + 6, py); g.lineTo(px, py + 6); g.lineTo(px - 6, py); g.closePath(); g.fill(); }
  // name plate
  g.font = '600 32px "Cormorant Garamond"'; g.textAlign = 'left'; g.textBaseline = 'middle'; const nw = g.measureText(v.dlg).width + 44;
  g.fillStyle = 'rgba(6,8,18,.95)'; g.fillRect(x + 28, y - 22, nw, 44); g.strokeStyle = 'rgba(214,190,130,.9)'; g.lineWidth = 2; g.strokeRect(x + 28, y - 22, nw, 44); g.fillStyle = '#e2c989'; g.fillText(v.dlg, x + 50, y);
  // typed text over 92 % of the voice
  const ws = v.w && v.w.length ? v.w : null, k = ws ? (t >= ws[ws.length - 1][2] ? 1 : 0) : clamp((t - v.t) / (d * .92)), full = v.sub, shown = ws ? ws.filter(w => t >= w[1] - .03).map(w => w[0]).join(' ') : full.slice(0, Math.floor(full.length * k));   // words appear as they are spoken
  const fs = portrait ? 44 : 42; g.font = `500 ${fs}px "Cormorant Garamond"`; g.fillStyle = '#f3ead6'; g.textBaseline = 'alphabetic';
  const lines = wrap(shown, bw - 100); let ty = y + 72; for (const l of lines) { g.fillText(l, x + 46, ty); ty += fs * 1.2; }
  if (k >= 1 && Math.floor(t * 2) % 2 === 0) { g.fillStyle = '#e2c989'; g.beginPath(); g.moveTo(x + bw - 46, y + bh - 36); g.lineTo(x + bw - 30, y + bh - 36); g.lineTo(x + bw - 38, y + bh - 24); g.closePath(); g.fill(); }
  g.restore();
}

// —— Long-form extras: chapter card (shot.card), solve-it countdown (shot.solve), end title (shot.title) ——
function cardShot(t, s) {
  const lt = t - s.a, d = s.b - s.a, a0 = ss(seg(lt, .3, 1.1)), a1 = ss(seg(lt, .9, 1.8)), out = 1 - ss(seg(lt, d - .7, d - .1));
  g.save(); const bg = g.createRadialGradient(W / 2, H / 2, 50, W / 2, H / 2, Math.max(W, H)); bg.addColorStop(0, '#0f1a2a'); bg.addColorStop(1, '#020308');
  g.globalAlpha = Math.min(1, ss(seg(lt, 0, .3)) + (1 - out) * 0) * 1; g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.globalAlpha = a0 * out; g.fillStyle = '#d8c28e'; g.font = '500 34px Cinzel'; g.fillText(s.card.label.split('').join(String.fromCharCode(8202)), W / 2, H / 2 - 88);
  ornament(W / 2, H / 2 - 40, 240 * (.4 + .6 * a0), a0 * out);
  g.globalAlpha = a1 * out; g.fillStyle = '#f3ead6'; g.font = 'italic 500 78px "Cormorant Garamond"'; g.shadowColor = 'rgba(255,190,110,.35)'; g.shadowBlur = 24; g.fillText(s.card.title, W / 2, H / 2 + 38);
  const p = Math.max(0, Math.sin(seg(lt, .5, d - .4) * Math.PI)) * out, eg = g.createRadialGradient(W / 2, H / 2 - 190, 0, W / 2, H / 2 - 190, 60);
  eg.addColorStop(0, `rgba(255,236,190,${.95 * p})`); eg.addColorStop(.2, `rgba(255,190,100,${.4 * p})`); eg.addColorStop(1, 'rgba(255,140,40,0)'); g.shadowBlur = 0; g.globalAlpha = 1; g.fillStyle = eg; g.fillRect(W / 2 - 70, H / 2 - 260, 140, 140);
  g.restore();
}
function solveShot(t, s) {
  const k = s.solve, t0 = s.b - k.secs - .9, lt = t - t0; if (lt < 0) return;
  const a = ss(seg(lt, 0, .5)) * (1 - ss(seg(t, s.b - .5, s.b - .1)));
  plate(k.q, portrait ? 330 : 170, a, { label: 'SOLVE IT · PAUSE NOW', size: portrait ? 54 : 50 });
  const n = Math.max(0, Math.ceil(k.secs - lt + .4)); if (n <= 0 || n > k.secs) return;
  g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle'; const cx = CX, cy = portrait ? 560 : 360, r = 52, f = (k.secs - lt + .4) % 1;
  g.fillStyle = 'rgba(6,8,18,.85)'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.strokeStyle = '#e2c989'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, r - 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * f); g.stroke();
  g.fillStyle = '#f6f0e2'; g.font = '700 52px Cinzel'; g.fillText(String(n), cx, cy + 2); g.restore();
}
function titleShot(t, s) {
  const lt = t - s.a, d = s.b - s.a, a = ss(seg(lt, .4, 1.6)), out = 1 - ss(seg(lt, d - .9, d - .1)), T = s.title;
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = a * out * .5; g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  g.globalAlpha = a * out; g.font = `700 ${portrait ? 76 : 104}px Cinzel`; const gr = g.createLinearGradient(0, H / 2 - 120, 0, H / 2 - 20); gr.addColorStop(0, '#fff3cf'); gr.addColorStop(.55, '#e2c27c'); gr.addColorStop(1, '#a8803e');
  g.fillStyle = gr; g.shadowColor = 'rgba(255,200,120,.55)'; g.shadowBlur = 40; g.fillText(T.title, W / 2, H / 2 - 70); g.shadowBlur = 0;
  ornament(W / 2, H / 2, 330 * (.3 + .7 * a), a * out);
  g.globalAlpha = ss(seg(lt, 1.6, 2.4)) * out; g.font = 'italic 500 50px "Cormorant Garamond"'; g.fillStyle = '#f3ead6'; g.fillText(T.tag, W / 2, H / 2 + 70);
  g.globalAlpha = ss(seg(lt, 2.6, 3.4)) * out * .7; g.font = '500 24px "Cormorant Garamond"'; g.fillStyle = '#cfc6b2'; g.fillText(T.credit || '', W / 2, H - 70);
  g.restore();
  if (T.buttons !== false) { g.save(); g.globalAlpha = ss(seg(lt, 2.4, 2.9)) * out; buttons(t, s.a, H / 2 + (portrait ? 250 : 200), [3.0, 3.35, 3.7], null); g.restore(); }   // like · subscribe · bell on every end title
}
// INSERT shots: a full-frame painted pixel close-up of an object the narration names (shot.insert = 'locket' | …)
function insertShot(t, s) {
  const lt = t - s.a, d = s.b - s.a, a = ss(seg(lt, 0, .06)) * (1 - ss(seg(lt, d - .1, d))); if (a <= 0) return;   // an insert is a hard cut, not a dissolve
  g.save(); g.globalAlpha = a; g.fillStyle = '#07090c'; g.fillRect(0, 0, W, H);
  const k = Math.round((portrait ? 26 : 18) * (1 + .06 * lt / d)), cx = W / 2, cy = H * (portrait ? .45 : .5);
  if (s.insert === 'locket') {
    const gw = g.createRadialGradient(cx, cy, 10, cx, cy, 34 * k); gw.addColorStop(0, 'rgba(120,200,170,.35)'); gw.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gw; g.fillRect(0, 0, W, H);   // the cave's green light
    const R = 14, ox = cx - R * k, oy = cy - R * k * 1.15, px = (x, y, c) => { g.fillStyle = c; g.fillRect(ox + x * k, oy + y * k, k, k); };
    for (let i = 0; i < 6; i++) px(R - 1 + (i % 2), -6 + i, i % 2 ? '#9aa0aa' : '#d8dde6');   // chain
    for (let y = 0; y < 2 * R * 1.15; y++) for (let x = 0; x < 2 * R; x++) { const dx = (x + .5 - R) / R, dy = (y + .5 - R * 1.15) / (R * 1.15), r = dx * dx + dy * dy;
      if (r < 1 && r > .62) px(x, y, (dx - dy) > .3 ? '#f2f5fa' : (dx - dy) < -.6 ? '#6a7080' : '#b8bec9');   // silver rim, lit from top-left
      else if (r <= .62) { const rr = (dx * 1.25) ** 2 + ((dy + .02) * 1.25) ** 2; px(x, y, rr < .62 ? '#f1d9b8' : '#e9dcc4'); } }   // painted ivory + a round face
    const F = (x, y, c) => px(R + x, Math.round(R * 1.15) + y, c);
    F(-3, -1, '#2a1a14'); F(2, -1, '#2a1a14'); F(-4, 1, '#f0a0a0'); F(3, 1, '#f0a0a0'); F(-1, 3, '#b0605a'); F(0, 3, '#b0605a');   // eyes, cheeks, a small smile
    for (const [x, y] of [[-1, -6], [0, -7], [1, -6], [0, -6]]) F(x, y, '#8a6040');   // a curl of hair
    const sh = ss(seg(lt, .4, 1.6)); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * .35 * Math.sin(sh * Math.PI); g.fillStyle = '#ffffff';   // a glint sweeping the rim
    g.beginPath(); g.ellipse(ox + R * k * (.4 + 1.2 * sh), oy + R * k * .6, k * 1.4, R * k * 1.1, -.5, 0, Math.PI * 2); g.fill();
  }
  if (s.insert === 'plate') {   // the wrecked boat's brass registry plate on Dunn's desk (S21 test, 2026-11-19): pixel brass, stamped letters, four rivets
    for (let y = 0; y < H; y += k) for (let x = 0; x < W; x += k) { const n = (Math.sin(x * .013 + Math.floor(y / (k * 3)) * 2.1) + Math.sin(x * .051 + y * .002)) * .5; g.fillStyle = n > .35 ? '#4a2f1e' : n > -.2 ? '#3d2618' : '#341f14'; g.fillRect(x, y, k, k); }   // desk planks
    const PW = 30, PH = 12, ox = cx - PW * k / 2, oy = cy - PH * k / 2, px = (x, y, c) => { g.fillStyle = c; g.fillRect(ox + x * k, oy + y * k, k, k); };
    for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { const edge = x === 0 || y === 0 || x === PW - 1 || y === PH - 1, hi = (x + y) % 9 === 0;
      px(x, y, edge ? '#6e4e1e' : y < 2 ? '#e6c27a' : hi ? '#d9b468' : (x * 7 + y * 13) % 23 === 0 ? '#8c6a2c' : '#c49a4c'); }   // brass, worn
    for (const [x, y] of [[2, 2], [PW - 3, 2], [2, PH - 3], [PW - 3, PH - 3]]) { px(x, y, '#5a3e14'); px(x, y - 1, '#f2d9a0'); }   // rivets
    g.save(); g.globalAlpha = a; g.font = `700 ${Math.round(k * 2.6)}px "Cinzel", serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(70,44,12,.95)'; g.fillText('THE KEEPER’S', cx + 2, cy - k * 1.7 + 2); g.fillText('DAUGHTER', cx + 2, cy + k * 1.9 + 2);   // stamped: dark letters, light lip
    g.fillStyle = '#5a3a10'; g.fillText('THE KEEPER’S', cx, cy - k * 1.7); g.fillText('DAUGHTER', cx, cy + k * 1.9); g.restore();
    const sh = ss(seg(lt, .5, 1.8)); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * .28 * Math.sin(sh * Math.PI); g.fillStyle = '#fff4d8';
    g.beginPath(); g.ellipse(ox + PW * k * (.1 + sh), cy, k * 1.6, PH * k * .7, -.4, 0, Math.PI * 2); g.fill();
  }
  if (s.insert === 'ledger') {   // Crane's barge ledger, open on the desk (Chapter V, 2026-11-26). s.ledger = { lines: [old lines], write: 'new line', at: [t0, t1] (shot seconds), ink: 'shadow'|'old'|'ink' }
    const L = s.ledger || {}, one = portrait, PW = Math.round(W * (one ? .8 : .5)), PH = Math.round(PW * (one ? 1.0 : .68)), ox = cx - PW / 2, oy = cy - PH / 2;   // 9:16: one tall page, 16:9: the open spread
    if (L.paper === 'wall') {   // the lighthouse's whitewashed wall by the stairs (S62): rough plaster, no ruling, no book
      for (let y = 0; y < H; y += k) for (let x = 0; x < W; x += k) { const n = Math.sin(x * .021 + y * .013) + Math.sin(x * .07 - y * .05) * .5; g.fillStyle = n > .8 ? '#d8d4c8' : n > -.4 ? '#cdc8ba' : '#bfb9a9'; g.fillRect(x, y, k, k); }
    } else {
    g.fillStyle = '#1a120c'; g.fillRect(ox - k, oy - k, PW + 2 * k, PH + 2 * k);   // leather binding
    if (one) { const gp = g.createLinearGradient(ox, 0, ox + PW, 0); gp.addColorStop(0, '#bfae8a'); gp.addColorStop(.12, '#e6d8b8'); gp.addColorStop(1, '#efe4c8'); g.fillStyle = gp; g.fillRect(ox, oy, PW, PH); }
    else for (const side of [0, 1]) { const x0 = ox + side * PW / 2;
      const gp = g.createLinearGradient(x0, 0, x0 + PW / 2, 0); gp.addColorStop(side ? 0 : 1, '#bfae8a'); gp.addColorStop(side ? .15 : .85, '#e6d8b8'); gp.addColorStop(side ? 1 : 0, '#efe4c8');
      g.fillStyle = gp; g.fillRect(x0, oy, PW / 2, PH); }
    g.fillStyle = 'rgba(120,90,60,.35)'; for (let y = oy + PH * (one ? .14 : .18); y < oy + PH * .94; y += PH * (one ? .085 : .12)) { if (one) g.fillRect(ox + PW * .07, y, PW * .86, 2); else { g.fillRect(ox + PW * .04, y, PW * .42, 2); g.fillRect(ox + PW * .54, y, PW * .42, 2); } }   // ruled lines
    if (!one) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(cx - 2, oy, 4, PH); }   // the spine
    }
    const fs = Math.round(one ? PH * .058 : PH * .082), LH = PH * (one ? .085 : .12), Y0 = oy + PH * (one ? .13 : .17); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = `italic 600 ${fs}px "Cormorant Garamond", serif`;
    if (L.paper === 'wall') {   // big shadow letters on the plaster, centred
      const n = Math.floor((L.write || '').length * ss(seg(lt, ...(L.at || [.6, d - .8])))), part = (L.write || '').slice(0, n), fw = Math.round(W * (portrait ? .13 : .08));
      g.font = `italic 600 ${fw}px "Cormorant Garamond", serif`; g.textAlign = 'center'; g.save(); g.shadowColor = 'rgba(150,120,200,.6)'; g.shadowBlur = fw * .3; g.fillStyle = '#050508';
      const full = (L.write || ''), x0 = cx - g.measureText(full).width / 2; g.textAlign = 'left'; g.fillText(part, x0, cy); g.restore(); if (part) txt('insert', full, cx, cy, fw);
    } else {
    let ly = Y0, col = 0; const CW = PW * (one ? .84 : .41), X0 = one ? .08 : .05;
    const wrap = tx => { const out = []; let cur = ''; for (const w of tx.split(' ')) { const t2 = cur ? cur + ' ' + w : w; if (cur && g.measureText(t2).width > CW) { out.push(cur); cur = w; } else cur = t2; } if (cur) out.push(cur); return out; };
    const put = (tx, c) => { const x = ox + PW * (col ? .55 : X0); g.fillStyle = c; g.fillText(tx, x, ly); if (tx) txt('insert', tx, x + g.measureText(tx).width / 2, ly, fs); const at = [x + g.measureText(tx).width, ly];
      ly += LH; if (ly > oy + PH * .93 && !one) { ly = Y0; col = 1; } return at; };
    for (const l of (L.lines || [])) for (const row of wrap(l)) put(row, 'rgba(60,40,28,.75)');
    if (L.write) { const [w0, w1] = L.at || [.6, d - .8], e = L.erase ? 1 - ss(seg(lt, L.erase[0], L.erase[1])) : 1;   // erase: the newest word runs from the light, letter by letter
      let n = Math.floor(L.write.length * (L.erase ? e : ss(seg(lt, w0, w1)))); const full = n >= L.write.length;
      const c = L.ink === 'old' ? '#5a3418' : L.ink === 'ink' ? '#1a1430' : '#050508', glow = L.ink !== 'old' && L.ink !== 'ink';   // shadow-ink: black with a faint cold glow
      let nib = null;
      for (const row of wrap(L.write)) { if (n <= 0) break; const part = row.slice(0, n); n -= row.length + 1;
        if (glow) { g.save(); g.shadowColor = 'rgba(150,120,200,.55)'; g.shadowBlur = fs * .5; nib = put(part, c); g.restore(); } else nib = put(part, c); }
      if (!L.erase && !full && nib) { g.fillStyle = '#c8a050'; g.fillRect(nib[0] + 2, nib[1] - fs * .9, Math.max(2, k * .3), fs * .9); }   // the nib, still moving
    }
    }
  }
  g.restore();
  const vg = g.createRadialGradient(cx, cy, W * .25, cx, cy, W * .8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${.6 * a})`); g.fillStyle = vg; g.fillRect(0, 0, W, H);
}
function blackout(t) {
  let a = 0;
  for (const s of TL.shots.slice(1)) { if (s.cut === 'hard') continue; const c = s.a; if (t < c && t > c - .3) a = Math.max(a, ss((t - (c - .3)) / .3)); if (t >= c && t < c + .45) a = Math.max(a, 1 - ss((t - c) / .45)); }
  a = Math.max(a, ss(seg(t, TL.DUR - .7, TL.DUR - .05)), 1 - ss(seg(t, 0, .5)));
  if (a > 0) { g.fillStyle = `rgba(0,0,0,${a})`; g.fillRect(0, 0, W, H); }
}
// —— OUTRO (Shorts): after the question, the music resolves and the episode closes with "next part" + like / subscribe / bell.
// Styles: 'lamp' (the lighthouse beam sweeps the frame and lights the buttons), 'mabel' (Mabel walks in and paws Subscribe), 'log' (the keeper's logbook + a red ink stamp).
// Hit times (seconds after outroAt) must match OUTRO_HITS in tools/mix.py.
const ICON = {
  thumb: ['....##....', '...###....', '...###....', '..####....', '#########.', '##########', '#########.', '##########', '#########.', '########..'],
  bell: ['....##....', '...####...', '..######..', '..######..', '..######..', '.########.', '.########.', '##########', '..........', '....##....'],
};
function pix(rows, x, y, k, col, a = 1) { g.save(); g.globalAlpha *= a; g.fillStyle = col; rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') g.fillRect(x + i * k, y + j * k, k, k); }); g.restore(); }
function pill(x, y, w, h, col, text, tcol, a = 1, sc = 1) {
  g.save(); g.globalAlpha *= a; g.translate(x + w / 2, y + h / 2); g.scale(sc, sc); g.translate(-w / 2, -h / 2);
  const r = h / 2; g.beginPath(); g.moveTo(r, 0); g.arcTo(w, 0, w, h, r); g.arcTo(w, h, 0, h, r); g.arcTo(0, h, 0, 0, r); g.arcTo(0, 0, w, 0, r); g.closePath();
  g.fillStyle = col; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 14; g.fill(); g.shadowBlur = 0;
  g.font = `700 ${Math.round(h * .42)}px Cinzel`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = tcol; g.fillText(text, w / 2, h / 2 + 2); g.restore();
}
const pop = (t, at) => { const u = clamp((t - at) / .35); return u <= 0 ? 0 : 1 + .22 * Math.sin(u * Math.PI) * (1 - u * .4); };
function buttons(t, o, cy, hits, pressed) {   // thumb · SUBSCRIBE · bell, each lights at its hit time
  const k = portrait ? 9 : 8, bw = portrait ? 400 : 380, bh = portrait ? 104 : 92, gap = portrait ? 46 : 44, iw = 10 * k;
  const total = iw + gap + bw + gap + iw, x0 = CX - total / 2;
  const on = i => clamp((t - (o + hits[i])) / .25), col = i => on(i) > 0 ? '#ffe7a6' : 'rgba(243,234,214,.55)';
  const p0 = pop(t, o + hits[0]) || 1, p2 = pop(t, o + hits[2]) || 1;
  g.save(); g.translate(x0 + iw / 2, cy); g.scale(p0, p0); pix(ICON.thumb, -iw / 2, -iw / 2, k, col(0)); g.restore();
  const sub = on(1) > 0 && pressed !== false ? (pressed === true ? ['#5a5a5a', 'SUBSCRIBED ✓'] : ['#d8352a', 'SUBSCRIBE']) : ['rgba(216,53,42,.55)', 'SUBSCRIBE'];
  pill(x0 + iw + gap, cy - bh / 2, bw, bh, sub[0], sub[1], '#fff8ec', 1, pop(t, o + hits[1]) || 1);
  const wob = on(2) > 0 ? Math.sin((t - o - hits[2]) * 22) * Math.exp(-(t - o - hits[2]) * 3) * .35 : 0;
  g.save(); g.translate(x0 + iw + gap + bw + gap + iw / 2, cy - iw / 2); g.rotate(wob); g.scale(p2, p2); pix(ICON.bell, -iw / 2, 0, k, col(2)); g.restore();
}
function nextLine(t, o, cy, a) {
  const n = TL.next; if (!n) return;
  g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,.85)'; g.shadowBlur = 12;
  g.font = `600 ${portrait ? 36 : 30}px Cinzel`; g.fillStyle = '#e8cf8f'; g.fillText(`NEXT · PART ${n.part} · ${n.when}`, CX, cy);
  let fs = portrait ? 54 : 46; g.font = `italic 500 ${fs}px "Cormorant Garamond"`; while (g.measureText(n.title).width > W * .86 && fs > 30) { fs -= 2; g.font = `italic 500 ${fs}px "Cormorant Garamond"`; }
  g.fillStyle = '#fff8ec'; g.fillText(n.title, CX, cy + (portrait ? 64 : 54)); g.restore();
}
let MAB = null;
function mabelSprite() { if (MAB) return MAB; try { MAB = window.__makeMabel ? window.__makeMabel().atlas : null; } catch (e) { MAB = null; } return MAB; }
function outro(t) {
  const o = TL.outroAt; if (o == null || t < o) return; const st = TL.outro || 'lamp', u = t - o, fade = 1 - ss(seg(t, TL.DUR - .7, TL.DUR - .1));
  box('outro', SAFE.x0, (portrait ? H * .64 : H * .7) - (portrait ? 360 : 280), SAFE.x1 - SAFE.x0, portrait ? 440 : 360); const veil = ss(seg(u, 0, .8)) * .55; g.fillStyle = `rgba(4,6,14,${veil})`; g.fillRect(0, 0, W, H);
  const cy = portrait ? H * .64 : H * .70;
  if (st === 'lamp') {
    const p = clamp((u - .2) / 1.7), bx = -W * .5 + p * W * 2.0;   // the lighthouse beam: a warm diagonal band sweeping left -> right
    if (p > 0 && p < 1) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(bx - 260, 0, bx + 260, 0); gr.addColorStop(0, 'rgba(255,214,140,0)'); gr.addColorStop(.5, `rgba(255,214,140,${.42 * Math.sin(p * Math.PI)})`); gr.addColorStop(1, 'rgba(255,214,140,0)');
      g.translate(bx, H / 2); g.rotate(-.18); g.translate(-bx, -H / 2); g.fillStyle = gr; g.fillRect(bx - 260, -H, 520, H * 3); g.restore(); }
    nextLine(t, o, cy - (portrait ? 190 : 150), ss(seg(u, .5, 1.0)) * fade);
    g.save(); g.globalAlpha = fade * ss(seg(u, .7, 1.0)); buttons(t, o, cy, [1.0, 1.35, 1.7], null); g.restore();
  } else if (st === 'mabel') {
    nextLine(t, o, cy - (portrait ? 290 : 230), ss(seg(u, .3, .8)) * fade);   // higher: Mabel sits on the button
    g.save(); g.globalAlpha = fade * ss(seg(u, .2, .6)); buttons(t, o, cy, [99, 2.5, 2.95], u > 2.5 ? true : null); g.restore();
    const A = mabelSprite(); if (A) {   // Mabel walks in from the right, sits by the button, paws it at 2.5 s
      const k = portrait ? 9 : 8, FW = 20, FH = 14, sx = CX + (portrait ? 20 : 10), walkIn = ss(clamp((u - .3) / 1.6)), x = W + 40 - (W + 40 - sx) * walkIn;
      const tap = u > 2.2 && u < 2.7 ? Math.sin((u - 2.2) / .5 * Math.PI) : 0;
      const fr = walkIn < 1 ? ['w0', 'w1', 'w2', 'w3'][Math.floor(u * 11) % 4] : (u > 3.6 && u < 3.75 ? 'sitBlink' : 'sit0'), i = A.names.indexOf(fr);
      g.save(); g.globalAlpha = fade; g.imageSmoothingEnabled = false; g.translate(x - tap * 30, cy - (portrait ? 52 : 46) - FH * k + 10 + tap * 14); g.scale(-1, 1);
      g.drawImage(A.canvas, i * FW, 0, FW, FH, -FW * k, 0, FW * k, FH * k); g.restore(); }
  } else if (st === 'log') {   // the keeper's logbook page slides up; the next entry writes itself; a red ink SUBSCRIBE stamp lands
    const up = ss(seg(u, .1, .7)), pw = portrait ? 860 : 900, ph = portrait ? 520 : 400, px = CX - pw / 2, py = cy - ph / 2 - (portrait ? 110 : 70) + (1 - up) * 120;
    g.save(); g.globalAlpha = fade * up; g.translate(px + pw / 2, py + ph / 2); g.rotate(-.02); g.translate(-pw / 2, -ph / 2);
    g.fillStyle = '#e9dcbc'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 30; g.fillRect(0, 0, pw, ph); g.shadowBlur = 0;
    g.strokeStyle = 'rgba(120,90,50,.25)'; g.lineWidth = 2; for (let y = 120; y < ph - 30; y += 58) { g.beginPath(); g.moveTo(40, y); g.lineTo(pw - 40, y); g.stroke(); }
    g.fillStyle = '#7a2e22'; g.font = `600 ${portrait ? 34 : 30}px Cinzel`; g.textAlign = 'left'; g.fillText("KEEPER'S LOG", 44, 70);
    const n = TL.next || { part: '?', title: '', when: '' }, line1 = `Next entry: Part ${n.part}, ${n.when.toLowerCase()}.`, line2 = n.title;
    const w = clamp((u - .7) / 1.2); let lf = portrait ? 46 : 40; g.font = `italic 500 ${lf}px "Cormorant Garamond"`; while (Math.max(g.measureText(line1).width, g.measureText(line2).width) > pw - 88 && lf > 28) { lf -= 2; g.font = `italic 500 ${lf}px "Cormorant Garamond"`; } g.fillStyle = '#2a2018';
    g.fillText(line1.slice(0, Math.round(line1.length * clamp(w * 1.6))), 44, 150); g.fillText(line2.slice(0, Math.round(line2.length * clamp(w * 1.6 - .6))), 44, 210);
    g.restore();
    const sa = clamp((u - 2.25) / .18), sc = sa > 0 ? 1.7 - .7 * ss(sa) : 0;
    if (sa > 0) { g.save(); g.globalAlpha = fade * .92; g.translate(CX + (portrait ? 120 : 220), py + ph - (portrait ? 110 : 90)); g.rotate(-.14); g.scale(sc, sc);
      g.strokeStyle = '#c0281e'; g.lineWidth = 8; g.strokeRect(-220, -52, 440, 104); g.font = '700 58px Cinzel'; g.fillStyle = '#c0281e'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SUBSCRIBE', 0, 4); g.restore(); }
    const k = portrait ? 8 : 7, ba = clamp((u - 2.75) / .2);
    if (ba > 0) { const wob = Math.sin((u - 2.75) * 22) * Math.exp(-(u - 2.75) * 3) * .35; g.save(); g.globalAlpha = fade; g.translate(CX - (portrait ? 300 : 360), py + ph - (portrait ? 140 : 120)); g.rotate(wob); pix(ICON.bell, -40, 0, k, '#7a2e22'); g.restore(); }
  }
}
export function drawOverlay(t, shot, scr) {
  SCR = scr || {};
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); UIR.length = 0;
  const cur = TL.shots.find(s => t >= s.a && t < s.b) || TL.shots[TL.shots.length - 1];
  if (cur.insert) { insertShot(t, cur); box('insert', 0, 0, W, H); }
  for (const s of TL.shots) for (const v of s.vo) if (v.dlg) dialogue(t, v);
  captions(t);
  if (cur.solve) solveShot(t, cur);
  if (cur.title) titleShot(t, cur);
  if (cur.card) { cardShot(t, cur); return; }
  if (TL.hook) plate(TL.hook, portrait ? 420 : 150, ss(seg(t, .25, .75)) * (1 - ss(seg(t, TL.hookEnd - .5, TL.hookEnd))), { label: TL.label });
  if (TL.ask) plate(TL.ask, portrait ? 420 : 150, ss(seg(t, TL.askAt, TL.askAt + .6)) * (1 - ss(seg(t, TL.DUR - .6, TL.DUR - .1))), { size: portrait ? 56 : 50 });
  for (const v of TAGS) nameTag(t, v);
  outro(t);
  blackout(t);
}
