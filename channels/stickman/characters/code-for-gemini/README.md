# Between the Ifs — character code (style v3.2)

These are the files that draw every character in `v32-cast-sheet.png`. **Edit the originals listed below**; this folder holds copies for review/hand-off.

| File (original location in the repo) | What it does |
|---|---|
| `library/styles/growkaz-ifverse/v3.2/project/scenes/chars.js` | **The look.** Puppet body (`drawPuppet`, `puppetParts`), head + glowing eyes/mouth (`face`, `EX` expressions), hair/hats (`HAIR`), per-character head extras (`HEAD`), close-up bust (`bust`), entry point `drawChar(g, id, fig, t)`. Colours: `INK`, `OL` (outline width), `HEADC` (head), `GLOW`/`EDGE` (warm edge glow). |
| `library/styles/growkaz-ifverse/v3.2/project/scenes/cast.js` | **The wardrobe.** `CAST` = one entry per character: garment (`top`: hoodie/suit/tshirt/trench/lab/puffer/track/chef/sweater), colour, pants, accessories. Hero `YOU` = green hoodie (must stay). |
| `lab/2026-11-09-growkaz-plugin-test/plugin/skills/make-2d-video/kit/engine/rig2d.js` | **The skeleton.** `POSES` (joint positions for stand, walk, wave, point, sitHands, kneel, jump, cheer, …), `walkPose`, `breathe`. |
| `…/kit/engine/core.js`, `…/kit/engine/styles.js` | Shared drawing helpers (`circle`, `seg`, `rr`, `alpha`, `mix` …) and the colour style `ifs`. Rarely need changes. |

## Preview (no install, no server)
Open `cast-preview.html` in any browser: every cast member, with pose / expression / facing pickers, plus the close-up busts.
After editing the files in `src/`, rebuild it: `python3 bundle.py src bundle.js` then `cat head.html bundle.js tail.html > cast-preview.html` (or ask Claude).

## Rules for improved versions (so they drop straight back into the pipeline)
1. Keep the exports and their signatures: `drawChar(g, id, fig, t)`, `bust(g, cx, cy, r, id, o)`, `mixEx`, `exP`, `EX`, `alphaGroup`, `filterGroup`, `CAST`, `HEAD`, `HAIR`, `POSES`. `fig` = `{ x, y (feet), s (scale), facing (1/-1), pose, expr, talk, blink, look, alpha, rot }`.
2. Keep every cast id and every pose / expression name (the stories call them by name).
3. Canvas 2D only, no libraries, no images. Deterministic: same inputs → same pixels (no `Math.random()` without a seed).
4. Approved look (Vivek, 17 Nov): flat matte black heads (no gloss/shading/coloured rim ring), glowing white eyes/mouth, no black circles near the eyes, chunky clothes with one smooth outline (hand + sleeve + body blend), thin stick limbs, ball hands, soft warm edge glow. Hero = green hoodie, always.
5. Speed: never set `g.filter` and then draw many shapes; wrap in `filterGroup(g, filter, L => …)` (one filter pass). Frames must stay ≈ 0.1 s to draw.
6. After a change is accepted, the outro reference frames (`v3.2/outro/golden/`) are regenerated, because the hero appears in the outros.
