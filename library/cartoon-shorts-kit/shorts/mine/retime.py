"""Own-words take -> the picture's beat times: each beat starts where the same beat starts in the word-for-word take."""
import json, re, numpy as np, soundfile as sf
SR = 48000
a, sr = sf.read("vo.wav"); a = a if a.ndim == 1 else a.mean(1)
W = json.load(open("words.json", encoding="utf-8"))
A = [("He's packing", .05), ("His partner", 4.49), ("Wait", 8.09), ("Trust me", 11.75), ("Ten years", 13.89), ("But tomorrow", 17.79), ("So his last", 20.59),
     ("Next morning", 24.32), ("And he brought", 29.74), ("and this expert", 31.18), ("He chips", 33.21), ("and gold sinks", 36.55), ("But through", 39.02),
     ("every flake", 40.82), ("This gold", 42.7), ("The buyer just", 45.23), ("Who would", 47.27), ("That's crazy", 49.9), ("The partner nods", 51.25),
     ("Totally", 52.78), ("So the buyer pays", 54.62), ("and while", 56.34), ("he stays", 58.52), ("This man", 62.3), ("so he lights", 64.36), ("throws", 65.77),
     ("and runs", 68.36), ("When the dust", 69.58), ("there's a vein", 71.01), ("just ten feet", 74.03)]
norm = lambda s: re.sub(r"[^a-z']", "", s.lower().replace("’", "'"))
ws = [norm(w["w"]) for w in W]; idx = []; j = 0
for phrase, t in A:
    toks = [norm(x) for x in phrase.split()]
    while ws[j:j + len(toks)] != toks: j += 1
    idx.append(j); j += 1
T = 77.4; out = np.zeros(int(T * SR)); NW = []; end_prev = 0
for k, (i, (ph, t)) in enumerate(zip(idx, A)):
    i2 = idx[k + 1] if k + 1 < len(idx) else len(W)
    s0 = max(0, W[i]["s"] - .04); e0 = W[i2 - 1]["e"] + .06; seg = a[int(s0 * SR):int(e0 * SR)]
    st = max(t - .04, end_prev + .05); over = st - (t - .04)
    if over > .01: print("beat %r starts %.2fs late" % (ph, over))
    p = int(st * SR); n = min(len(seg), len(out) - p); out[p:p + n] += seg[:n]; end_prev = st + len(seg) / SR
    for w in W[i:i2]: NW.append({"w": w["w"], "s": round(w["s"] - s0 + st, 3), "e": round(w["e"] - s0 + st, 3)})
sf.write("vo_timed.wav", out.astype(np.float32), SR); json.dump(NW, open("words_timed.json", "w", encoding="utf-8"), indent=0)
print("last word ends", NW[-1]["e"])
