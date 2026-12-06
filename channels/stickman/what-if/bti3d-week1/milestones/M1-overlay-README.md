# BTI amber time-of-day + cast v2 overlay (proof Short p1_bus_amber)

Copy `src/` and `qa/` over the bti-3d overlay (channels/stickman/what-if/bti3d-week1/overlay), then build as usual:
`python3 src/engine/tools/ifv_build.py specs/p1_bus_amber.json` (with voice and music on your laptop).

What changed
- look/amber_tod.ts (new): presets dusk (= old Amber Noir), dawn, day, spring, winter, night. Each sets light, sky, haze, tint, grade, post and cast tint, plus ambient life.
- look/look.ts + render/Video.tsx: per-shot preset switch. A spec picks it with `"tod": {"hook": "dawn", "mid": "winter", "payoff": "spring"}`. Stories without `tod` look exactly as before.
- render/Life.tsx (new): snow, petals, dust motes, fireflies, plus snow / petal cover on the town2 street.
- chars/charparts.ts: cast v2. Hair silhouettes (afro, puffs, ponytail, long, quiff, spiky, wisps, curly), headphones, beanie, coat, scrubs, scarf, badge, lanyard, stripes / plaid / dots. New cast ids: elder, teenA/teenAW, nurseA/nurseAW, bizA/bizAW, strangerA, kidA, ladyA, curlyA (W = winter outfit).
- camera/camera.ts: beanie added to the hat-height tables (without it the framing solver returns NaN).
- tools/ifv_build.py: passes `tod` through to story.ts. videos/_ifv/look.ts reads it.
- qa/render.mjs, qa/stills.mjs: headless render helpers (cloud used --gl=swangle; drop browserExecutable on a laptop).

The cloud proof has no music bed (set.tsx AUDIO.bed = null); your laptop build adds it.
