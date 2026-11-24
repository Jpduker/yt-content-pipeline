"""TEST 3 (2026-11-24): S21 t2 = the approved S21 t1 picture (camera library) with Vivek's three fixes, so the change is easy to judge:
  · name cards sit by each character's head (ui.js nameTag) · plates centred (ui.js CX) · real music + real ambience (no whistle beeps)
Music: "Kayak" (The Grey Room / Density & Time, YouTube Audio Library licence, no attribution), F# minor. Its one big lift (track 94.57 s,
on a beat, +5 dB, found by tools/listen_parts.py) lands on the cut to the north rocks (29.79 s), where the story turns to Gus's mother.
Ambience: real "Water Lapping Wind" in the harbour, "Waves Crashing on Rock Beach" at the wreck (library/sfx/yt-audio-library).
Usage: s21t2.py <test_root>   (reuses t1's voices: same words, so no new TTS)"""
import sys, os, json, shutil
R = sys.argv[1]; A = os.path.join(R, '2026-11-26-s21-boat-nobody-t1'); B = os.path.join(R, '2026-11-26-s21-boat-nobody-t2')
os.makedirs(os.path.join(B, 'voices'), exist_ok=True)
for f in ('lines.json', 'index.html'): shutil.copy(os.path.join(A, f), B)
for f in os.listdir(os.path.join(A, 'voices')): shutil.copy(os.path.join(A, 'voices', f), os.path.join(B, 'voices', f))
S = json.load(open(os.path.join(A, 'short.json')))
ROCKS_CUT = 29.79   # = timeline 'rocks'.a (checked after timeline.py: must stay within 0.05 s)
S['music'] = { 'mood': 'mystery', 'track': 'yt-audio-library/sad/Kayak - The Grey Room _ Density & Time.mp3', 'hit': [ROCKS_CUT, 94.57], 'fadeIn': .8,
               'credit': 'Kayak · The Grey Room / Density & Time · YouTube Audio Library' }
for sh in S['shots']:
    if sh['id'] not in ('rocks', 'sea'): sh['amb'] = 'harbour'
S['version'] = 't2'
json.dump(S, open(os.path.join(B, 'short.json'), 'w'), indent=1, ensure_ascii=False); print(B)
