"""Africa true size: world rings (lon/lat) for the paper map that morphs equirectangular -> Mercator in Scene.tsx,
US/China/India + European countries rotated ON THE SPHERE onto Africa (true-size method, so the drawn size matches
Africa's at that latitude; placements found by an overlap/overhang search, ~25.9 M km2 placed in Africa's ~30 M),
and Greenland rotated step by step from its real place down to the equator (for the 'drag it' shrink)."""
import json, math, os, sys
import numpy as np
from shapely.geometry import shape, box, Polygon
from shapely.ops import unary_union
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sphere import rot_matrix, apply, rodrigues, vec
from common import WORK, NE_ADMIN0, fetch

# key: (target lon, target lat, extra rotation deg) — see research.md
PLACE = {"US48": [2.34, 16.06, 29.42], "CHN": [29.86, 3.43, 22.74], "IND": [17.15, 26.82, 1.93], "AK": [23.31, -23.62, -22.71],
         "FRA": [32.87, -11.54, -37.73], "ESP": [2.12, 33.14, 32.04], "DEU": [-9.91, 9.29, 33.19], "ITA": [33.94, -19.89, -39.99],
         "GBR": [46.57, -20.06, -19.78], "POL": [-14.18, 14.28, -7.08], "FIN": [38.26, -12.76, 15.49], "ROU": [22.4, -16.9, -5.39],
         "GRC": [26.67, -31.98, -22.12], "BLR": [15.51, -20.54, 39.86], "BGR": [22.17, 6.63, 12.76], "HUN": [27.56, 28.78, 19.0],
         "PRT": [25.68, 8.85, -1.99], "AUT": [-6.2, 6.29, 5.74], "CZE": [20.29, -32.01, -26.21], "IRL": [48.19, 9.64, -27.14],
         "SRB": [31.48, 29.53, 0.01], "DNK": [13.02, -16.9, -0.99], "NLD": [5.64, 28.4, 18.19], "CHE": [30.61, -27.92, 7.73],
         "BEL": [17.04, -15.82, -27.33]}
CLIPS = {'US48': (-130, 24, -60, 50), 'AK': (-180, 50, -129, 72), 'FRA': (-6, 41, 10, 52), 'ESP': (-10, 35, 5, 44),
         'PRT': (-10, 36, -6, 43), 'NLD': (3, 50, 8, 54), 'DNK': (7, 54, 13, 58)}


def rings(geom, nd=2):
    out = []
    for p in getattr(geom, 'geoms', [geom]):
        if p.geom_type != 'Polygon' or p.is_empty or p.area < 0.02:
            continue
        out.append([round(v, nd) for xy in p.exterior.coords for v in xy])
    return out


def move_north_up(geom, src, dst):
    """Slide a shape along its meridian to dst lat, then to dst lon (north stays up, like the True Size tool)."""
    lo0, la0 = src; lo1, la1 = dst
    Rz = lambda a: rodrigues(np.array([0, 0, 1.0]), math.radians(a))
    Ry = rodrigues(np.cross(vec(0, la0), vec(0, la1)) if abs(la0 - la1) > 1e-9 else np.array([0, 1.0, 0]), math.radians(abs(la0 - la1)))
    return apply(Rz(lo1) @ Ry @ Rz(-lo0), geom)


def extra(shapes, path, P):
    g = json.load(open(fetch(NE_ADMIN0, os.path.join(WORK, 'ne50_admin0.geojson'))))
    F, afr, rest = {}, [], []
    clip = box(-179.9, -60, 179.9, 84)
    for f in g['features']:
        pr = f['properties']; a = pr.get('ADM0_A3'); s = shape(f['geometry']).buffer(0)
        F[a] = s
        if pr.get('CONTINENT') == 'Africa':
            afr.append(s)
        elif a not in ('GRL', 'CAN', 'RUS', 'ATA'):
            rest.append(s)
    AFR = unary_union(afr).buffer(0)
    d = {'AFR': path(AFR.simplify(0.04, preserve_topology=True))}
    simp = lambda s, tol=0.15: s.intersection(clip).simplify(tol, preserve_topology=True)
    d['R_AFR'] = rings(simp(AFR))
    d['R_GRL'] = rings(simp(F['GRL'], 0.12))
    d['R_CAN'] = rings(simp(F['CAN']))
    d['R_RUS'] = rings(simp(F['RUS']))
    d['R_REST'] = [r for s in rest for r in rings(simp(s))]
    fit, cent = {}, {}
    for k, (lo, la, th) in PLACE.items():
        src = F['USA' if k in ('US48', 'AK') else k]
        if k in CLIPS:
            src = src.intersection(box(*CLIPS[k]))
        c = (src.centroid.x, src.centroid.y)
        m = apply(rot_matrix(c, (lo, la), th), src.simplify(0.05, preserve_topology=True))
        fit[k] = rings(m)
        cent[k] = [round(m.centroid.x, 2), round(m.centroid.y, 2)]
    d['FIT'] = fit; d['FIT_C'] = cent
    grl = max(F['GRL'].geoms, key=lambda q: q.area).simplify(0.1, preserve_topology=True)
    gc = (grl.centroid.x, grl.centroid.y)
    steps, n = [], 14
    for i in range(n):
        f = i / (n - 1)
        dst = (gc[0] + (-30 - gc[0]) * f, gc[1] + (9 - gc[1]) * f)
        steps.append([round(v, 2) for xy in move_north_up(grl, gc, dst).exterior.coords for v in xy])
    d['GRL_STEPS'] = steps
    d['GRL_C'] = [round(gc[0], 2), round(gc[1], 2)]
    return d
