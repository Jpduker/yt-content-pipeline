"""frames + captions + sound -> mp4"""
import os, sys, json, subprocess
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import settings; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import looks, numpy as np
FT = os.path.join(settings.FONTS, "BarlowSemiCondensed-Bold.ttf")
ST = set("a the of to and in on at his her he she it so you your this its for with be as has had by i me my is are was an or but no".split())
def captions(b, F):
    words = json.load(open(os.path.join(b, "audio", "vo_words.json"))); lines = json.load(open(os.path.join(b, "audio", "vo_lines.json")))["lines"]; G = []; T = F["nf"] / F["fps"]
    for l in lines:      # the last word of a question or a shout keeps its mark
        ws = [w for w in words if w["line"] == l["id"]]
        if ws and l["text"].strip()[-1:] in "?!": ws[-1]["m"] = l["text"].strip()[-1]
    for w in words:      # 1-2 words: a small word leans on the next one; never across a line
        t = w["w"].upper() + w.get("m", "")
        if G and G[-1]["line"] == w["line"] and G[-1]["small"] and G[-1]["n"] < (3 if len(G[-1]["t"]) + len(t) < 12 else 2) and w["s"] - G[-1]["e"] < .25: g = G[-1]; g["t"] += " " + t; g["e"] = w["e"]; g["n"] += 1; g["small"] = w["w"].lower() in ST
        else: G.append(dict(t=t, s=w["s"], e=w["e"], line=w["line"], n=1, small=w["w"].lower() in ST))
    for i, g in enumerate(G): nx = G[i + 1]["s"] if i + 1 < len(G) else T; g["e"] = min(nx, g["e"] + .35) if nx - g["e"] > .35 else nx
    for g in G:          # a held caption never runs over a cut
        for c in [k["f"] for k in F["camera"] if k["cut"] and k["f"] > 1]:
            if g["s"] < (c - 1) / 24 - .05 < g["e"]: g["e"] = (c - 1) / 24 - .001
    return G
def run(b, d, out, W=1080, step=1, crf=17, preset="slow"):
    F = json.load(open(os.path.join(b, "film.json"), encoding="utf-8")); HH = W * 16 // 9; G = captions(b, F) if F["captions"] else []; ca = {}; miss = 0; im = None
    def cap(g, age):
        k = min(1, .86 + age * .07); s = int(W * .098 * k); key = (g["t"], s)
        if key not in ca:
            f = ImageFont.truetype(FT, s)
            while f.getlength(g["t"]) > W * .86: s -= 2; f = ImageFont.truetype(FT, s)
            c = Image.new("RGBA", (W, int(W * .22)), (0, 0, 0, 0)); ImageDraw.Draw(c).text((W // 2, c.height // 2), g["t"], font=f, fill="white", anchor="mm", stroke_width=max(2, int(s * .10)), stroke_fill="#0c0a10"); ca[key] = c
        return ca[key]
    tmp = out[:-4] + "_part.mp4"; p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "%dx%d" % (W, HH), "-r", str(F["fps"] / step), "-i", "-", "-i", os.path.join(b, "audio", "mix.wav"), "-c:v", "libx264", "-preset", preset, "-crf", str(crf), "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-vf", "scale=out_color_matrix=bt709", "-c:a", "aac", "-b:a", "256k", "-t", "%.3f" % (F["nf"] / F["fps"]), "-movflags", "+faststart", tmp], stdin=subprocess.PIPE)
    for f in range(1, F["nf"] + 1, step):
        q = os.path.join(d, "f%04d.png" % f)
        if os.path.exists(q): im = Image.open(q).convert("RGB"); im = im if im.size == (W, HH) else im.resize((W, HH), Image.LANCZOS)
        else: miss += 1
        t = (f - 1) / F["fps"]; g = next((g for g in G if g["s"] - .02 <= t < g["e"]), None); fr = Image.fromarray(looks.grade(np.asarray(im), looks.at(F["light"], t, looks.gvec))) if im else Image.new("RGB", (W, HH))
        if g: c = cap(g, int((t - g["s"]) * 24)); fr.paste(c, (0, int(HH * .69 - c.height / 2)), c)
        p.stdin.write(fr.tobytes())
    p.stdin.close()
    if p.wait(): raise SystemExit("the video could not be written")
    os.replace(tmp, out); return miss, len(G)
