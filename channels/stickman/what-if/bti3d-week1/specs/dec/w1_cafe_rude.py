import sys; sys.path.insert(0, '/home/claude/storykit/specs')
from mk import P, S, C, spec
X = lambda x: round(300 + x, 2)   # cafe sits at x + 300 in town2
script = """
[hook] Mira charges five dollars for a coffee, but only two dollars if you say please.

[setup] Her café is tiny, and right across the street, a giant coffee chain sells the same cup for one dollar.

[mock] So the chain's manager walks in, reads her menu, and laughs, "You're charging people for manners?" [calm] Mira just smiles and slides him a cup. "Five dollars, please."

[escal] By the end of the week, the line goes out the door. People say please, and thank you, and good morning, and one grumpy old man even holds the door for a stranger. [empty] Across the street, the chain has cheap coffee, and nobody inside.

[yousee] You see, nobody wants to pay five dollars, but everybody wants to be the kind of person who gets the two dollar coffee.

[payoff] A month later, the chain closes, and the politest person in Mira's line, saying please the loudest, is its manager.
"""
Q = [(-0.4, -2.25), (0.3, -1.45), (1.3, -0.55)]   # the queue from the counter toward the door (between the tables)
shots = [
  S('hook', [P('mira', X(-2.6), -4.0, [(0, 'present', 'smug'), ('please', 'point', 'happy')], gaze='cam'), P('you', X(-1.9), -2.25, [(0, 'idle', 'neutral')], gaze='mira'),
             P('teen1', X(-1.4), 2.16, [(0, 'idle', 'neutral')], sit=True)], place='cafe'),
  S('setup', [P('mira', X(-2.6), -4.0, [(0, 'idle', 'neutral')]), P('you', X(-1.9), -2.25, [(0, 'idle', 'neutral')]), P('teen1', X(-1.4), 2.16, [(0, 'idle', 'neutral')], sit=True),
              P('man1', X(2.0), 12.9, [(0, 'cross', 'smug')], gaze='cam'), P('woman1', 0, 0, [(0, 'walk', 'neutral')], path=[(0, X(-8.0), 5.4), ('dollar', X(-1.0), 5.4)])], place='cafe'),
  S('mock', [P('mira', X(-2.6), -4.0, [(0, 'idle', 'neutral'), ('laughs', 'idle', 'surprised')]), P('you', X(-1.9), -2.25, [(0, 'idle', 'neutral')], gaze='man1'), P('teen1', X(-1.4), 2.16, [(0, 'idle', 'neutral')], sit=True),
             P('man1', 0, 0, [(0, 'walk', 'smug'), ('menu', 'idle', 'smug'), ('laughs', 'point', 'grin')], gaze='mira', path=[(0, X(4.6), 2.4), ('menu', X(-0.6), -2.2)])], place='cafe'),
  S('calm', [P('mira', X(-2.6), -4.0, [(0, 'present', 'happy')], gaze='man1'), P('you', X(-1.9), -2.25, [(0, 'idle', 'happy')]), P('teen1', X(-1.4), 2.16, [(0, 'idle', 'happy')], sit=True),
             P('man1', X(-0.6), -2.2, [(0, 'idle', 'shock')], gaze='mira')], place='cafe', props=[{'kind': 'cup', 'at': [X(-1.25), 0.92, -2.95], 'from': 'slides'}]),
  # hard cut: a week later
  S('escal', [P('mira', X(-2.6), -4.0, [(0, 'present', 'happy')]), P('you', X(-1.3), -2.3, [(0, 'idle', 'happy')], gaze='mira'),
              P('nana', X(Q[0][0]), Q[0][1], [(0, 'idle', 'happy')]), P('kid1', X(Q[1][0]), Q[1][1], [(0, 'bounce', 'happy')]), P('woman1', X(Q[2][0]), Q[2][1], [(0, 'talk', 'happy')], gaze='kid1'),
              P('teen2', X(3.6), 4.6, [(0, 'idle', 'happy')]), P('pops', X(5.0), 3.7, [(0, 'idle', 'tired'), ('holds', 'present', 'smug')], gaze='teen2'),
              P('man1', X(1.4), 13.2, [(0, 'cross', 'smug')])], place='week'),
  S('empty', [P('man1', X(1.4), 13.2, [(0, 'slump', 'sad')], gaze='cam'), P('teen2', X(3.6), 4.6, [(0, 'idle', 'happy')]), P('pops', X(5.0), 3.7, [(0, 'idle', 'happy')]),
              P('mira', X(-2.6), -4.0, [(0, 'idle', 'happy')]), P('you', X(-1.3), -2.3, [(0, 'idle', 'happy')]), P('nana', X(Q[0][0]), Q[0][1], [(0, 'idle', 'happy')]), P('kid1', X(Q[1][0]), Q[1][1], [(0, 'idle', 'happy')]), P('woman1', X(Q[2][0]), Q[2][1], [(0, 'idle', 'happy')])], place='week'),
  S('yousee', [P('mira', X(-2.6), -4.0, [(0, 'think', 'smug'), ('everybody', 'present', 'happy')], gaze='cam'), P('you', X(-1.3), -2.3, [(0, 'idle', 'happy')], gaze='mira'),
               P('nana', X(Q[0][0]), Q[0][1], [(0, 'idle', 'happy')]), P('kid1', X(Q[1][0]), Q[1][1], [(0, 'idle', 'happy')]), P('woman1', X(Q[2][0]), Q[2][1], [(0, 'idle', 'happy')]),
               P('teen2', X(3.6), 4.6, [(0, 'idle', 'happy')]), P('pops', X(5.0), 3.7, [(0, 'idle', 'happy')]), P('man1', X(1.4), 13.2, [(0, 'slump', 'sad')])], place='week'),
  S('payoff', [P('mira', X(-2.6), -4.0, [(0, 'idle', 'happy'), ('manager', 'shrug', 'smug')]), P('nana', X(Q[0][0]), Q[0][1], [(0, 'idle', 'happy')]), P('kid1', X(Q[1][0]), Q[1][1], [(0, 'idle', 'happy')]),
               P('woman1', X(Q[2][0]), Q[2][1], [(0, 'idle', 'happy')]), P('you', X(-1.3), -2.3, [(0, 'idle', 'happy')]),
               P('man1', X(2.3), 0.35, [(0, 'idle', 'happy'), ('loudest', 'present', 'grin')], gaze='mira')], place='month'),
]
cams = [
  C('hook', 'mira', 'MS', 0, 10, 54, push=1.06), C('hook', ['mira', 'you'], 'MS', -15, 10, 56, at='please'),
  C('setup', ['teen1'], 'MS', 165, 6, 58), C('setup', 'man1', 'FS', 180, 14, 56, at='chain', move='pullpush', dur=1.2),
  C('mock', 'man1', 'FS', 30, 5, 58), C('mock', 'man1', 'CU', 15, 3, 44, at='laughs'),
  C('calm', 'mira', 'MCU', 0, 10, 48), C('calm', ['mira', 'man1'], 'MS', 10, 10, 58, at='Five'),
  C('escal', ['you', 'nana', 'kid1'], 'FS', 35, 8, 60), C('escal', ['teen2', 'pops'], 'FS', 165, 6, 63, at='grumpy', dur=1.2),
  C('empty', 'man1', 'FS', 180, 6, 58, move='pullpush', dur=1.3),
  C('yousee', 'mira', 'MS', 0, 10, 54), C('yousee', ['mira', 'you'], 'MS', -20, 10, 56, at='everybody'),
  C('payoff', ['man1', 'woman1'], 'FS', 30, 6, 58), C('payoff', 'man1', 'MCU', 15, 3, 46, at='politest'),
]
d = spec('w1_cafe_rude', "What If a Café Charged Rude People More?", 'Parables', script, shots, cams, 'calm/Ghibli Station - The Mini Vandals.mp3',
         emph=['five', 'please', 'manners', 'week', 'nobody', 'manager'],
         waivers=[{'key': 'weekb1', 'kind': 'CROP', 'why': 'one frame (f1048) where the travel out to the street starts: the doorway pair slides off the edge by design'}])
d['world'] = 'town2'; import json; json.dump(d, open('/home/claude/storykit/specs/w1_cafe_rude.json', 'w'), indent=1)
print('words', len(script.replace('[', ' [').split()) - script.count('['))
