"""Runs in the voice model's own Python: jobs.json [{text, voice, speed}] -> out.npz (a0, a1, ...) + out.json (words)"""
import sys, json, numpy as np
sys.path.insert(0, sys.argv[3]); import tts
J = json.load(open(sys.argv[1], encoding="utf-8")); T = tts.TTS(); A = {}; W = []
bad = sorted({j["voice"] for j in J} - set(T.voices.files))
if bad: json.dump(dict(bad=bad, voices=sorted(T.voices.files)), open(sys.argv[2] + ".json", "w")); sys.exit(0)
for i, j in enumerate(J): a, w = T.say(j["text"], j["voice"], j["speed"]); A["a%d" % i] = np.asarray(a, np.float32); W.append([dict(w=x["w"], s=float(x["s"]), e=float(x["e"])) for x in w])
np.savez(sys.argv[2] + ".npz", **A); json.dump(dict(words=W, sr=tts.SR), open(sys.argv[2] + ".json", "w"))
