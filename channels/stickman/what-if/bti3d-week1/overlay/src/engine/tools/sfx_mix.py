#!/usr/bin/env python3
"""IFVERSE: mix a cue list of procedural SFX (engine/tools/audio/sfx.py, our approved library) into one 48 kHz stereo WAV.
usage: sfx_mix.py <cues.json> <duration s> <out.wav>     cues: [{"at": 2.66, "name": "swish", "gain": -12, "dur"?: .., "seed"?: ..}, ...]"""
import sys, os, json
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'audio'))
from sfx import make
from dsp import write_wav
cues, dur, out = json.load(open(sys.argv[1])), float(sys.argv[2]), sys.argv[3]
SR = 48000; mix = np.zeros((int(dur * SR) + SR, 2), np.float32)
for c in cues:
    a = make(c['name'], dur=c.get('dur'), seed=c.get('seed')); a = a * (10 ** (c.get('gain', -12) / 20)); i = int(c['at'] * SR)
    n = min(len(a), len(mix) - i)
    if n > 0: mix[i:i + n] += a[:n]
mix = mix[:int(dur * SR)]; pk = np.abs(mix).max()
if pk > 0.97: mix *= 0.97 / pk
write_wav(out, mix); print('sfx', out, len(cues), 'cues', f'{dur:.2f}s')
