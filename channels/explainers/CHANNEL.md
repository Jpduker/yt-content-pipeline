# Explainers channel (YouTube Shorts + Instagram Reels) — name TBD

Style: **card-explainer v0.2**, "mix" look = paper sections (cream / lavender / pastel blobs) + night sections (near-black with
the subject's colour glowing behind the cards), as in the reference reels. Spec: library/styles/card-explainer/SPEC.md.

## Decisions (Vivek, 2026-12-06)
- Liked CX-sample-paper and CX-sample-night → use a mix of the two (light base, dark sections per subject).
- Voice: Kokoro **af_heart**, with real word timestamps (pipeline/kokoro_timed: the model's own phoneme durations).
- Niche: **trendy AI** (launches, comparisons, stories found by the trend monitor) + **evergreen "things people confuse"** in between.
- Cadence: **one video a day**.
- Wanted the references replicated with the real logos/mascots: Claude doesn't draw other companies' logos or characters,
  so our own mascots stand in; product names appear in text.

## Weekly shape (from NexLev, research/2026-12-06-explainer-nexlev.md)
| Day | Format |
|---|---|
| Mon–Fri | Trend Short from research/trends/<date>.md (launch / "they look the same" comparison / story), live within 24–48 h |
| One weekday | "Same prompt, 4 AIs" battle (AI Code Clash format: youtube.com/@ai_codeClash, 15M on one Short) |
| Sat–Sun | Evergreen: "They look the same. They're not." (RAM vs storage, API vs app, agent vs chatbot…) or "Beginner vs pro prompt" |

## Episode pipeline (same as the other channels, all local + free)
lines.json → `pipeline/kokoro_timed/tts_timed.py` (af_heart + word times) → `timeline.py` (+ sections.json) →
`film/episode.js` (scenes on the engine core) → stills QA → `mix.py` (YT Audio Library bed −24 dB under the voice, CC0 UI foley)
→ `video.mjs` (2 workers ≈ 4.5 min per 70 s Short in the cloud) → mux → final/. Every claim checked against the company's own
post on the day; PUBLISH.md lists the sources.

## Episodes
| Date | Folder | What | Status |
|---|---|---|---|
| 2026-12-06 | tests/2026-12-06-replica-agents | Faithful remake of reference reel DeR9G-JNf-8 (4 AI agents), our words + mascots | LOCAL-TEST: pipeline test, facts are the reel's, unverified |
