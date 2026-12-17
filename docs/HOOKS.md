# Hooks, titles, retention — GeoTale Motion rules

Shorts are won or lost in the first 1.5 seconds. Every episode follows these rules.

## Retention push (owner, 17 Dec 2026) — why these numbers
The first 6 Shorts each got ~1.1-1.5k views on day one, then YouTube stopped pushing them: 57-71 % of feed viewers
stayed, average view 52-68 % of a 53-58 s video, 3 subscribers from 8k views. Bolivia (clear payoff) held 81 %.
So from #7 on: **33-42 s (85-105 words, ≤ 11 sentences)**, a visual shock on frame 0, a seamless loop, and every
video in a series playlist. `tools/retention.py` enforces it.

## The first 1.5 seconds
1. **No warm-up.** Sentence 1 is the hook. No "Hi", "Did you know", "In this video", channel name, or title card.
2. **Say the surprising fact or the impossible question as a statement of tension**, ≤ 12 words, concrete, with a
   place name the viewer knows: "Chile is four thousand kilometers long — and barely wider than a city."
   "Russia owns a piece of Europe it can't even reach by land." "Ninety-five percent of Egypt lives on five percent of it."
3. **Picture = words, and a visual shock before the voice lands.** Frame 0 already shows the thing the hook names,
   in motion: a fast punch-in (camera z ×1.6 → ×1 within 0.7 s, or a whip-pan), the region already glowing, and a
   big **hook badge** (the key number or the 2-4 word claim: "4,300 km × 177 km", "NAVY · NO SEA", "3 IN 1")
   popping at t = 0 with an impact sfx, held ~2.5 s above the caption band. Caption visible on frame 0.
   Someone scrolling with the sound off must get the "wait, what?" from frame 0 alone.
4. **Open loop by second 3:** the question the video answers ("So why…?" / "How did that happen?").
5. **Something changes on screen every 1.5–2.5 s** (camera move, label pop, character, stamp, icon). Never a still
   for more than 3 s.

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

## Hook score (tools/hookscore.py, aim ≥ 8/10)
+2 place name in first 6 words · +2 number or superlative · +2 contradiction/tension word (but, yet, only, barely,
can't, never, inside) · +2 ≤ 12 words · +1 no filler opener · +1 ends with a question or open loop within 2 sentences.
