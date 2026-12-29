#!/usr/bin/env python3
"""Check the hook of an episode against docs/HOOKS.md "Curiosity first" (owner, 29 Dec 2026).

    python3 tools/hookscore.py episodes/<slug>/script.json

Needs episodes/<slug>/hooks.json next to the script:
  {"candidates": ["five", "really", "different", "opening", "lines"], "chosen": 0,
   "viewer_question": "what the viewer asks himself after sentence 1",
   "withheld": "the answer that sentence 1 does NOT give away"}

The old version counted keywords (number, "but", place name) and gave 8-10/10 to every hook, dull ones included.
This one only checks what a script can check; whether the line is gripping is YOUR judgement (HOOKS.md test).
Any FAIL caps the score at 5 and exits 1. Pass = 8 or more.
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILLER = re.compile(r"^(hi|hey|hello|did you know|in this video|today|welcome|so)\b", re.I)
BUT = re.compile(r"[,;:—-]\s*(but|yet)\b", re.I)
SO_WHY = re.compile(r"^((so|but|and)\b,?\s*)?(why|how)\b.*\?\s*$", re.I)
LOOKBACK = 2


def patterns(S):
    """Worn-out patterns used by a script's first two sentences."""
    out = set()
    if BUT.search(S[0]['text']): out.add('"X, but Y" hook')
    if len(S) > 1 and SO_WHY.search(S[1]['text']): out.add('"So why/how...?" second sentence')
    return out


def recent(slug):
    """Scripts of the last LOOKBACK episodes before this one (uploads.json is in upload order)."""
    slugs = []
    for u in json.load(open(os.path.join(ROOT, 'uploads.json'))):
        s = u.get('slug')
        if s == slug: break
        if s and s not in slugs: slugs.append(s)
    for s in slugs[-LOOKBACK:]:
        p = os.path.join(ROOT, 'episodes', s, 'script.json')
        if os.path.exists(p): yield s, json.load(open(p))


def norm(t):
    return ' '.join(re.findall(r"[a-z0-9']+", t.lower()))


def check(path):
    S = json.load(open(path))
    folder = os.path.dirname(os.path.abspath(path))
    hook, fails, score = S[0]['text'], [], 0

    def rule(ok, pts, msg):
        nonlocal score
        if ok: score += pts
        else: fails.append(msg)

    rule(len(hook.split()) <= 12, 2, f'hook has {len(hook.split())} words (max 12)')
    rule(not FILLER.search(hook), 1, 'filler opener')
    mine, used = patterns(S), {}
    for s, script in recent(os.path.basename(folder)):
        for p in patterns(script): used[p] = s
    clash = [f'{p} was already used in {used[p]}' for p in sorted(mine) if p in used]
    rule(not clash, 3, '; '.join(clash))

    hp = os.path.join(folder, 'hooks.json')
    H = json.load(open(hp)) if os.path.exists(hp) else {}
    C = H.get('candidates', [])
    rule(len({norm(c) for c in C}) >= 5, 2, 'hooks.json needs 5 different candidates')
    i = H.get('chosen')
    rule(isinstance(i, int) and 0 <= i < len(C) and norm(C[i]) == norm(hook), 1,
         'hooks.json "chosen" is not the index of sentence 1')
    rule(bool(H.get('viewer_question', '').strip()) and bool(H.get('withheld', '').strip()), 1,
         'hooks.json needs "viewer_question" and "withheld"')
    return hook, min(score, 5) if fails else score, fails


if __name__ == '__main__':
    hook, total, fails = check(sys.argv[1])
    print(f'hook: {hook!r}')
    for f in fails: print('FAIL', f)
    print(f'score {total}/10: ' + ('OK' if not fails else 'rewrite'))
    sys.exit(1 if fails else 0)
