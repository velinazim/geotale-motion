# Hooks, titles, retention — GeoTale Motion rules

Shorts are won or lost in the first 1.5 seconds. Every episode follows these rules.

## Retention push (owner, 17 Dec 2026) — why these numbers
The first 6 Shorts each got ~1.1-1.5k views on day one, then YouTube stopped pushing them: 57-71 % of feed viewers
stayed, average view 52-68 % of a 53-58 s video, 3 subscribers from 8k views. Bolivia (clear payoff) held 81 %.
So from #7 on: **33-42 s (85-105 words, ≤ 11 sentences)**, a visual shock on frame 0, a seamless loop, and every
video in a series playlist. `tools/retention.py` enforces it.

## The first 1.5 seconds
1. **No warm-up.** Sentence 1 is the hook. No "Hi", "Did you know", "In this video", channel name, or title card.
2. **Curiosity first (see the section below): say the strange result, hide the reason.** ≤ 12 words, concrete. The
   place may stay unnamed ("this country", "this town") when that adds curiosity; the map and badge show it.
3. **Picture = words, and a visual shock before the voice lands.** Frame 0 already shows the thing the hook names,
   in motion: a fast punch-in (camera z ×1.6 → ×1 within 0.7 s, or a whip-pan), the region already glowing, and a
   big **hook badge** (the key number or the 2-4 word claim: "4,300 km × 177 km", "NAVY · NO SEA", "3 IN 1")
   popping at t = 0 with an impact sfx, held ~2.5 s above the caption band. Caption visible on frame 0.
   Someone scrolling with the sound off must get the "wait, what?" from frame 0 alone.
4. **Open loop by second 3:** sentence 2 makes the mystery bigger with a new fact or a consequence. It does not
   answer it, and it does not just ask the title again ("So why…?").
5. **Something changes on screen every 1.5–2.5 s** (camera move, label pop, character, stamp, icon). Never a still
   for more than 3 s.

## Curiosity first (owner, 29 Dec 2026: "ilk cümle merak uyandırmıyor")
In the first 12 episodes most hooks were "X, but Y" (the whole fact handed over at once) and almost every second
sentence was "So why/how…?". It sounded like a lesson and left nothing to wait for. Rules:
1. **Sentence 1 says the strange result and withholds the reason.** Test: read only sentence 1. Does a viewer ask
   "wait, how?" or does he nod and scroll? If he nods, rewrite.
2. **No repeated patterns.** "X, but Y" hooks and "So why/how…?" second sentences may not be used if either of the
   last 2 episodes used them. Vary the shape: a denied assumption, a rule that sounds absurd, an effect without
   its cause, a consequence for the viewer ("you").
3. **Write 5 really different hooks, pick the strongest**, save all in `episodes/<slug>/hooks.json` (format in
   tools/hookscore.py). A hook is dropped if it is not strictly true: curiosity never beats accuracy.
4. The payoff must come in the video; never a mystery that stays unanswered.

| Old | Better |
|---|---|
| Russia has eleven time zones, but one country has even more. | The country with the most time zones isn't Russia. |
| Lesotho is a whole kingdom, trapped inside South Africa. | You can't drive out of this country without entering South Africa. |
| Parts of Jakarta sink twenty-five centimeters yearly… | This ground dropped two and a half meters in ten years. No earthquake. |

Measure: "stayed vs swiped" in Studio for the next 5-6 Shorts against 57-71 % for the first 6.

## Curiosity all the way through (owner, 31 Dec 2026: "merak uyandıran videolar yapmaya başlamamız lazım")
The hook rule fixed sentence 1, but the middle still ran like a lesson (Baarle: great hook, then six sentences of dukes
and treaties, the front door forgotten). From #12 on the viewer must have an unanswered question in every second:
1. **Two questions open by sentence 2.** Sentence 1 opens the first; sentence 2 opens a second, bigger one (a
   consequence that is still true today, a price, something that went wrong). Neither is answered there.
2. **Answer one, open the next.** At least every 3 sentences a new question opens. Order facts by what the viewer wants
   to know next, not by date. A sentence that neither opens nor answers a question is cut.
3. **The biggest answer comes in the last two sentences.** Before that give clues, not the solution.
4. **The picture teases too:** show the odd shape, number or place BEFORE the voice explains it.
5. Never a trick: every question gets a true answer in the video. "But that's not the strangest part" only if the next
   fact really is stranger, and not in two episodes in a row.
Write the plan in `hooks.json` as `"loops": [{"question": "...", "opens": 1, "closes": 7}, ...]` (sentence numbers, from 1).
`tools/hookscore.py` checks it. Model: `episodes/bosnia-coast/`.
Measure: "stayed vs swiped" and average % viewed for #12-#17 against the earlier Shorts.

## Body
- One idea per sentence. Concrete nouns, numbers, dates. Characters for people/countries in conflict.
- Re-hook at ~50%: "But that's not the strangest part." / "And then it got weirder."
- Cut every sentence that is background without a surprise. 85-105 words total.
- End on the payoff that answers the opening question and **loops**: the last sentence hands over to sentence 1,
  grammatically if possible ("…and that's why" → "Bolivia has a navy with five thousand sailors, but no coast."),
  and the last frame's camera = frame 0's camera so the cut is invisible. No outro, no "subscribe", no fade out.

## Series (playlists)
- Every topic in topics.md has a series tag `[Series: …]`; put it in episode.json `"playlist"` — the upload adds
  the video to that playlist (creates it if missing). Series bind viewers to the channel, not to one video.
- Description line 1 after the summary: "More in the <series> series 👉" (the playlist link is added by YouTube).

## Voice: sound human (owner's rule — viewers must not hear that it's AI)
- Run `tools/voicecheck.py`. Never use words the voice can read two ways (live/lives, read, lead, wind, close,
  tear, bow, row, minute, object, present, record, content, refuse, wound…). Rephrase: "over a million people call it
  home", "a million people are packed in here".
- Spell numbers as words; no symbols (%, $, &) or ALL-CAPS abbreviations in script.json (captions can show them).
- Write like people talk: contractions (it's, didn't), short sentences, no stiff phrases ("it is worth noting",
  "in conclusion", "delve", "fascinating"). Read each sentence aloud in your head; if it sounds like a textbook, rewrite.
- Unusual names: write them the way they are said in English (Koenigsberg, not Königsberg) and show the real
  spelling via caption_replace.

## Title (upload.md)
- ≤ 60 characters, the question or the surprising claim + the place: "Why Chile Is So Thin 🇨🇱",
  "Russia's Lost Piece of Europe", "Why Egypt Lives on 5% of Its Land".
- One flag emoji at most; no clickbait that the video does not pay off; no ALL CAPS words except place codes.

## Hook check (tools/hookscore.py, needs ≥ 8/10 and no FAIL)
Checks length, filler, repeated patterns against the last 2 episodes, and hooks.json (5 candidates, chosen one,
the viewer's question, what is withheld). It cannot tell if a line is gripping: apply the test in rule 1 yourself.
