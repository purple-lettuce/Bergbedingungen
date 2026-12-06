// Exposition des Geländes entlang der Route (RI14a), Logik ohne Karte, DOM und eigenes Netz. Der Höhenabruf kommt über opts.elevationsAlong herein
// (im Betrieb elevationsAlong aus dem Höhenmodell dem.js, in Tests ein künstliches Gelände). Baut auf der Hangneigungs-Logik aus RI13a auf
// (Fenster und Proben aus route_slope_logic.js, Horn-Verfahren aus slope_logic.js).
//
// Methode (Text für die Anzeige: METHOD_TEXT; Begründung in docs/METHODEN.md, Exposition RI14a):
// - Exposition ist die Himmelsrichtung, in die das Gelände abfällt (Falllinie, bergab gesehen), nicht die Richtung des Weges. Sie kommt wie die Neigung aus dem
//   Höhenmodell im Umfeld des Punktes, nicht aus der GPX-Linie.
// - Fenster und Gradient: dasselbe 3×3-Fenster im Abstand STEP_M (30 m) wie bei der Neigung (RI13a), Nord oben. Das Horn-Verfahren liefert den Anstieg nach Osten
//   (gx) und nach Norden (gn). Die Falllinie zeigt bergab, also zu (-gx, -gn); ihr Azimut ist atan2(-gx, -gn) in Grad im Uhrzeigersinn von Nord (0 = Nord,
//   90 = Ost, 180 = Süd, 270 = West), 0 bis unter 360. Ein Hang, der nach Süden ansteigt, fällt nach Norden ab und hat die Exposition Nord.
// - Sektoren: acht, je 45° breit, wie die Lawinenrose (Kennungen N, NE, E, SE, S, SW, W, NW wie im Lawinenlagebericht). Nord umfasst 337,5° bis unter 22,5°,
//   Nordost 22,5° bis unter 67,5° und so weiter; die Grenze gehört zum Sektor im Uhrzeigersinn dahinter (22,5° ist Nordost).
// - Flach: Unter FLAT_DEG (5°) Neigung hat das Gelände keine verlässliche Richtung (ein Meter Höhenrauschen im Modell kippt die Richtung); der Punkt bekommt
//   "flach" statt eines Sektors, der Azimut bleibt aber als Zahl erhalten (für RI15g). Genau auf der Grenze zählt als geneigt. Die Grenze ist über opts.flatDeg einstellbar.
// - Punkte: wie bei der Neigung alle SAMPLE_M (50 m), Start und Ziel eingeschlossen, bei langen Routen gröber.
// - Abschnitt: je Sektor die Anzahl Proben, dazu die Zahl flacher Proben, und der vorherrschende Sektor (die meisten Proben; bei Gleichstand der erste in der
//   Reihenfolge N bis NW). "flach" ist vorherrschend, wenn mehr Proben flach sind als in jedem einzelnen Sektor. Die Expositionen sind keine Mittelung der Azimute,
//   weil ein Mittel aus Nord und Süd Ost oder West ergäbe, wo kein Hang liegt.
// Fehlende Höhe (NoData, Kachel nicht verfügbar) ergibt "unbekannt" (null), nie "flach" und nie eine Schätzung aus den übrigen Stützstellen. Ein Abschnitt ohne
// bekannte Probe hat keinen vorherrschenden Sektor (null). Keine Aussage über Lawinengefahr: es ist die Geländerichtung laut Modell.

import { hornSlope } from './slope_logic.js';
import { stencilPoints, fixedSections, STEP_M, SAMPLE_M, MAX_SAMPLES } from './route_slope_logic.js';
import { sampleAlong } from './geo.js';

export const FLAT_DEG = 5;   // Neigung, unter der die Exposition "flach" heißt (Grad)
export const FLAT = 'flach'; // Wert statt eines Sektors bei flachem Gelände

// Sektoren im Uhrzeigersinn ab Nord; Mitte des Sektors i ist 45 * i Grad.
export const SECTORS = [
  { id: 'N', name: 'Nord' }, { id: 'NE', name: 'Nord-Ost' }, { id: 'E', name: 'Ost' }, { id: 'SE', name: 'Süd-Ost' },
  { id: 'S', name: 'Süd' }, { id: 'SW', name: 'Süd-West' }, { id: 'W', name: 'West' }, { id: 'NW', name: 'Nord-West' }
];

export const METHOD_TEXT = 'Exposition des Geländes aus dem Höhenmodell (Fenster 60 m × 60 m, Horn-Verfahren): die Himmelsrichtung, in die der Hang abfällt, in acht Sektoren ' +
  'zu je 45° (N, NO, O, SO, S, SW, W, NW). Unter 5° Neigung steht „flach“ statt einer Richtung. Nicht die Richtung des Weges und nicht aus der GPX-Linie; ' +
  'Rinnen, Steilstufen und Grate unter etwa 60 m Breite werden geglättet, Wald und Gebäude können die Richtung verfälschen. Keine Aussage über Lawinengefahr.';

// Sektor-Kennung für einen Azimut in Grad (beliebiger Wert, auch negativ oder über 360); null bei keiner Zahl.
export function sectorOf(azimuthDeg) {
  if (typeof azimuthDeg !== 'number' || !isFinite(azimuthDeg)) return null;
  var a = ((azimuthDeg % 360) + 360) % 360;
  return SECTORS[Math.floor((a + 22.5) / 45) % 8].id;
}

// Azimut der Falllinie in Grad (0 bis unter 360, im Uhrzeigersinn von Nord) in der Mitte einer 3×3-Nachbarschaft. e = neun Höhen zeilenweise (links oben =
// Nordwest bis rechts unten = Südost, wie hornSlope), cell = Zellgröße in Metern. Fehlt eine Höhe, ergibt das null. Völlig ebenes Gelände (kein Gradient) ergibt 0,
// ohne Bedeutung: dort entscheidet die Neigung ("flach").
export function hornAspect(e, cell) {
  for (var i = 0; i < 9; i++) if (typeof e[i] !== 'number' || !isFinite(e[i])) return null;
  var gx = ((e[2] + 2 * e[5] + e[8]) - (e[0] + 2 * e[3] + e[6])) / (8 * cell);   // Anstieg nach Osten
  var gn = ((e[0] + 2 * e[1] + e[2]) - (e[6] + 2 * e[7] + e[8])) / (8 * cell);   // Anstieg nach Norden (obere Zeile liegt im Norden)
  if (gx === 0 && gn === 0) return 0;
  var az = Math.atan2(-gx, -gn) * 180 / Math.PI;                                  // bergab = gegen den Anstieg
  az = (az + 360) % 360;
  return az >= 360 ? 0 : az;   // -1e-15 + 360 rundet auf 360
}

// Exposition an einem Punkt aus neun Höhen (Reihenfolge wie stencilPoints) -> { slope, azimuthDeg, sector, flat }.
// Unbekannte Höhe: alles null, flat false. Sonst sector null und flat true, wenn die Neigung unter flatDeg liegt.
export function terrainAspect(heights, stepM, flatDeg) {
  var slope = hornSlope(heights, stepM);
  if (slope == null) return { slope: null, azimuthDeg: null, sector: null, flat: false };
  var limit = flatDeg >= 0 ? flatDeg : FLAT_DEG, flat = slope < limit, az = hornAspect(heights, stepM);
  return { slope: slope, azimuthDeg: az, sector: flat ? null : sectorOf(az), flat: flat };
}

// Zählung je Abschnitt: Proben { km, sector, flat, known } -> { n, total, counts { N..NW }, flat, dominant (Kennung, 'flach' oder null), dominantShare }.
function summarize(samples) {
  var counts = {}, n = 0, flat = 0;
  SECTORS.forEach(function (s) { counts[s.id] = 0; });
  samples.forEach(function (s) {
    if (!s.known) return;
    n++;
    if (s.flat) flat++; else counts[s.sector]++;
  });
  var dominant = null, best = 0;
  if (n) {
    SECTORS.forEach(function (s) { if (counts[s.id] > best) { best = counts[s.id]; dominant = s.id; } });
    if (flat > best) { best = flat; dominant = FLAT; }
  }
  return { n: n, total: samples.length, counts: counts, flat: flat, dominant: dominant, dominantShare: n ? best / n : null };
}

// Je Abschnitt { fromKm, toKm, n, total, counts, flat, dominant, dominantShare }. Eine Probe gehört zum Abschnitt mit fromKm <= km < toKm; der letzte Abschnitt
// schließt sein Ende ein (Ziel). samples: [{ km, sector, flat, azimuthDeg }]; sections: [{ fromKm, toKm }] aufsteigend.
export function sectionAspects(samples, sections) {
  return sections.map(function (sec, i) {
    var last = i === sections.length - 1;
    var inside = samples.filter(function (s) { return s.km >= sec.fromKm && (s.km < sec.toKm || (last && s.km <= sec.toKm)); })
      .map(function (s) { return { km: s.km, sector: s.sector, flat: s.flat, known: s.azimuthDeg != null }; });
    var sum = summarize(inside);
    return { fromKm: sec.fromKm, toKm: sec.toKm, n: sum.n, total: sum.total, counts: sum.counts, flat: sum.flat, dominant: sum.dominant, dominantShare: sum.dominantShare };
  });
}

// Eine Probe aus den neun Ergebnissen des Höhenabrufs (Reihenfolge wie stencilPoints).
// Ergebnis { slope, azimuthDeg, sector, flat, ele, source, kind, error }; error nennt bei unbekannter Exposition den ersten Grund (Fehlercode des Höhenmodells oder 'nodata').
function sampleFromCells(cells, stepM, flatDeg) {
  var heights = [], error = null, sources = {}, kinds = {};
  cells.forEach(function (c) {
    var h = c && typeof c.ele === 'number' && isFinite(c.ele) ? c.ele : null;
    heights.push(h);
    if (h == null) { if (!error) error = (c && c.error) || 'nodata'; }
    else { sources[c.source || '?'] = true; kinds[c.kind || '?'] = true; }
  });
  while (heights.length < 9) { heights.push(null); if (!error) error = 'nodata'; }
  var t = terrainAspect(heights, stepM, flatDeg), s = Object.keys(sources), k = Object.keys(kinds);
  return {
    slope: t.slope, azimuthDeg: t.azimuthDeg, sector: t.sector, flat: t.flat, ele: heights[4],
    source: s.length === 0 ? null : s.length === 1 ? s[0] : 'mixed',
    kind: k.length === 0 ? null : k.length === 1 ? k[0] : 'mixed',
    error: t.slope == null ? error : null
  };
}

// Exposition des Geländes entlang der Route.
// route: Routenobjekt (route_model.js). opts.elevationsAlong(points) -> Promise<[{ ele, source, kind, error }]> (Pflicht, wie dem.js).
// Weitere Optionen: stepM (Stützstellenabstand), sampleM (Probenabstand), flatDeg (Grenze für "flach"), sections ([{ fromKm, toKm }]) oder sectionM (Länge gleich langer Abschnitte).
// Ergebnis { samples: [{ km, lat, lon, azimuthDeg, sector, flat, slope, ele, source, kind, error }], sections, summary { n, total, counts, flat, dominant, dominantShare },
//   stepM, sampleM, windowM, flatDeg, source (einheitlich, 'mixed' oder null), kind, unknown (Proben ohne Wert), method }.
// sector ist eine Kennung (N bis NW) oder null (flach oder unbekannt: flat unterscheidet); azimuthDeg gibt es auch bei flachem Gelände.
// Einzelne unbekannte Punkte werfen nie; ein Abruf, der als Ganzes scheitert, wirft weiter.
// Lücken der Route (route.gaps) werden nicht gesondert behandelt: die Streckenposition zählt die Lücke nicht mit, Proben liegen auf der Linie.
export async function routeAspect(route, opts) {
  var o = opts || {};
  if (typeof o.elevationsAlong !== 'function') throw new Error('elevationsAlong fehlt');
  var stepM = o.stepM > 0 ? o.stepM : STEP_M;
  var sampleM = o.sampleM > 0 ? o.sampleM : SAMPLE_M;
  var flatDeg = o.flatDeg >= 0 ? o.flatDeg : FLAT_DEG;
  var pts = route && route.points ? route.points : [];
  var total = pts.length ? pts[pts.length - 1].dist : 0;
  if (total / sampleM > MAX_SAMPLES) sampleM = total / MAX_SAMPLES;

  var along = pts.length ? (total > 0 ? sampleAlong(pts, sampleM) : [{ lat: pts[0].lat, lon: pts[0].lon, dist: 0 }]) : [];
  var request = [];
  along.forEach(function (p) { stencilPoints(p.lat, p.lon, stepM).forEach(function (q) { request.push(q); }); });
  var heights = request.length ? await o.elevationsAlong(request) : [];

  var samples = along.map(function (p, i) {
    var r = sampleFromCells(heights.slice(i * 9, i * 9 + 9), stepM, flatDeg);
    // Die Zielprobe liegt exakt bei total / 1000 (wie in routeSlope), damit sie im letzten Abschnitt bleibt.
    var km = total > 0 && i === along.length - 1 ? total / 1000 : p.dist / 1000;
    return { km: km, lat: p.lat, lon: p.lon, azimuthDeg: r.azimuthDeg, sector: r.sector, flat: r.flat, slope: r.slope, ele: r.ele, source: r.source, kind: r.kind, error: r.error };
  });
  var sections = sectionAspects(samples, o.sections || fixedSections(total, o.sectionM));
  var known = samples.filter(function (s) { return s.azimuthDeg != null; });
  var sources = Array.from(new Set(known.map(function (s) { return s.source; }))), kinds = Array.from(new Set(known.map(function (s) { return s.kind; })));
  var sum = summarize(samples.map(function (s) { return { km: s.km, sector: s.sector, flat: s.flat, known: s.azimuthDeg != null }; }));
  return {
    samples: samples, sections: sections,
    summary: { n: sum.n, total: sum.total, counts: sum.counts, flat: sum.flat, dominant: sum.dominant, dominantShare: sum.dominantShare },
    stepM: stepM, sampleM: sampleM, windowM: 2 * stepM, flatDeg: flatDeg,
    source: sources.length === 0 ? null : sources.length === 1 ? sources[0] : 'mixed',
    kind: kinds.length === 0 ? null : kinds.length === 1 ? kinds[0] : 'mixed',
    unknown: samples.length - known.length,
    method: METHOD_TEXT
  };
}
