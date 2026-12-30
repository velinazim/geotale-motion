"""Baarle: Belgian enclaves (Baarle-Hertog) inside the Netherlands, and the Dutch bits inside them.

Base data (always there): baarle.json, cut once from simonepri/geo-maps countries-land-10m v0.6.0 (OpenStreetMap,
ODbL): BEL_MAIN (Belgian mainland incl. Zondereigen), ENCL (the 22 Belgian enclave polygons), NL_IN (fallback Dutch
counter-enclaves: Vossenberg from geo-maps + 2 coarse holes of H1 from bmesuere/belgium-topojson).
At render time (GitHub Actions has internet) the Baarle-Hertog boundary relation is fetched from Overpass (OSM, ODbL):
its outer rings give sharper enclaves and its inner rings the real Dutch counter-enclaves. If that fails, the
fallback is used. geo.json key SRC says which one was used.

Keys: BEL_MAIN, ENCL (all enclaves, one path), ENCL_L (list of [path, lon, lat] in pop order), NL_IN (path),
NL_IN_L ([lon, lat] list), H1 (biggest enclave path), GRID (1843 field cells: [x, y, w, h, isBE, order]), PTS."""
import json, math, os
from shapely.geometry import shape, Polygon, LineString, box, Point
from shapely.ops import unary_union, polygonize

HERE = os.path.dirname(os.path.abspath(__file__))
PTS = {'BAARLE': (4.930, 51.4385), 'LOVEREN': (4.9265, 51.4420)}
CEN = (4.930, 51.438)


def ha(p):
    return p.area * 111.2e3 * 69.4e3 / 1e4


def poly(rings):
    return Polygon(rings[0], rings[1:])


def overpass():
    import requests
    q = ('[out:json][timeout:90];rel["boundary"="administrative"]["admin_level"="8"]["name"="Baarle-Hertog"];out geom;')
    for url in ('https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'):
        try:
            r = requests.post(url, data={'data': q}, timeout=120,
                              headers={'User-Agent': 'GeoTale-Motion/1.0 (geography Shorts; OSM credited)'})
            if not r.ok:
                print('overpass', url, r.status_code)
                continue
            els = [e for e in r.json().get('elements', []) if e.get('type') == 'relation']
            if not els:
                continue
            lines = {'outer': [], 'inner': []}
            for m in els[0].get('members', []):
                if m.get('type') == 'way' and m.get('geometry') and m.get('role') in lines:
                    lines[m['role']].append(LineString([(g['lon'], g['lat']) for g in m['geometry']]))
            outer = [p for p in polygonize(lines['outer'])]
            inner = [p for p in polygonize(lines['inner'])]
            small = [p for p in outer if ha(p) < 300]
            print(f'overpass: {len(outer)} outer, {len(small)} enclaves, {len(inner)} inner')
            if len(small) < 18 or len(inner) < 5:
                continue
            # rings inside rings: Belgian bits inside Dutch bits stay Belgian
            nl = unary_union(inner).difference(unary_union([p for p in small if unary_union(inner).contains(p.representative_point())]))
            return small, nl
        except Exception as e:  # network or parse problem: use the fallback
            print('overpass failed', url, e)
    return None


def extra(shapes, path, P):
    B = json.load(open(os.path.join(HERE, 'baarle.json')))
    main = Polygon(B['BEL_MAIN'][0])  # no holes (they were artefacts); Dutch Vossenberg is drawn on top
    encl = [poly(r) for r in B['ENCL']]
    nl = unary_union([poly(r) for r in B['NL_IN']])
    src = 'geo-maps 10m + belgium-topojson (fallback)'
    got = overpass()
    if got:
        encl, nl = got[0], got[1]
        src = 'overpass (OSM)'
    nl = nl.simplify(0.000008, preserve_topology=True)
    encl = [e.simplify(0.000008, preserve_topology=True) for e in encl]
    # pop order: from the town centre outwards
    def dist(p):
        c = p.representative_point()
        return math.hypot((c.x - CEN[0]) * 0.623, c.y - CEN[1])
    encl.sort(key=dist)
    d = {'SRC': src, 'BEL_MAIN': path(main), 'ENCL': path(unary_union(encl))}
    d['ENCL_L'] = [[path(e), round(e.representative_point().x, 5), round(e.representative_point().y, 5)] for e in encl]
    d['H1'] = path(max(encl, key=lambda e: e.area))
    d['NL_IN'] = path(nl)
    d['NL_IN_L'] = [[round(g.representative_point().x, 5), round(g.representative_point().y, 5)] for g in getattr(nl, 'geoms', [nl])]
    d['N_ENCL'] = str(len(encl))
    # 1843 "field by field": a grid of cells; each takes the country that holds most of it
    be = unary_union([main, *encl]).difference(nl)
    cells, lon, k = [], 4.80, 0
    dl, dt = 0.0045, 0.0028
    while lon < 5.0:
        lat = 51.38
        while lat < 51.48:
            c = box(lon, lat, lon + dl, lat + dt)
            f = be.intersection(c).area / c.area
            j = (math.sin(lon * 913.1 + lat * 377.7) * 43758.5) % 1  # stable jitter for the sweep order
            cells.append([round(P.X(lon), 5), round(P.Y(lat + dt), 5), round(dl * P.C, 5), round(dt, 5),
                          1 if f > 0.5 else 0, round((lon - 4.80) / 0.2 * 0.8 + j * 0.2, 3)])
            lat += dt
        lon += dl
    d['GRID'] = cells
    d['PTS'] = PTS
    print('baarle geo:', src, len(encl), 'enclaves', len(d['NL_IN_L']), 'dutch bits', len(cells), 'cells')
    return d
