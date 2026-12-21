# MASTER PROMPT: the harbour films look (use ONLY when a story should look like the harbour films)

> 2026-12-20, Vivek: the harbour ambience was meant as a marked reference, not the look for every video. When a reference video is given, study it with rea-video and recreate IT shot by shot instead (see shorts/salting).

Paste this whole file, then your story, when you start a new Short in our cartoon pipelines
(cartoon-shorts-kit, its BTI cast, and our Blender storykit).

The harbour films (milestone 2026-12-18-harbour-motion-final, tag `milestone-2026-12-18-harbour-motion-final`) are the
reference. Vivek: "No major complaints... Mark this milestone final." When we left them for the first mine cut, he said:
"they don't look like the harbor videos at all. the world ambience feels different, cast is occluded, hand cross, pass
through objects." This file exists so that never happens again.

## The one rule
**The vibe is fixed. Only the world's buildings and props, and the cast, change per story.**
Change nothing that is not on the "changes" list. If a story seems to need a new light, a new grade or a closer
camera, it doesn't: build the story's place inside the harbour world instead.

## FIXED: never change these
| What | Where it lives | The fixed value |
|---|---|---|
| Light | `shorts/pink-house/lights.ts` PRESETS | Only `bright`, `gold`, `dusk`, `gray`, `fog`, each with its own Poly Haven HDR, painted sky, sun halo and character light. Never write a new preset, never a dark "lamp" or "interior" mood. |
| Tone and grade | the composition | `NeutralToneMapping`, exposure 1, and the vignette `radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0,0,0,0) 62%, rgba(30,15,35,0.28) 100%)`. |
| Palette | `harbor.ts`, `town.ts` | Saturated plaster houses (red, teal, orange, blue, pink, yellow, green, violet, coral), terracotta roofs, cream trim, turquoise sea, white foam, pale warm stone. New buildings and props use these colours and the kit's `paintedWood`, `paintedStone`, `flatPaint` materials. |
| Ink | kit `inkOutline` | Every object gets the ink outline (props 0.012-0.018, buildings 0.022). |
| Ambience | `world.ts` | The sea with foam along the quay and around boats, gulls in the sky, mooring poles, lamps, washing lines and plants. Even a story somewhere else keeps open air, water or sky in most shots. |
| Lens | `story.ts` SHOTS | fov **40-50** for scenes, never under 38. People are seen whole or to the knee, **1.5-6 m** from the camera, with the place around them. An establishing **wide** (25-40 m away, town and sea in frame) opens the story and comes back every 15-20 s. Inserts (prop close-ups) only for props, never for faces. A camera drifts slowly between two keys; no Ken Burns zoom. |
| Interiors | `world.ts` / `story.ts` | Avoid them. Put the place under open sky (the mine is an open cut in a cliff, never a dark tunnel). When the action has to be inside or against a wall, the camera stands between the wall and the people and **looks OUT** past them at the quay, the sea and the sky; only an insert (a hand, a prop, the gold) may show just rock or wall. Count it on the key-frame sheet: at most 1 frame in 5 may have no sky, sea or town in it. |
| Cast style | kit Style3 / BTI Amber Noir | Stickman bean bodies, round heads, thin ink limbs. Never human proportions. |
| Motion | `motion.ts` | The harbour motion system: planted feet that only move by taking a step, hips over the standing foot, a head that leads, arms that act on the words, calm pace (Vivek: "sometimes cast moves too fast"). |
| Captions | `render_all.py` `finish()` | White bold uppercase with a dark stroke, centred at about 0.69 of the height, word by word on the voice. |
| Sound | `finish.py` | One real licensed music track under the voice (at least 18 dB under), real recorded SFX, master -14 LUFS, true peak at or under -1 dB. |

## CHANGES per story: this is all you design
1. **The place**, built inside the harbour world. Reuse `town.ts` and `harbor.ts` (the town, quay, sea, jetties, lamps)
   and add the story's own buildings and props next to them (the mine story: a cliff with a mine at the east end of the
   quay, the paint shop became the assay office). Never a new empty world.
2. **The cast**: new people in the same style. Kit: copy `BASE` from `shorts/pink-house/cast.ts` and change hats, clothes,
   hair, marks. BTI: `BTI` from `shorts/bti/cast.ts`, with `heroFor()` for the hero (the green hoodie never changes; legs,
   shoes, watch and hat change per story). At least 2-3 townsfolk in the wides (Vivek wants more cast per video).
3. **The story's timeline**: shots, who stands where, who does what, the light per shot (from the fixed presets only).
4. **Props and effects** the story needs (hand props sit exactly where the hands reach: put both at one world point).

## How to start a new story (copy the mine)
1. `cp -r shorts/minetown shorts/<story>`. It is the template: town + one new place + cast + QA.
2. Write `story.ts`: voice times, SHOTS on the fixed lens, the light per shot (`bright`/`gold`/`dusk`).
3. Build the new place in `world.ts` (keep the town and sea lines as they are).
4. Write `cast.ts` (KIT and BTI_CAST) and the PARTS in `motion.ts` (positions, beats, faces, props).
5. Key frames with checks: `node shorts/<story>/stills.mjs OUT 0.3 <frames> MineKit qa`, one frame per cut.
6. **Every QA line must be fixed before Vivek sees anything** (next section), then look at every frame yourself
   next to a harbour film frame (`FINISHED/1-cartoon-shorts-kit.mp4`) and ask: "same world, same light, same lens?"
7. Send key frames only. Vivek renders with the .bat.

## QA gates (automatic, in `qa.ts`, run on every key frame)
- `OCC`: a person in frame whose head or chest is hidden from the camera by the set or by somebody else. Fix the
  staging or the camera.
- `ARM`: an arm or a hand inside its own body (the "hand cross" Vivek saw), or a hand inside its own head when the pose
  is not meant to touch the head. Fix the pose's hand targets.
- `HIT`: a body or head inside the set (walls, timber, tables, boats). Move the person or the prop.
- `SINK`: a foot under the ground it stands on.
- `EDGE`: a head cut by the frame edge.
A frame with any of these is not shown to Vivek. The one allowed exception is the story's own gag (the top hat on the
beam), and it is named in the story file.

## Our Blender pipeline (storykit)
The same story runs through `channels/small-genius/storykit`: `story.yaml` (title, voice, script, `world.base: harbor`,
light presets of the same names, cast looks) plus `extras.py` for the story's own place, and `track24.json` (cameras,
people, boats per frame) dumped from the kit story with `shared/dump.mjs`. Same fixed rules: the harbour light presets,
the harbour lens, open air.
