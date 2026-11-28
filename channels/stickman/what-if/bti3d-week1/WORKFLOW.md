# BTI 3D workflow (IFVERSE engine): one Short from idea to upload

Engine = the animated-shorts-kit (Three.js + Remotion), forked as **IFVERSE**. Our files sit in `overlay/` and are copied on top of the
kit (`%USERPROFILE%\Downloads\drive-download-20261128T114853Z-1-001`, not committed). Cloud build: `/home/claude/storykit`.

## 1. Story (series and format)
- Series: **In This World** (one everyday-feeling rule + someone you love), **The Worst Power** (the kit's underdog formula: the power everyone laughs at saves someone you love), **Nana's Rules** (family; on Sundays).
- 28–34 s of story + the 5.18 s iris end card (BTI winners were 33–39 s in total). 95–125 words, 3.3–3.8 words/s, hook ≤ 22 words: the rule, or a contradiction.
- Spine: want → obstacle → choice → consequence → change. Every beat causes the next. The payoff line is the last or second-to-last. End on a viewer question.

## 2. Spec (`specs/<id>.json`): the only file you write
`script` with `[shot]` markers (a blank line = section) · `shots` (place, people: at/path/seq/gaze/talk/sit/carry, props) ·
`cams` (one per shot at least; `at` = the word the push lands on) · `freezes` (time stops: movers keep moving) · `emph` (words that SLAM in the captions) ·
`sfx` ([shot, word, name, dB]: ding, swish, pop, freeze, phonebuzz, whoosh, ...) · `dips` (music silences) · `music` (library file + gain).
Worlds today: `city` = the sunset overlook bus stop (+ street, road). The cast: you, mira, theo, jax, mum, dad, nana, pops, teen1, teen2, kid1, man1, woman1.
Props: bus, car, pigeon, cup, ball, phone, letter, note (unsent text), bell, gift, flower.

## 3. Build: `python3 src/engine/tools/ifv_build.py specs/<id>.json`
1. **Spec checks:** the hook length, the markers matching the shots, and every shot having a camera.
2. **Voice:** Kokoro am_michael through the studio `build_voice.py`, loudnormed to −14.3 LUFS. Words → `timeline.ts`. Then the length and words/s checks.
3. **Story data:** the spec becomes `story.ts`, and the auto-stage and auto-camera (`engine/kits/ifverse/auto.ts`) run it. There's one moving camera per place, and **a hard cut only when the place changes**.
4. **Music bed:** about 13 dB under the voice. It goes silent through every freeze and every dip. Procedural SFX are mixed in on their words.
5. **Gates (logic + framing; hard errors = 0):** the camera auto-fix tries up to 8 angle/fov variants per failing key. Staging errors stop the build with the shot name. Fix them in the spec.

## 4. Look (no choices per video)
- **Amber Noir 3D** (`engine/look/amber.ts`): plum sky, low sun, lit skyline, plum toon shadows, amber rim on every character, split grade + vignette.
- **Kinetic captions** (`engine/render/Captions.tsx`, after the Kinetic Type guide): words land on their spoken frame, Poppins Black lowercase, amber on the spoken word, `emph` words slam. **No text-only frames.**
- **Freeze:** the world desaturates and cools, poses hold, and the music stops.
- **Characters:** the hero rule (bald black round head, tall cream oval eyes, green hoodie), with joints at the knees and elbows.

## 5. Check by eye (before any render)
A still per beat (`npx remotion still ... Preview --frame=N`), looking for:
- the face visible on every line
- props readable
- nobody crossing anyone
- the sky behind the cast
- captions not covering faces

## 6. Render package (Vivek's laptop)
`days\<date>.txt` lists `HHMM id` lines. `render-day.bat <date>`:
1. Copies the kit and the overlay, then installs.
2. Renders the end card once.
3. For each Short: gates, then render at 1080×1920, then concat with the end card into `final\<date>\HHMM_id.mp4`.
4. Publish text is in `PUBLISH-<date>.md`. Schedule through `workflows/publish-zernio.md`.
