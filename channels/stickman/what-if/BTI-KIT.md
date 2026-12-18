# Between the Ifs: THE pipeline (cartoon-shorts-kit look, Amber Noir cast) from 2026-12-18
Vivek 2026-12-17: "I want our BTI channel pipeline to look the same, but with amber noir character, in the same world from this repo."
Vivek 2026-12-18: "I need the existing BTI pipeline to be completely replaced by this newer version." The older Blender engine
(`bti3d-week1`) is retired: it is in git at tag `bti3d-final-2026-12-18` if ever needed.

- Pipeline: `library/cartoon-shorts-kit` (read its STUDIO.md). Worlds, light, cameras and captions are the kit's; the cast is ours.
- Cast (18): `shorts/bti/cast.ts`: you, mira, theo, jax, mum, dad, nana, pops, teen1, teen2, kid1, man1, woman1, boone, whit, prof, clem, otto.
  Faces: `kit/character/noir.ts` (eye shape, pupils, brows, beard, blush, sweat, anger mark, tongue, watch). Hats: `kit/character/hats.ts`
  (cap, cowboy, top, bowler, beanie, tricorn). Sheet: composition `BtiSheet`. Grow the cast for every new story (Vivek: "increase the capacity").
- **Hero rule:** smooth round black head, tall cream oval eyes, the green hoodie (hood down) ALWAYS the same. Below the hoodie he changes per
  story: `heroFor({legs, shoes, watch, hat})` (jeans, shorts, trousers, boots, cap, cowboy hat...).
- Pace: calm, idle-like movement (Vivek: "sometimes cast move too fast, adjust the pace to idle").
- Voice: ElevenLabs "Warm, Grounded Storyteller" (voice id MFZUKuGQUsGJPQjTS4wC, eleven_v3), American narrator, ~2.7 words/s.
  `align.py` gives word times without Whisper; `retime.py` puts a second take on the same beat times.
- Example Short: `shorts/mine` (How Mine Salting Worked, 77 s, 49 shots): `story.ts` (shots + SUBS extra angles), `motion.ts` (acting),
  `world.ts` (tunnel, yard, car, shop, vein, props), `finish.py` (music under the voice, real CC0 sounds, -14 LUFS, gold word captions).
  The narration text and word times are kept out of git (`words.json`): the repo is public.
- Stills first: `node shorts/pink-house/stills.mjs OUT 0.3 frames Mine`; render: `npx remotion render shorts/mine/index.tsx Mine out.mp4 --gl=angle`.
- Retention: RETENTION.md (open loops, start at 70).
