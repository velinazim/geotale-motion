"""Alaska sale: Russia and the USA cross the 180° meridian, so geo.py's plain clip would split them.
Here Natural Earth 50m admin-0/admin-1 are re-read and every polygon east of 0° (Russia, the far Aleutians) is
shifted by -360°, so the Bering Strait is continuous in map units (lon0 = -160). Keys:
RUS (all of Russia, shifted), CAN, OTHER (rest of the world, shifted), USA48 (lower 48 + Hawaii dropped), AK (Alaska incl. Aleutians), points of interest."""
import json, os
from shapely.geometry import shape, box, Polygon, MultiPolygon
from shapely.affinity import translate
from common import WORK, NE_ADMIN0, NE_ADMIN1, fetch

PTS = {
    'SPB': (30.3 - 360, 59.94),        # St Petersburg (capital in 1867), shifted
    'MOSCOW': (37.62 - 360, 55.75),
    'SITKA': (-135.33, 57.05),
    'DC': (-77.04, 38.9),
    'NOME': (-165.41, 64.5),
    'PRUDHOE': (-148.34, 70.25),
    'DEZHNEV': (-169.65, 66.08),       # Cape Dezhnev (RU)
    'PWALES': (-168.08, 65.6),         # Cape Prince of Wales (US)
    'BIGDIO': (-169.06, 65.78),
    'LITDIO': (-168.93, 65.75),
}


def _shift(geom):
    polys = getattr(geom, 'geoms', [geom])
    out = []
    for p in polys:
        if p.geom_type != 'Polygon':
            continue
        if p.centroid.x > 0:
            p = translate(p, xoff=-360)
        out.append(p)
    return MultiPolygon(out) if len(out) > 1 else out[0]


def _shift_world(geom):
    # every other country: polygons east of 25°W move by -360°, so the map runs continuously from ~25°W
    # (shifted to -385) through Eurasia to the Americas (unshifted -180..-25)
    out = []
    for p in getattr(geom, 'geoms', [geom]):
        if p.geom_type != 'Polygon':
            continue
        out.append(translate(p, xoff=-360) if p.centroid.x > -25 else p)
    return out


def extra(shapes, path, P):
    d = {}
    g = json.load(open(fetch(NE_ADMIN0, os.path.join(WORK, 'ne50_admin0.geojson'))))
    other = []
    for f in g['features']:
        pr = f['properties']
        a = pr.get('ADM0_A3') or pr.get('ISO_A3')
        if a not in ('RUS', 'USA', 'CAN'):
            other += _shift_world(shape(f['geometry']))
        if a == 'CAN':
            d['CAN'] = path(shape(f['geometry']).simplify(0.04, preserve_topology=True))
        if a == 'RUS':
            s = _shift(shape(f['geometry'])).intersection(box(-340, 35, -160, 84)).simplify(0.03, preserve_topology=True)
            d['RUS'] = path(s)
        elif a == 'USA':
            s = _shift(shape(f['geometry']))
            ak = s.intersection(box(-195, 50, -129, 72))
            low = s.intersection(box(-130, 24, -60, 50))
            d['AK'] = path(ak.simplify(0.02, preserve_topology=True))
            d['USA48'] = path(low.simplify(0.03, preserve_topology=True))
    clip = box(-400, -60, -20, 84)
    o = MultiPolygon([p for p in other]).intersection(clip).simplify(0.06, preserve_topology=True)
    d['OTHER'] = path(o)
    d['PTS'] = PTS
    d['BORDER_LINE'] = 'M{:.4f},{:.4f}L{:.4f},{:.4f}'.format(P.X(-168.976), P.Y(65.0), P.X(-168.976), P.Y(66.6))
    return d
