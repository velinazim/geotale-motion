"""Long 16:9 videos (1920x1080), separate from the Shorts pipeline (build.py), which it does not change.

    python3 pipeline/long.py <slug> [--stage prep|stills|render|qa|all] [--stills 1,20,55]

Differences from Shorts: Web-Mercator map units (X = lon, Y = -mercator degrees; true shapes everywhere, the satellite
tiles need no resampling), shots.json (camera per sentence id + sfx), its own music, landscape QA sheet.
Files per episode: script.json (id, scene, text), shots.json, episode.json ("format": "long"), Scene.tsx, geo_countries.json.
SAT_FAKE=1 draws placeholder maps from Natural Earth (for places that cannot reach the tile server).
"""
import argparse, glob, json, math, os, shutil, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cv2, numpy as np, soundfile as sf
from scipy.signal import butter, lfilter, resample_poly
from shapely.geometry import shape, box
from common import ENGINE, EPSRC, OUT, PUBLIC, ROOT, WORK, ep_dir, ensure_dirs, fetch, run
import voice

NE10 = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson'
NE50 = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson'
FPS = 30


def my(lat):
    return -math.degrees(math.log(math.tan(math.radians(45 + lat / 2))))


def load(slug, f):
    return json.load(open(os.path.join(ep_dir(slug), f)))


# ---------- map ----------
def path(g, dec=4):
    d = ''
    for p in getattr(g, 'geoms', [g]):
        if p.is_empty or p.geom_type != 'Polygon':
            continue
        for r in [p.exterior, *p.interiors]:
            d += 'M' + 'L'.join(f'{x:.{dec}f},{my(y):.{dec}f}' for x, y in r.coords) + 'Z'
    return d


def geo(slug):
    want = load(slug, 'shots.json')['countries']
    out, clip = {}, box(-180, -60, 180, 78)
    g50 = json.load(open(fetch(NE50, os.path.join(WORK, 'ne50_admin0.geojson'))))
    out['WORLD'] = ''.join(path(shape(f['geometry']).intersection(clip).simplify(0.08), 2) for f in g50['features'])
    g10 = json.load(open(fetch(NE10, os.path.join(WORK, 'ne10_admin0.geojson'))))
    for f in g10['features']:
        a = f['properties']['ADM0_A3']
        if a in want:
            out[a] = path(shape(f['geometry']).buffer(0).simplify(want[a]))
    miss = [a for a in want if a not in out]
    assert not miss, miss
    json.dump(out, open(os.path.join(EPSRC, 'geo.json'), 'w'))
    print('geo:', len(out), 'shapes')


def fake(m, g10):
    lon0, lon1, latB, latT = m['box']; R = 256 * 2 ** m['z'] / 360
    w, h = int((lon1 - lon0) * R), int((my(latB) - my(latT)) * R)
    from PIL import Image, ImageDraw
    I = Image.new('RGB', (w, h), (10, 26, 52)); D = ImageDraw.Draw(I); bx = box(lon0, latB, lon1, latT)
    for s in g10:
        s = s.intersection(bx)
        for p in getattr(s, 'geoms', [s]):
            if p.geom_type == 'Polygon' and not p.is_empty:
                D.polygon([((x - lon0) * R, (my(y) - my(latT)) * R) for x, y in p.exterior.coords], fill=(165, 140, 95))
    im = np.array(I)[..., ::-1]
    return im


def tone(o):
    """calmer than the Shorts look: deserts keep their detail instead of burning out to yellow"""
    hsv = cv2.cvtColor(o, cv2.COLOR_BGR2HSV).astype(np.float32); hsv[..., 1] = np.clip(hsv[..., 1] * 1.12, 0, 255)
    x = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR).astype(np.float32) / 255
    x = np.where(x < .35, x * 1.08, .378 + (x - .35) * .62)
    x = (np.clip(x, 0, 1) * 255).astype(np.uint8)
    return cv2.addWeighted(x, 1.5, cv2.GaussianBlur(x, (0, 0), 3), -.5, 0)


def satellite(slug):
    import sat
    out, bg, g10 = {}, '#0a1a34', None
    if os.environ.get('SAT_FAKE'):
        g10 = [shape(f['geometry']).buffer(0) for f in json.load(open(fetch(NE50, os.path.join(WORK, 'ne50_admin0.geojson'))))['features']]
    for m in load(slug, 'shots.json')['mosaics']:
        lon0, lon1, latB, latT = m['box']; z = m['z']; R = 256 * 2 ** z / 360
        if g10:
            im = fake(m, g10)
        else:
            src, x0, y0 = sat.mosaic(z, lon0, lon1 - 1e-6, latT, latB)
            px, py = (sat.tx(lon0, z) - x0) * 256, (sat.ty(latT, z) - y0) * 256
            w, h = (lon1 - lon0) * R, (my(latB) - my(latT)) * R
            im = tone(src[int(round(py)):int(round(py + h)), int(round(px)):int(round(px + w))])
            if m['name'] == 'world':
                q = im.reshape(-1, 3); lum = q.sum(1); b = q[lum <= np.percentile(lum, 10)].mean(0)
                bg = '#%02x%02x%02x' % (int(b[2]), int(b[1]), int(b[0]))
        cv2.imwrite(os.path.join(PUBLIC, f's2_{m["name"]}.jpg'), im, [cv2.IMWRITE_JPEG_QUALITY, 90])
        out[m['name']] = {'x': lon0, 'y': my(latT), 'w': lon1 - lon0, 'h': my(latB) - my(latT), 'R': R}
        print('mosaic', m['name'], im.shape[1], 'x', im.shape[0], flush=True)
    json.dump(out, open(os.path.join(EPSRC, 's2.json'), 'w'))
    json.dump({'bg': bg}, open(os.path.join(EPSRC, 'bg.json'), 'w'))


def flags(slug):
    d = os.path.join(PUBLIC, 'flags'); os.makedirs(d, exist_ok=True)
    for c in load(slug, 'shots.json')['flags']:
        shutil.copy(os.path.join(ENGINE, 'node_modules', 'flag-icons', 'flags', '4x3', c + '.svg'), d)


# ---------- sound ----------
def mix(slug):
    SR = 48000; rng = np.random.default_rng(2)
    v, sr = sf.read(os.path.join(PUBLIC, 'voice.wav')); v = resample_poly(v, SR, sr); N = len(v)
    T = json.load(open(os.path.join(EPSRC, 'timing.json')))['sents']; S = load(slug, 'script.json'); sh = load(slug, 'shots.json')
    t0 = {s['id']: T[i]['s'] for i, s in enumerate(S)}
    fx = np.zeros(N)

    def at(e):
        a, _, o = e.partition('+')
        return t0[a] + float(o or 0)

    def add(t, x, g):
        i = max(0, int(t * SR)); j = min(N, i + len(x))
        if j > i: fx[i:j] += x[:j - i] * g

    def band(f0, f1, d, peak=.45, wd=.025):
        n = int(d * SR); x = rng.standard_normal(n); o = np.zeros(n)
        for k, f in enumerate(np.linspace(f0, f1, 8)):
            b, a = butter(2, [f * .8 / (SR / 2), min(.99, f * 1.25 / (SR / 2))], 'band')
            o += lfilter(b, a, x) * np.exp(-((np.arange(n) / n - (k / 8 * .6 + .2)) ** 2) / wd)
        return o / np.abs(o).max()

    def tone(f, d, dec):
        tt = np.arange(int(d * SR)) / SR
        return (np.sin(2 * np.pi * f * tt) + .35 * np.sin(4 * np.pi * f * tt)) * np.exp(-tt * dec) * np.minimum(1, tt / .004)

    def thud():
        tt = np.arange(int(.6 * SR)) / SR
        return np.sin(2 * np.pi * (55 + 70 * np.exp(-tt * 25)) * tt) * np.exp(-tt * 8)

    def drop():
        tt = np.arange(int(.22 * SR)) / SR
        return np.sin(2 * np.pi * np.cumsum(500 + 1500 * tt / .22) / SR) * np.exp(-tt * 18)

    def rain(d=4.0):
        n = int(d * SR); b, a = butter(1, [1500 / (SR / 2), 9000 / (SR / 2)], 'band'); x = lfilter(b, a, rng.standard_normal(n))
        e = np.minimum(1, np.minimum(np.arange(n) / (.6 * SR), (n - np.arange(n)) / (1.0 * SR)))
        return x / np.abs(x).max() * e
    F = sh['sfx']
    for e in F.get('whoosh', []): add(at(e) - .35, band(300, 2600, .9), .15)
    for e in F.get('pop', []): add(at(e), tone(660, .2, 26), .14)
    for e in F.get('thud', []): add(at(e), thud(), .42)
    for e in F.get('drop', []): add(at(e), drop(), .16)
    for e in F.get('rain', []): add(at(e), rain(), .10)
    # music: warm pads + soft plucks; key and pattern change with every chapter so 8 minutes don't loop
    chap = [(t0[c['id']], c) for c in sh['chapters']] + [(N / SR, None)]
    mus = np.zeros(N)
    prog = {'calm': [[0, 7, 16], [-4, 8, 15], [-7, 5, 12], [-2, 10, 14]], 'dark': [[0, 7, 15], [-4, 3, 12], [-5, 7, 14], [0, 7, 12]],
            'warm': [[0, 7, 16], [5, 12, 21], [-3, 9, 16], [7, 14, 19]]}
    pat = {'calm': [0, 2, 1, 2, 0, 1, 2, 1], 'dark': [0, None, 1, None, 2, None, 1, None], 'warm': [0, 1, 2, 1, 2, 1, 2, None]}
    lp = butter(2, 1800 / (SR / 2))
    for (a, c), (b_, _) in zip(chap, chap[1:]):
        root = 220 * 2 ** (c['key'] / 12); bar = 60 / c['bpm'] * 4; k = 0; t = a
        while t < b_ - .3:
            ch = prog[c['mood']][k % 4]; i0 = int(t * SR); n = min(N, int((t + bar * 1.15) * SR)) - i0
            if n <= 10: break
            tt = np.arange(n) / SR; env = np.minimum(1, tt / .9) * np.minimum(1, (n / SR - tt) / .9)
            for s in ch:
                f = root * 2 ** (s / 12) / 2
                mus[i0:i0 + n] += env * .10 * (np.sin(2 * np.pi * f * tt) + .5 * np.sin(2 * np.pi * f * 1.004 * tt) + .2 * np.sin(4 * np.pi * f * tt))
            if k % 8 >= 2 or c['mood'] == 'warm':
                for j, q in enumerate(pat[c['mood']]):
                    if q is None: continue
                    x = tone(root * 2 ** (ch[q] / 12), .7, 7); i = i0 + int(j * bar / 8 * SR); e = min(N, i + len(x))
                    if e > i: mus[i:e] += x[:e - i] * (.07 if j else .10)
            t += bar; k += 1
    mus = lfilter(*lp, mus); mus /= np.abs(mus).max()
    tt = np.arange(N) / SR; fade = np.minimum(1, np.minimum(tt / .5, (tt[-1] - tt) / 2.5))
    hop = SR // 50; e = np.sqrt(np.convolve(v ** 2, np.ones(SR // 4) / (SR // 4), 'same')); duck = 1 - .45 * np.clip(e / .08, 0, 1)
    m = v + fx + mus * .13 * fade * duck
    m *= .95 / max(.95, np.abs(m).max())
    sf.write(os.path.join(PUBLIC, 'mix.wav'), np.stack([m, m], 1).astype(np.float32), SR)
    print(f'mix {N / SR:.1f}s')


# ---------- build ----------
def prep(slug):
    ensure_dirs(); shutil.rmtree(EPSRC); os.makedirs(EPSRC)
    voice.tts(slug); voice.captions(slug); geo(slug); satellite(slug); flags(slug); mix(slug)
    for f in os.listdir(ep_dir(slug)):
        if f.endswith(('.tsx', '.ts')) or f in ('script.json', 'shots.json', 'episode.json'):
            shutil.copy(os.path.join(ep_dir(slug), f), EPSRC)


BUNDLE = os.path.join(WORK, 'bundle_long')


def bundle():
    shutil.rmtree(BUNDLE, ignore_errors=True)
    run(['npx', 'remotion', 'bundle', 'src/index-long.ts', '--out-dir', BUNDLE, '--log=error'], cwd=ENGINE)


def thumb(slug):
    run(['npx', 'remotion', 'still', BUNDLE, 'Thumb', os.path.join(OUT, slug + '-thumb.jpg'), '--image-format=jpeg', '--jpeg-quality=92', '--log=error'], cwd=ENGINE)


def stills(slug, secs):
    """every still as one frame of a tiny jpeg sequence is slow; render them one by one from the same bundle"""
    d = os.path.join(OUT, 'stills'); shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    run(['node', os.path.join(ROOT, 'pipeline', 'stills.mjs'), BUNDLE, d, ','.join(str(int(float(s) * FPS)) for s in secs)], cwd=ENGINE)
    fs = sorted(glob.glob(d + '/*.jpg')); sheet([cv2.imread(f) for f in fs], os.path.join(OUT, f'{slug}-stills'), [int(os.path.basename(f)[:-4]) / FPS for f in fs])


def sheet(ims, base, ts, cols=4, rows=6, w=480):
    h = w * 9 // 16
    for p in range(0, len(ims), cols * rows):
        c = np.zeros((rows * h, cols * w, 3), np.uint8)
        for i, im in enumerate(ims[p:p + cols * rows]):
            t = cv2.resize(im, (w, h), interpolation=cv2.INTER_AREA); cv2.putText(t, f'{ts[p + i]:.1f}', (6, 18), 0, .5, (0, 255, 255), 1)
            c[i // cols * h:i // cols * h + h, i % cols * w:i % cols * w + w] = t
        n = math.ceil(min(len(ims) - p, cols * rows) / cols)
        cv2.imwrite(f'{base}-{p // (cols * rows) + 1}.jpg', c[:n * h], [cv2.IMWRITE_JPEG_QUALITY, 82])


def render(slug):
    out = os.path.join(OUT, slug + '.mp4'); t = time.time()
    run(['npx', 'remotion', 'render', BUNDLE, 'Long', out, '--codec=h264', '--crf=19', '--x264-preset=faster', '--audio-codec=aac',
         '--audio-bitrate=192k', f'--concurrency={os.environ.get("RENDER_CONCURRENCY", "4")}', '--log=error'], cwd=ENGINE)
    tmp = out.replace('.mp4', '.loud.mp4')  # YouTube loudness (-14 LUFS); YouTube turns loud videos down but never quiet ones up
    run(['ffmpeg', '-v', 'error', '-y', '-i', out, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.2:LRA=7,aresample=48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', tmp]); os.replace(tmp, out)
    print(f'render took {time.time() - t:.0f}s, {os.path.getsize(out) / 1e6:.0f} MB', flush=True)


def qa(slug):
    """1 frame every 4 s on contact sheets; half-drawn frames (differ from both neighbours); speech-to-text vs script."""
    import qa as Q
    v = os.path.join(OUT, slug + '.mp4'); cap = cv2.VideoCapture(v); small, big, ts, i = [], [], [], 0
    while True:
        ok, f = cap.read()
        if not ok: break
        small.append(cv2.cvtColor(cv2.resize(f, (96, 54), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY).astype(np.float32))
        if i % (4 * FPS) == 60: big.append(cv2.resize(f, (960, 540), interpolation=cv2.INTER_AREA)); ts.append(i / FPS)
        i += 1
    sheet(big, os.path.join(OUT, slug + '-sheet'), ts)
    q = {'slug': slug, 'frames': i, 'seconds': i / FPS, 'mb': os.path.getsize(v) / 1e6, 'glitch_frames': Q.glitches(small), 'transcript_issues': Q.transcript_check(v, slug)}
    json.dump(q, open(os.path.join(OUT, slug + '-qa.json'), 'w'), indent=1); print(json.dumps(q, indent=1))


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('slug'); ap.add_argument('--stage', default='all'); ap.add_argument('--stills', default='')
    a = ap.parse_args()
    if a.stage in ('prep', 'all'): prep(a.slug)
    if a.stage in ('stills', 'render', 'all'): bundle()
    if a.stage in ('stills', 'render', 'all'): thumb(a.slug)
    if a.stills: stills(a.slug, a.stills.split(','))
    if a.stage in ('render', 'all'): render(a.slug)
    if a.stage in ('qa', 'all'): qa(a.slug)
