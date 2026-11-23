"""Story-spec gate for Between the Ifs (run BEFORE voicing, again before packing).
usage: story_spec.py <episode dir> [...]      (each dir holds spec.md + script.md)
spec.md = 'key: value' lines ('- item' lines continue a list). Checks the spec is complete and that the SCRIPT keeps the spec's promises:
hook, length, cut points, payoff, cause-and-effect, voice tags, buildable sets/moods, title rules. Prints SPEC-OK / SPEC-FAIL (+ WARN lines)."""
import sys, os, re, json, glob
GENRES = {'superpower', 'villain', 'time', 'second-chance', 'future', 'alt-hero', 'one-choice', 'emotional', 'mystery', 'comedy', 'transformation'}
STRUCTS = {'three-act', 'escalation', 'twist', 'loop', 'in-medias-res', 'reverse', 'multi-pov', 'kishotenketsu', 'heros-journey', 'countdown'}
ENDINGS = {'closure', 'twist', 'loop', 'open-question', 'bittersweet'}
SETS = {'cafe', 'bedroom', 'office', 'canteen', 'train', 'street', 'hall', 'platform', 'lift', 'kitchen', 'stage', 'garden', 'flat', 'studio'}
MOODS = {'mystery', 'tension', 'action', 'wonder', 'hopeful', 'sad', 'triumph', 'playful', 'calm', 'dark', 'epic'}
REQ = ['id', 'format', 'slot', 'title', 'genre', 'structure', 'arc', 'protagonist', 'want', 'obstacle', 'stakes', 'escalation', 'climax', 'ending', 'promise', 'payoff', 'reaction', 'sets', 'moods']
LONG_REQ = ['cut1_end', 'cut2_end', 'midpoint']
WORDS = {'long': (430, 700), 'short': (60, 125)}     # ~150 wpm narration: long 3:00-4:40, short <= ~50 s + 5.2 s outro
def parse_spec(f):
    d, k = {}, None
    for raw in open(f, encoding='utf-8'):
        line = raw.rstrip('\n')
        if not line.strip() or line.lstrip().startswith('#'): continue
        m = re.match(r'^([a-z_0-9]+):\s*(.*)$', line)
        if m: k = m.group(1); v = m.group(2).strip(); d[k] = [] if v == '' else v; continue
        m = re.match(r'^\s*-\s+(.*)$', line)
        if m and k is not None:
            if not isinstance(d[k], list): d[k] = [d[k]] if d[k] else []
            d[k].append(m.group(1).strip())
    return d
def lst(v): return v if isinstance(v, list) else [x.strip() for x in str(v).split(',') if x.strip()]
def script_lines(f):
    out = []
    for raw in open(f, encoding='utf-8'):
        if raw.lstrip().startswith(('#', '>', '~')): continue
        m = re.match(r'^([A-Z][A-Z_0-9]*):\s*(.+)$', raw.strip())   # speaker lines are ALL-CAPS tags; prose notes are ignored
        if m: out.append((m.group(1), m.group(2)))
    return out
def norm(s): return re.sub(r'[^a-z0-9 ]', '', s.lower().replace('’', "'")).strip()
def check(ep):
    bad, warn = [], []
    sf, cf = os.path.join(ep, 'spec.md'), os.path.join(ep, 'script.md')
    if not os.path.exists(sf): return [f'no spec.md'], []
    if not os.path.exists(cf): return [f'no script.md'], []
    S = parse_spec(sf); L = script_lines(cf); text = ' '.join(t for _, t in L); nt = norm(text)
    for k in REQ + (LONG_REQ if S.get('format') == 'long' else []):
        if not S.get(k): bad.append(f'spec missing "{k}"')
    if bad: return bad, warn
    fmt = S['format']
    if fmt not in WORDS: bad.append(f'format must be long|short, got {fmt}')
    if S['genre'] not in GENRES: bad.append(f'genre "{S["genre"]}" not in {sorted(GENRES)}')
    if S['structure'] not in STRUCTS: bad.append(f'structure "{S["structure"]}" not in {sorted(STRUCTS)}')
    if S['ending'] not in ENDINGS: bad.append(f'ending "{S["ending"]}" not in {sorted(ENDINGS)}')
    if len([x for x in str(S['arc']).split('>') if x.strip()]) < 3: bad.append('arc needs >= 3 emotions (a > b > c): no flat videos')
    esc = lst(S['escalation']); need = 3 if fmt == 'long' else 1
    if len(esc) < need: bad.append(f'escalation needs >= {need} steps (each must raise the stakes)')
    for x in lst(S['sets']):
        if x not in SETS: bad.append(f'set "{x}" does not exist (have: {", ".join(sorted(SETS))}); build it first or pick another')
    for x in lst(S['moods']):
        if x not in MOODS: bad.append(f'music mood "{x}" does not exist ({", ".join(sorted(MOODS))})')
    title = S['title']
    if len(title) > 70: bad.append(f'title {len(title)} chars > 70')
    if fmt == 'long' and not title.startswith('What If'): bad.append('long-form title must start "What If"')
    # script keeps the spec's promises
    if not L: return bad + ['script has no spoken lines'], warn
    tags = {t for t, _ in L}
    for t in tags:
        if not re.fullmatch(r'[A-Z]+', t): bad.append(f'voice tag "{t}" must be [A-Z]+ (build_voice drops others)')
    vj = os.path.join(ep, 'voice', 'voice.json')
    if os.path.exists(vj):
        miss = tags - set(json.load(open(vj))['voices'])
        if miss: bad.append(f'no voice for tags {sorted(miss)}')
    hook = L[0][1]; hw = len(hook.split())
    if hw > 22: bad.append(f'hook (first line) is {hw} words: must land in ~5 s (<= 22 words)')
    if re.match(r'(?i)(in this video|today we|have you ever wondered|let me tell you)', hook): bad.append('hook opens with a throat-clear; open on the impossible thing or the stakes')
    n = len(text.split()); lo, hi = WORDS.get(fmt, (0, 9999))
    if not lo <= n <= hi: bad.append(f'{n} spoken words, {fmt} needs {lo}-{hi}')
    for k in ['payoff'] + (['cut1_end', 'cut2_end', 'midpoint'] if fmt == 'long' else []):
        q = norm(str(S[k]).strip('"'))
        if q and q not in nt: bad.append(f'{k} "{S[k]}" is not a line in the script')
    if fmt == 'long':
        pos = {k: nt.find(norm(str(S[k]).strip('"'))) for k in ['cut1_end', 'midpoint', 'cut2_end', 'payoff']}
        if all(v >= 0 for v in pos.values()):
            if not pos['cut1_end'] < pos['cut2_end']: warn.append('cut-1 should end before cut-2')
            if pos['payoff'] < len(nt) * .6: warn.append('payoff sits before the last 40 % of the story')
    turns = len(re.findall(r'\b(but|so|until|then|because|except|instead)\b', text, flags=re.I))
    if turns < (6 if fmt == 'long' else 2): warn.append(f'only {turns} turn-words (but/so/until/then…): check every beat CAUSES the next (not "and then")')
    if '?' not in L[-1][1] and S['ending'] != 'twist' and fmt == 'long': warn.append('long-form usually ends on the viewer question (comments)')
    return bad, warn
if __name__ == '__main__':
    fails = 0
    for ep in sys.argv[1:]:
        bad, warn = check(ep.rstrip('/'))
        print(('SPEC-OK ' if not bad else 'SPEC-FAIL ') + ep + ('' if not bad else ': ' + '; '.join(bad)))
        for w in warn: print('  WARN ' + w)
        fails += bool(bad)
    sys.exit(1 if fails else 0)
