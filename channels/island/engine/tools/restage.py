"""Move characters in already-built Shorts / chapters without recompiling (2026-11-26: characters hidden from every angle — Mabel behind
the wreck in S28, by the cave stairs in S10/S15, Pip inside scenery in S39). Positions are the same in short.json and timeline.json, so
both are edited; the mix does not depend on positions, so audio stays as it is (only the picture re-renders).
Usage: restage.py <dir> '<json: { "<shot id or parent>": { "<char>": { "at": [x, z], "to": [x, z] | null, "y": n, "hero": 1 } } }>'"""
import json, os, sys
D = sys.argv[1]; P = json.loads(sys.argv[2]); n = 0
for fn in ('short.json', 'timeline.json'):
    p = os.path.join(D, fn); J = json.load(open(p))
    for sh in J['shots']:
        keys = [sh['id'], sh.get('parent', '')]
        for k, pt in P.items():
            if k not in keys: continue
            for ck, cv in pt.items():
                if ck not in sh['cast']:
                    if 'at' not in cv: continue
                    sh['cast'][ck] = {}   # add a character to the shot (needs at least 'at')
                for a, b in cv.items():
                    if b is None: sh['cast'][ck].pop(a, None)
                    else: sh['cast'][ck][a] = b
                if cv.get('hero'):
                    for o in sh['cast']:
                        if o != ck: sh['cast'][o].pop('hero', None)
                n += 1
    json.dump(J, open(p, 'w'), indent=1, ensure_ascii=False)
print(os.path.basename(D.rstrip('/')), 'restaged', n // 2, 'cast entries')
