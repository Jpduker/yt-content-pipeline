"""O30 (v3.3, 9:16). Blackout = dark FX with YOUR face as the only light."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../../../library/styles/growkaz-ifverse/v3.3/tools'))
from story_lib import *
F = lambda who='YOU', side=1, bg=(960, 520, 1.5), **k: dict(who=who, side=side, bgCam=list(bg), **k)
V = dict(vx=960)
HL = dict(set='hall'); LF = dict(set='lift'); GL = '#fff1b8'
sh('L001', 'scene', 'fade', **HL, **V, hookText='MY POWER: NIGHT LIGHT', cam=push([960, 600, 1.15], .1), who=[who('LILA', 820, 'cheer', 'joy', dy=-160, seed=2), Y(1060, 'shrug', 'flat', f=-1)])
sh('L002', 'scene', **HL, **V, dark=dict(light='YOU', r=280, amt=.75), cam=push([960, 600, 1.3], .1), who=[Y(960, 'shrug', 'flat', aura=GL)])
sh('L003', 'scene', 'whip', **HL, **V, cam=[[960, 560, 1.05], [960, 560, 1.1]], who=[who('LILA', 860, 'pointUp', 'joy', dy=-200, seed=2), Y(1080, 'stand', 'flat', f=-1, aura=GL)])
sh('L004', 'scene', **HL, **V, cam=push([960, 600, 1.15], .08), who=[who('X1', 800, 'point', 'laugh', seed=3), Y(1000, 'stand', 'sad', aura=GL), who('X2', 1180, 'sitLaugh', 'laugh', f=-1, seed=4)], chairs=[[1180, -1]])
sh('L005', 'scene', 'whip', **LF, **V, cam=push([960, 600, 1.1], .1), who=[who('X1', 780, 'stand', 'neutral', seed=3), Y(960, 'stand', 'neutral'), who('KID', 1140, 'stand', 'neutral', f=-1, s=1.15)], sfx=[('L005:5', 'glitch', -6)])
sh('L006', 'scene', **LF, **V, dark=dict(amt=1), cam=push([960, 600, 1.1], .06), who=[who('X1', 780, 'handsOnHead', 'scared', seed=3), Y(960, 'stand', 'scared'), who('KID', 1140, 'stand', 'cry', f=-1, s=1.15)], sfx=[(0, 'hit', -8), ('L006:2', 'stinger', -10)])
sh('L007', 'scene', **LF, **V, dark=dict(amt=.96), cam=push([1140, 620, 1.3], .06), who=[who('KID', 1140, 'stand', 'cry', f=-1, s=1.15)])
sh('L008', 'scene', **LF, **V, dark=dict(amt=.96), cam=push([960, 600, 1.2], .06), who=[who('LILA', 960, 'shrug', 'worried', seed=2)])
sh('L009', 'scene', **LF, **V, dark=dict(light='YOU', r=420), cam=push([1040, 600, 1.15], .1), who=[Y(960, 'stand', 'determined', aura=GL), who('KID', 1140, 'stand', 'teary', f=-1, s=1.15)], sfx=[(.3, 'powerup', -8)])
sh('L010', 'scene', **LF, **V, dark=dict(light='YOU', r=520), cam=push([1040, 600, 1.15], .1), who=[Y(960, 'reach', 'tender', aura=GL), who('KID', 1120, 'reach', 'relief', f=-1, s=1.15)])
sh('L011', 'scene', 'whip', **HL, **V, dark=dict(light='YOU', r=480), cam=[[900, 600, 1.05], [1050, 600, 1.1]], who=[Y(0, 'stand', 'determined', walk=[800, 1100, 0, 1], aura=GL), who('KID', 0, 'stand', 'smile', walk=[640, 940, 0, 1], s=1.15)])
sh('L012', 'scene', **HL, **V, dark=dict(light='YOU', r=520), cam=[[1000, 600, 1.2], [1000, 600, 1.22]], who=[Y(1100, 'stand', 'tearsmile', f=-1, aura=GL), who('KID', 900, 'cheer', 'joy', s=1.15)], ask=dict(text="What's YOUR useless superpower?", at='L012+0.1'))
finish('His Superpower Was Useless. Until the Lights Went Out.', motif='num', tail=2.4, music=[(0, 'L004+', 'playful', .36), ('L005', 'L008+', 'tension', .32), ('L009', None, 'hopeful', .36)])
