# GeoTale Motion — production runbook (one Short per run, 3 runs a week)

Channel: **GeoTale Motion** — animated geography Shorts (English, 1080×1920, 45–60 s), style of @GeoGlobeTales and
@2MTabs: real satellite map (Sentinel-2), neon-glowing borders and labels, old-paper history maps, chibi characters,
word-by-word captions. Owner: talks Turkish; every message to him is in Turkish. Goal: grow the channel fast with the
most gripping topics. Never publish without the owner's "yayınla".

## 0. Before anything
- `git pull`; read `topics.md` (queue + done list) and `docs/HOOKS.md` (hook rules — follow them strictly).
- If `previews/` holds an episode whose `status.json` is `rendered` but `uploads.json` has no entry for it and the
  owner has not been told yet (no `notified: true`), finish step 6 for it first instead of making a new one.

## 1. Pick the topic
- Take the first unchecked line in `topics.md` (the fixed 30-video chain, in order). Do NOT reorder, skip or add
  topics on your own; the owner approved this chain. Only the owner can swap a topic in (e.g. from Reserve).
  If research shows the hook's fact is wrong, keep the topic and fix the hook.
- Topic test (all must be yes): a 5-word question a viewer instantly wants answered; the answer is visible on a map;
  at least one "wait, what?" fact; can be told in ≤150 words.

## 2. Research (accuracy is non-negotiable)
- WebSearch at least 3 independent sources (Britannica, Wikipedia, gov/academic). Every number and date in the script
  must be confirmed by two of them. Write `episodes/<slug>/research.md`: facts + source URLs.

## 3. Script — `episodes/<slug>/script.json`
- 120–150 words (~45–58 s at speed 1.08), 10–15 sentences: `[{"scene": "<scene id>", "text": "..."}]`.
- Numbers spelled out as words (Kokoro reads digits badly); add `caption_replace` rules in episode.json so captions
  show digits ("4,300 km", "1881").
- Sentence 1 = the hook (docs/HOOKS.md). Last sentence pays off the hook and loops back to the first line.
- Run `python3 tools/hookscore.py episodes/<slug>/script.json`; rewrite the hook until it scores ≥ 8.
- Run `python3 tools/voicecheck.py episodes/<slug>/script.json`; it must say `voice check: OK`. Owner's rule: the
  narration must never sound like AI. No heteronyms (live, read, lead, wind, close, tear...: a viewer mocked the
  Kaliningrad Short because the voice said "people LIVE (layv) here"), no digits/symbols/all-caps. Follow
  docs/HOOKS.md "Voice: sound human".

## 4. Episode files
- `episode.json` — copy `episodes/chile-so-thin/episode.json` and adapt: `proj` (lon0/lat0 = centre of the story),
  `countries`, optional `admin1`, `clip_box`, `mosaics` (wide → close; see pipeline/sat.py for picking z and R),
  `caption_replace`, `sfx` times (fill after timing is known).
- `geo_extra.py` (optional) — derived shapes (historic borders by clipping, lines, points).
- `Scene.tsx` — the animation. Read `docs/SCENE_GUIDE.md`. Start from `episodes/chile-so-thin/Scene.tsx`
  (camera KEYS, satellite ↔ paper crossfade, neon region, labels, stamps, characters, captions). Frame 0 must
  already move and show the hook visual + caption (no fade from black, no title card).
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
  `previews/<slug>/{<slug>-sheet.jpg,<slug>-qa.json,status.json}` on main and queues the video on branch `pending-videos`
  (the "Upload" Action then uploads it to YouTube as PRIVATE if the API is set up).
- Wait: every 60 s `git pull -q`; done when `previews/<slug>/status.json` exists (max 40 min). Check the run with `gh api repos/velinazim/geotale-motion/actions/runs --jq '.workflow_runs[0] | [.id,.status,.conclusion]'`;
  if it failed, read the log: `gh api repos/velinazim/geotale-motion/actions/runs/<id>/jobs --jq '.jobs[0].id'` then
  `gh api repos/velinazim/geotale-motion/actions/jobs/<job id>/logs | tail -60`, fix, and push the request again with a new `"retry"` number.

## 6. Review and tell the owner
- Look at `previews/<slug>/<slug>-sheet.jpg` (every frame of it) and `<slug>-qa.json`. If anything is wrong (overlap, cut label,
  wrong map, transcript mismatch beyond Whisper mishearing names/numbers), fix Scene.tsx/script and render again
  (max 2 extra rounds).
- Get the video: `python3 tools/pending.py get <slug> /mnt/user-data/outputs/geotale --full` and send it with
  SendUserFile, plus `SendUserMessage` in Turkish: title, 1-line hook, length, and ONE line "Kontrol: ..." saying what
  was found and fixed (owner's rule). Ask: "Yayınlayayım mı? 'yayınla' demen yeterli." If uploads.json already has
  the private YouTube link, include it.
- Set `"notified": true` in previews/<slug>/status.json, tick the topic in topics.md (`[x]`, slug), commit, push.

## 7. "yayınla" (only when the owner says it) — ALWAYS scheduled, never instantly public
Owner's standing rule: "yayınla" = upload as PRIVATE, then SCHEDULE it to go public 1 hour after it is on YouTube.
- Not in uploads.json yet (still on branch `pending-videos`): start the upload yourself
  (`gh api -X POST repos/velinazim/geotale-motion/actions/workflows/upload.yml/dispatches -f ref=main`; bot pushes
  don't trigger it, otherwise it only runs every 6 h), wait until uploads.json has the video as `private` (git pull
  every 60 s, max 30 min).
- Publish time `at` = the video's `uploaded_at` + 1 hour (UTC, `YYYY-MM-DDTHH:MM:SSZ`). If that is less than 10
  minutes from now (video was uploaded earlier), use now + 1 hour instead. If the owner names a time himself, use his.
- Write `requests/publish/<YYYYMMDD-HHMM>.json` = `{"video_ids": ["<id>"], "requested": "<owner's words>", "at": "<UTC>"}`,
  push. The "Publish requested videos" Action sets publishAt (video stays private until then); result in `requests/done/`
  and uploads.json shows `"visibility": "scheduled"`, `"scheduled_for"`. Tell the owner the link and the time in
  Turkey time (UTC+3): "Gizli yüklendi, HH:MM'de (TR) otomatik yayınlanacak."
- If the YouTube API is not set up yet (no `config/api_enabled`): tell him the video file is ready to upload by hand,
  with the title/description/tags from upload.md to paste.

## Messages
Short, Turkish, no jargon. Never claim something is uploaded/published before uploads.json or requests/done shows it.
