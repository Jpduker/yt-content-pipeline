# Publish a week to YouTube with Zernio (Between the Ifs)
> Telugu channel (Kiraak Bommalu): use channels/telugu-ee-oorilo/PIPELINE.md, part "Posting", instead of this page.

Goal: every rendered video goes out on time, public, with the right title, description, tags and ITS OWN thumbnail.
Proven end to end on 24 Nov 2026 (35 videos, 24–30 Nov). Helper: `pipeline/zernio_week.py`. Slash command: `/publish-week`.

## The one rule: NN
Every video of the week has a two-digit number **NN = its row in `render/publish-<date>.json`** (01..35).
The upload copy of the video, its thumbnail PNG/JPG and every check use that NN
(`03-what-if-you-gained-…-1080p.mp4` ↔ `03-wi20-power-a-day.jpg`). A video and a thumbnail are only ever
paired when their NN is equal. `zernio_week.py verify` checks this on Zernio's own data.

## What can and cannot reach what (do not rediscover this)
- Neither the cloud shell nor the laptop shell can reach zernio.com, its R2 storage, or the Gemini API (allowlists).
- Vivek's Chrome can reach all three (Claude in Chrome). Zernio connector (mcp__zernio__*) works from Claude.
- Videos (20–90 MB) can only reach Zernio through its browser upload page, dragged by Vivek (Chrome file_upload caps a call at 32 files / 3.8 MB).
- Thumbnails (JPG ≈300 KB) Claude uploads itself: stage the JPGs (device_stage_files) → open the upload link in Chrome → file_upload ≤12 per link.
- An upload link is good for ONE upload and about 1 hour. Uploads sit in temp storage for 7 days; creating a post copies the file to permanent storage.
- Gemini API key (AI Studio, free tier) has NO image quota (429 on every image model). Thumbnails are made by Vivek in the Gemini / ChatGPT app from our prompt.
- YouTube account: Zernio account id `6b044fec35c58c8899477126` ("betweentheifs"), phone-verified (youtube.com/verify).
- **Zernio's publish-time `thumbnail` is NOT reliably applied** (24 Nov: missing on 2 of 4). `posts_update_post_metadata` with `thumbnail_url` after Zernio has uploaded the video works every time. Hence step 8.

## Steps
1. **Renders done + gated.** `render/render-week-<date>.bat` on the laptop; read `render-week.log`. Only GATE-OK finals in `final/` go out.
   If a long-form fails ONLY "outro detail area … roi ssim 0.97x", it is the Windows emoji font (👍 / ✓) in the ident outro, not a broken
   video. Show Vivek, he decides. Watch for a `final` FILE instead of a `final/` folder (A6 test bug, 23 Nov): rename it, then move
   `project/build/final_candidate.mp4` into `final/`.
2. **Dates.** Slots 09:00 / 13:00 / 17:00 / 18:30 / 20:30 Europe/Berlin (original A, original B, long-form, cut-1, cut-2).
   To post earlier or later than the plan, use `--shift-days N` everywhere (24 Nov week used -5).
3. **Thumbnail prompt.** Claude writes `briefs.json` (`{"NN": {"text": "2-4 WORD HEADLINE", "scene": "one moment"}}`) from each
   spec/script, then `python3 pipeline/zernio_week.py prompt render/publish-<date>.json briefs.json` → `render/thumbs-<date>/GEMINI-PROMPT.md`.
   Send it to Vivek. Headline ≠ title, max 4 words; Shorts 1080×1920 text in the top third; long-forms 1280×720. He returns a zip
   of `NN-<slug>.png` and unzips it under `channels/stickman/what-if/`.
4. **Check the thumbnails.** `python3 pipeline/zernio_week.py thumbs render/publish-<date>.json <thumb folder>` → must print THUMBS-OK
   (every NN present, exact name, exact size). Then OPEN `_upload/qa-*.jpg` and compare every headline and scene with its title.
   Wrong text / wrong story / wrong hero = send that one back, never "close enough".
5. **Videos to Zernio.** `python3 pipeline/zernio_week.py collect render/publish-<date>.json [--shift-days N]` → Vivek double-clicks
   `render/collect-upload-<date>.bat` (Windows copy is fast; the laptop shell copy is not) → `mcp__zernio__media_generate_upload_link`
   → Vivek drags the folder's .mp4s onto it → `media_check_upload_status`.
6. **Thumbnails to Zernio.** Stage `_upload/NN-*.jpg`, upload via Chrome in batches of ≤12 (one new link per batch), read each batch with
   `media_check_upload_status`.
7. **Create posts.** Put every "file name → URL" pair from steps 5–6 in `uploads.json`, run
   `python3 pipeline/zernio_week.py posts render/publish-<date>.json uploads.json [--shift-days N]` → `render/posts-<date>.json`.
   For each entry call `mcp__zernio__call_tool` with its `name` and `arguments` (posts_create_post; visibility public, madeForKids
   false, categoryId 1, external_id `bti-<code>`). Then list scheduled posts (fields externalId,mediaItems,scheduledFor), save the
   JSON and run `zernio_week.py verify <file>` → must print ALL n PAIRS MATCH.
8. **Thumbnail guard (scheduled tasks).** Two scheduled tasks re-apply each post's own thumbnail right after Zernio uploads it
   (about 14 min before the slot), with the NN check built in:
   - "BTI thumbnails - :00 slots (09/13/17)" `CRON_TZ=Europe/Berlin 52 8,12,16 * * *` (trig_01XSEVArSHwT8efnMUg7WL2w)
   - "BTI thumbnails - :30 slots (18:30/20:30)" `CRON_TZ=Europe/Berlin 22 18,20 * * *` (trig_016mCCbq6GEdpk7AjcZ7wq76)
   Prompt: `workflows/zernio-thumbnail-guard-prompt.md`. Each week: update the end date in both prompts (update_trigger), or leave
   them running when the slots stay the same (they only touch `bti-` posts due around the run).
9. **First slot check.** After the first video of the week goes live, open it in YouTube Studio (Chrome) and confirm the thumbnail.
   Late fix for any video: `posts_update_post_metadata {post_id, platform: "youtube", thumbnail_url: <its own mediaItems[0].thumbnail>}`.
10. **Record.** Write `render/thumbs-<date>/ATTACHED.md` (what went out, anything accepted with a known defect) and commit (no .mp4 / PNG zips).

## Things that went wrong once (never again)
- A publish-time thumbnail looked attached in Zernio but YouTube showed a frame → step 8 exists.
- Asking Vivek to ping after every slot → the guard tasks exist; he should never have to watch for thumbnails.
- Thumbnails made from extracted frames were rejected by Vivek: thumbnails are designed images from the prompt, not frames.
