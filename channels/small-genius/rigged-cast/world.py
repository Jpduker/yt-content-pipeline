"""every set and prop of the film as plain geometry both pipelines read: python world.py -> world/world.npz + world/*.png
Story space: Y up, +Z towards the corridor, metres. A group is shown or hidden per shot; a prop is a group that also moves."""
import os, math, random, json, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); PI = math.pi; FT = os.path.expanduser("~/Downloads/YouTube/library/fonts/BarlowSemiCondensed-Bold.ttf"); FK = FT.replace("BarlowSemiCondensed-Bold", "Kanit-BlackItalic")
PINK = "#ff9cc2"
#            colour, kind, roughness, glow
MAT = dict(wall=("#8fa3ad", "plaster", .9), wall2=("#5f7683", "plaster", .9), wallhi=("#c6ced0", "plaster", .9), conc=("#9aa0a4", "concrete", .85), floor=("#8e9496", "floor", .55), yellow=("#f0b83a", "paint", .6), steel=("#4c5a66", "paint", .45), bars=("#39454f", "paint", .4), rail=("#d99a2e", "paint", .5), dark=("#23252c", "paint", .6), black=("#14141a", "paint", .5), chrome=("#c3cad2", "steel", .25), white=("#f4f0e6", "paint", .6), cream=("#ece0c4", "paint", .7), red=("#d8382f", "paint", .45), redp=("#c81f2c", "gloss", .2), green=("#4f8a5f", "paint", .6), blue=("#3f6fa0", "paint", .55), teal=("#2f8f93", "paint", .5), navy=("#27324a", "paint", .6), wood=("#a9713f", "wood", .7), wood2=("#7d4f2c", "wood", .75), woodl=("#d3a267", "wood", .7),
           cgrey=("#8d9ea6", "plaster", .9), cwrong=("#f3a48e", "plaster", .85), cpink=("#ffabca", "plaster", .8), cpinkd=("#ee86ac", "floor", .6), cwrongd=("#c97f72", "floor", .6), wet=("#ff8db8", "paint", .5), pgloss=("#ff6fa5", "gloss", .18), pwhite=("#fffaf0", "gloss", .18), bench=("#6d7f8a", "paint", .5), lamp=("#fff0c8", "light", 1, 5.0), lampoff=("#fff6dc", "light", 1, 1.2), bulb=("#ffd58a", "light", 1, 7.0), skyp=("#a9d4ef", "light", 1, 1.6), night=("#26356a", "light", 1, .5), led=("#ff4a3a", "light", 1, 3.0),
           brick=("#b8795a", "brick", .9), brick2=("#a2684e", "brick", .9), stone=("#cfc4ad", "concrete", .9), roof=("#5b5f70", "concrete", .9), grass=("#86ad52", "grass", 1), grass2=("#9cbb5a", "grass", 1), hill=("#7aa66a", "grass", 1), hill2=("#8fb49a", "grass", 1), road=("#6d6c74", "asphalt", .95), dirt=("#c9a878", "asphalt", 1), leaf=("#5d9447", "leaf", 1), leaf2=("#78a94c", "leaf", 1), trunk=("#7a5338", "wood", .9), win=("#33445a", "glass", .2), winl=("#ffd98a", "light", 1, .8), tyre=("#25242a", "paint", .9), truckp=("#ff7fae", "gloss", .3), truckw=("#fff4ea", "gloss", .35), glass=("#b5d8e8", "glass", .1), gull=("#f7f5f0", "paint", .8), gullg=("#a9b3c0", "paint", .8), beak=("#f0a02c", "paint", .6), spar=("#a9774c", "paint", .9), sparl=("#eddcc0", "paint", .9), paper=("#fbf7ea", "paint", .9), cork=("#c79a62", "plaster", .95), skin=("#f3cfae", "paint", .7), rug=("#b8504a", "paint", .95), screen=("#dfe8e0", "light", 1, .9), daisy=("#ffffff", "paint", .8), sunny=("#ffc83a", "paint", .8), stem=("#5d9447", "paint", .8))
TEX = {}
def rnd(s): return random.Random(s)


class G:
    """geometry of one group"""
    def __init__(s): s.b = {}; s.M = np.eye(4)
    def put(s, m, V, N, F, UV=None):
        V = np.asarray(V, float); N = np.asarray(N, float); F = np.asarray(F, int); R = s.M[:3, :3]; V = V @ R.T + s.M[:3, 3]; N = N @ np.linalg.inv(R); N = N / np.maximum(1e-9, np.linalg.norm(N, axis=1, keepdims=True))
        if np.linalg.det(R) < 0: F = F[:, ::-1]
        if UV is None: a = np.abs(N).argmax(1); UV = np.where((a == 0)[:, None], V[:, [2, 1]], np.where((a == 1)[:, None], V[:, [0, 2]], V[:, [0, 1]]))
        s.b.setdefault(m, []).append((V, N, np.asarray(UV, float), F)); return s
    def at(s, p=(0, 0, 0), ry=0, rx=0, rz=0, k=1.0):
        """a moved copy of the pen: with g.at(...) as q"""
        a, b, c = map(math.radians, (rx, ry, rz)); X = np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]]); Y = np.array([[math.cos(b), 0, math.sin(b)], [0, 1, 0], [-math.sin(b), 0, math.cos(b)]]); Z = np.array([[math.cos(c), -math.sin(c), 0], [math.sin(c), math.cos(c), 0], [0, 0, 1]]); g = G(); g.b = s.b; m = np.eye(4); m[:3, :3] = Y @ X @ Z * np.asarray(k); m[:3, 3] = p; g.M = s.M @ m; return g
    def box(s, c, d, m, r=.012):
        c = np.asarray(c, float); h = np.abs(np.asarray(d, float)) / 2; r = min(r, h.min() * .45); V = []; N = []; F = []; ix = {}
        for sx in (-1, 1):
            for sy in (-1, 1):
                for sz in (-1, 1):
                    q = np.array([sx, sy, sz], float)
                    for a in range(3): v = q * (h - r); v[a] = q[a] * h[a]; n = np.zeros(3); n[a] = q[a]; ix[(sx, sy, sz, a)] = len(V); V.append(c + v); N.append(n)
        def quad(a, b, c_, d_, out):
            p = [V[i] for i in (a, b, c_, d_)]; n = np.cross(p[1] - p[0], p[2] - p[0]); t = (a, b, c_, d_) if n @ out > 0 else (a, d_, c_, b); F.append(t[:3]); F.append((t[0], t[2], t[3]))
        for a in range(3):
            b, e = [(1, 2), (2, 0), (0, 1)][a]
            for sg in (-1, 1):
                k = []
                for u, w in ((-1, -1), (1, -1), (1, 1), (-1, 1)): q = [0, 0, 0]; q[a] = sg; q[b] = u; q[e] = w; k.append(ix[(*q, a)])
                o = np.zeros(3); o[a] = sg; quad(*k, o)
            for u in (-1, 1):
                for w in (-1, 1):
                    k = []
                    for t, ax in ((-1, b), (1, b), (1, e), (-1, e)): q = [0, 0, 0]; q[a] = t; q[b] = u; q[e] = w; k.append(ix[(*q, ax)])
                    o = np.zeros(3); o[b] = u; o[e] = w; quad(*k, o)
        for sx in (-1, 1):
            for sy in (-1, 1):
                for sz in (-1, 1): t = [ix[(sx, sy, sz, a)] for a in range(3)]; n = np.cross(V[t[1]] - V[t[0]], V[t[2]] - V[t[0]]); F.append(tuple(t) if n @ np.array([sx, sy, sz]) > 0 else tuple(t[::-1]))
        return s.put(m, V, N, F)
    def lathe(s, prof, m, c=(0, 0, 0), n=20, ax="y", flat=False):
        """prof = [(radius, height)]; sharp where two points sit on top of each other"""
        P = np.asarray(prof, float); V = []; N = []; F = []
        for (r0, h0), (r1, h1) in zip(P, P[1:]):
            if abs(r0 - r1) + abs(h0 - h1) < 1e-7: continue
            nr, nh = (h1 - h0), -(r1 - r0); l = math.hypot(nr, nh); b = len(V)
            for r, h in ((r0, h0), (r1, h1)):
                for i in range(n + 1): t = 2 * PI * i / n; V.append((r * math.cos(t), h, r * math.sin(t))); N.append((nr / l * math.cos(t), nh / l, nr / l * math.sin(t)))
            for i in range(n): F += [(b + i, b + n + 1 + i, b + n + 2 + i), (b + i, b + n + 2 + i, b + i + 1)]
        V = np.array(V); N = np.array(N)
        if not flat:      # round where the bend is gentle
            key = {}; [key.setdefault(tuple(np.round(v, 5)), []).append(i) for i, v in enumerate(V)]; N2 = N.copy()
            for I in key.values():
                for i in I: q = sum((N[j] for j in I if N[i] @ N[j] > .6), np.zeros(3)); N2[i] = q / max(1e-9, np.linalg.norm(q))
            N = N2
        A = {"y": np.eye(3), "x": np.array([[0, 1, 0], [1, 0, 0], [0, 0, -1.0]]), "z": np.array([[1, 0, 0], [0, 0, -1.0], [0, 1, 0]])}[ax]; V = V @ A.T + np.asarray(c); N = N @ A.T; F = np.array(F); n_ = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); bad = (n_ * N[F].sum(1)).sum(1) < 0; F[bad] = F[bad][:, ::-1]; return s.put(m, V, N, F)
    def cyl(s, c, r, h, m, ax="y", n=16, r2=None): r2 = r if r2 is None else r2; return s.lathe([(0, -h / 2), (r, -h / 2), (r, -h / 2), (r2, h / 2), (r2, h / 2), (0, h / 2)], m, c, n, ax)
    def rod(s, a, b, r, m, n=10):
        a, b = np.asarray(a, float), np.asarray(b, float); d = b - a; L = np.linalg.norm(d); d = d / L; x = np.cross(d, [0, 0, 1] if abs(d[2]) < .9 else [1, 0, 0]); x /= np.linalg.norm(x); z = np.cross(x, d); g = G(); g.b = s.b; m4 = np.eye(4); m4[:3, 0], m4[:3, 1], m4[:3, 2], m4[:3, 3] = x, d, z, (a + b) / 2; g.M = s.M @ m4; g.cyl((0, 0, 0), r, L, m, n=n); return s
    def ball(s, c, r, m, n=16, k=(1, 1, 1)): g = s.at(c, k=(np.array(k) * np.ones(3)) * np.eye(3).sum(0)) if False else s; a = [(r * math.sin(PI * j / (n // 2)), -r * math.cos(PI * j / (n // 2))) for j in range(n // 2 + 1)]; q = G(); q.lathe(a, m, n=n); [s.put(m, V * np.array(k) + np.asarray(c), N / np.array(k), F, UV) for V, N, UV, F in q.b[m]]; return s
    def card(s, c, w, h, tex, ry=0, rx=0, m=None):
        """a printed sheet facing +Z"""
        g = s.at(c, ry=ry, rx=rx); return g.put(m or "tex:" + tex, [(-w / 2, -h / 2, 0), (w / 2, -h / 2, 0), (w / 2, h / 2, 0), (-w / 2, h / 2, 0)], [(0, 0, 1)] * 4, [(0, 1, 2), (0, 2, 3)], [(0, 0), (1, 0), (1, 1), (0, 1)])
    def quad(s, P, m, uv=None): P = np.asarray(P, float); n = np.cross(P[1] - P[0], P[2] - P[0]); return s.put(m, P, [n] * 4, [(0, 1, 2), (0, 2, 3)], uv)
W = {}
def grp(n): W[n] = W.get(n) or G(); return W[n]


# ================================================================ printed things
def img(n, w, h, bg, fn): im = Image.new("RGB", (w, h), bg); fn(ImageDraw.Draw(im), im); os.makedirs(H + "/world", exist_ok=True); im.save(H + "/world/%s.png" % n)
def T(d, xy, t, sz, c="#201a22", f=FT, a="mm"): d.text(xy, t, font=ImageFont.truetype(f, sz), fill=c, anchor=a)
def prints():
    img("cell7", 512, 200, "#f0b83a", lambda d, i: (d.rectangle([10, 10, 501, 189], outline="#201a22", width=8), T(d, (256, 98), "CELL 7", 150)))
    for k in (5, 6, 8, 9): img("cell%d" % k, 256, 100, "#d8d4c6", lambda d, i, k=k: T(d, (128, 49), "CELL %d" % k, 70, "#39454f"))
    img("rules", 512, 700, "#fbf7ea", lambda d, i: (d.rectangle([0, 0, 512, 120], fill="#c8382f"), T(d, (256, 60), "HOUSE RULES", 76, "#fff"), [T(d, (40, 190 + 88 * j), t, 46, a="lm") for j, t in enumerate(("1. NO SHOUTING", "2. NO SPOONS", "3. NO DIGGING", "4. BE NICE TO BOB", "5. LIGHTS OUT AT 9"))]))
    img("wet", 512, 360, "#fbf7ea", lambda d, i: (d.rectangle([8, 8, 503, 351], outline="#e0568c", width=12), T(d, (256, 130), "WET", 170, "#e0568c"), T(d, (256, 270), "PAINT (AGAIN)", 72)))
    def sw(d, i):
        for y, (c, t) in enumerate((("#f3a48e", "SALMON"), ("#ffb9cf", "BLUSH"), (PINK, "PINK No. 15"), ("#e0568c", "PUNCH"))): d.rectangle([24, 24 + 178 * y, 488, 168 + 178 * y], fill=c); T(d, (40, 148 + 178 * y), t, 40, "#4a2030", a="ls")
        d.rectangle([14, 370, 498, 534], outline="#201a22", width=10)
    img("swatch", 512, 740, "#fffdf6", sw)
    def watch(d, i):
        d.ellipse([6, 6, 1017, 1017], fill="#fffaf0", outline="#201a22", width=20)
        for m in range(60): a = m * PI / 30; r0 = 400 if m % 5 else 365; d.line([512 + 450 * math.sin(a), 512 - 450 * math.cos(a), 512 + r0 * math.sin(a), 512 - r0 * math.cos(a)], fill="#201a22", width=8 if m % 5 else 16)
        d.pieslice([130, 130, 894, 894], -90, 0, fill="#ffc2d6")
        for j in range(12): a = j * PI / 6; T(d, (512 + 300 * math.sin(a), 512 - 300 * math.cos(a)), str(j * 5 or 60), 92, "#d8382f" if j == 3 else "#201a22")
        T(d, (512, 680), "MINUTES", 50, "#8a7a80")
    img("watch", 1024, 1024, "#fffaf0", watch)
    def led(d, i):
        for k, t in enumerate(CLOCK): x, y = (k % 4) * 256, (k // 4) * 128; d.rectangle([x, y, x + 255, y + 127], fill="#1a0f12"); T(d, (x + 128, y + 62), t, 104, "#ff5a44")
    img("led", 1024, 1024, "#1a0f12", led)
    def truck(d, i):
        d.rectangle([0, 300, 1200, 420], fill="#ffffff"); T(d, (600, 170), "PINK No. 15", 190, "#ffffff", FK); T(d, (600, 358), "CALMS ANYONE IN 15 MINUTES", 78, "#e0568c")
        for x in (70, 1130): d.ellipse([x - 40, 130, x + 40, 210], fill="#ffffff"); d.polygon([(x - 34, 150), (x + 34, 150), (x, 80)], fill="#ffffff")
    img("truck", 1200, 480, "#ff7fae", truck); img("label", 512, 256, "#fffaf0", lambda d, i: (d.rectangle([0, 150, 512, 256], fill=PINK), T(d, (256, 78), "PINK", 120, "#e0568c", FK), T(d, (256, 204), "No. 15", 80, "#fff")))
    img("redl", 512, 256, "#fffaf0", lambda d, i: (T(d, (256, 80), "RED", 130, "#c81f2c"), T(d, (256, 196), "1 PINT", 80))); img("whitel", 512, 256, "#3f6fa0", lambda d, i: (T(d, (256, 80), "WHITE", 130, "#fff"), T(d, (256, 196), "1 GALLON", 80, "#fff")))
    img("prison", 1200, 180, "#e9dfc6", lambda d, i: (d.rectangle([8, 8, 1191, 171], outline="#4c4038", width=8), T(d, (600, 88), "COUNTY JAIL", 140, "#4c4038")))
    def mon(d, i):
        d.rectangle([0, 0, 640, 480], fill="#3a2230"); d.polygon([(120, 90), (520, 90), (520, 330), (120, 330)], fill="#f58fb4"); d.polygon([(0, 0), (120, 90), (120, 330), (0, 480)], fill="#d9739a"); d.polygon([(640, 0), (520, 90), (520, 330), (640, 480)], fill="#e07fa5"); d.polygon([(0, 480), (120, 330), (520, 330), (640, 480)], fill="#a9506f"); d.rectangle([60, 300, 250, 330], fill="#6d7f8a")
        d.ellipse([150, 170, 200, 222], fill="#e9bd94", outline="#201a22", width=4); d.pieslice([148, 160, 202, 215], 180, 360, fill="#2a2230"); d.rounded_rectangle([150, 220, 202, 300], 14, fill="#ef7d2e", outline="#201a22", width=4); d.rectangle([160, 296, 240, 314], fill="#ef7d2e"); d.rectangle([225, 300, 242, 360], fill="#ef7d2e")
        T(d, (16, 24), "CAM 7", 40, "#fff", a="lm"); d.ellipse([590, 12, 614, 36], fill="#ff3a2a"); [d.line([0, y, 640, y], fill="#2a1822", width=1) for y in range(0, 480, 6)]
    img("monitor", 640, 480, "#222222", mon); img("cal", 400, 520, "#fffdf6", lambda d, i: (d.rectangle([0, 0, 400, 110], fill="#3f6fa0"), T(d, (200, 55), "MARCH", 80, "#fff"), [T(d, (45 + 52 * (k % 7), 160 + 66 * (k // 7)), str(k + 1), 34) for k in range(31)], d.ellipse([20 + 52 * 0, 252, 70, 302], outline="#d8382f", width=6)))
    img("chart", 700, 500, "#fffdf6", lambda d, i: (T(d, (350, 50), "ANGER IN THE PINK ROOM", 54), d.line([80, 100, 80, 430, 660, 430], fill="#201a22", width=8), d.line([(90, 130), (180, 170), (270, 270), (350, 380), (400, 405)], fill="#e0568c", width=16, joint="curve"), d.line([400, 100, 400, 430], fill="#d8382f", width=5), T(d, (400, 465), "15 MIN", 44, "#d8382f")))
    img("poster", 400, 560, "#f0b83a", lambda d, i: (d.ellipse([90, 90, 310, 310], fill="#fffaf0", outline="#201a22", width=10), d.arc([140, 150, 260, 260], 20, 160, fill="#201a22", width=12), d.ellipse([150, 160, 180, 200], fill="#201a22"), d.ellipse([220, 160, 250, 200], fill="#201a22"), T(d, (200, 400), "KEEP", 110), T(d, (200, 495), "CALM", 110)))
CLOCK = ["00:00", "05:00", "10:00", "14:58", "14:59", "15:00", "15:01", "15:02", "16:00", "17:00", "18:00", "19:00", "20:00", "20:07", "23:00", "--:--"] + ["%02d:%02d" % (m, (m * 23) % 60) for m in range(1, 16)]
CLOCK = CLOCK[:32]


# ================================================================ the cell block
def bars(g, x0, x1, y0, y1, z, n=None, m="bars", r=.016, flat=True):
    n = n or max(2, round((x1 - x0) / .125)); [g.cyl((x0 + (x1 - x0) * (i + .5) / n, (y0 + y1) / 2, z), r, y1 - y0, m, n=8) for i in range(n)]
    if flat: [g.box(((x0 + x1) / 2, y, z), (x1 - x0, .06, .03), m, .006) for y in (y0 + .03, (y0 + y1) / 2 + .08, y1 - .03)]
def cot(g, x, z, sheet="cream", ry=0):
    q = g.at((x, 0, z), ry=ry); q.box((0, .36, 0), (.80, .07, 1.9), "steel"); q.box((0, .45, 0), (.74, .14, 1.84), sheet, .05); q.box((0, .56, -.72), (.52, .11, .32), "white", .05); [q.cyl((a * .36, .18, b * .9), .022, .36, "steel", n=8) for a in (-1, 1) for b in (-1, 1)]; q.box((0, .535, .25), (.78, .03, 1.2), "blue", .015)
def toilet(g, x, z, ry=0):
    q = g.at((x, 0, z), ry=ry); q.lathe([(0, 0), (.13, 0), (.13, 0), (.11, .16), (.19, .34), (.205, .39), (.205, .39), (.15, .40), (.13, .33), (0, .28)], "chrome", (0, 0, .24)); q.box((0, .62, .02), (.40, .50, .16), "chrome", .03); q.box((0, .90, .10), (.34, .10, .24), "chrome", .04); q.rod((0, .95, .03), (0, 1.02, .10), .014, "chrome"); q.ball((.12, .68, .11), .025, "dark", 10)
def block():
    g = grp("block"); r = rnd(4); D = 3.4; TOP = 2.9
    g.box((0, -.1, 3.2), (19, .2, 6.4), "floor", .0); [g.box((0, .003, z), (19, .006, .07), "yellow", 0) for z in (1.05, 4.9)]; [g.box((x, .002, 3.2), (.02, .004, 6.4), "wall2", 0) for x in range(-9, 10, 3)]
    for c in range(-3, 4):      # seven cells in a row; the middle one is built apart
        x = c * 3.2; g.box((x + 1.6, TOP / 2 + .1, -D / 2 - .02), (.2, TOP + .2, D + .12), "wall", 0) if c < 3 else 0
        if c == 0: continue
        g.box((x, -.05, -D / 2), (3.0, .1, D), "conc", 0); g.box((x, TOP / 2, -D - .05), (3.2, TOP, .1), "wall2", 0); g.box((x, TOP + .05, -D / 2), (3.0, .1, D), "wall", 0); s = -1 if c % 2 else 1; cot(g, x - s * 1.02, -2.2, r.choice(("cream", "green", "blue"))); toilet(g, x + s * 1.0, -D + .10); g.box((x, 2.15, -D + .012), (.9, .5, .03), "skyp", 0); bars(g, x - .45, x + .45, 1.9, 2.4, -D + .05, 5, flat=False); g.box((x + s * .2, 1.45, -D + .012), (.4, .55, .02), "paper", 0)
        bars(g, x - 1.5, x + 1.5, .06, TOP - .06, 0); g.box((x, TOP - .02, 0), (3.2, .10, .12), "steel"); g.box((x, .02, 0), (3.2, .05, .10), "steel"); g.box((x + .05, TOP / 2, .012), (.07, TOP, .05), "steel"); g.box((x + 1.2, TOP / 2, .012), (.07, TOP, .05), "steel"); g.box((x + .18, 1.15, .035), (.16, .24, .06), "steel"); g.card((x - .75, TOP + .22, .105), .62, .24, "cell%d" % (7 + c)) if abs(c) < 3 else 0
    # over the cells: the beam, the walkway and the second row
    g.box((0, 3.12, .0), (22.4, .46, .18), "wallhi", .01); g.box((0, 3.38, .62), (22.4, .12, 1.5), "conc", .01); g.box((0, 3.33, 1.38), (22.4, .26, .05), "yellow", .008); [g.box((x, 3.22, .65), (.10, .20, 1.3), "steel") for x in np.arange(-9.6, 9.7, 1.6)]
    for x in np.arange(-11, 11.1, 1.1): g.cyl((x, 3.95, 1.34), .020, 1.05, "rail", n=8)
    [g.rod((-11.2, y, 1.34), (11.2, y, 1.34), .024 if y > 4.3 else .014, "rail") for y in (3.75, 4.10, 4.47)]
    for c in range(-3, 4): x = c * 3.2; g.box((x, 4.85, -.9), (3.2, 2.9, .08), "wall2", 0); g.box((x + 1.6, 4.85, -.45), (.2, 2.9, .9), "wall", 0); bars(g, x - 1.5, x + 1.5, 3.46, 6.2, 0); g.box((x, 4.5, -.85), (1.2, 1.5, .03), "dark", 0)
    g.box((0, 6.45, 0), (22.4, .5, .2), "wallhi", .01)
    for x in (-8.0, -4.8, 4.8, 8.0): g.box((x, 3.3, 1.62), (.26, 6.8, .26), "steel", .02); g.box((x, .12, 1.62), (.40, .24, .40), "yellow", .02)
    for x in (-6.4, 0, 6.4):      # hanging lamps
        g.rod((x, 5.1, 2.9), (x, 8, 2.9), .012, "dark"); g.lathe([(.03, .30), (.06, .24), (.34, .02), (.35, 0), (.33, 0), (.05, .2)], "green", (x, 4.9, 2.9), 20); g.ball((x, 4.94, 2.9), .10, "lamp", 12)
    g.rod((-11, 2.62, .16), (11, 2.62, .16), .035, "rail"); g.rod((-11, 2.52, .14), (11, 2.52, .14), .018, "chrome")
    c = grp("ceil"); c.box((0, 8.2, 3.0), (22.4, .2, 8), "wallhi", 0); [c.box((x, 8.08, 3.0), (1.6, .06, 3.4), "lampoff", 0) for x in (-7, -2.4, 2.4, 7)]; [c.box((x, 7.9, 3.0), (.2, .4, 8), "steel", .01) for x in (-9, -4.7, 0, 4.7, 9)]
    for x, sg in ((-9.6, 1), (9.6, -1)): c.box((x, 4, 1.5), (.2, 8.4, 10), "wall", 0); c.box((x + sg * .12, 1.1, 3.0), (.06, 2.2, 1.3), "steel", .01); c.box((x + sg * .16, 1.55, 3.0), (.03, .35, .5), "glass", .01)
    f = grp("front"); f.box((0, 4, 6.4), (22.4, 8.4, .2), "wall", 0); f.box((0, .65, 6.28), (22.4, 1.3, .04), "wall2", 0); f.box((0, 1.32, 6.27), (22.4, .05, .06), "yellow", .005); [f.box((x, 4.6, 6.28), (1.3, 2.0, .05), "skyp", 0) for x in (-7, -3.5, 0, 3.5, 7)]; [bars(f, x - .65, x + .65, 3.6, 5.6, 6.22, 7) for x in (-7, -3.5, 0, 3.5, 7)]
    with_ = f.at((-1.9, 1.95, 6.25), ry=180); with_.box((0, 0, 0), (1.5, 1.0, .04), "cork", .01); with_.card((-.38, .0, .03), .52, .72, "rules"); with_.card((.15, .12, .03), .42, .30, "wet"); with_.card((.45, -.2, .03), .30, .40, "cal"); f.at((1.6, 1.9, 6.24), ry=180).card((0, 0, .03), .62, .86, "poster"); f.at((3.1, 0, 6.1), ry=180).box((0, .55, 0), (.5, 1.1, .4), "steel", .03)
    # the pink cell itself: skins in three colours, everything else once
    for n, w, fl in (("cgrey", "cgrey", "conc"), ("cwrong", "cwrong", "cwrongd"), ("cpink", "cpink", "cpinkd")):
        q = grp(n); q.box((-1.48, TOP / 2, -D / 2), (.06, TOP, D), w, 0); q.box((1.48, TOP / 2, -D / 2), (.06, TOP, D), w, 0); q.box((0, TOP + .03, -D / 2), (3.0, .06, D), w, 0); q.box((0, -.05, -D / 2), (3.0, .1, D), fl, 0)
        for x0, x1, y0, y1 in ((-1.5, .05, 0, TOP), (1.05, 1.5, 0, TOP), (.05, 1.05, 0, 1.85), (.05, 1.05, 2.45, TOP)): q.box(((x0 + x1) / 2, (y0 + y1) / 2, -D - .12), (x1 - x0, y1 - y0, .24), w, 0)
        q.box((.55, 1.83, -D + .02), (1.16, .07, .16), w, .01)
    q = grp("cellfix"); bars(q, .05, 1.05, 1.86, 2.45, -D - .10, 6, flat=False); q.box((.55, 2.15, -D - .10), (1.0, .03, .03), "bars"); toilet(q, 1.06, -D + .14); q.box((0, 2.86, -1.6), (.34, .05, .34), "steel"); q.lathe([(.0, 0), (.10, .02), (.12, .07), (.0, .09)], "lampoff", (0, 2.76, -1.6), 16); [q.box((x, .012, -.03), (.02, .02, .02), "dark", 0) for x in (-1, 1)]
    q = grp("cellfront"); bars(q, -1.5, .05, .06, TOP - .06, 0); bars(q, 1.25, 1.5, .06, TOP - .06, 0, 2); q.box((0, TOP - .02, 0), (3.2, .10, .12), "steel"); q.box((0, .02, 0), (3.2, .05, .10), "steel"); [q.box((x, TOP / 2, .012), (.08, TOP, .06), "steel") for x in (.05, 1.25)]; q.box((0, 2.80, .07), (3.2, .06, .03), "chrome")
    q = grp("cellsign"); q.card((-.75, TOP + .22, .105), .78, .30, "cell7"); q.box((.62, TOP + .22, .12), (.92, .40, .10), "dark", .02)
    q = grp("led"); q.card((.62, TOP + .22, .175), .80, .31, "led")
    q = grp("door"); bars(q, .0, 1.2, .08, TOP - .10, 0, 9); [q.box((x, TOP / 2, 0), (.06, TOP - .12, .05), "bars") for x in (.0, 1.2)]; q.box((.10, 1.12, .02), (.18, .26, .08), "rail", .015); q.cyl((.10, 1.14, .07), .022, .02, "black", "z"); q.rod((.22, .98, .05), (.22, 1.30, .05), .016, "chrome")      # origin at its left edge, floor
    q = grp("bench"); q.box((0, .40, 0), (.46, .07, 1.75), "bench", .02); [q.box((0, .2, z), (.36, .38, .06), "bench", .015) for z in (-.66, .66)]; [q.box((x, .012, z), (.10, .024, .14), "chrome", .005) for x in (-.17, .17) for z in (-.66, .66)]; [q.cyl((x, .034, z), .018, .03, "dark", n=6) for x in (-.17, .17) for z in (-.66, .66)]; [q.box((0, .438, z), (.40, .006, .02), "steel", 0) for z in (-.5, 0, .5)]      # origin on the floor under its middle, long side along z
    q = grp("hole"); [q.lathe([(.15, 0), (.13, .014), (.10, .006), (0, .004)], "dark", (x, 0, z), 9) for x in (-.17, .17) for z in (-.66, .66)]
    q = grp("table"); q.box((0, .74, 0), (1.5, .06, .80), "woodl", .015); q.box((0, .68, 0), (1.36, .08, .66), "steel", .01); [q.rod((a * .6, 0, b * .3), (a * .6, .7, b * .3), .028, "steel") for a in (-1, 1) for b in (-1, 1)]
    q = grp("stool"); q.cyl((0, .43, 0), .19, .05, "red", n=20); q.lathe([(.19, .40), (.195, .43)], "chrome"); [q.rod((.13 * math.cos(a), .41, .13 * math.sin(a)), (.19 * math.cos(a), 0, .19 * math.sin(a)), .015, "chrome") for a in (PI / 4, 3 * PI / 4, 5 * PI / 4, 7 * PI / 4)]


# ================================================================ the paint shop, the office, the yard
def can(g, r, h, m, lab=None, open_=True, fill=None, c=(0, 0, 0), lid=None, n=28):
    q = g.at(c); q.lathe([(0, 0), (r * .97, 0), (r, .008), (r, h * .5), (r, h - .012), (r * 1.05, h - .010), (r * 1.05, h)] + ([(r * .9, h), (r * .9, h - .02), (r * .9, h * .72)] if open_ else [(r * .9, h), (r * .9, h - .01), (0, h - .01)]), m, n=n)
    if fill: q.lathe([(r * .9, h * .80), (0, h * .80)], fill, n=n)
    if lab:
        n = 10; a0 = -1.0; P = [(r * 1.012 * math.sin(a0 + 2 * -a0 * i / n), r * 1.012 * math.cos(a0 + 2 * -a0 * i / n)) for i in range(n + 1)]
        for i in range(n): (x0, z0), (x1, z1) = P[i], P[i + 1]; q.put("tex:" + lab, [(x0, h * .16, z0), (x1, h * .16, z1), (x1, h * .80, z1), (x0, h * .80, z0)], [(x0, 0, z0), (x1, 0, z1), (x1, 0, z1), (x0, 0, z0)], [(0, 1, 2), (0, 2, 3)], [(i / n, 0), ((i + 1) / n, 0), ((i + 1) / n, 1), (i / n, 1)])
def shop():
    g = grp("shop"); r = rnd(9); g.box((0, -.1, 0), (7, .2, 6), "floor", 0); g.box((0, 1.6, -2.1), (7, 3.4, .2), "wallhi", 0); g.box((0, .55, -1.98), (7, 1.1, .04), "teal", 0); g.box((0, 1.12, -1.97), (7, .06, .07), "woodl", .01); g.box((-2.9, 1.6, 0), (.2, 3.4, 6), "wallhi", 0); g.box((2.9, 1.6, 0), (.2, 3.4, 6), "wallhi", 0)
    g.box((0, .84, -.2), (2.6, .08, .86), "wood", .015); [g.box((x, .40, -.2), (.10, .80, .70), "wood2", .01) for x in (-1.2, 1.2)]; g.box((0, .22, -.25), (2.4, .05, .66), "wood2", .01)
    for y in (1.45, 1.95, 2.45):      # shelves of tins
        g.box((0, y, -1.80), (4.6, .05, .34), "wood", .01); x = -2.15
        while x < 2.1:
            rr = r.uniform(.075, .105); hh = rr * r.uniform(1.9, 2.5); x += rr; can(g, rr, hh, "chrome" if r.random() < .5 else r.choice(("white", "cream")), open_=False, c=(x, y + .025, -1.80)); g.lathe([(rr * 1.01, hh * .18), (rr * 1.012, hh * .18), (rr * 1.012, hh * .78), (rr * 1.01, hh * .78)], r.choice(("red", "yellow", "green", "blue", "teal", "truckp", "rail", "leaf2", "white")), (x, y + .025, -1.80), 18); x += rr + r.uniform(.02, .07)
    [g.box((x, 1.9, -1.86), (.05, 1.5, .28), "wood2", .008) for x in (-2.3, 0, 2.3)]
    w = g.at((-1.95, 0, 0)); [g.cyl((1.75 + .1 * i, .24 + .11, -.25), .09, .22, "chrome", n=16) for i in (0, 2.2)]; g.box((-.8, .30, -.25), (.5, .12, .4), "cream", .02)
    g.rod((0, 2.35, .1), (0, 3.4, .1), .010, "dark"); g.lathe([(.03, .24), (.05, .18), (.30, .02), (.31, 0), (.29, 0), (.04, .15)], "red", (0, 2.14, .1), 20); g.ball((0, 2.18, .1), .075, "lamp", 12)
    g.card((1.75, 1.75, -1.60), .42, .6, "swatch"); g.card((-1.7, 1.72, -1.58), .70, .5, "chart")
    g.box((.62, .90, -.28), (.34, .05, .30), "steel", .01); g.lathe([(.16, .0), (.17, .014), (0, .016)], "chrome", (.62, .93, -.28), 20); g.box((.62, .93, -.10), (.26, .07, .03), "dark", .01)
    [g.rod((-.95 + .05 * i, .9, -.45), (-.93 + .06 * i, 1.22 + .03 * i, -.47), .008, m) for i, m in enumerate(("woodl", "red", "woodl"))]; can(g, .07, .15, "chrome", c=(-.88, .88, -.45)); g.box((-.62, .895, .02), (.26, .02, .18), "paper", 0)
    q = grp("pint"); can(q, .052, .115, "chrome", "redl", fill="redp"); q = grp("gallon"); can(q, .115, .215, "chrome", "whitel", n=48); q = grp("gfillw"); q.lathe([(.104, 0), (0, 0)], "pwhite", n=48); q = grp("gfillp"); q.lathe([(.104, 0), (0, 0)], "pgloss", n=48)
    q = grp("swirl")      # the red folding into the white
    for a0 in (0, PI):
        P = [(.012 + .088 * t, a0 + t * 4.6) for t in np.linspace(0, 1, 22)]; L = [(x * math.cos(a), x * math.sin(a), .010 * math.sin(PI * min(1, t / 21 + .12)) + .002) for t, (x, a) in enumerate(P)]
        n_ = [(lambda d: np.array([-d[1], d[0]]) / np.linalg.norm(d))(np.subtract(L[min(i + 1, 21)][:2], L[max(0, i - 1)][:2])) for i in range(22)]; E_ = [((x + n[0] * w, 0, z + n[1] * w), (x - n[0] * w, 0, z - n[1] * w)) for (x, z, w), n in zip(L, n_)]
        for (a, b), (c, d) in zip(E_, E_[1:]): q.quad([b, a, c, d], "redp")
    q = grp("stream"); q.lathe([(.004, 0), (.011, -.25), (.009, -.7), (.012, -1)], "redp", n=10); q = grp("stick"); q.box((0, .16, 0), (.030, .42, .008), "woodl", .003); q.box((0, -.02, 0), (.032, .10, .010), "pgloss", .003)


def office():
    g = grp("office"); g.box((0, -.1, 0), (6, .2, 6), "wood2", 0); g.box((0, 1.6, -1.8), (6, 3.4, .2), "wall2", 0); g.box((-2.1, 1.6, 0), (.2, 3.4, 6), "wall2", 0); g.box((0, .5, -1.68), (6, 1.0, .04), "wood2", 0); g.box((0, 1.02, -1.66), (6, .05, .07), "wood", .01); g.box((0, .015, .4), (2.6, .02, 1.8), "rug", 0)
    g.box((1.1, 1.95, -1.68), (1.3, 1.1, .06), "white", .01); g.box((1.1, 1.95, -1.66), (1.16, .96, .06), "night", 0); g.box((1.1, 1.95, -1.62), (.04, .96, .03), "white", .005); g.box((1.1, 1.95, -1.62), (1.16, .04, .03), "white", .005); g.ball((1.38, 2.18, -1.645), .085, "lampoff", 14, (1, 1, .12)); [g.ball((.65 + .19 * i % 1.0, 1.62 + (i * .37) % .7, -1.632), .009, "lampoff", 6, (1, 1, .2)) for i in range(9)]
    g.box((.1, .73, .0), (2.0, .06, .86), "wood", .015); [g.box((x, .35, -.05), (.42, .70, .70), "wood2", .01) for x in (-.66, .86)]; [g.box((x, .2 + .22 * i, .31), (.34, .18, .02), "wood", .008) for x in (-.66, .86) for i in range(3)]; [g.ball((x, .2 + .22 * i, .33), .014, "rail", 8) for x in (-.66, .86) for i in range(3)]
    q = g.at((.62, .76, -.16), ry=-24); q.box((0, .04, 0), (.26, .03, .22), "cream", .01); q.box((0, .27, -.04), (.50, .42, .36), "cream", .05); q.box((0, .27, .145), (.43, .35, .02), "dark", .02); q.card((0, .27, .158), .39, .30, "monitor", m="glow:monitor"); [q.ball((.14 + .04 * i, .085, .146), .011, "red" if i else "green", 8) for i in (0, 1)]
    q = g.at((-.72, .76, -.22)); q.lathe([(0, 0), (.09, 0), (.09, .018), (.02, .03)], "green", n=18); q.rod((0, .02, 0), (.02, .32, -.02), .010, "rail"); q.rod((.02, .32, -.02), (.14, .44, .02), .010, "rail"); q.at((.16, .42, .03), rz=-28).lathe([(.02, .06), (.06, .05), (.115, -.05), (.105, -.05)], "green", n=18); q.ball((.155, .395, .03), .04, "bulb", 10)
    q = g.at((-1.35, 1.75, -1.67)); q.box((0, 0, 0), (.86, .70, .04), "wood", .01)
    for i in range(12): x, y = -.33 + .13 * (i % 6), .22 - .30 * (i // 6); q.ball((x, y, .035), .011, "rail", 8); q.rod((x, y - .01, .04), (x, y - .13, .04), .007, "rail" if i % 3 else "chrome", 6); q.lathe([(.022, -.006), (.03, 0), (.022, .006), (.014, 0), (.022, -.006)], "rail" if i % 3 else "chrome", (x, y - .035, .04), 12, "z")
    g.at((-.15, 1.85, -1.675)).card((0, 0, .02), .42, .55, "cal"); q = g.at((-1.65, 0, -1.25)); q.box((0, .65, 0), (.55, 1.3, .6), "steel", .015); [q.box((0, .22 + .42 * i, .305), (.48, .38, .015), "wall2", .008) for i in range(3)]; [q.box((0, .30 + .42 * i, .325), (.14, .025, .025), "chrome", .005) for i in range(3)]; q.lathe([(0, 1.3), (.08, 1.3), (.10, 1.46), (.10, 1.46), (.085, 1.46), (.07, 1.36), (0, 1.36)], "brick", n=16)
    for i in range(9): a = i * 2.4; q.rod((.03 * math.cos(a), 1.40, .03 * math.sin(a)), (.17 * math.cos(a), 1.64 + .04 * (i % 4), .17 * math.sin(a)), .012, "leaf", 6); q.ball((.19 * math.cos(a), 1.66 + .04 * (i % 4), .19 * math.sin(a)), .045, "leaf2" if i % 2 else "leaf", 8, (1.3, .5, 1))
    g.box((.0, .77, .16), (.34, .012, .24), "paper", 0); g.rod((.10, .785, .12), (.16, .785, .24), .006, "blue", 6)
    q = grp("chair"); q.box((0, .46, 0), (.50, .07, .48), "navy", .03); q.box((0, .86, -.24), (.46, .55, .07), "navy", .035); q.box((0, .62, -.25), (.06, .36, .04), "dark"); q.cyl((0, .26, 0), .03, .36, "chrome"); [q.rod((0, .09, 0), (.27 * math.cos(a), .05, .27 * math.sin(a)), .020, "dark") for a in np.arange(5) * 2 * PI / 5 + .3]; [q.ball((.27 * math.cos(a), .032, .27 * math.sin(a)), .032, "black", 8) for a in np.arange(5) * 2 * PI / 5 + .3]
    for e in (-1, 1): q.rod((e * .25, .5, -.12), (e * .29, .68, -.10), .014, "dark"); q.box((e * .29, .69, .02), (.06, .035, .28), "dark", .012)
    q = grp("mug"); mug(q)
def mug(q): q.lathe([(0, 0), (.040, 0), (.043, .006), (.043, .095), (.043, .095), (.037, .095), (.036, .075), (.036, .075), (0, .075)], "white", n=20); q.lathe([(.0435, .03), (.044, .03), (.044, .06), (.0435, .06)], "red", n=20); P = [(.043 + .028 * math.sin(a), .048 - .030 * math.cos(a), 0) for a in np.linspace(0, PI, 9)]; [q.rod(a, b, .0065, "white", 8) for a, b in zip(P, P[1:])]; q.lathe([(.036, .0765), (0, .0765)], "wood2", n=16)


def tree(g, x, z, k=1.0, seed=0):
    r = rnd(seed); q = g.at((x, 0, z), k=k); q.lathe([(.16, 0), (.11, .5), (.09, 1.6), (.0, 2.2)], "trunk", n=10)
    for i in range(9): a = i * 2.4; h = 1.7 + 1.5 * (i / 9); rr = .62 + .35 * r.random(); d = .75 * math.sin(PI * (i + 1) / 11); q.ball((d * math.cos(a), h + .25 * r.random(), d * math.sin(a)), rr, "leaf" if r.random() < .55 else "leaf2", 12, (1, .86, 1))
def yard():
    g = grp("yard"); r = rnd(21); g.box((0, -.15, 10), (160, .3, 110), "grass", 0); g.box((0, -.02, 9.5), (160, .10, 5.2), "road", 0); [g.box((x, .035, 9.5), (1.6, .012, .12), "white", 0) for x in np.arange(-40, 41, 3.4)]; [g.box((0, .02, z), (160, .10, .22), "stone", 0) for z in (6.8, 12.2)]; g.box((0, -.01, 3.6), (6.0, .09, 6.6), "dirt", 0); g.box((0, -.01, -10), (34, .07, 21), "dirt", 0)
    for e in (-1, 1):      # outer wall with a gate between two pillars
        g.box((e * 11.6, 1.5, .4), (16.6, 3.0, .5), "brick", 0); g.box((e * 11.6, 3.08, .4), (16.8, .18, .72), "stone", .02); g.box((e * 3.3, 1.9, .4), (.9, 3.8, .9), "stone", .03); g.box((e * 3.3, 3.9, .4), (1.1, .2, 1.1), "roof", .02); g.ball((e * 3.3, 4.25, .4), .26, "lampoff", 14); P = [(e * (3.4 + 1.05 * i), 3.35 + .22 * (i % 2), .4) for i in range(16)]; [g.rod(a, b, .022, "dark", 6) for a, b in zip(P, P[1:])]
        q = g.at((e * 20.2, 0, .4)); q.box((0, 2.9, 0), (2.4, 5.8, 2.4), "brick2", .02); q.box((0, 5.95, 0), (3.1, .25, 3.1), "stone", .02); [q.box((a * 1.2, 6.9, b * 1.2), (.14, 1.7, .14), "steel") for a in (-1, 1) for b in (-1, 1)]; q.box((0, 6.5, 1.25), (2.4, .7, .06), "steel", .01); q.lathe([(2.1, 0), (0, 1.2)], "roof", (0, 7.75, 0), 4, flat=True); q.ball((0, 7.2, 1.2), .22, "lampoff", 10)
        g.box((e * 8.3, 2.4, -20), (13.0, 8.4, 1.0), "brick", 0)
        for k in range(5):
            for f in range(2): x, y = e * (3.0 + 2.6 * k), 1.9 + 2.9 * f; g.box((x, y, -19.46), (1.36, 1.56, .12), "stone", .01); g.box((x, y, -19.42), (1.10, 1.30, .12), "win", 0); bars(g, x - .55, x + .55, y - .65, y + .65, -19.30, 5, flat=False, r=.03)
        g.box((e * 8.3, 6.75, -20), (13.4, .34, 1.6), "stone", .02)
    g.box((0, 4.0, -19.8), (5.0, 9.4, 2.0), "stone", 0); g.box((0, 8.9, -19.8), (5.6, .5, 2.6), "roof", .02); g.lathe([(3.4, 0), (0, 2.0)], "roof", (0, 9.1, -19.8), 4, flat=True); g.card((0, 6.0, -18.76), 4.3, .72, "prison"); g.box((0, 1.5, -18.78), (2.3, 3.4, .1), "wood2", .02); bars(g, -1.0, 1.0, .1, 3.0, -18.66, 9)
    for i in range(7): a = -60 + 20 * i + r.uniform(-4, 4); g.ball((a, -4, -70 - 10 * (i % 3)), 20 + 5 * r.random(), "hill" if i % 2 else "hill2", 24, (1.5, .62, 1))
    for x, z, k in ((-27, -3, 1.5), (-31, 4, 1.2), (26, -4, 1.6), (32, 3, 1.25), (-14, 15.5, 1.1), (-22, 18, 1.3), (15, 16, 1.2), (24, 17.5, 1.0), (-25, -14, 1.7), (28, -15, 1.6), (6, 18.5, 1.1), (-36, -10, 1.8), (38, -9, 1.7)): tree(g, x, z, k, int(x * 7 + z))
    for i in range(70): x = r.uniform(-32, 32); z = r.choice((r.uniform(12.8, 17), r.uniform(4.0, 6.4))); (g.ball((x, .05, z), .16 + .12 * r.random(), "leaf2", 8, (1.3, .7, 1)) if abs(x) > 4 else 0)
    q = grp("gate")
    for e in (-1, 1): k = q.at((e * 2.85, 0, .4), ry=e * 78); bars(k, min(0, -e * 2.8), max(0, -e * 2.8), .1, 3.1, 0, 12, r=.03)
    for i in range(20): e = -1 if i < 10 else 1; j = i % 10; x, y = e * (3.0 + 2.6 * (j % 5)), 1.9 + 2.9 * (j // 5); q = grp("pw%d" % i); q.box((0, 0, 0), (1.10, 1.30, .05), "wet", 0); WIN.append((x, y, -19.34))
    q = grp("truck"); truck(q); q = grp("wheel"); q.cyl((0, 0, 0), .46, .30, "tyre", "x", 22); q.cyl((0, 0, 0), .25, .32, "chrome", "x", 16); [q.cyl((0, .15 * math.cos(a), .15 * math.sin(a)), .03, .34, "dark", "x", 6) for a in np.arange(5) * 2 * PI / 5]
    q = grp("pail"); can(q, .15, .27, "truckp", "label", open_=False); P = [(.155 * math.cos(a), .25 + .17 * math.sin(a), 0) for a in np.linspace(0, PI, 11)]; [q.rod(a, b, .006, "chrome", 6) for a, b in zip(P, P[1:])]
    q = grp("crates")
    for x, y, z in ((0, 0, 0), (.36, 0, .03), (.72, 0, 0), (.18, .28, 0), (.54, .28, .02), (.36, .56, 0)): can(q, .16, .27, "truckp", "label", open_=False, c=(x, y, z))
WIN = []
def truck(q):      # drives towards +X; origin on the road under the middle
    q.box((-.75, 1.85, 0), (4.3, 2.3, 2.2), "truckp", .10); q.box((-.75, .66, 0), (4.4, .16, 2.1), "dark", .03); q.card((-.75, 1.95, 1.108), 4.1, 1.64, "truck"); q.box((2.25, 1.28, 0), (1.5, 1.45, 2.06), "truckw", .16); q.box((2.05, 2.02, 0), (1.05, .75, 1.96), "truckw", .18); q.box((2.36, 2.06, 0), (.50, .52, 1.74), "glass", .10); q.box((2.10, 2.05, 1.0), (.56, .46, .04), "glass", .03); q.box((3.06, .74, 0), (.14, .24, 2.1), "chrome", .04)
    q.box((3.02, 1.14, 0), (.05, .30, 1.1), "dark", .02); [q.box((3.045, 1.06 + .08 * i, 0), (.04, .03, 1.0), "chrome", .005) for i in range(3)]; [q.cyl((3.03, 1.16, e * .80), .13, .06, "lampoff", "x", 16) for e in (-1, 1)]; q.box((2.0, 1.45, 1.04), (.16, .03, .03), "chrome"); q.rod((2.5, 1.8, 1.05), (2.62, 2.0, 1.22), .015, "chrome"); q.box((2.62, 2.08, 1.24), (.05, .26, .16), "dark", .02); q.box((-2.94, 1.85, 0), (.06, 2.1, 2.0), "truckw", .02); [q.box((-2.98, .95, e * .85), (.04, .12, .22), "red", .01) for e in (-1, 1)]
TRUCKW = [(2.05, .46, .92), (2.05, .46, -.92), (-1.75, .46, .92), (-1.75, .46, -.92)]


# ================================================================ things in hands, birds
def props():
    q = grp("watch")      # stopwatch: origin in the middle of the case, face to +Z
    q.lathe([(0, -.012), (.050, -.012), (.056, -.006), (.056, .010), (.050, .016), (.047, .016)], "rail", n=28, ax="z"); W["watch"].b["rail"] = [(V * [1, 1, -1], N * [1, 1, -1], UV, F[:, ::-1]) for V, N, UV, F in W["watch"].b["rail"]]; n = 28; q.put("tex:watch", [(0, 0, .0135)] + [(.047 * math.cos(2 * PI * i / n), .047 * math.sin(2 * PI * i / n), .0135) for i in range(n)], [(0, 0, 1)] * (n + 1), [(0, i + 1, (i + 1) % n + 1) for i in range(n)], [(.5, .5)] + [(.5 + .497 * math.cos(2 * PI * i / n), .5 + .497 * math.sin(2 * PI * i / n)) for i in range(n)])
    q.cyl((0, .066, 0), .008, .020, "rail", n=10); q.cyl((0, .080, 0), .013, .012, "rail", n=12); [q.cyl((e * .040, .048, 0), .007, .014, "rail", n=8) for e in (-1, 1)]; q = grp("whand"); q.box((0, .015, .0155), (.0030, .050, .0012), "red", 0); q.cyl((0, 0, .0155), .0045, .003, "red", "z", 12)
    q = grp("roller"); q.rod((0, -.16, 0), (0, .02, 0), .016, "red"); P = [(0, .02, 0), (0, .12, 0), (.13, .16, 0), (.13, .22, 0)]; [q.rod(a, b, .006, "chrome", 8) for a, b in zip(P, P[1:])]; q.rod((.13, .22, 0), (-.13, .22, 0), .006, "chrome", 8); q.cyl((0, .22, 0), .040, .23, "pgloss", "x", 18); q.cyl((0, .22, 0), .030, .24, "white", "x", 14)      # handle down, sleeve up
    q = grp("tray"); q.box((0, .03, 0), (.36, .05, .46), "chrome", .02); q.box((0, .050, .02), (.31, .022, .38), "pgloss", .01); can(grp("bucket"), .14, .26, "white", "label", fill="pgloss")
    q = grp("stripw"); q.box((0, .5, 0), (1, 1, .010), "wet", 0)      # a stroke of paint: 1 x 1 m, origin at the bottom
    q = grp("swatch"); q.card((0, 0, .003), .20, .29, "swatch"); q.box((0, 0, 0), (.204, .294, .005), "paper", 0)
    q = grp("clip"); q.box((0, 0, 0), (.24, .33, .014), "wood", .006); q.box((0, -.01, .009), (.205, .275, .004), "paper", 0); q.box((0, .145, .012), (.10, .035, .016), "chrome", .006); [q.box((-.02, .08 - .035 * i, .012), (.13, .006, .002), "wall", 0) for i in range(5)]
    q = grp("easel"); q.box((0, 1.45, 0), (1.06, .78, .03), "wood", .01); q.card((0, 1.45, .018), 1.0, .72, "chart"); [q.rod((e * .42, 0, .10), (e * .30, 1.95, -.02), .018, "wood2") for e in (-1, 1)]; q.rod((0, 0, -.45), (0, 1.8, -.03), .016, "wood2")
    for n, b, w, k in (("gull", "gull", "gullg", 1.0), ("spar", "spar", "spar", .34)):      # birds: body, two wings that beat; looking to +Z
        q = grp(n); q.ball((0, 0, 0), .10 * k, b, 14, (1, .92, 2.1)); q.ball((0, .065 * k, .20 * k), .068 * k, b, 12); q.lathe([(.022 * k, 0), (0, .075 * k)], "beak", (0, .060 * k, .255 * k), 8, "z"); W[n].b["beak"][-1] = (lambda V, N, U, F: (np.c_[V[:, 0], V[:, 1], .51 * k - V[:, 2]], N * [1, 1, -1], U, F[:, ::-1]))(*W[n].b["beak"][-1]); [q.ball((e * .038 * k, .085 * k, .245 * k), .014 * k, "black", 8) for e in (-1, 1)]; q.box((0, .01 * k, -.24 * k), (.10 * k, .014 * k, .16 * k), w, .004 * k)
        if n == "spar":      # a round little body; its closed wings lie on the sides (the beating pair is hidden while it sits)
            q.ball((0, -.018 * k, .045 * k), .108 * k, "sparl", 16, (1, .92, 1.45)); q.ball((0, .012 * k, -.03 * k), .112 * k, "spar", 16, (1, .9, 1.5)); q.ball((0, .092 * k, .165 * k), .082 * k, "spar", 14); q.ball((0, .070 * k, .185 * k), .068 * k, "sparl", 12); [q.ball((e * .058 * k, .105 * k, .222 * k), .016 * k, "black", 8) for e in (-1, 1)]
            [q.ball((e * .098 * k, .012 * k, -.05 * k), .085 * k, "trunk", 12, (.30, .62, 1.75)) for e in (-1, 1)]; [q.rod((e * .04 * k, -.08 * k, .02 * k), (e * .045 * k, -.19 * k, .035 * k), .009 * k, "beak", 6) for e in (-1, 1)]
        for s_, e in (("L", 1), ("R", -1)):
            q = grp(n + s_); P = [((0, 0, .085), (0, 0, -.085)), ((.20, .01, .10), (.20, .01, -.07)), ((.36, 0, .05), (.36, 0, -.06)), ((.52, -.02, -.03), (.52, -.02, -.07))]
            for (a, b_), (c, d) in zip(P, P[1:]): A = [np.array(v) * [e * k, k, k] for v in (a, c, d, b_)]; mt = w if a[0] < .36 else ("black" if n == "gull" else w); q.quad(A if e > 0 else A[::-1], mt); q.quad([v - [0, .008 * k, 0] for v in (A[::-1] if e > 0 else A)], b)
    q = grp("cap"); q.lathe([(.235, 0), (.235, .05), (.285, .09), (.28, .115), (.2, .135), (0, .14)], "navy", n=28); q.lathe([(.237, .004), (.240, .004), (.240, .046), (.237, .046)], "black", n=28); q.box((0, .012, .27), (.30, .014, .12), "black", .006); q.ball((0, .075, .268), .028, "yellow", 10, (1, 1, .4))
    q = grp("flower"); q.rod((0, -.14, 0), (0, .02, 0), .0055, "stem", 6); [q.ball((.034 * math.cos(a), .03 + .034 * math.sin(a), 0), .021, "daisy", 10, (1, 1, .45)) for a in np.arange(8) * PI / 4]; q.ball((0, .03, .005), .020, "sunny", 10, (1, 1, .6)); q.ball((.02, -.07, 0), .018, "leaf2", 8, (1.6, .5, .4))
    q = grp("dust"); q.ball((0, 0, 0), 1, "white", 12)
    q = grp("shard"); q.box((0, 0, 0), (1, .7, .8), "conc", .1)


def build():
    prints(); block(); shop(); office(); yard(); props(); out = {}; man = {}
    for n, g in W.items():
        L = []
        for i, (m, ps) in enumerate(g.b.items()):
            o = np.cumsum([0] + [len(p[0]) for p in ps]); k = "%s|%d" % (n, i); out[k + "|v"] = np.concatenate([p[0] for p in ps]).astype(np.float32); out[k + "|n"] = np.concatenate([p[1] for p in ps]).astype(np.float32); out[k + "|u"] = np.concatenate([p[2] for p in ps]).astype(np.float32); out[k + "|f"] = np.concatenate([p[3] + a for p, a in zip(ps, o)]).astype(np.uint32); L.append(m)
        man[n] = L
    np.savez_compressed(H + "/world/world.npz", **out); json.dump(dict(groups=man, mats=MAT, win=WIN, clock=CLOCK), open(H + "/world/world.json", "w")); print(len(W), "groups,", sum(len(v) for k, v in out.items() if k.endswith("|f")), "triangles")


if __name__ == "__main__": build()
