"""O42 (v3.3, 9:16). Copies = the hero's head on many outfits; each tally is one pop on the scene (37-1, 18-19, 38-0)."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../../../library/styles/growkaz-ifverse/v3.3/tools'))
from story_lib import *
F = lambda who='YOU', side=1, bg=(960, 520, 1.5), **k: dict(who=who, side=side, bgCam=list(bg), **k)
V = dict(vx=960)
FL = dict(set='flat')
CO = lambda e='smile', pose='cheer': [who(i, x, pose, e, f, seed=s) for i, x, f, s in [('YOU_CHEF', 760, 1, 2), ('YOU_STAR', 960, 1, 3), ('YOU_TOKYO', 1160, -1, 4)]]
sh('L001', 'scene', 'fade', **FL, **V, hookText='37 COPIES OF ME', cam=push([960, 600, 1.15], .1), who=[Y(860, 'stand', 'confused'), who('YOU_CARD', 1080, 'wave', 'smile', f=-1, seed=5)])
sh('L002', 'scene', **FL, **V, cam=[[960, 600, 1.0], [960, 600, 1.05]], who=CO('smirk', 'crossArms'))
sh('L003', 'scene', 'whip', **FL, **V, cam=[[960, 600, 1.0], [960, 600, 1.02]], who=CO('joy', 'cheer'), pops=[dict(t='37 - 1', at='L003:3', c='gold', x=.5, y=.22, sz=110)], sfx=[('L003:3', 'cheer', -12)])
sh('L003:6', 'scene', **FL, **V, cam=push([960, 600, 1.3], .1), who=[who('YOU_FIT', 960, 'crossArms', 'flat', seed=6)])
sh('L004', 'scene', 'whip', **FL, **V, cam=[[960, 600, 1.0], [960, 600, 1.02]], who=CO('angry', 'point'), floaters=[dict(k='paper', x=960, y=-300)], sfx=[(.3, 'hit', -12)])
sh('L005', 'scene', 'dip', **FL, **V, cam=push([960, 600, 1.25], .1), who=[Y(960, 'standPhone', 'thinking', look=[0, .5])])
sh('L006', 'scene', 'whip', **FL, **V, cam=[[960, 600, 1.0], [960, 600, 1.02]], who=CO('angry', 'pointBoth'), pops=[dict(t='18 - 19', at='L006:0', c='red', x=.5, y=.22, sz=110)], floaters=[dict(k='paper', x=1040, y=-360)], sfx=[('L006:12', 'whoosh', -8)])
sh('L007', 'scene', 'flash', **FL, **V, cam=push([960, 600, 1.3], .1), who=[Y(960, 'standPhone', 'surprised', look=[0, .5])], sfx=[(0, 'phonering', -8)])
sh('L008', 'scene', **FL, **V, cam=[[960, 600, 1.0], [960, 600, 1.02]], who=CO('shocked', 'reach'))
sh('L009', 'scene', **FL, **V, cam=push([960, 600, 1.1], .08), who=CO('joy', 'pointUp'), pops=[dict(t='38 - 0', at='L009:0', c='gold', x=.5, y=.22, sz=110)])
sh('L010', 'scene', **FL, **V, cam=[[960, 600, 1.25], [960, 600, 1.27]], who=[Y(960, 'standPhone', 'joy')], ask=dict(text='Which version of YOU picks up?', at='L010+0.1'))
finish('Every Choice Makes Another You. His Copies Started Voting.', motif='num', tail=2.4, music=[(0, 'L004+', 'playful', .4), ('L005', 'L006+', 'playful', .34), ('L007', None, 'hopeful', .34)])
