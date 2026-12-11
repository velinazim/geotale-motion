#!/usr/bin/env python3
"""Covers for videos that are ALREADY on YouTube. Run by .github/workflows/thumbs.yml for requests/thumb/*.json:

    {"items": [{"slug": "kaliningrad", "times": [0.8, 2.0, 3.5]}]}          # step 1: candidate frames only
    {"items": [{"slug": "kaliningrad", "t": 2.0, "apply": true}]}            # step 2: set that frame as the cover

The rendered video comes from the newest "Render episode" artifact named <slug> (kept 30 days).
Step 1 writes previews/<slug>/thumbs/<t>.jpg (look at them, pick one). Step 2 writes previews/<slug>/<slug>-thumb.jpg
and sets it on YouTube (video id from uploads.json); uploads.json "thumbnail" records the result.
Nothing else about the video (visibility, title, ...) is touched.
"""
import glob, json, os, shutil, subprocess, sys, zipfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import thumb

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GH_REPO = os.environ.get('GITHUB_REPOSITORY', 'velinazim/geotale-motion')


def video_for(slug, work):
    arts = json.loads(subprocess.run(['gh', 'api', f'repos/{GH_REPO}/actions/artifacts?name={slug}&per_page=20'],
                                     check=True, capture_output=True, text=True).stdout)['artifacts']
    arts = [a for a in arts if not a['expired']]
    if not arts:
        raise RuntimeError(f'no render artifact left for {slug}')
    a = max(arts, key=lambda a: a['created_at'])
    z = os.path.join(work, f'{slug}.zip')
    with open(z, 'wb') as f:
        subprocess.run(['gh', 'api', f'repos/{GH_REPO}/actions/artifacts/{a["id"]}/zip'], check=True, stdout=f)
    d = os.path.join(work, slug)
    zipfile.ZipFile(z).extractall(d)
    mp4 = os.path.join(d, f'{slug}.mp4')
    if not os.path.exists(mp4):
        raise RuntimeError(f'{slug}.mp4 not in artifact {a["id"]}')
    return mp4


def main():
    work = os.path.join(REPO, 'work', 'thumbs'); os.makedirs(work, exist_ok=True)
    rd, done = os.path.join(REPO, 'requests', 'thumb'), os.path.join(REPO, 'requests', 'done')
    os.makedirs(done, exist_ok=True)
    log = json.load(open(os.path.join(REPO, 'uploads.json')))
    for f in sorted(glob.glob(os.path.join(rd, '*.json'))):
        req = json.load(open(f)); results = []
        for it in req.get('items', []):
            slug = it['slug']
            try:
                mp4 = video_for(slug, work)
                prev = os.path.join(REPO, 'previews', slug); os.makedirs(prev, exist_ok=True)
                if it.get('apply'):
                    vid = next(e['id'] for e in log if e['slug'] == slug)
                    jpg = os.path.join(prev, f'{slug}-thumb.jpg')
                    thumb.main(slug, mp4, jpg, it['t'])
                    r = subprocess.run([sys.executable, os.path.join(REPO, 'tools', 'yt_api.py'), 'thumb', vid, jpg, REPO],
                                       capture_output=True, text=True)
                    print(r.stdout, r.stderr)
                    ok = r.returncode == 0 and 'not set' not in r.stdout
                    results.append({'slug': slug, 'ok': ok, 'out': (r.stdout + r.stderr)[-300:]})
                else:
                    for t in it.get('times', [3.5]):
                        thumb.main(slug, mp4, os.path.join(prev, 'thumbs', f'{float(t):.1f}.jpg'), t)
                    results.append({'slug': slug, 'ok': True, 'candidates': it.get('times', [3.5])})
            except (Exception, SystemExit) as e:
                results.append({'slug': slug, 'ok': False, 'error': str(e)[:300]})
        req['results'] = results
        json.dump(req, open(os.path.join(done, 'thumb-' + os.path.basename(f)), 'w'), indent=1)
        os.remove(f)
        print(os.path.basename(f), results)
    shutil.rmtree(work, ignore_errors=True)


if __name__ == '__main__':
    main()
