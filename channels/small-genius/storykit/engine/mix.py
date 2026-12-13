"""Voice on top, one calm music bed far under it, real recorded effects. Every sound is levelled by its own measured loudness: 'db' = where it sits against the voice."""
import os, sys, subprocess, re, json, numpy as np
KIT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, KIT); import settings; LIB = settings.SOUNDS; SR = 48000
def load(p, st=0, ln=None):
    c = ["ffmpeg", "-v", "error", "-ss", str(st)] + (["-t", str(ln)] if ln else []) + ["-i", p, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"]; return np.frombuffer(subprocess.run(c, capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
def rms(x, w=.1): n = int(w * SR); return max([np.sqrt((x[i:i + n] ** 2).mean()) for i in range(0, max(1, len(x) - n), n)] or [0]) + 1e-9
def lp(x, hz): F = np.fft.rfft(x, axis=0); fr = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(F / (1 + (fr / hz) ** 2)[:, None] ** .5, len(x), axis=0).astype(np.float32)
def wr(x, p): subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", p], input=x.astype(np.float32).tobytes(), check=True)
def ebu(p): e = subprocess.run(["ffmpeg", "-hide_banner", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr; return float(re.findall(r"I:\s+(-?[\d.]+|-inf) LUFS", e)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+|-inf) dBFS", e)[-1])
def run(b):
    F = json.load(open(os.path.join(b, "film.json"), encoding="utf-8")); A = os.path.join(b, "audio"); T = F["nf"] / F["fps"]; N = int(T * SR); msg = []
    def cut(x): return np.vstack([x, np.zeros((max(0, N - len(x)), 2), np.float32)])[:N]
    vo = cut(load(os.path.join(A, "vo.wav"))); V = rms(vo, .4); bus = np.zeros((N, 2), np.float32); words = json.load(open(os.path.join(A, "vo_words.json")))
    for c in F["sound"]["cues"]:
        x = load(os.path.join(LIB, c["file"]), c["st"], c["len"])
        if not len(x): msg.append("sound '%s' is empty there (from %.1f s)" % (c["name"], c["st"])); continue
        while len(x) < c["len"] * SR * .97: f = min(SR // 2, len(x) // 4); r = np.linspace(0, 1, f)[:, None]; x = np.vstack([x[:-f], x[-f:] * (1 - r) + x[:f] * r, x[f:]])[:int(c["len"] * SR)] if f > 10 else x; 
        x = lp(x, c["hz"]) if c.get("hz") else x; x = x * (V * 10 ** (c["db"] / 20) / rms(x)); n = len(x); p = int(min(c["fade"][0] * SR, n)); q = int(min(c["fade"][1] * SR, n))
        if p: x[:p] *= np.linspace(0, 1, p)[:, None]
        if q: x[n - q:] *= np.linspace(1, 0, q)[:, None]
        x[:, 0] *= 1 - max(0, c["pan"]); x[:, 1] *= 1 + min(0, c["pan"]); i = int(c["t"] * SR)
        if i < N: m = min(n, N - i); bus[i:i + m] += x[:m]
    mu = np.zeros((N, 2), np.float32); m = F["sound"]["music"]
    if m:
        mu = load(m["file"], m["st"], T)
        if len(mu) < N: f = SR * 2; y = load(m["file"], 0, T); r = np.linspace(0, 1, f)[:, None]; mu = np.vstack([mu[:-f], mu[-f:] * (1 - r) + y[:f] * r, y[f:]])
        mu = cut(mu); mu = mu * (V * 10 ** (m["db"] / 20) / rms(mu, 1.0)); t = np.arange(N) / SR; env = np.interp(t, [0, .4, T - 1.4, T], [0, 1, 1, 0])
        for a, e, v in m["dips"]: env *= np.interp(t, [a - .4, a, e, e + .4], [1, v, v, 1])
        g = np.ones(N // 480 + 2); L = json.load(open(os.path.join(A, "vo_lines.json")))["lines"]      # the bed steps back under every line and breathes in the gaps
        for l in L: g[max(0, int((l["s"] - .12) * 100)):int((l["e"] + .1) * 100)] = 10 ** (-5 / 20)
        k = np.hanning(25); g = np.convolve(np.pad(g, 12, "edge"), k / k.sum(), "valid"); env *= np.interp(t, np.arange(len(g)) / 100, g)
        mu = mu * env[:, None].astype(np.float32)
    pre, out = os.path.join(A, "mix_pre.wav"), os.path.join(A, "mix.wav"); wr(vo + mu + bus, pre); g = -14 - ebu(pre)[0]
    for _ in range(3): subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", pre, "-af", "volume=%.2fdB,aresample=192000,alimiter=limit=0.82:attack=5:release=60:level=false,aresample=48000" % g, "-c:a", "pcm_s24le", out], check=True); l, p = ebu(out); g += -14 - l
    os.remove(pre)      # is anything louder than it should be while somebody talks?
    for nm, x, lim in (("music", mu, 12), ("effects", bus, 4)):
        for w in words:
            i, j = int(w["s"] * SR), int(w["e"] * SR)
            if j - i > 2400 and 20 * np.log10((np.sqrt((vo[i:j] ** 2).mean()) + 1e-9) / (np.sqrt((x[i:j] ** 2).mean()) + 1e-9)) < lim: msg.append("%s nearly cover the word '%s' at %.1f s" % (nm, w["w"], w["s"]))
    return l, p, msg
