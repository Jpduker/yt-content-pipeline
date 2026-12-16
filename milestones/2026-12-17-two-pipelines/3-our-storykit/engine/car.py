"""The town's cars, all code-built: a lofted body with real wheel arches, hollow cabin (dash, seats, steering wheel), chrome,
lights, door lines. Local axes: +Y forward, driver on the LEFT (-X), wheels on z = 0. Styles: sedan, hatch, van.
Car(...) -> root empty; .wheels spin by distance, .steer turns the front pair and the steering wheel, .spike can be shown."""
import bpy, math, random
from mathutils import Vector, Matrix, Euler
import meshkit as K
from meshkit import MB, V, lin

STY = {
    # L: half length; top/w tables over y; cabin opening yb..yf (belt), roof yr0..yr1, zr roof height, belt height
    "sedan": dict(top=[(-2.25, .62), (-2.2, .78), (-2.02, .90), (-1.25, .94), (.86, .94), (1.5, .91), (2.0, .84), (2.2, .72), (2.26, .58)],
                  w=[(-2.25, .62), (-2.15, .80), (-1.8, .90), (-1.3, .94), (0, .95), (1.3, .94), (1.8, .90), (2.15, .80), (2.26, .62)],
                  cab=(-1.18, .86), roof=(-.82, .32), zr=1.70, belt=.94, wh=(1.40, -1.36), rear="deck"),
    "hatch": dict(top=[(-1.95, .62), (-1.92, .80), (-1.86, .92), (-1.3, .95), (.86, .95), (1.4, .92), (1.78, .85), (1.95, .72), (2.0, .58)],
                  w=[(-1.95, .74), (-1.88, .86), (-1.5, .92), (0, .95), (1.2, .93), (1.6, .89), (1.9, .78), (2.0, .62)],
                  cab=(-1.80, .86), roof=(-1.52, .34), zr=1.74, belt=.95, wh=(1.24, -1.22), rear="hatch"),
    "van": dict(top=[(-2.4, .70), (-2.36, 1.0), (-2.3, 1.02), (1.30, 1.02), (1.75, .98), (2.05, .88), (2.12, .70)],
                w=[(-2.4, .90), (-2.3, .97), (0, 1.0), (1.4, .98), (1.8, .92), (2.12, .74)],
                cab=(-2.26, 1.30), roof=(-2.2, .72), zr=2.15, belt=1.02, wh=(1.42, -1.45), rear="van"),
}
WR = 0.36


def lerp_tab(t, x):
    if x <= t[0][0]: return t[0][1]
    for (a, b), (c, d) in zip(t, t[1:]):
        if x <= c: k = (x - a) / (c - a); return b + (d - b) * k
    return t[-1][1]


def smooth_tab(t, x, r=0.05):
    return (lerp_tab(t, x - r) + lerp_tab(t, x) * 2 + lerp_tab(t, x + r)) / 4


BUL = [(0.0, .95), (.10, .985), (.35, 1.0), (.62, 1.0), (.80, .985), (.92, .955), (1.0, .915)]


def paint(hexc):
    return K.flat("paint_" + hexc, hexc, rough=0.38, coat=0.35, spec=0.35)


def body(name, style, color, taxi=False, two_tone=None, hero=False):
    st = STY[style]; b = MB(name); P_ = paint(color)
    CH = K.flat("chrome", "#dfe4ea", rough=0.16, metal=1.0); DK = K.flat("car_dark", "#17171c", rough=0.7); IN = K.flat("car_seat", "#8a4a2c", rough=0.6); IN2 = K.flat("car_dash", "#2a2d38", rough=0.6)
    CR = K.flat("car_cream", "#efe3c8", rough=0.5); RB = K.flat("car_line", "#141018", rough=1.0)
    HL = K.flat("headlight", "#fff3d0", rough=0.1, emit=0.35, night_emit=3.5); TL = K.flat("taillight", "#d4141c", rough=0.2, emit=0.25, night_emit=2.0); GL = K.clear_glass()
    AM = K.flat("amber", "#ff9a1e", rough=0.3, emit=0.2)
    y0, y1 = st["top"][0][0], st["top"][-1][0]; AR = WR + 0.075; zb0 = .27
    ys = set(); y = y0
    while y < y1: ys.add(round(y, 3)); y += 0.10
    for tab in ("top", "w"): ys |= {round(p[0], 3) for p in st[tab]}
    for wy in st["wh"]:
        for i in range(0, 17): ys.add(round(wy - AR * math.cos(math.pi * i / 16), 3))
    ys |= {round(st["cab"][0], 3), round(st["cab"][1], 3)}; ys = sorted(ys)
    def W(y): return smooth_tab(st["w"], y)
    def T(y): return smooth_tab(st["top"], y)
    def ZB(y):
        z = zb0 + (0.12 if y > y1 - .16 or y < y0 + .12 else 0)
        for wy in st["wh"]:
            d = abs(y - wy)
            if d < AR + 1e-6: z = max(z, WR + math.sqrt(max(0.0, AR * AR - d * d)))
        return z
    def side(y, t): return W(y) * K_bul(t)
    def K_bul(t): return lerp_tab(BUL, t)
    rows_t = [p[0] for p in BUL]
    inner = 0.86
    for sx in (-1, 1):
        sheet = [[V(sx * side(y, t), y, ZB(y) + (T(y) - ZB(y)) * t) for t in rows_t] for y in ys]
        if sx > 0: sheet = [r[::-1] for r in sheet]
        b.grid(sheet[::-1] if sx > 0 else sheet[::-1], P_)
        # arch lips + dark wells
        for wy in st["wh"]:
            lip = []
            for i in range(17):
                a = math.pi * i / 16; yy = wy - AR * math.cos(a); zz = WR + AR * math.sin(a); x = side(yy, 0.0)
                lip.append([V(sx * (x + .004), yy, zz), V(sx * (x + .022), wy - (AR + .035) * math.cos(a), WR + (AR + .035) * math.sin(a)), V(sx * (x - .30), yy, zz)])
            b.grid([[l[0], l[1]] for l in lip], P_); b.grid([[l[2], l[0]] for l in lip], DK)
            b.face([l[2] for l in lip] + [V(sx * .62, wy + AR, .2), V(sx * .62, wy - AR, .2)], DK)
    cy0, cy1 = st["cab"]
    # hood and deck (closed top), open over the cabin
    def top_sheet(a_, b_):
        yy = [y for y in ys if a_ - 1e-6 <= y <= b_ + 1e-6]; ks = [-1, -.97, -.8, -.5, -.2, 0, .2, .5, .8, .97, 1]
        b.grid([[V(W(y) * .915 * k, y, T(y) + .045 * (1 - k * k)) for k in ks] for y in yy], P_)
    top_sheet(cy1, y1)
    if st["rear"] == "deck": top_sheet(y0, cy0)
    else: top_sheet(y0, cy0)
    # nose and tail caps
    for ye, sgn in ((y1, 1), (y0, -1)):
        ts = rows_t
        for t0, t1 in zip(ts, ts[1:]):
            z0, z1 = ZB(ye) + (T(ye) - ZB(ye)) * t0, ZB(ye) + (T(ye) - ZB(ye)) * t1; w0, w1 = side(ye, t0), side(ye, t1)
            q = [V(w0, ye, z0), V(-w0, ye, z0), V(-w1, ye, z1), V(w1, ye, z1)]; b.face(q if sgn > 0 else q[::-1], P_)
    # underside
    b.face([V(-.85, y0 + .1, .26), V(.85, y0 + .1, .26), V(.85, y1 - .1, .26), V(-.85, y1 - .1, .26)][::-1], DK)
    # ---- cabin tub
    belt = st["belt"]; fl = .34
    yy = [y for y in ys if cy0 - 1e-6 <= y <= cy1 + 1e-6]
    for sx in (-1, 1):
        capr = [[V(sx * W(y) * .915, y, T(y)), V(sx * W(y) * inner, y, T(y) + .012)] for y in yy]; b.grid([r if sx < 0 else r[::-1] for r in capr], P_)
        wall = [[V(sx * W(y) * inner, y, T(y) + .012), V(sx * W(y) * inner, y, fl)] for y in yy]; b.grid([r if sx < 0 else r[::-1] for r in wall], CR if hero else IN2)
    b.face([V(-.82, cy0, fl), V(.82, cy0, fl), V(.82, cy1, fl), V(-.82, cy1, fl)], IN2)
    b.face([V(-.82, cy1 - .02, fl), V(.82, cy1 - .02, fl), V(.82, cy1 - .02, belt + .03), V(-.82, cy1 - .02, belt + .03)][::-1], IN2)
    b.face([V(-.82, cy0 + .02, fl), V(.82, cy0 + .02, fl), V(.82, cy0 + .02, belt + .02), V(-.82, cy0 + .02, belt + .02)], IN2)
    # dash: a rounded padded shelf + instrument pod in front of the wheel + glove box line, vents
    dz = belt - .02
    prof = [(cy1 - .02, dz + .02), (cy1 - .22, dz + .05), (cy1 - .34, dz + .02), (cy1 - .38, dz - .06), (cy1 - .34, dz - .24), (cy1 - .2, dz - .30)]
    b.grid([[V(x, py, pz) for py, pz in prof] for x in (-.80, -.4, 0, .4, .80)], IN2)
    b.box((-.42, cy1 - .32, dz + .045), (.40, .16, .11), IN2); b.box((.0, cy1 - .365, dz - .08), (.24, .03, .12), CH); b.box((.0, cy1 - .383, dz - .08), (.2, .01, .08), K.flat("radio", "#2b2620", emit=0.0))
    for x in (-.52, -.32): b.lathe((x, cy1 - .402, dz + .05), [(.0, 0), (.036, 0.0)], K.flat("gauge", "#f4ead0", emit=.15, night_emit=1.4), n=14, axis="y")
    b.box((.42, cy1 - .372, dz - .1), (.34, .012, .012), CH)
    # seats (fronts + a bench), leather with a cream piping
    def seat(x, y, w, bench=False):
        for (c, s) in (((x, y + .02, fl + .24), (w, .56, .20)), ((x, y - .30, fl + .62), (w, .17, .78))):
            rb(b, c, s, IN, .06)
        if not bench: rb(b, (x, y - .32, fl + 1.02), (.26, .10, .17), IN, .045)
    sy = cy1 - 1.20
    if not hero: seat(-.42, sy, .50)
    seat(.42, sy, .50)
    if st["rear"] != "van" and cy0 < -1.0: seat(0, max(cy0 + .42, sy - .80), 1.36, True)
    # ---- greenhouse
    r0, r1 = st["roof"]; zr = st["zr"]; wr = .74 if style != "van" else .88; wb = W(0) * .90
    cor = {}
    for sx in (-1, 1):
        cor[(sx, "f")] = (V(sx * W(cy1) * .90, cy1 - .03, T(cy1)), V(sx * (wr - .03), r1, zr - .05))
        cor[(sx, "r")] = (V(sx * W(cy0) * .90, cy0 + .03, T(cy0)), V(sx * (wr - .03), r0, zr - .05))
        for e in ("f", "r"): tube(b, cor[(sx, e)][0], cor[(sx, e)][1], .036, P_)
        ym = sy - .18
        bb = V(sx * W(ym) * .905, ym, T(ym)); bt = V(sx * (wr + .0), max(r0 + .1, ym + .06), zr - .04); tube(b, bb, bt, .032, P_)
        if style == "van": tube(b, V(sx * W(-.9) * .905, -1.05, belt), V(sx * wr, -1.05, zr - .04), .032, P_)
    ks = [-1, -.9, -.7, -.35, 0, .35, .7, .9, 1]; ry = [r0 - .10, r0 - .04, r0 + .12, (r0 + r1) / 2, r1 - .12, r1 + .04, r1 + .10]
    def rz(k, i): return zr + .055 * (1 - abs(k) ** 2.4) - (.05 if i in (0, 6) else .012 if i in (1, 5) else 0) - (.035 if abs(k) == 1 else 0)
    b.grid([[V((wr + .035) * k * (1 if 0 < i < 6 else .97), y, rz(k, i)) for k in ks] for i, y in enumerate(ry)], P_ if not two_tone else paint(two_tone))
    b.grid([[V((wr - .01) * k, min(max(y, r0 - .02), r1 + .02), zr - .035 + .05 * (1 - abs(k) ** 2.4)) for k in ks[::-1]] for i, y in enumerate(ry)], CR)
    def pane(a, b_, c, d): b.face([a, b_, c, d], GL, uv=[(0, 0), (1, 0), (1, 1), (0, 1)])
    ff = cor[(-1, "f")], cor[(1, "f")]; pane(ff[1][0], ff[0][0], ff[0][1], ff[1][1])
    rr = cor[(-1, "r")], cor[(1, "r")]
    if style == "van":   # panelled sides behind the driver
        for sx in (-1, 1):
            q = [V(sx * W(-2.2) * .905, -2.22, belt), V(sx * W(-.6) * .905, sy - .18, belt), V(sx * wr, sy - .12, zr - .04), V(sx * wr, -2.2, zr - .04)]; b.face(q if sx > 0 else q[::-1], P_); b.face((q if sx < 0 else q[::-1]), IN2)
        b.face([rr[0][0], rr[1][0], rr[1][1], rr[0][1]], P_)
    else: pane(rr[0][0], rr[1][0], rr[1][1], rr[0][1])
    # ---- trim: door lines, handles, chrome strip, sill
    def ribbon(pts, w_, m, off=.004):
        for sx in (-1, 1):
            q = []
            for i, (y, t) in enumerate(pts):
                z = ZB(y) + (T(y) - ZB(y)) * t; q.append((V(sx * (side(y, t) + off), y, z)))
            for p, r in zip(q, q[1:]):
                d = (r - p).normalized(); n = Vector((sx, 0, 0)).cross(d).normalized() * w_ / 2; f = [p - n, r - n, r + n, p + n]; b.face(f, m); b.face(f[::-1], m)
    yd0, yd1 = sy - .20, cy1 - .10
    for yy_ in (yd0, yd1): ribbon([(yy_, t) for t in (.06, .25, .5, .75, .93, 1.0)], .011, RB)
    ribbon([(yd0 + (yd1 - yd0) * k / 8, .06) for k in range(9)], .011, RB)
    yl = [y0 + .12 + (y1 - y0 - .24) * k / 30 for k in range(31)]
    ribbon([(y, .56) for y in yl if all(abs(y - wy) > AR + .02 or True for wy in st["wh"])], .022, CH, .008)
    for sx in (-1, 1):
        b.box((sx * (side(yd0 + .16, .78) + .015), yd0 + .16, T(0) - .16), (.03, .17, .035), CH)
        mz = belt + .1; b.box((sx * (W(cy1) * .95 + .07), cy1 - .16, mz), (.15, .07, .12), CH); b.box((sx * (W(cy1) * .93), cy1 - .15, mz - .04), (.06, .03, .03), CH)
    # bumpers, grille, lamps, plates
    for ye, sg in ((y1, 1), (y0, -1)):
        w_ = W(ye - sg * .12) + .03
        pts = [V(-w_, ye - sg * .22, .40), V(-w_ * .92, ye - sg * .02, .40), V(-w_ * .6, ye + sg * .07, .40), V(0, ye + sg * .09, .40), V(w_ * .6, ye + sg * .07, .40), V(w_ * .92, ye - sg * .02, .40), V(w_, ye - sg * .22, .40)]
        for p, q in zip(pts, pts[1:]): tube(b, p, q, .062, CH)
        b.box((0, ye + sg * .155, .42), (.36, .015, .13), K.flat("plate", "#f5f0dc"))
    gy = y1 - .02
    rb(b, (0, gy, .60), (.86, .08, .17), DK, .03)
    for i in range(5): b.box((0, gy + .045, .535 + i * .032), (.80, .02, .011), CH)
    for sx in (-1, 1):
        b.lathe((sx * .60, gy - .07, .63), [(.135, 0), (.135, .10), (.112, .12)], CH, n=20, axis="y"); b.lathe((sx * .60, gy - .07, .63), [(.112, .115), (.07, .145), (0, .155)], HL, n=20, axis="y")
        rb(b, (sx * .66, gy - .0, .47), (.16, .06, .045), AM, .015); rb(b, (sx * .64, y0 + .03, .63), (.26, .09, .13), TL, .03)
    if taxi:
        YL = K.flat("taxi_sign", "#fff2b8", rough=.4, emit=.35, night_emit=2.5)
        rb(b, (0, (r0 + r1) / 2, zr + .13), (.46, .17, .15), YL, .03); n = 22
        for sx in (-1, 1):   # checker belt: two rows
            for i in range(n):
                for j in range(2):
                    ya = y0 + .42 + (y1 - y0 - .84) * i / n; yb = y0 + .42 + (y1 - y0 - .84) * (i + 1) / n; t0, t1 = .60 + j * .085, .60 + (j + 1) * .085
                    pq = [V(sx * (side(y_, t_) + .006), y_, ZB(y_) + (T(y_) - ZB(y_)) * t_) for y_, t_ in ((ya, t0), (yb, t0), (yb, t1), (ya, t1))]
                    if any(abs((ya + yb) / 2 - wy) < AR * .72 and False for wy in st["wh"]): continue
                    if (i + j) % 2: b.face(pq if sx > 0 else pq[::-1], RB)
    return b


def tube(b, p0, p1, r, m, n=8):
    b.cyl(p0, p1, r, r, m, n=n);


def rb(b, c, s, m, r, col=(1, 1, 1), R=None):
    """rounded box (one bevel ring per edge, smooth): centre c, size s, bevel r"""
    hx, hy, hz = [max(1e-4, v / 2) for v in s]; r = min(r, hx * .9, hy * .9, hz * .9); c = Vector(c); n = 4; rows = []
    def ring(ix, iy):
        out = []
        for (qx, qy, a0) in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
            for i in range(n):
                a = math.radians(a0 + 90 * i / (n - 1)); out.append((qx * (hx - r) + ix * math.cos(a), qy * (hy - r) + ix * math.sin(a)))
        return out
    lv = [(0.0, -hz), ] + [(r * math.sin(math.pi / 2 * i / 3), -hz + r - r * math.cos(math.pi / 2 * i / 3)) for i in range(1, 4)] + [(r * math.cos(math.pi / 2 * i / 3), hz - r + r * math.sin(math.pi / 2 * i / 3)) for i in range(0, 4)]
    for (ix, z) in lv:
        row = [V(x, y, z) for x, y in ring(ix, ix)]; rows.append([c + (R @ p if R is not None else p) for p in row])
    b.grid(rows, m, col, True, closed=True); b.face(rows[0][::-1], m, uv=[(0, 0)] * len(rows[0]), col=col); b.face(rows[-1], m, uv=[(0, 0)] * len(rows[0]), col=col)


_WH = {}
def wheel_mesh():
    if "w" in _WH: return _WH["w"]
    b = MB("wheel"); TY = K.flat("tyre", "#1d1c20", rough=.85); CH = K.flat("chrome", "#dfe4ea", rough=.16, metal=1.0); WW = K.flat("whitewall", "#ece6d8", rough=.6); DK = K.flat("car_dark", "#17171c", rough=.7)
    b.lathe((0, 0, 0), [(.23, -.10), (.30, -.115), (.345, -.095), (.36, -.06), (.36, .06), (.345, .095), (.30, .115), (.23, .10)], TY, n=28, axis="x")
    for s in (-1, 1):
        b.lathe((0, 0, 0), [(.30, s * .1165), (.245, s * .118)], WW, n=28, axis="x"); b.lathe((0, 0, 0), [(.245, s * .10), (.22, s * .085), (.16, s * .10), (.10, s * .115), (0, s * .125)], CH, n=24, axis="x")
        for i in range(8):
            a = 2 * math.pi * i / 8; b.ball((s * .098, .185 * math.cos(a), .185 * math.sin(a)), .022, DK, n=6)
    o = b.build(); _WH["w"] = o.data; bpy.data.objects.remove(o); return _WH["w"]


def steering(parent, spike=True):
    """steering wheel + column at the driver's side; the spike is its own object on the hub, pointing at the driver"""
    e = bpy.data.objects.new("steer", None); bpy.context.scene.collection.objects.link(e); e.parent = parent
    b = MB("swheel"); DK = K.flat("swheel", "#26222a", rough=.45, coat=.3); CH = K.flat("chrome", "#dfe4ea", rough=.16, metal=1.0); rows = []
    for i in range(37):
        a = 2 * math.pi * i / 36; rows.append([V(math.cos(a) * (.195 + .017 * math.cos(t)), .017 * math.sin(t), math.sin(a) * (.195 + .017 * math.cos(t))) for t in [2 * math.pi * j / 10 for j in range(10)]])
    b.grid(rows, DK, closed=True)
    for a in (math.radians(8), math.radians(172), math.radians(270)): b.cyl((0, 0, 0), (math.cos(a) * .19, 0, math.sin(a) * .19), .016, .012, CH, n=8)
    b.lathe((0, 0, 0), [(.0, -.035), (.045, -.03), (.06, -.005), (.06, .03)], CH, n=18, axis="y"); b.cyl((0, .02, 0), (0, .30, -.06), .025, .03, DK, n=10)
    w = b.build(parent=e); s = None
    if spike:
        b = MB("spike"); ST = K.flat("steel", "#c9d2dc", rough=.2, metal=1.0)
        b.lathe((0, 0, 0), [(.052, -.03), (.052, -.05), (.036, -.055), (.033, -.09), (.026, -.16), (.0005, -.40)], ST, n=14, axis="y")
        for i in range(6):
            a = 2 * math.pi * i / 6; b.ball((.04 * math.cos(a), -.052, .04 * math.sin(a)), .010, K.flat("car_dark", "#17171c"), n=6)
        s = b.build(parent=e)
    return e, w, s


class Car:
    _cache = {}
    def __init__(self, name, style="sedan", color="#c8322a", taxi=False, hero=False, spike=False, two_tone=None, ink=True):
        self.style = style; st = STY[style]; col = bpy.context.scene.collection; self.hero = hero
        self.root = bpy.data.objects.new(name, None); col.objects.link(self.root); key = (style, color, taxi, hero, two_tone)
        if key not in Car._cache:
            o = body("body_%s_%s" % (style, color), style, color, taxi, two_tone, hero).build(); h = K.ink_hull(o, .012) if ink else None; Car._cache[key] = (o.data, h.data if h else None)
            if h: bpy.data.objects.remove(h)
            bpy.data.objects.remove(o)
        me, hm = Car._cache[key]; self.parts = []
        # the tilt empty: pitch/roll (braking dive, bumps) about the axle line
        self.sus = bpy.data.objects.new(name + "_sus", None); col.objects.link(self.sus); self.sus.parent = self.root
        self.body = bpy.data.objects.new(name + "_body", me); col.objects.link(self.body); self.body.parent = self.sus
        if hm: self.ink = bpy.data.objects.new(name + "_ink", hm); col.objects.link(self.ink); self.ink.parent = self.sus; self.ink.visible_shadow = False
        self.wheels = []
        for (x, y) in ((-.80, st["wh"][0]), (.80, st["wh"][0]), (-.80, st["wh"][1]), (.80, st["wh"][1])):
            w = bpy.data.objects.new(name + "_wh", wheel_mesh()); col.objects.link(w); w.parent = self.root; w.location = (x, y, WR); w.rotation_mode = "ZYX"; self.wheels.append(w)
        self.sw, self.sw_mesh, self.spike = steering(self.sus, True); cy1 = st["cab"][1]
        self.sw.location = (-.42, cy1 - .50, st["belt"] + .09); self.sw_tilt = math.radians(-14); self.sw.rotation_euler = (self.sw_tilt, 0, 0)
        self.spike.hide_render = not spike; self.seat_y = cy1 - 1.20
        self.seat = None
        if hero:   # the driver's seat is separate so it can slide back
            b = MB(name + "_seat"); IN = K.flat("car_seat", "#8a4a2c", rough=.6); fl = .34
            rb(b, (-.42, self.seat_y + .02, fl + .24), (.50, .56, .20), IN, .06); rb(b, (-.42, self.seat_y - .30, fl + .62), (.50, .17, .78), IN, .06); rb(b, (-.42, self.seat_y - .32, fl + 1.02), (.26, .10, .17), IN, .045)
            self.seat = b.build(parent=self.sus)
        self.dist = 0.0
    def objs(self): return [self.body, self.sw_mesh, self.spike] + self.wheels + ([self.ink] if hasattr(self, "ink") else []) + ([self.seat] if self.seat else [])
    def set(self, loc, yaw, dist=0.0, steer=0.0, pitch=0.0, roll=0.0, z=0.0):
        """yaw 0 = facing +Y. dist = metres driven (spins the wheels)"""
        self.root.location = (loc[0], loc[1], (loc[2] if len(loc) > 2 else 0.0)); self.root.rotation_euler = (0, 0, yaw)
        self.sus.location = (0, 0, z); self.sus.rotation_euler = (pitch, roll, 0)
        for i, w in enumerate(self.wheels): w.rotation_euler = (-dist / WR, 0, steer if i < 2 else 0.0)
        self.sw.rotation_euler = (self.sw_tilt, -steer * 2.2, 0)
    def world(self, p):
        """local point -> world (after view_layer.update)"""
        return self.sus.matrix_world @ Vector(p)
    def driver_seat(self, back=0.0): return Vector((-.42, self.seat_y + .02 - back, .62))
    def hide(self, h=True):
        for o in self.objs(): o.hide_render = h
