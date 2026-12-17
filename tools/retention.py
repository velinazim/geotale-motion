#!/usr/bin/env python3
"""Retention check for a GeoTale script (owner's push for more views, 17 Dec 2026).

    python3 tools/retention.py episodes/<slug>/script.json [episodes/<slug>/episode.json]

Data from the first 6 Shorts: every video got ~1.1-1.5k views on day one and then stopped. Viewers watched 52-68 %
of 53-58 s videos; the one that held best (Bolivia, 81 %) had a clear payoff. So the rules are:
  * 85-105 words, at most 11 sentences, no sentence over 16 words  -> 33-42 s video
  * the hook (sentence 1) stays <= 12 words
  * the last sentence must loop: it ends without a full stop feeling and hands over to sentence 1
    (it reuses a key word of the hook and ends with ',' '...' or a word like "because" / "that's why" / "and")
  * episode.json has a "playlist" (series) so viewers who like one can binge the rest
Exit code 1 if a hard rule fails.
"""
import json, os, re, sys

STOP = set('a an the is are was were of to in on and but so it its this that for with by at as be has have had not no '
           'from or than then can just only very into out up down why how what who'.split())
LOOP_ENDS = (',', '...', '…', '—', '-')
LOOP_WORDS = ('because', 'and', 'that\'s why', 'which is why', 'so', 'but')


def words(t):
    return re.findall(r"[A-Za-z']+", t)


def main():
    path = sys.argv[1]
    S = json.load(open(path))
    ep_path = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(path), 'episode.json')
    hard, soft = [], []
    n = sum(len(words(s['text'])) for s in S)
    if not 85 <= n <= 105:
        hard.append(f'{n} words: keep 85-105 (about 33-42 s). Cut background, keep the "wait, what?" facts.')
    if len(S) > 11:
        hard.append(f'{len(S)} sentences: at most 11.')
    for i, s in enumerate(S):
        k = len(words(s['text']))
        if k > 16:
            hard.append(f'sentence {i + 1} has {k} words (max 16): split or trim it.')
    if len(words(S[0]['text'])) > 12:
        hard.append('hook is over 12 words.')
    hook = {w.lower() for w in words(S[0]['text'])} - STOP
    last = S[-1]['text'].strip()
    shared = hook & ({w.lower() for w in words(last)} - STOP)
    ends_open = last.endswith(LOOP_ENDS) or last.lower().rstrip('.,!?…').endswith(LOOP_WORDS)
    if not shared:
        hard.append('last sentence shares no key word with the hook: it must flow back into sentence 1 (loop).')
    if not ends_open:
        soft.append('last sentence ends closed; prefer ending with "," / "..." / "because" so sentence 1 completes it.')
    if os.path.exists(ep_path):
        ep = json.load(open(ep_path))
        if not ep.get('playlist'):
            hard.append('episode.json has no "playlist" (series name from topics.md).')
    for h in hard:
        print('FAIL', h)
    for s in soft:
        print('note', s)
    print(f'retention check: {"OK" if not hard else str(len(hard)) + " to fix"} ({n} words, {len(S)} sentences)')
    sys.exit(1 if hard else 0)


if __name__ == '__main__':
    main()
