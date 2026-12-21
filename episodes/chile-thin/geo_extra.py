"""Chile (remake): the 1881 Andes border + mountain points, the pieces Chile gained in the north and south (approximate,
clipped from modern Chile by latitude), and a true-size copy of Chile flying over the sphere onto the United States
(north tip on New York, body along the great circle to Los Angeles)."""
import math, os, sys
import numpy as np
from shapely.geometry import box
from shapely.ops import unary_union
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sphere import vec, rot_matrix, rodrigues, apply

NYC, LA = (-74.0, 40.7), (-118.24, 34.05)
TOP, TIP = (-70.0, -17.6), (-69.5, -55.6)  # Chile's two ends
N = 48


def km(a, b):
    return 6371 * math.acos(float(np.clip(vec(*a) @ vec(*b), -1, 1)))


def _sample(geom, step=0.55):
    pts = sorted([c for g in getattr(geom, 'geoms', [geom]) for c in getattr(g, 'coords', [])], key=lambda p: -p[1])
    out, last = [], None
    for p in pts:
        if last is None or last - p[1] >= step:
            out.append(p); last = p[1]
    return out


def frame_of(a, b):
    """Orthonormal frame: a, then the direction from a towards b."""
    u = vec(*a); w = vec(*b); v = w - (w @ u) * u; v /= np.linalg.norm(v)
    return np.stack([u, v, np.cross(u, v)], 1)


def extra(shapes, path, P):
    chl = shapes['CHL'].intersection(box(-76.5, -57, -66, -17))
    old = lambda a, b: chl.intersection(box(-80, a, -60, b))
    d = {
        'CHL_M': path(chl),
        'TARAPACA': path(old(-21.45, -17)),
        'LITORAL': path(old(-24.0, -21.45)),
        'CORE': path(unary_union([old(-37.4, -24.0), old(-43.6, -39.3)])),
        'MAPUCHE': path(old(-39.3, -37.4)),
        'AYSEN': path(old(-48.6, -43.6)),
        'SOUTH': path(old(-57, -48.6)),
    }
    south = _sample(chl.buffer(0.03).intersection(shapes['ARG'].boundary))
    north = _sample(chl.buffer(0.03).intersection(unary_union([shapes['BOL'].boundary, shapes['PER'].boundary])))
    d['ANDES_PTS'] = [[round(x, 3), round(y, 3)] for x, y in north + south if y > -52]
    d['BORDER'] = 'M' + 'L'.join(f'{P.X(x):.3f},{P.Y(y):.3f}' for x, y in south if y > -52)
    R = frame_of(NYC, LA) @ frame_of(TOP, TIP).T
    ang = math.acos((np.trace(R) - 1) / 2)
    ax = np.array([R[2, 1] - R[1, 2], R[0, 2] - R[2, 0], R[1, 0] - R[0, 1]])
    small = chl.simplify(0.06, preserve_topology=True)
    d['FLY'] = [path(apply(rodrigues(ax, ang * i / (N - 1)), small)) for i in range(N)]
    mid = [apply(rodrigues(ax, ang * i / (N - 1)), box(-71.2, -36.6, -71, -36.4)).centroid for i in range(N)]
    d['FLY_C'] = [[round(m.x, 2), round(m.y, 2)] for m in mid]
    print(f'Chile tip to tip {km(TOP, TIP):.0f} km, New York-Los Angeles {km(NYC, LA):.0f} km, mid', d['FLY_C'][0], d['FLY_C'][-1])
    return d
