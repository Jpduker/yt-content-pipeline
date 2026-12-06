# Word timings for Kokoro lines without ASR: split each line at its real pauses (commas/colons),
# then share each phrase's speech time between its words by phoneme count.
import json, re, sys, numpy as np, soundfile as sf
from kokoro_onnx.tokenizer import Tokenizer
tok = Tokenizer()
L = json.load(open(sys.argv[1])); vd = sys.argv[2]; out = {}
def ph(w):
    p = tok.phonemize(w, 'en-us'); return max(1, len(re.sub(r'[ˈˌː\s]', '', p)))
for l in L:
    x, sr = sf.read(f"{vd}/{l['id']}.wav"); 
    if x.ndim > 1: x = x.mean(1)
    hop = int(.01*sr); n = len(x)//hop
    r = np.sqrt((x[:n*hop].reshape(n, hop)**2).mean(1)); db = 20*np.log10(r+1e-9)
    thr = db.max()-30; sp = db > thr
    idx = np.where(sp)[0]; s0, s1 = idx[0], idx[-1]+1
    # silent runs inside speech
    gaps = []; i = s0
    while i < s1:
        if not sp[i]:
            j = i
            while j < s1 and not sp[j]: j += 1
            if j-i >= 3: gaps.append((j-i, i, j))
            i = j
        else: i += 1
    words = l['text'].split()
    brk = [k for k, w in enumerate(words[:-1]) if re.search(r'[,:;.]$', w)]
    allw = [ph(re.sub(r"[^\w']", '', w) or 'a') for w in words]; cum = np.cumsum(allw)/sum(allw)
    use = []; last = s0
    for k in brk:
        exp = s0 + (s1-s0)*cum[k]
        cand = [g for g in gaps if g[1] > last and abs((g[1]+g[2])/2-exp) < .3*(s1-s0)]
        if not cand: continue
        g = min(cand, key=lambda g: abs((g[1]+g[2])/2-exp)/(s1-s0) - .004*g[0])
        use.append(g); last = g[2]
    brk = [k for k in brk][:len(use)] if len(use)==len(brk) else [k for k,g in zip(brk,use)]
    # phrases: list of (word indices, t0, t1)
    bounds = [s0] + [v for g in use for v in (g[1], g[2])] + [s1]
    groups = []; start = 0
    for k in brk[:len(use)]: groups.append(list(range(start, k+1))); start = k+1
    groups.append(list(range(start, len(words))))
    ws = []
    for gi, g in enumerate(groups):
        a, b = bounds[2*gi]*.01, bounds[2*gi+1]*.01
        wts = np.array([ph(re.sub(r"[^\w']", '', words[k]) or 'a') for k in g], float)
        c = np.concatenate([[0], np.cumsum(wts)])/wts.sum()
        for m, k in enumerate(g): ws.append({"w": words[k], "t0": round(a+(b-a)*c[m], 3), "t1": round(a+(b-a)*c[m+1], 3)})
    out[l['id']] = ws
    print(l['id'], len(gaps), len(brk), [w['w']+'@'+str(w['t0']) for w in ws][:6])
json.dump(out, open(f"{vd}/words.json", 'w'), indent=0)
