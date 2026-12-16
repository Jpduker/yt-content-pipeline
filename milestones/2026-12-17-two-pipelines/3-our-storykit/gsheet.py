"""graded contact sheet from build/gpu: python gsheet.py story cols"""
import sys, os, glob, json; sys.path.insert(0, "."); sys.path.insert(0, "engine")
import looks, numpy as np; from PIL import Image, ImageDraw
st = sys.argv[1]; b = "stories/%s/build/" % st; F = json.load(open(b + "film.json", encoding="utf-8")); want = [int(x) for x in sys.argv[3].split(",")]; cols = int(sys.argv[2]); ims = []
for f in want:
    im = Image.open(b + "gpu/f%04d.png" % f).convert("RGB"); im = Image.fromarray(looks.grade(np.asarray(im), looks.at(F["light"], (f - 1) / 24, looks.gvec))); ImageDraw.Draw(im).text((5, 4), "%.1f" % ((f - 1) / 24), fill="white", stroke_width=2, stroke_fill="black"); ims.append(im)
w, h = ims[0].size; S = Image.new("RGB", (cols * w, -(-len(ims) // cols) * h))
for i, im in enumerate(ims): S.paste(im, (i % cols * w, i // cols * h))
S.save(b + "gsheet.jpg", quality=90)
