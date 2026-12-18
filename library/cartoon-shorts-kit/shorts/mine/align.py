"""vo.mp3 (ElevenLabs) -> vo.wav (long pauses shortened) + words.json [{w,s,e}] + phrases.json
Word times: the text is cut into phrases at punctuation; the voice's own pauses cut the take into pieces; a monotone
match puts phrases on pieces by length (Kokoro says the same phrases to give each word its share)."""
import os, re, sys, json, subprocess, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); K = os.path.join(H, "..", "..", "ours", "storykit"); sys.path.insert(0, K); import settings
SR = 48000
TEXT = open(os.path.join(H, "script.txt"), encoding="utf-8").read().strip()
a = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(H, "vo.mp3"), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout; a = np.frombuffer(a, np.float32).copy()
# loudness envelope, 10 ms
hop = SR // 100; env = np.sqrt(np.convolve(a ** 2, np.ones(hop) / hop, "same"))[::hop]; db = 20 * np.log10(env + 1e-6); on = db > -40
# pieces of speech (gaps >= .16 s split)
seg = []; i = 0; n = len(on)
while i < n:
    if on[i]:
        j = i
        while j < n and (on[j] or (j + 16 < n and on[j:j + 16].any())): j += 1
        seg.append([i / 100, j / 100]); i = j
    else: i += 1
seg = [s for s in seg if s[1] - s[0] > .06]
# shorten pauses: any gap > .42 s -> .42 (a reveal keeps .55)
out = []; t = 0.0; MAP = []; prev = 0.0; GAP = .42
for k, (s, e) in enumerate(seg):
    g = s - prev if k else min(s, .05); g = min(g, GAP) if k else g
    t += g; MAP.append((s, e, t)); out.append(np.zeros(int(g * SR), np.float32)); out.append(a[int(s * SR):int(e * SR)]); t += e - s; prev = e
out.append(np.zeros(int(.8 * SR), np.float32)); A = np.concatenate(out); A *= .89 / np.abs(A).max(); sf.write(os.path.join(H, "vo.wav"), A, SR)
pieces = [(t0, t0 + (e - s)) for s, e, t0 in MAP]
# phrases of the text
ph = [p.strip() for p in re.split(r'(?<=[,.?!])"?\s+', TEXT) if p.strip()]
wr = lambda x: re.findall(r"[A-Za-z0-9][\w'’-]*", x)
# Kokoro durations per word, for shares inside a phrase
J = [dict(text=p, voice="am_michael", speed=1.0) for p in ph]; q = os.path.join(H, "_k"); json.dump(J, open(q + "_in.json", "w"))
subprocess.run([settings.VOICE_PYTHON, "-X", "utf8", os.path.join(K, "engine", "say.py"), q + "_in.json", q, settings.VOICE], check=True)
KW = json.load(open(q + ".json"))["words"]
kd = [max(.2, w[-1]["e"] - w[0]["s"]) if w else .3 for w in KW]
# monotone match: groups of 1-3 phrases on groups of 1-6 pieces; cost = log ratio of lengths
P = len(pieces); N = len(ph); INF = 1e9; C = np.full((N + 1, P + 1), INF); B = {}; C[0, 0] = 0
dur = lambda x, y: pieces[y - 1][1] - pieces[x][0]
r = (pieces[-1][1] - pieces[0][0]) / (sum(kd) * .97)
for i in range(1, N + 1):
    for j in range(1, P + 1):
        for di in (1, 2, 3):
            for dj in range(1, 7):
                x, y = i - di, j - dj
                if x < 0 or y < 0 or C[x, y] >= INF: continue
                c = C[x, y] + abs(np.log(dur(y, j) / (sum(kd[x:i]) * r))) ** 2 + .15 * (di - 1)
                if c < C[i, j]: C[i, j] = c; B[i, j] = (x, y)
i, j = N, P; G = []
while i: x, y = B[i, j]; G.append((x, i, y, j)); i, j = x, y
G = G[::-1]; words = []; phr = []
for (x, i, y, j) in G:
    s, e = pieces[y][0], pieces[j - 1][1]; W = [w for p in ph[x:i] for w in wr(p)]; kw = [w for k in range(x, i) for w in KW[k]]
    off = 0.0; kk = []
    for k in range(x, i):
        for w in KW[k]: kk.append((w["s"] + off, w["e"] + off))
        off += (KW[k][-1]["e"] if KW[k] else 0) + .25
    if len(kk) == len(W): k0 = kk[0][0]; k1 = kk[-1][1]; f = lambda v: s + (v - k0) / max(1e-3, k1 - k0) * (e - s); ts = [(f(p), f(q)) for p, q in kk]
    else: print("word count differs", ph[x:i]); L = np.cumsum([0] + [len(w) + 2 for w in W]); ts = [(s + (e - s) * L[k] / L[-1], s + (e - s) * L[k + 1] / L[-1]) for k in range(len(W))]
    for w, (a_, b_) in zip(W, ts): words.append(dict(w=w, s=round(a_, 3), e=round(b_, 3)))
    phr.append(dict(text=" ".join(ph[x:i]), s=round(s, 3), e=round(e, 3)))
json.dump(words, open(os.path.join(H, "words.json"), "w"), indent=0); json.dump(phr, open(os.path.join(H, "phrases.json"), "w"), indent=1)
print("pieces", P, "phrases", N, "length %.1f s" % (len(A) / SR))
for p in phr: print("%6.2f %6.2f  %s" % (p["s"], p["e"], p["text"]))
