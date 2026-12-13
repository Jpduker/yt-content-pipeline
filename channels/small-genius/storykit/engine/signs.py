"""Painted signs from the story file: name: {text: ["LINE", "LINE"], bg: "#hex", color: "#hex", border: "#hex", shape: shop|board|card|poster}"""
import os, sys, random
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import settings; F = settings.FONTS + "/"; FT = {"fat": "DelaGothicOne-Regular.ttf", "plain": "BarlowSemiCondensed-Bold.ttf", "script": "Kanit-BlackItalic.ttf"}
SHAPE = {"shop": (1024, 200), "board": (1400, 620), "card": (480, 340), "poster": (600, 800), "post": (1000, 600)}
def fit(d, t, n, w, h):
    s = 12
    while True:
        b = d.textbbox((0, 0), t, font=ImageFont.truetype(F + FT[n], s + 4))
        if b[2] - b[0] > w or b[3] - b[1] > h: return ImageFont.truetype(F + FT[n], s)
        s += 4
def make(out, name, d):
    """a line is "TEXT" or {t: TEXT, color, size, font}"""
    if isinstance(d, (str, list)): d = {"text": d}
    bad = set(d) - {"text", "bg", "color", "border", "shape", "font"}
    if bad: raise ValueError("unknown word %s" % ", ".join(bad))
    w, h = SHAPE[d.get("shape", "shop" if name.startswith("shop") else "card")]; tx = d["text"] if isinstance(d["text"], list) else [d["text"]]; col = d.get("color", "#2a1a30"); im = Image.new("RGB", (w, h), d.get("bg", "#f6f0e0")); g = ImageDraw.Draw(im)
    if d.get("border"): g.rectangle((10, 10, w - 11, h - 11), outline=d["border"], width=max(6, h // 40))
    L = [x if isinstance(x, dict) else {"t": x} for x in tx]; n = sum(x.get("size", 1) for x in L); y = h * .09
    for x in L:
        hh = h * .82 * x.get("size", 1) / n; f = fit(g, str(x["t"]), x.get("font", d.get("font", "fat")), w * .88, hh - 8); b = g.textbbox((0, 0), str(x["t"]), font=f); g.text((w / 2 - (b[0] + b[2]) / 2, y + hh / 2 - (b[1] + b[3]) / 2), str(x["t"]), font=f, fill=x.get("color", col)); y += hh
    r = random.Random(sum(map(ord, name))); g = ImageDraw.Draw(im, "RGBA")
    for _ in range(60): x, y, a = r.uniform(0, w), r.uniform(0, h), r.uniform(2, 14); g.ellipse((x, y, x + a, y + a * r.uniform(.3, 1)), fill=(40, 30, 20, r.randint(8, 26)))
    im.save(os.path.join(out, name + ".png"))
