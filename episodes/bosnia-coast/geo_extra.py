"""Bosnia's coast (Neum): detailed shapes from Natural Earth 10m admin-0 (public domain) for the south Adriatic.

Keys:
  HRV_N / HRV_S  Croatia north of Neum / the southern exclave (Dubrovnik littoral + Peljesac), 10m detail
  BIH_D          Bosnia and Herzegovina (10m), NEUM = its coastal corridor at Neum (the 1699 strip)
  SUT            Sutorina (APPROXIMATE box cut of Montenegro next to the Croatian border: the 2nd 1699 strip)
  RAGUSA         Republic of Ragusa, APPROXIMATE = today's southern Croatian exclave (+ Mljet/Lastovo if present)
  VEN            Venetian Dalmatia + Bay of Kotor, APPROXIMATE (coastal Croatia south of 44.6 N, Kotor bay)
  OTT            Ottoman lands inland (BIH + MNE inland + SRB), for the old-paper map
  BRIDGE         Peljesac Bridge line (Komarna -> Brijesta), PTS named points.
"""
import json, os, sys
from shapely.geometry import shape, box, Polygon, LineString
from shapely.ops import unary_union

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'pipeline'))
from common import WORK, fetch  # noqa: E402

NE10 = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson'
PTS = {'DUBROVNIK': (18.094, 42.641), 'NEUM': (17.615, 42.924), 'VENICE': (12.335, 45.438), 'KOTOR': (18.771, 42.424),
       'STON': (17.697, 42.838), 'KOMARNA': (17.527, 42.946), 'BRIJESTA': (17.547, 42.920)}


def extra(shapes, path, P):
    g = json.load(open(fetch(NE10, os.path.join(WORK, 'ne10_admin0.geojson'))))
    clip = box(12.5, 41.6, 20.5, 46.6)
    d10 = {}
    for f in g['features']:
        a = f['properties'].get('ADM0_A3')
        if a in ('HRV', 'BIH', 'MNE', 'SRB'):
            d10[a] = shape(f['geometry']).intersection(clip).buffer(0)
    hrv = d10['HRV']
    south_box = Polygon([(17.0, 42.70), (17.0, 43.02), (17.52, 42.955), (17.60, 42.93), (17.66, 42.89), (17.80, 42.86),
                         (18.2, 42.80), (18.7, 42.55), (18.7, 42.30), (17.0, 42.30)])
    parts = list(getattr(hrv, 'geoms', [hrv]))
    # southern exclave = the Croatian mainland polygon that contains Dubrovnik (it includes Peljesac via Ston)
    from shapely.geometry import Point
    dub = Point(*PTS['DUBROVNIK'])
    hs = [p for p in parts if p.buffer(0.01).contains(dub)]
    hs = hs[0] if hs else hrv.intersection(south_box)
    isl = [p for p in parts if p is not hs and p.intersection(box(16.7, 42.6, 17.9, 42.86)).area > 0 and p.bounds[3] < 42.87]
    hrv_s = unary_union([hs] + isl)
    hrv_n = hrv.difference(hrv_s.buffer(0.001))
    bih = d10['BIH'].simplify(0.002, preserve_topology=True)
    near = unary_union([hrv_n, hrv_s]).buffer(0.055)
    neum = d10['BIH'].intersection(box(17.50, 42.86, 17.74, 43.0)).intersection(near).buffer(0)
    neum = max(getattr(neum, 'geoms', [neum]), key=lambda q: q.area)
    mne = d10['MNE']
    band = mne.difference(mne.buffer(-0.04))
    sut = band.intersection(box(18.44, 42.43, 18.53, 42.52)).buffer(0)
    sut = max(getattr(sut, 'geoms', [sut]), key=lambda q: q.area)
    kotor = band.intersection(box(18.53, 42.36, 18.92, 42.53)).buffer(0)
    dal = hrv_n.intersection(Polygon([(13.9, 45.3), (15.9, 45.3), (17.6, 43.2), (17.75, 42.95), (17.0, 42.75), (13.9, 44.5)]))
    ven = unary_union([dal, kotor]).buffer(0)
    ott = unary_union([d10['BIH'], mne.difference(kotor.buffer(0.01)), d10['SRB']]).buffer(0)
    line = lambda pts: 'M' + 'L'.join(f'{P.X(x):.5f},{P.Y(y):.5f}' for x, y in pts)
    s = lambda q, tol=0.0015: path(q.simplify(tol, preserve_topology=True))
    out = {
        'HRV_N': s(hrv_n), 'HRV_S': s(hrv_s), 'BIH_D': path(bih), 'NEUM': s(neum, 0.0008), 'SUT': s(sut, 0.0008),
        'RAGUSA': s(hrv_s), 'VEN': s(ven, 0.004), 'OTT': s(ott, 0.004),
        'BRIDGE': line([PTS['KOMARNA'], PTS['BRIJESTA']]),
        'NEUM_C': [round(neum.centroid.x, 4), round(neum.centroid.y, 4)],
        'SUT_C': [round(sut.centroid.x, 4), round(sut.centroid.y, 4)] if not sut.is_empty else [18.49, 42.47],
        'PTS': PTS,
    }
    print('HRV_S bounds', [round(v, 3) for v in hrv_s.bounds], 'islands', len(isl), 'NEUM', out['NEUM_C'],
          [round(v, 3) for v in neum.bounds], 'SUT', out['SUT_C'], 'VEN area', round(ven.area, 3))
    return out
