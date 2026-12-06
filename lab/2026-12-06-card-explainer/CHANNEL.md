# Explainer channel (YouTube Shorts + Instagram Reels) — working title, name TBD

**Format**: "They look the same. They're not." — 45–65 s vertical comparisons of 3–6 things people confuse, told with
UI cards, one original mascot per thing, karaoke captions, recap stack, follow CTA. Style: library/styles/card-explainer.

**Why this format**: the two reference reels (references/explainers, Omkar Satpute's AI-agent comparisons) are pure
motion design over a voice: no faces, no footage we don't own, and everything is code we already render.

**Same pipeline as the other channels**: script → Kokoro voice → word times → timeline → page (window.render) →
stills QA → mix (YT Audio Library bed + CC0 UI foley, −14 LUFS) → render → final/ + PUBLISH.md. Renders are 2D DOM:
~1.5–4 min per Short on 2 cloud CPUs, so no GPU .bat is needed; a week can render in one cloud session.

## Samples (lab/2026-12-06-card-explainer/final)
Same 54 s script ("Chatbot vs Copilot vs Agent vs Orchestrator") in three looks:
| File | Look |
|---|---|
| CX-sample-paper.mp4 | the reference look: warm paper, serif + italic accent, a tint per section, dark agent section, pastel blobs |
| CX-sample-night.mp4 | dark keynote: every section on near-black with its colour glowing behind the cards |
| CX-sample-toy.mp4 | playful: rounded bold type, thick outlines, hard shadows, caption pill, highlighter words |

## Open decisions (Vivek / JP)
1. Which look (or mix: e.g. paper base + toy captions).
2. Niche: AI tools explained (fast, trend-driven, facts go stale) vs evergreen "confusing things" (tech, money,
   science, everyday) vs both under one name.
3. Channel name + Instagram handle; voice (am_michael now) and pace (now ~2.35 words/s overall, 2.75 while speaking).
4. Cadence (e.g. 1–2 a day) and whether Instagram-first (≈ −17 LUFS there; YouTube master stays −14).

## Risks
- Real product names are fine in text, never their logos/mascots; every claim checked against the product's docs
  on the day (AI tools change monthly). Comparison facts are the part most likely to be wrong — keep a sources list
  in each PUBLISH.md.
- Word timings come from `align.py` (no speech model available in the cloud); check captions by eye on each render, or
  run lemo's asr_check.py on a machine that has the whisper model.
