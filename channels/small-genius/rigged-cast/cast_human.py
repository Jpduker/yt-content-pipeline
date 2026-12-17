"""the people of the pink cell: body, clothes, shoes, accessories and the painted cloth. python cast.py -> cast/<name>.npz + sheets"""
import os, math, random, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from body import Person, R_, AT, PI, lerp, nrm
import faces
H = os.path.dirname(os.path.abspath(__file__)); FT = os.path.expanduser("~/Downloads/YouTube/library/fonts/BarlowSemiCondensed-Bold.ttf"); INK = "#231a22"
hx = lambda c: tuple(int(c.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4))
mixc = lambda a, b, t: "#%02x%02x%02x" % tuple(int(round(x + (y - x) * t)) for x, y in zip(hx(a), hx(b)))
dk = lambda c, t=.25: mixc(c, "#1c1430", t); lt = lambda c, t=.25: mixc(c, "#fff6e6", t)


class Sheet:
    def __init__(s, p):
        s.p = p; s.im = Image.new("RGB", (AT, AT), "#888888"); s.d = ImageDraw.Draw(s.im); s.r = random.Random(p.name)
        ys = np.linspace(p.yt, p.yb, 26); L = [0]; r = [p.tr(y)[1] for y in ys]
        for a, b, c, d in zip(ys, ys[1:], r, r[1:]): L.append(L[-1] + math.hypot(a - b, p.tr(a)[0] - p.tr(b)[0]) + abs(c - d) * .3)
        s.tmap = lambda y: float(np.interp(-y, -ys, np.array(L) / L[-1]))
    def fill(s, n, c): x, y, w, h = R_[n]; s.d.rectangle([x, y, x + w - 1, y + h - 1], fill=c)
    def tv(s, h): return s.tmap(s.p.hip + h)
    def T(s, u, h): x, y, w, H_ = R_["torso"]; return (x + w * (.5 + u / 360), y + H_ * s.tv(h))      # u = degrees from the front to the person's left
    def line(s, pts, c=INK, w=4):
        s.d.line(pts, fill=c, width=w, joint="curve")
        for x, y in (pts[0], pts[-1]): s.d.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=c)
    def folds(s, n, c, k=10, L=.16, v0=.05, v1=.95, slant=.25, w=5):
        """short pen strokes where cloth creases"""
        x, y, W, H_ = R_[n]
        for i in range(k):
            a = x + W * s.r.random(); b = y + H_ * lerp(v0, v1, s.r.random()); l = H_ * L * (.5 + s.r.random() * .7); q = s.r.choice((-1, 1)) * slant; m = s.r.random() * .25 - .12
            s.line([(min(x + W - 6, max(x + 6, a + q * l * t + m * l * math.sin(t * 3))), min(y + H_ - 4, b + l * t)) for t in [j / 6 for j in range(7)]], c, max(2, int(w * (.6 + .6 * s.r.random()))))
    def knee(s, c):
        for n in ("legL", "legR"):
            x, y, W, H_ = R_[n]
            for j in range(3): s.line([(x + W * (.38 + .02 * j), y + H_ * (.47 + .035 * j)), (x + W * .5, y + H_ * (.485 + .035 * j)), (x + W * (.62 - .03 * j), y + H_ * (.468 + .035 * j))], c, 4)
    def seam(s, n, u, c, w=3): x, y, W, H_ = R_[n]; s.d.line([(x + W * u, y), (x + W * u, y + H_)], fill=c, width=w)
    def text(s, xy, t, size, c=INK, rot=0):
        f = ImageFont.truetype(FT, size); w = int(f.getlength(t)) + 20; im = Image.new("L", (w, int(size * 1.4)), 0); ImageDraw.Draw(im).text((w / 2, size * .7), t, font=f, fill=255, anchor="mm"); im = im.rotate(rot, expand=1)
        s.im.paste(Image.new("RGB", im.size, c), (int(xy[0] - im.width / 2), int(xy[1] - im.height / 2)), im)
    def splat(s, n, cols, k, r0=4, r1=22):
        x, y, W, H_ = R_[n]
        for i in range(k):
            a = x + 20 + (W - 40) * s.r.random(); b = y + 20 + (H_ - 40) * s.r.random(); r = r0 + (r1 - r0) * s.r.random() ** 3; c = s.r.choice(cols); s.d.ellipse([a - r, b - r * 1.2, a + r, b + r * 1.2], fill=c)
            if r > 9:
                for q, w in ((1, .4), (-.8, -1)): s.d.ellipse([a + q * r * 1.5 - r * .2, b + w * r * 1.4 - r * .2, a + q * r * 1.5 + r * .2, b + w * r * 1.4 + r * .2], fill=c)
    def finish(s):
        for c, i in s.p.sw.items(): x = 1024 + 64 * (i % 16); y = 1536 + 64 * (i // 16); s.d.rectangle([x, y, x + 63, y + 63], fill=c)
        n = Image.fromarray((np.random.default_rng(5).random((256, 256)) * 255).astype(np.uint8)).resize((AT, AT), Image.BICUBIC).filter(ImageFilter.GaussianBlur(3))      # light cloth grain, so nothing is one flat colour
        g = (np.asarray(n).astype(np.float32) / 255 - .5)[..., None]; return Image.fromarray(np.clip(np.asarray(s.im).astype(np.float32) * (1 + g * getattr(s, "grain", .16)), 0, 255).astype(np.uint8))


def plain(S, c): [S.fill(n, c) for n in ("torso", "armL", "armR")]
def shirt(S, c, buttons="#f2e6c8", placket=True):
    d = dk(c, .35)
    if placket:
        for u in (-5, 5): S.line([S.T(u, .43), S.T(u, .02)], d, 3)
        for h in (.36, .30, .24, .18, .12, .07): x, y = S.T(0, h); S.d.ellipse([x - 8, y - 8, x + 8, y + 8], fill=buttons, outline=d, width=2)
    for e in (-1, 1):
        S.line([S.T(e * 90, .40), S.T(e * 90, .0)], d, 3); S.line([S.T(e * 40, .385), S.T(e * 140, .385)], d, 3)
        for j in range(4): S.line([S.T(e * (58 - j * 5), .10 + .035 * j), S.T(e * (40 - j * 6), .075 + .045 * j), S.T(e * (24 - j * 4), .072 + .05 * j)], dk(c, .28), 5)
        for j in range(3): S.line([S.T(e * (72 + j * 9), .34 - .02 * j), S.T(e * (50 + j * 6), .33 - .03 * j)], dk(c, .25), 5)
    for n in ("armL", "armR"): S.folds(n, dk(c, .28), 9, .10, .1, .85, .5, 5)
def trousers(S, c, stripe=None, crease=True):
    for n in ("legL", "legR"):
        S.fill(n, c); x, y, W, H_ = R_[n]
        if stripe: u = .75 if n == "legL" else .25; S.d.rectangle([x + W * u - 16, y, x + W * u + 16, y + H_], fill=stripe)
        if crease: S.seam(n, .5, dk(c, .22), 4)
        S.seam(n, .25 if n == "legL" else .75, dk(c, .3), 3); S.folds(n, dk(c, .28), 8, .07, .55, .93, .5, 5); S.d.rectangle([x, y + H_ * .965, x + W, y + H_], fill=dk(c, .16)); S.d.line([(x, y + H_ * .963), (x + W, y + H_ * .963)], fill=dk(c, .4), width=3)
    S.knee(dk(c, .28)); x, y, W, H_ = R_["torso"]; S.d.rectangle([x, y + H_ * S.tv(.045), x + W, y + H_ - 1], fill=c); S.line([S.T(0, .04), S.T(0, -.05)], dk(c, .35), 4)
    for e in (-1, 1): S.line([S.T(e * 30, .035), S.T(e * 52, -.02)], dk(c, .35), 4)


def officer(p, S, c, tr, tie="#2a2433", radio=True, keys=True, badge="#f2c14a", name=None):
    """a prison guard's uniform"""
    p.belt(); p.collar(lt(c, .10)); p.tie(tie); p.epaulettes(dk(c, .22)); p.badge(c=badge); p.pocket(-33, .285, 32, .085, lt(c, .05), dk(c, .12), pens=("#2b4c9a",)); p.pocket(33, .262, 30, .075, lt(c, .05), dk(c, .12)); W = p.tw(p.by)
    if name: p.patch(-46, -20, p.hip + .336, p.hip + .356, .006, "#f2c14a", off=.004, nu=5, ny=2)
    if radio: p.onbelt(78, (.046, .085, .032), "#26242c", dy=.02); p.onbelt(78, (.010, .07, .010), "#26242c", dy=.085, off=.032); p.onbelt(78, (.026, .020, .034), "#8d94a0", dy=.035, off=.030)
    if keys:
        q, A = p.onbelt(-62, (.018, .034, .012), "#8d94a0", dy=-.018); p.rope(p.ringpts(q + A @ np.array([0, -.040, .006]), (.026, .026), A, n=14), .0042, "#c9ced6", W, n=6, closed=True, ink=0)
        for a in (-35, -8, 20): t = math.radians(a); b = q + A @ np.array([.022 * math.sin(t), -.064, .008]); p.rope([b, b + A @ np.array([.030 * math.sin(t), -.040, .002])], .0055, "#e0b23c", W, n=6); p.ball(b + A @ np.array([.036 * math.sin(t), -.046, .002]), (.011, .011, .005), "#e0b23c", W, n=8)
    p.onbelt(128, (.04, .052, .028), "#2b211c", dy=-.004); plain(S, c); shirt(S, c); trousers(S, tr, stripe=dk(tr, .35))


def jumpsuit(S, c, num):
    plain(S, c); d = dk(c, .35); trousers(S, c, crease=False); S.line([S.T(0, .43), S.T(0, -.05)], d, 5)
    for h in (.35, .28, .21, .14, .07): x, y = S.T(5, h); S.d.ellipse([x - 9, y - 9, x + 9, y + 9], fill="#f6ead0", outline=d, width=3)
    for h, w in ((.045, 5), (.058, 3)): S.line([S.T(a, h) for a in range(-180, 181, 20)], d, w)
    for e in (-1, 1):
        S.line([S.T(e * 90, .40), S.T(e * 90, .0)], d, 3)
        for j in range(4): S.line([S.T(e * (60 - j * 6), .08 + .04 * j), S.T(e * (26 - j * 3), .075 + .05 * j)], dk(c, .25), 5)
    for n in ("armL", "armR"): S.folds(n, dk(c, .28), 9, .10, .1, .85, .5, 5)
    for q in (-180, 180): S.text(S.T(q, .27), "INMATE", 54, d); S.text(S.T(q, .19), num, 92, d)


def tattoos(S, p, d="#2f4a66"):
    """ink on both arms"""
    D = S.d
    def heart(x, y, r, c): pts = [(x + r * math.sin(t) ** 3, y - r * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16) for t in [i * PI / 20 for i in range(41)]]; D.polygon(pts, fill=c); S.line(pts, d, 5)
    def anchor(x, y, r):
        S.line([(x, y - r), (x, y + r)], d, 10); D.ellipse([x - r * .2, y - r * 1.35, x + r * .2, y - r * .95], outline=d, width=8); S.line([(x - r * .45, y - r * .55), (x + r * .45, y - r * .55)], d, 9); S.line([(x + r * .8 * math.sin(t), y + r * .25 + r * .75 * math.cos(t)) for t in [i * PI / 16 - PI / 2 for i in range(17)]], d, 10)
        for e in (-1, 1): D.polygon([(x + e * r * .95, y + r * .02), (x + e * r * .62, y + r * .32), (x + e * r * .98, y + r * .48)], fill=d)
    def skull(x, y, r):
        D.ellipse([x - r, y - r, x + r, y + r * .8], outline=d, width=8); D.rectangle([x - r * .5, y + r * .6, x + r * .5, y + r * 1.15], fill=p.skin, outline=d, width=7); D.polygon([(x, y + r * .3), (x - r * .13, y + r * .55), (x + r * .13, y + r * .55)], fill=d)
        for e in (-1, 1): D.ellipse([x + e * r * .42 - r * .25, y - r * .2, x + e * r * .42 + r * .25, y + r * .32], fill=d)
        for q in (-1, 0, 1): S.line([(x + q * r * .22, y + r * .65), (x + q * r * .22, y + r * 1.1)], d, 5)
    def rose(x, y, r, c):
        for e in (-1, 1): D.polygon([(x + e * r * .9, y + r * .5), (x + e * r * 1.9, y + r * .5), (x + e * r * 1.4, y + r * 1.1)], fill="#4f7d5c", outline=d)
        D.ellipse([x - r, y - r, x + r, y + r], fill=c, outline=d, width=6)
        for q in (.72, .45, .2): S.line([(x + r * q * math.cos(t), y + r * q * math.sin(t)) for t in [w * .3 + q * 7 for w in range(14)]], d, 4)
    star = lambda x, y, r: D.polygon([(x + (r if i % 2 == 0 else r * .42) * math.sin(i * PI / 5), y - (r if i % 2 == 0 else r * .42) * math.cos(i * PI / 5)) for i in range(10)], fill=d)
    swirl = lambda x, y, r, q=1: S.line([(x + q * r * (1 - t) * math.cos(t * 9), y + r * (1 - t) * math.sin(t * 9)) for t in [i / 24 for i in range(24)]], d, 7)
    for n in ("armL", "armR"):
        x, y, W, H_ = R_[n]; S.fill(n, p.skin); X = lambda u: x + W * u; Y = lambda v: y + H_ * v
        if n == "armL": heart(X(.5), Y(.30), 72, "#c8483f"); S.text((X(.5), Y(.29)), "MOM", 46, "#fff2dc"); anchor(X(.5), Y(.74), 62); swirl(X(.22), Y(.34), 46); swirl(X(.80), Y(.34), 46, -1); star(X(.26), Y(.70), 24); star(X(.74), Y(.70), 24)
        else: skull(X(.5), Y(.29), 66); rose(X(.5), Y(.72), 46, "#c8483f"); swirl(X(.20), Y(.32), 50); swirl(X(.80), Y(.32), 50, -1); star(X(.22), Y(.68), 22); star(X(.80), Y(.76), 22)
        for v in (.475, .52): D.rectangle([x, Y(v), x + W, Y(v) + 11], fill=d)
        S.line([(x + W * i / 24, Y(.90) + (26 if i % 2 else -14)) for i in range(25)], d, 9)


# ---------------------------------------------------------------- who
def side(hi, lo, a0, wd): return lambda a: hi if abs(a) < a0 else lerp(hi, lo, min(1, (abs(a) - a0) / wd))      # a hairline: high over the face, low at the back


def doc():
    p = Person("doc", bulk=.90, armr=.94, legr=.90, head=(.235, .262, .232), skin="#f6d9bd"); S = Sheet(p); t = "#2f8f93"; p.torso(); p.arm("arm", r=(.060, .054, .049, .046), to=.93); p.leg("leg", r=(.084, .066, .058, .062)); p.foot("oxford", c="#8a4a2a", c2="#e0a83c"); p.hands()
    p.coat(lapel="#fbf7ec"); p.cuff("#f3eee0", t=.90, w=.016, r=.048); p.collar(lt(t, .25), open_=15); p.tie("#e3a52c", y1=.06); p.belt(buckle="#c9ced6"); p.patch(22, 50, p.hip + .235, p.hip + .315, .008, "#fffdf4", off=.024, nu=5, ny=4)
    for u, c in ((29, "#d8443a"), (34, "#2b4c9a"), (39, "#2a2a30")): p.rope([p.surf(u, p.hip + .30, .036)[0], p.surf(u, p.hip + .345, .036)[0]], .0058, c, p.tw(p.hip + .3), n=6)
    p.patch(-46, -24, p.hip + .215, p.hip + .275, .007, "#fffdf4", off=.026, nu=4, ny=3); p.patch(-43, -35, p.hip + .228, p.hip + .262, .009, "#ff8fb0", off=.027, nu=3, ny=3); p.watch(); p.head(neck=.042); p.ears(.046)
    g = "#b9b4b6"; p.cap_hair(g, side(62, -12, 46, 40), off=.018, bump=.010, nb=11)
    for e in (-1, 1):
        for a, el, L, r, up in ((98, 20, .075, .050, .7), (104, 0, .080, .052, .15), (90, 38, .070, .046, 1.0), (118, -12, .065, .046, -.5)): p.tuft(g, e * a, el, L, r, (e * .9, up, -.2))
    for a in (-24, 0, 22): p.tuft(g, a, 66, .085, .034, (math.sin(a / 30) * .9, .7, .3), curl=.03)
    p.glasses("#3a2b22", r=.066); plain(S, t); shirt(S, t); trousers(S, "#6b6a78"); w = "#fbf7ec"; x, y, W, H_ = R_["coat"]; S.fill("coat", w)
    for n in ("armL", "armR"): S.fill(n, w); S.folds(n, "#b9b6c0", 10, .10, .1, .85, .5, 5)
    for u in (.12, .88): S.d.rounded_rectangle([x + W * u - 70, y + H_ * .62, x + W * u + 70, y + H_ * .80], 14, outline="#a9a6b4", width=5); S.line([(x + W * u - 74, y + H_ * .625), (x + W * u + 74, y + H_ * .625)], "#8e8b9c", 7)
    S.line([(x + W * .5, y + H_ * .50), (x + W * .5, y + H_ - 4)], "#a9a6b4", 5); S.folds("coat", "#c4c1cc", 16, .16, .45, .85, .12, 6); S.splat("coat", ["#f58fb4", "#e0506a"], 16, 3, 13)
    for v in (.36, .48, .60): S.d.ellipse([x + W * .022 - 9, y + H_ * v - 9, x + W * .022 + 9, y + H_ * v + 9], fill="#d8d2c4", outline="#8e8b9c", width=3)
    return p, S, dict(brow="#8f8a90", bw=4.2, nose=1.25, es=.82, ex=20)


def bob():
    p = Person("bob", bulk=1.12, belly=.085, armr=1.12, legr=1.10, hip=.95, sh=.90, head=(.262, .245, .250), skin="#f4c6a2"); S = Sheet(p); c = "#5b7fa8"; p.torso(); p.arm("arm", r=(.060, .056, .052, .047), to=.94); p.cuff(dk(c, .2)); p.leg("leg"); p.foot("boot", c="#2c262c", c2="#3a323a"); p.hands(); officer(p, S, c, "#2f3a55", name=1); p.watch(c="#26242c"); p.head(neck=.056); p.ears()
    h = "#7a4526"; p.cap_hair(h, side(40, -14, 60, 30), off=.012); p.guardcap("#2f3a55", "#1d2437")
    for e in (-1, 1): a = p.hd(e, -13, .016)[0]; b = p.hd(e * 17, -15, .024)[0]; q = p.hd(e * 33, -22, .014)[0]; z = p.hd(e * 41, -16, .010)[0]; p.rope([a, lerp(a, b, .6) + [0, .004, .004], b, q, z], [.016, .026, .026, .017, .005], h, {"head": 1}, n=10)
    return p, S, dict(brow=h, bw=5, nose=1.3, my=-5, blush=(236, 104, 84))


def finn():
    p = Person("finn", bulk=.74, depth=.95, armr=.84, legr=.80, leg=.82, arm=.98, sh=.70, hip=.78, neck=1.0, head=(.215, .255, .215), skin="#f8dcc2"); S = Sheet(p); c = "#6f96bd"; p.torso(); p.arm("arm", r=(.074, .068, .062, .058), to=.96); p.cuff(dk(c, .2), t=.95, r=.060); p.leg("leg", r=(.092, .080, .072, .076)); p.foot("boot", c="#2c262c", c2="#3a323a", w=.95)
    p.hands(fat=.82); officer(p, S, c, "#34405e", keys=False); p.head(neck=.034); p.ears(.062); h = "#d8752f"; p.cap_hair(h, side(34, -6, 50, 35), off=.014, bump=.006); [p.tuft(h, a, 30, .07, .020, (a / 40, -.5, .6)) for a in (-30, -12, 8, 28)]; p.guardcap("#34405e", "#1f2740", sc=1.12, tilt=-3)
    return p, S, dict(brow="#b85e22", freckles=1, nose=1.2, es=.92, ex=18)


def rosa():
    p = Person("rosa", bulk=.90, armr=.88, legr=.96, sh=.74, hip=.92, head=(.235, .245, .232), skin="#b9784e"); S = Sheet(p); c = "#5b7fa8"; p.torso(); p.arm("arm", r=(.060, .054, .049, .044), to=.60); p.arm(p.skin, r=(.05, .045, .040, .034), to=1.0, frm=.10); p.leg("leg", r=(.094, .070, .060, .062)); p.foot("boot", c="#2c262c", c2="#3a323a", w=.92)
    p.hands(fat=.9); officer(p, S, c, "#2f3a55"); p.watch(c="#d8443a", r=.034); p.head(neck=.038); p.ears(.040); h = "#2b1c20"; p.cap_hair(h, side(40, -30, 64, 30), off=.018); [p.tuft(h, e * 70, 20, .10, .026, (e * .1, -1.4, .15)) for e in (-1, 1)]
    b = p.hd(180, 18, .03)[0]; p.ball(b, .040, "#d8443a", {"head": 1}); p.rope([b, b + [0, .02, -.07], b + [0, -.06, -.13], b + [.01, -.17, -.14], b + [.02, -.27, -.10]], [.045, .066, .072, .055, .012], h, {"head": 1}, n=12); p.guardcap("#2f3a55", "#1d2437", sc=1.02)
    for e in (-1, 1): p.ball(p.hd(e * 94, -20, .018)[0], .012, "#f2c14a", {"head": 1}, n=8)
    return p, S, dict(brow=h, bw=3.2, lash=1, blush=(200, 70, 60), nose=.9, nosec=(96, 50, 34, 255))


def otis():
    p = Person("otis", bulk=1.0, belly=.03, head=(.245, .248, .238), skin="#f0c9a6"); S = Sheet(p); c = "#4c5f86"; p.torso(); p.arm("arm", r=(.064, .059, .054, .049), to=.94); p.cuff("#c9b48a", t=.92, w=.012, r=.051); p.leg("leg"); p.foot("boot", c="#2c262c", c2="#3a323a"); p.hands(); officer(p, S, c, "#2a2433"); p.watch(c="#26242c"); p.head(); p.ears()
    h = "#3b2a26"; p.cap_hair(h, lambda a: 34 + 6 * math.sin(a / 9) if abs(a) < 58 else lerp(34, -22, min(1, (abs(a) - 58) / 30)), off=.022, bump=.012, nb=7); [p.tuft(h, a, 44, .09, .030, (a / 30, .15, .8)) for a in (-34, -14, 10, 30)]; [p.tuft(h, a, 74, .09, .026, (math.sin(a / 20), 1, -.2)) for a in (20, 140, 250)]
    return p, S, dict(brow=h, bags=1, stubble=(90, 70, 90, 70), nose=1.1)


def tank():
    p = Person("tank", size=1.26, bulk=1.34, belly=.050, armr=1.52, legr=1.36, sh=1.22, hip=1.28, leg=.72, arm=.98, neck=.30, hand=1.42, head=(.215, .222, .212), skin="#edbf98"); S = Sheet(p); p.torso(); p.arm("arm", r=(.066, .062, .050, .034)); p.leg("leg", r=(.094, .080, .068, .070), end=.02); p.foot("flipflop", c="#2e7f8c", c2="#e8c23c", w=1.18); p.hands(fat=1.22); p.head(neck=.085); p.ears(.042)
    h = "#4a2c22"; G = lambda a: lerp(-15, 10, min(1, max(0, (abs(a) - 30) / 50))); V = []; F = []; n = 26; m = 9      # a full beard: a shell below a line
    for j in range(m + 1):
        for i in range(n + 1): a = -92 + 184 * i / n; top = G(a) - 17 * max(0, 1 - abs(a) / 24); el = lerp(top, -82, j / m); o = .004 + .040 * math.sin(PI * min(1, j / m * .9 + .10)) * (1 - .35 * (abs(a) / 92) ** 2) + .007 * math.sin(a * .33 + j * 1.2); V.append(p.hd(a, el, o)[0])
    for j in range(m):
        for i in range(n): a = j * (n + 1) + i; F += [(a, a + 1, a + n + 2), (a, a + n + 2, a + n + 1)]
    p.add(V, F, h, {"head": 1})
    for e in (-1, 1): a = p.hd(e, -11, .014)[0]; b = p.hd(e * 18, -13, .020)[0]; q = p.hd(e * 34, -22, .018)[0]; p.rope([a, lerp(a, b, .5), b, q], [.013, .019, .019, .010], h, {"head": 1}, n=9)
    p.rope(p.ringpts(p.hd(96, -18, .012)[0], (.016, .016), np.array([[0, 0, 1], [0, 1, 0], [-1, 0, 0]]), n=12), .0045, "#f2c14a", {"head": 1}, n=6, closed=True, ink=0)
    o = "#ef7d2e"; S.fill("torso", p.skin); tattoos(S, p); w = "#f6f1e4"; x, y, W, H_ = R_["torso"]; half = ((0, .318), (12, .325), (26, .37), (32, .425), (44, .425), (58, .36), (80, .30), (100, .30), (118, .37), (128, .44), (140, .44), (150, .40), (180, .36)); poly = [S.T(-u, h_) for u, h_ in half[::-1]] + [S.T(u, h_) for u, h_ in half[1:]]
    S.d.polygon(poly + [(x + W, y + H_ - 1), (x, y + H_ - 1)], fill=w); S.line(poly, dk(w, .28), 9)
    for u in range(-176, 180, 9): S.line([S.T(u, .27), S.T(u, .05)], dk(w, .07), 3)
    for e in (-1, 1):
        for j in range(4): S.line([S.T(e * (62 - j * 6), .06 + .045 * j), S.T(e * (38 - j * 5), .05 + .055 * j), S.T(e * (20 - j * 3), .055 + .055 * j)], dk(w, .25), 6)
    S.text(S.T(0, .375), "BORN MAD", 40, "#2f4a66"); trousers(S, o, crease=False); p.belt(c=dk(o, .12), buckle=None, h=.034, off=.006)
    for u, e in ((-4, -1), (4, 1)): q = p.surf(u, p.by, .02)[0]; p.rope([q, q + [e * .012, -.05, .012], q + [e * .016, -.095, .004]], .0058, "#fbf3df", p.tw(p.by - .05), n=6)
    p.patch(-64, -34, p.hip - .055, p.hip + .012, .006, lt(o, .10), off=.004, nu=4, ny=4)
    def ex(im, P, k, st): st([P(30, 52), P(33, 40), P(29, 30)], 1.6 * k, (170, 90, 74, 255)); [st([P(27, h_), P(36, h_ + 2)], 1.2 * k, (170, 90, 74, 255)) for h_ in (46, 38)]
    return p, S, dict(brow=h, bw=6, nose=1.35, ex=18, es=.80, my=-3, extra=ex, blush=(226, 96, 76))


def tag(p, o): p.pocket(33, .28, 32, .085, lt(o, .06)); p.patch(-48, -18, p.hip + .27, p.hip + .315, .007, "#fbf6e8", off=.004, nu=5, ny=3); p.patch(-44, -22, p.hip + .286, p.hip + .299, .009, "#2a2433", off=.004, nu=5, ny=2)


def eddie():
    p = Person("eddie", bulk=.88, armr=.92, legr=.94, leg=.64, spine=.74, arm=.86, sh=.72, head=(.240, .240, .232), skin="#f9d9bf"); S = Sheet(p); o = "#f08a35"; p.torso(); p.arm("arm", r=(.062, .057, .054, .052), to=.92); p.cuff(dk(o, .14), t=.92, w=.012, r=.054); p.leg("leg", r=(.090, .080, .074, .080)); p.foot("slipper", c="#c8bca4", c2="#8f9fb4"); p.hands(); p.collar(lt(o, .12), open_=20); tag(p, o); p.head(neck=.040); p.ears()
    h = "#a8431f"; p.cap_hair(h, side(40, -16, 60, 30), off=.016); rng = random.Random(2); p.curls(h, [(a + rng.random() * 10, el) for el, st in ((44, 30), (62, 42), (80, 80)) for a in range(-180, 180, st)] + [(a, el) for a in range(80, 281, 28) for el in (22, 2, -12)], .044); jumpsuit(S, o, "0417")
    return p, S, dict(brow=h, freckles=1, nose=.9, es=1.05)


def slim():
    p = Person("slim", bulk=.84, armr=.86, legr=.86, leg=.86, arm=1.02, spine=.84, sh=.78, neck=.9, head=(.222, .258, .222), skin="#e9bd94"); S = Sheet(p); o = "#ef7d2e"; p.torso(); p.arm("arm", r=(.066, .060, .056, .052), to=.46); p.arm(p.skin, r=(.05, .046, .042, .035), to=1.0, frm=.09); p.leg("leg", r=(.086, .074, .068, .074)); p.foot("sneaker", c="#3f6fa8", c2="#f2c14a", sole="#d8443a"); p.hands(fat=.95)
    p.collar(lt(o, .12), open_=24); tag(p, o); p.patch(-16, 16, p.hip + .35, p.hip + .43, .004, "#fbf6e8", off=.002, nu=5, ny=3); p.head(neck=.038); p.ears(.050); h = "#2a2230"; p.cap_hair(h, lambda a: 38 + 7 * math.sin(a / 6) if abs(a) < 56 else lerp(38, -26, min(1, (abs(a) - 56) / 30)), off=.020, bump=.010, nb=13)
    [p.tuft(h, a, 48, .10, .036, (a / 26 + .3, -.25, .7)) for a in (-40, -22, -4, 14, 34)]; [p.tuft(h, a, 60, .085, .042, (math.sin(math.radians(a)) + .5, .6, math.cos(math.radians(a)) * .5)) for a in range(60, 320, 38)]; jumpsuit(S, o, "2288")
    return p, S, dict(brow=h, bags=1, stubble=(70, 60, 84, 90), nose=1.1, es=.95)


def overalls(name, sc, hair, female, skin, over="#f4efe2"):
    p = Person(name, bulk=.88 if female else .94, armr=.96, legr=1.0, head=(.240, .246, .234), skin=skin, sh=.72 if female else .80); S = Sheet(p); p.torso(); p.arm("arm", r=(.062, .056, .05, .045), to=.42); p.arm(p.skin, r=(.05, .046, .041, .035), to=1.0, frm=.08); p.leg("leg", r=(.094, .082, .074, .080)); p.foot("sneaker", c="#d8634a" if female else "#4f8f6a", c2="#fbf6e8"); p.hands(c="#f4c542" if female else None); p.head(neck=.040); p.ears(.044)
    if female: p.cuff("#f4c542", t=.97, w=.02, r=.046)
    p.patch(-30, 30, p.hip + .12, p.hip + .31, .008, over, off=.004, nu=9, ny=7); p.patch(-16, 16, p.hip + .20, p.hip + .27, .010, lt(over, .3), off=.008, nu=5, ny=3)
    for e in (-1, 1): p.patch(0, 0, p.hip + .295, p.yt - .028, .008, over, off=.005, nu=3, ny=7, shape=lambda t, e=e: (e * lerp(52, 24, t) - 4, e * lerp(52, 24, t) + 4)); p.ball(p.surf(e * 25, p.hip + .295, .018)[0], (.013, .013, .007), "#e5b94b", p.tw(p.hip + .3), n=8)
    plain(S, sc); shirt(S, sc, placket=False); trousers(S, over, crease=False); x, y, W, H_ = R_["torso"]; S.d.rectangle([x, y + H_ * S.tv(.12), x + W, y + H_ - 1], fill=over); [S.line([S.T(e * 150, .43), S.T(e * 172, .12)], over, 44) for e in (-1, 1)]; [S.splat(n, ["#ff7fab", "#f4588e", "#ffb3cc"], 26, 4, 26) for n in ("legL", "legR")]
    for u, h, r in ((-20, .05, 16), (34, .02, 22), (60, .08, 12), (-50, -.01, 14), (10, -.02, 9)): a, b = S.T(u, h); S.d.ellipse([a - r, b - r, a + r, b + r], fill="#ff7fab")
    return p, S


def gus():
    h = "#5a3a28"; p, S = overalls("gus", "#5c86b8", h, False, "#f2c8a4"); p.cap_hair(h, side(30, -18, 60, 30), off=.014); p.ballcap("#e85f8f", "#fbf6e8"); return p, S, dict(brow=h, stubble=(90, 60, 60, 60), nose=1.15)


def mia():
    h = "#8a3f24"; p, S = overalls("mia", "#f0b64a", h, True, "#f6d2b4", "#7fa6c9"); p.cap_hair(h, side(38, -32, 66, 26), off=.018); p.ball(p.hd(180, 52, .06)[0], (.085, .080, .080), h, {"head": 1})
    p.rope([p.hd(a, 40 - abs(a) * .12 if abs(a) < 90 else 29 - (abs(a) - 90) * .2, .024)[0] for a in range(-180, 180, 15)], .016, "#e0435f", {"head": 1}, n=8, closed=True); return p, S, dict(brow=h, bw=3.2, lash=1, nose=.9)


ALL = dict(doc=doc, bob=bob, finn=finn, rosa=rosa, otis=otis, tank=tank, eddie=eddie, slim=slim, gus=gus, mia=mia)


def build(names=None, cells=None):
    os.makedirs(H + "/cast", exist_ok=True)
    for n in names or ALL:
        p, S, o = ALL[n](); d = p.done(); S.finish().save(H + "/cast/%s_body.png" % n); o["skin"] = hx(p.skin) + (255,); fc = (cells or {}).get(n) or [faces.LOOK[k] for k in faces.LOOK]
        faces.sheet(fc, o).convert("RGB").save(H + "/cast/%s_face.png" % n); np.savez_compressed(H + "/cast/%s.npz" % n, **d, R0=p.sk.R0, p0=p.sk.p0, P=p.sk.P, sk=np.array([p.sk.leg,p.sk.size]), head=np.array([*(p.hc * p.k), p.hr[0] * p.k])); print(n, len(d["V"]), "points", len(d["F"]), "faces, tall %.2f," % d["V"][:, 1].max(), len(p.sw), "colours")


if __name__ == "__main__": import sys; build(sys.argv[1:] or None)
