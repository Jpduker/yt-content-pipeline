"""Writes ours/storykit/stories/minetown/story.yaml from the shared staging (track24.json) and the harbour film's own story.yaml, and puts the
mine's own (ElevenLabs) voice where our pipeline looks for it, so nothing is recorded again. Run after shared/dump-mine.mjs."""
import json, os, hashlib, re, yaml, shutil, subprocess
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ST = os.path.join(H, "ours", "storykit", "stories"); OUT = os.path.join(ST, "minetown"); B = os.path.join(OUT, "build", "audio"); os.makedirs(B, exist_ok=True)
D = json.load(open(os.path.join(OUT, "track24.json"))); FR = D["frames"]; PH = yaml.safe_load(open(os.path.join(ST, "pink-house", "story.yaml"), encoding="utf-8"))
# the harbour film's houses in their finished colours (winklore/shorts/minetown/town.ts), the assay office in place of the paint shop
COL = ["#d8452e", "#1fa396", "#f58b22", "#2f74d6", "#ff3f97", "#f9c623", "#37ab4b", "#7c52c6", "#ef6a5a", "#f2a53a", "#4fb0d8", "#e85c4a", "#63bb58", "#b565c8", "#f4cf48", "#3f8fd0"]
things = []
for d in PH["world"]["things"]:
    d = dict(d)
    if d.get("kind") == "casa" and d.get("id", "").startswith("c"):
        i = int(d["id"][1:]); d["color"] = COL[i]
        if d.get("sign") == "paint": d["sign"] = "assay"
    things.append(d)
things += [{"id": "jetty2", "kind": "jetty", "at": [34.0, -0.02], "len": 5.6, "w": 1.7, "z": -0.2}, {"kind": "pole", "at": [32.6, -6.1], "h": 2.2}, {"kind": "pole", "at": [35.6, -5.9], "h": 2.0},
           {"kind": "qlamp", "at": [31.0, 0.9]}, {"kind": "qlamp", "at": [44.5, 0.9]}]
LOOK = {
    "miner": {"hat": "cowboy", "hat_col": "#9a6a3a", "band": "#4a2e1a", "shirt": "#f3ead8", "vest": "#c8642e", "hair": "#3a2a22", "hair_style": "short", "moustache": "handlebar", "base": "#3a4a6a", "bodyw": 0.68, "bodyh": 2.05},
    "boone": {"shirt": "#3f7fae", "stripes": "#2a5a82", "hair": "#c8823a", "hair_style": "fringe", "freckles": True, "base": "#3a3a50", "bodyw": 0.74, "bodyh": 2.0},
    "whit": {"hat": "top", "hat_col": "#f4f1ea", "band": "#c8323a", "coat": "#f4f1ea", "coat_kind": "frock", "shirt": "#fff6e6", "tie": "#c8323a", "moustache": "walrus", "hair": "#b8b0a8", "base": "#e8e4dc", "bodyw": 0.76, "bodyh": 2.15},
    "prof": {"hat": "bowler", "hat_col": "#3a2a2e", "coat": "#7a2a32", "coat_kind": "jacket", "shirt": "#f4f0e4", "glasses": "#2a2430", "hair": "#5a4a40", "base": "#2a2430", "bodyw": 0.62, "bodyh": 2.0},
    "otto": {"hat": "straw", "hat_col": "#e2b45a", "band": "#2a5a9a", "shirt": "#2f8aa8", "hair": "#6a4a2a", "moustache": "walrus", "base": "#3a3a2a", "bodyw": 0.7, "bodyh": 2.0},
    "clem": {"shirt": "#f3ead8", "apron": "#2f5a8a", "hair": "#2a2226", "hair_style": "short", "moustache": "handlebar", "base": "#3a3040", "bodyw": 0.8, "bodyh": 2.0},
    "f1": PH["cast"]["folk1"]["look"], "f2": PH["cast"]["fisher1"]["look"], "f3": PH["cast"]["nonna"]["look"], "f4": PH["cast"]["lad"]["look"], "f5": PH["cast"]["folk3"]["look"]}
HT = {"miner": 1.72, "boone": 1.66, "whit": 1.78, "prof": 1.64, "otto": 1.7, "clem": 1.7, "f1": 1.66, "f2": 1.68, "f3": 1.5, "f4": 1.55, "f5": 1.6}
MOOD = {"neutral": "neutral", "smug": "smug", "happy": "happy", "worried": "worried", "shock": "shock", "grin": "grin", "laugh": "laugh", "angry": "angry", "nervous": "worried", "focus": "neutral", "sad": "sad", "wince": "worried"}
cast, act = {}, []
for n in LOOK:
    on, cur, first, last = [], None, None, None
    for f in FR:
        p = next((q for q in f["people"] if q["id"] == n), None)
        if p and cur is None: cur = f["t"]
        if p and first is None: first = p
        if not p and cur is not None: on.append([round(cur, 3), round(f["t"], 3)]); cur = None
        if p:
            m = MOOD.get(p["face"], "neutral")
            if m != last: act.append({"at": round(f["t"], 3), "who": n, "pose": "idle", "mood": m}); last = m
    if cur is not None: on.append([round(cur, 3), D["T"]])
    if not first: continue
    cast[n] = {"look": LOOK[n], "height": HT[n], "at": [round(first["p"][0], 3), round(-first["p"][2], 3)], "mood": MOOD.get(first["face"], "neutral"), "on": on}
act.sort(key=lambda a: a["at"])
S = {"title": "How Mine Salting Worked", "voice": "am_michael", "script": [{"id": "l01", "say": "The mine's own voice is added afterwards (mine/finish_harbour.py)."}],
     "signs": {"assay": {"text": "ASSAY", "bg": "#2a6a8a", "color": "#fff3d8", "border": "#fff3d8", "shape": "shop"}},
     "world": {"base": "harbor", "quay": [-48, 54], "land": 52, "seed": 7, "things": things},
     "light": [{"at": 0, "is": "bright"}, {"at": 20.45, "over": 0, "is": "sunset"}, {"at": 24.25, "over": 0, "is": "gold"}], "wind": "breeze",
     "cast": cast, "act": act, "camera": [{"at": 0, "cut": True, "see": [0, 4, 1.5], "shot": "medium"}]}
open(os.path.join(OUT, "story.yaml"), "w", encoding="utf-8").write("# How Mine Salting Worked in the harbour world: written by shared/make-mine-yaml.py from the kit story's staging (track24.json). Do not edit by hand.\n" + yaml.safe_dump(S, sort_keys=False, allow_unicode=True, width=200))
# the voice: our own words, timed to the picture (the lips follow it); its timing stands in for the one our pipeline would record
L = [dict(S["script"][0])]; sig = hashlib.md5(json.dumps([L, S.get("voice"), None, None], sort_keys=True).encode()).hexdigest()
own = os.path.join(H, "mine", "audio-own"); W = json.load(open(os.path.join(own, "words_timed.json"), encoding="utf-8"))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(own, "vo_timed.wav"), "-ac", "1", "-ar", "24000", "-t", str(D["T"]), "-af", "apad", os.path.join(B, "vo.wav")], check=True)
json.dump([dict(w=w["w"], s=w["s"], e=w["e"], line="l01") for w in W], open(os.path.join(B, "vo_words.json"), "w"), indent=0)
json.dump(dict(sig=sig, T=D["T"], lines=[dict(id="l01", text=L[0]["say"], s=0.0, e=D["T"])]), open(os.path.join(B, "vo_lines.json"), "w"), indent=1)
print(len(cast), "people,", len(act), "mood changes")
