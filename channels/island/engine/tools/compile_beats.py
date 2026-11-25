"""Beat compiler (2026-11-25, the one-month package): turns an existing Short (old grammar: 2-3 shots, several lines per shot, hand
cameras) into the approved grammar: one shot per narration line, every camera from camlib (skill island-camera), events / lamp /
walks / poses re-timed into the new shots, music + ambience from the real library. It reads the OLD timeline.json (absolute times of
every line) so re-timing is exact, and reuses the old voices (same words: no new TTS).
    compile_beats.py <old_short_dir> <new_short_dir> [--az-seed N]
The solver (solve_cams.py) then fixes any shot the audit fails by trying other angles."""
import sys, os, json, shutil, copy, re
sys.path.insert(0, os.path.dirname(__file__))
from camlib import cam, check, H
OLD, NEW = sys.argv[1], sys.argv[2]; SEED = int(sys.argv[sys.argv.index('--az-seed') + 1]) if '--az-seed' in sys.argv else 0
S = json.load(open(os.path.join(OLD, 'short.json'))); TL = json.load(open(os.path.join(OLD, 'timeline.json')))
NAMES = { 'gus': 'Gus', 'mabel': 'Mabel', 'rollo': 'Rollo', 'pip': 'Pip', 'dunn': 'Dunn', 'marlo': 'Marlo', 'wren': 'Wren', 'stranger': 'stranger', 'shade': 'Shade', 'crane': 'Crane' }
DARK = ('night', 'cave', 'storm', 'dusk')
TIMED_LISTS = ('poses', 'faces', 'acts')

def shift_lamp(v, d):
    if isinstance(v, dict): return { k: (x + d if isinstance(x, (int, float)) and k in ('flicker', 'back', 'out', 'on_at') else x) for k, x in v.items() }
    return v

def retime_cast(cast, d, olddur):
    out = {}
    for k, sp in cast.items():
        sp = copy.deepcopy(sp)
        if sp.get('to') and not sp.get('walk'): sp['walk'] = [0, olddur]
        if sp.get('walk'): sp['walk'] = [round(sp['walk'][0] + d, 3), round(sp['walk'][1] + d, 3)]
        for key in TIMED_LISTS:
            if sp.get(key): sp[key] = [[round(e[0] + d, 3)] + list(e[1:]) for e in sp[key]]
        if isinstance(sp.get('hide'), (int, float)): sp['hide'] = round(sp['hide'] + d, 3)
        out[k] = sp
    return out

def hero_of(cast):
    for k, sp in cast.items():
        if sp.get('hero'): return k
    return next(iter(cast), None)

def pos_of(sp, frac):   # where a walker is at a fraction of the old shot (for 'same place?' checks)
    a, b = sp['at'], sp.get('to') or sp['at']; return [a[0] + (b[0] - a[0]) * frac, a[1] + (b[1] - a[1]) * frac]

OLDSH = TL['shots']; new_shots = []; prev_place = None; cyc = 0
CYCLE = [('locked', 0), ('arc', -18), ('locked', 22), ('push', -30), ('locked', -12), ('arc', 26)]
nlines_total = sum(len(s['vo']) for s in OLDSH); gi = 0
for si, (osj, otl) in enumerate(zip(S['shots'], OLDSH)):
    A, B = otl['a'], otl['b']; vo = otl['vo']; C0 = osj['cam']; ctype = C0.get('type')
    keep_whole = ctype == 'map' or (ctype == 'track' and len(vo) < 2) or any(sp.get('fly') for sp in osj.get('cast', {}).values()) or not vo or osj.get('card') or osj.get('insert')
    if keep_whole:
        sh = copy.deepcopy(osj); sh['parent'] = osj['id']; new_shots.append(sh); gi += len(vo); prev_place = None; continue
    base_az = (C0.get('az') or [0])[0] if isinstance(C0.get('az'), list) else (C0.get('az') or 0)
    hero = hero_of(osj['cast']); place = (osj['time'], tuple(round(c) for c in pos_of(osj['cast'][hero], 0))) if hero else None
    new_place = place is None or prev_place is None or place[0] != prev_place[0] or abs(place[1][0] - prev_place[1][0]) + abs(place[1][1] - prev_place[1][1]) > 8
    prev_place = place
    for k, v in enumerate(vo):
        ln = copy.deepcopy(osj['lines'][k]); gi += 1
        s_k = A if k == 0 else (vo[k - 1]['t'] + vo[k - 1]['d'] + v['t']) / 2; e_k = B if k == len(vo) - 1 else (v['t'] + v['d'] + vo[k + 1]['t']) / 2
        first = k == 0; lead = osj.get('lead', .9) if first else .25
        new_rel = lead * .7 + (ln.get('pause', 0) * .5 if ln.get('pause') else 0)
        if si == 0 and first and S.get('hook'): new_rel = max(lead * .7, 2.6) + (ln.get('pause', 0) * .5 if ln.get('pause') else 0)
        d = new_rel - (v['t'] - A)
        cast = retime_cast(osj['cast'], d, B - A)
        # who the line is about: a named character in the cast takes the camera for this beat
        h = hero; low = ln['text'].lower()
        if ln.get('dlg') and ln['dlg'].lower() in cast: h = ln['dlg'].lower()
        else:
            for ck in cast:
                if ck != hero and NAMES.get(ck, ck).lower() in low and not cast[ck].get('hide'): h = ck; break
        for ck in cast: cast[ck].pop('hero', None)
        if h: cast[h]['hero'] = 1
        hero0 = hero
        night = osj['time'] in DARK; last = gi == nlines_total
        if ln.get('dlg'): move, off, size = 'locked', 14, 'mw'
        elif first and new_place: move, off, size = 'establish', 0, 'wide'
        elif last: move, off, size = 'pull', -8, None
        elif (ln.get('pause') or 0) >= .9 or '…' in ln['text']: move, off, size = ('creep' if night else 'push'), -20, 'mw'
        else: move, off = CYCLE[(cyc + SEED) % len(CYCLE)]; size = 'mw'; cyc += 1
        if new_shots and new_shots[-1].get('cam', {}).get('move') == move and move != 'pull': off += 24   # never the same move from the same side twice
        pc = new_shots[-1].get('cam', {}) if new_shots else {}
        if pc.get('move') and pc.get('az') and (size or 'mw') == pc.get('size') and abs((base_az + off) - pc['az'][-1]) < 25:
            off += 32 if off >= 0 else -32   # no jump cut: change the angle by ≥ 25° when the size stays the same
        # distance by the TALLEST character in the scene (a group shot keeps the world in frame); the aim stays on the beat's hero
        big = max(cast, key=lambda ck: H.get(ck, 1.9)) if cast else 'gus'
        kw = dict(who=big if H.get(h, 1.9) < 1 and H.get(big, 1.9) >= 1 else (h or 'gus'), az=base_az + off)
        if size: kw['size'] = size
        if move == 'pull': kw['to'] = 'wide'
        incave = osj['time'] == 'cave' or (h and cast[h]['at'][0] < -80 and cast[h]['at'][1] < -80)
        if incave:   # inside the sea-cave a wide camera ends up in the rock: WORLD.md cave rule = distance 7-8, height 8-10, follow the hero
            kw['size'] = 'mw'
            if move == 'pull': kw['to'] = 'mw'
        c = cam(move, **kw)
        if ctype == 'track' and first: c = dict(C0, move='truck', size='wide')   # a walk keeps its tracking shot for the first beat
        if incave and isinstance(c.get('d'), list): c['d'] = [min(x, 8.0) for x in c['d']]; c['h'] = [max(min(x, 9.5), 7.0) for x in c['h']]; c['lift'] = min(c.get('lift', 0), .8)
        sh = { 'id': f"{osj['id']}{k + 1}", 'parent': osj['id'], 'hero0': hero0, 'time': osj['time'], 'cam': c, 'cast': cast, 'lines': [ln],
               'lead': lead, 'tail': osj.get('tail', .9) if k == len(vo) - 1 else .2, 'min': osj.get('min', 3.0) if k == len(vo) - 1 else .8 }
        if not first: sh['cut'] = 'hard'
        elif osj.get('cut'): sh['cut'] = osj['cut']
        for key, val in osj.items():
            if key in ('id', 'time', 'cam', 'cast', 'lines', 'lead', 'tail', 'min', 'cut', 'events', 'lamp', 'under', 'lightsOut', 'puffs', 'rings'): continue
            sh[key] = copy.deepcopy(val)
        if 'lamp' in osj: sh['lamp'] = shift_lamp(osj['lamp'], d)
        for key in ('under', 'lightsOut'):
            if key in osj: sh[key] = osj[key] + d if isinstance(osj[key], (int, float)) else osj[key]
        for key in ('events', 'puffs', 'rings'):
            ev = [dict(e, t=round(e['t'] + d, 3)) for e in osj.get(key, []) if s_k <= A + e['t'] < e_k or (k == len(vo) - 1 and A + e['t'] >= e_k)]
            if ev: sh[key] = ev
        new_shots.append(sh)
S2 = copy.deepcopy(S); S2['shots'] = new_shots; S2['grammar'] = 'beats-v1 (compile_beats.py)'
bad = check([s for s in new_shots if s['cam'].get('move')])
S2['camera_check'] = bad
os.makedirs(os.path.join(NEW, 'voices'), exist_ok=True)
for f in ('lines.json', 'index.html'):
    if os.path.exists(os.path.join(OLD, f)): shutil.copy(os.path.join(OLD, f), NEW)
for f in os.listdir(os.path.join(OLD, 'voices')):
    if f.endswith(('.wav', '.json')): shutil.copy(os.path.join(OLD, 'voices', f), os.path.join(NEW, 'voices', f))
json.dump(S2, open(os.path.join(NEW, 'short.json'), 'w'), indent=1, ensure_ascii=False)
print(S['code'], len(S['shots']), '->', len(new_shots), 'shots', ('| camera rules: ' + '; '.join(bad)) if bad else '')
