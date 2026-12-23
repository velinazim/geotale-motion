"""Lesotho: modern kingdom, the "Conquered Territory" (APPROXIMATE: the farmland west/north-west of the Caledon River
lost to the Orange Free State, Convention of Aliwal North 1869 - drawn as a ~0.5 deg strip of South Africa along
Lesotho's north-west border), the Caledon border line, and point markers."""
from shapely.geometry import Polygon, Point
from shapely.ops import unary_union


def extra(shapes, path, P):
    lso = shapes['LSO']
    zaf = shapes['ZAF']
    nw = Polygon([(26.2, -30.45), (27.55, -30.45), (28.0, -29.75), (29.05, -28.85), (29.05, -27.9), (26.2, -27.9)])
    strip = lso.buffer(0.5).difference(lso).intersection(zaf).intersection(nw)
    strip = max(getattr(strip, 'geoms', [strip]), key=lambda g: g.area)
    old = unary_union([lso, strip.buffer(0.002)]).buffer(0)
    line = lso.boundary.intersection(strip.buffer(0.02))
    segs = [g for g in getattr(line, 'geoms', [line]) if g.geom_type == 'LineString']
    coords = max(segs, key=lambda g: g.length).coords if segs else []
    d = {
        'LSO_M': path(lso),
        'CONQ': path(strip),
        'OLD': path(old),
        'CALEDON': 'M' + 'L'.join(f'{P.X(x):.4f},{P.Y(y):.4f}' for x, y in coords),
        'LSO_C': [round(lso.centroid.x, 3), round(lso.centroid.y, 3)],
        'CONQ_C': [round(strip.centroid.x, 3), round(strip.centroid.y, 3)],
        'LSO_B': [round(v, 3) for v in lso.bounds],
    }
    print('LSO bounds', d['LSO_B'], 'centroid', d['LSO_C'], 'conquered strip centroid', d['CONQ_C'], 'caledon pts', len(coords))
    return d
