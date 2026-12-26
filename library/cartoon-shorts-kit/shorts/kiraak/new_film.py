"""Starts a new film: python shorts/kiraak/new_film.py te06
Makes te06/film.ts (two shots that already run, to be replaced by the story) and adds the film to films.ts. The steps after that: channels/telugu-ee-oorilo/PIPELINE.md."""
import os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); F = (sys.argv[1:] or [""])[0]
if not re.fullmatch(r"te\d\d", F): sys.exit("Give the film a code, for example: te06")
d = os.path.join(H, F)
if os.path.exists(os.path.join(d, "film.ts")): sys.exit(F + " exists already")
os.makedirs(d, exist_ok=True)
open(os.path.join(d, "film.ts"), "w", encoding="utf-8").write('''// %(ID)s "TITLE": the rule of this town in one sentence.
import DATA from "./lines.json"; import WORDS from "./words.json";
import { base, film, shot, type Data, type Part, type Word } from "../film";
import { SQ } from "../sites";
const X = SQ, { sin } = Math;
export default film("%(ID)s", "TITLE", DATA as Data, WORDS as Word[], (s, e, T) => ({
  key: [],                                                   // caption words that stay yellow
  names: [["1 hook", "suri", "TOWN"]],                       // name tags: funny half only, never in the sad half
  shots: [                                                   // name, start (s), place, hour, camera [seconds, eye, look at, lens]; {p, q} = the camera runs on without a cut
    shot("1 hook", 0, "square", "day", [[0, [X + 0.1, 1.45, 2.7], [X, 1.6, -3], 50], [2.4, [X + 0.1, 1.45, 2.1], [X, 1.6, -3], 50]]),
    shot("2 the rule", s("2") - 0.3, "square", "day", [[0, [X - 0.6, 1.45, 2.4], [X - 0.4, 1.5, -3], 48], [4, [X + 0.4, 1.45, 2.0], [X + 0.2, 1.5, -3], 47]]),
  ],
  now: () => ({}),
  parts: () => [                                             // who stands where, does what (beats), looks where, with which face, says which line
    { id: "suri", sh: ["1 hook", "2 the rule"], at: [X, -1.5], yaw: 0, beats: [[0, "tell"]], look: [[0, "cam"]], face: [[0, "smirk"]], say: ["1", "2"] },
  ] as Part[],
  poses: { wave1: (c) => base({ R: ["a", 0.4, 0.4 + 0.1 * sin(c.k * 6), 0.4], L: ["a", 0.25, -0.88, 0.1] }) },
}));
''' % {"ID": F.upper()})
p = os.path.join(H, "films.ts"); s = open(p, encoding="utf-8").read(); last = re.findall(r'import te\d\d from .*\n', s)[-1]
s = s.replace(last, last + 'import %s from "./%s/film";\n' % (F, F)); s = re.sub(r"(FILMS = \{[^}]*?) \}", r"\1, %s }" % F, s); open(p, "w", encoding="utf-8").write(s)
print("""%s is there. Still to write, in this order:
  1 voice/lines.json   the spoken texts, one entry per recording     2 voice.py, FILMS    which words belong to which line, and the pauses
  3 wardrobe.ts        WARDROBE, HEADS, COL: new names, heads, clothes  4 %s/film.ts     shots and people
  5 sound.py           def %s(m)                                      6 render_kiraak.py, NAME
  7 node shorts/kiraak/check.mjs %s OUT""" % (F.upper(), F, F, F))
