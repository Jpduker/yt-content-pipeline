# a6-amber: "Amber Noir" lookalike (STYLE TEST, 23 Nov 2026, not approved)

Local canvas rebuild of the A6 look from github.com/kaomei/stickman-video-director (MIT; reference `assets/a6/apartment-style-example.png`).
No cloud video models. Copy of v3.2 scenes; v3.2 is untouched. Tools and outro are copies of v3.2 (same gate, same goldens).

Changes vs v3.2
- chars.js: one global key light (`setLight(-1|1)`, per shot `lightX`, default -1 = from screen-left). Crisp amber rim `#ffb347` = silhouette offset toward the light (no blur glow).
  Long soft plum floor shadow (silhouette skewed away from the light, `filterGroup` blur + opacity). Torso: plum shadow side + faint amber strip on the lit edge.
  Round cream eyes (r*.2) with dark pupils that follow look + facing; no feature glow; brows only when the expression needs them. STICK 16, sleeves 19, mitten hands, rounded shoes.
  Bust (face shots): crisp amber rim on the lit side, plum shadow side.
- gen.js: `grade()` = plum multiply vignette + amber (light side) / plum (far side) soft-light split tone. Lighter freeze tint. Everyone casts a shadow (also sitting). Floaters stop when frozen.
- world.js street: `sunset` palette, `sun`/`sunY` low sun, `openSky` (no trees mid-frame), `benchS` (wide bench), `stop` (bus-stop sign), lower skyline.

Test video: `channels/stickman/what-if/shorts/2026-12-01-o34-sunset-freeze` (render/render-test-a6.bat). Decision pending (Vivek).
Note: this test overrides the hero eye rule (tall white ovals -> round cream eyes with pupils). If A6 is adopted, update the hero rule first.
