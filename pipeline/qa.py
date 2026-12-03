"""Quality checks on a finished render (the owner's rule for every video):
1. every frame vs its neighbours → frames the browser drew half-finished are re-rendered as stills and swapped in;
2. evenly spaced frames → one contact sheet (out/<slug>-sheet.jpg) to look at;
3. narration transcribed (Whisper via sherpa-onnx) and compared word by word with script.json.
Writes out/<slug>-qa.json.
"""
import glob, json, os, re, shutil, subprocess, sys
import numpy as np
from PIL import Image
from common import ROOT, ENGINE, OUT, WORK, EPSRC, ep_dir, models, run

# number words / units that Whisper writes as digits or abbreviations: not errors
SKIP = set('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen '
           'eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million billion '
           'percent kilometers kilometer meters meter miles mile and'.split())


def small_frames(video, d):
    shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    run(['ffmpeg', '-v', 'error', '-i', video, '-vf', 'scale=108:192', f'{d}/%05d.png'])
    return [np.asarray(Image.open(f).convert('L'), float) for f in sorted(glob.glob(f'{d}/*.png'))]


def glitches(A):
    bad = []
    for i in range(1, len(A) - 1):
        d1 = np.abs(A[i] - A[i - 1]).mean(); d2 = np.abs(A[i] - A[i + 1]).mean(); d0 = np.abs(A[i - 1] - A[i + 1]).mean()
        if min(d1, d2) > 4 and d0 < min(d1, d2) * 0.6:
            bad.append(i)
    return bad


def fix_frames(video, bundle, bad):
    """Re-render bad frames as stills and rebuild the video from a JPEG sequence (keeps audio)."""
    fd = os.path.join(WORK, 'allframes'); shutil.rmtree(fd, ignore_errors=True); os.makedirs(fd)
    run(['ffmpeg', '-v', 'error', '-i', video, '-q:v', '1', '-start_number', '0', f'{fd}/%05d.jpg'])
    for f in bad:
        png = os.path.join(WORK, f'still_{f}.png')
        run(['npx', 'remotion', 'still', bundle, 'Episode', png, f'--frame={f}', '--log=error'], cwd=ENGINE)
        Image.open(png).convert('RGB').save(f'{fd}/{f:05d}.jpg', quality=97)
    tmp = video.replace('.mp4', '.fix.mp4')
    run(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-start_number', '0', '-i', f'{fd}/%05d.jpg', '-i', video,
         '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p',
         '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-c:a', 'copy', '-shortest',
         '-movflags', '+faststart', tmp])
    os.replace(tmp, video); shutil.rmtree(fd)


def sheet(video, out):
    run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-vf', 'fps=1/2.5,scale=180:320,tile=10x3', '-frames:v', '1', out])


def norm(x):
    return re.sub(r'[^a-z0-9 ]', '', x.lower().replace('-', ' ')).split()


def transcript_check(video, slug):
    import sherpa_onnx, soundfile as sf
    wd = models()
    rec = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=f'{wd}/base.en-encoder.int8.onnx', decoder=f'{wd}/base.en-decoder.int8.onnx',
                                                    tokens=f'{wd}/base.en-tokens.txt', num_threads=2)
    wav = os.path.join(WORK, 'qa.wav')
    run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-vn', '-ac', '1', '-ar', '16000', wav])
    a, _ = sf.read(wav, dtype='float32')
    T = json.load(open(os.path.join(EPSRC, 'timing.json')))
    diffs = []
    for s in T['sents']:
        st = rec.create_stream(); st.accept_waveform(16000, a[int(max(0, s['s'] - 0.1) * 16000):int((s['e'] + 0.15) * 16000)])
        rec.decode_stream(st); h = st.result.text.strip()
        ref, hyp = norm(s['text']), norm(h)
        # digits in the transcript vs words in the script are not errors: compare letters-only words
        r2 = [w for w in ref if not w.isdigit() and w not in SKIP]; h2 = [w for w in hyp if not any(c.isdigit() for c in w)]
        miss = [w for w in r2 if w not in h2]
        if len(miss) > max(1, len(r2) // 6):
            diffs.append({'i': s['i'], 'script': s['text'], 'heard': h, 'missing': miss})
    return diffs


def main(slug, video, bundle):
    q = {'slug': slug}
    A = small_frames(video, os.path.join(WORK, 'qa_frames'))
    bad = glitches(A); q['glitch_frames'] = bad
    if bad:
        fix_frames(video, bundle, bad)
        q['glitch_after_fix'] = glitches(small_frames(video, os.path.join(WORK, 'qa_frames')))
    sheet(video, os.path.join(OUT, f'{slug}-sheet.jpg'))
    q['transcript_issues'] = transcript_check(video, slug)
    q['frames'] = len(A)
    json.dump(q, open(os.path.join(OUT, f'{slug}-qa.json'), 'w'), indent=1)
    print(json.dumps(q, indent=1))


if __name__ == '__main__':
    main(*sys.argv[1:4])
