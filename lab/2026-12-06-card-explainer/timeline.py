# Place the voice lines on the film clock and export word times for the page.
import json
L = json.load(open('lines.json')); D = json.load(open('voices/dur.json')); W = json.load(open('voices/words.json'))
SEC = {'l01':'hook','l05':'chat','l07':'copilot','l09':'agent','l11':'orch','l13':'recap','l18':'end'}
GAP = {'l02':.35,'l03':.45,'l04':.3,'l13':.8,'l14':.35,'l15':.35,'l16':.35,'l17':.35,'l18':.75}
t = 0.45; out = []; cur = None
for l in L:
    i = l['id']
    if i in SEC and i != 'l01': t += .7   # section change: room for the transition
    elif i != 'l01': t += GAP.get(i, .45)
    cur = SEC.get(i, cur)
    out.append({'id': i, 'sec': cur, 't0': round(t, 3), 't1': round(t+D[i], 3), 'text': l['text'],
                'words': [{'w': w['w'], 't0': round(t+w['t0'], 3), 't1': round(t+w['t1'], 3)} for w in W[i]]})
    t += D[i]
dur = round(t + 2.4, 2)
json.dump({'dur': dur, 'lines': out}, open('film/timeline.json', 'w'), indent=0)
open('film/timeline.js', 'w').write('window.TL=' + json.dumps({'dur': dur, 'lines': out}) + ';')
for o in out: print(o['id'], o['sec'], o['t0'], o['t1'])
print('dur', dur)
