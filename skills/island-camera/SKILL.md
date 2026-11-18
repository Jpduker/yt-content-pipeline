---
name: island-camera
description: Direct the camera for The Keeper's Island (2.5D pixel Shorts and chapters): pick each shot's move and size from the camera library by what the line must make the viewer feel or learn, keep the world visible in 9:16, and validate before voicing. Use whenever writing or fixing shots for an Island Short or chapter.
---
# Island camera

The rule behind every shot: **the camera moves only when the story, a character, a feeling or a piece of information needs it.** Never move it just to make a still scene look animated.

Code: `channels/island/engine/tools/camlib.py` (`cam(move, who, at, az, size, …)` and `check(shots)`). Never type camera numbers by hand. The exceptions are `insert` shots and the map fly-overs.

## 1. What is different on the Island (decided with Vivek, 2026-11-19)
- **Our characters are faceless pixel sprites, so there are no face close-ups.** A person is never framed tighter than **medium** (whole body, with world around it). The emotion comes from pose, staging, distance, light and sound, not from a face. Retired: `dive` shots on people. `check()` rejects them.
- **Objects get the close-ups.** If the narration names a thing (a locket, a plate, a footprint), it gets an `insert` shot: a full-frame painted pixel close-up, cut in hard.
- **Keep the world visible.** Vivek: "too close… the world around the characters isn't visible". Every new place opens on a **wide**. The default size is **medium-wide**: the character fills about 30 % of the frame height, with sea, houses or rock around them. Keep the background sharp enough to read: the size sets the sharp band and the depth of field.
- **Later:** if a future story needs closer character shots, the answer is better sprites (more detailed pixel art, readable expressions), not tighter cameras on 34×50 sprites.

## 2. Shot sizes (`size=`)
| size | character height in frame | use |
|---|---|---|
| `wide` | ~16 % | open every place; geography; loneliness; endings |
| `mw` (default) | ~30 % | most narration; two-shots; walking |
| `m` | ~42 % | the closest a person gets: a decisive line, a realisation |
| `insert` | object fills the frame | the clue the line names |

## 3. The moves (`cam(move, …)`)
| move | what the camera does | feeling | Island use | limits |
|---|---|---|---|---|
| `establish` | wide, near-static (3° drift) | where are we | first shot of a place; carries the hook plate | 3–7 s |
| `locked` | no move; the scene moves | silence, comedy, dialogue, a reaction | the beat after a surprise; dialogue lines; a joke landing | at least 1/4 of the shots in every Short |
| `creep` | very slow approach that speeds up, ends 15 % closer | suspense, dread | mystery beats, someone about to find something | 3–6 s; no shake |
| `push` | eased push in, ends ~18 % closer (never tighter than `m`) | realisation, intimacy | a character understands something | 2.5–5 s |
| `pull` | dolly out to `to` (default wide), rising a little | sadness, distance, scale, ending | a loss; the last line before the question | 2.5–8 s; the last shot holds under the question |
| `crane` | starts low, rises and backs off | discovery, wonder | revealing the wreck, the cave, the island | 3–7 s, settle at the end |
| `arc` | limited orbit (default 35°, max 45°) | introduction, turning point | a character's first big moment | never a full circle |
| `truck` | target travels `at → at2`, camera keeps its side | journey, pursuit | walks along the quay or path | keep screen direction |
| `follow` | from behind the walker, slight handheld | immersion, anticipation | walking into the dark | — |
| `pov` | eye height, looking where a character looks | identification | what Gus sees | pair it with a shot of him looking |
| `punch` (key on any shot) | crash zoom | surprise | a sneeze, a bang, a reveal | at most 1 per Short |
| `hand=` (option) | slow, small operator drift | unease | storms, fear | .02–.05; never a shake |
| `rack=` (option) | focus moves from the hero to another character | redirect attention | a figure appears behind someone | `{t, to, len}` |

## 4. Recipes by scene type (defaults, not a cage)
- **Mystery (the channel's default):** establish → locked → creep → insert (the clue) → locked reaction → pull or crane.
- **Discovery:** something blocks the view or the camera is low → `crane` up to the wide → hold 1–2 s. Don't show the whole reveal in the first frame.
- **Sadness, loss, a memory:** locked medium → hold in silence → `pull` to a wide with empty sea or sky around the character.
- **Comedy (Rollo, Mabel):** a `locked` wide set-up, the action, a hard cut to the reaction. Keep the camera still during the punchline. A `punch` is allowed only when the reaction itself is the joke.
- **Dialogue:** a `locked` two-shot, then the reverse from the same side of the line between them (keep the 180° rule: left stays left). `push` only on the decisive line. The speaker is clear of the dialogue box.
- **Hero introduction (a new character):** a low `arc` of 30–40° on a medium-wide, then a wide that shows where they stand. The name tag comes on this shot.
- **Chase or storm:** `truck` beside the action with lead room, then a locked wide before any change of direction.
- **Rhythm:** stillness → motion → stillness. Six moving shots in a row read as random. Alternate.

## 5. 9:16 composition rules
- The subject sits in the upper-middle of the frame. Captions live at y ≈ 62–68 % and the dialogue box at 60–73 %, so bodies end above them. camlib's `lift` handles this; raise `lift=` per shot if a foreground character still lands under the dialogue box.
- Everything that matters stays inside the Shorts safe area: x 60–930, y 230–1440 of 1080×1920.
- Two characters: stage them at different depths, not side by side across the narrow frame. They must not overlap by more than 25 % (the audit warns).
- Aim the camera at the place, not only the person: choose `az` so the sea, the houses or the lighthouse is behind them, not a blank wall.
- Never cut between two shots with the same move and the same angle. Change angle by at least 20°, or change the size.
- The last shot holds still under the question and the outro (`camEnd`, automatic).

## 6. Shot spec (what every shot in a week file carries)
`shot(id, time, cam(move, who=, at=[x, ground+1, z], az=, size=, …), cast, [lines], …)`. Above the shot, write a one-line comment with the **intent**, in this shape: `# PUSH · Gus holds out the locket (realisation for Dunn)`. `at` = the subject's feet plus ~1 m. `az` = the direction from the subject to the camera (0 = +z, south of the harbour).

## 7. Validation (part of gate G3; nothing is voiced until it passes)
1. `check(shots)` in the week script: retired close-ups, jump cuts, arcs over 45°, too few still shots.
2. Stills at the start, middle and end of every moving shot (`still.mjs <dir> t1 t2 …`) on a contact sheet. Look for: the world visible behind the subject; no wall filling the frame; the subject clear of captions and boxes; nothing cut by the frame edge; no camera inside geometry; sharp enough to read.
3. `audit.mjs` + `audit.py`: 0 FAIL (the hero in frame and not blocked; tags and plates clear of the hero; inside the safe area).
4. The full low-res preview and a contact sheet every 0.5 s (gate G6). Check the moves feel motivated and the rhythm alternates.

## 8. Reference shapes (approved)
- `channels/island/test/2026-11-25-s20-rollo-sneezes-v2` = **S20 v5** (approved 2026-11-19, "much better"): beat grammar, one shot per line. Its cameras predate this skill (too close).
- `channels/island/test/2026-11-26-s21-boat-nobody-t1` = the first Short built from this skill (S21 test 1).

Adapted from a general cinematography guide (camera moves and their emotional uses, scene recipes, 9:16 rules, a per-shot spec, pre-render checks), cut down to what fits this channel.
