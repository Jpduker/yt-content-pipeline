import sys, json; sys.path.insert(0, '/home/claude/storykit/specs')
from mk import P, S, C, spec
X = lambda x: round(300 + x, 2)   # cafe sits at x + 300 in town2
# the date: table (2.6, -0.9), chairs face +z side by side (you left, her right); patrons around; Mira behind the counter
script = """
[hook] In this world, every lie freezes your body for five seconds, and everyone can see it.

[setup] So nobody lies anymore. Not the barista, not your grandparents, and definitely not on a first date.

[date] Which is a problem, because tonight, you're on one. She asks, "Do you like jazz?" You say, "Love it," and freeze, mid smile, for five long seconds.

[stare] The whole café turns to stare.

[mid] Then she asks, "Are you nervous?" You say, "Not at all," and freeze again.

[turn] So you give up. "Okay. I hate jazz. I'm terrified. And I almost cancelled twice."

[payoff] She smiles. "Good. I hate jazz too." And for the first time all night, nobody freezes.
"""
YOU = lambda seq, **k: P('you', X(1.94), -0.6, seq, sit=True, gaze=k.pop('gaze', 'woman1'), **k)
HER = lambda seq, **k: P('woman1', X(3.26), -0.6, seq, sit=True, gaze=k.pop('gaze', 'you'), **k)
def room(look=None, mood='neutral'):
    g = (lambda d: look or d)
    return [P('mira', X(-2.6), -4.0, [(0, 'idle', mood)], gaze=g('cam')), P('pops', X(-0.06), 0.14, [(0, 'idle', mood)], sit=True, gaze=g('nana')),
            P('nana', X(1.26), 0.14, [(0, 'idle', mood)], sit=True, gaze=g('pops')), P('man1', X(3.74), 1.24, [(0, 'idle', mood)], sit=True, gaze=g([X(3.0), 1.2, 3.5])),
            P('teen1', X(-1.4), 2.02, [(0, 'idle', mood)], sit=True, gaze=g([X(-1.4), 1.2, 4.0]))]
shots = [
  S('hook', [YOU([(0, 'idle', 'neutral')]), HER([(0, 'talk', 'happy')])] + room(), place='cafe'),
  S('setup', [YOU([(0, 'idle', 'neutral')]), HER([(0, 'idle', 'happy')]),
              P('mira', X(-2.6), -4.0, [(0, 'idle', 'neutral'), ('barista', 'shrug', 'smug')], gaze='cam'), P('pops', X(-0.06), 0.14, [(0, 'idle', 'neutral'), ('grandparents', 'cross', 'smug')], sit=True, gaze='cam'),
              P('nana', X(1.26), 0.14, [(0, 'idle', 'neutral'), ('grandparents', 'idle', 'happy')], sit=True, gaze='cam'),
              P('man1', X(3.74), 1.24, [(0, 'idle', 'neutral')], sit=True, gaze=[X(3.0), 1.2, 3.5]), P('teen1', X(-1.4), 2.02, [(0, 'idle', 'neutral')], sit=True, gaze=[X(-1.4), 1.2, 4.0])], place='cafe'),
  S('date', [YOU([(0, 'idle', 'neutral'), ('jazz', 'idle', 'surprised'), ('love', 'present', 'grin')]), HER([(0, 'idle', 'happy'), ('asks', 'talk', 'happy'), ('freeze', 'idle', 'surprised')])] + room(), place='cafe'),
  S('stare', [YOU([(0, 'present', 'grin')]), HER([(0, 'idle', 'surprised')])] + room(look='you', mood='surprised'), place='cafe'),
  S('mid', [YOU([(0, 'idle', 'sad'), ('nervous', 'idle', 'surprised'), ('not', 'shrug', 'smug')]), HER([(0, 'idle', 'neutral'), ('asks', 'talk', 'happy'), ('again', 'idle', 'happy')])] + room(look='you', mood='happy'), place='cafe'),
  S('turn', [YOU([(0, 'slump', 'sad'), ('okay', 'idle', 'neutral'), ('terrified', 'shrug', 'scared'), ('cancelled', 'idle', 'sad')]), HER([(0, 'idle', 'surprised'), ('hate', 'idle', 'surprised')])] + room(look='you'), place='cafe'),
  S('payoff', [YOU([(0, 'idle', 'surprised'), ('too', 'idle', 'happy'), ('nobody', 'idle', 'happy')]), HER([(0, 'idle', 'happy'), ('smiles', 'idle', 'happy'), ('hate', 'present', 'grin'), ('nobody', 'idle', 'happy')])] + room(mood='happy'), place='cafe'),
]
cams = [
  # az is relative to the subject's facing: you face +x (her), she faces -x (you); the open room / window is +z: you use -az, she uses +az
  C('hook', ['you', 'woman1'], 'FS', 20, 10, 60, push=1.05), C('hook', 'you', 'MCU', -40, 5, 46, at='everyone'),
  C('setup', 'mira', 'MS', 0, 6, 52), C('setup', ['pops', 'nana'], 'MS', 0, 6, 54, at='grandparents', dur=1.0), C('setup', ['you', 'woman1'], 'MS', -75, 6, 56, at='first', dur=1.0),
  C('date', 'woman1', 'MCU', -45, 5, 46, at='asks'), C('date', 'you', 'MCU', -40, 5, 46, at='love'), C('date', 'you', 'CU', -35, 4, 40, at='mid', dur=3.0),
  C('stare', ['you', 'pops', 'nana'], 'FS', 0, 14, 64),
  C('mid', 'woman1', 'MCU', -45, 5, 46), C('mid', 'you', 'CU', -35, 4, 42, at='freeze', dur=1.5),
  C('turn', 'you', 'MCU', -40, 5, 46), C('turn', 'woman1', 'MCU', -45, 5, 46, at='cancelled'),
  C('payoff', 'woman1', 'MCU', -45, 5, 46), C('payoff', ['you', 'woman1'], 'MS', -75, 8, 56, at='nobody'),
]
movers = ['woman1', 'mira', 'pops', 'nana', 'man1', 'teen1']
d = spec('w1_lie_freeze', 'What If Every Lie Froze You for 5 Seconds?', 'Parables', script, shots, cams, 'calm/Floating Lanterns - The Mini Vandals.mp3',
         emph=['lie', 'freezes', 'five', 'first', 'love', 'stare', 'again', 'terrified', 'too', 'nobody'],
         freezes=[{'shot': 'date', 'from': 'freeze', 'shotTo': 'stare', 'to': 'stare', 'tail': 0.6, 'movers': movers},
                  {'shot': 'mid', 'from': 'freeze', 'to': 'again', 'tail': 1.2, 'movers': movers}],
         sfx=[['date', 'freeze', 'freeze', -14], ['mid', 'freeze', 'freeze', -14]])
d['world'] = 'town2'; json.dump(d, open('/home/claude/storykit/specs/w1_lie_freeze.json', 'w'), indent=1)
