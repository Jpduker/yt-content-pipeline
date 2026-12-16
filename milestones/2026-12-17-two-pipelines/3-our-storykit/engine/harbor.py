"""The harbour kit: a stone quay, living water, painted island houses, jetties, striped poles and rowing boats.
World base 'harbor': the quay runs along x, its edge is y = 0, land is +y, the water (z = -1) is -y.
A 'casa' is one house as its own object. Object properties steer it every frame (no new materials needed):
  front 0..1 how much of its wall has the new paint (from the left), new = that colour, gone 0..1 = melted into the fog, clear 0..1 = the fog spares it"""
import bpy, math, random
from mathutils import Vector, Matrix
import meshkit as K, city as T
from meshkit import MB, V, lin
hx = T.hx; WATER = -1.0
mixh = lambda a, b, t: tuple(x + (y - x) * t for x, y in zip(hx(a) if isinstance(a, str) else a, hx(b) if isinstance(b, str) else b))


def paint_wall():
    """plaster; left of the paint front it wears the new colour. The edge is ragged like a roller's, and fresh paint shines"""
    m = K._M.get("casa_wall")
    if m: return m
    m = K.tint_mat("casa_wall", "white_plaster_rough_01", 2.4, contrast=.45, nrm=.5, mottle=.10, haze=False); nt = m.node_tree; N = nt.nodes; L = nt.links.new; b = N["Principled BSDF"]
    at = next(n for n in N if n.type == "ATTRIBUTE" and n.attribute_name == "col"); out = at.outputs["Color"]; to = [l.to_socket for l in out.links]
    def prop(n): a = N.new("ShaderNodeAttribute"); a.attribute_type = "OBJECT"; a.attribute_name = n; return a
    tc = N.new("ShaderNodeTexCoord"); sx = N.new("ShaderNodeSeparateXYZ"); L(tc.outputs["Object"], sx.inputs[0]); nz = N.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 3.2; nz.inputs["Detail"].default_value = 3; L(tc.outputs["Object"], nz.inputs["Vector"])
    edge = K._math(nt, "ADD", K._math(nt, "MULTIPLY", prop("front").outputs["Fac"], 1.0), K._math(nt, "MULTIPLY", K._math(nt, "SUBTRACT", nz.outputs[0], .5), .5)); done = K._math(nt, "LESS_THAN", sx.outputs[0], edge)
    mx = N.new("ShaderNodeMix"); mx.data_type = "RGBA"; L(done, mx.inputs[0]); L(out, mx.inputs[6]); L(prop("new").outputs["Color"], mx.inputs[7])
    for s in to: L(mx.outputs[2], s)
    wet = K._math(nt, "MULTIPLY", done, prop("wet").outputs["Fac"]); L(K._math(nt, "SUBTRACT", .85, K._math(nt, "MULTIPLY", wet, .5)), b.inputs["Roughness"]); K.add_haze(m); return m


def sea_mat():
    """deep colour under you, sky colour far out, small moving waves and short hand-drawn strokes of light"""
    if "sea" in K._M: return K._M["sea"]
    m, nt, N, L, b = K._new("sea"); M_ = lambda op, a, c=None, cl=False: K._math(nt, op, a, c, cl); geo = N.new("ShaderNodeNewGeometry"); tv = N.new("ShaderNodeGroup"); tv.node_tree = K._val_group("SeaTime", 0.0); tm = tv.outputs[0]
    def noise(scale, sp, stretch, det=2.0):
        mp = N.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = stretch; L(geo.outputs["Position"], mp.inputs[0]); n = N.new("ShaderNodeTexNoise"); n.noise_dimensions = "4D"; n.inputs["Scale"].default_value = scale; n.inputs["Detail"].default_value = det; L(mp.outputs[0], n.inputs["Vector"]); L(M_("MULTIPLY", tm, sp), n.inputs["W"]); return n.outputs[0]
    big = noise(.22, .25, (1, 2.2, 1)); small = noise(1.5, .6, (1, 2.4, 1), 3)
    deep = N.new("ShaderNodeGroup"); deep.node_tree = K._col_group("SeaDeep", lin("#1c6f8c")); lit = N.new("ShaderNodeGroup"); lit.node_tree = K._col_group("SeaLit", lin("#63c3c9"))
    lw = N.new("ShaderNodeLayerWeight"); lw.inputs["Blend"].default_value = .35; f = M_("ADD", M_("MULTIPLY", lw.outputs["Facing"], .75), M_("MULTIPLY", M_("SUBTRACT", big, .5), .9), True)
    mx = N.new("ShaderNodeMix"); mx.data_type = "RGBA"; L(f, mx.inputs[0]); L(deep.outputs[0], mx.inputs[6]); L(lit.outputs[0], mx.inputs[7])
    band = M_("LESS_THAN", M_("ABSOLUTE", M_("SUBTRACT", noise(1.15, .5, (.55, 2.6, 1), 1), .5)), .012); gate = M_("GREATER_THAN", noise(.55, .35, (1, 1.6, 1), 1), .56); st = M_("MULTIPLY", band, gate)
    cd = N.new("ShaderNodeCameraData"); near = N.new("ShaderNodeMapRange"); near.inputs[1].default_value = 60; near.inputs[2].default_value = 18; L(cd.outputs["View Distance"], near.inputs[0]); st = M_("MULTIPLY", M_("MULTIPLY", st, near.outputs[0]), .75)
    m2 = N.new("ShaderNodeMix"); m2.data_type = "RGBA"; L(st, m2.inputs[0]); L(mx.outputs[2], m2.inputs[6]); m2.inputs[7].default_value = lin("#f4fbff"); L(m2.outputs[2], b.inputs["Base Color"]); L(m2.outputs[2], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = .22
    bp = N.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = .35; bp.inputs["Distance"].default_value = .12; L(M_("ADD", big, M_("MULTIPLY", small, .5)), bp.inputs["Height"]); L(bp.outputs[0], b.inputs["Normal"]); b.inputs["Roughness"].default_value = .16; b.inputs["Specular IOR Level"].default_value = .5
    K.add_haze(m); K._M["sea"] = m; return m


def base(spec, M, R, rng):
    """quay, wall, sea, and far low islands that close the horizon"""
    x0, x1 = spec.get("quay", [-60, 60]); land = spec.get("land", 60); g = MB("ground"); ck = K.tint_mat("quay_cobble", "cobblestone_01", 2.4, fixed="#b9ad9b", contrast=.95, world=True, rough=.9, mottle=.2, nrm=.9); T.quad(g, x0, .5, x1, land, 0, ck); g.build()
    b = MB("quay"); st = M["stone"]; x = x0
    while x < x1:      # edge blocks, no two alike
        w = rng.uniform(1.1, 1.9); c = mixh("#d9cfbd", "#b8ad9c", rng.random()); b.box((x + w / 2, .24, -.09 + rng.uniform(-.008, .008)), (w - .03, .58, .22), st, col=c); x += w
    for j, (z0, z1) in enumerate(((-1.5, -.98), (-.98, -.58), (-.58, -.2))):
        x = x0 + j * .5
        while x < x1: w = rng.uniform(.8, 1.5); c = mixh(mixh("#a99c88", "#8f8474", rng.random()), "#4f6a50", .6 if j == 0 else 0); b.box((x + w / 2, .2 + rng.uniform(-.015, .015), (z0 + z1) / 2), (w - .035, .42, z1 - z0 - .03), st, col=c); x += w
    for x in (-27, -20.5, -13.5, -6.1, 1.2, 8.4, 14.6, 21.2, 27.5): bollard(b, M, x, .42)
    b.build(); ink("quay", .7)
    s = MB("sea"); T.quad(s, -420, -420, 420, .1, WATER, sea_mat()); s.build()
    h = MB("islets"); im = K.flat("islet", "#5f7f6a", rough=1)
    for i in range(7): h.ball((-190 + i * 62 + rng.uniform(-15, 15), -300 + rng.uniform(-30, 30), WATER - .5), 34, im, n=18, sz=(1, .3, rng.uniform(.06, .12)))
    h.build()


INK = []
def ink(name, w=1.0): INK.append((name, w))      # film.py hangs a drawn outline on these objects


def bollard(b, M, x, y): c = hx("#2f3742"); b.lathe((x, y, 0), [(.17, 0), (.15, .08), (.11, .14), (.11, .36), (.19, .42), (.19, .5), (.14, .55), (0, .56)], M["paint"], n=14, col=c)


# ------------------------------------------------------------------ one painted house
def th_casa(b, M, d, R, rng):
    r = random.Random(d.get("seed", int(d["at"][0] * 10) + 77)); w, dp, h = d.get("size", [6.2, 8, 5.6]); x0 = -w / 2; wall = paint_wall(); wc = hx(d.get("color", "#9aa0a6")); z2 = h * .52; lod = d.get("lod", 0); white = hx("#f4ecdc"); stone = hx("#ddd2be")
    sh = hx(d.get("shutter") or r.choice(["#2f6f5e", "#7a3b2a", "#2d5a86", "#8a6a2c", "#4a6a3a", "#6a3a5a"])); P = lambda a, z, o=0.0: V(x0 + a, -o, z)      # the front is y = 0, outside is -y
    # openings: left, right, bottom, top, kind
    dw = 1.05; dx = w * (.5 if d.get("sign_img") else r.choice([.28, .5, .72])); op = [(dx - dw / 2, dx + dw / 2, 0, 2.15, "door")]
    for cx in ([w * .2, w * .8] if abs(dx - w * .5) < .1 else [w * .72] if dx < w * .5 else [w * .28]): k = .62 if d.get("sign_img") else .48; op.append((cx - k, cx + k, .95, 2.15, "win"))
    for cx in ((w * .22, w * .78) if w < 6.5 else (w * .2, w * .78)): op.append((cx - .48, cx + .48, z2 + .55, z2 + 1.95, "win2"))
    xs = sorted({0, w, *[v for o in op for v in o[:2]]}); zs = sorted({0, h, *[v for o in op for v in o[2:4]]})
    for a0, a1 in zip(xs, xs[1:]):
        for z0, z1 in zip(zs, zs[1:]):
            if any(o[0] < (a0 + a1) / 2 < o[1] and o[2] < (z0 + z1) / 2 < o[3] for o in op): continue
            b.face([P(a0, z0), P(a1, z0), P(a1, z1), P(a0, z1)], wall, uv=[(a0, z0), (a1, z0), (a1, z1), (a0, z1)], col=wc)
    gz = h + w * 0; rise = 1.35
    for s in (0, w):      # side walls with the gable
        q = [V(x0 + s, 0, 0), V(x0 + s, dp, 0), V(x0 + s, dp, h), V(x0 + s, dp / 2, h + rise), V(x0 + s, 0, h)]; q = q if s else q[::-1]; b.face(q, wall, uv=[(p.y, p.z) for p in q], col=tuple(v * .93 for v in wc))
    # trims
    b.box((0, -.05, .24), (w + .02, .14, .48), M["stone"], col=stone); b.box((0, -.09, h - .07), (w + .12, .22, .16), M["trim"], col=white); b.box((0, -.06, z2 + .08), (w + .04, .12, .09), M["trim"], col=white) if r.random() < .6 else None
    D = .16
    for a0, a1, z0, z1, kind in op:
        cx = (a0 + a1) / 2; dk = tuple(v * .72 for v in wc)
        for q in (((a0, z0, 0), (a0, z0, -D), (a0, z1, -D), (a0, z1, 0)), ((a1, z0, -D), (a1, z0, 0), (a1, z1, 0), (a1, z1, -D)), ((a0, z1, -D), (a1, z1, -D), (a1, z1, 0), (a0, z1, 0)), ((a0, z0, 0), (a1, z0, 0), (a1, z0, -D), (a0, z0, -D))): b.face([P(*p) for p in q], M["trim"], col=dk)
        bar = lambda a, z, sa, sz, o, t, c=white, m=M["trim"]: b.box(P(a, z, o), (sa, t, sz), m, col=c)
        if kind == "door":
            c = hx(d.get("door") or r.choice(["#7a4526", "#8a2f28", "#2f5a4a", "#4a3a6a"]))
            for k in range(5): q = a0 + (a1 - a0) * (k + .5) / 5; bar(q, (z0 + z1) / 2, (a1 - a0) / 5 - .015, z1 - z0, -D + .02, .05, tuple(v * (.92 + .16 * r.random()) for v in c), M["wood"])
            b.ball(P(a1 - .16, 1.05, -D + .08), .045, M["chrome"], col=hx("#d8a83a"), n=8); n = 12; ro, ri = (a1 - a0) / 2 + .16, (a1 - a0) / 2
            for k in range(n): t0, t1 = math.pi * k / n, math.pi * (k + 1) / n; q = [P(cx + rr * math.cos(t), z1 + rr * math.sin(t) * .62, .05) for rr, t in ((ri, t1), (ri, t0), (ro, t0), (ro, t1))]; b.face(q, M["stone"], col=stone); b.face([P(cx + ro * math.cos(t), z1 + ro * math.sin(t) * .62, o) for t, o in ((t0, 0), (t1, 0), (t1, .05), (t0, .05))], M["stone"], col=stone); b.face([P(cx, z1, .02), P(cx + ri * math.cos(t0), z1 + ri * math.sin(t0) * .62, .02), P(cx + ri * math.cos(t1), z1 + ri * math.sin(t1) * .62, .02)], M["glass"], uv=[(.5, 0), (.5 + .5 * math.cos(t0), math.sin(t0)), (.5 + .5 * math.cos(t1), math.sin(t1))], col=(r.random(), .5, 0))
            for s in (a0 - .08, a1 + .08): bar(s, z1 / 2, .16, z1, .03, .08, stone, M["stone"])
            b.box(P(cx, .07, .34), (dw + .5, .5, .14), M["stone"], col=stone); continue
        b.face([P(a0, z0, -D), P(a1, z0, -D), P(a1, z1, -D), P(a0, z1, -D)], M["glass"], uv=[(0, 0), (1, 0), (1, 1), (0, 1)], col=(r.random(), r.random(), r.choice([0, 0, .3, .5])))
        for s in (a0 + .03, a1 - .03): bar(s, (z0 + z1) / 2, .07, z1 - z0, -D + .05, .06)
        bar(cx, (z0 + z1) / 2, .05, z1 - z0, -D + .05, .06); bar(cx, (z0 + z1) / 2 + .18, a1 - a0, .05, -D + .05, .06); bar(cx, z0 + .02, a1 - a0, .06, -D + .05, .06)
        for s in (a0 - .05, a1 + .05): bar(s, (z0 + z1) / 2, .1, z1 - z0 + .2, .015, .05)
        bar(cx, z1 + .09, a1 - a0 + .34, .15, .05, .16); bar(cx, z0 - .07, a1 - a0 + .36, .1, .09, .24)
        if lod: continue
        sw = (a1 - a0) / 2 + .05
        for s in (-1, 1):      # open shutters with slats
            q = (a0 - .1 - sw / 2) if s < 0 else (a1 + .1 + sw / 2); bar(q, (z0 + z1) / 2, sw, z1 - z0 + .04, .045, .05, sh, M["paint"])
            for k in range(9): bar(q, z0 + .12 + (z1 - z0 - .2) * k / 8, sw - .13, .05, .08, .03, tuple(v * .78 for v in sh), M["paint"])
        if kind == "win2" or r.random() < .5:      # flower box
            bar(cx, z0 - .02, a1 - a0 + .1, .2, .25, .22, hx("#b5623c"), M["paint"]); f = hx(r.choice(["#e8433c", "#f2b632", "#f6f0f4", "#b85ad0", "#ff7ab0"]))
            for k in range(9): a = a0 + (a1 - a0) * (k + .5) / 9; b.ball(P(a, z0 + .14 + .05 * r.random(), .25 + .08 * r.random()), .1, M["awn"], col=hx(r.choice(["#3f7a2c", "#4f8a30", "#357038"])), n=8); b.ball(P(a + r.uniform(-.03, .03), z0 + .24 + .06 * r.random(), .29 + .06 * r.random()), .058, M["paint"], col=f, n=8)
    if d.get("sign_img"):
        sw_, sz_ = 3.2, .62; z = 2.95; b.box(P(w / 2, z, .12), (sw_ + .16, .12, sz_ + .16), M["wood"], col=hx("#f4ecdc")); b.face([P(w / 2 - sw_ / 2, z - sz_ / 2, .19), P(w / 2 + sw_ / 2, z - sz_ / 2, .19), P(w / 2 + sw_ / 2, z + sz_ / 2, .19), P(w / 2 - sw_ / 2, z + sz_ / 2, .19)], T.simg(d["sign_img"]), uv=[(0, 0), (1, 0), (1, 1), (0, 1)])
        c1 = hx("#f4ead2"); c2 = hx(d.get("awning", "#d8452e")); n = 11
        for k in range(n): a, e = w * .5 - 1.9 + k * 3.8 / n, w * .5 - 1.9 + (k + 1) * 3.8 / n; c = c1 if k % 2 else c2; q = [P(a, 2.28, 1.0), P(e, 2.28, 1.0), P(e, 2.62, .02), P(a, 2.62, .02)]; b.face(q, M["awn"], col=c); b.face(q[::-1], M["awn"], col=tuple(v * .7 for v in c)); b.face([P(a, 2.08, 1.0), P(e, 2.08, 1.0), P(e, 2.28, 1.0), P(a, 2.28, 1.0)], M["awn"], col=c)
    # roof of round tiles, front and back slope
    rc = hx(d.get("roof", "#b4583a")); ov = .32; nt = int((w + .3) / .27); per = 6 if not lod else 4; rows = 9
    for s in (1, -1):
        G = []
        for j in range(rows * 2):
            t = (j + 1) // 2 / rows; step = .045 * (1 - j % 2); row = []
            for i in range(nt * per + 1):
                u = i / per; zc = abs(math.sin(math.pi * u)) * .075; yy = (-ov + (dp / 2 + ov) * t) if s > 0 else (dp + ov - (dp / 2 + ov) * t); row.append(V(x0 - .15 + (w + .3) * i / (nt * per), yy, h + .02 + rise * (t * (1 + ov / (dp / 2)) - ov / (dp / 2)) + zc + step + .02 * math.sin(i * .7 + j * 2.1) * .6))
            G.append(row if s > 0 else row[::-1])
        for j in range(0, rows * 2 - 1): b.grid(G[j:j + 2], M["roofw"], col=mixh(rc, mixh(rc, "#ffd0a0", .4) if r.random() < .5 else mixh(rc, "#5a2418", .45), r.uniform(.05, .5)), smooth=False)
    b.cyl((x0 - .15, dp / 2, h + rise + .09), (-x0 + .15, dp / 2, h + rise + .09), .12, .12, M["roofw"], n=10, col=mixh(rc, "#ffd0a0", .2)); b.cyl((x0 - .1, -ov - .05, h - .02), (-x0 + .1, -ov - .05, h - .02), .075, .075, M["metal"], n=8)
    b.cyl((x0 + .12, -.1, .4), (x0 + .12, -.1, h - .05), .05, .05, M["metal"], n=8)
    for k in range(1 if lod else r.choice([1, 1, 2])):      # the island's flared chimneys
        cx, cy = x0 + w * (r.uniform(.2, .4) if k == 0 else r.uniform(.62, .82)), dp * r.uniform(.22, .34); z0 = h + rise * cy / (dp / 2) - .25; b.box((cx, cy, z0 + .65), (.5, .5, 1.3), M["stucco"], col=hx("#e8dcc8")); b.lathe((cx, cy, z0 + 1.3), [(.26, 0), (.48, .5), (.5, .62), (.36, .66), (0, .66)], M["stucco"], n=16, col=hx("#e0d0b8"))
    if not lod:
        s = r.choice([-1, 1]); q = V(s * (w / 2 - .5), -.02, 2.75); b.cyl(q, q + V(0, -.42, .1), .025, .025, M["metal"], n=6); b.lathe(q + V(0, -.42, -.3), [(.05, 0), (.13, .05), (.16, .3), (.05, .4)], M["lampg"], n=10)


def th_jetty(b, M, d, R, rng):
    x, y0 = d["at"][:2]; ln = d.get("len", 5.2); w = d.get("w", 1.7); z = d.get("z", -.2); n = int(ln / .24)
    for i in range(n): b.box((x + rng.uniform(-.02, .02), y0 - (i + .5) * ln / n, z - .03), (w + rng.uniform(-.06, .06), ln / n - .025, .06), M["wood"], col=mixh("#a8794e", "#7d5636", rng.random()))
    for s in (-1, 1):
        b.box((x + s * w * .4, y0 - ln / 2, z - .13), (.1, ln, .14), M["wood"], col=hx("#6a4a30"))
        for k in range(3): b.cyl((x + s * w * .46, y0 - .5 - k * (ln - .7) / 2, -2.4), (x + s * w * .46, y0 - .5 - k * (ln - .7) / 2, z + (.55 if k == 2 else .02)), .1, .09, M["wood"], n=9, col=hx("#6f4e33"))


def th_pole(b, M, d, R, rng):
    x, y = d["at"][:2]; h = d.get("h", 2.2); c1, c2 = hx(d.get("color", "#d8372e")), hx("#f6f0e4"); n = 7
    for i in range(n): z0 = WATER - .1 + (h - WATER) * i / n; b.cyl((x, y, z0), (x, y, z0 + (h - WATER) / n), .11, .11, M["paint"], n=14, col=c1 if i % 2 else c2, caps=False)
    b.cyl((x, y, -2.5), (x, y, WATER), .11, .11, M["wood"], n=10, col=hx("#4a5a44")); b.ball((x, y, h), .15, M["chrome"], col=hx("#e0b040"), n=12)
def th_barrel(b, M, d, R, rng):
    x, y = d["at"][:2]; c = hx(d.get("color", "#9a6236")); b.lathe((x, y, 0), [(0, 0), (.27, 0), (.34, .22), (.36, .42), (.34, .62), (.27, .84), (.24, .84), (.24, .8), (0, .8)], M["wood"], n=18, col=c)
    for z in (.14, .3, .56, .72): rr = .3 + .06 * math.sin(math.pi * z / .84) + .012; b.lathe((x, y, z - .025), [(rr, 0), (rr + .012, .012), (rr, .05)], M["metal"], n=18)
def th_pots(b, M, d, R, rng):
    x, y = d["at"][:2]
    for i, (dx, dy) in enumerate(((0, 0), (.35, -.2), (.7, .05), (.3, .25), (.34, .05))): z = .3 if i == 4 else 0; b.cyl((x + dx, y + dy, z), (x + dx, y + dy, z + .29), .15, .15, M["chrome"], n=16); b.cyl((x + dx, y + dy, z + .05), (x + dx, y + dy, z + .22), .153, .153, M["paint"], n=16, col=hx(d.get("color", "#ff3f97")), caps=False); b.cyl((x + dx, y + dy, z + .291), (x + dx, y + dy, z + .295), .13, .13, M["paint"], n=16, col=hx(d.get("color", "#ff3f97")))
def th_plant(b, M, d, R, rng):
    x, y = d["at"][:2]; b.lathe((x, y, 0), [(0, 0), (.2, 0), (.28, .38), (.32, .4), (.32, .46), (.26, .46), (.25, .4), (0, .4)], M["roofw"], n=16, col=hx("#b8623c")); f = hx(rng.choice(["#e8433c", "#f2b632", "#f6f0f4", "#ff7ab0"]))
    for k in range(9): a = k * 2.4; b.ball((x + .17 * math.cos(a), y + .17 * math.sin(a), .62 + .12 * rng.random()), .19, M["awn"], col=hx(rng.choice(["#3f7a2c", "#4f8a30", "#357038"])), n=10)
    for k in range(8): a = k * 1.9 + 1; b.ball((x + .26 * math.cos(a), y + .26 * math.sin(a) - .05, .72 + .18 * rng.random()), .065, M["paint"], col=f, n=8)
def th_qlamp(b, M, d, R, rng):
    x, y = d["at"][:2]; g = hx("#27323c"); b.lathe((x, y, 0), [(.2, 0), (.18, .12), (.09, .2), (.06, .5), (.05, 2.9), (.09, 2.96), (.04, 3.02)], M["paint"], n=12, col=g); b.lathe((x, y, 3.02), [(.09, 0), (.17, .4), (.17, .42)], M["lampg"], n=8, smooth=False); b.lathe((x, y, 3.42), [(.22, 0), (.1, .16), (.03, .28), (0, .3)], M["paint"], n=8, col=g, smooth=False); R["lamps"].append(V(x, y, 3.2))
def th_laundry(b, M, d, R, rng):
    (x0, y0), (x1, y1) = d["pts"][:2]; z = d.get("z", 3.6); n = 14; cs = ["#f6f2ea", "#7ab0d8", "#f2c84a", "#f6f2ea", "#e8837a", "#9ac08a"]; sag = lambda t: z - .28 * 4 * t * (1 - t); pt = lambda t: V(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, sag(t))
    for i in range(n): b.cyl(pt(i / n), pt((i + 1) / n), .012, .012, M["dark"], n=5, caps=False)
    L_ = math.hypot(x1 - x0, y1 - y0); t = .1; k = 0
    while t < .86:
        w = rng.uniform(.4, .62) / L_; h = rng.uniform(.5, .8); c = hx(cs[(k + d.get("seed", 0)) % 6]); p, q = pt(t), pt(t + w); G = [[p.lerp(q, i / 5) + V(0, -.03 * math.sin(i * 1.7 + k) * j, -h * j / 4) for i in range(6)] for j in range(5)]; b.grid(G[::-1], M["awn"], col=c); b.grid([r_[::-1] for r_ in G[::-1]], M["awn"], col=c); t += w + rng.uniform(.05, .16) / max(1, L_ / 3); k += 1
def th_campanile(b, M, d, R, rng):
    x, y = d["at"][:2]; w = d.get("w", 4.2); h = d.get("h", 23); br = hx("#b8664a"); b.box((x, y, h * .4), (w, w, h * .8), M["brick"], col=br)
    for z in (h * .3, h * .55, h * .8): b.box((x, y, z), (w + .3, w + .3, .3), M["stone"], col=hx("#e8dcc4"))
    for sx in (-1, 1):
        for sy in (-1, 1): b.box((x + sx * w * .38, y + sy * w * .38, h * .87), (w * .24, w * .24, h * .14), M["brick"], col=br)
    b.box((x, y, h * .955), (w + .4, w + .4, h * .035), M["stone"], col=hx("#e8dcc4")); b.box((x, y, h * .87), (w * .5, w * .5, h * .13), M["dark"]); R_ = h * .30
    for k in range(4): a0, a1 = [math.pi / 4 + math.pi / 2 * (k + i) for i in (0, 1)]; r = w * .74; b.face([V(x + r * math.cos(a0), y + r * math.sin(a0), h * .97), V(x + r * math.cos(a1), y + r * math.sin(a1), h * .97), V(x, y, h * .97 + R_)], M["roofw"], col=hx("#9c4a34"))
KIND = {k[3:]: v for k, v in list(globals().items()) if k.startswith("th_")}


# ------------------------------------------------------------------ boats
def boat(name, M, color, L=5.6, B=1.35):
    """a flat-bottomed lagoon boat. Own space: bow +y, stern -y, right side +x, z = 0 is the water line"""
    b = MB(name); n = 26; c = hx(color); wd = M["wood"]
    def st(t):      # t -1 stern .. 1 bow
        k = max(0.0, 1 - abs(t) ** (2.6 if t < 0 else 2.0)); k = max(k, .30 if t < -.9 else .02 if t > .97 else 0); return B / 2 * (k ** .62), .42 + .46 * max(0, t) ** 2.6 + .16 * max(0, -t) ** 3, -.16 + .34 * max(0, t) ** 3.5 + .12 * max(0, -t) ** 4
    T_ = [-1 + 2 * i / n for i in range(n + 1)]; y = lambda t: t * L / 2
    for s in (-1, 1):
        out = []; inn = []
        for t in T_: w, g, k = st(t); out.append([V(s * w * f, y(t) * (1 + .03 * (z_ > .5) * (t > .8)), k + (g - k) * z_) for f, z_ in ((.62, 0), (.80, .33), (.94, .7), (1.0, 1.0))]); w2 = max(.01, w - .05); inn.append([V(s * w2 * f, y(t) * .985, k + .06 + (g - k - .06) * z_) for f, z_ in ((.60, 0), (.80, .4), (1.0, 1.0))])
        b.grid(out if s < 0 else out[::-1], K.flat("boat_" + color, color, rough=.45, coat=.25), smooth=True); b.grid(inn if s > 0 else inn[::-1], wd, col=hx("#b98a58"), smooth=True)
        for (t, e) in zip(T_, T_[1:]): (w, g, _), (w1, g1, _) = st(t), st(e); b.cyl(V(s * w, y(t), g), V(s * w1, y(e), g1), .04, .04, M["paint"], n=7, col=hx("#f2ead8"), caps=False)
    fl = [[V(sx * max(.01, st(t)[0] - .05) * .87, y(t) * .97, max(.11, st(t)[2] + .07)) for sx in (-1, 1)] for t in T_]      # floor boards above the water line
    b.grid(fl, wd, col=hx("#a87a4c"), smooth=False); bt = [[V(sx * st(t)[0] * .62, y(t), st(t)[2]) for sx in (1, -1)] for t in T_]; b.grid(bt, wd, col=hx("#4a3424"), smooth=False)
    w, g, k = st(-1); b.box((0, -L / 2, (g + k) / 2), (w * 1.7, .06, g - k), M["paint"], col=c)
    # stern deck where the rower stands, two benches, crate, rope, forcola
    for i in range(6): yy = -L / 2 + .18 + i * .2; ww = st(yy / (L / 2))[0]; b.box((0, yy, .39), (ww * 1.86, .185, .05), wd, col=mixh("#b98756", "#96693f", (i * 37 % 10) / 10))
    for yy in (-.55, .85): ww = st(yy / (L / 2))[0]; b.box((0, yy, .30), (ww * 1.8, .24, .05), wd, col=hx("#9a6c42"))
    b.box((-.12, .2, .26), (.5, .42, .3), wd, col=hx("#c08a50")); b.box((-.12, .2, .42), (.54, .46, .03), wd, col=hx("#d09a5c"))
    for i in range(3): b.lathe((.1, 1.55, .12 + i * .045), [(.14, 0), (.19, .022), (.14, .045), (.1, .022), (.14, 0)], M["awn"], n=18, col=hx("#d8c090"))
    b.box((.66, -1.02, .56), (.07, .14, .36), wd, col=hx("#6a4426")); b.box((.72, -1.02, .76), (.09, .08, .08), wd, col=hx("#6a4426"))
    o = b.build(); o.rotation_mode = "XYZ"; ink(o.name, .9); return o
def oar(name, M, L=3.3):
    """along +z from the blade (0) to the grip (L)"""
    b = MB(name); w = M["wood"]; b.cyl((0, 0, .7), (0, 0, L), .030, .026, w, n=9, col=hx("#c89058")); b.ball((0, 0, L), .045, w, col=hx("#c89058"), n=8)
    for s in (0, 1): b.box((0, 0, .38), (.17, .028, .78), w, col=hx("#d8a064")) if s else None
    o = b.build(); o.rotation_mode = "QUATERNION"; ink(o.name, .8); return o
def stick(o, a, b_, spin=None):
    """lay an object that is built along +z from a to b (its length is not changed)"""
    d = b_ - a; o.location = a; o.rotation_quaternion = d.to_track_quat("Z", "Y"); return d.length
def roller(name, M):
    """paint roller head at the origin, its pole along +z is stretched by the caller"""
    b = MB(name); b.cyl((-.16, 0, 0), (.16, 0, 0), .065, .065, M["paint"], n=14, col=hx("#ffffff")); b.cyl((.16, 0, 0), (.21, 0, 0), .012, .012, M["metal"], n=6); b.cyl((.21, 0, 0), (.21, 0, .13), .012, .012, M["metal"], n=6); b.cyl((.21, 0, .13), (0, 0, .2), .012, .012, M["metal"], n=6); o = b.build(); o.rotation_mode = "QUATERNION"; return o
def pole(name, M, color="#c89a5c"): b = MB(name); b.cyl((0, 0, 0), (0, 0, 1), .020, .020, M["wood"], n=8, col=hx(color)); o = b.build(); o.rotation_mode = "QUATERNION"; return o
