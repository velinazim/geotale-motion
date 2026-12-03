"""Sentinel-2 cloudless 2016 satellite mosaics (EOX, CC BY 4.0 — commercial use allowed with attribution; the
attribution line goes into every video description, see tools/meta.py).

episode.json "mosaics": [{"name", "z" (web-mercator zoom), "box": [lon0, lon1, latTop, latBottom], "R" (pixels per
map unit in the output)}], ordered from wide/low zoom to close/high zoom (draw order).
Pick z so that 256*2^z/360 px per degree >= the camera's px per degree; R ≈ 256*2^z/360/cos(lat0).
Writes engine/public/s2_<name>.jpg, engine/src/episode/s2.json and bg.json (ocean colour behind the map).
"""
import concurrent.futures as cf, io, json, math, os, sys, time
import cv2, numpy as np, requests
from common import PUBLIC, EPSRC, WORK, episode, Proj

URL = 'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'
UA = {'User-Agent': 'GeoTale-Motion/1.0 (YouTube geography explainers; attribution in every description)'}


def tx(lon, z): return (lon + 180) / 360 * 2 ** z


def ty(lat, z):
    r = math.radians(lat)
    return (1 - math.log(math.tan(r) + 1 / math.cos(r)) / math.pi) / 2 * 2 ** z


def tile(z, x, y):
    cache = os.path.join(WORK, 'tiles', str(z), str(y), f'{x}.jpg')
    if os.path.exists(cache):
        return cv2.imread(cache)
    for k in range(4):
        try:
            r = requests.get(URL.format(z=z, x=x, y=y), headers=UA, timeout=30)
            if r.ok:
                os.makedirs(os.path.dirname(cache), exist_ok=True)
                open(cache, 'wb').write(r.content)
                return cv2.imdecode(np.frombuffer(r.content, np.uint8), cv2.IMREAD_COLOR)
        except requests.RequestException:
            pass
        time.sleep(1 + k)
    raise SystemExit(f'tile failed z{z} {x},{y}')


def mosaic(z, lon0, lon1, latT, latB):
    x0, x1 = int(tx(lon0, z)), int(tx(lon1, z))
    y0, y1 = int(ty(latT, z)), int(ty(latB, z))
    img = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256, 3), np.uint8)
    jobs = [(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]
    with cf.ThreadPoolExecutor(8) as ex:
        for (x, y), t in zip(jobs, ex.map(lambda j: tile(z, *j), jobs)):
            img[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = t
    return img, x0, y0


def stylize(o):
    hsv = cv2.cvtColor(o, cv2.COLOR_BGR2HSV).astype(np.float32)
    hsv[..., 1] = np.clip(hsv[..., 1] * 1.35, 0, 255)
    o = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR)
    o = np.clip((o.astype(np.float32) - 128) * 1.12 + 132, 0, 255).astype(np.uint8)
    bl = cv2.GaussianBlur(o, (0, 0), 3)
    return cv2.addWeighted(o, 1.35, bl, -0.35, 0)


def build(slug):
    ep = episode(slug)
    P = Proj(ep['proj'])
    out, bg = {}, None
    for m in ep['mosaics']:
        z, R = m['z'], m['R']
        lon0, lon1, latT, latB = m['box']
        src, x0, y0 = mosaic(z, lon0, lon1, latT, latB)
        X0, X1, Y0, Y1 = P.X(lon0), P.X(lon1), P.Y(latT), P.Y(latB)
        Wd, Hd = int((X1 - X0) * R), int((Y1 - Y0) * R)
        xs = X0 + np.arange(Wd) / R; ys = Y0 + np.arange(Hd) / R
        lon = xs / P.C + P.lon0; lat = -ys + P.lat0
        n = 2 ** z
        px = ((lon + 180) / 360 * n - x0) * 256
        lr = np.radians(lat)
        py = ((1 - np.log(np.tan(lr) + 1 / np.cos(lr)) / math.pi) / 2 * n - y0) * 256
        mx, my = np.meshgrid(px.astype(np.float32), py.astype(np.float32))
        o = stylize(cv2.remap(src, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT))
        cv2.imwrite(os.path.join(PUBLIC, f's2_{m["name"]}.jpg'), o, [cv2.IMWRITE_JPEG_QUALITY, 90])
        out[m['name']] = {'x': X0, 'y': Y0, 'w': X1 - X0, 'h': Y1 - Y0}
        if bg is None:  # ocean colour from the darkest tenth of the widest mosaic
            g = o.reshape(-1, 3); lum = g.sum(1)
            b = g[lum <= np.percentile(lum, 10)].mean(0)
            bg = '#%02x%02x%02x' % (int(b[2]), int(b[1]), int(b[0]))
        print(f'mosaic {m["name"]}: z{z} -> {Wd}x{Hd}')
    json.dump(out, open(os.path.join(EPSRC, 's2.json'), 'w'))
    json.dump({'bg': bg}, open(os.path.join(EPSRC, 'bg.json'), 'w'))


if __name__ == '__main__':
    build(sys.argv[1])
