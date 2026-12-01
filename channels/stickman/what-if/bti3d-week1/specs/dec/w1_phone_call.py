import sys, json; sys.path.insert(0, '/home/claude/storykit/specs')
from mk import P, S, C, spec
# Busline, outside PHONE REPAIR (x 5..14, door 13.1): the young repairman (teen2) at his door; the man in the suit (man1) walks in from the east
script = """
[hook] There's a phone repair shop on our street that never charges money. It charges one phone call.

[setup] While he fixes your screen, you have to call someone you haven't spoken to in a year. On speaker. Right there at the door.

[mid] One afternoon, a man in a suit marches up. "Just fix it. I'll pay double." The repairman just shakes his head.

[turn] So the man dials, grumbling. "Hi, Dad. It's me." And then he goes very quiet.

[payoff] Forty minutes later, his phone has been fixed for ages. He's still on the call.
"""
OWN = lambda seq, **k: P('teen2', 12.2, 1.9, seq, gaze=k.pop('gaze', 'man1'), **k)
SUIT = lambda seq, **k: P('man1', 13.7, 2.3, seq, gaze=k.pop('gaze', 'teen2'), **k)
shots = [
  S('hook', [OWN([(0, 'idle', 'happy'), ('money', 'cross', 'smug'), ('call', 'present', 'grin')], gaze='cam')], place='repair'),
  S('setup', [OWN([(0, 'idle', 'happy'), ('fixes', 'think', 'neutral'), ('speaker', 'point', 'smug')], gaze='cam')], place='repair'),
  S('mid', [OWN([(0, 'idle', 'neutral'), ('double', 'idle', 'smug'), ('shakes', 'cross', 'smug')]),
            P('man1', 0, 0, [(0, 'walk', 'smug'), ('fix', 'point', 'smug'), ('double', 'present', 'smug'), ('shakes', 'idle', 'shock')], gaze='teen2', path=[(0, 17.5, 2.3), ('suit+0.4', 13.7, 2.3)])], place='repair'),
  S('turn', [OWN([(0, 'cross', 'smug'), ('quiet', 'idle', 'surprised')]), SUIT([(0, 'idle', 'smug'), ('dials', 'think', 'smug'), ('Dad', 'talk', 'neutral'), ('quiet', 'idle', 'sad')], gaze=[15.5, 1.4, 6.0])], place='repair'),
  S('payoff', [OWN([(0, 'idle', 'happy'), ('fixed', 'present', 'happy'), ('still', 'idle', 'happy')], gaze='man1'), P('man1', 14.4, 2.6, [(0, 'talk', 'happy'), ('still', 'think', 'happy')], gaze=[11.0, 1.4, 1.2])], place='later'),
]
cams = [
  C('hook', 'teen2', 'WS', 0, -6, 66, push=1.04), C('hook', 'teen2', 'MS', 10, 5, 52, at='charges#2'),
  C('setup', 'teen2', 'MCU', -10, 5, 46), C('setup', 'teen2', 'MS', 15, 6, 52, at='speaker'),
  C('mid', 'teen2', 'MS', 15, 6, 54), C('mid', ['man1', 'teen2'], 'FS', 0, 8, 60, at='suit'), C('mid', 'man1', 'MCU', 0, 4, 50, at='fix'), C('mid', 'teen2', 'MCU', -10, 5, 46, at='shakes'),
  C('turn', 'man1', 'MS', 20, 6, 54), C('turn', 'man1', 'MCU', 20, 4, 46, at='quiet', dur=2.0),
  C('payoff', ['man1', 'teen2'], 'FS', -70, 12, 60, push=1.05),
]
d = spec('w1_phone_call', 'What If a Repair Shop Charged One Phone Call?', 'Parables', script, shots, cams, 'calm/Floating Lanterns - The Mini Vandals.mp3',
         emph=['money', 'call', 'year', 'speaker', 'double', 'Dad', 'quiet', 'forty', 'still'])
d['world'] = 'town2'; json.dump(d, open('/home/claude/storykit/specs/w1_phone_call.json', 'w'), indent=1)
