"""Narration (Kokoro) + word timings + captions.

Reads episodes/<slug>/script.json: [{"scene": str, "text": str}, ...] (numbers written out as words so Kokoro reads
them right; episode.json "caption_replace" turns them back into digits for the on-screen captions).
Writes engine/public/voice.wav, engine/src/episode/timing.json, engine/src/episode/captions.json.
"""
import json, os, re, sys
import numpy as np
import soundfile as sf
from common import PUBLIC, EPSRC, ep_dir, episode, models, MODELS

SR = 24000
GAP_SAME, GAP_NEW = 0.16, 0.32   # tight pacing: dead air loses Shorts viewers


def tts(slug):
    from kokoro_onnx import Kokoro
    models()
    ep = episode(slug)
    S = json.load(open(os.path.join(ep_dir(slug), 'script.json')))
    k = Kokoro(os.path.join(MODELS, 'kokoro.onnx'), os.path.join(MODELS, 'voices.bin'))
    audio, words, sents, t, prev = [], [], [], 0.0, None
    for i, s in enumerate(S):
        if i:
            g = GAP_SAME if s['scene'] == prev else GAP_NEW
            audio.append(np.zeros(int(g * SR), np.float32)); t += g
        smp, _ = k.create(s['text'], voice=ep.get('voice', 'am_michael'), speed=ep.get('speed', 1.08), lang='en-us')
        smp = smp.astype(np.float32)
        idx = np.where(np.abs(smp) > 0.01)[0]
        smp = smp[max(0, idx[0] - 240):idx[-1] + 480]
        d = len(smp) / SR
        toks = s['text'].split()
        w = np.array([max(2, len(re.sub(r'[^A-Za-z0-9]', '', x))) + (3 if re.search(r'[.,?!]$', x) else 0) for x in toks], float)
        cum = np.concatenate([[0], np.cumsum(w)]) / w.sum()
        lead, span = 0.05, d - 0.15
        for j, x in enumerate(toks):
            words.append({'w': x, 's': round(t + lead + cum[j] * span, 3), 'e': round(t + lead + cum[j + 1] * span, 3), 'sent': i})
        sents.append({'i': i, 'scene': s['scene'], 's': round(t, 3), 'e': round(t + d, 3), 'text': s['text']})
        audio.append(smp); t += d; prev = s['scene']
    # short tail so the Short loops straight back into the hook (owner's retention push, Dec 2026)
    a = np.concatenate(audio + [np.zeros(int(ep.get('tail', 0.3) * SR), np.float32)])
    sf.write(os.path.join(PUBLIC, 'voice.wav'), a, SR)
    timing = {'duration': round(len(a) / SR, 3), 'words': words, 'sents': sents}
    json.dump(timing, open(os.path.join(EPSRC, 'timing.json'), 'w'), indent=1)
    print(f'voice: {timing["duration"]:.1f}s, {len(sents)} sentences')
    return timing


def captions(slug):
    ep = episode(slug)
    T = json.load(open(os.path.join(EPSRC, 'timing.json')))
    W = T['words']
    rep = [(seq, r) for seq, r in ep.get('caption_replace', [])]
    toks, i = [], 0
    while i < len(W):
        for seq, r in rep:
            n = len(seq)
            if [w['w'].lower() for w in W[i:i + n]] == [x.lower() for x in seq]:
                toks.append({'w': r, 's': W[i]['s'], 'e': W[i + n - 1]['e'], 'sent': W[i]['sent']}); i += n
                break
        else:
            toks.append(dict(W[i])); i += 1
    chunks, cur = [], []
    for k, w in enumerate(toks):
        cur.append(w)
        nxt = toks[k + 1] if k + 1 < len(toks) else None
        if (re.search(r'[.,?!]$', w['w']) or len(cur) >= 3 or nxt is None or nxt['sent'] != w['sent']
                or (len(cur) == 2 and len(' '.join(x['w'] for x in cur)) > 14)):
            chunks.append(cur); cur = []
    out = [{'s': c[0]['s'], 'e': c[-1]['e'], 'words': [{'w': x['w'].upper(), 's': x['s']} for x in c]} for c in chunks]
    for a, b in zip(out, out[1:]):
        if b['s'] - a['e'] < 0.5:
            a['e'] = b['s']
    json.dump(out, open(os.path.join(EPSRC, 'captions.json'), 'w'))
    print(f'captions: {len(out)} chunks')


if __name__ == '__main__':
    tts(sys.argv[1]); captions(sys.argv[1])
