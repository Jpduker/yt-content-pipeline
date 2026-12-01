import sys, json; sys.path.insert(0, '/home/claude/storykit/specs')
from mk import P, S, C, spec
# Busline: CORNER DELI front x -5..5 (door x 3.9); the bus stop shelter is right in front (x -2.2..2.2, z 1.5..3.2), bench seats x -1.7..0.9
script = """
[hook] For twenty years, the corner shop on our street has never locked its door, not once.

[setup] The owner goes home at ten, the lights stay on, the cash box sits right by the door, and in twenty years, nothing has ever been stolen.

[mock] So a new cop walks in and laughs, "Sir, this is how you get robbed!" [calm] The owner just smiles. "Then watch."

[mid] That night, the cop hides at the bus stop. At midnight, a teenager walks in, takes a sandwich, and leaves the money on the counter. [one] At one, a nurse buys milk, and leaves exact change. [two] At two, a man walks in with a hammer, and fixes the broken shelf.

[yousee] You see, twenty years ago, the owner fed every hungry kid on this street for free, and those kids grew up.

[payoff] At six, the owner counts the cash box, and it's twenty dollars more than he left. The cop is the one who put it there.
"""
OWN = lambda seq, **k: P('dad', 3.1, 1.9, seq, **k)
COP_IN = lambda seq, **k: P('man1', 4.6, 2.3, seq, **k)
COP_BENCH = lambda seq, **k: P('man1', -0.6, 2.1, seq, sit=True, **k)
VIS = lambda who, seq, **k: P(who, 3.6, 1.6, seq, **k)    # at the deli door
shots = [
  S('hook', [OWN([(0, 'present', 'smug'), ('never', 'cross', 'smug')], gaze='cam'), P('nana', -1.0, 2.1, [(0, 'idle', 'neutral')], sit=True)], place='deli'),
  S('setup', [OWN([(0, 'idle', 'neutral'), ('cash', 'point', 'neutral'), ('nothing', 'shrug', 'happy')], gaze='cam'), P('nana', -1.0, 2.1, [(0, 'idle', 'neutral')], sit=True)], place='deli'),
  S('mock', [OWN([(0, 'idle', 'neutral')], gaze='man1'), P('nana', -1.0, 2.1, [(0, 'idle', 'surprised')], sit=True),
             P('man1', 0, 0, [(0, 'walk', 'smug'), ('laughs', 'point', 'grin')], gaze='dad', path=[(0, 14.0, 2.2), ('laughs-0.9', 4.6, 2.3)])], place='deli'),
  S('calm', [OWN([(0, 'idle', 'happy'), ('watch', 'present', 'smug')], gaze='man1'), P('nana', -1.0, 2.1, [(0, 'idle', 'happy')], sit=True), COP_IN([(0, 'idle', 'surprised')], gaze='dad')], place='deli'),
  # hard cut: that night
  S('mid', [COP_BENCH([(0, 'idle', 'neutral'), ('teenager', 'lookSide', 'surprised')], gaze=[3.6, 1.2, 1.4]), VIS('teen1', [(0, 'idle', 'neutral'), ('money', 'present', 'happy')], gaze=[3.9, 1.0, 0.0])], place='night'),
  S('one', [COP_BENCH([(0, 'idle', 'surprised')], gaze=[3.6, 1.2, 1.4]), VIS('woman1', [(0, 'idle', 'neutral'), ('change', 'present', 'happy')], gaze=[3.9, 1.0, 0.0])], place='night'),
  S('two', [COP_BENCH([(0, 'idle', 'surprised'), ('hammer', 'idle', 'shock')], gaze=[3.6, 1.2, 1.4]), VIS('pops', [(0, 'idle', 'neutral'), ('fixes', 'think', 'happy')], gaze=[3.9, 1.0, 0.0])], place='night'),
  S('yousee', [COP_BENCH([(0, 'think', 'neutral'), ('grew', 'idle', 'happy')], gaze='cam')], place='night'),
  # hard cut: morning
  S('payoff', [OWN([(0, 'think', 'neutral'), ('more', 'idle', 'shock'), ('cop', 'idle', 'happy')], gaze='cam'), COP_IN([(0, 'idle', 'neutral'), ('cop', 'shrug', 'smug')], gaze='dad')], place='morning'),
]
cams = [
  C('hook', 'dad', 'FS', -30, 6, 58, push=1.05), C('hook', 'dad', 'MS', 10, 5, 52, at='never'),
  C('setup', ['dad', 'nana'], 'FS', 15, 8, 60), C('setup', 'dad', 'MCU', 0, 5, 46, at='nothing'),
  C('mock', ['man1', 'dad'], 'FS', 0, 8, 60), C('mock', 'man1', 'MCU', 0, 4, 50, at='laughs'),
  C('calm', 'dad', 'MCU', -10, 5, 46), C('calm', ['dad', 'man1'], 'MS', 10, 6, 54, at='watch'),
  # each visitor: start on the cop (visitor off frame), travel to the door, then back to the cop before the next one arrives
  C('mid', 'man1', 'MCU', 20, 5, 46), C('mid', 'teen1', 'MS', 0, 6, 52, at='walks', dur=1.0), C('mid', 'man1', 'MCU', 25, 5, 46, at='leaves', dur=0.9),
  C('one', 'woman1', 'MS', 0, 6, 52, at='nurse', dur=1.0), C('one', 'man1', 'MCU', 25, 5, 46, at='exact', dur=0.9),
  C('two', 'pops', 'MS', 0, 6, 52, at='man', dur=1.0), C('two', 'man1', 'MCU', 20, 5, 46, at='shelf', dur=0.9),
  C('yousee', 'man1', 'MS', -10, 6, 52),
  C('payoff', ['dad'], 'MS', 0, 6, 52), C('payoff', ['dad', 'man1'], 'MS', 30, 6, 56, at='cop'),
]
d = spec('w1_deli_unlocked', 'What If a Shop Never Locked Its Door?', 'Parables', script, shots, cams, 'calm/Ghibli Station - The Mini Vandals.mp3',
         emph=['never', 'stolen', 'robbed', 'watch', 'hammer', 'grew', 'cop'])
d['world'] = 'town2'; json.dump(d, open('/home/claude/storykit/specs/w1_deli_unlocked.json', 'w'), indent=1)
