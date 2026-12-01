import sys, json; sys.path.insert(0, '/home/claude/storykit/specs')
from mk import P, S, C, spec
# Busline, outside the CORNER DELI (door x 3.9): Dad is the shopkeeper at his door, Pops walks in from the east along the far sidewalk
script = """
[hook] For forty years, the same old man has bought the same newspaper from the same corner shop, every single morning.

[setup] Rain, snow, holidays. Seven o'clock, one paper, one coin, one nod. In forty years, they've never had a real conversation.

[mid] Then one morning, the shopkeeper says, "They're shutting the paper down. Friday is the last one."

[turn] The old man nods, pays, and walks away without a word.

[payoff] But on Monday, he comes anyway, and just stands there, with nothing to buy. So the shopkeeper hands him a coffee instead. "Same time tomorrow?" And for the first time in forty years, they talk.
"""
OWN = lambda seq, **k: P('dad', 3.1, 1.9, seq, gaze=k.pop('gaze', 'pops'), **k)
POPS = lambda seq, **k: P('pops', 4.6, 2.3, seq, gaze=k.pop('gaze', 'dad'), **k)
NANA = P('nana', -1.0, 2.1, [(0, 'idle', 'neutral')], sit=True, gaze=[8, 1.2, 6])
shots = [
  S('hook', [OWN([(0, 'idle', 'neutral'), ('newspaper', 'present', 'neutral')]), NANA,
             P('pops', 0, 0, [(0, 'walk', 'neutral'), ('shop', 'idle', 'neutral'), ('newspaper', 'present', 'neutral')], gaze='dad', path=[(0, 9.0, 2.2), ('same#2', 4.6, 2.3)])], place='deli'),
  S('setup', [OWN([(0, 'idle', 'neutral'), ('paper', 'present', 'neutral'), ('nod', 'idle', 'neutral')]), POPS([(0, 'idle', 'neutral'), ('coin', 'present', 'neutral'), ('nod', 'idle', 'neutral'), ('conversation', 'idle', 'sad')]), NANA], place='deli'),
  S('mid', [OWN([(0, 'idle', 'sad'), ('says', 'talk', 'sad'), ('last', 'shrug', 'sad')]), POPS([(0, 'idle', 'neutral'), ('shutting', 'idle', 'shock'), ('last', 'idle', 'sad')]), NANA], place='deli'),
  S('turn', [OWN([(0, 'idle', 'sad')], gaze=[8, 1.2, 2.2]), NANA,
             P('pops', 0, 0, [(0, 'present', 'sad'), ('walks', 'walk', 'sad')], gaze='dad', path=[(0, 4.6, 2.3), ('walks', 4.6, 2.3), ('word+1.2', 9.5, 2.2)])], place='deli'),
  S('payoff', [OWN([(0, 'idle', 'surprised'), ('hands', 'present', 'happy'), ('tomorrow', 'idle', 'happy'), ('talk', 'talk', 'happy')]),
               POPS([(0, 'slump', 'sad'), ('hands', 'idle', 'surprised'), ('tomorrow', 'idle', 'happy'), ('talk', 'talk', 'happy')]), NANA], place='monday'),
]
cams = [
  C('hook', 'dad', 'FS', -30, 6, 58, push=1.05), C('hook', ['pops', 'dad'], 'FS', 0, 8, 60, at='same#2'),
  C('setup', ['pops', 'dad'], 'MS', 15, 6, 56), C('setup', 'pops', 'MCU', 0, 4, 50, at='never'),
  C('mid', 'dad', 'MCU', -10, 5, 46), C('mid', 'pops', 'MCU', 0, 4, 50, at='last'),
  C('turn', 'dad', 'MS', 10, 5, 52),
  C('payoff', 'pops', 'MCU', 0, 4, 50), C('payoff', 'dad', 'MCU', -10, 5, 46, at='hands'), C('payoff', ['dad', 'pops'], 'MS', 30, 6, 56, at='first', dur=2.0),
]
d = spec('w1_paper', 'What If He Bought the Same Paper for 40 Years?', 'Parables', script, shots, cams, 'calm/Floating Lanterns - The Mini Vandals.mp3',
         emph=['forty', 'every', 'nod', 'never', 'last', 'Monday', 'nothing', 'coffee', 'talk'])
d['world'] = 'town2'; json.dump(d, open('/home/claude/storykit/specs/w1_paper.json', 'w'), indent=1)
