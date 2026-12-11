// Gemeinsames Streckenraster (TV-3), Logik ohne Karte, DOM und Netz (Konzept: docs/TOURVERLAUF.md, Abschnitt 4.3).
// Das Raster entsteht einmal je Route aus dem Ergebnis von routeAspect (Probe alle SAMPLE_M, je Probe das 3×3-Fenster des Höhenmodells). Steigung, Sonne und das
// Höhenprofil lesen daraus, ohne das Höhenmodell noch einmal abzurufen. Abruf und Zwischenspeicher: route_grid.js.
// Spalten je Probe: km, lat, lon, ele (Höhenmodell, Meter), slope (Grad), aspect (Azimut der Falllinie, Grad), flat, source, known.
// Fehlende Werte sind null, nie 0; known ist false, sobald die Neigung (und damit die Exposition) unbekannt ist.

// Kennung der Route aus Länge, Punktzahl und einer Prüfsumme über alle Koordinaten (auf 1e-6° gerundet, etwa 0,1 m). Gleiche Linie, gleiche Kennung;
// jede Änderung der Linie (Planänderung, andere Datei) ergibt eine andere. Ohne Route null.
export function routeSignature(route) {
  if (!route || !route.points || !route.points.length) return null;
  var h = 0x811c9dc5, pts = route.points;
  function mix(v) {
    for (var s = 0; s < 32; s += 8) { h ^= (v >>> s) & 0xff; h = Math.imul(h, 0x01000193) >>> 0; }
  }
  for (var i = 0; i < pts.length; i++) { mix(Math.round(pts[i].lat * 1e6)); mix(Math.round(pts[i].lon * 1e6)); }
  return pts.length + ':' + Math.round(pts[pts.length - 1].dist) + ':' + (h >>> 0).toString(16);
}

// Raster aus dem Ergebnis von routeAspect. aspect: { samples, sampleM, stepM, flatDeg, source, kind, unknown }; signature: routeSignature der Route.
// Ergebnis { signature, samples: [{ km, lat, lon, ele, slope, aspect, flat, source, known }], sampleM, stepM, flatDeg, source, kind, unknown, aspectResult }.
// aspectResult ist das Ergebnis von routeAspect selbst (die Sonnenrechnung liest daraus Sektoren und Abschnitte).
export function gridFromAspect(aspect, signature) {
  var samples = aspect.samples.map(function (s) {
    return { km: s.km, lat: s.lat, lon: s.lon, ele: s.ele, slope: s.slope, aspect: s.azimuthDeg, flat: s.flat, source: s.source, known: s.slope != null };
  });
  return {
    signature: signature, samples: samples, sampleM: aspect.sampleM, stepM: aspect.stepM, flatDeg: aspect.flatDeg,
    source: aspect.source, kind: aspect.kind, unknown: aspect.unknown, aspectResult: aspect
  };
}

// Höhenreihe des Rasters für das Profil: Linienzüge [{ d (Meter ab Start), e }] aus den Proben mit bekannter Höhe, getrennt dort, wo eine Lücke der Route
// (route.gaps) zwischen zwei Proben liegt. Ergebnis { runs, minEle, maxEle, n }; n = Zahl der Proben mit Höhe.
export function gridElevationRuns(grid, route) {
  var gaps = [];
  if (route && route.gaps && route.points) route.gaps.forEach(function (g) {
    var a = route.points[g.afterIndex], b = route.points[g.afterIndex + 1];
    if (a && b) gaps.push([a.dist, b.dist]);
  });
  var runs = [], cur = [], prev = null, min = null, max = null, n = 0;
  grid.samples.forEach(function (s) {
    if (typeof s.ele !== 'number' || !isFinite(s.ele)) return;
    var d = s.km * 1000;
    if (prev != null && cur.length && gaps.some(function (g) { return d > g[0] && prev < g[1]; })) { runs.push(cur); cur = []; }
    cur.push({ d: d, e: s.ele });
    prev = d; n++;
    if (min == null || s.ele < min) min = s.ele;
    if (max == null || s.ele > max) max = s.ele;
  });
  if (cur.length) runs.push(cur);
  return { runs: runs, minEle: min, maxEle: max, n: n };
}
