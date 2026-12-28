"""Russia's 11 time zones. zones.json is made once by make_zones.py from timezone-boundary-builder (OSM, ODbL),
dissolved by today's UTC offset and clipped to Natural Earth Russia WITHOUT Crimea (shown as Ukraine).
Everything west of 168 W is shifted +360 so Chukotka and the Pacific stay continuous east of 180 (map runs
-168..192 E). Keys: Z2..Z12 (zone paths), ZL (zone label points), RUS, OTHER (all other land), FRA (France incl.
Corsica), FTER (French overseas time-zone points with UTC offsets), PTS (cities)."""
import json, os
from shapely.geometry import shape, box, MultiPolygon
from shapely.ops import unary_union
from shapely.affinity import translate
from common import WORK, NE_ADMIN0, fetch

HERE = os.path.dirname(os.path.abspath(__file__))
PTS = {
    'MOSCOW': (37.62, 55.75), 'KAMCHATKA': (158.65, 53.02), 'KALININGRAD': (20.51, 54.71),
    'BERING': (190.9, 65.8), 'PARIS': (2.35, 48.86),
}
# French overseas places, one per time zone (timeanddate.com/time/zone/france), lon shifted where < -168
FTER = [
    ['Tahiti', -149.43, -17.65, '-10'], ['Marquesas', -140.07, -8.9, '-9:30'], ['Gambier', -134.97, -23.12, '-9'],
    ['Clipperton', -109.21, 10.3, '-8'], ['Guadeloupe', -61.55, 16.25, '-4'], ['French Guiana', -53.1, 3.9, '-3'],
    ['St Pierre', -56.18, 46.78, '-3'], ['Mayotte', 45.15, -12.82, '+3'], ['Réunion', 55.53, -21.11, '+4'],
    ['Kerguelen', 69.35, -49.35, '+5'], ['New Caledonia', 165.6, -21.3, '+11'], ['Wallis', 183.82, -13.28, '+12'],
]


def _shift(g):
    out = []
    for p in getattr(g, 'geoms', [g]):
        if p.geom_type != 'Polygon':
            continue
        out.append(translate(p, xoff=360) if p.centroid.x < -168 else p)
    return out


def extra(shapes, path, P):
    Z = json.load(open(os.path.join(HERE, 'zones.json')))
    d = {'ZL': {}}
    for k, v in Z.items():
        if k == 'RUS':
            d['RUS'] = path(shape(v['geom']))
            continue
        d['Z' + k] = path(shape(v['geom']))
        d['ZL'][k] = v['label']
    g = json.load(open(fetch(NE_ADMIN0, os.path.join(WORK, 'ne50_admin0.geojson'))))
    other = []
    for f in g['features']:
        a = f['properties'].get('ADM0_A3')
        s = shape(f['geometry'])
        if a == 'RUS':
            continue
        if a == 'FRA':
            met = s.intersection(box(-6, 41, 10, 52))
            d['FRA'] = path(met.simplify(0.03, preserve_topology=True))
        other += _shift(s)
    o = MultiPolygon(other).buffer(0).intersection(box(-168, -60, 192, 84)).simplify(0.08, preserve_topology=True)
    d['OTHER'] = path(o)
    d['PTS'] = PTS
    d['FTER'] = FTER
    return d
