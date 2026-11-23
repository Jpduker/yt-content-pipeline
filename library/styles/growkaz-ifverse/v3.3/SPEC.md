# growkaz-ifverse v3.1 · spec (2026-11-13, session 11)
Frozen copy of v3 + the changes below. Episodes from WI06 (15 Nov) use v3.1. Never edit v3.
Source of the requirements: channels/stickman/what-if/PLAN-2026-11-15-to-21.md §2/§7, shorts/PILOTS-2026-11-15-to-17.md, Vivek 2026-11-13 ("1 long-form + 4 Shorts a day").

## Requirements
R1 Shorts have no end cards. `make_short.py` stops adding the "Full story on the channel" card.
R2 Every Short can show an overlay at its start (`--hookText`, ≤ 5 words, 0 – ~2.6 s) and a question over its final action (`--ask`, last ~2 s, plus a 1.2 s hold on the final frame's action).
R3 A cut Short can be rebuilt for newcomers from several line ranges (rule lines first, then the scene), already supported; cuts start on a line that states the rule or shows its effect.
R4 Original Shorts are authored directly as 9:16 projects (`config.aspect = 9:16`) with the same shot builders; `vx` pins the vertical frame; `hookText` / `ask` work the same way (shot params).
R5 New cast (one signature item each, same faces): THEO (younger brother; navy tee, blue headphones round his neck #4a8fe8; s≈.86), DEV (grey tee, orange scarf), PIA (kid; red hair clip, bun; s≈.78), DAD (Mira's dad; brown cardigan, grey moustache and side hair), INTERN (green lanyard). Hero unchanged (strict).
R6 New badge kind `words`: white counter (red ≤ 10), same placement/animation as `num`. `num` accepts "∞" (wobbles).
R7 New sets: `kitchen` (fridge, counter, table, window; options juice, drawing), `stage` (school/showcase hall; variants front / backstage; audience rows), `garden` (grass, fence, small goal).
R8 New inserts: `comments` (thread typing, counter spinning), `contacts` (list, clock, pixel-break deletion at `delAt`), `callscreen` (ringing → "Unknown number" → connected timer), `drawing` (fridge drawing, rotates right way up at `flipAt`), `hand` (digits written on a palm), `float` (office objects floating in zero gravity).
R9 Freeze ring overlay `fring: [t0, t1]` counts 5 → 0 over the shot fraction (time-compressed on screen).
R10 Overlays stay inside the frame (premise + question boxes are clamped to the 9:16 safe area: y 140–1550).

## Acceptance
- A sheet of each new set, cast member, badge and insert, read by eye before any render.
- P1 first frame shows the overlay, counters and the silent woman; P3 first 3 s show the deletion.
- `make_short` output has no `shortEnd` shot; the last shot carries `ask`.

## Session 12 (2026-11-14): render workflow + fixes from the full-week frame check
Workflow (script + hook + week plan -> render, no rework):
1. Write `script.md`, voice it (`build_voice.py`), write `story/build_story.py`, build the stories, `make_short.py` for the cuts.
2. `tools/render_chain.sh [--force] <project>...` in the background (2 h timeout): for each project it runs `lint_story.py`, re-copies `scenes/` WHOLE from this style version, renders, mixes, runs `postcheck.py`. Log: `$LOG`.
3. Review: read `chain.log` (one line per video: OK / WARN / FAIL) and the contact sheets in `<project>/check/` (one frame per shot + every hook and question frame). Re-render only what FAILs or looks wrong.
4. `tools/finalize.py <what-if dir>` copies the outputs to `final/` names.
Rules:
R11 Never copy single files into a project's `scenes/`. A new gen.js with an old chars.js renders every shot as MISSING SHOT (WI06 short 2). render_chain re-copies the folder.
R12 `lint_story.py` (before render) blocks: unknown cast, a speaker or a pet (cat/dog floater) outside the 9:16 crop, unresolved `L012+0.3` anchors, Shorts > 60 s, the old Short end card. Warns: long shots, rotated/flying figures, listeners never on screen.
R13 `postcheck.py` (after render) fails: stale output (any `scenes/**.js` or shots.json newer than the mp4), duration ≠ story, loudness outside -14 ±1.5 LUFS, black ≥ 0.4 s, placeholder/flat frames. Warns: still picture ≥ 2.5 s, long shots, true peak > -0.5 dBTP.
R14 Shorts: the closing question sits at y 300 (same place as the hook plate), never over a face, a hand or a phone. `askY` overrides.
R15 The vertical camera frames cats/dogs as subjects, frames lying/tilted figures by their body centre, and with an empty cast frames the camera centre.
R16 Group opacity: faded figures (`fade`) are composited as one layer (`alphaGroup` in chars.js), so bodies never show through faces.
R17 Call screen: name + timer at the top of the phone (m:ss). Chest-ring labels and badges stay inside the frame. Contacts rows fade above the caption band in 9:16. `scroll` insert takes `sfrom`, `sub`, `inOnly`.
R18 story_lib converts every `...At` key (dropAt, liftAt, ...) and from/to from line anchors.

## v3.2 (2026-11-17) — Between the Ifs look (approved by Vivek on KT_Test.mp4)
- Characters = Vivek's Gemini sheets (`channels/stickman/characters/Gemini_Generated_Image_{cj2b,tvt3,bsv2}*.jfif`): flat MATTE black head (no shading, no gloss), glowing white features only (eyes never use ink lids/cheek circles), chunky clothes with ONE outer outline (no inner lines between sleeve/body/hand), one flat shadow tone, thin stick limbs, ball hands, soft warm edge glow on body+head only (never on legs). Front-on bodies. Wardrobe archetypes in cast.js: hoodie, suit, tshirt+pants, puffer+beanie, track(+shorts), trench+fedora, chef+hat, lab+goggles.
- Style `ifs` (kit styles.js): no haze, no lift on day shots (`day=True`), sets drawn with saturate(1.28).
- Kinetic typography (`kt` shot, huashu-art-motion y5): slam · rise · pop(disc) · typed · marker(+key zoom) · bignum · word stagger · fast exits; transitions push · bands · iris(zoom-through) · whip. Mix them by story beat; never all in one video.
- RULE (Vivek 2026-11-17): never show the same information twice in one frame (e.g. a "1,000" slam and a "1000" counter at the same time). Pick ONE carrier per fact per frame: either the counter badge or the big text.
- World shots in 9:16: cam z ≤ 1.2 so the whole body and set read; KT pages carry the big text.
- Sound: every KT move has its SFX (story_lib KSFX).

## v3.3 (2026-11-23) — v3.2 characters + A6 world colour, fewer text frames (Vivek 23 Nov)
- Vivek on the A6 Amber Noir test: characters NO, colour grading YES. v3.3 keeps every v3.2 character rule and takes the A6 world grade:
  `grade()` = plum multiply vignette + amber (light side, `lightX`, default left) / plum (far side) soft-light split tone; street `sunset` palette, low `sun`/`sunY`, `openSky`, wide bench `benchS`, bus-stop sign `stop`; floaters freeze with the world.
- TEXT BUDGET (Vivek: "more text frames than visual"): `lint_story.py` FAILS a video whose kt + title shots exceed 12 % of story time (`KT_MAX`), or two text shots in a row; warns on kt shots > 2.6 s.
  Week 22-28 Nov measured 26 % (O24 62 %, O23 54 %); week 29 Nov-5 Dec is 0-3.7 %. Numbers live on the scene: corner `clock` (DAY 3, LOOP 50, 22 YEARS LATER), freeze ring `fring`, one `pops` per beat, `live` chip; documents are `card` inserts.
- New cast (hero head everywhere): BRIGHT/BRIGHT_17 (gold track suit, red cape, star emblem), GREY (grey trench, pale half `mask`), VOLT (yellow tee, blue cape, bolt), OFFICER, REPORTER, MIRA_40, YOU_40, YOU_CHEF, YOU_STAR, YOU_TOKYO, YOU_CARD, TWIN, YOU_FIT. CAST fields `cape`, `emblem`, `emblemColor`; HEAD field `mask`.
- New FX: `aura` per character (glow + sparks), `fire` [{x,y,w,h}], `car` [{x,f,c,s}], `robot` {x,s,at}, `dark` {light,r,amt} (blackout, the lit face is the light), `live` chip, office `control` room (red screens, `alarm=False` green, `label`), insert `kiddraw`.
- story_lib converts word anchors in sfx/pops (`'L013:9'`) to seconds (mix.py needs numbers).
