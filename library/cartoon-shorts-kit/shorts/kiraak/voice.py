"""The voices of the New Year films: every recorded line (ElevenLabs, native Telugu voices) placed on one timeline per film.
python shorts/kiraak/voice.py [te02 te03 te04]  ->  <film>/vo.wav, <film>/words.json, <film>/lines.json
voice/words.txt holds the recorded time of every word. A line takes the next n words of its file, so the lines must stay in the order they were spoken.
A recording that does not exist yet gets estimated times and silence (and is named in the output): the film can be built, but never rendered, without it."""
import json, os, subprocess, sys, numpy as np, soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tittu"))
from voice import latin, load, tempo, SR
H = os.path.dirname(os.path.abspath(__file__))
LV = {"ammamma": 1.0, "aunty": .88, "groom": .92, "debtor": .92, "conductor": .95, "bride": .95, "wife": .92, "girl": .85}
# id, who, file, how many words, gap before (s, negative = starts under the line before), cap for pauses inside the line, tempo, lead-in kept before the first word
FILMS = {
 "te02": (1.3, [
  ("1", "thatha", "02-thatha", 5, .35, .2, 1.0, .05), ("2a", "suri", "02-suri-a", 4, .22, .2, 1.12, .05), ("2b", "suri", "02-suri-a", 12, .2, .16, 1.12, .05), ("2c", "suri", "02-suri-a", 3, .22, .14, 1.1, .05),
  ("3a", "seth", "02-seth", 2, .45, .14, 1.0, .05), ("3b", "debtor", "02-ghost", 3, .12, .2, 1.0, .42), ("4a", "suri", "02-suri-a", 5, .75, .16, 1.1, .05), ("4b", "ammamma", "02-ammamma", 4, .55, .24, 1.0, .3),
  ("5a", "suri", "02-suri-b", 6, .8, .24, 1.04, .05), ("5b", "amma", "02-amma", 4, .95, .3, 1.0, .05), ("6a", "suri", "02-suri-b", 8, .5, .22, 1.08, .05), ("7a", "suri", "02-suri-b", 3, .45, .24, 1.0, .05),
  ("7b", "amma", "02-amma", 5, .45, .4, 1.0, .05), ("8", "suri", "02-suri-b", 12, .65, .28, 1.04, .05), ("9", "suri", "02-suri-b", 3, .5, .3, 1.0, .05), ("10a", "amma", "02-amma", 1, 1.15, .2, 1.0, .5),
  ("10b", "nanna", "02-nanna", 4, .5, .4, 1.0, .1), ("11", "suri", "02-suri-b", 6, 2.5, .24, 1.04, .05)]),
 "te03": (1.5, [
  ("1a", "raju", "03-raju", 5, .3, .22, 1.0, .05), ("1b", "suri", "03-suri-a", 3, .15, .16, 1.08, .0), ("2", "suri", "03-suri-a", 10, .25, .16, 1.12, .05), ("3a", "conductor", "03-conductor", 3, .3, .2, 1.05, .4),
  ("3b", "raju", "03-raju", 6, .25, .2, 1.05, .05), ("3c", "aunty", "03-aunty", 5, .3, .3, 1.08, .1), ("4", "suri", "03-suri-a", 4, .5, .16, 1.08, .05), ("5a", "suri", "03-suri-a", 9, .4, .2, 1.1, .05),
  ("5b", "nanna", "03-nanna", 3, .4, .2, 1.0, .1), ("6a", "suri", "03-suri-b", 3, .85, .24, 1.0, .1), ("6b", "nanna", "03-nanna", 8, .85, .45, 1.0, .15), ("7", "suri", "03-suri-b", 7, .7, .3, 1.02, .05),
  ("8", "suri", "03-suri-b", 4, .7, .3, .96, .1), ("9a", "raju", "03-raju", 3, 2.3, .2, 1.0, .05), ("9b", "ammamma", "03-ammamma", 6, .5, .35, 1.02, .3), ("10", "suri", "03-suri-b", 7, .85, .24, 1.0, .02)]),
 "te04": (1.4, [
  ("1a", "seth", "04-seth", 6, .3, .16, 1.0, .05), ("1b", "raju", "04-raju", 3, .15, .14, 1.0, .05), ("2", "suri", "04-suri-a", 12, .35, .16, 1.12, .05), ("3a", "groom", "04-groom", 3, .3, .14, 1.0, .05),
  ("3b", "bride", "04-bride", 1, .12, .1, 1.0, .05), ("4", "suri", "04-suri-a", 7, .55, .22, 1.08, .05), ("5a", "ammamma", "04-ammamma", 2, .4, .16, 1.0, .0), ("5b", "suri", "04-suri-a", 6, .4, .2, 1.08, .05),
  ("6", "suri", "04-suri-b", 10, .7, .24, 1.06, .05), ("7", "ammamma", "04-ammamma", 8, .7, .28, .98, .1), ("8", "suri", "04-suri-b", 4, .8, .3, 1.0, .05), ("9a", "suri", "04-suri-b", 6, .75, .24, 1.05, .05),
  ("9b", "seth", "04-seth", 3, .95, .14, 1.0, .02), ("10", "suri", "04-suri-b", 3, .8, .3, 1.0, .05), ("11", "suri", "04-suri-b", 8, 1.5, .24, 1.04, .05)]),
 # the old umbrella, Bhogi 2027
 "te05": (1.5, [
  ("1a", "groom", "05-husband", 3, .45, .2, 1.0, .05), ("1b", "bride", "05-wife", 2, 1.0, .2, 1.0, .05), ("2", "suri", "05-suri-a", 12, .95, .2, 1.08, .05), ("3", "seth", "05-seth", 4, 1.0, .2, 1.0, .05),
  ("4", "suri", "05-suri-a", 7, .7, .26, 1.04, .05), ("5a", "nanna", "05-nanna", 3, .35, .2, 1.0, .05), ("5b", "suri", "05-suri-b", 6, 1.3, .3, 1.02, .05), ("6a", "nanna", "05-nanna", 4, .7, .24, 1.0, .05),
  ("6b", "suri", "05-suri-b", 6, .8, .35, 1.0, .05), ("7", "nanna", "05-nanna", 3, 1.5, .2, 1.0, .05), ("8a", "suri", "05-suri-b", 3, .9, .3, 1.0, .05), ("8b", "nanna", "05-nanna", 3, .6, .4, 1.0, .1), ("9", "suri", "05-suri-b", 6, 1.6, .26, 1.02, .05)]),
 # the last bus and the retired hero (27 and 28 December 2026): one vidIQ dialogue recording per film, word times from voice/align.py
 "te06": (1.7, [
  ("1", "conductor", "06-all", 4, .3, .3, 1.0, .03), ("2", "conductor", "06-all", 8, .35, .26, 1.06, .03), ("3a", "conductor", "06-all", 3, .5, .2, 1.0, .03), ("3b", "aunty", "06-all", 5, .25, .24, 1.0, .03),
  ("4", "conductor", "06-all", 8, .75, .3, 1.0, .03), ("5", "conductor", "06-all", 3, .45, .24, 1.0, .03), ("6", "nanna", "06-all", 4, .6, .2, 1.0, .03), ("7", "conductor", "06-all", 8, 1.9, .3, 1.0, .03),
  ("8", "conductor", "06-all", 10, 1.3, .32, 1.04, .03), ("9", "conductor", "06-all", 6, .55, .3, 1.0, .03), ("10", "nanna", "06-all", 7, .8, .4, 1.0, .03), ("11", "conductor", "06-all", 11, 1.0, .34, 1.02, .03)]),
 "te07": (1.7, [   # version 2: it begins in the lane
  ("1a", "seth", "07b-all", 4, 0.45, 0.26, 1.0, .03), ("1b", "wife", "07b-all", 2, 0.3, 0.26, 1.0, .03), ("1c", "seth", "07b-all", 2, 0.3, 0.24, 1.0, .03), ("1d", "wife", "07b-all", 2, 0.35, 0.26, 1.0, .03), ("2a", "seth", "07b-all", 3, 0.35, 0.3, 1.0, .03), ("2b", "suri", "07b-all", 5, 0.4, 0.2, 1.04, .03), ("3a", "seth", "07b-all", 5, 0.4, 0.24, 1.0, .03), ("3b", "wife", "07b-all", 6, 0.35, 0.26, 1.0, .03), ("3c", "seth", "07b-all", 2, 0.6, 0.2, 1.0, .03), ("4a", "wife", "07b-all", 6, 0.5, 0.3, 1.0, .03), ("4b", "seth", "07b-all", 1, 0.4, 0.2, 1.0, .03), ("5", "seth", "07b-all", 4, 4.3, 0.3, 1.0, .03), ("6a", "suri", "07b-all", 9, 0.7, 0.36, 1.03, .03), ("6b", "girl", "07b-all", 2, 0.55, 0.3, 1.0, .03), ("6c", "suri", "07b-all", 3, 1.1, 0.3, 1.0, .03), ("7a", "girl", "07b-all", 1, 0.45, 0.2, 1.0, .03), ("7b", "seth", "07b-all", 7, 1.3, 0.34, 1.0, .03), ("7c", "wife", "07b-all", 4, 0.45, 0.2, 1.0, .03), ("8", "suri", "07b-all", 6, 1.0, 0.4, 1.0, .03)])}
LINES = json.load(open(os.path.join(H, "voice", "lines.json"), encoding="utf-8"))
def timed():
    out = {}
    for ln in open(os.path.join(H, "voice", "words.txt"), encoding="utf-8"):
        if ":" in ln: f, r = ln.strip().split(": ", 1); out[f] = [(w, float(a), float(b)) for w, a, b in (q.rsplit("|", 2) for q in r.split(";"))]
    return out
def guess(f):
    import re
    t = .1; o = []
    for w in re.sub(r"\[[^\]]*\]", " ", LINES[f][1]).split(): d = .1 + .062 * len(latin(w)); o.append((w, round(t, 3), round(t + d, 3))); t += d + (.35 if w[-1] in ".?!" else .12 if w[-1] == "," else .05)
    return o
def build(film):
    tail, L = FILMS[film]; W = timed(); raw = {}; at0 = {}; t = 0.0; words = []; lines = []; parts = []; missing = []
    for lid, who, f, n, gap, cap, k, lead in L:
        have = f in W and os.path.exists(os.path.join(H, "voice", f + ".mp3")); allw = W[f] if have else guess(f)
        if f not in raw: raw[f] = load(os.path.join(H, "voice", f + ".mp3")) if have else np.zeros(int((allw[-1][2] + 1) * SR)); missing += [] if have else [f]
        i0 = at0.get(f, 0); ws = allw[i0:i0 + n]; at0[f] = i0 + n; assert len(ws) == n, (film, lid, f, len(ws))
        x = raw[f]; before = allw[i0 - 1][2] + .02 if i0 else 0; a0 = max(before, 0, ws[0][1] - lead); segs = []; out = []; pos = 0.0; s0 = a0
        for i, (w, a, b) in enumerate(ws):
            out.append([w, pos + a - s0, pos + b - s0])
            if i + 1 < len(ws) and ws[i + 1][1] - b > cap: q = ws[i + 1][1]; segs.append((s0, b + cap * .6)); pos += b + cap * .6 - s0; s0 = q - cap * .4
        end = ws[-1][2] + .1
        if i0 + n < len(allw): end = min(end, max(ws[-1][2], allw[i0 + n][1] - .03))
        segs.append((s0, end)); y = []
        for a, b in segs: q = x[int(a * SR):int(b * SR)].copy(); m = min(len(q) // 2, int(.006 * SR)); q[:m] *= np.linspace(0, 1, m); q[-m:] *= np.linspace(1, 0, m); y.append(q)
        y = tempo(np.concatenate(y), k)
        if have: v = y[int(out[0][1] / k * SR):]; e = np.abs(v); y = y * (.16 * LV.get(who, 1) / np.sqrt(np.mean(v[e > .12 * e.max()] ** 2)))
        first = out[0][1] / k; at = t + gap - (0 if gap < 0 else min(first, .06)); wt = [(w, at + a / k, at + b / k) for w, a, b in out]
        parts.append((at, y)); lines.append({"id": lid, "who": who, "s": round(wt[0][1], 3), "e": round(wt[-1][2], 3)}); t = wt[-1][2]
        words += [{"w": w, "s": round(a, 3), "e": round(b, 3), "who": who, "line": lid, "lat": latin(w)} for w, a, b in wt]
    for f, n in at0.items(): assert n == len(W[f] if f in W else guess(f)), (film, f, "words left over", n)
    T = round((t + tail) * 30) / 30; N = int(T * SR); dry = np.zeros(N + SR * 4)
    for at, y in parts: i = int(max(0, at) * SR); dry[i:i + len(y)] += y
    dry = dry[:N]; dry *= min(1, .89 / (np.abs(dry).max() + 1e-9)); D = os.path.join(H, film); os.makedirs(D, exist_ok=True); sf.write(os.path.join(D, "vo.wav"), dry.astype(np.float32), SR, subtype="PCM_16")
    json.dump(words, open(os.path.join(D, "words.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0); json.dump({"T": T, "missing": missing, "lines": lines}, open(os.path.join(D, "lines.json"), "w", encoding="utf-8"), indent=0)
    print(film, "%.1f s" % T, "| not recorded yet:", ", ".join(missing) or "none"); print("  " + "  ".join("%s %.1f-%.1f" % (l["id"], l["s"], l["e"]) for l in lines))
if __name__ == "__main__":
    for f in sys.argv[1:] or FILMS: build(f)
