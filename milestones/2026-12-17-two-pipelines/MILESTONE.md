# Milestone 2026-12-17: the two pipelines we keep

Vivek watched "The Ugliest House in the Harbor" made by three pipelines and chose two. This folder is their exact state on that day.

| | Pipeline | Vivek's words (2026-12-17) | To improve |
|---|---|---|---|
| keep | **1 · cartoon-shorts-kit** (github.com/WinkLore/cartoon-shorts-kit, MIT, three.js + Remotion) | "Perfect is the only word, not complaints" | "we can do better with cast dressing" |
| dropped | 2 · claude-animated-shorts (mromidev) | "it feels cheap compared to the other two": dress appears from nowhere, head outline over the hat, house flickers, "cast dressing is not appealing at all" | not used any more |
| keep | **3 · our storykit** (Blender EEVEE, engine 2) | "everything is perfect, cast dressing is nice ... the whole ambience, coloring, realism of the world, all are nice" | "we don't have birds like 1st & 2nd ones do" |

Both kept ones: "cast walking movements, and bodily action movements feel off, without legs moving cast moves from one position to another".
He expects: people who properly walk, act with body and hands, and wear shoes, flip-flops, accessories, "anything a regular human wears".

## What is here
- `1-cartoon-shorts-kit/`: the kit with our story in `shorts/pink-house` (without node_modules and the sky pictures)
- `3-our-storykit/`: engine 2 with the story in `stories/pink-house` (without textures, sounds, build)
- `shared/`: the shot plan and word times both used; `render_all.py` + `RENDER-ALL.bat`: the one-click render of that day
- The two finished videos and the sound mix are on Vivek's laptop: `Downloads/pipeline-milestones/2026-12-17-two-pipelines/`

## Bring it back
1. Kit 1: copy the folder, `npm install`, `node scripts/fetch_assets.mjs`, then `npx remotion render shorts/pink-house/index.tsx Pink out.mp4 --gl=angle`
2. Ours: copy the folder next to the live storykit, `python make.py setup`, then `python make.py final pink-house`
3. Git tag: `milestone-2026-12-17-two-pipelines`
