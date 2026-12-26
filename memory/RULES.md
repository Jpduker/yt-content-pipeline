# Rules
Short, proven rules. A rule gets here from Jp's explicit instruction or a learning that held at least once in a real episode (see memory/LEARNINGS.md). Keep under 80 lines; delete rules that turn out wrong.

## Money and licences
- Free and local only: no paid API keys, no HeyGen credits, no paid cloud GPUs unless Jp says so.
- Commercial-use licences only (MIT/Apache/OFL/CC0/CC BY with credit). Every episode keeps CREDITS.md.
- Never use other brands' marks or mascots: no Claude/Anthropic logo or Clawd (several references use Claude branding), no known characters. We design our own mascots.
- References are for study only: never reuse their footage, characters, voices or audio.

## Craft (from Jp's taste)
- Build a world for the story to happen in; never a screenshot slideshow.
- New shot or strong visual change at least every ~4 s in Shorts.
- Give the video a character with readable expressions and a mini story arc.
- Captions: kinetic, word by word, keyword highlighted, burned last in the chain.
- Shorts end on a frame that loops into the first frame.
- Loudness -14 LUFS, true peak ≤ -1 dB.

## Tooling
- Everything runs inside WSL Ubuntu-24.04; workspace path has a space: always quote paths.
- Source `pipeline/env.sh` before lemo commands. Never edit inside tools/: copy a style into the episode folder.
- lemo mixes need `librosa`; demo fonts are not in git (copy from library/fonts).
- Do stills QA at key beats before any full render; full renders are slow (software WebGL ≈ 1.15 s/frame/core).
- Each video style gets its own caption style (riddles: kinetic card; stickman: karaoke chunks; tales: cartouche; spotlight-clay: typewriter title). Never reuse one caption style everywhere.
- Prefer character motion over camera motion: no slow Ken-Burns zooms on illustrated scenes; move the characters (with anticipation and follow-through) and keep the shot continuous.
- Policy/licence risks: warn clearly, then do what Jp decides for local tests; label such files LOCAL-TEST and never let them reach a final/ meant for upload.
- Narrated pieces need captions synced to the voice; no static text blocks.
- NexLev numbers: always include channel + video URLs.
- Whispers: never add TTS over a track that already has narration; never deform Vivek's character frames (no blinks/face warps).
- Hero ("You", What-If channel) = the channel image (channels/stickman/characters/hero-channel-image.jpg): bald round head, tall oval eyes, green hoodie hood down. Never change his look, outfit or hair in any shot.
- A character must look identical in wide shots and close-ups: draw heads/hair/hats/faces with one shared module (WI02 scenes/chars.js), and check a cast sheet before the contact sheet.
- Captions must clear the letterbox bars of the current and neighbouring shots.
- Island narration: Kokoro speed 1.0, gaps .45 s, a longer pause only before a reveal; third-person limited on Gus; never explain what the picture already shows.
- UI centring: every centred overlay uses ONE centre constant (Island ui.js `CX`); a box and its text never compute their centre separately. The audit's `text-off-centre` check must pass before any render (Vivek 2026-11-24: "do not do such minor mistakes").
- Name cards sit next to the character they name (by the head, with a pointer), never in a fixed corner.
- No synthesized tones in ambience or UI (sine gulls, crickets, chimes, pings read as whistles/beeps): real recordings or nothing. Music = licensed real tracks (YouTube Audio Library) edited to picture by their measured structure (tools/listen_parts.py).
- Music sits UNDER the narrator: planned curve per line (-24 dB under, emotion lifts it, swells only in real pauses), audio_check FAILs if music < 18 dB or ambience < 15 dB under the voice on any line (Vivek 2026-11-25: "not dominate the entire video narration").
- Every mix is mastered in the cloud (tools/master.py: static gain to -14 LUFS + look-ahead limiter at -1.5 dBFS); never loudnorm on the device (single-pass loudnorm rides the music back up in pauses). audio_check FAILs an unmastered mix.
- A character is never blocked inside scenery (a wall, a cabin): every-angle "occluded" WARN on the same character = staging bug, fix it (world.js SEATS / staging_patches.json), don't accept it. Name cards never overlap each other and wait until their character is in frame.
- One GPU render at a time on Vivek's GTX 1650 (4 GB): render scripts hold a lock and refuse a second window; a month renders from ONE .bat (render-month.bat). Two windows at once = out of GPU memory + one window replacing the engine under the other (2026-11-26).
- The ending card and pinned comment name the next part's REAL slot (3 a day: a → this afternoon, b → tonight, c → tomorrow): run tools/month_next.py on the month before packaging.
- An insert (full-frame close-up) is never the last shot: the question + outro hold over a scene. No name cards on inserts.
- Every script: open loops line by line, start at 70, a 90 spike in 5-10 s, stacked peaks, no mid climax (channels/stickman/what-if/RETENTION.md).
- BTI hero: the green hoodie never changes; everything below it (legs, shoes, watch, hat) may change per story.
- Recreating a reference video: study it with rea-video (github.com/JuneYaooo/rea-video) first, then copy it shot by shot (sets, framing, cut times, captions, cast dressing) on our pipelines. The harbour milestone is a marked reference, NOT the look for every video (Vivek 2026-12-20).
- Interiors are fine when the reference has them, but lit warm and bright with white faces, never a dark cave.
- Rails, roads and paths must lead somewhere that makes sense (a tipple, a heap, a town), never end at a world edge.
- Key frames go to Vivek only after the qa.ts gates (OCC, ARM, HIT, SINK, EDGE) are clean or each flag is checked by eye.
- Two-hand props: the right hand stays on the character's right side (facing +z that is -x); never let a hand target cross the body centre line. A sitter's hips rest on the seat top, feet on the floor in front of it.
- A crying or sad face always has a downturned mouth, also while talking.
- Anyone behind a rail, window or wall gets `deep` (kit pose) so the face never draws over it; the FACE and PROP checks in shorts/tittu/qa.ts must be clean.
- Telugu voices: native Telugu ElevenLabs voices, one per character. The ElevenLabs free plan has no commercial licence: record on a paid plan before a monetised upload.
- Telugu channel: every film passes channels/telugu-ee-oorilo/LOOK-STANDARD.md (12-part look, GLITCH 0, faces at most three-quarters away, nothing floats) before the .bat goes out.
- Telugu films: new people AND new places in every story: head, hair, beard, glasses, build, clothes, names, town (kiraak/wardrobe.ts, TOWNS in places.ts); only the voices stay. Names show once in a small tag over the head, never in the sad half of the story.
- Nobody pops in or out: everybody stays on stage for the whole unbroken take, the same townspeople stand in the back of every shot of a place, spirits come and go only inside a column of light. `pops.mts` must print 0 notes.
- Beards and stubble only on the jaw below the mouth; the red of rage colours the skin, never the hat; soles stand on the floor, never in it.
- No backpack or other prop without a reason in the story. Something held never crosses the face; doors and lids open away from the hand that reaches in.
- Someone who sits: cloth lies over the thighs and falls from the knees, nothing passes through the seat.
- Telugu films: real recordings of South Indian instruments (CC0 or CC BY with credit), no church bell, no film BGMs: YouTube blocks a Short over 1 minute that has a copyright claim.
- Telugu films: `node shorts/kiraak/check.mjs teNN OUT` shows no FIX and every picture has been looked at before the .bat goes out. A mistake Vivek finds becomes a row in channels/telugu-ee-oorilo/PIPELINE.md and, where a program can see it, a check.
- Look keywords: all 35 on by default in every Telugu film, the world decides how each looks and which lead (channels/telugu-ee-oorilo/KEYWORDS.md); none is ever drawn over a face.
- A prop that passes from one person to another does it inside ONE unbroken take, both hands on it, and never changes hand or owner behind a cut (`hands.mts` prints 0 notes).
- Telugu publishing: 19:00 India time, description = one Telugu line, 10 to 15 relevant hashtags, credits at the very end; the question goes out as first comment (Vivek 2026-12-26 afternoon).
- Every new story: open loops line by line, one connected place that the camera travels through, at most 3 hard cuts, moves chosen from skills/camera-moves with a reason each (Vivek 2026-12-26).
- Whatever a hand carries has its grip at the hand; the hands of somebody at a table lie on it, never in it.
