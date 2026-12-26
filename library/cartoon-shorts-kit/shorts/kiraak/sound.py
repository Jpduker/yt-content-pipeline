"""The sound of the New Year films: recorded voices + licensed music + real recordings, mastered to -14 LUFS.
python shorts/kiraak/sound.py [te02 te03 te04 te05]  ->  <film>/sound/film-sound.m4a (the render script lays it under the picture)
Run it again after voice.py. Moments are the same as in <film>/film.ts. Music: real South Indian players (library/music/south-indian/LICENCES.md): ghatam and mouth harp for the comedy, wedding nadaswaram and thavil for the feast,
venu flute and veena from the turn on, silence where the picture needs it. No church bell: a mridangam phrase marks midnight."""
import json, os, re, subprocess, sys, numpy as np, soundfile as sf
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from scipy.signal import resample_poly
H = os.path.dirname(os.path.abspath(__file__)); YT = os.environ.get("YT", os.path.abspath(os.path.join(H, "..", "..", "..", ".."))); SR = 48000
MUS = os.path.join(YT, "library", "music", "south-indian"); SND = os.path.join(YT, "channels", "small-genius", "storykit", "sounds")
GHATAM = "ghatam-morsing_ajaysm_176273.mp3"; VEENA = "veena_murthy_xserra_125655.mp3"; FLUTE = "venu-flute-violin_sashidhar_xserra_125852.mp3"; FEAST = "wedding-nadaswaram-thavil_xserra_320245.mp3"
F = {"whoosh": "kit/521052_whoosh_stuttermuted_er_sfx_14_wav_by_ale.mp3", "thud": "bd/146981_thud1_wav_by_jwmalahy.mp3", "coins": "bd/184372_coin_spill_by_clairinski.mp3", "steps": "bd/421645_footsteps_on_sidewalk_actions_by_julius_.mp3",
     "gravel": "kit/411206_going_on_a_forest_road_gravel_and_grass_.mp3", "town": "bd/725605_people_ambience_in_the_old_town_by_white.mp3", "cheer": "kit/324892_crowd_cheer_wav_by_deleted_user_2104797.mp3", "clap": "spike/32260_smallcrowd_wav_by_moxobna.mp3",
     "crickets": "spike/221164_crickets_in_the_night_by_caquet.mp3", "wind": "kit/405561_wind_realistic_a_wav_by_inspectorj.mp3", "bang": "spike/212463_barrel_bangs_by_unfa.mp3", "drop": "bd/339365_drop05_wav_by_newagesoup.mp3", "jati": os.path.join(MUS, "mridangam-jati_ajaysm_194579.mp3"),
     **{k: os.path.join(YT, "library", "sfx", "telugu", f + ".mp3") for k, f in {"fire": "bonfire_868895", "rain": "heavy-rain_720843", "thunder": "thunder_743511", "pot": "clay-pot-break_399080", "river": "river-lapping_758858", "bus": "bus-ride_806563", "brakes": "bus-stopping_706273", "bell": "bell_383631", "crash": "metal-crash_487143", "night": "night-breeze_699141"}.items()}}
db = lambda x: 10 ** (np.asarray(x) / 20); rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-12); cache = {}
def ld(p):
    if p not in cache: cache[p] = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
    return cache[p]
snd = lambda k: ld(os.path.join(SND, F[k])); slow = lambda x, r: np.stack([np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)

class Mix:
    def __init__(m, film):
        m.dir = os.path.join(H, film); d = json.load(open(os.path.join(m.dir, "lines.json"), encoding="utf-8")); m.lines = d["lines"]; m.missing = d["missing"]; m.T = d["T"]; m.N = N = int(m.T * SR); q = {l["id"]: l for l in m.lines}; m.s = lambda i: q[i]["s"]; m.e = lambda i: q[i]["e"]
        v = ld(os.path.join(m.dir, "vo.wav"))[:N]; m.voice = np.pad(v, ((0, N - len(v)), (0, 0))); m.music = np.zeros((N, 2)); m.fx = np.zeros((N, 2)); m.speak = np.zeros(N, bool)
        m.heard = [l for l in m.lines if rms(m.voice[int(l["s"] * SR):int(l["e"] * SR)]) > 1e-4]   # a line that is not recorded yet is silent
        for l in m.lines: m.speak[int(max(0, l["s"] - .06) * SR):int(min(m.T, l["e"] + .12) * SR)] = True
        m.vr = rms(np.concatenate([m.voice[int(l["s"] * SR):int(l["e"] * SR)] for l in m.heard])); m.LV = np.zeros(N)
        for l in m.heard:   # the voices were recorded at different levels: each line to within 2 dB of the average (a shout may stay a little louder)
            a, b = int(max(0, l["s"] - .03) * SR), min(N, int((l["e"] + .1) * SR)); x = 20 * np.log10(rms(m.voice[a:b]) / m.vr); g = max(0, -1.5 - x) - max(0, x - 2.5); w = np.full(b - a, float(g)); k = int(.02 * SR); w[:k] = np.linspace(0, g, k); w[-k:] = np.linspace(g, 0, k); m.voice[a:b] *= db(w)[:, None]; m.LV[a:b] = min(0, x + g)
        m.PK = np.abs(m.voice).max()
    def tune(m, name, a, b, skip=0.0, fin=.3, fout=1.2, lift=0.0, even=.55):   # even: how much a loud or a quiet passage of a live recording is levelled
        a = max(0, a); x = ld(os.path.join(MUS, name))[int(skip * SR):]; n = min(len(x), int((min(b, m.T) - a) * SR)); x = x[:n].copy(); q = np.sqrt(uniform_filter1d((x ** 2).mean(1), int(.7 * SR))) + 1e-6; x *= ((q / np.median(q)) ** -even)[:, None]; x /= rms(x); f, g = int(fin * SR), int(fout * SR); x[:f] *= np.linspace(0, 1, f)[:, None] ** 1.5; x[-g:] *= np.linspace(1, 0, g)[:, None] ** 1.5; i = int(a * SR); k = min(n, m.N - i); m.music[i:i + k] += x[:k] * db(lift)
    def hit(m, k, at, g, off=None, dur=None, fade=.08, fin=.005, rate=1.0):
        x = snd(k); en = np.abs(x).max(1); x = x[(int(np.argmax(en > en.max() * .12)) if off is None else int(off * SR)):]; x = slow(x[:int(dur * SR * rate) + 2] if dur else x, rate) if rate != 1 else x; x = x[:int(dur * SR)] if dur else x
        n = len(x); w = np.ones(n); a, f = max(1, int(fin * SR)), max(1, min(n, int(fade * SR))); w[:a] = np.linspace(0, 1, a); w[-f:] *= np.linspace(1, 0, f); x = x * w[:, None]; x = x / (np.abs(x).max() + 1e-9); i = int(max(0, at) * SR); j = min(m.N, i + n)
        if j > i: m.fx[i:j] += x[:j - i] * db(g) * m.PK
    def bed(m, k, a, b, g, skip=5.0, f=.35):
        a = max(0, a); n = int((min(b, m.T) - a) * SR); x = np.resize(snd(k)[int(skip * SR):], (n, 2)).copy(); q = int(f * SR); x[:q] *= np.linspace(0, 1, q)[:, None]; x[-q:] *= np.linspace(1, 0, q)[:, None]; i = int(a * SR); k = min(n, m.N - i); m.fx[i:i + k] += (x / (rms(x) + 1e-9) * m.vr * db(g))[:k]
    def jati(m, at, g, dur=2.2): m.hit("jati", at, g, off=0, dur=dur, fade=.5, fin=.002)   # midnight
    def fireworks(m, a, b, g):
        r = np.random.default_rng(7); at = a
        while at < b: o, q = ((8.95, .7) if r.random() < .5 else (12.45, .7)); m.hit("bang", at, g - 5 * r.random(), off=o, dur=q, fade=.5, rate=.62 + .3 * r.random()); at += .28 + .45 * r.random()
    def out(m):
        t = np.arange(m.N) / SR; under = np.where(m.speak, -19.0 + m.LV, -11.5); under = uniform_filter1d(minimum_filter1d(under, int(.25 * SR)), int(.35 * SR)); under[t < m.lines[0]["s"]] = -16; m.music *= (db(under) * m.vr)[:, None]; more = np.zeros(m.N)
        for l in m.heard: a, b = int(max(0, l["s"] - .1) * SR), int((l["e"] + .1) * SR); more[a:b] = min(0, 20 * np.log10(rms(m.voice[a:b]) / rms(m.music[a:b])) - 18.6)   # a loud bar of the tune under a line steps back
        m.music *= db(uniform_filter1d(minimum_filter1d(more, int(.2 * SR)), int(.2 * SR)))[:, None]
        for l in m.heard:   # the same for the sounds: never closer than 11 dB to a word
            a, b = int(max(0, l["s"] - .02) * SR), min(m.N, int((l["e"] + .05) * SR)); g = min(0, 20 * np.log10(rms(m.voice[a:b]) / rms(m.fx[a:b])) - 11)
            if g < 0: w = np.full(b - a, float(g)); k = int(.08 * SR); w[:k] = np.linspace(0, g, k); w[-k:] = np.linspace(g, 0, k); m.fx[a:b] *= db(w)[:, None]
        mix = m.voice + m.music + m.fx; d = os.path.join(m.dir, "sound"); os.makedirs(d, exist_ok=True); wav, o = os.path.join(d, "_mix.wav"), os.path.join(d, "film-sound.m4a"); gain = 0.0
        for _ in range(4):
            y, g = limit(mix * db(gain)); sf.write(wav, y.astype(np.float32), SR); I, P = loud(wav)
            if abs(I + 14) < .15: break
            gain += -14 - I
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-c:a", "aac", "-b:a", "256k", o], check=True); os.remove(wav); print(os.path.basename(m.dir), "loudness and peak", loud(o), "limiter at most", round(20 * np.log10(g.min()), 1), "dB", "| NOT RECORDED YET: " + ", ".join(m.missing) if m.missing else "")
        for l in m.heard:
            a, b = int(l["s"] * SR), int(l["e"] * SR); v = rms(m.voice[a:b]); mu, q = 20 * np.log10(v / rms(m.music[a:b])), 20 * np.log10(v / rms(m.fx[a:b]))
            if mu < 18 or q < 9: print("   CHECK line", l["id"], "music", round(mu), "sounds", round(q), "dB under the voice")
def loud(p):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr; return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1])
def limit(x):
    C = db(-2.2); pk = np.abs(resample_poly(x, 4, 1, axis=0)).max(1).reshape(-1, 4).max(1)[:len(x)]; need = np.minimum(1.0, C / np.maximum(pk, 1e-9)); w = int(SR * .005); g = uniform_filter1d(minimum_filter1d(need, 2 * w + 1), w); return np.clip(x * g[:, None], -C, C), g

def te02(m):
    s, e, T = m.s, m.e, m.T; CAME, OPEN, LEFT, SAD = e("5a") + .38, s("9") + .35, e("10b") + .95, s("5a") - .3
    m.tune(GHATAM, 0, s("4a") + .1, fin=.02, fout=.8); m.tune(FLUTE, s("4a") - .1, s("4b"), skip=52, fin=.8, fout=.5); m.tune(GHATAM, s("4b") - .1, SAD, skip=24, fin=.1, fout=.8); m.tune(VEENA, SAD, s("8") - .1, skip=12.6, fin=.8, fout=1.0); m.tune(FLUTE, s("8") - .3, LEFT, skip=18, fin=1.0, fout=.9); m.tune(VEENA, LEFT + 1.0, T - .7, skip=159, fin=.8, fout=.5); m.tune(GHATAM, T - .75, T, fin=.05, fout=.1)
    for a, b in ((s("2b") - .12, s("4a") - .2), (s("6a") - .15, s("6a") + 1.9)): m.bed("town", a, b, -27, skip=20)
    m.bed("crickets", s("4a"), s("6a") - .2, -32, skip=30); m.bed("crickets", s("8"), T - .8, -29, skip=40); m.hit("whoosh", .0, -10, off=1.9, dur=.75, fade=.3, fin=.05); m.hit("thud", .5, -14)
    m.jati(s("2b") - .05, -13); m.hit("whoosh", e("3b") + .05, -13, off=1.9, dur=.7, fade=.3, fin=.06); m.hit("coins", s("3a") - .1, -20, dur=1.2, fade=.5); m.hit("whoosh", CAME, -17, off=1.7, dur=1.1, fade=.5, fin=.4)
    m.hit("thud", OPEN - .1, -15); m.hit("steps", s("10a") - .7, -20, off=6, dur=1.4, fade=.4, fin=.1); m.hit("whoosh", LEFT, -18, off=1.7, dur=1.1, fade=.6, fin=.4); m.hit("whoosh", T - .45, -16, off=1.8, dur=.45, fade=.05, fin=.2)
def te03(m):
    s, e, T = m.s, m.e, m.T; BELL = e("8") + 1.2
    m.tune(FEAST, 0, e("1a") - .5, skip=20, fin=.05, fout=.05, lift=3); m.tune(GHATAM, s("2") - .1, s("5a") + .1, fin=.05, fout=.8); m.tune(FLUTE, s("5a") - .3, BELL - .2, skip=18, fin=1.0, fout=.7)
    m.tune(FEAST, BELL + .5, s("10") - .3, skip=172, fin=.1, fout=.9, lift=3); m.tune(VEENA, s("10") - .4, T - .7, skip=159, fin=.8, fout=.5); m.tune(FEAST, T - .75, T, skip=20, fin=.05, fout=.1, lift=3)
    m.bed("town", 0, s("5a") - .2, -26, skip=20); m.bed("wind", s("5a") - .2, s("5b") - .2, -30, skip=6); m.bed("wind", s("6a") - .25, s("6b") - .5, -30, skip=9); m.bed("crickets", s("6b") - .3, s("7") - .2, -33, skip=12); m.bed("wind", s("7") - .2, s("8") - 1, -30, skip=6); m.bed("crickets", s("8") - 1, BELL, -31, skip=30); m.bed("town", BELL, s("10") - .4, -24, skip=60)
    m.hit("clap", 0, -17, off=.45, dur=3.0, fade=.6, fin=.1); m.hit("thud", e("1a") - .48, -10); m.hit("coins", s("3a") + .1, -19, dur=1.6, fade=.5); m.hit("whoosh", s("3b") - .1, -18, off=1.9, dur=.6, fade=.3, fin=.06)
    for i, l in enumerate((3.5, 2.6, 1.7)): m.hit("drop", s("7") + .15 + i * .75, -15, dur=.2, fade=.1, rate=1.5)
    m.hit("steps", s("8") - .95, -19, off=6, dur=1.1, fade=.3, fin=.1); m.jati(BELL, -7, 1.6); m.fireworks(BELL + .9, s("9b") - .3, -13); m.hit("cheer", BELL + .7, -9, off=0, dur=3.6, fade=1.4, fin=.3); m.hit("clap", BELL + .7, -12, off=.45, dur=2.9, fade=1.0, fin=.12); m.hit("clap", e("9b"), -17, off=.45, dur=.9, fade=.5, fin=.05)
def te04(m):
    s, e, T = m.s, m.e, m.T; JUMP, PULL = e("1b") - .35, e("9a") + .05
    m.tune(GHATAM, 0, s("3a") - .1, fin=.02, fout=.4); m.tune(FEAST, s("3a") - .25, s("4") + .1, skip=20, fin=.1, fout=.7, lift=3); m.tune(GHATAM, s("4") - .1, s("5a") + .1, skip=24, fin=.2, fout=.5); m.tune(VEENA, s("6") - .6, s("8") - .1, skip=12.6, fin=.8, fout=1.0); m.tune(FLUTE, s("8") - .2, s("9a") - .1, skip=36, fin=.8, fout=.8); m.tune(GHATAM, s("9a") - .1, PULL, skip=8, fin=.1, fout=.06); m.tune(FLUTE, s("10") - .4, T - .7, skip=86, fin=.9, fout=.5); m.tune(GHATAM, T - .75, T, fin=.05, fout=.1)
    m.bed("town", 0, s("6") - .3, -26, skip=20); m.bed("crickets", s("6") - .3, s("8") - .25, -25, skip=30); m.bed("town", s("8") - .25, PULL, -26, skip=120); m.bed("crickets", s("10") - .4, T - .8, -25, skip=50)
    m.hit("clap", 0, -17, off=.45, dur=1.6, fade=.6, fin=.1); m.hit("steps", JUMP, -15, off=.7, dur=.8, fade=.2); m.hit("whoosh", JUMP + .75, -13, off=1.9, dur=.75, fade=.3, fin=.06); m.hit("steps", s("2"), -23, off=6, dur=3.6, fade=.4, fin=.2)
    m.hit("whoosh", s("6") - .4, -19, off=1.7, dur=1.1, fade=.5, fin=.4); m.hit("drop", PULL, -7, dur=.4, fade=.2); m.hit("bang", PULL + .05, -11, off=8.95, dur=.7, fade=.45, rate=.7)
def te05(m):   # the same moments as in te05/film.ts
    s, e, T = m.s, m.e, m.T; PHONE, POT, STONE, THROW, FL = e("1a") - .12, e("1b") - .1, s("3") - .95, e("4") - .1, .55; NIGHT, GRAB = s("5b") - .5, s("7") - .55; words = json.load(open(os.path.join(m.dir, "words.json"), encoding="utf-8")); DAWN = [w for w in words if w["line"] == "6b"][3]["s"] - .2
    m.tune(GHATAM, 0, s("1b") - .1, fin=.02, fout=.15); m.tune(GHATAM, POT + .7, s("4") + .2, skip=24, fin=.2, fout=.9); m.tune(FLUTE, s("4") - .1, THROW, skip=52, fin=.9, fout=.3)
    m.tune(FLUTE, NIGHT + .3, DAWN - .1, skip=18, fin=1.2, fout=1.2); m.tune(VEENA, DAWN - .4, GRAB - .3, skip=12.6, fin=.9, fout=.5); m.tune(VEENA, e("7") + .1, T - .7, skip=159, fin=.9, fout=.5); m.tune(GHATAM, T - .75, T, fin=.05, fout=.1)
    for a, b in ((0, NIGHT), (GRAB - .65, T)): m.bed("fire", a, b, -21, skip=2, f=.2)
    m.bed("town", 0, s("4") - .3, -29, skip=20); m.bed("rain", NIGHT, GRAB - .65, -19, skip=1, f=.25); m.bed("river", NIGHT, s("6b") - .3, -20, skip=4); m.bed("river", s("6b") - .3, GRAB - .65, -26, skip=30); m.bed("wind", NIGHT, s("6b"), -26, skip=6)
    for at in (PHONE, STONE, THROW): m.hit("whoosh", at + .05, -16, off=1.9, dur=.5, fade=.25, fin=.08); m.hit("thud", at + FL, -13); m.hit("fire", at + FL, -10, off=20.4, dur=.8, fade=.5)
    m.hit("pot", POT + .28, -5, off=2.4, dur=1.3, fade=.5); m.hit("coins", STONE + 1.0, -21, dur=1.1, fade=.5)
    m.hit("thunder", s("5b") + .45, -13, off=.4, dur=4.2, fade=2.2, fin=.03); m.hit("thunder", s("5b") + 2.15, -9, off=22.3, dur=4.0, fade=2.4, fin=.03); m.hit("thunder", s("6a") + 1.6, -15, off=10, dur=3.6, fade=2.4, fin=.05); m.hit("thunder", DAWN - .4, -20, off=12, dur=4.5, fade=3.2, fin=.4)
    m.hit("fire", GRAB, -7, off=26, dur=.9, fade=.5); m.hit("steps", GRAB - .6, -17, off=.7, dur=.7, fade=.2)
def te06(m):   # the same moments as in te06/film.ts
    s, e, T = m.s, m.e, m.T; W = json.load(open(os.path.join(m.dir, "words.json"), encoding="utf-8")); w = lambda l, i: [x for x in W if x["line"] == l][i]["s"]
    BELL = e("6") + .35; STOP = s("7") - .25; PAST = s("8") - .45; FALL = w("8", 7) - .15; SON = s("9") - .3; SOUL = w("9", 4) - .35
    m.tune(GHATAM, 0, s("4") - .4, fin=.02, fout=.5); m.tune(FLUTE, PAST + .1, FALL + .3, skip=52, fin=.7, fout=.5); m.tune(VEENA, SOUL - .1, T - .9, skip=12.6, fin=.8, fout=.6); m.tune(GHATAM, T - .8, T, fin=.05, fout=.1)
    for a, b in ((0, STOP), (SON, T)): m.bed("bus", a, b, -19, skip=3, f=.2)   # no music in the back seat: engine, wind and crickets only
    m.bed("night", 0, PAST, -26, skip=4); m.bed("night", STOP, SON + .2, -20, skip=30); m.bed("night", SON, T, -28, skip=12)
    m.hit("bell", BELL + .15, -5, dur=1.0, fade=.5); m.hit("bell", BELL + .62, -4, dur=1.4, fade=.8); m.hit("brakes", BELL + .55, -9, off=9.2, dur=STOP - BELL + .5, fade=.5, fin=.12); m.hit("thunder", STOP + 2.0, -13, off=22.3, dur=3.4, fade=2.0, fin=.03)
    m.hit("bell", w("8", 4) - .2, -14, dur=1.0, fade=.6); m.hit("crash", FALL + .15, -9, off=8.2, dur=2.6, fade=1.2, fin=.12); m.hit("thunder", s("4") - .5, -17, off=10, dur=3.6, fade=2.4, fin=.05)
    m.hit("bell", e("11") - .9, -16, dur=1.4, fade=.9)
def te07(m):   # the same moments as in te07/film.ts (version 2, it begins in the lane)
    s, e, T = m.s, m.e, m.T; W = json.load(open(os.path.join(m.dir, "words.json"), encoding="utf-8")); w = lambda l, i: [x for x in W if x["line"] == l][i]["s"]
    GO = e("4b") + .15; TABLE = s("5") - .55; PUT = s("5") + .55; DOOR = w("6a", 4) - .2; BACK = s("6c") - .4
    m.tune(GHATAM, 0, s("3c") - .3, fin=.02, fout=.3); m.tune(GHATAM, s("4a") + .2, s("4b") - .1, skip=24, fin=.2, fout=.4); m.tune(FEAST, GO, TABLE + .4, skip=30, fin=.3, fout=.7)
    m.tune(VEENA, s("6a") - .3, DOOR + .2, skip=12.6, fin=.8, fout=.5); m.tune(FLUTE, DOOR, s("7a") - .3, skip=52, fin=.4, fout=.5); m.tune(VEENA, s("7a") + .3, T - .7, skip=159, fin=.6, fout=.5); m.tune(GHATAM, T - .75, T, fin=.05, fout=.1)
    m.bed("night", 0, GO + 1.2, -26, skip=4, f=.6); m.bed("night", GO + 1.0, DOOR, -34, skip=12); m.bed("night", DOOR, BACK, -28, skip=30, f=.1); m.bed("night", BACK, T, -34, skip=20)
    m.bed("river", s("2b") - .3, s("3a") - .1, -25, skip=4, f=.12)   # the water at the kitchen window
    m.hit("thunder", .3, -13, off=22.3, dur=2.0, fade=1.2, fin=.03); m.hit("whoosh", s("2b") - .4, -17, off=1.9, dur=.5, fade=.25, fin=.08); m.hit("whoosh", s("3a") - .4, -17, off=1.9, dur=.5, fade=.25, fin=.08); m.hit("thunder", s("3a") - .1, -13, off=.4, dur=2.4, fade=1.4, fin=.03)
    m.hit("thud", s("3c") - .3, -16); m.hit("coins", PUT, -21, dur=.6, fade=.3); m.hit("whoosh", s("7c") - .35, -18, off=1.9, dur=.5, fade=.25, fin=.08); m.hit("thud", s("7c") + .2, -13)
if __name__ == "__main__":
    for f in sys.argv[1:] or ("te02", "te03", "te04", "te05", "te06", "te07"): m = Mix(f); globals()[f](m); m.out()
