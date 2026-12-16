"""The moving things of this story: paint that follows the roller, boats with a working oar, fog that swallows the houses one by one.
Everything is read from track24.json, the staging all three pipelines share (x east, y up, z to the water there; x, -z, y here)."""
import json, math, os
from mathutils import Vector, Matrix
V = lambda *c: Vector(c); HERE = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(os.path.join(HERE, "track24.json"))); FR = D["frames"]; N = len(FR); P3 = lambda p: V(p[0], -p[2], p[1]); WATER = -1.0
CUT = [int(math.ceil(c * 24 - 1e-6)) for c in D["cuts"]]      # first frame index of every shot


def mixf(f):
    """film frame (1-based, may be fractional) -> two neighbouring track frames of the same shot and the share of the second"""
    i = max(0.0, min(N - 1.0, f - 1)); a = int(math.floor(i)); k = i - a; b = min(N - 1, a + 1); s = lambda j: sum(1 for c in CUT if c <= j)
    if s(a) != s(b): (a, b) = (b, b) if k >= .5 else (a, a)
    return FR[a], FR[b], k
def cam_at(f):
    a, b, k = mixf(f); (p, l, v), (q, m, w) = a["cam"], b["cam"]; b_ = .010; s = V(b_ * math.sin(f * .061), b_ * math.sin(f * .047 + 2), b_ * math.sin(f * .073 + 4)); return P3(p).lerp(P3(q), k) + s, P3(l).lerp(P3(m), k), 18 / math.tan(math.radians(v + (w - v) * k) / 2)
def who(fr, n): return next((p for p in fr["people"] if p["id"] == n), None)
def ang(a, b, k): d = (b - a + math.pi) % (2 * math.pi) - math.pi; return a + d * k


class Track:
    """a person's feet, taken from the shared staging"""
    along = None; seg = []
    def __init__(self, n): self.n = n; self.ix = [i for i, f in enumerate(FR) if who(f, n)]
    def here(self, f):
        a, b, k = mixf(f); p, q = who(a, self.n), who(b, self.n)
        if not p and not q: j = min(self.ix, key=lambda i: abs(i - (f - 1))); p = q = who(FR[j], self.n)
        return p or q, q or p, k
    def root(self, f): p, q, k = self.here(f); r = P3(p["p"]).lerp(P3(q["p"]), k); r.z += bob(f, r.x) if p.get("on") else 0; return r
    def yaw(self, f): p, q, k = self.here(f); return ang(p["yaw"], q["yaw"], k)
    def act(self, f): return self.here(f)[0]["act"]
    def walking(self, f): return False
    def vis(self, f): return True
def bob(f, x): return .022 * math.sin(f * .085 + x * .7) + .012 * math.sin(f * .151 + x)
def people(F):
    for n, p in F.PPL.items(): p["mv"] = Track(n)


def boat(f, i):
    a, b, k = mixf(f); p = next((x for x in a["boats"] if x["id"] == i), None); q = next((x for x in b["boats"] if x["id"] == i), None); p = p or q; q = q or p
    if not p: return None
    x, y = p["p"][0] + (q["p"][0] - p["p"][0]) * k, -(p["p"][1] + (q["p"][1] - p["p"][1]) * k); push = p["row"] + (q["row"] - p["row"]) * k
    return dict(x=x, y=y, yaw=ang(p["yaw"], q["yaw"], k), row=push, show=p["show"], man=p["man"])
def bmat(b, f): return Matrix.Translation((b["x"], b["y"], WATER + bob(f, b["x"]))) @ Matrix.Rotation(b["yaw"], 4, "Z") @ Matrix.Rotation(.025 * math.sin(f * .07 + b["x"]), 4, "Y") @ Matrix.Rotation(.012 * math.sin(f * .053), 4, "X")
def oar(f, b):
    """grip and blade in the world. One push per turn of 'row': pull through the water, lift, swing back"""
    a = 2 * math.pi * b["row"]; go = b["row"] != 0; push = math.cos(a) if go else 0; lift = max(0, -math.sin(a)) if go else 0; m = bmat(b, f)
    return m @ V(.19, -(1.42 - .13 * push), 1.56 - .08 * lift), m @ V(1.72, -(1.6 + .95 * push), -.28 + .42 * lift)
def tool(f, i):
    """house i is being painted: (roller on the wall, where the pole is held)"""
    a, b, k = mixf(f); p, q = a["roller"][i], b["roller"][i]
    if not p and not q: return None
    p = p or q; q = q or p; r = P3(p).lerp(P3(q), k); return r, V(r.x + .56, 3.42, 1.02)
ROLLS = {"rosa": 4, "lad": 2, "neighbor": 3, "nonna": 5, "folk2": 6, "folk1": 7}; SAIL = {"husband": "hero", "fisher1": "b1", "fisher2": "b2"}


def rig(F, n, t):
    """turn everybody to where they look, and put both hands on the tool while they work"""
    mv = F.PPL[n]["mv"]; t.free_grab = True; was = None; hold = None
    def side(f): x = F.right(f); y = mv.yaw(f); d = V(math.sin(y), -math.cos(y), 0); l, tg, _ = cam_at(f); c = (l - mv.root(f)); c.z = 0; return d.dot(x), d.dot(c.normalized())
    def grip(which):
        def fn(f):
            g = round(f); a = mv.act(g)
            if a == "roll":
                q = tool(f, ROLLS.get(n, 4)) or tool(f - 1, ROLLS.get(n, 4))
                if q: r, h = q; u = (r - h).normalized(); return h + u * (.0 if which == "L" else -.24) if u.z > -.2 else h + u * (.24 if which == "L" else 0)
            b = boat(f, SAIL[n]) if n in SAIL else None
            if b: g_, bl = oar(f, b); u = (bl - g_).normalized(); return g_ + u * (.22 if which == "R" else .0)
            return mv.root(f) + V(0, -.2, 1)
        return fn
    t.grab["L"] = grip("L"); t.grab["R"] = grip("R")
    for i in mv.ix:
        f = i + 1; a = mv.act(f); s, fr = side(f); tn = min(.85, abs(s) * 1.1) if abs(s) > .3 else .0; tn = max(tn, .62) if a == "roll" else tn; di = 1 if s >= 0 else -1; di = -1 if a == "roll" else di; cut = i in CUT or i - 1 not in mv.ix
        st = (round(tn, 1), di if tn > .2 else 0)
        if cut or st != was:
            if cut and i > 0: t.key(f - 1, turn=was[0] if was else tn, dir=(was[1] or 1) if was else di)
            t.key(f if cut else f + 3, turn=tn, dir=di) if cut or was is None or st[1] == was[1] else (t.key(f, dir=was[1] or 1), t.key(f + 1, dir=di), t.key(f + 3, turn=tn)); was = st
        g = 1 if a in ("roll", "row") else 0; one = 1 if a == "lost" and n in SAIL else 0; want = (g or one, g)
        if want != hold or cut:
            if hold and not cut: t.key(f, gL=hold[0], gR=hold[1])
            elif i > 0: t.key(f - 1, gL=(hold or want)[0], gR=(hold or want)[1])
            t.key(f if cut else f + 4, gL=want[0], gR=want[1]); hold = want
            if g: t.key(f if cut else f + 4, fL=1, fR=1)
    if n in SAIL: t.back_fn = lambda f: side(f)[1] < -.45 and mv.act(round(f)) in ("row", "lost", "shrug", "spot")


X = {}
def setup(F):
    HB = F.HB; M = F.M; hx = F.hx
    X["boat"] = {i: (HB.boat("boat_" + i, M, c), HB.oar("oar_" + i, M)) for i, c in (("hero", "#2f74b8"), ("b1", "#5c7a4a"), ("b2", "#9a4f3a"))}; X["roll"] = {}
    for n, i in ROLLS.items():
        r = HB.roller("roller_%d" % i, M); ca = r.data.color_attributes["col"]; c = hx(D["houses"][i]["col"])
        for p in r.data.polygons:
            if r.data.materials[p.material_index] == M["paint"]:
                for k in p.loop_indices: ca.data[k].color = (*c[:3], 1)
        X["roll"][i] = (r, HB.pole("rpole_%d" % i, M)); HB.ink(r.name, .8); HB.ink("rpole_%d" % i, .7)
    ld = F.bpy.data.lights.new("lantern", "POINT"); ld.color = (1, .62, .25); ld.energy = 0; ld.shadow_soft_size = .1; X["lamp"] = F.bpy.data.objects.new("lantern", ld); F.link(X["lamp"])
def state(F, f):
    a, b, k = mixf(f); return [round(x + (y - x) * k, 3) for q in ("paint", "gone") for x, y in zip(a[q], b[q])], a["color"], [[round(v, 3) if isinstance(v, float) else v for v in (boat(f, i) or {}).values()] for i in X["boat"]], round(f * .01, 2)


def frame(F, f):
    a, b, k = mixf(f); t = (f - 1) / 24; H = D["houses"] + D["back"]
    for i, h in enumerate(H):
        o = F.W.casa["c%d" % i][0]; p = a["paint"][i] + (b["paint"][i] - a["paint"][i]) * k; w = h["w"]; o["front"] = -99.0 if p <= 0 else 99.0 if p >= 1 else -w / 2 + p * w; c = F.hx(a["color"][i]); o["new"] = tuple(float(v) for v in c[:3]); o["wet"] = 1.0 if 0 < p < 1 else .35
        o["gone"] = float(a["gone"][i] + (b["gone"][i] - a["gone"][i]) * k); o["clear"] = .58 if i == 4 and 15 < t < 25.66 else 0.0; o.update_tag()
        for ch in o.children: ch["gone"] = o["gone"]; ch["clear"] = o["clear"] * .8; ch.update_tag()
    for i, (r, p) in X["roll"].items():
        q = tool(f, i); r.hide_render = p.hide_render = q is None
        if q: r.location = q[0] + V(0, -.02, 0); u = (q[1] - q[0]).normalized(); r.rotation_quaternion = Matrix((V(1, 0, 0), u.cross(V(1, 0, 0)).normalized(), u)).transposed().to_quaternion() if abs(u.x) < .2 else u.to_track_quat("Z", "Y"); s = q[0] + u * .16; e = q[1] + u * .34; p.location = s; p.rotation_quaternion = (e - s).to_track_quat("Z", "Y"); p.scale = (1, 1, (e - s).length)
    for i, (o, oa) in X["boat"].items():
        b_ = boat(f, i); o.hide_render = oa.hide_render = not (b_ and b_["show"])
        if o.hide_render: continue
        m = bmat(b_, f); o.matrix_world = m; g, bl = oar(f, b_); F.HB.stick(oa, bl, g); oa.location = g - (g - bl).normalized() * 3.2
    L = X["lamp"]; L.data.energy = 60.0 if 23.3 < t < 25.66 else 0.0; L.location = F.PPL["rosa"]["mv"].root(f) + V(.5, -.4, 1.5)
