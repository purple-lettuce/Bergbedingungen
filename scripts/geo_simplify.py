"""Vereinfachung von GeoJSON-Geometrien für die Anzeige (Douglas-Peucker, nur Standardbibliothek).

Gemeinsam genutzt von build_geojson.py (Schutzgebiete) und fetch_closures.py (Sperrungen). Es werden nur Stützpunkte
weggelassen und Koordinaten gerundet; keine Position wird verschoben. Der Abstand der Originalkontur zur vereinfachten
Kontur liegt höchstens bei TOLERANCE_M plus Rundung (siehe docs/METHODEN.md, Abschnitt Datenmenge der Anzeigedaten).
"""

import math

TOLERANCE_M = 3.0       # größter Abstand der weggelassenen Stützpunkte zur vereinfachten Kontur
DECIMALS = 5            # Koordinatenrundung: 5 Nachkommastellen = etwa 1,1 m
M_PER_DEG = 111320.0    # Meter je Breitengrad


def _project(points):
    """Lokale ebene Näherung in Metern (Länge mit Kosinus der mittleren Breite gestreckt)."""
    lat0 = sum(p[1] for p in points) / len(points)
    kx = M_PER_DEG * math.cos(math.radians(lat0))
    return [(p[0] * kx, p[1] * M_PER_DEG) for p in points]


def simplify_line(points, tolerance_m=TOLERANCE_M):
    """Douglas-Peucker auf einer Liste von [Länge, Breite]; Anfangs- und Endpunkt bleiben erhalten."""
    n = len(points)
    if n <= 2 or tolerance_m <= 0:
        return list(points)
    xy = _project(points)
    keep = [False] * n
    keep[0] = keep[-1] = True
    limit = tolerance_m * tolerance_m
    stack = [(0, n - 1)]
    while stack:
        a, b = stack.pop()
        ax, ay = xy[a]
        dx, dy = xy[b][0] - ax, xy[b][1] - ay
        seg = dx * dx + dy * dy
        far, far_i = -1.0, -1
        for i in range(a + 1, b):
            px, py = xy[i][0] - ax, xy[i][1] - ay
            if seg == 0:
                d = px * px + py * py
            else:
                t = max(0.0, min(1.0, (px * dx + py * dy) / seg))
                d = (px - t * dx) ** 2 + (py - t * dy) ** 2
            if d > far:
                far, far_i = d, i
        if far > limit:
            keep[far_i] = True
            stack.append((a, far_i))
            stack.append((far_i, b))
    return [p for p, k in zip(points, keep) if k]


def _round(points):
    """Rundet und entfernt direkt aufeinanderfolgende Duplikate."""
    out = []
    for p in points:
        q = [round(p[0], DECIMALS), round(p[1], DECIMALS)]
        if not out or q != out[-1]:
            out.append(q)
    return out


def simplify_ring(ring, tolerance_m=TOLERANCE_M):
    """Ring eines Polygons (erste = letzte Position). Wird er durch die Vereinfachung zu klein (unter 4 Positionen),
    bleibt er gerundet erhalten. Ist er schon nach dem Runden entartet (offen, unter 4 Positionen oder unter 3
    verschiedenen Ecken), gibt die Funktion None zurück."""
    rounded = _round(ring)
    if not _is_valid_ring(rounded):
        return None
    out = _round(simplify_line(rounded, tolerance_m))
    if not _is_valid_ring(out):
        return rounded
    return out


def _is_valid_ring(ring):
    return len(ring) >= 4 and ring[0] == ring[-1] and len({tuple(p) for p in ring}) >= 3


def _simplify_polygon(rings, tolerance_m):
    """Außenring zuerst. Ein entarteter Außenring lässt das Polygon wegfallen (None), ein entartetes Loch fällt weg."""
    if not rings:
        return None
    outer = simplify_ring(rings[0], tolerance_m)
    if outer is None:
        return None
    holes = [h for h in (simplify_ring(r, tolerance_m) for r in rings[1:]) if h is not None]
    return [outer] + holes


def simplify_coordinates(geom_type, coords, tolerance_m=TOLERANCE_M):
    """Vereinfacht die Koordinaten von Polygon, MultiPolygon, LineString und MultiLineString; anderes (Punkte) wird nur gerundet.

    Entartete Polygone fallen weg: bei Polygon ergibt das [], bei MultiPolygon fehlen sie in der Liste."""
    if geom_type == "Polygon":
        return _simplify_polygon(coords, tolerance_m) or []
    if geom_type == "MultiPolygon":
        polys = (_simplify_polygon(poly, tolerance_m) for poly in coords)
        return [poly for poly in polys if poly is not None]
    if geom_type == "LineString":
        return _simplify_open(coords, tolerance_m)
    if geom_type == "MultiLineString":
        return [_simplify_open(line, tolerance_m) for line in coords]
    if geom_type == "Point":
        return [round(coords[0], DECIMALS), round(coords[1], DECIMALS)]
    return coords

def _simplify_open(line, tolerance_m):
    rounded = _round(line)
    out = _round(simplify_line(rounded, tolerance_m))
    return out if len(out) >= 2 or len(rounded) < 2 else rounded
