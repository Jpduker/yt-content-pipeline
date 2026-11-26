"""Rewrite each Short's / chapter's PUBLISH.md for the month package (2026-11-25): channel "Tiny Worlds, Big Secrets", day-N slots
instead of dates (posting dates are decided at launch), the real final file name, the real music credit, and the duration.
Usage: publish_month.py <week_dir>"""
import sys, os, re, json, glob
W = sys.argv[1]
SPECIAL = {'cold': 'Cold open', 'card': 'Chapter card', 'recap': 'Previously', 'prev': 'Previously', 'solve': 'Solve it', 'ritual': "The keeper's morning",
           'watch': 'The night watch', 'count': 'Counting the clues', 'tease': 'Next chapter', 'end': 'Ending', 'outro': 'Ending'}
def toc(d, T, s):
    """YouTube chapters rebuilt from this chapter's own timeline: one entry per source Short (its title) or extra scene, merged so each
    lasts >= 10 s, first at 00:00. Replaces the old list in the description (old timestamps were for the old cut)."""
    titles = {}
    for sd in glob.glob(os.path.join(W, '..', 'week-*', 'shorts', '*', 'short.json')):   # every week: a chapter retells the week BEFORE it (CH04 = S43–S56, in week 3)
        J = json.load(open(sd)); titles[J.get('code', '')] = J.get('title', '')
    ent = []
    for sh in T['shots']:
        m = re.match(r'(S\d\d)-', sh['id']); stem = re.sub(r'\d+$', '', sh['id'])
        lab = titles.get(m.group(1), m.group(1)) if m else SPECIAL.get(stem, stem.replace('-', ' ').capitalize())
        if not ent or ent[-1][1] != lab: ent.append([sh['a'], lab])
    end = T['shots'][-1]['b']; out = []
    for i, (a, lab) in enumerate(ent):
        b = ent[i + 1][0] if i + 1 < len(ent) else end
        if out and b - a < 10: continue   # this piece is under 10 s: it folds into the entry before it
        if out and a - out[-1][0] < 10: out[-1][1] = lab; continue   # the entry before was cut short by it: this one takes its place
        out.append([a, lab])
    if out and end - out[-1][0] < 10 and len(out) > 1: out.pop()
    out[0][0] = 0
    lines = '\n'.join(f"{int(a // 60):02d}:{int(a % 60):02d} {lab}" for a, lab in out)
    s2 = re.sub(r'(?ms)^00:00 .*?(?=^\(Timestamps|^\n|\Z)', lines + '\n', s, count=1)
    return s2.replace('(Timestamps are approximate — check them against the final file in YouTube Studio before publishing; chapters need the first at 00:00 and ≥10 s each.)',
                      '(Timestamps from this cut\'s timeline; first at 00:00, each ≥ 10 s.)')
def fix(d, kind):
    p = os.path.join(d, 'PUBLISH.md')
    if not os.path.exists(p): return
    s = open(p).read(); name = os.path.basename(d.rstrip('/')); T = json.load(open(os.path.join(d, 'timeline.json'))); S = json.load(open(os.path.join(d, 'short.json')))
    dur = T.get('DUR') or T['shots'][-1]['b']   # the timeline already includes the outro (was +4.8: every Short's length was 5 s too long)
    if kind == 'short':
        m = re.match(r'day-(\d+)-([abc])-', name); day, slot = int(m.group(1)), m.group(2)
        up = f"**Upload:** month 1 · **day {day}, slot {slot}** of 3 (a ≈ 12:00, b ≈ 17:00, c ≈ 21:00 Berlin; keep the order, the story is serial; the calendar date is set at launch) · **Shorts, 9:16, {dur:.0f} s**"
    else:
        up = f"**Upload:** month 1 · end of week {re.search(r'week-(\d+)', name).group(1)} (Sunday, after that day's Shorts) · **long-form, 16:9, {dur / 60:.0f} min**"
    up += f" · **File:** final\\{name}.mp4 · not made for kids"   # 2026-11-25: File sits on the Upload line in our PUBLISH.md (old regex missed it)
    s = re.sub(r'^\*\*Upload:\*\*.*$', lambda _: up, s, count=1, flags=re.M)
    if kind == 'long':
        s = toc(d, T, s); s = re.sub(r'\(long-form, 16:9, [\d:]+\)', f'(long-form, 16:9, {int(dur // 60)}:{int(dur % 60):02d})', s, count=1)
    s = s.replace('Original story, characters and music.', 'Original story and characters. Music from the YouTube Audio Library.')
    s = s.replace(' → tomorrow.', ' → next.').replace('Part 2 tomorrow.', 'Next part soon.')
    s = s.replace(' → tonight.', ' → next.')
    s = re.sub(r'(?m)^\*\*File:\*\* final/[^\n]*\n', '', s)   # the old generator's own File line (wrong name): the Upload line carries the real one
    if kind == 'short':   # 3 a day (2026-11-26): the pinned comment names the next part's real time, like the ending card (month_next.py)
        mm = re.match(r'day-\d+-([abc])-s(\d+)', name)
        if mm: s = re.sub(r'Part (\d+) (?:tonight|tomorrow|this afternoon|next month)\.', lambda q: f"Part {q.group(1)} {({'a': 'this afternoon', 'b': 'tonight', 'c': 'tomorrow'}[mm.group(1)]) if mm.group(2) != '89' else 'next month'}.", s)
    if any(l.get('dlg') == 'FENWICK' for sh in S.get('shots', []) for l in sh.get('lines', [])) and 'as Fenwick' not in s:
        s = re.sub(r'Voices: Kokoro TTS \(([^)]*)\)', lambda q: f"Voices: Kokoro TTS ({q.group(1)}, bm_daniel as Fenwick)", s, count=1)
    s = re.sub(r'(?m)^(.*#shorts) #tinyworldsbigsecrets$', r'\1', s) if not s.split('## Title', 1)[-1].lstrip().startswith('#') else s   # undo the 11-25 title slip
    s = re.sub(r'(?im)^(#shorts[^\n]*)', lambda m_: m_.group(1) if '#tinyworldsbigsecrets' in m_.group(1) else m_.group(1) + ' #tinyworldsbigsecrets', s, count=1)
    if 'Tiny Worlds, Big Secrets' not in s: s = s.replace('## Description\n', '## Description\n', 1).replace('\n## Tags', '\nChannel: Tiny Worlds, Big Secrets · series: The Keeper\'s Island.\n\n## Tags', 1)
    mus = (S.get('music') or {}).get('credit') or (S.get('music') or {}).get('track')
    cred = (f"Music: {mus}." if 'Audio Library' in mus else f"Music: {mus} (YouTube Audio Library).") if mus else "Music: YouTube Audio Library tracks (see each chunk's timeline), no attribution required."
    s = re.sub(r'Music: original cue[^.]*\([^)]*\)\.', cred, s)
    s = re.sub(r'Music: [^\n]*?(Engine:)', cred + r' \1', s) if 'YouTube Audio Library licence' not in s else s
    if 'YouTube Audio Library' not in s: s = s.replace('\n## Tags', '\n' + cred + '\n\n## Tags', 1)   # descriptions without the old credit line (S00)
    open(p, 'w').write(s)
for d in sorted(glob.glob(os.path.join(W, 'shorts', '*', ''))): fix(d, 'short')
for d in sorted(glob.glob(os.path.join(W, 'long', '*', ''))): fix(d, 'long')
print('PUBLISH.md updated in', W)
