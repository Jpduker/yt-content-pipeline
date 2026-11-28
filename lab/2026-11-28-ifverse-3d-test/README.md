# BTI in 3D: "One Second" test reel (IFVERSE engine fork of the animated-shorts-kit)

What Vivek asked for (28 Nov): the kit's story formula, director and camera grammar, and its Three.js + Remotion engine, but with OUR
Between the Ifs world and characters, the hero kept intact, and the Amber Noir (A6) world made to look 3D like the kit.
Status: gates PASS (hard 0; 99 frames waived on purpose: car lift, Theo carried). Cloud preview 44.5 s, 540x960, -15.7 LUFS. Not approved yet.

## Story (kit formula: contradiction hook -> underdog looks stupid -> laughed at -> worse -> he was right -> karma)
"Everyone gets a superpower at sixteen. Yours stops time. For one second." The bus stop laughs (Jax lifts a car, Mira hears lies),
the nickname "One-Second" sticks, even Theo uses it. Practice in threes (cup, shoe, street). Theo chases his ball into the road, the bus
doesn't see him; Jax is too far, Mira too late. "You don't need strength. You need one second." Freeze: carry him back. Ending: Theo still
says "One-Second", now like a hero's name. 165 words, 3.7 words/s, Kokoro am_michael x1.4.

## Director / camera (kit 03_CAMERA_GRAMMAR)
One moving camera in 2 takes. ONE hard cut (day -> "every evening", a time change). Push-ins land on the word ("Yours", "one second"),
pull-backs reveal (the laughing bus stop, the frozen street). Two whips only for "Jax is too far away / Mira".
Freeze = world desaturates + cools, everyone holds their exact pose (no breathing), music drops to silence for the whole freeze.

## What changed in the engine (all opt-in through the story's look.ts; Piggly Wiggly still renders unchanged)
- chars/charparts.ts: BTI cast (you, mira, theo, jax, teen1, teen2). Near-black heads, cream features (invTex), tall plain oval eyes
  (hero rule), thinner brows, no hair cap (bun stays), amber rim on the lit edge of head + body (rimEdge), outfits hoodie (rolled hood,
  kangaroo pocket, drawstrings) / tee / jacket.
- chars/rig.tsx: `fz` = frozen pose (time stop).
- look/look.ts: story overrides LIGHT, SKY (low sun disk, lit windows), RAMP (plum shadows), GROUND, FOG, GRADE, TINT (dusk pull on set colours), freezeAt.
- render/Video.tsx: fog, freeze desaturation, soft-light split grade + plum vignette.
- kits/downtown/town.tsx: sun disk + lit skyline windows in the sky texture; HIDE_TOWERS / TOWER_COLS (opens the vista behind the bus stop).
- World: no shop; the gap between the BAKERY and HATS blocks is an overlook (rail, dark lot) so the sunset skyline sits behind the cast, as in A6.

## Known gaps (next pass if approved)
- The car-lift beat reads weakly in the preview (camera looks down the street). Needs a tighter low angle on "lift".
- The 1930s street signs and buildings (BAKERY, HARDWARE, cars) are still the kit's. A modern BTI street pack (signs, a modern car) is the next world job.
- Captions are the kit's white Impact. BTI's own caption style (white + amber highlight word) is not ported yet.
- No outro card yet (BTI's iris outro is in the 2D pipeline).

## Files
overlay/ = our files on top of the kit (engine edits + src/videos/03_one_second + public audio, gitignored wavs).
render-preview.bat = Windows render (`full` for 1080x1920). Music: "Ghibli Station" by The Mini Vandals (YouTube Audio Library).
