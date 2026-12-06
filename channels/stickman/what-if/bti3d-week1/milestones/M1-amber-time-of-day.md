# BTI-3d Milestone 1: amber time-of-day proof (2026-12-05)

Approved by Vivek on 2026-12-06 ("mark this version as milestone").

## What this version adds over bti-3d
- **Amber kept everywhere, graded per time of day.** Presets: dawn, day, spring, winter, dusk (the original look), night. A spec picks one per shot with `"tod"`.
- **Ambient life.** Snow, petals, dust motes and fireflies, plus snow or petals lying on the street.
- **Cast v2.** 11 new looks with their own hair, headphones, beanie, coat, scrubs, scarf, badge, lanyard and stripes, plaid or dots. Winter variants (`*W`) wear coats.
- **Staging.** Story props such as the bus arriving, background extras, and wider establishing shots.

## Files
- `p1_bus_amber_proof_1080.mp4` is the proof Short (45.7 s, 1080x1920, voice only with no music bed).
- `proof-stills-sheet.jpg` shows dawn, winter and spring side by side.
- `bti-amber-tod-overlay.zip` holds the changed engine files plus a README with install and build steps.
- `p1_bus_amber.spec.json` is the story spec, with fixed cameras.

## Status
- Committed to main 2026-12-06 (engine files in ../overlay, spec in ../specs/p1_bus_amber.json, voice in overlay/audio/p1_bus_amber). The proof mp4 stays in the project files (renders are not committed).
- Known small issues: the businessman is slightly cut off at the right in the "grumbling" shot, and the bus is easy to miss in the background.
- Render note: in the cloud (swangle), render 1080p with concurrency 1. Parallel tabs corrupted about half the frames.

## Gaps this milestone starts on (agreed with Vivek)
1. One world for every story.
2. Too few, too simple props.
3. Cast identity is shirt colour only (partly fixed by cast v2).
4. One dark lighting look (fixed by the time-of-day presets).
5. The camera rarely uses depth.
