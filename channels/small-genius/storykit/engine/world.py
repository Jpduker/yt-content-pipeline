"""Worlds from a story file. base 'town' = the Spike town (Main Street, junction, traffic department, highway);
base 'open' = an empty stage (ground, hills, distant skyline) that the story fills with THINGS.
A thing is {kind, at: [x, y] or [x, y, z], ...}. Metres, +Y is north, people are about 1.7 m.
Things with an id, show/hide or moves become their own object; everything else is merged into one mesh (fast)."""
import bpy, math, random
from mathutils import Vector, Matrix, Quaternion
import sets as S, meshkit as K, city as T, car as C, harbor as HB
from meshkit import MB, V, lin
hx = T.hx
GROUND = {"grass": ("#6f9a3e", "park_dirt", 3.0), "sand": ("#d8b878", "park_dirt", 3.5), "dirt": ("#9a7650", "dirt_floor", 3.0), "snow": ("#eef3fa", "white_plaster_rough_01", 5.0),
          "paving": ("#c9bda8", "concrete_pavement", 2.6), "cobble": ("#a89c8c", "cobblestone_01", 2.2), "asphalt": ("#596073", "asphalt_02", 5.0)}
SEASON = {"summer": (0.0, "#6f9a3e"), "autumn": (.85, "#d8782a"), "winter": (.92, "#eef3fa"), "spring": (.55, "#f0a8c0")}
SEASON_G = {"summer": (0.0, "#6f9a3e"), "autumn": (.45, "#b08a3a"), "winter": (.93, "#eaf0f8"), "spring": (.25, "#8cc048")}


def ground_mat(name, kind):
    c, tex, size = GROUND[kind]; return K.tint_mat(name, tex, size, fixed=c, contrast=.8, world=True, rough=.95, mottle=.22)


def seasonize(m, grp):
    """let the story change the season: the base colour mixes toward one shared season colour, light and dark kept"""
    nt = m.node_tree
    if nt.nodes.get("SEASON_" + grp): return
    b = nt.nodes["Principled BSDF"]; ln = b.inputs["Base Color"].links[0]; src = ln.from_socket; N = nt.nodes
    bw = N.new("ShaderNodeRGBToBW"); nt.links.new(src, bw.inputs[0]); k = K._math(nt, "ADD", K._math(nt, "MULTIPLY", bw.outputs[0], 1.3), .62, clamp=False)
    g = N.new("ShaderNodeGroup"); g.node_tree = K._col_group("SeasonCol" + grp, lin("#6f9a3e")); g.name = "SEASON_" + grp; sc = N.new("ShaderNodeVectorMath"); sc.operation = "SCALE"; nt.links.new(g.outputs[0], sc.inputs[0]); nt.links.new(k, sc.inputs["Scale"])
    f = N.new("ShaderNodeGroup"); f.node_tree = K._val_group("SeasonMix" + grp, 0.0); mx = N.new("ShaderNodeMix"); mx.data_type = "RGBA"; nt.links.new(f.outputs[0], mx.inputs[0]); nt.links.new(src, mx.inputs[6]); nt.links.new(sc.outputs[0], mx.inputs[7]); nt.links.new(mx.outputs[2], b.inputs["Base Color"])


def set_season(a, b, t):
    """a -> b, t 0..1"""
    for grp, TB in (("L", SEASON), ("G", SEASON_G)):
        (m0, c0), (m1, c1) = TB[a], TB[b]; c0, c1 = lin(c0)[:3], lin(c1)[:3]
        if m0 == 0: c0 = c1
        if m1 == 0: c1 = c0
        K._val_group("SeasonMix" + grp, 0.0).nodes["V"].outputs[0].default_value = m0 + (m1 - m0) * t; K._col_group("SeasonCol" + grp, lin("#6f9a3e")).nodes["V"].outputs[0].default_value = tuple(x + (y - x) * t for x, y in zip(c0, c1)) + (1.0,)


# ------------------------------------------------------------------ a ground path that wears in and can then be paved
def trail_mat(name, dirt="#94764a", pave="#d8cbb0", tex="concrete_pavement"):
    """UV x = -1..1 across, UV y = metres along. Values 'Wear' 0..1 and 'Pave' (metres paved so far) are set every frame"""
    m, nt, N, L, b = K._new(name); tc = N.new("ShaderNodeTexCoord"); sx = N.new("ShaderNodeSeparateXYZ"); L(tc.outputs["UV"], sx.inputs[0]); M_ = lambda op, a, c=None, cl=False: K._math(nt, op, a, c, cl)
    geo = N.new("ShaderNodeNewGeometry"); nz = N.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 2.4; nz.inputs["Detail"].default_value = 5; L(geo.outputs["Position"], nz.inputs["Vector"])
    w = N.new("ShaderNodeValue"); w.name = "Wear"; w.outputs[0].default_value = 0; p = N.new("ShaderNodeValue"); p.name = "Pave"; p.outputs[0].default_value = -1
    mid = M_("SUBTRACT", 1.0, M_("ABSOLUTE", sx.outputs[0])); lvl = M_("ADD", M_("MULTIPLY", mid, .75), M_("MULTIPLY", M_("SUBTRACT", nz.outputs[0], .5), 1.1))      # worn in the middle first, ragged edge
    a = M_("MULTIPLY", M_("ADD", M_("SUBTRACT", lvl, .95), M_("MULTIPLY", w.outputs[0], 1.35)), 4.0, True); a = M_("MULTIPLY", a, M_("MULTIPLY", w.outputs[0], 4.0, True))
    done = M_("MULTIPLY", M_("SUBTRACT", p.outputs[0], sx.outputs[1]), 6.0, True); core = M_("LESS_THAN", M_("ABSOLUTE", sx.outputs[0]), .86); pv = M_("MULTIPLY", done, core); al = M_("MAXIMUM", a, pv)
    def tx(t, size, col, con):
        im = bpy.data.images.load(S.os.path.join(S.A, t, "Diffuse.jpg"), check_existing=True); mean = K._mean(im); mp = N.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1 / size,) * 3; L(geo.outputs["Position"], mp.inputs[0]); t_ = N.new("ShaderNodeTexImage"); t_.image = im; L(mp.outputs[0], t_.inputs[0]); bw = N.new("ShaderNodeRGBToBW"); L(t_.outputs[0], bw.inputs[0])
        sc = N.new("ShaderNodeVectorMath"); sc.operation = "SCALE"; sc.inputs[0].default_value = lin(col)[:3]; L(M_("ADD", M_("MULTIPLY", M_("DIVIDE", bw.outputs[0], mean), con), 1 - con), sc.inputs["Scale"]); return sc.outputs[0]
    joint = M_("LESS_THAN", M_("FRACT", M_("DIVIDE", sx.outputs[1], .62)), .045); edge = M_("GREATER_THAN", M_("ABSOLUTE", sx.outputs[0]), .80); dark = M_("SUBTRACT", 1.0, M_("MULTIPLY", M_("MAXIMUM", joint, M_("MULTIPLY", edge, .7)), .42)); ps = N.new("ShaderNodeVectorMath"); ps.operation = "SCALE"; L(tx(tex, 2.2, pave, .8), ps.inputs[0]); L(dark, ps.inputs["Scale"])
    mx = N.new("ShaderNodeMix"); mx.data_type = "RGBA"; L(pv, mx.inputs[0]); L(tx("dirt_floor", 2.6, dirt, .9), mx.inputs[6]); L(ps.outputs[0], mx.inputs[7]); L(mx.outputs[2], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = .95; b.inputs["Specular IOR Level"].default_value = .15
    K.add_haze(m); out = next(n for n in N if n.type == "OUTPUT_MATERIAL"); src = out.inputs["Surface"].links[0].from_socket; tr = N.new("ShaderNodeBsdfTransparent"); ms = N.new("ShaderNodeMixShader"); L(al, ms.inputs[0]); L(tr.outputs[0], ms.inputs[1]); L(src, ms.inputs[2]); L(ms.outputs[0], out.inputs["Surface"]); return m


def ribbon(b, pts, w, z, m, step=.5):
    """flat strip along a smooth line through pts; UV (-1..1, metres). Returns its length and the centre line"""
    P = [V(p[0], p[1], 0) for p in pts]; line = []
    if len(P) == 2: n = max(2, int((P[1] - P[0]).length / step)); line = [P[0].lerp(P[1], i / n) for i in range(n + 1)]
    else:
        Q = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]
        for i in range(1, len(Q) - 2):
            a, p, q, c = Q[i - 1:i + 3]; n = max(2, int((q - p).length / step))
            for j in range(n): t = j / n; line.append(.5 * ((2 * p) + (q - a) * t + (2 * a - 5 * p + 4 * q - c) * t * t + (3 * p - a - 3 * q + c) * t ** 3))
        line.append(P[-1])
    s = 0.0; row = []
    for i, p in enumerate(line):
        d = (line[min(i + 1, len(line) - 1)] - line[max(i - 1, 0)]).normalized(); n = V(-d.y, d.x, 0) * w / 2; s += (p - line[i - 1]).length if i else 0; row.append((p + n + V(0, 0, z), p - n + V(0, 0, z), s))
    for (l0, r0, s0), (l1, r1, s1) in zip(row, row[1:]): b.face([r0, r1, l1, l0], m, uv=[(1, s0), (1, s1), (-1, s1), (-1, s0)])
    return s, line


def tufts(name, pts, seed=1, h=(.06, .17), col="#6f9a3e"):
    """little grass clumps at pts: five blades each"""
    if not pts: return None
    r = random.Random(seed); b = MB(name); m = K.flat("tuft", None, rough=.9, spec=.1); seasonize(m, "G"); c0 = hx(col)
    for x, y in pts:
        for _ in range(5):
            a = r.random() * 6.28; t = r.random() * 6.28; H = r.uniform(*h); px, py = x + math.cos(t) * .07, y + math.sin(t) * .07; d = V(math.cos(a) * .018, math.sin(a) * .018, 0); k = r.uniform(.8, 1.3)
            b.face([V(px, py, 0) - d, V(px, py, 0) + d, V(px + r.uniform(-.06, .06), py + r.uniform(-.06, .06), H)], m, uv=[(0, 0)] * 3, col=tuple(min(1, v * k) for v in c0))
    return b.build()


# ------------------------------------------------------------------ things
def _rot(d): return math.radians(d.get("turn", 0))
def th_house(b, M, d, R, rng):
    """at = middle of the front wall; face n/s/e/w = the side the front looks to; size [width, depth]"""
    w, dp = d.get("size", [10, 9]); fl = d.get("floors", 2); f = d.get("face", "s"); x, y = d["at"][:2]; wk, wc, tc = T.PAL[d.get("look", 0) % len(T.PAL)]; wall = M[wk]; wc = hx(d.get("color", wc)); tc = hx(d.get("trim", tc)); gh, fh = d.get("ground_h", 4.0), 3.3; top = gh + fl * fh
    u = {"s": V(1, 0, 0), "n": V(-1, 0, 0), "e": V(0, 1, 0), "w": V(0, -1, 0)}[f]; n = u.cross(V(0, 0, 1)); o = V(x, y, 0) - u * (w / 2); A, B, C_, D = o, o + u * w, o + u * w - n * dp, o - n * dp
    T.facade(b, M, A, u, w, fl, gh, fh, wall, wc, tc, rng, lod=0, shop=(d.get("look", 0) if d.get("shop", True) else None), sign="" if d.get("sign_img") else None, bay=d.get("bay", 3.0))
    T.facade(b, M, B, -n, dp, fl, gh, fh, wall, wc, tc, rng, lod=1); T.facade(b, M, D, n, dp, fl, gh, fh, wall, wc, tc, rng, lod=1); b.face([C_, D, D + V(0, 0, top), C_ + V(0, 0, top)], wall, uv=[(0, 0), (w, 0), (w, top), (0, top)], col=wc)
    if d.get("roof", "flat") == "gable":
        rh = d.get("roof_h", 2.6); rc = hx(d.get("roof_color", "#a8452e")); e = .45; z = V(0, 0, top); a0, b0, c0, d0 = A + n * e - u * e + z, B + n * e + u * e + z, C_ - n * e + u * e + z, D - n * e - u * e + z; r0 = (a0 + d0) / 2 + V(0, 0, rh); r1 = (b0 + c0) / 2 + V(0, 0, rh)
        for q in ([a0, b0, r1, r0], [c0, d0, r0, r1]): b.face(q, M["wood"], col=rc); b.face(q[::-1], M["wood"], col=tuple(v * .5 for v in rc))
        b.face([B + z, C_ + z, (B + C_) / 2 + z + V(0, 0, rh - .1)], wall, col=wc); b.face([D + z, A + z, (A + D) / 2 + z + V(0, 0, rh - .1)], wall, col=wc)
    else:
        c = (A + C_) / 2; sx, sy = (w, dp) if f in "ns" else (dp, w); b.box((c.x, c.y, top + .05), (sx, sy, .1), M["roofw"], col=hx("#cfcabf"))
        for (ox, oy, qx, qy) in ((0, sy / 2 - .14, sx, .28), (0, -sy / 2 + .14, sx, .28), (sx / 2 - .14, 0, .28, sy), (-sx / 2 + .14, 0, .28, sy)): b.box((c.x + ox, c.y + oy, top + .4), (qx, qy, .75), wall, col=wc); b.box((c.x + ox, c.y + oy, top + .83), (qx + .12, qy + .12, .12), M["trim"], col=tc)
        b.box((c.x + sx * .2, c.y + sy * .15, top + .6), (1.5, 1.1, 1.0), M["trim"], col=hx("#aeb6bd"))
    if d.get("sign_img"): h = min(1.5, w * .13); ww = h * 5.12; p = V(x, y, gh + .12) + n * .34; q = p - n * .07; b.box((q.x, q.y, q.z), (ww + .3, .1, h + .3) if f in "ns" else (.1, ww + .3, h + .3), M["dark"]); b.face([p - u * ww / 2 - V(0, 0, h / 2), p + u * ww / 2 - V(0, 0, h / 2), p + u * ww / 2 + V(0, 0, h / 2), p - u * ww / 2 + V(0, 0, h / 2)], T.simg(d["sign_img"], night_emit=.7), uv=[(0, 0), (1, 0), (1, 1), (0, 1)])
def th_tower(b, M, d, R, rng): T.tower(b, M, d["at"][0], d["at"][1], d.get("w", 16), d.get("h", 50), d.get("look", 0), rng)
def th_tree(b, M, d, R, rng): c = T.tree(d["at"][0], d["at"][1], d.get("h", 5.2), d.get("look", rng.randint(0, 5)), z=d["at"][2] if len(d["at"]) > 2 else 0, s=d.get("s", 1.0)); R["canopies"].append(c)
def th_lamp(b, M, d, R, rng): R["lamps"].append(T.lamp_post(b, M, d["at"][0], d["at"][1], d.get("arm", 1)))
def th_bench(b, M, d, R, rng): T.bench(b, M, d["at"][0], d["at"][1], _rot(d))
def th_hydrant(b, M, d, R, rng): T.hydrant(b, M, d["at"][0], d["at"][1], 0)
def th_cone(b, M, d, R, rng): T.cone(b, M, *d["at"][:2])
def th_mailbox(b, M, d, R, rng): T.mailbox(b, M, *d["at"][:2])
def th_post(b, M, d, R, rng): w = d.get("w", 1.5); T.post_sign(b, M, d["at"][0], d["at"][1], d["sign_img"], w, w * .6, z=d.get("z", 1.7), rz=_rot(d), z0=0)
def th_billboard(b, M, d, R, rng): w = d.get("w", 10); T.billboard(b, M, d["at"][0], d["at"][1], d["sign_img"], w, w * .443, d.get("z", 3.0), _rot(d))
def th_road(b, M, d, R, rng):
    w = d.get("w", 8); L, ln = ribbon(b, d["pts"], w, .006, ground_mat("road_" + d.get("ground", "asphalt"), d.get("ground", "asphalt")))
    if d.get("ground", "asphalt") == "asphalt" and d.get("line", True):
        for i in range(0, len(ln) - 4, 12): ribbon(b, [ln[i], ln[min(i + 5, len(ln) - 1)]], .14, .012, M["line"])
def th_area(b, M, d, R, rng): x0, y0, x1, y1 = d["box"]; T.quad(b, x0, y0, x1, y1, d.get("z", .004), ground_mat("area_" + d.get("ground", "paving"), d.get("ground", "paving")))
def th_fence(b, M, d, R, rng):
    P = [V(*p[:2], 0) for p in d["pts"]]; c = hx(d.get("color", "#f2ead6")); h = d.get("h", 1.0)
    for p, q in zip(P, P[1:]):
        n = max(1, int((q - p).length / .16)); u = (q - p).normalized(); a = math.atan2(u.y, u.x)
        for i in range(n): x = p.lerp(q, (i + .5) / n); b.box((x.x, x.y, h / 2), (.10, .03, h * (1 if i % 10 else 1.12)), M["wood"], col=c, rz=a)
        for z in (.3, .75): m = (p + q) / 2; b.box((m.x, m.y, h * z), ((q - p).length, .05, .09), M["wood"], col=c, rz=a)
def th_fountain(b, M, d, R, rng):
    x, y = d["at"][:2]; r = d.get("r", 2.2); c = hx("#d8cfba"); W = K.flat("pondw", "#5aa8c8", rough=.06, spec=.8); b.lathe((x, y, 0), [(r, 0), (r, .5), (r * .88, .55), (r * .85, .35), (0, .35)], M["stone"], n=40, col=c); b.lathe((x, y, .42), [(r * .86, 0), (0, 0)], W, n=40); b.lathe((x, y, .35), [(.25, 0), (.2, 1.0), (.9, 1.2), (.95, 1.3), (.2, 1.28), (.12, 1.8), (0, 1.85)], M["stone"], n=28, col=c); R["fountains"].append((x, y, r))
def th_statue(b, M, d, R, rng):
    x, y = d["at"][:2]; c = hx("#7aa08c"); m = K.flat("bronze", None, rough=.5, metal=.5); b.box((x, y, .6), (1.3, 1.3, 1.2), M["stone"], col=hx("#d8cfba")); b.cyl((x - .16, y, 1.2), (x - .12, y, 2.2), .11, .12, m, col=c); b.cyl((x + .16, y, 1.2), (x + .12, y, 2.2), .11, .12, m, col=c); b.lathe((x, y, 2.1), [(0, 0), (.3, .05), (.36, .7), (.12, .95), (0, .96)], m, n=18, col=c); b.ball((x, y, 3.3), .26, m, col=c); b.cyl((x + .3, y, 2.85), (x + .85, y, 3.5), .08, .06, m, col=c); b.cyl((x - .3, y, 2.85), (x - .5, y, 2.2), .08, .07, m, col=c)
def th_planter(b, M, d, R, rng):
    x, y = d["at"][:2]; C.rb(b, (x, y, .33), (1.6, .8, .66), M["stone"], .08, col=hx("#d8ccb4"))
    for k in range(16): a = k * 2.4; b.ball((x + .62 * math.cos(a) * (k % 3) / 2, y + .24 * math.sin(a), .73 + .1 * (k % 2)), .17, T.leaf_mat(), col=hx("#5a9438"), n=8); b.ball((x + .6 * math.cos(a * 1.3), y - .15 + .22 * math.sin(a * 1.7), .91 + .05 * (k % 3)), .06, M["paint"], col=hx(["#e8443a", "#f6c945", "#f4f0e6"][k % 3]), n=6)
def th_flag(b, M, d, R, rng):
    x, y = d["at"][:2]; h = d.get("h", 8.0); b.cyl((x, y, 0), (x, y, h), .08, .05, M["chrome"], n=10); b.ball((x, y, h + .1), .12, M["paint"], col=hx("#d8a83a"), n=10); f = MB("flag"); f.grid([[V(0, 0, 0) for i in range(15)] for j in range(9)], M["awn"], col=hx(d.get("color", "#e0432a"))); o = f.build(); o.location = (x, y, h - 1.6); R["flags"].append(o); so = o.modifiers.new("s", "SOLIDIFY"); so.thickness = .01
def th_bunting(b, M, d, R, rng): z = d.get("z", 4.0); p, q = d["pts"][0], d["pts"][1]; T.bunting(b, M, V(p[0], p[1], z), V(q[0], q[1], z), d.get("look", 0))
def th_stall(b, M, d, R, rng):
    x, y = d["at"][:2]; RR = Matrix.Rotation(_rot(d), 3, "Z"); P = lambda a, c, z: V(x, y, 0) + RR @ V(a, c, z); c1 = hx(d.get("color", "#c8372c"))
    b.box(P(0, 0, .5), (2.6, .9, 1.0), M["wood"], col=hx("#a8683a"), R=RR); b.box(P(0, 0, 1.03), (2.8, 1.1, .07), M["wood"], col=hx("#c88a50"), R=RR)
    for sx in (-1, 1):
        for sy in (-1, 1): b.cyl(P(sx * 1.25, sy * .45, 0), P(sx * 1.25, sy * .45, 2.4 - .25 * (sy < 0)), .04, .04, M["wood"], n=8, col=hx("#8a5a34"))
    for s in range(10): a0, a1 = -1.5 + s * .3, -1.2 + s * .3; q = [P(a0, -.95, 2.0), P(a1, -.95, 2.0), P(a1, .55, 2.5), P(a0, .55, 2.5)]; c = c1 if s % 2 else hx("#f4ead2"); b.face(q, M["awn"], col=c); b.face(q[::-1], M["awn"], col=c); b.face([P(a0, -.96, 1.75), P(a1, -.96, 1.75), P(a1, -.95, 2.0), P(a0, -.95, 2.0)], M["awn"], col=c)
    for k in range(12): b.ball(P(-1.1 + (k % 6) * .44, -.25 + .3 * (k // 6), 1.15), .11, M["paint"], col=hx(["#e8443a", "#f0a030", "#6aa84a"][k % 3]), n=8)
def th_crate(b, M, d, R, rng): s = d.get("s", .7); z = d["at"][2] if len(d["at"]) > 2 else 0; b.box((d["at"][0], d["at"][1], z + s / 2), (s, s, s), M["wood"], col=hx(d.get("color", "#b8824c")), rz=_rot(d))
def th_box(b, M, d, R, rng): w, dp, h = d.get("size", [1, 1, 1]); z = d["at"][2] if len(d["at"]) > 2 else 0; C.rb(b, (d["at"][0], d["at"][1], z + h / 2), (w, dp, h), M["paint"], min(w, dp, h) * .08, col=hx(d.get("color", "#c8402e")), R=Matrix.Rotation(_rot(d), 3, "Z"))
def th_stones(b, M, d, R, rng):
    x, y = d["at"][:2]; r = random.Random(4)
    for lv, n in ((0, 5), (1, 4), (2, 3), (3, 2)):
        for i in range(n): b.box((x + (i - (n - 1) / 2) * .46, y + r.uniform(-.06, .06), .09 + lv * .17), (.43, .62, .155), M["stone"], col=hx(r.choice(["#d8cbb0", "#c8bda8", "#b8b0a0"])), rz=r.uniform(-.08, .08))
def th_hill(b, M, d, R, rng): r = d.get("r", 60); m = K.flat("hill", "#6f9a52", rough=1.0); seasonize(m, "G"); b.ball((d["at"][0], d["at"][1], -2), r, m, n=26, sz=(1, 1, d.get("h", 18) / r))
def th_rock(b, M, d, R, rng): s = d.get("s", .6); b.ball((d["at"][0], d["at"][1], s * .25), s, M["stone"], col=hx(d.get("color", "#a8a498")), n=8, sz=(1, .8, .65))
KIND = {k[3:]: v for k, v in list(globals().items()) if k.startswith("th_")}; KIND.update(HB.KIND)
SOLO = {"trail"}                     # kinds that are always their own object


def expand(things, seed=3):
    """row: {n, step}, scatter: {n, box, avoid} -> single things"""
    out = []; rng = random.Random(seed)
    for d in things:
        if "row" in d:
            for i in range(d["row"]["n"]): e = {k: v for k, v in d.items() if k not in ("row", "id")}; e["at"] = [d["at"][0] + d["row"]["step"][0] * i, d["at"][1] + d["row"]["step"][1] * i] + list(d["at"][2:]); out.append(e)
        elif "scatter" in d:
            s = d["scatter"]; x0, y0, x1, y1 = s["box"]; got = []; tries = 0; gap = s.get("gap", 2.5)
            while len(got) < s["n"] and tries < s["n"] * 60:
                tries += 1; p = (rng.uniform(x0, x1), rng.uniform(y0, y1))
                if any((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 < gap * gap for q in got) or any(a[0] < p[0] < a[2] and a[1] < p[1] < a[3] for a in s.get("avoid", [])): continue
                got.append(p); e = {k: v for k, v in d.items() if k not in ("scatter", "id")}; e["at"] = list(p); e.setdefault("s", rng.uniform(.85, 1.25)) if d["kind"] == "tree" else None; out.append(e)
        else: out.append(d)
    return out


class World:
    def __init__(self, spec):
        self.spec = spec; self.solo = {}; self.trails = {}; self.t0 = 0; rng = random.Random(spec.get("seed", 12))
        if spec.get("base", "open") == "town": R = T.build(); self.z0 = .0
        elif spec["base"] == "harbor": R = dict(M=T.mats(), canopies=[], lamps=[], lights=[]); seasonize(T.leaf_mat(), "L"); HB.base(spec, R["M"], R, rng)
        else: R = self.open(spec, rng)
        for k, v in (("canopies", []), ("lamps", []), ("lights", []), ("flags", []), ("bulbs", []), ("fountains", [])): R.setdefault(k, v)
        self.R = R; M = R["M"]; b = MB("set"); self.where = {}; self.casa = {}
        for d in expand(spec.get("things", []), spec.get("seed", 12)):
            i = d.get("id")
            if i: self.where[i] = self.centre(d)
            if d["kind"] == "trail": self.trail(d); continue
            if d["kind"] == "casa":
                s = MB(i or "casa%d" % len(self.casa)); HB.th_casa(s, M, d, R, rng); o = s.build(); o.location = (*d["at"][:2], 0); o["front"] = -99.0; o["new"] = (1.0, 0.0, 0.3); o["wet"] = 0.0; o["gone"] = 0.0; o["clear"] = 0.0; self.casa[o.name] = (o, d); HB.ink(o.name, .8 if not d.get("lod") else .6); continue
            if any(k in d for k in ("f", "show", "hide", "moves")): s = MB(i or d["kind"]); x, y = (d.get("at") or [0, 0])[:2]; KIND[d["kind"]](s, M, d, R, rng); self.solo[i or "solo%d" % len(self.solo)] = (s.build(), d)
            else: KIND[d["kind"]](b, M, d, R, rng)
        if b.v: b.build(); HB.ink("set", .8)
        # grass clumps near the middle, none on roads / paths / floors
        if spec.get("base", "open") == "open" and spec.get("ground", "grass") == "grass" and spec.get("tufts", 5200):
            cx, cy = spec.get("centre", [0, 0]); rr = spec.get("tuft_r", 26); no = self.blocked(spec); pts = []
            for _ in range(spec.get("tufts", 5200)):
                a = rng.random() * 6.283; r = rr * math.sqrt(rng.random()); p = (cx + math.cos(a) * r, cy + math.sin(a) * r)
                if not no(p): pts.append(p)
            tufts("tufts", pts)
        if not R["lamps"]: R["lamps"] = [V(0, 0, -50)]
        bpy.context.view_layer.update()
    def blocked(self, spec):
        B = []; L_ = []
        for d in expand(spec.get("things", []), spec.get("seed", 12)):
            k = d["kind"]
            if k == "area": B.append(d["box"])
            elif k == "house": w, dp = d.get("size", [10, 9]); x, y = d["at"][:2]; f = d.get("face", "s"); B.append({"s": [x - w / 2, y, x + w / 2, y + dp], "n": [x - w / 2, y - dp, x + w / 2, y], "e": [x - dp, y - w / 2, x, y + w / 2], "w": [x, y - w / 2, x + dp, y + w / 2]}[f])
            elif k in ("road", "trail"): L_ += [(Vector(p[:2]), Vector(q[:2]), d.get("w", 8 if k == "road" else 1.6) / 2) for p, q in zip(d["pts"], d["pts"][1:])]
            elif k == "fountain": x, y = d["at"][:2]; r = d.get("r", 2.2); B.append([x - r, y - r, x + r, y + r])
        def no(p):
            if any(x0 < p[0] < x1 and y0 < p[1] < y1 for x0, y0, x1, y1 in B): return True
            for a, c, w in L_:
                q = Vector(p); u = c - a; t = max(0, min(1, (q - a).dot(u) / max(1e-6, u.dot(u))))
                if (a + u * t - q).length < w: return True
            return False
        return no
    def centre(self, d):
        """where the camera looks when the story says 'see: <thing>' -> (point, height to show)"""
        if d["kind"] == "casa": w, dp, h = d.get("size", [6.2, 8, 5.6]); return V(*d["at"][:2], h * .45), h * 1.3, 0
        if d["kind"] == "house": w, dp = d.get("size", [10, 9]); n = {"s": V(0, -1, 0), "n": V(0, 1, 0), "e": V(1, 0, 0), "w": V(-1, 0, 0)}[d.get("face", "s")]; h = d.get("ground_h", 4.0) + d.get("floors", 2) * 3.3; return V(*d["at"][:2], h * .42) + n * .2, max(h * 1.15, w * 1.9), math.degrees(math.atan2(n.x, -n.y))
        if "pts" in d: p = [V(*q[:2], 0) for q in d["pts"]]; c = sum(p, V(0, 0, 0)) / len(p); return c + V(0, 0, .3), max((q - c).length for q in p) * 2.4, 0
        if "box" in d: x0, y0, x1, y1 = d["box"]; return V((x0 + x1) / 2, (y0 + y1) / 2, .5), max(x1 - x0, y1 - y0) * 1.4, 0
        h = {"tree": 6, "tower": d.get("h", 50), "billboard": 9, "fountain": 4.5, "statue": 4.4, "flag": 9, "lamp": 6}.get(d["kind"], 2.4); z = d["at"][2] if len(d["at"]) > 2 else 0; return V(d["at"][0], d["at"][1], z + h * .42), h * 1.15, d.get("turn", 0)
    def trail(self, d):
        nm = d.get("id") or "trail%d" % len(self.trails); m = trail_mat("trail_" + nm, pave=d.get("color", "#d8cbb0")); b = MB(nm); L, ln = ribbon(b, d["pts"], d.get("w", 1.6), .012 + .0012 * len(self.trails), m); o = b.build(); o.visible_shadow = False; r = random.Random(len(self.trails) + 9); w = d.get("w", 1.6); pts = []
        for p, q in zip(ln, ln[1:]):
            for _ in range(int(w * 5)): t = p.lerp(q, r.random()); n = (q - p).normalized(); s = r.uniform(-w / 2, w / 2); pts.append((t.x - n.y * s, t.y + n.x * s))
        self.trails[nm] = (d, m, L, tufts(nm + "_tufts", pts, 5))
    def open(self, spec, rng):
        M = T.mats(); R = dict(M=M, canopies=[], lamps=[], lights=[]); g = MB("ground"); k = spec.get("ground", "grass"); m = ground_mat("ground_" + k, k)
        if k == "grass": seasonize(m, "G")
        seasonize(T.leaf_mat(), "L"); T.quad(g, -420, -420, 420, 420, 0, m); g.build(); h = MB("hills"); hm = K.flat("hill", {"sand": "#d0a860", "snow": "#dfe8f4"}.get(k, "#6f9a52"), rough=1.0)
        if k == "grass": seasonize(hm, "G")
        for i in range(spec.get("hills", 9)):
            a = 2 * math.pi * i / max(1, spec.get("hills", 9)) + rng.uniform(-.2, .2); r = rng.uniform(190, 260); s = rng.uniform(70, 120); h.ball((math.cos(a) * r, math.sin(a) * r, -3), s, hm, n=26, sz=(1, 1, rng.uniform(20, 42) / s))
        if h.v: h.build()
        if spec.get("skyline"):
            b = MB("towers")
            for i in range(spec["skyline"] if isinstance(spec["skyline"], int) and spec["skyline"] > 1 else 14): T.tower(b, M, -130 + i * 20 + rng.uniform(-5, 5), rng.uniform(120, 175), rng.uniform(15, 22), rng.uniform(30, 85), i, rng)
            b.build()
        return R
    # -------------------------------------------------------------- every frame
    def frame(self, f, wind=1.0):
        T.wind(self.R, f, wind)
        for nm, (o, d) in self.solo.items():
            s = pop(f, d.get("show"), d.get("hide")); o.hide_render = s <= .001; x, y, z = piv = V(*(list(d.get("at", [0, 0])) + [0, 0, 0])[:3]); p = V(0, 0, 0); r = 0.0
            for q in d.get("moves", []):
                if f >= q["f"]: t = ease((f - q["f"]) / max(1, q.get("over", 1.0) * 24)); to = q.get("to"); tgt = (V(*(list(to) + [0])[:3]) - piv) if to else p; p = p.lerp(tgt, t) + V(0, 0, q.get("jump", 0) * 4 * t * (1 - t)); r += math.radians(q.get("turn", 0)) * t
            Rz = Matrix.Rotation(r, 4, "Z"); o.matrix_world = Matrix.Translation(piv + p) @ Rz @ Matrix.Scale(max(.001, s), 4) @ Matrix.Translation(-piv)
        for nm, (d, m, L, tf) in self.trails.items():
            w = ramp(f, d["wear"]) if "wear" in d else (0.0 if "pave" in d else 1.0); p = ramp(f, d["pave"]) if "pave" in d else 0.0; N = m.node_tree.nodes; N["Wear"].outputs[0].default_value = w; N["Pave"].outputs[0].default_value = p * (L + .4) - .2
            if tf: g = max(0.0, 1 - max(w * 1.15, p)); tf.hide_render = g < .03; tf.scale = (1, 1, max(.01, g))


def ease(t): t = max(0.0, min(1.0, t)); return t * t * (3 - 2 * t)
def ramp(f, d): return ease((f - d["f"]) / max(1.0, d["f1"] - d["f"]))
def pop(f, show, hide):
    """grow in with a small overshoot over 7 frames, shrink away over 4"""
    s = 1.0
    if show is not None: t = (f - show) / 7.0; s = 0.0 if t <= 0 else 1.0 if t >= 1 else 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2
    if hide is not None and f >= hide: s *= max(0.0, 1 - (f - hide) / 4.0)
    return s
