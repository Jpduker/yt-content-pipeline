# Small Genius (working name): channel idea, not started

Status 2026-12-13: Vivek asked to bring the new story pipeline into the studio as a new channel idea, with this channel as the closest fit. Nothing is published and no account exists. Everything below marked **open** is for Vivek to decide.

## The idea
True, surprising stories about the person everyone ignored and the simple fix that worked. One small world per story, one hero, one twist, 30 to 60 seconds. Flat hand-drawn people in a real 3D place, with a camera that flies through it.

## The pipeline: storykit/
One text file per story in, a finished Short out. Start with [storykit/GUIDE.md](storykit/GUIDE.md).

    cd channels/small-genius/storykit
    python make.py setup            # fetches missing textures and sounds, says what else is missing
    python make.py new my-story     # then: check, stills, draft, final

- Proof story: `storykit/stories/desire-paths` ("The Campus With No Paths", 32 s). It is made up for testing. The "campus that paved where people walked" tale is told about many universities, so it needs a source check before it could run as a true story.
- Town and car test: `storykit/stories/town-test`.
- Textures, sounds, voices and rendered frames stay out of git. `setup` brings the textures and sounds back on another computer.

This is the only pipeline for this channel. Vivek, 2026-12-14: "I don't want the old small genius pipeline, replace it with our new kit pipeline." The old plan (Three.js and Remotion) and its King Kullen test code were removed that day; they are in the git history before that date. The ideas are in [STORY-IDEAS.md](STORY-IDEAS.md), and the measurements against Ricks Clips are still in `lab/2026-12-01-sg-king-kullen-v2kit/REPORT.md`.

## To improve before episode 1
- Vivek 2026-12-13, against Ricks Clips: something is missing, maybe the colour grading; backgrounds sometimes look too simple; people must stand where the action happens (digging on the path, not on the grass beside it).
- The King Kullen report measured the same kind of gap on the old engine: their lower part of the frame is darker, the colours are less saturated, the ink line is heavier at the bottom right, and objects in the foreground give depth. Measure the new engine the same way before changing it.
- A three-way comparison of cartoon kits is running separately; its winners go into storykit.
- Missing kinds: indoor rooms, animals.

## Open questions to brainstorm
1. **Name.** Small Genius is only a working name. Is it taken, and does it fit?
2. **True stories only, or made-up ones too?** True needs sources for every story.
3. **One recurring host or a new cast every time?** A host is easier to remember.
4. **How often?** A final render takes a few hours on this laptop, plugged in and with the lid open, so one a day is realistic and three a day is not.
5. **Narrator.** am_michael was used in both tests. Keep him?
6. **First ten stories.** From STORY-IDEAS.md, which ones happen outdoors and can be made today?
