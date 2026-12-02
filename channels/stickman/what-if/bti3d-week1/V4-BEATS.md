# BTI v4: the picture follows the narration (2026-12-02)

Vivek after watching the rendered bakery Short: "our scenes are not according to what we narrate, I didn't even connect to the story".

## What Ricks Clips does (measured on 3 of the top 15: burglar nzbkkEZFM8g, cashier VKsamN3Fk4U, rocket cart i4hYq1oSXTg)
- Frames every 2 s next to the timed transcript (Nexlev get_video_transcript).
- A new picture every ~2 s, 20-25 per 60 s, and each one shows the thing the phrase names:
  "one inch to the left" = a ruler on the floor; "fridge blocking the back door" = the fridge against the door;
  "call the police" = the wall phone; "kept one key" = a key close-up; "WINNER $1,000,000" on the register screen.
- 5-7 locations per story; lots of prop close-ups, top-down and POV views; props carry readable text.
- Camera mostly flows (0-5 hard cuts per Short); it is WHAT is shown that changes every 2 s.

## Ours before v4
2-3 people standing in one spot for 55 s, generic gestures; the bread / socks / bus fare were never on screen.

## v4 rules (enforced)
- Beat sheet: every phrase gets its own view; subjects can be props/points (`pos:x,y,z,r`).
- Story props with readable text: board, poster, card, table, loaves, crate, loaf, bag, socks, sockwall, clock, paper, book, tag
  (`src/engine/kits/bti/storyprops.tsx`); info props bounce in on their word (`from`).
- BEAT gate (hard, opt-in with `beats` in the spec): no view held > 3.2 s (last view 5 s), >= 30 % of views are props/inserts.
- Props are solid for the camera gates (low table-top props excluded from face blocking).
