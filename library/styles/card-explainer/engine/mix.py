# Card Explainer mix: Kokoro voice + YouTube Audio Library bed under the voice + soft CC0 UI foley on the picture's cues.
# Music curve: -24 dB under the narrator on every line, lifts to -15 dB in real pauses. Master: static gain to -14 LUFS,
# look-ahead limiter at -1.5 dBFS (same rule as tools/master.py in the studio).
import json, sys, subprocess, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import resample_poly
SR = 48000
TL = json.load(open('film/timeline.json')); EV = json.load(open('film/events.json'))['ev']
MUSIC = sys.argv[1]; OUT = sys.argv[2]; PACK = sys.argv[3] if len(sys.argv) > 3 else 'organic'
dur = TL['dur']; N = int(dur * SR)
def load(path):
    a = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(a, np.float32).copy()
def db(x): return 10 ** (x / 20)
voice = np.zeros(N, np.float32)
for l in TL['lines']:
    v, sr = sf.read(f"voices/{l['id']}.wav", dtype='float32')
    if v.ndim > 1: v = v.mean(1)
    v = resample_poly(v, SR, sr).astype(np.float32); i = int(l['t0'] * SR); voice[i:i + len(v)] += v[:N - i]
meter = pyln.Meter(SR); voice *= db(-17 - meter.integrated_loudness(voice[voice != 0] if False else voice))
# music bed, edited: start of the track, fade out over the last 2.2 s
m = load(MUSIC)[:N]; m = np.pad(m, (0, N - len(m)))
m *= db(-17 - meter.integrated_loudness(m))
env = np.full(N, -15.0)
for l in TL['lines']:
    a, b = int((l['t0'] - .25) * SR), int((l['t1'] + .2) * SR); env[max(0, a):b] = -24.0
k = int(.25 * SR); env = np.convolve(np.pad(env, (k, k), mode='edge'), np.ones(2 * k) / (2 * k), 'same')[k:k + N]
fade = np.clip((dur - np.arange(N) / SR) / 2.2, 0, 1); fadein = np.clip(np.arange(N) / SR / .3, 0, 1)
music = m * db(env) * fade * fadein
# foley
MAP = {'pop': 'select', 'swipe': 'swipe', 'type': 'typing', 'send': 'send', 'receive': 'receive', 'drop': 'drop', 'click': 'press', 'check': 'check', 'open': 'expand', 'select': 'select', 'snap': 'snap'}
cache = {}; fx = np.zeros(N, np.float32); rng = np.random.default_rng(7)
for e in EV:
    nm = MAP.get(e['type']);
    if not nm: continue
    if nm not in cache:
        s = load(f"node_modules/uisfx/sounds/{PACK}/{nm}.ogg"); cache[nm] = s / (np.abs(s).max() + 1e-9)
    s = cache[nm] * db(-25 + e.get('g', 0) + (rng.uniform(-1.5, 1.5) if e['type'] == 'type' else 0))
    i = int(e['t'] * SR); fx[i:i + len(s)] += s[:max(0, N - i)]
mixd = voice + music + fx
# master
def limit(x):
    la = int(.005 * SR); ceil = db(-2.2)
    g = np.minimum(1, ceil / np.maximum(np.abs(x), 1e-9))
    g = np.lib.stride_tricks.sliding_window_view(np.pad(g, (0, la), constant_values=1), la + 1).min(1)
    rel = np.exp(-1 / (.08 * SR)); gs = np.empty_like(g); c = 1.0
    for i in range(len(g)):
        c = g[i] if g[i] < c else min(g[i], c * rel + (1 - rel)); gs[i] = c
    return x * gs
gain = -14 - meter.integrated_loudness(mixd)
for _ in range(5):
    out = limit(mixd * db(gain)); gain += -14 - meter.integrated_loudness(out)
sf.write(OUT, out.astype(np.float32), SR, subtype='PCM_24')
v_on = np.abs(voice) > 1e-4
print(f"mix {OUT}: {meter.integrated_loudness(out):.1f} LUFS, peak {20*np.log10(np.abs(out).max()):.2f} dBFS")
