"""THE FILM: every shot, who is in it, what they do with body, hands and face, every prop, every camera. Both pipelines play exactly this.
python film.py          -> film/24/*.npz (ours) + film/30/*.npz (kit 1) + film/film.json        Times are seconds of the voice track."""
import os, sys, json, math, zlib, numpy as np
import perform as P
from perform import Act, handR, ease, rot, IX, PI
from skel import Skel
import faces
H = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(H + "/audio/words.json")); WORDS = D["words"]; END = round(D["dur"] * 24) / 24
CELLS = list(faces.LOOK) + ["say_a", "say_e", "say_o", "drowsy", "dry_a"]; FX = {n: i for i, n in enumerate(CELLS)}
CELLDEF = [faces.LOOK[k] for k in faces.LOOK] + [dict(mouth="a", lift=.25), dict(mouth="e", lift=.25), dict(mouth="o", lift=.25), dict(open=.28, mouth="wavy", brow=-.7, lift=.2, flush=1.5), dict(open=.45, mouth="e", brow=-.1)]
SHOTS = []; WIDE = 1.27; V = lambda *a: np.array(a, float)
def Ry(a): a = np.radians(a); return np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
def Rx(a): a = np.radians(a); return np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]])
def Rz(a): a = np.radians(a); return np.array([[np.cos(a), -np.sin(a), 0], [np.sin(a), np.cos(a), 0], [0, 0, 1]])
def loc(x, z, f): R = Ry(f); return lambda a, b, c: R @ V(a, b, c) + V(x, 0, z)      # a point in front of somebody: (to their left, up, forward)
def dirs(f): R = Ry(f); return lambda a, b, c: R @ V(a, b, c)
def TH(f, sd, pitch=0, up=0):      # a hand ahead of the body with the thumb up, as if round a handle
    d = dirs(f); e = 1 if sd == "l" else -1; return handR(d(0, math.sin(math.radians(pitch)), math.cos(math.radians(pitch))), d(e, up, 0), sd)


class Shot:
    def __init__(s, t0, sets, light, cam, key=None, tight=False): s.t0 = t0; s.sets = sets; s.light = light; s.cam = cam if tight else [(c[0], c[1], c[2], math.degrees(2 * math.atan(WIDE * math.tan(math.radians(c[3]) / 2)))) for c in cam]; s.acts = []; s.props = []; s.key = key; SHOTS.append(s)
    def a(s, who, **k): a = Act(who, **k); s.acts.append(a); return a
    def p(s, g, m, k=1.0, vis=None, cell=None): s.props.append(dict(g=g, m=m, k=k, vis=vis, cell=cell)); return s
    def held(s, g, act, sd, B="grip", off=(0, 0, 0), k=1.0, turn=None, vis=None, also=None):
        """something in a hand. grip: its Y runs along the fist towards the thumb, its Z points where the fingers point"""
        e = 1 if sd == "l" else -1; B = {"grip": np.stack([np.cross(V(0, 0, 1), V(e, 0, 0)), V(0, 0, 1), V(e, 0, 0)], 1), "palm": np.stack([V(0, 0, e), V(e, 0, 0), V(0, -1, 0)], 1)}[B] if isinstance(B, str) else B
        if turn is not None: B = B @ turn
        def f(ts, act=act, off=V(*off)):
            i = IX["hand_" + sd]; Q = act.R[:, i] @ act.sk.R0[i].T; z = act.sk.size; c = act.palm(sd) + np.einsum("tij,j->ti", Q, V(0, -.030 * z, 0)); R = Q @ B; return c + np.einsum("tij,j->ti", R, off * k), R
        s.p(g, f, k, vis)
        for g2, R2 in also or []: s.p(g2, lambda ts, R2=R2: (lambda c, R: (c, R @ (R2(ts) if callable(R2) else R2)))(*f(ts)), k, vis)
    def facing(s, g, act, sd, R, off=(0, 0, 0), k=1.0, also=None):
        """held, but always turned the way R says (a watch that faces us)"""
        def f(ts): z = np.broadcast_to(R, (len(ts), 3, 3)); return act.palm(sd) + V(*off), z
        s.p(g, f, k)
        for g2, R2 in also or []: s.p(g2, lambda ts, R2=R2: (f(ts)[0], f(ts)[1] @ R2(ts)), k)
    def bird(s, kind, pos, yaw, beat=9.0, amp=52, pitch=0, fold=None, k=1.0, phase=0):
        """body and two wings that beat. fold(t) 1 = wings closed"""
        def base(ts): p = np.array([pos(t) for t in ts]) if callable(pos) else np.tile(V(*pos), (len(ts), 1)); y = np.array([yaw(t) for t in ts]) if callable(yaw) else np.full(len(ts), yaw); q = np.array([pitch(t) for t in ts]) if callable(pitch) else np.full(len(ts), float(pitch)); return p, np.stack([Ry(a) @ Rx(b) for a, b in zip(y, q)])
        def wing(e):
            def f(ts):
                p, R = base(ts); w = np.zeros(len(ts)) if fold is None else np.array([fold(t) for t in ts]); a = (12 + amp * np.sin(2 * PI * beat * ts + phase)) * (1 - w) + w * -62; sw = w * 72; W = np.stack([Rz(e * x) @ Ry(e * y) for x, y in zip(a, sw)]); z = k * (.34 if kind == "spar" else 1); return p + np.einsum("tij,j->ti", R, V(e * .075 * z, .045 * z, .03 * z)), R @ W
            return f
        s.p(kind, lambda ts: base(ts), k); vz = None if fold is None or kind != "spar" else (lambda t: fold(t) < .5); s.p(kind + "L", wing(1), k, vis=vz); s.p(kind + "R", wing(-1), k, vis=vz)
def st(p, R=np.eye(3)): return lambda ts: (np.tile(V(*p), (len(ts), 1)), np.broadcast_to(R, (len(ts), 3, 3)))
def mv(f, R=np.eye(3)): return lambda ts: (np.array([f(t) for t in ts], float), np.stack([R(t) if callable(R) else R for t in ts]))
def spin(deg): return lambda ts: np.stack([Rz(-deg(t)) for t in ts])
E = lambda t, a, b: float(ease((t - a) / (b - a)))
W_ = lambda txt, n=0: [w["s"] for w in WORDS if w["w"].lower().strip(".,?!") == txt][n]      # when a word starts


# ---------------------------------------------------------------- the block and its moving parts
CB = ["block", "ceil", "cellfix"]
def cell(s, skin="cpink", door=0.0, led=0, bench=True, front=True, benchat=None):
    s.sets = s.sets + [skin, "cellsign"] + (["cellfront"] if front else [])
    if front: s.p("door", mv(lambda t: (.05 + 1.2 * (door(t) if callable(door) else door), 0, .075)))
    s.p("led", st((0, 0, 0)), cell=led)
    if bench: s.p("bench", st((-1.18, 0, -1.75)))
def strip(s, x, w, h0, h1, t0, t1, wall="back"):
    R = {"back": np.eye(3), "left": Ry(90), "right": Ry(-90)}[wall]; p = {"back": (x, .02, -3.392), "left": (-1.447, .02, x), "right": (1.447, .02, x)}[wall]
    s.p("stripw", st(p, R), k=lambda t: (w, max(.02, h0 + (h1 - h0) * E(t, t0, t1)), 1))
def roll(y0, y1, per, t0=0): return lambda t: y0 + (y1 - y0) * (.5 - .5 * math.cos(2 * PI * (t - t0) / per))
def painter(s, who, x, z, face, per=.95, ph=0, mood="bored", lo=.85, hi=1.75, side="r", **k):
    q = loc(x, z, face); y = roll(lo, hi, per, ph); e = -1 if side == "r" else 1; o = "l" if side == "r" else "r"; f = k.pop("fwd", .40)
    a = s.a(who, clip="idle-subtle", at=(x, z), face=face, start=20 + 7 * ph, hands={side: [(-9, lambda t: q(e * .16, y(t), f), lambda t: TH(face, side, 35 * (y(t) - lo) / (hi - lo) - 12))], o: [(-9, lambda t: q(-e * .02, y(t) - .20, f - .07), lambda t: TH(face, o, 30 * (y(t) - lo) / (hi - lo) - 10))]}, fingers={"r": "grip", "l": "grip"}, look=lambda t: q(0, y(t) + .2, 1.4), lean=[(-9, 4)], mood=mood, **k); s.held("roller", a, side, turn=Rx(62)); return a


# ================================================================ 1
s = Shot(0.0, CB, "cell", [(0, (-.55, 1.62, 1.45), (.22, 1.30, -2.6), 46), (1.85, (-.45, 1.52, .85), (.24, 1.30, -2.6), 46)], key=1.0); cell(s, "cgrey", front=False)
for i in range(6): strip(s, -1.25 + .5 * i, .52, 0 if i > 2 else 2.86, 2.86, -.9 + .30 * i, .0 + .30 * i)
for i in range(7): strip(s, -.25 - .5 * i, .52, 2.86, 2.86, 0, 1, "left")
for i in range(6): strip(s, -.9 - .5 * i, .52, .3 + .25 * ((i * 7) % 4), .9 + .4 * ((i * 5) % 4), 0, 1.8, "right")
painter(s, "bob", .30, -2.72, 180, per=.80, mood="bored", lo=.8, hi=1.72); painter(s, "finn", .88, -1.75, 90, per=.92, ph=.4, mood="bored"); s.p("bucket", st((-.50, 0, -2.3)))
# ================================================================ 2
s = Shot(1.85, CB, "cell", [(1.85, (-.55, 1.45, .75), (.62, 1.22, -1.5), 40), (3.3, (-.42, 1.42, .45), (.66, 1.26, -1.5), 39)], key=2.7); cell(s, front=False)
q = loc(.62, -1.75, 48); a = s.a("doc", clip="idle-listening", at=(.62, -1.75), face=48, lean=9, hands={"r": [(0, q(-.12, 1.05, .30), None), (2.05, V(1.30, 1.34, -1.30), TH(60, "r", 30), .22)], "l": [(0, q(.22, .98, .20), TH(48, "l", 40))]}, fingers={"r": "hold", "l": "grip"}, look=[(0, (1.45, 1.35, -1.2)), (2.85, (-.35, 1.45, .7), .8)], mood=[(0, "think"), (2.85, "grin")], nod=[(0, 0), (2.8, 9, .12), (2.95, -2, .15)]); s.facing("swatch", a, "r", Ry(-72), (.02, .10, .02)); s.held("clip", a, "l", turn=Ry(0))
b = s.a("bob", clip="idle-a", at=(-.25, -2.45), face=58, look=(1.4, 1.4, -1.2), mood="bored", tilt=-8, hands={"r": [(0, loc(-.25, -2.45, 58)(-.30, .95, .22), TH(58, "r", 10))]}, fingers={"r": "grip"}); s.held("roller", b, "r")
# ================================================================ 3
SH = ["shop"]
s = Shot(3.3, SH, "shop", [(3.3, (.75, 1.62, 2.75), (0, 1.22, -.8), 36), (5.2, (.45, 1.50, 2.25), (0, 1.22, -.75), 36)], key=4.4); s.p("gallon", st((.06, .88, -.24))); s.p("gfillw", st((.06, 1.055, -.24))); s.p("stick", st((.40, .885, -.12), Rz(90)))
a = s.a("doc", clip="idle-a", at=(0, -.95), face=0, lean=[(0, 3), (4.2, 12, .5)], hands={"r": [(0, V(-.27, 1.30, -.50), TH(0, "r", 15)), (4.45, V(-.09, 1.30, -.30), lambda t: handR((E(t, 4.6, 5.05) * .25, -.1, 1), (-1 + E(t, 4.6, 5.05) * .5, .15 + E(t, 4.6, 5.05) * 1.2, 0), "r"), .4)], "l": [(0, V(.24, .95, -.40), handR((-.35, -.1, 1), (.3, 1, 0), "l")), (3.55, V(.13, 1.33, -.48), handR((-.2, .9, .4), (.6, .0, 1), "l"), .3), (4.45, V(.20, 1.02, -.30), handR((-.5, -.1, .9), (1, .4, 0), "l"), .35)]}, fingers={"r": "hold", "l": [(-9, "hold"), (3.5, "point"), (4.45, "hold")]}, look=[(0, V(-.27, 1.32, -.4), .8), (4.4, V(.04, 1.0, -.2))], mood=[(0, "strict"), (3.9, "think"), (4.5, "strain"), (4.95, "think")], tilt=[(0, 0), (3.6, 9, .3), (4.4, 0, .3)])
s.held("pint", a, "r", off=(0, -.05, .03), k=1.3)
# ================================================================ into
s = Shot(5.2, SH, "shop", [(5.2, (.02, 1.62, .10), (.05, 1.03, -.22), 38), (6.92, (.05, 1.50, .00), (.06, 1.03, -.23), 36)], key=5.8, tight=True)
s.p("gallon", st((.06, .88, -.24))); s.p("gfillw", st((.06, 1.055, -.24)), vis=lambda t: t < 6.35); s.p("gfillp", st((.06, 1.056, -.24)), vis=lambda t: t >= 6.35); s.p("swirl", mv(lambda t: (.06, 1.0585, -.24), lambda t: Ry(-560 * max(0, t - 5.3) ** 1.2)), k=lambda t: (.2 + .8 * E(t, 5.25, 5.9), 1, .2 + .8 * E(t, 5.25, 5.9)), vis=lambda t: 5.28 < t < 6.5)
s.p("stream", mv(lambda t: (-.005, 1.265, -.255)), k=lambda t: (1, .21, 1), vis=lambda t: t < 5.95)
ang = lambda t: 9.5 * max(0, t - 5.95)
a = s.a("doc", clip="idle-a", at=(0, -.95), face=0, lean=14, hands={"r": [(0, V(-.10, 1.30, -.30), handR((.25, -.1, 1), (-.5, 1.3, 0), "r")), (5.95, V(-.30, 1.10, -.42), TH(0, "r", 0), .3)], "l": [(0, V(.26, 1.20, -.30), TH(0, "l", 0)), (5.8, lambda t: V(.09 + .035 * math.cos(ang(t)), 1.285, -.25 + .035 * math.sin(ang(t))), handR((-.35, -.25, 1), (1, .25, .2), "l"), .22)]}, fingers={"r": "hold", "l": "grip"}, look=V(.06, 1.0, -.22), mood=[(0, "strain"), (6.2, "happy")]); s.held("pint", a, "r", off=(0, -.05, .03), k=1.3); s.p("stick", lambda ts, a=a: (np.stack([np.array([.06 + (.075 if t > 5.95 else .2) * math.cos(ang(t)) * .6, 1.0 + .14 * (1 - E(t, 5.8, 6.0)), -.24 + .045 * math.sin(ang(t))]) for t in ts]), np.stack([Rz(-9 + 5 * math.cos(ang(t))) @ Rx(5 * math.sin(ang(t))) for t in ts])))
# ================================================================ 4
s = Shot(6.92, CB, "cell", [(6.92, (.0, 1.75, 2.35), (0, 1.22, -2.0), 47), (9.15, (.0, 1.62, 1.75), (0, 1.22, -2.0), 47)], key=8.2); cell(s, "cwrong", front=False)
for i, (h0, h1) in enumerate(((2.86, 2.86), (2.0, 2.86), (.6, 2.2), (0, 0), (.5, 2.3), (2.86, 2.86))): strip(s, -1.25 + .5 * i, .52, h0, h1, 6.9, 8.9)
painter(s, "finn", -.42, -2.74, 180, per=.72, mood="worried"); painter(s, "bob", .55, -2.74, 180, per=.66, ph=.3, mood="annoyed"); s.p("bucket", st((1.05, 0, -2.2))); s.p("tray", st((-1.0, 0, -1.0)), vis=lambda t: False)
q = loc(.05, -.95, 176); a = s.a("doc", clip="idle-talking", at=(.05, -.95), face=176, hands={"r": [(0, q(-.28, 1.28, .42), handR(dirs(176)(-.2, .15, 1), (0, 1, 0), "r")), (7.6, q(-.46, 1.50, .30), handR(dirs(176)(-.5, .5, 1), (0, 1, .2), "r"), .16), (8.05, q(-.16, 1.16, .48), handR(dirs(176)(.2, -.2, 1), (0, 1, 0), "r"), .16), (8.5, q(-.46, 1.50, .30), handR(dirs(176)(-.5, .5, 1), (0, 1, .2), "r"), .16)], "l": [(0, q(.20, 1.0, .20), TH(176, "l", 45))]}, fingers={"r": "point", "l": "grip"}, mood="strict", hop=[(0, 0), (7.6, .03, .1), (7.8, 0, .1), (8.5, .03, .1), (8.7, 0, .1)]); s.held("clip", a, "l")
# ================================================================ 5
s = Shot(9.15, CB, "cell", [(9.15, (-.50, 1.50, .20), (.80, 1.25, -1.6), 43), (11.25, (-.35, 1.45, -.02), (.85, 1.25, -1.6), 42)], key=10.4); cell(s, "cwrong", front=False); q = loc(.74, -1.40, 70)
a = s.a("doc", clip="idle-listening", at=(.74, -1.40), face=[(0, 78), (10.2, 15, .4)], lean=[(0, 12), (10.2, 0, .4)], hands={"r": [(0, V(1.36, 1.36, -1.22), TH(78, "r", 30)), (10.15, V(.52, 1.34, -.98), TH(15, "r", 60), .35)], "l": [(0, q(.20, .98, .20), TH(70, "l", 30)), (10.35, V(1.12, 1.22, -1.02), handR((.35, .5, .6), (.5, -.6, .4), "l"), .28)]}, fingers={"r": "hold", "l": "relax"}, look=[(0, (1.45, 1.35, -1.3)), (10.2, (-.3, 1.4, .1), .75)], turn=[(0, 0), (10.35, 14, .14), (10.52, -14, .16), (10.70, 14, .16), (10.88, -8, .16), (11.05, 0, .14)], mood=[(0, "think"), (9.7, "shock"), (10.25, "strict")]); s.facing("swatch", a, "r", Ry(-60), (.0, .12, .03))
b = s.a("finn", clip=[(-9, "idle-subtle"), (10.2, "tired-hunched", 0, .8)], at=(.22, -2.75), face=20, look=[(0, (1.4, 1.4, -1.2)), (10.6, None)], mood=[(0, "worried"), (10.35, "sad")], fingers={"r": "grip"}); s.held("roller", b, "r", turn=Rx(20))
# ================================================================ 6
s = Shot(11.25, CB + ["front"], "cell", [(11.25, (.05, 1.42, 1.15), (.0, 1.16, -1.5), 43), (12.62, (.02, 1.38, .75), (.0, 1.18, -1.5), 43)], key=12.0); cell(s, front=False)
for who, x, z, f, md, g in (("bob", -.40, -1.55, 8, "bored", 4), ("finn", .42, -1.65, -8, "drowsy", 30)):
    e = loc(x, z, f); a = s.a(who, clip="idle-a", at=(x, z), face=f, start=g, hands={"r": [(0, e(-.30, .86, .24), TH(f, "r", 5))]}, fingers={"r": "grip", "l": "relax"}, look=[(0, (0, 1.45, 2))], mood=md, shrug=[(0, 0), (11.75 + g * .006, 9, .25), (12.15 + g * .006, -5, .35)], nod=[(0, 2), (12.1, 8, .4)]); s.held("roller", a, "r")
s.p("bucket", st((.02, 0, -1.25)))
# ================================================================ 
s = Shot(12.62, CB + ["front"], "cell", [(12.62, (-.02, 1.45, .15), (-.22, 1.32, -1.55), 36), (14.12, (-.08, 1.44, -.05), (-.24, 1.33, -1.55), 35)], key=13.3); cell(s, front=False)
e = loc(-.40, -1.55, 8); a = s.a("bob", clip="idle-a", at=(-.40, -1.55), face=8, start=20, hands={"r": [(0, e(-.30, .86, .24), TH(8, "r", 5))], "l": [(0, e(.22, .98, .22), None), (12.85, e(.42, 1.22, .26), handR(dirs(8)(.8, .25, .6), dirs(8)(.2, -1, .1), "l"), .22), (13.75, e(.26, .95, .20), None, .3)]}, fingers={"r": "grip", "l": "relax"}, look=[(0, (.0, 1.45, 1.2), .8), (13.45, (-1.4, 2.0, -.4), .6)], mood="bored", says="bob", tilt=[(0, 0), (12.8, -8, .25), (13.6, 6, .3)]); s.held("roller", a, "r")
b = s.a("finn", clip="idle-a", at=(.42, -1.65), face=-8, start=44, hands={"r": [(0, loc(.42, -1.65, -8)(-.30, .86, .24), TH(-8, "r", 5))]}, fingers={"r": "grip"}, look=[(0, None), (13.0, (a, "head", (0, .1, 0)), .9)], mood=[(0, "drowsy"), (13.3, "smirk")]); s.held("roller", b, "r")
# ================================================================ 7
s = Shot(14.12, CB, "block", [(14.12, (-.75, 1.72, 4.35), (.12, 1.38, .9), 40), (16.1, (-.50, 1.62, 3.75), (.12, 1.38, .9), 40)], key=15.3); cell(s, led=0); q = loc(.35, .85, -10)
a = s.a("doc", clip="idle-talking", at=(.35, .85), face=-10, hands={"r": [(0, q(-.24, 1.0, .24), None), (14.85, q(-.30, 1.62, .22), handR((0, 1, .05), dirs(-10)(-.25, 0, -1), "r"), .22)], "l": [(0, q(.22, 1.20, .30), handR(dirs(-10)(-.2, .8, .2), dirs(-10)(.1, 0, -1), "l"))]}, fingers={"r": [(-9, "relax"), (14.8, "point")], "l": "hold"}, look=(-.35, 1.45, 2.6), mood=[(0, "strict")], says="rule", hop=[(0, 0), (14.95, .025, .12), (15.15, 0, .15)], lean=[(0, 0), (14.9, 6, .3)]); s.facing("watch", a, "l", Ry(-12), (.02, .05, .115), 1.35, also=[("whand", spin(lambda t: 6 * t))])
b = s.a("bob", clip="idle-foldarms", at=(-.72, 1.95), face=152, look=(a, "head", (0, .12, 0)), mood="strict", tilt=[(0, 0), (15.3, 10, .4)]); c = s.a("finn", clip="idle-a", at=(.95, 2.15), face=205, look=(a, "head", (0, .12, 0)), mood=[(0, "calm"), (15.4, "worried")], hands={"r": [(0, loc(.95, 2.15, 205)(-.22, .9, .15), None), (15.35, loc(.95, 2.15, 205)(-.20, 1.40, .17), None, .3)]})
# ================================================================ 8
s = Shot(16.1, CB, "block", [(16.1, (-1.05, 1.72, 4.9), (.35, 1.22, .2), 41), (18.0, (-.85, 1.62, 4.35), (.40, 1.22, .0), 41)], key=17.1); cell(s, door=lambda t: 1 - E(t, 17.45, 17.95), led=0)
a = s.a("eddie", at=(2.35, 1.35), face=-90, walk=[dict(path=[(2.35, 1.35), (.62, 1.25), (.58, -1.5)], t0=15.75, t1=18.2, clip="walk-cautious", r=.5, ease=.08)], mood=[(0, "worried")], look=[(0, (.6, 1.5, -1.5)), (17.2, (-.9, 1.6, -2.5))])
b = s.a("rosa", at=(1.72, .62), face=-35, clip="idle-a", look=(a, "head"), mood="strict", hands={"r": [(0, lambda t: V(.12 + 1.2 * (1 - E(t, 17.45, 17.95)) + .03, 1.14, .16), handR((-.2, .1, -1), (-.9, .2, .3), "r"))]}, lean=[(0, 4)]); b.hands = {"r": [(0, V(1.40, 1.14, .30), handR((-.5, .1, -1), (-.9, .2, .3), "r")), (17.4, lambda t: V(1.35 - .62 * E(t, 17.45, 17.95), 1.14, .26), handR((-.5, .1, -1), (-.9, .2, .3), "r"), .15)]}; b.roll = [(0, 0), (17.45, 10, .4)]
q = loc(-.62, 1.0, 35); d = s.a("doc", clip="idle-listening", at=(-.62, 1.0), face=35, look=[(0, (a, "head")), (17.9, (-.45, 1.2, 1.3))], mood=[(0, "think")], hands={"l": [(0, q(.16, 1.14, .34), handR(dirs(35)(-.3, .8, .2), dirs(35)(.1, 0, -1), "l"))], "r": [(0, q(-.12, 1.08, .30), TH(35, "r", 30))]}, fingers={"l": "hold", "r": "hold"}); s.facing("watch", d, "l", Ry(-8), (.02, .05, .115), 1.35, also=[("whand", spin(lambda t: 0))])
# ================================================================ comes
s = Shot(18.0, CB, "block", [(18.0, (.35, 1.95, 3.7), (.52, 1.86, .0), 44), (19.95, (.40, 1.72, 3.25), (.55, 1.66, .0), 44)], key=19.5); cell(s, door=lambda t: E(t, 18.0, 18.4), led=lambda t: 5 if t > 19.1 else (16 + int(14 * max(0, t - 18.0) / 1.1)))
a = s.a("eddie", at=(.62, -1.9), face=0, walk=[dict(path=[(.62, -1.9), (.60, .75)], t0=18.0, t1=19.9, clip="walk-relaxed", ease=.1, settle=False)], mood=[(0, "calm"), (18.4, "dreamy")], look=[(0, (.5, 1.5, 3)), (19.3, (-.5, 1.5, 1.6), .6)]); q = loc(-.42, .95, 60)
d = s.a("doc", clip="idle-listening", at=(-.42, .95), face=52, look=[(0, (-.2, 1.2, 1.3)), (18.9, (a, "head"))], mood=[(0, "think"), (19.2, "grin")], hands={"l": [(0, q(.10, 1.16, .34), handR(dirs(52)(-.3, .8, .2), dirs(52)(.1, 0, -1), "l"))], "r": [(0, q(-.12, 1.05, .28), None), (19.15, q(-.26, 1.50, .26), TH(52, "r", 70), .2)]}, fingers={"l": "hold", "r": [(-9, "relax"), (19.1, "fist")]}); s.facing("watch", d, "l", Ry(10), (.02, .05, .115), 1.35, also=[("whand", spin(lambda t: 90))])
# ================================================================ and
s = Shot(19.95, CB, "block", [(19.95, (-.15, 1.40, 3.15), (.16, 1.28, .8), 34), (22.1, (-.08, 1.38, 2.75), (.17, 1.28, .8), 33)], key=21.5); cell(s, led=lambda t: 16 + int((t - 19.95) * 2)); q = loc(.15, .80, -4); TAP = lambda t: .012 * math.sin(t * 2 * PI * 2.2)
a = s.a("doc", clip="idle-a", at=(.15, .80), face=-4, lean=5, hands={"l": [(0, q(.12, 1.12, .34), handR(dirs(-4)(-.35, .9, .1), dirs(-4)(.1, 0, -1), "l")), (21.0, q(.02, 1.17, .52), handR(dirs(-4)(-.35, .9, .1), dirs(-4)(.1, 0, -1), "l"), .35)], "r": [(0, q(-.24, .98, .16), None)]}, fingers={"l": "hold", "r": "fist"}, look=[(0, q(.10, 1.15, .42)), (20.75, (-.1, 1.4, 3), .7)], mood=[(0, "strict"), (20.75, "smirk")], nod=[(0, 0)] + [(20.0 + .4 * i, (6 if i % 2 else 0), .16) for i in range(5)]); s.facing("watch", a, "l", Ry(-5) @ Rx(-6), (.02, .07, .125), 1.5, also=[("whand", spin(lambda t: 36 * (t - 19.95)))])
# ================================================================ 9
s = Shot(22.1, CB + ["cpink", "cellsign", "cellfront"], "block", [(22.1, (-3.35, .62, 3.05), (.4, 1.36, 2.45), 40), (25.5, (-2.75, .72, 3.15), (.4, 1.38, 2.45), 40)], key=24.0); s.p("door", st((1.25, 0, .075))); s.p("led", st((0, 0, 0)), cell=0); s.p("bench", st((-1.18, 0, -1.75)))
a = s.a("tank", at=(4.6, 2.35), face=-90, walk=[dict(path=[(4.6, 2.35), (-.65, 2.35)], t0=21.2, t1=25.9, clip="walk-large", ease=.04)], mood=[(0, "strict"), (23.9, "smirk"), (24.9, "grin")], look=[(0, (-4, 1.7, 2.35)), (23.8, (-3.0, 1.1, 3.1), .7)], over=[(0, 99, "polearm-idle", "head", 0, 0, .0)])
for who, dz, c, ph in (("bob", .86, "walk", 8), ("finn", -.78, "walk", 30)):
    b = s.a(who, at=(4.75, 2.35 + dz), face=-90, walk=[dict(path=[(4.75, 2.35 + dz), (-.50, 2.35 + dz)], t0=21.2, t1=25.9, clip=c, ease=.04, phase=ph)], mood=[(0, "strict" if who == "bob" else "worried")], look=[(0, (a, "head")), (24.4, (-4, 1.4, 2.35 + dz), .6)] if who == "finn" else None, hands={("r" if dz > 0 else "l"): [(0, (a, "lowerarm_" + ("l" if dz > 0 else "r"), (.05, .02, .10 * np.sign(dz))), None)]}, fingers={("r" if dz > 0 else "l"): "hold"})
# ================================================================ 10
s = Shot(25.5, CB, "cell", [(25.5, (.55, 1.10, .25), (-.02, 1.42, -2.0), 47), (28.6, (.30, 1.18, -.10), (-.02, 1.44, -2.0), 45)], key=27.8); cell(s, front=False); q = loc(0, -2.0, 12)
a = s.a("tank", clip=[(-9, "idle-a"), (26.3, "idle-shakeoff", 5, .8), (27.35, "idle-a", 10, 1)], at=(0, -2.0), face=[(0, 35), (26.6, 5, .5)], hands={"r": [(0, q(-.50, .98, .25), None), (26.0, q(-.52, 1.72, .30), None, .25), (26.55, None, None, .3), (27.35, q(-.20, 1.06, .38), handR(dirs(12)(.7, .1, .4), dirs(12)(-.3, .2, 1), "r"), .25)], "l": [(0, q(.50, .98, .25), None), (26.0, q(.52, 1.72, .30), None, .25), (26.55, None, None, .3), (27.35, lambda t: V(1.0 - .02 * math.sin(t * 22), 1.74, -1.9), handR((1, .35, .1), (0, 1, 0), "l"), .25)]}, fingers={"r": [(-9, "relax"), (25.9, "fist"), (27.3, "flat")], "l": [(-9, "relax"), (25.9, "fist"), (27.3, "point")]}, look=[(0, (-1.4, 1.9, -1.2), .7), (25.95, (.3, 1.5, 1.5), .7), (26.7, (1.4, 1.9, -1.8), .6), (27.5, (.35, 1.6, .5), .5)], mood=[(0, "strict"), (25.95, "smirk"), (26.6, "grin"), (27.3, "laugh")], lean=[(0, 0), (27.35, -7, .25)] + [(27.55 + .17 * i, (-11 if i % 2 else -3), .10) for i in range(7)], shrug=[(0, 0)] + [(27.4 + .17 * i, (9 if i % 2 else 1), .09) for i in range(8)])
# ================================================================ 11
s = Shot(28.6, CB, "block", [(28.6, (-.95, 1.60, 4.75), (.45, 1.42, .4), 42), (30.8, (-.75, 1.55, 4.35), (.40, 1.42, .7), 42)], key=30.0); cell(s, door=1.0, led=5)
a = s.a("tank", at=(.65, -1.5), face=0, walk=[dict(path=[(.65, -1.5), (.65, 1.35)], t0=28.1, t1=30.75, clip="walk-relaxed", ease=.08, settle=False)], mood=[(0, "dreamy"), (30.2, "drowsy")], tilt=[(0, 9), (29.6, -8, .8)], nod=8, lean=7, fingers={"r": "relax", "l": "relax"})
for who, x, sd in (("bob", 1.30, "r"), ("finn", .02, "l")):
    z0 = .30; b = s.a(who, at=(x, z0), face=0, walk=[dict(path=[(x, z0), (x, 1.62)], t0=28.75, t1=30.8, clip="walk", ease=.1, phase=12, settle=False)], hands={sd: [(0, (a, "lowerarm_" + ("l" if sd == "r" else "r"), (.02, .04, .10)), None, .3)]}, fingers={sd: "hold"}, look=(a, "head"), mood=[(0, "calm"), (29.6, "stun" if who == "finn" else "think")])
q = loc(-.95, 1.5, 48); d = s.a("doc", clip="idle-listening", at=(-.98, 1.45), face=48, look=[(0, (a, "head")), (30.2, q(.1, 1.2, .4))], mood=[(0, "happy"), (30.0, "grin")], hands={"l": [(0, q(.08, 1.18, .34), handR(dirs(48)(-.3, .8, .2), dirs(48)(.1, 0, -1), "l"))]}, fingers={"l": "hold"}); s.facing("watch", d, "l", Ry(-10), (.02, .05, .115), 1.35, also=[("whand", spin(lambda t: 90))])
# ================================================================ 12
s = Shot(30.8, CB, "block", [(30.8, (.02, 1.62, 4.65), (.16, 1.34, 1.4), 40), (33.88, (.08, 1.55, 4.15), (.20, 1.36, 1.4), 40)], key=32.7); cell(s, led=5)
q = loc(-.42, 1.30, 45); a = s.a("doc", clip="idle-talking", at=(-.42, 1.30), face=[(0, 20), (31.4, 52, .4)], hands={"r": [(0, q(-.22, 1.05, .22), None), (31.75, lambda t: V(.30, 1.44 + .02 * math.sin(14 * t), 1.60), handR((.9, .15, .25), (-.1, 1, 0), "r"), .22), (33.0, V(-.16, 1.30, 1.92), handR((-.2, .25, 1), (0, 1, .2), "r"), .3)], "l": [(0, q(.18, 1.02, .18), TH(52, "l", 40))]}, fingers={"r": "point", "l": "grip"}, look=[(0, (-.1, 1.5, 4)), (31.4, (.5, 1.6, 1.5)), (33.0, (1.1, 1.8, .2), .5)], mood=[(0, "think"), (31.7, "grin")], says="ask"); s.held("clip", a, "l")
b = s.a("finn", clip="idle-a", at=(.62, 1.45), face=[(0, 10), (31.9, -28, .3)], look=[(0, (-1.5, 1.5, 4)), (31.85, (a, "head")), (32.5, (-.1, 1.55, 4), .8), (33.2, (a, "head"))], mood=[(0, "calm"), (31.95, "stun"), (32.6, "shock"), (33.3, "worried")], hop=[(0, 0), (31.9, .05, .09), (32.05, 0, .1)], hands={"r": [(0, None), (32.3, loc(.62, 1.45, -28)(-.05, 1.22, .22), handR(dirs(-28)(.85, .2, -.5), dirs(-28)(-.3, .3, .9), "r"), .25)], "l": [(0, None), (33.2, loc(.62, 1.45, -28)(.34, 1.2, .26), handR(dirs(-28)(.5, .3, .7), dirs(-28)(0, -1, .2), "l"), .25)]}, fingers={"r": [(-9, "relax"), (32.2, "point")], "l": "relax"})
c = s.a("bob", clip="idle-foldarms", at=(1.12, .62), face=-18, look=[(0, (0, 1.5, 4)), (32.3, (b, "head"))], mood=[(0, "bored"), (32.6, "smirk")])
# ================================================================ 13
TX, TZ = .0, 2.3; HX = lambda t: (E(t, 34.42, 34.80) - .06 * math.sin(min(1, max(0, (t - 33.9) / .5)) * 22) * (t < 34.42)); ARC = 72
def lock(t): a = math.radians(-ARC * HX(t)); r = .31; return V(TX + r * math.sin(a), .80 + max(.035, r * math.cos(a)), TZ + .02)      # two hands on one arc: finn (on our left) pushes tank's hand down to the left side of the table as finn sees it
s = Shot(33.88, CB, "block", [(33.88, (.08, 1.64, 5.6), (.08, 1.20, 2.3), 38), (35.1, (.06, 1.60, 5.4), (.06, 1.19, 2.3), 38), (36.45, (-.04, 1.60, 5.4), (-.05, 1.24, 2.3), 40)], key=34.75); cell(s, led=5); s.p("table", lambda ts: (np.stack([V(TX, .03 * max(0, math.sin((t - 34.80) * 26)) * math.exp(-7 * (t - 34.8)) if t > 34.8 else 0, TZ) for t in ts]), np.broadcast_to(Ry(0), (len(ts), 3, 3))), k=(.74, 1, 1)); s.p("stool", st((-.62, 0, 2.15))); s.p("stool", st((.76, 0, 2.15)), k=1.1)
b = s.a("finn", clip="sitting-idle", at=(-.58, 2.15), face=66, seat=.47, hands={"r": [(0, lambda t: lock(t) + V(-.03, 0, .0), lambda t: handR((.5, .55 - .9 * HX(t), .1), (-.2 - .6 * HX(t), .2 + .6 * HX(t), 1), "r"), .1), (35.35, V(-.46, 1.72, 2.40), None, .25)], "l": [(0, V(-.34, .80, 2.52), handR((1, 0, -.3), (0, 1, 0), "l")), (35.35, V(-.92, 1.70, 2.45), None, .25)]}, fingers={"r": "fist", "l": [(-9, "flat"), (35.3, "fist")]}, look=[(0, lock), (35.4, (0, 1.5, 4.5), .6)], mood=[(0, "strain"), (34.85, "stun"), (35.4, "shock"), (35.85, "laugh")], lean=[(0, 14), (34.4, 22, .3), (35.3, 0, .3)], elbow={"r": (.2, -1, .6)})
a = s.a("tank", clip="sitting-idle", at=(.74, 2.15), face=-66, start=20, seat=.50, hands={"r": [(0, lambda t: lock(t) + V(.03, .0, .02), lambda t: handR((-.5, .55 - .5 * HX(t), .0), (.2, .2 - .8 * HX(t), -1), "r"), .1)], "l": [(0, V(.36, .80, 2.56), handR((-1, 0, -.1), (0, 1, 0), "l"))]}, fingers={"r": "fist", "l": "flat"}, look=[(0, (-.8, 1.5, 2.3)), (34.5, lock)], mood=[(0, "dreamy"), (34.45, "strain"), (34.85, "shock")], lean=[(0, 8), (34.45, 16, .3)], roll=[(0, 0), (34.45, 10, .3)])
d = s.a("doc", clip="idle-listening", at=(.06, 1.22), face=0, look=[(0, lock)], mood=[(0, "think"), (34.85, "grin")], lean=8, hands={"l": [(0, V(.20, 1.16, 1.62), handR((-.3, .9, .1), (.1, 0, -1), "l"))], "r": [(0, V(-.18, 1.05, 1.5), None), (34.85, V(-.30, 1.66, 1.42), None, .2)]}, fingers={"l": "hold", "r": "fist"}); s.facing("watch", d, "l", Ry(0), (.02, .05, .115), 1.35, also=[("whand", spin(lambda t: 120 * max(0, min(2, t - 33.9)) / 2))])
for i in range(9): an = 2 * PI * i / 9; s.p("dust", mv(lambda t, an=an, i=i: (-.32 + (.05 + .34 * E(t, 34.78, 35.25)) * math.cos(an), .80 + .10 * E(t, 34.78, 35.2) + .03 * (i % 3), 2.32 + (.05 + .22 * E(t, 34.78, 35.25)) * math.sin(an))), k=lambda t, i=i: (lambda r: (r, r, r))(max(.001, .040 * (1 + i % 3 * .3) * math.sin(PI * min(1, max(0, (t - 34.78) / .5))))), vis=lambda t: 34.78 < t < 35.28)
# ================================================================ 14
s = Shot(36.45, CB, "block", [(36.45, (.05, 1.55, 5.25), (.05, 1.30, 2.3), 41), (37.5, (.05, 1.52, 4.95), (.05, 1.32, 2.3), 41)], key=37.1); cell(s, led=5); s.p("table", st((TX, 0, TZ)), k=(.74, 1, 1)); s.p("stool", st((-.62, 0, 2.15))); s.p("stool", st((.76, 0, 2.15)), k=1.1)
b = s.a("finn", clip="sitting-idle", at=(-.56, 2.15), face=36, seat=.47, hands={"r": [(0, V(-.50, 1.02, 2.62), handR((.1, 1, 0), (.2, 0, 1), "r"))], "l": [(0, V(-.16, .80, 2.55), handR((1, 0, .2), (0, 1, 0), "l"))]}, fingers={"r": "relax", "l": "flat"}, look=[(0, V(-.50, 1.0, 2.62)), (36.95, (.2, 1.5, 4.5), .75)], mood=[(0, "stun"), (36.95, "shock")]); a = s.a("tank", clip="sitting-idle", at=(.70, 2.15), face=-36, start=20, seat=.50, hands={"r": [(0, V(.36, 1.06, 2.70), handR((-.15, 1, .1), (-.3, 0, -1), "r"))], "l": [(0, V(.42, .80, 2.6), handR((-1, 0, .1), (0, 1, 0), "l"))]}, fingers={"r": "relax", "l": "flat"}, look=[(0, V(.36, 1.0, 2.70)), (37.0, (0, 1.5, 4.5), .75)], mood=[(0, "worried"), (37.0, "stun")], tilt=[(0, 0), (36.6, 10, .3)])
# ================================================================ 15
s = Shot(37.5, CB, "block", [(37.5, (0, 1.60, 4.85), (.02, 1.28, 1.2), 41), (39.12, (0, 1.55, 4.45), (.02, 1.30, 1.2), 41)], key=38.5); cell(s, led=5); q = loc(0, 1.55, 0)
a = s.a("doc", clip="idle-a", at=(0, 1.55), face=0, hands={"r": [(0, q(-.24, .98, .18), None), (37.85, q(-.46, 1.22, .28), handR((-.75, .25, .6), (.1, -1, .2), "r"), .28), (38.85, q(-.30, 1.0, .2), None, .3)], "l": [(0, q(.24, .98, .18), None), (37.85, q(.46, 1.22, .28), handR((.75, .25, .6), (-.1, -1, .2), "l"), .28), (38.85, q(.30, 1.0, .2), None, .3)]}, fingers={"r": "flat", "l": "flat"}, shrug=[(0, 0), (37.85, 17, .28), (38.85, 0, .3)], tilt=[(0, 0), (37.9, 13, .3), (38.6, -6, .4)], mood=[(0, "stun"), (37.9, "worried"), (38.7, "smirk")], look=(0, 1.5, 4.5))
b = s.a("bob", clip="idle-a", at=(-.78, .95), face=14, start=30, hands={"r": [(0, lambda t: loc(-.78, .95, 14)(-.22 + .035 * math.sin(t * 17), 1.66, .02), None)]}, fingers={"r": "claw"}, look=[(0, (a, "head")), (38.5, (.8, 1.5, 1.2), .6)], mood="think", tilt=-9, elbow={"r": (-1, .2, .2)}); c = s.a("finn", clip="confused", at=(.80, .90), face=-14, start=20, look=[(0, (a, "head"))], mood=[(0, "worried")])
# ================================================================ 16
def gulls(s, n, c, r, y, sp=.5, sd=1, k=1.5):
    for i in range(n):
        ph = i * 2.1 + sd; rr = r * (1 + .22 * math.sin(i * 3.3)); w = sp * (1 + .15 * math.cos(i * 5)); P_ = lambda t, ph=ph, rr=rr, w=w, i=i: V(c[0] + rr * math.cos(w * t + ph), y + .55 * i % 2.4 + .35 * math.sin(.9 * t + ph), c[1] + rr * .55 * math.sin(w * t + ph)); yaw = lambda t, P_=P_: (lambda d: math.degrees(math.atan2(d[0], d[2])))(P_(t + .05) - P_(t)); gl = lambda t, ph=ph: .5 + .5 * math.sin(.8 * t + ph)
        s.bird("gull", P_, yaw, beat=2.2 + .2 * (i % 3), amp=30, pitch=-4, k=k, phase=ph)
YD = ["yard"]; s = Shot(39.12, YD, "yard", [(39.12, (-6.4, 5.4, 19.5), (.4, 4.2, -12), 47), (41.35, (-3.2, 4.4, 17.0), (.3, 4.4, -12), 45)], key=40.6); s.p("gate", st((0, 0, 0)))
PW = [9, 4, 14, 19, 8, 3, 13, 18, 7, 2, 12, 17, 6, 1, 11, 16, 5, 0, 10, 15]
import world as WD
if not WD.WIN: WD.WIN[:] = [tuple(w) for w in json.load(open(H + "/world/world.json"))["win"]]
for n, i in enumerate((0, 10, 5, 15, 1, 11, 6, 16, 2, 12, 7, 17, 3, 13, 8, 18, 4, 14, 9, 19)): t_ = 39.35 + .085 * n; s.p("pw%d" % i, st(WD.WIN[i]), k=lambda t, t_=t_: (lambda q: (q, q, 1))(max(.001, E(t, t_, t_ + .12) * (1 + .18 * math.sin(PI * min(1, max(0, (t - t_) / .28)))))), vis=lambda t, t_=t_: t > t_)
def truck(s, x, z, ry=0, rolled=None):
    f = mv(lambda t: (x(t), .04 + .012 * math.sin(t * 21) * (1 if abs(x(t + .04) - x(t)) > .01 else 0), z), Ry(ry)); s.p("truck", f)
    for w in WD.TRUCKW: s.p("wheel", mv(lambda t, w=w: V(x(t), .03, z) + Ry(ry) @ V(*w), lambda t: Ry(ry) @ Rz(-math.degrees(x(t) / .46)) @ Ry(90)))
truck(s, lambda t: -13 + 13.2 * E(t, 38.2, 41.5), 9.2); gulls(s, 5, (0, 2), 7, 7.2, .55)
# ================================================================ are
s = Shot(41.35, YD, "yard", [(41.35, (-4.6, 1.85, 17.2), (-2.75, 1.45, 8.6), 42), (43.65, (-4.1, 1.75, 16.4), (-2.85, 1.42, 8.6), 42)], key=42.5); s.p("gate", st((0, 0, 0))); [s.p("pw%d" % i, st(w)) for i, w in enumerate(WD.WIN)]; truck(s, lambda t: .9, 9.2); s.p("crates", st((-4.45, .04, 11.75), Ry(10)))
a = s.a("gus", at=(-1.6, 12.0), face=-90, clip="walk-carry", walk=[dict(path=[(-.9, 11.85), (-3.6, 11.55)], t0=41.1, t1=44.0, clip="walk-carry", ease=.05)], hands={"r": [(0, lambda t: V(0, 0, 0), None)]}, mood=[(0, "strain"), (42.7, "happy")], lean=-6, look=[(0, (-4.5, .8, 11.5), .6), (42.7, (-4.2, 1.6, 15), .6)]); a.hands = {}; a.clip = "walk-carry"
def carry(act, sd): return lambda ts: (act.palm(sd) + V(0, -.40, 0), np.broadcast_to(Ry(90), (len(ts), 3, 3)))
a.hands = {"r": [(0, (a, "upperarm_r", (0, -.43, .06)), None)], "l": [(0, (a, "upperarm_l", (0, -.43, -.06)), None)]}; a.fingers = {"r": "grip", "l": "grip"}
for sd in "rl": s.p("pail", lambda ts, sd=sd, a=a: (a.palm(sd) + V(0, -.435, 0), np.stack([Ry(90) @ Rx(7 * math.sin(t * 7 + (sd == "l"))) for t in ts])))
b = s.a("mia", clip=[(-9, "idle-a")], at=(-4.0, 12.75), face=[(0, 168), (42.4, 20, .5)], look=[(0, (-4.4, .6, 11.6)), (42.5, (-4.2, 1.6, 15), .8)], mood=[(0, "calm"), (42.4, "grin")], lean=[(0, 14), (42.3, 0, .4)], hands={"r": [(0, V(-4.22, .84, 12.25), None), (42.45, lambda t: loc(-4.0, 12.75, 20)(-.46 - .07 * math.sin(12 * t), 1.66, .1), None, .3)], "l": [(0, V(-3.98, .84, 12.2), None), (42.4, None, None, .4)]}, fingers={"r": "flat", "l": "relax"}); gulls(s, 3, (-2, 4), 4.5, 4.6, .7, 3, 1.3)
for i in range(3): s.bird("spar", (-3.9 + .32 * i, .075 + .04, 13.6 + .22 * (i % 2)), lambda t, i=i: 60 * i + 25 * math.sin(3 * t + i), fold=lambda t: 1, pitch=lambda t, i=i: 38 * max(0, math.sin(t * 7 + i * 2)) ** 3, k=1.3)
# ================================================================ 17
OF = ["office"]; s = Shot(43.65, OF, "office", [(43.65, (1.35, 1.85, 3.0), (.0, 1.16, -.4), 38), (45.45, (.95, 1.65, 2.5), (.06, 1.14, -.4), 37)], key=44.8); s.p("chair", st((-.10, 0, -.78)))
def otis(s, wake=99):
    a = s.a("otis", clip="sitting-idle", at=(-.10, -.74), face=0, start=8, speed=.5, seat=.50, lean=[(0, 12), (44.2, 22, 1.0), (44.95, 14, .18), (45.5, 25, 1.2)], nod=[(0, 6), (44.2, 20, .9), (44.95, 0, .16), (45.6, 22, 1.0)], tilt=[(0, 0), (44.4, 8, .8), (45.8, 14, 1.0)], hands={"r": [(0, V(-.30, .80, .02), handR((.45, 0, 1), (0, 1, 0), "r"))], "l": [(0, V(.14, .80, .04), handR((-.5, 0, 1), (0, 1, 0), "l"))]}, fingers={"r": "relax", "l": "relax"}, mood=[(0, "drowsy"), (44.25, "yawn"), (44.75, "sleep"), (44.97, "stun"), (45.25, "drowsy"), (45.5, "sleep")], blink=False); s.p("mug", st((-.44, .76, .20), Ry(-30))); return a
otis(s); s.p("watch", st((.30, .790, .22), Rx(-72)), k=1.5); s.p("whand", mv(lambda t: (.30, .790, .22), lambda t: Rx(-72) @ Rz(-40 * (t - 43.65))), k=1.5)
s = Shot(45.45, OF, "office", [(45.45, (.50, 1.24, .95), (.22, .93, -.1), 39), (47.25, (.46, 1.14, .80), (.20, .93, -.1), 38)], key=46.4, tight=True); s.p("chair", st((-.10, 0, -.78))); otis(s); s.p("watch", st((.30, .815, .20), Rx(-38)), k=1.9); s.p("whand", mv(lambda t: (.30, .815, .20), lambda t: Rx(-38) @ Rz(-(60 + 50 * (t - 45.45)))), k=1.9)
# ================================================================ 18
NC = CB; s = Shot(47.25, NC, "nightcell", [(47.25, (-.10, 1.42, 2.15), (-.62, 1.06, -1.7), 39), (49.6, (-.22, 1.36, 1.70), (-.68, 1.06, -1.7), 38)], key=48.7); cell(s, led=5, bench=True)
a = s.a("slim", clip="sitting-idle", at=(-1.02, -1.75), face=68, seat=.44, start=10, speed=.6, lean=6, hands={"r": [(0, loc(-1.02, -1.75, 68)(-.12, .56, .42), handR(dirs(68)(.3, -.3, 1), (0, 1, 0), "r"))], "l": [(0, loc(-1.02, -1.75, 68)(.12, .56, .42), handR(dirs(68)(-.3, -.3, 1), (0, 1, 0), "l"))]}, fingers={"r": "relax", "l": "relax"}, look=[(0, (.4, 1.0, -.6), .7)], mood=[(0, "dreamy"), (49.0, "calm")], turn=[(0, 0)])
s.bird("spar", (.62, 1.865 + .055, -3.36), 8, fold=lambda t: 1, pitch=lambda t: 10 * math.sin(2 * t), k=1.35)
# ================================================================ 19
s = Shot(49.6, NC, "nightcell", [(49.6, (.10, 1.60, 4.0), (.12, 1.52, -1.2), 42), (51.05, (.10, 1.55, 3.7), (.12, 1.50, -1.2), 42)], key=50.4); cell(s, led=12); PX = [(-.55, -1.15), (.95, -1.15)]
a = s.a("slim", at=(-.55, -1.15), face=90, walk=[dict(path=PX, t0=49.2, t1=50.45, clip="walk", ease=.10, out=.1, settle=False, **{"in": .0}), dict(path=PX[::-1], t0=50.5, t1=51.7, clip="walk", ease=.10, settle=False, **{"in": .12})], mood=[(0, "annoyed"), (50.4, "angry")], lean=9, fingers={"r": "fist", "l": "fist"}, hands={"r": [(0, None)], "l": [(0, None), (50.3, lambda t: V(0, 0, 0), None)]}, shrug=6); a.hands = {}
# ================================================================ 20
s = Shot(51.05, NC, "nightcell", [(51.05, (-1.35, 1.66, 5.0), (.62, 1.26, .6), 42), (53.0, (-1.0, 1.58, 4.5), (.62, 1.26, .3), 42)], key=52.2); cell(s, door=lambda t: E(t, 52.35, 52.8), led=13, bench=False)
SLX, SLZ = -.10, -1.75; BW = lambda t: math.sin(t * 2 * PI * 2.4)
def ripper(s, t_rip):
    sh = lambda t: 1 - E(t, t_rip, t_rip + .28); up = lambda t: .06 * BW(t) * sh(t) * .6 + 1.02 * E(t, t_rip, t_rip + .35); bx = -.70
    bp = lambda t: V(bx, max(0, .015 + .03 * BW(t)) * sh(t) + .80 * E(t, t_rip, t_rip + .38), SLZ + .0); bR = lambda t: Rx(0) @ Rz((4 * BW(t)) * sh(t) + 8 * E(t, t_rip, t_rip + .3)) @ Rx(14 * E(t, t_rip, t_rip + .35) + 4 * E(t, t_rip + .3, t_rip + .6) * math.sin(9 * t))
    s.p("bench", mv(bp, bR)); s.p("hole", st((bx, 0, SLZ))); g = lambda e: (lambda t: bp(t) + bR(t) @ V(.21, .39, e * .40))
    a = s.a("slim", clip="idle-a", at=(SLX - .08, SLZ), face=-90, lean=[(0, 40), (t_rip, -4, .3)], sink=[(0, .20), (t_rip, .03, .3)], feet=True, hands={"r": [(0, g(-1), handR((-1, -.2, 0), (0, .3, -1), "r"), .1)], "l": [(0, g(1), handR((-1, -.2, 0), (0, .3, 1), "l"), .1)]}, fingers={"r": "grip", "l": "grip"}, roll=[(0, 0)], mood=[(0, "strain"), (t_rip - .05, "rage")], look=[(0, (bx, .5, SLZ)), (t_rip + .25, (-.9, 1.4, 1.2), .9)], twist=[(0, 0)] + [(50.9 + .21 * i, (7 if i % 2 else -7), .12) for i in range(13)] + [(t_rip, 0, .2)]); return a
r_ = ripper(s, 99)
b = s.a("rosa", at=(1.80, 1.9), face=-120, walk=[dict(path=[(3.2, 2.1), (1.72, .78)], t0=50.7, t1=52.15, clip="jog", ease=.10)], mood=[(0, "shock"), (52.3, "strain")], look=(0, 1.2, -1.7), hands={"r": [(0, None), (52.2, lambda t: V(1.34 - 0 + .55 * E(t, 52.35, 52.8) * 0, 1.14, .30), None, .2)]}); b.face = -150; b.hands = {"r": [(0, None), (52.1, lambda t: V(.32 + 1.15 * E(t, 52.35, 52.8), 1.16, .22), handR((-.5, .1, -1), (-.9, .2, .3), "r"), .22)], "l": [(0, None), (52.1, lambda t: V(.45 + 1.15 * E(t, 52.35, 52.8), .98, .24), handR((-.5, .1, -1), (.5, .8, .3), "l"), .22)]}; b.fingers = {"r": "grip", "l": "grip"}; b.walk = [dict(path=[(3.2, 2.3), (1.02, .74)], t0=50.15, t1=51.95, clip="jog", ease=.10)]; b.roll = [(0, 0), (52.35, -12, .3)]
c = s.a("otis", at=(-1.6, 2.6), face=120, walk=[dict(path=[(-3.4, 2.5), (-.30, 1.55)], t0=50.25, t1=52.2, clip="jog", ease=.08)], mood=[(0, "shock")], look=[(0, (.1, 1.2, -1.7))]); c.face = 160; c.hands = {"r": [(0, None), (52.5, loc(-.30, 1.55, 160)(-.22, 1.62, .06), None, .2)], "l": [(0, None), (52.5, loc(-.30, 1.55, 160)(.22, 1.62, .06), None, .2)]}
# ================================================================ he
TR = 54.05; s = Shot(53.0, NC, "nightcell", [(53.0, (-.95, 1.28, 1.15), (-.40, .92, -1.75), 42), (54.0, (-.90, 1.20, .85), (-.40, .92, -1.75), 42), (55.1, (-.85, 1.22, 1.05), (-.42, 1.10, -1.75), 43)], key=54.6); cell(s, door=1.0, led=13, bench=False, front=False); ripper(s, TR)
for i in range(12): an = i * 2.4; s.p("shard", mv(lambda t, i=i, an=an: (lambda u: V(-.70 + math.cos(an) * (.15 + 1.0 * u * (.5 + .12 * (i % 5))), max(.02, .05 + (2.2 + .3 * (i % 4)) * u - 5.2 * u * u), SLZ + (.66 if i % 2 else -.66) + math.sin(an) * .7 * u))(max(0, t - TR)), lambda t, i=i: Ry(90 * i) @ Rx(500 * max(0, t - TR))), k=lambda t, i=i: (.035 + .012 * (i % 4),) * 3, vis=lambda t: t > TR)
for i in range(8): an = i * .8; s.p("dust", mv(lambda t, i=i, an=an: V(-.70 + (.1 + .4 * E(t, TR, TR + .7)) * math.cos(an), .10 + .25 * E(t, TR, TR + .8), SLZ + (.6 if i % 2 else -.6) + .3 * math.sin(an))), k=lambda t, i=i: (lambda r: (r, r * .8, r))(max(.001, (.055 + .015 * (i % 3)) * math.sin(PI * min(1, max(0, (t - TR) / .85))))), vis=lambda t: TR < t < TR + .84)
# ================================================================ 21
s = Shot(55.1, CB, "block", [(55.1, (-.40, 1.60, 5.2), (.08, 1.36, 1.2), 38), (57.0, (-.25, 1.54, 4.8), (.08, 1.38, 1.2), 38)], key=56.0); cell(s, led=5); s.p("easel", st((.50, 0, 1.10), Ry(-14))); q = loc(-.42, 1.55, 14)
a = s.a("doc", clip="idle-talking", at=(-.42, 1.55), face=14, hands={"r": [(0, q(-.26, 1.16, .28), None), (55.95, q(-.10, 1.12, .20), handR(dirs(14)(.8, .2, .1), dirs(14)(-.1, 0, 1), "r"), .25)], "l": [(0, V(.10, 1.62, 1.30), handR((.95, .15, -.2), (0, .3, 1), "l")), (56.2, V(.36, 1.36, 1.32), handR((.95, -.1, -.2), (0, .3, 1), "l"), .6)]}, fingers={"r": [(-9, "relax"), (55.9, "flat")], "l": "point"}, look=[(0, (-.3, 1.5, 4.8)), (56.1, (.5, 1.4, 1.1), .7), (56.6, (-.3, 1.5, 4.8))], mood=[(0, "grin")], says="swore", nod=[(0, 0), (55.7, 8, .2), (55.95, -3, .2), (56.2, 5, .2)])
# ================================================================ drained
s = Shot(57.0, CB, "cell", [(57.0, (.45, 1.40, .45), (.0, 1.42, -1.9), 47), (59.5, (.25, 1.46, .05), (.0, 1.46, -1.9), 44)], key=58.9); cell(s, front=False); q = loc(0, -1.9, 8)
a = s.a("tank", clip="idle-a", at=(0, -1.9), face=8, hands={"r": [(0, q(-.34, 1.42, .40), TH(8, "r", 60)), (57.9, q(-.46, .86, .12), None, .9)], "l": [(0, q(.34, 1.42, .40), TH(8, "l", 60)), (57.9, q(.46, .86, .12), None, .9)]}, fingers={"r": [(-9, "fist"), (57.9, "relax")], "l": [(-9, "fist"), (57.9, "relax")]}, shrug=[(0, 14), (57.8, -9, 1.0)], lean=[(0, 13), (57.9, 3, 1.0)], twist=[(0, 0)] + [(56.9 + .13 * i, (4 if i % 2 else -4), .07) for i in range(7)] + [(57.8, 0, .3)], nod=[(0, -3), (58.0, 12, 1.0)], tilt=[(0, 0), (58.2, 12, 1.0)], look=[(0, (.3, 1.5, 1.5), .8), (58.3, None)], mood=[(0, "rage"), (57.55, "angry"), (57.95, "annoyed"), (58.3, "calm"), (58.65, "drowsy"), (59.0, "dreamy")], hop=[(0, 0)])
# ================================================================ 22
s = Shot(59.5, CB, "cell", [(59.5, (.95, 1.35, .55), (-.55, 1.10, -1.6), 46), (62.48, (.62, 1.36, .05), (-.60, 1.16, -1.6), 43)], key=61.6); cell(s, front=False)
def petter(s, t1=99, t0=0):
    q = loc(-.98, -1.65, 48); F = q(.44, 1.04, .52); a = s.a("tank", clip="sitting-idle", at=(-.98, -1.65), face=48, start=4, speed=.7, seat=.44, hands={"r": [(0, q(-.30, .66, .48), handR(dirs(48)(.2, -.2, 1), (0, 1, 0), "r"))], "l": [(0, lambda t: F + V(0, .012 * math.sin(2.3 * t), 0), handR(dirs(48)(-.75, .10, .5), (0, 1, .0), "l"))]}, fingers={"r": "relax", "l": "point"}, mood="dreamy", lean=8); return a, F
a, F_ = petter(s); a.look = [(0, F_ + V(0, .08, 0))]; a.mood = [(0, "happy"), (60.6, "dreamy"), (61.5, "happy")]; a.tilt = [(0, 8), (60.8, -8, .8)]
tip = lambda act: (lambda ts: act.p[:, IX["index_03_l"]] + V(0, .085, 0))
def perch(s, act, t_fly=99):
    def pos(ts):
        b = act.p[:, IX["index_02_l"]] + V(0, .098, 0); u = np.maximum(0, ts - t_fly)[:, None]; return b + np.hstack([1.1 * u + .4 * u * u, 1.5 * u + .5 * u * u, 1.5 * u])
    fold = lambda ts: (ts < t_fly - .06).astype(float); yaw = lambda ts: np.where(ts < t_fly, -130 + 22 * np.sign(np.sin(2.1 * ts)) * 1.0, 35.0); pit = lambda ts: np.where(ts < t_fly, 14 * np.maximum(0, np.sin(5 * ts)) ** 4, -22.0)
    R = lambda ts: np.stack([Ry(a) @ Rx(b) for a, b in zip(yaw(ts), pit(ts))]); k = 1.6; z = k * .34; s.p("spar", lambda ts: (pos(ts), R(ts)), k)
    for e, n in ((1, "sparL"), (-1, "sparR")): s.p(n, lambda ts, e=e: (pos(ts) + np.einsum("tij,j->ti", R(ts), V(e * .075 * z, .045 * z, .03 * z)), R(ts) @ np.stack([Rz(e * ((12 + 55 * math.sin(2 * PI * 11 * t)) * (1 - w) - 62 * w)) @ Ry(e * 72 * w) for t, w in zip(ts, fold(ts))])), k, vis=lambda t: t >= t_fly - .06)
perch(s, a); s.p("flower", lambda ts, a=a: (a.eyes() + np.einsum("tij,j->ti", a.R[:, IX["head"]] @ a.sk.R0[IX["head"]].T, V(-.255, .13, .02)), a.R[:, IX["head"]] @ a.sk.R0[IX["head"]].T @ Ry(-60) @ Rz(14)), k=1.5)
# ================================================================ 23
s = Shot(62.48, CB, "block", [(62.48, (-.08, 1.40, 2.75), (.17, 1.27, .8), 31), (64.15, (.0, 1.36, 2.35), (.19, 1.26, .8), 29)], key=63.8); cell(s, led=lambda t: 3 if t < 62.9 else (4 if t < 63.55 else 5)); q = loc(.15, .80, -4); tick = lambda t: 72 + 18 * min(1, (int((t - 62.48) * 4) / 4) / 1.1)
a = s.a("doc", clip="idle-a", at=(.15, .80), face=-4, lean=5, hands={"l": [(0, q(.02, 1.17, .52), handR(dirs(-4)(-.35, .9, .1), dirs(-4)(.1, 0, -1), "l"))]}, fingers={"l": "hold", "r": "fist"}, look=[(0, q(.02, 1.2, .55)), (63.65, (-.1, 1.4, 3), .7)], mood=[(0, "think"), (63.6, "shock")]); s.facing("watch", a, "l", Ry(-5) @ Rx(-6), (.02, .08, .14), 1.8, also=[("whand", spin(tick))])
s = Shot(64.15, CB, "cell", [(64.15, (.52, 1.40, -.25), (-.62, 1.28, -1.6), 43), (END, (.22, 1.42, -.58), (-.72, 1.36, -1.6), 41)], key=65.3); cell(s, front=False); a, F_ = petter(s); TS = 64.95
a.hands["l"] += [(TS, loc(-.98, -1.65, 48)(.36, 1.22, .40), TH(48, "l", 60), .14)]; a.hands["r"] += [(TS + .05, loc(-.98, -1.65, 48)(-.36, 1.16, .40), TH(48, "r", 60), .16)]; a.fingers = {"r": [(-9, "relax"), (TS, "fist")], "l": [(-9, "point"), (TS + .02, "fist")]}; a.look = [(0, F_ + V(0, .08, 0)), (TS - .12, (.2, 1.45, .2), .95, )]; a.mood = [(0, "dreamy"), (64.62, "stun"), (TS, "annoyed"), (TS + .16, "angry"), (65.6, "rage")]; a.lean = [(0, 8), (TS, 17, .2)]; a.shrug = [(0, 0), (TS, 14, .2)]; a.tilt = [(0, 8), (64.6, 0, .12)]; a.nod = [(0, 0), (TS, 6, .2)]; a.twist = [(0, 0)] + [(65.3 + .09 * i, (3 if i % 2 else -3), .05) for i in range(9)]
perch(s, a, TS - .08)
# the flower falls out of place
s.p("flower", lambda ts, a=a: (lambda h, R: (h + np.einsum("tij,j->ti", R, V(-.255, .13, .02)) + np.stack([V(-.10 * u, -2.6 * u * u, .22 * u) for u in np.maximum(0, ts - TS - .05)]), R @ np.stack([Ry(-60) @ Rz(14 + 260 * max(0, t - TS - .05)) for t in ts])))(a.eyes(), a.R[:, IX["head"]] @ a.sk.R0[IX["head"]].T), k=1.5)


# ================================================================ faces
def face(act, ts):
    ks = act.mood if isinstance(act.mood, list) else [(-9, act.mood)]; m = np.array([FX[[k for k in ks if k[0] <= t + 1e-6][-1][1] if ks[0][0] <= t else ks[0][1]] for t in ts]); seed = zlib.crc32((act.who + str(round(ts[0], 2))).encode()) % 997
    if act.says:
        g = {"bob": (12.67, 13.97), "rule": (14.2, 16.0), "ask": (31.5, 33.8), "swore": (55.2, 56.95)}[act.says]
        for w in WORDS:
            if g[0] - .05 <= w["s"] < g[1]:
                for i, t in enumerate(ts):
                    if w["s"] - .02 <= t < w["e"] + .02: q = int((t - w["s"]) / .105) % 3; n = w["w"].lower(); m[i] = (FX["dry_a"] if q != 1 else FX["bored"]) if act.says == "bob" else FX[("say_o" if "o" in n or "u" in n else "say_a", "say_e", "say_a")[q]]
    if act.blink:
        t = ts[0] - .3 + (seed % 23) / 10
        while t < ts[-1]:
            for i, x in enumerate(ts):
                if t <= x < t + .10 and CELLS[m[i]] in ("calm", "happy", "grin", "bored", "strict", "think", "worried", "stun", "annoyed", "drowsy", "dreamy", "smirk", "sad"): m[i] = FX["sleep"]
            t += 1.7 + (seed * 7 % 13) / 8; seed += 5
    return m


def bake(fps, only=None):
    out = H + "/film/%d" % fps; os.makedirs(out, exist_ok=True); meta = []; NF = round(END * fps); rep = []
    for i, s in enumerate(SHOTS):
        f0 = round(s.t0 * fps); f1 = round(SHOTS[i + 1].t0 * fps) if i + 1 < len(SHOTS) else NF
        if only is not None and i not in only: continue
        # the acting is solved on a fixed fine clock with a little lead-in, then read at this film's own frames
        pre = 8; ts = (np.arange(f0 - pre, f1 + 2)) / fps; Z = {}
        for k, a in enumerate(s.acts): a.solve(ts)
        S = slice(pre, pre + f1 - f0); tt = ts[S]; n = len(tt); A = []
        for k, a in enumerate(s.acts): Z["R%d" % k] = a.R[S].astype(np.float32); Z["p%d" % k] = a.p[S].astype(np.float32); Z["c%d" % k] = face(a, tt).astype(np.uint8); A.append(a.who); rep.append((i, a))
        M = np.zeros((len(s.props), n, 13), np.float32); PR = []
        for k, p in enumerate(s.props):
            c, R = p["m"](ts); c = np.asarray(c)[S]; R = np.asarray(R)[S]; kk = np.array([p["k"](t) if callable(p["k"]) else p["k"] if isinstance(p["k"], tuple) else (p["k"],) * 3 for t in tt], float); M[k, :, :9] = (R * kk[:, None, :]).reshape(n, 9); M[k, :, 9:12] = c; M[k, :, 12] = [1 if p["vis"] is None or p["vis"](t) else 0 for t in tt]; PR.append(p["g"])
            if p["cell"] is not None: Z["led"] = np.array([p["cell"](t) if callable(p["cell"]) else p["cell"] for t in tt], np.uint8)
        kt = s.cam; C = np.zeros((n, 7), np.float32)
        for j, t in enumerate(tt):
            a, b = kt[0], kt[-1]
            for u, v in zip(kt, kt[1:]):
                if u[0] <= t: a, b = u, v
            x = min(1, max(0, (t - a[0]) / (b[0] - a[0]))); x = x * .35 + .65 * x * x * (3 - 2 * x) if len(kt) == 2 else x * x * (3 - 2 * x); dr = .006; e = V(*a[1]) * (1 - x) + V(*b[1]) * x; l = V(*a[2]) * (1 - x) + V(*b[2]) * x; big = s.light == "yard"; sh = 0
            if abs(t - 34.82) < .4 and 33.9 < s.t0 + .1 < 34.2: sh = .022 * math.exp(-9 * max(0, t - 34.80)) * math.sin(70 * t) * (t > 34.79)
            if s.t0 == 53.0: sh = .02 * math.exp(-6 * max(0, t - TR)) * math.sin(60 * t) * (t > TR) + .004 * math.sin(t * 15)
            e = e + V(dr * math.sin(t * 1.3), dr * math.sin(t * 1.7 + 1) + sh, 0); C[j, :3] = e; C[j, 3:6] = l + V(0, sh, 0); C[j, 6] = a[3] * (1 - x) + b[3] * x
        np.savez_compressed(out + "/%02d.npz" % i, M=M, C=C, **Z); meta.append(dict(i=i, f0=f0, f1=f1, t0=s.t0, sets=s.sets, light=s.light, actors=A, props=PR, key=round((s.key or s.t0 + .5) * fps)))
    if only is None: json.dump(dict(fps=fps, nf=NF, shots=meta, cells=CELLS), open(out + "/film.json", "w"))
    return rep


def checks():
    """numbers instead of hope: planted feet, hands where they should be, nobody below the floor"""
    for i, s in enumerate(SHOTS):
        for a in s.acts:
            m = []
            for sd, ks in a.hands.items():
                k = [q for q in (ks if isinstance(ks, list) else [(-9, ks)])]; T = a.ts; best = 0
                for j, q in enumerate(k):
                    if q[1] is None: continue
                    t1 = k[j + 1][0] if j + 1 < len(k) else T[-1]; ov = q[3] if len(q) > 3 and q[3] else .25; w = (T > q[0] + ov) & (T < t1) & (T > T[8]) & (T < T[-3])
                    if w.any(): d = np.linalg.norm(a.palm(sd) - a.val(q[1]), axis=1)[w]; best = max(best, d.max())
                if best > .045: m.append("hand %s misses by %.2f m" % (sd, best))
            lo = min(a.p[8:-2, IX["ball_" + x], 1].min() for x in "lr")
            if lo < -.02: m.append("foot under the floor %.2f" % lo)
            for x in "lr":
                b = a.p[8:-2, IX["ball_" + x]]; dt = a.ts[1] - a.ts[0]; v = np.linalg.norm(np.diff(b[:, [0, 2]], axis=0), axis=1) / dt; w = (b[:-1, 1] < .03 * a.sk.size) & (v > .5)
                if w.mean() > .12: m.append("foot %s slides in %d%% of the frames" % (x, 100 * w.mean()))
            if m: print("shot %02d %-5s" % (i + 1, a.who), "; ".join(m))


if __name__ == "__main__":
    if "--cast" in sys.argv: import cast; cast.build(cells={n: CELLDEF for n in cast.ALL})
    bake(24); checks(); bake(30); print(len(SHOTS), "shots,", round(END, 2), "seconds")
