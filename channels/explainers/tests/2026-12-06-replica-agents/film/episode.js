// Episode: "Four AI agents that look the same" — a faithful remake of reference reel DeR9G-JNf-8 (pipeline test).
// Narration rewritten in our words; product names in text only; mascots are our own characters.
const GRAD = 'linear-gradient(90deg,#ff6a5c,#f5a524,#2fbf71,#3d7bff,#a35cff)';
const C = { dots: '#D6337A', muse: '#3B6CF6', grok: '#FF7A1A', maus: '#2F6BFF' };
window.EP = {
  pal: {
    hook: { bg: '#ECEAE6' }, dots: { bg: '#ECEAE6' }, muse: { bg: '#E6E9F8' }, grok: { bg: '#0B0B10', dark: 1, glow: '#5b6bff' },
    maus: { bg: '#F2F3F7', blobs: 1 }, recap: { bg: '#ECEAE6' }, table: { bg: '#ECEAE6' }, end: { bg: '#F2F3F7', blobs: .9 } },
  pills: { secs: ['dots', 'muse', 'grok', 'maus'], until: 'recap' },
  keyColor(w, sec) {
    const b = w.toLowerCase().replace(/[^a-z-]/g, '');
    if (/^(dots|chatgpt|ongoing)/.test(b)) return GRAD;
    if (/^muse/.test(b) || (sec === 'muse' && /^(personal|bookings|shopping|forms|reminders|long-term)/.test(b))) return C.muse;
    if (/^personal/.test(b)) return C.muse;
    if (/^grok/.test(b)) return sec === 'grok' ? '#ffffff' : '#111114';
    if (b === 'research') return '#3D7BFF'; if (b === 'sales') return '#FF7A1A'; if (b === 'marketing') return '#9B6BFF'; if (b === 'operations') return '#22C55E';
    if (/^(mausbot|open-source|open|computer|phone)/.test(b)) return C.maus;
    if (/^risky/.test(b)) return '#E5484D';
    return null;
  },
  draw: {},
};
initSections(['hook', 'dots', 'muse', 'grok', 'maus', 'recap', 'table', 'end']);
initCaps(); initPills(['Dots', 'Muse', 'Grok Bot', 'MausBot']);

const PROD = [
  { k: 'dots', name: 'Dots', maker: 'openai', m: 'chat', col: ['#FFB3D1', '#E64B8B', '#8E1450'], card: 'linear-gradient(170deg,#2a0a1e,#5b1540 70%,#7a1d55)', ink: '#fff', nameStyle: `background:${GRAD};-webkit-background-clip:text;color:transparent` },
  { k: 'muse', name: 'Muse', maker: 'meta', m: 'copilot', col: ['#FFF6E8', '#F1DEC0', '#C8A77C'], card: 'linear-gradient(170deg,#ffffff,#f1efec)', ink: '#111' },
  { k: 'grok', name: 'Grok Bot', maker: 'xai', m: 'agent', col: ['#BFD4FF', '#3D7BFF', '#1636A8'], card: 'linear-gradient(170deg,#050507,#16161c)', ink: '#fff' },
  { k: 'maus', name: 'Maus<span style="color:#2F6BFF">Bot</span>', maker: 'open source', m: 'orch', col: ['#CFE0FF', '#5B8CFF', '#2346C8'], card: 'linear-gradient(170deg,#dfe9ff,#f6e6ff 55%,#ffe7d6)', ink: '#111' },
];

// ================= HOOK =================
{
  const H = sec('hook');
  const h1 = headline(H, `${W('They look')} <i>${W('the same.')}</i>`, 250);
  const h2 = headline(H, W("They're not."), 250);
  const h3 = headline(H, W('Four very different'), 380, 58); h3.querySelectorAll('.w').forEach(w => w.style.color = 'var(--sub)');
  const h4 = headline(H, `<i>${W('jobs.')}</i>`, 448, 104);
  const cards = PROD.map((p, i) => {
    const c = $(`<div class="abs card" style="width:228px;height:600px;overflow:hidden"></div>`);
    const bgA = $(`<div class="abs" style="inset:0;background:${p.card}"></div>`), bgB = $(`<div class="abs" style="inset:0;background:var(--card)"></div>`);
    c.appendChild(bgA); c.appendChild(bgB);
    const m = mascot(p.m, 176, { shadow: false, colors: p.col }); put(c, m, 26, 92);
    const nm = put(c, $(`<div class="abs hl tc" style="left:0;right:0;font-size:${i === 3 ? 44 : 50}px;color:${p.ink}"><span style="${p.nameStyle || ''}">${p.name}</span></div>`), 0, 430, 'left:0;right:0');
    const lab = put(c, $(`<div class="abs mono tc" style="left:0;right:0;font-size:16px;color:${p.ink};opacity:.55">${p.maker}</div>`), 0, 500, 'left:0;right:0');
    const job = put(c, $(`<div class="abs mono" style="font-size:16px;color:var(--sub)">job 0${i + 1}</div>`), 20, 20);
    const q = put(c, $(`<div class="abs" style="font-size:30px;color:var(--sub);font-weight:600">?</div>`), 192, 12);
    const bars = put(c, $(`<div class="abs" style="left:34px;right:34px"><div style="height:12px;border-radius:6px;background:#0000000f;margin-bottom:12px"></div><div style="height:12px;width:70%;margin:auto;border-radius:6px;background:#0000000f"></div></div>`), 34, 268, 'left:34px;right:34px');
    put(H, c, 54 + i * 248, 560); return { c, bgA, bgB, m, nm, lab, job, q, bars, p };
  });
  EP.draw.hook = (t) => {
    const l = LINES.l01.words, ct = [l[0].t0, l[1].t0, l[2].t0, l[5].t0], tNot = lt('l02');
    wordsIn(h1, t, [wt('l01', 'look'), wt('l01', 'look') + .08, wt('l01', 'identical'), wt('l01', 'identical') + .1]);
    const o1 = seg(t, tNot - .2, tNot + .1); if (o1 > 0) S(h1, 1 - o1, 0, -o1 * 20, 1, o1 * 10);
    wordsIn(h2, t, [wt('l02', 'but'), wt('l02', "they're")]);
    wordsIn(h3, t, [wt('l02', 'four'), wt('l02', 'very'), wt('l02', 'different')]);
    wordsIn(h4, t, [wt('l02', 'jobs')]);
    const mo = eio(seg(t, tNot - .05, tNot + .55));
    cards.forEach((o, i) => {
      const x = seg(t, ct[i] - .1, ct[i] + .55), sway = Math.sin(t * 1.3 + i) * 5 * (1 - mo);
      o.c.style.height = lerp(600, 330, mo) + 'px';
      S(o.c, eo(seg(t, ct[i] - .1, ct[i] + .25)), 0, (1 - eo(x)) * 260 + lerp(0, 200, mo) + sway, lerp(.9, 1, back(x)) * lerp(1, .94, mo), 0, (1 - eo(x)) * (i - 1.5) * 4);
      o.bgB.style.opacity = mo; o.bgA.style.opacity = 1 - mo;
      o.m.style.top = lerp(92, 56, mo) + 'px'; o.m.style.transform = `scale(${lerp(1, .72, mo)})`;
      o.nm.style.top = lerp(430, 200, mo) + 'px'; o.nm.style.fontSize = lerp(i === 3 ? 44 : 50, i === 3 ? 36 : 40, mo) + 'px';
      if (mo > .5 && i !== 0) o.nm.style.color = 'var(--ink)';
      o.lab.style.opacity = (1 - mo) * .55; o.job.style.opacity = mo; o.q.style.opacity = mo;
      o.bars.style.opacity = eo(seg(t, wt('l02', 'jobs') + i * .08, wt('l02', 'jobs') + .4 + i * .08));
      if (!o.m._m.hop.length) o.m._m.hop = [ct[i] + .25, tNot + .05 + i * .06];
      o.m._m.look = Math.sin(t * .8 + i * 1.7) > .6 ? 1 : (Math.sin(t * .8 + i * 1.7) < -.6 ? -1 : 0);
    });
  };
}

// shared subject header: maker label, big name, tagline, mascot top-right
function subject(s, p, tag, tagY = 386) {
  const mk = put(s, $(`<div class="abs mono" style="font-size:20px;color:var(--sub)">${p.maker}</div>`), 74, 222);
  const ti = headline(s, `<span style="${p.nameStyle || ''}">${p.name}</span>`, 246, 132, 'left', 70);
  const tg = headline(s, tag, tagY, 60, 'left', 74);
  const m = put(s, mascot(p.m, 150, { shadow: false, colors: p.col }), 868, 250);
  return { mk, ti, tg, m };
}
function subjectIn(h, t, a) { popIn(h.mk, t, a, .5, 20); popIn(h.ti, t, a + .05, .55); popIn(h.m, t, a + .12, .6, 40, .7); if (!h.m._m.hop.length) h.m._m.hop = [a + .5]; }
const ICON = {
  slack: `<svg width="34" height="34" viewBox="0 0 34 34"><g fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"><path d="M12 4v26M22 4v26M4 12h26M4 22h26"/></g></svg>`,
  github: `<svg width="34" height="34" viewBox="0 0 34 34"><circle cx="17" cy="17" r="13" fill="none" stroke="currentColor" stroke-width="3.5"/><path d="M11 15l6 6 6-6" fill="none" stroke="currentColor" stroke-width="3.5"/></svg>`,
  mail: `<svg width="34" height="34" viewBox="0 0 40 40"><rect x="3" y="8" width="34" height="25" rx="5" fill="none" stroke="currentColor" stroke-width="3.5"/><path d="M4 10l16 12 16-12" fill="none" stroke="currentColor" stroke-width="3.5"/></svg>`,
};

// ================= DOTS =================
{
  const p = PROD[0], D = sec('dots', false, C.dots);
  const h = subject(D, p, `${W('An')} <i>${W('always-on')}</i> ${W('worker')}`);
  const chip = put(D, $(`<div class="chip card" style="font-size:26px;padding:12px 22px;border-radius:22px;color:var(--ink)"><span class="dot" style="background:#111"></span>inside ChatGPT</div>`), 74, 474);
  const goal = put(D, $(`<div class="abs card" style="width:960px;height:170px"><div class="abs mono" style="left:40px;top:26px;font-size:18px;color:var(--sub)">ongoing goal</div><div class="abs mono" style="right:40px;top:22px;font-size:16px;color:#fff;background:#111;padding:6px 14px;border-radius:20px">● repeats</div><div class="abs tx" style="left:110px;top:70px;font-size:42px;font-weight:600;color:var(--ink)"></div></div>`), 60, 560);
  const gm = put(goal, mascot(p.m, 64, { shadow: false, colors: p.col }), 30, 66);
  const apps = [['Slack', ICON.slack], ['GitHub', ICON.github], ['Gmail', ICON.mail]].map(([n, ic], i) =>
    put(D, $(`<div class="chip card" style="color:var(--ink);padding:18px 28px">${ic}<span>${n}</span><span class="dot" style="margin:0 0 0 4px"></span></div>`), 60 + i * 322, 760));
  const feed = put(D, $(`<div class="abs card" style="width:960px;height:400px;overflow:hidden"><div class="abs mono" style="left:40px;top:28px;font-size:18px;color:var(--sub)">working in the background</div><div class="abs mono" style="right:40px;top:22px;font-size:20px;color:#fff;background:#111;padding:8px 16px;border-radius:20px"><b class="n">0</b> tasks done</div></div>`), 60, 900);
  const ROWS = [['09:02', 'Drafted the release notes'], ['11:40', 'Closed 3 GitHub issues'], ['14:15', 'Sent a status update'], ['16:30', 'Moved the demo to Friday']];
  const rows = ROWS.map(([tm, tx], i) => put(feed, $(`<div class="abs" style="left:40px;right:40px;display:flex;align-items:center;gap:22px;font-size:34px;font-weight:600;color:var(--ink)"><span class="mono" style="font-size:20px;color:var(--sub);width:80px">${tm}</span><span style="width:34px;height:34px;border-radius:50%;background:#22c55e;color:#fff;font-size:22px;display:flex;align-items:center;justify-content:center">✓</span>${tx}</div>`), 40, 84 + i * 76, 'left:40px;right:40px'));
  EP.draw.dots = (t) => {
    const a = SECT.dots.a + .2; subjectIn(h, t, a);
    wordsIn(h.tg, t, [wt('l03', 'worker') - .3, wt('l03', 'never'), wt('l03', 'worker')]);
    popIn(chip, t, wt('l03', 'chatgpt') - .1, .45, 20, .85);
    popIn(goal, t, wt('l04', 'set') - .2, .5, 60);
    typed(goal.querySelector('.tx'), 'Keep my launch on track', t, wt('l04', 'set'), wt('l04', 'goal', 1));
    apps.forEach((c, i) => popIn(c, t, [wt('l04', 'plug'), wt('l04', 'your'), wt('l04', 'apps')][i] - .05, .45, 40, .8));
    const kb = wt('l04', 'keeps') - .15; popIn(feed, t, kb, .55, 80);
    rows.forEach((r, i) => popIn(r, t, kb + .25 + i * .22, .35, 16, .97));
    counter(feed.querySelector('.n'), t, kb + .2, le('l04') + .4, 0, 12);
    if (!gm._m.hop.length) gm._m.hop = [wt('l04', 'goal', 1), wt('l04', 'background')];
  };
}

// ================= MUSE =================
{
  const p = PROD[1], M = sec('muse', false, C.muse);
  const h = subject(M, p, `${W('Built for')} <i class="acc">${W('everyday')}</i> ${W('tasks')}`);
  const big = put(M, $(`<div class="abs" style="width:420px;height:420px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#fff,#e9ecfb 60%,#d9def7);box-shadow:0 30px 80px -20px #3b6cf655"></div>`), 330, 640);
  const bigM = put(big, mascot(p.m, 300, { shadow: false, colors: p.col }), 60, 50);
  const card = put(M, $(`<div class="abs card" style="width:960px;height:520px;overflow:hidden"><div class="abs" style="left:36px;bottom:28px;display:flex;align-items:center;gap:12px;font-size:26px;font-weight:700;color:var(--ink);background:#fff;border-radius:30px;padding:10px 22px 10px 10px;box-shadow:0 6px 20px #0001"><span class="mi"></span>Muse <span style="color:${C.muse};font-weight:600">· working on it</span> <span class="dd" style="color:${C.muse}">•••</span></div></div>`), 60, 540);
  put(card.querySelector('.mi'), mascot(p.m, 44, { shadow: false, colors: p.col }), 0, 0, 'position:relative;display:inline-block');
  const ST = [
    `<div class="bubble" style="right:40px;top:44px;background:${C.muse};color:#fff;border-bottom-right-radius:10px">Book a table for 4, Friday 8pm</div>
     <div class="abs card" style="left:40px;top:180px;width:560px;padding:28px 34px;box-sizing:border-box;border-radius:28px"><div style="font-size:40px;font-weight:700;color:var(--ink)">Booked</div><div style="font-size:28px;color:var(--sub);margin-top:6px">Lupa · Fri 8:00 PM · 4 people</div></div>`,
    `<div class="abs card" style="left:40px;top:60px;right:40px;padding:30px;box-sizing:border-box;border-radius:28px;display:flex;gap:30px;align-items:center"><div style="width:150px;height:110px;border-radius:20px;background:linear-gradient(135deg,#dbe5ff,#b9c9ff);display:flex;align-items:center;justify-content:center;font-size:60px">👟</div><div><div style="font-size:40px;font-weight:700;color:var(--ink)">Running shoes</div><div style="font-size:28px;color:var(--sub);margin-top:6px">Size 9 · $89 · ordered</div></div></div>`,
    `<div class="abs card" style="left:40px;top:60px;right:40px;padding:30px;box-sizing:border-box;border-radius:28px;display:flex;gap:30px;align-items:center"><div style="width:120px;height:120px;border-radius:26px;background:${C.muse};color:#fff;font-size:70px;font-weight:800;display:flex;align-items:center;justify-content:center">18</div><div><div style="font-size:40px;font-weight:700;color:var(--ink)">Renew passport</div><div style="font-size:28px;color:${C.muse};margin-top:6px">form filled · tomorrow 9:00</div></div></div>`,
    `<div class="abs card" style="left:40px;top:40px;right:40px;padding:30px 34px;box-sizing:border-box;border-radius:28px">
       <div style="display:flex;justify-content:space-between;font-size:34px;font-weight:700;color:var(--ink)">Half marathon<span class="mono" style="font-size:20px;color:var(--sub)">week 3 of 12</span></div>
       <div style="height:14px;border-radius:7px;background:#0000000d;margin:14px 0 34px"><div class="pb1" style="height:100%;width:25%;border-radius:7px;background:${C.muse}"></div></div>
       <div style="display:flex;justify-content:space-between;font-size:34px;font-weight:700;color:var(--ink)">Save $5,000<span class="mono pct" style="font-size:20px;color:var(--sub)">0%</span></div>
       <div style="height:14px;border-radius:7px;background:#0000000d;margin-top:14px"><div class="pb2" style="height:100%;width:0;border-radius:7px;background:${C.muse}"></div></div></div>`,
  ].map(h => { const d = $(`<div class="abs" style="inset:0 0 100px 0">${h}</div>`); card.appendChild(d); return d; });
  const CH = ['Bookings', 'Shopping', 'Forms', 'Reminders', 'Long-term goals'];
  const chips = put(M, $(`<div class="abs" style="left:60px;right:60px;display:flex;flex-wrap:wrap;justify-content:center;gap:14px">${CH.map(c => `<div class="cp" style="font-size:28px;font-weight:600;padding:14px 26px;border-radius:30px">${c}</div>`).join('')}</div>`), 60, 1100, 'left:60px;right:60px');
  EP.draw.muse = (t) => {
    const a = SECT.muse.a + .2; subjectIn(h, t, a);
    wordsIn(h.tg, t, [wt('l06', 'handles'), wt('l06', 'handles') + .1, wt('l06', 'everyday'), wt('l06', 'errands')]);
    popIn(big, t, wt('l05', 'personal') - .3, .55, 60, .7); fadeOut(big, t, lt('l06') - .1, .35);
    if (!bigM._m.hop.length) bigM._m.hop = [wt('l05', 'personal')];
    const k = [wt('l06', 'bookings'), wt('l06', 'shopping'), wt('l06', 'forms'), wt('l06', 'reminders'), wt('l06', 'long-term')];
    popIn(card, t, lt('l06') + .05, .55, 80);
    const stOf = (tt) => tt < k[1] - .1 ? 0 : tt < k[2] - .1 ? 1 : tt < k[3] - .1 ? 2 : tt < k[4] - .1 ? (tt < k[3] + .5 ? 2 : 2) : 3;
    const cur = stOf(t);
    ST.forEach((s, i) => { const on = i === cur; const st = i === 0 ? lt('l06') : k[[0, 1, 2, 4][i]] - .1; const x = seg(t, st, st + .35); S(s, on ? eo(x) : 0, 0, (1 - eo(x)) * 30, lerp(.97, 1, eo(x)), (1 - x) * 6); });
    // the reminder beat: the passport card's line flips to a reminder
    ST[2].querySelector('div div div:last-child').textContent = t > k[3] - .1 ? 'reminder · tomorrow 9:00' : 'form filled · tomorrow 9:00';
    const pg = eo(seg(t, k[4], k[4] + 1.2)); ST[3].querySelector('.pb2').style.width = (62 * pg) + '%'; ST[3].querySelector('.pct').textContent = Math.round(62 * pg) + '%';
    ST[3].querySelector('.pb1').style.width = (25 * eo(seg(t, k[4] - .2, k[4] + .8))) + '%';
    card.querySelector('.dd').style.opacity = .4 + .6 * Math.abs(Math.sin(t * 4));
    popIn(chips, t, k[0] - .3, .45, 30, .95);
    chips.querySelectorAll('.cp').forEach((c, i) => { const on = t >= k[i] - .05; c.style.background = on ? C.muse : '#ffffff'; c.style.color = on ? '#fff' : '#8a8a99'; });
  };
}

// ================= GROK BOT =================
{
  const p = PROD[2], G = sec('grok', true, C.grok);
  const h = subject(G, p, `${W('A team of')} <i>${W('AI coworkers')}</i>`);
  const hire = put(G, $(`<div class="abs card" style="width:960px;height:300px"><div class="abs" style="left:0;right:0;top:56px;text-align:center;font-size:44px;font-weight:700;color:var(--ink)">We recently hired <b class="n" style="font-size:80px;color:${C.grok};vertical-align:-10px">0</b> new teammates</div><div class="abs av" style="left:0;right:0;top:180px;display:flex;justify-content:center;gap:24px"></div></div>`), 60, 580);
  const AC = [['#BFD4FF', '#3D7BFF', '#1636A8'], ['#FFD9B8', '#FF7A1A', '#B44A00'], ['#E2D6FF', '#8B5CF6', '#4C1D95'], ['#C9F7DD', '#22C55E', '#0E7A45']];
  const av = AC.map(c => put(hire.querySelector('.av'), mascot('agent', 86, { shadow: false, colors: c }), 0, 0, 'position:relative'));
  const tree = headline(G, `${W('Different bots,')} <i>${W('different roles')}</i>`, 560, 84);
  const svg = put(G, $(`<svg class="abs" width="1080" height="1920" style="left:0;top:0;overflow:visible"></svg>`), 0, 0);
  const you = put(G, mascot('you', 110, { shadow: false }), 485, 760);
  const youL = put(G, $(`<div class="abs mono tc" style="width:200px;font-size:18px;color:var(--sub)">you</div>`), 440, 878);
  const ROLES = ['Research', 'Sales', 'Marketing', 'Operations'], RC = ['#3D7BFF', '#FF7A1A', '#9B6BFF', '#22C55E'], XS = [165, 415, 665, 915];
  const paths = XS.map((x, i) => { const pth = document.createElementNS('http://www.w3.org/2000/svg', 'path'); pth.setAttribute('d', `M540 915 C540 980 ${x} 960 ${x} 1030`); pth.setAttribute('fill', 'none'); pth.setAttribute('stroke', RC[i]); pth.setAttribute('stroke-width', 4); svg.appendChild(pth); pth._len = pth.getTotalLength(); return pth; });
  const bots = XS.map((x, i) => { const m = put(G, mascot('agent', 130, { shadow: false, colors: AC[i] }), x - 65, 1030);
    const lb = put(G, $(`<div class="abs tc" style="width:220px;font-size:30px;font-weight:700;color:var(--ink)">${ROLES[i]}<div class="mono" style="font-size:16px;color:#22c55e;margin-top:6px"><span class="dot" style="width:9px;height:9px"></span>working</div></div>`), x - 110, 1165); return { m, lb }; });
  const more = put(G, $(`<div class="chip" style="background:#ffffff14;color:#ddd;font-size:26px;padding:12px 26px;border-radius:30px">+ more</div>`), 470, 1270);
  EP.draw.grok = (t) => {
    const a = SECT.grok.a + .2; subjectIn(h, t, a);
    wordsIn(h.tg, t, [wt('l07', 'team'), wt('l07', 'of'), wt('l07', 'ai'), wt('l07', 'co-workers')]);
    popIn(hire, t, wt('l07', 'building') - .1, .55, 60);
    counter(hire.querySelector('.n'), t, wt('l07', 'team'), wt('l07', 'co-workers', 1), 0, 4);
    av.forEach((m, i) => { popIn(m, t, wt('l07', 'team') + i * .25, .4, 30, .5); if (!m._m.hop.length) m._m.hop = [wt('l07', 'team') + i * .25 + .3]; });
    const tr = lt('l08') - .1; fadeOut(hire, t, tr - .15, .35);
    popIn(tree, t, tr, .5, 30); wordsIn(tree, t, [tr, tr + .1, tr + .3, tr + .4]);
    popIn(you, t, tr + .2, .5, 30, .7); popIn(youL, t, tr + .35, .4, 10);
    const rk = [wt('l08', 'research'), wt('l08', 'sales'), wt('l08', 'marketing'), wt('l08', 'operations')];
    bots.forEach((b, i) => { const x = eo(seg(t, rk[i] - .2, rk[i] + .2)); paths[i].setAttribute('stroke-dasharray', x < 1 ? `${paths[i]._len} ${paths[i]._len}` : '10 12');
      paths[i].setAttribute('stroke-dashoffset', x < 1 ? paths[i]._len * (1 - x) : -(t * 50 % 22)); paths[i].style.opacity = x > 0 ? 1 : 0;
      popIn(b.m, t, rk[i] - .05, .5, 50, .5); popIn(b.lb, t, rk[i] + .1, .4, 20, .9); b.lb.querySelector('.dot').style.opacity = .4 + .6 * Math.abs(Math.sin(t * 4 + i));
      if (!b.m._m.hop.length) b.m._m.hop = [rk[i] + .35]; });
    popIn(more, t, wt('l08', 'more') - .05, .4, 20, .8);
    you._m.look = t > rk[0] ? Math.round(Math.sin(t * 1.6)) : 0;
  };
}

// ================= MAUSBOT =================
{
  const p = PROD[3], Mb = sec('maus', false, C.maus);
  const h = subject(Mb, p, `${W('The')} <i class="acc">${W('open-source')}</i> ${W('one')}`);
  h.mk.textContent = 'open source · apache 2.0';
  const win = put(Mb, $(`<div class="abs card" style="width:960px;height:640px;overflow:hidden">
    <div class="abs" style="left:28px;top:26px;display:flex;gap:10px">${['#ff6159', '#ffbd2e', '#28c941'].map(c => `<div style="width:18px;height:18px;border-radius:50%;background:${c}"></div>`).join('')}</div>
    <div class="abs" style="left:0;right:0;top:20px;text-align:center;font-size:22px;font-weight:600;color:var(--ink)">Your computer <span class="mono" style="font-size:16px;color:#16a34a">● running locally</span></div>
    <div class="abs" style="left:0;top:70px;bottom:0;width:250px;background:#f6f6f8;border-right:1.5px solid var(--cardline)"></div>
    <div class="abs side" style="left:24px;top:100px;width:210px"></div>
    <div class="abs mods" style="left:282px;right:28px;top:96px;display:flex;flex-wrap:wrap;gap:12px"></div>
    <div class="abs brw card" style="left:282px;right:28px;top:200px;height:250px;border-radius:22px;box-shadow:none"><div class="abs" style="left:20px;top:18px;right:20px;height:44px;border-radius:22px;background:#f1f1f4;font-size:22px;color:var(--sub);display:flex;align-items:center;padding-left:20px">your real browser · logged in</div>
      <div class="abs" style="left:20px;right:20px;top:80px"><div style="height:16px;border-radius:8px;background:#0000000d;margin-bottom:16px;width:80%"></div><div style="height:16px;border-radius:8px;background:#0000000d;margin-bottom:16px"></div><div class="prog" style="height:16px;border-radius:8px;background:${C.maus};width:0"></div></div></div>
    <div class="abs appsrow" style="left:282px;right:28px;top:480px;display:flex;gap:14px"></div></div>`), 60, 540);
  const side = win.querySelector('.side');
  const SB = [['Scout', ['#BFD4FF', '#3D7BFF', '#1636A8']], ['Pixel', ['#FFD9B8', '#FF7A1A', '#B44A00']], ['Forge', ['#C9F7DD', '#22C55E', '#0E7A45']]];
  const sbm = SB.map(([n, c], i) => { const r = put(side, $(`<div class="abs" style="left:0;right:0;display:flex;align-items:center;gap:14px;font-size:26px;font-weight:600;color:var(--ink)"><span class="mm"></span>${n}</div>`), 0, i * 76, 'left:0;right:0');
    put(r.querySelector('.mm'), mascot('agent', 52, { shadow: false, colors: c }), 0, 0, 'position:relative;display:inline-block'); return r; });
  const MODS = ['Claude', 'Codex', 'Gemini', 'Grok', 'Ollama'];
  const mods = MODS.map(m => { const c = $(`<div style="font-size:24px;font-weight:600;padding:10px 20px;border-radius:24px;border:2px solid var(--cardline);color:var(--ink)">${m}</div>`); win.querySelector('.mods').appendChild(c); return c; });
  const APPS = ['Files', 'Calendar', 'Terminal'];
  const appc = APPS.map(m => { const c = $(`<div style="font-size:24px;font-weight:600;padding:12px 22px;border-radius:18px;background:#f1f1f4;color:var(--ink)">${m}</div>`); win.querySelector('.appsrow').appendChild(c); return c; });
  const phone = put(Mb, $(`<div class="abs" style="width:330px;height:600px;border-radius:56px;background:#111;padding:14px;box-sizing:border-box;box-shadow:0 40px 80px -20px #0006">
    <div style="width:100%;height:100%;border-radius:44px;background:#fff;position:relative;overflow:hidden">
      <div class="abs" style="left:50%;top:14px;width:100px;height:28px;border-radius:14px;background:#111;transform:translateX(-50%)"></div>
      <div class="abs" style="left:22px;right:22px;top:120px;border-radius:26px;background:#eef7f0;padding:24px;box-sizing:border-box">
        <div class="mono" style="font-size:15px;color:#16a34a">approval needed</div>
        <div style="font-size:26px;font-weight:700;color:#111;margin:10px 0 6px">Publish the new version?</div>
        <div class="mono" style="font-size:16px;color:#777">npm publish · Pixel</div>
        <div style="display:flex;gap:10px;margin-top:20px"><div class="ap" style="flex:1;text-align:center;background:#16a34a;color:#fff;font-size:24px;font-weight:700;padding:12px 0;border-radius:20px">Allow</div><div class="dn" style="flex:1;text-align:center;background:#eee;color:#111;font-size:24px;font-weight:700;padding:12px 0;border-radius:20px">Deny</div></div>
      </div></div></div>`), 700, 900);
  EP.draw.maus = (t) => {
    const a = SECT.maus.a + .2; subjectIn(h, t, a);
    wordsIn(h.tg, t, [wt('l09', 'open-source') - .25, wt('l09', 'open-source'), wt('l09', 'option')]);
    popIn(win, t, lt('l10') - .25, .55, 80);
    sbm.forEach((r, i) => popIn(r, t, wt('l10', 'computer') + i * .12, .4, 16, .95));
    const mk = wt('l10', 'model'); mods.forEach((c, i) => { popIn(c, t, mk - .1 + i * .07, .35, 14, .9); const on = Math.floor(seg(t, mk + .4, wt('l10', 'like') + .6) * 5) === i;
      c.style.background = on ? C.maus : 'transparent'; c.style.color = on ? '#fff' : 'var(--ink)'; c.style.borderColor = on ? C.maus : 'var(--cardline)'; });
    const br = win.querySelector('.brw'); popIn(br, t, wt('l10', 'browser') - .2, .45, 30, .96);
    br.querySelector('.prog').style.width = (80 * eo(seg(t, wt('l10', 'browser'), le('l10')))) + '%';
    appc.forEach((c, i) => popIn(c, t, wt('l10', 'apps') - .05 + i * .1, .35, 14, .9));
    const ph = wt('l11', 'phone') - .25; const px = seg(t, ph, ph + .6); S(phone, eo(seg(t, ph, ph + .3)), (1 - eo(px)) * 420, 0, 1, 0, (1 - eo(px)) * 8);
    const click = wt('l11', 'risky') + .1, ap = phone.querySelector('.ap');
    ap.textContent = t > click ? 'Allowed ✓' : 'Allow'; ap.style.transform = `scale(${t > click && t < click + .14 ? .93 : 1})`;
    cursorPath(t, [[wt('l11', 'before') - .3, 1000, 1600], [click - .05, 700 + 14 + 22 + 24 + 60, 900 + 14 + 120 + 200]], click);
  };
}

// ================= RECAP =================
{
  const R = sec('recap');
  const rH = headline(R, `${W('So')} <i>${W('basically')}</i>`, 250);
  const ROW = [
    [PROD[0], 'linear-gradient(100deg,#2a0a1e,#5b1540)', `<span style="background:${GRAD};-webkit-background-clip:text;color:transparent">Ongoing work</span>`, '#fff'],
    [PROD[1], '#E4E7FB', `<span style="color:${C.muse}">Personal life tasks</span>`, '#111'],
    [PROD[2], '#0d0d12', 'AI teams', '#fff'],
    [PROD[3], '#ffffff', `<i style="color:${C.maus}">All three,</i> on your computer`, '#111'],
  ];
  const rows = ROW.map(([p, bg, tx, ink], i) => { const r = put(R, $(`<div class="abs card" style="width:960px;height:150px;background:${bg};overflow:hidden;${i === 3 ? `border:3px solid ${C.maus}` : ''}"><div class="abs mono" style="left:178px;top:26px;font-size:18px;color:${ink};opacity:.6">${p.name.replace(/<[^>]+>/g, '')}</div><div class="abs hl" style="left:176px;top:52px;font-size:64px;color:${ink}">${tx}</div></div>`), 60, 520 + i * 178);
    put(r, mascot(p.m, 120, { shadow: false, colors: p.col }), 32, 14); return r; });
  EP.draw.recap = (t) => {
    wordsIn(rH, t, [wt('l12', 'so'), wt('l12', 'in')]);
    const at = [wt('l12', 'dots'), lt('l13'), lt('l14'), wt('l15', 'mausbot')];
    rows.forEach((r, i) => { popIn(r, t, at[i] - .12, .5, 60, .94); r.querySelector('.abs.card ~ *'); });
    rows.forEach((r, i) => { const m = r.querySelector('.abs[style*="width:120px"]'); if (m && m._m && !m._m.hop.length) m._m.hop = [at[i] + .2]; });
  };
}

// ================= TABLE =================
{
  const T = sec('table', false, C.maus);
  const tH = headline(T, `${W('Very')} <i>${W('different')}</i><br>${W('where it counts')}`, 210, 96);
  const DATA = [['Pricing', ['ChatGPT Pro', 'from $100/mo'], ['Free tier', 'paid from $20'], ['SuperGrok', '$30/mo'], ['Free', 'use your AI plan']],
    ['Privacy', ['OpenAI cloud', 'per-Dot computer'], ["Meta's servers", 'trains by default'], ["xAI's servers", 'cloud only'], ['Your own disk', 'nothing leaves']],
    ['Strengths', ['4,000+ apps', 'inside ChatGPT'], ['Calls businesses', 'zero setup'], ['Bot teams', 'template market'], ['Any model', 'unlimited bots']],
    ['Limits', ['GPT only', 'not in UK/EU'], ['US & Canada', 'only'], ['Grok only', 'no free tier'], ['Fewer apps', '500+ connectors']]];
  const tb = put(T, $(`<div class="abs card" style="width:960px;height:800px;overflow:hidden"></div>`), 60, 470);
  const colX = [210, 395, 580, 765], colW = 180;
  put(tb, $(`<div class="abs" style="left:${colX[3] - 6}px;top:12px;width:${colW + 12}px;bottom:12px;border:3px solid ${C.maus}55;border-radius:26px;background:${C.maus}0d"></div>`), 0, 0, `left:${colX[3] - 6}px;top:12px`);
  PROD.forEach((p, i) => { put(tb, mascot(p.m, 70, { shadow: false, colors: p.col }), colX[i] + 55, 26);
    put(tb, $(`<div class="abs tc" style="width:${colW}px;font-size:24px;font-weight:700;color:${i === 3 ? C.maus : 'var(--ink)'}">${p.name.replace(/<[^>]+>/g, '')}</div>`), colX[i], 104); });
  const rows = DATA.map(([lab, ...cells], r) => { const row = put(tb, $(`<div class="abs" style="left:14px;right:14px;height:150px;border-radius:24px"></div>`), 14, 160 + r * 156, 'left:14px;right:14px');
    put(row, $(`<div class="abs hl" style="font-size:44px;color:inherit">${lab}</div>`), 24, 48);
    cells.forEach(([a, b], i) => put(row, $(`<div class="abs tc" style="width:${colW}px;top:40px"><div style="font-size:25px;font-weight:700;color:${i === 3 ? C.maus : 'inherit'}">${a}</div><div style="font-size:19px;opacity:.6;margin-top:4px">${b}</div></div>`), colX[i] - 14, 40));
    return row; });
  EP.draw.table = (t) => {
    wordsIn(tH, t, [SECT.table.a + .3, wt('l16', 'differ'), SECT.table.a + .5, SECT.table.a + .6, SECT.table.a + .7]);
    popIn(tb, t, SECT.table.a + .35, .55, 80);
    const k = [wt('l16', 'pricing'), wt('l16', 'privacy'), wt('l16', 'strengths'), wt('l16', 'limits')];
    rows.forEach((r, i) => { const on = t >= k[i] - .1 && (i === 3 || t < k[i + 1] - .1);
      r.style.background = on ? '#111114' : 'transparent'; r.style.color = on ? '#fff' : 'var(--ink)';
      r.style.opacity = t < k[0] - .1 ? .35 + .65 * eo(seg(t, SECT.table.a + .5, SECT.table.a + 1)) : 1; });
  };
}

// ================= END =================
{
  const E = sec('end', false, C.maus);
  const eM = PROD.map((p, i) => put(E, mascot(p.m, 150, { colors: p.col }), 120 + i * 210, 420));
  const eT = headline(E, `Maus<span style="color:${C.maus}">Bot</span>`, 640, 150);
  const eS = headline(E, `${W('Free &')} <i class="acc">${W('open source')}</i>`, 810, 64);
  const eF = put(E, $(`<div class="abs" style="left:50%;font-size:44px;font-weight:800;padding:26px 60px;border-radius:60px;white-space:nowrap"></div>`), 0, 1020, 'left:50%');
  EP.draw.end = (t) => {
    const a = SECT.end.a + .2;
    eM.forEach((m, i) => { popIn(m, t, a + i * .1, .5, 80, .6); if (!m._m.hop.length) m._m.hop = [wt('l17', 'free') + i * .08, wt('l17', 'follow') + i * .08, TL.dur - 1.2 + i * .08]; });
    popIn(eT, t, wt('l17', 'mausbot') - .1, .55, 40, .9);
    wordsIn(eS, t, [wt('l17', 'free'), wt('l17', 'and'), wt('l17', 'open'), wt('l17', 'source')]);
    const fa = wt('l17', 'follow') - .1, click = TL.dur - 1.3, on = t > click;
    eF.textContent = on ? 'Following ✓' : '+ Follow';
    eF.style.background = on ? 'transparent' : '#111'; eF.style.color = on ? 'var(--ink)' : '#fff'; eF.style.border = on ? '3px solid var(--sub)' : '3px solid transparent';
    const x = seg(t, fa, fa + .5); eF.style.opacity = eo(seg(t, fa, fa + .25));
    eF.style.transform = `translate(-50%,0) scale(${(lerp(.8, 1, back(x)) * (on && t < click + .14 ? .94 : 1)).toFixed(3)})`;
    cursorPath(t, [[click - .9, 900, 1600], [click - .05, 600, 1060]], click);
  };
}

// ================= sound cues =================
EP.events = () => {
  const E = [], add = (t, type, g = 0) => E.push({ t: +t.toFixed(3), type, g });
  const l = LINES.l01.words; [0, 1, 2, 5].forEach(i => add(l[i].t0 - .05, 'pop'));
  add(lt('l02') - .05, 'swipe');
  ['dots', 'muse', 'grok', 'maus', 'recap', 'table', 'end'].forEach(s => add(SECT[s].a + .05, 'swipe', -3));
  for (let x = wt('l04', 'set'); x < wt('l04', 'goal', 1); x += .1) add(x, 'type', -6);
  [wt('l04', 'plug'), wt('l04', 'your'), wt('l04', 'apps')].forEach(x => add(x - .05, 'pop', -5));
  [0, 1, 2, 3].forEach(i => add(wt('l04', 'keeps') + .1 + i * .22, 'check', -6));
  add(wt('l05', 'personal') - .3, 'pop', -2);
  ['bookings', 'shopping', 'forms', 'reminders', 'long-term'].forEach(w => add(wt('l06', w) - .05, 'pop', -5));
  [0, 1, 2, 3].forEach(i => add(wt('l07', 'team') + i * .25, 'pop', -5));
  ['research', 'sales', 'marketing', 'operations'].forEach(w => add(wt('l08', w) - .05, 'pop', -4));
  add(lt('l10') - .25, 'open', -3); add(wt('l10', 'model') - .1, 'pop', -5); add(wt('l10', 'browser') - .2, 'pop', -5);
  add(wt('l11', 'phone') - .25, 'swipe', -4); add(wt('l11', 'risky') + .1, 'click'); add(wt('l11', 'risky') + .15, 'check', -3);
  [wt('l12', 'dots'), lt('l13'), lt('l14'), wt('l15', 'mausbot')].forEach(x => add(x - .12, 'pop', -3));
  ['pricing', 'privacy', 'strengths', 'limits'].forEach(w => add(wt('l16', w) - .1, 'select', -6));
  add(wt('l17', 'follow') - .1, 'pop'); add(TL.dur - 1.3, 'click'); add(TL.dur - 1.25, 'check', -3);
  return E;
};
