# Between the Ifs: story system (v1, 19 Nov 2026)
Read this before writing any Between the Ifs script. Check every script with `tools/story_spec.py` before voicing.

## 1. Three layers (every video)
- **Narrative**: what happens, why, what is at stake.
- **Cinematic**: camera, KT pages, sound and music *serve the narrative intention*. A move that reveals nothing is cut.
- **Audience**: what the viewer should feel, ask, predict and remember at each moment (the spec's `arc` and `reaction`).

## 2. The spine (one sentence, written first)
Someone **wants** something → something **prevents** it → they make a **choice** → the choice has **consequences** → something **changes**.
Every beat must CAUSE the next ("but", "so", "until", "because"), never "and then". The checker counts these.

## 3. Story spec (`spec.md` next to `script.md`)
`id, format (long|short), slot, title, genre, structure, arc (>= 3 emotions a > b > c), protagonist, want, obstacle, stakes, escalation (list; long >= 3), climax, ending, promise, payoff (exact script line), reaction, sets, moods, kt, camera, new_assets` + long-forms: `midpoint, cut1_end, cut2_end` (exact lines).
- Genres: superpower, villain, time, second-chance, future, alt-hero, one-choice, emotional, mystery, comedy, transformation.
- Structures: three-act, escalation, twist, loop, in-medias-res, reverse, multi-pov, kishotenketsu, heros-journey, countdown.
- Endings: closure, twist, loop, open-question, bittersweet. **The right ending is the one that keeps the title's promise.** Not every story needs a twist.

## 4. Pacing
**Short (story <= 54 s + 5.2 s iris outro; 60-125 words)**: 0-3 s rule or impossible image (hook <= 22 words, no throat-clearing) · 3-12 s who and what they want · 12-30 s the problem + first complication · 30-45 s escalation and the choice · 45-54 s payoff line (last or second-to-last line) · then the outro.
**Long-form (430-700 words, ~3-4.5 min + 10 s outro)**: HOOK (rule + stakes by 0:15) · ACT 1 setup + fun of the premise → **cut-1 ends on the viewer question** · ACT 2 the cost; **midpoint turn**; escalation → **cut-2 ends on the cliffhanger** · ACT 3 choice, climax, payoff, final question.
**Intensity is not constant**: loud hook → quieter setup → rising tension → brief relief → climax → lingering last image. Drop the music to silence before the biggest reveal (it hits harder than an impact sound).

## 5. Genre recipes (mapped to our engine)
| Genre | Feeling | Structure | Camera / transitions | Sound + music moods | KT |
|---|---|---|---|---|---|
| superpower | wonder → cost | escalation | whip on each new power, push on the cost | wonder, playful → tension, sad | day/level bignum, power pops |
| villain | suspicion → sympathy | twist / multi-pov | wide crowd → insert (evidence) → slow push on the truth | tension, mystery, action | evidence as typed pages |
| time | curiosity → urgency | in-medias-res / countdown | freeze = desaturate everyone except movers; real-time countdown | mystery, tension, wonder | 5-4-3-2-1 slams (only number on screen) |
| second-chance | regret → acceptance | loop / kishotenketsu / reverse | version 1 shaky + hard cuts, version 2 smooth wides | calm, sad, hopeful | REDO stamp, VERSION chips |
| future | dread → relief | twist | static lonely wides for "years later", close on the phone | mystery, sad, hopeful | message as typed page |
| alt-hero | amusement → heart | three-act / countdown | comedy = static wides + quick inserts; action = shake + whips | playful, action, triumph | receipts/score cards |
| one-choice | envy → gratitude | multi-pov | each version enters on a doorbell wide; vote = push-in | wonder, playful, hopeful | name chip per version, tally bignum |
| emotional | ache → warmth | three-act | gentle push-ins, long reaction holds | calm, sad, hopeful | one key word marker |

## 6. What wins for us (re-check every week in YouTube Studio)
- Shorts: rule in the title + a person you love at stake ("In This World, …", "Every Time He …"). Best: 1,317 views / 75-85 % viewed.
- Long-forms need search-able premises (powers, villains, time) and escalation; family stakes go *inside* them.
- Our own characters and worlds only. Ridgeway = our superhero city; Lia = the time-freeze world. Reuse worlds to build series.

## 7. Verify against the spec (not just the script)
1. `story_spec.py <episode>` → SPEC-OK (before voicing).
2. Shot list: every spec beat (hook, each escalation step, midpoint, cut points, climax, payoff) has its own shot; the payoff shot holds ≥ 1.5 s.
3. QA sheet: faces/expressions match the arc (no smiling on the dread beat), actions match the lines, one carrier per fact, captions match speech.
4. `prep_week.sh` outro/audio gate → `pack_week.sh`.
A beautiful shot that contradicts the line or breaks the pacing **fails**.
