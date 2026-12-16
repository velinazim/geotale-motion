"""Rotate shapes on the sphere (true-size moves) and equal-area measuring. Used by geo_extra.py."""
import math
import numpy as np
from shapely.geometry import Polygon, MultiPolygon
from shapely.ops import transform


def vec(lon, lat):
    lo, la = np.radians(lon), np.radians(lat)
    return np.array([np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la)])


def rodrigues(axis, ang):
    a = axis / np.linalg.norm(axis)
    K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]])
    return np.eye(3) + math.sin(ang) * K + (1 - math.cos(ang)) * K @ K


def rot_matrix(src, dst, theta_deg):
    c, t = vec(*src), vec(*dst)
    ax = np.cross(c, t)
    ang = math.acos(max(-1, min(1, float(c @ t))))
    R1 = np.eye(3) if np.linalg.norm(ax) < 1e-12 else rodrigues(ax, ang)
    return rodrigues(t, math.radians(theta_deg)) @ R1


def apply(R, geom):
    def f(x, y, z=None):
        v = np.stack([np.cos(np.radians(y)) * np.cos(np.radians(x)), np.cos(np.radians(y)) * np.sin(np.radians(x)), np.sin(np.radians(y))])
        w = R @ v
        return np.degrees(np.arctan2(w[1], w[0])), np.degrees(np.arcsin(np.clip(w[2], -1, 1)))
    return transform(lambda x, y, z=None: f(np.asarray(x), np.asarray(y)), geom)


def laea(lon0, lat0):
    l0, p0 = math.radians(lon0), math.radians(lat0)
    def f(x, y, z=None):
        lo, la = np.radians(np.asarray(x)), np.radians(np.asarray(y))
        k = np.sqrt(2 / (1 + math.sin(p0) * np.sin(la) + math.cos(p0) * np.cos(la) * np.cos(lo - l0)))
        return 6371 * k * np.cos(la) * np.sin(lo - l0), 6371 * k * (math.cos(p0) * np.sin(la) - math.sin(p0) * np.cos(la) * np.cos(lo - l0))
    return lambda g: transform(f, g)


def centroid_ll(geom):
    """Spherical-ish centroid: centroid in a LAEA around the planar centroid, converted back."""
    c = geom.representative_point() if geom.is_empty else geom.centroid
    return c.x, c.y
