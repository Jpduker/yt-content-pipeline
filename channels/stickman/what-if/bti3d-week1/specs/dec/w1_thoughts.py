import sys, json; sys.path.insert(0, '/home/claude/storykit/specs')
from mk import P, S, C, spec
X = lambda x: round(300 + x, 2)   # cafe sits at x + 300 in town2
# lunch at table (2.6,-0.9) with a friend -> cut: alone at the corner table (4.6,-2.8) -> cut: sitting with the old woman at (4.4, 0.9)
script = """
[hook] One morning, you wake up able to hear exactly what everyone around you is thinking.

[setup] By lunch, you wish you couldn't. The waiter thinks you're cheap. Your friend thinks your jokes are tired. The man behind you thinks your hoodie is ugly.

[mid] So you move to the corner table, alone, and try very hard not to listen.

[turn] Then an old woman by the window catches your eye, and you hear her think: "He looks just like my grandson. I hope he's eating properly."

[payoff] So you sit down with her, and she talks about her grandson all afternoon. Turns out, the loudest thoughts aren't the ones that matter.
"""
def regulars(mood='neutral'):
    return [P('pops', X(-0.06), 0.14, [(0, 'idle', mood)], sit=True, gaze='nana'), P('teen2', X(-1.4), 2.02, [(0, 'idle', mood)], sit=True, gaze=[X(-1.4), 1.2, 4.0])]
NANA = lambda seq, x=3.74, **k: P('nana', X(x), 1.24, seq, sit=True, gaze=k.pop('gaze', 'you'), **k)
shots = [
  S('hook', [P('you', X(1.94), -0.6, [(0, 'idle', 'surprised'), ('thinking', 'idle', 'shock')], sit=True, gaze='cam'), P('teen1', X(3.26), -0.6, [(0, 'talk', 'happy')], sit=True, gaze='you'),
             P('man1', X(1.26), 0.14, [(0, 'idle', 'neutral')], sit=True, gaze=[X(0.6), 1.0, -0.2]), NANA([(0, 'idle', 'neutral')], gaze=[X(4.4), 1.2, 4.0]), P('mira', X(2.6), 0.55, [(0, 'present', 'happy')], gaze='you')] + regulars(), place='lunch'),
  S('setup', [P('you', X(1.94), -0.6, [(0, 'idle', 'neutral'), ('cheap', 'idle', 'shock'), ('tired', 'idle', 'sad'), ('ugly', 'slump', 'sad')], sit=True, gaze='teen1'),
              P('teen1', X(3.26), -0.6, [(0, 'idle', 'happy'), ('friend', 'talk', 'grin')], sit=True, gaze='you'),
              P('mira', X(2.6), 0.55, [(0, 'present', 'happy'), ('cheap', 'idle', 'smug')], gaze='you'),
              P('man1', X(1.26), 0.14, [(0, 'idle', 'neutral'), ('hoodie', 'idle', 'smug')], sit=True, gaze='you'), NANA([(0, 'idle', 'neutral')], gaze=[X(4.4), 1.2, 4.0])] + regulars(), place='lunch'),
  S('mid', [P('you', X(5.26), -2.46, [(0, 'slump', 'sad')], sit=True, gaze=[X(5.0), 0.8, -1.5]), NANA([(0, 'idle', 'neutral')], gaze=[X(4.4), 1.2, 4.0]),
            P('man1', X(1.26), 0.14, [(0, 'idle', 'neutral')], sit=True, gaze=[X(0.6), 1.0, -0.2])] + regulars(), place='corner'),
  S('turn', [P('you', X(5.26), -2.46, [(0, 'slump', 'sad'), ('eye', 'idle', 'surprised'), ('properly', 'idle', 'happy')], sit=True, gaze='nana'),
             NANA([(0, 'idle', 'neutral'), ('eye', 'idle', 'happy')]), P('man1', X(1.26), 0.14, [(0, 'idle', 'neutral')], sit=True, gaze=[X(0.6), 1.0, -0.2])] + regulars(), place='corner'),
  S('payoff', [P('you', X(5.06), 1.24, [(0, 'idle', 'happy'), ('afternoon', 'idle', 'happy')], sit=True, gaze='nana'), NANA([(0, 'talk', 'happy'), ('turns', 'idle', 'happy')]),
               P('man1', X(1.26), 0.14, [(0, 'idle', 'neutral')], sit=True, gaze=[X(0.6), 1.0, -0.2])] + regulars('happy'), place='later'),
]
cams = [
  C('hook', 'you', 'MCU', -85, 9, 54, push=1.04), C('hook', ['you', 'teen1'], 'MS', -120, 12, 64, at='thinking'),
  C('setup', 'mira', 'MS', 0, 8, 54, at='waiter'), C('setup', ['you', 'teen1'], 'MS', -120, 12, 64, at='friend', dur=0.9), C('setup', 'man1', 'MS', 0, 18, 58, at='man', dur=0.9), C('setup', 'you', 'MCU', -85, 9, 54, at='ugly', dur=0.9),
  C('mid', 'you', 'FS', 0, 12, 60, push=1.05),
  C('turn', 'nana', 'MCU', 0, 6, 48), C('turn', 'you', 'MCU', 0, 6, 48, at='grandson'), C('turn', 'nana', 'MCU', 0, 6, 48, at='hope', dur=1.0),
  C('payoff', ['you', 'nana'], 'MS', -75, 8, 58), C('payoff', 'nana', 'MCU', -45, 5, 46, at='turns'), C('payoff', ['you', 'nana'], 'MS', -120, 14, 64, at='matter', dur=1.5),
]
d = spec('w1_thoughts', 'What If You Could Hear What Everyone Thinks?', 'Parables', script, shots, cams, 'calm/Floating Lanterns - The Mini Vandals.mp3',
         emph=['thinking', 'cheap', 'tired', 'ugly', 'alone', 'grandson', 'properly', 'matter'])
d['world'] = 'town2'; json.dump(d, open('/home/claude/storykit/specs/w1_thoughts.json', 'w'), indent=1)
