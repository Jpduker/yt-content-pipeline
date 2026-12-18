# Milestone 2026-12-18: the harbour films with whole-body motion (FINAL)

Vivek watched both harbour films ("The Ugliest House in the Harbor") after the motion pass and said on 2026-12-18:
"No major complaints, the cast rig (i mean movements, and acting) for all three look good now. Mark this milestone final."

| | Pipeline | Lives in | Film |
|---|---|---|---|
| 1 | cartoon-shorts-kit (three.js + Remotion, MIT) | `library/cartoon-shorts-kit` (story `shorts/pink-house`) | 1-cartoon-shorts-kit.mp4 |
| 3 | our storykit (Blender EEVEE, engine 2) | `channels/small-genius/storykit` (story `stories/pink-house`) | 3-our-pipeline.mp4 |
| BTI | the kit with the Amber Noir cast | `library/cartoon-shorts-kit/shorts/bti` | BTI-cartoon-shorts-kit.mp4 |

What changed against milestone 2026-12-17: real walking (planted feet, weight, anticipation), hands and body that act,
gulls in our film, the husband's face in two boat close-ups, and (2026-12-18) the boat planks no longer poke out of the hull at 11 s.

Both pipelines will each start a new channel (Vivek, 2026-12-18; channel ideas to come).

## What is here
- `RENDER-ALL.bat` + `render_all.py`: the one-click render of that day (it expects the working folder `Downloads/claude-tests/harbor-motion`).
- The code is the live code at git tag `milestone-2026-12-18-harbour-motion-final`.
- The three finished videos are on Vivek's laptop: `Downloads/claude-tests/harbor-motion/FINISHED/`.

## Bring it back
`git checkout milestone-2026-12-18-harbour-motion-final -- library/cartoon-shorts-kit channels/small-genius/storykit`
