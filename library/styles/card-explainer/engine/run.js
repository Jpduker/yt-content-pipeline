// Wires an episode (window.EP) into the page contract: window.render(t), DUR, EV, READY.
window.DUR = TL.dur;
window.EV = (EP.events ? EP.events() : []).sort((a, b) => a.t - b.t);
window.render = function (t) {
  curState = null;
  const { cur, dark } = drawBg(t);
  SECS.forEach(s => {
    const el = document.getElementById('s-' + s); if (!el) return;
    const { a, b } = SECT[s];
    if (t < a - .01 || t > b + .4) { el.style.display = 'none'; return; }
    el.style.display = '';
    const first = s === SECS[0], last = s === SECS[SECS.length - 1];
    const inx = first ? 1 : seg(t, a, a + .5), outx = last ? 0 : seg(t, b - .05, b + .35);
    const drift = 1 + .025 * seg(t, a, b);
    S(el, eo(inx) * (1 - outx), 0, (1 - eo(inx)) * 50 - outx * 40, (first ? 1 : lerp(.97, 1, eo(inx))) * drift * (1 + outx * .03), (1 - inx) * 14 + outx * 16);
    EP.draw[s](t);
  });
  MASCOTS.forEach(m => actMascot(m, t));
  const pi = EP.pills.secs.indexOf(cur);
  const vis = eo(seg(t, SECT[EP.pills.secs[0]].a, SECT[EP.pills.secs[0]].a + .5)) * (1 - seg(t, SECT[EP.pills.until].a, SECT[EP.pills.until].a + .4));
  drawPills(t, pi, vis, dark); drawCaps(t, dark);
  if (curState) { CUR.style.visibility = 'visible'; CUR.style.opacity = curState.o; CUR.style.transform = `translate(${curState.x}px,${curState.y}px) scale(${curState.s})`; } else CUR.style.visibility = 'hidden';
};
document.fonts.ready.then(() => { window.render(0); window.READY = true; });
