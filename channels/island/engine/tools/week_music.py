"""Week pass after build_month: pick music for every Short (neighbours never share a track), then mix, audio-check and audit each.
Usage (lemo root): python3 week_music.py <week_shorts_dir>"""
import sys, os, json, glob, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); import music_pick as M
LEMO = os.path.abspath(os.path.join(HERE, '..', '..', '..')); PY = os.path.join(LEMO, '.venv', 'bin', 'python')
prev = None
for d in sorted(glob.glob(os.path.join(sys.argv[1], '*', ''))):
    M.pick(d); S = json.load(open(d + 'short.json')); tr = S['music']['track']
    if tr == prev:
        mood = S['music']['mood']; cur = os.path.splitext(os.path.basename(tr))[0]
        pool = [p for p in M.POOL[mood] + M.POOL['mystery'] if p != cur]; keep = M.POOL[mood]; M.POOL[mood] = [pool[0]]; M.pick(d); M.POOL[mood] = keep
        tr = json.load(open(d + 'short.json'))['music']['track']
    prev = tr
    for cmd in ([PY, os.path.join(HERE, 'mix.py'), d], [PY, os.path.join(HERE, 'master.py'), d], [PY, os.path.join(HERE, 'audio_check.py'), d], ['python3', os.path.join(HERE, 'audit.py'), d, '--quiet']):
        r = subprocess.run(cmd, capture_output=True, text=True, cwd=LEMO); out = (r.stdout + r.stderr).strip().splitlines()
        if cmd[1].endswith(('audio_check.py', 'audit.py')): print(out[0] if out else '?', flush=True)
