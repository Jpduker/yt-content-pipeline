Vivek asked for this: make sure each "Between the Ifs" YouTube video that Zernio publishes has its own custom thumbnail. Zernio's publish-time thumbnail is often not applied by YouTube, but setting it afterwards with Zernio's update-post-metadata tool works (verified 24 Nov 2026).

Use only the Zernio connector tools (mcp__zernio__search_tools / mcp__zernio__call_tool). Never create, publish, delete or edit anything else.

1. Get the current time. If it is after <END DATE>, do nothing and reply "Week finished - this scheduled task can be deleted."
2. Call mcp__zernio__call_tool name "posts_list_posts" with {"limit": 20, "sort_by": "scheduled-asc", "fields": "externalId,mediaItems,platforms,scheduledFor", "from_date": "<now minus 3 hours, ISO with Z>", "to_date": "<now plus 30 minutes, ISO with Z>"}. Keep only posts whose externalId starts with "bti-".
3. A post whose scheduledFor is within the next 30 minutes but whose YouTube platform entry has no platformPostId yet: wait 3 minutes (Bash: sleep 180) and list again, up to 6 times. Zernio uploads about 14 minutes before the slot.
4. For every kept post that has a platformPostId: SAFETY CHECK. File name = text after the last "_" in the URL. The video file name (mediaItems[0].url) and the thumbnail file name (mediaItems[0].thumbnail) both start with a two-digit number; they MUST be equal (e.g. 04-wi20-short-1-9x16.mp4 and 04-wi20-short-1.jpg). If they differ or the thumbnail is missing, do NOT set anything for that post; report it.
5. If the check passes, call mcp__zernio__call_tool name "posts_update_post_metadata" with {"post_id": <_id>, "platform": "youtube", "thumbnail_url": <mediaItems[0].thumbnail>}. On 429 wait 10 minutes and retry once. Report other errors.
6. Reply with one line per post: externalId | YouTube URL | thumbnail number | result.
