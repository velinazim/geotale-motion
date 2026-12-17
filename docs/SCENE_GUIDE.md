# Writing an episode Scene.tsx

The engine (engine/) is a Remotion project. `pipeline/build.py` copies `episodes/<slug>/Scene.tsx` + generated data
into `engine/src/episode/` and renders composition "Episode" (1080×1920, 30 fps, length = narration + 0.3 s tail (episode.json "tail")).

Files available to the Scene (all in `./`): `timing.json` (sentence/word times), `captions.json`, `geo.json`
(SVG path strings in map units, keyed by ISO A3 / admin1 key / geo_extra keys), `s2.json` (satellite mosaics),
`bg.json` (ocean colour), `episode.json`. Static files via `staticFile()`: `mix.wav`, `grain.png`, `s2_<name>.jpg`.

From `../lib/kit`: `W, H, INK, makeProj, makeCam, Key, ramp, win, Mountain, Stamp, Label, Captions, SatImages,
starPts`. From `../lib/Character`: `Character`, `CHARS` (chileDip, argDip, chileSol, bolSol, peruSol — add new specs
in the episode file: skin, coat, trim, hat tophat|bicorne|kepi|none, hatColor, hair, mustache/beard, prop scroll|flag,
flag stripes + flagType h|v|chile).

Patterns (see episodes/chile-so-thin/Scene.tsx):
- Camera: `const cam = makeCam(KEYS, P)` with KEYS [{t, lon, lat, z}] at sentence boundaries from timing.json;
  z = pixels per map unit (≈ px per degree latitude). One `<svg viewBox>` from the camera draws the map; strokes use
  `vectorEffect="non-scaling-stroke"`. Screen position of a lon/lat: `S(lon, lat)`; place HTML overlays with `at()`.
- Satellite look: `<SatImages s2={s2} src={staticFile}/>` + thin white borders + neon region (wide blurred stroke
  with `filter=url(#neon)` + thin bright stroke) + hatch pattern fill. Paper look: beige land, sea #b7cdc6, brown
  borders, grain.png overlay, vignette. Crossfade satellite↔paper over ~0.8 s with a whoosh.
- Timing helpers: `ramp(t, a, b)` 0→1, `win(t, a, b, c, d)` fade in/out. Springs for pops.
- Overlays: Label (neon/serif text), Stamp (year), Mountain, rulers (SVG lines between S() points), icon badges,
  characters via `charBox(lon, lat, spec, start, end, {talking, mood, flip, size})`.
- Captions: `<Captions captions={captions} t={t}/>` at top 1240 — keep the band 1180–1420 free of other text.
- Keep everything inside x 40–1040 and y 180–1600 (YouTube UI covers the bottom ~300 px and the right edge).

Known renderer quirks: avoid emoji/unicode glyphs like ➜ (use SVG), avoid live SVG feTurbulence filters (use
grain.png); heavy SVG filters can leave half-drawn frames — pipeline/qa.py detects and re-renders them.

## Cold open (retention push, 17 Dec 2026)
- KEYS[0] starts 1.6× closer (or offset for a whip-pan) and eases to the hook framing by t = 0.7 s. Never a still
  first second.
- Hook badge: a big neon/stamp text (2-4 words or the key number, e.g. "NAVY · NO SEA", "4,300 km") centred around
  y 600-900, spring-pop at frame 0 (start already at ~60 % scale, not 0, so frame 0 shows it), hold until ~2.5 s,
  then shrink away. Pair it with an `sfx` impact at t = 0.
## Loop
- The last KEY (at timing.duration) equals KEYS[0]'s *settled* framing (the hook framing at t = 0.7 s) and the hook
  region glow / labels are back on; no fade to black, no end card. The last 0.3 s should look like frame 0 minus
  the badge so the replay feels continuous.
