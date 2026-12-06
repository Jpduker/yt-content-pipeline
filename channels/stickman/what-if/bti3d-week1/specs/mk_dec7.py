#!/usr/bin/env python3
"""BTI 3D, week of Mon 7 Dec - Sun 13 Dec 2026: seven Shorts (one a day). Writes specs/<id>.json for ifv_build.py.
World 'bti2:<sets>' = BTI worlds v2 (street = Busline at x 0, cafe x 300, park x 600, home x 900, hosp x 1200, school x 1500, roof x 1800).
Every shot picks an amber time-of-day preset ("tod"); interiors use the *In variants (no falling snow indoors).
Place labels are arbitrary: a new label = a hard cut (the engine's one-camera-per-place rule), so a set can be re-staged with a cut.
usage: [ONLY=id1,id2] python3 specs/mk_dec7.py   (then python3 src/engine/tools/ifv_build.py specs/<id>.json for each)"""
import json, os
OUT = os.path.dirname(os.path.abspath(__file__))
PARK, HOME, HOSP, SCHOOL, ROOF, CAFE = 600, 900, 1200, 1500, 1800, 300


def P(who, at=None, seq=(('0', 'idle', 'neutral'),), gaze=None, **kw):
    d = {'who': who, 'seq': [[0 if s[0] == '0' else s[0], s[1], s[2]] for s in seq]}
    if at is not None: d['at'] = list(at)
    if gaze is not None: d['gaze'] = gaze
    d.update(kw); return d


def C(shot, subj, size, az, el, fov, **kw):
    d = {'shot': shot, 'subj': subj, 'size': size, 'az': az, 'el': el, 'fov': fov}; d.update(kw); return d


def S(name, place, people, props=None):
    d = {'name': name, 'place': place, 'people': people}
    if props: d['props'] = props
    return d


def save(spec):
    only = os.environ.get('ONLY')   # ONLY=d11_cup_notes rewrites just that spec (the build writes auto-fixed cameras back into the JSON)
    if only and spec['id'] not in only.split(','): return
    spec.setdefault('voice', {'voice': 'am_michael', 'speed': 1.0})
    json.dump(spec, open(os.path.join(OUT, spec['id'] + '.json'), 'w'), indent=1)
    print('wrote', spec['id'])


# ---------------------------------------------------------------- Mon 7 Dec: Ten Frozen Seconds (The Worst Power)
# Worlds: the flat kitchen at dawn -> the Busline crosswalk (x 22-26) at midday. Freeze = the engine's time stop (world desaturates, music drops).
H = HOME
save({'id': 'd07_frozen_seconds', 'title': 'What If You Got 10 Seconds of Frozen Time a Day?', 'series': 'The Worst Power', 'world': 'bti2:street,home',
 'script': "[hook] Every morning, you wake up with ten seconds of frozen time. Use them, or lose them at midnight.\n\n"
           "[setup] So you save them. Coffee spills? You let it spill. Late for the bus? You run.\n\n"
           "[mock] On the street, Jax laughs at you. \"Ten whole seconds a day, and you've never used one?\"\n\n"
           "[freeze] Then a ball bounces into the road. A little girl runs after it. And a car turns the corner.\n\n"
           "[walk] Everything stops. You walk into the frozen street, lift her back to the curb, and roll the ball to her feet.\n\n"
           "[payoff] Time starts again. The car rolls past. She never knows. Jax just stares. \"Okay. Worth it.\" Would you have used them sooner?",
 'emph': ['ten', 'midnight', 'save', 'never', 'car', 'stops', 'feet', 'worth'],
 'shots': [
  S('hook', 'kitchen', [P('you', (H - 1.6, -3.4), (('0', 'idle', 'neutral'), ('ten', 'eureka', 'surprised'), ('midnight', 'think', 'neutral')), 'cam')],
    [{'kind': 'cup', 'at': [H - 1.4, 0.97, -4.45]}]),
  S('setup', 'kitchen', [P('you', None, (('0', 'idle', 'neutral'), ('spills', 'shrug', 'smirk'), ('run', 'walk', 'worried')), 'cam',
      path=[[0, H - 1.6, -3.4], ['run', H - 1.6, -3.4], ['run+0.8', H - 1.4, 0.2], ['run+2.2', H - 6.0, 0.9]], pace=1.9)],
    [{'kind': 'cup', 'path': [[0, H - 1.4, 0.97, -4.45], ['spills', H - 1.35, 0.97, -4.4], ['spills+0.5', H - 1.2, 0.04, -3.85]]}]),
  S('mock', 'street', [P('you', (19.6, 2.7), (('0', 'idle', 'neutral'), ('never', 'shrug', 'neutral')), 'jax'),
                       P('jax', (20.7, 3.0), (('0', 'talk', 'grin'), ('used', 'point', 'smirk')), 'you'),
                       P('girlF', (24.0, 3.0), (('0', 'bounce', 'happy'),), 'momF'), P('momF', (25.3, 2.4), (('0', 'idle', 'happy'),), 'girlF')],
    [{'kind': 'ball', 'at': [24.35, 0.12, 3.3]}]),
  S('freeze', 'street', [P('you', (19.6, 2.7), (('0', 'idle', 'neutral'), ('car', 'idle', 'shock')), [24, 1.0, 6.6]),
                         P('jax', (20.7, 3.0), (('0', 'idle', 'neutral'), ('runs', 'idle', 'surprised')), [24, 1.0, 6.6]),
                         P('girlF', None, (('0', 'idle', 'surprised'), ('runs', 'walk', 'happy')), [24, 0.3, 7.2], path=[[0, 24.0, 3.0], ['runs', 24.0, 3.0], ['corner', 24.1, 6.7]]),
                         P('momF', (25.3, 2.4), (('0', 'idle', 'neutral'), ('runs', 'point', 'shock')), 'girlF')],
    [{'kind': 'ball', 'path': [[0, 24.35, 0.12, 3.3], ['bounces', 24.4, 0.6, 4.6], ['bounces+0.5', 24.5, 0.12, 6.0], ['runs', 24.6, 0.12, 7.3]]},
     {'kind': 'car', 'path': [[0, -14.0, 0, 7.6], ['turns', -6.0, 0, 7.6], ['corner+0.4', 17.6, 0, 7.6]]}]),
  S('walk', 'street', [P('you', None, (('0', 'walk', 'neutral'), ('lift', 'push', 'neutral'), ('roll', 'present', 'happy')), 'girlF',
                         path=[[0, 19.6, 2.7], ['walk', 19.6, 2.7], ['into', 20.9, 1.9], ['street', 22.6, 3.7], ['lift', 23.6, 6.4], ['lift+0.3', 23.6, 6.4], ['curb', 23.0, 3.7]], pace=1.8),
                       P('girlF', (24.1, 6.7), (('0', 'idle', 'surprised'),), [24, 0.3, 7.2], carry={'by': 'you', 'from': 'lift+0.3', 'dx': 0.55, 'dy': 0}),
                       P('jax', (20.7, 3.0), (('0', 'idle', 'surprised'),), [24, 1.0, 6.6]), P('momF', (25.3, 2.4), (('0', 'point', 'shock'),), 'girlF')],
    [{'kind': 'ball', 'path': [[0, 24.6, 0.12, 7.3], ['roll', 24.6, 0.12, 7.3], ['feet', 23.9, 0.12, 3.9]]}, {'kind': 'car', 'at': [17.6, 0, 7.6]}]),
  S('payoff', 'street', [P('you', (23.0, 3.7), (('0', 'idle', 'neutral'), ('Okay', 'idle', 'happy')), 'girlF'),
                         P('girlF', (23.55, 3.7), (('0', 'idle', 'neutral'), ('knows', 'bounce', 'happy')), 'momF'),
                         P('jax', None, (('0', 'walk', 'surprised'), ('stares', 'idle', 'shock'), ('Worth', 'point', 'grin')), 'you', path=[[0, 20.7, 3.0], ['past', 20.7, 3.0], ['stares', 21.9, 3.3]]),
                         P('momF', None, (('0', 'walk', 'worried'), ('knows', 'hug', 'happy')), 'girlF', dir=-1, path=[[0, 25.3, 2.4], ['rolls', 25.3, 2.4], ['knows', 24.05, 3.55]])],
    [{'kind': 'ball', 'at': [23.9, 0.12, 3.9]}, {'kind': 'car', 'path': [[0, 17.6, 0, 7.6], ['again', 17.6, 0, 7.6], ['past+0.8', 40.0, 0, 7.6]]}])],
 'freezes': [{'from': 'corner+0.3', 'to': 'feet', 'shot': 'freeze', 'shotTo': 'walk', 'tail': 0.4, 'movers': ['you', 'girlF', 'prop:ball']}],
 'cams': [
  C('hook', ['you'], 'WS', -35, 12, 62, push=1.06), C('hook', ['you'], 'MS', 15, 6, 50, at='ten', dur=2.4),
  C('setup', ['you'], 'MS', 30, 8, 52), C('setup', ['you'], 'WS', -20, 10, 62, at='run', dur=1.6),
  C('mock', ['you', 'jax'], 'WS', -40, 10, 64, push=1.05), C('mock', ['jax'], 'MCU', 20, 5, 48, at='laughs'), C('mock', ['you'], 'MCU', -15, 5, 48, at='never'),
  C('freeze', ['girlF', 'momF'], 'MS', 25, 8, 56, at='ball'), C('freeze', ['girlF'], 'WS', 70, 14, 64, at='runs', dur=1.2), C('freeze', ['you'], 'MCU', -10, 4, 46, at='car'),
  C('walk', ['you'], 'WS', -60, 14, 64, dur=1.0), C('walk', ['you', 'girlF'], 'WS', 40, 16, 64, at='frozen', dur=3.6), C('walk', ['you', 'girlF'], 'MS', 10, 8, 56, at='roll', dur=1.6),
  C('payoff', ['you', 'girlF', 'momF'], 'WS', -30, 10, 64, at='rolls'), C('payoff', ['jax'], 'MCU', 20, 5, 48, at='stares'), C('payoff', ['you', 'jax'], 'MS', -20, 6, 56, at='Worth', dur=1.6)],
 'tod': {'hook': 'dawnIn', 'setup': 'dawnIn', 'mock': 'day', 'freeze': 'day', 'walk': 'day', 'payoff': 'day'},
 'music': {'file': 'mystery/Tiptoe - Nat Keefe.mp3', 'gain': -28},
 'sfx': [['setup', 'spills', 'swish', -16], ['freeze', 'bounces', 'pop', -14], ['freeze', 'corner+0.3', 'freeze', -12], ['payoff', 'again', 'whoosh', -14]]})

# ---------------------------------------------------------------- Tue 8 Dec: The Laugh He Saved (The Worst Power)
# Worlds: the classroom (bright day) -> the family kitchen in winter (cold blue amber, cut per beat) -> next morning (warm).
X = SCHOOL
cls = lambda e_leo='neutral', a_leo='idle', e_max='smirk', a_max='cross', **k: [
  P('leo', (X - 1.5, -0.75), (('0', a_leo, e_leo),) + k.get('leo', ()), k.get('gl', 'cam'), sit=True),
  P('kidA', (X - 4.5, -0.75), (('0', 'idle', 'happy'),) + k.get('ka', ()), 'leo', sit=True),
  P('kidQ', (X + 1.5, -0.75), (('0', 'idle', 'happy'),) + k.get('kq', ()), 'leo', sit=True),
  P('maxK', (X + 0.1, 0.4), (('0', a_max, e_max),) + k.get('mx', ()), 'leo'),
  P('teachT', (X + 2.6, -3.0), (('0', 'idle', 'neutral'),) + k.get('tt', ()), 'leo')]
save({'id': 'd08_laugh_saved', 'title': 'What If You Could Make Anyone Laugh, But Only Once?', 'series': 'The Worst Power', 'world': 'bti2:school,home',
 'script': "[hook] Leo has the worst superpower in his class. He can make anyone laugh. But only once, ever.\n\n"
           "[setup] Every kid begs him. \"Do it on the teacher!\" \"Do it on me!\" Leo just shakes his head.\n\n"
           "[mock] Max rolls his eyes. \"What are you even saving it for? That power is useless.\"\n\n"
           "[mid] That winter, Leo's dad lost his job. He stopped laughing. Every night, he just sat at the kitchen table.\n\n"
           "[turn] So one night, Leo sits down next to him, takes a deep breath, and tells the worst joke in the world.\n\n"
           "[payoff] His dad laughs until he cries. [morning] And the next morning, he laughs again, with no power at all. What would you save your laugh for?",
 'emph': ['worst', 'once', 'teacher', 'useless', 'stopped', 'worst#2', 'cries', 'again'],
 'shots': [
  S('hook', 'class', cls('neutral', 'idle', 'neutral', 'idle', leo=(('laugh', 'shrug', 'smirk'),))),
  S('setup', 'class', cls('neutral', 'idle', 'neutral', 'idle', ka=(('teacher', 'point', 'grin'),), kq=(('me', 'cheer', 'grin'),), leo=(('shakes', 'idle', 'closed'),), tt=(('teacher', 'cross', 'smug'),))),
  S('mock', 'class', cls('sad', 'idle', 'smirk', 'cross', mx=(('saving', 'point', 'smug'), ('useless', 'cross', 'smug')), leo=(('useless', 'idle', 'sad'),), gl='maxK')),
  S('mid', 'kitchen1', [P('dadL', (H - 3.6, -0.72), (('0', 'idle', 'sad'), ('stopped', 'slump', 'tired')), [H - 3.6, 0.8, -1.4], sit=True),
                        P('leo', (H + 0.6, 0.6), (('0', 'idle', 'worried'),), 'dadL')],
    [{'kind': 'letter', 'at': [H - 3.3, 0.8, -1.25]}, {'kind': 'cup', 'at': [H - 3.9, 0.79, -1.2]}]),
  S('turn', 'kitchen2', [P('dadL', (H - 3.6, -0.72), (('0', 'idle', 'tired'), ('breath', 'idle', 'neutral')), 'leo', sit=True),
                         P('leo', (H - 2.65, -0.72), (('0', 'idle', 'worried'), ('breath', 'proud', 'closed'), ('tells', 'talk', 'grin')), 'dadL', sit=True, talk=['tells', 'world+0.4'])],
    [{'kind': 'letter', 'at': [H - 3.3, 0.8, -1.25]}, {'kind': 'cup', 'at': [H - 3.9, 0.79, -1.2]}]),
  S('payoff', 'kitchen2', [P('dadL', (H - 3.6, -0.72), (('0', 'cheer', 'grin'), ('cries', 'cheer', 'closed')), 'leo', sit=True),
                           P('leo', (H - 2.65, -0.72), (('0', 'idle', 'surprised'), ('cries', 'cheer', 'happy')), 'dadL', sit=True)],
    [{'kind': 'letter', 'at': [H - 3.3, 0.8, -1.25]}, {'kind': 'cup', 'at': [H - 3.9, 0.79, -1.2]}]),
  S('morning', 'breakfast', [P('dadL', None, (('0', 'walk', 'happy'), ('laughs', 'cheer', 'grin'), ('power', 'idle', 'happy')), 'leo', path=[[0, H + 2.5, 0.5], ['next', H + 2.5, 0.5], ['laughs', H - 0.8, -0.4]]),
                             P('leo', (H - 2.65, -0.72), (('0', 'idle', 'happy'), ('laughs', 'cheer', 'grin'), ('for', 'idle', 'happy')), 'dadL', sit=True)],
    [{'kind': 'cup', 'at': [H - 3.9, 0.79, -1.2]}])],
 'cams': [
  C('hook', ['leo', 'maxK'], 'WS', -30, 14, 64, push=1.06), C('hook', ['leo'], 'MCU', 10, 5, 46, at='laugh', dur=1.4),
  C('setup', ['kidA', 'leo', 'kidQ'], 'WS', 35, 12, 64, dur=2.0), C('setup', ['teachT'], 'MS', -20, 6, 52, at='teacher', move='pan', dur=0.6), C('setup', ['leo'], 'MCU', 0, 5, 46, at='shakes'),
  C('mock', ['maxK'], 'MS', 30, 6, 52), C('mock', ['maxK', 'leo'], 'MS', -35, 8, 56, at='saving', dur=2.2), C('mock', ['leo'], 'MCU', -5, 4, 44, at='useless'),
  C('mid', ['dadL', 'leo'], 'WS', -25, 12, 64, push=1.07), C('mid', ['dadL'], 'MCU', 15, 4, 46, at='sat', dur=2.4),
  C('turn', ['dadL', 'leo'], 'MS', -30, 8, 56), C('turn', ['leo'], 'MCU', 20, 4, 44, at='breath', dur=2.0), C('turn', ['dadL', 'leo'], 'MS', 30, 6, 54, at='worst', dur=2.6),
  C('payoff', ['dadL'], 'MCU', -10, 4, 46),
  C('morning', ['dadL', 'leo'], 'WS', -40, 10, 62), C('morning', ['dadL', 'leo'], 'MS', 20, 6, 54, at='laughs', dur=3.0)],
 'tod': {'hook': 'dayIn', 'setup': 'dayIn', 'mock': 'dayIn', 'mid': 'winterIn', 'turn': 'winterIn', 'payoff': 'winterIn', 'morning': 'dawnIn'},
 'music': {'file': 'calm/Ghibli Station - The Mini Vandals.mp3', 'gain': -28},
 'dips': [['turn', 'breath', 'turn', 'tells']],
 'sfx': [['hook', 'once', 'ding', -18], ['payoff', 'laughs', 'pop', -16]]})

# ---------------------------------------------------------------- Wed 9 Dec: The 3 AM Wish (In This World)
# Worlds: the hospital ward at night (monitor glow, cool) -> the hospital roof at dawn (first light, string lights, motes).
X = HOSP
ward = lambda ada, bell, kid, ada_at=(X - 0.8, -1.5), **kw: [P('ada', ada_at, ada, kw.get('ga', 'bell')), P('bell', (X + 3.2, -2.25), bell, kw.get('gb', 'ada'), sit=True), P('kidP', (X - 3.2, -2.25), kid, kw.get('gk', 'ada'), sit=True)]
save({'id': 'd09_three_am_wish', 'title': 'What If Every Night Nurse Got One Wish at 3 AM?', 'series': 'In This World', 'world': 'bti2:hosp,roof',
 'script': "[hook] In this world, every night nurse gets one wish. It comes true at exactly three AM.\n\n"
           "[setup] Nurse Ada always wishes for her patients. A fever breaks. A heartbeat steadies. A scared kid finally sleeps.\n\n"
           "[mock] Old Mr. Bell in bed two watches her every night. \"When do you wish for yourself?\" Ada laughs. \"Nurses don't.\"\n\n"
           "[mid] One night, at two fifty-nine, Ada falls asleep in the chair. Exhausted.\n\n"
           "[turn] The clock strikes three. And Mr. Bell, wide awake, makes the wish instead.\n\n"
           "[payoff] Ada wakes up on the hospital roof, a warm coffee in her hands, watching her first sunrise in years. Who would you give your wish to?",
 'emph': ['wish', 'three', 'patients', 'sleeps', 'yourself', 'asleep', 'instead', 'sunrise'],
 'shots': [
  S('hook', 'ward', ward((('0', 'idle', 'neutral'), ('wish', 'think', 'happy')), (('0', 'idle', 'tired'),), (('0', 'idle', 'worried'),), ga='cam')),
  S('setup', 'ward', ward((('0', 'think', 'closed'), ('breaks', 'idle', 'happy'), ('sleeps', 'present', 'happy')), (('0', 'idle', 'neutral'),), (('0', 'idle', 'worried'), ('sleeps', 'idle', 'closed')), ga='kidP')),
  S('mock', 'ward', ward((('0', 'idle', 'neutral'), ('laughs', 'shrug', 'happy')), (('0', 'idle', 'neutral'), ('yourself', 'point', 'worried')), (('0', 'idle', 'closed'),))),
  S('mid', 'ward2', [P('ada', (X, -0.9), (('0', 'tired', 'tired'), ('asleep', 'slump', 'closed')), [X, 1.0, 1.0], sit=True),
                     P('bell', (X + 3.2, -2.25), (('0', 'idle', 'neutral'), ('Exhausted', 'idle', 'sad')), 'ada', sit=True),
                     P('kidP', (X - 3.2, -2.25), (('0', 'idle', 'closed'),), 'ada', sit=True)]),
  S('turn', 'ward2', [P('ada', (X, -0.9), (('0', 'slump', 'closed'),), [X, 1.0, 1.0], sit=True),
                      P('bell', (X + 3.2, -2.25), (('0', 'idle', 'neutral'), ('awake', 'idle', 'surprised'), ('wish', 'think', 'happy')), 'ada', sit=True),
                      P('kidP', (X - 3.2, -2.25), (('0', 'idle', 'closed'),), 'ada', sit=True)]),
  S('payoff', 'roof', [P('ada', (ROOF - 2.2, -2.15), (('0', 'idle', 'closed'), ('wakes', 'idle', 'surprised'), ('sunrise', 'idle', 'happy')), [ROOF - 2.2, 4, -40], sit=True)],
    [{'kind': 'cup', 'at': [ROOF - 1.95, 0.72, -1.95]}])],
 'cams': [
  C('hook', ['ada', 'bell', 'kidP'], 'WS', -35, 14, 66, push=1.06), C('hook', ['ada'], 'MS', 20, 6, 52, at='wish', dur=2.2),
  C('setup', ['ada', 'kidP'], 'MS', -30, 8, 56), C('setup', ['kidP'], 'MCU', -10, 5, 46, at='sleeps'),
  C('mock', ['bell'], 'MS', 30, 6, 52), C('mock', ['bell', 'ada'], 'MS', 45, 8, 58, at='yourself', dur=2.0), C('mock', ['ada'], 'MCU', -15, 4, 46, at='laughs'),
  C('mid', ['ada'], 'WS', -20, 16, 62, push=1.08), C('mid', ['ada'], 'MCU', 10, 6, 46, at='asleep', move='dolly', dur=2.6),
  C('turn', ['bell'], 'MS', 35, 6, 52), C('turn', ['bell'], 'MCU', 15, 4, 44, at='awake', dur=1.4),
  C('payoff', ['ada'], 'WS', -40, 18, 66, push=1.05), C('payoff', ['ada'], 'MS', 35, 6, 54, at='coffee', dur=3.2), C('payoff', ['ada'], 'MCU', 0, 4, 44, at='first', dur=2.0)],
 'tod': {'hook': 'nightIn', 'setup': 'nightIn', 'mock': 'nightIn', 'mid': 'nightIn', 'turn': 'nightIn', 'payoff': 'dawn'},
 'music': {'file': 'calm/Night Falls - Everet Almond.mp3', 'gain': -28},
 'dips': [['turn', 'clock', 'turn', 'three+0.4']],
 'sfx': [['turn', 'three', 'ding', -16], ['payoff', 'wakes', 'shimmer', -16]]})

# ---------------------------------------------------------------- Thu 10 Dec: The Pigeon Queen (In This World)
# Worlds: Elm Park in autumn light -> Elm Park in snow (the empty bench) -> the hospital window -> Elm Park in spring.
X = PARK
pig = lambda x, z, y=0.1: {'kind': 'pigeon', 'at': [x, y, z]}
flock = [pig(X + 1.6, 0.3), pig(X + 2.3, 0.9), pig(X + 4.2, 0.5), pig(X + 3.6, 1.4), pig(X + 2.9, 0.15)]
save({'id': 'd10_pigeon_queen', 'title': 'The Old Lady Who Fed the Pigeons for 40 Years', 'series': 'In This World', 'world': 'bti2:park,hosp',
 'script': "[hook] Every day at noon, Nana Rose feeds the pigeons in Elm Park. Forty years. She has never missed a single day.\n\n"
           "[setup] The pigeons know her. They land on her bench, her hat, her shoes. The kids call her the Pigeon Queen, and laugh.\n\n"
           "[mid] Then one winter, Rose falls ill. Her bench stays empty. And the pigeons wait.\n\n"
           "[turn] On the third morning, something taps on her hospital window. One pigeon. Then five. Then a whole row.\n\n"
           "[payoff] In spring, Rose comes back to her bench, slower now. And the kids who laughed are waiting for her, with bread. Who waits for you?",
 'emph': ['noon', 'forty', 'never', 'Queen', 'empty', 'wait', 'taps', 'row', 'bread'],
 'shots': [
  S('hook', 'park', [P('rose', (X + 3.0, -0.95), (('0', 'idle', 'happy'), ('pigeons', 'present', 'happy'), ('never', 'proud', 'happy')), [X + 3.0, 0.2, 1.0], sit=True)],
    [{'kind': 'pigeon', 'path': [[0, X + 9, 4.0, 4.0], ['pigeons', X + 3.2, 0.1, 1.1]]}, pig(X + 1.6, 0.3), pig(X + 4.2, 0.5)]),
  S('setup', 'park', [P('rose', (X + 3.0, -0.95), (('0', 'present', 'happy'), ('Queen', 'idle', 'neutral')), [X + 3.0, 0.2, 1.0], sit=True),
                      P('kidA', None, (('0', 'walk', 'happy'), ('laugh', 'cheer', 'grin')), 'rose', path=[[0, X - 6.0, 1.6], ['kids', X - 0.6, 1.5]]),
                      P('kidQ', None, (('0', 'walk', 'happy'), ('laugh', 'point', 'grin')), 'rose', path=[[0, X - 7.0, 1.0], ['kids', X - 1.5, 1.0]])],
    flock[:5] + [{'kind': 'pigeon', 'path': [[0, X + 8, 3.5, 3.0], ['bench', X + 2.2, 0.62, -1.0]]}, {'kind': 'pigeon', 'path': [[0, X + 6, 4.0, 5.0], ['shoes', X + 3.25, 0.1, -0.45]]}]),
  S('mid', 'parkwinter', [P('kidA', (X + 0.6, 1.6), (('0', 'idle', 'sad'),), [X + 3.0, 0.5, -1.0]), P('kidQ', (X - 0.4, 1.2), (('0', 'idle', 'worried'), ('wait', 'idle', 'sad')), [X + 3.0, 0.5, -1.0])],
    [pig(X + 2.4, 0.6), pig(X + 3.2, 0.2), pig(X + 3.9, 0.8), pig(X + 2.8, -0.97, 0.52), pig(X + 3.5, -0.97, 0.52)]),
  S('turn', 'window', [P('roseH', (HOSP, -0.9), (('0', 'idle', 'tired'), ('taps', 'idle', 'surprised'), ('row', 'cheer', 'happy')), [HOSP, 1.2, -5.4], sit=True)],
    [{'kind': 'pigeon', 'path': [[0, HOSP + 6, 3.0, -8.0], ['taps-0.6', HOSP + 6, 3.0, -8.0], ['taps', HOSP - 1.15, 1.12, -5.42]]},
     {'kind': 'pigeon', 'from': 'five-0.5', 'path': [[0, HOSP + 5, 3.2, -8.0], ['five-0.5', HOSP + 5, 3.2, -8.0], ['five', HOSP + 0.8, 1.12, -5.42]]},
     {'kind': 'pigeon', 'from': 'five-0.5', 'path': [[0, HOSP - 5, 3.2, -8.0], ['five-0.5', HOSP - 5, 3.2, -8.0], ['five+0.2', HOSP - 0.75, 1.12, -5.42]]},
     {'kind': 'pigeon', 'from': 'row-0.6', 'path': [[0, HOSP + 6, 3.4, -8.0], ['row-0.6', HOSP + 6, 3.4, -8.0], ['row', HOSP + 1.2, 1.12, -5.42]]},
     {'kind': 'pigeon', 'from': 'row-0.6', 'path': [[0, HOSP - 6, 3.4, -8.0], ['row-0.6', HOSP - 6, 3.4, -8.0], ['row+0.2', HOSP + 0.45, 1.12, -5.42]]}]),
  S('payoff', 'parkspring', [P('rose', None, (('0', 'walk', 'neutral'), ('bench', 'idle', 'happy'), ('laughed', 'idle', 'surprised'), ('bread', 'cheer', 'happy')), 'kidA',
                               path=[[0, X - 2.5, 1.2], ['slower', X + 2.4, 0.8]]),
                             P('kidA', (X + 3.6, 1.3), (('0', 'idle', 'happy'), ('bread', 'present', 'happy')), 'rose'),
                             P('kidQ', (X + 4.5, 0.9), (('0', 'idle', 'happy'), ('bread', 'present', 'grin')), 'rose')],
    [pig(X + 1.8, -0.3), pig(X + 2.6, 0.05), pig(X + 4.3, -0.2), pig(X + 3.4, -0.45), pig(X + 5.2, 0.1)])],
 'cams': [
  C('hook', ['rose'], 'WS', -40, 14, 66, push=1.06), C('hook', ['rose'], 'MS', 20, 6, 52, at='pigeons', dur=2.4), C('hook', ['rose'], 'MCU', -5, 4, 44, at='never'),
  C('setup', ['rose'], 'MS', 35, 8, 56), C('setup', ['kidA', 'kidQ', 'rose'], 'WS', -35, 12, 66, at='kids', dur=2.0),
  C('mid', ['kidA', 'kidQ'], 'WS', 30, 14, 66, push=1.07), C('mid', ['kidQ'], 'MCU', -15, 5, 46, at='wait', dur=1.6),
  C('turn', ['roseH'], 'MS', 0, 8, 62, push=1.04), C('turn', ['roseH'], 'MS', 25, 8, 64, at='five', dur=2.4), C('turn', ['roseH'], 'MS', -25, 6, 60, at='row'),
  C('payoff', ['rose'], 'WS', -40, 12, 66, push=1.04), C('payoff', ['rose', 'kidA', 'kidQ'], 'WS', 35, 10, 64, at='laughed', dur=2.6), C('payoff', ['rose'], 'MCU', -10, 4, 46, at='bread')],
 'tod': {'hook': 'day', 'setup': 'day', 'mid': 'winter', 'turn': 'winterIn', 'payoff': 'spring'},
 'music': {'file': 'calm/Floating Lanterns - The Mini Vandals.mp3', 'gain': -28},
 'sfx': [['turn', 'taps', 'pop', -14], ['payoff', 'bread', 'shimmer', -16]]})

# ---------------------------------------------------------------- Fri 11 Dec: The Cup Notes (In This World)
# Worlds: Mira's cafe at a snowy dusk -> the Busline street in falling snow (night) -> the cafe in spring, a year later.
X = CAFE
counter = lambda b, m, c1, c2: [P('barista', (X - 2.5 if m else X - 3.6, -4.2), b, 'manG' if m else 'strangerA'), P('strangerA', (X - 1.2, -1.9), c1, 'barista'), P('ladyA', (X + 0.3, -1.6), c2, 'barista')] + ([P('manG', (X - 2.6, -1.9), m, 'barista')] if m else [])
save({'id': 'd11_cup_notes', 'title': 'The Barista Who Writes a Note on Every Cup', 'series': 'In This World', 'world': 'bti2:cafe,street',
 'script': "[hook] Mira the barista writes one sentence on every coffee cup. Never the same sentence twice.\n\n"
           "[setup] \"You've got this.\" \"Call your mum.\" \"Nice shoes.\" Most people never even read them.\n\n"
           "[mid] One snowy evening, a tired man in a grey coat gets his cup. It says: \"It's okay to go home early.\"\n\n"
           "[turn] Outside, he stops in the snow. He reads it twice. Then he turns around, and walks the other way. Home.\n\n"
           "[payoff] A year later, he comes back, holding his daughter's hand. He orders two hot chocolates, and hands Mira a cup of his own. It says: \"Thank you.\" What would your cup say?",
 'emph': ['sentence', 'twice', 'never', 'home', 'stops', 'Home', 'daughter', 'Thank'],
 'shots': [
  S('hook', 'cafe', counter((('0', 'idle', 'happy'), ('sentence', 'present', 'happy')), None, (('0', 'idle', 'neutral'),), (('0', 'idle', 'neutral'),)),
    [{'kind': 'cup', 'at': [X - 2.8, 0.95, -3.0]}, {'kind': 'msg:have a lovely day', 'from': 'cup', 'at': [X - 3.0, 1.75, -3.4]}]),
  S('setup', 'cafe', counter((('0', 'present', 'happy'),), None, (('0', 'idle', 'happy'), ('mum', 'idle', 'surprised')), (('0', 'idle', 'neutral'), ('shoes', 'idle', 'happy'), ('never', 'shrug', 'neutral'))),
    [{'kind': "msg:You've got this.", 'at': [X - 1.7, 1.55, -2.7]}, {'kind': 'msg:Call your mum.', 'from': 'mum-0.2', 'at': [X - 0.9, 1.9, -2.5]}, {'kind': 'msg:Nice shoes.', 'from': 'shoes-0.2', 'at': [X - 0.1, 1.6, -2.3]}]),
  S('mid', 'cafe2', [P('barista', (X - 2.5, -4.2), (('0', 'idle', 'neutral'), ('cup', 'present', 'happy')), 'manG'),
                     P('manG', None, (('0', 'tiredWalk', 'tired'), ('gets', 'idle', 'tired'), ('okay', 'idle', 'surprised')), 'barista', path=[[0, X + 3.5, 1.8], ['tired', X - 0.5, 1.3], ['coat', X - 2.3, -1.9]])],
    [{'kind': 'cup', 'path': [[0, X - 2.4, 0.95, -3.1], ['gets', X - 2.4, 0.95, -3.1], ['cup', X - 2.3, 1.0, -2.6]]}, {'kind': "msg:It's okay to go home early.", 'from': 'says', 'at': [X - 1.75, 1.5, -1.6]}]),
  S('turn', 'street', [P('manG', None, (('0', 'tiredWalk', 'tired'), ('stops', 'think', 'neutral'), ('twice', 'idle', 'sad'), ('turns', 'walk', 'happy')), [-14.5, 1.2, 8],
                         path=[[0, -21.0, 2.4], ['stops', -14.5, 2.4], ['turns+0.3', -14.5, 2.4], ['Home+0.6', -23.0, 2.4]])],
    [{'kind': "msg:It's okay to go home early.", 'from': 'stops', 'to': 'turns', 'at': [-14.2, 1.95, 2.75]}]),
  S('payoff', 'cafespring', [P('barista', (X - 2.5, -4.2), (('0', 'idle', 'neutral'), ('back', 'idle', 'surprised'), ('Thank', 'hug', 'happy')), 'manGS'),
                             P('manGS', None, (('0', 'walk', 'happy'), ('orders', 'talk', 'happy'), ('hands', 'present', 'happy')), 'barista', path=[[0, X + 3.8, 1.9], ['back', X - 0.2, 1.4], ['hand', X - 2.0, -1.9]]),
                             P('girlG', None, (('0', 'walk', 'happy'), ('chocolates', 'bounce', 'grin')), 'barista', path=[[0, X + 2.8, 2.2], ['back+0.3', X + 0.4, 1.7], ['hand+0.3', X - 1.25, -1.75]])],
    [{'kind': 'msg:Thank you.', 'from': 'says', 'at': [X - 1.75, 1.5, -3.3]}, {'kind': 'cup', 'from': 'hands', 'at': [X - 2.15, 0.95, -2.9]}])],
 'cams': [
  C('hook', ['strangerA', 'ladyA'], 'WS', 20, 12, 60, push=1.06), C('hook', ['barista', 'strangerA'], 'MS', -25, 12, 54, at='sentence', dur=2.0),
  C('setup', ['strangerA', 'ladyA'], 'MS', 30, 8, 58), C('setup', ['ladyA'], 'MS', -20, 6, 54, at='shoes', dur=1.6),
  C('mid', ['manG'], 'MS', 30, 8, 56, push=1.05), C('mid', ['barista', 'manG'], 'MS', 30, 8, 58, at='gets', dur=1.6), C('mid', ['manG'], 'MCU', 15, 5, 46, at='says', dur=1.8),
  C('turn', ['manG'], 'WS', -35, 10, 64), C('turn', ['manG'], 'MCU', 15, 4, 46, at='stops', dur=1.8), C('turn', ['manG'], 'WS', 40, 12, 66, at='turns', dur=3.0),
  C('payoff', ['barista'], 'MS', 20, 8, 56, push=1.04), C('payoff', ['manGS', 'girlG'], 'MS', 30, 10, 60, at='holding', dur=1.6), C('payoff', ['barista', 'manGS'], 'MS', 30, 8, 56, at='orders', dur=2.4), C('payoff', ['barista'], 'MCU', 18, 5, 46, at='Thank')],
 'tod': {'hook': 'winterIn', 'setup': 'winterIn', 'mid': 'winterIn', 'turn': 'winterNight', 'payoff': 'springIn'},
 'music': {'file': 'sad/Kayak - The Grey Room _ Density & Time.mp3', 'gain': -28},
 'sfx': [['mid', 'says', 'pop', -16], ['payoff', 'Thank', 'shimmer', -16]]})

# ---------------------------------------------------------------- Sat 12 Dec: Three Flashes (In This World)
# Worlds: the rooftop at night (string lights, the balcony across the gap) -> the rooftop in snow -> the Busline street on a snowy night -> the family flat, Sunday dinner.
X = ROOF
OK_AT = (X + 3.0, -12.2)
save({'id': 'd12_three_flashes', 'title': 'Every Night He Flashed His Torch Three Times', 'series': 'In This World', 'world': 'bti2:roof,street,home',
 'script': "[hook] Every night at nine, Theo flashes his torch three times at the building across the street.\n\n"
           "[setup] And every night, old Mr. Okoro flashes back. Three times. [met] They have never met. Three flashes means: I'm okay.\n\n"
           "[mid] Then one snowy night, Theo flashes. Nothing. He flashes again. Nothing. The window stays dark.\n\n"
           "[turn] Theo runs down nine floors, across the frozen street, and bangs on Mr. Okoro's door until a neighbour opens it.\n\n"
           "[payoff] Mr. Okoro had fallen. But he's okay now, because a boy across the street was watching. And every Sunday since, he comes over for dinner. Who checks on you?",
 'emph': ['nine', 'three', 'back', 'okay', 'Nothing', 'dark', 'runs', 'watching', 'dinner'],
 'shots': [
  S('hook', 'roof', [P('theo', (X + 1.2, 0.6), (('0', 'idle', 'happy'), ('flashes', 'point', 'happy')), [X + 3.0, 1.4, -12.2], view='back'),
                     P('okoro', OK_AT, (('0', 'idle', 'neutral'),), [X + 1.2, 1.0, 0.6])],
    [{'kind': 'torch', 'from': 'flashes', 'at': [X + 1.0, 0.72, 0.35]}]),
  S('setup', 'balcony', [P('okoro', OK_AT, (('0', 'idle', 'happy'), ('back', 'point', 'happy'), ('Three', 'idle', 'happy')), [X + 1.2, 1.0, 0.6])],
    [{'kind': 'torch2', 'from': 'back', 'at': [X + 3.25, 1.0, -11.95]}]),
  S('met', 'roof2', [P('theo', (X + 1.2, 0.6), (('0', 'idle', 'happy'), ('okay', 'proud', 'happy')), [X + 3.0, 1.4, -12.2]),
                     P('okoro', OK_AT, (('0', 'idle', 'happy'),), [X + 1.2, 1.0, 0.6])],
    [{'kind': 'torch', 'at': [X + 1.0, 0.72, 0.35]}, {'kind': 'torch2', 'at': [X + 3.25, 1.0, -11.95]}]),
  S('mid', 'roofsnow', [P('theoW', (X + 1.2, 0.6), (('0', 'point', 'neutral'), ('Nothing', 'idle', 'worried'), ('again', 'point', 'worried'), ('dark', 'idle', 'shock')), [X + 3.0, 1.4, -12.2])],
    [{'kind': 'torch', 'at': [X + 1.0, 0.72, 0.35]}, {'kind': 'shade', 'at': [X + 3.0, 1.3, -12.9]}]),
  S('turn', 'street', [P('theoW', None, (('0', 'walk', 'worried'), ('bangs', 'push', 'angry'), ('opens', 'idle', 'surprised')), [30.9, 1.2, 0],
                         path=[[0, 24.4, 15.0], ['street', 24.3, 8.0], ['bangs-0.4', 30.3, 1.0]], pace=1.9),
                       P('ladyA', None, (('0', 'walk', 'worried'), ('opens', 'point', 'surprised')), 'theoW', path=[[0, 36.0, 1.6], ['door', 36.0, 1.6], ['opens', 31.8, 1.3]])]),
  S('payoff', 'dinner', [P('okoro', (H - 4.55, -0.72), (('0', 'idle', 'tired'), ('okay', 'idle', 'happy'), ('dinner', 'cheer', 'happy')), 'theo', sit=True),
                         P('theo', (H - 2.65, -0.72), (('0', 'idle', 'happy'), ('watching', 'proud', 'happy')), 'okoro', sit=True),
                         P('momF', None, (('0', 'walk', 'happy'), ('dinner', 'present', 'happy')), 'okoro', path=[[0, H + 1.8, 0.8], ['Sunday', H + 1.8, 0.8], ['dinner', H - 1.6, -0.3]])],
    [{'kind': 'torch', 'at': [H - 2.9, 0.84, -1.3]}])],
 'cams': [
  C('hook', ['theo'], 'WS', -20, 12, 66, push=1.05), C('hook', ['theo'], 'MS', 8, 2, 44, at='flashes', dur=2.6),
  C('setup', ['okoro'], 'MS', 0, 4, 50, push=1.06), C('met', ['theo'], 'MS', -15, 6, 52), C('met', ['theo'], 'MCU', 20, 5, 46, at='flashes', dur=1.8),
  C('mid', ['theoW'], 'WS', -20, 14, 66, push=1.05), C('mid', ['theoW'], 'MCU', 10, 5, 44, at='Nothing#2', dur=2.0),
  C('turn', ['theoW'], 'WS', -30, 14, 66, push=1.03), C('turn', ['theoW'], 'WS', 30, 10, 62, at='frozen', dur=2.2), C('turn', ['theoW', 'ladyA'], 'MS', 30, 6, 56, at='bangs', dur=1.4),
  C('payoff', ['okoro', 'theo'], 'MS', -25, 8, 56), C('payoff', ['okoro', 'theo', 'momF'], 'WS', 30, 10, 64, at='Sunday', dur=3.0), C('payoff', ['theo'], 'MCU', 0, 5, 46, at='checks')],
 'tod': {'hook': 'night', 'setup': 'night', 'met': 'night', 'mid': 'winterNight', 'turn': 'winterNight', 'payoff': 'duskIn'},
 'music': {'file': 'sad/A Distant Call - Dan _Lebo_ Lebowitz, Tone Seeker.mp3', 'gain': -28},
 'dips': [['mid', 'Nothing', 'mid', 'dark']],
 'sfx': [['hook', 'flashes', 'swish', -18], ['turn', 'bangs', 'whoosh', -14]]})

# ---------------------------------------------------------------- Sun 13 Dec: Nana's Phone Basket (Nana's Rules)
# Worlds: the family flat, Sunday dinner by lamplight -> the hospital room in winter -> the flat in spring.
X = HOME
fam = lambda nana, dad, mia, sam, **kw: [P('nana', kw.get('nat', (X - 1.6, -0.45)), nana, kw.get('gn', 'dad')), P('dad', (X - 4.55, -0.72), dad, kw.get('gd', 'nana'), sit=True),
                                         P('mia', (X - 3.6, -0.72), mia, kw.get('gm', 'nana'), sit=True), P('sam', (X - 2.65, -0.72), sam, kw.get('gs', 'cam'), sit=True)]
BASKET = {'kind': 'basket', 'at': [X - 2.5, 0.79, -1.5]}
save({'id': 'd13_nana_phone_basket', 'title': "Nana's Rule: Every Phone Goes in the Basket", 'series': "Nana's Rules", 'world': 'bti2:home,hosp',
 'script': "[hook] Nana's rule: at Sunday dinner, every phone goes in the basket. No exceptions. Not even Dad's.\n\n"
           "[setup] We hated it. Mia sighed. Dad grumbled. I counted the minutes until dessert.\n\n"
           "[mid] But without our phones, we talked. Dad told stories. Mia laughed so hard that juice came out of her nose.\n\n"
           "[turn] This winter, Nana spent a Sunday in hospital. So we brought dinner to her room. And without a word, every phone went in the basket.\n\n"
           "[payoff] Now Nana's home again. And the only phone that buzzes at dinner is hers. She just got her first smartphone. What's your family's rule?",
 'emph': ['basket', 'even', 'hated', 'talked', 'nose', 'hospital', 'basket#2', 'hers', 'rule'],
 'shots': [
  S('hook', 'dinner', fam((('0', 'idle', 'neutral'), ('basket', 'present', 'smug'), ('even', 'point', 'smug')), (('0', 'idle', 'neutral'), ('even', 'shrug', 'sad')), (('0', 'idle', 'neutral'),), (('0', 'idle', 'neutral'),)),
    [BASKET, {'kind': 'phone', 'path': [[0, X - 4.3, 0.95, -0.4], ['even', X - 4.3, 0.95, -0.4], ['even+0.7', X - 2.5, 1.0, -1.5]]}]),
  S('setup', 'dinner', fam((('0', 'idle', 'happy'),), (('0', 'cross', 'neutral'), ('grumbled', 'cross', 'angry')), (('0', 'idle', 'neutral'), ('sighed', 'slump', 'tired')), (('0', 'idle', 'neutral'), ('counted', 'think', 'tired')), gs='cam'), [BASKET]),
  S('mid', 'dinner2', fam((('0', 'idle', 'happy'), ('nose', 'cheer', 'grin')), (('0', 'talk', 'happy'), ('stories', 'present', 'grin')), (('0', 'idle', 'happy'), ('laughed', 'cheer', 'grin'), ('nose', 'idle', 'shock')), (('0', 'idle', 'happy'), ('nose', 'cheer', 'grin')), gs='mia', gn='mia'),
    [BASKET, {'kind': 'cup', 'at': [X - 3.4, 0.8, -1.2]}]),
  S('turn', 'hospital', [P('nana', (HOSP - 3.2, -2.25), (('0', 'idle', 'tired'), ('word', 'idle', 'happy'), ('basket', 'proud', 'happy')), 'sam', sit=True),
                         P('dad', (HOSP - 1.1, -1.3), (('0', 'idle', 'neutral'), ('dinner', 'present', 'happy')), 'nana'),
                         P('mia', (HOSP + 0.1, -1.75), (('0', 'idle', 'neutral'), ('word', 'present', 'happy')), 'nana'),
                         P('sam', (HOSP + 1.2, -1.2), (('0', 'idle', 'neutral'), ('went', 'present', 'happy')), 'nana')],
    [{'kind': 'basket', 'at': [HOSP - 2.6, 0.68, -2.95]}, {'kind': 'phone', 'from': 'word', 'path': [[0, HOSP - 0.3, 1.0, -1.1], ['word', HOSP - 0.3, 1.0, -1.1], ['went', HOSP - 2.6, 0.92, -2.95]]}]),
  S('payoff', 'spring', fam((('0', 'idle', 'happy'), ('buzzes', 'idle', 'surprised'), ('hers', 'shrug', 'grin'), ('smartphone', 'proud', 'happy')), (('0', 'idle', 'happy'), ('hers', 'point', 'grin')),
                            (('0', 'idle', 'happy'), ('hers', 'cheer', 'grin')), (('0', 'idle', 'happy'), ('rule', 'idle', 'happy')), nat=(X - 1.7, -0.5), gs='nana'),
    [BASKET, {'kind': 'phone', 'from': 'buzzes', 'at': [X - 1.35, 0.95, -0.25]}, {'kind': 'msg:bzz bzz!', 'from': 'buzzes', 'to': 'smartphone', 'at': [X - 1.3, 1.85, -0.2]}])],
 'cams': [
  C('hook', ['nana', 'dad', 'mia', 'sam'], 'WS', -30, 14, 66, push=1.05), C('hook', ['nana'], 'MS', 20, 6, 52, at='basket', dur=1.6), C('hook', ['dad'], 'MCU', -10, 5, 46, at='even', dur=0.8),
  C('setup', ['mia'], 'MCU', 15, 5, 46), C('setup', ['dad'], 'MCU', -15, 5, 46, at='grumbled', move='pan', dur=0.6), C('setup', ['sam'], 'MCU', 10, 5, 46, at='counted', move='pan', dur=0.6),
  C('mid', ['dad', 'mia', 'sam'], 'WS', 35, 12, 64, push=1.05), C('mid', ['mia'], 'MCU', -10, 5, 46, at='laughed', dur=1.4),
  C('turn', ['nana', 'dad', 'mia', 'sam'], 'WS', -30, 12, 66, push=1.05), C('turn', ['nana'], 'MS', 25, 6, 52, at='word', dur=2.4),
  C('payoff', ['nana', 'dad', 'mia', 'sam'], 'WS', 30, 12, 64), C('payoff', ['nana'], 'MS', -15, 6, 52, at='buzzes', dur=1.6), C('payoff', ['nana', 'mia'], 'MS', 25, 6, 56, at='smartphone', dur=2.4)],
 'tod': {'hook': 'nightIn', 'setup': 'nightIn', 'mid': 'nightIn', 'turn': 'winterIn', 'payoff': 'springIn'},
 'music': {'file': 'calm/Ghibli Station - The Mini Vandals.mp3', 'gain': -28, 'start': 30},
 'sfx': [['hook', 'basket', 'pop', -16], ['payoff', 'buzzes', 'phonebuzz', -12]]})
