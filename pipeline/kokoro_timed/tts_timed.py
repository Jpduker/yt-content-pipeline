# Kokoro voice with real word timestamps: the model's own phoneme durations (duration output exposed in
# kokoro-v1.0-timed.onnx, see make_timed_model.py), grouped into words at the phoneme spaces.
#   python tts_timed.py lines.json out_dir [--model kokoro-v1.0-timed.onnx] [--voices voices-v1.0.bin]
import json, sys, re, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
a = sys.argv[1:]; L = json.load(open(a[0])); out = a[1]
model = a[a.index('--model') + 1] if '--model' in a else 'kokoro-v1.0-timed.onnx'
voices = a[a.index('--voices') + 1] if '--voices' in a else 'voices-v1.0.bin'
import os; os.makedirs(out, exist_ok=True)
k = Kokoro(model, voices); assert k.has_timings, 'model has no duration output'
dur, words = {}, {}
for l in L:
    say = l.get('say', l['text'])
    audio, sr, sp = k.create_timed(say, l.get('voice', 'af_heart'), speed=l.get('speed', 1.0), lang=l.get('lang', 'en-us'))
    # trim leading/trailing silence but keep the clock consistent
    lead = 0.0
    sf.write(f"{out}/{l['id']}.wav", audio, sr); dur[l['id']] = round(len(audio) / sr, 3)
    groups, cur = [], []
    for t in sp:
        if t.phoneme == ' ':
            if cur: groups.append(cur); cur = []
        elif t.phoneme in ',.!?;:—…"“”':
            continue
        else: cur.append(t)
    if cur: groups.append(cur)
    toks = l['text'].split()
    if len(groups) != len(toks):   # a word can phonemize into several groups (MausBot, ChatGPT): count them per word
        cnt = [max(1, len(k.tokenizer.phonemize(re.sub(r"[^\w'’-]", '', w) or w, l.get('lang', 'en-us')).split())) for w in toks]
        if sum(cnt) != len(groups):   # align the words' own phonemes to the spoken phonemes (difflib) and cut there
            import difflib
            flat = [t for g in groups for t in g]; spoken = ''.join(t.phoneme for t in flat)
            wp = [re.sub(r"[\sˈˌ,.!?;:]", '', k.tokenizer.phonemize(re.sub(r"[^\w'’-]", '', w) or w, l.get('lang', 'en-us'))) for w in toks]
            sp_clean = [i for i, t in enumerate(flat) if t.phoneme not in 'ˈˌ']; sc = ''.join(flat[i].phoneme for i in sp_clean)
            sm = difflib.SequenceMatcher(None, ''.join(wp), sc, autojunk=False); mp = {}
            for blk in sm.get_matching_blocks():
                for j in range(blk.size): mp[blk.a + j] = blk.b + j
            starts = np.cumsum([0] + [len(x) for x in wp])[:-1]
            def near(c):
                for d in range(0, 40):
                    for cc in (c + d, c - d):
                        if cc in mp: return mp[cc]
                return 0
            cuts = [sp_clean[min(near(c), len(sp_clean) - 1)] for c in starts] + [len(flat)]
            cuts[0] = 0
            words[l['id']] = [{'w': w, 't0': round(flat[cuts[i]].start, 3), 't1': round(flat[max(cuts[i], cuts[i + 1] - 1)].end, 3)} for i, w in enumerate(toks)]
            print(l['id'], dur[l['id']], 'aligned', ' '.join(f"{x['w']}@{x['t0']}" for x in words[l['id']][:6])); continue
        edges = np.concatenate([[0], np.cumsum(cnt)])
        groups = [sum(groups[edges[i]:max(edges[i] + 1, edges[i + 1])], []) for i in range(len(toks))]
    words[l['id']] = [{'w': w, 't0': round(g[0].start, 3), 't1': round(g[-1].end, 3)} for w, g in zip(toks, groups)]
    print(l['id'], dur[l['id']], ' '.join(f"{x['w']}@{x['t0']}" for x in words[l['id']][:5]))
json.dump(dur, open(f'{out}/dur.json', 'w'), indent=1); json.dump(words, open(f'{out}/words.json', 'w'), indent=0)
