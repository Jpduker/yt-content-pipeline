import sys, json; sys.path.insert(0, '/home/claude/storykit/specs')
from mk import P, S, C, spec
# Busline, outside BOOKS (x 23..32, door 31.1): Nana is the owner at her window; customers tell their story at the door; the boy (kid1) returns grown up (you)
script = """
[hook] There's a bookshop on our street where you can't pay with money. You pay with a story.

[setup] A true one, told out loud at the door. Funny, sad, embarrassing, it doesn't matter. The owner listens, nods, and hands you a book.

[mid] One day, a little boy comes in with nothing. "I don't have a story. Nothing ever happens to me."

[turn] The owner hands him a book anyway. "Then pay me later."

[payoff] Twenty years later, he comes back, holding a book of his own. On the first page, it says: "For the lady who let me pay later."
"""
OWN = lambda seq, **k: P('nana', 28.0, 1.9, seq, gaze=k.pop('gaze', 'teen1'), **k)
shots = [
  S('hook', [OWN([(0, 'idle', 'happy'), ('story', 'present', 'smug')], gaze='cam')], place='books'),
  S('setup', [OWN([(0, 'idle', 'happy'), ('listens', 'idle', 'happy'), ('nods', 'idle', 'happy'), ('hands', 'present', 'happy')]),
              P('teen1', 0, 0, [(0, 'walk', 'neutral'), ('loud', 'talk', 'grin'), ('sad', 'talk', 'sad'), ('embarrassing', 'shrug', 'shock'), ('hands', 'idle', 'happy')], gaze='nana', path=[(0, 33.0, 2.3), ('true', 29.4, 2.3)])], place='books'),
  S('mid', [OWN([(0, 'idle', 'neutral'), ('nothing', 'idle', 'surprised')], gaze='kid1'),
            P('kid1', 0, 0, [(0, 'walk', 'neutral'), ('have', 'slump', 'sad'), ('nothing#2', 'shrug', 'sad')], gaze='nana', path=[(0, 33.0, 2.3), ('boy', 29.3, 2.3)])], place='books'),
  S('turn', [OWN([(0, 'idle', 'happy'), ('hands', 'present', 'happy'), ('later', 'idle', 'smug')], gaze='kid1'), P('kid1', 29.3, 2.3, [(0, 'idle', 'sad'), ('hands', 'idle', 'surprised'), ('later', 'bounce', 'happy')], gaze='nana')], place='books'),
  S('payoff', [OWN([(0, 'idle', 'neutral'), ('holding', 'idle', 'surprised'), ('page', 'idle', 'happy')], gaze='you'),
               P('you', 0, 0, [(0, 'walk', 'neutral'), ('holding', 'present', 'happy'), ('later', 'idle', 'happy')], gaze='nana', path=[(0, 33.0, 2.3), ('back', 29.4, 2.3)])], place='later'),
]
cams = [
  C('hook', 'nana', 'WS', 0, -6, 66, push=1.04), C('hook', 'nana', 'MS', 10, 5, 52, at='pay'),
  C('setup', ['teen1', 'nana'], 'FS', 0, 8, 60), C('setup', 'teen1', 'MCU', 0, 4, 50, at='funny'), C('setup', 'nana', 'MCU', -10, 5, 46, at='listens'),
  C('mid', 'nana', 'MS', 15, 6, 54), C('mid', 'kid1', 'MCU', 0, 4, 52, at='have'),
  C('turn', 'nana', 'MCU', -10, 5, 46), C('turn', 'kid1', 'MCU', 0, 4, 52, at='later'),
  C('payoff', 'nana', 'MS', 10, 6, 52), C('payoff', 'you', 'MCU', 0, 4, 50, at='holding'), C('payoff', ['nana', 'you'], 'MS', 30, 6, 56, at='first', dur=2.0),
]
d = spec('w1_bookshop', 'What If a Bookshop Let You Pay With a Story?', 'Parables', script, shots, cams, 'calm/Floating Lanterns - The Mini Vandals.mp3',
         emph=['money', 'story', 'true', 'nothing', 'anyway', 'later', 'twenty', 'own', 'later'])
d['world'] = 'town2'; json.dump(d, open('/home/claude/storykit/specs/w1_bookshop.json', 'w'), indent=1)
