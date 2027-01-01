#!/usr/bin/env python3
"""Put a finished long video (branch long-<slug>, in parts) into the pending list and make the phone copy for the owner.

    python3 tools/long_pending.py <slug> <out_dir> [--no-add]

Writes <out_dir>/<title>.mp4 (<90 MB, to send to the owner) and <title> kapak.jpg. Nothing goes to YouTube: after the
owner says "yayınla" run `tools/pending.py approve`; the upload then takes the full-quality parts from the branch.
"""
import glob, os, re, shutil, subprocess, sys, tempfile

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
slug, out = sys.argv[1], sys.argv[2]
ep = os.path.join(REPO, 'episodes', slug)
title = re.search(r'^Title:\s*(.+)$', open(f'{ep}/upload.md', encoding='utf-8').read(), re.M).group(1)
name = re.sub(r'[^\w .-]', '', title).strip()
url = subprocess.run(['git', 'remote', 'get-url', 'origin'], cwd=REPO, capture_output=True, text=True, check=True).stdout.strip()
d = tempfile.mkdtemp()
subprocess.run(['git', 'clone', '-q', '--depth', '1', '--branch', f'long-{slug}', url, d + '/b'], check=True)
parts = sorted(glob.glob(f'{d}/b/{slug}.mp4.part*'))
assert parts, 'no video parts'
with open(d + '/full.mp4', 'wb') as o:
    for p in parts:
        o.write(open(p, 'rb').read())
w = f'{d}/{slug}'; os.makedirs(w); os.makedirs(out, exist_ok=True)
import imageio_ffmpeg
for crf in ('27', '30', '33'):
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-v', 'error', '-y', '-i', d + '/full.mp4', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', crf,
                    '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', w + '/upload.mp4'], check=True)
    if os.path.getsize(w + '/upload.mp4') < 90e6:
        break
else:
    sys.exit('phone copy is still over 90 MB')
shutil.copy(f'{d}/b/{slug}-thumb.jpg', w + '/thumb.jpg')
for f in ('upload.md', 'episode.json'):
    shutil.copy(f'{ep}/{f}', w)
shutil.copy(w + '/upload.mp4', f'{out}/{name}.mp4'); shutil.copy(w + '/thumb.jpg', f'{out}/{name} kapak.jpg')
if '--no-add' not in sys.argv:
    subprocess.run([sys.executable, f'{REPO}/tools/pending.py', 'add', w], check=True)
print(f'{out}/{name}.mp4', os.path.getsize(w + '/upload.mp4') // 10**6, 'MB')
shutil.rmtree(d)
