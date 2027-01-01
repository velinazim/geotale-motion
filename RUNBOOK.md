# GeoTale Motion — production runbook (one Short per run, 3 runs a week)

Channel: **GeoTale Motion** — animated geography Shorts (English, 1080×1920, 33–42 s since 17 Dec 2026), style of @GeoGlobeTales and
@2MTabs: real satellite map (Sentinel-2), neon-glowing borders and labels, old-paper history maps, chibi characters,
word-by-word captions. Owner: talks Turkish; every message to him is in Turkish. Goal: grow the channel fast with the
most gripping topics. Never publish without the owner's "yayınla".

## 0. Before anything
- `git pull`; read `topics.md` (queue + done list) and `docs/HOOKS.md` (hook rules — follow them strictly).
- If `previews/` holds an episode whose `status.json` is `rendered` but `uploads.json` has no entry for it and the
  owner has not been told yet (no `notified: true`), finish step 6 for it first instead of making a new one.

## 1. Pick the topic
- **Friday (from 8 Jan 2027): teaser of this week's long video, not the chain.** Take the newest long video in `topics_long.md` that is ticked or
  rendered this week (research and script in `episodes/<slug>/`). Pick its ONE most gripping story and tell it as a normal Short (all rules below),
  slug `<long-slug>-teaser`, playlist "Full Stories". It must pay off its own hook; the last on-screen label says "FULL STORY ON THE CHANNEL".
  If the long video is already in uploads.json, put `Full story: <link>` as the first description line. Tell the owner which long video to set as
  "İlgili video", and that it can be chosen only after the long video is public (Saturday 21:00). No long video this week → take the chain's next line.
- **Monday and Wednesday: the chain**, as follows.
- Take the first unchecked line in `topics.md` (the fixed 30-video chain, in order). Do NOT reorder, skip or add
  topics on your own; the owner approved this chain. Only the owner can swap a topic in (e.g. from Reserve).
  If research shows the hook's fact is wrong, keep the topic and fix the hook.
- Topic test (all must be yes): a 5-word question a viewer instantly wants answered; the answer is visible on a map;
  at least one "wait, what?" fact; can be told in ≤150 words.

## 2. Research (accuracy is non-negotiable)
- WebSearch at least 3 independent sources (Britannica, Wikipedia, gov/academic). Every number and date in the script
  must be confirmed by two of them. Write `episodes/<slug>/research.md`: facts + source URLs.

## 3. Script — `episodes/<slug>/script.json`
- 85–105 words (~33–42 s), at most 11 sentences, none over 16 words: `[{"scene": "<scene id>", "text": "..."}]`.
  (Owner's retention push, 17 Dec 2026 — see docs/HOOKS.md "Retention push". Longer scripts are not allowed.)
- Numbers spelled out as words (Kokoro reads digits badly); add `caption_replace` rules in episode.json so captions
  show digits ("4,300 km", "1881").
- Sentence 1 = the hook (docs/HOOKS.md). Last sentence pays off the hook and loops back to the first line.
- Hook (owner, 29 Dec 2026): follow docs/HOOKS.md "Curiosity first". Write 5 different hooks into
  `episodes/<slug>/hooks.json`, pick the one that hides the reason and makes a viewer ask "wait, how?".
- Curiosity through the whole video (owner, 31 Dec 2026): follow docs/HOOKS.md "Curiosity all the way through" and write
  the `"loops"` plan into hooks.json.
- If the topic line says "SCRIPT READY", use the script/hooks/research already in that episode folder; only fix facts or timing.
- Run `python3 tools/hookscore.py episodes/<slug>/script.json`; rewrite until it says OK (≥ 8, no FAIL).
- Run `python3 tools/retention.py episodes/<slug>/script.json` (after episode.json exists); it must say
  `retention check: OK` (length, loop back to the hook, playlist set).
- Run `python3 tools/voicecheck.py episodes/<slug>/script.json`; it must say `voice check: OK`. Owner's rule: the
  narration must never sound like AI. No heteronyms (live, read, lead, wind, close, tear...: a viewer mocked the
  Kaliningrad Short because the voice said "people LIVE (layv) here"), no digits/symbols/all-caps. Follow
  docs/HOOKS.md "Voice: sound human".

## 4. Episode files
- `episode.json` — copy `episodes/chile-so-thin/episode.json` and adapt: `proj` (lon0/lat0 = centre of the story),
  `countries`, optional `admin1`, `clip_box`, `mosaics` (wide → close; see pipeline/sat.py for picking z and R),
  `caption_replace`, `sfx` times (fill after timing is known; always an impact hit at t = 0 for the hook badge),
  `"playlist"` = the `[Series: …]` name of the topic line in topics.md.
  `thumb_t` = the second used as the YouTube cover (owner's rule: from the cover alone a viewer must see what the
  video is about — map + place name + the key number/label on screen, nothing half-faded; usually the end of the hook).
- `geo_extra.py` (optional) — derived shapes (historic borders by clipping, lines, points).
- `Scene.tsx` — the animation. Read `docs/SCENE_GUIDE.md`. Start from `episodes/chile-so-thin/Scene.tsx`
  (camera KEYS, satellite ↔ paper crossfade, neon region, labels, stamps, characters, captions). Frame 0 must
  already move and show the hook visual + caption (no fade from black, no title card). Follow SCENE_GUIDE
  "Cold open" (punch-in + hook badge at t = 0) and "Loop" (last camera key = first key, no fade out).
- `upload.md` — `Title:` (≤60 chars, curiosity + place name, 1–2 emoji at most, see HOOKS.md), `Description:`
  (2–3 sentences + 3 hashtags + the imagery credit line below), `Tags:` (8–15). Credit line, always last:
  `Satellite imagery: EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016 & 2017), CC BY 4.0. Borders: Natural Earth.`

## 5. Check locally, then render in the cloud
- This workspace cannot reach the satellite tile server; the cloud render can. Locally run
  `python3 pipeline/voice.py <slug>` (gives timing.json → set sfx times and camera KEYS to the sentence times) and
  `python3 pipeline/geo.py <slug>`; then `SAT_LOCAL_DIR=<dir with placeholder s2_*.jpg + s2.json + bg.json>` is
  optional for stills. At minimum render 4 stills of the paper/overlay scenes with
  `python3 pipeline/build.py <slug> --stage prep --stills ...` when a placeholder dir exists, and LOOK at them.
- Commit episode files, then write `requests/render/<slug>.json` = `{"slug": "<slug>"}`, commit, push. The Action
  "Render episode" (~7 min) renders, fixes half-drawn frames, transcribes the audio, saves
  `previews/<slug>/{<slug>-sheet.jpg,<slug>-qa.json,status.json}` on main and queues the video on branch `pending-videos`.
  It is NOT uploaded to YouTube until the owner says "yayınla" (step 7).
- Wait: every 60 s `git pull -q`; done when `previews/<slug>/status.json` exists (max 40 min). Check the run with `gh api repos/velinazim/geotale-motion/actions/runs --jq '.workflow_runs[0] | [.id,.status,.conclusion]'`;
  if it failed, read the log: `gh api repos/velinazim/geotale-motion/actions/runs/<id>/jobs --jq '.jobs[0].id'` then
  `gh api repos/velinazim/geotale-motion/actions/jobs/<job id>/logs | tail -60`, fix, and push the request again with a new `"retry"` number.

## 6. Review and tell the owner
- Check the length in qa.json / the file: 33–42 s. Over 44 s → trim the script and render again.
- Look at frame 0 and the last frame side by side: same framing (loop), hook badge visible on frame 0.
- Look at `previews/<slug>/<slug>-sheet.jpg` (every frame of it) and `<slug>-qa.json`. Also look at the cover
  `previews/<slug>/<slug>-thumb.jpg`; if it doesn't show the topic, change `thumb_t`, then (no re-render)
  `python3 tools/pending.py get <slug> work/v --full && python3 tools/thumb.py <slug> work/v/<slug>.mp4 work/v/thumb.jpg &&
  python3 tools/pending.py setthumb <slug> work/v/thumb.jpg`. After upload, uploads.json `"thumbnail"` says if YouTube took it. If anything is wrong (overlap, cut label,
  wrong map, transcript mismatch beyond Whisper mishearing names/numbers), fix Scene.tsx/script and render again
  (max 2 extra rounds).
- Get the video: `python3 tools/pending.py get <slug> /mnt/user-data/outputs/geotale --full` and send it with
  SendUserFile, plus `SendUserMessage` in Turkish: title, 1-line hook, length, and ONE line "Kontrol: ..." saying what
  was found and fixed (owner's rule). Ask: "Yayınlamamı istersen 'yayınla' yaz." (Nothing is on YouTube yet at
  this point; after "yayınla" it is uploaded and goes public 1 hour later.)
- Set `"notified": true` in previews/<slug>/status.json, tick the topic in topics.md (`[x]`, slug), commit, push.
- Reminder (owner's rule): right after telling him, call `mcp__claude-code-remote__send_later` with
  `delay_minutes: 60`, name "GeoTale yayınla hatırlatma <slug>", message: "Check if the owner approved <slug>: if
  `python3 tools/pending.py list` still shows it without \"approved\": true and uploads.json has no entry for it, send
  a PushNotification in Turkish: '<title> videosu 1 saattir onay bekliyor. İzleyip beğendiysen yayınla yaz.' Otherwise
  do nothing." (If that tool is missing, use ToolSearch "send_later"; if it still isn't there, say in the message
  that the 1-hour reminder could not be set.) When the reminder fires: do exactly that check, no new video.

## 7. "yayınla" (only when the owner says it) — upload then, scheduled 1 hour later
Owner's standing rule: videos go to YouTube ONLY after "yayınla". At upload they are sent PRIVATE with publishAt =
upload time + 1 hour, so YouTube makes them public on its own an hour later. Never make a video public instantly.
- Video still pending (`python3 tools/pending.py list`): run `python3 tools/pending.py approve <slug>` (add a UTC ISO
  time as 3rd argument only if the owner names a time). That push starts the "Upload" Action, which uploads only
  approved items. Wait until uploads.json has it with `"visibility": "scheduled"` (git pull every 60 s, max 30 min;
  if no run started, `gh api -X POST repos/velinazim/geotale-motion/actions/workflows/upload.yml/dispatches -f ref=main`).
- Video already on YouTube as private (older uploads, e.g. chile-so-thin): write `requests/publish/<YYYYMMDD-HHMM>.json`
  = `{"video_ids": ["<id>"], "requested": "<owner's words>", "at": "<now + 1 h, UTC ISO>"}` and push.
- Tell the owner the link and the publish time in Turkey time (UTC+3): "YouTube'a gizli yüklendi, HH:MM'de otomatik
  herkese açık olacak." Never say published before the time has passed.
- If the YouTube API is not set up yet (no `config/api_enabled`): tell him the video file is ready to upload by hand,
  with the title/description/tags from upload.md to paste.

## Messages
Short, Turkish, no jargon. Never claim something is uploaded/published before uploads.json or requests/done shows it.
