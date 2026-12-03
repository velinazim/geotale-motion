"""Episode-specific geometry for Chile: pre-war provinces (approximate, clipped from modern Chile by latitude)
and the Chile-Argentina Andes border line used for the mountain icons."""
from shapely.geometry import box
from shapely.ops import unary_union


def _sample(geom, step=0.55):
    pts = sorted([c for g in getattr(geom, 'geoms', [geom]) for c in getattr(g, 'coords', [])], key=lambda p: -p[1])
    out, last = [], None
    for p in pts:
        if last is None or last - p[1] >= step:
            out.append(p); last = p[1]
    return out


def extra(shapes, path, P):
    chl = shapes['CHL']
    d = {
        'TARAPACA': path(chl.intersection(box(-75, -21.45, -60, -17))),
        'LITORAL': path(chl.intersection(box(-75, -24.0, -60, -21.45))),
        'CHL_OLD': path(chl.intersection(box(-80, -60, -60, -24.0))),
    }
    south = _sample(chl.buffer(0.03).intersection(shapes['ARG'].boundary))
    north = _sample(chl.buffer(0.03).intersection(unary_union([shapes['BOL'].boundary, shapes['PER'].boundary])))
    d['ANDES_PTS'] = [[round(P.X(x), 3), round(P.Y(y), 3)] for x, y in north + south if y > -52]
    d['BORDER'] = 'M' + 'L'.join(f'{P.X(x):.3f},{P.Y(y):.3f}' for x, y in south if y > -52)
    return d
