# Card Explainer — style spec v0.1 (2026-12-06)

A vertical explainer that compares things people confuse ("they look the same, they're not"). No world of rooms and
people: the **interface is the world**. Editorial serif headlines, one original mascot per subject, real-looking UI
cards that act out each claim on the spoken word, word-by-word karaoke captions, and a recap stack before the CTA.

Studied from two Instagram reels (references/explainers/r3nz0fzsyryg = 4-item comparison, 63 s;
w8awmge3i539 = 6-item comparison, 106 s). Their grammar only: never their products, mascots, copy or audio.

## 1. Measured from the references
| Thing | Measured |
|---|---|
| Length | 63 s (4 subjects) · 106 s (6 subjects) → ~12–14 s per subject + 10 s hook + 10 s recap/CTA |
| Voice | one male narrator, clear and upbeat, ~2.7 words/s, no pauses longer than ~0.5 s |
| Music | soft bed ~25 dB under the voice (gaps sit near −40 dBFS); mix ≈ −17 LUFS (Instagram) |
| Cuts | **none**: one continuous canvas; sections change by blur-dissolve + tint shift (~0.4 s) |
| Change rate | something new on screen on almost every phrase (every 1–2 s) |
| Captions | 2–4 words, bold sans (~60 px at 1080 w), centred at ~75 % height; spoken words solid, the next words faint + blurred; subject names in the subject's colour (gradient for the hero) |
| Headline | condensed serif, one word or phrase in *italic* grey/colour ("They look *the same.*", "Built for *everyday* tasks") |
| Top bar | mono chapter pills `01 DOTS · 02 MUSE …`, active one filled — shows progress through the list |
| Per subject | title + italic tagline + mascot icon top-right · one UI card that proves the claim (chat, goal input, team tree, phone approval) · counters, chips, check-marks |
| Tints | each subject owns a background: cream, lavender, near-black, pastel blobs |
| Ending | "So *basically*" recap stack (one row per subject, its colour) → comparison table → brand end card with URL pill |

## 2. Engine (lemo-opuscar page contract)
`film/index.html` + `film/main.js` + `film/timeline.js`. `window.render(t)` draws any frame; `window.EV` = sound cues.
- **Timing**: every visual beat hangs on a spoken word: `wt('l09','goal')`. Words come from `align.py` (pause-split +
  phoneme-weighted, no ASR needed); use whisper word timestamps when a model is available.
- **Sections**: `hook → one per subject → recap → end`; `SECT[s].a/b` from the first line of each section.
- **Mascots**: our own SVG clay characters (`mascot(kind,size)`): breathe, blink, look, sleepy lids, hops on cue.
  Current cast: Bub (chat bubble, blue), Pilot (goggled squircle, orange), Gogo (antenna hexagon, purple), Maestro
  (crowned blob, green). New topics get new mascots made the same way (radial-gradient body + specular + capsule eyes).
- **Themes** (`?theme=`): `paper` (the reference look), `night` (dark keynote, glow per section), `toy` (Fredoka,
  thick outlines, hard offset shadows, caption in a pill, highlighter words).
- **Sound**: `mix.py` voice + YT Audio Library bed (−24 dB under lines, −15 dB in pauses) + uisfx CC0 `organic` pack
  at −25 dB (pops, typing, send/receive, checks, clicks; no chimes) → static gain to −14 LUFS + limiter −1.5 dBFS.

## 3. Rules
- One subject = one colour, used for its mascot, its caption keyword, its card, its recap row.
- A card must *do* the claim: "it waits" → the bot falls asleep; "you stay in control" → the cursor accepts.
- Never a real company logo or mascot. Product names in text only, facts checked against their own docs that day.
- The cursor is the viewer; it only appears to press the one button that matters.
- Captions never cover the card; the card never runs under the captions (keep it above y ≈ 1340 at 1080×1920).
- Keep 2.4–2.7 words/s and no section longer than ~14 s.

## 4. Prompts that helped (tools/awesome-opus5-5-videos)
- aschapmann-724497 — "senior motion designer… kinetic typography word by word, spring easing, elements build in on
  the beat… one soft sound effect for every element that appears and silence otherwise… check the frames yourself".
- jake11moran-414633 — one continuous camera, slow 1.5–3 s eased moves, no hard cuts.
- koushikde-937635 — one HTML file, every frame from a single seek(t), one accent carries every transition.
- gabzofar-852359 — Apple-style product film in 16:9 + 9:16 sharing one timeline.
- lemo-opuscar `living-screencast` (mascot lives in the UI, stands on real element edges, cursor = user) and
  `dark-keynote` (UI as the star, one accent) are the closest library styles.
