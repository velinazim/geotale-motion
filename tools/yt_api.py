#!/usr/bin/env python3
"""YouTube API actions for GeoTale Motion, run by GitHub Actions (never by hand with real secrets in chat).

Credentials come only from environment variables set from GitHub Secrets:
  YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN
(scopes: youtube.upload, youtube, yt-analytics.readonly)

    python3 tools/yt_api.py upload  <pending_dir> <repo_dir>   # upload APPROVED pending videos: private + scheduled
    python3 tools/yt_api.py analytics <repo_dir>               # write analytics/<date>.json
    python3 tools/yt_api.py comments <repo_dir>                # write comments/latest.json (requests/comments/*.json)
    python3 tools/yt_api.py publish <repo_dir>                 # make videos in requests/publish/*.json public
    python3 tools/yt_api.py thumb <video_id> <jpg> <repo_dir>  # set the cover of an uploaded video (tools/thumbs_job.py)
                                                                 # (or schedule them, when the request has "at")

Owner's rule: a video is uploaded only after he approved it ("yayınla" → `tools/pending.py approve <slug>`, which sets
"approved": true in pending.json). It is uploaded PRIVATE with publishAt = upload time + 1 hour, so YouTube makes it
public on its own one hour later; an "at" (UTC ISO) on the item, set when he names a time, is used instead if it is
at least 15 minutes ahead. Unapproved items stay on the pending-videos branch untouched.
Playlists: an episode.json "playlist" name (carried in pending.json) adds the video to that playlist, creating it
  (public, empty) the first time.
"""
import datetime as dt, json, os, re, sys, time
import requests

TOKEN_URL = 'https://oauth2.googleapis.com/token'
API = 'https://www.googleapis.com/youtube/v3'
UPLOAD = 'https://www.googleapis.com/upload/youtube/v3/videos'
PARTS_URL = 'https://github.com/velinazim/geotale-motion'
ANALYTICS = 'https://youtubeanalytics.googleapis.com/v2/reports'


def token():
    for k in ('YT_CLIENT_ID', 'YT_CLIENT_SECRET', 'YT_REFRESH_TOKEN'):
        if not os.environ.get(k):
            sys.exit(f'missing secret {k} — see SETUP_YOUTUBE_API.md')
    r = requests.post(TOKEN_URL, data={'client_id': os.environ['YT_CLIENT_ID'], 'client_secret': os.environ['YT_CLIENT_SECRET'],
                                       'refresh_token': os.environ['YT_REFRESH_TOKEN'], 'grant_type': 'refresh_token'}, timeout=30)
    if r.status_code != 200:
        sys.exit(f'token refresh failed ({r.status_code}): {r.text[:300]}')
    return r.json()['access_token']


def H(tok):
    return {'Authorization': f'Bearer {tok}'}


def parse_md(path):
    """upload.md → title, description, tags."""
    txt = open(path, encoding='utf-8').read()
    title = re.search(r'^Title:\s*(.+)$', txt, re.M)
    tags = re.search(r'^Tags:\s*(.+)$', txt, re.M)
    desc = re.search(r'^Description:\s*\n(.*?)(?=^\s*(Tags:|Link:)|\Z)', txt, re.M | re.S)
    return (title.group(1).strip() if title else 'Untitled',
            desc.group(1).strip() if desc else '',
            [t.strip() for t in tags.group(1).split(',') if t.strip()] if tags else [])


def load_schedule(repo):
    p = os.path.join(repo, 'config', 'auto_schedule')
    if not os.path.exists(p):
        return None
    try:
        cfg = json.load(open(p))
    except Exception:
        cfg = {}
    cfg.setdefault('slots_utc', ['20:45'])
    cfg.setdefault('min_lead_minutes', 45)
    return cfg


def next_slot(cfg, taken, now=None):
    """First slot time (UTC) at least min_lead_minutes away whose calendar day has no video scheduled yet."""
    now = now or dt.datetime.now(dt.timezone.utc)
    taken_days = {t[:10] for t in taken if t}
    for day in range(0, 30):
        d = (now + dt.timedelta(days=day)).date()
        slots = cfg['slots_utc']
        every = cfg.get('explore_every') or 0
        if cfg.get('explore_slot_utc') and every and d.toordinal() % every == 0:
            slots = [cfg['explore_slot_utc']]  # test day: a different hour, so the channel keeps learning
        for hm in sorted(slots):
            h, m = map(int, hm.split(':'))
            at = dt.datetime(d.year, d.month, d.day, h, m, tzinfo=dt.timezone.utc)
            if at < now + dt.timedelta(minutes=cfg['min_lead_minutes']):
                continue
            if at.date().isoformat() in taken_days:
                continue
            return at.strftime('%Y-%m-%dT%H:%M:%SZ')
    return None


def add_to_playlist(tok, vid, name, cache):
    """Find (or create) the channel's playlist called `name` and add the video. Returns a status string."""
    if name not in cache:
        page = None
        while True:
            r = requests.get(f'{API}/playlists', params={'part': 'snippet', 'mine': 'true', 'maxResults': 50,
                             **({'pageToken': page} if page else {})}, headers=H(tok), timeout=30).json()
            for p in r.get('items', []):
                cache.setdefault(p['snippet']['title'], p['id'])
            page = r.get('nextPageToken')
            if not page:
                break
    if name not in cache:
        r = requests.post(f'{API}/playlists', params={'part': 'snippet,status'}, headers={**H(tok), 'Content-Type': 'application/json'},
                          data=json.dumps({'snippet': {'title': name[:150], 'description': f'{name} — animated geography from GeoTale Motion.',
                                                       'defaultLanguage': 'en'}, 'status': {'privacyStatus': 'public'}}), timeout=30)
        if r.status_code != 200:
            return f'playlist not created ({r.status_code}): {r.text[:200]}'
        cache[name] = r.json()['id']
    r = requests.post(f'{API}/playlistItems', params={'part': 'snippet'}, headers={**H(tok), 'Content-Type': 'application/json'},
                      data=json.dumps({'snippet': {'playlistId': cache[name], 'resourceId': {'kind': 'youtube#video', 'videoId': vid}}}), timeout=30)
    return 'added' if r.status_code == 200 else f'not added ({r.status_code}): {r.text[:200]}'


def upload_one(tok, video, title, desc, tags, publish_at=None):
    meta = {'snippet': {'title': title[:100], 'description': desc[:5000], 'tags': tags[:30], 'categoryId': '27',
                        'defaultLanguage': 'en', 'defaultAudioLanguage': 'en'},
            'status': {'privacyStatus': 'private', 'selfDeclaredMadeForKids': False, 'embeddable': True}}
    if publish_at:
        meta['status']['publishAt'] = publish_at
    size = os.path.getsize(video)
    r = requests.post(f'{UPLOAD}?uploadType=resumable&part=snippet,status', headers={**H(tok), 'Content-Type': 'application/json',
                      'X-Upload-Content-Type': 'video/mp4', 'X-Upload-Content-Length': str(size)}, data=json.dumps(meta), timeout=60)
    if r.status_code != 200:
        raise RuntimeError(f'start upload {r.status_code}: {r.text[:300]}')
    url = r.headers['Location']
    for attempt in range(5):
        with open(video, 'rb') as f:
            r = requests.put(url, headers={'Content-Type': 'video/mp4', 'Content-Length': str(size)}, data=f, timeout=1800)
        if r.status_code in (200, 201):
            return r.json()['id']
        if r.status_code in (500, 502, 503, 504):
            time.sleep(10 * (attempt + 1))
            continue
        raise RuntimeError(f'upload {r.status_code}: {r.text[:300]}')
    raise RuntimeError('upload failed after retries')


def cmd_upload(pending_dir, repo):
    tok = token()
    pj = os.path.join(pending_dir, 'pending.json')
    items = json.load(open(pj)) if os.path.exists(pj) else []
    log_path = os.path.join(repo, 'uploads.json')
    log = json.load(open(log_path)) if os.path.exists(log_path) else []
    left = []
    playlists = {}
    for it in items:
        if not it.get('approved'):
            left.append(it)
            continue
        video = os.path.join(pending_dir, it['file'])
        md = os.path.join(pending_dir, it['file'].replace('.mp4', '.md'))
        try:
            title, desc, tags = parse_md(md)
            if it.get('parts'):  # long video: full-quality file lies on its own branch in <95 MB parts
                import glob, subprocess, tempfile
                d = tempfile.mkdtemp()
                subprocess.run(['git', 'clone', '-q', '--depth', '1', '--branch', it['parts'], PARTS_URL, d], check=True)
                parts = sorted(glob.glob(os.path.join(d, it['slug'] + '.mp4.part*')))
                if not parts:
                    raise RuntimeError('no video parts on ' + it['parts'])
                video = os.path.join(d, 'full.mp4')
                with open(video, 'wb') as o:
                    for q in parts:
                        o.write(open(q, 'rb').read())
                print('full-quality file', os.path.getsize(video) // 10**6, 'MB')
            now = dt.datetime.utcnow().replace(microsecond=0)
            publish_at = (now + dt.timedelta(hours=1)).isoformat() + 'Z'
            if it.get('at'):
                want = dt.datetime.fromisoformat(it['at'].replace('Z', ''))
                if want >= now + dt.timedelta(minutes=15):
                    publish_at = want.isoformat(timespec='seconds') + 'Z'
            vid = upload_one(tok, video, title, desc, tags, publish_at)
            thumb = os.path.join(pending_dir, it['file'].replace('.mp4', '-thumb.jpg'))
            thumb_status = None
            if os.path.exists(thumb):
                with open(thumb, 'rb') as f:
                    tr = requests.post(f'https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId={vid}',
                                       headers={**H(tok), 'Content-Type': 'image/jpeg'}, data=f.read(), timeout=120)
                thumb_status = 'set' if tr.status_code == 200 else f'not set ({tr.status_code}): {tr.text[:200]}'
                print('thumbnail', it['slug'], thumb_status)
            link = f'https://youtube.com/shorts/{vid}' if it.get('type', 'short') == 'short' else f'https://youtu.be/{vid}'
            pl_status = add_to_playlist(tok, vid, it['playlist'], playlists) if it.get('playlist') else None
            if pl_status:
                print('playlist', it['slug'], it['playlist'], pl_status)
            log.append({'slug': it['slug'], 'id': vid, 'link': link, 'type': it.get('type', 'short'), 'title': title,
                        'uploaded_at': dt.datetime.utcnow().isoformat(timespec='seconds') + 'Z',
                        'visibility': 'scheduled' if publish_at else 'private',
                        **({'scheduled_for': publish_at, 'published_at': publish_at} if publish_at else {}),
                        'thumbnail': thumb_status, **({'playlist': it['playlist'], 'playlist_status': pl_status} if pl_status else {})})
            # put the link on the topic line
            tp = os.path.join(repo, 'topics.md')
            if os.path.exists(tp):
                t = open(tp, encoding='utf-8').read()
                t = re.sub(r'(\[x\][^\n]*' + re.escape(it['slug'][:10]) + r'[^\n]*?)pending', r'\g<1>' + link +
                           (f' (scheduled {publish_at})' if publish_at else ' (private)'), t, count=1)
                open(tp, 'w', encoding='utf-8').write(t)
            print('uploaded', it['slug'], link)
        except Exception as e:  # keep it pending, try again next run
            print('FAILED', it['slug'], e)
            left.append(it)
    json.dump(log, open(log_path, 'w'), indent=1, ensure_ascii=False)
    json.dump(left, open(pj, 'w'), indent=1, ensure_ascii=False)
    for f in os.listdir(pending_dir):
        if f.endswith(('.mp4', '.md')) and f.rsplit('.', 1)[0] not in {i['slug'] for i in left}:
            os.remove(os.path.join(pending_dir, f))
    print('still pending:', [i['slug'] for i in left])


def cmd_analytics(repo):
    tok = token()
    today = dt.date.today()
    ch = requests.get(f'{API}/channels', params={'part': 'snippet,statistics,contentDetails', 'mine': 'true'}, headers=H(tok), timeout=30).json()
    c = ch['items'][0]
    uploads = c['contentDetails']['relatedPlaylists']['uploads']
    ids, page = [], None
    while True:
        p = requests.get(f'{API}/playlistItems', params={'part': 'contentDetails', 'playlistId': uploads, 'maxResults': 50,
                         **({'pageToken': page} if page else {})}, headers=H(tok), timeout=30).json()
        ids += [i['contentDetails']['videoId'] for i in p.get('items', [])]
        page = p.get('nextPageToken')
        if not page or len(ids) >= 200:
            break
    vids = []
    for k in range(0, len(ids), 50):
        v = requests.get(f'{API}/videos', params={'part': 'snippet,statistics,status,contentDetails', 'id': ','.join(ids[k:k + 50])},
                         headers=H(tok), timeout=30).json()
        for x in v.get('items', []):
            dur = x['contentDetails'].get('duration', '')
            m = re.match(r'PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?', dur)
            secs = (int(m.group(1) or 0) * 3600 + int(m.group(2) or 0) * 60 + int(m.group(3) or 0)) if m else None
            st = x.get('statistics', {})
            vids.append({'id': x['id'], 'title': x['snippet']['title'], 'published': x['snippet'].get('publishedAt'),
                         'visibility': x['status'].get('privacyStatus'), 'scheduled': x['status'].get('publishAt'),
                         'type': 'short' if secs is not None and secs <= 180 else 'long', 'duration_s': secs,
                         'views': int(st.get('viewCount', 0)), 'likes': int(st.get('likeCount', 0)), 'comments': int(st.get('commentCount', 0))})
    # retention / watch time per video, last 28 days (YouTube Analytics API; data lags ~2 days)
    start = (today - dt.timedelta(days=28)).isoformat()
    rep = requests.get(ANALYTICS, params={'ids': 'channel==MINE', 'startDate': start, 'endDate': today.isoformat(),
                       'metrics': 'views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,subscribersGained',
                       'dimensions': 'video', 'sort': '-views', 'maxResults': 50}, headers=H(tok), timeout=30)
    per = {}
    if rep.status_code == 200:
        cols = [h['name'] for h in rep.json().get('columnHeaders', [])]
        for row in rep.json().get('rows', []):
            d = dict(zip(cols, row))
            per[d['video']] = d
    tot = requests.get(ANALYTICS, params={'ids': 'channel==MINE', 'startDate': start, 'endDate': today.isoformat(),
                       'metrics': 'views,estimatedMinutesWatched,subscribersGained,subscribersLost'}, headers=H(tok), timeout=30)
    totals = {}
    if tot.status_code == 200 and tot.json().get('rows'):
        cols = [h['name'] for h in tot.json()['columnHeaders']]
        totals = dict(zip(cols, tot.json()['rows'][0]))
    # where the audience is (last 28 days) — tools/best_slot.py turns this into the publish time
    geo = requests.get(ANALYTICS, params={'ids': 'channel==MINE', 'startDate': start, 'endDate': today.isoformat(),
                       'metrics': 'views', 'dimensions': 'country', 'sort': '-views', 'maxResults': 50}, headers=H(tok), timeout=30)
    countries = {}
    if geo.status_code == 200:
        for row in geo.json().get('rows', []) or []:
            countries[row[0]] = row[1]
    for v in vids:
        if v['id'] in per:
            p = per[v['id']]
            v.update({'views_28d': p.get('views'), 'watch_min_28d': p.get('estimatedMinutesWatched'),
                      'avg_view_s': p.get('averageViewDuration'), 'avg_view_pct': p.get('averageViewPercentage'),
                      'subs_gained_28d': p.get('subscribersGained')})
    out = {'date': today.isoformat(), 'taken_at': dt.datetime.utcnow().isoformat(timespec='seconds') + 'Z', 'source': 'YouTube Data API + YouTube Analytics API (GitHub Actions)',
           'channel': {'title': c['snippet']['title'], 'subscribers': int(c['statistics'].get('subscriberCount', 0)),
                       'total_views': int(c['statistics'].get('viewCount', 0)), 'videos': int(c['statistics'].get('videoCount', 0)),
                       'last_28d': totals, 'countries_28d': countries, 'analytics_note': 'Analytics API numbers lag about 2 days behind'},
           'videos': sorted(vids, key=lambda v: v.get('published') or '', reverse=True)}
    os.makedirs(os.path.join(repo, 'analytics'), exist_ok=True)
    json.dump(out, open(os.path.join(repo, 'analytics', f'{today.isoformat()}.json'), 'w'), indent=1, ensure_ascii=False)
    print('analytics written', today, len(vids), 'videos')


def cmd_publish(repo):
    tok = token()
    rd = os.path.join(repo, 'requests', 'publish')
    done = os.path.join(repo, 'requests', 'done')
    os.makedirs(done, exist_ok=True)
    log_path = os.path.join(repo, 'uploads.json')
    log = json.load(open(log_path)) if os.path.exists(log_path) else []
    for f in sorted(os.listdir(rd)) if os.path.isdir(rd) else []:
        if not f.endswith('.json'):
            continue
        req = json.load(open(os.path.join(rd, f)))
        results = []
        for vid in req.get('video_ids', []):
            cur = requests.get(f'{API}/videos', params={'part': 'status', 'id': vid}, headers=H(tok), timeout=30).json()
            if not cur.get('items'):
                results.append({'id': vid, 'ok': False, 'error': 'not found'}); continue
            status = cur['items'][0]['status']
            status = {k: status[k] for k in ('embeddable', 'license', 'publicStatsViewable', 'selfDeclaredMadeForKids') if k in status}
            at = req.get('at')
            if at:  # schedule instead of publishing now (only possible while the video is still private)
                status['privacyStatus'] = 'private'
                status['publishAt'] = at
            else:
                status['privacyStatus'] = 'public'
            r = requests.put(f'{API}/videos', params={'part': 'status'}, headers={**H(tok), 'Content-Type': 'application/json'},
                             data=json.dumps({'id': vid, 'status': status}), timeout=30)
            ok = r.status_code == 200
            results.append({'id': vid, 'ok': ok, **({} if ok else {'error': r.text[:300]})})
            for e in log:
                if e['id'] == vid and ok:
                    e['visibility'] = 'scheduled' if at else 'public'
                    e['published_at'] = at or dt.datetime.utcnow().isoformat(timespec='seconds') + 'Z'
                    if at:
                        e['scheduled_for'] = at
        cache = {}
        for vid, name in (req.get('playlists') or {}).items():   # {"playlists": {"<video id>": "<series>"}} (17 Dec 2026)
            st = add_to_playlist(tok, vid, name, cache)
            results.append({'id': vid, 'playlist': name, 'result': st})
            for e in log:
                if e['id'] == vid:
                    e['playlist'] = name
        req['results'] = results
        json.dump(req, open(os.path.join(done, f), 'w'), indent=1)
        os.remove(os.path.join(rd, f))
        print('publish request', f, results)
    json.dump(log, open(log_path, 'w'), indent=1, ensure_ascii=False)


def cmd_crosslink(repo):
    """config/crosslinks.json: [{"short": "<id>", "long": "<id>", "label": "Full story"}] → first line of the Short's
    description becomes `▶ <label>: https://youtu.be/<long>` (idempotent; replaces an earlier crosslink line).
    A long video can also be given as "back": the long video gets `▶ Short version: ...` the same way."""
    tok = token()
    path = os.path.join(repo, 'config', 'crosslinks.json')
    items = json.load(open(path)) if os.path.exists(path) else []
    marker = '\u25b6 '
    for it in items:
        for src, dst, label in ((it.get('short'), it.get('long'), it.get('label', 'Full story')),
                                (it.get('long') if it.get('back') else None, it.get('short'), it.get('back_label', 'Short version'))):
            if not src or not dst:
                continue
            cur = requests.get(f'{API}/videos', params={'part': 'snippet', 'id': src}, headers=H(tok), timeout=30).json()
            if not cur.get('items'):
                print('crosslink', src, 'not found'); continue
            sn = cur['items'][0]['snippet']
            lines = [l for l in sn.get('description', '').split('\n') if not l.startswith(marker + label)]
            new = f'{marker}{label}: https://youtu.be/{dst}'
            desc = '\n'.join([new, ''] + lines).replace('\n\n\n', '\n\n')
            if sn.get('description', '').startswith(new):
                print('crosslink', src, 'already set'); continue
            body = {'id': src, 'snippet': {'title': sn['title'], 'description': desc[:5000], 'categoryId': sn['categoryId'],
                    **({'tags': sn['tags']} if sn.get('tags') else {}),
                    **({'defaultLanguage': sn['defaultLanguage']} if sn.get('defaultLanguage') else {})}}
            r = requests.put(f'{API}/videos', params={'part': 'snippet'}, headers={**H(tok), 'Content-Type': 'application/json'},
                             data=json.dumps(body), timeout=30)
            print('crosslink', src, '->', dst, r.status_code, '' if r.status_code == 200 else r.text[:200])


def cmd_comments(repo):
    """Write comments/latest.json: recent comment threads (with replies) on the channel's videos; clears requests/comments."""
    tok = token()
    ch = requests.get(f'{API}/channels', params={'part': 'id', 'mine': 'true'}, headers=H(tok), timeout=30).json()
    cid = ch['items'][0]['id']
    r = requests.get(f'{API}/commentThreads', params={'part': 'snippet,replies', 'allThreadsRelatedToChannelId': cid,
                     'maxResults': 50, 'order': 'time', 'textFormat': 'plainText'}, headers=H(tok), timeout=30)
    out = []
    for it in r.json().get('items', []):
        top = it['snippet']['topLevelComment']['snippet']
        out.append({'thread_id': it['id'], 'video_id': it['snippet'].get('videoId'), 'author': top.get('authorDisplayName'),
                    'text': top.get('textDisplay'), 'likes': top.get('likeCount', 0), 'at': top.get('publishedAt'),
                    'replies': [{'author': x['snippet'].get('authorDisplayName'), 'text': x['snippet'].get('textDisplay'),
                                 'at': x['snippet'].get('publishedAt')} for x in it.get('replies', {}).get('comments', [])]})
    os.makedirs(os.path.join(repo, 'comments'), exist_ok=True)
    json.dump({'fetched_at': dt.datetime.utcnow().isoformat(timespec='seconds') + 'Z', 'status': r.status_code,
               **({} if r.status_code == 200 else {'error': r.text[:300]}), 'comments': out},
              open(os.path.join(repo, 'comments', 'latest.json'), 'w'), indent=1, ensure_ascii=False)
    rd = os.path.join(repo, 'requests', 'comments')
    for f in os.listdir(rd) if os.path.isdir(rd) else []:
        os.remove(os.path.join(rd, f))
    print('comments fetched', len(out))


def set_thumb(tok, vid, jpg):
    with open(jpg, 'rb') as f:
        tr = requests.post(f'https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId={vid}',
                           headers={**H(tok), 'Content-Type': 'image/jpeg'}, data=f.read(), timeout=120)
    return 'set' if tr.status_code == 200 else f'not set ({tr.status_code}): {tr.text[:200]}'


def cmd_thumb(vid, jpg, repo):
    st = set_thumb(token(), vid, jpg)
    log_path = os.path.join(repo, 'uploads.json')
    log = json.load(open(log_path))
    for e in log:
        if e['id'] == vid:
            e['thumbnail'] = st
    json.dump(log, open(log_path, 'w'), indent=1, ensure_ascii=False)
    print('thumbnail', vid, st)
    return st


if __name__ == '__main__':
    c = sys.argv[1]
    if c == 'upload':
        cmd_upload(sys.argv[2], sys.argv[3])
    elif c == 'analytics':
        cmd_analytics(sys.argv[2])
    elif c == 'publish':
        cmd_publish(sys.argv[2])
    elif c == 'crosslink':
        cmd_crosslink(sys.argv[2])
    elif c == 'comments':
        cmd_comments(sys.argv[2])
    elif c == 'thumb':
        cmd_thumb(sys.argv[2], sys.argv[3], sys.argv[4])
