"""One-off: build zones.json (Russia's 11 time zones, dissolved by current UTC offset, clipped to Natural Earth 50m
Russia) from timezone-boundary-builder (github.com/evansiroky/timezone-boundary-builder, ODbL, OSM data).
Polygons west of 168 W are shifted +360 so Chukotka stays continuous with the rest of Russia.
    python3 make_zones.py <combined.json> <ne_50m_admin_0_countries.geojson>"""
import json, sys, datetime, zoneinfo
from shapely.geometry import shape, box, mapping, MultiPolygon
from shapely.ops import unary_union
from shapely.affinity import translate

def shift(g):
    parts = []
    for p in getattr(g, 'geoms', [g]):
        if p.geom_type != 'Polygon': continue
        parts.append(translate(p, xoff=360) if p.centroid.x < -100 else p)
    return unary_union(parts)

tz = json.load(open(sys.argv[1])); ne = json.load(open(sys.argv[2]))
rus = next(shape(f['geometry']) for f in ne['features'] if (f['properties'].get('ADM0_A3') == 'RUS'))
rus = shift(rus)
# Crimea: Natural Earth 50m draws it inside RUS; we show Ukraine's internationally recognised borders, so the
# Europe/Simferopol zone polygon (Crimea + Sevastopol) is cut out of Russia.
crimea = next(shape(f['geometry']) for f in tz['features'] if f['properties']['tzid'] == 'Europe/Simferopol')
rus = rus.difference(crimea.buffer(0.02))
when = datetime.datetime(2026, 12, 28, 12, tzinfo=datetime.timezone.utc)
groups = {}
for f in tz['features']:
    i = f['properties']['tzid']
    if not i.startswith(('Europe/', 'Asia/')) or i == 'Europe/Simferopol': continue
    off = zoneinfo.ZoneInfo(i).utcoffset(when.replace(tzinfo=None)).total_seconds() / 3600
    g = shape(f['geometry'])
    if not g.intersects(box(19, 41, 180, 82)) and not g.intersects(box(-180, 60, -168, 72)): continue
    groups.setdefault(off, []).append(shift(g))
out = {}
for off, gs in sorted(groups.items()):
    z = unary_union(gs).buffer(0).intersection(rus)
    if z.area < 0.5: continue
    z = z.simplify(0.04, preserve_topology=True)
    z = MultiPolygon([p for p in getattr(z, 'geoms', [z]) if p.geom_type == 'Polygon' and p.area > 0.02])
    lp = z.representative_point() if True else None
    big = max(z.geoms, key=lambda p: p.area)
    out[str(int(off))] = {'geom': mapping(z), 'label': [round(big.representative_point().x, 2), round(big.representative_point().y, 2)], 'area': round(z.area, 1)}
    print(off, round(z.area, 1), out[str(int(off))]['label'])
cover = unary_union([shape(v['geom']) for v in out.values()]).area / rus.area
print('zones', len(out), 'cover of RUS', round(cover, 3))
out['RUS'] = {'geom': mapping(rus.simplify(0.04, preserve_topology=True))}
json.dump(out, open('zones.json', 'w'), separators=(',', ':'))
