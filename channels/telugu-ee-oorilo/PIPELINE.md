# Kiraak Bommalu: how every film is made
Locked on 2026-12-25 after Vivek on the version 3 New Year films: "I really like these versions." This is the base for every new Telugu film. Do not restart from an older film or another kit.
Engine: `library/cartoon-shorts-kit/shorts/kiraak` (one folder per film: te02 to te07). Commands run from `library/cartoon-shorts-kit`.

## The steps
1. **Story.** One impossible rule in an ordinary Telugu town, funny first, true love at the end, a question last, and the last picture runs into the first. Tie it to the calendar when there is a feast. Script rules: `channels/stickman/what-if/RETENTION.md`. **Open loops (Vivek, 2026-12-26):** every line answers the last question and opens the next one; write the question the viewer now has beside every line, and rewrite a line that opens none. Insults mild, never in title or thumbnail.
   **One connected place:** draw the map before the shots. The story walks from outside to inside; at most 3 hard cuts, each with a reason (time jump, shock, loop).
2. **Place and look.** All 35 look keywords are on by default; the world decides how each one looks and which three to five lead: `KEYWORDS.md`, part F.
3. **Start the film:** `python shorts/kiraak/new_film.py te06`
4. **Voices.** Texts in `voice/lines.json`, one recording per person, native Telugu ElevenLabs voices (table in CHANNEL.md). Word times go into `voice/words.txt`, the timeline into `voice.py`. Then `python shorts/kiraak/voice.py te06`.
5. **People.** `wardrobe.ts`: new names, heads, clothes and town in every film. Only the voices stay.
6. **Shots.** Pick the moves from `skills/camera-moves/SKILL.md` (30 moves, code in `moves.ts`), with a reason for each. At most 3 hard cuts per film. Whoever speaks looks at us.
7. **Sound.** `sound.py`: South Indian recordings and real sounds, music at least 18 dB under every word, -14 LUFS.
8. **Check:** `node shorts/kiraak/check.mjs te06 OUT`, then open and look at every picture.
9. **Hand over:** name in `render_kiraak.py`, a .bat in the episode folder, PUBLISH.md, CREDITS.md. Vivek renders on the GTX 1650, about one minute per second of film.
10. **After Vivek's answer:** `workflows/retro.md`. A new mistake becomes a line in the table below **and** a check, not only a note.

## Mistakes we made once, and what stops them now
| Mistake Vivek found | Rule | Checked by |
|---|---|---|
| Same people, clothes, names in three films | everything but the voices is new | `rules.mts` (FAIL) |
| Backpack on the hero without a reason | off unless the story needs it | `rules.mts` (FAIL) |
| Crying with a smiling mouth | cry, sob and sad always have the mouth down | `rules.mts` (FAIL) |
| Shouting in fear looks like laughing | after the last name tag use the faces `alarm` or `scold`, never `shout` or `yell` | `rules.mts` (LOOK) |
| Church bells | South Indian instruments only | `rules.mts` (FAIL) |
| A line missing, sound older than the voices | no render without both | `rules.mts`, `render_kiraak.py` |
| People appear or vanish | everybody stays for the whole take; only spirits come and go, in light or smoke | `pops.mts` must be 0 |
| Two people in one spot | at least 0.36 m apart | `pops.mts` |
| Hands, feet or heads jump; feet slide | movement a body can do | `audit.mts` |
| Hands cross each other | right hand stays on its own side | `audit.mts` |
| Mouth and eyes unreadable from the side | speaking faces at most three-quarters away | `audit.mts` (SIDE) |
| People cut by the picture edge | camera steps back (`back` in film.ts) | `fit.mts`, EDGE |
| Things through a body, arm or face; hand through a door or box | props are held and opened away from the hand | PROP, HIT, ARM + eye |
| Faces drawn over a rail, window or well | give the person `deep` | FACE |
| Slippers sink into the floor | soles on the floor | SINK |
| Flicker | two surfaces never lie in one plane | GLITCH must be 0 |
| One of the look keywords silently off | each one reports itself | LOOK |
| Head outside the hat, beard over the whole face | hat fits the head, beard only on the jaw | **eye**, close-up of every new head |
| Sitting through the bed, sitting inside the box | hips on the seat, cloth over the thighs | **eye**, every sitting shot |
| Floating lamp or prop | held, hung or standing | **eye** |
| Puddle or road ends in a hard stripe | look at the widest shot, down to the bottom edge | **eye** |
| The umbrella changed hands between father and son across hard cuts (TE05, 2026-12-26) | a hand-over is one unbroken take: both hands on the prop for a moment, then one lets go; it stays in the same hand until then | `hands.mts` (0 notes) |
| Newspaper, umbrella, tray not really held | the hand closes round it | **eye** |
| The plate of the hero not held, the demon's hand inside the table (TE07, 2026-12-26) | a held thing has its grip AT the hand; hands of a sitter lie ON the table top or stay above it | `touch.mts` + eye |
| The story stays in one room, cuts feel unconnected (TE07) | begin outside, walk in with the camera, at most 3 hard cuts | storyboard map, `rules.mts` |

**eye** = no program sees this. Open the picture at full size.

## Posting
Channel youtube.com/@kiraakbommalu, connected in Zernio (account id `6b2ecdf930cd1a98ba495ad9`, the only YouTube account there).
1. **Slot:** 19:00 India time (14:30 in Germany, 15:30 in summer time). There is no data of our own yet: 7 PM comes from Buffer's study of 1.8 million videos, and the two rival channels post at 17:00 and 19:00. Look again after ten films.
2. **Title:** Telugu, the strange rule or the feeling, one emoji. No insult.
3. **Description:** one Telugu line, an empty line, 10 to 15 hashtags that fit the film, an empty line, then "Credits" at the very end: music, sounds, licence, voices (Vivek, 2026-12-26 afternoon). YouTube ignores all hashtags above 60 and may act on unrelated ones.
   Base set: #shorts #telugu #telugushorts #telugustories #telugucomedy #teluguanimation #emotionalstory #trendingshorts #viralshorts #ytshorts #kiraakbommalu, plus three or four for the story (#sankranti #newyear2027 #villagelife).
4. **Credits:** always at the end of the description, text in PUBLISH.md. CC0 sounds are still the first choice for new films.
5. **Upload:** bring the finished mp4 from the laptop to the cloud with `device_stage_files` (exact path, never a pattern: two versions of a film can sit in `final`), `create_media_upload`, PUT the file from the cloud (the laptop's proxy refuses it), `complete_media_upload`, compare the size.
6. **Schedule:** `create_post` with title, visibility public, madeForKids false, categoryId "1", defaultLanguage "te", timezone Asia/Kolkata. Change a scheduled post with `updatePost`. Write the post id into PUBLISH.md.
   **First comment:** the question from PUBLISH.md goes into `platformOptions.firstComment`; Zernio posts it when the film goes live. `updatePost` with `platforms` replaces all options, so send title, visibility, madeForKids, categoryId and defaultLanguage again.
7. **After it is live:** open the link; Vivek pins the first comment (YouTube offers no pinning to other programs); note the views after 48 hours.

## Learned while making TE05
- Look at a still of every keyword switched on. Rain, tree leaves and the pot were in the code but invisible until the picture was opened.
- Take a material by what it is, never by its place in a list (the road picture ended up on the village ground).
- The prop that carries the story must tell it in one still: the umbrella first covered father and son, which said the opposite of the words.
- Look at every keyword on and off at full size before calling it done: bounce light, wet stone and cloth glow did almost nothing until they were compared.
- An empty transparent picture on the ground (muggu) needs `alphaTest`, or its square shows as a hard line.
- Four drawing browsers at once is the limit in the cloud (15 GB); more and one gets killed.
- Record one voice line at a time; if ElevenLabs is busy, wait, never press again.
- Fire, smoke and water are drawn behind the people, so nobody stands behind the fire except a memory in the smoke.
- People need a shadow in every place. Until 25 December the shadow box stayed near the middle of the world, so far places (Bhogi ground, river, ghat) had none; `kit/light.ts` now moves it with the camera. Compare one still with `OFF=shadow` in every new place.
- The talking mouth replaces the mood: a frightened shout with teeth looked like laughing. `alarm` and `scold` now talk with a round open mouth (`tittu/pose.ts`). Look at a still in the middle of every shouted word.
- A camera that flies into the smoke waits until the speaker has finished.
- Light from behind makes sarees, leaves and umbrellas glow, but the faces keep their own light from the front (`character.key.dir` in `places.ts`), or they turn violet.

## Learned while making TE06 and TE07 (2026-12-26)
- **Voices without ElevenLabs:** vidIQ `vidiq_voiceover_generate` with `dialogue` records a whole film at once with native Telugu voices (6 to 7 credits, quote first). `voice/align.py` finds the word times from the pauses; correct sighs and laughs by hand. The right to use these voices in monetised videos is not confirmed.
- **A bus that really drives:** `bus: (t) => x` in film.ts moves the bus, and every shot named in `along` has its camera measured from the bus and travels with it. Riders get `pos` from the same function and `ride: true`. `pops.mts` measures riders from the bus.
- **A person comes back in the last shot (the loop):** write a second part for it. One part with shots 1 and 15 stays on stage for everything in between.
- **Black dots in the picture** (one frame, TE06): one broken pixel was spread by the bounce light. `okc` in `keys.ts` now cleans it. Look at stills in the middle of fast camera moves too, not only when the camera rests.
- **Behind a windscreen:** wipers are parked low, the glass does not write depth, the middle post stands between two faces, never on one.
- **CC0 sounds:** the Freesound search page works from the cloud; read the licence on each sound's own page.
