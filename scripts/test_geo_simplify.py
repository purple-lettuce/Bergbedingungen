"""Tests für geo_simplify.py (ohne Netzwerk): python3 scripts/test_geo_simplify.py"""

import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
import geo_simplify as s

K = s.M_PER_DEG


def to_m(p, lat0=47.0):
    return (p[0] * K * math.cos(math.radians(lat0)), p[1] * K)


def dist_point_segment(p, a, b):
    px, py, ax, ay, bx, by = *p, *a, *b
    dx, dy = bx - ax, by - ay
    seg = dx * dx + dy * dy
    t = 0.0 if seg == 0 else max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / seg))
    return math.hypot(px - (ax + t * dx), py - (ay + t * dy))


def dist_to_line(p, line):
    pts = [to_m(q) for q in line]
    return min(dist_point_segment(to_m(p), pts[i], pts[i + 1]) for i in range(len(pts) - 1))


def wiggly_ring(n=400, seed=3):
    rnd = random.Random(seed)
    ring = []
    for i in range(n):
        a = 2 * math.pi * i / n
        r = 0.02 + 0.0004 * math.sin(7 * a) + rnd.uniform(-0.00002, 0.00002)
        ring.append([11.0 + r * math.cos(a) / math.cos(math.radians(47)), 47.0 + r * math.sin(a)])
    ring.append(list(ring[0]))
    return ring


def inside(pt, ring):
    x, y = pt
    c = False
    for i in range(len(ring) - 1):
        (x1, y1), (x2, y2) = ring[i], ring[i + 1]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            c = not c
    return c


def test_endpoints_kept_and_only_original_vertices_dropped():
    line = [[11 + i * 0.0001, 47 + (0.00001 if i % 2 else 0)] for i in range(50)]
    out = s.simplify_line(line, 3.0)
    assert out[0] == line[0] and out[-1] == line[-1] and len(out) < len(line)
    assert all(p in line for p in out)            # keine Position wird verschoben oder erfunden


def test_deviation_within_tolerance():
    ring = wiggly_ring()
    out = s.simplify_ring(ring, 3.0)
    assert len(out) < len(ring) / 2
    worst = max(dist_to_line(p, out) for p in ring)
    assert worst <= 3.0 + 1.0, worst              # Toleranz plus Rundung auf 5 Nachkommastellen (höchstens etwa 0,8 m)


def test_zero_tolerance_only_rounds():
    line = [[11.123456, 47.654321], [11.2, 47.7], [11.3, 47.65]]
    assert s.simplify_line(line, 0) == line
    assert s.simplify_coordinates("LineString", line, 0) == [[11.12346, 47.65432], [11.2, 47.7], [11.3, 47.65]]


def test_ring_stays_closed_and_never_collapses():
    tiny = [[11.0, 47.0], [11.00001, 47.0], [11.00001, 47.00001], [11.0, 47.0]]       # unter 3 m groß
    out = s.simplify_ring(tiny, 3.0)
    assert len(out) >= 4 and out[0] == out[-1]
    out = s.simplify_ring(wiggly_ring(), 3.0)
    assert out[0] == out[-1] and len(out) >= 4


def test_point_queries_agree_away_from_the_border():
    # Schutzgebiet an einer Stelle: Punkte weiter als Toleranz plus Rundung vom Rand sind innen oder außen wie im Original
    ring = wiggly_ring()
    out = s.simplify_ring(ring, 3.0)
    rnd = random.Random(5)
    checked = 0
    for _ in range(4000):
        pt = [11.0 + rnd.uniform(-0.04, 0.04), 47.0 + rnd.uniform(-0.03, 0.03)]
        if dist_to_line(pt, ring) <= 5.0:
            continue
        checked += 1
        assert inside(pt, ring) == inside(pt, out)
    assert checked > 3000


def test_degenerate_rings_are_removed():
    good = [[11, 47], [11.1, 47], [11.1, 47.1], [11, 47]]
    point = [[11.0, 47.0]]
    line = [[11.0, 47.0], [11.00001, 47.0], [11.0, 47.0]]               # 3 Positionen, Linie statt Fläche
    assert s.simplify_ring(point) is None and s.simplify_ring(line) is None
    assert s.simplify_ring([[11, 47], [11.1, 47], [11.1, 47.1]]) is None  # offen
    # Loch, das zur Linie oder zum Punkt wird, fällt weg; der Außenring bleibt
    assert s.simplify_coordinates("Polygon", [good, line, point]) == [good]
    # entarteter Außenring: Polygon fällt weg, die anderen Polygone bleiben
    assert s.simplify_coordinates("Polygon", [point, good]) == []
    assert s.simplify_coordinates("MultiPolygon", [[good], [line], [point, good], [good, point]]) == [[good], [good]]
    assert s.simplify_coordinates("MultiPolygon", [[line]]) == []


def test_no_ring_below_four_positions_after_simplification():
    rnd = random.Random(11)
    for _ in range(300):
        n = rnd.randint(1, 8)
        ring = [[11 + rnd.uniform(0, 0.00004), 47 + rnd.uniform(0, 0.00004)] for _ in range(n)]
        ring.append(list(ring[0]))
        out = s.simplify_coordinates("Polygon", [ring])
        assert all(len(r) >= 4 and r[0] == r[-1] for r in out)


def test_geometry_types():
    poly = [[[11, 47], [11.1, 47], [11.1, 47.1], [11, 47]]]
    assert s.simplify_coordinates("Polygon", poly) == poly
    assert s.simplify_coordinates("MultiPolygon", [poly, poly]) == [poly, poly]
    lines = [[[11, 47], [11.01, 47.01]], [[12, 47], [12.01, 47.01]]]
    assert s.simplify_coordinates("MultiLineString", lines) == lines
    assert s.simplify_coordinates("Point", [11.123456789, 47.1]) == [11.12346, 47.1]
    assert s.simplify_coordinates("GeometryCollection", "x") == "x"


if __name__ == "__main__":
    tests = [v for k, v in sorted(globals().items()) if k.startswith("test_")]
    for t in tests:
        t()
        print("ok", t.__name__)
    print(len(tests), "Tests bestanden")
