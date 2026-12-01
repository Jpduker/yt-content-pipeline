import sys, json; sys.path.insert(0, '/home/claude/storykit/specs')
from mk import P, S, C, spec
X = lambda x: round(300 + x, 2)   # cafe sits at x + 300 in town2
# counter (Mira at the open end) -> cut: you hide at the corner table, Pops walks in through the door -> cut: you two at the door
script = """
[hook] Every morning for a year, someone has paid for your coffee before you even reach the counter.

[setup] No note. No name. The barista just smiles and says, "Already taken care of."

[mid] So one day, you come in an hour early, and sit in the corner to watch.

[turn] At seven sharp, the quiet old man from the bus stop walks in, pays for two coffees, and leaves one on the counter.

[payoff] You catch him at the door. He just shrugs. "A year ago, you held the bus for me. Nobody had done that in years."
"""
MIRA = lambda seq, **k: P('mira', X(1.3), -3.2, seq, gaze=k.pop('gaze', 'you'), **k)
def regulars(mood='neutral'):
    return [P('nana', X(1.26), 0.14, [(0, 'talk', mood)], sit=True, gaze='teen2'), P('teen2', X(-0.06), 0.14, [(0, 'idle', mood)], sit=True, gaze='nana')]
shots = [
  S('hook', [P('you', X(0.0), -1.95, [(0, 'idle', 'neutral'), ('paid', 'idle', 'surprised')], gaze='mira'), MIRA([(0, 'present', 'happy')])] + regulars(), place='counter'),
  S('setup', [P('you', X(0.0), -1.95, [(0, 'idle', 'surprised'), ('name', 'shrug', 'neutral')], gaze='mira'), MIRA([(0, 'idle', 'happy'), ('says', 'present', 'grin')])] + regulars(), place='counter'),
  S('mid', [P('you', X(5.26), -2.46, [(0, 'idle', 'smug')], sit=True, gaze=[X(4.85), 1.2, 3.0]), MIRA([(0, 'idle', 'neutral')], gaze=[X(0.0), 1.2, 0.0])] + regulars(), place='corner'),
  S('turn', [P('you', X(5.26), -2.46, [(0, 'idle', 'smug'), ('quiet', 'idle', 'shock'), ('counter', 'idle', 'surprised')], sit=True, gaze='pops'), MIRA([(0, 'idle', 'neutral'), ('pays', 'present', 'happy')], gaze='pops'),
             P('pops', 0, 0, [(0, 'walk', 'neutral'), ('pays', 'present', 'neutral'), ('leaves', 'point', 'happy')], gaze='mira', path=[(0, X(4.85), 2.55), ('sharp', X(4.85), 2.4), ('walks+0.6', X(1.0), -2.2)])] + regulars(), place='corner'),
  S('payoff', [P('you', X(2.5), 1.75, [(0, 'idle', 'surprised'), ('ago', 'idle', 'shock'), ('years', 'idle', 'sad')], gaze='pops'),
               P('pops', X(3.85), 1.85, [(0, 'idle', 'neutral'), ('shrugs', 'shrug', 'smug'), ('ago', 'talk', 'happy'), ('nobody', 'idle', 'happy')], gaze='you')], place='door'),
]
cams = [
  C('hook', 'you', 'MS', 30, 8, 52, push=1.05), C('hook', ['mira', 'you'], 'MS', -20, 10, 58, at='counter'),
  C('setup', 'mira', 'MCU', 30, 10, 48), C('setup', 'you', 'MCU', 30, 6, 48, at='name'), C('setup', 'mira', 'MCU', 30, 10, 48, at='says'),
  C('mid', 'you', 'FS', 0, 12, 60, push=1.05),
  C('turn', 'you', 'MCU', 0, 6, 48), C('turn', 'pops', 'FS', 160, 10, 60, at='quiet'), C('turn', 'pops', 'MS', 20, 8, 54, at='pays', dur=1.2),
  C('payoff', ['you', 'pops'], 'MS', -90, 12, 60), C('payoff', 'pops', 'MCU', 45, 6, 48, at='ago'), C('payoff', 'you', 'MCU', -20, 6, 48, at='nobody'),
]
d = spec('w1_coffee_paid', 'What If a Stranger Paid for Your Coffee Every Day?', 'Parables', script, shots, cams, 'calm/Floating Lanterns - The Mini Vandals.mp3',
         emph=['year', 'paid', 'name', 'early', 'seven', 'two', 'door', 'bus', 'years'])
d['world'] = 'town2'; json.dump(d, open('/home/claude/storykit/specs/w1_coffee_paid.json', 'w'), indent=1)
