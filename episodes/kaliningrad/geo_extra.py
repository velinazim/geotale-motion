"""Kaliningrad: split Russia into the exclave and the mainland, approximate pre-1945 East Prussia
(Kaliningrad oblast + an approximate outline of Poland's Warmian-Masurian region,
hand-drawn because Natural Earth 50m has no Polish admin-1), the 1945 Potsdam split line, and the Soviet Union
outline (1945-1991 republics inside the clip box)."""
from shapely.geometry import box, Polygon
from shapely.ops import unary_union, nearest_points


def _line(path_pts, P):
    return 'M' + 'L'.join(f'{P.X(x):.4f},{P.Y(y):.4f}' for x, y in path_pts)


def extra(shapes, path, P):
    rus = shapes['RUS']
    kgd = rus.intersection(box(19.0, 54.0, 23.5, 55.6))
    main = rus.difference(box(19.0, 54.0, 23.5, 55.6))
    d = {'KGD': path(kgd), 'RUS_MAIN': path(main)}
    warmia = shapes['POL'].intersection(Polygon([(19.2, 54.6), (22.9, 54.6), (22.85, 53.9), (22.6, 53.45), (22.1, 53.2),
                                                  (21.2, 53.1), (20.4, 53.15), (19.8, 53.4), (19.3, 53.75), (19.2, 54.3)]))
    shapes['WARMIA'] = warmia
    d['WARMIA'] = path(warmia)
    ep = unary_union([kgd.buffer(0.02), warmia.buffer(0.02)]).buffer(-0.02)
    d['EPRUSSIA'] = path(ep)
    split = kgd.buffer(0.03).intersection(shapes['WARMIA'].boundary)
    segs = [g for g in getattr(split, 'geoms', [split]) if g.geom_type == 'LineString']
    pts = sorted([c for g in segs for c in g.coords], key=lambda p: p[0])
    d['SPLIT'] = _line(pts, P) if pts else ''
    sov = unary_union([shapes[k].buffer(0.03) for k in ('RUS', 'LTU', 'LVA', 'EST', 'BLR', 'UKR', 'MDA') if k in shapes]).buffer(-0.03)
    d['USSR'] = path(sov)
    a, b = nearest_points(kgd, main.intersection(box(23, 50, 40, 60)))
    d['GAP'] = [[round(a.x, 3), round(a.y, 3)], [round(b.x, 3), round(b.y, 3)]]
    print('GAP', d['GAP'])
    c = kgd.centroid
    print('KGD centroid', round(c.x, 2), round(c.y, 2), 'bounds', [round(v, 2) for v in kgd.bounds])
    return d
