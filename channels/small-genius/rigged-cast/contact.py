"""python contact.py FRAMEDIR OUT.jpg [n per row] [which fps folder] [shots a-b]: key frames side by side, graded like the film"""
import sys, os, json, glob, numpy as np
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__)); import finish as FN
d, out = sys.argv[1:3]; n = int(sys.argv[3]) if len(sys.argv) > 3 else 8; fps = sys.argv[4] if len(sys.argv) > 4 else "24"; F = json.load(open(H + "/film/%s/film.json" % fps)); lo, hi = map(int, sys.argv[5].split("-")) if len(sys.argv) > 5 else (1, 99); P = []
for s in F["shots"]:
    for f in sorted(glob.glob(d + "/f????.png")):
        k = int(f[-8:-4])
        if s["f0"] <= k < s["f1"] and lo <= s["i"] + 1 <= hi: x = np.asarray(Image.open(f).convert("RGB")); P.append((s["i"] + 1, k, FN.grade(x, s["light"]) if fps == "24" else x))
W = 1960 // n; HH = W * 16 // 9; im = Image.new("RGB", (W * n, HH * -(-len(P) // n)))
for i, (a, k, x) in enumerate(P): t = Image.fromarray(x).resize((W, HH), Image.LANCZOS); ImageDraw.Draw(t).text((6, 4), "%d  f%d" % (a, k), fill="white", stroke_width=2, stroke_fill="black", font=ImageFont.truetype("arial.ttf", 18)); im.paste(t, (W * (i % n), HH * (i // n)))
im.save(out, quality=90)
