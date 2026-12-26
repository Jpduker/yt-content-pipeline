"""Word times for a recording that came without them (vidIQ dialogue: one file, start of every turn known).
python shorts/kiraak/voice/align.py 06-all "0,3.893,..." te06   ->  a line for voice/words.txt
Inside a turn the pauses are measured and the words shared out between them: long words get long sounds, and a pause falls on a comma or a full stop when it can."""
import json, os, subprocess, sys, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(H, "..", "..", "tittu"))
from voice import latin
def voiced(p):
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True).stdout, np.float32); n = len(x) // 160
    e = np.convolve(20 * np.log10(np.sqrt((x[:n * 160].reshape(n, 160) ** 2).mean(1)) + 1e-6), np.ones(3) / 3, "same"); v = e > np.percentile(e, 95) - 32; seg = []; i = 0
    while i < n:
        j = i
        while j < n and v[j]: j += 1
        if j - i > 3 or (seg and j > i and i - seg[-1][1] < 6):
            if seg and i - seg[-1][1] < 6: seg[-1][1] = j
            else: seg.append([i, j])
        i = max(j, i + 1)
    return [(a / 100, b / 100) for a, b in seg], len(x) / 16000
def share(words, seg):
    w = [max(2, len(latin(q))) for q in words]; n, m = len(words), len(seg); rate = sum(b - a for a, b in seg) / sum(w); D = {(0, 0): (0, None)}
    for i in range(m):
        for j in range(n):
            if (i, j) not in D: continue
            for di in range(1, 4):
                if i + di > m: break
                a, b = seg[i][0], seg[i + di - 1][1]; inner = sum(seg[k + 1][0] - seg[k][1] for k in range(i, i + di - 1))
                for dj in range(1, n - j + 1):
                    need = sum(w[j:j + dj]) * rate; end = words[j + dj - 1][-1]; gap = seg[i + di][0] - b if i + di < m else 9
                    c = D[(i, j)][0] + ((b - a - inner - need) / (.25 + .3 * need)) ** 2 + (di - 1) * .15 + inner * 3 + (0 if end in ".,?!" else .8) * (i + di < m) * min(1, gap / .3) + sum(.9 for k in range(j, j + dj - 1) if words[k][-1] in ".?!,")
                    if (i + di, j + dj) not in D or c < D[(i + di, j + dj)][0]: D[(i + di, j + dj)] = (c, (i, j))
    k = (m, n); G = []
    while D[k][1]: p = D[k][1]; G.append((p, k)); k = p
    out = []
    for (i, j), (i1, j1) in reversed(G):
        a, b = seg[i][0], seg[i1 - 1][1]; t = a; S = sum(w[j:j1])
        for q in range(j, j1): d = (b - a) * w[q] / S; out.append((words[q], round(t, 3), round(t + d - (.02 if q + 1 < j1 else 0), 3))); t += d
    return out, D[(m, n)][0]
if __name__ == "__main__":
    f, starts, film = sys.argv[1:4]; seg, T = voiced(os.path.join(H, f + ".mp3")); S = [float(q) for q in starts.split(",")] + [T + 1]; W = json.load(open(os.path.join(H, "..", film, "words.json"), encoding="utf-8")); L = list(dict.fromkeys(q["line"] for q in W)); out = []
    for l, a, b in zip(L, S, S[1:]):
        o, c = share([q["w"] for q in W if q["line"] == l], [q for q in seg if a - .1 <= q[0] < b - .1]); out += o; print(l, round(c, 1), "  ".join(f"{w} {x:.2f}-{y:.2f}" for w, x, y in o), file=sys.stderr)
    print(f + ": " + ";".join(f"{w}|{a}|{b}" for w, a, b in out))
