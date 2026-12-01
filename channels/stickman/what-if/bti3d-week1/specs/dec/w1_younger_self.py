import sys, json; sys.path.insert(0, '/home/claude/storykit/specs')
from mk import P, S, C, spec
X = lambda x: round(300 + x, 2)   # cafe sits at x + 300 in town2
# the front table (4.4, 0.9): you on its right chair, your younger self (kid1) standing beside it; cut: the chair beside you is empty
script = """
[hook] Once in your life, you get one minute with your younger self. Sixty seconds. That's it.

[setup] You've planned it for years. Warn him about the exam. The bike crash. The friend who leaves.

[meet] Then he's standing right next to you, bouncing on his toes, and he asks, "Are we an astronaut yet?"

[mid] You open your mouth to explain. Bills. Work. Why it never happened.

[turn] Instead, you hear yourself say, "Not yet. But I'm going to start looking up again."

[payoff] He grins, and the minute is over. The chair is empty. And for the first time in years, you look up.
"""
YOU = lambda seq, **k: P('you', X(5.06), 1.24, seq, sit=True, gaze=k.pop('gaze', 'kid1'), **k)
KID = lambda seq, **k: P('kid1', X(3.85), 2.0, seq, gaze=k.pop('gaze', 'you'), **k)
def room(mood='neutral'):
    return [P('mira', X(1.3), -3.2, [(0, 'idle', mood)], gaze=[X(-2.0), 1.2, -3.0]), P('pops', X(-0.06), 0.14, [(0, 'idle', mood)], sit=True, gaze='nana'),
            P('nana', X(1.26), 0.14, [(0, 'talk', mood)], sit=True, gaze='pops')]
shots = [
  S('hook', [YOU([(0, 'idle', 'neutral'), ('sixty', 'idle', 'surprised')], gaze='cam')] + room(), place='before'),
  S('setup', [YOU([(0, 'think', 'neutral'), ('exam', 'idle', 'sad'), ('crash', 'idle', 'shock'), ('leaves', 'slump', 'sad')], gaze='cam')] + room(), place='before'),
  S('meet', [YOU([(0, 'idle', 'surprised'), ('asks', 'idle', 'neutral'), ('astronaut', 'idle', 'shock')]), KID([(0, 'bounce', 'happy'), ('asks', 'talk', 'grin'), ('astronaut', 'present', 'grin')])] + room()[:1], place='minute'),
  S('mid', [YOU([(0, 'idle', 'neutral'), ('bills', 'shrug', 'sad'), ('work', 'idle', 'sad'), ('never', 'slump', 'sad')]), KID([(0, 'idle', 'happy'), ('never', 'idle', 'surprised')])] + room()[:1], place='minute'),
  S('turn', [YOU([(0, 'idle', 'sad'), ('yet', 'idle', 'happy'), ('looking', 'present', 'happy')]), KID([(0, 'idle', 'surprised'), ('looking', 'bounce', 'grin')])] + room()[:1], place='minute'),
  S('payoff', [YOU([(0, 'idle', 'happy'), ('empty', 'idle', 'sad'), ('first', 'idle', 'surprised'), ('up', 'idle', 'happy')], gaze=[X(3.85), 1.0, 2.0])] + room('happy'), place='after'),
]
cams = [
  # you face -x (to the kid): -az swings the camera into the open room (-z); the kid faces +x: -az also swings to -z
  C('hook', 'you', 'MCU', -50, 8, 52, push=1.05), C('hook', 'you', 'CU', -40, 5, 44, at='sixty', dur=1.5),
  C('setup', 'you', 'MCU', -50, 8, 52), C('setup', 'you', 'MS', -70, 12, 58, at='crash', dur=1.2), C('setup', 'you', 'MCU', -40, 6, 48, at='leaves', dur=1.0),
  C('meet', ['you', 'kid1'], 'FS', -90, 12, 62), C('meet', 'kid1', 'MCU', -50, 5, 52, at='asks'),
  C('mid', 'you', 'MCU', -50, 8, 52), C('mid', 'kid1', 'MCU', -50, 5, 52, at='never'),
  C('turn', 'you', 'MCU', -45, 6, 50), C('turn', 'kid1', 'MCU', -50, 5, 52, at='looking'),
  C('payoff', 'you', 'MS', -60, 10, 56), C('payoff', 'you', 'MCU', -40, 4, 46, at='first', dur=2.0),
]
d = spec('w1_younger_self', 'What If You Met Your Younger Self for One Minute?', 'Parables', script, shots, cams, 'calm/Floating Lanterns - The Mini Vandals.mp3',
         emph=['once', 'sixty', 'years', 'astronaut', 'bills', 'never', 'yet', 'empty', 'up'],
         sfx=[['hook', 'sixty', 'tick', -14], ['payoff', 'over', 'shimmer', -16]])
d['world'] = 'town2'; json.dump(d, open('/home/claude/storykit/specs/w1_younger_self.json', 'w'), indent=1)
