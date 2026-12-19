"""Mine salting Short in the harbour world: voice + music + real harbour sounds on a silent picture, mastered to -14 LUFS, the harbour films' captions.
python finish_harbour.py script|own PICTURE.mp4 OUT.mp4"""
import os, json, subprocess, re, numpy as np, soundfile as sf
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from scipy.signal import resample_poly
from PIL import Image, ImageDraw, ImageFont
H0 = os.path.dirname(os.path.abspath(__file__)); SR = 48000; T = 77.4; N = int(T * SR); FPS = 30; W, H = 1080, 1920
YT = r"C:\Users\Vivek Sai\Downloads\YouTube"; FONT = os.path.join(YT, "library", "fonts", "BarlowSemiCondensed-Bold.ttf")
MUSIC = os.path.join(YT, "library", "music", "yt-audio-library", "mystery", "Tiptoe - Nat Keefe.mp3")
import sys
VER = sys.argv[1]; SRC, DST = sys.argv[2], sys.argv[3]   # script = word for word, own = our own words
VO, WJ = (os.path.join(H0, "audio", "vo.wav"), os.path.join(H0, "audio", "words.json")) if VER == "script" else (os.path.join(H0, "audio-own", "vo_timed.wav"), os.path.join(H0, "audio-own", "words_timed.json"))
OUT = os.path.dirname(os.path.abspath(DST)); os.makedirs(OUT, exist_ok=True)

def ld(p):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2).astype(np.float64)
db = lambda x: 10 ** (x / 20)
rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-12)

voice = ld(VO)[:N]; voice = np.pad(voice, ((0, N - len(voice)), (0, 0)))
words = json.load(open(WJ, encoding="utf-8"))
speak = np.zeros(N, bool)
for w in words: speak[int(max(0, w["s"] - .05) * SR):int(min(T, w["e"] + .12) * SR)] = True
vr = rms(voice[speak])

# ---- music: Tiptoe under the voice (22 dB under while he speaks, 15 dB under in the pauses), a lift after the blast
m = ld(MUSIC)[:N]; m = np.pad(m, ((0, N - len(m)), (0, 0))); mr = rms(m[:N])
under = np.where(speak, -22.0, -15.0); under = uniform_filter1d(minimum_filter1d(under, int(.25 * SR)), int(.35 * SR))
t = np.arange(N) / SR
under = under + 4.0 * np.exp(-((t - 70.6) / 0.9) ** 2)               # the dust clears: the music breathes
g = db(under) * vr / mr; g *= np.clip(t / 0.6, 0, 1) * np.clip((T - t) / 2.2, 0, 1)
music = m * g[:, None]

# ---- real sounds: (file, time, dB relative to the voice level, offset into the file, length, fade-out)
S = os.path.join(H0, "sfx", "s"); F = {k: os.path.join(S, f) for k, f in {
    "cock": "262598_gun_cocking_sound_wav_by_ricexzeeb.mp3", "shot": "427595_20_gauge_shotgun_gunshot_by_michorvath.mp3",
    "stone": "431019_stone_hit_by_camomano.mp3", "paper": "2507_newspaper_rustle_wav_by_sdfalk.mp3", "till": "201159_cash_register_by_kiddpark.mp3",
    "bonk": "569541_wooden_stick_whacks_medicine_ball_wav_by.mp3", "chunk": "624473_ice_chunk_drops_processed_wav_by_jacobis.mp3",
    "match": "248236_match_strike_and_light_02_wav_by_jarredg.mp3", "fuse": "540831_fire_fuse_ignite_flame_mid_by_eminyildir.mp3",
    "run": "319225_running_dirt_tennis_shoes_wav_by_worthah.mp3", "boom": "146778_distant_bomb_raids_aif_by_henrythetrain.mp3",
    "rocks": "336023_rocks_wav_by_adamgryu.mp3"}.items()}
F["sea"] = os.path.join(YT, "library", "sfx", "yt-audio-library", "Water Lapping Wind.mp3")
F["birds"] = os.path.join(H0, "..", "ours", "storykit", "sounds", "kit", "163997_backyard_nature_by_danieldouch.mp3")
cache = {}
def snd(k):
    if k not in cache: cache[k] = ld(F[k])
    return cache[k]
def onset(x, thr=-18):
    e = np.abs(x).max(1); p = e.max(); i = np.argmax(e > p * db(thr)); return i
def hit(k, at, gdb, off=None, dur=None, fade=.08, fin=.005):
    x = snd(k); i0 = onset(x) if off is None else int(off * SR); x = x[i0:]
    if dur: x = x[:int(dur * SR)]
    n = len(x); env = np.ones(n); a = max(1, int(fin * SR)); f = max(1, min(n, int(fade * SR))); env[:a] = np.linspace(0, 1, a); env[-f:] *= np.linspace(1, 0, f)
    x = x * env[:, None]; x = x / (np.abs(x).max() + 1e-9)            # peak-normalised, then placed by dB under the voice's peak
    s = int(at * SR); e = min(N, s + n)
    if s < N: fx[s:e] += x[:e - s] * db(gdb) * np.abs(voice).max()
fx = np.zeros((N, 2))
hit("cock", 0.35, -9, dur=0.9)
hit("shot", 2.27, -1, dur=1.6, fade=.6)
for k in range(3): hit("stone", 13.75 + (k + .58) / 1.05, -12)       # his ten years of picking (s08)
hit("paper", 17.7, -20, off=1.0, dur=1.4, fade=.4)
hit("till", 21.25, -16, dur=1.6, fade=.5)
hit("bonk", 28.45, -6, dur=0.5, fade=.25)
for k in range(4): hit("stone", 33.15 + .32 + k * .42, -11)
hit("chunk", 33.75, -14, dur=0.9, fade=.3)
hit("match", 64.45, -12, dur=1.6, fade=.6)
fz = snd("fuse"); i0 = onset(fz)
for k in range(3): hit("fuse", 64.85 + k * 1.55, -20, off=i0 / SR + .3, dur=1.75, fade=.25, fin=.12)
hit("run", 68.35, -17, off=1.0, dur=1.3, fade=.3, fin=.1)
hit("boom", 69.62, 0, dur=4.5, fade=1.6)
hit("rocks", 69.95, -12, dur=2.6, fade=1.0)
# the harbour all the way through, as in the harbour films: water against the quay (louder by the boat), birds in the open
def bed(k, a, b, gdb, skip=5.0):
    w_ = snd(k); n = int((b - a) * SR); x = np.resize(w_[int(skip * SR):], (n, 2)).copy(); f = int(.6 * SR); x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]
    fx[int(a * SR):int(a * SR) + len(x)] += x / (rms(x) + 1e-9) * vr * db(gdb)
bed("sea", 0.0, T, -27)
bed("sea", 24.25, 29.65, -21, skip=40)                  # the white boat rows in
for a, b in [(13.75, 24.25), (24.25, 33.15), (54.55, 58.45), (65.7, 71.0)]: bed("birds", a, b, -29, skip=3 + a)

mix = voice + music + fx
# ---- master: static gain to -14 LUFS (measured by ffmpeg), then a look-ahead limiter at -1.5 dBFS
tmp = os.path.join(OUT, "_pre.wav"); sf.write(tmp, mix.astype(np.float32), SR)
r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", tmp, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]); mix = mix * db(-14 - I)
CEIL = db(-1.5); pk = np.abs(resample_poly(mix, 4, 1, axis=0)).max(1).reshape(-1, 4).max(1)[:len(mix)]
need = np.minimum(1.0, CEIL / np.maximum(pk, 1e-9)); w = int(SR * .005); gl = uniform_filter1d(minimum_filter1d(need, 2 * w + 1), w)
mix = np.clip(mix * gl[:, None], -CEIL, CEIL); wav = DST[:-4] + "-mix.wav"; sf.write(wav, mix.astype(np.float32), SR); os.remove(tmp)
r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", wav, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
print("mastered:", re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1], "LUFS, true peak", re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1], "dBFS, limiter min", round(20 * np.log10(gl.min()), 2), "dB")
mu = music[speak]; print("music under voice:", round(20 * np.log10(vr / rms(mu)), 1), "dB")

# ---- captions: up to 3 words a line, the spoken word lights up gold
KEY = {"gold", "salting", "rich", "expert", "flat", "insane", "dynamite", "vein", "rock", "nothing", "hundred", "shotgun", "10", "ten", "firecracker", "stupid", "real", "crazy", "millionaire", "sharp", "solid", "gun", "firework", "dirt", "fortune"}
G = []; cur = []
for w in words:
    if cur and (len(cur) == 3 or w["s"] - cur[-1]["e"] > .3 or sum(len(c["w"]) for c in cur) + len(w["w"]) > 15): G.append(cur); cur = []
    cur.append(w)
G.append(cur)
for i, g in enumerate(G): g_end = G[i + 1][0]["s"] if i + 1 < len(G) else T; g.append({"end": min(g_end, g[-1]["e"] + .6)})
def clean(s): return re.sub(r"[^\w'$]", "", s).upper()
fc = {}
def font(s):
    if s not in fc: fc[s] = ImageFont.truetype(FONT, s)
    return fc[s]
def card(g, now):
    ws = g[:-1]; s = int(W * .1); txt = [clean(w["w"]) for w in ws]
    while font(s).getlength(" ".join(txt)) > W * .84: s -= 2
    age = now - ws[0]["s"]; k = min(1.0, .82 + age * 3.0); s2 = max(10, int(s * k)); f = font(s2)
    c = Image.new("RGBA", (W, int(W * .2)), (0, 0, 0, 0)); d = ImageDraw.Draw(c); x = (W - f.getlength(" ".join(txt))) / 2; y = c.height // 2
    for w, tx in zip(ws, txt):
        on = w["s"] - .03 <= now < (w["e"] + .05); keyw = clean(w["w"]).lower() in KEY
        col = "white"
        d.text((x, y), tx, font=f, fill=col, anchor="lm", stroke_width=max(3, int(s2 * .11)), stroke_fill="#0c0a10"); x += f.getlength(tx + " ")
    return c
src, out = SRC, DST
rd = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-vf", "scale=%d:%d,fps=%d" % (W, H, FPS), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
wr = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "%dx%d" % (W, H), "-r", str(FPS), "-i", "-", "-i", wav,
                       "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
n = 0
while True:
    x = rd.stdout.read(W * H * 3)
    if len(x) < W * H * 3: break
    now = n / FPS; g = next((g for g in G if g[0]["s"] - .02 <= now < g[-1]["end"]), None)
    if g:
        im = Image.frombuffer("RGB", (W, H), x, "raw", "RGB", 0, 1).copy(); c = card(g, now); im.paste(c, (0, int(H * .69 - c.height / 2)), c); x = im.tobytes()
    wr.stdin.write(x); n += 1
wr.stdin.close(); rd.wait(); print("frames", n, "->", out, wr.wait())

os.remove(wav)
