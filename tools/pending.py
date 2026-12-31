#!/usr/bin/env python3
"""Pending videos: finished videos waiting to be uploaded to YouTube.

They live on the git branch `pending-videos` of this repo, which is rewritten as a single commit on every change
(so old video files don't pile up in history). Each entry: slug, type (short/long), title, date, file name.

    python3 tools/pending.py list
    python3 tools/pending.py add <episode_dir>          # stores <episode_dir>/upload.mp4 + upload.md
    python3 tools/pending.py get <slug> <out_dir>       # copies the video and upload.md into out_dir
    python3 tools/pending.py approve <slug> [<UTC ISO>]  # owner said "yayınla": the Upload Action uploads it
                                                        # private + scheduled 1 h after upload (or at the given time)
    python3 tools/pending.py setthumb <slug> <jpg>      # replace the cover (tools/thumb.py) without re-rendering
    python3 tools/pending.py remove <slug>              # after a successful upload

Nothing is uploaded to YouTube until the owner approves it ("approved": true).
"""
import json, os, shutil, subprocess, sys, tempfile

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BRANCH = 'pending-videos'


def git(*a, cwd=None, check=True):
    return subprocess.run(['git', *a], cwd=cwd, check=check, capture_output=True, text=True)


def checkout():
    url = os.environ.get('PENDING_REMOTE_URL') or git('remote', 'get-url', 'origin', cwd=REPO).stdout.strip()
    d = tempfile.mkdtemp(prefix='pending-')
    r = git('clone', '-q', '--depth', '1', '--branch', BRANCH, url, d, check=False)
    if r.returncode != 0:  # branch does not exist yet
        shutil.rmtree(d)
        os.makedirs(d)
        git('init', '-q', cwd=d)
        git('remote', 'add', 'origin', url, cwd=d)
        json.dump([], open(os.path.join(d, 'pending.json'), 'w'))
    return d


def load(d):
    p = os.path.join(d, 'pending.json')
    return json.load(open(p)) if os.path.exists(p) else []


def publish(d, items, msg):
    json.dump(items, open(os.path.join(d, 'pending.json'), 'w'), indent=1, ensure_ascii=False)
    keep = {'pending.json'} | {i['file'] for i in items} | {i['file'].replace('.mp4', '.md') for i in items} | \
        {i['file'].replace('.mp4', '-small.mp4') for i in items} | {i['file'].replace('.mp4', '-thumb.jpg') for i in items}
    for f in os.listdir(d):
        if f != '.git' and f not in keep:
            os.remove(os.path.join(d, f))
    git('checkout', '-q', '--orphan', 'tmp-pending', cwd=d)
    git('add', '-A', cwd=d)
    git('-c', 'user.name=GeoTale Motion', '-c', 'user.email=velinazim0776@gmail.com', 'commit', '-q', '--allow-empty', '-m', msg, cwd=d)
    r = git('push', '-q', '--force', 'origin', f'HEAD:{BRANCH}', cwd=d, check=False)
    if r.returncode != 0:
        sys.exit('push failed: ' + r.stderr)


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'list'
    d = checkout()
    items = load(d)
    if cmd == 'list':
        print(json.dumps(items, indent=1, ensure_ascii=False) if items else 'no pending videos')
    elif cmd == 'add':
        ep = sys.argv[2].rstrip('/')
        slug = os.path.basename(ep)
        meta = json.load(open(f'{ep}/episode.json')) if os.path.exists(f'{ep}/episode.json') else {}
        title = ''
        if os.path.exists(f'{ep}/upload.md'):
            for ln in open(f'{ep}/upload.md'):
                if ln.lower().startswith('title:'):
                    title = ln.split(':', 1)[1].strip()
        # full-quality file for the YouTube API (if it fits GitHub's 100 MB file limit) + the <10 MB copy for Chrome
        full = f'{ep}/short.mp4' if os.path.exists(f'{ep}/short.mp4') and os.path.getsize(f'{ep}/short.mp4') < 95e6 else f'{ep}/upload.mp4'
        shutil.copy(full, os.path.join(d, f'{slug}.mp4'))
        shutil.copy(f'{ep}/upload.mp4', os.path.join(d, f'{slug}-small.mp4'))
        if os.path.exists(f'{ep}/upload.md'):
            shutil.copy(f'{ep}/upload.md', os.path.join(d, f'{slug}.md'))
        if os.path.exists(f'{ep}/thumb.jpg'):
            shutil.copy(f'{ep}/thumb.jpg', os.path.join(d, f'{slug}-thumb.jpg'))
        items = [i for i in items if i['slug'] != slug] + [{
            'slug': slug, 'type': meta.get('format', 'short'), 'title': title,
            'date': slug[:10], 'file': f'{slug}.mp4',
            **({'parts': f'long-{slug}'} if meta.get('format') == 'long' else {}),
            **({'playlist': meta['playlist']} if meta.get('playlist') else {})}]
        publish(d, items, f'add {slug}')
        print('pending:', [i['slug'] for i in items])
    elif cmd == 'get':
        slug, out = sys.argv[2], sys.argv[3]
        os.makedirs(out, exist_ok=True)
        it = next(i for i in items if i['slug'] == slug)
        small = os.path.join(d, it['file'].replace('.mp4', '-small.mp4'))
        src = small if (os.path.exists(small) and '--full' not in sys.argv) else os.path.join(d, it['file'])
        shutil.copy(src, os.path.join(out, it['file']))  # Chrome route gets the <10 MB copy
        md = os.path.join(d, it['file'].replace('.mp4', '.md'))
        if os.path.exists(md):
            shutil.copy(md, os.path.join(out, os.path.basename(md)))
        print(os.path.join(out, it['file']))
    elif cmd == 'approve':
        slug = sys.argv[2]
        it = next((i for i in items if i['slug'] == slug), None)
        if not it:
            sys.exit(f'{slug} is not pending')
        it['approved'] = True
        if len(sys.argv) > 3:
            it['at'] = sys.argv[3]
        publish(d, items, f'approve {slug}')
        print('approved:', slug, it.get('at', '(1 h after upload)'))
    elif cmd == 'setthumb':  # replace only the cover of a pending video (no re-render)
        slug, jpg = sys.argv[2], sys.argv[3]
        it = next((i for i in items if i['slug'] == slug), None)
        if not it:
            sys.exit(f'{slug} is not pending')
        shutil.copy(jpg, os.path.join(d, it['file'].replace('.mp4', '-thumb.jpg')))
        publish(d, items, f'thumb {slug}')
        print('thumbnail set:', slug)
    elif cmd == 'remove':
        slug = sys.argv[2]
        items = [i for i in items if i['slug'] != slug]
        publish(d, items, f'remove {slug}')
        print('pending:', [i['slug'] for i in items])
    shutil.rmtree(d, ignore_errors=True)


if __name__ == '__main__':
    main()
