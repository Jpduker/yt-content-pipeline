"""The colour script. Every 'light' word of a story is one LOOK: how the sun, the sky, the air and the sea are coloured in Blender, and how the
finished picture is graded afterwards (grade() runs in assemble.py on the saved frames, so a look can be changed without rendering again).
Used inside Blender (numbers only) and outside (numpy + cv2 for the grade)."""
hx = lambda h: [int(h.lstrip("#")[i:i + 2], 16) / 255 for i in (0, 2, 4)]
li = lambda h: [v ** 2.2 for v in hx(h)]
#        sun: strength x, colour, how much of that colour | air: ambient x | sky: top, horizon, how much | haze: colour, how much | fog per metre | sea: deep, lit
BASE = dict(sun_k=1, sun="#fff1dc", sun_m=0, amb_k=1, top="#2d74c4", hor="#cfe6f4", sky_m=0, haze="#b9d4ea", haze_m=0, fog=0, deep="#1c6f8c", lit="#63c3c9")
#  grade: lift (added to the shadows), gamma, gain (one number per channel), sat, cool shadows / warm lights (split), contrast, vignette, floor = darker foot of the picture, bloom
GRADE = dict(lift=(.010, .008, .016), gain=(1, 1, 1), gamma=1.0, sat=1.06, shadow="#2a2f6a", shadow_k=.10, light="#ffe6b8", light_k=.08, contrast=1.04, vig=.16, floor=.12, bloom=.10)
LOOKS = {
    "day": {}, "morning": {"grade": dict(light_k=.14, gain=(1.02, 1, .97))},
    "dawn": {"haze": "#f4b8a0", "haze_m": .4, "deep": "#3a5a8c", "lit": "#f0a890", "grade": dict(shadow="#4a2f7a", shadow_k=.2, light="#ffc890", light_k=.18, sat=1.1)},
    "evening": {"deep": "#2a5a86", "lit": "#f0b070", "grade": dict(shadow="#4a2f7a", shadow_k=.18, light="#ffc878", light_k=.18, sat=1.1)},
    "dusk": {"deep": "#26407c", "lit": "#c890b8", "grade": dict(shadow="#3a2a80", shadow_k=.24, light="#ffbe80", light_k=.16, sat=1.14, vig=.2)},
    "night": {"deep": "#0e1f58", "lit": "#4a6ac0", "grade": dict(lift=(.012, .014, .05), shadow="#1a2a90", shadow_k=.30, light="#ffd890", light_k=.10, sat=1.18, vig=.22)},
    # a flat pearl-grey morning: soft sun, cool air, one loud colour may shout
    "gray": {"sun_k": .62, "sun": "#e8eef8", "sun_m": .9, "amb_k": 1.35, "top": "#8fa3b8", "hor": "#d5dde4", "sky_m": .86, "haze": "#c2cdd8", "haze_m": .9, "fog": .0035, "deep": "#4d6f7f", "lit": "#9fb6c0",
             "grade": dict(shadow="#3a4a78", shadow_k=.14, light="#fff2dc", light_k=.08, contrast=1.10, sat=1.18, vig=.18)},
    # low orange sun on the water, violet shadows
    "sunset": {"sun_k": .80, "sun": "#ffb070", "sun_m": .9, "amb_k": 1.0, "top": "#5a62b0", "hor": "#ffc08a", "sky_m": .88, "haze": "#d89a9c", "haze_m": .85, "fog": .0022, "deep": "#2c4a90", "lit": "#f2a088",
               "grade": dict(lift=(.014, .008, .03), shadow="#45308a", shadow_k=.26, light="#ffc488", light_k=.16, contrast=1.14, sat=1.26, vig=.20)},
    # thick sea fog: nothing is black, everything far away melts into one pale blue
    "fog": {"sun_k": .22, "sun": "#c8d8f4", "sun_m": 1, "amb_k": 1.25, "top": "#8ea8cc", "hor": "#a9bfdc", "sky_m": 1, "haze": "#a4bbda", "haze_m": 1, "fog": .062, "deep": "#46689a", "lit": "#93aed2",
            "grade": dict(lift=(.02, .024, .05), shadow="#2c4490", shadow_k=.20, light="#fff0e0", light_k=.06, sat=1.10, vig=.22, floor=.16, bloom=.16)},
    "mist": {"sun_k": .62, "sun": "#ffc090", "sun_m": .9, "amb_k": 1.1, "top": "#7a80b8", "hor": "#e8b8ac", "sky_m": .95, "haze": "#b898b8", "haze_m": 1, "fog": .009, "deep": "#38508c", "lit": "#d89aa0",
             "grade": dict(lift=(.016, .012, .035), shadow="#45308a", shadow_k=.24, light="#ffc890", light_k=.14, contrast=1.14, sat=1.26, vig=.2)},
    "gold": {"sun_k": 1.05, "sun": "#ffd9a0", "sun_m": .9, "amb_k": .9, "top": "#4f9ad8", "hor": "#ffe2b0", "sky_m": .75, "haze": "#f2d8b4", "haze_m": .8, "fog": .0025, "deep": "#1f7088", "lit": "#8fd0bc",
             "grade": dict(shadow="#3f2f80", shadow_k=.16, light="#ffdc98", light_k=.16, contrast=1.08, sat=1.18)},
    "bright": {"sun_k": 1.12, "sun": "#fff0d0", "sun_m": .7, "amb_k": 1.0, "top": "#2f86d8", "hor": "#bfe6f6", "sky_m": .55, "haze": "#bfe0f2", "haze_m": .6, "fog": .001, "deep": "#14708c", "lit": "#5fd0cc",
               "grade": dict(shadow="#2f3a90", shadow_k=.12, light="#ffe8b0", light_k=.10, sat=1.32, contrast=1.12)},
}
LOOKS["haar"] = dict(LOOKS["fog"], fog=.022)      # the same sea fog, thin enough to look down through
TIMES = {"haar": (0, 0, -90, 60), "gray": (0, 0, -70, 52), "sunset": (0, .55, -158, 17), "fog": (0, 0, -90, 60), "mist": (0, .5, -150, 22), "gold": (0, .25, -52, 30), "bright": (0, 0, -60, 46)}      # night, dawn, sun from, sun height
NUM = "sun_k sun_m amb_k sky_m haze_m fog".split(); COL = "sun top hor haze deep lit".split()


def scene(name):
    d = dict(BASE, **{k: v for k, v in LOOKS.get(name, {}).items() if k != "grade"}); return [float(d[k]) for k in NUM] + [x for k in COL for x in li(d[k])]
def unpack(v): return dict(zip(NUM, v)) | {k: tuple(v[len(NUM) + 3 * i:len(NUM) + 3 * i + 3]) for i, k in enumerate(COL)}
def gvec(name):
    g = dict(GRADE, **LOOKS.get(name, {}).get("grade", {})); return [*g["lift"], *g["gain"], g["gamma"], g["sat"], *hx(g["shadow"]), g["shadow_k"], *hx(g["light"]), g["light_k"], g["contrast"], g["vig"], g["floor"], g["bloom"]]


def at(keys, sec, vec):
    """keys = film.json 'light' entries (f, over, name); the blended vector at a time in seconds"""
    v = vec(keys[0]["name"])
    for k in keys[1:]:
        t = (sec - (k["f"] - 1) / 24); t = (1.0 if t >= -.021 else 0.0) if k["over"] <= .05 else max(0.0, min(1.0, t / k["over"])); t = t * t * (3 - 2 * t)
        if t > 0: w = vec(k["name"]); v = [a + (b - a) * t for a, b in zip(v, w)]
    return v


_C = {}
def grade(a, v):
    """a = uint8 RGB picture, v = gvec(); returns the graded picture"""
    import numpy as np, cv2
    h, w = a.shape[:2]; x = a.astype(np.float32) / 255; lift, gain, gam, sat, sc, sk, lc, lk, con, vig, fl, bl = v[0:3], v[3:6], v[6], v[7], v[8:11], v[11], v[12:15], v[15], v[16], v[17], v[18], v[19]
    if bl > 0:      # light spills a little from what is bright
        s = cv2.resize(x, (w // 8, h // 8), interpolation=cv2.INTER_AREA); m = np.clip((s.max(2, keepdims=True) - .74) / .26, 0, 1); g = cv2.resize(cv2.GaussianBlur(s * m, (0, 0), w / 8 * .022), (w, h), interpolation=cv2.INTER_LINEAR); x = 1 - (1 - np.clip(x, 0, 1)) * (1 - g * bl)
    Y = x @ np.float32([.2126, .7152, .0722]); sh = np.clip(1 - Y / .55, 0, 1)[..., None] ** 1.5; hi = np.clip((Y - .45) / .55, 0, 1)[..., None]
    x = (x - .5) * con + .5; Y3 = (x @ np.float32([.2126, .7152, .0722]))[..., None]; x = Y3 + (x - Y3) * sat
    sc = np.float32(sc); lc = np.float32(lc); x = x * (1 + sh * sk * (sc / max(1e-3, float(sc.mean())) - 1) * .55) + sh * sk * sc * .10      # shadows lean to their colour, never to black
    x = x * (1 - hi * lk + hi * lk * lc / max(1e-3, float(lc.max())))
    x = np.clip(x, 0, 1) ** (1 / gam) * np.float32(gain); x = x * (1 - np.float32(lift)) + np.float32(lift)
    key = (w, h)
    if key not in _C:
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); r = np.sqrt(((xx / w - .5) / .5) ** 2 * .5 + ((yy / h - .46) / .54) ** 2 * .5); _C[key] = (np.clip((r - .35) / .65, 0, 1)[..., None] ** 1.6, np.clip((yy / h - .66) / .34, 0, 1)[..., None] ** 1.2)
    V, B = _C[key]; x = x * (1 - V * vig) * (1 - B * fl); return (np.clip(x, 0, 1) * 255 + .5).astype(np.uint8)
