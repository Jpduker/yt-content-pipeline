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
| 2026-12-06 | shorts/2026-12-06-cx001-ai-crypto-cracks | First trend Short: Anthropic + OpenAI found weaknesses in internet crypto math (sources in PUBLISH.md) | rendered, ready to post |
| 2026-12-06 | battles/2026-12-06-b01-six-word-wifi-horror | "Same prompt, 4 AIs" #1: six-word Wi-Fi horror story (real answers, collected in Chrome) | rendered, ready to post |
| 2026-12-06 | tests/2026-12-06-replica-agents | Faithful remake of reference reel DeR9G-JNf-8 (4 AI agents), our words + mascots | LOCAL-TEST: pipeline test, facts are the reel's, unverified |

## Rules added 2026-12-06 (Vivek)
- Approved the replica look; other styles are welcome too (lemo-opuscar styles, transitions and 3D moves from awesome-opus5-5-videos), not every video in this theme.
- End card: "Follow for more" (not "follow for the breakdown").
- Weekly shape is fixed: Mon–Fri trend Short, one weekday "Same prompt, 4 AIs" battle, weekends evergreen.
- Battles: real answers only. Type the exact prompt once into each AI (temporary/incognito chats where offered), keep the first answer,
  show the model under each name, judge only what can be checked (rules, counts, facts) and leave taste to the comments.
- Logos/brand marks (simple-icons, thesvg, logoforge): Claude doesn't put other companies' logos, app icons or mascots in our videos;
  product names in text + our own mascots/badges instead. Same for the Claude/Anthropic symbol (already in memory/RULES.md).
- Trend report: Claude scheduled task "Explainers - daily AI trend report", every day 07:22 Berlin, in the cloud (laptop can be off):
  runs pipeline/ai_trends.py, checks X + YouTube for the top 5, writes "Today's pick", commits research/trends/<date>.md, phone notification.
- Name ideas with no existing YouTube channel of that name (checked 2026-12-06 via NexLev search): Twinsplain, Diffsplain.
