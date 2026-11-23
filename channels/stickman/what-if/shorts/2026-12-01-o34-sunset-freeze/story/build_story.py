"""O34 shot list (A6 Amber Noir style TEST, 9:16). Street at dusk, low sun on the left (key light from screen-left), a long bench.
The freeze stops everyone except YOU and NANA; frozen people go grey. Payoff: her husband's memory on the bench, then both watch the sun."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../../../library/styles/growkaz-ifverse/v3.2/tools'))
from story_lib import *
SO = dict(variant='dusk', sunset=True, park=True, openSky=True, sun=-120, sunY=400, bench=1080, benchS=2.0, stop=780)
SD = dict(set='street', so=SO, lightX=-1)
SV = dict(set='street', so=dict(SO, van=470), lightX=-1)
FZ = dict(freeze=True, hero='YOU')
BIRDS = [dict(k='pigeon', x=820, y=-640, f=1, r=.15), dict(k='pigeon', x=1010, y=-720, f=-1, r=-.1), dict(k='pigeon', x=1130, y=-600, f=1, r=.2)]
YB, NB = 975, 1195          # seats on the bench (220 apart)
def sitY(x, pose, expr, **k): return who('YOU', x, pose, expr, dy=-30, **k)
def sitN(x, pose, expr, **k): return who('NANA', x, pose, expr, f=-1, dy=-30, seed=3, **k)

# HOOK
sh('L001', 'scene', **SD, **FZ, cam=push([1020, 600, 1.1], .1), vx=960, hookText='THE WORLD FREEZES AT 6:47', floaters=BIRDS,
   who=[who('YOU', 930, 'stand', [[0, 'surprised'], ['L001:6', 'scared']], look=[[0, [-.6, -.3]], ['L001:6', [.6, -.2]]]), who('KAI', 1160, 'standPhone', 'neutral', f=-1, grey=1)], sfx=[(0, 'freeze', -8)])
sh('L002', 'face', **SD, who='YOU', expr='determined', side=1, look=[.3, 0], bgCam=[960, 520, 1.4])
# ACT 1
sh('L003', 'scene', 'whip', **SV, **FZ, cam=push([900, 600, 1.1], .08), vx=960, who=[who('YOU', 0, 'walk', 'thinking', walk=[760, 1020, 0, .9]), who('KAI', 1100, 'standPhone', 'neutral', f=-1, grey=1)])
sh('L003:10', 'scene', **SD, **FZ, cam=[[960, 420, 1.15], [960, 380, 1.2]], vx=960, floaters=BIRDS, who=[who('YOU', 900, 'stand', 'awe', look=[0, -1])])
sh('L003:15', 'scene', **SV, **FZ, cam=push([660, 600, 1.15], .06), vx=960, who=[who('YOU', 860, 'point', 'confused', f=-1)])
sh('L004', 'scene', **SD, **FZ, cam=push([1045, 600, 1.1], .1), vx=960, who=[who('YOU', 840, 'wave', 'nervous'), who('KAI', 1040, 'standPhone', 'neutral', f=-1, grey=1),
   sitN(1250, 'sitSmall', 'neutral', look=[-.6, -.4])])
# the bus stop, one minute before
sh('L005', 'scene', 'dip', **SD, cam=push([1085, 600, 1.15], .08), vx=960, who=[sitY(YB, 'sitSmall', 'determined', f=-1, look=[[0, [.4, 0]], ['L005:8', [-.5, -.3]]]), sitN(NB, 'sitSmall', 'neutral', look=[-.6, -.5])],
   pops=[dict(t='6:46', at='L005:8', c='gold', x=.5, y=.22, sz=120)])
sh('L006', 'scene', **SD, cam=push([1085, 600, 1.15], .04), vx=960, who=[sitY(YB, 'sitUp', 'worried', f=-1, look=[-.5, -.3]), sitN(NB, 'sitSmall', 'neutral', look=[-.6, -.5])],
   pops=[dict(t='6:47', at='L006:0', c='gold', x=.5, y=.22, sz=140)])
sh('L006:1', 'scene', 'flash', **SD, **FZ, awake=['NANA'], cam=push([1085, 600, 1.15], .05), vx=960, floaters=BIRDS,
   who=[sitY(YB, 'sitUp', 'scared', f=-1, look=[-.5, -.3]), sitN(NB, 'sitSmall', 'neutral', look=[-.6, -.5])], sfx=[(0, 'freeze', -6)])
# the reveal
sh('L007', 'scene', **SD, **FZ, awake=['NANA'], cam=push([1085, 590, 1.18], .12), vx=960,
   who=[sitY(YB, 'sitUp', [[0, 'scared'], ['L007:9', 'surprised']], look=[[0, [-.4, -.2]], ['L007:4', [.7, 0]]], f=[[0, -1], ['L007:4', 1]]),
        sitN(NB, [[0, 'sitSmall'], ['L007:9', 'sitUp']], [[0, 'neutral'], ['L007:9', 'relief'], ['L007:11', 'smile']], look=[-.6, -.5])])
sh('L007:12', 'scene', **SD, **FZ, awake=['NANA'], cam=push([1085, 560, 1.0], .06), vx=960, floaters=BIRDS,
   who=[sitY(YB, 'sitSmall', 'surprised', look=[.7, 0]), sitN(NB, 'sitSmall', 'smile', look=[-.7, -.5])])
sh('L008', 'face', **SD, **FZ, who='YOU', expr='shocked', side=1, look=[.4, 0], bgCam=[1080, 520, 1.4])
sh('L009', 'face', **SD, **FZ, who='NANA', expr='tender', side=-1, nod=True, look=[-.6, -.5], bgCam=[1180, 520, 1.4])
# payoff: the memory (not frozen), then both watch the sun
sh('L010', 'scene', 'dip', **SD, cam=push([1085, 590, 1.15], .1), vx=960,
   who=[who('POPS', YB, 'sitTalk', 'smile', dy=-30, seed=2, fade=[[0, 1], [.2, .35]], look=[-.6, -.4]), sitN(NB, 'sitSmall', [[0, 'tender'], ['L010:9', 'laugh']], look=[[0, [-.6, -.4]], ['L010:9', [.6, 0]]])])
sh('L011', 'scene', **SD, **FZ, awake=['NANA'], cam=push([1085, 570, 1.0], .1), vx=960, floaters=BIRDS,
   who=[sitY(YB, 'sitSmall', [[0, 'surprised'], ['L011+0.2', 'tender']], f=[[0, 1], ['L011+0.2', -1]], look=[[0, [.6, 0]], ['L011+0.2', [-.6, -.4]]]), sitN(NB, 'sitSmall', 'tearsmile', look=[-.7, -.5])],
   ask=dict(text='Who would you freeze the world for?', at='L011+0.4'))
finish('Everyone Froze for 5 Seconds. Except Him and the Person Who Did It.', motif='num', tail=2.4,
       music=[(0, 'L005', 'mystery', .32), ('L005', 'L009', 'calm', .3), ('L009', None, 'sad', .36)])
