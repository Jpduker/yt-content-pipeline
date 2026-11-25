"""Build one week of the one-month package (2026-11-25): Tiny Worlds, Big Secrets · The Keeper's Island.
Month plan: 3 Shorts a day (slots a/b/c) for 30 days = S00…S89, and one long-form chapter per week.
  week 1 = days 1-7 (S00-S20) + CH01   week 2 = days 8-14 (S21-S41) + CH02   week 3 = days 15-21 (S42-S62) + CH03   week 4 = days 22-30 (S63-S89) + CH04
For every Short: compile_beats (one shot per line, camlib cameras) → music_pick (real cue + ambience) → words (alignment) → timeline →
solve_cams (audit-driven angles) → mix → audio_check. Usage: build_month.py <week> <src_map.json> <out_root> [codes…]
src_map.json = { "S01": "<old short dir>", …, "CH01": "<old chapter dir>" }"""
import sys, os, json, subprocess, re, time
WK = int(sys.argv[1]); SRC = json.load(open(sys.argv[2])); OUT = sys.argv[3]; ONLY = sys.argv[4:]
HERE = os.path.dirname(os.path.abspath(__file__)); LEMO = os.path.abspath(os.path.join(HERE, '..', '..', '..')); PY = os.path.join(LEMO, '.venv', 'bin', 'python')
DAYS = { 1: range(1, 8), 2: range(8, 15), 3: range(15, 22), 4: range(22, 31) }[WK]
CH = { 1: 'CH01', 2: 'CH02', 3: 'CH03', 4: 'CH04' }[WK]
def slug(t):   # whole words only, ≤ 40 chars (2026-11-25: "…chapter-1-twelve-seco" was cut mid-word); chapters keep the part after "Chapter N:"
    t = t.split(':', 1)[1] if re.search(r'Chapter \w+:', t) else t
    w = re.sub(r'[^a-z0-9]+', '-', t.lower().replace('’', '').replace("'", '')).strip('-').split('-'); out = ''
    for x in w:
        if len(out) + len(x) + (1 if out else 0) > 40: break
        out += ('-' if out else '') + x
    return out
def run(cmd, **k):
    r = subprocess.run(cmd, capture_output=True, text=True, cwd=LEMO, **k); return r.returncode, (r.stdout + r.stderr).strip().splitlines()[-3:]
plan = []
for day in DAYS:
    for j, slot in enumerate('abc'):
        n = (day - 1) * 3 + j; plan.append((day, slot, f'S{n:02d}'))
log = []
for day, slot, code in plan:
    if ONLY and code not in ONLY: continue
    if code not in SRC: log.append(f'{code}: NO SOURCE (new story needed)'); continue
    old = SRC[code]; S = json.load(open(os.path.join(old, 'short.json')))
    d = os.path.join(OUT, f'week-{WK}', 'shorts', f'day-{day:02d}-{slot}-{code.lower()}-{slug(S["title"])}')
    t0 = time.time(); steps = []
    steps.append(run(['python3', os.path.join(HERE, 'compile_beats.py'), old, d, '--az-seed', str(int(code[1:]) % 6)]))
    PAT = json.load(open(os.path.join(HERE, 'staging_patches.json'))).get(code, {})
    if PAT:   # staging fixes found in review (a character standing inside scenery, …), by the old shot id
        SS = json.load(open(os.path.join(d, 'short.json')))
        for sh in SS['shots']:
            for pid, pt in PAT.items():
                if sh.get('parent', sh['id']) == pid:
                    for ck, cv in pt.get('cast', {}).items():
                        if ck in sh['cast']: sh['cast'][ck].update(cv)
        json.dump(SS, open(os.path.join(d, 'short.json'), 'w'), indent=1, ensure_ascii=False)
    steps.append(run(['python3', os.path.join(HERE, 'timeline.py'), d]))
    steps.append(run([PY, os.path.join(HERE, 'words.py'), d]))
    steps.append(run(['python3', os.path.join(HERE, 'solve_cams.py'), d, '12'], timeout=3000))
    steps.append(run(['python3', os.path.join(HERE, 'audit.py'), d, '--quiet']))
    for f in ('PUBLISH.md',):
        if os.path.exists(os.path.join(old, f)): open(os.path.join(d, f), 'w').write(open(os.path.join(old, f)).read())
    summ = f"{code} day-{day:02d}{slot} {time.time() - t0:.0f}s | " + ' | '.join(' / '.join(s[1][-1:]) for s in steps if s[1])
    print(summ, flush=True); log.append(summ)
if CH in SRC and (not ONLY or CH in ONLY):
    old = SRC[CH]; S = json.load(open(os.path.join(old, 'short.json')))
    d = os.path.join(OUT, f'week-{WK}', 'long', f'week-{WK}-{CH.lower()}-{slug(S["title"])}')
    steps = [run(['python3', os.path.join(HERE, 'compile_beats.py'), old, d, '--az-seed', str(WK)])]
    ALLP = json.load(open(os.path.join(HERE, 'staging_patches.json'))); SS = json.load(open(os.path.join(d, 'short.json')))
    for sh in SS['shots']:
        for code_, pp in ALLP.items():
            for pid, pt in pp.items():
                if sh.get('parent', sh['id']) == f'{code_}-{pid}':
                    for ck, cv in pt.get('cast', {}).items():
                        if ck in sh['cast']: sh['cast'][ck].update(cv)
    json.dump(SS, open(os.path.join(d, 'short.json'), 'w'), indent=1, ensure_ascii=False)
    steps += [run(['python3', os.path.join(HERE, 'timeline.py'), d]),
             run([PY, os.path.join(HERE, 'words.py'), d]), run(['python3', os.path.join(HERE, 'solve_cams.py'), d, '12'], timeout=12000),
             run([PY, os.path.join(HERE, 'mix_long.py'), d], timeout=3000), run([PY, os.path.join(HERE, 'master.py'), d]), run(['python3', os.path.join(HERE, 'audit.py'), d, '--quiet'])]
    for f in ('PUBLISH.md',):
        if os.path.exists(os.path.join(old, f)): open(os.path.join(d, f), 'w').write(open(os.path.join(old, f)).read())
    summ = f"{CH} | " + ' | '.join(' / '.join(s[1][-1:]) for s in steps if s[1]); print(summ, flush=True); log.append(summ)
open(os.path.join(OUT, f'week-{WK}', 'BUILD.log'), 'a').write('\n'.join(log) + '\n')
