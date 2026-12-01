import sys, json; sys.path.insert(0, '/home/claude/storykit/specs')
from mk import P, S, C, spec
# Busline, outside the LAUNDRY (door x -15.1): the owner (woman1) at her door; Pops walks in from the east; nana passes by in the setup
script = """
[hook] For thirty years, the laundromat on our street has kept every lost sock, pinned to a wall by the door.

[setup] Thousands of them. Odd colours, tiny baby socks, one with a hole shaped like a heart. People laugh at that wall. Nobody ever comes back for one.

[mid] Then one rainy morning, an old man stops at the door, holding a single striped sock. "My wife knitted these. I lost the other one in nineteen ninety-eight."

[turn] The owner doesn't even need to look. She reaches up to the very top of the wall.

[payoff] "I kept this one highest," she says, "because I knew somebody would miss it."
"""
OWN = lambda seq, **k: P('woman1', -20.4, 1.9, seq, gaze=k.pop('gaze', 'pops'), **k)
POPS = lambda seq, **k: P('pops', -18.9, 2.3, seq, gaze=k.pop('gaze', 'woman1'), **k)
shots = [
  S('hook', [OWN([(0, 'idle', 'happy'), ('lost', 'present', 'smug')], gaze='cam')], place='laundry'),
  S('setup', [OWN([(0, 'idle', 'happy'), ('heart', 'present', 'happy'), ('nobody', 'shrug', 'sad')], gaze='cam'),
              P('teen1', 0, 0, [(0, 'walk', 'grin'), ('laugh', 'point', 'grin'), ('nobody', 'walk', 'smug')], gaze='woman1', path=[(0, -24.0, 2.7), ('laugh', -21.8, 2.7), ('laugh+1.2', -21.8, 2.7), ('nobody+1.5', -13.5, 2.7)])], place='laundry'),
  S('mid', [OWN([(0, 'idle', 'neutral'), ('wife', 'idle', 'surprised')]),
            P('pops', 0, 0, [(0, 'walk', 'neutral'), ('sock', 'present', 'neutral'), ('wife', 'talk', 'sad'), ('lost', 'idle', 'sad')], gaze='woman1', path=[(0, -13.4, 2.3), ('door', -18.9, 2.3)])], place='laundry'),
  S('turn', [OWN([(0, 'idle', 'happy'), ('reaches', 'point', 'happy')], gaze=[-21.0, 2.4, 0.2]), POPS([(0, 'idle', 'sad'), ('reaches', 'idle', 'surprised')], gaze=[-21.0, 2.0, 0.2])], place='laundry'),
  S('payoff', [OWN([(0, 'present', 'happy'), ('says', 'talk', 'happy'), ('miss', 'idle', 'happy')]), POPS([(0, 'idle', 'surprised'), ('highest', 'idle', 'happy'), ('miss', 'idle', 'happy')])], place='laundry'),
]
cams = [
  C('hook', 'woman1', 'WS', 0, -6, 66, push=1.04), C('hook', 'woman1', 'MS', 10, 5, 52, at='wall'),
  C('setup', 'woman1', 'MS', 0, 6, 52), C('setup', 'teen1', 'MS', 0, 6, 52, at='laugh', dur=0.9), C('setup', 'woman1', 'MCU', 0, 5, 46, at='nobody', dur=1.0),
  C('mid', 'woman1', 'MS', 15, 6, 54), C('mid', ['pops', 'woman1'], 'FS', 0, 8, 60, at='door'), C('mid', 'pops', 'MCU', 0, 4, 50, at='wife'),
  C('turn', 'woman1', 'MS', 0, 8, 54), C('turn', 'pops', 'MCU', 0, 4, 50, at='top'),
  C('payoff', 'woman1', 'MCU', -10, 5, 46), C('payoff', ['woman1', 'pops'], 'MS', 30, 6, 56, at='because', dur=2.0),
]
d = spec('w1_socks', 'What If a Laundromat Kept Every Lost Sock?', 'Parables', script, shots, cams, 'calm/Floating Lanterns - The Mini Vandals.mp3',
         emph=['every', 'thousands', 'heart', 'nobody', 'striped', 'wife', 'top', 'highest', 'miss'])
d['world'] = 'town2'; json.dump(d, open('/home/claude/storykit/specs/w1_socks.json', 'w'), indent=1)
