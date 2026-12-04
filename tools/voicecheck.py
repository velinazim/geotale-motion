#!/usr/bin/env python3
"""Flag words the TTS voice (Kokoro) may read wrong, so the narration never sounds like a robot.

    python3 tools/voicecheck.py episodes/<slug>/script.json

Exit code 1 if anything is flagged: rewrite those sentences (docs/HOOKS.md "Voice: sound human") and run again.
Owner's rule (after the Kaliningrad comment "AI can't say 'live'"): no heteronyms, no digits, no symbols.
"""
import json, re, sys

# Words spelled the same but said two ways (Kokoro often picks the wrong one) -> safer wording.
HETERONYMS = {
    'live': 'reside / call it home / are home to', 'lives': 'resides / makes a home', 'lead': 'guide / head (or "led")',
    'read': 'see / learn', 'wind': 'breeze / gale / twist', 'winds': 'gales / twists', 'close': 'near / shut / end',
    'closes': 'shuts / ends', 'tear': 'rip / teardrop', 'tears': 'rips / crying', 'bow': 'bend / front of a ship',
    'row': 'line / fight', 'rows': 'lines', 'minute': 'tiny / sixty seconds', 'object': 'thing / protest',
    'present': 'today / show / gift', 'record': 'best ever / write down', 'records': 'archives',
    'content': 'happy / material', 'contract': 'deal / shrink', 'desert': 'abandon (or keep only as the noun)',
    'refuse': 'reject / garbage', 'wound': 'injury / coiled', 'use': 'using / put to work', 'used': 'once / made use of',
    'does': 'is doing (avoid: also the plural of doe)', 'dove': 'dived / pigeon', 'bass': 'fish / low sound',
    'sow': 'plant', 'polish': 'shine (or Polish people: say "the Poles")', 'number': 'count',
    'project': 'plan / stick out', 'produce': 'make / crops', 'conduct': 'behaviour / lead', 'resume': 'restart',
    'invalid': 'not valid', 'converse': 'opposite / talk', 'entrance': 'way in', 'console': 'comfort',
    'moped': 'scooter', 'august': 'grand (the month August is fine)', 'buffet': 'meal / hit',
    'separate': 'apart / split', 'estimate': 'guess', 'graduate': 'finish school', 'alternate': 'other',
}
# SOFT words are usually read right (e.g. "desert" the noun): reported as "check", not counted as errors
SOFT = {'desert', 'polish', 'use', 'used', 'does', 'august', 'separate', 'present', 'record', 'project', 'produce', 'number'}


def check(text):
    out = []
    toks = re.findall(r"[A-Za-z']+|\d+|[%$€£&@#/+=]", text)
    for i, w in enumerate(toks):
        lw = w.lower()
        if w.isdigit():
            out.append((w, 'digits: spell the number out as words, use caption_replace for the on-screen digits'))
        elif re.fullmatch(r'[%$€£&@#/+=]', w):
            out.append((w, 'symbol: write it as a word ("percent", "dollars", "and")'))
        elif lw in HETERONYMS:
            tag = 'check' if lw in SOFT else 'REWRITE'
            out.append((w, f'{tag}: read two ways by the voice; try: {HETERONYMS[lw]}'))
        elif re.fullmatch(r'[A-Z]{2,}', w) and w not in ('US', 'UK', 'EU', 'UN', 'USSR', 'NATO'):
            out.append((w, 'all-caps: the voice may spell it letter by letter; write it out'))
    return out


if __name__ == '__main__':
    S = json.load(open(sys.argv[1]))
    bad = 0
    for i, s in enumerate(S):
        for w, why in check(s['text']):
            bad += why.startswith(('REWRITE', 'digits', 'symbol', 'all-caps'))
            print(f'sentence {i + 1}: "{w}" - {why}\n    {s["text"]}')
    print('voice check: OK' if not bad else f'voice check: {bad} word(s) to rewrite')
    sys.exit(1 if bad else 0)
