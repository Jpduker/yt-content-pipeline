// Card Explainer engine v0.1 — one HTML page, window.render(t) draws any frame (lemo-opuscar page contract).
// Themes: ?theme=paper (reference look) | night (dark keynote) | toy (rounded, bold, playful)
const Q = new URLSearchParams(location.search);
const THEME = Q.get('theme') || 'paper';
const NOSUBS = Q.get('nosubs') === '1';
document.body.classList.add('th-' + THEME);
const W0 = 1080, H0 = 1920;
const $ = (h) => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstElementChild; };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eo = (x) => 1 - Math.pow(1 - x, 3);
const eio = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const back = (x, s = 1.6) => { x = clamp(x); return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
const lerp = (a, b, x) => a + (b - a) * x;
const mix = (c1, c2, x) => { const p = (c) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); const a = p(c1), b = p(c2);
  return '#' + a.map((v, i) => Math.round(lerp(v, b[i], x)).toString(16).padStart(2, '0')).join(''); };

// ---------------- timeline lookups ----------------
const LINES = {}; TL.lines.forEach(l => LINES[l.id] = l);
const lt = (id) => LINES[id].t0, le = (id) => LINES[id].t1;
function wt(id, k, end) { // time of a word: index or the start of its text
  const ws = LINES[id].words; let w;
  if (typeof k === 'number') w = ws[k]; else w = ws.find(x => x.w.toLowerCase().replace(/[^a-z']/g, '').startsWith(k.toLowerCase()));
  if (!w) throw new Error('no word ' + k + ' in ' + id);
  return end ? w.t1 : w.t0;
}
const SECS = ['hook', 'chat', 'copilot', 'agent', 'orch', 'recap', 'end'];
const SECT = {}; // section start/end on the clock
SECS.forEach((s, i) => { const ls = TL.lines.filter(l => l.sec === s); SECT[s] = { a: i ? ls[0].t0 - .55 : 0 }; });
SECS.forEach((s, i) => SECT[s].b = i < SECS.length - 1 ? SECT[SECS[i + 1]].a : TL.dur + 1);

// ---------------- palette per theme ----------------
const ACC = { chat: '#2F6BFF', copilot: '#F08A1C', agent: '#7C4DFF', orch: '#12B76A' };
const PAL = {
  paper: { bg: { hook: '#ECEAE6', chat: '#ECEAE6', copilot: '#E6E8F6', agent: '#0D0D12', orch: '#F2F3F7', recap: '#ECEAE6', end: '#ECEAE6' },
           dark: { agent: 1 }, blobs: { orch: 1, end: .55 } },
  night: { bg: { hook: '#0B0B10', chat: '#0A0D18', copilot: '#120E0A', agent: '#0E0A18', orch: '#08120E', recap: '#0B0B10', end: '#0B0B10' },
           dark: { hook: 1, chat: 1, copilot: 1, agent: 1, orch: 1, recap: 1, end: 1 }, blobs: {} },
  toy:   { bg: { hook: '#FFE6D2', chat: '#D8E8FF', copilot: '#FFF0C2', agent: '#E8DCFF', orch: '#D3F5E3', recap: '#FFE6D2', end: '#FFE6D2' },
           dark: {}, blobs: {} },
}[THEME];
const GLOW = { hook: '#6a5cff', chat: '#2F6BFF', copilot: '#F08A1C', agent: '#7C4DFF', orch: '#12B76A', recap: '#6a5cff', end: '#6a5cff' };

// ---------------- mascots (our own originals) ----------------
let UID = 0; const MASCOTS = [];
function mascot(kind, size, opt = {}) {
  const u = 'm' + (UID++); let body = '', eyes = '', extra = '';
  const eye = (x, y, w = 13, h = 26, c = '#0B1640') => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${w / 2}" fill="${c}"/>`;
  if (kind === 'chat') {
    body = `<defs><radialGradient id="${u}" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="#A9D2FF"/><stop offset=".45" stop-color="#3D7BFF"/><stop offset="1" stop-color="#1636A8"/></radialGradient></defs>
      <path d="M-46 38 L-74 86 L-6 58 Z" fill="url(#${u})"/><circle cx="0" cy="-6" r="74" fill="url(#${u})"/>
      <ellipse cx="-30" cy="-46" rx="24" ry="12" fill="#fff" opacity=".55" transform="rotate(-28 -30 -46)"/>`;
    eyes = eye(-22, -6) + eye(22, -6);
    extra = `<ellipse cx="-40" cy="20" rx="11" ry="6" fill="#ff8fb1" opacity=".45"/><ellipse cx="40" cy="20" rx="11" ry="6" fill="#ff8fb1" opacity=".45"/>`;
  } else if (kind === 'copilot') {
    body = `<defs><radialGradient id="${u}" cx="32%" cy="25%" r="85%"><stop offset="0" stop-color="#FFE2B0"/><stop offset=".5" stop-color="#F7A43A"/><stop offset="1" stop-color="#C45F0A"/></radialGradient></defs>
      <rect x="-72" y="-70" width="144" height="144" rx="52" fill="url(#${u})"/>
      <ellipse cx="-34" cy="-50" rx="22" ry="10" fill="#fff" opacity=".5" transform="rotate(-20 -34 -50)"/>
      <rect x="-72" y="-28" width="144" height="16" fill="#4A2E14" opacity=".9"/>
      <circle cx="-30" cy="-20" r="27" fill="#E9F5FF" stroke="#4A2E14" stroke-width="8"/><circle cx="30" cy="-20" r="27" fill="#E9F5FF" stroke="#4A2E14" stroke-width="8"/>`;
    eyes = `<circle cx="-30" cy="-18" r="9" fill="#1b1b1b"/><circle cx="30" cy="-18" r="9" fill="#1b1b1b"/>`;
    extra = `<path d="M-16 32 Q0 44 16 32" stroke="#6b3a0c" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  } else if (kind === 'agent') {
    const hex = [0, 1, 2, 3, 4, 5].map(i => { const a = Math.PI / 3 * i - Math.PI / 2; return (Math.cos(a) * 78).toFixed(1) + ',' + (Math.sin(a) * 78 + 4).toFixed(1); }).join(' ');
    body = `<defs><radialGradient id="${u}" cx="35%" cy="28%" r="85%"><stop offset="0" stop-color="#DCD2FF"/><stop offset=".5" stop-color="#8B5CF6"/><stop offset="1" stop-color="#4C1D95"/></radialGradient>
      <radialGradient id="${u}g"><stop offset="0" stop-color="#FFF6B0"/><stop offset="1" stop-color="#FFC21A" stop-opacity="0"/></radialGradient></defs>
      <line x1="0" y1="-70" x2="0" y2="-100" stroke="#3b1a7a" stroke-width="6" stroke-linecap="round"/>
      <circle cx="0" cy="-104" r="22" fill="url(#${u}g)" class="glow"/><circle cx="0" cy="-104" r="9" fill="#FFD43B"/>
      <polygon points="${hex}" fill="url(#${u})" stroke-linejoin="round"/>
      <ellipse cx="-30" cy="-36" rx="20" ry="10" fill="#fff" opacity=".45" transform="rotate(-30 -30 -36)"/>`;
    eyes = eye(-22, 2, 14, 24, '#1a0b40') + eye(22, 2, 14, 24, '#1a0b40');
    extra = `<path d="M-36 -22 L-10 -14 M36 -22 L10 -14" stroke="#1a0b40" stroke-width="6" stroke-linecap="round"/>`;
  } else if (kind === 'orch') {
    body = `<defs><radialGradient id="${u}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#C9F7DD"/><stop offset=".5" stop-color="#2FCB7A"/><stop offset="1" stop-color="#0E7A45"/></radialGradient></defs>
      <circle cx="0" cy="8" r="72" fill="url(#${u})"/>
      <ellipse cx="-30" cy="-28" rx="22" ry="11" fill="#fff" opacity=".5" transform="rotate(-28 -30 -28)"/>
      <polygon points="-36,-50 -38,-92 -18,-72 0,-100 18,-72 38,-92 36,-50" fill="#FFC83D" stroke="#B7791F" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="0" cy="-74" r="6" fill="#ff5a7a"/>`;
    eyes = eye(-22, 8, 13, 24, '#06341f') + eye(22, 8, 13, 24, '#06341f');
    extra = `<path d="M-14 40 Q0 50 14 40" stroke="#06341f" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  } else if (kind === 'you') {
    body = `<circle cx="0" cy="0" r="80" fill="#fff" stroke="#1d1d1f" stroke-width="7"/><circle cx="0" cy="-18" r="26" fill="#1d1d1f"/><path d="M-46 52 Q0 0 46 52" fill="#1d1d1f"/>`;
  }
  const shadow = opt.shadow === false ? '' : `<ellipse cx="0" cy="96" rx="52" ry="9" fill="#000" opacity=".16"/>`;
  const el = $(`<div class="abs" style="width:${size}px;height:${size}px"><svg viewBox="-110 -120 220 230" width="${size}" height="${size}" style="overflow:visible">
     ${shadow}<g class="bod">${body}${extra}<g class="eyes">${eyes}</g></g></svg></div>`);
  const m = { el, kind, eyes: el.querySelector('.eyes'), bod: el.querySelector('.bod'), seed: (UID * 1.731) % 3, look: 0, sleepy: 0, hop: [] };
  MASCOTS.push(m); el._m = m; return el;
}
function actMascot(m, t) { // breathing, blinking, look, sleepy lids, hops
  let sy = 1 + Math.sin((t + m.seed) * 3.1) * .018, dy = 0;
  for (const h of m.hop) { const x = seg(t, h, h + .42); if (x > 0 && x < 1) { dy -= Math.sin(x * Math.PI) * 26; sy *= 1 + Math.sin(x * Math.PI * 2) * .06; } }
  m.bod.setAttribute('transform', `translate(0 ${dy.toFixed(1)}) scale(${(2 - sy).toFixed(3)} ${sy.toFixed(3)})`);
  const ph = (t * 1 + m.seed * 2.2) % 3.6; let lid = ph < .13 ? .12 : 1;
  if (m.sleepy) lid = Math.min(lid, lerp(1, .18, m.sleepy));
  m.eyes.setAttribute('transform', `translate(${(m.look * 9).toFixed(1)} 0) scale(1 ${lid})`);
}

// ---------------- builders ----------------
const world = document.getElementById('world');
function sec(name) { const s = $(`<div class="sec" id="s-${name}"></div>`); if (PAL.dark[name]) s.classList.add('dark'); s.style.setProperty('--acc', ACC[name] || '#2F6BFF'); world.appendChild(s); return s; }
function put(parent, el, x, y, extra = '') { el.style.left = x + 'px'; el.style.top = y + 'px'; if (extra) el.style.cssText += extra; parent.appendChild(el); return el; }
function S(el, o = 0, x = 0, y = 0, sc = 1, blur = 0, rot = 0) {
  el.style.opacity = o.toFixed(3); el.style.visibility = o < .002 ? 'hidden' : 'visible';
  el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${sc.toFixed(4)})` + (rot ? ` rotate(${rot}deg)` : '');
  el.style.filter = blur > .05 ? `blur(${blur.toFixed(2)}px)` : 'none';
}
function popIn(el, t, a, d = .5, dy = 40, sc0 = .92) { const x = seg(t, a, a + d); S(el, eo(seg(t, a, a + d * .6)), 0, (1 - eo(x)) * dy, lerp(sc0, 1, back(x, 1.2)), (1 - eo(x)) * 8); return x; }
function headline(parent, html, y, size = 112, align = 'center', x = 0) {
  const el = $(`<div class="hl abs" style="font-size:${size}px;${align === 'center' ? 'left:0;right:0;text-align:center' : 'left:' + x + 'px'};top:${y}px">${html}</div>`);
  parent.appendChild(el); el.querySelectorAll('span.w').forEach(w => w.style.display = 'inline-block'); return el;
}
const W = (s) => s.split(' ').map(w => `<span class="w">${w}</span>`).join(' ');
function wordsIn(el, t, times, d = .35) { el.querySelectorAll('.w').forEach((w, i) => { const a = times[Math.min(i, times.length - 1)]; const x = seg(t, a - .06, a - .06 + d); S(w, eo(x), 0, (1 - eo(x)) * 18, 1, (1 - x) * 6); }); }
function typed(el, full, t, a, b) { const n = Math.round(full.length * seg(t, a, b)); el.textContent = full.slice(0, n); return n; }

const isToy = THEME === 'toy';
const TOY_ACC = { chat: '#2F6BFF', copilot: '#E8590C', agent: '#7048E8', orch: '#0CA678' };
const NAMES = { chat: 'Chatbot', copilot: 'Copilot', agent: 'Agent', orch: 'Orchestrator' };
const KINDS = ['chat', 'copilot', 'agent', 'orch'];

// ===== HOOK =====
const H = sec('hook');
const hk1 = headline(H, `${W('They look')} <i>${W('the same.')}</i>`, 250);
const hk2 = headline(H, `${W("They're not.")}`, 250);
const hk3 = headline(H, `${W('Four completely different')}`, 380, 58); hk3.querySelectorAll('.w').forEach(w => w.style.color = 'var(--sub)');
const hk4 = headline(H, `<i>${W('kinds of work.')}</i>`, 450, 104);
const CARD_BG = {
  paper: { chat: 'linear-gradient(170deg,#1b2f86,#3D7BFF 75%,#9cc4ff)', copilot: 'linear-gradient(170deg,#fff7ea,#ffe0b3)', agent: 'linear-gradient(170deg,#08080c,#1d1530)', orch: 'linear-gradient(170deg,#e9fff3,#bdf0d4 60%,#e6e0ff)' },
  night: { chat: 'linear-gradient(170deg,#0e1a4a,#1d3fae)', copilot: 'linear-gradient(170deg,#2a1606,#7a3d06)', agent: 'linear-gradient(170deg,#140a2a,#3b1f7a)', orch: 'linear-gradient(170deg,#06281a,#0f6a3f)' },
  toy: { chat: '#bcd6ff', copilot: '#ffd98a', agent: '#d2c0ff', orch: '#9ee8c4' } }[THEME];
const CARD_INK = { paper: { chat: '#fff', copilot: '#3a2105', agent: '#fff', orch: '#073b23' }, night: { chat: '#fff', copilot: '#fff', agent: '#fff', orch: '#fff' }, toy: { chat: '#1d1d1f', copilot: '#1d1d1f', agent: '#1d1d1f', orch: '#1d1d1f' } }[THEME];
const tall = KINDS.map((k, i) => {
  const c = $(`<div class="abs card" style="width:228px;height:600px;overflow:hidden;padding:0;box-sizing:border-box"></div>`);
  const bgA = $(`<div class="abs" style="inset:0;background:${CARD_BG[k]}"></div>`); c.appendChild(bgA);
  const bgB = $(`<div class="abs" style="inset:0;background:var(--card)"></div>`); c.appendChild(bgB);
  const m = mascot(k, 176, { shadow: false }); put(c, m, 26, 92);
  const nm = $(`<div class="abs hl tc" style="left:0;right:0;font-size:${k === 'orch' ? (isToy ? 30 : 40) : (isToy ? 42 : 50)}px;color:${CARD_INK[k]}">${NAMES[k]}</div>`); put(c, nm, 0, 430, 'left:0;right:0');
  const lab = $(`<div class="abs mono tc" style="left:0;right:0;font-size:16px;color:${CARD_INK[k]};opacity:.6">type 0${i + 1}</div>`); put(c, lab, 0, 500, 'left:0;right:0');
  const job = $(`<div class="abs mono" style="font-size:16px;color:var(--sub)">job 0${i + 1}</div>`); put(c, job, 20, 20);
  const q = $(`<div class="abs" style="font-size:30px;color:var(--sub);font-weight:600">?</div>`); put(c, q, 192, 12);
  const bars = $(`<div class="abs" style="left:34px;right:34px"><div style="height:12px;border-radius:6px;background:var(--cardline);margin-bottom:12px;filter:contrast(3)"></div><div style="height:12px;width:70%;margin:auto;border-radius:6px;background:var(--cardline);filter:contrast(3)"></div></div>`); put(c, bars, 34, 0, 'left:34px;right:34px');
  put(H, c, 54 + i * 248, 560);
  return { c, bgA, bgB, m, nm, lab, job, q, bars, k };
});
function drawHook(t) {
  const l1 = LINES.l01.words, cardT = [l1[0].t0, l1[1].t0, l1[2].t0, l1[4].t0];
  const tNot = lt('l03');
  wordsIn(hk1, t, LINES.l02.words.map(w => w.t0));
  const out1 = seg(t, tNot - .2, tNot + .1); if (out1 > 0) S(hk1, 1 - out1, 0, -out1 * 20, 1, out1 * 10);
  wordsIn(hk2, t, LINES.l03.words.map(w => w.t0));
  wordsIn(hk3, t, [wt('l04', 'four'), wt('l04', 'completely'), wt('l04', 'different')]);
  wordsIn(hk4, t, [wt('l04', 'kinds'), wt('l04', 'of'), wt('l04', 'work')]);
  const morph = eio(seg(t, tNot - .05, tNot + .55));
  tall.forEach((o, i) => {
    const x = seg(t, cardT[i] - .1, cardT[i] + .55);
    const sway = Math.sin(t * 1.3 + i) * 5 * (1 - morph);
    const h = lerp(600, 330, morph), y = lerp(0, 200, morph);
    o.c.style.height = h + 'px';
    S(o.c, eo(seg(t, cardT[i] - .1, cardT[i] + .25)), 0, (1 - eo(x)) * 260 + y + sway, lerp(.9, 1, back(x)) * lerp(1, .94, morph), 0, (1 - eo(x)) * (i - 1.5) * 4);
    o.bgB.style.opacity = morph; o.bgA.style.opacity = 1 - morph;
    o.m.style.top = lerp(92, 56, morph) + 'px'; o.m.style.transform = `scale(${lerp(1, .72, morph)})`; o.m.style.left = '26px';
    o.nm.style.top = lerp(430, 200, morph) + 'px'; o.nm.style.color = morph > .5 ? 'var(--ink)' : CARD_INK[o.k]; o.nm.style.fontSize = (o.k === 'orch' ? lerp(isToy ? 30 : 40, isToy ? 26 : 34, morph) : lerp(isToy ? 42 : 50, isToy ? 34 : 40, morph)) + 'px';
    o.lab.style.opacity = (1 - morph) * .6; o.job.style.opacity = morph; o.q.style.opacity = morph;
    o.bars.style.top = '268px'; o.bars.style.opacity = eo(seg(t, wt('l04', 'kinds') + i * .08, wt('l04', 'kinds') + .4 + i * .08));
    o.m._m.look = Math.sin(t * .8 + i * 1.7) > .6 ? 1 : (Math.sin(t * .8 + i * 1.7) < -.6 ? -1 : 0);
    if (!o.m._m.hop.length) o.m._m.hop = [cardT[i] + .25, tNot + .05];
  });
}

// ===== shared title block for the four subjects =====
function subjectTitle(s, k, tag) {
  const ti = headline(s, NAMES[k], 238, k === 'orch' ? 118 : 132, 'left', 70);
  const tg = headline(s, tag, 380, 60, 'left', 74);
  const m = mascot(k, 150, { shadow: false }); put(s, m, 868, 236);
  return { ti, tg, m };
}

// ===== CHAT =====
const C = sec('chat');
const cT = subjectTitle(C, 'chat', `${W('Ask.')} ${W('Answer.')} <i class="acc">${W('Wait.')}</i>`);
const cCard = put(C, $(`<div class="abs card" style="width:960px;height:740px"></div>`), 60, 540);
const cHead = $(`<div class="abs" style="left:40px;top:34px;display:flex;align-items:center;gap:18px;font-size:32px;font-weight:700;color:var(--ink)"></div>`); cCard.appendChild(cHead);
const cMini = mascot('chat', 64, { shadow: false }); cMini.style.position = 'relative'; cHead.appendChild(cMini);
cHead.appendChild($(`<span>Chatbot <span class="mono" style="font-size:18px;color:var(--sub);margin-left:10px"><span class="dot"></span>online</span></span>`));
cCard.appendChild($(`<div class="abs" style="left:0;right:0;top:128px;height:1.5px;background:var(--cardline)"></div>`));
const cUser = put(cCard, $(`<div class="bubble" style="background:${ACC.chat};color:#fff;border-bottom-right-radius:10px">What's the capital of Peru?</div>`), 0, 190, 'right:40px;left:auto');
const cDots = put(cCard, $(`<div class="bubble" style="background:var(--cardline);color:var(--ink);border-bottom-left-radius:10px;filter:none">• • •</div>`), 40, 330);
const cBot = put(cCard, $(`<div class="bubble" style="background:var(--cardline);color:var(--ink);border-bottom-left-radius:10px">It's Lima.</div>`), 40, 330);
const cWait = put(cCard, $(`<div class="abs mono" style="font-size:22px;color:var(--sub)">waiting for you<span class="car">_</span></div>`), 40, 480);
const cInput = put(cCard, $(`<div class="abs" style="left:30px;right:30px;bottom:30px;height:100px;border-radius:50px;border:2px solid var(--cardline);display:flex;align-items:center;padding:0 36px;font-size:34px;color:var(--ink);box-sizing:border-box"><span class="tx"></span><span class="ph" style="color:var(--sub)">Message…</span></div>`), 30, 0, 'top:auto;bottom:30px');
const cBig = put(C, mascot('chat', 210), 790, 1060);
function drawChat(t) {
  const a = SECT.chat.a + .2;
  popIn(cT.ti, t, a, .55); popIn(cT.m, t, a + .1, .6);
  wordsIn(cT.tg, t, [wt('l06', 'ask'), wt('l06', 'replies'), wt('l06', 'waits')]);
  popIn(cCard, t, a + .25, .6, 80);
  const q = "What's the capital of Peru?", ty0 = lt('l06') - .9, ty1 = wt('l06', 'ask') - .05, send = wt('l06', 'ask') + .12;
  const tx = cInput.querySelector('.tx'), ph = cInput.querySelector('.ph');
  if (t < send) { typed(tx, q, t, ty0, ty1); ph.style.display = tx.textContent ? 'none' : ''; } else { tx.textContent = ''; ph.style.display = ''; }
  popIn(cUser, t, send, .4, 60, .8);
  const rep = wt('l06', 'replies') - .05;
  S(cDots, t > send + .25 && t < rep ? .8 + .2 * Math.sin(t * 12) : 0);
  popIn(cBot, t, rep, .4, 40, .85);
  const wa = wt('l06', 'waits'); S(cWait, eo(seg(t, wa, wa + .4)));
  cWait.querySelector('.car').style.opacity = Math.floor(t * 2.5) % 2;
  popIn(cBig, t, wt('l06', 'then') - .1, .6, 120, .7);
  cBig._m.sleepy = eo(seg(t, wa, wa + .8)); cBig._m.look = t < rep ? -1 : 0;
  cMini._m.look = 0; if (!cBig._m.hop.length) cBig._m.hop = [rep];
}

// ===== COPILOT =====
const P = sec('copilot');
const pT = subjectTitle(P, 'copilot', `${W('Lives')} <i class="acc">${W('inside')}</i> ${W('your app')}`);
const pCard = put(P, $(`<div class="abs card" style="width:960px;height:700px;overflow:visible"></div>`), 60, 600);
pCard.appendChild($(`<div class="abs" style="left:34px;top:34px;display:flex;gap:12px">${['#ff6159', '#ffbd2e', '#28c941'].map(c => `<div style="width:20px;height:20px;border-radius:50%;background:${c}"></div>`).join('')}</div>`));
pCard.appendChild($(`<div class="abs mono" style="left:0;right:0;top:30px;text-align:center;font-size:20px;color:var(--sub)">email-draft.txt</div>`));
pCard.appendChild($(`<div class="abs" style="left:0;right:0;top:88px;height:1.5px;background:var(--cardline)"></div>`));
const pText = put(pCard, $(`<div class="abs" style="left:56px;right:56px;font-size:40px;line-height:1.5;color:var(--ink);font-weight:500;white-space:normal">Hi Sam,<br>Thanks for the notes on the launch plan.<br><span class="acc2"></span><span class="car" style="display:inline-block;width:4px;height:44px;background:${ACC.copilot};vertical-align:-8px;margin:0 2px"></span><span class="ghost" style="color:var(--sub);font-style:italic">Can we move our call to Friday at 3?</span></div>`), 56, 140, 'left:56px;right:56px');
const pChip = put(pCard, $(`<div class="chip" style="background:var(--cardline);color:var(--ink)"><span class="kbd">Tab</span><span class="lab">to accept</span></div>`), 56, 470);
const pOk = put(pCard, $(`<div class="chip" style="background:#dcfce7;color:#166534"><span>✓</span><span>Accepted by you</span></div>`), 56, 470);
const pPilot = put(P, mascot('copilot', 170), 800, 0);
function drawCopilot(t) {
  const a = SECT.copilot.a + .2;
  popIn(pT.ti, t, a, .55); popIn(pT.m, t, a + .1, .6);
  wordsIn(pT.tg, t, [wt('l07', 'lives'), wt('l07', 'inside'), wt('l07', 'your'), wt('l07', 'app')]);
  popIn(pCard, t, a + .25, .6, 80);
  // the copilot drops onto the top edge of the editor on "lives", stands there
  const dr = wt('l07', 'inside') - .1, x = seg(t, dr, dr + .55);
  const yTop = 600 - 170 + 34; pPilot.style.top = yTop + 'px';
  S(pPilot, eo(seg(t, dr, dr + .15)), 0, -(1 - eo(x)) * 520 + (x < 1 ? 0 : 0), 1);
  if (!pPilot._m.hop.length) pPilot._m.hop = [wt('l08', 'suggests'), wt('l08', 'control')];
  const sg = wt('l08', 'suggests') - .05, gh = pText.querySelector('.ghost');
  const ghostIn = eo(seg(t, sg, sg + .5)); gh.style.opacity = ghostIn;
  gh.style.clipPath = `inset(0 ${(100 - 100 * seg(t, sg, sg + .7)).toFixed(1)}% 0 0)`;
  pText.querySelector('.car').style.opacity = Math.floor(t * 2.4) % 2;
  popIn(pChip, t, wt('l08', 'next'), .45, 30, .85);
  const click = wt('l08', 'control') - .2;
  if (t > click) { gh.style.color = 'var(--ink)'; gh.style.fontStyle = 'normal'; }
  S(pOk, eo(seg(t, click, click + .3)), 0, 0, lerp(.9, 1, back(seg(t, click, click + .4))));
  if (t > click) S(pChip, 0);
  pPilot._m.look = t < sg ? 0 : (t < click ? -1 : 0);
  cursorPath(t, [[wt('l08', 'while') - .3, 1180, 1500], [click - .05, 60 + 56 + 120, 600 + 470 + 40]], click);
}

// ===== AGENT =====
const A = sec('agent');
const aT = subjectTitle(A, 'agent', `${W('Give it a')} <i class="acc">${W('goal')}</i>`);
const aGoal = put(A, $(`<div class="abs card" style="width:960px;height:170px"><div class="abs mono" style="left:40px;top:28px;font-size:18px;color:var(--sub)">goal</div><div class="abs tx" style="left:40px;top:66px;font-size:40px;font-weight:600;color:var(--ink)"></div></div>`), 60, 540);
const aQ = put(A, $(`<div class="chip" style="background:var(--cardline);color:var(--sub)">What's in Lisbon?<div class="abs strike" style="left:20px;right:20px;top:50%;height:4px;background:#ff5a5f;transform-origin:left"></div></div>`), 60, 750);
const STEPS = ['Find flights', 'Book a hotel', 'Build the day plan'];
const aSteps = put(A, $(`<div class="abs card" style="width:960px;height:400px"></div>`), 60, 750);
const stepRows = STEPS.map((s, i) => { const r = $(`<div class="abs" style="left:40px;right:40px;top:${44 + i * 112}px;height:80px;display:flex;align-items:center;font-size:38px;font-weight:600;color:var(--ink)"><div class="ck" style="width:50px;height:50px;border-radius:50%;border:4px solid var(--cardline);margin-right:26px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;font-size:30px;color:#fff;flex:none"></div>${s}</div>`); aSteps.appendChild(r); return r; });
const TOOLS = [['Calendar', `<svg width="40" height="40" viewBox="0 0 40 40"><rect x="4" y="7" width="32" height="29" rx="6" fill="none" stroke="currentColor" stroke-width="3.5"/><path d="M4 16h32M13 3v8M27 3v8" stroke="currentColor" stroke-width="3.5"/></svg>`],
  ['Mail', `<svg width="40" height="40" viewBox="0 0 40 40"><rect x="3" y="8" width="34" height="25" rx="5" fill="none" stroke="currentColor" stroke-width="3.5"/><path d="M4 10l16 12 16-12" fill="none" stroke="currentColor" stroke-width="3.5"/></svg>`],
  ['Maps', `<svg width="40" height="40" viewBox="0 0 40 40"><path d="M20 37s-12-12-12-21a12 12 0 0124 0c0 9-12 21-12 21z" fill="none" stroke="currentColor" stroke-width="3.5"/><circle cx="20" cy="16" r="4.5" fill="currentColor"/></svg>`]];
const aTools = TOOLS.map(([n, ic], i) => put(A, $(`<div class="chip card" style="color:var(--ink);padding:20px 30px;border-radius:30px">${ic}<span>${n}</span><span class="dot" style="margin:0 0 0 6px"></span></div>`), 60 + i * 330, 1190));
const aBg = put(A, $(`<div class="chip" style="background:${ACC.agent};color:#fff;font-size:32px;padding:22px 34px;border-radius:40px"><span class="spin" style="display:inline-block;width:30px;height:30px;border-radius:50%;border:5px solid rgba(255,255,255,.35);border-top-color:#fff;box-sizing:border-box"></span><span>Working in the background</span><span class="mono" style="opacity:.8;font-size:24px">· <b class="n">0</b>/3 done</span></div>`), 0, 1196, 'left:50%');
const aBig = put(A, mascot('agent', 150, { shadow: false }), 860, 560);
function drawAgent(t) {
  const a = SECT.agent.a + .2;
  popIn(aT.ti, t, a, .55); popIn(aT.m, t, a + .1, .6);
  wordsIn(aT.tg, t, [wt('l09', 'takes'), wt('l09', 'takes') + .05, wt('l09', 'takes') + .1, wt('l09', 'goal')]);
  popIn(aGoal, t, wt('l09', 'agent') - .15, .55, 60);
  typed(aGoal.querySelector('.tx'), 'Plan a weekend in Lisbon under €600', t, wt('l09', 'takes'), wt('l09', 'goal', 1) + .5);
  const qa = wt('l09', 'not') - .1; popIn(aQ, t, qa, .4, 30, .9);
  aQ.querySelector('.strike').style.transform = `scaleX(${eo(seg(t, wt('l09', 'question') - .05, wt('l09', 'question') + .35))})`;
  const qOut = seg(t, lt('l10') - .1, lt('l10') + .25); if (qOut > 0) S(aQ, 1 - qOut, 0, -20 * qOut, 1, 6 * qOut);
  popIn(aSteps, t, wt('l10', 'plans') - .05, .55, 60);
  stepRows.forEach((r, i) => popIn(r, t, wt('l10', 'plans') + .15 + i * .14, .4, 20, .96));
  aTools.forEach((c, i) => popIn(c, t, [wt('l10', 'uses'), wt('l10', 'your'), wt('l10', 'tools')][i] - .05, .45, 50, .8));
  // in the background: cards recede, a status pill counts tasks done, the steps tick
  const kb = wt('l10', 'keeps') - .05, bgx = eio(seg(t, kb, kb + .6));
  const done = [wt('l10', 'working') + .1, wt('l10', 'background') - .05, le('l10') + .25];
  stepRows.forEach((r, i) => { const ck = r.querySelector('.ck'); const on = t > done[i];
    ck.style.background = on ? '#22c55e' : 'transparent'; ck.style.borderColor = on ? '#22c55e' : 'var(--cardline)'; ck.textContent = on ? '✓' : '';
    if (!on && t > kb) { ck.style.borderTopColor = ACC.agent; ck.style.transform = `rotate(${t * 400 % 360}deg)`; } else ck.style.transform = ''; });
  const n = done.filter(d => t > d).length; aBg.querySelector('.n').textContent = n;
  const sp = aBg.querySelector('.spin'); sp.style.transform = `rotate(${(t * 360) % 360}deg)`; sp.style.opacity = n < 3 ? 1 : 0;
  aTools.forEach(c => { c.style.opacity = (parseFloat(c.style.opacity) * (1 - .55 * bgx)).toFixed(3); });
  aGoal.style.opacity = (parseFloat(aGoal.style.opacity) * (1 - .5 * bgx)).toFixed(3);
  const bx = seg(t, kb + .1, kb + .6); S(aBg, eo(seg(t, kb + .1, kb + .35)), -330, (1 - eo(bx)) * 40, lerp(.9, 1, back(bx)));
  aBg.style.transform = `translate(-50%,${((1 - eo(bx)) * 40).toFixed(1)}px) scale(${lerp(.9, 1, back(bx)).toFixed(3)})`;
  popIn(aBig, t, wt('l09', 'goal') - .1, .55, 60, .7);
  if (!aBig._m.hop.length) aBig._m.hop = [wt('l10', 'plans'), wt('l10', 'tools'), done[2]];
  aBig._m.look = -1;
}

// ===== ORCHESTRATOR =====
const O = sec('orch');
const oT = subjectTitle(O, 'orch', `${W('The')} <i class="acc">${W('manager')}</i>`);
const oSvg = put(O, $(`<svg class="abs" width="1080" height="1920" style="left:0;top:0;overflow:visible"></svg>`), 0, 0);
const NODE = { you: [540, 600], orch: [540, 800], ag: [[230, 1010], [540, 1010], [850, 1010]] };
const oLines = [];
function svgLine(x1, y1, x2, y2, dash) { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', `M${x1} ${y1} C${x1} ${(y1 + y2) / 2} ${x2} ${(y1 + y2) / 2} ${x2} ${y2}`); p.setAttribute('fill', 'none'); p.setAttribute('stroke-width', '5'); p.setAttribute('stroke-linecap', 'round'); oSvg.appendChild(p); p._len = p.getTotalLength(); p._dash = dash; return p; }
oLines.push(svgLine(540, 655, 540, 730, 0));
NODE.ag.forEach(([x, y]) => oLines.push(svgLine(540, 880, x, y - 70, 1)));
const oYou = put(O, mascot('you', 96, { shadow: false }), 540 - 48, 600 - 52);
const oYouL = put(O, $(`<div class="abs mono tc" style="width:200px;font-size:18px;color:var(--sub)">you</div>`), 440, 650);
const oBoss = put(O, mascot('orch', 160, { shadow: false }), 540 - 80, 800 - 90);
const AGC = ['#3D7BFF', '#F08A1C', '#E64980'];
const oAg = NODE.ag.map(([x, y], i) => { const m = mascot('agent', 120, { shadow: false }); m.querySelector('stop[offset=".5"]').setAttribute('stop-color', AGC[i]);
  put(O, m, x - 60, y - 70); const lb = put(O, $(`<div class="abs tc" style="width:240px;font-size:30px;font-weight:700;color:var(--ink)">${['Research', 'Write', 'Check'][i]}<div class="mono" style="font-size:17px;color:#16a34a;margin-top:6px"><span class="dot" style="width:10px;height:10px"></span>working</div></div>`), x - 120, y + 50); return { m, lb }; });
const oAsk = put(O, $(`<div class="abs card" style="width:900px;height:240px"><div class="abs" style="left:36px;top:30px;display:flex;align-items:center;gap:14px;font-size:24px;color:var(--sub)" ><span class="mono" style="font-size:18px">needs your ok</span></div><div class="abs" style="left:36px;top:72px;font-size:40px;font-weight:700;color:var(--ink)">Send 40 emails to customers?</div><div class="abs" style="left:36px;top:148px;display:flex;gap:16px"><div class="ap" style="background:#16a34a;color:#fff;font-size:30px;font-weight:700;padding:14px 34px;border-radius:30px">Approve</div><div style="background:var(--cardline);color:var(--ink);font-size:30px;font-weight:700;padding:14px 34px;border-radius:30px">Deny</div></div></div>`), 90, 1150);
function drawOrch(t) {
  const a = SECT.orch.a + .2;
  popIn(oT.ti, t, a, .55); popIn(oT.m, t, a + .1, .6);
  wordsIn(oT.tg, t, [wt('l11', 'the'), wt('l11', 'manager')]);
  const ink = PAL.dark.orch ? '#ffffff55' : '#1d1d1f44';
  popIn(oYou, t, wt('l11', 'orchestrator'), .45, 30, .7); S(oYouL, eo(seg(t, wt('l11', 'orchestrator') + .2, wt('l11', 'orchestrator') + .6)));
  popIn(oBoss, t, wt('l11', 'manager') - .15, .6, 50, .6);
  const ln0 = oLines[0]; ln0.setAttribute('stroke', ink); ln0.setAttribute('stroke-dasharray', ln0._len); ln0.setAttribute('stroke-dashoffset', ln0._len * (1 - eo(seg(t, wt('l11', 'manager'), wt('l11', 'manager') + .5))));
  const hand = [wt('l12', 'hands'), wt('l12', 'work'), wt('l12', 'team')];
  oAg.forEach((g, i) => {
    const ln = oLines[i + 1], x = eo(seg(t, hand[i], hand[i] + .5));
    ln.setAttribute('stroke', AGC[i]); ln.setAttribute('stroke-dasharray', x < 1 ? `${ln._len} ${ln._len}` : '14 14');
    ln.setAttribute('stroke-dashoffset', x < 1 ? ln._len * (1 - x) : -(t * 60 % 28));
    popIn(g.m, t, hand[i] + .3, .5, 40, .6); popIn(g.lb, t, hand[i] + .45, .4, 20, .9);
    g.lb.querySelector('.dot').style.opacity = .4 + .6 * Math.abs(Math.sin(t * 4 + i));
    if (!g.m._m.hop.length) g.m._m.hop = [hand[i] + .6, wt('l12', 'checks') + i * .1];
  });
  if (!oBoss._m.hop.length) oBoss._m.hop = [wt('l12', 'hands') - .1, wt('l12', 'risky') + .3];
  oBoss._m.look = t > wt('l12', 'checks') ? 0 : Math.round(Math.sin(t * 2));
  const ck = wt('l12', 'checks') - .1; popIn(oAsk, t, ck, .55, 160, .9);
  const click = le('l12') - .15, ap = oAsk.querySelector('.ap');
  ap.textContent = t > click ? 'Approved ✓' : 'Approve'; ap.style.transform = `scale(${t > click && t < click + .15 ? .94 : 1})`;
  cursorPath(t, [[wt('l12', 'before') - .2, 1160, 1650], [click - .05, 90 + 36 + 90, 1150 + 148 + 30]], click);
}

// ===== RECAP =====
const R = sec('recap');
const rH = headline(R, `${W('So')} <i>${W('basically')}</i>`, 250);
const RB = { paper: [['linear-gradient(100deg,#13205e,#2F6BFF)', '#fff'], ['#E4E6FB', '#1d1d3a'], ['#111116', '#fff'], ['linear-gradient(100deg,#d6f7e6,#e8e2ff)', '#073b23']],
  night: [['linear-gradient(100deg,#0e1a4a,#1d3fae)', '#fff'], ['linear-gradient(100deg,#2a1606,#7a3d06)', '#fff'], ['linear-gradient(100deg,#140a2a,#3b1f7a)', '#fff'], ['linear-gradient(100deg,#06281a,#0f6a3f)', '#fff']],
  toy: [['#bcd6ff', '#1d1d1f'], ['#ffd98a', '#1d1d1f'], ['#d2c0ff', '#1d1d1f'], ['#9ee8c4', '#1d1d1f']] }[THEME];
const RT = ['Answers questions', 'Suggests, you decide', 'Chases a goal', 'Runs the whole team'];
const rRows = KINDS.map((k, i) => { const r = put(R, $(`<div class="abs card" style="width:960px;height:150px;background:${RB[i][0]};overflow:hidden"><div class="abs mono" style="left:178px;top:28px;font-size:18px;color:${RB[i][1]};opacity:.65">${NAMES[k]}</div><div class="abs hl" style="left:176px;top:56px;font-size:66px;color:${RB[i][1]}">${RT[i]}</div></div>`), 60, 520 + i * 178);
  const m = mascot(k, 120, { shadow: false }); put(r, m, 32, 14); return { r, m }; });
function drawRecap(t) {
  wordsIn(rH, t, [wt('l13', 'so'), wt('l13', 'basically')]);
  ['l14', 'l15', 'l16', 'l17'].forEach((id, i) => { popIn(rRows[i].r, t, lt(id) - .12, .5, 60, .94); if (!rRows[i].m._m.hop.length) rRows[i].m._m.hop = [lt(id) + .2]; });
}

// ===== END =====
const E = sec('end');
const eH = headline(E, `${W('Follow for')} <i class="acc">${W('part two')}</i>`, 300, 108);
E.style.setProperty('--acc', THEME === 'night' ? '#9b8cff' : '#5b4dff');
const eS = headline(E, `<i>${W('Which one should you actually use?')}</i>`, 440, 56);
const eM = KINDS.map((k, i) => put(E, mascot(k, 200), 40 + i * 250, 720));
const eF = put(E, $(`<div class="abs" style="left:50%;top:1110px;font-size:44px;font-weight:800;padding:26px 60px;border-radius:60px;white-space:nowrap"></div>`), 0, 1110, 'left:50%');
function drawEnd(t) {
  wordsIn(eH, t, [wt('l18', 'follow'), wt('l18', 'for'), wt('l18', 'part'), wt('l18', 'two')]);
  const ww = ['which', 'one', 'should', 'you', 'actually', 'use'].map(w => wt('l18', w)); wordsIn(eS, t, ww);
  eM.forEach((m, i) => { popIn(m, t, wt('l18', 'follow') + i * .1, .5, 80, .6); if (!m._m.hop.length) m._m.hop = [ww[i + 1], ww[i + 1] + 1.6, TL.dur - 1.3 + i * .08]; m._m.look = 0; });
  const fa = wt('l18', 'part'); const click = TL.dur - 1.35; const on = t > click;
  eF.textContent = on ? 'Following ✓' : '+ Follow';
  eF.style.background = on ? 'transparent' : (PAL.dark.end ? '#fff' : '#111'); eF.style.color = on ? 'var(--ink)' : (PAL.dark.end ? '#111' : '#fff');
  eF.style.border = on ? '3px solid var(--sub)' : '3px solid transparent';
  const x = seg(t, fa, fa + .5); eF.style.opacity = eo(seg(t, fa, fa + .25));
  eF.style.transform = `translate(-50%,0) scale(${(lerp(.8, 1, back(x)) * (on && t < click + .14 ? .94 : 1)).toFixed(3)})`;
  cursorPath(t, [[click - .9, 900, 1620], [click - .05, 600, 1160]], click);
}

// ---------------- cursor (the viewer's hand) ----------------
const CUR = document.getElementById('cursor');
CUR.innerHTML = `<svg width="64" height="64" viewBox="0 0 32 32"><path d="M6 3 L6 25 L11.5 20 L15 28.5 L18.8 27 L15.4 18.8 L23 18.8 Z" fill="#fff" stroke="#111" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
let curState = null;
function cursorPath(t, keys, click) { // keys: [[time, x, y], ...]; arrives along an eased path, presses at click
  const [k0, k1] = keys; if (t < k0[0] - .1 || t > click + .8) return;
  const x = eio(seg(t, k0[0], k1[0])); const px = lerp(k0[1], k1[1], x), py = lerp(k0[2], k1[2], x) - Math.sin(x * Math.PI) * 60;
  const press = t > click && t < click + .14 ? .86 : 1;
  curState = { o: eo(seg(t, k0[0] - .1, k0[0] + .2)) * (1 - seg(t, click + .45, click + .8)), x: px, y: py, s: press };
}

// ---------------- captions (karaoke chunks) ----------------
const KEY = /^(chatbots?|copilots?|agents?|orchestrators?|answers|inside|control|goal|background|manager|risky|team|follow|part|two)$/i;
const CHUNKS = [];
TL.lines.forEach(l => { let cur = []; l.words.forEach((w, i) => { cur.push(w); const end = /[,.:?]$/.test(w.w) || cur.length >= 4 || i === l.words.length - 1;
  if (end) { CHUNKS.push({ sec: l.sec, words: cur, t0: cur[0].t0 - .1, line: l.id }); cur = []; } }); });
CHUNKS.forEach((c, i) => { const n = CHUNKS[i + 1]; const lend = LINES[c.line].t1 + .35; c.t1 = n ? Math.min(n.t0 - .02, n.line === c.line ? n.t0 - .02 : lend) : lend; });
const capEl = document.getElementById('cap');
function keyColor(w, sec) { const b = w.toLowerCase().replace(/[^a-z]/g, '');
  if (/^chatbot/.test(b)) return ACC.chat; if (/^copilot/.test(b)) return ACC.copilot; if (/^agent/.test(b)) return ACC.agent; if (/^orchestrator/.test(b)) return ACC.orch;
  return ACC[sec] || '#5b4dff'; }
let lastChunk = -1;
function drawCaps(t, dark) {
  const i = CHUNKS.findIndex(c => t >= c.t0 && t < c.t1);
  if (NOSUBS || i < 0) { capEl.innerHTML = ''; lastChunk = -1; return; }
  const c = CHUNKS[i];
  if (i !== lastChunk) { capEl.innerHTML = (isToy ? '<span class="pillcap">' : '') + c.words.map(w => `<span class="word">${w.w.replace(/[.:]$/, '')}</span>`).join('') + (isToy ? '</span>' : ''); lastChunk = i; }
  const ink = dark ? '#ffffff' : '#111114';
  capEl.querySelectorAll('.word').forEach((s, k) => { const w = c.words[k], on = t >= w.t0 - .03, key = KEY.test(w.w.replace(/[^a-zA-Z]/g, ''));
    const col = key ? (isToy ? '#1d1d1f' : keyColor(w.w, c.sec)) : ink;
    s.style.color = col; s.style.opacity = on ? 1 : (dark ? .26 : .22); s.style.filter = on ? 'none' : 'blur(2px)';
    if (isToy) { s.style.background = on && key ? (TOY_ACC[c.sec] || '#ffd84d') + '55' : 'transparent'; s.style.borderRadius = '12px'; s.style.padding = '0 8px'; } });
  const pc = capEl.querySelector('.pillcap'); if (pc) pc.style.cssText = 'display:inline-block;background:#fff;border:5px solid #1d1d1f;border-radius:30px;padding:14px 26px;box-shadow:8px 8px 0 #1d1d1f';
  const x = seg(t, c.t0, c.t0 + .18); capEl.style.transform = `translateY(${((1 - eo(x)) * 14).toFixed(1)}px)`; capEl.style.opacity = eo(x);
}

// ---------------- section pills ----------------
const pillsEl = document.getElementById('pills');
const PILL = KINDS.map((k, i) => { const p = $(`<div class="pill">0${i + 1} ${NAMES[k]}</div>`); pillsEl.appendChild(p); return p; });
function drawPills(t, cur, dark) {
  const vis = eo(seg(t, SECT.chat.a, SECT.chat.a + .5)) * (1 - seg(t, SECT.recap.a, SECT.recap.a + .4));
  pillsEl.style.opacity = vis; pillsEl.style.visibility = vis < .01 ? 'hidden' : 'visible';
  PILL.forEach((p, i) => { const on = KINDS[i] === cur;
    if (isToy) { p.style.background = on ? '#1d1d1f' : '#fff'; p.style.color = on ? '#fff' : '#1d1d1f'; return; }
    p.style.background = on ? (dark ? '#fff' : '#111') : (dark ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.05)');
    p.style.color = on ? (dark ? '#111' : '#fff') : (dark ? '#9a9aa8' : '#8a8986'); });
}

// ---------------- background ----------------
const bgEl = document.getElementById('bg'), blobsEl = document.getElementById('blobs');
blobsEl.innerHTML = [['#9db8ff', 140, 1300, 520], ['#ffc7a1', 860, 1500, 480], ['#b9a3ff', 900, 520, 420], ['#a6f0c6', 200, 640, 380]].map(([c, x, y, r]) =>
  `<div class="abs blob" style="left:${x - r}px;top:${y - r}px;width:${2 * r}px;height:${2 * r}px;border-radius:50%;background:${c};filter:blur(110px);opacity:.7"></div>`).join('');
const BLOBS = [...blobsEl.children];
function drawBg(t) {
  let cur = SECS.find(s => t >= SECT[s].a && t < SECT[s].b) || 'end', i = SECS.indexOf(cur), prev = SECS[Math.max(0, i - 1)];
  const x = i ? eio(seg(t, SECT[cur].a, SECT[cur].a + .55)) : 1;
  const col = mix(PAL.bg[prev], PAL.bg[cur], x);
  const glow = THEME === 'night' ? `radial-gradient(ellipse 80% 45% at 50% 38%, ${GLOW[cur]}33, transparent 70%),` : (THEME === 'paper' && !PAL.dark[cur] ? 'radial-gradient(ellipse 70% 40% at 50% 42%, #ffffff99, transparent 70%),' : '');
  bgEl.style.background = `${glow} ${col}`;
  const bl = lerp(PAL.blobs[prev] || 0, PAL.blobs[cur] || 0, x);
  blobsEl.style.opacity = bl; BLOBS.forEach((b, k) => b.style.transform = `translate(${Math.sin(t * .3 + k) * 40}px,${Math.cos(t * .25 + k * 2) * 50}px)`);
  return { cur, dark: x > .5 ? !!PAL.dark[cur] : !!PAL.dark[prev] };
}

// ---------------- render ----------------
const DRAW = { hook: drawHook, chat: drawChat, copilot: drawCopilot, agent: drawAgent, orch: drawOrch, recap: drawRecap, end: drawEnd };
window.DUR = TL.dur;
// sound cues for the mixer (same clock as the picture)
(function () {
  const E = [], add = (t, type, g = 0) => E.push({ t: +t.toFixed(3), type, g });
  const l1 = LINES.l01.words; [0, 1, 2, 4].forEach(i => add(l1[i].t0 - .05, 'pop'));
  add(lt('l03') - .05, 'swipe');
  ['chat', 'copilot', 'agent', 'orch', 'recap', 'end'].forEach(s => add(SECT[s].a + .05, 'swipe', -3));
  for (let x = lt('l06') - .9; x < wt('l06', 'ask') - .05; x += .11) add(x, 'type', -6);
  add(wt('l06', 'ask') + .12, 'send'); add(wt('l06', 'replies') - .05, 'receive');
  add(wt('l07', 'inside') + .35, 'drop'); add(wt('l08', 'suggests') - .05, 'pop', -4); add(wt('l08', 'control') - .2, 'click'); add(wt('l08', 'control') - .15, 'check', -3);
  for (let x = wt('l09', 'takes'); x < wt('l09', 'goal', 1) + .5; x += .1) add(x, 'type', -6);
  add(wt('l10', 'plans'), 'pop', -3); [wt('l10', 'uses'), wt('l10', 'your'), wt('l10', 'tools')].forEach(x => add(x - .05, 'pop', -5));
  [wt('l10', 'working') + .1, wt('l10', 'background') - .05, le('l10') + .25].forEach(x => add(x, 'check', -4));
  add(wt('l11', 'manager') - .15, 'pop'); [wt('l12', 'hands'), wt('l12', 'work'), wt('l12', 'team')].forEach(x => add(x + .3, 'pop', -5));
  add(wt('l12', 'checks') - .1, 'open', -2); add(le('l12') - .15, 'click'); add(le('l12') - .1, 'check', -3);
  ['l14', 'l15', 'l16', 'l17'].forEach(id => add(lt(id) - .12, 'pop', -3));
  add(wt('l18', 'part'), 'pop'); add(TL.dur - 1.35, 'click'); add(TL.dur - 1.3, 'check', -3);
  window.EV = E.sort((a, b) => a.t - b.t);
})();
window.render = function (t) {
  curState = null;
  const { cur, dark } = drawBg(t);
  SECS.forEach(s => {
    const el = document.getElementById('s-' + s), { a, b } = SECT[s];
    const inx = s === 'hook' ? 1 : seg(t, a, a + .5), outx = s === 'end' ? 0 : seg(t, b - .05, b + .35);
    if (t < a - .01 || t > b + .4) { el.style.display = 'none'; return; }
    el.style.display = '';
    const drift = 1 + .025 * seg(t, a, b);   // slow push-in through each section
    S(el, eo(inx) * (1 - outx), 0, (1 - eo(inx)) * 50 - outx * 40, (s === 'hook' ? 1 : lerp(.97, 1, eo(inx))) * drift * (1 + outx * .03), (1 - inx) * 14 + outx * 16);
    DRAW[s](t);
  });
  MASCOTS.forEach(m => actMascot(m, t));
  drawPills(t, cur, dark); drawCaps(t, dark);
  if (curState) { CUR.style.visibility = 'visible'; CUR.style.opacity = curState.o; CUR.style.transform = `translate(${curState.x}px,${curState.y}px) scale(${curState.s})`; } else CUR.style.visibility = 'hidden';
};
document.fonts.ready.then(() => { window.render(0); window.READY = true; });
