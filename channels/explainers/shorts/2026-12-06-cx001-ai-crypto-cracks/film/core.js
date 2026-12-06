// Card Explainer core v0.2 — shared by every episode. An episode file defines window.EP (sections, palette, names,
// keywords, scenes); run.js wires window.render(t) / DUR / EV (lemo-opuscar page contract).
const Q = new URLSearchParams(location.search);
const NOSUBS = Q.get('nosubs') === '1';
const $ = (h) => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstElementChild; };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eo = (x) => 1 - Math.pow(1 - x, 3);
const eio = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const back = (x, s = 1.6) => { x = clamp(x); return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
const lerp = (a, b, x) => a + (b - a) * x;
const mix = (c1, c2, x) => { const p = (c) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); const a = p(c1), b = p(c2);
  return '#' + a.map((v, i) => Math.round(lerp(v, b[i], x)).toString(16).padStart(2, '0')).join(''); };

// ---- timeline ----
const LINES = {}; TL.lines.forEach(l => LINES[l.id] = l);
const lt = (id) => LINES[id].t0, le = (id) => LINES[id].t1;
function wt(id, k, end) {
  const ws = LINES[id].words; let w;
  const n = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (typeof k === 'number') w = ws[k]; else w = ws.find(x => n(x.w).startsWith(n(k)));
  if (!w) throw new Error('no word ' + k + ' in ' + id);
  return end ? w.t1 : w.t0;
}
let SECS = [], SECT = {};
function initSections(order) {
  SECS = order;
  SECS.forEach((s, i) => { const ls = TL.lines.filter(l => l.sec === s); SECT[s] = { a: i ? ls[0].t0 - .5 : 0 }; });
  SECS.forEach((s, i) => SECT[s].b = i < SECS.length - 1 ? SECT[SECS[i + 1]].a : TL.dur + 1);
}

// ---- mascots: our own clay characters (breathe, blink, look, sleepy, hop) ----
let UID = 0; const MASCOTS = [];
function mascot(kind, size, opt = {}) {
  const u = 'm' + (UID++); let body = '', eyes = '', extra = '';
  const eye = (x, y, w = 13, h = 26, c = '#0B1640') => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${w / 2}" fill="${c}"/>`;
  const g3 = (a, b, c) => `<defs><radialGradient id="${u}" cx="35%" cy="28%" r="82%"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient></defs>`;
  const col = opt.colors;
  if (kind === 'chat') {
    body = g3(...(col || ['#A9D2FF', '#3D7BFF', '#1636A8'])) + `<path d="M-46 38 L-74 86 L-6 58 Z" fill="url(#${u})"/><circle cx="0" cy="-6" r="74" fill="url(#${u})"/>
      <ellipse cx="-30" cy="-46" rx="24" ry="12" fill="#fff" opacity=".55" transform="rotate(-28 -30 -46)"/>`;
    eyes = eye(-22, -6) + eye(22, -6);
    extra = `<ellipse cx="-40" cy="20" rx="11" ry="6" fill="#ff8fb1" opacity=".45"/><ellipse cx="40" cy="20" rx="11" ry="6" fill="#ff8fb1" opacity=".45"/>`;
  } else if (kind === 'copilot') {
    body = g3(...(col || ['#FFE2B0', '#F7A43A', '#C45F0A'])) + `<rect x="-72" y="-70" width="144" height="144" rx="52" fill="url(#${u})"/>
      <ellipse cx="-34" cy="-50" rx="22" ry="10" fill="#fff" opacity=".5" transform="rotate(-20 -34 -50)"/>
      <rect x="-72" y="-28" width="144" height="16" fill="#4A2E14" opacity=".9"/>
      <circle cx="-30" cy="-20" r="27" fill="#E9F5FF" stroke="#4A2E14" stroke-width="8"/><circle cx="30" cy="-20" r="27" fill="#E9F5FF" stroke="#4A2E14" stroke-width="8"/>`;
    eyes = `<circle cx="-30" cy="-18" r="9" fill="#1b1b1b"/><circle cx="30" cy="-18" r="9" fill="#1b1b1b"/>`;
    extra = `<path d="M-16 32 Q0 44 16 32" stroke="#6b3a0c" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  } else if (kind === 'agent') {
    const hex = [0, 1, 2, 3, 4, 5].map(i => { const a = Math.PI / 3 * i - Math.PI / 2; return (Math.cos(a) * 78).toFixed(1) + ',' + (Math.sin(a) * 78 + 4).toFixed(1); }).join(' ');
    body = g3(...(col || ['#DCD2FF', '#8B5CF6', '#4C1D95'])) + `<line x1="0" y1="-70" x2="0" y2="-100" stroke="#3b1a7a" stroke-width="6" stroke-linecap="round"/>
      <circle cx="0" cy="-104" r="9" fill="#FFD43B"/><polygon points="${hex}" fill="url(#${u})"/>
      <ellipse cx="-30" cy="-36" rx="20" ry="10" fill="#fff" opacity=".45" transform="rotate(-30 -30 -36)"/>`;
    eyes = eye(-22, 2, 14, 24, '#1a0b40') + eye(22, 2, 14, 24, '#1a0b40');
    extra = `<path d="M-36 -22 L-10 -14 M36 -22 L10 -14" stroke="#1a0b40" stroke-width="6" stroke-linecap="round"/>`;
  } else if (kind === 'orch') {
    body = g3(...(col || ['#C9F7DD', '#2FCB7A', '#0E7A45'])) + `<circle cx="0" cy="8" r="72" fill="url(#${u})"/>
      <ellipse cx="-30" cy="-28" rx="22" ry="11" fill="#fff" opacity=".5" transform="rotate(-28 -30 -28)"/>
      <polygon points="-36,-50 -38,-92 -18,-72 0,-100 18,-72 38,-92 36,-50" fill="#FFC83D" stroke="#B7791F" stroke-width="4" stroke-linejoin="round"/>`;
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
function actMascot(m, t) {
  let sy = 1 + Math.sin((t + m.seed) * 3.1) * .018, dy = 0;
  for (const h of m.hop) { const x = seg(t, h, h + .42); if (x > 0 && x < 1) { dy -= Math.sin(x * Math.PI) * 26; sy *= 1 + Math.sin(x * Math.PI * 2) * .06; } }
  m.bod.setAttribute('transform', `translate(0 ${dy.toFixed(1)}) scale(${(2 - sy).toFixed(3)} ${sy.toFixed(3)})`);
  const ph = (t + m.seed * 2.2) % 3.6; let lid = ph < .13 ? .12 : 1;
  if (m.sleepy) lid = Math.min(lid, lerp(1, .18, m.sleepy));
  m.eyes.setAttribute('transform', `translate(${(m.look * 9).toFixed(1)} 0) scale(1 ${lid})`);
}

// ---- builders ----
const world = document.getElementById('world');
function sec(name, dark, acc) { const s = $(`<div class="sec" id="s-${name}"></div>`); if (dark) s.classList.add('dark'); s.style.setProperty('--acc', acc || '#2F6BFF'); world.appendChild(s); return s; }
function put(parent, el, x, y, extra = '') { el.style.left = x + 'px'; el.style.top = y + 'px'; if (extra) el.style.cssText += extra; parent.appendChild(el); return el; }
function S(el, o = 0, x = 0, y = 0, sc = 1, blur = 0, rot = 0) {
  el.style.opacity = o.toFixed(3); el.style.visibility = o < .002 ? 'hidden' : 'visible';
  el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${sc.toFixed(4)})` + (rot ? ` rotate(${rot}deg)` : '');
  el.style.filter = blur > .05 ? `blur(${blur.toFixed(2)}px)` : 'none';
}
function popIn(el, t, a, d = .5, dy = 40, sc0 = .92) { const x = seg(t, a, a + d); S(el, eo(seg(t, a, a + d * .6)), 0, (1 - eo(x)) * dy, lerp(sc0, 1, back(x, 1.2)), (1 - eo(x)) * 8); return x; }
function fadeOut(el, t, a, d = .35) { const x = seg(t, a, a + d); if (x > 0) { el.style.opacity = (parseFloat(el.style.opacity || 1) * (1 - x)).toFixed(3); el.style.filter = `blur(${(x * 8).toFixed(1)}px)`; if (x >= 1) el.style.visibility = 'hidden'; } return x; }
function headline(parent, html, y, size = 112, align = 'center', x = 0) {
  const el = $(`<div class="hl abs" style="font-size:${size}px;${align === 'center' ? 'left:0;right:0;text-align:center' : 'left:' + x + 'px'};top:${y}px">${html}</div>`);
  parent.appendChild(el); el.querySelectorAll('span.w').forEach(w => w.style.display = 'inline-block'); return el;
}
const W = (s) => s.split(' ').map(w => `<span class="w">${w}</span>`).join(' ');
function wordsIn(el, t, times, d = .35) { el.querySelectorAll('.w').forEach((w, i) => { const a = times[Math.min(i, times.length - 1)]; const x = seg(t, a - .06, a - .06 + d); S(w, eo(x), 0, (1 - eo(x)) * 18, 1, (1 - x) * 6); }); }
function typed(el, full, t, a, b) { const n = Math.round(full.length * seg(t, a, b)); el.textContent = full.slice(0, n); return n; }
function counter(el, t, a, b, from, to, fmt = (v) => v) { el.textContent = fmt(Math.round(lerp(from, to, eo(seg(t, a, b))))); }

// ---- cursor (the viewer's hand) ----
const CUR = document.getElementById('cursor');
CUR.innerHTML = `<svg width="64" height="64" viewBox="0 0 32 32"><path d="M6 3 L6 25 L11.5 20 L15 28.5 L18.8 27 L15.4 18.8 L23 18.8 Z" fill="#fff" stroke="#111" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
let curState = null;
function cursorPath(t, keys, click) {
  const [k0, k1] = keys; if (t < k0[0] - .1 || t > click + .8) return;
  const x = eio(seg(t, k0[0], k1[0])); const px = lerp(k0[1], k1[1], x), py = lerp(k0[2], k1[2], x) - Math.sin(x * Math.PI) * 60;
  curState = { o: eo(seg(t, k0[0] - .1, k0[0] + .2)) * (1 - seg(t, click + .45, click + .8)), x: px, y: py, s: t > click && t < click + .14 ? .86 : 1 };
}

// ---- captions: 2–4 word karaoke chunks; spoken words solid, the next ones faint and blurred ----
let CHUNKS = [], lastChunk = -1; const capEl = document.getElementById('cap');
function initCaps() {
  TL.lines.forEach(l => { let cur = []; l.words.forEach((w, i) => { cur.push(w); const end = /[,.:?]$/.test(w.w) || cur.length >= 4 || i === l.words.length - 1;
    if (end) { CHUNKS.push({ sec: l.sec, words: cur, t0: cur[0].t0 - .1, line: l.id }); cur = []; } }); });
  CHUNKS.forEach((c, i) => { const n = CHUNKS[i + 1]; const lend = LINES[c.line].t1 + .35; c.t1 = n ? Math.min(n.t0 - .02, lend) : lend; });
}
function drawCaps(t, dark) {
  const i = CHUNKS.findIndex(c => t >= c.t0 && t < c.t1);
  if (NOSUBS || i < 0) { capEl.innerHTML = ''; lastChunk = -1; return; }
  const c = CHUNKS[i];
  if (i !== lastChunk) { capEl.innerHTML = c.words.map(w => `<span class="word">${w.w.replace(/[.:]$/, '')}</span>`).join(''); lastChunk = i; }
  const ink = dark ? '#ffffff' : '#111114';
  capEl.querySelectorAll('.word').forEach((s, k) => { const w = c.words[k], on = t >= w.t0 - .03; const kc = EP.keyColor(w.w, c.sec);
    if (kc && kc.startsWith('linear')) { s.style.background = kc; s.style.webkitBackgroundClip = 'text'; s.style.color = 'transparent'; }
    else { s.style.background = 'none'; s.style.color = kc || ink; }
    s.style.opacity = on ? 1 : (dark ? .26 : .22); s.style.filter = on ? 'none' : 'blur(2px)'; });
  const x = seg(t, c.t0, c.t0 + .18); capEl.style.transform = `translateY(${((1 - eo(x)) * 14).toFixed(1)}px)`; capEl.style.opacity = eo(x);
}

// ---- chapter pills ----
const pillsEl = document.getElementById('pills'); let PILL = [];
function initPills(names) { PILL = names.map((n, i) => { const p = $(`<div class="pill">0${i + 1} ${n}</div>`); pillsEl.appendChild(p); return p; }); }
function drawPills(t, idx, vis, dark) {
  pillsEl.style.opacity = vis; pillsEl.style.visibility = vis < .01 ? 'hidden' : 'visible';
  PILL.forEach((p, i) => { const on = i === idx;
    p.style.background = on ? (dark ? '#fff' : '#111') : (dark ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.05)');
    p.style.color = on ? (dark ? '#111' : '#fff') : (dark ? '#9a9aa8' : '#8a8986'); });
}

// ---- background: section colour, paper glow (light) / colour glow (dark), pastel blobs ----
const bgEl = document.getElementById('bg'), blobsEl = document.getElementById('blobs');
blobsEl.innerHTML = [['#9db8ff', 140, 1300, 520], ['#ffc7a1', 860, 1500, 480], ['#b9a3ff', 900, 520, 420], ['#a6f0c6', 200, 640, 380]].map(([c, x, y, r]) =>
  `<div class="abs blob" style="left:${x - r}px;top:${y - r}px;width:${2 * r}px;height:${2 * r}px;border-radius:50%;background:${c};filter:blur(110px);opacity:.7"></div>`).join('');
const BLOBS = [...blobsEl.children];
function drawBg(t) {
  const cur = SECS.find(s => t >= SECT[s].a && t < SECT[s].b) || SECS[SECS.length - 1], i = SECS.indexOf(cur), prev = SECS[Math.max(0, i - 1)];
  const x = i ? eio(seg(t, SECT[cur].a, SECT[cur].a + .55)) : 1, P = EP.pal;
  const col = mix(P[prev].bg, P[cur].bg, x), g = x > .5 ? P[cur] : P[prev];
  const glow = g.dark ? `radial-gradient(ellipse 80% 42% at 50% 40%, ${g.glow || '#6a5cff'}38, transparent 70%),` : 'radial-gradient(ellipse 70% 40% at 50% 42%, #ffffff99, transparent 70%),';
  bgEl.style.background = `${glow} ${col}`;
  blobsEl.style.opacity = lerp(P[prev].blobs || 0, P[cur].blobs || 0, x);
  BLOBS.forEach((b, k) => b.style.transform = `translate(${Math.sin(t * .3 + k) * 40}px,${Math.cos(t * .25 + k * 2) * 50}px)`);
  return { cur, dark: !!g.dark };
}
