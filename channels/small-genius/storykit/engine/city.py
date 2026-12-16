"""DENTFIELD: the whole town as one world (metres, +Y north, sun from the south-west).
 Main Street  x -8..8 (4 lanes), y -230..-8, runs north into the T-junction (cross street y -8..8, x -230..230).
 HQ           the Traffic Department at the head of Main Street: front wall y = 17, x -13..13, plaza y 8..17.
 traffic island  round, centre (0, 0) in the junction.     car lot  x -40..-12, y -150..-118 (billboard).
 highway      x -62..-46, y -330..60, two carriageways.    skyline  y > 70, towers in haze.
build() returns a dict of everything that moves: trees, flags, lamps, traffic lights, sign flaps, bulbs, seasons."""
import bpy, math, random, os
from mathutils import Vector, Matrix
import sets as S, meshkit as K
from meshkit import MB, V, lin
import car as C
HERE = os.path.dirname(os.path.abspath(__file__)); SGL = os.path.join(os.path.dirname(HERE), "library", "signs"); SGS = os.path.join(os.environ.get("STORY_BUILD") or HERE, "signs")
def sign_png(n):
    """the story's own sign if it made one, else the library sign"""
    p = os.path.join(SGS, n + ".png"); return p if os.path.exists(p) else os.path.join(SGL, n + ".png")
hx = lambda h: lin(h)[:3]
def simg(n, **k): return K.img_mat("sg_" + n, sign_png(n), **k)

def mats():
    M = {}
    M["brick"] = K.tint_mat("brick", "red_brick", 2.2, contrast=.75, nrm=.8); M["pbrick"] = K.tint_mat("pbrick", "red_brick", 2.0, contrast=.45, nrm=.9, rough=.6)
    M["stucco"] = K.tint_mat("stucco", "white_plaster_rough_01", 2.5, contrast=.6, nrm=.6); M["stone"] = K.tint_mat("stone", "concrete_wall_006", 3.5, contrast=.35, nrm=.35)
    M["asph"] = K.tint_mat("asph", "asphalt_02", 5.0, fixed="#596073", contrast=.75, world=True, rough=.92, mottle=.14); M["walk"] = K.tint_mat("walk", "concrete_pavement", 2.6, fixed="#c9bda8", contrast=.8, world=True, rough=.9)
    M["grass"] = K.tint_mat("grass_g", "grass_medium_01" if False else "park_dirt", 3.0, fixed="#6f9a3e", contrast=.8, world=True, rough=.95, mottle=.3)
    M["roofw"] = K.tint_mat("roofw", "white_plaster_rough_01", 4.0, contrast=.5, nrm=.4, mottle=.25); M["wood"] = K.tint_mat("woodt", "weathered_planks", 1.6, contrast=.8, nrm=.7)
    M["trim"] = K.flat("trim", None, rough=.6); M["glass"] = K.glass_mat(); M["metal"] = K.flat("metal_d", "#3a3f4a", rough=.45, metal=.6); M["line"] = K.flat("lane", "#f3ead0", rough=.8); M["yline"] = K.flat("ylane", "#f2b632", rough=.8)
    M["dark"] = K.flat("dark_in", "#191820", rough=.9); M["awn"] = K.flat("awn", None, rough=.8); M["chrome"] = K.flat("chrome", "#dfe4ea", rough=.16, metal=1.0); M["lampg"] = K.flat("lampg", "#ffe9b8", rough=.4, emit=.25, night_emit=9.0)
    M["paint"] = K.flat("ppaint", None, rough=.45, coat=.2); M["leaf"] = None
    return M

# ------------------------------------------------------------------ one street wall with real window holes
def facade(b, M, o, u, W, floors, gh, fh, wall, wc, tc, rng, bay=3.0, ww=1.35, wh=1.75, lod=0, shop=None, depth=.24, lit=1.0, sign=None):
    """o = lower-left corner seen from outside, u = unit vector to the right, outward normal = u x z"""
    u = Vector(u); n = u.cross(Vector((0, 0, 1))); z = Vector((0, 0, 1)); P = lambda a, h, d=0.0: o + u * a + z * h + n * d
    def Q(a0, a1, h0, h1, m, c, d=0.0): b.face([P(a0, h0, d), P(a1, h0, d), P(a1, h1, d), P(a0, h1, d)], m, uv=[(a0, h0), (a1, h0), (a1, h1), (a0, h1)], col=c)
    nb = max(1, int(round(W / bay))); bw = W / nb; top = gh + floors * fh
    if shop is None: Q(0, W, 0, gh, wall, wc)
    for fl in range(floors):
        z0 = gh + fl * fh; w0 = z0 + (fh - wh) * .45; w1 = w0 + wh
        Q(0, W, z0, w0, wall, wc); Q(0, W, w1, z0 + fh, wall, wc); x = 0.0
        for k in range(nb):
            a0 = k * bw + (bw - ww) / 2; a1 = a0 + ww; Q(x, a0, w0, w1, wall, wc); x = a1; d = -depth
            g = (rng.random() / max(.01, lit), rng.random(), rng.choice([0, 0, .25, .4, .55, .8]))
            b.face([P(a0, w0, d), P(a1, w0, d), P(a1, w1, d), P(a0, w1, d)], M["glass"], uv=[(0, 0), (1, 0), (1, 1), (0, 1)], col=g)
            dk = tuple(c * .8 for c in wc)
            for q in (((a0, w0, 0), (a0, w0, d), (a0, w1, d), (a0, w1, 0)), ((a1, w0, d), (a1, w0, 0), (a1, w1, 0), (a1, w1, d)), ((a0, w1, d), (a1, w1, d), (a1, w1, 0), (a0, w1, 0)), ((a0, w0, 0), (a1, w0, 0), (a1, w0, d), (a0, w0, d))):
                b.face([P(*p) for p in q], wall, col=dk)
            if lod < 2:
                def bar(a, h, sa, sh, dd, th): 
                    R = Matrix((u, -n, z)).transposed(); b.box(P(a, h, dd), (sa, th, sh), M["trim"], col=tc, R=R)
                bar((a0 + a1) / 2, w0 - .06, ww + .3, .12, .06, .22); bar((a0 + a1) / 2, (w0 + w1) / 2, ww, .06, d + .03, .06)
                if lod < 1:
                    bar((a0 + a1) / 2, w1 + .12, ww + .24, .24, .03, .12); bar((a0 + a1) / 2, (w0 + w1) / 2, .05, wh, d + .03, .05)
                    for aa in (a0 + .03, a1 - .03): bar(aa, (w0 + w1) / 2, .07, wh, d + .03, .07)
        Q(x, W, w0, w1, wall, wc)
    R = Matrix((u, -n, z)).transposed()
    if lod < 2:
        for h, t, dd in ((gh, .22, .10), (top - .05, .35, .22), (top + .22, .20, .34)): b.box(P(W / 2, h, dd / 2), (W + dd * 1.2, dd + .1, t), M["trim"], col=tc, R=R)
        if lod < 1:
            for k in range(int(W / .8)): b.box(P(.4 + k * .8, top - .32, .12), (.16, .24, .22), M["trim"], col=tc, R=R)
    if shop is not None:   # shopfronts: glass, door, sign board, striped awning
        ns = max(1, int(round(W / 8.0))); sw = W / ns
        for i in range(ns):
            a0, a1 = i * sw, (i + 1) * sw; Q(a0, a0 + .45, 0, gh, wall, wc); Q(a1 - .45, a1, 0, gh, wall, wc); Q(a0 + .45, a1 - .45, gh - .95, gh, M["trim"], tc); d = -.5
            for q in (((a0 + .45, 0, 0), (a0 + .45, 0, d), (a0 + .45, gh, d), (a0 + .45, gh, 0)), ((a1 - .45, 0, d), (a1 - .45, 0, 0), (a1 - .45, gh, 0), (a1 - .45, gh, d))): b.face([P(*p) for p in q], wall, col=wc)
            dr = a0 + .45 + (sw - .9) * .40; dw = 1.1
            for (p0, p1) in ((a0 + .45, dr), (dr + dw, a1 - .45)):
                b.face([P(p0, .55, d), P(p1, .55, d), P(p1, gh - .95, d), P(p0, gh - .95, d)], M["glass"], uv=[(0, 0), (1.6, 0), (1.6, 1), (0, 1)], col=(rng.random() * .45, rng.random(), 0)); b.box(P((p0 + p1) / 2, .28, d / 2), (p1 - p0, .5, .56), M["trim"], col=tc, R=R)
                b.box(P((p0 + p1) / 2, .58, d + .06), (p1 - p0, .12, .08), M["trim"], col=tc, R=R)
            b.face([P(dr, .05, d - .1), P(dr + dw, .05, d - .1), P(dr + dw, gh - .95, d - .1), P(dr, gh - .95, d - .1)], M["glass"], uv=[(0, 0), (1, 0), (1, 1), (0, 1)], col=(.2, .4, .3)); b.box(P(dr + dw / 2, .5, d - .05), (dw, .06, .9), M["trim"], col=tc, R=R); b.box(P(dr + dw - .15, 1.1, d), (.04, .08, .3), M["chrome"], R=R)
            sg = M["awn"] if sign == "" else simg(sign or "shop%d" % ((shop + i) % 8), night_emit=.8); b.box(P((a0 + a1) / 2, gh - .5, .08), (sw - 1.1, .14, .86), M["dark"], R=R)
            b.face([P(a0 + .6, gh - .88, .16), P(a1 - .6, gh - .88, .16), P(a1 - .6, gh - .12, .16), P(a0 + .6, gh - .12, .16)], sg, uv=[(0, 0), (1, 0), (1, 1), (0, 1)])
            if (shop + i) % 3 != 1:
                c1 = [hx("#c8372c"), hx("#2a7f78"), hx("#e8a52c"), hx("#3a58a8")][(shop + i) % 4]; ns_ = 10; w_ = (sw - 1.0) / ns_
                for s in range(ns_):
                    x0 = a0 + .5 + s * w_; c = c1 if s % 2 else hx("#f4ead2"); h1 = gh - 1.0
                    b.face([P(x0, h1 - .62, 1.5), P(x0 + w_, h1 - .62, 1.5), P(x0 + w_, h1, .05), P(x0, h1, .05)], M["awn"], col=c); b.face([P(x0, h1 - .64, 1.5), P(x0, h1 - .02, .05), P(x0 + w_, h1 - .02, .05), P(x0 + w_, h1 - .64, 1.5)], M["awn"], col=c)
                    b.face([P(x0, h1 - .86, 1.52), P(x0 + w_, h1 - .86, 1.52), P(x0 + w_, h1 - .62, 1.5), P(x0, h1 - .62, 1.5)], M["awn"], col=c); b.face([P(x0, h1 - .86, 1.5), P(x0, h1 - .62, 1.48), P(x0 + w_, h1 - .62, 1.48), P(x0 + w_, h1 - .86, 1.5)], M["awn"], col=c)
    return top

PAL = [("brick", "#b4553a", "#e8d9bc"), ("brick", "#c8703c", "#f0e2c4"), ("stucco", "#e6cf9e", "#8a4a34"), ("brick", "#8e3f36", "#d8c8aa"), ("stucco", "#d98a5e", "#f4e8cf"), ("stucco", "#8fb0a8", "#f0e6cf"),
       ("pbrick", "#3f8f8a", "#f2ead4"), ("stucco", "#e8dcc4", "#5f7f8f"), ("brick", "#a8684a", "#efe3c8"), ("stucco", "#c8606a", "#f4e6d0")]
def building(b, M, x0, y0, x1, y1, floors, pal, rng, sides="swe", shop=None, gh=4.2, fh=3.3, lod=0, roof=True, bay=3.0):
    wk, wc, tc = PAL[pal % len(PAL)]; wall = M[wk]; wc, tc = hx(wc), hx(tc); W, D = x1 - x0, y1 - y0; top = gh + floors * fh
    F = dict(s=(V(x0, y0, 0), (1, 0, 0), W), n=(V(x1, y1, 0), (-1, 0, 0), W), e=(V(x1, y0, 0), (0, 1, 0), D), w=(V(x0, y1, 0), (0, -1, 0), D))
    for k, (o, u, L) in F.items():
        if k in sides: facade(b, M, o, u, L, floors, gh, fh, wall, wc, tc, rng, lod=lod, bay=bay, shop=shop if (shop is not None and (k == shop_side(x0, x1) )) else None)
        else:
            u = Vector(u); b.face([o, o + u * L, o + u * L + V(0, 0, top), o + V(0, 0, top)], wall, uv=[(0, 0), (L, 0), (L, top), (0, top)], col=wc)
    # roof: parapet, gravel-white deck, tank / vents / hut / skylight clusters
    ph = .75; b.face([V(x0, y0, top), V(x1, y0, top), V(x1, y1, top), V(x0, y1, top)], M["roofw"], uv=[(x0, y0), (x1, y0), (x1, y1), (x0, y1)], col=hx(rng.choice(["#ddd8cc", "#cfcabf", "#b9b4ac", "#d8c8b4"])))
    for c, s in (((x0 + W / 2, y0 + .14, top + ph / 2), (W, .28, ph)), ((x0 + W / 2, y1 - .14, top + ph / 2), (W, .28, ph)), ((x0 + .14, y0 + D / 2, top + ph / 2), (.28, D, ph)), ((x1 - .14, y0 + D / 2, top + ph / 2), (.28, D, ph))):
        b.box(c, s, wall, col=wc); b.box((c[0], c[1], top + ph + .05), (s[0] + .12, s[1] + .12, .12), M["trim"], col=tc)
    if roof and W > 6 and D > 6:
        for _ in range(rng.randint(2, 4)):
            rx, ry = rng.uniform(x0 + 2, x1 - 2), rng.uniform(y0 + 2, y1 - 2); k = rng.random()
            if k < .45: b.box((rx, ry, top + .5), (1.5, 1.1, .9), M["trim"], col=hx("#aeb6bd")); b.cyl((rx, ry, top + .95), (rx, ry, top + 1.02), .4, .4, M["metal"], n=12)
            elif k < .7: b.box((rx, ry, top + 1.2), (2.6, 2.4, 2.4), wall, col=wc); b.box((rx, ry, top + 2.5), (2.9, 2.7, .18), M["trim"], col=tc)
            else: b.cyl((rx, ry, top), (rx, ry, top + 1.1), .14, .14, M["metal"], n=8); b.cyl((rx, ry, top + 1.1), (rx, ry, top + 1.35), .3, .1, M["metal"], n=10)
        if rng.random() < .45:   # a wooden water tank on legs
            rx, ry = rng.uniform(x0 + 2.4, x1 - 2.4), rng.uniform(y0 + 2.4, y1 - 2.4)
            for sx in (-1, 1):
                for sy in (-1, 1): b.cyl((rx + sx * .9, ry + sy * .9, top), (rx + sx * .75, ry + sy * .75, top + 2.2), .08, .08, M["metal"], n=6)
            b.cyl((rx, ry, top + 2.2), (rx, ry, top + 4.6), 1.3, 1.25, M["wood"], n=18, col=hx("#9a6a44")); b.cyl((rx, ry, top + 4.6), (rx, ry, top + 5.6), 1.42, .05, M["metal"], n=18)
            for h in (2.6, 3.4, 4.2): b.cyl((rx, ry, top + h), (rx, ry, top + h + .07), 1.32, 1.32, M["metal"], n=18, caps=False)
    return top
def shop_side(x0, x1): return "w" if x0 > 0 else "e"

# ------------------------------------------------------------------ trees: a trunk and a puffy canopy with real leaf cards; canopies sway
def leaf_mat():
    if "leafm" in K._M: return K._M["leafm"]
    m, nt, N, L, b = K._new("leafm"); at = N.new("ShaderNodeAttribute"); at.attribute_name = "col"; g = N.new("ShaderNodeNewGeometry"); nz = N.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 2.2; L(g.outputs["Position"], nz.inputs["Vector"])
    sc = N.new("ShaderNodeVectorMath"); sc.operation = "SCALE"; L(at.outputs["Color"], sc.inputs[0]); L(K._math(nt, "ADD", K._math(nt, "MULTIPLY", nz.outputs[0], .9), .55), sc.inputs["Scale"]); L(sc.outputs[0], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = .75; b.inputs["Specular IOR Level"].default_value = .15
    K.add_haze(m); K._M["leafm"] = m; return m
_TR = {}
def tree_mesh(k):
    if k in _TR: return _TR[k]
    r = random.Random(k * 7 + 3); b = MB("canopy%d" % k); L = leaf_mat(); g0 = [hx("#3f7a2c"), hx("#4f8a30"), hx("#6a9a34"), hx("#357038")][k % 4]; bl = [(V(0, 0, 0), 1.25)]
    for i in range(7): a = i * .9 + r.random() * .5; rr = r.uniform(.8, 1.15); bl.append((V(math.cos(a) * rr, math.sin(a) * rr, r.uniform(-.45, .55)), r.uniform(.62, .95)))
    bl.append((V(0, 0, .95), .9))
    for c, R in bl: b.ball(c, R * .93, L, col=tuple(x * .72 for x in g0), n=14)
    for c, R in bl:
        for _ in range(int(150 * R * R)):
            d = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1) + .25)).normalized(); p = c + d * R * r.uniform(.93, 1.06)
            if any((p - c2).length < R2 * .86 for c2, R2 in bl if c2 is not c): continue
            t = (d.orthogonal().normalized() * math.cos(r.random() * 6.3) + d.cross(d.orthogonal()).normalized() * math.sin(r.random() * 6.3)).normalized(); s = d.cross(t) + d * r.uniform(-.5, .5); z_ = r.uniform(.10, .17); k_ = (.75 + .5 * max(0, d.z) + r.uniform(-.12, .18))
            b.face([p - t * z_, p - s * z_ * .6, p + t * z_, p + s * z_ * .6], L, col=tuple(min(1, x * k_ * 1.25) for x in g0), smooth=False)
    o = b.build(); me = o.data; bpy.data.objects.remove(o); _TR[k] = me; return me
def tree(x, y, h=5.2, k=0, z=.15, s=1.0):
    M = MB("trunk"); W = K.tint_mat("bark", "pine_bark", 1.0, fixed="#7a563c", contrast=.7, nrm=.8); M.cyl((x, y, z - .1), (x + .05, y, z + h * .62), .17 * s, .11 * s, W, n=10)
    for a in (.5, 2.6, 4.5): M.cyl((x + .04, y, z + h * .48), (x + math.cos(a) * .7, y + math.sin(a) * .7, z + h * .68), .07, .05, W, n=7)
    M.build(); c = bpy.data.objects.new("canopy", tree_mesh(k % 6)); bpy.context.scene.collection.objects.link(c); c.location = (x, y, z + h * .78); c.scale = (1.25 * s,) * 3; c.rotation_euler = (0, 0, x * 1.7 + y); c["ph"] = x * .31 + y * .17; c["h"] = h; return c

# ------------------------------------------------------------------ street furniture
def lamp_post(b, M, x, y, side):   # side: +1 the arm reaches +x
    g = hx("#2f4a44"); b.cyl((x, y, .12), (x, y, .5), .17, .12, M["paint"], n=12, col=g); b.cyl((x, y, .5), (x, y, 5.1), .075, .055, M["paint"], n=10, col=g)
    p = None
    for i in range(9):
        a = math.pi * i / 8; q = V(x + side * (.75 - .75 * math.cos(a)), y, 5.1 + .55 * math.sin(a))
        if p: b.cyl(p, q, .045, .045, M["paint"], n=8, col=g)
        p = q
    b.cyl(p, p + V(0, 0, -.12), .05, .26, M["paint"], n=14, col=g); b.cyl(p + V(0, 0, -.12), p + V(0, 0, -.2), .26, .28, M["paint"], n=14, col=g); b.ball(p + V(0, 0, -.22), .19, M["lampg"], n=12, sz=(1, 1, .8)); return p + V(0, 0, -.45)
def hydrant(b, M, x, y, z=.15):
    c = hx("#d8342a"); b.lathe((x, y, z), [(.17, 0), (.17, .06), (.12, .08), (.12, .5), (.155, .52), (.15, .58), (.10, .68), (.03, .74), (0, .75)], M["paint"], n=16, col=c)
    for s in (-1, 1): b.cyl((x, y, z + .38), (x + s * .2, y, z + .38), .06, .07, M["paint"], n=10, col=hx("#f0e0b0"))
def cone(b, M, x, y, z=0.0):
    O, W = hx("#f0641e"), hx("#f6f0e4"); b.box((x, y, z + .02), (.4, .4, .04), M["paint"], col=O); b.lathe((x, y, z + .04), [(.15, 0), (.118, .2)], M["paint"], n=14, col=O); b.lathe((x, y, z + .04), [(.118, .2), (.085, .38)], M["paint"], n=14, col=W); b.lathe((x, y, z + .04), [(.085, .38), (.03, .66), (0, .67)], M["paint"], n=14, col=O)
def barrel(M, name="barrel"):
    b = MB(name); Y, D = hx("#f6c020"), hx("#26222a"); r = .36; pr = [(0, 0), (r * .96, 0), (r, .04)]
    b.lathe((0, 0, 0), pr, M["paint"], n=22, col=Y)
    for i in range(5): z0 = .04 + i * .22; b.lathe((0, 0, 0), [(r, z0), (r * 1.04, z0 + .03), (r * .985, z0 + .07), (r * .985, z0 + .17), (r, z0 + .22)], M["paint"], n=22, col=(D if i % 2 else Y))
    b.lathe((0, 0, 0), [(r, 1.14), (r * .9, 1.17), (0, 1.17)], M["paint"], n=22, col=Y); return b
def mailbox(b, M, x, y, rz=0):
    c = hx("#2850a0"); b.box((x, y, .75), (.6, .55, .9), M["paint"], col=c); b.lathe((x - .3, y, 1.2), [(0, 0), (.275, 0), (.275, .6), (0, .6)], M["paint"], n=20, col=c, axis="x")
    for sx in (-1, 1):
        for sy in (-1, 1): b.box((x + sx * .24, y + sy * .2, .22), (.06, .06, .2), M["dark"])
    b.box((x, y - .285, 1.05), (.4, .03, .06), M["dark"])
def bench(b, M, x, y, rz):
    R = Matrix.Rotation(rz, 3, "Z"); c = V(x, y, .15); w = hx("#a8683a")
    for i in range(4): b.box(c + R @ V(0, -.2 + i * .13, .45), (1.7, .1, .05), M["wood"], col=w, R=R)
    for i in range(3): b.box(c + R @ V(0, .27, .62 + i * .14), (1.7, .05, .1), M["wood"], col=w, R=R)
    for s in (-1, 1): b.box(c + R @ V(s * .7, 0, .22), (.07, .5, .44), M["metal"], R=R); b.box(c + R @ V(s * .7, .27, .6), (.07, .06, .7), M["metal"], R=R)
def post_sign(b, M, x, y, img, w, h, z=2.3, rz=0, z0=.1):
    R = Matrix.Rotation(rz, 3, "Z"); b.cyl((x, y, z0), (x, y, z + h / 2), .04, .04, M["metal"], n=8); c = V(x, y, z) + R @ V(0, -.05, 0); m = simg(img)
    b.face([c + R @ V(-w / 2, -.012, -h / 2), c + R @ V(w / 2, -.012, -h / 2), c + R @ V(w / 2, -.012, h / 2), c + R @ V(-w / 2, -.012, h / 2)], m, uv=[(0, 0), (1, 0), (1, 1), (0, 1)]); b.box(c, (w, .02, h), M["metal"], R=R)
def traffic_light(M, name):
    """a head with three lenses (own materials so each lamp can be switched); local front = -Y"""
    b = MB(name); Y = hx("#f2b41e"); C.rb(b, (0, 0, 0), (.42, .34, 1.15), M["paint"], .06, col=Y); C.rb(b, (0, .12, 0), (.62, .05, 1.35), M["dark"], .02); ls = []
    for i, c in enumerate(("#ff2a1c", "#ffc21c", "#2aff6a")):
        m = K.flat(name + "_l%d" % i, c, rough=.3, emit=.05); z = .36 - i * .36; b.lathe((0, -.17, z), [(.135, 0), (.12, -.03), (0, -.06)], m, n=18, axis="y"); b.lathe((0, -.17, z), [(.15, .0), (.155, -.16)], M["dark"], n=18, axis="y"); ls.append(m)
    o = b.build(); o["on"] = -1; return o, ls
def set_light(ls, k):
    for i, m in enumerate(ls):
        for n in m.node_tree.nodes:
            if n.type == "MATH" and n.operation == "ADD": n.inputs[1].default_value = 5.0 if i == k else .03

def quad(b, x0, y0, x1, y1, z, m, col=(1, 1, 1)): b.face([V(x0, y0, z), V(x1, y0, z), V(x1, y1, z), V(x0, y1, z)], m, uv=[(x0, y0), (x1, y0), (x1, y1), (x0, y1)], col=col)

def sky_world():
    """day HDRI and a painted night sky in one world, mixed by NightVal; 'Dawn' warms the horizon; the camera sees a richer sky than the light"""
    sc = bpy.context.scene; w = bpy.data.worlds.new("city_sky"); sc.world = w; w.use_nodes = True; nt = w.node_tree; N = nt.nodes; L = nt.links.new; out = N["World Output"]; bg = N["Background"]
    tc = N.new("ShaderNodeTexCoord"); mp = N.new("ShaderNodeMapping"); mp.name = "SkyRot"; L(tc.outputs["Generated"], mp.inputs["Vector"]); env = N.new("ShaderNodeTexEnvironment"); env.image = bpy.data.images.load(os.path.join(S.A, "dl_hdri", "kloofendal_48d_partly_cloudy_puresky_2k.hdr"), check_existing=True); L(mp.outputs[0], env.inputs[0])
    cl = N.new("ShaderNodeVectorMath"); cl.operation = "MINIMUM"; L(env.outputs[0], cl.inputs[0]); cl.inputs[1].default_value = (2.5,) * 3
    sx = N.new("ShaderNodeSeparateXYZ"); L(tc.outputs["Generated"], sx.inputs[0])
    # cartoon day sky: clean saturated blue gradient, the HDRI's real clouds laid over it
    dr = N.new("ShaderNodeValToRGB"); L(sx.outputs[2], dr.inputs[0]); e = dr.color_ramp.elements; e[0].position = 0.0; e[0].color = lin("#cfe6f4"); e[1].position = .75; e[1].color = lin("#2d74c4"); k = e.new(.18); k.color = lin("#86bfe8")
    sp = N.new("ShaderNodeSeparateColor"); L(env.outputs[0], sp.inputs[0]); rb = K._math(nt, "DIVIDE", sp.outputs[0], K._math(nt, "ADD", sp.outputs[2], .001)); cm = N.new("ShaderNodeMapRange"); cm.interpolation_type = "SMOOTHSTEP"; cm.inputs[1].default_value = .62; cm.inputs[2].default_value = .95; L(rb, cm.inputs[0])
    up = N.new("ShaderNodeMapRange"); up.inputs[1].default_value = .02; up.inputs[2].default_value = .14; L(sx.outputs[2], up.inputs[0])
    lum = N.new("ShaderNodeRGBToBW"); L(cl.outputs[0], lum.inputs[0]); cr = N.new("ShaderNodeValToRGB"); L(lum.outputs[0], cr.inputs[0]); c2 = cr.color_ramp.elements; c2[0].position = .2; c2[0].color = lin("#b4c4dc"); c2[1].position = .85; c2[1].color = lin("#ffffff")
    day = N.new("ShaderNodeMix"); day.data_type = "RGBA"; L(K._math(nt, "MULTIPLY", cm.outputs[0], K._math(nt, "MULTIPLY", up.outputs[0], .9)), day.inputs[0]); L(dr.outputs[0], day.inputs[6]); L(cr.outputs[0], day.inputs[7])
    dn = N.new("ShaderNodeValue"); dn.name = "Dawn"; dn.outputs[0].default_value = 0.0; wr = N.new("ShaderNodeValToRGB"); L(sx.outputs[2], wr.inputs[0]); e = wr.color_ramp.elements; e[0].position = 0; e[0].color = lin("#ffb070"); e[1].position = .5; e[1].color = lin("#6a8fd0"); k = e.new(.15); k.color = lin("#f4a890")
    d2 = N.new("ShaderNodeMix"); d2.data_type = "RGBA"; L(K._math(nt, "MULTIPLY", dn.outputs[0], .8), d2.inputs[0]); L(day.outputs[2], d2.inputs[6]); L(wr.outputs[0], d2.inputs[7])
    nr = N.new("ShaderNodeValToRGB"); L(sx.outputs[2], nr.inputs[0]); e = nr.color_ramp.elements; e[0].position = 0; e[0].color = lin("#2f4478"); e[1].position = .6; e[1].color = lin("#0a1230"); k = e.new(.2); k.color = lin("#182858")
    st = N.new("ShaderNodeTexVoronoi"); st.inputs["Scale"].default_value = 190.0; L(tc.outputs["Generated"], st.inputs["Vector"]); s1 = N.new("ShaderNodeMapRange"); s1.inputs[1].default_value = .10; s1.inputs[2].default_value = .03; L(st.outputs["Distance"], s1.inputs[0])
    wn = N.new("ShaderNodeSeparateColor"); L(st.outputs["Color"], wn.inputs[0]); stv = K._math(nt, "MULTIPLY", s1.outputs[0], K._math(nt, "GREATER_THAN", wn.outputs[0], .86))
    nn = N.new("ShaderNodeMix"); nn.data_type = "RGBA"; nn.blend_type = "ADD"; L(stv, nn.inputs[0]); L(nr.outputs[0], nn.inputs[6]); nn.inputs[7].default_value = lin("#e8ecff")
    n = K.night_node(nt); cam = N.new("ShaderNodeMix"); cam.data_type = "RGBA"; L(n, cam.inputs[0]); L(d2.outputs[2], cam.inputs[6]); L(nn.outputs[2], cam.inputs[7])
    li = N.new("ShaderNodeMix"); li.data_type = "RGBA"; L(n, li.inputs[0]); li.inputs[7].default_value = lin("#2c418c")
    amb = N.new("ShaderNodeMix"); amb.data_type = "RGBA"; amb.inputs[0].default_value = .55; L(cl.outputs[0], amb.inputs[6]); L(d2.outputs[2], amb.inputs[7]); L(amb.outputs[2], li.inputs[6])
    b2 = N.new("ShaderNodeBackground"); L(cam.outputs[2], b2.inputs[0]); b2.inputs[1].default_value = 1.0; L(li.outputs[2], bg.inputs[0]); bg.name = "Ambient"; bg.inputs[1].default_value = .75
    kt, kh, km = [N.new("ShaderNodeGroup") for _ in range(3)]; kt.node_tree = K._col_group("SkyTop", lin("#2d74c4")); kh.node_tree = K._col_group("SkyHor", lin("#cfe6f4")); km.node_tree = K._val_group("SkyMix", 0.0)      # looks.py paints over the sky
    zr = N.new("ShaderNodeMapRange"); zr.interpolation_type = "SMOOTHSTEP"; zr.inputs[1].default_value = -.02; zr.inputs[2].default_value = .55; L(sx.outputs[2], zr.inputs[0]); gr = N.new("ShaderNodeMix"); gr.data_type = "RGBA"; L(zr.outputs[0], gr.inputs[0]); L(kh.outputs[0], gr.inputs[6]); L(kt.outputs[0], gr.inputs[7])
    for s_, d_ in ((cam.outputs[2], b2.inputs[0]), (li.outputs[2], bg.inputs[0])): q_ = N.new("ShaderNodeMix"); q_.data_type = "RGBA"; L(km.outputs[0], q_.inputs[0]); L(s_, q_.inputs[6]); L(gr.outputs[2], q_.inputs[7]); L(q_.outputs[2], d_)
    lp = N.new("ShaderNodeLightPath"); ms = N.new("ShaderNodeMixShader"); L(lp.outputs["Is Camera Ray"], ms.inputs[0]); L(bg.outputs[0], ms.inputs[1]); L(b2.outputs[0], ms.inputs[2]); L(ms.outputs[0], out.inputs["Surface"]); return w

def build(light=False):
    M = mats(); rng = random.Random(12); R = dict(M=M, canopies=[], lamps=[], lights=[]); coll = bpy.context.scene.collection
    # ---------------- ground, roads, walks
    g = MB("ground"); quad(g, -420, -520, 420, 420, -.06, M["grass"])
    quad(g, -8, -230, 8, -8, 0, M["asph"]); quad(g, -230, -8, 230, 8, 0, M["asph"]); quad(g, -64, -330, -44, 62, .004, M["asph"]); quad(g, -44, -156, -8, -148, .0, M["asph"]); quad(g, -40, -148, -12, -116, .006, M["asph"])
    def walk(x0, y0, x1, y1):
        z = .15; quad(g, x0, y0, x1, y1, z, M["walk"]); c = hx("#b8b0a0")
        for q in ((x0, y0, x1, y0), (x1, y0, x1, y1), (x1, y1, x0, y1), (x0, y1, x0, y0)):
            g.face([V(q[0], q[1], -.02), V(q[2], q[3], -.02), V(q[2], q[3], z), V(q[0], q[1], z)], M["stone"], col=c)
    walk(8, -230, 12, -12); walk(-12, -116, -8, -12); walk(-12, -230, -8, -156); walk(8, -12, 230, -8); walk(-230 + 190, -12, -8, -8); walk(-40, 8, 230, 17.0); walk(-14, 17, 14, 18)
    quad(g, 12, -230, 60, -12, .10, M["walk"]); quad(g, -40, -116, -12, -12, .10, M["walk"]); quad(g, -40, -230, -12, -156, .10, M["walk"]); quad(g, -40, 17, 60, 60, .10, M["walk"])
    z = .012
    for y in range(-228, -12, 6):
        for x in (-4, 4): quad(g, x - .07, y, x + .07, y + 3, z, M["line"])
    for x in (-.16, .16): quad(g, x - .06, -230, x + .06, -14, z, M["yline"])
    for x in range(-226, 226, 6):
        if abs(x) > 11: quad(g, x, 3.93, x + 3, 4.07, z, M["line"]); quad(g, x, -4.07, x + 3, -3.93, z, M["line"])
    for s in (-1, 1):
        for d in (-.16, .16): quad(g, 12 * s if s > 0 else -230, d - .06, 230 if s > 0 else -12, d + .06, z, M["yline"])
    def zebra(y, x0=-7.6, x1=7.6, w=2.6):
        x = x0
        while x < x1: quad(g, x, y, x + .6, y + w, z + .003, M["line"]); x += 1.15
    zebra(-14.6); zebra(-62.0); R["zebra2"] = -62.0
    for x0 in (-13.6, 11.0):
        y = -7.6
        while y < 7.4: quad(g, x0, y, x0 + 2.6, y + .6, z, M["line"]); y += 1.15
    quad(g, .4, -16.2, 7.7, -15.7, z, M["line"]); quad(g, -7.7, -58.6, -.4, -58.1, z, M["line"]); quad(g, .4, -63.4, 7.7, -62.9, z, M["line"])
    for y in range(-326, 58, 8):   # highway lanes and edges
        for x in (-59, -49): quad(g, x - .08, y, x + .08, y + 4, z, M["line"])
    for x in (-63.4, -54.6, -53.4, -44.6): quad(g, x - .08, -330, x + .08, 60, z, M["line" if abs(x + 54) > 2 else "yline"])
    for x, y in ((2, -30), (-3, -46), (3, 2.5), (-9.5 + 4, -80), (2.2, -100)): g.lathe((x, y, .012), [(.36, 0), (.34, .006), (0, .006)], M["metal"], n=20)
    for k in range(14): x, y = rng.uniform(-7, 7), rng.uniform(-140, 6); w_, h_ = rng.uniform(.8, 2.5), rng.uniform(.8, 3); quad(g, x, y, x + w_, y + h_, .006, K.flat("patch", "#3c4150", rough=.9))
    for k in range(10):   # old skid marks at the junction
        a = rng.uniform(-.7, .7); x, y = rng.uniform(-6, 6), rng.uniform(-30, 4)
        for o in (0, 1.5):
            p = V(x + o * math.cos(a), y - o * math.sin(a), .016); d = V(math.sin(a), math.cos(a), 0) * rng.uniform(2, 5); n_ = V(math.cos(a), -math.sin(a), 0) * .09; g.face([p - n_, p + n_, p + d + n_, p + d - n_], K.flat("skid", "#262833", rough=1))
    # median + guard rails along the highway, verge grass strips in the city
    quad(g, -54.4, -330, -53.6, 60, .02, M["stone"], hx("#c8c0b0"))
    for x in (-64.3, -43.7):
        for y in range(-330, 60, 4): g.box((x, y, .35), (.1, .12, .8), M["metal"])
        g.box((x, -135, .62), (.05, 390, .26), M["trim"], col=hx("#b8c0c8"))
    g.build()
    # ---------------- the two sides of Main Street: party-wall blocks, shops at the ground floor
    b = MB("main_east"); y = -12.0; i = 0
    for d, f in ((14, 3), (11, 4), (16, 2), (12, 3), (15, 4), (12, 2), (18, 3), (13, 4), (16, 3), (14, 2), (18, 4), (16, 3), (16, 3), (20, 4)):
        building(b, M, 12, y - d, 12 + rng.uniform(15, 19), y, f, i * 3 + 1, rng, sides="wsn" , shop=i * 2, lod=0 if y > -120 else 1); y -= d; i += 1
        if y < -222: break
    b.build()
    b = MB("main_west"); y = -12.0; i = 0
    for d, f in ((15, 4), (12, 2), (14, 3), (17, 3), (11, 4), (15, 2), (20, 3)):
        building(b, M, -12 - rng.uniform(15, 18), y - d, -12, y, f, i * 3 + 2, rng, sides="esn", shop=i * 2 + 1, lod=0); y -= d; i += 1
    y = -158
    for d, f in ((18, 3), (16, 2), (20, 4), (16, 3)): building(b, M, -30, y - d, -12, y, f, i, rng, sides="esnw", shop=i, lod=1); y -= d; i += 1
    b.build()
    # side-street rows facing the cross street, and a second row behind Main for the fly-over
    b = MB("side_blocks")
    for (x0, x1, y0, y1, f, p, sd) in [(32, 48, -30, -12, 3, 4, "nsw"), (48, 64, -28, -12, 4, 7, "nsw"), (64, 84, -30, -12, 2, 1, "nsw"), (31, 47, -60, -34, 2, 8, "nsew"), (32, 50, -92, -64, 3, 0, "nsew"), (31, 48, -125, -96, 2, 5, "nsew"),
                                          (16, 30, 19, 36, 3, 2, "sew"), (30, 48, 19, 38, 4, 3, "sew"), (48, 66, 19, 36, 2, 5, "sew"), (66, 90, 19, 38, 4, 0, "sew"), (-30, -16, 19, 36, 3, 8, "sew"), (-40, -30, 19, 33, 2, 4, "sew")]:
        building(b, M, x0, y0, x1, y1, f, p, rng, sides=sd, lod=1)
    b.build()
    # ---------------- the Traffic Department
    R.update(hq(M, rng))
    # ---------------- skyline: towers behind HQ and to the sides, in haze
    b = MB("towers"); tw = [(-34, 92, 16, 46), (-12, 120, 18, 74), (10, 100, 15, 58), (30, 128, 20, 88), (52, 96, 16, 52), (76, 130, 22, 70), (-62, 124, 20, 62), (-90, 100, 18, 44), (100, 105, 18, 48), (-118, 140, 24, 66), (128, 150, 24, 76), (4, 170, 24, 104), (-44, 180, 24, 92), (60, 185, 26, 98)]
    for k, (x, y, w, h) in enumerate(tw): tower(b, M, x, y, w, h, k, rng)
    for k in range(16): x = -150 + k * 22 + rng.uniform(-4, 4); tower(b, M, x, 235 + rng.uniform(0, 50), 18, rng.uniform(35, 80), k, rng)
    for k in range(12): tower(b, M, 70 + rng.uniform(0, 60), -220 + k * 18, 15, rng.uniform(14, 34), k, rng)     # east of town
    b.build()
    # ---------------- car lot with a billboard, bunting, highway furniture
    b = MB("lot_etc"); billboard(b, M, -26, -115.5, "bill0", 11, 4.9, 5.6, 0); billboard(b, M, -40.5, -60, "bill1", 10, 4.4, 8.5, math.radians(-38)); billboard(b, M, 22, -54, "bill2", 9, 4, 17.6, math.radians(-62))
    for k in range(5): xa, xb = -40 + k * 5.6, -40 + (k + 1) * 5.6; b.cyl((xa, -148.5, 0), (xa, -148.5, 4.2), .05, .05, M["metal"], n=6); bunting(b, M, V(xa, -148.5, 4.1), V(xb, -148.5, 4.1), k)
    b.cyl((-12.2, -148.5, 0), (-12.2, -148.5, 4.2), .05, .05, M["metal"], n=6)
    for x in (-65.5, -42.8): b.cyl((x, -70, 0), (x, -70, 7.6), .2, .16, M["metal"], n=10)
    b.box((-54.1, -70, 7.2), (23, .3, .3), M["metal"]); b.box((-54.1, -70, 6.2), (23, .3, .2), M["metal"])
    b.box((-54.1, -70.2, 6.9), (11.4, .12, 3.5), M["metal"]); m = simg("welcome"); b.face([V(-59.7, -70.28, 5.2), V(-48.5, -70.28, 5.2), V(-48.5, -70.28, 8.6), V(-59.7, -70.28, 8.6)], m, uv=[(0, 0), (1, 0), (1, 1), (0, 1)])
    # ---------------- traffic island
    b.lathe((0, 0, 0), [(2.6, 0), (2.6, .17), (2.5, .2), (2.1, .2)], M["stone"], n=40, col=hx("#d8cfba")); b.lathe((0, 0, 0), [(2.1, .2), (0, .2)], M["walk"], n=40)
    for k in range(20):
        a0, a1 = 2 * math.pi * k / 20, 2 * math.pi * (k + 1) / 20; c = hx("#f2c22a") if k % 2 else hx("#2a2730"); b.face([V(2.61 * math.cos(a0), 2.61 * math.sin(a0), .02), V(2.61 * math.cos(a1), 2.61 * math.sin(a1), .02), V(2.61 * math.cos(a1), 2.61 * math.sin(a1), .17), V(2.61 * math.cos(a0), 2.61 * math.sin(a0), .17)], M["paint"], col=c)
    for k, (x, y, rz, w) in enumerate([(-1.5, .9, .25, 1.15), (-.95, 1.25, -.1, 1.1), (1.35, 1.0, -.3, 1.2), (1.0, 1.45, .12, 1.1)]): post_sign(b, M, x, y, "fail%d" % k, w, w * .6, z=[1.55, 2.5, 1.7, 2.75][k], rz=rz, z0=.2)
    for k, (x, y) in enumerate([(-1.9, -.4), (1.95, -.3), (-1.6, -1.2), (1.7, -1.15)]): cone(b, M, x, y, .2)
    # ---------------- walks: furniture
    for k, y in enumerate(range(-24, -225, -22)):
        for s in (-1, 1):
            if s < 0 and -152 < y < -114: continue
            p = lamp_post(b, M, s * 8.5, y, -s); R["lamps"].append(p)
    for x in (-34, 24, 46): R["lamps"].append(lamp_post(b, M, x, 8.6, 1))
    for (x, y) in ((9.0, -36.5), (-9, -20.5), (9, -70), (-9, -54), (9, -112), (-9.2, 9.2)): hydrant(b, M, x, y)
    for (x, y) in ((9.2, -49.5), (-9.2, -33), (9.2, -88)): mailbox(b, M, x, y)
    for (x, y, r_) in ((10.9, -42, -math.pi / 2), (-10.9, -44, math.pi / 2), (10.9, -64, -math.pi / 2), (-10.9, -74, math.pi / 2), (-8, 12.5, 0), (8, 12.5, 0)): bench(b, M, x, y, r_)
    for (x, y) in ((9.3, -55.5), (-9.4, -27), (9.3, -78), (-9.3, -66), (6.4, 11.2), (-6.4, 11.2)):
        b.lathe((x, y, .15), [(.26, 0), (.30, .85), (.33, .87), (.31, .95), (.12, 1.05), (0, 1.05)], M["paint"], n=16, col=hx("#3a6a4a"))
    post_sign(b, M, 8.7, -84, "limit", .9, 1.17, z=2.7); post_sign(b, M, -8.7, -96, "limit", .9, 1.17, z=2.7)
    post_sign(b, M, -8.7, -13, "stop", .9, .9, z=2.5) if False else None
    for s in (-1, 1):   # traffic light masts over the zebra at y = -62 and the junction
        for (yy) in (-58.4, -11.2): b.cyl((s * 8.6, yy, .1), (s * 8.6, yy, 5.6), .11, .08, M["paint"], n=10, col=hx("#2f4a44")); b.cyl((s * 8.6, yy, 5.45), (s * 3.2, yy, 5.75), .06, .05, M["paint"], n=8, col=hx("#2f4a44"))
    b.build()
    for (x, y, rz) in ((3.4, -58.4, 0), (-3.4, -58.4, 0), (3.4, -11.2, 0), (-3.4, -11.2, 0)):
        o, ls = traffic_light(M, "tl%d" % len(R["lights"])); o.location = (x, y - .12, 5.0); o.rotation_euler = (0, 0, rz); R["lights"].append(ls); set_light(ls, 2)
    # ---------------- trees and hills
    for k, y in enumerate(range(-17, -222, -15)):
        for s in (-1, 1):
            if s < 0 and -154 < y < -112: continue
            if abs(y + 62) < 5 or abs(y + 32) < 4 and s > 0: continue
            R["canopies"].append(tree(s * 9.6, y - (4 if s > 0 else 0), 5.0 + (k % 3) * .5, k + (s > 0) * 3, s=.82))
    for k, (x, y) in enumerate([(-11.5, 12.2), (11.5, 12.2), (-20, 13), (21, 13), (33, 13), (-30, 13.5)]): R["canopies"].append(tree(x, y, 5.4, k, s=.9))
    for k in range(34): y = -320 + k * 11.5 + rng.uniform(-3, 3); R["canopies"].append(tree(-70 - rng.uniform(0, 14), y, rng.uniform(5, 8), k, z=-.05, s=rng.uniform(1.0, 1.7)))
    for k in range(12): R["canopies"].append(tree(-41.8, -320 + k * 13, rng.uniform(4.5, 6), k + 1, z=-.05, s=1.0))
    HM = K.flat("hill", "#6f9a52", rough=1.0); hb = MB("hills")
    for k, (x, y, r_, h_) in enumerate([(-190, -40, 80, 26), (-230, 90, 110, 44), (-170, 190, 90, 34), (-200, -190, 90, 30), (-150, -300, 70, 22), (190, 260, 110, 40), (0, 360, 160, 46), (-120, 330, 120, 50), (220, 60, 80, 24), (190, -200, 90, 26), (60, -420, 140, 34), (-60, -430, 120, 30)]): hb.ball((x, y, -2), r_, HM, n=26, sz=(1, 1, h_ / r_))
    hb.build()
    return R

def bunting(b, M, p, q, k):
    cs = [hx(c) for c in ("#d8342a", "#f6c945", "#2a7f78", "#f4ead2", "#3a58a8")]; n = 9
    for i in range(n):
        t0, t1 = i / n, (i + 1) / n; sag = lambda t: V(0, 0, -.7 * 4 * t * (1 - t)); a, c = p.lerp(q, t0) + sag(t0), p.lerp(q, t1) + sag(t1); m = (a + c) / 2 + V(0, 0, -.42); b.face([a, m, c], M["awn"], col=cs[(i + k) % 5]); b.face([a, c, m], M["awn"], col=cs[(i + k) % 5])
def billboard(b, M, x, y, img, w, h, z, rz):
    R = Matrix.Rotation(rz, 3, "Z"); c = V(x, y, z + h / 2); m = simg(img, night_emit=.5)
    b.face([c + R @ V(sx * w / 2, -.13, sz * h / 2) for sx, sz in ((-1, -1), (1, -1), (1, 1), (-1, 1))], m, uv=[(0, 0), (1, 0), (1, 1), (0, 1)]); b.box(c, (w + .3, .2, h + .3), M["metal"], R=R); b.box(c + R @ V(0, -.6, -h / 2 - .2), (w, 1.0, .08), M["metal"], R=R)
    for s in (-.35, .35): p = c + R @ V(s * w, .3, 0); b.cyl((p.x, p.y, z - (z if z < 10 else 4.2)), (p.x, p.y, z + h * .8), .16, .16, M["metal"], n=8)
def tower(b, M, x, y, w, h, k, rng):
    cs = ["#7fa6c8", "#c88a68", "#9ab4c4", "#d8c4a0", "#6f93b8", "#b87058"]; c = hx(cs[k % 6]); tr = hx("#e8e0cc"); x0, x1, y0, y1 = x - w / 2, x + w / 2, y - w / 2, y + w / 2; nf = int(h / 4); nb = int(w / 3)
    for (o, u) in ((V(x0, y0, 0), V(1, 0, 0)), (V(x0, y1, 0), V(0, -1, 0)), (V(x1, y0, 0), V(0, 1, 0))):
        n = u.cross(V(0, 0, 1)); b.face([o, o + u * w, o + u * w + V(0, 0, h), o + V(0, 0, h)], M["trim"], col=c)
        for f in range(nf):
            for i in range(nb):
                a = o + u * (w * (i + .14) / nb) + V(0, 0, f * 4 + 1.1) + n * .05; d = u * (w * .72 / nb); b.face([a, a + d, a + d + V(0, 0, 2.3), a + V(0, 0, 2.3)], M["glass"], uv=[(0, 0), (1, 0), (1, 1), (0, 1)], col=(rng.random(), rng.random(), 0))
        for i in range(0, nb + 1, 2): p = o + u * (w * i / nb) + n * .15; b.face([p - u * .2, p + u * .2, p + u * .2 + V(0, 0, h), p - u * .2 + V(0, 0, h)], M["trim"], col=tuple(v * .85 for v in c))
    b.box((x, y, h + .5), (w + .8, w + .8, 1), M["trim"], col=tr)
    if k % 3 == 0: b.box((x, y, h + 3), (w * .6, w * .6, 4), M["trim"], col=c); b.cyl((x, y, h + 5), (x, y, h + 13), .25, .05, M["metal"], n=6)
    elif k % 3 == 1: b.cyl((x, y, h + 1), (x, y, h + 9), w * .42, .1, M["trim"], n=4, col=hx("#4f8f88"), smooth=False)

def hq(M, rng):
    """royal-blue painted brick, cream trim; door + balcony + the big counter sign, all on the centre axis"""
    R = {}; b = MB("hq"); wc, tc = hx("#2f5fc0"), hx("#f4e9cc"); Y0 = 17.0; W = 26; gh = 4.6; fh = 3.6; top = gh + 3 * fh; wall = M["pbrick"]
    for (a, w_) in ((-13, 8.2), (4.8, 8.2)): facade(b, M, V(a, Y0, .15), (1, 0, 0), w_, 3, gh, fh, wall, wc, tc, rng, bay=2.7, ww=1.4, wh=2.1)
    for (a, w_) in ((-13, 8.2), (4.8, 8.2)):   # ground-floor arched windows on the wings
        for k in range(3):
            cx = a + w_ * (k + .5) / 3; b.box((cx, Y0 - .04, 2.1), (1.7, .16, 2.7), M["trim"], col=tc); b.face([V(cx - .68, Y0 - .13, .95), V(cx + .68, Y0 - .13, .95), V(cx + .68, Y0 - .13, 3.25), V(cx - .68, Y0 - .13, 3.25)], M["glass"], uv=[(0, 0), (1, 0), (1, 1), (0, 1)], col=(rng.random() * .8, rng.random(), .3)); b.box((cx, Y0 - .15, 2.1), (.06, .04, 2.3), M["trim"], col=tc); b.box((cx, Y0 - .15, 2.2), (1.36, .04, .06), M["trim"], col=tc)
    # centre bay stands forward .9 m: door, balcony, sign, then a clock gable
    Yc = Y0 - .9; ht = 17.6
    for q in ([V(-4.8, Yc, .15), V(4.8, Yc, .15), V(4.8, Yc, ht), V(-4.8, Yc, ht)], [V(-4.8, Y0, .15), V(-4.8, Yc, .15), V(-4.8, Yc, ht), V(-4.8, Y0, ht)], [V(4.8, Yc, .15), V(4.8, Y0, .15), V(4.8, Y0, ht), V(4.8, Yc, ht)]): b.face(q, wall, col=wc)
    for sx in (-1, 1): b.box((sx * 4.55, Yc - .08, ht / 2), (.7, .3, ht), M["trim"], col=tc)
    b.box((0, Yc - .14, gh), (10, .4, .4), M["trim"], col=tc); b.box((0, Yc - .2, ht), (10.4, .6, .55), M["trim"], col=tc)
    b.box((0, Yc - .03, 1.9), (3.2, .2, 3.5), M["trim"], col=tc)
    for sx in (-1, 1): b.box((sx * .66, Yc - .16, 1.6), (1.24, .08, 2.8), M["wood"], col=hx("#9a4a2a")); b.face([V(sx * .66 - .4, Yc - .21, 1.5), V(sx * .66 + .4, Yc - .21, 1.5), V(sx * .66 + .4, Yc - .21, 2.7), V(sx * .66 - .4, Yc - .21, 2.7)], M["glass"], uv=[(0, 0), (1, 0), (1, 1), (0, 1)], col=(.2, .5, 0)); b.cyl((sx * .16, Yc - .26, 1.2), (sx * .16, Yc - .26, 1.6), .025, .025, M["chrome"], n=8)
    for k in range(3): b.box((0, Yc - .5 - k * .35, .40 - k * .10), (4.4 + k * .5, .4, .5 - .0), M["stone"], col=hx("#e0d6c0"))
    m = simg("hq", night_emit=.7); b.face([V(-2.6, Yc - .36, 3.75), V(2.6, Yc - .36, 3.75), V(2.6, Yc - .36, 4.3), V(-2.6, Yc - .36, 4.3)], m, uv=[(0, 0), (1, 0), (1, 1), (0, 1)]); b.box((0, Yc - .2, 4.02), (5.3, .3, .68), M["dark"])
    # balcony: slab, brackets, railing; a lit doorway behind the chief
    bz = 4.95; R["balc"] = V(0, Yc - .85, bz + .12); b.box((0, Yc - .8, bz), (4.4, 1.7, .24), M["stone"], col=hx("#efe4cc"))
    for sx in (-1, 1): b.box((sx * 1.7, Yc - .5, bz - .35), (.25, .9, .5), M["trim"], col=tc)
    rl = M["paint"]; rc = hx("#1c2430"); yr = Yc - 1.58
    for k in range(23): x = -2.1 + k * 4.2 / 22; b.cyl((x, yr, bz + .12), (x, yr, bz + .82), .018, .018, rl, n=6, col=rc)
    for k in range(7):
        for sx in (-1, 1): y = yr + k * .25; b.cyl((sx * 2.1, y, bz + .12), (sx * 2.1, y, bz + .82), .018, .018, rl, n=6, col=rc)
    b.box((0, yr, bz + .86), (4.3, .09, .07), M["paint"], col=hx("#c8963a"))
    for sx in (-1, 1): b.box((sx * 2.1, Yc - .8, bz + .86), (.09, 1.6, .07), M["paint"], col=hx("#c8963a"))
    b.box((0, Yc - .02, bz + 1.35), (2.1, .16, 2.6), M["trim"], col=tc); b.face([V(-.9, Yc - .11, bz + .15), V(.9, Yc - .11, bz + .15), V(.9, Yc - .11, bz + 2.5), V(-.9, Yc - .11, bz + 2.5)], K.flat("hq_room", "#6a4a34", rough=.9, emit=.12, night_emit=1.6))
    for sx in (-1, 1): b.box((sx * 1.45, Yc - .14, bz + 1.3), (.8, .07, 2.4), M["wood"], col=hx("#e8d8b0"))
    # the sign: red-orange marquee box, cream letters, digit window, bulbs all round
    sz0, sz1 = 8.55, 14.2; ys = Yc - .75; b.box((0, Yc - .38, (sz0 + sz1) / 2), (7.6, .74, sz1 - sz0), M["paint"], col=hx("#c22f1c")); b.box((0, ys + .0, (sz0 + sz1) / 2), (7.2, .06, sz1 - sz0 - .4), M["paint"], col=hx("#e0432a"))
    m = simg("marquee", emit=.12, night_emit=.9); b.face([V(-3.35, ys - .04, 12.35), V(3.35, ys - .04, 12.35), V(3.35, ys - .04, 13.85), V(-3.35, ys - .04, 13.85)], m, uv=[(0, 0), (1, 0), (1, 1), (0, 1)])
    b.box((0, ys - .02, 10.55), (4.6, .12, 3.35), M["chrome"]); b.box((0, ys - .05, 10.55), (4.35, .12, 3.1), M["dark"]); R["num_c"] = V(0, ys - .13, 10.55); R["num_s"] = (4.1, 2.9)
    for sx in (-1, 1):
        b.cyl((sx * 2.8, Yc, 14.2), (sx * 2.8, Yc - .5, 14.2), .08, .08, M["metal"], n=8)
        b.box((sx * 3.0, ys - .06, 10.5), (.5, .06, 2.6), M["paint"], col=hx("#f6c945"))
    b.box((0, ys - .25, sz1 + .12), (7.9, .9, .24), M["trim"], col=tc); b.box((0, ys - .25, sz0 - .1), (7.9, .6, .2), M["trim"], col=tc)
    # gable with a clock
    b.face([V(-4.9, Yc - .25, ht + .25), V(4.9, Yc - .25, ht + .25), V(0, Yc - .25, ht + 3.1)], M["trim"], col=tc); b.face([V(-4.2, Yc - .3, ht + .5), V(4.2, Yc - .3, ht + .5), V(0, Yc - .3, ht + 2.75)], wall, col=wc); b.face([V(-4.9, Yc - .25, ht + .25), V(0, Yc - .25, ht + 3.1), V(0, Y0 + 2, ht + 3.1), V(-4.9, Y0 + 2, ht + .25)], M["trim"], col=hx("#a8b4bc")); b.face([V(0, Yc - .25, ht + 3.1), V(4.9, Yc - .25, ht + .25), V(4.9, Y0 + 2, ht + .25), V(0, Y0 + 2, ht + 3.1)], M["trim"], col=hx("#a8b4bc"))
    b.lathe((0, Yc - .3, 16.25 - .1), [(.95, 0), (.95, -.12), (.85, -.14)], M["chrome"], n=30, axis="y"); b.lathe((0, Yc - .3, 16.15), [(.85, -.12), (0, -.12)], K.flat("clock", "#fff6dc", rough=.4, emit=.1, night_emit=1.2), n=30, axis="y"); b.box((.0, Yc - .45, 16.42), (.07, .03, .6), M["dark"]); b.box((.2, Yc - .45, 16.15), (.45, .03, .07), M["dark"])
    # roof, back, sides
    for s_, o, u in (("w", V(-13, 34, .15), (0, -1, 0)), ("e", V(13, Y0, .15), (0, 1, 0))): facade(b, M, o, u, 17, 3, gh, fh, wall, wc, tc, rng, bay=3.2, lod=1)
    b.face([V(-13, Y0, top + .1), V(13, Y0, top + .1), V(13, 34, top + .1), V(-13, 34, top + .1)], M["roofw"], col=hx("#d8d2c4")); b.box((0, Y0 + .1, top + .5), (26, .4, .9), wall, col=wc); b.box((0, Y0 + .1, top + 1.0), (26.4, .6, .16), M["trim"], col=tc)
    for sx in (-1, 1): b.box((sx * 12.8, 25.5, top + .5), (.4, 17, .9), wall, col=wc)
    # plaza planters + flag poles
    for sx in (-1, 1):
        b.cyl((sx * 6.9, 13.2, .15), (sx * 6.9, 13.2, 10.8), .08, .05, M["chrome"], n=10); b.ball((sx * 6.9, 13.2, 10.9), .12, M["paint"], col=hx("#d8a83a"), n=10)
        C.rb(b, (sx * 3.6, 14.6, .48), (1.6, .8, .66), M["stone"], .08, col=hx("#d8ccb4"))
        for k in range(16): a = k * 2.4; b.ball((sx * 3.6 + .62 * math.cos(a) * (k % 3) / 2, 14.6 + .24 * math.sin(a), .88 + .1 * (k % 2)), .17, leaf_mat(), col=hx("#5a9438"), n=8); b.ball((sx * 3.6 + .6 * math.cos(a * 1.3), 14.45 + .22 * math.sin(a * 1.7), 1.06 + .05 * (k % 3)), .06, M["paint"], col=hx(["#e8443a", "#f6c945", "#f4f0e6"][k % 3]), n=6)
    b.build()
    # flags: gridded cloth, waved per frame
    R["flags"] = []
    for sx in (-1, 1):
        f = MB("flag"); f.grid([[V(0, 0, 0) for i in range(15)] for j in range(9)], M["awn"], col=hx("#e0432a") if sx < 0 else hx("#f6c945")); o = f.build(); o.location = (sx * 6.9, 13.2, 9.2); R["flags"].append(o); so = o.modifiers.new("s", "SOLIDIFY"); so.thickness = .01
    # bulbs (two materials chase each other)
    bm = [K.flat("bulb%d" % i, "#ffe49a", rough=.3, emit=1.2) for i in (0, 1)]; bb = MB("bulbs"); pts = []
    for k in range(17): x = -3.6 + 7.2 * k / 16; pts += [(x, sz1 - .12), (x, sz0 + .12)]
    for k in range(1, 12): z = sz0 + .12 + (sz1 - sz0 - .24) * k / 12; pts += [(-3.6, z), (3.6, z)]
    for k, (x, z) in enumerate(pts): bb.ball((x, ys - .09, z), .085, bm[k // 2 % 2 if k < 34 else k % 2], n=8)
    bb.build(); R["bulbs"] = bm
    # split-flap digit: fixed halves + a falling flap
    R["flap"] = flaps(R["num_c"], *R["num_s"]); return R

def flaps(c, w, h):
    """top half (next number), bottom half (current), and one flap that falls from top to bottom"""
    out = {}
    for nm, (v0, v1), zz in (("top", (.5, 1), (0, h / 2)), ("bot", (0, .5), (-h / 2, 0))):
        b = MB("num_" + nm); m = K.img_mat("num_" + nm, sign_png("n0"), rough=.5, emit=.35, night_emit=.6, haze=False); b.face([V(-w / 2, 0, zz[0]), V(w / 2, 0, zz[0]), V(w / 2, 0, zz[1]), V(-w / 2, 0, zz[1])], m, uv=[(0, v0), (1, v0), (1, v1), (0, v1)]); o = b.build(); o.location = c; out[nm] = (o, m)
    e = bpy.data.objects.new("flap_piv", None); bpy.context.scene.collection.objects.link(e); e.location = c + V(0, -.03, 0)
    b = MB("flap"); mf = K.img_mat("num_ff", sign_png("n0"), rough=.5, emit=.35, night_emit=.6, haze=False); mk = K.img_mat("num_fb", sign_png("n0"), rough=.5, emit=.35, night_emit=.6, haze=False)
    b.face([V(-w / 2, -.004, 0), V(w / 2, -.004, 0), V(w / 2, -.004, h / 2), V(-w / 2, -.004, h / 2)], mf, uv=[(0, .5), (1, .5), (1, 1), (0, 1)])
    b.face([V(w / 2, .004, 0), V(-w / 2, .004, 0), V(-w / 2, .004, h / 2), V(w / 2, .004, h / 2)], mk, uv=[(1, .5), (0, .5), (0, 0), (1, 0)])
    o = b.build(parent=e); out["flap"] = (e, o, mf, mk); return out
def set_number(R, cur, nxt, t):
    """t 0..1: the flap carrying cur's top half falls and shows nxt's bottom half"""
    F = R["flap"]; im = lambda n: bpy.data.images.load(sign_png("n" + str(n)), check_existing=True)
    def si(m, n): [x for x in m.node_tree.nodes if x.type == "TEX_IMAGE"][0].image = im(n)
    si(F["top"][1], nxt if t > 0 else cur); si(F["bot"][1], cur if t < 1 else nxt); e, o, mf, mk = F["flap"]; si(mf, cur); si(mk, nxt); o.hide_render = not (0 < t < 1); e.rotation_euler = (math.pi * min(1, max(0, t)) ** 1.6, 0, 0)

def wind(R, f, k=1.0):
    """air: canopies lean and shiver, flags ripple. k = strength (1 = a breeze)"""
    t = f / 24.0
    for c in R["canopies"]:
        p = c["ph"]; a = .035 * math.sin(t * 1.5 + p) + .015 * math.sin(t * 3.7 + p * 2.3); c.rotation_euler[0] = a * k; c.rotation_euler[1] = k * (.05 * math.sin(t * 1.2 + p * 1.4) + .012 * math.sin(t * 5.1 + p)) + .06 * max(0, k - 1); c.delta_location = (k * .10 * math.sin(t * 1.2 + p * 1.4) + .12 * max(0, k - 1), 0, 0)
    for i_, o in enumerate(R["flags"]):
        vs = o.data.vertices
        for j in range(9):
            for i in range(15):
                u = i / 14; v = j / 8; vs[j * 15 + i].co = (2.1 * u, (.10 + .12 * min(k, 2.2)) * u * math.sin(u * 7 - t * 8 + i_ + v * .8), 1.35 * v - .25 * u * u + .05 * u * math.sin(u * 5 - t * 7))
        o.data.update()
