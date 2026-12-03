"""Vector geography for an episode → engine/src/episode/geo.json (SVG paths in map units).

episode.json: "countries" (ISO A3 codes from Natural Earth 50m admin-0), "clip_box" [lon0, lat0, lon1, lat1],
optional "admin1": [{"key": "NY_STATE", "country": "USA", "name": "New York"}, ...] (Natural Earth 50m admin-1).
episodes/<slug>/geo_extra.py may define extra(shapes, path, P) -> dict of more entries (derived shapes, lines, points).
"""
import importlib.util, json, os, sys
from shapely.geometry import shape, box
from common import EPSRC, WORK, NE_ADMIN0, NE_ADMIN1, ep_dir, episode, fetch, Proj


def build(slug):
    ep = episode(slug)
    P = Proj(ep['proj'])
    clip = box(*ep.get('clip_box', [-180, -85, 180, 85]))

    def path(geom):
        polys = getattr(geom, 'geoms', [geom])
        d = ''
        for p in polys:
            if p.is_empty or p.geom_type != 'Polygon':
                continue
            for ring in [p.exterior, *p.interiors]:
                d += 'M' + 'L'.join(f'{P.X(x):.4f},{P.Y(y):.4f}' for x, y in ring.coords) + 'Z'
        return d

    g = json.load(open(fetch(NE_ADMIN0, os.path.join(WORK, 'ne50_admin0.geojson'))))
    want = set(ep.get('countries', []))
    shapes, out = {}, {}
    for f in g['features']:
        pr = f['properties']
        a = pr.get('ADM0_A3') or pr.get('ISO_A3')
        if a in want:
            s = shape(f['geometry']).intersection(clip)
            if s.is_empty:
                continue
            shapes[a] = s.simplify(0.02, preserve_topology=True)
            out[a] = path(shapes[a])
    if ep.get('admin1'):
        g1 = json.load(open(fetch(NE_ADMIN1, os.path.join(WORK, 'ne50_admin1.geojson'))))
        for spec in ep['admin1']:
            for f in g1['features']:
                pr = f['properties']
                if pr.get('adm0_a3') == spec['country'] and spec['name'] in (pr.get('name'), pr.get('name_en')):
                    s = shape(f['geometry']).intersection(clip).simplify(0.01, preserve_topology=True)
                    shapes[spec['key']] = s; out[spec['key']] = path(s)
    xp = os.path.join(ep_dir(slug), 'geo_extra.py')
    if os.path.exists(xp):
        spec = importlib.util.spec_from_file_location('geo_extra', xp)
        m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
        out.update(m.extra(shapes, path, P))
    json.dump(out, open(os.path.join(EPSRC, 'geo.json'), 'w'))
    print('geo:', ', '.join(f'{k}({len(v)})' for k, v in out.items()))


if __name__ == '__main__':
    build(sys.argv[1])
