"""Greenland vs Denmark: 50 true-size copies of Denmark (rotated on the sphere, so each drawn copy has Denmark's real
size at its latitude) spread over Greenland for the hook, plus the 1931 Norwegian claim in East Greenland
("Erik the Red's Land", roughly 71.5-75.67 N on the east coast; approximate, clipped from Greenland)."""
import math, os, sys
from shapely.geometry import box, Point
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sphere import rot_matrix, apply


def grid(grl, d_km):
    pts, lat = [], 59.8
    inner = grl.buffer(-0.6)
    while lat < 83.5:
        step = d_km / (111.0 * math.cos(math.radians(lat)))
        lon = -74.0 + (0 if int((lat - 59.8) / (d_km / 111.0)) % 2 == 0 else step / 2)
        while lon < -10:
            if inner.contains(Point(lon, lat)):
                pts.append((lon, lat))
            lon += step
        lat += d_km / 111.0
    return pts


def extra(shapes, path, P):
    grl = max(shapes['GRL'].geoms, key=lambda q: q.area) if hasattr(shapes['GRL'], 'geoms') else shapes['GRL']
    dnk = shapes['DNK'].intersection(box(7.5, 54.4, 13.0, 58.0)).simplify(0.03, preserve_topology=True)
    c = (dnk.centroid.x, dnk.centroid.y)
    d = 240.0
    pts = grid(grl, d)
    while len(pts) < 50:
        d -= 4
        pts = grid(grl, d)
    # keep 50 spread evenly over the list (south -> north order = pop order)
    idx = [round(i * (len(pts) - 1) / 49) for i in range(50)]
    pts = [pts[i] for i in idx]
    copies = [path(apply(rot_matrix(c, p, 0), dnk)) for p in pts]
    out = {
        'DK_COPIES': copies,
        'DK_PTS': [[round(x, 2), round(y, 2)] for x, y in pts],
        'DK_C': [round(c[0], 2), round(c[1], 2)],
        'NOR_CLAIM': path(grl.intersection(box(-34, 71.5, -10, 75.67))),
        'GRL_MAIN': path(grl),
    }
    print(f'DK copies: 50 of {len(pts)} grid points at {d:.0f} km')
    return out
