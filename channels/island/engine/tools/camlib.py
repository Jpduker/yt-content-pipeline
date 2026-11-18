"""Island camera library (2026-11-19). Every shot's camera comes from here, never hand-typed numbers.
Vivek: "the camera feels too close, the world around the characters isn't visible". The Island's characters are small faceless
pixel sprites, so there are no face close-ups: the tightest shot of a person is MEDIUM (whole body, world around it). Objects
(a locket, a plate) get INSERT shots instead. Rules and the move-to-emotion table: skills/island-camera/SKILL.md.

    from camlib import cam
    cam('establish', at=QZ, az=-20)                    # wide, near-static: where are we
    cam('push', who='gus', az=30)                      # medium-wide, slow push on a realisation
    cam('crane', at=WRECK, az=-130, size='wide')       # rise from low to reveal the place
    cam('pull', who='gus', az=200, to='wide')          # dolly out into loneliness
    cam('locked', who='dunn', az=10, hand=.03)         # still frame; hand= adds a slight operator feel

size: 'wide' (character ~16 % of frame height) | 'mw' medium-wide (~30 %, DEFAULT) | 'm' medium (~42 %, the closest a person gets).
"""
import math
H = { 'gus': 1.9, 'dunn': 1.9, 'marlo': 1.9, 'wren': 1.8, 'stranger': 1.9, 'crane': 1.9, 'shade': 1.9, 'mabel': .6, 'pip': .6, 'rollo': .45 }
FRAC = { 'wide': .16, 'mw': .30, 'm': .42 }
ELEV = { 'wide': .46, 'mw': .30, 'm': .22 }          # camera height as a share of distance (25° / 17° / 12° down)
BAND = { 'wide': .36, 'mw': .27, 'm': .19 }          # tilt-shift sharp band: wide shots keep the world sharp
APER = { 'wide': 80, 'mw': 105, 'm': 130 }           # depth-of-field strength (lower = sharper)
LIFT = { 'wide': .10, 'mw': .16, 'm': .2 }          # aim this share of the distance in front of the subject: bodies end above the captions (y 62 %)
MOVES = ('establish', 'locked', 'creep', 'push', 'pull', 'crane', 'arc', 'truck', 'follow', 'pov')

def dist(size, who):
    return max(H.get(who, 1.9), .9) / (.8 * FRAC[size])   # portrait fov ≈ 43.5° → visible height ≈ 0.8 × distance

def cam(move, who='gus', at=None, az=0, size=None, to=None, hand=0, rack=None, at2=None, **over):
    assert move in MOVES, move
    size = size or { 'establish': 'wide', 'crane': 'wide', 'pull': 'mw' }.get(move, 'mw')
    d = dist(size, who); e = ELEV[size]
    c = { 'type': 'stage', 'bandMin': BAND[size], 'aper': APER[size], 'lookOff': [0, 0, 0], 'lift': round(d * LIFT[size], 2) }   # `at` = the subject's feet + ~1 m; lift puts the subject in the upper-middle of the frame
    if at: c['at'] = at
    if at2: c['at2'] = at2
    if move == 'establish':   # near-static wide; a 3° drift so the frame breathes
        c.update(az=[az - 1.5, az + 1.5], d=[d, d * .98], h=[d * e, d * e * .98], ease='lin')
    elif move == 'locked':    # no camera move: the scene moves (comedy, silence, a reaction, dialogue)
        c.update(az=[az, az], d=[d, d], h=[d * e, d * e])
    elif move == 'creep':     # suspense: a very slow, accelerating approach (ends 15 % closer)
        c.update(az=[az, az], d=[d, d * .85], h=[d * e, d * e * .9], ease='in')
    elif move == 'push':      # realisation / intimacy: eased push in (ends 18 % closer; never tighter than medium)
        d1 = max(d * .82, dist('m', who)); c.update(az=[az, az + 2], d=[d, d1], h=[d * e, d1 * e])
    elif move == 'pull':      # sadness / ending / scale: dolly out to `to` (default wide), rising a little
        d1 = dist(to or 'wide', who); e1 = ELEV[to or 'wide']; c.update(az=[az, az - 3], d=[d, d1], h=[d * e, d1 * e1], bandMin=BAND[to or 'wide'], aper=APER[to or 'wide'])
    elif move == 'crane':     # discovery: start low (almost ground level), rise and back off to reveal, settle
        c.update(az=[az, az + 4], d=[d * .8, d], h=[1.4, d * .55])
    elif move == 'arc':       # introduction / turning point: a limited 30–40° arc, eased
        c.update(az=[az, az + over.pop('deg', 35)], d=[d, d * .95], h=[d * e, d * e])
    elif move == 'truck':     # walk / exploration: the target travels (at → at2); camera keeps its side
        assert at and at2, 'truck needs at and at2 (start and end of the walk)'
        c.update(az=[az, az], d=[d, d], h=[d * e, d * e], ease='lin')
    elif move == 'follow':    # from behind the walker (az = behind them), gentle handheld by default
        c.update(az=[az, az], d=[d, d], h=[d * e * .8, d * e * .8], ease='lin'); hand = hand or .03
    elif move == 'pov':       # a character's view: eye height, looking at `at`
        c.update(az=[az, az + 1], d=[d, d * .97], h=[1.5, 1.5], lookOff=[0, -.2, 0], bandMin=.3)
    if hand: c['hand'] = hand
    if rack: c['rack'] = rack
    for k in ('az', 'd', 'h'): c[k] = [round(v, 2) for v in c[k]]
    c.update(over); c['move'] = move; c['size'] = size
    return c

def check(shots):
    """Rules from the camera skill, enforced before anything is voiced: returns a list of problems."""
    bad = []; prev = None
    for s in shots:
        c = s['cam']; m = c.get('move')
        if not m and not s.get('insert') and c.get('type') != 'map': bad.append(f"{s['id']}: camera not from camlib")
        if c.get('type') == 'dive': bad.append(f"{s['id']}: 'dive' close-ups are retired for people (faceless sprites); use size 'm' at most")
        if prev and m and prev.get('move') == m and prev.get('az') == c.get('az') and prev.get('at') == c.get('at'): bad.append(f"{s['id']}: same move + angle as the shot before (jump cut)")
        if c.get('az') and abs(c['az'][-1] - c['az'][0]) > 45: bad.append(f"{s['id']}: arc over 45° (no spinning)")
        prev = c
    moving = [s for s in shots if s['cam'].get('move') not in (None, 'locked', 'establish')]
    if len(moving) > .75 * len(shots): bad.append(f'{len(moving)}/{len(shots)} shots move: keep at least a quarter still (stillness → motion → stillness)')
    return bad
