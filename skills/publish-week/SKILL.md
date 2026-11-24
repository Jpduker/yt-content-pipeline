---
name: publish-week
description: Publish a rendered Between the Ifs week to YouTube through Zernio - thumbnail prompt, thumbnail QA, uploads, scheduled posts with their own thumbnails, NN pairing check and the thumbnail guard tasks. Use for 'schedule the week', 'upload to YouTube', 'post via Zernio', 'thumbnails missing'.
---

# Publish a week with Zernio

Follow `workflows/publish-zernio.md` in the workspace root, every step in order. Helper: `pipeline/zernio_week.py`.

Non-negotiables (each one cost a real problem on 24 Nov 2026):
1. NN = row in `render/publish-<date>.json`. A video and a thumbnail are paired only when their NN is equal; `zernio_week.py verify`
   must print ALL n PAIRS MATCH after the posts are created.
2. Open the QA sheets and check every thumbnail's headline and scene against its title before uploading it.
3. Never trust Zernio's publish-time thumbnail: the two "BTI thumbnails" scheduled tasks re-apply each one after upload. Check they
   exist (list_triggers) and cover this week's dates; after the first slot, confirm the thumbnail in YouTube Studio.
4. Only GATE-OK finals go out. A gate failure is shown to Vivek with the reason; he decides.
5. Shells cannot reach Zernio or Gemini: videos go up through the Zernio upload page (Vivek drags), thumbnails through Chrome.
6. No AI co-author lines in commits; commit as VivekSai07; no .mp4 or thumbnail zips in git.
