"""TEST 2 (2026-11-19): S21 'The boat that belonged to nobody', the first Short shot entirely from the camera library
(camlib.py + skills/island-camera). Vivek on S20 v5: "much better", but "too close, the world around them isn't visible".
So: no face close-ups (faceless sprites), medium-wide by default, a wide to open every place, inserts only for objects,
stillness between the moves. Usage: s21t.py <out_root>"""
import sys, os, json
from island_common import *
from camlib import cam, check
ROOT = sys.argv[1]
GUS_IN, GUS_AT, DUNN_AT = [3.6, 14.4], [7.4, 12.6], [9.6, 12.2]
DESK = [8.5, 1.9, 12.4]                     # between them: the target of the two-shots
ROCK_G = [10.0, -44.4]; WRECK = [11.0, 1.8, -46.0]
def hard(**k): k.setdefault('min', .8); k.setdefault('cut', 'hard'); k.setdefault('lead', .25); k.setdefault('tail', .2); return k
gus = lambda **o: dict({ 'at': GUS_AT, 'pose': 'idle', 'face': 'r', 'lit': 0 }, **o)
dunn = lambda **o: dict({ 'at': DUNN_AT, 'pose': 'idle', 'face': 'l' }, **o)
S = dict(code='S21', day='2026-11-26', slot=1, title='The boat that belonged to nobody', hook='The wrecked boat had a name. Dunn had been hiding it.',
  ask='A boat named for a keeper, crewed by nobody. What was it carrying?', music={ 'mood': 'mystery' }, shots=[
  # 1 ESTABLISH · where are we: the harbour by day, wide and nearly still; Gus walks in from the left (the hook plate sits over this)
  shot('harbour', 'day', cam('establish', at=[7.0, 1.8, 13.2], az=-62), { 'gus': gus(at=GUS_IN, to=GUS_AT, walk=[.6, 5.6], pose='walk', hero=1), 'dunn': dunn(tag=False) },
       [L('n1', 'Gus walked into the harbour at first light, the locket in his fist.', pause=.3)], lead=1.4, tail=.2),
  # 2 LOCKED two-shot · Dunn looks up: the scene moves, the camera doesn't
  shot('dunn', 'day', cam('locked', at=DESK, az=-48, lift=3.0), { 'dunn': dunn(hero=1, poses=[[.9, 'idle']]), 'gus': gus() },
       [L('n2', 'Dunn, the harbour master, saw him coming and stopped writing.', pause=.3)], **hard()),
  # 3 PUSH · Gus holds out the locket (realisation for Dunn): medium-wide → medium, from Gus's side
  shot('held', 'day', cam('push', who='gus', at=[8.3, 1.6, 12.5], az=-34, size='mw'), { 'gus': gus(hero=1, pose='fwd'), 'dunn': dunn() },
       [L('n3', 'Gus held out the locket, and said nothing.', pause=.3)], **hard()),
  # 4 LOCKED wide · the silence (a comic beat: hold still, let the line land)
  shot('silence', 'day', cam('locked', at=DESK, az=-30, size='wide'), { 'gus': gus(pose='fwd'), 'dunn': dunn(hero=1) },
       [L('n4', 'It worked better than shouting.', pause=.5)], **hard()),
  # 5 CREEP · Dunn gives in: a slow suspense approach while he takes out the plate
  shot('drawer', 'day', cam('creep', who='dunn', at=[9.6, 1.9, 12.2], az=-12), { 'dunn': dunn(hero=1, poses=[[1.4, 'point']]), 'gus': gus(pose='look') },
       [L('n5', 'Dunn sighed, unlocked a drawer, and took out a brass plate.', pause=.3)], **hard()),
  # 6 LOCKED reverse two-shot · Dunn talks (dialogue = static coverage)
  shot('nocrew', 'day', cam('locked', at=[8.5, 1.6, 12.4], az=-104, lift=3.0), { 'dunn': dunn(hero=1, pose='point'), 'gus': gus(pose='look') },
       [L('d1', 'No owner. No port. No crew. Just a name, painted on the bow.', dlg='DUNN', pause=.3)], **hard()),
  # 7 INSERT · the plate (objects get the close-ups)
  shot('plate', 'day', { 'type': 'stage', 'at': DESK, 'az': [-104, -104], 'd': [9, 9], 'h': [3, 3] }, { 'dunn': dunn(), 'gus': gus() },
       [L('d2', 'She was called the Keeper’s Daughter.', dlg='DUNN', pause=.6)], insert='plate', **hard()),
  # 8 PULL · Gus alone with it: dolly out, the harbour grows around him
  shot('sister', 'day', cam('pull', who='gus', at=[7.4, 1.9, 12.6], az=-96), { 'gus': gus(hero=1, pose='look', face='l'), 'dunn': dunn() },
       [L('n6', 'Gus never had a sister.', pause=.5)], **hard(min=2.6)),
  # 9 CRANE · the north rocks and the wreck, revealed from ground level (time cut: a dip)
  shot('rocks', 'day', cam('crane', at=[10.6, 1.8, -45.4], az=-128), { 'gus': gus(at=ROCK_G, face='r', hero=1, pose='look') },
       [L('n7', 'His mother was the keeper’s only daughter.', pause=.4)], props=['wreck'], lead=.5, tail=.2),
  # 10 PULL to wide · the sea that took her; holds still under the question and the outro
  shot('sea', 'day', cam('pull', who='gus', at=[10.3, 1.9, -45.0], az=-104, to='wide'), { 'gus': gus(at=ROCK_G, face='r', hero=1, pose='look') },
       [L('n8', 'And she was lost at sea, the night he was born.', pause=1.0)], props=['wreck'], **hard(tail=1.0)),
])
bad = check(S['shots'])
if bad: print('CAMERA RULES:', *bad, sep='\n  '); sys.exit(1)
S['thumb'] = 'a brass boat plate reading THE KEEPER’S DAUGHTER on a harbour master’s desk, a lighthouse keeper in the doorway'; S['thumbText'] = 'HIS MOTHER’S BOAT?'
S['label'] = "THE KEEPER'S ISLAND · 21"; S['outro'] = 'lamp'; S['next'] = { 'part': 22, 'title': 'Marlo saw two lights', 'when': 'TONIGHT' }
d = os.path.join(ROOT, '2026-11-26-s21-boat-nobody-t1'); os.makedirs(os.path.join(d, 'voices'), exist_ok=True)
json.dump(S, open(os.path.join(d, 'short.json'), 'w'), indent=1, ensure_ascii=False); print(d)
