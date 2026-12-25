"""Jakarta: province outline (Natural Earth 10m admin-1 "Jakarta Raya", inlined because the 50m file has no Indonesian
provinces), the "North Jakarta" band and the "below sea level" water fill (ILLUSTRATIONS: the part of the province
north of 6.15 S / 6.18 S, about 26 % / 40 % of its area), 13 stylized river lines (not traced rivers), and points."""
import math
from shapely.geometry import Polygon, LineString, box

JKT = [[106.731, -6.0589], [106.7324, -6.0666], [106.7378, -6.0839], [106.752, -6.0959], [106.7932, -6.1041],
       [106.8377, -6.1027], [106.9883, -6.0794], [106.9893, -6.0823], [106.9877, -6.1457], [106.9847, -6.2009],
       [106.985, -6.2354], [106.9833, -6.2497], [106.9797, -6.2624], [106.971, -6.2779], [106.9527, -6.3459],
       [106.9409, -6.3738], [106.9239, -6.3815], [106.8847, -6.3512], [106.8537, -6.3358], [106.8337, -6.3484],
       [106.8245, -6.3512], [106.8144, -6.3498], [106.8029, -6.3398], [106.7912, -6.3326], [106.7845, -6.3258],
       [106.7798, -6.3173], [106.7767, -6.3099], [106.7629, -6.3014], [106.7535, -6.2992], [106.742, -6.2845],
       [106.7306, -6.2431], [106.702, -6.2101], [106.6841, -6.1019], [106.6946, -6.0863], [106.7268, -6.061],
       [106.731, -6.0589]]


def extra(shapes, path, P):
    jkt = Polygon(JKT)
    north = jkt.intersection(box(100, -6.15, 110, 0))
    water = jkt.intersection(box(100, -6.18, 110, 0))
    line = lambda pts: 'M' + 'L'.join(f'{P.X(x):.5f},{P.Y(y):.5f}' for x, y in pts)
    rivers = []
    for i in range(13):
        lon = 106.70 + i * (0.27 / 12)
        pts = [(lon + 0.012 * math.sin(k * 0.9 + i * 1.7) + (k / 20) * 0.01 * (i - 6) / 6, -6.42 + k * (0.36 / 20)) for k in range(21)]
        g = LineString(pts).intersection(jkt.buffer(0.03))
        segs = [s for s in getattr(g, 'geoms', [g]) if s.geom_type == 'LineString']
        if segs:
            rivers.append(line(max(segs, key=lambda s: s.length).coords))
    d = {
        'JKT': path(jkt),
        'JKT_N': path(north),
        'JKT_W': path(water),
        'RIVERS': rivers,
        'JKT_C': [round(jkt.centroid.x, 3), round(jkt.centroid.y, 3)],
        'NUS': [116.71, -0.97],
    }
    print('JKT bounds', [round(v, 3) for v in jkt.bounds], 'north share', round(north.area / jkt.area, 2),
          'water share', round(water.area / jkt.area, 2), 'rivers', len(rivers))
    return d
