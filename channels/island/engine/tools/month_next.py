"""Set the ending's "NEXT · PART n · WHEN" for every Short of the month package (2026-11-26). The month publishes 3 Shorts a day:
slot a (≈12:00) -> the next part is THIS AFTERNOON, b (≈17:00) -> TONIGHT, c (≈21:00) -> TOMORROW. The old set_next.py assumed 2 a day
and pointed 28 of 42 week 1-2 Shorts at the wrong time. Titles come from every week folder plus any extra source roots (new scripts).
Writes 'next' into short.json AND timeline.json (only that key). Usage: month_next.py <month_root> [extra_source_root ...]"""
import json, glob, os, re, sys
M = sys.argv[1]; TITLES = {}
for root in [M] + sys.argv[2:]:
    for f in glob.glob(os.path.join(root, '**', 'short.json'), recursive=True):
        S = json.load(open(f)); c = S.get('code', '')
        if re.fullmatch(r'S\d\d', c) and S.get('title'): TITLES.setdefault(int(c[1:]), S['title'])
WHEN = { 'a': 'THIS AFTERNOON', 'b': 'TONIGHT', 'c': 'TOMORROW' }
n = 0
for d in sorted(glob.glob(os.path.join(M, 'week-*', 'shorts', 'day-*'))):
    m = re.match(r'day-\d+-([abc])-s(\d+)-', os.path.basename(d))
    if not m: continue
    slot, code = m.group(1), int(m.group(2))
    nxt = { 'part': code + 1, 'title': TITLES.get(code + 1, ''), 'when': WHEN[slot] }
    if code == 89: nxt = { 'part': 90, 'title': 'Chapter VII continues', 'when': 'NEXT MONTH' }
    if not nxt['title']: print('NO TITLE for part', code + 1, '(', os.path.basename(d), ')'); continue
    for fn in ('short.json', 'timeline.json'):
        p = os.path.join(d, fn)
        if not os.path.exists(p): continue
        J = json.load(open(p))
        if J.get('next') != nxt: J['next'] = nxt; json.dump(J, open(p, 'w'), indent=1, ensure_ascii=False); n += 1
print('next set:', n, 'files changed')
