"""Shared paths and helpers for the GeoTale pipeline."""
import json, math, os, subprocess, sys, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENGINE = os.path.join(ROOT, 'engine')
PUBLIC = os.path.join(ENGINE, 'public')
EPSRC = os.path.join(ENGINE, 'src', 'episode')
MODELS = os.path.join(ROOT, 'models')
WORK = os.path.join(ROOT, 'work')
OUT = os.path.join(ROOT, 'out')
FPS = 30

MODEL_FILES = {
    'kokoro.onnx': 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx',
    'voices.bin': 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin',
    'whisper.tar.bz2': 'https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-base.en.tar.bz2',
}
NE_ADMIN0 = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson'
NE_ADMIN1 = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_1_states_provinces.geojson'


def ep_dir(slug):
    return os.path.join(ROOT, 'episodes', slug)


def episode(slug):
    return json.load(open(os.path.join(ep_dir(slug), 'episode.json')))


def ensure_dirs():
    for d in (PUBLIC, EPSRC, MODELS, WORK, OUT):
        os.makedirs(d, exist_ok=True)


def fetch(url, dest):
    if os.path.exists(dest) and os.path.getsize(dest) > 0:
        return dest
    print('download', url, flush=True)
    tmp = dest + '.part'
    urllib.request.urlretrieve(url, tmp)
    os.replace(tmp, dest)
    return dest


def models():
    os.makedirs(MODELS, exist_ok=True)
    for name, url in MODEL_FILES.items():
        fetch(url, os.path.join(MODELS, name))
    wd = os.path.join(MODELS, 'sherpa-onnx-whisper-base.en')
    if not os.path.isdir(wd):
        subprocess.run(['tar', 'xjf', os.path.join(MODELS, 'whisper.tar.bz2'), '-C', MODELS], check=True)
    return wd


class Proj:
    """Map units used everywhere (engine/src/lib/kit.tsx makeProj): X=(lon-lon0)*cos(lat0), Y=-(lat-lat0)."""
    def __init__(self, p):
        self.lon0, self.lat0 = p['lon0'], p['lat0']
        self.C = math.cos(math.radians(self.lat0))

    def X(self, lon):
        return (lon - self.lon0) * self.C

    def Y(self, lat):
        return -(lat - self.lat0)


def run(cmd, **kw):
    print('+', ' '.join(cmd), flush=True)
    r = subprocess.run(cmd, **kw)
    if r.returncode != 0:
        sys.exit(f'failed: {" ".join(cmd)}')
    return r
