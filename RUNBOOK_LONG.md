# Long videos: production runbook (one per run, Thursday)
16:9, 1920x1080, 7-10 min, English. Owner talks Turkish. Nothing goes to YouTube before he says "yayınla".
Model episode: `episodes/no-rivers/`. Copy its structure and code helpers, never its story, wording or scene order.

0. `git pull`. If a long video is already finished (previews/<slug>/status.json without "stills") but neither in uploads.json nor
   `"notified": true`, finish step 6 for it instead of making a new one. Topic = first unchecked line of `topics_long.md`; none left → say so and stop.
   Setup: `pip install --break-system-packages -r requirements.txt`, `cd engine && npm ci`.
1. **Research.** At least 2 sources per number, one list source plus one independent check per country. Lists disagree: write the definition in
   `research.md`, say it in one spoken sentence, and repeat it in the description. Drop what you can't confirm.
2. **Script** in `mk_script.py` (id|scene|sentence), 1,100-1,350 words. Sentence 1 = the strange result, reason withheld; within 30 s tease three
   later stories and one ending. Group the countries in 3-5 chapters by REASON, not alphabet; big stories 20-40 s, small ones 8-12 s. Answer one
   question, open the next (docs/HOOKS.md "Curiosity all the way through"). End on a twist, then one line that points to an existing Short.
   Numbers as words; `python3 tools/voicecheck.py episodes/<slug>/script.json` must be OK.
   YouTube does not pay for mass-produced template videos: every episode needs its own stories, drawings and ending.
3. **Picture.** `mk_shots.py` (camera per sentence id, mosaics, sfx, music chapters), `Scene.tsx`, `parts.tsx` (icons), `Diagrams.tsx` (at least 6 new
   illustrated scenes made for this topic), `Thumb.tsx` (one subject, max 3 words, bottom right empty), `episode.json` with "format": "long" and
   "playlist": "Full Stories", `upload.md` ("Description:" on its own line, then the text, imagery credit, flags credit; then "Tags:").
   A mosaic must be wider than the screen at that zoom (1920 / px-per-degree). Tuvalu and Kiribati have no satellite picture: draw them.
   Something new on screen every 3-5 s. Cards must not cover the place being talked about, nor the caption line (y 930-1010).
4. **Check locally:** `SAT_FAKE=1 CHROME_PATH=<headless shell> python3 pipeline/long.py <slug> --stage prep`, then `--stage stills --stills 2,6,...` and LOOK.
   Then real satellite: push `requests/long/<slug>.json` = {"slug": "...", "stills": "2,6,..."}; look at previews/<slug>/. Fix.
5. **Render:** push `requests/long/<slug>.json` = {"slug": "..."} (about 45 min; job limit 180). Look at every tile of every `<slug>-sheet-N.jpg`, and read
   `<slug>-qa.json`: glitch_frames empty, transcript issues only names. Fix real problems and render again (max 2 extra rounds).
6. **Tell the owner:** `python3 tools/long_pending.py <slug> /mnt/user-data/outputs`, send the video and cover with SendUserFile, and ONE Turkish message:
   title, length, the opening line, what is special, ONE line "Kontrol: …" (found and fixed), and "Yayınlamamı istersen 'yayınla' yaz; cumartesi 21:00'de
   açılır." Set "notified": true in status.json, tick the line in topics_long.md, push. Then send_later 60 min as in RUNBOOK.md step 6.
7. **"yayınla":** `python3 tools/pending.py approve <slug> <that Saturday>T18:00:00Z` (21:00 Turkey), unless he names another time; if Saturday 21:00 has passed,
   leave the time out (1 h after upload). Then start the upload: `gh api -X POST repos/velinazim/geotale-motion/actions/workflows/upload.yml/dispatches -f ref=main`.
   Done when uploads.json shows it as scheduled. Give the link, the Turkey time, and which Shorts should get it as "İlgili video" in Studio.
