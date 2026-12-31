# GeoTale Motion

Animated geography Shorts pipeline (Sentinel-2 satellite maps + paper history maps + characters, Remotion).

- `RUNBOOK.md` — how a production run makes one episode (3 per week) and how "yayınla" works
- `docs/HOOKS.md` — hook/title rules · `docs/SCENE_GUIDE.md` — writing an episode Scene.tsx
- `episodes/<slug>/` — script.json, episode.json, Scene.tsx, geo_extra.py, upload.md, research.md
- `pipeline/build.py <slug>` — voice → captions → geography → Sentinel-2 mosaics → sound → render → QA
- Actions: **Render episode** (`requests/render/<slug>.json`), **Upload** (pending-videos branch → YouTube private),
  **Publish** (`requests/publish/*.json`)
- `SETUP_YOUTUBE_API.md` — one-time YouTube API setup (secrets YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN)

Satellite imagery: EOxCloudless 2016 by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016 & 2017),
CC BY 4.0 — credited in every video description. Borders: Natural Earth (public domain).

## Long videos (trial, 31 Dec 2026)
16:9 videos with their own pipeline: `pipeline/long.py`, `engine/src/index-long.ts`, workflow `render-long.yml` (start: `requests/long/<slug>.json`). First episode: `episodes/no-rivers/`. The finished file is on branch `long-<slug>` in 90 MB parts. Same rule as Shorts: nothing goes to YouTube before the owner says "yayınla".
