"""painted faces: one sheet per person, 24 cells (6 x 4) of 512 px. Ink features, like both kits draw them"""
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import math
INK = (34, 24, 30, 255); C = 512; SS = 2


def sheet(cells, o):
    im = Image.new("RGBA", (C * 6, C * 4), o["skin"])
    for i, c in enumerate(cells): im.paste(face(dict(c), o), (C * (i % 6), C * (i // 6)))
    return im


def face(c, o):
    """c = the expression, o = who it is (skin, blush, brow colour, ...)"""
    S = C * SS; im = Image.new("RGBA", (S, S), o["skin"]); k = S * .43 / 100      # px per degree from the nose
    P = lambda x, y: (S / 2 + x * k, S / 2 - y * k)
    soft = Image.new("RGBA", (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(soft)
    for e in (-1, 1): x, y = P(e * 36, -12); d.ellipse([x - 13 * k, y - 8 * k, x + 13 * k, y + 8 * k], fill=o.get("blush", (240, 120, 100))[:3] + (int(min(255, 90 * c.get("flush", 1))),))
    if o.get("bags"):
        for e in (-1, 1): x, y = P(e * 19, -2); d.ellipse([x - 9 * k, y - 6 * k, x + 9 * k, y + 6 * k], fill=(120, 80, 120, 70))
    if o.get("stubble"): x, y = P(0, -34); d.ellipse([x - 42 * k, y - 26 * k, x + 42 * k, y + 30 * k], fill=o["stubble"])
    if c.get("red"): d.rectangle([0, 0, S, S], fill=(230, 60, 40, int(90 * c["red"])))
    im.alpha_composite(soft.filter(ImageFilter.GaussianBlur(5 * k))); d = ImageDraw.Draw(im)
    if o.get("freckles"):
        for e in (-1, 1):
            for a, b in ((24, -7), (30, -10), (34, -5), (27, -13), (38, -10)): x, y = P(e * a, b); d.ellipse([x - .9 * k, y - .9 * k, x + .9 * k, y + .9 * k], fill=(190, 110, 70, 200))
    lw = int(1.5 * k)

    def stroke(pts, w, col=INK):
        for i in range(len(pts) - 1): d.line([pts[i], pts[i + 1]], fill=col, width=int(w))
        for x, y in pts: d.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=col)
    T16 = [q / 8 - 1 for q in range(17)]
    op, lk, wide = c.get("open", 1.0), c.get("look", (0, 0)), c.get("wide", 0); ex = o.get("ex", 19); es = o.get("es", 1.0)
    for e in (-1, 1):
        a = c.get("openL", op) if e > 0 else c.get("openR", op); cx, cy = e * ex, 4
        if c.get("arc"): stroke([P(cx + t * 8 * es, cy - 2 + 6 * (1 - t * t)) for t in T16], 2.6 * k)      # happy closed eyes
        elif a <= .08: stroke([P(cx + t * 8 * es, cy - 1 - 3 * (1 - t * t)) for t in T16], 2.4 * k)
        else:
            rx, ry = (9.5 + 2.5 * wide) * es, (12 + 4 * wide) * es; x, y = P(cx, cy); box = [x - rx * k, y - ry * k, x + rx * k, y + ry * k]
            d.ellipse(box, fill=(255, 253, 248, 255), outline=INK, width=lw)
            pr = (5.6 - 1.6 * wide) * es; px, py = x + lk[0] * (rx - pr) * .8 * k, y - lk[1] * (ry - pr) * .75 * k; h = pr * .36
            d.ellipse([px - pr * k, py - pr * 1.2 * k, px + pr * k, py + pr * 1.2 * k], fill=INK); d.ellipse([px - pr * .45 * k - h * k, py - pr * .55 * k - h * k, px - pr * .45 * k + h * k, py - pr * .55 * k + h * k], fill=(255, 255, 255, 255))

            def lid(top, f):
                if f <= .01: return
                m = Image.new("L", (S, S), 0); g = lw * .6; ImageDraw.Draw(m).ellipse([box[0] - g, box[1] - g, box[2] + g, box[3] + g], fill=255)
                ly = y - ry * k + 2 * ry * k * f if top else y + ry * k - 2 * ry * k * f; sl = (e * c.get("slant", 0) * k * 8) if top else 0; far = y - 60 * k if top else y + 60 * k
                n = Image.new("L", (S, S), 0); ImageDraw.Draw(n).polygon([(x - 40 * k, ly + sl), (x + 40 * k, ly - sl), (x + 40 * k, far), (x - 40 * k, far)], fill=255)
                im.paste(Image.new("RGBA", (S, S), o.get("lid", o["skin"])), (0, 0), ImageChops.multiply(m, n)); w = rx * math.sqrt(max(0, 1 - ((ly - y) / (ry * k)) ** 2))
                ImageDraw.Draw(im).line([(x - w * k * 1.04, ly + sl * w / 40), (x + w * k * 1.04, ly - sl * w / 40)], fill=INK, width=int(2.2 * k))
            lid(True, max(0, (1 - a) * .95)); lid(False, c.get("squint", 0) * .35); d = ImageDraw.Draw(im)
            if o.get("lash"): stroke([P(cx + e * rx * .75, cy + ry * .62), P(cx + e * (rx + 4.5), cy + ry * .95)], 1.8 * k); stroke([P(cx + e * rx * .95, cy + ry * .3), P(cx + e * (rx + 5), cy + ry * .45)], 1.6 * k)
        b = c.get("brow", 0); bl = c.get("lift", 0) + (c.get("cock", 0) if e > 0 else 0); by = cy + 19 + bl * 7 + 3 * wide      # brow > 0: inner ends down (angry)
        stroke([P(cx + e * t * 9.5, by + b * 4.5 * t + 2.2 * (1 - t * t)) for t in T16], o.get("bw", 3.6) * k, o.get("brow", INK))
    n = o.get("nose", 1); stroke([P(2.5 * n, 0), P(5.5 * n, -7 * n), P(3.5 * n, -10 * n), P(-1.5 * n, -9.5 * n)], 1.9 * k, o.get("nosec", (150, 85, 62, 255)))
    m = c.get("mouth", "flat"); my = -24 + o.get("my", 0); w = c.get("mw", 1.0)

    def lips(wd, hp, top=0, teeth=0, tongue=1, cv=0, sh=1.0, grit=0):
        """an open mouth: half width, depth; cv bends the corners up"""
        N = 24; A = [math.pi * i / N for i in range(N + 1)]; up = [(-wd * math.cos(t), my + top * math.sin(t) + cv * math.cos(t) ** 2) for t in A]; lo = [(wd * math.cos(t), my - hp * math.sin(t) ** sh + cv * math.cos(t) ** 2) for t in A]; pts = [P(*q) for q in up + lo]
        M = Image.new("L", (S, S), 0); ImageDraw.Draw(M).polygon(pts, fill=255); L = Image.new("RGBA", (S, S), (92, 26, 34, 255)); q = ImageDraw.Draw(L); x, y = P(0, my)
        if tongue: y1 = P(0, my - hp * .95)[1]; q.ellipse([x - wd * .62 * k, y1 - hp * .5 * k, x + wd * .62 * k, y1 + hp * .6 * k], fill=(224, 104, 104, 255))
        if teeth: y1 = P(0, my + max(top, cv) + 3)[1]; q.rectangle([x - wd * k, y1 - 3 * k, x + wd * k, y1 + (teeth + 3 + max(top, cv)) * k], fill=(255, 252, 244, 255))
        if grit:
            q.rectangle([0, 0, S, S], fill=(255, 252, 244, 255)); ym = P(0, my + (top - hp) / 2)[1]; q.line([(0, ym), (S, ym)], fill=INK, width=int(1.2 * k))
            for t in range(-3, 4): q.line([(x + t * wd * .28 * k, 0), (x + t * wd * .28 * k, S)], fill=INK, width=int(1.0 * k))
        im.paste(L, (0, 0), M); stroke(pts + [pts[0]], 1.9 * k)
    curve = lambda wd, b, cx=0, tilt=0, ww=2.6: stroke([P(cx + t * wd, my + b * t * t - b * .35 + tilt * t) for t in [q / 10 - 1 for q in range(21)]], ww * k)
    if m == "flat": curve(8 * w, 0)
    elif m == "smile": curve(12 * w, 7)
    elif m == "smirk": curve(10, 4, 3, 3)
    elif m == "frown": curve(10 * w, -7)
    elif m == "wavy": stroke([P(t * 13, my + 2.2 * math.sin(t * 8)) for t in [q / 16 - 1 for q in range(33)]], 2.5 * k)
    elif m == "grin": lips(15 * w, 11, 0, 5, 1, cv=3)
    elif m == "laugh": lips(18 * w, 21, 0, 6, 1, cv=4, sh=.8)
    elif m == "grit": lips(14 * w, 7, 5, grit=1, sh=.5)
    elif m == "yell": lips(14 * w, 19, 5, 4, 1, cv=-3, sh=.7)
    elif m == "gasp": lips(6.5 * w, 12, 5)
    elif m == "o": lips(5.5, 7, 4, 0, 0)
    elif m == "a": lips(11 * w, 11, 2, 3, 1, cv=c.get("cv", 0))
    elif m == "e": lips(12 * w, 6, 1, 4, 0, cv=c.get("cv", 1))
    elif m == "yawn": lips(10, 20, 9, 0, 1, sh=.8)
    elif m == "tiny": curve(4, 1)
    if c.get("sweat"):
        x, y = P(40, 20); B = (120, 190, 235, 255); d.polygon([(x, y - 9 * k), (x - 4.5 * k, y + 1 * k), (x + 4.5 * k, y + 1 * k)], fill=B); d.ellipse([x - 4.8 * k, y - 3 * k, x + 4.8 * k, y + 6.5 * k], fill=B)
    if c.get("vein"):
        for a, b in (((-40, 30), (-34, 25)), ((-34, 25), (-29, 31)), ((-34, 25), (-35, 18))): stroke([P(*a), P(*b)], 2.2 * k, (190, 40, 40, 255))
    if o.get("extra"): o["extra"](im, P, k, stroke)
    return im.resize((C, C), Image.LANCZOS)


LOOK = {"calm": dict(mouth="flat"), "happy": dict(mouth="smile", lift=.3), "laugh": dict(arc=1, mouth="laugh", lift=.5), "grin": dict(mouth="grin", lift=.3, squint=.4), "bored": dict(open=.45, mouth="flat", brow=-.1, mw=1.1),
        "annoyed": dict(open=.55, mouth="frown", brow=.5, slant=.5), "strict": dict(open=.78, mouth="flat", brow=.75, slant=.6), "smirk": dict(open=.7, mouth="smirk", cock=.8), "angry": dict(open=.8, mouth="grit", brow=1.2, slant=1.1, red=.35, vein=1),
        "rage": dict(wide=.5, mouth="yell", brow=1.3, red=.6, vein=1), "strain": dict(open=.5, squint=.6, mouth="grit", brow=1.1, red=.5, sweat=1), "shock": dict(wide=1, mouth="gasp", lift=1, brow=-.3), "stun": dict(wide=.8, mouth="tiny", lift=.8),
        "worried": dict(mouth="wavy", brow=-.9, lift=.4, sweat=1), "sad": dict(open=.7, mouth="frown", brow=-.9), "dreamy": dict(open=.35, mouth="smile", brow=-.4, lift=.2, flush=1.6), "sleep": dict(open=0, mouth="tiny", brow=-.2),
        "yawn": dict(open=0, mouth="yawn", brow=-.5, lift=.4), "think": dict(mouth="smirk", look=(.6, .7), cock=.9, brow=.1)}
