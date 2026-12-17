"""painted faces for the stickmen: one sheet per person, 24 cells (6 x 4) of 512 px.
style "ours": lidded eyes under a heavy pen line, thick brows, a wide mouth full of separate teeth (our storykit cast).
style "kit1": two small ringed eyes, short thin brows, a small mouth (the cartoon-shorts-kit cast)."""
from PIL import Image, ImageDraw, ImageFilter
import math, random
from faces_human import LOOK
C = 512; SS = 2; INK = (28, 20, 28, 255); NAVY = (38, 24, 40, 255); TOOTH = (252, 250, 243, 255); TONG = (216, 78, 96, 255)


def sheet(cells, o):
    im = Image.new("RGBA", (C * 6, C * 4), o["skin"])
    for i, c in enumerate(cells): im.paste(face(dict(c), o), (C * (i % 6), C * (i // 6)))
    return im


def face(c, o):
    S = C * SS; k = S * .43 / 100; im = Image.new("RGBA", (S, S), o["skin"]); P = lambda x, y: (S / 2 + x * k, S / 2 - y * k); ours = o.get("style", "ours") == "ours"; INKC = INK if ours else (46, 26, 28, 255)
    T = [q / 10 - 1 for q in range(21)]; wide = c.get("wide", 0); op = c.get("open", 1.0); lk = c.get("look", (0, 0)); m = c.get("mouth", "flat"); red = c.get("red", 0)
    soft = Image.new("RGBA", (S, S), (240, 110, 110, 0)); d = ImageDraw.Draw(soft)
    if red: d.rectangle([0, 0, S, S], fill=(232, 64, 42, int(150 * red)))
    ch = 90 if c.get("flush", 1) > 1.2 or red else (46 if m in ("laugh", "grin", "yell", "smile") else 0)
    if ch:
        for e in (-1, 1): x, y = P(e * 34, -10); d.ellipse([x - 9 * k, y - 5.5 * k, x + 9 * k, y + 5.5 * k], fill=(240, 120, 124, ch))
    im.alpha_composite(soft.filter(ImageFilter.GaussianBlur(3 * k))); d = ImageDraw.Draw(im)
    if o.get("stubble"):
        r = random.Random(3)
        for _ in range(150):
            x, y = r.uniform(-44, 44), r.uniform(-52, -16)
            if y < -20 - 12 * (1 - abs(x) / 44) and x * x + (y + 6) ** 2 < 50 ** 2: a, b = P(x, y); d.ellipse([a - .65 * k, b - .65 * k, a + .65 * k, b + .65 * k], fill=(104, 94, 110, 255))
    if o.get("freckles"):
        for e in (-1, 1):
            for a, b in ((25, -7), (31, -10), (36, -5), (29, -14)): x, y = P(e * a, b); d.ellipse([x - 1.1 * k, y - 1.1 * k, x + 1.1 * k, y + 1.1 * k], fill=(206, 120, 72, 255))

    def stroke(pts, w, col=INKC):
        """w: one width or one per point (a tapered pen stroke)"""
        n = len(pts); W = w if hasattr(w, "__len__") else [w] * n
        for i in range(n - 1):
            for j in range(9): t = j / 8; x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t; y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t; r = (W[i] + (W[i + 1] - W[i]) * t) / 2; d.ellipse([x - r, y - r, x + r, y + r], fill=col)

    def clipped(pts, fn):
        M = Image.new("L", (S, S), 0); ImageDraw.Draw(M).polygon(pts, fill=255); L = im.copy(); fn(ImageDraw.Draw(L)); im.paste(L, (0, 0), M); return ImageDraw.Draw(im)
    ex, cy = (o.get("ex", 15.5), 5) if ours else (o.get("ex", 13.5), 4); brow = c.get("brow", 0)
    for e in (-1, 1):
        cx = e * ex
        if ours:
            if c.get("arc"): stroke([P(cx + t * 8, cy - 3 + 7 * (1 - t * t)) for t in T], [(1.6 + 1.8 * (1 - t * t)) * k for t in T]); top = cy + 5
            elif op <= .08: stroke([P(cx + t * 8, cy - 1 - 3.4 * (1 - t * t)) for t in T], 2.4 * k); top = cy + 1
            elif wide > .3 or op > 1.1 or lk[1] > .3:      # round, when something really happens
                rx, ry = 9 + 2.2 * wide, 10.5 + 3 * wide; x, y = P(cx, cy); pr = 4.6 - 1.5 * wide; d.ellipse([x - rx * k, y - ry * k, x + rx * k, y + ry * k], fill=(255, 255, 255, 255), outline=INKC, width=int(1.9 * k)); px, py = x + lk[0] * (rx - pr - 1) * k, y - lk[1] * (ry - pr - 1) * k; d.ellipse([px - pr * k, py - pr * 1.15 * k, px + pr * k, py + pr * 1.15 * k], fill=INKC); d.ellipse([px - pr * .55 * k, py - pr * .75 * k, px, py - pr * .15 * k], fill=(255, 255, 255, 255)); top = cy + ry
            else:
                h = 3.5 + 7.5 * op * (1 - .35 * c.get("squint", 0)); ly = cy + 3.2 * op; sl = e * (c.get("slant", 0) * 3.2 - (1.2 if not c.get("slant") else 0))      # how far the eye shows under the lid
                L = [(cx + t * 8.2, ly + sl * t + 1.0 * (1 - t * t)) for t in T]; lo = [(cx - t * 7.4, ly - sl * t * .4 - h * (1 - t * t) ** .6) for t in T]; clip = [P(*q) for q in L + lo]
                d.polygon(clip, fill=(255, 255, 255, 255)); x, y = P(cx + lk[0] * 3 + .6, ly - h * .34); pr = 4.9; d = clipped(clip, lambda q: (q.ellipse([x - pr * k, y - pr * 1.25 * k, x + pr * k, y + pr * 1.25 * k], fill=INKC), q.ellipse([x - 2.6 * k, y - 1.2 * k, x - .4 * k, y + 1.2 * k], fill=(255, 255, 255, 255))))
                stroke([P(*q) for q in lo], .7 * k, (96, 84, 100, 255)); stroke([P(*q) for q in L], [(2.0 + 1.4 * (1 - t * t)) * k for t in T]); top = ly
            if o.get("lash"): stroke([P(cx + e * 8, top - (0 if wide < .3 else 6)), P(cx + e * 12.5, top + (3.5 if wide < .3 else 0))], [2.2 * k, .9 * k]); stroke([P(cx + e * 6, top + (1 if wide < .3 else -2)), P(cx + e * 10, top + (6 if wide < .3 else 3.5))], [2 * k, .8 * k])
            by = cy + 15 + 6 * (c.get("lift", 0) + (c.get("cock", 0) if e > 0 else 0)) + 5 * wide + (2 if c.get("arc") else 0); b = -.45 if abs(brow) < .15 else brow; B = [(cx + e * t * 9.5, by + b * 4.8 * t + 1.6 * (1 - t * t)) for t in T]; bw = o.get("bw", 3.6); stroke([P(*q) for q in B], [bw * (.45 + .75 * (1 - (t + 1) / 2)) * k for t in T], o.get("brow", INKC))
        else:
            if c.get("arc"): stroke([P(cx + t * 5.4, cy - 1 + 4.5 * (1 - t * t)) for t in T], 1.6 * k); top = cy + 5
            elif op <= .08: stroke([P(cx + t * 5.4, cy - 1 - 2 * (1 - t * t)) for t in T], 1.6 * k); top = cy + 3
            else:
                rx, ry = 6.0 + 1.6 * wide, 8.8 + 2.2 * wide; x, y = P(cx, cy); lid = max(0, (1 - op) * .95); d.ellipse([x - rx * k, y - ry * k, x + rx * k, y + ry * k], fill=(255, 255, 255, 255), outline=INKC, width=int(1.15 * k)); pr = 2.9 - .5 * wide; px, py = x + lk[0] * 2.6 * k, y - lk[1] * 3.6 * k + lid * ry * .7 * k
                d.ellipse([px - pr * k, py - pr * 1.55 * k, px + pr * k, py + pr * 1.55 * k], fill=INKC); d.ellipse([px - 1.5 * k, py - 2.6 * k, px - .1 * k, py - .8 * k], fill=(255, 255, 255, 255)); top = cy + ry
                if lid > .12: ly = cy + ry - 2 * ry * lid; sl = e * c.get("slant", 0) * 1.6; a, b_ = P(cx - rx - 1, cy + ry + 1.5); d.polygon([P(cx - rx - 1, cy + ry + 1.5), P(cx + rx + 1, cy + ry + 1.5), P(cx + rx + 1, ly + sl), P(cx - rx - 1, ly - sl)], fill=im.getpixel((int(P(0, cy)[0]), int(P(0, cy)[1])))); stroke([P(cx - rx, ly - sl), P(cx + rx, ly + sl)], 1.5 * k); top = ly + 2
            if o.get("lash"): stroke([P(cx + e * 5, top - 2), P(cx + e * 8.5, top + 1.5)], 1.2 * k); stroke([P(cx + e * 3.4, top - .6), P(cx + e * 6.2, top + 3.4)], 1.1 * k)
            by = cy + 14.5 + 4.5 * (c.get("lift", 0) + (c.get("cock", 0) if e > 0 else 0)) + 2.5 * wide; b = -.25 if abs(brow) < .15 else brow; stroke([P(cx + e * t * 5.6, by + b * 3 * t + 1.2 * (1 - t * t)) for t in T], [o.get("bw", 3.2) * .55 * (.75 + .35 * (1 - t * t)) * k for t in T], o.get("brow", INKC))
    my = (-18 if ours else -14) + o.get("my", 0); z = (1.0 if ours else .74 if m in ("yell", "grit", "laugh", "grin") else .56) * (1 if not c.get("mw") else c["mw"]); lw = (2.5 if ours else 1.5) * k; mx = 1.2 if ours else 0

    def line(hw, sag, asym=0): stroke([P(mx + t * hw * z, my + (sag * t * t - sag * .4 + asym * t) * (1 if ours else .6)) for t in T], [lw * (.6 + .5 * (1 - t * t)) for t in T])
    def bow(hw, cr, top, bot, rows=1, tongue=0, n=5, th=5.0):
        """an open mouth between two curves. cr = corners up, top / bot = the middle of the upper / lower lip"""
        v = 1 if ours else .78 if m in ("yell", "grit", "laugh", "grin") else .64; L = [(mx + t * hw * z, my + (cr * t * t + top * (1 - t * t)) * v) for t in T]; B = [(mx - t * hw * z, my + (cr * t * t + bot * (1 - t * t) ** .72 * 1.0) * v) for t in T]; pts = [P(*q) for q in L + B]

        def inside(q):
            q.rectangle([0, 0, S, S], fill=NAVY)
            if tongue: x, y = P(mx, my + bot * v); q.ellipse([x - hw * z * .5 * k, y - tongue * v * k, x + hw * z * .5 * k, y + tongue * v * k], fill=TONG)
            if ours or rows == 2 and m == "grit":
                for r in range(rows):      # separate teeth
                    for i in range(n):
                        a, b = -.86 + 1.72 * i / n + .03, -.86 + 1.72 * (i + 1) / n - .03; f = (lambda t: cr * t * t + top * (1 - t * t)) if r == 0 else (lambda t: cr * t * t + bot * (1 - t * t) ** .72); h = -th if r == 0 else th * .85; q.polygon([P(mx + a * hw * z, my + f(a) + (2 if r == 0 else -2)), P(mx + b * hw * z, my + f(b) + (2 if r == 0 else -2)), P(mx + b * hw * z, my + f(b) + h), P(mx + a * hw * z, my + f(a) + h)], fill=TOOTH)
            elif rows: y = P(0, my + (top + cr * .3) * v)[1]; q.rectangle([0, y - 30 * k, S, y + th * .5 * k], fill=TOOTH)
        nonlocal d; d = clipped(pts, inside); stroke(pts + [pts[0]], lw * .85)
        if ours and cr > 3:
            for e in (-1, 1): stroke([P(mx + e * (hw * z - 1.4), my + cr + 2.6), P(mx + e * (hw * z + 2), my + cr - 1.6)], lw * .7)
    if m == "flat": line(15, 0, 1.6)
    elif m == "smile": bow(23, 6, -1.5, -8, n=6, th=4.2) if ours else line(14, 8)
    elif m == "smirk": line(17, 3, 4.4); stroke([P(mx + 17 * z - 1.5, my + 8 * (1 if ours else .5)), P(mx + 17 * z + 1.8, my + 4.2 * (1 if ours else .5))], lw * .7)
    elif m == "frown": line(16, -9)
    elif m == "wavy": stroke([P(mx + t * 17 * z, my + (2.6 if ours else 1.9) * math.sin(t * 7.5)) for t in [q / 16 - 1 for q in range(33)]], lw)
    elif m == "grin": bow(26, 8, -1, -13, n=6, th=5.5)
    elif m == "laugh": bow(26, 8, 0, -23, n=6, th=5.6, tongue=7)
    elif m == "grit": bow(20, -1, 5, -6, rows=2, n=6, th=5.1)
    elif m == "yell": bow(19, -5, 6, -20, rows=2, n=5, th=4.8, tongue=6)
    elif m == "gasp": bow(9, -3, 5, -13, rows=0, tongue=4)
    elif m == "o": bow(7.5, -1, 4.5, -7, rows=0)
    elif m == "a": bow(18, 3, 1.5, -12, n=5, th=4.6, tongue=4)
    elif m == "e": bow(20, 4, 0, -7, n=6, th=4.2)
    elif m == "yawn": bow(13, -8, 8, -18, rows=1, n=4, th=3.6, tongue=7)
    elif m == "tiny": line(6, 1)
    if c.get("sweat"):
        for (a, b, q) in ((37, 24, 1.0), (-40, 14, .8)): x, y = P(a, b); d.polygon([(x, y - 9 * q * k), (x - 4.2 * q * k, y + k), (x + 4.2 * q * k, y + k)], fill=(150, 210, 246, 255)); d.ellipse([x - 4.5 * q * k, y - 3 * q * k, x + 4.5 * q * k, y + 6 * q * k], fill=(150, 210, 246, 255))
    if c.get("vein"):
        for q in (((-40, 33), (-34, 28)), ((-34, 28), (-29, 34)), ((-34, 28), (-35, 21))): stroke([P(*a) for a in q], 2.3 * k, (200, 34, 44, 255))
    if o.get("extra"): o["extra"](im, P, k, stroke)
    return im.resize((C, C), Image.LANCZOS)
