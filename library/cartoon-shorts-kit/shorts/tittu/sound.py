"""The sound of the film: the ten recorded voices + licensed music + real recordings, mastered to -14 LUFS. Writes sound/film-sound.m4a (the render script
lays it under the picture). Run it again only when a voice, the timing or the music changes: python sound.py
Music: Tiptoe (comedy) until Suri's house, A Distant Call from the packed bag, silence while father and son talk, back for the bus."""
import os, json, re, subprocess, numpy as np, soundfile as sf
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from scipy.signal import resample_poly
HERE = os.path.dirname(os.path.abspath(__file__)); YT = os.environ.get("YT", os.path.abspath(os.path.join(HERE, "..", "..", "..", "..")))
SR = 48000; DATA = json.load(open(os.path.join(HERE, "lines.json"), encoding="utf-8")); T = DATA["T"]; N = int(T * SR); L = {l["id"]: l for l in DATA["lines"]}; t = np.arange(N) / SR
s = lambda i: L[i]["s"]; e = lambda i: L[i]["e"]
MUS = os.path.join(YT, "library", "music", "yt-audio-library"); SND = os.path.join(YT, "channels", "small-genius", "storykit", "sounds")
def ld(p):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True); return np.frombuffer(r.stdout, np.float32).reshape(-1, 2).astype(np.float64)
db = lambda x: 10 ** (np.asarray(x) / 20); rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-12)
fit = lambda x: np.pad(x[:N], ((0, max(0, N - len(x))), (0, 0)))
voice = fit(ld(os.path.join(HERE, "voice", "vo.wav"))); speak = np.zeros(N, bool)
for l in DATA["lines"]: speak[int(max(0, l["s"] - .06) * SR):int(min(T, l["e"] + .12) * SR)] = True
vr = rms(voice[speak]); LV = np.zeros(N)   # LV: how far each line sits under the average, so that the music steps back further for a soft line
for l in DATA["lines"]:   # the ten voices were recorded at different levels: bring each line to within 2 dB of the average (a shout may stay a little louder)
    a, b = int((l["s"] - .03) * SR), int((l["e"] + .1) * SR); d = 20 * np.log10(rms(voice[a:b]) / vr); g = max(0, -1.5 - d) - max(0, d - 2.5); q = np.full(b - a, float(g)); k = int(.02 * SR); q[:k] = np.linspace(0, g, k); q[-k:] = np.linspace(g, 0, k); voice[a:b] *= db(q)[:, None]; LV[a:b] = min(0, d + g)
# the same moments as story.ts
HORN = e("15a") + .12; HORN_END = HORN + .95; GO = s("12") + .75; STOP0 = e("13") - .35; NIGHT = s("8b") - .12; WHY = s("11a") - .4; BUS = s("12") - .45; HOME = s("7a") - .2; PACK = s("8a") - .2

# ---- music
def tune(name, a, b, skip=0.0, fin=.3, fout=1.2, lift=0.0):
    x = ld(os.path.join(MUS, name))[int(skip * SR):]; n = min(len(x), int((b - a) * SR)); x = x[:n].copy(); x /= rms(x); f, g = int(fin * SR), int(fout * SR); x[:f] *= np.linspace(0, 1, f)[:, None] ** 1.5; x[-g:] *= np.linspace(1, 0, g)[:, None] ** 1.5
    i = int(a * SR); music[i:i + n] += x[:N - i] * db(lift)
music = np.zeros((N, 2)); tune("mystery/Tiptoe - Nat Keefe.mp3", 0, PACK + .3, fin=.12, fout=1.5); tune("sad/A Distant Call - Dan _Lebo_ Lebowitz, Tone Seeker.mp3", PACK, WHY + .1, fin=1.6, fout=1.6)
tune("sad/A Distant Call - Dan _Lebo_ Lebowitz, Tone Seeker.mp3", BUS - .3, HORN, skip=48, fin=1.2, fout=.25); tune("mystery/Tiptoe - Nat Keefe.mp3", HORN_END + .15, T, skip=0, fin=.08, fout=.25)
under = np.where(speak, -21.0 + LV, -14.5); under = uniform_filter1d(minimum_filter1d(under, int(.25 * SR)), int(.35 * SR)); under[t < s("1")] = -16
music *= (db(under) * vr)[:, None]
more = np.zeros(N)   # a loud bar of the tune under a line: take it down until it sits 20 dB under
for l in DATA["lines"]:
    a, b = int((l["s"] - .1) * SR), int((l["e"] + .1) * SR); more[a:b] = min(0, 20 * np.log10(rms(voice[a:b]) / rms(music[a:b])) - 20.5)
music *= db(uniform_filter1d(minimum_filter1d(more, int(.2 * SR)), int(.2 * SR)))[:, None]

# ---- real recordings
F = {"whoosh": "kit/521052_whoosh_stuttermuted_er_sfx_14_wav_by_ale.mp3", "thud": "bd/146981_thud1_wav_by_jwmalahy.mp3", "coins": "bd/184372_coin_spill_by_clairinski.mp3", "steps": "bd/421645_footsteps_on_sidewalk_actions_by_julius_.mp3", "gravel": "kit/411206_going_on_a_forest_road_gravel_and_grass_.mp3",
     "town": "bd/725605_people_ambience_in_the_old_town_by_white.mp3", "birds": "kit/163997_backyard_nature_by_danieldouch.mp3", "cheer": "kit/324892_crowd_cheer_wav_by_deleted_user_2104797.mp3", "clap": "spike/32260_smallcrowd_wav_by_moxobna.mp3", "crickets": "spike/221164_crickets_in_the_night_by_caquet.mp3", "wind": "kit/405561_wind_realistic_a_wav_by_inspectorj.mp3",
     "engine": "spike/324138_car_door_close_engine_start_by_frederik_.mp3", "horn": "spike/436589_jm_transport_ext_horn_01a_car_short_mini.mp3", "bang": "spike/212463_barrel_bangs_by_unfa.mp3"}
cache = {}; fx = np.zeros((N, 2)); PK = np.abs(voice).max()
def snd(k):
    if k not in cache: cache[k] = ld(os.path.join(SND, F[k]))
    return cache[k]
slow = lambda x, r: np.stack([np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
def hit(k, at, g, off=None, dur=None, fade=.08, fin=.005, rate=1.0):
    x = snd(k); en = np.abs(x).max(1); x = x[(int(np.argmax(en > en.max() * .12)) if off is None else int(off * SR)):]; x = slow(x, rate) if rate != 1 else x; x = x[:int(dur * SR)] if dur else x
    n = len(x); env = np.ones(n); a, f = max(1, int(fin * SR)), max(1, min(n, int(fade * SR))); env[:a] = np.linspace(0, 1, a); env[-f:] *= np.linspace(1, 0, f); x = x * env[:, None]; x = x / (np.abs(x).max() + 1e-9); i = int(at * SR); j = min(N, i + n); fx[i:j] += x[:j - i] * db(g) * PK
def bed(k, a, b, g, skip=5.0, f=.35, rate=1.0):
    w = snd(k)[int(skip * SR):]; w = slow(w, rate) if rate != 1 else w; n = int((min(b, T) - a) * SR); x = np.resize(w, (n, 2)).copy(); q = int(f * SR); x[:q] *= np.linspace(0, 1, q)[:, None]; x[-q:] *= np.linspace(1, 0, q)[:, None]; i = int(a * SR); m = min(n, N - i); fx[i:i + m] += (x / (rms(x) + 1e-9) * vr * db(g))[:m]
# places
for a, b, q in [(0, s("6a") - .2, 20), (s("6a") - .2, HOME, 120), (BUS, HORN + .1, 220), (HORN_END, T, 300)]: bed("town", a, b, -27, skip=q)
bed("birds", 0, NIGHT, -29, skip=2); bed("birds", BUS, T, -28, skip=30); bed("crickets", NIGHT, BUS, -24, skip=30); bed("wind", NIGHT, BUS, -31, skip=6)
# 1 the slipper: out of the hand, past the ear, gone
hit("whoosh", .3, -11, off=1.9, dur=.75, fade=.3, fin=.08); hit("thud", 1.3, -9); hit("steps", .35, -19, off=.7, dur=2.3, fade=.5)
hit("steps", s("3a"), -23, off=6, dur=4.1, fade=.4, fin=.2); hit("coins", s("5a") - .1, -21, dur=1.6, fade=.6)
hit("bang", s("6c") + .02, -9, off=8.75, dur=.6, fade=.3); hit("gravel", s("7b"), -17, off=7.6, dur=.95, fade=.3, fin=.08); hit("thud", s("7b") + .92, -15)
hit("thud", s("8a") + 2.75, -14); hit("gravel", s("8a") + 3.0, -20, off=1.5, dur=.95, fade=.3); hit("gravel", NIGHT + .1, -17, off=0.5, dur=2.4, fade=.5, fin=.1)
# 12 to 14 the bus, slower and lower than the car it was recorded from
hit("engine", s("12") - .25, -13, off=1.0, dur=2.6, fade=.6, fin=.05, rate=.74); bed("engine", GO + .5, STOP0 + .75, -17, skip=5.4, f=.7, rate=.7); hit("steps", s("12") + 1.3, -18, off=9, dur=8.2, fade=.6, fin=.4); hit("bang", STOP0 + .85, -17, off=13.6, dur=.5, fade=.3)
hit("clap", s("14b") - .1, -9, off=.45, dur=2.9, fade=1.0, fin=.12); hit("cheer", s("14b"), -17, off=0, dur=2.4, fade=1.0, fin=.25)
# 15 grandmother's breath, then the horn instead of the word: two horns, deep, so nothing can be heard under them
hit("whoosh", HORN - 1.25, -19, off=1.7, dur=1.2, fade=.2, fin=.6)
h = snd("horn"); core = h[int(.06 * SR):int(.6 * SR)]
def horn(rate, g):
    x = slow(core, rate); n = int(.95 * SR); c = int(.06 * SR); o = x.copy()
    while len(o) < n: o[-c:] = o[-c:] * np.linspace(1, 0, c)[:, None] + x[:c] * np.linspace(0, 1, c)[:, None]; o = np.concatenate([o, x[c:]])
    o = o[:n].copy(); o[:480] *= np.linspace(0, 1, 480)[:, None]; q = int(.12 * SR); o[-q:] *= np.linspace(1, 0, q)[:, None]; i = int(HORN * SR); fx[i:i + n] += o / np.abs(o).max() * PK * db(g)
horn(.58, -2.5); horn(.73, -5)
hit("whoosh", T - .95, -20, off=2.0, dur=.7, fade=.25, fin=.1)

mix = voice + music + fx
os.makedirs(os.path.join(HERE, "sound"), exist_ok=True); tmp = os.path.join(HERE, "sound", "_pre.wav"); wav = os.path.join(HERE, "sound", "_mix.wav"); out = os.path.join(HERE, "sound", "film-sound.m4a")
def loud(p):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr; return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1])
def limit(x):
    C = db(-1.6); pk = np.abs(resample_poly(x, 4, 1, axis=0)).max(1).reshape(-1, 4).max(1)[:len(x)]; need = np.minimum(1.0, C / np.maximum(pk, 1e-9)); w = int(SR * .005); g = uniform_filter1d(minimum_filter1d(need, 2 * w + 1), w); return np.clip(x * g[:, None], -C, C), g
gain = 0.0
for _ in range(3):
    y, g = limit(mix * db(gain)); sf.write(wav, y.astype(np.float32), SR); I, P = loud(wav); gain += -14 - I
    if abs(I + 14) < .15: break
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-c:a", "aac", "-b:a", "256k", out], check=True); os.remove(wav)
print("loudness", loud(out), "limiter at most", round(20 * np.log10(g.min()), 1), "dB")
for l in DATA["lines"]:
    a, b = int(l["s"] * SR), int(l["e"] * SR); v = rms(voice[a:b]); mu = 20 * np.log10(v / rms(music[a:b])); q = 20 * np.log10(v / rms(fx[a:b])); print(l["id"].ljust(4), "music", round(mu), "sounds", round(q), "dB under the voice", "" if mu >= 18 and q >= 9 else "<-- CHECK")
