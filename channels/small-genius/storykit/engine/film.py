"""The film: build/film.json (made by plan.py) -> frames. Nothing about any one story lives here.
sh bl.sh -P engine/film.py -- STORY_DIR --out DIR [--pct 45] [--spp 24] [--frames 1-200,300] [--step 1] [--mb] [--check]
Finished frames are kept with a fingerprint of what is in them: stop and start whenever you like, and after a change to the
story only the frames that really changed are rendered again."""
import bpy, os, sys, json, math, random, time, hashlib
from mathutils import Vector, Quaternion, Matrix
HERE = os.path.dirname(os.path.abspath(__file__))
a = sys.argv[sys.argv.index("--") + 1:]; STORY = os.path.abspath(a[0]); B = os.path.join(STORY, "build"); os.environ["STORY_BUILD"] = B
for p in (os.path.join(HERE, "paint"), os.path.join(HERE, "rig"), HERE):
    if p in sys.path: sys.path.remove(p)
    sys.path.insert(0, p)
import sets as S, meshkit as K, city as T, light as LT, car as C, toonrig as TR, world as WD, looks as LK, harbor as HB
from meshkit import MB, V, lin
ENGINE = "2"      # raise when a change here changes the picture: every frame is then rendered again
F = json.load(open(os.path.join(B, "film.json"), encoding="utf-8")); FPS = F["fps"]; NF = F["nf"]; PI = math.pi; hx = T.hx
def arg(k, d=None): return a[a.index(k) + 1] if k in a else d
OUT = os.path.abspath(arg("--out", os.path.join(B, "draft"))); PCT = int(arg("--pct", "45")); SPP = int(arg("--spp", "24")); STEP = int(arg("--step", "1"))
FRAMES = sorted({min(NF, f) for part in arg("--frames", "1-%d" % NF).split(",") for f in (range(int(part.split("-")[0]), int(part.split("-")[1]) + 1, STEP) if "-" in part else [int(part)])})
t0 = time.time()
def log(*x): print("[film %.0fs]" % (time.time() - t0), *x, flush=True)
ease = WD.ease
def sm(x0, x1, f): return ease((f - x0) / max(1e-6, x1 - x0))
rnd = lambda i, k=0: (math.sin(i * 127.1 + k * 311.7) * 43758.5453) % 1.0
def within(f, on): return any(x <= f <= y for x, y in on)

bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; LT.settings(SPP); sc.render.resolution_percentage = PCT; sc.render.fps = FPS
if "--cpu" in a: sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 3; sc.cycles.transparent_max_bounces = 24; sc.render.threads_mode = "FIXED"; sc.render.threads = 6      # test pictures while the graphics card is busy
W = WD.World(F["world"]); R = W.R; M = R["M"]; L = LT.Lights(R); log("world built")
EX = None; TOUCH = []      # one-off gags of this story. extras.people(film): before anybody is posed; extras.setup(film); extras.frame(film, f); extras.state(film, f). TOUCH: (name, tool point(f), target point(f), f0, f1) is checked by --check
if os.path.exists(os.path.join(STORY, "extras.py")): sys.path.insert(0, STORY); import extras as EX
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam; cam.rotation_mode = "QUATERNION"; cam.data.sensor_width = 36; cam.data.clip_start = .05; cam.data.clip_end = 900
link = sc.collection.objects.link


# ================================================================ where everybody is
class Path:
    def __init__(self, pts, step=.25):
        if len(pts) < 2: self.ln = [V(*pts[0][:2], 0)] * 2
        else: self.ln = WD.ribbon(MB("_"), pts, 1, 0, M["wood"], step)[1]
        self.s = [0.0]
        for p, q in zip(self.ln, self.ln[1:]): self.s.append(self.s[-1] + (q - p).length)
        self.L = self.s[-1]
    def at(self, d):
        d = max(0.0, min(self.L, d)); lo, hi = 0, len(self.s) - 1
        while hi - lo > 1: m = (lo + hi) // 2; lo, hi = (m, hi) if self.s[m] <= d else (lo, m)
        g = self.s[hi] - self.s[lo]; t = (d - self.s[lo]) / g if g > 1e-9 else 0; p = self.ln[lo].lerp(self.ln[hi], t); u = self.ln[hi] - self.ln[lo]; return p, (u.normalized() if u.length > 1e-9 else V(0, 1, 0))
def trap(t, e=.18):
    """0..1 with a soft start and stop and a steady middle"""
    t = max(0.0, min(1.0, t)); k = 1 / (1 - e); return k * t * t / (2 * e) if t < e else k * (t - e / 2) if t < 1 - e else 1 - k * (1 - t) ** 2 / (2 * e)
GZ = lambda x, y: .15 if F["world"]["base"] == "town" and (abs(x) > 8 or y > 8) and not -64 < x < -44 else 0.0      # the town's pavements
class Mover:
    """root(f): the person's feet. legs(f): metres per frame and direction"""
    def __init__(self, p):
        self.p = p; self.seg = []; self.along = None
        if p.get("along"): q = p["along"]; self.path = Path(q["pts"]); self.along = q; return
        pos = p["at"]
        for e in p["acts"]:
            if "place" in e: self.seg.append((e["f"], e["f"], None, e["place"])); pos = e["place"]
            if e.get("walk"):
                pa = Path([self.where(e["f"])[:2]] + [q[:2] for q in e["walk"]]); n = max(6, int((e.get("over") or pa.L / 1.45) * FPS)); self.seg.append((e["f"], e["f"] + n, pa, e["walk"][-1]))
    def where(self, f):
        pos = self.p["at"]
        for f0, f1, pa, end in self.seg:
            if f < f0: break
            pos = end if f >= f1 else tuple(pa.at(pa.L * trap((f - f0) / (f1 - f0)))[0])
        return (pos[0], pos[1], pos[2] if len(pos) > 2 and pos[2] else GZ(pos[0], pos[1]))
    def d(self, f): q = self.along; s = (q["start"] + q["v"] * f / FPS) % self.path.L; return self.path.L - s if q["back"] else s
    def root(self, f):
        if self.along: p, u = self.path.at(self.d(f)); s = self.along["side"] * (1 if not self.along["back"] else -1); return V(p.x - u.y * s, p.y + u.x * s, GZ(p.x, p.y))
        return V(*self.where(f))
    def walking(self, f):
        if self.along: return True
        return any(f0 <= f < f1 for f0, f1, pa, _ in self.seg if pa)
    def vis(self, f): return not self.along or all(.35 < self.d(g) < self.path.L - .35 for g in (f - 1, f, f + 1)) and abs(self.d(f + 1) - self.d(f - 1)) < 1
PPL = {n: dict(p, mv=Mover(p)) for n, p in F["people"].items()}
if EX and hasattr(EX, "people"): EX.people(sys.modules[__name__])

# ================================================================ cars
CARS = {}
for nm, d in F["cars"].items():
    c = C.Car(nm, d["style"], d["color"], taxi=d["taxi"], hero=d["hero"]); c.spike.hide_render = True; CARS[nm] = dict(d, c=c, p=Path(d["path"]) if len(d["path"]) > 1 else None)
def car_at(nm, f):
    d = CARS[nm]
    if not d["p"]: return d["path"][0][0], d["path"][0][1], math.radians(d["turn"]), 0.0, 0.0
    s = lambda g: d["p"].L * trap((g - d["f0"]) / (d["f1"] - d["f0"])); x = s(f); p, _ = d["p"].at(x); p0, p1 = d["p"].at(max(0, x - 1.1))[0], d["p"].at(min(d["p"].L, x + 1.1))[0]; u = (p1 - p0); acc = s(f + 2) - 2 * s(f) + s(f - 2); return p.x, p.y, math.atan2(-u.x, u.y), max(-.06, min(.05, acc * .35)), x
def car_mat(nm, f): x, y, yw, p, _ = car_at(nm, f); return Matrix.Translation((x, y, 0)) @ Matrix.Rotation(yw, 4, "Z") @ Matrix.Rotation(p, 4, "X")
def car_steer(nm, f): d = car_at(nm, f + 2)[2] - car_at(nm, f - 2)[2]; d = (d + PI) % (2 * PI) - PI; return max(-.5, min(.5, d * 1.6))

# ================================================================ camera: every checkpoint = what to see + which shot; one smooth flight between cuts
def target(n, f):
    """point, height, kind, front angle"""
    if n in PPL: p = PPL[n]; q = car_mat(p["drives"], f) @ V(-.42, .15, .55) if p.get("drives") else p["mv"].root(f); return q, p["h"] * (.55 if p.get("drives") else 1), "person", None
    if n in CARS: x, y, yw = car_at(n, f)[:3]; return V(x, y, 0), 1.5, "car", math.degrees(yw)
    c, h, fr = W.where[n]; d = next(x for x in F["world"]["things"] if x.get("id") == n)
    if d.get("moves"): c = c + W_solo(n, f)
    return c, h, "thing", fr
def W_solo(n, f):
    o, d = W.solo[n]; p = V(0, 0, 0); piv = V(*(list(d["at"]) + [0, 0])[:3])
    for q in d.get("moves", []):
        if f >= q["f"] and q.get("to"): p = p.lerp(V(*(list(q["to"]) + [0])[:3]) - piv, ease((f - q["f"]) / max(1, q.get("over", 1) * 24)))
    return p
#            frame height (x person height), look at (x height), tilt, lens | frame height for a thing
SHOT = {"close": (.80, .77, 2, 40, .5), "medium": (1.55, .64, 4, 33, .85), "full": (2.1, .58, 6, 30, 1.0), "wide": (3.6, .72, 8, 26, 1.5), "low": (1.9, .66, -13, 25, 1.25), "high": (3.2, .4, 34, 28, 1.6), "crane": (8, .3, 30, 25, 2.1), "aerial": (17, .1, 50, 25, 3.0), "top": (14, 0, 82, 28, 2.6), "window": (.95, 0, 0, 28, 1)}
DIRS = {"south": 0, "front": 0, "east": 90, "right": 90, "north": 180, "behind": 180, "west": -90, "left": -90}
def shot(k, last_from):
    """-> camera place, look point, lens, angle used; at the checkpoint's own frame"""
    fh, lk, el, ln, fth = SHOT[k["shot"]]; f = k["f"]; see = k["see"]; fr = k.get("from")
    if isinstance(see[0], (list, tuple)): c, h, kind, fa = V(*see[0][:3]), 1.7, "spot", None; r = 0
    else:
        q = [target(n, f) for n in see]; c = sum((x[0] for x in q), V(0, 0, 0)) / len(q); h = max(x[1] for x in q); kind = q[0][2]; fa = q[0][3]; r = max((x[0] - c).xy.length for x in q)
    if k["shot"] == "window" and kind in ("person", "car"):
        nm = PPL[see[0]]["drives"] if kind == "person" else see[0]; m = car_mat(nm, f); return m @ V(-2.35 - k.get("dist", 0), .05, 1.48), m @ V(-.35, .12, 1.18), k.get("lens", ln), None
    az = DIRS.get(fr, fr) if fr is not None else (last_from if last_from is not None else 0 if fa is None else fa); az = math.radians(float(az)); ln = k.get("lens", ln)
    if kind == "thing": H = h * fth; look = V(c.x, c.y, c.z)
    elif kind == "car": H = max(2.6, 3.0 * fh / 1.55); look = c + V(0, 0, .8)
    else: H = max(h * fh, (2 * r + h * .7) / .5625 * (1.0 if fh < 3 else 1.1) if r else 0); look = c + V(0, 0, h * lk)
    d = float(k["dist"]) if "dist" in k else H * ln / 36.0; el = math.radians(el if "over" not in k else k["over"]); p = look + V(math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)) * d
    if k.get("aim"): look = look + V(*(list(k["aim"]) + [0, 0])[:3])
    if k.get("shift"): s = float(k["shift"]); X = V(math.cos(az), math.sin(az), 0); p += X * s; look += X * s
    p.z += float(k.get("up", 0)); p.z = max(.35, p.z); return p, look, ln, math.degrees(az)
class Flight:
    """monotone Hermite through the checkpoints; a checkpoint whose subject moves carries the camera along with it"""
    def __init__(self, ks, f1):
        self.f0 = ks[0]["f"]; self.f1 = f1; n = len(ks); fr = None; rows = []
        def foll(k, f): return sum((target(x, f)[0] for x in k["see"]), V(0, 0, 0)) / len(k["see"]) if not isinstance(k["see"][0], (list, tuple)) else V(0, 0, 0)
        mv = [any(isinstance(x, str) and (x in CARS or (x in PPL and (PPL[x]["mv"].seg or PPL[x].get("drives"))) or (x in W.solo and W.solo[x][1].get("moves"))) for x in k["see"]) for k in ks]
        self.c = {self.f0: V(0, 0, 0)}; g = self.f0
        while g < f1 + 1:      # carry = the subject's own travel, handed over smoothly from one checkpoint to the next
            i = max(j for j in range(n) if ks[j]["f"] <= g); t = ease((g - ks[i]["f"]) / (ks[i + 1]["f"] - ks[i]["f"])) if i + 1 < n else 0.0; d = V(0, 0, 0)
            if mv[i]: d += (foll(ks[i], g + 1) - foll(ks[i], g)) * (1 - t)
            if i + 1 < n and mv[i + 1] and t > 0: d += (foll(ks[i + 1], g + 1) - foll(ks[i + 1], g)) * t
            self.c[g + 1] = self.c[g] + (d if d.length < 1.5 else V(0, 0, 0)); g += 1
        yw = None
        for k in ks:
            p, l, ln, az = shot(k, fr); fr = az if az is not None else fr; c = self.c[k["f"]]; d = p - l; y = math.atan2(d.x, -d.y); y = y if yw is None else yw + (y - yw + PI) % (2 * PI) - PI; yw = y; rows.append([*(l - c), y, math.asin(max(-1, min(1, d.z / d.length))), math.log(d.length), ln])
        if n == 1: rows.append([x for x in rows[0]]); ks = ks + [dict(ks[0], f=f1 + 1)]; rows[1][5] -= .08; rows[1][3] += .03      # one checkpoint: a slow push in, never a frozen frame
        elif f1 - ks[-1]["f"] > 18 and not ks[-1].get("still"): ks = ks + [dict(ks[-1], f=f1 + 1)]; rows.append(list(rows[-1])); rows[-1][5] -= .06; rows[-1][3] += .02
        self.f = [float(k["f"]) for k in ks]; self.r = rows; n = len(ks); self.m = []
        for c in range(7):
            y = [r[c] for r in rows]; d = [(y[i + 1] - y[i]) / (self.f[i + 1] - self.f[i]) for i in range(n - 1)]; m = [0.0] * n
            for i in range(1, n - 1):
                if d[i - 1] * d[i] > 0: w1 = 2 * (self.f[i + 1] - self.f[i]) + (self.f[i] - self.f[i - 1]); w2 = (self.f[i + 1] - self.f[i]) + 2 * (self.f[i] - self.f[i - 1]); m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i])
            self.m.append(m)
    def at(self, f):
        Fk = self.f; g = min(max(f, Fk[0]), Fk[-1]); i = max(j for j in range(len(Fk) - 1) if Fk[j] <= g) if g < Fk[-1] else len(Fk) - 2; h = Fk[i + 1] - Fk[i]; t = (g - Fk[i]) / h; t2, t3 = t * t, t * t * t
        v = [(2 * t3 - 3 * t2 + 1) * self.r[i][c] + (t3 - 2 * t2 + t) * h * self.m[c][i] + (3 * t2 - 2 * t3) * self.r[i + 1][c] + (t3 - t2) * h * self.m[c][i + 1] for c in range(7)]
        g = min(max(f, self.f0), self.f1); lo = int(math.floor(g)); q = self.c[lo].lerp(self.c.get(lo + 1, self.c[lo]), g - lo); lk = V(*v[:3]) + q; D = math.exp(v[5]); p = lk + V(math.sin(v[3]) * math.cos(v[4]), -math.cos(v[3]) * math.cos(v[4]), math.sin(v[4])) * D; p.z = max(.3, p.z); b = .012; p += V(b * math.sin(f * .061), b * math.sin(f * .047 + 2), b * math.sin(f * .073 + 4)); return p, lk, v[6]
KEYS = F["camera"]; CUTS = [k["f"] for k in KEYS if k["cut"]]; FL = []
OWN_CAM = getattr(EX, "cam_at", None)      # a story can bring its own camera track
for i, s in enumerate(CUTS): e = CUTS[i + 1] if i + 1 < len(CUTS) else NF + 1; FL.append((s, Flight([k for k in KEYS if s <= k["f"] < e], e - 1)))
def cam_at(f): return OWN_CAM(f) if OWN_CAM else [c for s_, c in FL if f >= s_ - .5][-1].at(f)
def set_cam(f): l, t, n = cam_at(f); cam.location = l; cam.rotation_quaternion = (t - l).to_track_quat("-Z", "Y"); cam.data.lens = n; focus(f, l, t, n); return l, t
FOCUS = float(F.get("focus", 1.0))
def focus(f, l, t, n):
    """close shots fall out of focus behind the people, wide shots stay sharp all over"""
    d = (t - l).normalized(); zs = [z for z in ((p["mv"].root(f) + V(0, 0, p["h"] * .75) - l).dot(d) for nm, p in PPL.items() if within(f, p["on"]) and not p.get("drives") and (p["mv"].root(f) + V(0, 0, p["h"] * .75) - l).length > .6 and (p["mv"].root(f) + V(0, 0, p["h"] * .75) - l).normalized().dot(d) > math.cos(math.atan(10 / n))) if z > .6]
    z = min(zs) if zs else (t - l).length; b = FOCUS * .020 * max(0.0, min(1.0, 1 - (z - 3.0) / 8.0)); do = cam.data.dof; do.use_dof = b > .001 and "--cpu" not in a; do.focus_distance = z; do.aperture_fstop = max(.05, (n / 1000) ** 2 / max(1e-6, b * .036 * z))
SHAKE = [(e["f"], .06 * e["size"]) for e in F["fx"] if e["kind"] == "shake"]
def shake(f):
    d = V(0, 0, 0)
    for g, am in SHAKE:
        if g <= f < g + 14: k = am * math.exp(-(f - g) / 3.5); d += V(k * math.sin(f * 2.9), 0, k * math.cos(f * 3.7))
    return d
def right(f): l, t, _ = cam_at(f); x = (t - l).cross(V(0, 0, 1)); return x.normalized() if x.length > 1e-6 else V(1, 0, 0)

# ================================================================ people: moods, poses, walks
N0 = dict(eo=.8, ew=0, arc=0, brow=0, brow_lift=0, mo_open=0, mo_smile=.1, mo_wide=.95, mo_asym=.3, mo_teeth=0, red=0, sweat=0, vein=0)
MOOD = {"neutral": {}, "happy": dict(mo_smile=.9, mo_asym=0), "grin": dict(eo=0, arc=1, mo_smile=1, mo_open=.25, mo_asym=0), "smug": dict(eo=.5, mo_smile=.65, mo_asym=1, brow=.01), "laugh": dict(eo=0, arc=1, mo_smile=1, mo_open=.8, mo_asym=0), "angry": dict(eo=.85, brow=-.2, mo_smile=-.6, mo_asym=0),
        "shout": dict(eo=1, ew=.5, brow=-.2, mo_open=.8, mo_smile=-.3, red=.36, vein=1), "shock": dict(eo=1, ew=1, brow=.18, brow_lift=.08, mo_open=.7, mo_smile=-.4), "worried": dict(eo=.95, ew=.4, brow=.15, mo_smile=-.55, sweat=1), "sad": dict(eo=.6, brow=.16, mo_smile=-.75), "sleepy": dict(eo=.28, mo_smile=-.1, brow=.05), "sly": dict(eo=.55, mo_smile=.55, mo_asym=1, brow=-.05)}
A0 = dict(aLx=-.74, aLy=2.42, aRx=.9, aRy=2.42, lean=0, tilt=0, squash=1, fL=0, fR=0)
#  pose: (held shape, swings every n frames: channel -> (a, b))
POSE = {"idle": ({}, 0, {}), "arms_up": (dict(aLx=-1.35, aLy=4.9, aRx=1.45, aRy=4.9, lean=-3, squash=1.05), 0, {}), "hips": (dict(aLx=-.72, aLy=2.75, aRx=.88, aRy=2.75, squash=1.02), 0, {}), "point_left": (dict(aLx=-1.9, aLy=3.8, lean=-5, tilt=-4), 0, {}), "point_right": (dict(aRx=2.0, aRy=3.8, lean=5, tilt=4), 0, {}), "point_up": (dict(aRx=1.15, aRy=5.2, lean=-2), 0, {}),
        "wave": (dict(aRx=1.3, aRy=4.9, tilt=4), 5, dict(aRx=(1.0, 1.65), aRy=(4.95, 4.75))), "cheer": (dict(aLx=-1.3, aLy=5.0, aRx=1.4, aRy=5.0), 5, dict(hop=(.28, 0), aLy=(5.2, 4.5), aRy=(5.2, 4.5), squash=(1.06, .93))), "talk": (dict(aRx=1.15, aRy=3.1, fR=1), 8, dict(aRy=(3.5, 2.9), aRx=(1.25, 1.0), lean=(2, -2), tilt=(3, -2))),
        "shrug": (dict(aLx=-1.35, aLy=3.5, aRx=1.5, aRy=3.5, tilt=9, squash=.97), 0, {}), "think": (dict(aRx=.42, aRy=4.05, fR=1, aLx=-.2, aLy=2.9, fL=1, tilt=7), 0, {}), "facepalm": (dict(aRx=.25, aRy=4.75, fR=1, tilt=10, lean=6, squash=.95), 0, {}), "slump": (dict(aLx=-.55, aLy=2.2, aRx=.75, aRy=2.2, lean=9, tilt=12, squash=.9), 0, {}),
        "hold": (dict(aRx=.95, aRy=3.3, fR=1, aLx=-.2, aLy=3.0, fL=1), 0, {}), "work": (dict(aLx=-.1, aLy=2.2, aRx=1.1, aRy=2.5, fL=1, fR=1, lean=14, squash=.95), 7, dict(aRy=(2.9, 1.9), aLy=(2.5, 1.7), lean=(9, 17), squash=(1.0, .92))), "crossed": (dict(aLx=.45, aLy=3.15, aRx=-.2, aRy=3.2, fL=1, fR=1, squash=1.0), 0, {}),
        "run_panic": (dict(aLx=-1.2, aLy=4.9, aRx=1.3, aRy=4.9), 4, dict(aLx=(-1.4, -.9), aRx=(1.0, 1.5), tilt=(-6, 6))), "nod": ({}, 6, dict(hdy=(-.06, .02), tilt=(5, -1))), "shake": ({}, 5, dict(tilt=(-8, 8), look=(-.5, .5))), "jump": ({}, 0, {})}
class Person(TR.Toon):
    """the rig, with its tracks prepared once (the kit sorted every key list on every read)"""
    _tr = None
    def val(self, k, f):
        if self._tr is None: self._tr = {}
        q = self._tr.get(k)
        if q is None:
            ks = sorted(self.ch.get(k, {}).items()); self._tr[k] = q = (ks, [x for x, _ in ks])
        ks, xs = q
        if not ks: return TR.DEF.get(k, 0.0)
        if len(ks) < 2: return ks[0][1]
        import bisect; i = max(0, min(len(ks) - 2, bisect.bisect_right(xs, f) - 1)); lo, hi = max(0, i - 1), min(len(ks), i + 3)      # a monotone cubic only needs its neighbours
        if k in TR.FAST_T: return TR.snap_interp(ks[i:i + 2], f, TR.FAST_T[k])
        if lo == 0 and hi == len(ks): return TR.mono_cubic(ks, f)
        pad = ks[lo:hi]
        if lo > 0: pad = [ks[lo - 1]] + pad if lo - 1 >= 0 else pad
        if hi < len(ks): pad = pad + [ks[hi]]
        return TR.mono_cubic(pad, f)
TOONS = {}
def act(nm, p):
    """story words -> rig keys: hold a pose, swing inside it, move to the next in 6 frames"""
    t = TOONS[nm]; mv = p["mv"]; cur = {}; dy = t.G["bh"] - 2.05
    def go(f, over=6, **ch):
        for k, v in ch.items():
            if k in ("aLy", "aRy"): v += dy
            if k in cur and cur[k] != v: t.key(f, **{k: cur[k]})
            t.key(f + (over if k in cur else 0), **{k: v}); cur[k] = v
    drive = bool(p.get("drives"))
    if drive: A = dict(aLx=-.6, aLy=3.2, aRx=.6, aRy=3.2, lean=0, tilt=0, squash=1, fL=1, fR=1)
    else: A = dict(A0, **(dict(aRx=1.25, aRy=4.0) if any(h["prop"] == "placard" for h in p.get("holds", [])) else {}))      # a placard is carried high, above the faces
    ev = [dict(f=1, mood=p["mood"], pose=p.get("pose", "idle"))] + p["acts"]; ev.sort(key=lambda e: e["f"])
    ms = [e for e in ev if "mood" in e]; ps = [e for e in ev if "pose" in e]
    for e in ms: go(e["f"], 3, **dict(N0, **MOOD[e["mood"]]))
    walks = [(1, NF + 1)] if mv.along else [(f0, f1) for f0, f1, pa, _ in mv.seg if pa]; free = lambda f: not any(x <= f < y for x, y in walks)
    for i, e in enumerate(ps):
        f0 = e["f"]; f1 = ps[i + 1]["f"] if i + 1 < len(ps) else NF + 8; held, per, sw = POSE[e["pose"]]; go(f0, 6, **{k: v for k, v in dict(A, **held).items() if not (drive and k in ("fL", "fR"))})
        if f0 > 1 and free(f0): t.key(f0 + 3, squash=cur["squash"] * 1.05)      # a small stretch on the way
        if e["pose"] == "jump": t.key(f0, hop=0, squash=.88); t.key(f0 + 5, hop=.55, squash=1.1); t.key(f0 + 10, hop=0, squash=.9); t.key(f0 + 14, hop=0, squash=1.0)
        if per:
            for j, g in enumerate(range(f0 + 7, min(f1 - 2, NF + 8), per)):
                for k, v in sw.items(): t.key(g, **{k: v[j % 2] + (dy if k in ("aLy", "aRy") else 0)}); cur[k] = v[j % 2] + (dy if k in ("aLy", "aRy") else 0)
            if f1 < NF: go(max(f0 + 8, f1 - 1), 1, hop=0)
    for e in ev:
        if "look" in e: v = e["look"]; go(e["f"], 4, look=v if isinstance(v, (int, float)) else {"left": -.9, "right": .9, "ahead": 0}.get(v, 0) if not (v in PPL or v in W.where) else .9 * (1 if (target(v, e["f"])[0] - mv.root(e["f"])).dot(right(e["f"])) > 0 else -1))
    t._tr = None
    if p.get("facing"): t.key(1, turn=.45, dir=-1 if p["facing"] == "left" else 1)
    for w0, w1 in walks:
        if not mv.along:      # stand exactly as before until the first step
            t._tr = None; was = {k: t.val(k, w0 - 1) if k in t.ch else A0.get(k, 0) + (dy if k in ("aLy", "aRy") else 0) for k in ("aLx", "aLy", "aRx", "aRy", "turn", "lean")}; t.key(w0 - 1, hop=0, lLx=-.24, lRx=.38, lLy=0, lRy=0, **was)
        g = w0 + (0 if mv.along else 3); n = 0; side = None; armp = any(POSE[e["pose"]][0] for e in ps if w0 - 1 <= e["f"] < w1) or (ps and POSE[[e for e in ps if e["f"] <= w0 + 1][-1]["pose"]][0]); holds = bool(p.get("holds"))
        while g < w1:
            v = (mv.root(min(w1, g + 1)) - mv.root(max(w0, g - 1))) / 2; v = v if v.length < 1 else V(0, 0, 0); sp = v.length * FPS; hc = int(max(4, min(9, round(9.0 / max(.8, sp))))); hc += hc % 2 if hc > 4 else 0; x = v.normalized().dot(right(min(NF, g))) if v.length > 1e-5 else 0.0
            s = 1 if x >= 0 else -1
            if side is None or (s != side and abs(x) > .12): (t.key(g - 2, dir=side) if side is not None else None); t.key(g, dir=s); side = s
            k = max(.45, abs(x)); amp = min(1.25, .55 + .35 * sp); ph = n % 2; o = side or 1
            t.key(g, turn=.12 + .74 * min(1, abs(x) * 1.4), lLx=.06 + o * k * amp * (.56 if ph else -.5), lRx=.06 + o * k * amp * (-.5 if ph else .56), lLy=0, lRy=0, hop=0, lean=o * 5 * k * min(1, sp))
            t.key(g + hc / 2, hop=.07 * min(1, sp), lLy=.34 * min(1, sp) if not ph else 0, lRy=.34 * min(1, sp) if ph else 0)
            if not armp and not holds: t.key(g, aLx=-.45 + (.34 if ph else -.34) * k, aRx=.6 + (-.34 if ph else .34) * k, aLy=2.45 + dy, aRy=2.45 + dy)
            g += hc; n += 1
        if not mv.along: t.key(w1 + 4, hop=0, lLx=-.24, lRx=.38, lLy=0, lRy=0, turn=.12, lean=0); t.key(w1 + 5, **{k: POSE[([e for e in ps if e["f"] <= w1 + 5] or [dict(pose="idle")])[-1]["pose"]][0].get(k, A[k]) + (dy if k in ("aLy", "aRy") else 0) for k in ("aLx", "aLy", "aRx", "aRy")}) if not armp and not holds else None
for nm, p in PPL.items():
    role = p["role"]; h = p["h"]
    if p.get("drives"):
        cn = p["drives"]; c = CARS[cn]["c"]; meta = json.load(open(os.path.join(B, "parts", role, "meta.json"))); u = h / 6.8
        def root(f, c=c, cn=cn, u=u): s = c.driver_seat(0) + V(0, 0, .12); return car_mat(cn, f) @ s - cam.matrix_world.to_quaternion() @ V(0, 1, 0) * (2.25 * u)
        t = Person(nm, role, u * 6.02, L.key, cam, seed=p["seed"], root=root); t.seated = True
        def rim(deg, c=c, cn=cn):
            def fn(f): an = math.radians(deg) + car_steer(cn, f) * 2.2; return car_mat(cn, f) @ (Vector((-.42, c.sw.location.y, c.sw.location.z)) + Matrix.Rotation(c.sw_tilt, 3, "X") @ V(math.cos(an) * .2, -.02, math.sin(an) * .2))
            return fn
        t.grab["L"] = rim(60); t.grab["R"] = rim(150); t.key(1, gL=1, gR=1, dir=-1)
        for k in ("legL", "legR"): t.limbs[k + "_fill"]["never"] = 1
        for k in "LR": t.feet[k]["never"] = 1
    else: t = Person(nm, role, h, L.key, cam, seed=p["seed"], root=p["mv"].root)
    TOONS[nm] = t; act(nm, p); t.face_step = .1 if p.get("crowd") else .04
    for o in [t.o_body, t.o_head, t.o_face, t.o_hat, t.o_tails]:      # people dim with the night
        if o is None: continue
        nt = o.active_material.node_tree
        K.haze_card(o.active_material)
        for n in list(nt.nodes):
            if n.type == "EMISSION" and not (n.inputs["Color"].is_linked and n.inputs["Color"].links[0].from_node.type == "GROUP"):
                s = n.inputs["Strength"]; k = K._math(nt, "SUBTRACT", 1.0, K._math(nt, "MULTIPLY", K.night_node(nt), .52)); src = s.links[0].from_socket if s.is_linked else s.default_value; nt.links.new(K._math(nt, "MULTIPLY", k, src), s)
    if p.get("says"): t.speak([tuple(x) for x in p["says"]], 0.0, os.path.join(B, "audio", "vo_words.json"), os.path.join(B, "audio", "vo.wav"), FPS, nf=NF)
    if EX and hasattr(EX, "rig"): EX.rig(sys.modules[__name__], nm, t)      # grips and turns of this story
    t._tr = None; t.solve(range(1, NF + 3))
for t in TOONS.values():
    for o, _, _ in t.rims: K.haze_card(o.active_material)
K.add_haze(TR.ink_mat()); NEVER = {o.name for o in bpy.data.objects if o.get("never")}; log("people", len(TOONS))

# ================================================================ things in hands, and the air
def obj(nm, fn): b = MB(nm); fn(b); o = b.build(); o.rotation_mode = "QUATERNION"; o.hide_render = True; return o
def card(b, img, w, h, stick=0):
    b.face([V(-w / 2, -.012, -h / 2), V(w / 2, -.012, -h / 2), V(w / 2, -.012, h / 2), V(-w / 2, -.012, h / 2)], T.simg(img), uv=[(0, 0), (1, 0), (1, 1), (0, 1)]); b.box((0, .004, 0), (w, .02, h), M["wood"], col=hx("#d8c8a8"))
    if stick: b.cyl((0, .012, -stick), (0, .012, h * .3), .018, .018, M["wood"], n=8, col=hx("#b88a58"))
P_ = M["paint"]
PROP = {"placard": (None, .62), "mug": (lambda b: (b.lathe((0, 0, 0), [(0, 0), (.055, 0), (.06, .13), (.05, .13), (.048, .02)], P_, n=18, col=hx("#f4ead2")), [b.ball((.075 + .025 * math.sin(q), 0, .065 + .035 * math.cos(q)), .012, P_, col=hx("#f4ead2"), n=6) for q in [PI * i / 9 for i in range(10)]]), .0),
        "phone": (lambda b: (C.rb(b, (0, 0, 0), (.115, .016, .215), M["dark"], .01), b.face([V(-.05, -.0095, -.098), V(.05, -.0095, -.098), V(.05, -.0095, .098), V(-.05, -.0095, .098)], T.simg("phone", emit=.6), uv=[(0, 0), (1, 0), (1, 1), (0, 1)])), .1),
        "clipboard": (lambda b: (b.box((0, 0, 0), (.30, .02, .40), M["wood"], col=hx("#a8683a")), b.box((0, -.013, -.02), (.26, .008, .33), P_, col=hx("#f8f6ee")), [b.box((0, -.02, .08 - i * .06), (.2, .004, .012), M["dark"]) for i in range(5)], b.box((0, -.02, .18), (.12, .02, .04), M["chrome"])), .1),
        "letter": (lambda b: b.box((0, 0, 0), (.30, .008, .40), P_, col=hx("#fbf7ea")), .12), "book": (lambda b: (b.box((0, 0, 0), (.26, .06, .34), P_, col=hx("#c8402e")), b.box((.01, 0, 0), (.25, .045, .32), P_, col=hx("#f8f2e0"))), .06),
        "shovel": (lambda b: (b.cyl((0, 0, -.55), (0, 0, .55), .02, .02, M["wood"], n=8, col=hx("#b88a58")), b.box((0, -.01, -.72), (.24, .03, .36), K.flat("blade", "#8d98a6", rough=.5, metal=.2)), b.box((0, 0, .57), (.16, .03, .04), M["wood"], col=hx("#8a5a34"))), -.1), "broom": (lambda b: (b.cyl((0, 0, -.6), (0, 0, .7), .018, .018, M["wood"], n=8, col=hx("#b88a58")), b.box((0, 0, -.74), (.34, .08, .3), M["wood"], col=hx("#d8a83a"))), -.1),
        "pot": (lambda b: (b.cyl((0, 0, -.36), (0, 0, -.12), .105, .115, M["chrome"], n=16), b.cyl((0, 0, -.33), (0, 0, -.18), .112, .116, P_, n=16, col=hx("#ff3f97"), caps=False), b.cyl((0, 0, -.125), (0, 0, -.118), .105, .105, P_, n=16, col=hx("#ff3f97")), [b.cyl((.11 * math.cos(PI * i / 6), 0, -.12 + .12 * math.sin(PI * i / 6)), (.11 * math.cos(PI * (i + 1) / 6), 0, -.12 + .12 * math.sin(PI * (i + 1) / 6)), .007, .007, M["dark"], n=5) for i in range(6)]), .0),
        "lantern": (lambda b: (b.lathe((0, 0, -.34), [(.07, 0), (.09, .02), (.075, .05)], P_, n=10, col=hx("#27323c")), b.lathe((0, 0, -.29), [(.06, 0), (.075, .09), (.05, .17)], K.flat("lantern_glow", "#ffd27a", rough=.5, emit=5.0), n=10), b.lathe((0, 0, -.12), [(.09, 0), (.05, .06), (0, .07)], P_, n=10, col=hx("#27323c")), b.cyl((0, 0, -.06), (0, 0, .0), .006, .006, M["dark"], n=5)), .0),
        "balloon": (lambda b: (b.ball((0, 0, .95), .24, P_, col=hx("#e0432a"), n=16, sz=(1, 1, 1.15)), b.cyl((0, 0, 0), (0, 0, .68), .004, .004, M["dark"], n=5)), .0)}
HELD = []
for nm, p in PPL.items():
    for i, h in enumerate(p.get("holds", [])):
        fn, lift = PROP[h["prop"]]; fn = fn or (lambda b, h=h: card(b, h["sign"], .86, .61, .62)); HELD.append((obj("%s_%s%d" % (nm, h["prop"], i), fn), nm, h, lift))
def flat_bit(nm, m, s, c, leaf=False): b = MB(nm); q = [V(math.cos(i * PI / 4) * s[0], 0, math.sin(i * PI / 4) * s[1] * (.9 if i % 4 else .0)) for i in range(8)] if leaf else [V(-s[0], 0, -s[1]), V(s[0], 0, -s[1]), V(s[0], 0, s[1]), V(-s[0], 0, s[1])]; b.face(q, m, col=c); b.face([x + V(0, .01, 0) for x in q[::-1]], m, col=c); o = b.build(); me = o.data; bpy.data.objects.remove(o); return me
def ballmesh(nm, m, n=10): b = MB(nm); b.ball((0, 0, 0), 1, m, n=n); o = b.build(); me = o.data; bpy.data.objects.remove(o); return me
def birdmesh(nm, up): b = MB(nm); m = K.flat("bird", "#4a5070", rough=.9); [b.face([V(0, .25, 0), V(0, -.25, 0), V(s * .9, -.1, up)], m) or b.face([V(0, -.25, 0), V(0, .25, 0), V(s * .9, -.1, up)], m) for s in (-1, 1)]; b.ball((0, 0, 0), .12, m, n=6, sz=(.7, 2.4, .7)); o = b.build(); me = o.data; bpy.data.objects.remove(o); return me
USED = {e["kind"] for e in F["fx"]}; POOL = {}; USE = {}; mt = lambda n, c, **k: K.flat(n, c, haze=False, **k)
def pool(nm, meshes, n):
    POOL[nm] = []
    for i in range(n): o = bpy.data.objects.new("fx_%s%d" % (nm, i), meshes[i % len(meshes)]); link(o); o.hide_render = True; o.visible_shadow = False; POOL[nm].append(o)
AW = M["awn"]
if USED & {"leaves"}: pool("leaf", [flat_bit("lf%d" % i, AW, (1, .6), hx(c), True) for i, c in enumerate(("#e8742a", "#d8a82a", "#b8402a"))], 110)
if "petals" in USED: pool("petal", [flat_bit("pt%d" % i, AW, (1, .7), hx(c), True) for i, c in enumerate(("#f8b8cc", "#fbe0ea"))], 110)
if "confetti" in USED: pool("conf", [flat_bit("cf%d" % i, AW, (1, .5), hx(c)) for i, c in enumerate(("#e8443a", "#f6c945", "#3aa0c8", "#5ab04a", "#f4f0e6", "#c85ab0"))], 170)
if "snow" in USED: pool("snow", [ballmesh("nf", mt("snowf", "#ffffff", rough=1.0, emit=.5), 8)], 260)
if "rain" in USED: pool("rain", [flat_bit("rf", mt("rainf", "#cfe6ff", rough=.3, emit=.5), (.012, .5), (1, 1, 1))], 260)
if USED & {"dust", "smoke"}: pool("puff", [ballmesh("pf", mt("puff", "#eceff4", rough=1.0, emit=.35))], 70)
if "sparks" in USED: pool("spark", [ballmesh("sf", mt("spark", "#ffd24a", rough=.5, emit=6.0), 6)], 40)
if "fireflies" in USED: pool("fly", [ballmesh("ff", mt("fly", "#ffe98a", rough=.5, emit=7.0), 6)], 60)
if "birds" in USED: BU, BD = birdmesh("bu", .5), birdmesh("bd", -.25); pool("bird", [BU], 14)
if R["fountains"]: pool("water", [ballmesh("wf", mt("water", "#bfe6ff", rough=.15, emit=.5), 8)], 60 * len(R["fountains"]))
def put(nm, p, s, rot=None):
    i = USE.get(nm, 0)
    if i >= len(POOL[nm]) or (max(s) if isinstance(s, tuple) else s) <= 1e-4: return None
    USE[nm] = i + 1; o = POOL[nm][i]; o.hide_render = False; o.location = p; o.scale = (s,) * 3 if not isinstance(s, tuple) else s
    if rot is not None: o.rotation_euler = rot
    return o
WK = F["wind"]
def wind(f):
    v = WK[0][1]
    for g, k in WK[1:]: v = v + (k - v) * sm(g, g + 24, f)
    return v
def air(f):
    USE.clear(); k = wind(f); l, t, _ = cam_at(f); view = l.lerp(t, .6); view.z = 0; fwd = (t - l).normalized()
    for p in POOL.values():
        for o in p: o.hide_render = True
    for e in F["fx"]:
        f0, f1 = e["f"], e["f1"]
        if not f0 - 1 <= f <= f1 + 40: continue
        kd = e["kind"]; fade = sm(f0, f0 + 10, f) * (1 - sm(f1 - 8, f1 + 4, f)); z0 = e["size"]
        c = V(*(list(e["where"]) + [0])[:3]) if "where" in e else target(e["near"], f)[0].copy() if "near" in e else None; box = c if c is not None else V(view.x, view.y, 0)
        if kd in ("leaves", "petals", "snow", "rain") and f <= f1:
            nm = {"leaves": "leaf", "petals": "petal"}.get(kd, kd); n = int(len(POOL[nm]) * min(1, e["amount"] if "amount" in e else e["n"])); sp = {"snow": 2.0, "rain": 17.0}.get(kd, 1.7); H = 9.0; r = 8.0; near = lambda p: 1.0 if kd == "rain" else sm(2.0, 4.0, (p - l).length)      # nothing flies right into the lens
            for i in range(n):
                # a box of air that repeats around whatever the camera looks at: the flakes stay put in the world
                per = H / (sp * (.8 + .4 * rnd(i, 5))); ph = (f / FPS / per + rnd(i, 1)) % 1.0; z = H * (1 - ph); x = rnd(i, 2) * 2 * r + k * 1.6 * ph * per; y = rnd(i, 3) * 2 * r; x = (x - box.x) % (2 * r) + box.x - r; y = (y - box.y) % (2 * r) + box.y - r
                if kd == "rain": put(nm, V(x, y, z), 1.0, (0, math.atan2(k * 1.6, sp), math.atan2(fwd.x, -fwd.y))); continue
                sw = .35 * math.sin(f * .12 + i * 1.7) * (1 if kd != "snow" else .5); put(nm, V(x + sw, y + sw * .4, z), z0 * fade * near(V(x + sw, y + sw * .4, z)) * ((.02 + .022 * rnd(i, 8)) if kd == "snow" else .075 + .045 * rnd(i, 4)), (f * .13 + i, i * 1.3, f * .1 + i))
        elif kd == "confetti":
            for i in range(int(170 * min(1, e["n"]))): tt = (f - f0 - rnd(i, 9) * 6) / FPS; v = 6.5 + 4 * rnd(i, 1); put("conf", box + V((rnd(i, 2) - .5) * 5 * z0 + (rnd(i, 3) - .5) * 5 * tt + k * .5 * tt, (rnd(i, 4) - .5) * 4, .3 + v * tt - 4.6 * tt * tt), .07 if tt > 0 and v * tt - 4.6 * tt * tt > -.3 else 0, (tt * 14 + i, i * 2, tt * 11 + i))
        elif kd in ("dust", "sparks"):
            life = 22 if kd == "dust" else 10
            for i in range(int((16 if kd == "dust" else 14) * e["n"])):
                tt = (f - f0 - rnd(i, 1) * 3) / life
                if 0 < tt < 1: q = 2 * PI * rnd(i, 2); ee = 1 - (1 - tt) ** 2; g = 1.3 * z0 * ee; put("puff" if kd == "dust" else "spark", box + V(math.cos(q) * g, math.sin(q) * g, .15 + (.2 + rnd(i, 3)) * .8 * ee * z0), (.28 if kd == "dust" else .035) * z0 * (.6 + .6 * rnd(i, 4)) * math.sin(PI * min(1, tt * 1.1 + .12)) ** .7)
        elif kd == "smoke" and f <= f1:
            for i in range(int(8 * e["n"])): tt = ((f - f0) / 34 + i / 8) % 1.0; put("puff", box + V(.18 * math.sin(i * 2 + tt * 5) + k * .5 * tt * tt, .1 * math.cos(i * 3), 2.0 * tt * z0), .2 * z0 * (.5 + tt) * (1 - tt) ** .5 * fade)
        elif kd == "fireflies" and f <= f1:
            for i in range(int(60 * min(1, e["n"]))): put("fly", box + V(9 * math.sin(i * 2.4 + f * .006 * (1 + rnd(i))) * rnd(i, 1) ** .5, 9 * math.cos(i * 2.4 + f * .005) * rnd(i, 1) ** .5, .5 + 1.8 * rnd(i, 2) + .3 * math.sin(f * .05 + i)), .03 * z0 * fade * max(0, math.sin(f * .09 + i * 1.9)))
        elif kd == "birds" and f <= f1 + 40:
            for i in range(int(14 * min(1, e["n"]))): o = put("bird", box + V(-26 + (f - f0) * .32 + 2.2 * (i % 5) + rnd(i, 1), 10 + 3 * (i // 5) + 2 * rnd(i, 2), 11 + 3 * rnd(i, 3) + .4 * math.sin(f * .1 + i)), .42 * z0, (0, 0, -PI / 2)); o.data = BU if math.sin(f * .75 + i * 1.3) > 0 else BD
    for j, (x, y, r) in enumerate(R["fountains"]):
        for i in range(60): tt = (f / 22 + i / 60) % 1.0; q = i * 2.4; g = .3 + .7 * rnd(i, 3); put("water", V(x + math.cos(q) * g * tt * r * .7, y + math.sin(q) * g * tt * r * .7, 2.1 + 3.2 * tt - 4.8 * tt * tt), .05 * (1 + .8 * tt))

# ================================================================ time of day, season
def tween(ks, f, get):
    v = list(get(ks[0]))
    for k in ks[1:]: t = sm(k["f"], k["f"] + k["over"] * FPS, f) if k["over"] > .05 else float(f >= k["f"] - .5); v = [x + (y - x) * t for x, y in zip(v, get(k))]
    return v
def season(f):
    cur = F["season"][0]["name"]; nx, t = cur, 0.0
    for k in F["season"][1:]:
        u = sm(k["f"], k["f"] + k["over"] * FPS, f)
        if u >= 1: cur = nx = k["name"]; t = 0.0
        elif u > 0: nx, t = k["name"], u
    return cur, nx, t
def day(f):
    n, d, az, el = tween(F["light"], f, lambda k: k["v"]); turn = sum(70 * sm(k["f"], k["f"] + k["over"] * FPS, f) for k in F["light"][1:]); return n, d, az, el, f * .02 + turn


# ================================================================ every frame
if EX and hasattr(EX, "setup"): EX.setup(sys.modules[__name__])
INKS = []
if F["world"].get("ink", True):      # drawn outlines on the world
    bpy.context.view_layer.update()
    for nm_, w_ in HB.INK + [(o.name, .8) for o, *_ in HELD] + [(o.name, .8) for o, _ in W.solo.values()]:
        if nm_ in bpy.data.objects: INKS.append(K.ink_live(bpy.data.objects[nm_], cam, w_))
    log("outlines")
LAST = {}
def toon_show(t, v):
    if LAST.get(t.name) == v: return
    LAST[t.name] = v
    for o in [t.o_body, t.o_head, t.o_face, t.o_hat, t.o_tails] + [r_[0] for r_ in t.rims] + list(t.limbs.values()) + list(t.hands.values()) + list(t.feet.values()) + [s for _, s in (t._shadow or [])]:
        if o is not None: o.hide_render = (not v) or (o.name.replace("_shd", "") in NEVER)
def here(nm, f):
    p = PPL[nm]
    if not within(f, p["on"]) or not p["mv"].vis(f): return False
    if p.get("drives"): return within(f, CARS[p["drives"]]["on"])
    l, t, n = cam_at(f); q = p["mv"].root(f) + V(0, 0, p["h"] / 2) - l; d = (t - l).normalized(); return q.dot(d) > -2.5 and (q.normalized().dot(d) > math.cos(math.atan(18 / n * 1.15) + .25) or q.length < 4)
def pose_all(f, fi=None, sub=0.0, faces=None, full=False):
    """everything at one instant. A scene update costs half a second with a big crowd, so the camera and sun matrices are written directly and
    the render brings the rest up to date itself; full=True when Python wants to look at the finished scene"""
    fi = fi if fi is not None else int(round(f)); l, t = set_cam(f); cam.matrix_world = Matrix.LocRotScale(l + shake(f), cam.rotation_quaternion, None); n, dw, az, el, sk = day(f); L.set(n, dw, az, el, sk); L.look(LK.unpack(LK.at(F["light"], (f - 1) / FPS, LK.scene)), f); L.near(l, t); WD.set_season(*season(f)); W.frame(f, wind(f))
    for nm, d in CARS.items():
        c = d["c"]; v = within(fi, d["on"])
        if c.root.get("vis") != v:
            c.root["vis"] = v
            for o in c.objs(): o.hide_render = not v
            c.spike.hide_render = True
        if v: x, y, yw, pt, s = car_at(nm, f); c.set((x, y, 0), yw, s, car_steer(nm, f), pt, 0, .010 * math.sin(f * 1.7 + x) * (abs(car_at(nm, f + 1)[4] - s) > .05))
    for nm, t_ in TOONS.items():
        v = here(nm, fi)
        if v: t_.pose(fi, faces.get((nm, fi)) if faces else None, sub)
        toon_show(t_, v)
    q = cam.matrix_world.to_quaternion(); Z = q @ V(0, 0, 1); X = q @ V(1, 0, 0)
    for o, nm, h, lift in HELD:
        v = h["f0"] <= fi <= h["f1"] and here(nm, fi); o.hide_render = not v
        if v: p = TOONS[nm].hands["R"].location; nz = V(Z.x, Z.y, 0).normalized(); o.location = p + V(0, 0, lift) + Z * .05 + X * (.14 if h["prop"] in ("shovel", "broom") else 0); o.rotation_quaternion = nz.to_track_quat("-Y", "Z") @ Quaternion((0, 1, 0), (.10 if h["prop"] in ("placard", "balloon") else .04) * math.sin(f * .2 + PPL[nm]["seed"]))
    air(f)
    if EX: EX.frame(sys.modules[__name__], f)
    for nm, t_ in TOONS.items():      # somebody who looks away from the lens shows the back of the head
        if getattr(t_, "back_fn", None) and here(nm, fi): t_.o_face.hide_render = bool(t_.back_fn(f))
    for o in INKS: o.hide_render = o.parent.hide_render
    if full: bpy.context.view_layer.update()
def speed(f):
    """how far the picture moves per frame, as a share of the frame width"""
    if any(abs(f - s_) < 1 for s_ in CUTS): return 0.0
    l0, p0, n = cam_at(f - .5); l1, p1, _ = cam_at(f + .5); d0, d1 = (p0 - l0), (p1 - l1); v = (d0.angle(d1) + (l1 - l0).length / max(1.5, d0.length) * .7) * n / 20.0
    for nm, d in CARS.items():      # a quick car past a calm camera needs the extra instants too
        if not d["p"] or not within(f, d["on"]): continue
        pr = []
        for g, l, p in ((f - .5, l0, p0), (f + .5, l1, p1)): Fw = (p - l).normalized(); X = Fw.cross(V(0, 0, 1)).normalized(); x, y = car_at(nm, g)[:2]; q = V(x, y, .6) - l; pr.append((q.dot(X) / q.dot(Fw) * n / 20.25, q.z / q.dot(Fw) * n / 20.25) if q.dot(Fw) > .8 else None)
        if pr[0] and pr[1] and min(abs(pr[0][0]), abs(pr[1][0])) < .8: v = max(v, math.hypot(pr[1][0] - pr[0][0], pr[1][1] - pr[0][1]))
    return v
NS = lambda v: 1 if v < .010 else max(3, min(13, int(v * 75) + 2))      # blur instants: about 8 pixels apart, closer is not visible

# ---------------------------------------------------------------- the look-before-you-render check
if "--check" in a:
    from bpy_extras.object_utils import world_to_camera_view as wcv
    rep = []; sec = lambda f: "%.1f s" % ((f - 1) / FPS); seen = set()
    toon_objs = {o.name for t in TOONS.values() for o in [x[0] for x in t.rims] + [t.o_body, t.o_head, t.o_face, t.o_hat, t.o_tails] + list(t.limbs.values()) + list(t.hands.values()) + list(t.feet.values()) if o}
    FLOORS = [o for o in sc.objects if o.type == "MESH" and o.name not in toon_objs and not o.name.endswith(("_shd", "_ink", "_rim")) and not o.name.startswith("fx_") and not any(o.name.startswith(n_ + "_") for n_ in PPL)]
    def stands(nm, f):
        """what is under the feet, and is it what the story asked for"""
        p = PPL[nm]; r = p["mv"].root(f); o0 = r + V(0, 0, .5); hit = None
        for ob in FLOORS:      # every solid thing on its own, so thin cards and outlines on the ground cannot hide it
            if ob.hide_render: continue
            mi = ob.matrix_world.inverted(); ok, q, _, _ = ob.ray_cast(mi @ o0, (mi.to_3x3() @ V(0, 0, -1)).normalized(), distance=1.7)
            if ok: q = ob.matrix_world @ q; hit = (ob.name, q.z) if not hit or q.z > hit[1] else hit
        if not hit or hit[1] < r.z - .16: return "stands on nothing"
        if hit[0] == "sea": return "stands on the water"
        if hit[1] > r.z + .16: return "is sunk into '%s'" % hit[0]
        g = [x for x in p.get("ground") or [] if x[0] <= f]; g = g[-1][1] if g else "any"
        if g != "any":
            d = next(x for x in F["world"]["things"] if x.get("id") == g)
            if "pts" in d:
                w = d.get("w", 8 if d["kind"] == "road" else 1.6) / 2 + .1; P2 = r.xy; near = 99
                for p0, p1 in zip(d["pts"], d["pts"][1:]): p0, p1 = Vector(p0[:2]), Vector(p1[:2]); u = p1 - p0; near = min(near, (p0 + u * max(0, min(1, (P2 - p0).dot(u) / max(1e-6, u.dot(u)))) - P2).length)
                if near > w: return "should be on '%s' but is %.1f m beside it" % (g, near - w)
            elif "box" in d and not (d["box"][0] <= r.x <= d["box"][2] and d["box"][1] <= r.y <= d["box"][3]): return "should be on '%s' but is beside it" % g
    for f in range(1, NF + 1, 4):
        k = [k for k in KEYS if k["f"] <= f][-1]; pose_all(float(f), f, full=True); dg = bpy.context.evaluated_depsgraph_get(); l, t, n = cam_at(f); d0, d1 = [(q[1] - q[0]) for q in (cam_at(f - .5), cam_at(f + .5))]; v = 0.0 if any(abs(f - c_) <= 1 for c_ in CUTS) else (d0.angle(d1) + (d1 - d0).length / max(1.5, d0.length) * .7) * n / 20.0      # riding along with a car is not a fast move
        for x in PPL:
            if PPL[x].get("crowd") or PPL[x].get("drives") or ("feet", x, k["f"]) in seen or not here(x, f) or PPL[x]["mv"].walking(f) and PPL[x]["mv"].along: continue
            w_ = stands(x, f)
            if w_: rep.append("%s: %s %s" % (sec(f), x, w_)); seen.add(("feet", x, k["f"]))
        for nm_, p0_, p1_, f0_, f1_ in TOUCH:
            if f0_ <= f <= f1_ and (nm_, "touch") not in seen and (p0_(f) - p1_(f)).length > .12: rep.append("%s: %s misses what it works on by %.2f m" % (sec(f), nm_, (p0_(f) - p1_(f)).length)); seen.add((nm_, "touch"))
        for x in k["see"]:
            if not isinstance(x, str) or x not in PPL or (x, k["f"]) in seen or SHOT[k["shot"]][0] > 6 or f - k["f"] > 7: continue
            if len(k["see"]) > 4: continue
            if not here(x, f): rep.append("%s: the camera looks for %s, who is not there" % (sec(f), x)); seen.add((x, k["f"])); continue
            hd = TOONS[x].o_head.matrix_world.translation.copy(); s = wcv(sc, cam, hd)
            if not (-.02 < s.x < 1.02 and 0 < s.y < 1.02 and s.z > 0): rep.append("%s: the head of %s is outside the picture" % (sec(f), x)); seen.add((x, k["f"])); continue
            d = hd - cam.location; o0 = cam.location.copy(); left = d.length - .35; hit = None
            while left > .1:
                ok, p, _, _, ob, _ = sc.ray_cast(dg, o0, d.normalized(), distance=left)
                if not ok: break
                if ob.name not in toon_objs and not ob.name.endswith(("_shd", "_ink")) and not ob.hide_render and "glass" not in ob.name and not ob.name.startswith("fx_") and not (PPL[x].get("drives") and ob.name.startswith(PPL[x]["drives"])): hit = ob.name; break
                st = (p - o0).length + .02; o0 = o0 + d.normalized() * st; left -= st
            if hit: rep.append("%s: something (%s) stands between the camera and %s" % (sec(f), hit, x)); seen.add((x, k["f"]))
        if v > .16 and ("fast", k["f"]) not in seen: rep.append("%s: the camera moves very fast here (%.0f%% of the picture per frame); give it more time or cut" % (sec(f), v * 100)); seen.add(("fast", k["f"]))
        ok, p, _, _, ob, _ = sc.ray_cast(dg, cam.location, V(0, 0, 1), distance=40)
        if ok and ob.name in ("set", "city") and l.z < 12 and ("in", k["f"]) not in seen and (p - cam.location).length < 12: rep.append("%s: the camera may be inside or under something (%s)" % (sec(f), ob.name)); seen.add(("in", k["f"]))
    json.dump(rep, open(os.path.join(B, "check.json"), "w"), indent=1); log("CHECK done", len(rep)); sys.exit(0)

# ---------------------------------------------------------------- render
os.makedirs(OUT, exist_ok=True); sigp = os.path.join(OUT, "sig.json"); SIG = json.load(open(sigp)) if os.path.exists(sigp) else {}
still = hashlib.md5(json.dumps([ENGINE, {k: v for k, v in F["world"].items()}, F["signs"], json.load(open(os.path.join(B, "cast.json"))), PCT, SPP, "--mb" in a, {n: (p["h"], p["role"]) for n, p in F["people"].items()}, open(os.path.join(STORY, "extras.py"), encoding="utf-8").read() if EX else ""], sort_keys=True).encode()).hexdigest()
DYN = [o for t in TOONS.values() for o in [t.o_body, t.o_head, t.o_hat] + list(t.hands.values()) + list(t.feet.values()) if o] + [o for d in CARS.values() for o in [d["c"].root] + d["c"].wheels[:1]] + [o for o, *_ in HELD] + [o for o, _ in W.solo.values()] + [cam, L.sun]
import bisect
def finger(f):
    """a short code for everything that can differ in this frame"""
    pose_all(float(f), f, 0.0, None); h = hashlib.md5(still.encode()); r = lambda m: ",".join("%.3f" % (round(x, 3) + 0.0) for q in m for x in q)
    for o in DYN:
        if o.hide_render and o is not cam and o.type != "EMPTY": continue
        h.update((o.name + r(o.matrix_basis)).encode())
    for nm in TOONS:
        if here(nm, f): h.update(os.path.basename(FP.get((nm, f), "")).encode())
    h.update(repr((EX.state(sys.modules[__name__], f) if EX and hasattr(EX, "state") else 0, [round(x, 3) for x in LK.at(F["light"], (f - 1) / FPS, LK.scene)], round(cam.data.dof.aperture_fstop, 2))).encode())
    h.update(repr(([round(x, 3) for x in day(f)], season(f), round(wind(f), 3), round(cam.data.lens, 2), {k: v for k, v in USE.items()}, [(n, round(N.node_tree.nodes["Wear"].outputs[0].default_value, 3), round(N.node_tree.nodes["Pave"].outputs[0].default_value, 2)) for n, (_, N, _, _) in W.trails.items()], NS(speed(f)) if "--mb" in a else 1)).encode()); return h.hexdigest()[:16]
FP = {}
need = {nm: [f for f in FRAMES if here(nm, f)] for nm in TOONS}; FP.update(TR.paint_faces([t for nm, t in TOONS.items() if need[nm]], need)); log("faces painted")
todo = []; now = {}
for f in FRAMES:
    now[f] = finger(f); p_ = os.path.join(OUT, "f%04d.png" % f)
    if not (os.path.exists(p_) and SIG.get(str(f)) == now[f]): todo.append(f)
log("faces", len(FP), "| to render", len(todo), "of", len(FRAMES))
import numpy as np
for c_, f in enumerate(todo):
    p_ = os.path.join(OUT, "f%04d.png" % f); tt = time.time(); n = NS(speed(f)) if "--mb" in a else 1; tmp = p_[:-4] + "_sub.png"
    if n == 1: sc.render.image_settings.compression = 15; pose_all(float(f), f, 0.0, FP); sc.eevee.taa_render_samples = SPP; sc.render.filepath = tmp; bpy.ops.render.render(write_still=True); os.replace(tmp, p_)
    else:      # a real 180 degree shutter: the frame rendered at n instants and averaged in linear light
        acc = None; sc.eevee.taa_render_samples = max(5, SPP // n); sc.render.image_settings.compression = 0
        for i in range(n):
            sb = -.25 + .5 * i / (n - 1); pose_all(f + sb, f, sb, FP); sc.render.filepath = tmp; bpy.ops.render.render(write_still=True); im = bpy.data.images.load(tmp); im.colorspace_settings.name = "Non-Color"; W_, H_ = im.size; px = np.empty(W_ * H_ * 4, np.float32); im.pixels.foreach_get(px); bpy.data.images.remove(im); ln = np.power(px, 2.2); acc = ln if acc is None else acc + ln
        o = np.power(acc / n, 1 / 2.2); o[3::4] = 1; im = bpy.data.images.new("mb", W_, H_, alpha=False); im.colorspace_settings.name = "Non-Color"; im.pixels.foreach_set(o); im.filepath_raw = tmp; im.file_format = "PNG"; im.save(); bpy.data.images.remove(im); os.replace(tmp, p_)
    SIG[str(f)] = now[f]; json.dump(SIG, open(sigp + ".tmp", "w")); os.replace(sigp + ".tmp", sigp)
    for im in [i for i in bpy.data.images if i.users == 0 and "faces" in i.filepath]: bpy.data.images.remove(im)      # 8 GB laptop: drop used face pictures
    log("frame %d x%d %.1fs (%d of %d)" % (f, n, time.time() - tt, c_ + 1, len(todo)))
log("DONE")
