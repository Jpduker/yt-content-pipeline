# Look standard for every film of this channel
Vivek approved this look on 2026-12-23 and wants it checked in every future video. Code: library/cartoon-shorts-kit/shorts/tittu/pro.ts, on by default. `OFF=<part>` with stills.mjs switches one part off to compare.

## The twelve parts
| Part (OFF name) | What must be visible |
|---|---|
| Procedural noise (`noise`) | fine grain in plaster, earth and cloth, never flat colour |
| Normal mapping (`normal`) | real grooves in wood, carved stone, roof tiles |
| Roughness map (`rough`) | wet ground shines, dry earth does not |
| Ambient occlusion (`ao`) | corners, eaves and the space under the bus are darker |
| Soft directional shadows (`shadow`) | everybody stands on their own shadow |
| Subsurface scattering (`sss`) | awnings, bunting, leaves and lanterns glow when lit from behind |
| Planar reflection (`mirror`) | puddles mirror the street (only when the story allows rain) |
| Water caustics (`caustics`) | light moves on the well wall and near water |
| Fresnel rim light (`rim`) | a thin bright edge, subtle because our ink outline does most of this |
| Volumetric fog (`fog`) | starts BEHIND the actors, or the picture goes milky |
| Emissive bloom (`bloom`) | lamps and signs bleed a little, white faces never do |
| ACES tone mapping (`tone`) | about half strength, on brightness only (per colour it turns wedding red salmon) |

Faces are drawn after the film curve, so they stay white.

## The 23 extra keywords
From ten reels Vivek collected (2026-12-25). Since 2026-12-26 they are all on by default, like the twelve; the world decides how each one looks and which three to five lead. What each one means, when to use it and when not: **KEYWORDS.md**. Same rules as the twelve: `OFF=<name>` switches one off, people stay white flat-faced stickmen.

## Checks before a .bat goes out
0. `node shorts/kiraak/check.mjs teNN OUT` runs everything below in one go. The list of old mistakes and what catches each: **PIPELINE.md**.
1. `stills.mjs OUT 0.3 <frames> Film qa`, about one frame per 36, then look at every picture.
   - `QA LOOK`: names each of the twelve parts that is not working. No line = all fine.
   - `QA GLITCH`: surfaces of different colours in the same plane, which flicker when the camera moves. Must say 0 in every place.
   - OCC, ARM, HIT, SINK, EDGE, PROP, FACE as before.
2. `audit.mts` on every frame: jumps, sliding feet, camera speed, and `SIDE`: a speaking face turned too far from the lens.
3. Faces: whoever speaks or cries is seen at most three-quarters from the front, both eyes and the mouth clear (`SIDE` in pose.ts).
4. Nothing floats: every lamp, bucket or bag is held, hung or standing.
5. Camera: long unbroken takes (`flow` in story.ts) next to hard cuts. A hard cut is for a new place or a punch line. TE01 has 28 shots in 11 takes.
6. A short moving clip of each kind of place, watched for flicker.
