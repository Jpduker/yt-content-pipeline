"""The voice track: 22 recorded lines (ElevenLabs, native Telugu voices) placed on one timeline.
python shorts/tittu/voice.py  ->  voice/vo.wav  +  words.json (every word with its time, speaker and a Latin spelling for the lips)  +  lines.json
Inner pauses are capped (never the words), the well lines get the well's echo. Change LINES to move a line; the film's shots follow lines.json."""
import json, os, subprocess, numpy as np, soundfile as sf
from scipy.signal import fftconvolve, butter, sosfiltfilt
H = os.path.dirname(os.path.abspath(__file__)); SR = 48000
W = lambda s: [(a, float(b), float(c)) for a, b, c in (q.rsplit("|", 2) for q in s.split(";"))]
# id, who, file, [(word, start, end) in that file], gap before (s, negative = starts under the line before), cap for inner pauses, tempo, lead-in kept before the first word (a sob, a chuckle)
LINES = [
 ("1", "ammamma", "01-ammamma", W("ఒరేయ్|.08|.32;దున్నపోతా!|.48|1.24;వెధవా!|1.44|2.08;సక్కగ|2.48|3.04;పో|3.067|3.2;రా!|3.28|3.84"), .2, .2, 1.06, .05),
 ("2a", "suri", "02-03-suri", W("బస్టాండ్|.16|.827;మొత్తం|.88|1.36;ఏడుస్తుంది.|1.44|2.12"), .22, .12, 1.15, .05),
 ("2b", "aunty", "02-aunty", W("అబ్బా,|1.04|1.92;ఎంత|2.24|2.64;ప్రేమ!|2.88|3.76"), -.35, .16, 1.08, .62),
 ("3a", "suri", "02-03-suri", W("ఎందుకంటే|2.96|3.68;ఈ|4.08|4.24;ఊరిలో,|4.293|5.12;నిన్ను|5.2|5.44;నిజంగా|5.52|6;ప్రేమించేటోళ్లే|6.08|6.96;నిన్ను|7|7.2;తిట్టగలరు.|7.24|8.08"), .15, .16, 1.15, .05),
 ("3b", "suri", "02-03-suri", W("వేరేటోళ్లు|8.32|8.88;తిడదామన్నా,|8.92|9.84;తేనె|9.92|10.32;మాటలే|10.347|10.693;వస్తయ్.|10.72|11.36"), .12, .14, 1.15, .05),
 ("4a", "friend1", "04-friend1", W("ఏం|.16|.56;రా|.6|.8;సన్నాసి!|.853|2"), .2, .12, 1.0, .05),
 ("4b", "friend2", "04-friend2", W("చెప్పు|1.04|1.44;రా|1.48|1.68;బేవర్స్!|1.76|2.72"), -.45, .12, 1.0, .5),
 ("4c", "suri", "04-07-suri", W("ప్రాణ|.08|.4;స్నేహితులు.|.48|1.16"), .05, .12, 1.1, .05),
 ("5a", "seth", "05-seth", W("బంగారం,|.32|1.12;నా|1.44|1.6;పైసలు|1.68|2.56;ఎప్పుడిస్తవ్|2.64|3.18;నాన్నా?|3.2|3.92"), .22, .16, 1.12, .05),
 ("5b", "suri", "04-07-suri", W("వీడు|2.72|3.04;డేంజర్.|3.28|3.88"), .1, .14, 1.15, .05),
 ("6a", "bride", "06-bride", W("ఒక్కసారి|.16|.96;తిట్టు.|1|1.92"), .3, .16, 1.0, .05),
 ("6b", "groom", "06-groom", W("మే…|.56|.92;మే…|1.12|1.48;మేడం.|1.68|2.48"), .1, .16, 1.08, .2),
 ("6c", "suri", "04-07-suri", W("పెళ్లి|4.697|4.96;క్యాన్సిల్.|5.12|6.04"), .05, .14, 1.15, .05),
 ("7a", "suri", "04-07-suri", W("నా|6.72|6.8;పేరు|6.88|7.2;సూరి.|7.36|8;మా|8.08|8.16;నాన్న|8.24|8.72;నన్ను|8.8|9.12;ఒక్కసారి|9.2|9.76;కూడా|9.84|10;తిట్టలే.|10.04|10.8"), .4, .16, 1.1, .05),
 ("7b", "nanna", "07-nanna", W("రండి|.24|.453;బాబు|.48|.64;గారు,|.68|1.28;అన్నం|1.36|1.52;తినండి.|1.6|2.24"), .12, .16, 1.0, .05),
 ("7c", "suri", "04-07-suri", W("ఊరంతా|11.2|11.76;నన్ను|11.8|12.08;జూసి|12.12|12.48;జాలి|12.56|12.8;పడ్తది.|12.88|13.68"), .1, .16, 1.15, .05),
 ("8a", "suri", "08-11-suri", W("ఇగ|.16|.4;చాలనుకున్న.|.453|1.6;సిటీల|1.92|2.32;జాబ్|2.36|2.56;జూసుకున్న.|2.6|3.4;బ్యాగ్|3.68|3.92;సర్దిన.|3.947|4.68"), .35, .18, 1.15, .05),
 ("8b", "suri", "08-11-suri", W("ఆ|5.04|5.12;రాత్రి,|5.2|5.92;పాత|6.16|6.48;బావి|6.56|6.8;కాడ|6.84|7.04;అరుపులు.|7.067|7.96"), .22, .2, 1.15, .05),
 ("9a", "nanna", "09-nanna", W("సన్నాసి!|.24|1.04;వెధవా!|1.28|2;దరిద్రుడా!|2.24|2.92"), .2, .24, 1.0, .05),
 ("9b", "nanna", "09-nanna", W("తిన్నవా|4.234|4.614;రా?|4.641|5.201"), .6, .2, 1.0, .05),
 ("10", "suri", "08-11-suri", W("బావి|8.481|8.881;గోడ|8.961|9.281;నిండా|9.361|9.814;గీతలు.|9.841|10.641;రోజుకొకటి.|10.961|11.961;ఇరవై|12.241|12.561;ఏండ్లయి.|12.641|13.441"), .5, .24, 1.15, .05),
 ("11a", "suri", "08-11-suri", W("నాన్నా,|13.841|14.521;నన్నెందుకు|14.801|15.281;తిట్టలే?|15.361|16.081"), .55, .26, 1.1, .05),
 ("11b", "nanna", "11-13-nanna", W("తిడితే|.144|.56;నీకు|.96|1.12;తెలిసిపోతది.|1.16|2.12;తెలిస్తే,|2.8|3.64;నువ్వు|3.84|3.98;నన్ను|4|4.16;వదిలి|4.2|4.48;పోవు|4.507|4.72;బాబు|4.76|4.96;గారు.|5|5.38"), .4, .4, 1.06, .05),
 ("12", "suri", "12-15-suri", W("పొద్దున|.08|.56;బస్సు|.72|1.013;కదిలింది.|1.04|1.92;నాన్న|2.08|2.56;ఆగలేకపోయిండు.|2.64|3.68"), .75, .16, 1.15, .05),
 ("13", "nanna", "11-13-nanna", W("ఒరేయ్|6.8|7.12;దొంగ|7.2|7.44;నా|7.52|7.68;కొడకా!|7.72|8.48;పోయినంక|9.28|9.76;ఫోన్|9.787|10;చెయ్|10.08|10.213;రా!|10.24|10.88"), .1, .55, 1.0, .5),
 ("14a", "conductor", "14-conductor", W("నీ|.4|.64;కొడుకే|.68|1.04;కదా?|1.12|1.4;అంటే|2.4|3.2;దొంగ|3.24|3.52;నువ్వేనా?|3.54|4.4"), .25, .42, 1.08, .05),
 ("14b", "suri", "12-15-suri", W("ఊరంతా|5.12|5.76;చప్పట్లు.|5.84|6.8;నేను|7.12|7.36;మాత్రం|7.44|7.76;ఏడుస్తున్న.|7.84|8.64"), .55, .2, 1.15, .05),
 ("15a", "suri", "12-15-suri", W("అమ్మమ్మకు|10.08|10.8;జర|10.96|11.2;ఎక్కువ|11.44|12;ప్రేమ.|12.08|12.8"), .3, .14, 1.15, .05),
 ("15b", "suri", "12-15-suri", W("నిన్ను|12.947|13.36;ఎక్కువ|13.52|13.84;తిట్టేది|13.88|14.192;ఎవరు?|14.208|14.64"), 1.15, .14, 1.1, .05)]
TAIL = 1.35
# lips: only the vowels matter, plus closed lips on p b m
V = dict(zip("ా ి ీ ు ూ ృ ె ే ై ొ ో ౌ".split(), "a i i u u u e e ai o o au".split())); IV = dict(zip("అ ఆ ఇ ఈ ఉ ఊ ఎ ఏ ఐ ఒ ఓ ఔ".split(), "a a i i u u e e ai o o au".split()))
C = dict(zip("క ఖ గ ఘ ఙ చ ఛ జ ఝ ఞ ట ఠ డ ఢ ణ త థ ద ధ న ప ఫ బ భ మ య ర ఱ ల ళ వ శ ష స హ".split(), "k k g g n ch ch j j n t t d d n t t d d n p f b b m y r r l l v s s s h".split()))
def latin(w):
    o = ""; pend = False
    for c in w:
        if c in C: o += ("a" if pend else "") + C[c]; pend = True
        elif c in V: o += V[c]; pend = False
        elif c == "్": pend = False
        elif c in IV: o += ("a" if pend else "") + IV[c]; pend = False
        elif c == "ం": o += ("a" if pend else "") + "m"; pend = False
    return o + ("a" if pend else "") or "m"
def load(p): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
def tempo(x, k):
    if k == 1: return x
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-i", "-", "-af", "atempo=%g" % k, "-f", "f32le", "-"], input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout, np.float32).astype(np.float64)
LV = {"ammamma": 1.0, "nanna": 1.0, "aunty": .85, "friend1": .92, "friend2": .92, "groom": .9}
def main():
    raw = {}; t = 0.0; words = []; lines = []; parts = []
    for lid, who, f, ws, gap, cap, k, lead in LINES:
        x = raw.setdefault(f, load(os.path.join(H, "voice", f + ".mp3"))); a0 = max(0, ws[0][1] - lead); segs = []; out = []; pos = 0.0; s0 = a0
        for i, (w, a, b) in enumerate(ws):
            out.append([w, pos + a - s0, pos + b - s0])
            if i + 1 < len(ws) and ws[i + 1][1] - b > cap: q = ws[i + 1][1]; segs.append((s0, b + cap * .6)); pos += b + cap * .6 - s0; s0 = q - cap * .4
        end = ws[-1][2] + .1; nx = [y[1] for l in LINES if l[2] == f for y in l[3] if y[1] >= ws[-1][2]]
        if nx: end = min(end, min(nx) - .03)
        segs.append((s0, end)); y = []
        for a, b in segs: q = x[int(a * SR):int(b * SR)].copy(); n = min(len(q) // 2, int(.006 * SR)); q[:n] *= np.linspace(0, 1, n); q[-n:] *= np.linspace(1, 0, n); y.append(q)
        y = tempo(np.concatenate(y), k); i0 = int(out[0][1] / k * SR); v = y[i0:]; e = np.abs(v); lv = np.sqrt(np.mean(v[e > .12 * e.max()] ** 2)); y = y * (.16 * LV.get(who, 1) / lv)
        first = out[0][1] / k; st = t + gap - (0 if gap < 0 else 0); at = st if gap < 0 else st - min(first, .06); wt = [(w, at + a / k, at + b / k) for w, a, b in out]
        parts.append((lid, at, y)); lines.append({"id": lid, "who": who, "s": round(wt[0][1], 3), "e": round(wt[-1][2], 3), "a": round(at, 3)}); t = wt[-1][2]
        words += [{"w": w, "s": round(a, 3), "e": round(b, 3), "who": who, "line": lid, "lat": latin(w)} for w, a, b in wt]
    T = round((t + TAIL) * 30) / 30; N = int(T * SR); dry = np.zeros(N + SR * 3); wet = np.zeros((N + SR * 3, 2)); rs = np.random.default_rng(4); n = int(1.3 * SR); tt = np.arange(n) / SR
    ir = rs.standard_normal((n, 2)) * np.exp(-tt / .28)[:, None]; ir = sosfiltfilt(butter(2, [250, 2600], "band", fs=SR, output="sos"), ir, axis=0); ir /= np.sqrt((ir ** 2).sum(0)); 
    for lid, at, y in parts:
        i = int(at * SR); dry[i:i + len(y)] += y
        if lid[0] == "9":
            for c in (0, 1):
                r = fftconvolve(y, ir[:, c])[:n + len(y)] * .34; wet[i:i + len(r), c] += r[:len(wet) - i]
                for j, g in ((.17, .3), (.36, .17), (.58, .09)): q = int((at + j + .013 * c) * SR); wet[q:q + len(y), c] += y * g
    v = (dry[:, None] + wet)[:N]; pk = np.abs(v).max(); v *= min(1, .89 / pk); sf.write(os.path.join(H, "voice", "vo.wav"), v.astype(np.float32), SR, subtype="PCM_16")
    json.dump(words, open(os.path.join(H, "words.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0); json.dump({"T": T, "lines": lines}, open(os.path.join(H, "lines.json"), "w", encoding="utf-8"), indent=0)
    for l in lines: print(l["id"], l["who"], l["s"], l["e"])
    print("film", T, "s, peak", round(pk, 2))
if __name__ == "__main__": main()
