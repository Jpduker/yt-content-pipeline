import sys, json; sys.path.insert(0, '/home/claude/storykit/specs')
from mk import P, S, C, spec
# Busline: BAKERY front x -32..-23 (door x -24.1), LAUNDRY next door x -23..-14 (door x -15.1); far sidewalk z 0.3..4.3, trees x -26/-12 z 3.4, lamp x -18 z 4.05
script = """
[hook] Every Monday, the baker on our street gives away every single loaf in his shop, for free.

[setup] A loaf costs four dollars, he bakes two hundred a day, so every Monday he throws away eight hundred dollars.

[mock] The laundry guy next door leans in his doorway and laughs, "You're not a baker, you're a charity!" [calm] The baker just hands him a warm loaf. "See you Tuesday."

[w1] Week one, a few neighbours come. [w2] Week two, the line reaches the bus stop. [w3] Week three, people bring their friends, and their friends bring their kids.

[yousee] You see, once you've tasted bread that good for free, the bread from the supermarket tastes like cardboard, so on Tuesday, everybody comes back, and pays.

[payoff] Now he bakes six hundred loaves a day and sells out by noon, and the laundry guy next door gives away free socks, every Monday.
"""
def line(names, x0, dx=0.78, z=2.5, acts=None):
    return [P(n, round(x0 + i * dx, 2), z, [(0, (acts or {}).get(n, 'idle'), 'happy')]) for i, n in enumerate(names)]
BAKER = lambda seq, **k: P('pops', -24.4, 1.75, seq, **k)
LAUND = lambda seq, **k: P('man1', -14.5, 1.6, seq, **k)
LAUND2 = lambda seq, **k: P('man1', -22.9, 2.2, seq, **k)   # beside the baker
shots = [
  S('hook', [BAKER([(0, 'present', 'happy'), ('free', 'present', 'grin')], gaze='cam'), P('nana', -25.6, 2.5, [(0, 'idle', 'happy')], gaze='pops'), P('kid1', -25.0, 3.0, [(0, 'bounce', 'happy')], gaze='pops'),
             LAUND([(0, 'idle', 'neutral')])], place='bakery'),
  S('setup', [BAKER([(0, 'think', 'neutral'), ('throws', 'shrug', 'smug')], gaze='cam'), P('nana', -25.6, 2.5, [(0, 'idle', 'happy')]), P('kid1', -25.0, 3.0, [(0, 'idle', 'happy')]),
              LAUND([(0, 'cross', 'smug')], gaze='pops')], place='bakery'),
  S('mock', [BAKER([(0, 'idle', 'neutral')], gaze='man1'), P('nana', -25.6, 2.5, [(0, 'idle', 'neutral')]), P('kid1', -25.0, 3.0, [(0, 'idle', 'neutral')]),
             P('man1', 0, 0, [(0, 'walk', 'smug'), ('leans-0.2', 'cross', 'smug'), ('laughs', 'point', 'grin')], gaze='pops', path=[(0, -14.5, 1.6), ('leans-0.2', -22.9, 2.2)])], place='bakery'),
  S('calm', [BAKER([(0, 'present', 'happy')], gaze='man1'), P('nana', -25.6, 2.5, [(0, 'idle', 'happy')]), P('kid1', -25.0, 3.0, [(0, 'idle', 'happy')]),
             LAUND2([(0, 'idle', 'surprised'), ('Tuesday', 'shrug', 'tired')], gaze='pops')], place='bakery'),
  S('w1', [BAKER([(0, 'present', 'happy')])] + line(['woman1', 'mum', 'kid1'], -23.4) + [LAUND([(0, 'cross', 'smug')])], place='week1'),
  S('w2', [BAKER([(0, 'present', 'happy')])] + line(['woman1', 'mum', 'kid1', 'nana', 'dad', 'teen1', 'theo', 'you', 'mira'], -23.4, dx=0.78) + [LAUND([(0, 'idle', 'surprised')], gaze='cam')], place='week2'),
  S('w3', [BAKER([(0, 'bounce', 'grin')])] + line(['woman1', 'mum', 'kid1', 'nana', 'dad', 'teen1', 'theo', 'you', 'mira', 'jax', 'teen2', 'kid1'][:11], -23.4, dx=0.78) + [LAUND([(0, 'slump', 'worried')])], place='week3'),
  S('yousee', [BAKER([(0, 'present', 'happy'), ('Tuesday', 'point', 'smug')], gaze='cam'), P('you', -23.2, 2.4, [(0, 'idle', 'happy'), ('pays', 'present', 'happy')], gaze='pops'), P('mira', -22.3, 2.6, [(0, 'idle', 'happy')], gaze='pops'),
               LAUND([(0, 'idle', 'worried')], gaze='pops')], place='tuesday'),
  S('payoff', [BAKER([(0, 'proud', 'proud')], gaze='cam'), P('you', -23.2, 2.4, [(0, 'idle', 'happy')]), P('mira', -22.3, 2.6, [(0, 'idle', 'happy')]),
               LAUND([(0, 'idle', 'neutral'), ('socks', 'present', 'grin')], gaze='cam'), P('kid1', -16.8, 2.6, [(0, 'bounce', 'happy')], gaze='man1')], place='tuesday'),
]
cams = [
  C('hook', ['pops', 'nana', 'kid1'], 'FS', 0, 6, 60, push=1.05), C('hook', 'pops', 'MS', -30, 4, 52, at='free'),
  C('setup', 'pops', 'MCU', -20, 3, 46), C('setup', ['pops', 'man1'], 'FS', 30, 8, 60, at='throws', dur=1.3),
  C('mock', 'man1', 'FS', 60, 6, 58), C('mock', 'man1', 'CU', 20, 4, 44, at='laughs'),
  C('calm', ['pops', 'man1'], 'MS', 10, 6, 56), C('calm', 'pops', 'MCU', -25, 3, 46, at='Tuesday'),
  C('w1', ['pops', 'woman1', 'mum'], 'FS', 0, 10, 60, push=1.05),
  C('w2', ['woman1', 'nana', 'teen1'], 'FS', 0, 12, 64, push=1.05), C('w2', 'man1', 'MS', 20, 6, 52, at='stop'),
  C('w3', ['woman1', 'mum', 'kid1'], 'FS', 0, 14, 64, push=1.05), C('w3', 'man1', 'MS', 20, 16, 54, at='kids', dur=1.2),
  C('yousee', 'pops', 'MS', 0, 6, 52), C('yousee', ['you', 'pops'], 'MS', 15, 6, 54, at='Tuesday', move='dolly'),
  C('payoff', 'pops', 'MS', -30, 4, 52), C('payoff', 'man1', 'MS', 40, 4, 52, at='laundry', dur=1.2),
]
d = spec('w1_bakery_monday', 'What If a Bakery Gave Bread Away Every Monday?', 'Parables', script, shots, cams, 'calm/Ghibli Station - The Mini Vandals.mp3',
         emph=['free', 'eight', 'charity', 'Tuesday', 'cardboard', 'socks'])
d['world'] = 'town2'; json.dump(d, open('/home/claude/storykit/specs/w1_bakery_monday.json', 'w'), indent=1)
