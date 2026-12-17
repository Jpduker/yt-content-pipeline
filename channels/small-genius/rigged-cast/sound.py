"""voice, one quiet music bed, real recorded effects -> build/audio/mix.wav (python sound.py). Footsteps come from the acting itself: one for every foot that lands."""
import os, sys, json, shutil, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); import finish as FN; from skel import IX
import settings, mix
B = H + "/build"; os.makedirs(B + "/audio", exist_ok=True); D = json.load(open(H + "/audio/words.json", encoding="utf-8")); F = json.load(open(H + "/film/30/film.json")); T = F["nf"] / F["fps"]
LIB = json.load(open(settings.KIT + "/library/sfx.json")); S = H + "/sounds/"; CUES = []
def cue(name, t, db=None, ln=None, pan=0, hz=None, st=None, fade=None):
    if name in LIB: c = dict(LIB[name]); c["file"] = os.path.join(settings.SOUNDS, c["file"])
    else: c = dict(file=S + name + ".wav", st=0, len=1.0, db=-16, fade=[.002, .05])
    CUES.append(dict(name=name, file=c["file"], st=c["st"] if st is None else st, len=ln or c["len"], t=t, db=c["db"] if db is None else db, fade=fade or c["fade"], pan=pan, hz=hz))
def short(name, t, db, **k): cue(name, t, db, ln={"clock_tick": .17, "tick_0": .019}.get(name, .22 if name.startswith(("drop", "latch", "clunk")) else .44), fade=[.001, .04], **k)
# the paint job
for i, t in enumerate((.25, 1.05, 2.1, 2.9)): cue("swish_0", t, -27, .55, hz=1800, fade=[.1, .2])
cue("oar_stroke", 4.3, -24); cue("water", 5.2, -23, 1.75, fade=[.1, .25]); short("drop_1", 3.55, -22); short("drop_3", 7.0, -22); short("drop_0", 9.6, -24)
# one strange rule
cue("click", 15.0, -22); cue("bang_hollow", 17.93, -19, hz=2600); short("latch_0", 18.0, -19); cue("clang", 18.35, -23, hz=3000)
for t in np.arange(20.0, 22.0, .5): short("clock_tick", float(t), -19)
short("slam_2", 25.45, -22, hz=1500); cue("clang", 28.75, -21, hz=3000)
# the arm wrestle
short("slam_0", 34.80, -9); cue("thud", 34.80, -9, hz=900); short("clunk_3", 35.0, -20); cue("whoosh", 34.5, -22, .5)
# the pink jails
cue("birds", 39.15, -27, 4.5); cue("engine", 39.2, -27, 2.2, hz=1600); cue("horn", 39.35, -27); [short("drop_%d" % i, 41.45 + .52 * i, -21) for i in range(4)]
# the night
cue("crickets", 43.67, -31, 11.4, fade=[.3, .4]); [short("clock_tick", float(t), -24) for t in np.arange(43.9, 47.2, 1.0)]; [short("clock_tick", float(t), -18) for t in (45.6, 46.1, 46.6, 47.1)]
short("latch_0", 52.3, -17); cue("bang_hollow", 52.78, -16, hz=2600); cue("clang", 52.4, -22, hz=3000)
for i in range(5): short("clunk_%d" % (i % 5), 53.06 + .208 * i, -17)
cue("bang_hollow", 54.05, -10); short("slam_4", 54.06, -10); cue("thud", 54.08, -10, hz=1200); [short("drop_%d" % (i % 5), 54.42 + .09 * i, -22) for i in range(6)]
# the limit
short("drop_2", 56.2, -23); cue("birds", 59.5, -32, 5.3)
for t in np.arange(62.55, 63.6, .25): short("clock_tick", float(t), -18)
cue("click", 63.62, -17); cue("swish_0", 64.88, -16, .5, hz=5000); cue("swish_0", 65.02, -20, .5, hz=5000); cue("thud", 65.0, -15, hz=700)
# steps: the moment a foot comes down
n = 0
for s in F["shots"]:
    if s["light"] == "office": continue
    z = np.load(H + "/film/30/%02d.npz" % s["i"])
    for k, w in enumerate(s["actors"]):
        p = z["p%d" % k]; C = z["C"]; walk = np.linalg.norm(np.diff(p[:, IX["pelvis"]][:, [0, 2]], axis=0), axis=1) * 30
        for sd in "lr":
            y = p[:, IX["ball_" + sd], 1]; lo = y.min() + .035; last = -9
            for j in range(2, len(y) - 1):
                if y[j] < lo <= y[j - 1] and j - last > 7 and walk[max(0, j - 4):j + 2].mean() > .35:
                    q = p[j, IX["pelvis"]]; e, l = C[j, :3], C[j, 3:6]; f = (l - e) / np.linalg.norm(l - e); r = np.cross(f, [0, 1, 0]); d = float((q - e) @ f); x = float((q - e) @ r) / max(.5, d)
                    if d < .3 or abs(x) > .6: continue
                    short("foot_%d" % (n % 5), (s["f0"] + j) / 30, (-19 if w == "tank" else -23) - 1.2 * max(0, d - 4), pan=max(-.5, min(.5, x)), hz=900 if w == "tank" else 2600); n += 1; last = j
# hand-over to the mixer and to the captions
shutil.copy(H + "/audio/vo.wav", B + "/audio/vo.wav"); json.dump(D["words"], open(B + "/audio/vo_words.json", "w")); json.dump(dict(lines=[dict(id=l["i"], s=l["s"], e=l["e"], text=l["text"]) for l in D["lines"]]), open(B + "/audio/vo_lines.json", "w"))
music = [f for r, _, fs in os.walk(settings.MUSIC) for f in [os.path.join(r, x) for x in fs] if "Tiptoe" in f and f.endswith(".mp3")][0]
json.dump(dict(nf=round(T * 24), fps=24, camera=[dict(f=round(s["f0"] / 30 * 24) + 1, cut=True) for s in F["shots"]], sound=dict(cues=CUES, music=dict(file=music, st=0, db=-18, dips=[[36.5, 37.45, .12], [43.75, 47.2, .7], [54.05, 54.9, .35], [63.6, 64.9, .15]]))), open(B + "/film.json", "w"), indent=1)
l, p, msg = mix.run(B); print("%d sounds, %d of them steps, %.1f LUFS, peak %.1f dB" % (len(CUES), n, l, p)); [print(" ", m) for m in msg]
