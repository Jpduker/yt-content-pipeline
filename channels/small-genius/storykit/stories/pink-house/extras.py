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


SWAP = {"official": lambda f: True, "rosa": lambda f: FR[f - 1]["t"] > 23 and FR[f - 1]["t"] < 25.66}      # what they carry hangs on the rig's right hand
CARRY = {n: (lambda f: 25.6 < FR[f - 1]["t"] < 28.5) for n in ("lad", "nonna", "folk1", "folk2", "folk3", "neighbor")}
def pole_pt(q, k): return P3([q["grip"][c] + q["u"][c] * k for c in range(3)])


def rig(F, n, t):
    """whole-body motion from the shared staging (motion.ts): planted feet that take real steps, hips, spine, arms, hands and head, every frame"""
    mv = F.PPL[n]["mv"]; t.free_grab = t.free_arms = True; t.shot_starts = {c + 1 for c in CUT}; MAP = {}; u = t.u
    for c in ("lean", "squash", "hop", "dx", "turn", "dir", "tilt", "hdx", "hdy", "look", "aLx", "aLy", "aRx", "aRy", "gL", "gR", "fL", "fR", "eL", "eR", "lLx", "lLy", "lRx", "lRy", "pL", "pR", "tL", "tR"): t.ch[c] = {}
    def axes(f): l, tg, _ = F.cam_at(f); q = (tg - l).to_track_quat("-Z", "Y"); return l, q @ V(1, 0, 0), q @ V(0, 1, 0), q @ V(0, 0, 1)
    def plane(ax, O, P):
        C, X_, Y_, Z_ = ax; r = P - C; d = Z_.dot(r); r = r * (Z_.dot(O - C) / d) if abs(d) > 1e-9 else r; Q = C + r - O; return V(Q.dot(X_) / u, Q.dot(Y_) / u)
    # which of the drawn limbs is his right one: it only changes while he is seen exactly from the side, where both limbs hang from the same place
    seg = []
    for i in mv.ix:
        if not seg or i in CUT or i - 1 != seg[-1][-1]: seg.append([])
        seg[-1].append(i)
    for s in seg:
        a = None
        for i in s:
            m = V(-math.cos(who(FR[i], n)["yaw"]), -math.sin(who(FR[i], n)["yaw"]), 0).dot(F.right(i + 1)); a = a if a and abs(m) < .06 else "R" if m > 0 else "L"; MAP[i + 1] = a
    other = {"L": "R", "R": "L"}
    def arm_of(f): b = MAP[f]; return "R" if (n in SWAP and SWAP[n](f) and n != "official") or (n in CARRY and CARRY[n](f)) else "L" if n == "official" else b      # the hand of his that is drawn as ... (official: the board is in his left)
    def world(p, w, f):
        """the point in the world a hand holds on to"""
        k = w[0]
        if k == "w": return P3(w[1:])
        if k == "pole": return pole_pt(FR[int(round(f)) - 1]["pole"][p["house"]], w[1])
        g, bl = oar(f, boat(f, SAIL[n])); return g + (bl - g) * w[1]
    GRIP = ("w", "pole", "oar")
    def grip(side):
        def fn(f):
            g = max(1, min(N, int(round(f)))); p = who(FR[g - 1], n)
            if not p: return mv.root(f)
            h = p["R" if arm_of(g) == side else "L"]; q = [w for _, w in h if w[0] in GRIP]; return world(p, q[-1], g) if q else mv.root(f) + V(0, 0, 1)
        return fn
    def foot(side):
        def fn(f):
            g = max(1, min(N, int(round(f)))); p = who(FR[g - 1], n)
            if not p: return mv.root(f)
            o = p["fR" if MAP[g] == side else "fL"]["p"]; return mv.root(g) + V(o[0], -o[2], o[1])
        return fn
    for s in "LR": t.grab[s] = grip(s); t.plant[s] = foot(s)
    G = t.G; BW = G["x1"] - G["x0"]; sh_y = t.sh["L"].y + .08; mid = (t.sh["L"].x + t.sh["R"].x) / 2
    for i in mv.ix:
        f = i + 1; p = who(FR[i], n); ax = axes(f); C, X_, Y_, Z_ = ax; O = mv.root(f); g = p["yaw"]; front = V(math.sin(g), -math.cos(g), 0); rt = V(-math.cos(g), -math.sin(g), 0); sf = front.dot(X_); c = C - O; c.z = 0; toward = front.dot(c.normalized())
        a = abs(sf); turn = min(.85, a * 1.1) * max(0, min(1, (a - .2) / .25)); di = 1 if sf >= 0 else -1; wsw = max(0, min(1, (turn - .3) / .3)); wsw = wsw * wsw * (3 - 2 * wsw)
        lean = math.degrees(p["lean"] * sf + p["side"] * rt.dot(X_)); near = -(p["lean"] * toward)      # leaning to or from the lens reads as a small squash
        hip = V(p["hip"][0], -p["hip"][2], 0); dx = hip.dot(X_) / u; hop = p["hip"][1] / u
        for s in "LR":      # never higher than the legs are long
            q = plane(ax, O, foot(s)(f)); hop = min(hop, q.y + math.sqrt(max(1.0, 2.28 ** 2 - (t.hp[s].x + dx - q.x) ** 2)) - t.hp[s].y)
        # the face is always drawn to the front: a turned head shows in the eyes and a small shift
        ha = g + p["head"][0]; hx = V(math.sin(ha), -math.cos(ha), 0).dot(X_); k = dict(lean=lean, squash=1 + .10 * near + max(-.05, min(.04, p["hip"][1] * .5)), dx=dx, hop=hop, turn=turn, dir=di, look=max(-1, min(1, hx * 1.25)), tilt=-math.degrees(p["head"][2]) - 5 * hx, hdx=.10 * hx, hdy=-.22 * p["head"][1])
        root = V(dx, hop)
        for kit in "RL":
            s = arm_of(f) if kit == "R" else other[arm_of(f)]; sg = 1 if s == "R" else -1; S0 = V(t.sh[s].x, sh_y).lerp(V((G["x1"] if di > 0 else G["x0"]) - di * .25 * BW, t.sh["L"].y + .22), wsw); acc = V(0, 0); wt = 0; gw = 0; fr = 0
            for w, (kd, a_, b_, d_) in p[kit]:
                if kd in GRIP: gw += w; fr += w; continue
                if kd == "a": q = S0 + V(sg * a_ * 1.45 * (1 - .75 * wsw) + d_ * sf * 1.45, b_ * 1.45 - d_ * toward * .10); fr += w * (1 if (d_ > .25 and b_ > -.7) or (wsw > .5 and (s == "L") == (di > 0)) else 0)
                elif kd == "c": q = V(mid + sg * a_ * BW / 2 * (1 - .5 * wsw) + d_ * sf * BW * .4, t.hips.y + b_ * (sh_y - t.hips.y)); fr += w * (1 if abs(a_) < 1 else 0)
                elif kd == "h": q = V(t.hc.x + sg * a_ + hx * d_ * .2, t.hc.y + b_ + .10); fr += w
                else: v = P3([a_, b_, d_]) - (O + V(0, 0, S0.y * u)); v = v.normalized() * 1.45; q = S0 + V(v.dot(X_), v.dot(Y_))
                if kd == "a" and wsw < .5 and q.y > t.hc.y - 1.0: q.x = mid + sg * max(abs(q.x - mid), 1.38 * min(1, (q.y - t.hc.y + 1.0) / .3))      # a raised hand stays beside the face
                if kd == "c" and n == "official": q.y -= .5      # the board below his face
                acc += q * w; wt += w
            gw = max(0.0, min(1.0, gw)); q = acc / wt if abs(wt) > .02 else S0 + V(0, -1.3); L_ = q - S0; q = S0 + L_ * min(1, 1.49 / max(.01, L_.length)) if gw < .5 else q
            k["a%sx" % s] = q.x; k["a%sy" % s] = q.y; k["g" + s] = gw; k["f" + s] = 1.0 if fr > .5 and (toward > -.35 or wsw > .5) else 0.0
            ff = p["f" + kit]; l_ = MAP[f] if kit == "R" else other[MAP[f]]; k["p" + l_] = 1; k["t" + l_] = ff["toe"]
        t.key(f, **k)
    if n in SAIL: t.back_fn = lambda f: V(math.sin(mv.yaw(f)), -math.cos(mv.yaw(f)), 0).dot((F.cam_at(f)[0] - mv.root(f)).xy.to_3d().normalized()) < -.45


def roll_at(a, b, k, i):
    p, q = a["pole"][i], b["pole"][i]
    if not p and not q: return None
    p = p or q; q = q or p; return P3(p["head"]).lerp(P3(q["head"]), k), P3(p["end"]).lerp(P3(q["end"]), k)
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
    a, b, k = mixf(f); return a["pole"], a["people"], [round(x + (y - x) * k, 3) for q in ("paint", "gone") for x, y in zip(a[q], b[q])], a["color"], [[round(v, 3) if isinstance(v, float) else v for v in (boat(f, i) or {}).values()] for i in X["boat"]], round(f * .01, 2)


def frame(F, f):
    a, b, k = mixf(f); t = (f - 1) / 24; H = D["houses"] + D["back"]
    for i, h in enumerate(H):
        o = F.W.casa["c%d" % i][0]; p = a["paint"][i] + (b["paint"][i] - a["paint"][i]) * k; w = h["w"]; o["front"] = -99.0 if p <= 0 else 99.0 if p >= 1 else -w / 2 + p * w; c = F.hx(a["color"][i]); o["new"] = tuple(float(v) for v in c[:3]); o["wet"] = 1.0 if 0 < p < 1 else .35
        o["gone"] = float(a["gone"][i] + (b["gone"][i] - a["gone"][i]) * k); o["clear"] = .58 if i == 4 and 15 < t < 25.66 else 0.0; o.update_tag()
        for ch in o.children: ch["gone"] = o["gone"]; ch["clear"] = o["clear"] * .8; ch.update_tag()
    for i, (r, p) in X["roll"].items():
        q = roll_at(a, b, k, i); r.hide_render = p.hide_render = q is None
        if q: r.location = q[0] + V(0, -.02, 0); u = (q[1] - q[0]).normalized(); r.rotation_quaternion = Matrix((V(1, 0, 0), u.cross(V(1, 0, 0)).normalized(), u)).transposed().to_quaternion() if abs(u.x) < .2 else u.to_track_quat("Z", "Y"); s = q[0] + u * .16; e = q[1]; p.location = s; p.rotation_quaternion = (e - s).to_track_quat("Z", "Y"); p.scale = (1, 1, (e - s).length)
    for i, (o, oa) in X["boat"].items():
        b_ = boat(f, i); o.hide_render = oa.hide_render = not (b_ and b_["show"])
        if o.hide_render: continue
        m = bmat(b_, f); o.matrix_world = m; g, bl = oar(f, b_); F.HB.stick(oa, bl, g); oa.location = g - (g - bl).normalized() * 3.2
    L = X["lamp"]; L.data.energy = 60.0 if 23.3 < t < 25.66 else 0.0; L.location = F.TOONS["rosa"].hands["R"].location + V(0, -.15, -.2)
