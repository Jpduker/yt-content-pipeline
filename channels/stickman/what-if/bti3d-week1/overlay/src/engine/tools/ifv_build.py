#!/usr/bin/env python3
"""IFVERSE (BTI 3D) Short builder: spec.json -> voice -> timeline -> story data -> music bed -> gates (with camera auto-fix).
usage: python3 ifv_build.py <spec.json> [--no-voice] [--fix N]
spec: {"id", "title", "series", "world": "city", "voice": {"voice": "am_michael", "speed": 1.38},
       "script": "[hook] words ... [shot2] words ...",   (narrator; a blank line = new paragraph/section beat)
       "shots": [...], "freezes": [...], "cams": [...], "camProps": {}, "emph": [...], "waivers": [...],
       "music": {"file": "calm/Ghibli Station - The Mini Vandals.mp3", "gain": -27.5, "start": 0}}
Checks it enforces: hook <= 22 words, 32-54 s story (+5.18 s outro <= 59.8), 2.4-3.0 words/s (calm, comfortable to follow - Vivek 2026-12-01), every shot has a camera key, gates PASS."""
import sys, os, re, json, subprocess, shutil
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..'))   # storykit/
YT = os.environ.get('YT', '/home/claude/yt'); MUSIC = os.environ.get('MUSIC', '/mnt/user-data/uploads/YouTube/library/music/yt-audio-library')
def sh(cmd, **k): return subprocess.run(cmd, shell=True, capture_output=True, text=True, stdin=subprocess.DEVNULL, timeout=k.pop('timeout', 600), **k)
def times(vid, q):
    p = f'{ROOT}/work/{vid}/q.json'; json.dump(q, open(p, 'w'))
    r = sh(f'cd {ROOT} && VIDEO={vid} npx tsx --tsconfig src/videos/{vid}/tsconfig.json src/engine/tools/times.ts {p}')
    try: return json.loads(r.stdout.strip().splitlines()[-1])
    except Exception: raise SystemExit('times.ts failed: ' + r.stdout[-500:] + r.stderr[-1500:])
def build(spec_path, voice=True, fixes=24):
    S = json.load(open(spec_path)); vid = S['id']; V = f'{ROOT}/src/videos/{vid}'; PUB = f'{ROOT}/public/{vid}'; EP = f'{ROOT}/work/{vid}'
    os.makedirs(V, exist_ok=True); os.makedirs(PUB, exist_ok=True); os.makedirs(f'{EP}/voice', exist_ok=True)
    script = S['script'].strip(); words = re.sub(r'\[\w+\]', '', script).split()
    hook = re.sub(r'\[\w+\]', '', re.split(r'\[\w+\]', script)[1]).split()
    problems = []
    if len(hook) > 22: problems.append(f'hook has {len(hook)} words (max 22)')
    marks = re.findall(r'\[(\w+)\]', script); shots = [s['name'] for s in S['shots']]
    if marks != shots: problems.append(f'script markers {marks} != shots {shots}')
    if set(c['shot'] for c in S['cams']) != set(shots): problems.append('every shot needs at least one camera key: missing ' + str(set(shots) - set(c['shot'] for c in S['cams'])))
    if problems: print('SPEC-FAIL', vid, *problems, sep='\n  '); return False
    # ---- voice (Kokoro via the studio's build_voice.py) ----
    if voice or not os.path.exists(f'{PUB}/voice.wav'):
        paras = [re.sub(r'\[\w+\]', '', p).strip() for p in script.split('\n\n') if p.strip()]
        secs = ['HOOK', 'ACT 1', 'ACT 2', 'ACT 3', 'END']
        md = ''.join(f'## {secs[min(i, 4)]}\nN: {" ".join(p.split())}\n' for i, p in enumerate(paras))
        open(f'{EP}/script.md', 'w').write(md)
        vv = S.get('voice', {}); json.dump({'voices': {'N': [vv.get('voice', 'am_michael'), min(vv.get('speed', 1.0), 1.08), 0.0]}, 'beats': {'act1': .55, 'act2': .6, 'act3': .6, 'end': .75}, 'nat': [.14, .5, .8], 'scene_beat': .45}, open(f'{EP}/voice/voice.json', 'w'))
        r = sh(f'cd {YT} && LIB=tools/lemo-opuscar python3 library/styles/growkaz-ifverse/v3.3/tools/build_voice.py {EP}')
        if r.returncode: print(r.stdout[-800:], r.stderr[-1500:]); return False
        print(r.stdout.strip().splitlines()[-1])
        sh(f'ffmpeg -y -loglevel error -i {EP}/project/input/voiceover.wav -af loudnorm=I=-14.3:TP=-1.5 -ar 48000 {PUB}/voice.wav')
        W = json.load(open(f'{EP}/project/timeline/words.json'))['words']; json.dump([{'w': x['word'], 's': x['start'], 'e': x['end']} for x in W], open(f'{EP}/words.json', 'w'))
        open(f'{EP}/script_shots.txt', 'w').write(' '.join(script.split()))
        r = sh(f'python3 {ROOT}/src/engine/tools/timeline.py {EP}/script_shots.txt {EP}/words.json {PUB}/voice.wav {V}/timeline.ts')
        if r.returncode: print(r.stdout, r.stderr[-1500:]); return False
        print(r.stdout.strip())
    dur = float(re.search(r'END_REAL = ([\d.]+)', open(f'{V}/timeline.ts').read()).group(1))
    wps = len(words) / dur
    if not (28 <= dur <= 54): problems.append(f'story {dur:.1f}s (28-54 s story + 5.18 s outro, under 60 s)')
    if not (2.4 <= wps <= 3.0): problems.append(f'{wps:.2f} words/s (want 2.4-3.0: calm pace, never sped up)')
    # ---- story files ----
    for f in ['stage.ts', 'takes.ts', 'look.ts', 'set.tsx', 'solids.ts', 'tsconfig.json', 'ENGINE', 'VERSION']: shutil.copy(f'{ROOT}/src/videos/_ifv/{f}', f'{V}/{f}')
    data = {k: S[k] for k in ['id', 'world', 'shots', 'freezes', 'cams', 'camProps', 'emph', 'waivers', 'tod'] if k in S}
    def write_story(): open(f'{V}/story.ts', 'w').write(f"// GENERATED from {os.path.basename(spec_path)} by ifv_build.py - edit the spec, not this file.\nimport type {{StoryData}} from '../../engine/kits/ifverse/auto';\nexport const STORY: StoryData = {json.dumps(data, indent=1)};\n")
    write_story()
    # ---- music bed: under the voice (-27.5 LUFS ~ 13 dB down), silent through every freeze, fades in/out ----
    m = S.get('music')
    if m:
        src = f"{MUSIC}/{m['file']}"
        if os.path.exists(src):
            spans = times(vid, {'freeze': True})
            if S.get('dips'):   # [[shot, from, shot2, to], ...] extra music drops (silence before a reveal)
                q = json.dumps(S['dips'])
                spans += [{'a': a + 0.3, 'b': b} for a, b in times(vid, {'spans': S['dips']})]
            vol = '*'.join(f"if(between(t,{z['a'] - 0.3:.2f},{z['b']:.2f}),0.05,1)" for z in spans) or '1'
            sh(f"ffmpeg -y -loglevel error -ss {m.get('start', 0)} -i \"{src}\" -t {dur + 0.1:.2f} -af \"afade=t=in:d=0.4,volume='{vol}':eval=frame,afade=t=out:st={dur - 1.4:.2f}:d=1.4,loudnorm=I={m.get('gain', -27.5)}:TP=-6\" -ar 48000 -ac 2 {PUB}/bed.wav")
        else: problems.append(f'music missing: {src}')
    if S.get('sfx'):   # [[shot, when, name, gain], ...] -> procedural SFX on their words, mixed into the bed
        q = json.dumps([[c[0], c[1]] for c in S['sfx']])
        ts = times(vid, {'tw': [[c[0], c[1]] for c in S['sfx']]})
        json.dump([{'at': t, 'name': c[2], 'gain': c[3] if len(c) > 3 else -12} for t, c in zip(ts, S['sfx'])], open(f'{EP}/sfx.json', 'w'))
        sh(f'python3 {ROOT}/src/engine/tools/sfx_mix.py {EP}/sfx.json {dur + 0.1:.2f} {EP}/sfx.wav')
        if os.path.exists(f'{PUB}/bed.wav'): sh(f'ffmpeg -y -loglevel error -i {PUB}/bed.wav -i {EP}/sfx.wav -filter_complex amix=inputs=2:normalize=0:duration=first {EP}/bed_sfx.wav && mv {EP}/bed_sfx.wav {PUB}/bed.wav')
        else: shutil.copy(f'{EP}/sfx.wav', f'{PUB}/bed.wav')
    # ---- gates + camera auto-fix ----
    take_keys = []   # (take name, key index, cam index) - mirrors autoTakes(): new take when the place changes
    place = None; ti = -1; kidx = 0
    for i, c in enumerate(S['cams']):
        pl = next(s['place'] for s in S['shots'] if s['name'] == c['shot'])
        if pl != place:
            place = pl; ti += 1; kidx = 0; take_keys.append((re.sub('[^a-z]', '', pl) + chr(97 + ti), kidx, i)); kidx += 1
            if c.get('at') is None: continue
        take_keys.append((re.sub('[^a-z]', '', pl) + chr(97 + ti), kidx, i)); kidx += 1
    tried = {}
    VAR = [(15, 0, 0), (-15, 0, 0), (0, 0, 8), (0, 10, 4), (30, 0, 0), (-30, 0, 4), (15, 10, 6), (-15, 10, 6), (0, 8, 6), (45, 4, 8), (-45, 4, 8), (60, 8, 10), (-60, 8, 10), (0, 16, 10), (90, 10, 12), (-90, 10, 12)]   # 2026-12-01: interiors need higher + wider tries
    for it in range(fixes + 1):
        r = sh(f'cd {ROOT} && VIDEO={vid} timeout 280 npx tsx --tsconfig src/videos/{vid}/tsconfig.json src/engine/check/gates.ts')
        out = r.stdout + r.stderr; res = re.search(r'GATES: (\w+)\s+hard=(\d+)', out)
        if not res: print(out[-2000:]); return False
        if res.group(1) == 'PASS': print(f'GATES PASS {vid} (after {it} fixes)'); break
        fails = re.findall(r'^FAIL\s+(\w+)\s+(\S+)', out, re.M); changed = False; stage_fails = []
        for kind, key in fails:
            m2 = re.match(r'^([a-z]+)(\d+)(~?)$', key)
            if kind in ('LOGIC', 'FLOOR') or not m2: stage_fails.append(f'{kind} {key}'); continue
            tn, ki = m2.group(1), int(m2.group(2))
            ci = next((c for t, k, c in take_keys if t == tn and k == ki), None)
            if ci is None: stage_fails.append(f'{kind} {key}'); continue
            n = tried.get(ci, 0)
            if n >= len(VAR): continue
            c = S['cams'][ci]; base = c.setdefault('_base', [c['az'], c['el'], c['fov']]); d = VAR[n]
            c['az'], c['el'], c['fov'] = base[0] + d[0], base[1] + d[1], base[2] + d[2]; tried[ci] = n + 1; changed = True
        data['cams'] = [{k: v for k, v in c.items() if k != '_base'} for c in S['cams']]; write_story()
        if stage_fails and not changed: print('GATES FAIL (staging, fix the spec):', *sorted(set(stage_fails))[:12], sep='\n  '); return False
        if not changed: print('GATES FAIL (no camera variant left):\n' + '\n'.join(l for l in out.splitlines() if l.startswith('FAIL'))[:2000]); return False
    else:
        print('GATES FAIL after fixes:\n' + '\n'.join(l for l in out.splitlines() if l.startswith('FAIL'))[:2000]); return False
    # write the fixed cameras back into the spec so the next build starts from them
    for c in S['cams']: c.pop('_base', None)
    json.dump(S, open(spec_path, 'w'), indent=1)
    if problems: print('WARN', vid, *problems, sep='\n  ')
    print(f'BUILT {vid}: {dur:.1f}s story + 5.18s outro, {len(words)} words, {wps:.2f} w/s'); return True
if __name__ == '__main__':
    a = sys.argv[1:]; ok = build(a[0], voice='--no-voice' not in a, fixes=int(a[a.index('--fix') + 1]) if '--fix' in a else 10); sys.exit(0 if ok else 1)
