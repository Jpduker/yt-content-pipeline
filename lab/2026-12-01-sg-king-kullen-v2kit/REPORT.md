# SmallGenius test: King Kullen on the v2 "Premium Light" kit, measured against Ricks Clips

> Kept for the measurements only. The engine and test code described here were removed on 2026-12-14; Small Genius now uses channels/small-genius/storykit.

Date: 2026-12-01. Pillar: *the person everyone ignored* (Michael Cullen mailed his boss the supermarket idea; it was never passed on).
Preview: `smallgenius-king-kullen-v2kit-lite-preview.mp4` (Lite tier, 540x960, 51.3 s, gates PASS, voice Kokoro am_michael, bed "Ghibli Station" - The Mini Vandals, YT Audio Library).
Reference: Ricks Clips `VS1Z_Q-Klt8.mp4` (608x1080, 64.9 s), 32 frames sampled every 2 s.
Ours: the same 18 story frames from the Lite render and from Full-tier stills, both through H.264 so the codec treats all three alike.

## The numbers (measure.py, the creator's "numbers only" step)

| metric | Ricks | v2 Lite | v2 Full | read |
|---|---|---|---|---|
| brightness (mean L*, /100) | 46.2 | 50.2 | 49.0 | ours ~4 brighter |
| shadow area (L* < 35) | 36.1 % | 32.8 % | 33.9 % | close: v2 premium light fixed most of the creator's 8 % vs 23 % gap |
| **bottom of frame vs middle (L*)** | **-14.9** | **+10.2** | **+11.4** | **biggest gap: their bottom falls into shade, ours is the brightest part** |
| saturation (HSV S) | 41.7 % | 48.1 % | 48.2 % | ours ~15 % too saturated |
| contrast (std L*) | 18.7 | 23.8 | 22.9 | ours a bit harder |
| burnt highlights (L* > 95) | 1.6 % | 0.9 % | 0.6 % | fine, nothing burns |
| black floor (2nd pct L*) | 13.8 | 8.1 | 8.6 | their darks sit higher (part grade, part YouTube encode) |
| outline width (px at 540) | 4.85 | 2.52 | 3.90 | Lite lines half as thick |
| **outline bottom-right / top-left** | **3.84x** | **0.73x** | **0.99x** | **second-biggest gap: their brush is heavy bottom-right, ours is even** |
| face shading core - rim (L*) | 3.9 | 1.1 | 2.8 | Lite = flat disc; Full closer |
| face top - bottom rim (L*) | 3.8 | 1.7 | 1.6 | their shade sits at the bottom of the ball |
| face core brightness (L*) | 94.2 | 92.9 | 84.7 | Full greys the whole face |
| face warmth (b*, + = cream) | +2.9 | -0.2 | +3.6 | Lite is cold white; Full has the right warmth |

Caveat: the face and line columns come from automatic head detection (17-21 heads per set, checked by eye in `kk-vs-ricks-faces.jpg`); treat them as direction, not decimals.

## Improvements, biggest gap first

1. **Darken the bottom of the frame** (the bottom-vs-middle gap is about 25 L*). Ricks's lower third is carpet, shadowed ground or a dark rug, and the light pools in the middle where the character stands. Ours puts bright checker tiles and pale sidewalk at the bottom. Fix, one change at a time:
   (a) a ground-level grade: a vertical gradient that takes the lower 25 % of the frame down ~12-15 L* (in `grade`, not a vignette);
   (b) darker, less saturated floor materials (the checker and the sidewalk are the brightest surfaces in the set);
   (c) let building shadows reach the near sidewalk on street shots (sun lower or from behind the camera's side).
   Re-measure after each.
2. **Brush outline heavy at screen bottom-right.** The Full kit offsets the ink toward the character's *back* (`INK_DX 0.005, INK_DY 0.007` in `chars_full/charparts.ts`), so it flips with facing and averages out to 1.0x. Ricks's is fixed in *screen space* (the creator counted 34 of 38 heads). Make the offset screen-space (+x, down), about 2x the current size, and give Lite the same width as Full (Lite lines are 2.5 px vs their 4.9).
3. **Faces: Full's shading with Lite's brightness.** Target core L* ~94 and warm cream (b* ~+3), with the drop only at the bottom rim (about 4 L*). Full darkens the whole disc to L* 85, and that is what reads grey in the crops. Lite has no ball shading at all.
4. **Pull saturation down ~12 %** (48 → 42) and brightness down ~4 L*. Their colours are rich but slightly dusty; ours are candy.
5. **Lift the blacks slightly** (black floor 8 → ~12) so dark areas look graded rather than crushed. Check this last, because part of their value is YouTube's encode.
6. **Things the numbers do not catch but the frames show** (`kk-vs-ricks-frames.jpg`):
   - foreground framing objects (dragon heads, pillars, the jar) in many of their shots, so there are depth layers;
   - real light sources in frame (candles, moon, sunset sky), each with its own glow;
   - more atmosphere in the distance.
   Our stores and streets are well lit everywhere with nothing between the camera and the subject.

## Fixed during this test (now kit rules)
- **Door leaves were missing from the collision solids.** The store's propped-open door leaves swing into the room, but `solids.ts` never listed them, so the gates let the camera park inside a door (a full-frame teal blur in 4 shots). Rule: every opaque set mesh taller than knee height must be in SOLIDS; when a still shows a blur the gates did not flag, look for unlisted geometry.
- Counter shots shoot across the room (az ~90-100) because the doorway is not a camera position.
- A new place or time jump = a new take whose first key sits on the SHOT_START frame (the same lesson as in BTI 3D, applied here again).
- `W()` only finds a word's first occurrence. The story's `at()` now takes `word#2`.
- Renders run in 400-frame chunks (`--frames`, `--muted`), then concat and mux, so an environment restart can't throw away a 27-minute render.

## Known issues in this test Short (before it could ship)
- Twist shot: the envelope reads as a thin white bar beside the president's face, and his `fake` grin shows teeth that look odd on the Full tier. Move the letter to his hand and use `smirk`.
- No SmallGenius end card yet (BTI's iris card is the model).
