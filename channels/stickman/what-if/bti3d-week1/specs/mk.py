"""tiny authoring helpers for IFVERSE specs (BTI 3D). Positions: overlook bus stop: bench seats x 1.4-3.1 (z 5.2 -> snapped), standing z 5.8-6.8, curb z 8.1, road lane z 11.6."""
import json
def P(who, x, z, seq=None, gaze=None, **k):
    d = {"who": who, "at": [x, z], "seq": [list(s) for s in (seq or [(0, "idle", "neutral")])]}
    if gaze is not None: d["gaze"] = gaze
    if 'path' in k: d.pop('at'); d['path'] = [list(p) for p in k.pop('path')]
    d.update(k); return d
def S(name, people, props=None, place="overlook"): return {"name": name, "place": place, "people": people, **({"props": props} if props else {})}
def C(shot, subj, size, az, el, fov, at=None, move=None, **k):
    d = {"shot": shot, "subj": subj if isinstance(subj, list) else [subj], "size": size, "az": az, "el": el, "fov": fov}
    if at is not None: d["at"] = at
    if move: d["move"] = move
    d.update(k); return d
def spec(id, title, series, script, shots, cams, music, emph=(), sfx=(), dips=(), freezes=(), waivers=(), camProps=None, speed=1.05):
    d = {"id": id, "title": title, "series": series, "world": "city", "voice": {"voice": "am_michael", "speed": speed}, "script": script.strip(), "emph": list(emph),
         "shots": shots, "cams": cams, "music": {"file": music, "gain": -28}}
    for k, v in [("sfx", sfx), ("dips", dips), ("freezes", freezes), ("waivers", waivers)]:
        if v: d[k] = [list(x) if not isinstance(x, dict) else x for x in v]
    if camProps: d["camProps"] = camProps
    json.dump(d, open(f"/home/claude/storykit/specs/{id}.json", "w"), indent=1); return d
