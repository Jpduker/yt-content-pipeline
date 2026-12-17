# Storykit: one story file in, one finished Short out

Folder: `channels/small-genius/storykit`. First time on a computer: `python make.py setup`. Every story is one folder in `stories/` with one `story.yaml`.
The easiest way: tell Claude the story idea and ask for "a new storykit story". Claude writes the file and runs the steps below.

## The steps
| Command | What you get | Time for 30 s |
|---|---|---|
| `python make.py new my-story` | a small working story to change | at once |
| `python make.py check my-story` | the voice, every mistake in plain words, and a look through the camera | 2 min |
| `python make.py stills my-story` | one picture per camera checkpoint in `build/stills.jpg` | 2 to 4 min |
| `python make.py draft my-story` | the whole film, small, with sound and captions | about 15 min |
| `python make.py final my-story` | 1080x1920, motion blur, plus a small copy to share and CREDITS.md, in `final/` | 2 to 4 hours, plugged in, lid open |

A closed lid puts the laptop to sleep and stops the render. If the laptop sleeps or restarts, run the same command again: finished frames are kept and a half-written one is made again.
If you change the story, only the frames that really changed are rendered again.
`python make.py list` prints every name you can use. `python make.py sound splash "water splash"` fetches a free recording (CC0 or CC BY) and calls it `splash`.

## Times
Everything follows the voice. `l03` = line 3 starts, `l03.end`, `l03@money` = the moment that word starts, `start`, `end`, plain seconds, and `+0.5` / `-0.5` on any of them. Change a sentence and all the timing moves with it.

## The parts of a story file
- **script**: `id`, `say`, `gap` (silence after it), `voice`, `speed`, `by` (that person's mouth moves).
- **world**: `base: town` (Main Street, junction, traffic department, highway) or `base: open` (your own place). Open worlds take `ground` (grass, sand, dirt, snow, paving, cobble, asphalt), `hills`, `skyline` and a list of `things`. Metres; +x is east, +y is north; the camera stands in the south by default.
  - a thing: `kind`, `at: [x, y]`, and an `id` if the camera or a person needs it. `row: {n, step}` or `scatter: {n, box, gap, avoid}` make many.
  - `show`, `hide`, `moves: [{at, to, over, turn, jump}]` make things appear, leave and move.
  - `trail` is a path that wears in (`wear: [from, to]`) and can be paved (`pave: [from, to]`).
- **signs**: your own shop names, billboards and placards. A sign with the name of a town sign (`shop0` to `shop7`, `bill0` to `bill2`, `hq`, `welcome`) replaces it.
- **season**, **light**, **wind**: lists of `{at, is, over}`. Light: dawn, morning, day, evening, dusk, night. Wind: still, calm, breeze, windy, gale.
- **cast**: a person is `at`, `height`, `mood`, `hold` and a `look` (hat, hair_style, coat, shirt, glasses, moustache and so on), or `from:` a library person changed by `look`. `drives: car` puts them at the wheel.
- **crowd**: `n` people `along` a trail or road, `at` a place or in a `box`. Every one looks different.
- **act**: `{at, who, mood, pose, look, walk, over, place, hold}`. `place` jumps, so use it exactly on a cut.
- **cars**: `path`, `at`, `over` or `speed`, or `park: [x, y, turn]`.
- **camera**: the flight checkpoints. `see` (a person, several, a thing, a car, a place), `shot` (close, medium, full, wide, low, high, crane, aerial, top, window), `from` (degrees round the subject, 0 = south, 90 = east). `dist`, `over` (tilt in degrees), `lens`, `up`, `aim` and `shift` fine-tune. The camera flies smoothly between checkpoints; `cut: true` starts a new shot. It travels along with anything that walks or drives.
- **fx**: leaves, petals, snow, rain, confetti, dust, sparks, smoke, fireflies, birds, shake. `for` = seconds.
- **sfx**: named real recordings; `db` is how loud against the voice; `len: to l07` runs until a time. **music**: part of a track name, or calm, dramatic, mystery, sad.
- A gag the file cannot describe goes in `extras.py` next to the story: `setup(film)` once, `frame(film, f)` every frame.

## What works well
- Keep one cut or a new checkpoint every 2 to 4 seconds. The check tells you when a move is too fast or nothing changes for long.
- From a close-up up to the sky needs about one second or more.
- Put people away from trails that a crowd walks on, or the crowd passes in front of them.
- Up to about 24 crowd people on screen at once is fine on this laptop.
- Music and sounds are measured, not heard: listen to the draft once before the final render.

## Limits
Two ready-made bases (town and open). People are the flat hand-drawn kind and always face the camera. There are no indoor rooms or animals yet; those need a new kind in `engine/world.py`. Paths to Blender, the voice, fonts and music are in `settings.py`; your own go in `local.json`.

## Walking and hand acting
`stories/pink-house` walks with planted feet and acts with its whole body, in the same world and with the same flat cast (2026-12-17). The motion is written once in `library/cartoon-shorts-kit/shorts/pink-house/motion.ts`; `shared/dump.mjs` there writes it to `track24.json` and `rig()` in the story's `extras.py` plays it. Vivek did not want the separate 3D cast in `../rigged-cast`: keep this world and this cast.
