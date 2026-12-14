"""Bolivia navy: Bolivia's lost coast (Litoral, approximate: modern Chile between 21.45°S and 24°S, the 1874 line),
Peru's Tarapacá (lost in the same war), pre-war Bolivia (BOL + LITORAL), the Litoral coastline, Lake Titicaca
(Natural Earth 50m lakes) and points of interest."""
import json, os
from shapely.geometry import box, shape
from shapely.ops import unary_union
from common import WORK, fetch

NE_LAKES = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_lakes.geojson'

PTS = {
    'LAPAZ': (-68.15, -16.5),
    'ANTOF': (-70.40, -23.65),
    'COBIJA': (-70.25, -22.55),
    'TITI': (-69.35, -15.85),
    'TIQUINA': (-68.84, -16.22),
}


def extra(shapes, path, P):
    chl, bol = shapes['CHL'], shapes['BOL']
    lit = chl.intersection(box(-75, -24.0, -60, -21.45))
    d = {
        'LITORAL': path(lit),
        'TARAPACA': path(chl.intersection(box(-75, -21.45, -60, -17))),
        'CHL_OLD': path(chl.intersection(box(-80, -60, -60, -24.0))),
        'BOL_OLD': path(unary_union([bol, lit.buffer(0.02)]).buffer(-0.01)),
    }
    coast = chl.boundary.intersection(box(-72, -24.0, -69.75, -21.45))
    segs = [list(g.coords) for g in getattr(coast, 'geoms', [coast]) if g.geom_type == 'LineString' and len(g.coords) > 1]
    d['LIT_COAST'] = ''.join('M' + 'L'.join(f'{P.X(x):.4f},{P.Y(y):.4f}' for x, y in s) for s in segs)
    g = json.load(open(fetch(NE_LAKES, os.path.join(WORK, 'ne50_lakes.geojson'))))
    for f in g['features']:
        if 'Titicaca' in (f['properties'].get('name') or ''):
            d['TITICACA'] = path(shape(f['geometry']).simplify(0.005, preserve_topology=True))
    d['PTS'] = PTS
    return d
