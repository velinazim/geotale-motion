"""Sound design: synthesized whooshes/pops/thuds/booms/ticks at the times listed in episode.json "sfx", a quiet
generated music bed, mixed with the narration → engine/public/mix.wav. Also writes the paper grain texture."""
import json, os, sys
import numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, lfilter
from PIL import Image
from common import PUBLIC, episode

SR = 48000


def mix(slug):
    ep = episode(slug)
    v, sr = sf.read(os.path.join(PUBLIC, 'voice.wav'))
    v = resample_poly(v, SR, sr)
    N = len(v); rng = np.random.default_rng(1); fx = np.zeros(N)

    def add(t, x, g):
        i = int(t * SR); j = min(N, i + len(x))
        if i < N: fx[i:j] += x[:j - i] * g

    def whoosh(d=0.7):
        n = int(d * SR); x = rng.standard_normal(n); out = np.zeros(n)
        for k, f in enumerate(np.linspace(300, 3000, 8)):
            b, a = butter(2, [f * 0.8 / (SR / 2), min(0.99, f * 1.25 / (SR / 2))], 'band')
            env = np.exp(-((np.arange(n) / n - (k / 8 * 0.6 + 0.2)) ** 2) / 0.02)
            out += lfilter(b, a, x) * env
        return out / np.abs(out).max()

    def pop(f=520, d=0.12):
        tt = np.arange(int(d * SR)) / SR
        return np.sin(2 * np.pi * np.cumsum(f * np.exp(-tt * 18) + f * 0.6) / SR) * np.exp(-tt * 30)

    def thud(d=0.5):
        tt = np.arange(int(d * SR)) / SR
        return np.sin(2 * np.pi * (60 + 80 * np.exp(-tt * 25)) * tt) * np.exp(-tt * 9) + 0.3 * rng.standard_normal(len(tt)) * np.exp(-tt * 40)

    def boom(d=1.2):
        tt = np.arange(int(d * SR)) / SR
        b, a = butter(2, 400 / (SR / 2)); nz = lfilter(b, a, rng.standard_normal(len(tt)))
        return nz / np.abs(nz).max() * np.exp(-tt * 4) + 0.6 * np.sin(2 * np.pi * 45 * tt) * np.exp(-tt * 5)

    s = ep.get('sfx', {})
    for t in s.get('whoosh', []): add(t, whoosh(), 0.22)
    for t in s.get('whoosh_soft', []): add(t, whoosh(0.6), 0.12)
    for t in s.get('pop', []): add(t, pop(), 0.25)
    for t in s.get('thud', []): add(t, thud(), 0.5)
    for t in s.get('boom', []): add(t, boom(), 0.35)
    for tk in s.get('ticks', []):
        for i in range(tk['n']):
            add(tk['start'] + i * tk['step'], pop(tk.get('f0', 900) + i * 15, 0.06), 0.08 if tk.get('f0', 900) < 1000 else 0.12)

    tt = np.arange(N) / SR; mus = np.zeros(N)
    chords = [[220, 261.6, 329.6], [174.6, 220, 261.6], [130.8, 196, 261.6], [196, 246.9, 293.7]]
    bar = 60 / 96 * 4
    for k in range(int(N / SR / bar) + 1):
        ch = chords[k % 4]; i0 = int(k * bar * SR); i1 = min(N, int((k + 1) * bar * SR))
        if i0 >= N: break
        seg = tt[i0:i1] - k * bar
        env = np.minimum(1, seg / 0.4) * np.minimum(1, (bar - seg) / 0.4)
        for f in ch: mus[i0:i1] += 0.12 * env * (np.sin(2 * np.pi * f * seg) + 0.3 * np.sin(2 * np.pi * f * 2.003 * seg))
        for j in range(8):
            f = ch[j % 3] * 2; s0 = i0 + int(j * bar / 8 * SR); s1 = min(N, s0 + int(0.35 * SR))
            st = np.arange(max(0, s1 - s0)) / SR; mus[s0:s1] += 0.1 * np.sin(2 * np.pi * f * st) * np.exp(-st * 9)
    mus /= np.abs(mus).max()
    fade = np.minimum(1, np.minimum(tt / 1.0, (tt[-1] - tt) / 1.5))
    m = v + fx * 0.9 + mus * 0.07 * fade
    m /= max(1, np.abs(m).max() / 0.95)
    sf.write(os.path.join(PUBLIC, 'mix.wav'), np.stack([m, m], 1).astype(np.float32), SR)
    print(f'mix: {N / SR:.1f}s')


def grain():
    p = os.path.join(PUBLIC, 'grain.png')
    if os.path.exists(p): return
    import cv2
    rng = np.random.default_rng(3)
    a = cv2.GaussianBlur((rng.random((1920, 1080)) * 255).astype(np.uint8), (0, 0), 0.8).astype(float) / 255
    rgba = np.zeros((1920, 1080, 4), np.uint8)
    rgba[..., 0], rgba[..., 1], rgba[..., 2] = 90, 62, 30
    rgba[..., 3] = np.clip((np.abs(a - 0.5) * 2) ** 1.5 * 70, 0, 255).astype(np.uint8)
    Image.fromarray(rgba, 'RGBA').save(p)


if __name__ == '__main__':
    grain(); mix(sys.argv[1])
