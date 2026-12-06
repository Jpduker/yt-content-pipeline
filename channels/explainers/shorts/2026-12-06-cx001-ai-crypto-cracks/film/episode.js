// Episode: "AI found cracks in internet encryption" — first real trend Short (2026-12-06).
// Sources: anthropic.com/news/joint-statement-cryptography (Dec 5, 2026); NSA / CISA / ONCD statements (Dec 2, 2026).
const C = { lab: '#E0663A', oai: '#10A37F', gov: '#3D7BFF', red: '#E5484D', ok: '#16A34A', pq: '#7C4DFF' };
window.EP = {
  pal: {
    hook: { bg: '#ECEAE6' }, found: { bg: '#ECEAE6' }, secret: { bg: '#0B0B10', dark: 1, glow: '#E5484D' }, nsa: { bg: '#0A0D18', dark: 1, glow: '#3D7BFF' },
    fix: { bg: '#F2F3F7', blobs: 1 }, threat: { bg: '#ECEAE6' }, end: { bg: '#F2F3F7', blobs: .9 } },
  pills: { secs: ['found', 'secret', 'nsa', 'fix'], until: 'threat' },
  keyColor(w, sec) {
    const b = w.toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (/^anthropic/.test(b)) return C.lab; if (/^openai/.test(b)) return C.oai;
    if (/^(cracks|weakness|weaknesses|math)/.test(b)) return C.red;
    if (/^(nsa|government|us)$/.test(b)) return sec === 'nsa' || sec === 'secret' ? '#8FB3FF' : C.gov;
    if (/^(post-quantum|quantum)/.test(b)) return C.pq;
    if (/^(2027|immediate|first)/.test(b) && sec !== 'hook') return C.ok;
    if (/^(more)/.test(b)) return '#5b4dff';
    return null;
  },
  draw: {},
};
initSections(['hook', 'found', 'secret', 'nsa', 'fix', 'threat', 'end']);
initCaps(); initPills(['Found', 'Secret', 'NSA', 'The fix']);

// a padlock in code (generic), with a crack that draws on
function padlock(size, opt = {}) {
  const el = $(`<div class="abs" style="width:${size}px;height:${size}px"><svg viewBox="0 0 200 220" width="${size}" height="${size * 1.1}" style="overflow:visible">
    <defs><linearGradient id="pl${opt.id || ''}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${opt.top || '#FFD66B'}"/><stop offset="1" stop-color="${opt.bot || '#E0A21B'}"/></linearGradient></defs>
    <path d="M55 95 V68 a45 45 0 0 1 90 0 V95" fill="none" stroke="${opt.shackle || '#8A8F98'}" stroke-width="20" stroke-linecap="round"/>
    <rect x="30" y="92" width="140" height="118" rx="26" fill="url(#pl${opt.id || ''})"/>
    <ellipse cx="70" cy="112" rx="26" ry="8" fill="#fff" opacity=".45"/>
    <circle cx="100" cy="142" r="14" fill="#5a3d00" opacity=".75"/><rect x="94" y="148" width="12" height="30" rx="6" fill="#5a3d00" opacity=".75"/>
    <path class="crack" d="M120 92 L108 120 L126 136 L104 160 L118 182 L98 210" fill="none" stroke="${C.red}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>
    ${opt.shield ? `<path d="M100 104 L140 118 V150 C140 176 122 192 100 200 C78 192 60 176 60 150 V118 Z" fill="#fff" opacity=".92"/><path d="M82 152 L96 166 L120 138" fill="none" stroke="${C.ok}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
  </svg></div>`);
  const cr = el.querySelector('.crack'); cr._len = cr.getTotalLength(); cr.style.strokeDasharray = cr._len; cr.style.strokeDashoffset = cr._len;
  if (opt.noCrack) cr.style.display = 'none';
  el._crack = (x) => { cr.style.strokeDashoffset = cr._len * (1 - x); };
  return el;
}
const tag = (txt, bg, fg = '#fff', extra = '') => $(`<div class="chip" style="background:${bg};color:${fg};font-size:26px;padding:12px 22px;border-radius:24px;${extra}">${txt}</div>`);

// ================= HOOK =================
{
  const H = sec('hook');
  const h1 = headline(H, `${W('Two rival labs.')}`, 230, 96);
  const h2 = headline(H, `${W('One')} <i>${W('crack.')}</i>`, 340, 120); h2.style.setProperty('--sub', C.red);
  const labA = put(H, $(`<div class="abs card" style="width:420px;height:150px"><div class="abs mono" style="left:34px;top:28px;font-size:18px;color:var(--sub)">ai lab</div><div class="abs hl" style="left:32px;top:56px;font-size:64px;color:${C.lab}">Anthropic</div></div>`), 60, 520);
  const labB = put(H, $(`<div class="abs card" style="width:420px;height:150px"><div class="abs mono" style="left:34px;top:28px;font-size:18px;color:var(--sub)">ai lab</div><div class="abs hl" style="left:32px;top:56px;font-size:64px;color:${C.oai}">OpenAI</div></div>`), 600, 520);
  const joint = put(H, tag('Dec 5, 2026 · joint statement', '#111'), 0, 700, 'left:50%');
  const lock = put(H, padlock(330, { id: 'h' }), 375, 790);
  const lab = put(H, $(`<div class="abs mono tc" style="left:0;right:0;font-size:22px;color:var(--sub)">the math that protects the internet</div>`), 0, 1180, 'left:0;right:0');
  EP.draw.hook = (t) => {
    popIn(labA, t, wt('l01', 'two') - .1, .5, 60, .9); popIn(labB, t, wt('l01', 'rival') - .05, .5, 60, .9);
    wordsIn(h1, t, [wt('l01', 'two'), wt('l01', 'rival'), wt('l01', 'labs')]);
    const x = seg(t, wt('l01', 'same') - .1, wt('l01', 'same') + .35); S(joint, eo(x), 0, (1 - eo(x)) * 20, lerp(.9, 1, back(x))); joint.style.transform += ' translateX(-50%)';
    popIn(lock, t, lt('l02') - .1, .55, 80, .8);
    lock._crack(eo(seg(t, wt('l02', 'cracks'), wt('l02', 'cracks') + .7)));
    const sh = t > wt('l02', 'cracks') && t < wt('l02', 'cracks') + .3 ? Math.sin(t * 90) * 6 : 0; lock.style.transform += ` translateX(${sh}px)`;
    wordsIn(h2, t, [wt('l02', 'cracks') - .1, wt('l02', 'cracks')]);
    popIn(lab, t, wt('l02', 'protects') - .1, .45, 20);
  };
}

// ================= FOUND =================
{
  const F = sec('found', false, C.red);
  const mk = put(F, $(`<div class="abs mono" style="font-size:20px;color:var(--sub)">dec 5, 2026 · joint statement</div>`), 74, 222);
  const ti = headline(F, `${W('Found while')} <i>${W('testing')}</i>`, 250, 104, 'left', 70);
  const log = put(F, $(`<div class="abs card" style="width:960px;height:330px;background:#111116;border-color:#ffffff14"><div class="abs" style="left:28px;top:24px;display:flex;gap:10px">${['#ff6159', '#ffbd2e', '#28c941'].map(c => `<div style="width:16px;height:16px;border-radius:50%;background:${c}"></div>`).join('')}</div><div class="abs mono" style="left:0;right:0;top:20px;text-align:center;font-size:18px;color:#777;text-transform:none">research log</div></div>`), 60, 420);
  const LOG = [['$ testing unreleased model …', '#9aa0aa'], [`Anthropic  → weakness found`, C.lab], [`OpenAI     → weakness found`, C.oai], ['separately · same conclusion', '#9aa0aa']];
  const rows = LOG.map(([tx, c], i) => put(log, $(`<div class="abs" style="left:40px;font-family:JMono;font-size:30px;font-weight:700;color:${c};white-space:pre">${tx}</div>`), 40, 80 + i * 58));
  const stack = put(F, $(`<div class="abs" style="width:960px;height:430px"></div>`), 60, 800);
  const LAY = [['An app', 'bugs get patched'], ['The protocol', 'how the lock is used'], ['The math', 'what the lock is made of']];
  const lay = LAY.map(([a, b], i) => put(stack, $(`<div class="abs card" style="left:${i * 30}px;right:${i * 30}px;height:118px;display:flex;align-items:center;justify-content:space-between;padding:0 40px;box-sizing:border-box"><span style="font-size:40px;font-weight:700;color:var(--ink)">${a}</span><span class="mono" style="font-size:18px;color:var(--sub)">${b}</span></div>`), 0, i * 138, `left:${i * 30}px;right:${i * 30}px`));
  const always = put(F, tag('always been there', C.red), 0, 1250, 'left:50%');
  EP.draw.found = (t) => {
    const a = SECT.found.a + .2; popIn(mk, t, a, .5, 20); popIn(ti, t, a + .05, .55); wordsIn(ti, t, [a + .05, a + .1, wt('l04', 'testing')]);
    popIn(log, t, a + .3, .55, 60);
    const rt = [wt('l04', 'testing') - .1, wt('l04', 'anthropic'), wt('l04', 'openai'), wt('l04', 'separately') - .1];
    rows.forEach((r, i) => { const x = seg(t, rt[i], rt[i] + .35); S(r, eo(x), (1 - eo(x)) * -20, 0); });
    popIn(stack, t, lt('l05') - .2, .5, 60);
    const k = [wt('l05', 'bug'), wt('l05', 'bug') + .5, wt('l05', 'math')];
    lay.forEach((l, i) => { popIn(l, t, k[i] - .15, .45, 30, .95); const hot = i === 2 && t > k[2]; l.style.borderColor = hot ? C.red : 'var(--cardline)'; l.style.boxShadow = hot ? `0 0 0 4px ${C.red}33, var(--shadow)` : 'var(--shadow)';
      l.style.opacity = (parseFloat(l.style.opacity) * (i < 2 && t > k[2] ? .45 : 1)).toFixed(3); });
    const x = seg(t, wt('l05', 'always') - .1, wt('l05', 'always') + .35); S(always, eo(x), 0, (1 - eo(x)) * 20, lerp(.85, 1, back(x))); always.style.transform += ' translateX(-50%)';
  };
}

// ================= SECRET =================
{
  const Sx = sec('secret', true, C.red);
  const ti = headline(Sx, `<i>${W('Redacted.')}</i>`, 250, 120, 'left', 70); ti.style.setProperty('--sub', '#ff8a8d');
  const doc = put(Sx, $(`<div class="abs card" style="width:960px;height:520px"><div class="abs mono" style="left:40px;top:30px;font-size:18px;color:var(--sub)">what they published</div></div>`), 60, 460);
  const ROWS = ['Which algorithms', 'How they found it', 'Exact timeline'];
  const rows = ROWS.map((r, i) => { const el = put(doc, $(`<div class="abs" style="left:40px;right:40px;display:flex;align-items:center;justify-content:space-between;font-size:38px;font-weight:600;color:var(--ink)">${r}<span class="bar" style="width:300px;height:40px;border-radius:8px;background:#fff;transform-origin:left"></span></div>`), 40, 90 + i * 100, 'left:40px;right:40px'); return el; });
  const gov = put(doc, $(`<div class="abs" style="left:40px;right:40px;display:flex;align-items:center;justify-content:space-between;font-size:38px;font-weight:600;color:var(--ink)">Reported to<span style="color:#8FB3FF;font-weight:800">US government ✓</span></div>`), 40, 400, 'left:40px;right:40px');
  const stamp = put(Sx, $(`<div class="abs" style="font-family:JMono;font-weight:700;font-size:48px;color:${C.red};border:6px solid ${C.red};border-radius:16px;padding:10px 26px;transform-origin:center">NOT PUBLISHED</div>`), 560, 1020);
  EP.draw.secret = (t) => {
    const a = SECT.secret.a + .2; popIn(ti, t, a, .55); wordsIn(ti, t, [a + .1]);
    popIn(doc, t, a + .25, .55, 60);
    const k = [wt('l06', 'algorithms') - .2, wt('l06', 'how'), wt('l06', 'found')];
    rows.forEach((r, i) => { popIn(r, t, k[i] - .2, .35, 14, .97); r.querySelector('.bar').style.transform = `scaleX(${eo(seg(t, k[i], k[i] + .35))})`; });
    popIn(gov, t, wt('l07', 'reported') - .05, .45, 20, .95);
    const x = seg(t, wt('l06', 'found', 1), wt('l06', 'found', 1) + .3); S(stamp, eo(x) * .95, 0, 0, lerp(1.6, 1, eo(x)), 0, -8);
  };
}

// ================= NSA =================
{
  const N = sec('nsa', true, C.gov);
  const day = put(N, $(`<div class="abs card" style="width:220px;height:220px;overflow:hidden"><div style="height:62px;background:${C.gov};color:#fff;font-family:JMono;font-weight:700;font-size:26px;display:flex;align-items:center;justify-content:center">DEC</div><div style="font-size:120px;font-weight:800;color:var(--ink);text-align:center;line-height:150px">2</div></div>`), 60, 240);
  const memo = put(N, $(`<div class="abs card" style="width:700px;height:220px"><div class="abs mono" style="left:34px;top:28px;font-size:18px;color:var(--sub)">nsa advisory · in short</div><div class="abs" style="left:34px;top:66px;right:34px;font-size:36px;font-weight:700;line-height:1.25;color:var(--ink)">National security systems: speed up the move to <span style="color:#B79BFF">post-quantum</span>, starting now.</div></div>`), 320, 240);
  const old = put(N, $(`<div class="abs card" style="width:450px;height:640px"><div class="abs mono tc" style="left:0;right:0;top:34px;font-size:18px;color:var(--sub)">today's encryption</div><div class="abs tc" style="left:0;right:0;bottom:40px;font-size:34px;font-weight:700;color:#ff8a8d">weakness found</div></div>`), 60, 540);
  const oldL = put(old, padlock(260, { id: 'o' }), 95, 140);
  const pq = put(N, $(`<div class="abs card" style="width:450px;height:640px;border-color:#7C4DFF66"><div class="abs mono tc" style="left:0;right:0;top:34px;font-size:18px;color:#B79BFF">post-quantum</div><div class="abs tc" style="left:30px;right:30px;bottom:40px;font-size:30px;font-weight:700;line-height:1.25;color:var(--ink)">built for quantum computers<br><span style="color:#4ADE80">not affected ✓</span></div></div>`), 570, 540);
  put(pq, padlock(260, { id: 'q', top: '#C9B6FF', bot: '#7C4DFF', shackle: '#B9BCC4', shield: true, noCrack: true }), 95, 140);
  EP.draw.nsa = (t) => {
    const a = SECT.nsa.a + .2; popIn(day, t, a, .55, 50, .8); popIn(memo, t, wt('l08', 'nsa') - .1, .55, 40);
    popIn(old, t, wt('l08', 'post-quantum') - .4, .5, 60, .95); oldL._crack(eo(seg(t, wt('l08', 'post-quantum') - .2, wt('l08', 'post-quantum') + .4)));
    popIn(pq, t, wt('l08', 'post-quantum') - .1, .55, 60, .95);
    const on = t > wt('l09', 'newer') - .1; pq.style.boxShadow = on ? '0 0 80px -10px #7C4DFF88, var(--shadow)' : 'var(--shadow)';
    old.style.opacity = (parseFloat(old.style.opacity) * (on ? .55 : 1)).toFixed(3);
  };
}

// ================= FIX (timeline) =================
{
  const X = sec('fix', false, C.ok);
  const ti = headline(X, `${W('Moving')} <i class="acc">${W('sooner')}</i>`, 250, 112, 'left', 70);
  const card = put(X, $(`<div class="abs card" style="width:960px;height:640px"></div>`), 60, 470);
  const X0 = 300, X1 = 900, yr = (y) => X0 + (y - 2026) / 4.2 * (X1 - X0);   // 2026 → 2030.2 across the lane
  const LABS = [['Anthropic', C.lab], ['OpenAI', C.oai]];
  const lanes = LABS.map(([n, c], i) => { const y = 120 + i * 170;
    put(card, $(`<div class="abs hl" style="font-size:50px;color:${c}">${n}</div>`), 40, y - 34);
    put(card, $(`<div class="abs" style="left:${X0}px;width:${X1 - X0}px;top:${y}px;height:8px;border-radius:4px;background:#0000000f"></div>`), X0, y);
    const dot = put(card, $(`<div class="abs" style="width:44px;height:44px;border-radius:50%;background:${c};border:7px solid #fff;box-shadow:0 4px 14px #0003;box-sizing:border-box"></div>`), 0, y - 18);
    const trail = put(card, $(`<div class="abs" style="top:${y}px;height:8px;border-radius:4px;background:${c}55"></div>`), 0, y);
    return { dot, trail, y }; });
  ['2026', '2027', '2028', '2029', '2030'].forEach((t, i) => put(card, $(`<div class="abs mono tc" style="width:100px;font-size:20px;color:var(--sub)">${t}</div>`), yr(2026 + i) - 50, 420));
  const ghost = put(card, $(`<div class="abs" style="text-align:center;width:300px"><div class="mono" style="font-size:18px;color:var(--sub)">before</div><div style="font-size:30px;font-weight:700;color:var(--sub);text-decoration:line-through">several years out</div></div>`), yr(2029.4) - 150, 20);
  const target = put(card, $(`<div class="abs" style="text-align:center;width:420px"><div class="hl" style="font-size:80px;color:${C.ok}">H1 2027</div><div class="mono" style="font-size:18px;color:var(--sub)">first half · critical systems earlier</div></div>`), yr(2026.5) - 210, 470);
  EP.draw.fix = (t) => {
    const a = SECT.fix.a + .2; popIn(ti, t, a, .55); wordsIn(ti, t, [a + .05, wt('l10', 'moving')]);
    popIn(card, t, a + .2, .55, 60); popIn(ghost, t, wt('l10', 'labs'), .4, 20);
    const mv = eio(seg(t, wt('l10', 'first') - .1, wt('l10', 'first') + .9));
    lanes.forEach((l, i) => { const x = yr(lerp(2029.6, 2027.2, clamp(mv * 1.05 - i * .05))); l.dot.style.left = (x - 22) + 'px';
      l.trail.style.left = Math.min(x, yr(2029.6)) + 'px'; l.trail.style.width = Math.max(0, yr(2029.6) - x) + 'px';
      popIn(l.dot, t, wt('l10', 'labs') - .1 + i * .12, .4, 0, .4); });
    popIn(target, t, wt('l10', 'half') - .1, .5, 30, .85);
  };
}

// ================= THREAT =================
{
  const T = sec('threat');
  const ti = headline(T, `${W('Is your bank')} <i>${W('broken?')}</i>`, 250, 96);
  const phone = put(T, $(`<div class="abs" style="width:400px;height:640px;border-radius:60px;background:#111;padding:16px;box-sizing:border-box;box-shadow:0 40px 80px -20px #0005">
    <div style="width:100%;height:100%;border-radius:46px;background:#fff;position:relative;overflow:hidden">
      <div class="abs" style="left:50%;top:14px;width:110px;height:30px;border-radius:15px;background:#111;transform:translateX(-50%)"></div>
      <div class="abs mono" style="left:30px;top:80px;font-size:16px;color:#888">your account</div>
      <div class="abs" style="left:30px;top:108px;font-size:52px;font-weight:800;color:#111">$2,480.00</div>
      <div class="abs" style="left:30px;right:30px;top:200px;height:12px;border-radius:6px;background:#eee"></div><div class="abs" style="left:30px;width:200px;top:228px;height:12px;border-radius:6px;background:#eee"></div>
      <div class="abs ok" style="left:30px;right:30px;top:300px;border-radius:24px;background:#ecfdf3;padding:22px;box-sizing:border-box"><div style="font-size:26px;font-weight:800;color:${C.ok}">✓ No immediate threat</div><div class="mono" style="font-size:14px;color:#3f7a55;margin-top:8px">labs + US agencies, Dec 2026</div></div>
    </div></div>`), 340, 440);
  const clock = put(T, $(`<svg class="abs" width="300" height="300" viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" fill="none" stroke="#0000000f" stroke-width="10"/><circle class="ring" cx="60" cy="60" r="50" fill="none" stroke="${C.red}" stroke-width="10" stroke-linecap="round" transform="rotate(-90 60 60)"/><text x="60" y="58" text-anchor="middle" font-family="JMono" font-weight="700" font-size="13" fill="#111">TODAY'S</text><text x="60" y="74" text-anchor="middle" font-family="JMono" font-weight="700" font-size="13" fill="#111">CRYPTO</text></svg>`), 390, 1110);
  const ring = clock.querySelector('.ring'); const RL = 2 * Math.PI * 50; ring.style.strokeDasharray = RL;
  EP.draw.threat = (t) => {
    const a = SECT.threat.a + .2; popIn(ti, t, a, .5); wordsIn(ti, t, [wt('l11', 'is'), wt('l11', 'your'), wt('l11', 'bank'), wt('l11', 'account')]);
    popIn(phone, t, a + .2, .55, 80, .95); popIn(phone.querySelector('.ok'), t, wt('l11', 'no') - .1, .45, 20, .9);
    const c0 = lt('l12'); const x = seg(t, c0 - .2, c0 + .3); S(clock, eo(x), 0, (1 - eo(x)) * 30, lerp(.8, 1, back(x)));
    phone.style.transform += ` translateY(${-60 * eio(seg(t, c0 - .3, c0 + .4))}px) scale(${lerp(1, .78, eio(seg(t, c0 - .3, c0 + .4)))})`;
    ring.style.strokeDashoffset = RL * lerp(.15, .72, eio(seg(t, wt('l12', 'shorter') - .4, wt('l12', 'shorter') + .5)));
    clock.style.transform += ` translateY(${-110 * eio(seg(t, c0 - .3, c0 + .4))}px)`;
  };
}

// ================= END =================
{
  const E = sec('end', false, '#5b4dff');
  const eM = ['chat', 'copilot', 'agent', 'orch'].map((k, i) => put(E, mascot(k, 150), 120 + i * 210, 520));
  const eT = headline(E, `${W('Follow for')} <i class="acc">${W('more')}</i>`, 300, 112);
  const eS = headline(E, `<i>${W('one AI story a day, explained')}</i>`, 440, 52);
  const eF = put(E, $(`<div class="abs" style="left:50%;font-size:44px;font-weight:800;padding:26px 60px;border-radius:60px;white-space:nowrap"></div>`), 0, 820, 'left:50%');
  EP.draw.end = (t) => {
    const a = SECT.end.a + .2;
    wordsIn(eT, t, [wt('l13', 'follow'), wt('l13', 'for'), wt('l13', 'more')]); wordsIn(eS, t, [a + .9, a + 1, a + 1.1, a + 1.2, a + 1.3]);
    eM.forEach((m, i) => { popIn(m, t, a + .15 + i * .1, .5, 80, .6); if (!m._m.hop.length) m._m.hop = [wt('l13', 'more') + i * .08, TL.dur - 1.1 + i * .08]; });
    const click = TL.dur - 1.3, on = t > click;
    eF.textContent = on ? 'Following ✓' : '+ Follow';
    eF.style.background = on ? 'transparent' : '#111'; eF.style.color = on ? 'var(--ink)' : '#fff'; eF.style.border = on ? '3px solid var(--sub)' : '3px solid transparent';
    const x = seg(t, wt('l13', 'follow'), wt('l13', 'follow') + .5); eF.style.opacity = eo(seg(t, wt('l13', 'follow'), wt('l13', 'follow') + .25));
    eF.style.transform = `translate(-50%,0) scale(${(lerp(.8, 1, back(x)) * (on && t < click + .14 ? .94 : 1)).toFixed(3)})`;
    cursorPath(t, [[click - .9, 900, 1600], [click - .05, 600, 860]], click);
  };
}

EP.events = () => {
  const E = [], add = (t, type, g = 0) => E.push({ t: +t.toFixed(3), type, g });
  add(wt('l01', 'two') - .1, 'pop'); add(wt('l01', 'rival'), 'pop'); add(wt('l01', 'same'), 'pop', -3);
  add(lt('l02') - .1, 'pop', -2); add(wt('l02', 'cracks'), 'snap');
  ['found', 'secret', 'nsa', 'fix', 'threat', 'end'].forEach(s => add(SECT[s].a + .05, 'swipe', -3));
  add(wt('l04', 'anthropic'), 'type', -4); add(wt('l04', 'openai'), 'type', -4);
  add(wt('l05', 'math'), 'select', -2);
  [wt('l06', 'algorithms'), wt('l06', 'how'), wt('l06', 'found')].forEach(x => add(x, 'pop', -5));
  add(wt('l06', 'found', 1), 'drop', -1); add(wt('l07', 'reported'), 'check', -3);
  add(wt('l08', 'nsa') - .1, 'open', -3); add(wt('l08', 'post-quantum') - .1, 'pop', -3);
  add(wt('l10', 'first'), 'swipe', -5); add(wt('l10', 'half') - .1, 'check', -3);
  add(wt('l11', 'no') - .1, 'check', -2);
  add(wt('l13', 'follow'), 'pop'); add(TL.dur - 1.3, 'click'); add(TL.dur - 1.25, 'check', -3);
  return E;
};
