import sys, json; sys.path.insert(0, '/home/claude/storykit/specs')
from mk import P, S, C, spec
# Busline: bus waits at the stop (front at x -2.5, door ~x -3.3); the queue stands on the far sidewalk z 4.1, facing -x toward the door
script = """
[hook] Every morning at seven, an old man at our bus stop pays the fare for whoever is behind him.

[setup] Teenagers, nurses, strangers in suits. He has never met any of them, and he never explains.

[mock] One morning, a businessman shakes his head. "They'll never pay you back, you know." [calm] The old man just smiles. "I know."

[mid] Then one winter, he stops coming. One week. Two weeks. The bus stop feels empty without him.

[turn] So the teenager pays for the nurse behind her. The nurse pays for the businessman. And the businessman, grumbling, pays for a stranger.

[payoff] In spring, the old man comes back, slowly. He reaches for his wallet, and the whole line turns around. "We've got you."
"""
BUS_IN = [{'kind': 'bus', 'path': [(0, 34.0, 0, 7.4), ('our', 9.0, 0, 7.0), ('stop+0.4', 2.0, 0, 5.95)]}]   # pulls in past the parked cars, front door x -2.3 at the kerb
BUS = [{'kind': 'bus', 'at': [2.0, 0, 5.95]}]
DOOR = [-2.3, 1.2, 4.8]
ROAD = [9.0, 1.2, 6.0]   # waiting: everyone looks down the road for the bus
Q = [-1.8, -0.6, 0.6, 1.8]
QZ = [4.15, 3.6, 4.15, 3.6]   # a real queue zig-zags: no face hides behind the one in front
def q(who, i, seq, **k): return P(who, Q[i], QZ[i], seq, **k)
shots = [
  S('hook', [q('pops', 0, [(0, 'idle', 'happy'), ('pays', 'present', 'happy')], gaze=ROAD), q('teen1', 1, [(0, 'idle', 'neutral'), ('behind', 'idle', 'surprised')], gaze='pops'),
             q('woman1', 2, [(0, 'idle', 'neutral')], gaze=ROAD), q('man1', 3, [(0, 'idle', 'neutral')], gaze=ROAD)], place='bus'),
  S('setup', [q('pops', 0, [(0, 'idle', 'happy'), ('explains', 'shrug', 'happy')], gaze='cam'), q('teen1', 1, [(0, 'idle', 'happy')], gaze='pops'),
              q('woman1', 2, [(0, 'idle', 'happy')], gaze='pops'), q('man1', 3, [(0, 'idle', 'neutral')], gaze=ROAD)], place='bus'),
  S('mock', [q('pops', 0, [(0, 'idle', 'neutral')], gaze='man1'), q('teen1', 1, [(0, 'idle', 'neutral')], gaze='man1'), q('woman1', 2, [(0, 'idle', 'neutral')], gaze='man1'),
             q('man1', 3, [(0, 'cross', 'smug'), ('never', 'point', 'smug')], gaze='pops')], place='bus'),
  S('calm', [q('pops', 0, [(0, 'idle', 'happy')], gaze='man1'), q('teen1', 1, [(0, 'idle', 'happy')], gaze='pops'), q('woman1', 2, [(0, 'idle', 'neutral')], gaze='pops'),
             q('man1', 3, [(0, 'cross', 'neutral')], gaze='pops')], place='bus'),
  # hard cut: winter, he is gone
  S('mid', [q('teen1', 0, [(0, 'idle', 'neutral'), ('empty', 'idle', 'sad')], gaze=[6, 1.2, 4.1]), q('woman1', 1, [(0, 'idle', 'sad')], gaze=ROAD),
            q('man1', 2, [(0, 'cross', 'neutral')], gaze=ROAD)], place='winter'),
  S('turn', [q('teen1', 0, [(0, 'idle', 'neutral'), ('nurse', 'present', 'happy')], gaze=DOOR), q('woman1', 1, [(0, 'idle', 'surprised'), ('nurse#2', 'present', 'happy')], gaze=DOOR),
             q('man1', 2, [(0, 'cross', 'neutral'), ('grumbling', 'present', 'smug')], gaze=DOOR), q('you', 3, [(0, 'idle', 'neutral'), ('stranger', 'idle', 'surprised')], gaze='man1')], [{'kind': 'bus', 'path': [(0, 22.0, 0, 7.4), ('teenager', 9.0, 0, 7.0), ('nurse', 2.0, 0, 5.95)]}], place='winter'),
  # hard cut: spring, he walks back in from the east to the end of the line
  S('payoff', [q('teen1', 0, [(0, 'idle', 'neutral'), ('turns', 'idle', 'happy')], gaze=DOOR), q('woman1', 1, [(0, 'idle', 'neutral'), ('turns', 'idle', 'happy')], gaze=DOOR),
               q('man1', 2, [(0, 'idle', 'neutral'), ('turns', 'present', 'happy')], gaze=DOOR),
               P('pops', 0, 0, [(0, 'walk', 'neutral'), ('wallet', 'present', 'neutral'), ('got', 'idle', 'happy')], gaze=DOOR, path=[(0, 5.3, 4.2), ('slowly+0.6', 1.8, 3.6)])], place='spring'),
]
cams = [
  # az is relative to the subject's facing. Take 1 + spring: the line waits, looking down the road (+x) for the bus. Winter: the bus pulls in, they face its door (-x)
  C('hook', 'pops', 'FS', -25, 6, 58, push=1.05), C('hook', ['pops', 'teen1'], 'MS', 15, 5, 54, at='pays'),
  C('setup', 'teen1', 'MS', 20, 6, 52), C('setup', 'woman1', 'MS', 20, 6, 52, at='nurses', dur=0.9), C('setup', 'man1', 'MS', 20, 6, 52, at='suits', dur=0.9), C('setup', 'pops', 'MCU', 0, 5, 46, at='never'),
  C('mock', 'man1', 'MS', 15, 5, 52), C('mock', 'man1', 'MCU', 10, 4, 48, at='never'),
  C('calm', 'pops', 'MCU', -10, 5, 46),
  C('mid', ['teen1', 'woman1', 'man1'], 'FS', -40, 8, 60), C('mid', 'teen1', 'MCU', 0, 15, 50, at='empty'),
  C('turn', 'teen1', 'MS', 0, 16, 54), C('turn', 'woman1', 'MS', 0, 26, 54, at='nurse#2', dur=0.9), C('turn', 'man1', 'MS', -10, 34, 58, at='grumbling', dur=0.9),
  C('payoff', 'man1', 'MS', 20, 6, 54), C('payoff', 'pops', 'MS', -10, 5, 52, at='wallet'), C('payoff', ['pops', 'man1'], 'MS', 25, 8, 56, at='turns'),
]
d = spec('w1_bus_fare', 'What If Someone Paid Everyone\'s Bus Fare?', 'Parables', script, shots, cams, 'calm/Floating Lanterns - The Mini Vandals.mp3',
         emph=['seven', 'behind', 'never', 'stops', 'empty', 'grumbling', 'spring', 'got'],
         waivers=[])
d['world'] = 'town2'; json.dump(d, open('/home/claude/storykit/specs/w1_bus_fare.json', 'w'), indent=1)
