#!/usr/bin/env python3
"""Cut the YouTube cover (thumbnail) out of the rendered video: one frame that shows what the Short is about.

    python3 tools/thumb.py <slug> <video.mp4> <out.jpg> [<seconds>]

The time comes from episodes/<slug>/episode.json "thumb_t" (seconds). Pick a moment where the map, the place name and
the key number/label are all on screen (usually the end of the hook). Default 3.5 s.
YouTube limit: JPEG, under 2 MB — quality is lowered until it fits.
"""
import json, os, subprocess, sys
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def main(slug, video, out, t=None):
    epf = os.path.join(ROOT, 'episodes', slug, 'episode.json')
    if t is None:
        t = json.load(open(epf)).get('thumb_t', 3.5) if os.path.exists(epf) else 3.5
    t = float(t)
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    if os.path.exists(out):
        os.remove(out)
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    for q in (2, 4, 6, 9, 13):
        subprocess.run([ff, '-y', '-loglevel', 'error', '-ss', f'{t:.3f}', '-i', video, '-frames:v', '1', '-q:v', str(q), out],
                       check=True)
        if not os.path.exists(out):
            sys.exit(f'thumb: no frame at {t:.2f}s (thumb_t beyond the video length?)')
        if os.path.getsize(out) < 1.9e6:
            break
    else:
        os.remove(out)
        sys.exit('thumb: frame too large for YouTube (2 MB) even at low quality')
    print(f'thumb: {out} at {t:.2f}s ({os.path.getsize(out) / 1e3:.0f} kB)')


if __name__ == '__main__':
    main(*sys.argv[1:5])
