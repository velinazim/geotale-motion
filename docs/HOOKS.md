# Hooks, titles, retention — GeoTale Motion rules

Shorts are won or lost in the first 1.5 seconds. Every episode follows these rules.

## The first 1.5 seconds
1. **No warm-up.** Sentence 1 is the hook. No "Hi", "Did you know", "In this video", channel name, or title card.
2. **Say the surprising fact or the impossible question as a statement of tension**, ≤ 12 words, concrete, with a
   place name the viewer knows: "Chile is four thousand kilometers long — and barely wider than a city."
   "Russia owns a piece of Europe it can't even reach by land." "Ninety-five percent of Egypt lives on five percent of it."
3. **Picture = words.** Frame 0 already shows the thing the hook names, in motion (camera already zooming/panning,
   region already glowing). Caption visible on frame 0.
4. **Open loop by second 3:** the question the video answers ("So why…?" / "How did that happen?").
5. **Something changes on screen every 1.5–2.5 s** (camera move, label pop, character, stamp, icon). Never a still
   for more than 3 s.

## Body
- One idea per sentence. Concrete nouns, numbers, dates. Characters for people/countries in conflict.
- Re-hook at ~50%: "But that's not the strangest part." / "And then it got weirder."
- End on the payoff that answers the opening question and **loops** (last line flows back into the first).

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
