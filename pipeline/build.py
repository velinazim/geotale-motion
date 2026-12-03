"""Build one episode end to end.

    python3 pipeline/build.py <slug> [--stage prep|render|qa|all] [--stills 2.8,15,30]

prep:   voice + captions, vector geography, Sentinel-2 mosaics, sound mix, copy Scene.tsx & episode.json into the engine
stills: (optional) render the given seconds as JPEGs into out/<slug>-still-<t>.jpg to look at before a full render
render: Remotion → out/<slug>.mp4
qa:     pipeline/qa.py (glitch frames fixed, contact sheet, transcript check)
"""
import argparse, json, os, shutil, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import ENGINE, EPSRC, OUT, WORK, ep_dir, ensure_dirs, run
import voice, geo, sat, sound, qa

BUNDLE = os.path.join(WORK, 'bundle')


def prep(slug):
    ensure_dirs()
    shutil.copy(os.path.join(ep_dir(slug), 'episode.json'), EPSRC)
    voice.tts(slug); voice.captions(slug)
    geo.build(slug)
    if os.environ.get('SAT_LOCAL_DIR'):  # offline testing: reuse already-made mosaics + s2.json/bg.json
        d = os.environ['SAT_LOCAL_DIR']
        for f in os.listdir(d):
            shutil.copy(os.path.join(d, f), EPSRC if f.endswith('.json') else os.path.join(ENGINE, 'public'))
    else:
        sat.build(slug)
    sound.grain(); sound.mix(slug)
    for f in os.listdir(ep_dir(slug)):
        if f.endswith(('.tsx', '.ts')):
            shutil.copy(os.path.join(ep_dir(slug), f), EPSRC)
    for extra in ('assets',):
        src = os.path.join(ep_dir(slug), extra)
        if os.path.isdir(src):
            shutil.copytree(src, os.path.join(ENGINE, 'public'), dirs_exist_ok=True)


def bundle():
    shutil.rmtree(BUNDLE, ignore_errors=True)
    run(['npx', 'remotion', 'bundle', 'src/index.ts', '--out-dir', BUNDLE, '--log=error'], cwd=ENGINE)


def stills(slug, secs):
    bundle()
    for s in secs:
        run(['npx', 'remotion', 'still', BUNDLE, 'Episode', os.path.join(OUT, f'{slug}-still-{s}.jpg'),
             f'--frame={int(float(s) * 30)}', '--image-format=jpeg', '--log=error'], cwd=ENGINE)


def render(slug):
    bundle()
    tmp = os.path.join(OUT, f'{slug}.tmp.mp4')
    extra = [f'--frames={os.environ["RENDER_FRAMES"]}'] if os.environ.get('RENDER_FRAMES') else []
    if os.environ.get('RENDER_GL'):
        extra.append(f'--gl={os.environ["RENDER_GL"]}')
    t0 = time.time()
    run(['npx', 'remotion', 'render', BUNDLE, 'Episode', tmp, '--codec=h264', '--crf=18', '--x264-preset=veryfast',
         '--audio-codec=aac', '--audio-bitrate=192k', f'--concurrency={os.environ.get("RENDER_CONCURRENCY", "2")}', '--log=error', *extra],
        cwd=ENGINE)
    print(f'render took {time.time() - t0:.0f}s', flush=True)
    os.replace(tmp, os.path.join(OUT, f'{slug}.mp4'))


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('slug'); ap.add_argument('--stage', default='all'); ap.add_argument('--stills', default='')
    a = ap.parse_args()
    if a.stage in ('prep', 'all'): prep(a.slug)
    if a.stills: stills(a.slug, a.stills.split(','))
    if a.stage in ('render', 'all'): render(a.slug)
    if a.stage in ('qa', 'all'): qa.main(a.slug, os.path.join(OUT, f'{a.slug}.mp4'), BUNDLE)
