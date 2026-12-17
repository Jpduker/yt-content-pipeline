# Our live copy of cartoon-shorts-kit (WinkLore, MIT)
The upstream kit plus what we added. Keep the look: world, light, cameras and drawing stay as the kit makes them.
The untouched state Vivek called "perfect" (2026-12-17) is in `milestones/2026-12-17-two-pipelines/1-cartoon-shorts-kit`.

| Ours | What it does |
|---|---|
| `shorts/pink-house/` | "The Ugliest House in the Harbor" |
| `shorts/pink-house/motion.ts` | whole-body motion: feet stay planted and step, hips dip, arms swing, hands act on the words. `channels/small-genius/storykit` uses the same motion (through `shared/dump.mjs`) |
| `shorts/pink-house/acting.ts` | puts that motion on the kit's skeleton. The kit counts `head.turn` from the world, not from the body |
| `kit/character/noir.ts` | Amber Noir characters (black head, cream face, amber edge, sleeves, trousers, shoes, hood, bun, cap, glasses). Only used when a style has `noir`; everyone else is drawn as before |
| `shorts/bti/` | Between the Ifs: the 13 characters (`cast.ts`), the cast sheet, the harbour film and the pirate ship with them |
| `render/` | `RENDER-ALL.bat` of 2026-12-17 (it runs from `Downloads/harbor-motion`, which has the voice, music and captions) |

## Set up on a new machine
`npm install`, then `node scripts/fetch_assets.mjs` (skies and textures), then for example
`node shorts/pink-house/stills.mjs out 0.5 100,282 Pink` · `node shorts/pink-house/stills.mjs out 1 0 BtiSheet`

## A new short
1. Copy `shorts/pink-house` to `shorts/<name>`: `story.ts` (times, cameras, who is where), `world.ts` (the set), `cast.ts`.
2. Acting goes in `motion.ts`: one line per person with `[second, pose, blend]` beats and the path they walk.
3. Look at movement strips (8 stills over 1 to 2 seconds) of every shot before a full render. Hands must not cover faces.
