"""the stickmen of the pink cell: white round heads, bean bodies in real clothes, thin ink arms and legs, small hands, real shoes.
They sit on the same 67-joint rig as before, so every step, reach and look from perform.py drives them.
python cast.py -> cast/<name>.npz + sheets for both looks (_body/_face = our pipeline, _body1/_face1 = cartoon-shorts-kit)"""
import os, math, random, numpy as np
from body import Person, R_, AT, PI, lerp, nrm, sst
from cast_human import Sheet, hx, dk, lt, mixc, side, INK
import faces
Sheet.grain = .07
H = os.path.dirname(os.path.abspath(__file__))
STYLE = {"ours": dict(skin="#fbf8f3", limb="#1b151c"), "kit1": dict(skin="#fdf0e0", limb="#3a2220")}; NOW = dict(STYLE["ours"], style="ours")
BEAN = [(-.130, .020), (-.122, .066), (-.102, .104), (-.066, .132), (-.02, .148), (.05, .157), (.14, .159), (.24, .154), (.32, .143), (.38, .125), (.42, .103), (.448, .070), (.462, .025)]      # height over the hip joint, half width


class Stick(Person):
    def __init__(s, name, bulk=1.0, belly=0.0, limb=1.0, head=(.250, .252, .244), **sk):
        sk = dict(dict(neck=.30, hand=.88, arm=1.0, sh=.74, hip=.74), **sk); super().__init__(name, bulk=bulk, belly=belly, head=head, skin=NOW["skin"], **sk); s.limb = NOW["limb"]; s.lk = limb; s.chest = 0.0; s.shk = .62; s.yb = s.hip - .130; s.yt = s.hip + .462; s.hc = np.array([0, s.yt + s.hr[1] * .80, -.005]); s.sc(s.limb)
    def tw(s, y, u=0.0): return s.tw0(y)
    def tr(s, y, off=0.0):
        h = min(max(y - s.hip, BEAN[0][0]), BEAN[-1][0]); r = float(np.interp(h, [a for a, _ in BEAN], [b for _, b in BEAN])) + s.chest * math.exp(-((h - .36) / .09) ** 2); B = s.belly * math.exp(-((h - .08) / .15) ** 2); return -.020 + B * .45, r * s.bulk + B * .5 + off, r * .90 * s.bulk ** .85 + B * .6 + off
    def limbs(s, ra=.0122, rl=.0138):
        """the ink limbs: a soft bend at elbow and knee"""
        for k, sx in (("l", 1), ("r", -1)):
            a, b, c = (s.J[x + k] for x in ("upperarm_", "lowerarm_", "hand_")); R = []; r = ra * s.lk
            for t in [-.12, 0, .12, .28, .45, .60, .72, .82, .90, .96, 1.0]: R.append((lerp(a, b, t), [0, 0, -sx], [0, 1, 0], r, r, 2, {"upperarm_" + k: 1 - .5 * sst(.80, 1.0, t), "lowerarm_" + k: .5 * sst(.80, 1.0, t)} if t > 0 else {"spine_03": .5, "upperarm_" + k: .5}))
            for t in [.04, .10, .18, .28, .42, .6, .78, .9, 1.0]: R.append((lerp(b, c, t), [0, 0, -sx], [0, 1, 0], r, r, 2, {"upperarm_" + k: .5 * (1 - sst(0, .20, t)), "lowerarm_" + k: 1 - .5 * (1 - sst(0, .20, t))}))
            s.tube(R, s.limb, n=12); a, b, c = (s.J[x + k] for x in ("thigh_", "calf_", "foot_")); R = []; r = rl * s.lk; a = a + [0, .02, 0]
            for t in [0, .15, .35, .55, .72, .84, .92, .97, 1.0]: R.append((lerp(a, b, t), [1, 0, 0], [0, 0, 1], r, r, 2, {"thigh_" + k: 1 - .5 * sst(.82, 1, t), "calf_" + k: .5 * sst(.82, 1, t)}))
            for t in [.03, .08, .16, .28, .45, .65, .85, 1.0]: R.append((lerp(b, c, t), [1, 0, 0], [0, 0, 1], r, r, 2, {"thigh_" + k: .5 * (1 - sst(0, .18, t)), "calf_" + k: 1 - .5 * (1 - sst(0, .18, t))}))
            s.tube(R, s.limb, n=12)
    def sleeve(s, to=.17, r=.037, flare=.008, hem=None):
        """a short sleeve: cloth round the top of the arm (to: 0 shoulder .. 1 wrist)"""
        s.arm("arm", r=(r, r + flare * .5, r + flare * .8, r + flare) if to > .5 else (r, r + flare * 2.2, r, r), to=to, frm=-.045)
        if hem: s.cuff2(hem, to, r + flare * (1 if to > .5 else 2.2 * to * 3) + .003)
    def cuff2(s, c, to, r, w=.012):
        for k, sx in (("l", 1), ("r", -1)):
            a, b, e = (s.J[x + k] for x in ("upperarm_", "lowerarm_", "hand_")); x = lerp(abs(a[0]), abs(e[0]), to); up = x < abs(b[0]); p = lerp(a, b, (x - abs(a[0])) / (abs(b[0]) - abs(a[0]))) if up else lerp(b, e, (x - abs(b[0])) / (abs(e[0]) - abs(b[0]))); W = {("upperarm_" if up else "lowerarm_") + k: 1}
            s.tube([(p + [sx * d, 0, 0], [0, 0, -sx], [0, 1, 0], (r + q) * s.ar, (r + q) * s.ar, 2.1, W) for d, q in ((-w, -.006), (-w * .8, 0), (w * .8, 0), (w, -.006))], c, n=16)
    def shorts(s, uv, to=.42, r=.046, flare=.012, hem=None):
        """trouser legs, cut short so the ink legs show. to: 0 hip .. 1 knee .. 2 ankle"""
        for k in "lr":
            a, b, c = (s.J[x + k] for x in ("thigh_", "calf_", "foot_")); R = []; P = lambda t: lerp(a, b, t) if t < 1 else lerp(b, c, t - 1)
            for j in range(13): t = lerp(-.10, to, j / 12); rr = (r + flare * max(0, t) / to) * s.bulk ** .7; w = sst(-.1, .30, t); w2 = sst(.85, 1.15, t); R.append((P(t), [1, 0, 0], [0, 0, 1], rr, rr, 2.1, {"pelvis": 1 - w, "thigh_" + k: w * (1 - w2), "calf_" + k: w * w2}))
            x, y, w_, h_ = R_["leg" + k.upper()]; s.tube(R, (x, y, w_, h_ * .5) if uv == "leg" else uv, n=18)
            if hem: t = to - .02; rr = R[-1][3] + .004; W = R[-1][6]; s.tube([(P(t) + [0, d, 0], [1, 0, 0], [0, 0, 1], rr + q, rr + q, 2.1, W) for d, q in ((.014, -.006), (.012, 0), (-.012, 0), (-.014, -.006))], hem, n=18)
    def hands(s, c=None, fat=.60): super().hands(c or s.limb, fat=fat * (1 + .25 * (s.lk - 1)))
    def foot(s, kind, c="#2a2426", sole="#15110f", c2="#ffffff", w=.86, ln=.80): k = s.skin; s.skin = s.limb; super().foot(kind, c, sole, c2, w, ln); s.skin = k
    def head(s): super().head(neck=.030)
    def collar(s, c, u=17, h=.395, drop=.062, off=.005):
        """a collar band under the chin with two points"""
        ys = [s.hip + h - .004, s.hip + h + .034]; s.tube([(np.array([0, y, s.tr(y, o)[0]]), [1, 0, 0], [0, 0, 1], s.tr(y, o)[1], s.tr(y, o)[2], 2.35, s.tw(y)) for y, o in ((ys[0], .0), (ys[0] + .003, off + .007), (ys[1], off + .007), (ys[1] + .004, 0))], c, n=36, cap=(0, 0))
        for e in (-1, 1): s.patch(0, 0, s.hip + h - drop, s.hip + h + .020, .009, c, off=off, nu=5, ny=6, shape=lambda t, e=e: (e * lerp(3, u * .75, t), e * lerp(u * 2.6, u * .95, t)))
    def tie(s, c, knot=None, y1=.09, w=1.0, off=.008):
        p, n = s.surf(0, s.hip + .385, off + .012); s.box(p, (.036 * w, .032, .024), knot or c, s.tw(s.hip + .385), r=.6); s.patch(0, 0, s.hip + y1, s.hip + .372, .009, c, off=off, nu=5, ny=12, shape=lambda t: ((-5 - 5 * w * t) * (1 if t < .88 else (1.001 - t) / .12), (5 + 5 * w * t) * (1 if t < .88 else (1.001 - t) / .12)))
    def epaulettes(s, c, stripe=None):
        for e in (-1, 1): s.patch(e * 90 - 17, e * 90 + 17, s.hip + .352, s.hip + .425, .010, c, off=.004, nu=5, ny=5); p, n = s.surf(e * 90, s.hip + .368, .017); s.ball(p, (.009, .009, .009), "#f2c14a", s.tw(s.hip + .37), n=8)
    def watch(s, k="l", c="#3a2a22", face="#f6f1e0", r=None): super().watch(k, c, face, r=(.0122 * s.lk + .005) / s.ar)


# ---------------------------------------------------------------- the painted cloth
def sleeves(S, c, hem=None):
    for n in ("armL", "armR"): S.fill(n, c); x, y, W, H_ = R_[n]; S.folds(n, dk(c, .26), 4, .12, .35, .8, .5, 6); S.d.rectangle([x, y + H_ * .84, x + W, y + H_ - 1], fill=hem or dk(c, .14)); S.d.line([(x, y + H_ * .835), (x + W, y + H_ * .835)], fill=dk(c, .42), width=6)
def top(S, c, waist=None, low=None, stripe=None):
    """shirt above, trousers below the waist"""
    S.fill("torso", c); x, y, W, H_ = R_["torso"]
    if stripe:
        for j in range(0, 12, 2): a, b = S.tv(.46 - j * .05), S.tv(.46 - (j + 1) * .05); S.d.rectangle([x, y + H_ * a, x + W, y + H_ * b], fill=stripe)
    if low: S.d.rectangle([x, y + H_ * S.tv(waist), x + W, y + H_ - 1], fill=low); S.line([S.T(0, waist - .01), S.T(0, -.12)], dk(low, .4), 5); [S.line([S.T(e * 28, waist - .015), S.T(e * 54, waist - .075)], dk(low, .38), 5) for e in (-1, 1)]
def buttons(S, c, hs, u=0, col="#f2e6c8"):
    for h in hs: x, y = S.T(u, h); S.d.ellipse([x - 9, y - 9, x + 9, y + 9], fill=col, outline=dk(c, .45), width=3)
def creases(S, c, h0=.09):
    for e in (-1, 1):
        S.line([S.T(e * 90, .42), S.T(e * 90, h0)], dk(c, .32), 4)
        for j in range(3): S.line([S.T(e * (64 - j * 7), h0 + .02 + .035 * j), S.T(e * (44 - j * 6), h0 - .004 + .045 * j), S.T(e * (30 - j * 4), h0 + .05 * j)], dk(c, .24), 6)
def legs(S, c, stripe=None):
    for n in ("legL", "legR"):
        S.fill(n, c); x, y, W, H_ = R_[n]; H_ = H_ * .5
        if stripe: u = .75 if n == "legL" else .25; S.d.rectangle([x + W * u - 22, y, x + W * u + 22, y + H_], fill=stripe)
        S.seam(n, .5, dk(c, .25), 5); S.d.rectangle([x, y + H_ * .86, x + W, y + H_], fill=dk(c, .16)); S.d.line([(x, y + H_ * .855), (x + W, y + H_ * .855)], fill=dk(c, .42), width=6)


def officer(p, S, c, tr, tie="#2a2433", radio=True, keys=True, name=False, sl="short"):
    """a prison guard: shirt with shoulder straps, badge and pocket, tie, belt with radio, keys and pouch, trousers with a stripe, boots"""
    p.torso(); p.limbs()
    if sl == "short": p.sleeve(.17)
    else: p.sleeve(.80, r=.030, flare=.006, hem=dk(c, .22))
    p.shorts("leg", 1.50, r=.034, flare=.004); p.foot("boot", c="#2c262c", c2="#4a414a"); p.hands(); p.belt(y=.075, h=.034); p.collar(lt(c, .12)); p.tie(tie, y1=.11); p.epaulettes(dk(c, .25)); p.badge(u=33, y=.300); p.pocket(-33, .265, 34, .080, lt(c, .07), dk(c, .14), pens=("#2b4c9a",))
    if name: p.patch(-47, -20, p.hip + .322, p.hip + .342, .006, "#f2c14a", off=.004, nu=5, ny=2)
    W = p.tw(p.by)
    if radio: p.onbelt(80, (.048, .088, .034), "#26242c", dy=.02); p.onbelt(80, (.010, .07, .010), "#26242c", dy=.085, off=.032); p.onbelt(80, (.028, .022, .036), "#9aa2ae", dy=.035, off=.030)
    if keys:
        q, A = p.onbelt(-60, (.018, .034, .012), "#8d94a0", dy=-.018); p.rope(p.ringpts(q + A @ np.array([0, -.040, .006]), (.028, .028), A, n=14), .0046, "#c9ced6", W, n=6, closed=True, ink=0)
        for a in (-35, -8, 20): t = math.radians(a); b = q + A @ np.array([.022 * math.sin(t), -.064, .008]); p.rope([b, b + A @ np.array([.030 * math.sin(t), -.044, .002])], .0062, "#e0b23c", W, n=6); p.ball(b + A @ np.array([.036 * math.sin(t), -.052, .002]), (.013, .013, .006), "#e0b23c", W, n=8)
    p.onbelt(128, (.042, .054, .030), "#2b211c", dy=-.004); top(S, c, .075, tr); creases(S, c, .10); S.line([S.T(0, .42), S.T(0, .08)], dk(c, .3), 4); sleeves(S, c); legs(S, tr, dk(tr, .35))


def jumpsuit(p, S, c, num, sl=.17, undershirt=True):
    """prison overall: zip, collar, number on chest and back, rolled sleeves and legs"""
    p.torso(); p.limbs(); p.sleeve(sl); p.shorts("leg", .62, r=.048, flare=.016); p.hands(); p.collar(lt(c, .14), u=20); p.pocket(33, .27, 34, .085, lt(c, .08), dk(c, .10)); p.patch(-49, -17, p.hip + .265, p.hip + .312, .008, "#fbf6e8", off=.004, nu=5, ny=3)
    top(S, c); creases(S, c); d = dk(c, .38); S.line([S.T(0, .42), S.T(0, -.10)], d, 7)
    for h in np.arange(-.08, .40, .022): S.line([S.T(-1.6, h), S.T(1.6, h)], "#f4d9a8", 3)
    for h, w in ((.062, 6), (.084, 4)): S.line([S.T(a, h) for a in range(-180, 181, 12)], d, w)
    if undershirt: S.d.polygon([S.T(-15, .45), S.T(15, .45), S.T(0, .345)], fill="#fbf6e8")
    S.text(S.T(-33, .288), num, 34, "#2a2433")
    for q in (-180, 180): S.text(S.T(q, .27), "INMATE", 66, d); S.text(S.T(q, .17), num, 120, d)
    sleeves(S, c); legs(S, c)


# ---------------------------------------------------------------- who
def doc():
    p = Stick("doc", bulk=.92, head=(.246, .262, .240)); S = Sheet(p); t = "#2f8f93"; w = "#fdfaf2"; p.torso(); p.limbs(); p.sleeve(.86, r=.028, flare=.012, hem="#d9d4d0"); p.shorts("leg", 1.62, r=.032, flare=.006); p.foot("oxford", c="#8a4a2a", c2="#e0a83c"); p.hands(fat=.58); p.belt(y=.075, buckle="#c9ced6")
    p.coat(y0=-.235, open_=24, off=.016, flare=.040, lapel="#ffffff"); p.collar(lt(t, .25), off=.004, u=15); p.tie("#e3a52c", y1=.09); p.patch(34, 64, p.hip + .215, p.hip + .295, .008, "#ffffff", off=.022, nu=5, ny=4)
    for u, c in ((42, "#d8443a"), (49, "#2b4c9a"), (56, "#2a2a30")): p.rope([p.surf(u, p.hip + .28, .034)[0], p.surf(u, p.hip + .328, .034)[0]], .0066, c, p.tw(p.hip + .3), n=6)
    p.patch(-62, -38, p.hip + .225, p.hip + .285, .007, "#fffdf4", off=.024, nu=4, ny=3); p.patch(-58, -49, p.hip + .238, p.hip + .272, .009, "#ff8fb0", off=.025, nu=3, ny=3); p.watch(); p.head(); g = "#b9b4b6"; p.cap_hair(g, side(66, -12, 50, 38), off=.018, bump=.010, nb=11)
    for e in (-1, 1):
        for a, el, L, r, up in ((98, 22, .095, .058, .7), (104, 0, .10, .060, .15), (90, 40, .085, .052, 1.0), (118, -14, .08, .052, -.5)): p.tuft(g, e * a, el, L, r, (e * .9, up, -.2))
    for a in (-24, 0, 22): p.tuft(g, a, 68, .10, .038, (math.sin(a / 30) * .9, .7, .3), curl=.03)
    p.glasses("#3a2b22", r=.060, y=2, az=15.5 if NOW["style"] == "ours" else 14); top(S, t, .075, "#6b6a78"); buttons(S, t, (.34, .28, .22, .16)); legs(S, "#6b6a78"); x, y, W, H_ = R_["coat"]; S.fill("coat", w)
    for n in ("armL", "armR"): S.fill(n, w); S.folds(n, "#b9b6c0", 7, .10, .1, .85, .5, 5)
    for u in (.13, .87): S.d.rounded_rectangle([x + W * u - 70, y + H_ * .60, x + W * u + 70, y + H_ * .80], 14, outline="#a9a6b4", width=6); S.line([(x + W * u - 74, y + H_ * .605), (x + W * u + 74, y + H_ * .605)], "#8e8b9c", 8)
    S.line([(x + W * .5, y + H_ * .55), (x + W * .5, y + H_ - 4)], "#a9a6b4", 6); S.folds("coat", "#c4c1cc", 12, .14, .45, .85, .12, 6); S.splat("coat", ["#f58fb4", "#f0709c"], 12, 3, 12)
    return p, S, dict(brow=hx("#8f8a90") + (255,), bw=4.4)


def bob():
    p = Stick("bob", bulk=1.10, belly=.075, sh=1.00, hip=.95, head=(.262, .248, .250)); S = Sheet(p); officer(p, S, "#5b7fa8", "#2f3a55", name=True); p.watch(c="#26242c"); p.head(); h = "#7a4526"; p.cap_hair(h, side(40, -14, 60, 30), off=.012); p.guardcap("#2f3a55", "#1d2437", up=.60, sc=.97)
    for e in (-1, 1): a = p.hd(e, -8, .014)[0]; b = p.hd(e * 13, -9.5, .022)[0]; q = p.hd(e * 25, -15, .014)[0]; z = p.hd(e * 32, -10, .010)[0]; p.rope([a, lerp(a, b, .6) + [0, .003, .004], b, q, z], [.013, .021, .022, .014, .004], h, {"head": 1}, n=10)
    return p, S, dict(brow=hx(h) + (255,), bw=4.6, my=-4)


def finn():
    p = Stick("finn", bulk=.76, limb=.86, leg=.82, arm=1.02, sh=.62, hip=.66, neck=.8, head=(.222, .262, .222)); S = Sheet(p); p.hc = p.hc + [0, .02, 0]; officer(p, S, "#6f96bd", "#34405e", keys=False, sl="long"); p.head(); h = "#d8752f"; p.cap_hair(h, side(36, -6, 50, 35), off=.014, bump=.006); [p.tuft(h, a, 32, .07, .020, (a / 40, -.5, .6)) for a in (-30, -12, 8, 28)]; p.guardcap("#34405e", "#1f2740", sc=1.04, tilt=-3, up=.60)
    return p, S, dict(brow=hx("#b85e22") + (255,), freckles=1)


def rosa():
    p = Stick("rosa", bulk=.92, head=(.240, .248, .236)); S = Sheet(p); officer(p, S, "#5b7fa8", "#2f3a55"); p.watch(c="#d8443a"); p.head(); h = "#2b1c20"; p.cap_hair(h, side(42, -34, 62, 28), off=.022); [p.tuft(h, e * 66, 20, .11, .030, (e * .12, -1.5, .12)) for e in (-1, 1)]
    b = p.hd(180, 18, .03)[0]; p.ball(b, .040, "#d8443a", {"head": 1}); p.rope([b, b + [0, .02, -.07], b + [0, -.06, -.13], b + [.01, -.17, -.14], b + [.02, -.27, -.10]], [.045, .066, .072, .055, .012], h, {"head": 1}, n=12); p.guardcap("#2f3a55", "#1d2437", sc=.98, up=.60)
    for e in (-1, 1): p.ball(p.hd(e * 78, -26, .020)[0], .014, "#f2c14a", {"head": 1}, n=8)
    return p, S, dict(brow=hx(h) + (255,), bw=3.2, lash=1)


def otis():
    p = Stick("otis", bulk=1.0, belly=.025); S = Sheet(p); officer(p, S, "#4c5f86", "#2a2433", sl="long"); p.watch(c="#26242c"); p.head(); h = "#3b2a26"; p.cap_hair(h, lambda a: 36 + 6 * math.sin(a / 9) if abs(a) < 58 else lerp(36, -22, min(1, (abs(a) - 58) / 30)), off=.022, bump=.012, nb=7); [p.tuft(h, a, 46, .09, .030, (a / 30, .15, .8)) for a in (-34, -14, 10, 30)]; [p.tuft(h, a, 74, .09, .026, (math.sin(a / 20), 1, -.2)) for a in (20, 140, 250)]
    return p, S, dict(brow=hx(h) + (255,), stubble=1)


def ink_tattoos(S, p, d="#2f4a66"):
    """chest, shoulders and back of the tank top man"""
    D = S.d
    def heart(x, y, r, c): pts = [(x + r * math.sin(t) ** 3, y - r * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16) for t in [i * PI / 20 for i in range(41)]]; D.polygon(pts, fill=c); S.line(pts, d, 6)
    def anchor(x, y, r):
        S.line([(x, y - r), (x, y + r)], d, 10); D.ellipse([x - r * .2, y - r * 1.35, x + r * .2, y - r * .95], outline=d, width=8); S.line([(x - r * .45, y - r * .55), (x + r * .45, y - r * .55)], d, 9); S.line([(x + r * .8 * math.sin(t), y + r * .25 + r * .75 * math.cos(t)) for t in [i * PI / 16 - PI / 2 for i in range(17)]], d, 10)
    def skull(x, y, r):
        D.ellipse([x - r, y - r, x + r, y + r * .8], fill="#ffffff", outline=d, width=8); D.rectangle([x - r * .5, y + r * .6, x + r * .5, y + r * 1.15], fill="#ffffff", outline=d, width=7); D.polygon([(x, y + r * .3), (x - r * .13, y + r * .55), (x + r * .13, y + r * .55)], fill=d)
        for e in (-1, 1): D.ellipse([x + e * r * .42 - r * .25, y - r * .2, x + e * r * .42 + r * .25, y + r * .32], fill=d)
        for q in (-1, 0, 1): S.line([(x + q * r * .22, y + r * .65), (x + q * r * .22, y + r * 1.1)], d, 5)
    star = lambda x, y, r: D.polygon([(x + (r if i % 2 == 0 else r * .42) * math.sin(i * PI / 5), y - (r if i % 2 == 0 else r * .42) * math.cos(i * PI / 5)) for i in range(10)], fill=d)
    heart(*S.T(54, .345), 36, "#d8483f"); S.text(S.T(54, .347), "MOM", 22, "#fff2dc"); skull(*S.T(-55, .335), 32); anchor(*S.T(72, .265), 44); star(*S.T(-70, .30), 26); star(*S.T(-74, .23), 20); S.text(S.T(0, .325), "BORN MAD", 33, d)
    for q in (-180, 180): S.text(S.T(q, .35), "NO MERCY", 50, d)


def tank():
    p = Stick("tank", size=1.26, bulk=1.40, belly=.065, limb=1.9, sh=1.08, hip=1.30, leg=.72, arm=1.20, neck=.16, hand=1.10, head=(.214, .216, .210)); p.hc = p.hc - [0, .010, 0]; p.chest = .030; S = Sheet(p); p.torso(); p.limbs(); o = "#ef7d2e"; p.shorts("leg", .95, r=.056, flare=.010); p.foot("flipflop", c="#2e7f8c", c2="#f2c43c", w=1.10, ln=.95); p.hands(fat=.84); p.head()
    if 1:      # bands and a chain inked in white on the dark arms, a wristband
        for k, sx in (("l", 1), ("r", -1)):
            a, b, e = (p.J[x + k] for x in ("upperarm_", "lowerarm_", "hand_")); r = .0122 * p.lk + .0016
            for P0, P1, W, T in ((a, b, "upperarm_", (.42, .50, .58)), (b, e, "lowerarm_", (.35, .43))):
                for t in T: q = lerp(P0, P1, t); p.tube([(q + [sx * d, 0, 0], [0, 0, -sx], [0, 1, 0], r, r, 2, {W + k: 1}) for d in (-.007, .007)], "#8fb6d8", n=12, cap=(0, 0), ink=0)
            q = lerp(b, e, .88); p.tube([(q + [sx * d, 0, 0], [0, 0, -sx], [0, 1, 0], r + g, r + g, 2, {"lowerarm_" + k: 1}) for d, g in ((-.024, .0), (-.022, .008), (.022, .008), (.024, .0))], "#d8443a", n=14)
    h = "#4a2c22"; G = lambda a: lerp(-22, 8, min(1, max(0, (abs(a) - 30) / 46))); V = []; F = []; n = 26; m = 9      # a full beard
    for j in range(m + 1):
        for i in range(n + 1): a = -88 + 176 * i / n; top_ = G(a) - 15 * max(0, 1 - abs(a) / 30); el = lerp(top_, -84, j / m); V.append(p.hd(a, el, .004 + .046 * math.sin(PI * min(1, j / m * .9 + .10)) * (1 - .35 * (abs(a) / 88) ** 2) + .007 * math.sin(a * .33 + j * 1.2))[0])
    for j in range(m):
        for i in range(n): a = j * (n + 1) + i; F += [(a, a + 1, a + n + 2), (a, a + n + 2, a + n + 1)]
    p.add(V, F, h, {"head": 1}); p.rope(p.ringpts(p.hd(92, -10, .012)[0], (.018, .018), np.array([[0, 0, 1], [0, 1, 0], [-1, 0, 0]]), n=12), .005, "#f2c14a", {"head": 1}, n=6, closed=True, ink=0)
    S.fill("torso", p.skin); ink_tattoos(S, p); w = "#56657c"; x, y, W, H_ = R_["torso"]; half = ((0, .205), (16, .215), (27, .28), (31, .47), (45, .47), (50, .30), (62, .225), (90, .19), (116, .225), (130, .30), (134, .47), (148, .47), (153, .36), (180, .30)); poly = [S.T(-u, h_) for u, h_ in half[::-1]] + [S.T(u, h_) for u, h_ in half[1:]]; S.d.polygon(poly + [(x + W, y + H_ - 1), (x, y + H_ - 1)], fill=w)
    for u in range(-176, 180, 8): S.line([S.T(u, .18), S.T(u, .05)], dk(w, .10), 4)
    S.line(poly, dk(w, .35), 11)
    for e in (-1, 1):
        for j in range(3): S.line([S.T(e * (60 - j * 6), .07 + .04 * j), S.T(e * (40 - j * 5), .06 + .05 * j), S.T(e * (24 - j * 3), .065 + .05 * j)], dk(w, .28), 7)
    S.d.rectangle([x, y + H_ * S.tv(.055), x + W, y + H_ - 1], fill=o); S.line([S.T(0, .03), S.T(0, -.12)], dk(o, .4), 6); legs(S, o); p.belt(c=dk(o, .14), buckle=None, y=.055, h=.036, off=.006)
    for u, e in ((-4, -1), (4, 1)): q = p.surf(u, p.by, .02)[0]; p.rope([q, q + [e * .012, -.05, .012], q + [e * .016, -.095, .004]], .0062, "#fbf3df", p.tw(p.by - .05), n=6)
    def ex(im, P, k, st): st([P(26, 44), P(28, 34), P(25, 26)], 1.5 * k, (176, 90, 84, 255)); [st([P(23, h_), P(30, h_ + 2)], 1.1 * k, (176, 90, 84, 255)) for h_ in (39, 32)]
    return p, S, dict(brow=hx(h) + (255,), bw=6.5 if NOW["style"] == "ours" else 5.5, extra=ex, my=2)


def eddie():
    p = Stick("eddie", bulk=.92, leg=.64, spine=.74, arm=.90, head=(.246, .246, .238)); S = Sheet(p); o = "#f08a35"; jumpsuit(p, S, o, "0417"); p.foot("slipper", c="#c8bca4", c2="#7f9fc4"); p.head(); h = "#a8431f"; p.cap_hair(h, side(42, -16, 60, 30), off=.016); rng = random.Random(2); p.curls(h, [(a + rng.random() * 10, el) for el, st in ((46, 30), (62, 42), (80, 80)) for a in range(-180, 180, st)] + [(a, el) for a in range(80, 281, 28) for el in (22, 2, -12)], .046)
    return p, S, dict(brow=hx(h) + (255,), freckles=1)


def slim():
    p = Stick("slim", bulk=.84, leg=.86, arm=1.04, spine=.84, sh=.70, hip=.70, neck=.6, head=(.230, .260, .228)); S = Sheet(p); o = "#ef7d2e"; jumpsuit(p, S, o, "2288"); p.foot("sneaker", c="#3f6fa8", c2="#f2c14a", sole="#d8443a"); p.cuff2("#3f9f8c", .92, .0215, w=.016); p.head(); h = "#2a2230"; p.cap_hair(h, lambda a: 40 + 7 * math.sin(a / 6) if abs(a) < 56 else lerp(40, -26, min(1, (abs(a) - 56) / 30)), off=.020, bump=.010, nb=13)
    [p.tuft(h, a, 50, .10, .036, (a / 26 + .3, -.15, .7)) for a in (-40, -22, -4, 14, 34)]; [p.tuft(h, a, 60, .085, .042, (math.sin(math.radians(a)) + .5, .6, math.cos(math.radians(a)) * .5)) for a in range(60, 320, 38)]
    return p, S, dict(brow=hx(h) + (255,), stubble=1)


def painter(name, sc, fem, over):
    """painters: a T-shirt (hers striped), dungarees with bib, straps and brass buttons, paint on everything"""
    p = Stick(name, bulk=.90 if fem else .96, head=(.246, .248, .240)); S = Sheet(p); p.torso(); p.limbs(); p.sleeve(.17); p.shorts("leg", .66, r=.047, flare=.018); p.foot("sneaker", c="#d8634a" if fem else "#4f8f6a", c2="#fbf6e8"); p.hands(c="#f4c542" if fem else None, fat=.68 if fem else .60)
    if fem: p.cuff2("#f4c542", .95, .026, w=.020)
    p.patch(-32, 32, p.hip + .13, p.hip + .30, .009, over, off=.004, nu=9, ny=7); p.patch(-17, 17, p.hip + .20, p.hip + .265, .010, lt(over, .3), off=.009, nu=5, ny=3)
    for e in (-1, 1): p.patch(0, 0, p.hip + .285, p.hip + .415, .009, over, off=.005, nu=3, ny=7, shape=lambda t, e=e: (e * lerp(44, 25, t) - 5, e * lerp(44, 25, t) + 5)); p.ball(p.surf(e * 25, p.hip + .285, .018)[0], (.014, .014, .008), "#e5b94b", p.tw(p.hip + .3), n=8)
    top(S, sc, stripe="#fbf6e8" if fem else None); x, y, W, H_ = R_["torso"]; S.d.rectangle([x, y + H_ * S.tv(.14), x + W, y + H_ - 1], fill=over); S.line([S.T(a, .14) for a in range(-180, 181, 12)], dk(over, .35), 6); [S.line([S.T(e * 150, .43), S.T(e * 172, .13)], over, 50) for e in (-1, 1)]; S.line([S.T(0, .05), S.T(0, -.12)], dk(over, .35), 5); sleeves(S, sc); legs(S, over); [S.splat(n, ["#ff7fab", "#f4588e", "#ffb3cc"], 20, 4, 26) for n in ("legL", "legR")]
    for u, h, r in ((-20, .07, 18), (34, .02, 24), (60, .08, 14), (-50, -.01, 16), (10, -.04, 11), (-34, .11, 9)): a, b = S.T(u, h); S.d.ellipse([a - r, b - r, a + r, b + r], fill="#ff7fab")
    p.head(); return p, S


def gus(): h = "#5a3a28"; p, S = painter("gus", "#5c86b8", False, "#f4efe2"); p.cap_hair(h, side(32, -18, 60, 30), off=.014); p.ballcap("#e85f8f", "#fbf6e8", el=28, up=.47); return p, S, dict(brow=hx(h) + (255,), stubble=1)
def mia():
    h = "#8a3f24"; p, S = painter("mia", "#f0b64a", True, "#7fa6c9"); p.cap_hair(h, side(40, -34, 64, 26), off=.022); p.ball(p.hd(180, 56, .06)[0], (.092, .086, .086), h, {"head": 1})
    p.rope([p.hd(a, 42 - abs(a) * .12 if abs(a) < 90 else 31 - (abs(a) - 90) * .2, .028)[0] for a in range(-180, 180, 15)], .017, "#e0435f", {"head": 1}, n=8, closed=True); return p, S, dict(brow=hx(h) + (255,), bw=3.2, lash=1)


ALL = dict(doc=doc, bob=bob, finn=finn, rosa=rosa, otis=otis, tank=tank, eddie=eddie, slim=slim, gus=gus, mia=mia)


def build(names=None, cells=None):
    os.makedirs(H + "/cast", exist_ok=True)
    for n in names or ALL:
        for st, q in STYLE.items():
            NOW.clear(); NOW.update(q, style=st); p, S, o = ALL[n](); x = "" if st == "ours" else "1"; S.finish().save(H + "/cast/%s_body%s.png" % (n, x)); o.update(skin=hx(p.skin) + (255,), style=st); fc = (cells or {}).get(n) or [faces.LOOK[k] for k in faces.LOOK]; faces.sheet(fc, o).convert("RGB").save(H + "/cast/%s_face%s.png" % (n, x))
            if st == "ours": d = p.done(); np.savez_compressed(H + "/cast/%s.npz" % n, **d, R0=p.sk.R0, p0=p.sk.p0, P=p.sk.P, sk=np.array([p.sk.leg, p.sk.size]), head=np.array([*(p.hc * p.k), p.hr[0] * p.k])); print(n, len(d["V"]), "points", len(d["F"]), "faces, tall %.2f," % d["V"][:, 1].max(), len(p.sw), "colours")


if __name__ == "__main__": import sys; build(sys.argv[1:] or None)
