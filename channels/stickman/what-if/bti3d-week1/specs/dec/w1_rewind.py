import sys, json; sys.path.insert(0, '/home/claude/storykit/specs')
from mk import P, S, C, spec
X = lambda x: round(300 + x, 2)   # cafe sits at x + 300 in town2
# you at the open end of the counter, Mira steps round it (never hidden behind the counter); a few regulars; every rewind = the whole café holds (desaturated) on a glitch
script = """
[hook] You can rewind time ten seconds, as many times as you want, and nobody else ever knows.

[setup] Spilled coffee? Rewind. Bad joke? Rewind. Every single day, you're the smoothest person in this café.

[ask] Then one morning, the barista leans over the counter. "Do you actually remember my name?" You rewind. And rewind. Twenty times.

[mid] Because every time, you say the perfect thing, and every time, she just smiles politely.

[turn] So on the twenty-first try, you stop being perfect. "Mira. I've been practising that for a month."

[payoff] She laughs, a real laugh this time. And for once, you let the moment play out.
"""
YOU = lambda seq, **k: P('you', X(0.0), -1.95, seq, gaze=k.pop('gaze', 'mira'), **k)
MIRA = lambda seq, **k: P('mira', X(1.3), -3.2, seq, gaze=k.pop('gaze', 'you'), **k)
def room(mood='neutral'):
    return [P('pops', X(-0.06), 0.14, [(0, 'idle', mood)], sit=True, gaze='nana'), P('nana', X(1.26), 0.14, [(0, 'talk', mood)], sit=True, gaze='pops'),
            P('teen1', X(-1.4), 2.02, [(0, 'idle', mood)], sit=True, gaze=[X(-1.4), 1.2, 4.0])]
shots = [
  S('hook', [YOU([(0, 'idle', 'smug')], gaze='cam'), MIRA([(0, 'idle', 'neutral')])] + room(), place='cafe'),
  S('setup', [YOU([(0, 'idle', 'neutral'), ('spilled', 'idle', 'shock'), ('rewind', 'idle', 'smug'), ('joke', 'talk', 'grin'), ('rewind#2', 'idle', 'smug'), ('smoothest', 'present', 'smug')]),
              MIRA([(0, 'present', 'happy'), ('joke', 'idle', 'neutral'), ('smoothest', 'idle', 'happy')])] + room(), place='cafe'),
  S('ask', [YOU([(0, 'idle', 'neutral'), ('name', 'idle', 'shock')]), MIRA([(0, 'idle', 'neutral'), ('leans', 'talk', 'smug'), ('name', 'cross', 'smug')])] + room(), place='cafe'),
  S('mid', [YOU([(0, 'present', 'grin'), ('politely', 'idle', 'sad')]), MIRA([(0, 'idle', 'neutral'), ('smiles', 'idle', 'happy')])] + room(), place='cafe'),
  S('turn', [YOU([(0, 'slump', 'sad'), ('stop', 'idle', 'neutral'), ('mira', 'shrug', 'happy')]), MIRA([(0, 'idle', 'neutral'), ('month', 'idle', 'surprised')])] + room(), place='cafe'),
  S('payoff', [YOU([(0, 'idle', 'surprised'), ('once', 'idle', 'happy')]), MIRA([(0, 'idle', 'grin'), ('laugh', 'present', 'grin'), ('once', 'idle', 'happy')])] + room('happy'), place='cafe'),
]
cams = [
  C('hook', 'you', 'MS', 0, 8, 52, push=1.05), C('hook', ['mira', 'you'], 'MS', -15, 10, 56, at='nobody'),
  C('setup', 'you', 'MCU', 30, 6, 48), C('setup', ['mira', 'you'], 'MS', -20, 10, 56, at='smoothest'),
  C('ask', 'mira', 'MCU', 30, 10, 48), C('ask', 'you', 'MCU', 30, 6, 48, at='rewind'), C('ask', ['mira', 'you'], 'MS', -15, 18, 60, at='twenty', dur=1.5),
  C('mid', 'you', 'MCU', 30, 6, 48), C('mid', 'mira', 'MCU', 30, 10, 48, at='smiles'),
  C('turn', 'you', 'MCU', 25, 5, 46), C('turn', 'mira', 'MCU', 30, 10, 48, at='month'),
  C('payoff', 'mira', 'MCU', 30, 10, 48), C('payoff', ['mira', 'you'], 'MS', -20, 10, 58, at='once'),
]
ALL = []   # a rewind holds everyone
d = spec('w1_rewind', 'What If You Could Rewind 10 Seconds?', 'Parables', script, shots, cams, 'calm/Floating Lanterns - The Mini Vandals.mp3',
         emph=['rewind', 'nobody', 'smoothest', 'name', 'twenty', 'politely', 'Mira', 'real', 'play'],
         freezes=[{'shot': 'setup', 'from': 'rewind', 'to': 'rewind', 'tail': 0.6, 'movers': ALL}, {'shot': 'setup', 'from': 'rewind#2', 'to': 'rewind#2', 'tail': 0.6, 'movers': ALL},
                  {'shot': 'ask', 'from': 'rewind', 'to': 'times', 'tail': 0.4, 'movers': ALL}],
         sfx=[['setup', 'rewind', 'glitch', -12], ['setup', 'rewind#2', 'glitch', -12], ['ask', 'rewind', 'glitch', -12], ['ask', 'rewind#2', 'glitch', -12], ['ask', 'twenty', 'slowmo', -14]])
d['world'] = 'town2'; json.dump(d, open('/home/claude/storykit/specs/w1_rewind.json', 'w'), indent=1)
