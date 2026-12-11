// Steigung des Geländes entlang der Route (RI13a), Logik ohne Karte, DOM und eigenes Netz. Der Höhenabruf kommt über opts.elevationsAlong herein
// (im Betrieb elevationsAlong aus dem Höhenmodell dem.js, in Tests ein künstliches Gelände).
//
// Methode (Text für die Anzeige: METHOD_TEXT; Begründung in docs/METHODEN.md, Hangneigung entlang der Route RI13):
// - Hangneigung, nicht Wegneigung. Die Neigung kommt aus dem Höhenmodell (DEM) im Umfeld des Punktes, nicht aus der GPX-Linie. Die Wegneigung (Höhenunterschied
//   der Linie durch ihre Länge) ist null, wenn der Weg quer am Hang entlangführt, und von den GPX-Höhen verrauscht; die Hangneigung ist der steilste Gradient
//   des Geländes an dieser Stelle, unabhängig von der Richtung des Weges und ohne die GPX-Höhen. Die Werte gelten für das Gelände, nicht für den Weg.
// - Fenster: 3×3 Stützstellen im Abstand STEP_M (30 m, etwa die Zellgröße von Copernicus GLO-30), also 60 m × 60 m um den Punkt, Nord nach oben. Jede Stützstelle
//   fragt die Höhe über das Höhenmodell ab (bilinear interpoliert). Daraus rechnet das Horn-Verfahren (hornSlope aus slope_logic.js, wie GDAL und ArcGIS)
//   die Neigung in Grad. Die Fenstergröße glättet: Rinnen, Steilstufen und Grate unter etwa 60 m Breite fallen heraus, steile Hänge werden eher unterschätzt.
//   Für feinere Quellen (BEV, swissALTI3D) wird stepM kleiner gewählt (5 bis 10 m).
// - Punkte: Die Route wird alle SAMPLE_M (50 m) abgetastet (Start, Ziel eingeschlossen), bei langen Routen gröber (etwa MAX_SAMPLES Proben, plus das Ziel).
// - Abschnitt: Mittel (Mittelwert der Probenwerte in Grad, nahezu gleiche Abstände, also näherungsweise streckengewichtet; nur die letzte Probe vor dem Ziel liegt meist enger) und Maximum (größte Probe, mit Ort). Das Maximum ist
//   der empfindlichste Wert (eine Probe, Modellrauschen, Oberflächenmodell mit Bäumen und Gebäuden) und keine Aussage über den steilsten Meter.
// Fehlende Höhe (NoData, Kachel nicht verfügbar) ergibt "unbekannt" (null), nie 0 und nie eine Schätzung aus den übrigen Stützstellen. Ein Abschnitt ohne
// bekannte Probe hat Mittel und Maximum null. Keine Aussage über Lawinengefahr: es ist die Geländeneigung laut Modell.

import { hornSlope } from './slope_logic.js';
import { sampleAlong } from './geo.js';

export const STEP_M = 30;         // Abstand der Stützstellen im Fenster (Meter)
export const SAMPLE_M = 50;       // Abstand der Proben entlang der Route (Meter)
export const MAX_SAMPLES = 2000;  // Richtwert der Proben; darüber wird der Abstand vergrößert. Mit dem Ziel (und Gleitkommarundung) bis MAX_SAMPLES + 1 Proben, also bis 18 009 Höhenabrufe
export const SECTION_M = 500;     // Länge eines Abschnitts, wenn keine eigenen Abschnitte übergeben werden

export const METHOD_TEXT = 'Neigung des Geländes aus dem Höhenmodell (Fenster 60 m × 60 m, Horn-Verfahren), nicht aus der GPX-Linie und nicht die Neigung des Weges. ' +
  'Rinnen, Steilstufen und Grate unter etwa 60 m Breite werden geglättet, steile Hänge eher unterschätzt; Wald und Gebäude erscheinen steiler. Keine Aussage über Lawinengefahr.';

// Meter je Grad Breite auf der Kugel mit dem Radius aus geo.js (6 371 008,8 m); bei Abständen von wenigen zehn Metern ohne messbaren Fehler.
const M_PER_DEG = 6371008.8 * Math.PI / 180;

// Die neun Stützstellen des Fensters um einen Punkt, zeilenweise von links oben (Nordwest) bis rechts unten (Südost); die Mitte (Index 4) ist der Punkt selbst.
// Reihenfolge wie bei hornSlope. Ergebnis [{ lat, lon }] (9 Einträge).
export function stencilPoints(lat, lon, stepM) {
  var dLat = stepM / M_PER_DEG, dLon = stepM / (M_PER_DEG * Math.cos(lat * Math.PI / 180)), out = [];
  for (var r = -1; r <= 1; r++) for (var c = -1; c <= 1; c++) out.push({ lat: lat - r * dLat, lon: lon + c * dLon });   // Zeile -1 liegt im Norden
  return out;
}

// Abschnitte gleicher Länge: ganze Zahl von Abschnitten nahe sectionM (mindestens einer), alle gleich lang. Ergebnis [{ fromKm, toKm }].
// Die Strecke null ergibt einen Abschnitt von km 0 bis 0.
export function fixedSections(lengthM, sectionM) {
  var len = lengthM > 0 ? lengthM : 0, size = sectionM > 0 ? sectionM : SECTION_M;
  var n = Math.max(1, Math.round(len / size)), out = [];
  // Grenzen aus demselben Ausdruck: das Ende eines Abschnitts ist der Anfang des nächsten, das Ende des letzten exakt die Länge
  // (len * n / n ist in Gleitkomma nicht immer len; die Zielprobe fiele sonst aus dem letzten Abschnitt).
  function edgeKm(i) { return (i >= n ? len : len * i / n) / 1000; }
  for (var i = 0; i < n; i++) out.push({ fromKm: edgeKm(i), toKm: edgeKm(i + 1) });
  return out;
}

// Mittel und Maximum aus Proben { km, slope } (slope Grad oder null). Ergebnis { n, total, meanDeg, maxDeg, maxKm }; ohne bekannte Probe null.
function summarize(samples) {
  var n = 0, sum = 0, max = null, maxKm = null;
  samples.forEach(function (s) {
    if (s.slope == null) return;
    n++; sum += s.slope;
    if (max == null || s.slope > max) { max = s.slope; maxKm = s.km; }
  });
  return { n: n, total: samples.length, meanDeg: n ? sum / n : null, maxDeg: max, maxKm: maxKm };
}

// Je Abschnitt { fromKm, toKm, n (Proben mit Wert), total (alle Proben), meanDeg, maxDeg, maxKm }. Eine Probe gehört zum Abschnitt mit fromKm <= km < toKm;
// der letzte Abschnitt schließt sein Ende ein (Ziel). samples: [{ km, slope }]; sections: [{ fromKm, toKm }] aufsteigend.
export function sectionSlopes(samples, sections) {
  return sections.map(function (sec, i) {
    var last = i === sections.length - 1;
    var inside = samples.filter(function (s) { return s.km >= sec.fromKm && (s.km < sec.toKm || (last && s.km <= sec.toKm)); });
    var sum = summarize(inside);
    return { fromKm: sec.fromKm, toKm: sec.toKm, n: sum.n, total: sum.total, meanDeg: sum.meanDeg, maxDeg: sum.maxDeg, maxKm: sum.maxKm };
  });
}

// Neigung je Probe aus den neun Ergebnissen des Höhenabrufs (Reihenfolge wie stencilPoints) -> { slope, ele, source, kind, error }.
// slope null, sobald eine Stützstelle unbekannt ist (error nennt den ersten Grund: Fehlercode des Höhenmodells oder 'nodata'); ele ist die Modellhöhe in der Mitte.
function sampleFromCells(cells, stepM) {
  var heights = [], error = null, sources = {}, kinds = {};
  cells.forEach(function (c) {
    var h = c && typeof c.ele === 'number' && isFinite(c.ele) ? c.ele : null;
    heights.push(h);
    if (h == null) { if (!error) error = (c && c.error) || 'nodata'; }
    else { sources[c.source || '?'] = true; kinds[c.kind || '?'] = true; }
  });
  while (heights.length < 9) { heights.push(null); if (!error) error = 'nodata'; }
  var slope = hornSlope(heights, stepM);
  var s = Object.keys(sources), k = Object.keys(kinds);
  return {
    slope: slope, ele: heights[4],
    source: s.length === 0 ? null : s.length === 1 ? s[0] : 'mixed',
    kind: k.length === 0 ? null : k.length === 1 ? k[0] : 'mixed',
    error: slope == null ? error : null
  };
}

// Neigung entlang der Route aus einem fertigen Ergebnis von routeAspect (dieselben 3×3-Fenster, dieselbe Neigung je Probe; TV-3, gemeinsames Streckenraster),
// ohne Höhenabruf. Ergebnis wie routeSlope. opts: sections oder sectionM wie dort.
export function slopeFromAspect(aspect, opts) {
  var o = opts || {};
  var lastKm = aspect.samples.length ? aspect.samples[aspect.samples.length - 1].km : 0;
  var secs = o.sections || fixedSections(lastKm * 1000, o.sectionM);
  if (!o.sections) secs[secs.length - 1].toKm = lastKm;   // km * 1000 / 1000 kann um ein ulp abweichen; das Ziel muss im letzten Abschnitt bleiben
  var samples = aspect.samples.map(function (s) {
    return { km: s.km, lat: s.lat, lon: s.lon, slope: s.slope, ele: s.ele, source: s.source, kind: s.kind, error: s.error };
  });
  var sections = sectionSlopes(samples, secs);
  var known = samples.filter(function (s) { return s.slope != null; });
  var sources = Array.from(new Set(known.map(function (s) { return s.source; }))), kinds = Array.from(new Set(known.map(function (s) { return s.kind; })));
  return {
    samples: samples, sections: sections, summary: summarize(samples),
    stepM: aspect.stepM, sampleM: aspect.sampleM, windowM: 2 * aspect.stepM,
    source: sources.length === 0 ? null : sources.length === 1 ? sources[0] : 'mixed',
    kind: kinds.length === 0 ? null : kinds.length === 1 ? kinds[0] : 'mixed',
    unknown: samples.length - known.length,
    method: METHOD_TEXT
  };
}

// Neigung des Geländes entlang der Route.
// route: Routenobjekt (route_model.js). opts.elevationsAlong(points) -> Promise<[{ ele, source, kind, error }]> (Pflicht, wie dem.js).
// Weitere Optionen: stepM (Stützstellenabstand), sampleM (Probenabstand), sections ([{ fromKm, toKm }]) oder sectionM (Länge gleich langer Abschnitte).
// Ergebnis { samples: [{ km, lat, lon, slope, ele, source, kind, error }], sections, summary { n, total, meanDeg, maxDeg, maxKm },
//   stepM, sampleM, windowM, source (einheitlich, 'mixed' oder null), kind, unknown (Proben ohne Wert), method }.
// Einzelne unbekannte Punkte werfen nie; ein Abruf, der als Ganzes scheitert, wirft weiter.
// Lücken der Route (route.gaps) werden nicht gesondert behandelt: die Streckenposition zählt die Lücke nicht mit, Proben liegen auf der Linie.
export async function routeSlope(route, opts) {
  var o = opts || {};
  if (typeof o.elevationsAlong !== 'function') throw new Error('elevationsAlong fehlt');
  var stepM = o.stepM > 0 ? o.stepM : STEP_M;
  var sampleM = o.sampleM > 0 ? o.sampleM : SAMPLE_M;
  var pts = route && route.points ? route.points : [];
  var total = pts.length ? pts[pts.length - 1].dist : 0;
  if (total / sampleM > MAX_SAMPLES) sampleM = total / MAX_SAMPLES;

  var along = pts.length ? (total > 0 ? sampleAlong(pts, sampleM) : [{ lat: pts[0].lat, lon: pts[0].lon, dist: 0 }]) : [];
  var request = [];
  along.forEach(function (p) { stencilPoints(p.lat, p.lon, stepM).forEach(function (q) { request.push(q); }); });
  var heights = request.length ? await o.elevationsAlong(request) : [];

  var samples = along.map(function (p, i) {
    var r = sampleFromCells(heights.slice(i * 9, i * 9 + 9), stepM);
    // Die Zielprobe liegt exakt bei total / 1000 (pointAtKm rechnet über km * 1000 und kann um ein ulp abweichen); so bleibt sie im letzten Abschnitt.
    var km = total > 0 && i === along.length - 1 ? total / 1000 : p.dist / 1000;
    return { km: km, lat: p.lat, lon: p.lon, slope: r.slope, ele: r.ele, source: r.source, kind: r.kind, error: r.error };
  });
  var sections = sectionSlopes(samples, o.sections || fixedSections(total, o.sectionM));
  var known = samples.filter(function (s) { return s.slope != null; });
  var sources = Array.from(new Set(known.map(function (s) { return s.source; }))), kinds = Array.from(new Set(known.map(function (s) { return s.kind; })));
  return {
    samples: samples, sections: sections, summary: summarize(samples),
    stepM: stepM, sampleM: sampleM, windowM: 2 * stepM,
    source: sources.length === 0 ? null : sources.length === 1 ? sources[0] : 'mixed',
    kind: kinds.length === 0 ? null : kinds.length === 1 ? kinds[0] : 'mixed',
    unknown: samples.length - known.length,
    method: METHOD_TEXT
  };
}
