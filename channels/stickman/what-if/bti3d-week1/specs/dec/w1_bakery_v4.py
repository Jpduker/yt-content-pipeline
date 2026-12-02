import sys, json; sys.path.insert(0, '/home/claude/storykit/specs')
from mk import P, S, C, spec
# v4 BEAT SHEET (Ricks study 2026-12-02): every phrase gets a view of the thing it names. Same script + voice as w1_bakery_monday.
# Busline: BAKERY x -32..-23 (door -24.1), LAUNDRY next door (door -15.1); free-bread table out front; the bus stop at x 0.
script = """
[hook] Every Monday, the baker on our street gives away every single loaf in his shop, for free.

[setup] A loaf costs four dollars, he bakes two hundred a day, so every Monday he throws away eight hundred dollars.

[mock] The laundry guy next door leans in his doorway and laughs, "You're not a baker, you're a charity!" [calm] The baker just hands him a warm loaf. "See you Tuesday."

[w1] Week one, a few neighbours come. [w2] Week two, the line reaches the bus stop. [w3] Week three, people bring their friends, and their friends bring their kids.

[yousee] You see, once you've tasted bread that good for free, the bread from the supermarket tastes like cardboard, so on Tuesday, everybody comes back, and pays.

[payoff] Now he bakes six hundred loaves a day and sells out by noon, and the laundry guy next door gives away free socks, every Monday.
"""
TX, TZ = -27.0, 2.3                                     # the free-bread table (people queue in front of it at z ~3.2)
BAKER = lambda seq, **k: P('pops', TX, 1.55, seq, gaze=k.pop('gaze', 'cam'), **k)
LAUND = lambda seq, **k: P('man1', -15.6, 1.7, seq, gaze=k.pop('gaze', 'pops'), **k)
BOARD = lambda text: {'kind': 'board', 'at': [-23.2, 0, 3.0], 'text': text, 'ry': -0.35}
STALL = [{'kind': 'table', 'at': [TX, 0, TZ]}, {'kind': 'loaves', 'at': [TX - 0.35, 0.78, TZ], 'n': 9}, {'kind': 'loaves', 'at': [TX + 0.45, 0.78, TZ], 'n': 6, 's': 0.7}]
CARD = lambda text, w, col='#2a2230', x=-29.6: {'kind': 'card', 'at': [x, 0, 2.9], 'text': text, 'from': w, 'col': col, 'ry': 0.25}
EXTRAS = ['woman', 'youngman', 'grandma', 'shopper', 'nurse', 'teacher', 'youngwoman', 'mechanic', 'shopper2', 'paperboy', 'mum', 'dad', 'nana', 'teen1', 'theo', 'you', 'mira', 'jax', 'teen2', 'woman1', 'man']
def line(n, x0=-25.4, dx=0.95, z=2.6, mood='happy', kids=False):   # the queue grows east from the table toward the bus stop (x 0)
    out = []
    for i in range(n):
        who = EXTRAS[i % len(EXTRAS)]; zz = z + (0.25 if i % 2 else 0)   # trees stand at z 3.4 (x -26, -12): the line keeps to z <= 2.85
        if -10.3 < x0 + i * dx < -8.5: zz = 2.2   # step round the cafe's sandwich board (x -9.8..-9.0, z 2.8..3.2)
        out.append(P(who, round(x0 + i * dx, 2), zz, [(0, 'idle', mood)], gaze=[TX, 1.2, TZ]))
    return out
shots = [
  S('hook', [BAKER([(0, 'present', 'happy'), ('free', 'present', 'grin')]), P('nana', -24.4, 3.1, [(0, 'idle', 'happy')], gaze='pops'), P('kid1', -23.8, 3.4, [(0, 'bounce', 'happy')], gaze='pops')],
       STALL + [BOARD('FREE BREAD|EVERY MONDAY')], place='mon'),
  S('setup', [BAKER([(0, 'think', 'neutral'), ('throws', 'shrug', 'smug')]), P('nana', -24.4, 3.1, [(0, 'idle', 'happy')], gaze='pops'), P('kid1', -23.8, 3.4, [(0, 'idle', 'happy')], gaze='pops')],
       STALL + [BOARD('FREE BREAD|EVERY MONDAY'), CARD('$4|ONE LOAF', 'costs'), CARD('200|LOAVES A DAY', 'bakes', x=-30.6), CARD('-$800|EVERY MONDAY', 'throws', '#c8323a', x=-28.6)], place='mon'),
  S('mock', [BAKER([(0, 'idle', 'neutral')], gaze='man1'), P('nana', -24.4, 3.1, [(0, 'idle', 'neutral')], gaze='pops'), P('kid1', -23.8, 3.4, [(0, 'idle', 'neutral')], gaze='man1'),
             LAUND([(0, 'cross', 'smug'), ('laughs', 'point', 'grin'), ('charity', 'cross', 'smug')])], STALL + [BOARD('FREE BREAD|EVERY MONDAY')], place='mon'),
  S('calm', [BAKER([(0, 'idle', 'happy'), ('hands', 'present', 'happy'), ('Tuesday', 'idle', 'smug')], gaze='man1'), P('nana', -24.4, 3.1, [(0, 'idle', 'happy')], gaze='pops'), P('kid1', -23.8, 3.4, [(0, 'idle', 'happy')], gaze='man1'),
             P('man1', 0, 0, [(0, 'walk', 'smug'), ('hands', 'idle', 'surprised'), ('Tuesday', 'shrug', 'tired')], gaze='pops', path=[(0, -15.6, 1.7), ('just', -23.0, 1.6), ('hands', -25.7, 2.95)])],
       STALL + [BOARD('FREE BREAD|EVERY MONDAY'), {'kind': 'loaf', 'at': [-26.4, 0.78, 2.35]}], place='mon'),
  # hard cut: the weeks pass - the line grows (same table, same board)
  S('w1', [BAKER([(0, 'present', 'happy')])] + line(3) + [LAUND([(0, 'cross', 'smug')])], STALL + [BOARD('FREE BREAD|EVERY MONDAY'), {'kind': 'card', 'at': [-29.6, 0, 2.9], 'text': 'WEEK 1', 'col': '#2f8a8a', 'ry': 0.25}], place='weeks1'),
  S('w2', [BAKER([(0, 'present', 'happy')])] + line(22) + [LAUND([(0, 'idle', 'surprised')], gaze=[-5, 1.2, 3])], STALL + [BOARD('FREE BREAD|EVERY MONDAY'), {'kind': 'card', 'at': [-29.6, 0, 2.9], 'text': 'WEEK 2', 'col': '#2f8a8a', 'ry': 0.25}], place='weeks2'),
  S('w3', [BAKER([(0, 'bounce', 'grin')])] + line(22) + line(8, x0=-25.2, z=4.05, mood='happy') [:0] + [P('kid', -24.6, 3.3, [(0, 'bounce', 'happy')], gaze='pops'), P('kid1', -24.0, 3.5, [(0, 'bounce', 'happy')], gaze='pops'),
            LAUND([(0, 'slump', 'worried')], gaze=[-5, 1.2, 3])], STALL + [BOARD('FREE BREAD|EVERY MONDAY'), {'kind': 'card', 'at': [-29.6, 0, 2.9], 'text': 'WEEK 3', 'col': '#2f8a8a', 'ry': 0.25}], place='weeks3'),
  # hard cut: Tuesday - same street, the board now has a price, everyone pays
  S('yousee', [BAKER([(0, 'present', 'happy'), ('pays', 'proud', 'proud')]), P('you', -25.7, 2.8, [(0, 'idle', 'happy'), ('cardboard', 'idle', 'sad'), ('Tuesday', 'idle', 'happy'), ('pays', 'present', 'happy')], gaze='pops')]
             + line(10, x0=-24.3) + [LAUND([(0, 'idle', 'worried')], gaze='pops')],
       STALL + [BOARD('TUESDAY|$4 A LOAF'), {'kind': 'bag', 'at': [-29.2, 0.78, 2.4], 'text': 'SUPERMART|WHITE', 'from': 'supermarket'}, {'kind': 'table', 'at': [-29.2, 0, 2.4]},
                CARD('TASTES LIKE|CARDBOARD', 'cardboard', '#8a5a3a', x=-30.4)], place='tue'),
  S('payoff', [BAKER([(0, 'proud', 'proud'), ('noon', 'shrug', 'grin')]), LAUND([(0, 'idle', 'neutral'), ('socks', 'present', 'grin')], gaze='cam'),
               P('kid1', 0, 0, [(0, 'walk', 'happy'), ('socks', 'bounce', 'happy')], gaze='man1', path=[(0, -19.0, 3.4), ('socks', -17.3, 2.6)])],
       [{'kind': 'table', 'at': [TX, 0, TZ]}, {'kind': 'board', 'at': [-23.2, 0, 3.0], 'text': 'SOLD OUT|BACK TOMORROW', 'ry': -0.35, 'col': '#5a1e24'},
        {'kind': 'crate', 'at': [-29.9, 0, 1.2]}, {'kind': 'crate', 'at': [-29.9, 0.42, 1.2]}, {'kind': 'crate', 'at': [-29.9, 0.84, 1.2]}, {'kind': 'crate', 'at': [-29.0, 0, 1.2]}, {'kind': 'crate', 'at': [-29.0, 0.42, 1.2]},
        CARD('600|LOAVES A DAY', 'six', '#2f8a8a', x=-30.3), {'kind': 'clock', 'at': [-22.5, 0, 3.2], 'text': '12:00'},
        {'kind': 'socks', 'at': [-16.0, 0, 2.2], 'text': 'FREE SOCKS|MONDAYS'}], place='later'),
]
B = lambda x, y, z, r: f'pos:{x},{y},{z},{r}'
cams = [
  # hook: the board (Every Monday) -> the baker (the baker on our street) -> the loaves (every single loaf) -> the free crowd
  C('hook', B(-23.2, 0.6, 3.0, 0.6), 'MS', -20, 6, 50), C('hook', 'pops', 'MS', 0, 20, 54, at='baker'), C('hook', B(TX, 0.95, TZ, 0.7), 'MS', 0, 32, 50, at='single', dur=0.8),
  C('hook', ['pops', 'nana', 'kid1'], 'FS', 20, 22, 60, at='free', dur=0.8),
  # setup: the three numbers, each its own card
  C('setup', B(-29.6, 1.05, 2.9, 0.5), 'MS', 0, 4, 48, at='costs', dur=0.7), C('setup', B(-30.6, 1.05, 2.9, 0.5), 'MS', 0, 4, 48, at='bakes', dur=0.7),
  C('setup', B(-28.6, 1.05, 2.9, 0.5), 'MS', 0, 4, 46, at='throws', dur=0.7), C('setup', 'pops', 'MCU', 0, 18, 48, at='dollars#2', dur=0.7),
  # mock: next door, the laundry guy in his doorway
  C('mock', 'man1', 'MS', 0, 4, 52), C('mock', 'man1', 'MCU', 0, 6, 48, at='laughs'), C('mock', 'man1', 'MCU', -25, 8, 50, at='charity', dur=0.5),
  # calm: the loaf between them, then the baker's line
  C('calm', ['pops', 'man1'], 'MS', 20, 22, 58, at='baker'), C('calm', B(-26.4, 0.9, 2.35, 0.35), 'MS', 0, 25, 46, at='warm', dur=0.7), C('calm', 'pops', 'MCU', 0, 20, 48, at='Tuesday'),
  # weeks: the WEEK sign, then the line, then the line reaching the bus stop, then the kids
  C('w1', B(-29.6, 1.05, 2.9, 0.5), 'MS', 0, 4, 48), C('w1', ['woman', 'youngman'], 'MS', 0, 12, 56, at='few'),
  C('w2', B(-29.6, 1.05, 2.9, 0.5), 'MS', 0, 4, 48), C('w2', B(-15.0, 0.8, 2.7, 10.5), 'WS', 0, 55, 62, at='line', dur=1.2), C('w2', B(-3.5, 1.0, 3.4, 2.2), 'MS', 10, 10, 54, at='stop', dur=0.9),
  C('w3', B(-29.6, 1.05, 2.9, 0.5), 'MS', 0, 4, 48), C('w3', ['youngman', 'grandma', 'shopper'], 'FS', 0, 18, 58, at='friends', dur=0.9), C('w3', ['kid', 'kid1'], 'FS', 0, 16, 58, at='kids', dur=0.9),
  # you see: taste -> supermarket bag -> cardboard -> the Tuesday board -> paying
  C('yousee', 'you', 'MCU', 0, 4, 46), C('yousee', B(TX, 0.95, TZ, 0.7), 'MS', 0, 32, 50, at='good', dur=0.7), C('yousee', B(-29.2, 0.92, 2.4, 0.3), 'MS', 0, 20, 44, at='supermarket', dur=0.7), C('yousee', B(-30.4, 1.05, 2.9, 0.5), 'MS', 0, 4, 48, at='cardboard', dur=0.7),
  C('yousee', B(-23.2, 0.6, 3.0, 0.6), 'MS', -20, 6, 50, at='Tuesday', dur=0.7), C('yousee', ['pops', 'you'], 'MS', 30, 20, 56, at='pays', dur=0.8),
  # payoff: 600 card + crates -> the noon clock + SOLD OUT -> the laundry guy's socks
  C('payoff', B(-30.0, 0.9, 1.6, 1.0), 'MS', 10, 8, 52), C('payoff', B(-22.9, 1.3, 3.1, 1.2), 'MS', -10, 8, 56, at='noon', dur=0.8),
  C('payoff', 'man1', 'MS', 0, 4, 52, at='laundry', dur=0.8), C('payoff', B(-16.0, 0.3, 2.2, 0.45), 'MS', 0, 22, 46, at='socks', dur=0.6), C('payoff', ['man1', 'kid1'], 'MS', 0, 6, 54, at='Monday', dur=0.8),
]
d = spec('w1_bakery_v4', 'What If a Bakery Gave Bread Away Every Monday?', 'Parables', script, shots, cams, 'calm/Ghibli Station - The Mini Vandals.mp3',
         emph=['free', 'eight', 'charity', 'Tuesday', 'cardboard', 'socks'],
         waivers=[{'key': 'mona11~', 'kind': 'CAMIN', 'why': 'one travel frame (f602) grazes the sandwich board edge while the camera flies laundry -> baker'},
                  {'key': 'mona9', 'kind': 'CROP', 'why': 'one frame (f590): the laundry guy points and his cheek touches the frame edge'}])
d['world'] = 'town2'; d['beats'] = {'maxHold': 3.2, 'lastHold': 5.0, 'minProps': 0.3}
json.dump(d, open('/home/claude/storykit/specs/w1_bakery_v4.json', 'w'), indent=1)
