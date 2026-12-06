# Between the Ifs: BTI 3D week of Mon 7 - Sun 13 Dec 2026 (1 Short a day, 17:00 Berlin)
Render: double-click `week-dec07.bat` (this folder). Output: `final\week-dec07\<date>_1700_<id>.mp4` (1080x1920, story + end card, under 60 s).
Engine = Milestone 1 (amber, graded per time of day) + 5 new story worlds in `overlay/src/engine/kits/bti/places.tsx`:
Elm Park (seasons), family home (kitchen, dining table, sofa, December tree), hospital ward (window with sill), school classroom, rooftop + the building across.

| Date | File | Title | Series | Worlds and light |
|---|---|---|---|---|
| Mon 7 Dec | 2026-12-07_1700_d07_frozen_seconds.mp4 | What If You Got 10 Seconds of Frozen Time a Day? | The Worst Power | kitchen at dawn, then the high street by day, freeze at the crosswalk |
| Tue 8 Dec | 2026-12-08_1700_d08_laugh_saved.mp4 | What If You Could Make Anyone Laugh, But Only Once? | The Worst Power | classroom by day, winter kitchen at night, dawn breakfast |
| Wed 9 Dec | 2026-12-09_1700_d09_three_am_wish.mp4 | What If Every Night Nurse Got One Wish at 3 AM? | In This World | night ward, then the rooftop at sunrise |
| Thu 10 Dec | 2026-12-10_1700_d10_pigeon_queen.mp4 | The Old Lady Who Fed the Pigeons for 40 Years | In This World | park by day, park in snow, hospital window, park in spring |
| Fri 11 Dec | 2026-12-11_1700_d11_cup_notes.mp4 | The Barista Who Writes a Note on Every Cup | In This World | winter cafe, snowy street at night, spring cafe |
| Sat 12 Dec | 2026-12-12_1700_d12_three_flashes.mp4 | Every Night He Flashed His Torch Three Times | In This World | rooftop at night, the balcony across, snow, street, Sunday dinner at dusk |
| Sun 13 Dec | 2026-12-13_1700_d13_nana_phone_basket.mp4 | Nana's Rule: Every Phone Goes in the Basket | Nana's Rules | Sunday dinner at night, hospital in winter, home in spring |

Hooks (first line, premise in 1.5 s):
- d07: "Every morning, you wake up with ten seconds of frozen time. Use them, or lose them at midnight."
- d08: "Leo has the worst superpower in his class. He can make anyone laugh. But only once, ever."
- d09: "In this world, every night nurse gets one wish. It comes true at exactly three AM."
- d10: "Every day at noon, Nana Rose feeds the pigeons in Elm Park. Forty years."
- d11: "Mira the barista writes one sentence on every coffee cup. Never the same sentence twice."
- d12: "Every night at nine, Theo flashes his torch three times at the building across the street."
- d13: "Nana's rule: at Sunday dinner, every phone goes in the basket. No exceptions. Not even Dad's."

Descriptions (4 hashtags):
- d07: Ten seconds a day, saved for the one moment that mattered. Would you have used them sooner? 👇 #whatif #shorts #superpower #stickmananimation
- d08: One laugh, ever. He saved it for his dad. What would you save your laugh for? 👇 #whatif #shorts #dad #stickmananimation
- d09: She wished for everyone else. Then someone wished for her. Who would you give your wish to? 👇 #whatif #shorts #nurse #stickmananimation
- d10: Forty years of feeding the pigeons. Then the pigeons came to her. Who waits for you? 👇 #whatif #shorts #grandma #stickmananimation
- d11: One sentence on a coffee cup sent a man home to his daughter. What would your cup say? 👇 #whatif #shorts #kindness #stickmananimation
- d12: Three flashes means "I'm okay". One night, nothing came back. Who checks on you? 👇 #whatif #shorts #neighbours #stickmananimation
- d13: No phones at Sunday dinner. Even in hospital. What's your family's rule? 👇 #whatif #shorts #grandma #stickmananimation

Music (YouTube Audio Library, library/music; check each track's .json for an attribution line before publishing):
d07 Tiptoe (Nat Keefe) · d08 + d13 Ghibli Station (The Mini Vandals) · d09 Night Falls (Everet Almond) · d10 Floating Lanterns (The Mini Vandals) · d11 Kayak (The Grey Room / Density & Time) · d12 A Distant Call (Dan Lebowitz, Tone Seeker).
Voice: Kokoro am_michael, speed 1.0 (local, Apache-2.0).

Note: d07 (frozen time) and d10 (pigeons) share themes with 03_one_second and d03b_pigeon_power; new stories, but space them away from those if they get re-posted.

Rebuild a Short after editing its spec (cloud or WSL, in the kit folder with this overlay): `YT=<repo> python3 src/engine/tools/ifv_build.py specs/<id>.json --fix 16`.
The JSON specs in specs/ hold the auto-fixed cameras and are the source of truth; specs/mk_dec7.py wrote the first drafts (run it only with ONLY=<id>, it overwrites).
Voice + music beds travel as overlay/audio/<id>/*.ogg; the .bat unpacks them to public/<id>/*.wav.
