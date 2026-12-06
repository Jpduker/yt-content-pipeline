// Episode: "Same prompt, 4 AIs" #1 — six-word Wi-Fi horror story (2026-12-06).
// Answers are real: asked in Vivek's Chrome on 2026-12-06 (ChatGPT free default, temporary chat; Gemini Auto;
// Claude Opus 5.5, incognito; DeepSeek default). Words counted with "Wi-Fi" as one word.
const AIS = [
  { n: 'ChatGPT', model: 'free · default', col: '#10A37F', line: 'l04', text: 'Wi-Fi connected. Someone else was already browsing.' },
  { n: 'Gemini', model: 'auto', col: '#4C8DF6', line: 'l06', text: 'Unplugged the router; Wi-Fi stayed connected.' },
  { n: 'Claude', model: 'opus 5.5', col: '#D97757', line: 'l08', text: 'Five devices connected. I live alone.' },
  { n: 'DeepSeek', model: 'default', col: '#4D6BFE', line: 'l10', text: 'It connected to something else instead.' },
];
const RED = '#E5484D', OK = '#16A34A', PROMPT = 'Write a horror story about Wi-Fi in exactly six words.';
window.EP = {
  pal: { prompt: { bg: '#ECEAE6' }, answers: { bg: '#0B0B10', dark: 1, glow: '#7C4DFF' }, rule: { bg: '#ECEAE6' }, vote: { bg: '#F2F3F7', blobs: 1 }, end: { bg: '#F2F3F7', blobs: .9 } },
  pills: { secs: ['prompt', 'answers', 'rule', 'vote'], until: 'end' },
  keyColor(w, sec) {
    const b = w.toLowerCase().replace(/[^a-z0-9-]/g, '');
    const ai = AIS.find(a => a.n.toLowerCase() === b); if (ai) return ai.col;
    if (/^(six|exactly)$/.test(b)) return '#7C4DFF';
    if (/^seven/.test(b)) return RED; if (/^(nailed|three)$/.test(b) && sec === 'rule') return OK;
    if (/^(one|two|three|four)$/.test(b) && sec === 'vote') return '#7C4DFF';
    if (/^(scared|horror)/.test(b)) return RED; if (b === 'more') return '#5b4dff';
    return null;
  },
  draw: {},
};
initSections(['prompt', 'answers', 'rule', 'vote', 'end']);
initCaps(); initPills(['The prompt', 'Answers', 'The rule', 'Your vote']);

const badge = (a, i, size = 64) => `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${a.col};color:#fff;font-weight:800;font-size:${size * .48}px;display:flex;align-items:center;justify-content:center;flex:none">${i + 1}</div>`;
const GRID = [[60, 420], [550, 420], [60, 880], [550, 880]];
function answerCard(parent, a, i, h = 420) {
  const c = put(parent, $(`<div class="abs card" style="width:470px;height:${h}px;overflow:hidden"></div>`), GRID[i][0], GRID[i][1]);
  put(c, $(`<div class="abs" style="left:28px;top:26px;right:28px;display:flex;align-items:center;gap:16px">${badge(a, i, 56)}<div><div style="font-size:32px;font-weight:800;color:var(--ink)">${a.n}</div><div class="mono" style="font-size:15px;color:var(--sub)">${a.model}</div></div></div>`), 28, 26, 'left:28px;right:28px');
  const tx = put(c, $(`<div class="abs" style="left:30px;right:30px;font-size:40px;font-weight:700;line-height:1.28;color:var(--ink)">${a.text.split(' ').map(w => `<span class="aw" style="display:inline-block;position:relative;margin-right:.24em">${w}<sup class="no" style="position:absolute;left:0;top:-14px;font-family:JMono;font-size:15px;color:var(--sub);opacity:0"></sup></span>`).join('')}</div>`), 30, 120, 'left:30px;right:30px');
  return { c, words: [...tx.querySelectorAll('.aw')] };
}

// ================= PROMPT =================
{
  const P = sec('prompt', false, '#7C4DFF');
  const h1 = headline(P, W('Same prompt.'), 240, 110);
  const h2 = headline(P, `<i class="acc">${W('Four AIs.')}</i>`, 360, 110);
  const card = put(P, $(`<div class="abs card" style="width:960px;height:300px"><div class="abs mono" style="left:40px;top:30px;font-size:18px;color:var(--sub)">the prompt</div><div class="abs tx" style="left:40px;right:40px;top:76px;font-size:52px;font-weight:700;line-height:1.2;color:var(--ink)"></div></div>`), 60, 560);
  const row = put(P, $(`<div class="abs" style="left:60px;right:60px;display:flex;justify-content:space-between"></div>`), 60, 920, 'left:60px;right:60px');
  const chips = AIS.map((a, i) => { const ch = $(`<div class="card" style="display:flex;align-items:center;gap:12px;padding:14px 20px 14px 14px;border-radius:40px">${badge(a, i, 48)}<span style="font-size:28px;font-weight:700;color:var(--ink)">${a.n}</span></div>`); row.appendChild(ch); return ch; });
  EP.draw.prompt = (t) => {
    wordsIn(h1, t, [wt('l01', 'same'), wt('l01', 'prompt')]); wordsIn(h2, t, [wt('l01', 'four'), wt('l01', 'ais')]);
    popIn(card, t, lt('l02') - .3, .5, 60);
    const tx = card.querySelector('.tx'); typed(tx, PROMPT, t, lt('l02'), le('l02') - .1);
    tx.innerHTML = tx.textContent.replace('six words', '<span style="color:#7C4DFF">six words</span>') + (t < le('l02') + .5 ? `<span style="opacity:${Math.floor(t * 2.5) % 2}">|</span>` : '');
    chips.forEach((c, i) => popIn(c, t, wt('l01', 'four') + i * .12, .4, 30, .8));
  };
}

// ================= ANSWERS =================
{
  const A = sec('answers', true, '#7C4DFF');
  const mini = put(A, $(`<div class="abs card" style="width:960px;height:120px"><div class="abs mono" style="left:34px;top:18px;font-size:16px;color:var(--sub)">same prompt</div><div class="abs" style="left:34px;right:34px;top:46px;font-size:30px;font-weight:600;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${PROMPT}</div></div>`), 60, 240);
  const cards = AIS.map((a, i) => answerCard(A, a, i));
  EP.draw.answers = (t) => {
    const a0 = SECT.answers.a + .2; popIn(mini, t, a0, .45, 30);
    AIS.forEach((a, i) => {
      const { c, words } = cards[i]; const lab = lt(['l03', 'l05', 'l07', 'l09'][i]); const L = LINES[a.line];
      popIn(c, t, lab - .15, .45, 50, .9);
      const live = t >= lab - .1 && t < (i < 3 ? lt(['l05', 'l07', 'l09'][i]) - .1 : le('l10') + .4);
      c.style.boxShadow = live ? `0 0 0 4px ${a.col}, 0 0 70px -10px ${a.col}` : 'var(--shadow)';
      c.style.opacity = (parseFloat(c.style.opacity) * (live || t < lab ? 1 : .6)).toFixed(3);
      words.forEach((w, k) => { const on = t >= L.words[k].t0 - .03; w.style.opacity = on ? 1 : .18; w.style.color = on && live ? '#fff' : ''; });
    });
  };
}

// ================= RULE =================
{
  const R = sec('rule', false, '#7C4DFF');
  const h = headline(R, `${W('Rule:')} <i class="acc">${W('exactly six words')}</i>`, 250, 88, 'left', 70);
  const cards = AIS.map((a, i) => answerCard(R, a, i));
  const res = AIS.map((a, i) => { const n = a.text.split(' ').length, ok = n === 6;
    return put(cards[i].c, $(`<div class="abs" style="left:28px;bottom:26px;display:flex;align-items:center;gap:12px;font-size:28px;font-weight:800;padding:12px 22px;border-radius:24px;background:${ok ? '#dcfce7' : '#fee2e2'};color:${ok ? OK : RED}">${n} words ${ok ? '✓' : '✗'}</div>`), 28, 0, 'top:auto;bottom:26px'); });
  const note = put(R, $(`<div class="abs mono tc" style="left:0;right:0;font-size:18px;color:var(--sub)">"Wi-Fi" counted as one word</div>`), 0, 1320, 'left:0;right:0');
  EP.draw.rule = (t) => {
    const a0 = SECT.rule.a + .2; popIn(h, t, a0, .5); wordsIn(h, t, [wt('l11', 'rule'), wt('l11', 'exactly'), wt('l11', 'six'), wt('l11', 'words')]);
    const cnt0 = wt('l11', 'exactly'), cnt1 = le('l11') + .2;
    AIS.forEach((a, i) => {
      const { c, words } = cards[i]; popIn(c, t, a0 + .1 + i * .06, .45, 40, .95);
      words.forEach((w, k) => { const s = w.querySelector('.no'); const at = lerp(cnt0, cnt1, (k + 1) / 8); s.textContent = k + 1; s.style.opacity = t > at ? 1 : 0;
        w.style.color = t > at ? (k >= 6 ? RED : 'var(--ink)') : 'var(--ink)'; });
      const ok = a.text.split(' ').length === 6, verdict = ok ? wt('l12', 'three') : wt('l12', 'seven');
      popIn(res[i], t, verdict - .05, .4, 20, .7);
      const shake = !ok && t > verdict && t < verdict + .35 ? Math.sin(t * 80) * 8 : 0;
      c.style.transform += ` translateX(${shake}px)`;
      c.style.boxShadow = t > verdict ? `0 0 0 4px ${ok ? OK : RED}55, var(--shadow)` : 'var(--shadow)';
      if (!ok && t > verdict + .4) c.style.opacity = (parseFloat(c.style.opacity) * .55).toFixed(3);
    });
    popIn(note, t, wt('l12', 'seven'), .4, 10);
  };
}

// ================= VOTE =================
{
  const V = sec('vote', false, '#7C4DFF');
  const h = headline(V, `${W('Which one')} <i class="acc">${W('scared you?')}</i>`, 250, 96);
  const tiles = AIS.map((a, i) => put(V, $(`<div class="abs card" style="width:210px;height:300px;text-align:center"><div style="margin:34px auto 18px;width:120px">${badge(a, i, 120)}</div><div style="font-size:30px;font-weight:800;color:var(--ink)">${a.n}</div></div>`), 60 + i * 250, 480));
  const box = put(V, $(`<div class="abs card" style="width:960px;height:120px;display:flex;align-items:center;gap:20px;padding:0 36px;box-sizing:border-box"><div style="width:60px;height:60px;border-radius:50%;background:#ddd"></div><div style="font-size:34px;color:var(--sub)">Comment 1, 2, 3 or 4<span class="car">|</span></div></div>`), 60, 860);
  EP.draw.vote = (t) => {
    const a0 = SECT.vote.a + .2; popIn(h, t, a0, .5); wordsIn(h, t, [wt('l13', 'which'), wt('l13', 'one'), wt('l13', 'actually'), wt('l13', 'scared')]);
    const k = [wt('l13', 'one', 0), wt('l13', 'two'), wt('l13', 'three'), wt('l13', 'four')];
    const kk = LINES.l13.words.filter(w => /^(one|two|three|four)/i.test(w.w)).slice(-4).map(w => w.t0);
    tiles.forEach((tl, i) => { popIn(tl, t, a0 + .15 + i * .08, .45, 50, .9); const on = t >= kk[i] - .05 && t < kk[i] + .5;
      tl.style.transform += ` translateY(${on ? -24 : 0}px)`; tl.style.boxShadow = on ? `0 0 0 4px ${AIS[i].col}, var(--shadow)` : 'var(--shadow)'; });
    popIn(box, t, wt('l13', 'comment') - .1, .45, 30, .95); box.querySelector('.car').style.opacity = Math.floor(t * 2.5) % 2;
  };
}

// ================= END =================
{
  const E = sec('end', false, '#5b4dff');
  const eT = headline(E, `${W('Follow for')} <i class="acc">${W('more')}</i>`, 300, 112);
  const eS = headline(E, `<i>${W('a new AI battle every week')}</i>`, 440, 52);
  const eM = ['chat', 'copilot', 'agent', 'orch'].map((k, i) => put(E, mascot(k, 150), 120 + i * 210, 560));
  const eF = put(E, $(`<div class="abs" style="left:50%;font-size:44px;font-weight:800;padding:26px 60px;border-radius:60px;white-space:nowrap"></div>`), 0, 860, 'left:50%');
  EP.draw.end = (t) => {
    const a = SECT.end.a + .2;
    wordsIn(eT, t, [wt('l14', 'follow'), wt('l14', 'for'), wt('l14', 'more')]); wordsIn(eS, t, [a + .8, a + .9, a + 1, a + 1.1, a + 1.2, a + 1.3]);
    eM.forEach((m, i) => { popIn(m, t, a + .15 + i * .1, .5, 80, .6); if (!m._m.hop.length) m._m.hop = [wt('l14', 'more') + i * .08, TL.dur - 1.1 + i * .08]; });
    const click = TL.dur - 1.3, on = t > click;
    eF.textContent = on ? 'Following ✓' : '+ Follow';
    eF.style.background = on ? 'transparent' : '#111'; eF.style.color = on ? 'var(--ink)' : '#fff'; eF.style.border = on ? '3px solid var(--sub)' : '3px solid transparent';
    const x = seg(t, wt('l14', 'follow'), wt('l14', 'follow') + .5); eF.style.opacity = eo(seg(t, wt('l14', 'follow'), wt('l14', 'follow') + .25));
    eF.style.transform = `translate(-50%,0) scale(${(lerp(.8, 1, back(x)) * (on && t < click + .14 ? .94 : 1)).toFixed(3)})`;
    cursorPath(t, [[click - .9, 900, 1600], [click - .05, 600, 900]], click);
  };
}

EP.events = () => {
  const E = [], add = (t, type, g = 0) => E.push({ t: +t.toFixed(3), type, g });
  AIS.forEach((a, i) => add(wt('l01', 'four') + i * .12, 'pop', -5));
  for (let x = lt('l02'); x < le('l02') - .1; x += .09) add(x, 'type', -7);
  ['answers', 'rule', 'vote', 'end'].forEach(s => add(SECT[s].a + .05, 'swipe', -3));
  ['l03', 'l05', 'l07', 'l09'].forEach(id => add(lt(id) - .15, 'pop', -3));
  add(wt('l12', 'seven'), 'select', -2); add(wt('l12', 'three'), 'check', -3);
  add(wt('l13', 'comment') - .1, 'pop', -4);
  add(wt('l14', 'follow'), 'pop'); add(TL.dur - 1.3, 'click'); add(TL.dur - 1.25, 'check', -3);
  return E;
};
