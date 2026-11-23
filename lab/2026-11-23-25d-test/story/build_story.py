"""2.5D diorama TEST (lab-25d): O34's opening (L001-L007, ~31 s) on the diorama street. Same v3.3 characters and colours;
new: 3D houses with roofs, perspective cobbles, lamps that light the floor and throw character shadows, fog between depths, tilt-shift band + bloom."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../library/styles/growkaz-ifverse/lab-25d/tools'))
from story_lib import *
TS = dict(band=[.45, .67], blur=18, bloom=.34, feather=.1)
D = dict(set='dio', so=dict(lamps=[640, 1380], bench=1080, benchS=2.0, stop=760), tshift=TS, lightX=-1, vx=960)
FZ = dict(freeze=True, hero='YOU')
BIRDS = [dict(k='pigeon', x=880, y=-640, f=1, r=.15), dict(k='pigeon', x=1060, y=-700, f=-1, r=-.1), dict(k='pigeon', x=1180, y=-600, f=1, r=.2)]
YB, NB = 975, 1195
sY = lambda pose, expr, **k: who('YOU', YB, pose, expr, dy=-30, **k)
sN = lambda pose, expr, **k: who('NANA', NB, pose, expr, f=-1, dy=-30, seed=3, **k)
# very high, very far, slow push: the whole street as a toy
sh('L001', 'scene', 'fade', **D, **FZ, cam=[[1000, 470, .62], [1000, 500, .72]], hookText='THE WORLD FREEZES AT 6:47', floaters=BIRDS,
   who=[who('YOU', 900, 'stand', [[0, 'surprised'], ['L001:6', 'scared']], s=1.05), who('KAI', 1130, 'standPhone', 'neutral', f=-1, grey=1, s=1.05)], sfx=[(0, 'freeze', -8)])
sh('L002', 'scene', **D, cam=[[960, 580, 1.15], [990, 580, 1.2]], who=[who('YOU', 960, 'stand', 'determined', look=[.4, 0])])
# lateral tracking, camera leading
sh('L003', 'scene', 'whip', **D, **FZ, cam=[[820, 520, .75], [1040, 520, .75]], who=[who('YOU', 0, 'walk', 'thinking', walk=[760, 1040, 0, .9], s=1.05), who('KAI', 1160, 'standPhone', 'neutral', f=-1, grey=1, s=1.05)])
sh('L003:10', 'scene', **D, **FZ, cam=[[980, 380, 1.0], [980, 340, 1.08]], floaters=BIRDS, who=[who('YOU', 940, 'stand', 'awe', look=[0, -1])])
sh('L004', 'scene', **D, **FZ, cam=[[1060, 500, .7], [1060, 510, .78]], who=[who('YOU', 880, 'wave', 'nervous', s=1.05), who('KAI', 1080, 'standPhone', 'neutral', f=-1, grey=1, s=1.05), who('NANA', 1260, 'sitSmall', 'neutral', f=-1, dy=-20, seed=3, s=1.05)])
# medium-high 3/4, near-static drift: two figures on one stage
sh('L005', 'scene', 'dip', **D, cam=[[1085, 580, 1.12], [1095, 580, 1.15]], who=[sY('sitSmall', 'determined', f=-1, look=[-.5, -.3]), sN('sitSmall', 'neutral', look=[-.6, -.5])],
   pops=[dict(t='6:46', at='L005:8', c='gold', x=.5, y=.22, sz=120)])
sh('L006', 'scene', **D, cam=[[1085, 580, 1.15], [1085, 580, 1.17]], who=[sY('sitUp', 'worried', f=-1, look=[-.5, -.3]), sN('sitSmall', 'neutral', look=[-.6, -.5])], pops=[dict(t='6:47', at='L006:0', c='gold', x=.5, y=.22, sz=140)])
sh('L006:1', 'scene', 'flash', **D, **FZ, awake=['NANA'], cam=[[1085, 580, 1.15], [1085, 580, 1.2]], floaters=BIRDS, who=[sY('sitUp', 'scared', f=-1, look=[-.5, -.3]), sN('sitSmall', 'neutral', look=[-.6, -.5])], sfx=[(0, 'freeze', -6)])
# dive low and close: the toy world gets personal
sh('L007', 'scene', **D, **FZ, awake=['NANA'], cam=[[1100, 600, 1.2], [1150, 610, 1.4]],
   who=[sY('sitUp', [[0, 'scared'], ['L007:9', 'surprised']], look=[[0, [-.4, -.2]], ['L007:4', [.7, 0]]], f=[[0, -1], ['L007:4', 1]]),
        sN([[0, 'sitSmall'], ['L007:9', 'sitUp']], [[0, 'neutral'], ['L007:9', 'relief'], ['L007:11', 'smile']], look=[-.6, -.5])])
finish('2.5D test: Everyone Froze for 5 Seconds', motif='num', tail=1.2, music=[(0, 'L005', 'mystery', .32), ('L005', None, 'calm', .3)])
