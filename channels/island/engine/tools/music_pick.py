"""Give a compiled Short its real music cue and real ambience (2026-11-25).
Music: a YouTube Audio Library track chosen by the Short's mood (rotating so neighbours differ), cut so that one of the track's measured
swells (library/music/music_parts.json, from listen_parts.py) lands on the story's turn: the shot after the longest pause in the second
half, or the last shot. The mixer keeps it 22-28 dB under the narrator and lets it rise only in real pauses, the question and the outro.
Ambience: harbour/village by day → 'harbour' (water lapping); the wreck → 'rocks' (waves, automatic); night/dusk exteriors → 'creaks'
(wind); the cave keeps its own bed. Usage: music_pick.py <short_dir> [<short_dir> …]"""
import sys, os, json, hashlib
PARTS = json.load(open(os.environ.get('ISLAND_PARTS', '/home/claude/island/music_parts.json')))
BYNAME = { os.path.splitext(r['file'])[0]: r for r in PARTS }
POOL = {
  'mystery': ['Foggy - Nat Keefe', 'Searching - Nat Keefe', 'Wandering - Nat Keefe', 'Missing Persons - Jeremy Blake'],
  'day':     ['Floating Lanterns - The Mini Vandals', 'Ghibli Station - The Mini Vandals', 'Tiptoe - Nat Keefe'],
  'dusk':    ['Night Falls - Everet Almond', 'Foggy - Nat Keefe', 'Wandering - Nat Keefe'],
  'tense':   ['Curse Of Old - Density & Time', 'Body of Water - TrackTribe', 'Missing Persons - Jeremy Blake'],
  'dread':   ['Curse Of Old - Density & Time', 'Body of Water - TrackTribe'],
  'sad':     ['Kayak - The Grey Room _ Density & Time', 'A Distant Call - Dan _Lebo_ Lebowitz, Tone Seeker'],
}
VILLAGE = lambda x, z: -14 < x < 16 and -7 < z < 17

def pick(d):
    S = json.load(open(os.path.join(d, 'short.json'))); T = json.load(open(os.path.join(d, 'timeline.json')))
    mood = (S.get('music') or {}).get('mood', 'mystery'); mood = mood if mood in POOL else 'mystery'
    # (no keyword override: the mood is the writer's choice in short.json)
    pool = POOL[mood]; n = int(S["code"][1:]) if S["code"][1:].isdigit() else int(hashlib.md5(S["code"].encode()).hexdigest(), 16)   # consecutive parts get different tracks
    name = pool[n % len(pool)]; r = BYNAME[name]; DUR = T['shots'][-1]['b'] + 4.8
    # the turn: the shot after the longest pause in the second half of the narration
    vos = [(v['t'], s) for s in T['shots'] for v in s['vo']]; half = DUR * .4; turn = T['shots'][-1]['a']; best = -1
    for i in range(1, len(vos)):
        gap = vos[i][0] - vos[i - 1][0]
        if vos[i][0] > half and gap > best: best, turn = gap, vos[i][1]['a']
    swells = sorted(set(r['swells_at'] + [b for b in r['B']['novelty_bounds'] if b > 5]))
    ok = [s for s in swells if s - turn >= 0 and s - turn + DUR <= r['duration'] - 1]
    if ok: hit = [round(turn, 2), ok[n % len(ok)]]
    else: hit = [round(turn, 2), round(min(r['duration'] - DUR - 1, turn + 8), 2)]
    folder = r['folder']
    S['music'] = dict(S.get('music') or {}, mood=mood, track=f"yt-audio-library/{folder}/{r['file']}", hit=hit, fadeIn=.8,
                      credit=f"{name.replace(' - ', ' · ')} · YouTube Audio Library")
    for sh in S['shots']:
        if sh.get('amb'): continue
        hero = next((k for k, sp in sh.get('cast', {}).items() if sp.get('hero')), None); sp = sh['cast'].get(hero) if hero else None
        x, z = (sp['at'][0], sp['at'][1]) if sp else (0, 99)
        if sh['time'] == 'cave': continue
        if 'wreck' in (sh.get('props') or []): continue   # 'rocks' automatically
        if sh['time'] in ('day', 'dawn') and VILLAGE(x, z): sh['amb'] = 'harbour'
        elif sh['time'] in ('night', 'dusk', 'storm'): sh['amb'] = 'creaks'
    json.dump(S, open(os.path.join(d, 'short.json'), 'w'), indent=1, ensure_ascii=False)
    print(S['code'], mood, '→', name, 'hit', hit)

if __name__ == "__main__":
    for d in sys.argv[1:]: pick(d)
