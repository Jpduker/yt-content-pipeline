"""How Mine Salting Worked, in the harbour world of our pipeline: the same staging as the cartoon-shorts-kit (track24.json, made by
shared/dump-mine.ts from winklore/shorts/minetown). The town is the harbour film's, the mine is an open cut in the cliff at the east end
of the quay, the buyer comes in the white rowboat. Kit space (x east, y up, z to the sea) -> here (x, -z, y)."""
import json, math, os
from mathutils import Vector, Matrix
V = lambda *c: Vector(c); HERE = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(os.path.join(HERE, "track24.json"))); FR = D["frames"]; N = len(FR)
P3 = lambda p: V(p[0], -p[2], p[1]); WATER = -1.0; SX, SZ = D["shift"]
PM = lambda x, y, z: V(x + SX, -(z + SZ), y)           # a point of the mine (the kit story's own numbers) -> here
CUT = [int(math.ceil(c * 24 - 1e-6)) for c in D["cuts"]]
TUN = D["tun"]; HALF, TH = TUN["half"], TUN["h"]; E0, E1 = TUN["end0"], TUN["end1"]; BLAST = D["blast"]; SHOT = D["shot"]
cutHalf = lambda y: HALF + 0.2 * y
def nz(x, y, s=0.0): return 0.55 * math.sin(x * 0.31 + s) * math.cos(y * 0.27 + s * 1.7) + 0.3 * math.sin(x * 0.83 + y * 0.61 + s * 2.3) + 0.1 * math.sin(x * 2.3 + y * 1.9 + s)


def mixf(f):
    """film frame (1-based, may be fractional) -> two neighbouring track frames of the same shot and the share of the second"""
    i = max(0.0, min(N - 1.0, f - 1)); a = int(math.floor(i)); k = i - a; b = min(N - 1, a + 1); s = lambda j: sum(1 for c in CUT if c <= j)
    if s(a) != s(b): (a, b) = (b, b) if k >= .5 else (a, a)
    return FR[a], FR[b], k
def cam_at(f):
    a, b, k = mixf(f); (p, l, v), (q, m, w) = a["cam"], b["cam"]; s = .008; j = V(s * math.sin(f * .061), s * math.sin(f * .047 + 2), s * math.sin(f * .073 + 4))
    return P3(p).lerp(P3(q), k) + j, P3(l).lerp(P3(m), k), 18 / math.tan(math.radians(v + (w - v) * k) / 2)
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
    def root(self, f): p, q, k = self.here(f); return P3(p["p"]).lerp(P3(q["p"]), k)
    def yaw(self, f): p, q, k = self.here(f); return ang(p["yaw"], q["yaw"], k)
    def walking(self, f): return False
    def vis(self, f): return who(FR[max(0, min(N - 1, int(round(f)) - 1))], self.n) is not None
def people(F):
    for n, p in F.PPL.items():
        p["mv"] = Track(n); tk = next((q["talk"] for fr in FR for q in fr["people"] if q["id"] == n and q.get("talk")), None)
        ts = sorted({tuple(q["talk"]) for fr in FR for q in fr["people"] if q["id"] == n and q.get("talk")})
        if ts: p["says"] = [list(x) for x in ts]


SAIL = {"otto"}
def rig(F, n, t):
    """whole-body motion from the shared staging (motion.ts): planted feet that take real steps, hips, spine, arms, hands and head, every frame"""
    mv = F.PPL[n]["mv"]; t.free_grab = t.free_arms = True; t.shot_starts = {c + 1 for c in CUT}; MAP = {}; u = t.u
    for c in ("lean", "squash", "hop", "dx", "turn", "dir", "tilt", "hdx", "hdy", "look", "aLx", "aLy", "aRx", "aRy", "gL", "gR", "fL", "fR", "eL", "eR", "lLx", "lLy", "lRx", "lRy", "pL", "pR", "tL", "tR"): t.ch[c] = {}
    def axes(f): l, tg, _ = F.cam_at(f); q = (tg - l).to_track_quat("-Z", "Y"); return l, q @ V(1, 0, 0), q @ V(0, 1, 0), q @ V(0, 0, 1)
    def plane(ax, O, P):
        C, X_, Y_, Z_ = ax; r = P - C; d = Z_.dot(r); r = r * (Z_.dot(O - C) / d) if abs(d) > 1e-9 else r; Q = C + r - O; return V(Q.dot(X_) / u, Q.dot(Y_) / u)
    seg = []
    for i in mv.ix:
        if not seg or i in CUT or i - 1 != seg[-1][-1]: seg.append([])
        seg[-1].append(i)
    for s in seg:
        a = None
        for i in s:
            m = V(-math.cos(who(FR[i], n)["yaw"]), -math.sin(who(FR[i], n)["yaw"]), 0).dot(F.right(i + 1)); a = a if a and abs(m) < .06 else "R" if m > 0 else "L"; MAP[i + 1] = a
    other = {"L": "R", "R": "L"}
    def side_at(f): return MAP.get(f) or MAP[min(MAP, key=lambda g: abs(g - f))]
    def grip(side):
        def fn(f):
            g = max(1, min(N, int(round(f)))); p = who(FR[g - 1], n)
            if not p: return mv.root(f)
            h = p["R" if side_at(g) == side else "L"]; q = [w for _, w in h if w[0] == "w"]; return P3(q[-1][1:]) if q else mv.root(f) + V(0, 0, 1)
        return fn
    def foot(side):
        def fn(f):
            g = max(1, min(N, int(round(f)))); p = who(FR[g - 1], n)
            if not p: return mv.root(f)
            o = p["fR" if side_at(g) == side else "fL"]["p"]; return mv.root(g) + V(o[0], -o[2], o[1])
        return fn
    for s in "LR": t.grab[s] = grip(s); t.plant[s] = foot(s)
    G = t.G; BW = G["x1"] - G["x0"]; sh_y = t.sh["L"].y + .08; mid = (t.sh["L"].x + t.sh["R"].x) / 2
    for i in mv.ix:
        f = i + 1; p = who(FR[i], n); ax = axes(f); C, X_, Y_, Z_ = ax; O = mv.root(f); g = p["yaw"]; front = V(math.sin(g), -math.cos(g), 0); rt = V(-math.cos(g), -math.sin(g), 0); sf = front.dot(X_); c = C - O; c.z = 0; toward = front.dot(c.normalized())
        a = abs(sf); turn = min(.85, a * 1.1) * max(0, min(1, (a - .2) / .25)); di = 1 if sf >= 0 else -1; wsw = max(0, min(1, (turn - .3) / .3)); wsw = wsw * wsw * (3 - 2 * wsw)
        lean = math.degrees(p["lean"] * sf + p["side"] * rt.dot(X_)); near = -(p["lean"] * toward)
        hip = V(p["hip"][0], -p["hip"][2], 0); dx = hip.dot(X_) / u; hop = p["hip"][1] / u
        for s in "LR":
            q = plane(ax, O, foot(s)(f)); hop = min(hop, q.y + math.sqrt(max(1.0, 2.28 ** 2 - (t.hp[s].x + dx - q.x) ** 2)) - t.hp[s].y)
        ha = g + p["head"][0]; hx = V(math.sin(ha), -math.cos(ha), 0).dot(X_)
        k = dict(lean=lean, squash=1 + .10 * near + max(-.05, min(.04, p["hip"][1] * .5)), dx=dx, hop=hop, turn=turn, dir=di, look=max(-1, min(1, hx * 1.25)), tilt=-math.degrees(p["head"][2]) * .8, hdy=-p["head"][1] * .35)
        for kit in "RL":
            s = side_at(f) if kit == "R" else other[side_at(f)]; sg = 1 if s == "R" else -1; S0 = V(t.sh[s].x, sh_y).lerp(V((G["x1"] if di > 0 else G["x0"]) - di * .25 * BW, t.sh["L"].y + .22), wsw); acc = V(0, 0); wt = 0; gw = 0; fr = 0
            for w, (kd, a_, b_, d_) in p[kit]:
                if kd == "w": gw += w; fr += w; continue
                if kd == "a": q = S0 + V(sg * a_ * 1.45 * (1 - .75 * wsw) + d_ * sf * 1.45, b_ * 1.45 - d_ * toward * .10); fr += w * (1 if (d_ > .25 and b_ > -.7) or (wsw > .5 and (s == "L") == (di > 0)) else 0)
                elif kd == "c": q = V(mid + sg * a_ * BW / 2 * (1 - .5 * wsw) + d_ * sf * BW * .4, t.hips.y + b_ * (sh_y - t.hips.y)); fr += w * (1 if abs(a_) < 1 else 0)
                else: q = V(t.hc.x + sg * a_ + hx * d_ * .2, t.hc.y + b_ + .10); fr += w
                if kd == "a" and wsw < .5 and q.y > t.hc.y - 1.0: q.x = mid + sg * max(abs(q.x - mid), 1.38 * min(1, (q.y - t.hc.y + 1.0) / .3))      # a raised hand stays beside the face
                acc += q * w; wt += w
            gw = max(0.0, min(1.0, gw)); q = acc / wt if abs(wt) > .02 else S0 + V(0, -1.3); L_ = q - S0; q = S0 + L_ * min(1, 1.49 / max(.01, L_.length)) if gw < .5 else q
            k["a%sx" % s] = q.x; k["a%sy" % s] = q.y; k["g" + s] = gw; k["f" + s] = 1.0 if fr > .5 and (toward > -.35 or wsw > .5) else 0.0
            ff = p["f" + kit]; l_ = side_at(f) if kit == "R" else other[side_at(f)]; k["p" + l_] = 1; k["t" + l_] = ff["toe"]
        t.key(f, **k)
    if n in SAIL: t.back_fn = lambda f: V(math.sin(mv.yaw(f)), -math.cos(mv.yaw(f)), 0).dot((F.cam_at(f)[0] - mv.root(f)).xy.to_3d().normalized()) < -.45


# ================================================================ the mine, the counter, the boats, the hand props
X = {}
def text_obj(F, name, s, size, col, at, rz=0.0):
    cu = F.bpy.data.curves.new(name, "FONT"); cu.body = s; cu.size = size; cu.align_x = "CENTER"; cu.align_y = "CENTER"; cu.extrude = .004
    o = F.bpy.data.objects.new(name, cu); o.data.materials.append(F.K.flat(name + "_m", col, rough=.7)); o.location = at; o.rotation_euler = (math.pi / 2, 0, rz); F.link(o); return o
def setup(F):
    HB = F.HB; M = F.M; K = F.K; MB = F.MB; hx = F.hx; ink = HB.ink
    for nm, (o, *_rest) in F.W.casa.items():
        o["front"] = -99.0; o["wet"] = 0.0; o["gone"] = 0.0; o["clear"] = 0.0
        for ch in o.children: ch["gone"] = 0.0; ch["clear"] = 0.0
    rock = K.tint_mat("mrock", "concrete_wall_006", 3.0, fixed="#d4ae86", contrast=.6, nrm=.8, mottle=.14, rough=.95); rockD = K.tint_mat("mrockd", "concrete_wall_006", 2.6, fixed="#c29c78", contrast=.6, nrm=.8, mottle=.14, rough=.95)
    dirt = K.tint_mat("mdirt", "dirt_floor", 2.0, fixed="#c9a47a", contrast=.6, world=True, rough=.95, mottle=.25); timber = K.tint_mat("mtimber", "weathered_planks", 1.4, fixed="#9a6a3e", contrast=.9, nrm=.7)
    darkw = K.tint_mat("mdarkw", "weathered_planks", 1.4, fixed="#6a4630", contrast=.9, nrm=.7); leaf = K.flat("mleaf", "#4f8f3e", rough=.9); leafD = K.flat("mleafd", "#3f7a34", rough=.9)
    steel = K.flat("msteel", "#8a8e96", rough=.35, metal=.6); iron = K.flat("miron", "#3a3e48", rough=.5, metal=.4); red = K.flat("mred", "#c8392e", rough=.55)
    gold = K.flat("mgold", "#ffd24a", rough=.25, metal=.6, emit=.6, day_emit=.6); X["gold"] = gold; cream = K.flat("mcream", "#efe2c8", rough=.7); white = K.flat("mwhite", "#f4f1ea", rough=.4)
    black = K.flat("mblack", "#24202a", rough=.4); brass = K.flat("mbrass", "#d8a83a", rough=.3, metal=.7); leather = K.flat("mleather", "#6a3e22", rough=.6); tin = K.flat("mtin", "#b8bcc4", rough=.35, metal=.5)
    glass = M["glass"]; dynm = K.flat("mdyn", "#c8302a", rough=.6); paper = K.flat("mpaper", "#efe6d0", rough=.85); bill = K.flat("mbill", "#8fc08a", rough=.8)
    Z0, Z1 = E1 - 1.0, 0.6
    # ---- the cliff face either side of the cut: bulges and ledges that step back, a broken skyline
    def cliff(x0, x1, top, seed, mat):
        b = MB("cliff%d" % seed); st = .45; nx = int((x1 - x0) / st) + 1; ny = int(top / st) + 2
        def P(i, j):
            x = x0 + i * st; y = j * st; yy = y + (1.4 * math.sin(x * .25 + seed) + .7 * math.sin(x * .7 + seed * 2) if j >= ny - 1 else 0)
            bulge = 0.9 + 0.7 * nz(x, yy, seed); ledge = .45 * math.floor(max(0, yy - 1.2) / 2.6); slope = max(0, yy - 3.5) * .16
            return PM(x, yy, -max(.12, bulge) - ledge - slope)
        for i in range(nx - 1):
            for j in range(ny - 1):
                cx, cy = x0 + (i + .5) * st, (j + .5) * st
                if abs(cx) < cutHalf(cy) + .1: continue
                b.face([P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], mat, smooth=True)
        b.build(); ink(b.name, .9)
    cliff(-8.4, 0.0, 9.6, 1, rock); cliff(0.0, 15.3, 11.2, 2, rock)
    # ---- the open cut: two walls that lean back as they rise, open to the sky
    for sd in (-1, 1):
        b = MB("cutwall%d" % (sd + 1)); top = 9.6 if sd < 0 else 11.2; rows = []
        zs = [Z0 + (Z1 - Z0) * i / 50 for i in range(51)]; ys = [top * j / 32 for j in range(33)]
        for z in zs: rows.append([PM(sd * (cutHalf(y) + .22 * nz(y * 1.4, z * 1.2, sd * 3) + (0.4 * (y - top + .6) if y > top - .6 else 0)), y - .05, z) for y in ys])
        b.grid(rows if sd > 0 else rows[::-1], rock, smooth=True); b.build(); ink(b.name, .9)
    # the two end faces: the old (salted) face stands until the blast, the new face with the vein behind it
    def face(name, z, fh, seed, mat):
        b = MB(name); rows = []
        for j in range(25):
            y = fh * j / 24; w = cutHalf(y) + .35; rows.append([PM(-w + 2 * w * i / 30, y, z + .16 * nz(i * .9, y * 2, seed) + .06 * math.sin(i * 1.1 + y * 7 + seed)) for i in range(31)])
        b.grid(rows, mat, smooth=True); o = b.build(); ink(name, .8); return F.bpy.data.objects[name]
    X["old"] = face("oldface", E0, TH + .1, 1, rockD); face("newface", E1, 11.6, 5, rockD)
    # the cliff's mass and its green top, the headland and the rocks in the water
    b = MB("cliffmass")
    b.box(PM(-6.7, 4.4, -15.4), (3.0, 26, 10.1), rockD); b.box(PM(10.2, 5.2, -15.4), (9.6, 26, 11.6), rockD); b.box(PM(0, 5, E1 - 7.9), (11, 15, 11), rockD)
    import random; r = random.Random(21)
    for i in range(70):
        x, z = -8 + r.random() * 23, -3 - r.random() * 22
        if abs(x) < cutHalf(11) + .6 and z > E1 - .8: continue
        y = 9.6 if x < 0 else 11.2; s = .9 + .9 * r.random(); b.ball(PM(x, y, z), s, leaf if i % 3 else leafD, sz=(1, 1, .75))
    for i in range(30):
        x = -8 + r.random() * 22; lv = 1 + int(r.random() * 3); y = 1.2 + lv * 2.6 + .1
        if abs(x) < cutHalf(y) + 1.0: continue
        b.ball(PM(x, y, -.55 - lv * .45 - max(0, y - 3.5) * .16 - .45), .45 + .35 * r.random(), leaf, sz=(1, .8, .75))
    for x, s in ((-6.9, .7), (-7.6, .45), (7.8, .8), (9.0, .5), (12.4, .9), (13.6, .55)): b.ball(PM(x, s * .4, -.45), s, rockD, n=10, sz=(1.2, .9, .8))
    for i in range(9):
        z = -1 + i * 1.6; x = 15.2 + .6 * math.sin(i * 1.7) + i * .15; s = 2.2 + 1.2 * r.random(); b.ball(PM(x + s * .4, s * .5 - (1.4 if z > 5 else 0) + 3.2 * (1 - i / 9), z), s, rock, n=12, sz=(1, 1, 1.4 - i * .08))
    for i in range(14):
        x, z, s = 6 + r.random() * 12, 5.6 + r.random() * 4, .3 + .9 * r.random() ** 2; b.ball(PM(x, -1.0 + s * .4, z), s, rockD, n=10, sz=(1, 1, .7))
    b.build(); ink("cliffmass", .8)
    # ---- the floor of the cut, rails and sleepers out into the yard, shoring posts with lanterns, the low gate beam
    b = MB("mfloor"); b.box(PM(0, -.04, (Z0 + Z1) / 2), (HALF * 2 + .4, Z1 - Z0, .1), dirt)
    for i in range(220):
        z, x = Z0 + r.random() * (Z1 - Z0), (r.random() - .5) * (HALF * 2 - .4)
        if abs(x) > .55: b.ball(PM(x, 0, z), .03 + .07 * r.random() ** 2, rockD, n=6, sz=(1, 1, .6))
    z = E0 + .6
    while z < 4.4: b.box(PM(0, .035, z), (.95, .16, .07), darkw); z += .55
    for x in (-.3, .3): b.box(PM(x, .105, (E0 + .6 + 4.4) / 2), (.05, 4.4 - E0 - .6, .07), steel)
    z = -2.4
    while z > E0 + .5:
        for s in (-1, 1): b.box(PM(s * (HALF - .35), (TH - .45) / 2, z), (.2, .2, TH - .45), timber); b.box(PM(s * (HALF - .55), 2.62, z), (.5, .1, .1), darkw)
        z -= 2.4
    by, bz = D["beam1"]["y"], D["beam1"]["z"]
    for s in (-1, 1): b.box(PM(s * (HALF - .35), by / 2, bz), (.2, .2, by), timber)
    b.box(PM(0, by + .11, bz), (HALF * 2 - .4, .24, .22), darkw)
    # the portal: two posts, a beam, the sign
    for s in (-1, 1): b.box(PM(s * (HALF - .13), (TH + .1) / 2, .35), (.26, .26, TH + .1), timber)
    b.box(PM(0, TH + .2, .35), (HALF * 2 + .55, .32, .3), timber); b.box(PM(0, TH + .85, .46), (3.5, .08, 1.0), darkw); b.box(PM(0, TH + .85, .5), (3.3, .02, .85), K.flat("msign", "#e8c088", rough=.7))
    # ten years of tally marks cut into the right portal post (on its face towards the sea)
    tl = MB("tally"); tm = K.flat("mtally", "#f4ecd8", rough=.8); fz = .35 + .135
    for g in range(9):
        y0 = 2.55 - g * .2
        for i in range(4): tl.box(PM(HALF - .2 + (i - 1.5) * .035, y0, fz), (.012, .004, .14), tm)
        tl.box(PM(HALF - .2, y0, fz + .002), (.012, .004, .17), tm, R=None) if False else tl.box(PM(HALF - .2, y0, fz + .002), (.16, .004, .012), tm)
    tl.build()
    # the camp: the crate Boone sits on, the candle crate, shovels, the panning tub
    b.box(PM(1.2, .22, -4.0), (.62, .5, .44), timber); b.box(PM(1.25, .2, -2.95), (.5, .4, .4), timber)
    for zz in (-1.0, -1.3): b.cyl(PM(-HALF + .45, 0, zz), PM(-HALF + .6, 1.1, zz), .02, .02, darkw, n=6); b.box(PM(-HALF + .45, .12, zz), (.06, .18, .24), steel)
    b.lathe(PM(.2, 0, -7.6), [(.32, 0), (.36, .34), (.3, .34)], darkw, n=20)
    # the yard: ore cart, crates, a bench against the cliff
    b.box(PM(3.2, .55, 2.3), (.9, 1.3, .6), red); [b.cyl(PM(3.2 + dx, .14, 2.3 + dz), PM(3.2 + dx * 1.15, .14, 2.3 + dz), .14, .14, iron, n=12) for dx in (-.5, .5) for dz in (-.4, .4)]
    for x, z, s in ((4.6, .8, .6), (5.2, .8, .5), (4.9, .8, .42)): b.box(PM(x, s / 2 if s > .45 else .6 + s / 2, z), (s, s, s), timber)
    b.box(PM(-4.6, .42, .55), (1.4, .4, .06), timber); [b.box(PM(-4.6 + dx, .2, .55), (.06, .3, .4), darkw) for dx in (-.6, .6)]
    # the counter outside the assay office, its sign
    cx, cy, cz = D["counter"]; X["counter"] = (cx, cy, cz)
    b.box(V(cx, -cz, cy - .03), (1.5, .7, .06), timber)
    for dx in (-.68, .68):
        for dz in (-.28, .28): b.box(V(cx + dx, -(cz + dz), (cy - .06) / 2), (.07, .07, cy - .06), darkw)
    b.build(); ink("mfloor", .8)
    text_obj(F, "minesign", "LAST CHANCE MINE", .42, "#2a1408", PM(0, TH + .95, .52)); text_obj(F, "minesign2", "EST. 1899", .22, "#5a2a10", PM(0, TH + .58, .52))
    b = MB("csign"); b.box(V(cx + .45, -(cz - .15), cy + .28), (.5, .03, .44), K.flat("mcsign", "#efe2c8", rough=.7)); b.build(); ink("csign", .6)
    text_obj(F, "csign_t", "GOLD BOUGHT\n& SOLD", .085, "#3a1a10", V(cx + .45, -(cz - .15) - .02, cy + .28))
    # the salted specks on the old face, the vein behind it
    sp = MB("specks"); r = random.Random(3)
    for i in range(60):
        x, y = (r.random() - .5) * 2.4, .6 + r.random() * 1.6; sp.ball(PM(x, y, E0 + .22 + .16 * nz(x * 2, y * 2, 1)), .018 + .02 * r.random(), gold, n=6)
    sp.build(); X["specks"] = F.bpy.data.objects["specks"]
    # the vein: a band of white quartz packed with flat gold nuggets (as in the kit), not a smooth tube
    vn = MB("vein"); pts = [(-1.7, .55), (-1.1, .8), (-.4, 1.25), (.25, 1.1), (.8, 1.55), (1.45, 1.7), (1.9, 1.85)]; qz = K.flat("mquartz", "#f3ead8", rough=.55); r = random.Random(9)
    def along(u): i = min(len(pts) - 2, int(u * (len(pts) - 1))); k = u * (len(pts) - 1) - i; (x0, y0), (x1, y1) = pts[i], pts[i + 1]; return x0 + (x1 - x0) * k, y0 + (y1 - y0) * k
    for i in range(60):
        x, y = along(i / 59); vn.ball(PM(x, y, E1 + .16), .13, qz, n=8, sz=(1.1, 1, .3))
    for i in range(80):
        x, y = along(r.random()); vn.ball(PM(x + (r.random() - .5) * .08, y + (r.random() - .5) * .2, E1 + .24), .07 + .09 * r.random() ** 1.5, gold, n=5, sz=(1, .8, .6))
    vn.build(); X["vein"] = F.bpy.data.objects["vein"]
    # daylight down into the cut (the walls stand 10 m tall: without it the floor and the people go dark, the harbour films never do)
    ad = F.bpy.data.lights.new("cutsky", "AREA"); ad.shape = "RECTANGLE"; ad.size = 6.0; ad.size_y = 15.0; ad.energy = 1400; ad.color = (1.0, .96, .9)
    ao = F.bpy.data.objects.new("cutsky", ad); ao.location = PM(0, 8.0, (E1 - 1 + .6) / 2); F.link(ao)
    # the lanterns on the shoring posts (lit, warm accents in the daylight)
    X["lan"] = []
    for i, p in enumerate(D["lanterns"]):
        b = MB("lan%d" % i); q = P3(p); b.cyl(q + V(0, 0, -.3), q, .085, .07, iron, n=10); b.cyl(q + V(0, 0, -.28), q + V(0, 0, -.1), .055, .055, K.flat("mflame%d" % i, "#ffd27a", emit=3.0, day_emit=3.0), n=10); b.build(); ink(b.name, .6)
    # ---- the boats: the white boat the buyer comes in, two moored by the town; the white boat's oar
    X["boat"] = {}
    for bt in FR[0]["boats"]: X["boat"][bt["id"]] = HB.boat("boat_" + bt["id"], M, bt["color"])
    X["oar"] = HB.oar("oar_white", M)
    # ---- the hand props (one mesh each, moved onto the hand that holds them every frame)
    def prop(name, build):
        b = MB(name); build(b); b.build(); ink(name, .6); o = F.bpy.data.objects[name]; o.rotation_mode = "QUATERNION"; return o
    P = {}
    P["gun"] = prop("p_gun", lambda b: (b.cyl(V(0, 0, -.45), V(0, 0, .45), .025, .025, iron, n=8), b.cyl(V(.05, 0, -.45), V(.05, 0, .45), .025, .025, iron, n=8), b.box(V(.02, 0, -.62), (.09, .07, .32), leather)))
    P["pick"] = prop("p_pick", lambda b: (b.cyl(V(0, 0, -.45), V(0, 0, .4), .025, .025, timber, n=8), b.cyl(V(-.32, 0, .42), V(.32, 0, .42), .03, .012, steel, n=8)))
    P["paper"] = prop("p_paper", lambda b: b.box(V(0, 0, 0), (.42, .012, .56), paper))
    for i, (t_, sz) in enumerate((("THE DUSTY GAZETTE", .035), ("RICH MAN COMING\nTO BUY A MINE!", .05))):
        o = text_obj(F, "p_paper_t%d" % i, t_, sz, "#2a1a10", V(0, -.012, .2 - i * .14)); o.parent = P["paper"]
    P["pan"] = prop("p_pan", lambda b: b.lathe(V(0, 0, 0), [(.0, 0), (.18, 0), (.24, .06)], tin, n=20))
    P["lens"] = prop("p_lens", lambda b: (b.lathe(V(0, 0, 0), [(.07, -.008), (.075, 0), (.07, .008)], brass, n=16, axis="y"), b.cyl(V(0, 0, -.07), V(0, 0, -.2), .012, .012, leather, n=6)))
    P["case"] = prop("p_case", lambda b: (b.box(V(0, 0, 0), (.44, .12, .32), leather), b.box(V(0, 0, .19), (.12, .04, .04), brass)))
    P["dyn"] = prop("p_dyn", lambda b: (b.cyl(V(0, 0, -.11), V(0, 0, .11), .026, .026, dynm, n=8), b.cyl(V(.05, 0, -.11), V(.05, 0, .11), .026, .026, dynm, n=8), b.cyl(V(.025, 0, .11), V(.04, 0, .2), .004, .004, black, n=4)))
    P["match"] = prop("p_match", lambda b: (b.cyl(V(0, 0, 0), V(0, 0, .08), .004, .004, cream, n=4), b.ball(V(0, 0, .085), .008, red, n=6)))
    P["pouch"] = prop("p_pouch", lambda b: b.ball(V(0, 0, 0), .06, leather, n=8, sz=(1, .8, 1.2)))
    P["bill"] = prop("p_bill", lambda b: b.box(V(0, 0, 0), (.16, .005, .07), bill))
    P["flake"] = prop("p_flake", lambda b: b.ball(V(0, 0, 0), .02, gold, n=6))
    X["props"] = P; X["jar"] = prop("p_jar", lambda b: (b.cyl(V(0, 0, 0), V(0, 0, .015), .072, .072, tin, n=14), b.cyl(V(0, 0, .015), V(0, 0, .15), .066, .066, gold, n=14), b.cyl(V(0, 0, .15), V(0, 0, .2), .07, .07, K.flat("mjarg", "#e8f0f0", rough=.15), n=14), b.cyl(V(0, 0, .2), V(0, 0, .23), .072, .072, black, n=14)))
    X["case"] = P["case"]
    # the flash of the shot, the blast, the dust after it
    ld = F.bpy.data.lights.new("mflash", "POINT"); ld.color = (1, .8, .45); ld.energy = 0; ld.shadow_soft_size = .3; X["flash"] = F.bpy.data.objects.new("mflash", ld); F.link(X["flash"])
    dm = K.flat("mdust", "#d8c0a0", rough=1); X["dust"] = []
    for i in range(14):
        b = MB("dust%d" % i); b.ball(V(0, 0, 0), 1, dm, n=10); b.build(); X["dust"].append(F.bpy.data.objects["dust%d" % i])
    for k in ("specks", "vein"): X[k].hide_render = False
HOLD = {"gunStand": "gun", "gunAim": "gun", "gunShoulder": "gun", "pouch": "pouch", "pick": "pick", "paper": "paper", "bill": "bill", "pan": "pan", "lens": "lens", "flake": "flake", "case": "case", "dyn": "dyn", "match": "match"}
def state(F, f): return round(f, 2)


def frame(F, f):
    a, b, k = mixf(f); t = (f - 1) / 24
    # the white boat and the moored boats, the oar between the buyer's boatman's hands and the water
    for bt, bt2 in zip(a["boats"], b["boats"]):
        o = X["boat"][bt["id"]]; o.hide_render = not bt["show"]
        x = bt["p"][0] + (bt2["p"][0] - bt["p"][0]) * k; y = -(bt["p"][1] + (bt2["p"][1] - bt["p"][1]) * k); yw = ang(bt["yaw"], bt2["yaw"], k)
        o.matrix_world = Matrix.Translation((x, y, WATER - .02)) @ Matrix.Rotation(yw, 4, "Z")
    g0, b0 = P3(a["oar"][0]).lerp(P3(b["oar"][0]), k), P3(a["oar"][1]).lerp(P3(b["oar"][1]), k); oa = X["oar"]; oa.hide_render = not a["boats"][0]["show"]
    if not oa.hide_render: F.HB.stick(oa, b0, g0); oa.location = g0 - (g0 - b0).normalized() * 3.2
    # the faces, specks, vein, the blast
    after = t >= BLAST; X["old"].hide_render = after; X["specks"].hide_render = after or a["specks"] < .01
    fl = X["flash"]; e = 0.0
    if SHOT <= t < SHOT + .15: e = 2500 * (1 - (t - SHOT) / .15); fl.location = PM(-.3, 1.2, -5.0)
    if BLAST <= t < BLAST + .6: e = 60000 * (1 - (t - BLAST) / .6); fl.location = PM(0, 1.5, E0 + .6)
    fl.data.energy = e
    for i, o in enumerate(X["dust"]):
        u = t - BLAST - i * .03; o.hide_render = not (0 <= u < 3.2)
        if not o.hide_render:
            s = .6 + 1.4 * min(1, u / .8); ang_ = i * 2.39996; o.location = PM(math.cos(ang_) * (.4 + u * .5), .8 + .35 * (i % 4) + u * .25, E0 + 1.2 + u * 2.4 * (.4 + .6 * (i % 3) / 2)); o.scale = (s, s, s)
    # the jar on the counter, the case on its way between them
    X["jar"].location = P3(a["jar"]).lerp(P3(b["jar"]), k); X["jar"].hide_render = not (20.45 <= t < 24.25)
    # the hand props
    used = set()
    for p in a["people"]:
        n = p["id"]; T_ = F.TOONS.get(n)
        if not T_: continue
        for side in ("R", "L"):
            h = HOLD.get(p["hold" + side])
            if not h or h in used: continue
            o = X["props"][h]; used.add(h); hand = T_.hands[side].location
            l, tg, _ = F.cam_at(f); d = (tg - l).normalized(); o.location = hand + d * .02
            q = V(0, 0, 1)
            if h == "gun":
                k_ = p["hold" + side]; fw = V(math.sin(p["yaw"]), -math.cos(p["yaw"]), 0)
                if k_ == "gunStand": q = V(0, 0, 1); o.location = hand + V(0, 0, -.4)          # butt on the ground, his hand near the muzzle
                elif k_ == "gunAim": q = (fw + V(0, 0, .25)).normalized()
                else: q = (-fw * .6 + V(0, 0, 1)).normalized(); o.location = hand + q * .3   # on the shoulder, the barrel back and up
            if h == "pick": q = V(math.sin(p["yaw"]) * .5, -math.cos(p["yaw"]) * .5, 1).normalized()
            if h in ("paper", "case", "bill"): q = V(0, 0, 1)
            o.rotation_quaternion = q.to_track_quat("Z", "Y"); o.hide_render = False
    for h, o in X["props"].items():
        o.hide_render = h not in used
        for ch in o.children: ch.hide_render = o.hide_render
