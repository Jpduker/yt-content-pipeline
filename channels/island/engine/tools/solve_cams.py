"""Camera solver (2026-11-25): for every shot the audit FAILs on a camera problem (hero cut by the frame, hero hidden behind scenery,
face under a caption/plate, tag over a body, a character outside the safe area), rotate that shot's camera to the next angle
(+35, -35, +70, -70, +120, -120, 180) and audit again, up to 7 rounds. Timing does not change (cameras do not move cuts), so voices,
timeline and mix stay valid. Usage: solve_cams.py <short_dir> [rounds]"""
import sys, os, json, subprocess
D = sys.argv[1]; R = int(sys.argv[2]) if len(sys.argv) > 2 else 7
CAMK = { 'hero-cut', 'hero-occluded', 'face-under-ui', 'tag-on-body', 'foreground-giant', 'tag-offscreen' }
OFFS = [35, -35, 70, -70, 120, -120, 180]
# after the angles: closer and higher (a low character behind a hill or a wall is seen from above)
MORE = [(0, .85, 1.25), (35, .85, 1.25), (-35, .85, 1.25), (0, 1.15, 1.35), ('hero0', 1, 1)]   # last: give the beat back to the old shot's hero
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
def run_audit():
    subprocess.run(['python3', os.path.join(HERE, 'timeline.py'), D], capture_output=True)
    land = json.load(open(os.path.join(D, 'timeline.json')))['code'].startswith('CH')
    r = subprocess.run(['node', os.path.join(HERE, 'audit.mjs'), D] + (['--size', '1920x1080'] if land else []), capture_output=True, text=True, cwd=ROOT, timeout=1800)
    subprocess.run(['python3', os.path.join(HERE, 'audit.py'), D, '--quiet'], capture_output=True)
    return json.load(open(os.path.join(D, 'issues.json')))
tries = {}; best = {}
for rnd in range(R + 1):
    iss = run_audit(); bad = sorted({ i['shot'] for i in iss if i['sev'] == 'FAIL' and i['kind'] in CAMK })
    S_now = json.load(open(os.path.join(D, 'short.json')))
    for sh in S_now['shots']:
        sc = sum(i['n'] for i in iss if i['sev'] == 'FAIL' and i['kind'] in CAMK and i['shot'] == sh['id'])
        if sh['id'] not in best or sc < best[sh['id']][0]: best[sh['id']] = (sc, json.loads(json.dumps(sh['cam'])), json.loads(json.dumps(sh['cast'])))
    other = [i for i in iss if i['sev'] == 'FAIL' and i['kind'] not in CAMK]
    print(f"round {rnd}: camera FAIL shots {bad} | other FAIL {[(i['kind'], i['shot']) for i in other]}", flush=True)
    if not bad or rnd == R: break
    S = json.load(open(os.path.join(D, 'short.json')))
    for sh in S['shots']:
        if sh['id'] not in bad: continue
        c = sh['cam']
        if c.get('type') in ('map', 'track') or 'az' not in c: continue
        n = tries.get(sh['id'], 0)
        if 'orig' not in c: c['orig'] = { 'az': list(c['az']), 'd': list(c.get('d', [8, 8])), 'h': list(c.get('h', [3, 3])) }
        o = c['orig']
        if sh.get('solve') and not c.get('solveHigh'):   # a 'Solve it' pause: the plate sits mid-frame, so first frame the hero LOW (high camera), as solve11 does (CH03, 2026-11-26)
            c['h'] = [7.0, 7.0]; c['lift'] = .8; c['solveHigh'] = 1; continue
        if n < len(OFFS): c['az'] = [round(a + OFFS[n], 2) for a in o['az']]
        elif n < len(OFFS) + len(MORE):
            da, dm, hm = MORE[n - len(OFFS)]
            if da == 'hero0' and sh.get('hero0') and sh['hero0'] in sh['cast']:
                for ck in sh['cast']: sh['cast'][ck].pop('hero', None)
                sh['cast'][sh['hero0']]['hero'] = 1; da = 0
            elif da == 'hero0': da = 0
            c['az'] = [round(a + da, 2) for a in o['az']]; c['d'] = [round(x * dm, 2) for x in o['d']]; c['h'] = [round(x * hm, 2) for x in o['h']]
        else: continue
        tries[sh['id']] = n + 1
    json.dump(S, open(os.path.join(D, 'short.json'), 'w'), indent=1, ensure_ascii=False)
# restore each still-failing shot to its best attempt
S = json.load(open(os.path.join(D, 'short.json'))); changed = False
for sh in S['shots']:
    if sh['id'] in best and best[sh['id']][0] > 0:
        sh['cam'], sh['cast'] = best[sh['id']][1], best[sh['id']][2]; changed = True
if changed:
    json.dump(S, open(os.path.join(D, 'short.json'), 'w'), indent=1, ensure_ascii=False); iss = run_audit()
    print('restored best attempts:', sorted({ i['shot'] for i in iss if i['sev'] == 'FAIL' and i['kind'] in CAMK }))
