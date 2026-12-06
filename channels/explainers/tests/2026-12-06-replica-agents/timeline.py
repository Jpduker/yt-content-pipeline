# Place the voice lines on the film clock (gaps from SEC/GAP) and export word times for the page.
import json, sys
L = json.load(open('lines.json')); D = json.load(open('voices/dur.json')); W = json.load(open('voices/words.json'))
SEC = json.load(open('sections.json'))             # {"l01":"hook", "l03":"dots", ...} first line of each section
t = 0.35; out = []; cur = None
for l in L:
    i = l['id']
    if i in SEC and out: t += .55                  # section change: room for the blur-dissolve
    elif out: t += l.get('gap', .3)
    cur = SEC.get(i, cur)
    out.append({'id': i, 'sec': cur, 't0': round(t, 3), 't1': round(t + D[i], 3), 'text': l['text'],
                'words': [{'w': w['w'], 't0': round(t + w['t0'], 3), 't1': round(t + w['t1'], 3)} for w in W[i]]})
    t += D[i]
dur = round(t + 1.8, 2)
open('film/timeline.js', 'w').write('window.TL=' + json.dumps({'dur': dur, 'lines': out}) + ';')
json.dump({'dur': dur, 'lines': out}, open('film/timeline.json', 'w'), indent=0)
print('dur', dur, ' '.join(f"{o['id']}@{o['t0']}" for o in out))
