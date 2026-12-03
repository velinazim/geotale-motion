#!/usr/bin/env python3
"""Score the hook (sentence 1, with sentence 2 for the open loop) of an episode script against docs/HOOKS.md.

    python3 tools/hookscore.py episodes/<slug>/script.json
"""
import json, re, sys

FILLER = re.compile(r'^(hi|hey|hello|did you know|in this video|today|welcome|so,? )', re.I)
TENSION = re.compile(r'\b(but|yet|only|barely|can\'?t|cannot|never|inside|no one|nobody|still|without|impossible|secret|lost)\b', re.I)
NUMWORD = re.compile(r'\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|hundred|thousand|million|billion|percent|half|'
                     r'largest|biggest|smallest|longest|shortest|highest|lowest|richest|poorest|only|first|last|strangest)\b', re.I)


def score(s1, s2=''):
    words = s1.split(); pts = []
    first6 = ' '.join(words[:6])
    if re.search(r'\b[A-Z][a-z]+', first6.split(' ', 1)[-1] if len(words) > 1 else first6) or re.match(r'^[A-Z][a-z]+', first6):
        pts.append(('place/proper noun early', 2))
    if NUMWORD.search(s1): pts.append(('number/superlative', 2))
    if TENSION.search(s1): pts.append(('tension word', 2))
    if len(words) <= 12: pts.append(('short (<=12 words)', 2))
    if not FILLER.search(s1): pts.append(('no filler opener', 1))
    if '?' in s1 or '?' in s2: pts.append(('open loop', 1))
    return sum(p for _, p in pts), pts


if __name__ == '__main__':
    S = json.load(open(sys.argv[1]))
    total, pts = score(S[0]['text'], S[1]['text'] if len(S) > 1 else '')
    print(f'hook: {S[0]["text"]!r}\nscore {total}/10: ' + ', '.join(f'{n} +{p}' for n, p in pts))
