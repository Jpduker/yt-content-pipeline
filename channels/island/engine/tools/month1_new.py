#!/usr/bin/env python3
"""Month 1, new Shorts S57–S89 (written 2026-11-26, Vivek gave the go on the Chapter V–VII brief).
  Chapter V  "The Last Page"  S57–S70 · Chapter VI "Two Shadows" S71–S84 · Chapter VII "Midwinter" (opener) S85–S89
Fair play: V  — the ink is a SHADOW (letters lean away from the light, S59; a word runs from a lantern, S60); a shadow cannot stand where
               light comes from every side (canon, Ch4), so a page lit from every side cannot be written (S62).
           VI — the shadow writes only in the dark; the lamp's twelve dark seconds at 3:12 are its last chance (S79); light from every
               side at once (the whole island's candles) leaves Fenwick's second shadow nowhere to fall, so it leaves him (S83).
New: Mr Fenwick (cast `fenwick`, council assessor, bm_daniel; `twin` = his second shadow, Crane's; pose `old` after he loses it),
insert 'ledger' (shot.ledger = { lines, write, at, erase, lamp, ink, paper }). Usage: month1_new.py <shorts_root>"""
import sys
from island_common import *
ROOT = sys.argv[1]
S = []
def hard(**k): k.setdefault('min', .8); k.setdefault('cut', 'hard'); k.setdefault('lead', .25); k.setdefault('tail', .2); return k
BARGE = { 'type': 'stage', 'at': [13.6, .9, 17.6], 'az': [-58, -50], 'd': [10, 9.4], 'h': [4.4, 4.2] }   # the barge from the quay (S56)
DECK = { 'type': 'stage', 'at': [15, .6, 18.5], 'az': [-60, -45], 'd': [9, 8.4], 'h': [4, 3.8] }       # on the barge (S37)
OFFICE = { 'type': 'stage', 'at': [9, 1.0, 12], 'az': [10, 0], 'd': [10, 9.4], 'h': [4.6, 4.3] }
INS = { 'type': 'dive', 'az': [0, 4], 'd': [3, 2.8], 'h': [1.6, 1.5] }                                   # under an insert (the insert covers the frame)
G_DECK, M_DECK = [14.5, 20.26], [15.43, 19.61]                                                           # on deck, in front of the wheelhouse (y .8)
PAGE = ['The Keeper’s Island.', 'Payable to the bearer.']
def ins(id, time, lines, ledger, who='gus', at=(8.8, 13.3), **k):
    return shot(id, time, INS, { who: { 'at': list(at), 'pose': 'idle', 'hero': 1 } }, lines, insert='ledger', ledger=ledger, **hard(**k))

# ============================================================ CHAPTER V · THE LAST PAGE ============================================================
S.append(dict(code='S57', day='2026-12-20', slot=1, title='One word every night', hook='Crane is gone. His ledger still writes one word every night.',
  ask='Nobody went aboard. So who is holding the pen?', askLen=3.4, music={ 'mood': 'mystery' }, shots=[
  shot('quay', 'day', BARGE, { 'dunn': { 'at': [12.2, 15.6], 'pose': 'idle', 'face': 'r', 'hero': 1 }, 'gus': { 'at': [11.0, 15.2], 'pose': 'look', 'face': 'r' }, 'mabel': { 'at': [10.2, 15.0], 'pose': 'sit', 'face': 'r' } }, [
    L('n1', 'Dunn tied Crane’s grey barge to the quay with three ropes and a padlock, and sat beside it with a lamp all night.'),
    L('n2', 'Nobody went aboard. Pip watched the deck until sunrise, and he swore to it.', pause=.5)], props=['barge'], lead=1.0),
  ins('page', 'day', [L('n3', 'In the morning Gus opened the wheelhouse. Under the old line in the ledger, one new word.', pause=.3), L('n4', 'On.', pause=.6)],
      { 'lines': PAGE, 'write': 'On', 'at': [3.2, 4.6] }, at=(11.0, 15.2)),
  shot('gus', 'day', { 'type': 'stage', 'at': [11.0, .9, 15.2], 'az': [-34, -24], 'd': [6.6, 6.2], 'h': [3.0, 2.8] }, { 'gus': { 'at': [11.0, 15.2], 'pose': 'look', 'face': 'r', 'hero': 1 }, 'dunn': { 'at': [12.2, 15.6], 'pose': 'idle', 'face': 'l' } }, [
    L('n5', 'The ink was still wet. And the padlock was still locked.', pause=.4), L('n6', 'Gus looked at the word for a long time. On what?', pause=1.0)], props=['barge'], lead=.6, tail=1.0),
]))
S.append(dict(code='S58', day='2026-12-20', slot=2, title='The pen that writes in the dark', hook='Tonight Gus would sit beside the ledger himself. With Mabel, and a lamp.',
  ask='The pen only writes when the lamp goes out. Why?', askLen=3.4, music={ 'mood': 'tense' }, shots=[
  shot('deck', 'night', DECK, { 'gus': { 'at': G_DECK, 'y': .8, 'pose': 'idle', 'face': 'r', 'hero': 1, 'lit': .8 }, 'mabel': { 'at': M_DECK, 'y': .8, 'pose': 'sit', 'face': 'l' } }, [
    L('n1', 'Midnight. Gus sat on the deck by the wheelhouse door, with the lamp turned low and the ledger in sight.'),
    L('n2', 'Mabel sat at his feet, facing the sea, as if the trouble would come from there.', pause=.5)], props=['barge'], lead=1.0),
  shot('dark', 'night', { 'type': 'dive', 'at': [14.5, 1.6, 20.26], 'az': [-40, -32], 'd': [5.6, 5.2], 'h': [2.6, 2.4] }, { 'gus': { 'at': G_DECK, 'y': .8, 'pose': 'look', 'face': 'r', 'hero': 1, 'lit': .3 }, 'mabel': { 'at': M_DECK, 'y': .8, 'pose': 'idle', 'face': 'l' } }, [
    L('n3', 'At three in the morning the lamp guttered. Gus had filled it himself. It went out anyway.', pause=.4),
    L('n4', 'And in the dark, close by, he heard it. A nib. Scratching. Slow and careful.', pause=.9)], props=['barge'], lead=.6),
  ins('page', 'night', [L('n5', 'When the lamp caught again, there was a second word on the page.', pause=.3), L('n6', 'Nobody had moved. Nobody had touched the pen.', pause=.8)],
      { 'lines': PAGE, 'write': 'On the', 'at': [.4, 2.0] }, at=G_DECK),
  shot('after', 'night', { 'type': 'dive', 'at': [14.5, 1.6, 20.26], 'az': [-30, -24], 'd': [5.8, 5.4], 'h': [2.6, 2.4] }, { 'gus': { 'at': G_DECK, 'y': .8, 'pose': 'look', 'face': 'r', 'hero': 1, 'lit': .8 }, 'mabel': { 'at': M_DECK, 'y': .8, 'pose': 'sit', 'face': 'l' } }, [], props=['barge'], lead=.3, tail=1.0),
]))
S.append(dict(code='S59', day='2026-12-20', slot=3, title='Letters that lean away', hook='Mabel found the first clue. It was in the shape of the letters.',
  ask='Ink doesn’t run from the light. So what is this ink made of?', askLen=3.6, music={ 'mood': 'day' }, shots=[
  shot('post', 'day', CAM['post_day'], { 'wren': { 'at': [-6.9, 8.4], 'pose': 'idle', 'face': 'r', 'hero': 1, 'lit': 0 }, 'gus': { 'at': [-4.6, 8.8], 'pose': 'idle', 'face': 'l', 'lit': 0 }, 'mabel': { 'at': [-3.6, 9.2], 'pose': 'sit', 'face': 'l' } }, [
    L('n1', 'Gus carried the ledger to Old Wren, who has read every hand on this island for sixty years.'),
    L('n2', 'Mabel jumped onto the table first, and put her nose right down on the page.', pause=.5)], lead=1.0),
  ins('page', 'day', [L('n3', 'Every letter leaned the same way. Away from the window. Away from the light.', pause=.6)], { 'lines': PAGE + ['On the'], 'lamp': 'r', 'lampAt': [0, .5] }, at=(-4.6, 8.8)),
  shot('tale', 'day', { 'type': 'stage', 'at': [-6.5, 1.0, 8.2], 'az': [-18, -12], 'd': [8.6, 8.2], 'h': [4.0, 3.8] }, { 'wren': { 'at': [-6.9, 8.4], 'pose': 'open', 'face': 'r', 'hero': 1, 'lit': 0 }, 'gus': { 'at': [-4.6, 8.8], 'pose': 'look', 'face': 'l', 'lit': 0 } }, [
    L('d1', 'Ink doesn’t run from the light, Gus.', dlg='WREN', pause=.4), L('d2', 'Shadows do.', dlg='WREN', pause=1.0)], lead=.6, tail=1.0),
]))
S.append(dict(code='S60', day='2026-12-21', slot=1, title='The word that ran away', hook='Gus held a lantern to the page. The newest word ran away.',
  ask='If the words are shadow, whose shadow is writing them?', askLen=3.4, music={ 'mood': 'mystery' }, shots=[
  shot('office', 'day', OFFICE, { 'dunn': { 'at': [9.6, 12.2], 'pose': 'idle', 'face': 'l', 'hero': 1, 'lit': 0 }, 'gus': { 'at': [7.4, 12.6], 'pose': 'idle', 'face': 'r', 'lit': .8 } }, [
    L('n1', 'In the harbour office, Dunn drew every curtain, and Gus set the ledger down in the dark.'),
    L('n2', 'Then he lit his lantern and brought it, very slowly, toward the page.', pause=.5)], lead=1.0),
  ins('page', 'night', [L('n3', 'The newest word leaned. Then it slid away, letter by letter, into the fold of the book.', pause=.6)],
      { 'lines': PAGE, 'write': 'On the', 'erase': [1.6, 4.2], 'lamp': 'r', 'lampAt': [0, 1.2] }, at=(7.4, 12.6)),
  shot('dunn', 'day', { 'type': 'dive', 'at': [8.6, 1.0, 12.4], 'az': [-5, 2], 'd': [6, 5.6], 'h': [2.6, 2.4] }, { 'dunn': { 'at': [9.6, 12.2], 'pose': 'point', 'face': 'l', 'hero': 1, 'lit': 0 }, 'gus': { 'at': [7.4, 12.6], 'pose': 'look', 'face': 'r', 'lit': .8 } }, [
    L('d1', 'That’s not ink, Gus. That’s a shadow.', dlg='DUNN', pause=.4),
    L('n4', 'When Gus took the lantern away, the word crept back into its place, as if it had never left.', pause=1.0)], lead=.6, tail=1.0),
]))
S.append(dict(code='S61', day='2026-12-21', slot=2, title='Whose hand is it', hook='Gus asked the one person who once lost her shadow, and got it back.',
  ask='Someone bought Crane’s shadow. Is he already on the island?', askLen=3.4, music={ 'mood': 'dusk' }, shots=[
  shot('rocks', 'dusk', CAM['rocks'], { 'stranger': { 'at': [10.0, -44.4], 'pose': 'idle', 'face': 'r', 'hero': 1 }, 'gus': { 'at': [11.8, -43.6], 'pose': 'look', 'face': 'l' } }, [
    L('n1', 'At dusk Gus walked out to the north rocks. His mother was there, watching the tide come in.'),
    L('n2', 'He told her about the words that ran from the light.', pause=.5)], props=['wreck'], lead=1.0),
  shot('talk', 'dusk', { 'type': 'dive', 'at': [10.9, 1.0, -44.0], 'az': [-35, -26], 'd': [5.6, 5.2], 'h': [2.4, 2.2] }, { 'stranger': { 'at': [10.0, -44.4], 'pose': 'idle', 'face': 'r', 'hero': 1 }, 'gus': { 'at': [11.8, -43.6], 'pose': 'idle', 'face': 'l' } }, [
    L('d1', 'A sold shadow does its master’s work, Gus. Wherever its master is.', dlg='THE STRANGER', pause=.4),
    L('d2', 'That is Crane’s own shadow writing. For whoever bought it.', dlg='THE STRANGER', pause=.9)], props=['wreck'], lead=.6),
  shot('gus', 'dusk', { 'type': 'stage', 'at': [11.8, 1.0, -43.6], 'az': [-40, -30], 'd': [6.6, 6.2], 'h': [3.0, 2.8] }, { 'gus': { 'at': [11.8, -43.6], 'pose': 'look', 'face': 'l', 'hero': 1 } }, [
    L('n3', 'Payable to the bearer.', pause=.4), L('n4', 'The ledger had never been writing for Crane at all.', pause=1.0)], props=['wreck'], lead=.6, tail=1.0),
]))
S.append(dict(code='S62', day='2026-12-21', slot=3, title='No dark to write in', hook='No dark on the page, no word. Gus lit the wheelhouse from every side.',
  ask='It can’t write in the ledger. So it writes on our walls. What comes next?', askLen=3.8, music={ 'mood': 'dread' }, shots=[
  shot('deck', 'night', DECK, { 'gus': { 'at': G_DECK, 'y': .8, 'pose': 'idle', 'face': 'r', 'hero': 1, 'lit': 1 }, 'marlo': { 'at': [12.2, 15.6], 'pose': 'idle', 'face': 'r' }, 'mabel': { 'at': M_DECK, 'y': .8, 'pose': 'sit', 'face': 'l' } }, [
    L('n1', 'That night Marlo brought every lantern off the ferry. They hung them round the wheelhouse, inside and out.'),
    L('n2', 'There was no corner of the page left for a shadow to stand in.', pause=.5)], props=['barge'], ringAt=[15, .9, 19.6, 2.6], lead=1.0),
  ins('page', 'night', [L('n3', 'At three twelve, nothing happened. The page stayed exactly as it was. Gus nearly laughed.', pause=.5)], { 'lines': PAGE + ['On the'], 'lamp': 'l' }, at=G_DECK),
  shot('door', 'night', CAM['door'], { 'gus': { 'at': [21.4, -20.4], 'pose': 'lookUp', 'face': 'r', 'hero': 1 }, 'mabel': { 'at': [22.5, -20.0], 'pose': 'sit', 'face': 'l' } }, [
    L('n4', 'Then Mabel was gone, up the cliff path to the lighthouse, and Gus ran after her.', pause=.4)], lead=.6),
  ins('wall', 'night', [L('n5', 'On the white wall inside the tower, beside the stairs, in thin sloping letters, a third word.', pause=.3), L('n6', 'Longest.', pause=.9)],
      { 'paper': 'wall', 'lines': [], 'write': 'longest', 'at': [3.0, 4.4] }, at=(21.4, -20.4)),
  shot('tower', 'night', { 'type': 'stage', 'at': [21.4, 9.8, -20.4], 'az': [40, 32], 'd': [8, 7.6], 'h': [3.8, 3.6] }, { 'gus': { 'at': [21.4, -20.4], 'pose': 'lookUp', 'face': 'r', 'hero': 1 }, 'mabel': { 'at': [22.5, -20.0], 'pose': 'sit', 'face': 'l' } }, [], lead=.3, tail=1.0),
]))
S.append(dict(code='S63', day='2026-12-22', slot=1, title='On the longest night', hook='Three words. Old Wren knew the fourth before it was written.',
  ask='Nine days to midwinter. Who is coming to collect?', askLen=3.4, music={ 'mood': 'day' }, shots=[
  shot('post', 'day', CAM['post_day'], { 'wren': { 'at': [-6.9, 8.4], 'pose': 'idle', 'face': 'r', 'hero': 1, 'lit': 0 }, 'gus': { 'at': [-4.6, 8.8], 'pose': 'idle', 'face': 'l', 'lit': 0 } }, [
    L('n1', 'On. The. Longest. Gus read the three words to Wren, and she finished the line without looking up.'),
    L('d1', 'Night. On the longest night. That’s midwinter, Gus. Nine days.', dlg='WREN', pause=.6)], lead=1.0),
  shot('notice', 'day', OFFICE, { 'dunn': { 'at': [9.6, 12.2], 'pose': 'point', 'face': 'l', 'hero': 1, 'lit': 0 }, 'gus': { 'at': [7.4, 12.6], 'to': [8.2, 12.5], 'walk': [.2, 1.6], 'pose': 'walk', 'face': 'r', 'lit': 0 } }, [
    L('n2', 'At noon, Dunn pinned a council notice to the harbour office door.'),
    L('n3', 'An assessor was coming on the next ferry from the mainland, to put a value on the Keeper’s Island.', pause=.5)], lead=.6),
  shot('gus', 'day', { 'type': 'stage', 'at': [8.2, .9, 12.5], 'az': [-34, -24], 'd': [6.6, 6.2], 'h': [3.0, 2.8] }, { 'gus': { 'at': [8.2, 12.5], 'pose': 'look', 'face': 'r', 'hero': 1, 'lit': 0 } }, [
    L('n4', 'Payable to the bearer, on the longest night.', pause=.4), L('n5', 'Somebody meant to come and collect the island.', pause=1.0)], lead=.6, tail=1.0),
]))
S.append(dict(code='S64', day='2026-12-22', slot=2, title='The shadow at the end of the jetty', hook='Pip saw it slip off the barge. A shadow in a bowler hat.',
  ask='It is waiting for a boat. Whose boat?', askLen=3.2, music={ 'mood': 'dread' }, shots=[
  shot('fly', 'dusk', CAM['gull_follow'], { 'pip': { 'at': [10, 22], 'to': [-1, 30], 'y': 8, 'pose': 'fly', 'face': 'l', 'hero': 1 } }, [
    L('n1', 'At dusk Pip saw something slip off the grey barge onto the water. Dark. Upright. Wearing a bowler hat.')], props=['barge'], lead=1.0),
  shot('jetty', 'dusk', CAM['jetty'], { 'shade': { 'at': [-2.6, 38.4], 'pose': 'idle', 'face': 'l', 'hero': 1 } }, [
    L('n2', 'It slid the whole length of the jetty and stopped at the very end, where the ferry ties up.'),
    L('n3', 'It stood there facing the mainland, the way a dog waits by a door.', pause=.8)], lead=.6),
  shot('report', 'dusk', { 'type': 'stage', 'at': [-1.2, 4.8, -13.4], 'az': [20, 12], 'd': [9, 8.6], 'h': [4.2, 4.0] }, { 'gus': { 'at': [-1.2, -13.6], 'pose': 'idle', 'face': 'r', 'hero': 1 }, 'pip': { 'at': [.6, -13.2], 'pose': 'idle', 'face': 'l' }, 'mabel': { 'at': [-2.4, -13.2], 'pose': 'sit', 'face': 'r' } }, [
    L('n4', 'Pip told Gus the only way a gull can: by screaming at the cottage window until he came out.', pause=.4),
    L('n5', 'Gus understood. It wasn’t running away. It was waiting for its master’s boat.', pause=1.0)], lead=.6, tail=1.0),
]))
S.append(dict(code='S65', day='2026-12-22', slot=3, title='Paid in hundred-year-old coins', hook='The assessor booked a seat on Marlo’s ferry. He paid in very old coins.',
  ask='Who pays with brand-new coins from a hundred years ago?', askLen=3.4, music={ 'mood': 'mystery' }, shots=[
  shot('jetty', 'day', { 'type': 'stage', 'at': [-3, .6, 36], 'az': [-150, -160], 'd': [10, 9.4], 'h': [4.6, 4.4] }, { 'marlo': { 'at': [-2.4, 37.2], 'pose': 'idle', 'face': 'l', 'hero': 1, 'lit': 0 }, 'gus': { 'at': [-3.2, 36.2], 'pose': 'idle', 'face': 'r', 'lit': 0 } }, [
    L('n1', 'Marlo spread the ferry’s booking book open on a crate at the end of the jetty.'),
    L('d1', 'One passenger tomorrow. Mr E. Fenwick, council assessor. One way.', dlg='MARLO', pause=.5)], lead=1.0),
  ins('book', 'day', [L('n2', 'One way. Nobody books one way to this island unless they mean to stay.', pause=.5)],
      { 'lines': ['Ferry · Thursday', '1 passenger', 'Mr E. Fenwick, Assessor'], 'write': 'One way · paid in coin', 'at': [.4, 2.2], 'ink': 'ink' }, at=(-3.2, 36.2)),
  shot('coins', 'day', { 'type': 'dive', 'at': [-2.8, .6, 36.8], 'az': [-170, -176], 'd': [5.6, 5.2], 'h': [2.4, 2.2] }, { 'marlo': { 'at': [-2.4, 37.2], 'pose': 'idle', 'face': 'l', 'hero': 1, 'lit': 0 }, 'gus': { 'at': [-3.2, 36.2], 'pose': 'look', 'face': 'r', 'lit': 0 } }, [
    L('d2', 'And he paid in these.', dlg='MARLO', pause=.3),
    L('n3', 'Three silver coins. The king on them had been dead for a hundred years. They shone like new.', pause=1.0)], lead=.6, tail=1.0),
]))
S.append(dict(code='S66', day='2026-12-23', slot=1, title='The man who measured everything', hook='The ferry brought one passenger through the fog. He measured everything.',
  ask='Nobody told him the date. So how does he know?', askLen=3.4, music={ 'mood': 'tense' }, shots=[
  shot('ferry', 'dawn', { 'type': 'stage', 'at': [-3, .6, 36], 'az': [-150, -160], 'd': [11, 10.4], 'h': [5, 4.8] }, { 'fenwick': { 'at': [-2.6, 38.2], 'to': [-3.0, 36.8], 'walk': [.4, 2.4], 'pose': 'walk', 'face': 'l', 'hero': 1 }, 'marlo': { 'at': [-2.0, 38.8], 'pose': 'idle', 'face': 'l' }, 'gus': { 'at': [-3.4, 34.8], 'pose': 'idle', 'face': 'r' } }, [
    L('n1', 'The ferry came in through the fog at eight. One passenger stepped off. A tall man in a blue coat and a top hat.'),
    L('n2', 'Before he said good morning, he measured the jetty with a brass-tipped rod.', pause=.5)], lead=1.0),
  shot('hello', 'dawn', { 'type': 'dive', 'at': [-3.2, .6, 36.0], 'az': [-165, -172], 'd': [5.8, 5.4], 'h': [2.4, 2.2] }, { 'fenwick': { 'at': [-3.0, 36.8], 'pose': 'idle', 'face': 'l', 'hero': 1 }, 'gus': { 'at': [-3.4, 34.8], 'pose': 'idle', 'face': 'r' } }, [
    L('d1', 'Fenwick. Council assessor. I am here to value the island, Mr Keeper. Every stone of it.', dlg='FENWICK', pause=.4),
    L('d2', 'By the longest night, if you please.', dlg='FENWICK', pause=.9)], lead=.6),
  shot('gus', 'dawn', { 'type': 'stage', 'at': [-3.4, .6, 34.8], 'az': [-20, -12], 'd': [6.4, 6], 'h': [2.8, 2.6] }, { 'gus': { 'at': [-3.4, 34.8], 'pose': 'look', 'face': 'r', 'hero': 1 } }, [
    L('n3', 'The longest night. Gus had not told him that.', pause=.4), L('n4', 'Nobody had. Only the ledger knew.', pause=1.0)], lead=.6, tail=1.0),
]))
S.append(dict(code='S67', day='2026-12-23', slot=2, title='He never stands in the sun', hook='Fenwick measured the whole island. He never once stepped into the sun.',
  ask='Why would a man never stand in the sun?', askLen=3.2, music={ 'mood': 'day' }, shots=[
  shot('door', 'day', CAM['door'], { 'fenwick': { 'at': [20.2, -21.2], 'pose': 'ledger', 'face': 'r', 'hero': 1, 'lit': 0 }, 'gus': { 'at': [21.4, -19.8], 'pose': 'idle', 'face': 'l', 'lit': 0 }, 'mabel': { 'at': [22.5, -20.0], 'pose': 'sit', 'face': 'l' } }, [
    L('n1', 'All day Fenwick walked the island with his rod and his ledger, writing numbers.'),
    L('n2', 'At the lighthouse he measured the door, the steps and the tower. Mabel did not take her eyes off him.', pause=.5)], lead=1.0),
  shot('shade', 'day', { 'type': 'dive', 'at': [20.6, 9.8, -20.8], 'az': [30, 38], 'd': [6, 5.6], 'h': [2.6, 2.4] }, { 'fenwick': { 'at': [20.2, -21.2], 'pose': 'idle', 'face': 'r', 'hero': 1, 'lit': 0 }, 'mabel': { 'at': [21.6, -20.4], 'pose': 'idle', 'face': 'l' } }, [
    L('n3', 'Gus noticed it at noon. Fenwick always stood in shade. Under the tower. Under a wall. Under his own hat.', pause=.4),
    L('n4', 'Mabel noticed something else. She hissed at the ground beside his feet. There was nothing there.', pause=.9)], lead=.6),
  shot('gus', 'day', { 'type': 'stage', 'at': [21.4, 9.8, -19.8], 'az': [50, 42], 'd': [6.6, 6.2], 'h': [3.0, 2.8] }, { 'gus': { 'at': [21.4, -19.8], 'pose': 'look', 'face': 'l', 'hero': 1, 'lit': 0 } }, [
    L('n5', 'Or nothing Gus could see.', pause=1.0)], lead=.6, tail=1.0),
]))
S.append(dict(code='S68', day='2026-12-23', slot=3, title='The price of an island', hook='Fenwick put a price on the Keeper’s Island. It was not money.',
  ask='Can a promise made in 1926 still be collected?', askLen=3.4, music={ 'mood': 'dusk' }, shots=[
  shot('quay', 'dusk', { 'type': 'stage', 'at': [9, .9, 13.2], 'az': [-15, -5], 'd': [11, 10.4], 'h': [4.8, 4.5] }, { 'fenwick': { 'at': [11.2, 13.8], 'pose': 'ledger', 'face': 'l', 'hero': 1 }, 'dunn': { 'at': [9.2, 13.0], 'pose': 'idle', 'face': 'r' }, 'wren': { 'at': [7.2, 13.4], 'pose': 'idle', 'face': 'r' }, 'gus': { 'at': [5.6, 13.0], 'pose': 'idle', 'face': 'r' } }, [
    L('n1', 'At dusk the council met on the quay to hear the assessor’s number.'),
    L('n2', 'Fenwick did not give a number. He opened his own ledger and read from it.', pause=.5)], lead=1.0),
  shot('read', 'dusk', { 'type': 'dive', 'at': [10.4, 1.0, 13.6], 'az': [-10, -4], 'd': [5.8, 5.4], 'h': [2.4, 2.2] }, { 'fenwick': { 'at': [11.2, 13.8], 'pose': 'ledger', 'face': 'l', 'hero': 1 }, 'dunn': { 'at': [9.2, 13.0], 'pose': 'idle', 'face': 'r' } }, [
    L('d1', 'Pledged in 1926, by the keeper of the light. Payable to the bearer, on the longest night.', dlg='FENWICK', pause=.4),
    L('d2', 'I am the bearer.', dlg='FENWICK', pause=.9)], lead=.6),
  shot('gus', 'dusk', { 'type': 'stage', 'at': [5.6, .9, 13.0], 'az': [-34, -24], 'd': [6.6, 6.2], 'h': [3.0, 2.8] }, { 'gus': { 'at': [5.6, 13.0], 'pose': 'look', 'face': 'r', 'hero': 1 } }, [
    L('n3', 'In 1926, the keeper of the light was Gus’s grandfather.', pause=1.0)], lead=.6, tail=1.0),
]))
S.append(dict(code='S69', day='2026-12-24', slot=1, title='The other half of the page', hook='The wreckers’ ledger had the other half of the 1926 entry.',
  ask='If Fenwick owns the light, what happens to the ships at 3:12?', askLen=3.6, music={ 'mood': 'mystery' }, shots=[
  shot('cottage', 'night', CAM['cottage'], { 'gus': { 'at': [-1.2, -13.6], 'pose': 'look', 'face': 'r', 'hero': 1, 'lit': 1 }, 'mabel': { 'at': [.4, -13.3], 'pose': 'sit', 'face': 'l' } }, [
    L('n1', 'That night Gus laid two ledgers side by side. Crane’s, and the wreckers’ ledger from Wren’s drawer.'),
    L('n2', 'Both had a line for 1926. Both in his grandfather’s hand.', pause=.5)], lead=1.0),
  ins('page', 'night', [L('n3', 'To S. Crane. My shadow, for four years. And after, the light.', pause=.6)],
      { 'lines': ['1926.'], 'write': 'To S. Crane: my shadow, for four years. And after, the light.', 'at': [.3, 3.6], 'ink': 'old' }, at=(-1.2, -13.6)),
  shot('gus', 'night', { 'type': 'dive', 'at': [-1.2, 5.0, -13.6], 'az': [20, 26], 'd': [5.6, 5.2], 'h': [2.4, 2.2] }, { 'gus': { 'at': [-1.2, -13.6], 'pose': 'look', 'face': 'r', 'hero': 1, 'lit': 1 } }, [
    L('n4', 'Not the island. The light. Whoever holds that page owns the lamp.', pause=.4),
    L('n5', 'And a lamp that belongs to someone else can be put out whenever he likes.', pause=1.0)], lead=.6, tail=1.0),
]))
S.append(dict(code='S70', day='2026-12-24', slot=2, title='Two shadows', hook='Gus needed Fenwick in the sun for one second. Pip gave him two.',
  ask='A man with two shadows. Where did he get the second one?', askLen=3.6, music={ 'mood': 'dread' }, shots=[
  shot('quay', 'day', CAM['quay_wide'], { 'fenwick': { 'at': [9.8, 12.6], 'pose': 'ledger', 'face': 'r', 'hero': 1, 'lit': 0 }, 'gus': { 'at': [7.6, 13.2], 'pose': 'idle', 'face': 'r', 'lit': 0 }, 'pip': { 'at': [6, 20], 'to': [9.6, 13.2], 'walk': [1.0, 2.6], 'y': 3, 'pose': 'fly', 'face': 'r' } }, [
    L('n1', 'At noon Fenwick stood in the shade of the harbour office, as always, measuring the quay.'),
    L('n2', 'Pip dropped out of the sky at him, screaming, and Fenwick stepped back without thinking.', pause=.4)], lead=1.0),
  shot('sun', 'day', { 'type': 'stage', 'at': [10.2, .9, 13.6], 'az': [-20, -12], 'd': [7, 6.6], 'h': [4.4, 4.2] }, { 'fenwick': { 'at': [10.4, 13.8], 'pose': 'idle', 'face': 'l', 'hero': 1, 'lit': 0, 'twin': 145 } }, [
    L('n3', 'One step. Out of the shade. Into the full noon light.', pause=.5),
    L('n4', 'On the stones at his feet lay two shadows. His own. And one more, pointing the wrong way, wearing a bowler hat.', pause=1.0)], lead=.6),
  shot('gus', 'day', { 'type': 'stage', 'at': [7.6, .9, 13.2], 'az': [-34, -24], 'd': [6.6, 6.2], 'h': [3.0, 2.8] }, { 'gus': { 'at': [7.6, 13.2], 'pose': 'look', 'face': 'r', 'hero': 1, 'lit': 0 } }, [
    L('n5', 'Crane’s shadow had found its master.', pause=1.0)], lead=.6, tail=1.0),
]))
# ============================================================ CHAPTER VI · TWO SHADOWS ============================================================
S.append(dict(code='S71', day='2026-12-24', slot=3, title='A ship for every year', hook='Fenwick didn’t hide his second shadow. He smiled at it.',
  ask='Eight days left. How do you stop a man the law says is right?', askLen=3.6, music={ 'mood': 'tense' }, shots=[
  shot('quay', 'day', { 'type': 'stage', 'at': [9.5, .9, 13.4], 'az': [-20, -8], 'd': [10, 9.4], 'h': [4.6, 4.3] }, { 'fenwick': { 'at': [10.4, 13.8], 'pose': 'idle', 'face': 'l', 'hero': 1, 'lit': 0, 'twin': 145 }, 'gus': { 'at': [8.4, 13.2], 'pose': 'idle', 'face': 'r', 'lit': 0 } }, [
    L('n1', 'Fenwick brushed down his blue coat as if gulls attacked him every day.'),
    L('d1', 'Yes, two. A man of my age needs a spare.', dlg='FENWICK', pause=.5)], lead=1.0),
  shot('deal', 'day', { 'type': 'dive', 'at': [10.0, 1.0, 13.6], 'az': [-15, -8], 'd': [5.8, 5.4], 'h': [2.4, 2.2] }, { 'fenwick': { 'at': [10.4, 13.8], 'pose': 'idle', 'face': 'l', 'hero': 1, 'lit': 0, 'twin': 145 }, 'gus': { 'at': [8.4, 13.2], 'pose': 'look', 'face': 'r', 'lit': 0 } }, [
    L('d2', 'On the longest night the light is mine, Mr Keeper. And a light kept dark is worth a ship a year.', dlg='FENWICK', pause=.9)], lead=.6),
  shot('gus', 'day', { 'type': 'stage', 'at': [8.4, .9, 13.2], 'az': [-34, -24], 'd': [6.6, 6.2], 'h': [3.0, 2.8] }, { 'gus': { 'at': [8.4, 13.2], 'pose': 'look', 'face': 'r', 'hero': 1, 'lit': 0 } }, [
    L('n2', 'A ship for every year. The same bargain that took his mother.', pause=.4),
    L('n3', 'Fenwick had not come to value the island. He had come to wreck it.', pause=1.0)], lead=.6, tail=1.0),
]))
S.append(dict(code='S72', day='2026-12-25', slot=1, title='An unsigned page', hook='Dunn found the rule in a book older than the harbour.',
  ask='Two words, six nights. Can they keep every shadow off one page?', askLen=3.6, music={ 'mood': 'day' }, shots=[
  shot('office', 'day', OFFICE, { 'dunn': { 'at': [9.6, 12.2], 'pose': 'idle', 'face': 'l', 'hero': 1, 'lit': 0 }, 'gus': { 'at': [7.4, 12.6], 'pose': 'idle', 'face': 'r', 'lit': 0 } }, [
    L('n1', 'Dunn spent all night with the harbour’s oldest law book, the one with the brass corners.'),
    L('d1', 'A pledge to the bearer must name the bearer. By the date. In the same book.', dlg='DUNN', pause=.5)], lead=1.0),
  shot('rule', 'day', { 'type': 'dive', 'at': [8.6, 1.0, 12.4], 'az': [-5, 2], 'd': [6, 5.6], 'h': [2.6, 2.4] }, { 'dunn': { 'at': [9.6, 12.2], 'pose': 'point', 'face': 'l', 'hero': 1, 'lit': 0 }, 'gus': { 'at': [7.4, 12.6], 'pose': 'look', 'face': 'r', 'lit': 0 } }, [
    L('d2', 'Until his name is on that page, Gus, it’s just ink.', dlg='DUNN', pause=.9)], lead=.6),
  shot('gus', 'day', { 'type': 'stage', 'at': [7.4, .9, 12.6], 'az': [-34, -24], 'd': [6.6, 6.2], 'h': [3.0, 2.8] }, { 'gus': { 'at': [7.4, 12.6], 'pose': 'look', 'face': 'r', 'hero': 1, 'lit': 0 } }, [
    L('n2', 'Two words left. A name. And the shadow wrote one word a night.', pause=.4),
    L('n3', 'Unless it never found a dark corner to write in.', pause=1.0)], lead=.6, tail=1.0),
]))
S.append(dict(code='S73', day='2026-12-25', slot=2, title='The Wenna Grey', hook='Marlo found her grandmother in Crane’s ledger. Under a ship called the Wenna Grey.',
  ask='Every crossed-out ship was a year for someone. How old is Fenwick?', askLen=3.6, music={ 'mood': 'sad' }, shots=[
  shot('jetty', 'dusk', { 'type': 'stage', 'at': [-3, .6, 36], 'az': [-150, -160], 'd': [10, 9.4], 'h': [4.6, 4.4] }, { 'marlo': { 'at': [-2.4, 37.2], 'pose': 'idle', 'face': 'l', 'hero': 1 }, 'gus': { 'at': [-3.2, 36.2], 'pose': 'idle', 'face': 'r' } }, [
    L('n1', 'Marlo had read Crane’s ledger all afternoon. The old pages. The crossed-out ships.'),
    L('d1', 'The Wenna Grey. Nineteen fifty-two. My grandmother was the cook. She was the only one they found.', dlg='MARLO', pause=.6, emo=.7)], lead=1.0),
  ins('page', 'dusk', [L('n2', 'Crossed out in a neat hand, like a debt that had been paid.', pause=.6)],
      { 'lines': ['The Keeper’s Daughter', 'The Saltgrass · 1939'], 'write': 'The Wenna Grey · 1952', 'at': [.2, 1.4], 'ink': 'old' }, at=(-3.2, 36.2)),
  shot('marlo', 'dusk', { 'type': 'dive', 'at': [-2.8, .6, 36.8], 'az': [-170, -176], 'd': [5.6, 5.2], 'h': [2.4, 2.2] }, { 'marlo': { 'at': [-2.4, 37.2], 'pose': 'idle', 'face': 'l', 'hero': 1 }, 'gus': { 'at': [-3.2, 36.2], 'pose': 'look', 'face': 'r' } }, [
    L('n3', 'Marlo shut the ledger very gently, the way you put down something you want to throw.', pause=.4, emo=.6),
    L('n4', 'Then she asked Gus what they were going to do. Not if. What.', pause=1.0, emo=.6)], lead=.6, tail=1.0),
]))
S.append(dict(code='S74', day='2026-12-25', slot=3, title='Assessor, 1926', hook='Old Wren found Mr Fenwick in a council register. From 1926. Same age.',
  ask='Fenwick has been collecting for a hundred years. What is he afraid of?', askLen=3.6, music={ 'mood': 'mystery' }, shots=[
  shot('post', 'day', CAM['post_day'], { 'wren': { 'at': [-6.9, 8.4], 'pose': 'idle', 'face': 'r', 'hero': 1, 'lit': 0 }, 'gus': { 'at': [-4.6, 8.8], 'pose': 'idle', 'face': 'l', 'lit': 0 }, 'mabel': { 'at': [-3.6, 9.2], 'pose': 'sit', 'face': 'l' } }, [
    L('n1', 'Wren keeps every council paper the island has ever had, in boxes nobody else is allowed to touch.'),
    L('n2', 'In the box for 1926, she found the assessor who valued the island the year Gus’s grandfather signed.', pause=.5)], lead=1.0),
  ins('register', 'day', [L('n3', 'Assessor, 1926. Mr E. Fenwick.', pause=.6)],
      { 'lines': ['Council of the Keeper’s Island', 'Valuation of the light, 1926'], 'write': 'Assessor: Mr E. Fenwick', 'at': [.2, 1.6], 'ink': 'old' }, at=(-4.6, 8.8)),
  shot('tale', 'day', { 'type': 'stage', 'at': [-6.5, 1.0, 8.2], 'az': [-18, -12], 'd': [8.6, 8.2], 'h': [4.0, 3.8] }, { 'wren': { 'at': [-6.9, 8.4], 'pose': 'open', 'face': 'r', 'hero': 1, 'lit': 0 }, 'gus': { 'at': [-4.6, 8.8], 'pose': 'look', 'face': 'l', 'lit': 0 } }, [
    L('d1', 'Same name. Same rod. Same hat, I shouldn’t wonder.', dlg='WREN', pause=.4),
    L('d2', 'He was here when your grandfather sold his shadow, Gus. He’s the one who bought Crane’s.', dlg='WREN', pause=1.0)], lead=.6, tail=1.0),
]))
S.append(dict(code='S75', day='2026-12-26', slot=1, title='Night one', hook='Night one. Lanterns on every side of one page. Fenwick watched from the quay.',
  ask='He can wait. Can they keep the lanterns burning for six more nights?', askLen=3.8, music={ 'mood': 'tense' }, shots=[
  shot('deck', 'night', DECK, { 'gus': { 'at': G_DECK, 'y': .8, 'pose': 'idle', 'face': 'r', 'hero': 1, 'lit': 1 }, 'marlo': { 'at': [12.2, 15.6], 'pose': 'idle', 'face': 'r' }, 'mabel': { 'at': M_DECK, 'y': .8, 'pose': 'sit', 'face': 'l' } }, [
    L('n1', 'They lit the wheelhouse from every side again, and sat down beside the page to wait.', pause=.5)], props=['barge'], ringAt=[15, .9, 19.6, 2.6], lead=1.0),
  shot('wait', 'night', BARGE, { 'fenwick': { 'at': [10.2, 14.6], 'to': [11.0, 15.2], 'walk': [.3, 2.2], 'pose': 'walk', 'face': 'r', 'hero': 1, 'twin': 215 }, 'marlo': { 'at': [12.2, 15.6], 'pose': 'idle', 'face': 'l' } }, [
    L('n2', 'At midnight Fenwick strolled down the quay in his blue coat, and stopped just outside the light.', pause=.5),
    L('d1', 'Good evening. Do carry on. I can wait.', dlg='FENWICK', pause=.6),
    L('n3', 'At three twelve, the page stayed clean.', pause=.5)], props=['barge'], ringAt=[15, .9, 19.6, 2.6], lead=.6),
  shot('twin', 'night', { 'type': 'dive', 'at': [11.0, 1.0, 15.2], 'az': [-50, -42], 'd': [5.6, 5.2], 'h': [3.0, 2.8] }, { 'fenwick': { 'at': [11.0, 15.2], 'pose': 'idle', 'face': 'r', 'hero': 1, 'twin': 215 } }, [
    L('n4', 'But all night, at the edge of the lanterns, his second shadow lay on the stones. Pointing at the barge.', pause=1.0)], props=['barge'], lead=.6, tail=1.0),
]))
S.append(dict(code='S76', day='2026-12-26', slot=2, title='Sold out of oil', hook='Gus went to buy lamp oil. Fenwick had already bought it all.',
  ask='The lamp, or the page. Which would you keep lit?', askLen=3.4, music={ 'mood': 'day' }, shots=[
  shot('office', 'day', OFFICE, { 'dunn': { 'at': [9.6, 12.2], 'pose': 'idle', 'face': 'l', 'hero': 1, 'lit': 0 }, 'gus': { 'at': [7.4, 12.6], 'pose': 'idle', 'face': 'r', 'lit': 0 } }, [
    L('n1', 'In the morning, the island’s only shop had a sign on the door. Sold out. Every can of lamp oil.'),
    L('n2', 'Dunn checked the harbour store. Empty. The receipts were signed E. Fenwick, in a neat sloping hand.', pause=.5)], lead=1.0),
  shot('count', 'day', CAM['cottage'], { 'gus': { 'at': [-1.2, -13.6], 'pose': 'look', 'face': 'r', 'hero': 1, 'lit': 0 }, 'rollo': { 'at': [-2.6, -13.2], 'pose': 'idle', 'face': 'r' }, 'mabel': { 'at': [.4, -13.3], 'pose': 'sit', 'face': 'l' } }, [
    L('n3', 'Gus counted what they had left. Enough for the lighthouse. Or for the barge. Not both.', pause=.4),
    L('n4', 'Rollo sat on the last can, as if that would help. It did not.', pause=1.0)], lead=.6, tail=1.0),
]))
S.append(dict(code='S77', day='2026-12-26', slot=3, title='Mabel sits in the right place', hook='Mabel solved it the way she solves everything. She sat in the right place.',
  ask='The page is in the lighthouse now. What will Fenwick do?', askLen=3.4, music={ 'mood': 'dusk' }, shots=[
  shot('door', 'dusk', CAM['door'], { 'mabel': { 'at': [22.5, -20.0], 'pose': 'sit', 'face': 'l', 'hero': 1 }, 'gus': { 'at': [21.0, -19.6], 'pose': 'idle', 'face': 'r' } }, [
    L('n1', 'That evening Mabel would not leave the lighthouse. She sat on the top step and stared at the lamp.'),
    L('n2', 'Gus followed her look, up to the lamp room, where the light turns all night on every side at once.', pause=.5)], lamp='on', lead=1.0),
  shot('up', 'dusk', { 'type': 'dive', 'at': [21.0, 9.8, -19.6], 'az': [50, 58], 'd': [5.8, 5.4], 'h': [2.0, 1.8] }, { 'gus': { 'at': [21.0, -19.6], 'pose': 'lookUp', 'face': 'r', 'hero': 1 } }, [
    L('n3', 'The brightest light on the island, with no corner for a shadow to stand in. And one can of oil would do.', pause=.5)], lamp='on', lead=.6),
  shot('carry', 'dusk', { 'type': 'stage', 'at': [21.4, 9.8, -20.4], 'az': [30, 22], 'd': [9, 8.6], 'h': [4.4, 4.2] }, { 'gus': { 'at': [20.4, -18.8], 'to': [21.4, -20.2], 'walk': [.3, 2.0], 'pose': 'walk', 'face': 'r', 'hero': 1 }, 'mabel': { 'at': [22.5, -20.0], 'pose': 'sit', 'face': 'l' } }, [
    L('n4', 'Gus carried Crane’s ledger up the hundred and twelve steps, and laid it open beside the lamp.', pause=1.0)], lamp='on', lead=.6, tail=1.0),
]))
S.append(dict(code='S78', day='2026-12-27', slot=1, title='A knock at the lighthouse', hook='At midnight someone knocked on the lighthouse door. Politely. Three times.',
  ask='Only one shadow left with him. Where did the other one go?', askLen=3.6, music={ 'mood': 'dread' }, shots=[
  shot('knock', 'night', CAM['door'], { 'fenwick': { 'at': [20.0, -18.4], 'pose': 'idle', 'face': 'r', 'hero': 1, 'twin': 215 }, 'gus': { 'at': [21.4, -20.4], 'pose': 'idle', 'face': 'l', 'lit': 1 } }, [
    L('n1', 'Fenwick stood below the tower with his hat in his hands, just outside the ring of the lamp.'),
    L('d1', 'Keep your page, Mr Keeper. Keep it lit. Six nights is a long time to stay awake.', dlg='FENWICK', pause=.5)], lamp='on', events=[{ 't': .4, 'kind': 'thump' }, { 't': .78, 'kind': 'thump' }, { 't': 1.16, 'kind': 'thump' }], lead=1.0),
  shot('patient', 'night', { 'type': 'dive', 'at': [20.4, 9.8, -18.8], 'az': [40, 48], 'd': [5.8, 5.4], 'h': [2.4, 2.2] }, { 'fenwick': { 'at': [20.0, -18.4], 'pose': 'idle', 'face': 'r', 'hero': 1, 'twin': 215 } }, [
    L('d2', 'My shadow is very patient. And yours is not even your own.', dlg='FENWICK', pause=.9)], lamp='on', lead=.6),
  shot('gone', 'night', { 'type': 'stage', 'at': [19.0, 9.6, -16.0], 'az': [60, 52], 'd': [10, 9.4], 'h': [4.6, 4.4] }, { 'fenwick': { 'at': [20.0, -18.4], 'to': [16.4, -13.2], 'walk': [.4, 3.0], 'pose': 'walk', 'face': 'l', 'hero': 1 }, 'gus': { 'at': [21.4, -20.4], 'pose': 'look', 'face': 'l', 'lit': 1 } }, [
    L('n2', 'Then he walked away down the cliff path. Only one shadow went with him.', pause=.5),
    L('n3', 'The other was somewhere on the island. On its own.', pause=1.0)], lamp='on', lead=.6, tail=1.0),
]))
S.append(dict(code='S79', day='2026-12-27', slot=2, title='Twelve seconds of dark', hook='At 3:12 the great lamp went dark. Something was on the stairs.',
  ask='How do you keep a lamp from ever going dark?', askLen=3.4, music={ 'mood': 'dread' }, shots=[
  shot('lamp', 'night', CAM['island_map'], {}, [
    L('n1', 'At three twelve the great lamp shuddered and went out, the way it had not done since the summer.'),
    L('n2', 'Twelve seconds of dark. The old trouble, back for one night.', pause=.6)], lamp={ 'flicker': 1.2, 'len': 12, 'back': 1 }, lead=1.0),
  shot('stairs', 'night', { 'type': 'stage', 'at': [21.4, 9.8, -20.4], 'az': [40, 30], 'd': [9, 8.6], 'h': [4.4, 4.2] }, { 'gus': { 'at': [21.4, -20.4], 'pose': 'up', 'face': 'r', 'hero': 1, 'lit': .6 }, 'mabel': { 'at': [22.5, -20.0], 'pose': 'idle', 'face': 'l' } }, [
    L('n3', 'And in the dark, Gus heard it climbing. Not footsteps. A sound like pages being turned.', pause=.8)], lamp='off', lead=.6),
  ins('page', 'night', [L('n4', 'When the light came back, there was one new letter on the page.', pause=.3), L('n5', 'F.', pause=.9)],
      { 'lines': PAGE + ['On the longest night,'], 'write': 'F', 'at': [2.6, 3.0] }, at=(21.4, -20.4)),
  shot('gus', 'night', { 'type': 'dive', 'at': [21.4, 9.8, -20.4], 'az': [40, 48], 'd': [5.6, 5.2], 'h': [2.4, 2.2] }, { 'gus': { 'at': [21.4, -20.4], 'pose': 'up', 'face': 'r', 'hero': 1, 'lit': .8 } }, [], lamp='on', lead=.3, tail=1.0),
]))
S.append(dict(code='S80', day='2026-12-27', slot=3, title='A hundred and forty kitchens', hook='Fenwick bought all the oil. He forgot about a hundred and forty kitchens.',
  ask='Is a village of candles enough against a shadow?', askLen=3.4, music={ 'mood': 'day' }, shots=[
  shot('village', 'day', CAM['island_map'], {}, [
    L('n1', 'Wren went door to door with a basket. Not for oil. For candles.'),
    L('n2', 'Birthday candles. Church candles. Stubs from drawers nobody had opened in years.', pause=.5)], lead=1.0),
  shot('post', 'day', CAM['post_day'], { 'wren': { 'at': [-6.9, 8.4], 'pose': 'open', 'face': 'r', 'hero': 1, 'lit': 0 }, 'gus': { 'at': [-4.6, 8.8], 'pose': 'idle', 'face': 'l', 'lit': 0 } }, [
    L('d1', 'A hundred and forty kitchens, Gus. Every one has a drawer of candles.', dlg='WREN', pause=.4),
    L('d2', 'On the longest night, nobody on this island sleeps in the dark.', dlg='WREN', pause=.9, swell=True)], lead=.6),
  shot('gus', 'day', { 'type': 'stage', 'at': [-4.6, 1.0, 8.8], 'az': [-34, -24], 'd': [6.6, 6.2], 'h': [3.0, 2.8] }, { 'gus': { 'at': [-4.6, 8.8], 'pose': 'look', 'face': 'l', 'hero': 1, 'lit': 0 } }, [
    L('n3', 'Gus counted the baskets. It was more light than the lamp had ever made.', pause=1.0, emo=.6)], lead=.6, tail=1.0),
]))
S.append(dict(code='S81', day='2026-12-28', slot=1, title='Marlo’s answer', hook='Fenwick made Marlo an offer. Her grandmother’s last year, given back.',
  ask='A shadow runs from the light. What if there’s nowhere left to run?', askLen=3.6, music={ 'mood': 'tense' }, shots=[
  shot('jetty', 'night', CAM['jetty'], { 'marlo': { 'at': [-2.4, 37.6], 'pose': 'idle', 'face': 'l', 'hero': 1 }, 'fenwick': { 'at': [-3.4, 34.8], 'to': [-3.0, 36.4], 'walk': [.6, 2.4], 'pose': 'walk', 'face': 'r' } }, [
    L('n1', 'Marlo was bolting the ferry’s searchlight to the jetty when Fenwick walked out of the dark.'),
    L('d1', 'The Wenna Grey gave me a year, Miss Marlo. I could give it back.', dlg='FENWICK', pause=.5)], lead=1.0),
  shot('no', 'night', { 'type': 'dive', 'at': [-2.8, .6, 37.0], 'az': [-170, -176], 'd': [5.6, 5.2], 'h': [2.4, 2.2] }, { 'marlo': { 'at': [-2.4, 37.6], 'pose': 'idle', 'face': 'l', 'hero': 1 }, 'fenwick': { 'at': [-3.0, 36.4], 'pose': 'idle', 'face': 'r', 'twin': 200 } }, [
    L('d2', 'Keep it. She’d want you to choke on it.', dlg='MARLO', pause=.9, emo=.8)], lead=.6),
  shot('light', 'night', { 'type': 'stage', 'at': [-3.0, .6, 36.4], 'az': [-20, -12], 'd': [6.4, 6], 'h': [2.8, 2.6] }, { 'fenwick': { 'at': [-3.0, 36.4], 'pose': 'idle', 'face': 'r', 'hero': 1, 'twin': 200, 'lit': 1 } }, [
    L('n2', 'Marlo swung the searchlight round until it hit him full in the face.', pause=.4),
    L('n3', 'Both his shadows ran behind him, as far as they could go.', pause=1.0)], lead=.6, tail=1.0),
]))
S.append(dict(code='S82', day='2026-12-28', slot=2, title='The longest night', hook='The longest night. Every window on the island was lit.',
  ask='Three hours to 3:12. What would you do with twelve seconds of dark?', askLen=3.8, music={ 'mood': 'mystery' }, shots=[
  shot('island', 'night', CAM['island_map'], {}, [
    L('n1', 'At dusk on the longest night, the island lit itself. Every window. Every doorstep. A ring of candles round the tower.'),
    L('n2', 'From the sea, Marlo said later, it looked like a second sky.', pause=.6, swell=True)], ringAt=[21.4, 9.3, -20.4, 4.2], lamp='on', lead=1.0),
  shot('edge', 'night', CAM['door'], { 'fenwick': { 'at': [18.0, -15.6], 'to': [19.0, -17.0], 'walk': [.3, 1.8], 'pose': 'walk', 'face': 'r', 'hero': 1, 'twin': 215 }, 'gus': { 'at': [21.4, -20.4], 'pose': 'idle', 'face': 'l', 'lit': 1 }, 'mabel': { 'at': [22.5, -20.0], 'pose': 'sit', 'face': 'l' } }, [
    L('n3', 'At midnight, Fenwick came up the cliff path and stopped at the edge of the candles.'),
    L('d1', 'Three hours, Mr Keeper. Then your lamp sleeps for twelve seconds. It always does.', dlg='FENWICK', pause=.6)], ringAt=[21.4, 9.3, -20.4, 4.2], lamp='on', lead=.6),
  shot('gus', 'night', { 'type': 'dive', 'at': [21.4, 9.8, -20.4], 'az': [40, 48], 'd': [5.6, 5.2], 'h': [2.4, 2.2] }, { 'gus': { 'at': [21.4, -20.4], 'pose': 'look', 'face': 'l', 'hero': 1, 'lit': 1 } }, [
    L('n4', 'Gus didn’t answer. He had already decided what to do at three twelve.', pause=1.0)], ringAt=[21.4, 9.3, -20.4, 4.2], lamp='on', lead=.6, tail=1.0),
]))
S.append(dict(code='S83', day='2026-12-28', slot=3, title='Light from every side', hook='3:12. The lamp went dark. Then every candle on the island rose at once.',
  ask='He lived a hundred years on a borrowed shadow. What is left of him now?', askLen=3.8, music={ 'mood': 'tense' }, shots=[
  shot('dark', 'night', CAM['island_map'], {}, [
    L('n1', 'At three twelve, right on time, the great lamp went dark.'),
    L('n2', 'And all across the island, in the village, on the ferry, on the cliff, a hundred and forty candles lifted at once.', pause=.6, swell=True)],
    ringAt=[21.4, 9.3, -20.4, 4.2], lamp={ 'flicker': .6, 'len': 12, 'back': 1 }, lead=1.0),
  ins('page', 'night', [L('n3', 'Light from every side. The pen in the dark found no dark to write in.', pause=.6)], { 'lines': PAGE + ['On the longest night, F'], 'lamp': 'r' }, at=(21.4, -20.4)),
  shot('leave', 'night', { 'type': 'stage', 'at': [19.0, 9.4, -17.0], 'az': [50, 44], 'd': [7, 6.6], 'h': [3.6, 3.4] }, { 'fenwick': { 'at': [19.0, -17.0], 'pose': 'idle', 'face': 'r', 'hero': 1, 'twin': { 'az': 200, 'leave': 1.6, 'len': 3.0 } } }, [
    L('n4', 'At the edge of the circle, Fenwick’s second shadow turned. It had nowhere left to fall.', pause=.4),
    L('n5', 'So it left him. It slid away down the cliff toward the sea, the way the first one went home.', pause=1.0)], ringAt=[21.4, 9.3, -20.4, 4.2], lamp='on', lead=.6, tail=1.0),
]))
S.append(dict(code='S84', day='2026-12-29', slot=1, title='Kept', hook='At dawn, the man in the blue coat was very, very old.',
  ask='His grandfather’s hand, written last night. Who was holding the pen?', askLen=3.8, music={ 'mood': 'sad' }, shots=[
  shot('steps', 'dawn', CAM['door'], { 'fenwick': { 'at': [20.4, -19.0], 'pose': 'old', 'face': 'r', 'hero': 1 }, 'gus': { 'at': [21.8, -20.2], 'pose': 'idle', 'face': 'l' } }, [
    L('n1', 'When the sun came up, Fenwick was sitting at the foot of the tower. His hair had gone white in one night.'),
    L('d1', 'A hundred and nine, Mr Keeper. I had quite forgotten.', dlg='FENWICK', pause=.6, speed=.92)], lamp='on', lead=1.0),
  shot('ferry', 'dawn', { 'type': 'stage', 'at': [-3, .6, 36], 'az': [-150, -160], 'd': [11, 10.4], 'h': [5, 4.8] }, { 'fenwick': { 'at': [-3.2, 35.0], 'to': [-2.8, 37.6], 'walk': [.3, 3.0], 'pose': 'oldwalk', 'face': 'l', 'hero': 1 }, 'marlo': { 'at': [-2.2, 38.4], 'pose': 'idle', 'face': 'l' } }, [
    L('n2', 'Marlo took him across on the first ferry. One way, as booked.', pause=.6)], lead=.6),
  ins('page', 'dawn', [L('n3', 'Up in the lamp room, under the unfinished line, someone had written one more word.', pause=.4),
                       L('n4', 'Gus knew the hand. His grandfather’s. Kept.', pause=1.0, emo=.7)],
      { 'lines': PAGE + ['On the longest night, F'], 'write': 'Kept.', 'at': [5.0, 6.2], 'ink': 'old' }, at=(21.8, -20.2)),
  shot('tower', 'dawn', { 'type': 'stage', 'at': [21.4, 9.8, -20.4], 'az': [40, 32], 'd': [9, 8.6], 'h': [4.2, 4.0] }, { 'gus': { 'at': [21.4, -20.4], 'pose': 'lookUp', 'face': 'r', 'hero': 1 }, 'mabel': { 'at': [22.5, -20.0], 'pose': 'sit', 'face': 'l' } }, [], lamp='on', lead=.3, tail=1.0),
]))
# ============================================================ CHAPTER VII · MIDWINTER (opener) ============================================================
S.append(dict(code='S85', day='2026-12-29', slot=2, title='Under the loose board', hook='Under a loose board in the lamp room: four logbooks, 1926 to 1930.',
  ask='Four years with no shadow. What did he write about every night?', askLen=3.6, music={ 'mood': 'mystery' }, shots=[
  shot('door', 'day', CAM['door'], { 'gus': { 'at': [21.4, -20.4], 'pose': 'lookUp', 'face': 'r', 'hero': 1, 'lit': 0 }, 'mabel': { 'at': [22.5, -20.0], 'pose': 'sit', 'face': 'l' } }, [
    L('n1', 'One board in the lamp room had always creaked. In thirty years Gus had never once lifted it.'),
    L('n2', 'Under it, wrapped in oilcloth, were four keeper’s logbooks. One for every year his grandfather had no shadow.', pause=.5)], lead=1.0),
  ins('log', 'day', [L('n3', 'The first entry was written the day after he signed.', pause=.6)],
      { 'lines': ['Keeper’s Log · 1926', 'Lamp lit 4.12 pm. Wind south-west.'], 'write': 'No shadow again today.', 'at': [.3, 2.2], 'ink': 'old' }, at=(21.4, -20.4)),
  shot('read', 'dusk', { 'type': 'stage', 'at': [21.4, 9.8, -20.4], 'az': [40, 32], 'd': [8, 7.6], 'h': [3.8, 3.6] }, { 'gus': { 'at': [21.4, -20.4], 'pose': 'look', 'face': 'r', 'hero': 1 } }, [
    L('n4', 'Gus read until the lamp needed lighting. Then he lit it, and went on reading by its light.', pause=1.0, emo=.5)], lamp='on', lead=.6, tail=1.0),
]))
S.append(dict(code='S86', day='2026-12-29', slot=3, title='Goodnight, little one', hook='Every entry in the 1928 log ended the same way.',
  ask='Why did a man who sold his shadow keep the light on for her?', askLen=3.6, music={ 'mood': 'sad' }, shots=[
  shot('cottage', 'dusk', CAM['cottage'], { 'gus': { 'at': [-1.2, -13.6], 'pose': 'look', 'face': 'r', 'hero': 1, 'lit': .8 }, 'mabel': { 'at': [.4, -13.3], 'pose': 'sit', 'face': 'l' } }, [
    L('n1', 'In 1928 the logs changed. Less about the weather. More about the nights.')], lead=1.0),
  ins('log', 'dusk', [L('n2', 'And every entry ended the same way. Goodnight, little one. The light is on.', pause=.8, emo=.7)],
      { 'lines': ['1928 · Fog. Lamp lit early.'], 'write': 'Goodnight, little one. The light is on.', 'at': [2.0, 4.6], 'ink': 'old' }, at=(-1.2, -13.6)),
  shot('lap', 'dusk', { 'type': 'dive', 'at': [-1.2, 5.0, -13.6], 'az': [20, 26], 'd': [5.6, 5.2], 'h': [2.4, 2.2] }, { 'gus': { 'at': [-1.2, -13.6], 'pose': 'look', 'face': 'r', 'hero': 1, 'lit': .8 }, 'mabel': { 'at': [-.6, -13.4], 'pose': 'sit', 'face': 'l' } }, [
    L('n3', 'Gus’s mother was born in 1928. He had never once thought of her as somebody’s little one.', pause=.5, emo=.7),
    L('n4', 'Mabel climbed up beside him and leaned on his arm, which she never does.', pause=1.0, emo=.6)], lead=.6, tail=1.0),
]))
S.append(dict(code='S87', day='2026-12-30', slot=1, title='He went to settle his account', hook='Dunn’s father’s diary had one more page about Gus’s grandfather. The last one.',
  ask='If his grandfather never came up from the sea, who did he settle with?', askLen=3.8, music={ 'mood': 'mystery' }, shots=[
  shot('office', 'day', OFFICE, { 'dunn': { 'at': [9.6, 12.2], 'pose': 'idle', 'face': 'l', 'hero': 1, 'lit': 0 }, 'gus': { 'at': [7.4, 12.6], 'pose': 'idle', 'face': 'r', 'lit': 0 } }, [
    L('n1', 'Dunn brought out his father’s diary, open at a page he had marked with an old ferry ticket.'),
    L('d1', 'Midwinter, 1930. The keeper walked into the sea at dawn. No shadow. Nobody saw him come up.', dlg='DUNN', pause=.5)], lead=1.0),
  shot('diary', 'day', { 'type': 'dive', 'at': [8.6, 1.0, 12.4], 'az': [-5, 2], 'd': [6, 5.6], 'h': [2.6, 2.4] }, { 'dunn': { 'at': [9.6, 12.2], 'pose': 'point', 'face': 'l', 'hero': 1, 'lit': 0 }, 'gus': { 'at': [7.4, 12.6], 'pose': 'look', 'face': 'r', 'lit': 0 } }, [
    L('d2', 'My father wrote one more line. He went to settle his account.', dlg='DUNN', pause=.9)], lead=.6),
  shot('gus', 'day', { 'type': 'stage', 'at': [7.4, .9, 12.6], 'az': [-34, -24], 'd': [6.6, 6.2], 'h': [3.0, 2.8] }, { 'gus': { 'at': [7.4, 12.6], 'pose': 'look', 'face': 'r', 'hero': 1, 'lit': 0 } }, [
    L('n2', 'Settle it with whom?', pause=.4), L('n3', 'And whose hand had written Kept, a hundred years later?', pause=1.0)], lead=.6, tail=1.0),
]))
S.append(dict(code='S88', day='2026-12-30', slot=2, title='What the tide writes', hook='His mother was waiting on the north rocks. She already knew about the word.',
  ask='A light on the water, where no boat is. Who is out there?', askLen=3.6, music={ 'mood': 'dusk' }, shots=[
  shot('rocks', 'dawn', CAM['rocks'], { 'stranger': { 'at': [10.0, -44.4], 'pose': 'idle', 'face': 'r', 'hero': 1 }, 'gus': { 'at': [11.8, -43.6], 'pose': 'look', 'face': 'l' } }, [
    L('n1', 'Gus showed her the word. Kept. She touched the page the way you touch a sleeping child’s hair.', emo=.6)], props=['wreck'], lead=1.0),
  shot('tide', 'dawn', { 'type': 'dive', 'at': [10.9, 1.0, -44.0], 'az': [-35, -26], 'd': [5.6, 5.2], 'h': [2.4, 2.2] }, { 'stranger': { 'at': [10.0, -44.4], 'pose': 'idle', 'face': 'r', 'hero': 1 }, 'gus': { 'at': [11.8, -43.6], 'pose': 'idle', 'face': 'l' } }, [
    L('d1', 'What the tide writes, the tide unwrites, Gus. He has been writing to you for a long time.', dlg='THE STRANGER', pause=.5),
    L('d2', 'He kept the light. Now the sea wants to know if you will.', dlg='THE STRANGER', pause=.9)], props=['wreck'], lead=.6),
  shot('light', 'dawn', CAM['rocks'], { 'gus': { 'at': [11.8, -43.6], 'pose': 'look', 'face': 'l', 'hero': 1 } }, [
    L('n2', 'Out on the water, beyond the wreck, a single light came on. Low on the waves. Where no boat was.', pause=1.0)],
    props=['wreck'], farlight={ 'from': [6, 1.2, -60], 'to': [4, 1.2, -62] }, lead=.6, tail=1.0),
]))
S.append(dict(code='S89', day='2026-12-30', slot=3, title='Bootprints going into the sea', hook='Wet bootprints on the north rocks, walking into the sea. Gus knew the boots.',
  ask='Next month, Gus follows them. Would you?', askLen=3.2, music={ 'mood': 'mystery' }, shots=[
  shot('island', 'day', CAM['island_map'], {}, [
    L('n1', 'Midwinter’s day. For the first time in a month, nothing on the island was wrong.'), L('n2', 'So, naturally, Pip found something.', pause=.5)], lead=1.0),
  shot('prints', 'day', CAM['rocks'], { 'gus': { 'at': [11.8, -43.6], 'pose': 'look', 'face': 'l', 'hero': 1, 'lit': 0 }, 'pip': { 'at': [10.6, -44.6], 'pose': 'idle', 'face': 'r' } }, [
    L('n3', 'On the north rocks, still wet at noon, a line of bootprints walked from the wreck straight down into the sea.'),
    L('n4', 'Big boots, with old nails in the heels. Gus had a pair exactly like them. They had been his grandfather’s.', pause=.5)],
    props=['wreck', 'prints'], printsAt=[10.4, 0.95, -45.0], printsCol='#101418', lead=.6),
  shot('gus', 'day', { 'type': 'stage', 'at': [11.8, 1.0, -43.6], 'az': [-40, -30], 'd': [6.6, 6.2], 'h': [3.0, 2.8] }, { 'gus': { 'at': [11.8, -43.6], 'pose': 'look', 'face': 'l', 'hero': 1, 'lit': 0 } }, [
    L('n5', 'The prints only went one way.', pause=.4), L('n6', 'Out.', pause=1.0)], props=['wreck'], lead=.6, tail=1.0),
]))

THUMB = {
 'S57': ('an open leather ledger in a grey barge wheelhouse, one fresh wet word in black ink under an old line, a harbour master in a black peaked cap guarding with a lamp', 'ONE WORD'),
 'S58': ('night on a grey barge deck, an old keeper in sea-green beside a lamp that has just gone out, a grey cat staring, a pen moving on its own in the dark', 'IN THE DARK'),
 'S59': ('an old woman in a violet shawl and round spectacles studying a ledger page, every handwritten letter leaning away from a bright window, a grey cat nose to the page', 'THEY LEAN'),
 'S60': ('a lantern held to an open ledger in a dark harbour office, a black handwritten word sliding off the page away from the flame', 'IT RAN'),
 'S61': ('dusk on black rocks by a wreck, a woman in a yellow hooded coat seen from behind facing an old keeper in sea-green', 'WHOSE HAND?'),
 'S62': ('a whitewashed lighthouse stairwell, a single word in thin black shadow letters on the wall, a grey cat staring up at it', 'LONGEST'),
 'S63': ('a council notice pinned to a harbour office door, an old keeper and a harbour master reading it at noon', 'NINE DAYS'),
 'S64': ('dusk at the end of a wooden jetty, a black silhouette in a bowler hat standing alone facing the sea, a seagull circling above', 'IT WAITS'),
 'S65': ('three bright silver coins with an old king on them in a ferry pilot’s palm, an orange knit cap, a booking book open on a crate', 'PAID IN 1926?'),
 'S66': ('a tall man in a steel-blue frock coat and top hat stepping off a ferry in fog, measuring the jetty with a brass-tipped rod, an old keeper watching', 'THE ASSESSOR'),
 'S67': ('a tall man in a blue frock coat standing in the shade of a white lighthouse at noon, a grey cat hissing at the empty ground beside his feet', 'NO SUN'),
 'S68': ('dusk on a stone quay, a tall man in a blue coat and top hat reading from a ledger to villagers, an old keeper in sea-green at the back', 'I AM THE BEARER'),
 'S69': ('two old ledgers side by side on a cottage table by lantern light, an old faded handwritten line dated 1926', 'AND THE LIGHT'),
 'S70': ('noon on a stone quay, a tall man in a blue coat and top hat with TWO shadows on the stones, the second one wearing a bowler hat and pointing the wrong way', 'TWO SHADOWS'),
 'S71': ('a smiling tall man in a blue coat and top hat facing an old keeper on a sunny quay, two shadows at his feet', 'A SHIP A YEAR'),
 'S72': ('a harbour master in a black peaked cap pointing at a heavy old law book with brass corners, an old keeper leaning in', 'JUST INK'),
 'S73': ('a young ferry pilot in an orange knit cap holding an old ledger at dusk on a jetty, a crossed-out ship name The Wenna Grey', 'MY GRANDMOTHER'),
 'S74': ('an old council register open at a page reading Assessor 1926 Mr E. Fenwick, an old woman in a violet shawl pointing', 'SAME MAN'),
 'S75': ('a grey barge lit by a ring of lanterns at night, a tall man in a top hat standing just outside the light, his second shadow pointing at the barge', 'I CAN WAIT'),
 'S76': ('a shop door with a sign SOLD OUT, a mouse sitting on the last can of lamp oil', 'NO OIL'),
 'S77': ('a grey cat sitting on the top step of a white lighthouse at dusk staring up at the lamp room, an old keeper following her gaze', 'THE RIGHT PLACE'),
 'S78': ('night, a tall man in a top hat knocking politely on a lighthouse door, only one shadow behind him', 'KNOCK KNOCK'),
 'S79': ('a dark lighthouse stairwell at night, something black climbing the spiral stairs, an old keeper holding a lantern at the bottom', '12 SECONDS'),
 'S80': ('an old woman in a violet shawl with baskets full of candles of every size, a cosy post office, an old keeper smiling', '140 KITCHENS'),
 'S81': ('night on a jetty, a young woman in an orange cap swinging a bright searchlight into the face of a tall man in a top hat, two shadows thrown behind him', 'KEEP IT'),
 'S82': ('a tiny island at night with every window lit and a ring of candles around a white lighthouse, stars above, reflections in the sea', 'THE LONGEST NIGHT'),
 'S83': ('candles lifting all over a small island at night toward a dark lighthouse, a black shadow in a bowler hat sliding down the cliff to the sea', 'EVERY SIDE'),
 'S84': ('dawn, a very old white-haired man in a blue coat and top hat sitting at the foot of a lighthouse, an open ledger with the word Kept in old brown ink', 'KEPT.'),
 'S85': ('a loose floorboard lifted in a lighthouse lamp room, four old logbooks wrapped in oilcloth, an old keeper kneeling', '1926–1930'),
 'S86': ('an old logbook page by lamp light reading Goodnight little one, the light is on, an old keeper with a grey cat leaning on his arm', 'LITTLE ONE'),
 'S87': ('a harbour master holding an old diary open at a page marked with a ferry ticket, an old keeper reading over his shoulder', 'SETTLE HIS ACCOUNT'),
 'S88': ('dawn on black rocks, a woman in a yellow hooded coat seen from behind and an old keeper, a single light glowing low on the waves beyond a wreck', 'WHO IS OUT THERE?'),
 'S89': ('wet bootprints on black rocks leading straight down into the sea, an old keeper staring, a seagull beside him', 'FOLLOW THEM?'),
}
write_week(S, THUMB, ROOT)
