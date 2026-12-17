"""grading for ours, captions + sound for both versions"""
import os, sys, json, subprocess, time, numpy as np
H = os.path.dirname(os.path.abspath(__file__))
for p in (H + "/../pipeline-compare/ours/storykit", H + "/../../storykit"):
    if os.path.exists(p): KIT = os.path.abspath(p); break
for p in (KIT, KIT + "/engine"): sys.path.insert(0, p)
import looks
G = dict(block=dict(gamma=1.08, floor=.08, shadow="#4a3a80", shadow_k=.10, light="#ffe2b8", light_k=.10, contrast=1.10, sat=1.22, vig=.14), cell=dict(gamma=1.16, shadow="#b05078", shadow_k=.05, light="#fff4ea", light_k=.05, contrast=1.04, sat=1.22, vig=.08, floor=.05), shop=dict(shadow="#3a2f70", shadow_k=.16, light="#ffdca0", light_k=.12, contrast=1.10, sat=1.2, vig=.22), office=dict(lift=(.012, .012, .04), shadow="#1f2a80", shadow_k=.26, light="#ffd08a", light_k=.14, contrast=1.10, sat=1.22, vig=.26), nightcell=dict(lift=(.014, .010, .04), shadow="#2a2480", shadow_k=.24, light="#ffcf98", light_k=.12, contrast=1.10, sat=1.2, vig=.24), yard=dict(shadow="#2f3a90", shadow_k=.12, light="#ffe8b0", light_k=.10, sat=1.28, contrast=1.10, vig=.14))
def gvec(n): looks.LOOKS["_" + n] = {"grade": G[n]}; return looks.gvec("_" + n)
def grade(x, n): return looks.grade(x, gvec(n))


# ---------------------------------------------------------------- captions and the finished file
from PIL import Image, ImageDraw, ImageFont
import settings
LOOK = {"kit1": dict(font="Kanit-ExtraBoldItalic.ttf", size=.088, line="#2e1a24"), "ours": dict(font="BarlowSemiCondensed-Bold.ttf", size=.098, line="#0c0a10")}
KEY = {"pink": "#ff9cc8", "15": "#ffd23f", "20": "#ffd23f", "minutes": "#ffd23f", "red": "#ff6a5e", "300": "#ffd23f", "wait": "#ffd23f", "stopwatch": "#ffd23f", "rip": "#ff6a5e", "slams": "#ffd23f", "truckload": "#ff9cc8", "only": "#ffd23f"}
def grouped(b=H + "/build"):
    import assemble; return assemble.captions(b, json.load(open(b + "/film.json")))
class Captions:
    def __init__(s, ver, W=1080, b=H + "/build"):
        s.L = LOOK[ver]; s.W = W; s.G = grouped(b); s.c = {}; f = os.path.join(settings.FONTS, s.L["font"]); s.f = f if os.path.exists(f) else os.path.join(settings.FONTS, "BarlowSemiCondensed-Bold.ttf")
    def draw(s, im, t):
        g = next((g for g in s.G if g["s"] - .02 <= t < g["e"]), None)
        if not g: return im
        W, HH = im.size; k = min(1, .84 + max(0, t - g["s"]) * 1.7); z = int(W * s.L["size"] * k); key = (g["t"], z)
        if key not in s.c:
            f = ImageFont.truetype(s.f, z)
            while f.getlength(g["t"]) > W * .84: z -= 2; f = ImageFont.truetype(s.f, z)
            c = Image.new("RGBA", (W, int(W * .22)), (0, 0, 0, 0)); d = ImageDraw.Draw(c); x = (W - f.getlength(g["t"])) / 2; y = c.height // 2; st = max(2, int(z * .10)); ws = g["t"].split(" ")
            for pas in (0, 1):
                u = x
                for w in ws: d.text((u, y), w, font=f, anchor="lm", fill=s.L["line"] if pas == 0 else KEY.get(w.lower().strip(".,?!'"), "white"), stroke_width=st if pas == 0 else 0, stroke_fill=s.L["line"]); u += f.getlength(w + " ")
            s.c[key] = c
        c = s.c[key]; im.paste(c, (0, int(HH * .70 - c.height / 2)), c); return im
def writer(tmp, fps, nf, W=1080, t0=0, audio=H + "/build/audio/mix.wav"):
    return subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "%dx%d" % (W, W * 16 // 9), "-r", str(fps), "-i", "-", "-ss", "%.3f" % t0, "-i", audio, "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-vf", "scale=out_color_matrix=bt709", "-c:a", "aac", "-b:a", "256k", "-t", "%.3f" % (nf / fps), "-movflags", "+faststart", tmp], stdin=subprocess.PIPE)
