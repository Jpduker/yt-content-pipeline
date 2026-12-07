# Between the Ifs: YouTube + Instagram, week of 8-14 Dec 2026 (SCHEDULED 7 Dec 21:35 Berlin)

Shifted one day (Mon 7 Dec 17:00 slot had passed). One Zernio post per Short: YouTube (@betweentheifs, public, category 1, not for kids) + Instagram Reel (@between.the.ifs, shareToFeed, cover at 1.5 s).
Videos uploaded from the cloud via presigned URL (works now; the 24 Nov note said zernio was unreachable). No custom thumbnails this week (YouTube picks a frame).

Re-timed 7 Dec 22:00 (rotation test, see POSTING-TIMES.md). YouTube and Instagram have their own times. Thumbnails (Gemini, bti-thumbs-2026-12-08.zip) attached as YouTube thumbnail + Instagram cover.

| Day | external_id | Zernio post | YouTube (Berlin) | Instagram (Berlin) | Title |
|---|---|---|---|---|---|
| Tue 8 Dec | bti-d07 | 6b17182c1d2d7706c298c7ac | 21:00 | 17:00 | What If You Got 10 Seconds of Frozen Time a Day? |
| Wed 9 Dec | bti-d08 | 6b171843bda7a998566c61c7 | 13:00 | 21:00 | What If You Could Make Anyone Laugh, But Only Once? |
| Thu 10 Dec | bti-d09 | 6b171849967809ec85105136 | 17:00 | 13:00 | What If Every Night Nurse Got One Wish at 3 AM? |
| Fri 11 Dec | bti-d10 | 6b171862025a557b28e8f322 | 21:00 | 17:00 | The Old Lady Who Fed the Pigeons for 40 Years |
| Sat 12 Dec | bti-d11 | 6b171866967809ec851051ea | 13:00 | 21:00 | The Barista Who Writes a Note on Every Cup |
| Sun 13 Dec | bti-d12 | 6b17186b967809ec85105207 | 17:00 | 13:00 | Every Night He Flashed His Torch Three Times |
| Mon 14 Dec | bti-d13 | 6b1718703b55be9857a5515f | 21:00 | 17:00 | Nana's Rule: Every Phone Goes in the Basket |

Lesson: Zernio per-platform scheduledFor without "Z" was ignored on 2 of 7 updates; send per-platform times as UTC with Z and re-read the response.

Known: d11 ~27-29 s Mira mostly hidden behind the counter (accepted). Music = YouTube Audio Library; licence for use off YouTube not confirmed: watch the first Reel for a mute.

## Instagram captions (ig-caption lint READY on all 7; funnel = YouTube link in bio)

### d07
```
A new what if story on YouTube every day: Between the Ifs. Link in bio.

You wake up with ten seconds of frozen time. Every single morning. Use them, or they're gone at midnight.

Most people would've blown theirs on coffee. You kept yours for the one moment that mattered.

Would you have used yours sooner?

#whatif #superpower #animation #shortstory #betweentheifs

```

### d08
```
A new what if story on YouTube every day: Between the Ifs. Link in bio.

Leo's got the worst superpower in his class. He can make anyone laugh. Once. Ever.

Everyone said it was useless. He didn't waste it. He saved his one laugh for his dad.

Who would you save yours for?

#whatif #superpower #dad #animation #betweentheifs

```

### d09
```
A new what if story on YouTube every day: Between the Ifs. Link in bio.

Every night nurse gets one wish. It comes true at exactly 3 AM, no matter what.

Ada never wished for herself, not once. Then one night, someone used their wish on her.

Who'd you give your wish to?

#whatif #nurse #nightshift #animation #betweentheifs

```

### d10
```
A new what if story on YouTube every day: Between the Ifs. Link in bio.

Every day at noon, Nana Rose was feeding pigeons in Elm Park. Forty years. Rain, snow, didn't matter.

Then one winter she got ill and couldn't come. So the pigeons went to find her.

A grandma story about who waits for you.

#grandma #pigeons #kindness #animation #betweentheifs

```

### d11
```
A new what if story on YouTube every day: Between the Ifs. Link in bio.

Mira the barista writes one sentence on every cup she serves. A coffee cup note, never the same one twice.

Most people don't even read it. One man did, and it sent him home to his daughter.

What would your cup say?

#barista #coffeecup #kindness #animation #betweentheifs

```

### d12
```
A new what if story on YouTube every day: Between the Ifs. Link in bio.

Every night at nine, Theo flashed his torch three times at the building across the street. Their torch signal: three flashes means I'm okay.

One night, nothing came back.

Who checks on you?

#neighbours #kindness #shortstory #animation #betweentheifs
```

### d13
```
A new what if story on YouTube every day: Between the Ifs. Link in bio.

Nana's rule: at Sunday dinner, every phone goes in the basket. No exceptions. Not even Dad's.

Even when Sunday dinner had to happen in hospital.

What are your family rules?

#grandma #familyrules #sundaydinner #animation #betweentheifs
```

## Split into separate posts (7 Dec, 22:20 Berlin)
Zernio's dashboard shows one time per post, so a combined YT+IG post can't show two times. Each Short is now two posts.
Instagram rejects the same video file twice within 24 h (409 duplicate_content), so each IG post uses its own upload (`ig-dNN-*.mp4`, same bytes).

| Short | YouTube post (Berlin) | external_id | Instagram post (Berlin) | external_id |
|---|---|---|---|---|
| d07 | 6b17182c1d2d7706c298c7ac, Tue 8 Dec 21:00 | bti-d07-yt | 6b172245cde74403149cadb5, Tue 8 Dec 17:00 | bti-d07-ig |
| d08 | 6b171843bda7a998566c61c7, Wed 9 Dec 13:00 | bti-d08-yt | 6b1722f3bf4c1ac3e7a15093, Wed 9 Dec 21:00 | bti-d08-ig |
| d09 | 6b171849967809ec85105136, Thu 10 Dec 17:00 | bti-d09-yt | 6b1722f8e0082889b45b186c, Thu 10 Dec 13:00 | bti-d09-ig |
| d10 | 6b171862025a557b28e8f322, Fri 11 Dec 21:00 | bti-d10-yt | 6b1722fbbf4c1ac3e7a15106, Fri 11 Dec 17:00 | bti-d10-ig |
| d11 | 6b171866967809ec851051ea, Sat 12 Dec 13:00 | bti-d11-yt | 6b172302bf4c1ac3e7a1514b, Sat 12 Dec 21:00 | bti-d11-ig |
| d12 | 6b17186b967809ec85105207, Sun 13 Dec 17:00 | bti-d12-yt | 6b172307e0082889b45b18ab, Sun 13 Dec 13:00 | bti-d12-ig |
| d13 | 6b1718703b55be9857a5515f, Mon 14 Dec 21:00 | bti-d13-yt | 6b17230ae0082889b45b18d6, Mon 14 Dec 17:00 | bti-d13-ig |

Verified with posts_list: 14 scheduled. The YouTube thumbnail guard task (12:52 / 16:52 / 20:52 Berlin) matches bti-dNN-yt.
Lesson: for a different time per platform, create separate posts. Upload the IG copy under its own file name.
YouTube video location: the Zernio API has no field for it, so set it in YouTube Studio.
