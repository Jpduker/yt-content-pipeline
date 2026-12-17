# Rigged cast: real walking and hand acting for both pipelines
**Not used (Vivek, 2026-12-17: "you've completely altered everything the world doesn't feel good to me"). The harbour films keep their own world and cast; their motion is in `library/cartoon-shorts-kit/shorts/pink-house/motion.ts`.**

LOCAL TEST (2026-12-17). Working copy: `Downloads/pink-cell` on Vivek's laptop; this folder is the source only. The script and voice of the test film are not here on purpose (this repository is public), so `film.py` needs `audio/words.json` from the laptop.

| File | Does |
|---|---|
| `clips.py`, `clips.npz` | 60 CC0 human motion clips on our 67-joint skeleton |
| `skel.py`, `body.py`, `faces.py`, `cast.py` | **the stickman cast (v2, use this)**: 10 people with white round heads, bean bodies, thin ink limbs, small hands, real clothes, shoes and accessories; 24 faces each in two styles (ours / cartoon-shorts-kit) |
| `cast_human.py`, `faces_human.py` | the first, human-like cast. Vivek did not want it (2026-12-17); kept because `cast.py` uses its cloth painter |
| `unirig/` | skin weights learned from UniRig, blended into our own |
| `perform.py` | acting: `Act(who, clip, walk=[...], hands={...}, look, mood, says)`. Steps follow the distance covered, a foot stays planted until it lifts, hands reach real points, eyes look at things |
| `world.py` | sets, props, gulls and sparrows |
| `film.py` | shots, cameras, acting; writes `film/24` (ours) and `film/30` (kit 1); prints hands that miss and feet that slide |
| `blender/film.py` | our look (EEVEE) | 
| `web_export.py`, `kit1/` | cartoon-shorts-kit look; `kit1/` goes to `winklore/shorts/pink-cell` |
| `sound.py`, `finish.py` | mix (a step sound for every foot that lands), captions, grading |
| `RENDER-ALL.bat` | both films, resumable, `--test` = two seconds of each |

Check cheaply before rendering: `sh keys.sh` and `sh keys1.sh` (one picture per shot), `python strip.py out.jpg 18.2:20:8` (a movement strip).

## UniRig
It needs a CUDA card with about 8 GB; Vivek's GTX 1650 has 4 GB. It ran once in a free public online demo, with a plain mannequin only. It rigs, it does not animate: the movement comes from the clips and `perform.py`.

## Credits
UniRig (VAST-AI-Research, MIT) · motion clips: Mesh2Motion (CC0) · cartoon-shorts-kit (WinkLore, MIT) · textures: Poly Haven (CC0) · effects: Kenney (CC0), Sonic Pi samples (CC0), alarm clock by ST303 (Freesound, CC0), storykit sounds (see `../storykit/CREDITS.md`) · music: "Tiptoe", Nat Keefe, YouTube Audio Library · voice: Kokoro-82M (Apache-2.0) · fonts: Barlow, Kanit (OFL).
