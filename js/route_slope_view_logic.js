// Steigung in Liste und Profil (RI13b), reine Logik ohne DOM, Karte und Netz: Klassen, Abschnittsliste, Band für das Höhenprofil und alle Texte.
// Die Werte kommen aus routeSlope (js/route_slope_logic.js, RI13a); hier werden sie nur eingeteilt und beschriftet. Es ist die Neigung des Geländes laut
// Höhenmodell, nicht die des Weges, und keine Aussage über Lawinengefahr.
//
// Klassen: unter 30°, 30° bis 35°, 35° bis 40°, über 40° (Grenzen wie SLOPE_CLASSES in slope_logic.js, dort ab 40° zusammen mit 40° bis 45° und über 45°). Die Klasse
// folgt dem auf ganze Grad gerundeten Wert, den die Anzeige nennt: so passen Zahl und Klasse immer zusammen (34,6° wird als 35° gezeigt und liegt in 35° bis 40°).
// Die untere Grenze gehört zur steileren Klasse (30° liegt in 30° bis 35°).
// Klasse je Abschnitt ist die Klasse der steilsten Probe des Abschnitts (Maximum): die Modelle zeigen steile Hänge eher zu flach (HN-1), eine Einstufung nach
// dem Mittel würde sie weiter verwässern. Das Mittel und die Anteile der Klassen stehen daneben. Aufeinanderfolgende Abschnitte gleicher Klasse werden in der Liste
// zu einem Eintrag vereint. Fehlende Werte sind "unbekannt" (kein Wert, nie flach).

import { formatRange } from './route_context_logic.js';

export const CLASSES = [
  { id: 'flat', min: 0, max: 30, label: 'unter 30°' },
  { id: 's30', min: 30, max: 35, label: '30° bis 35°' },
  { id: 's35', min: 35, max: 40, label: '35° bis 40°' },
  { id: 's40', min: 40, max: Infinity, label: 'über 40°' }
];
export const UNKNOWN_LABEL = 'unbekannt';

// Die Methode steht im Plan zu RI13. Fällt der Plan nach vollständiger Umsetzung weg, wandert die Methode in ein bleibendes Dokument und dieser Link folgt ihr.
export const METHOD_URL = 'https://github.com/purple-lettuce/Bergbedingungen/blob/main/docs/ROUTE_INTELLIGENCE_PLAN.md#ri13--steigung-entlang-der-route';
export const METHOD_LINK_TEXT = 'Methode und Prüfung (RI13)';

export const TITLE = 'Steigung entlang der Route';
export const IDLE_TEXT = 'Neigung des Geländes je Abschnitt in den Klassen unter 30°, 30° bis 35°, 35° bis 40° und über 40°, berechnet aus dem Höhenmodell. Die Berechnung startet auf Knopfdruck.';
export const PRIVACY_NOTE = 'Beim Berechnen lädt der Browser Kacheln des Höhenmodells (Copernicus GLO-30 über OpenTopography, ersatzweise AWS Terrain Tiles). Abgerufen wird nach Kachel, nicht nach Streckenverlauf; die GPX-Datei wird nicht übertragen.';
export const SCOPE_NOTE = 'Neigung des Geländes laut Höhenmodell, nicht des Weges. Keine Aussage über Lawinengefahr.';

// Median-Fehler (Modell minus Referenz, Grad) je Klasse der Referenz 30° bis 35°, 35° bis 40°, 40° bis 45°, über 45°; Messung HN-1 (05.12.2026) gegen swissALTI3D (2 m),
// Schweiz, 5472 Punkte, Fenster 60 m. Unter 30° ist der Fehler im Mittel null.
export const MEDIAN_ERROR = {
  copernicus: [-2.8, -5.5, -6.5, -12.1],
  terrain: [-4.9, -8.5, -10.3, -17.0]
};
export const SOURCE_NAMES = {
  copernicus: 'Copernicus GLO-30 (Oberflächenmodell, Raster etwa 30 m)',
  terrain: 'AWS Terrain Tiles (Zoom 12, Raster etwa 26 m, Mischmodell)',
  mixed: 'Copernicus GLO-30 und AWS Terrain Tiles (je nach Stelle)'
};

function km1(v) { return v.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
function deg1(v) { return v.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).replace('-', '−'); }

// Ganze Grad wie in der Anzeige ("35°"); null und ungültige Werte ergeben "unbekannt".
export function formatDeg(deg) { return typeof deg === 'number' && isFinite(deg) ? Math.round(deg) + '°' : UNKNOWN_LABEL; }

// Index der Klasse (0 bis 3) zu einer Neigung in Grad; null bei unbekanntem Wert.
export function classOf(deg) {
  if (typeof deg !== 'number' || !isFinite(deg)) return null;
  var r = Math.round(deg);
  for (var i = CLASSES.length - 1; i > 0; i--) if (r >= CLASSES[i].min) return i;
  return 0;
}
export function classLabel(index) { return index == null ? UNKNOWN_LABEL : CLASSES[index].label; }
export function classId(index) { return index == null ? 'unknown' : CLASSES[index].id; }

function inSection(s, sec, last) { return s.km >= sec.fromKm && (s.km < sec.toKm || (last && s.km <= sec.toKm)); }

// Anzahl der Proben je Klasse: { counts: [4], unknown, known, total }.
export function countClasses(samples) {
  var counts = [0, 0, 0, 0], unknown = 0;
  samples.forEach(function (s) {
    var c = classOf(s.slope);
    if (c == null) unknown++; else counts[c]++;
  });
  var known = counts[0] + counts[1] + counts[2] + counts[3];
  return { counts: counts, unknown: unknown, known: known, total: known + unknown };
}

function percent(count, known) {
  if (!known || !count) return '0 %';
  var p = Math.round(100 * count / known);
  return p < 1 ? '<1 %' : p + ' %';
}

// Anteile der Klassen an den bekannten Proben der ganzen Route (die Proben liegen in gleichen Abständen, der Anteil gilt also näherungsweise für die Strecke).
// Ergebnis [{ index, label, id, count, text }] für alle vier Klassen; text z. B. "78 %".
export function routeShares(result) {
  var c = countClasses(result.samples || []);
  return CLASSES.map(function (cl, i) { return { index: i, label: cl.label, id: cl.id, count: c.counts[i], text: percent(c.counts[i], c.known) }; });
}

// Abschnitte der Liste: je Abschnitt aus routeSlope die Klasse der steilsten Probe, aufeinanderfolgende Abschnitte gleicher Klasse vereint.
// Ergebnis [{ fromKm, toKm, cls (Index oder null), n, total, unknown, meanDeg, maxDeg, maxKm, counts [4], sections (Anzahl) }].
export function sectionRuns(result) {
  var secs = result.sections || [], samples = result.samples || [], runs = [];
  secs.forEach(function (sec, i) {
    var inside = samples.filter(function (s) { return inSection(s, sec, i === secs.length - 1); });
    var c = countClasses(inside), cls = classOf(sec.maxDeg), sum = sec.n ? sec.meanDeg * sec.n : 0;
    var prev = runs[runs.length - 1];
    if (prev && prev.cls === cls) {
      prev.toKm = sec.toKm; prev.n += sec.n; prev.total += sec.total; prev.unknown += c.unknown; prev.sum += sum; prev.sections++;
      c.counts.forEach(function (v, k) { prev.counts[k] += v; });
      if (sec.maxDeg != null && (prev.maxDeg == null || sec.maxDeg > prev.maxDeg)) { prev.maxDeg = sec.maxDeg; prev.maxKm = sec.maxKm; }
    } else {
      runs.push({ fromKm: sec.fromKm, toKm: sec.toKm, cls: cls, n: sec.n, total: sec.total, unknown: c.unknown, sum: sum, meanDeg: null, maxDeg: sec.maxDeg, maxKm: sec.maxKm, counts: c.counts, sections: 1 });
    }
  });
  runs.forEach(function (r) { r.meanDeg = r.n ? r.sum / r.n : null; delete r.sum; });
  return runs;
}

// Anteile der Klassen in einem Eintrag als Text, nur Klassen mit Proben: "unter 30° 60 %, 30° bis 35° 40 %"; leer, wenn nur eine Klasse vorkommt.
function sharesText(run) {
  var known = run.counts[0] + run.counts[1] + run.counts[2] + run.counts[3];
  var parts = [];
  run.counts.forEach(function (v, i) { if (v) parts.push(CLASSES[i].label + ' ' + percent(v, known)); });
  return parts.length > 1 ? 'Anteil der Proben: ' + parts.join(', ') : '';
}

// Eintrag der Liste: { cls, id, title, range, lines [Text] }.
export function runItem(run) {
  var lines = [];
  if (run.maxDeg == null) {
    lines.push('Kein Wert aus dem Höhenmodell. Das heißt nicht, dass das Gelände flach ist.');
  } else {
    lines.push('Steilste Probe ' + formatDeg(run.maxDeg) + ' bei km ' + km1(run.maxKm) + ' · Mittel ' + formatDeg(run.meanDeg));
    var shares = sharesText(run);
    if (shares) lines.push(shares);
    if (run.unknown) lines.push(run.unknown.toLocaleString('de-DE') + ' von ' + run.total.toLocaleString('de-DE') + ' Proben ohne Wert (unbekannt)');
  }
  return { cls: run.cls, id: classId(run.cls), title: classLabel(run.cls), range: formatRange(run.fromKm, run.toKm), lines: lines };
}

// Quelle (mit Art des Modells und Rastergröße), Auflösung der Berechnung und Hinweis zur Genauigkeit.
export function sourceLine(result) {
  var name = SOURCE_NAMES[result.source];
  return 'Quelle: ' + (name || 'Höhenmodell (Quelle unbekannt)');
}
export function resolutionLine(result) {
  var sec = result.sections && result.sections.length ? result.sections[0] : null;
  var secM = sec ? Math.round((sec.toKm - sec.fromKm) * 1000 / 10) * 10 : null;
  return 'Auflösung: Fenster ' + result.windowM + ' m × ' + result.windowM + ' m (Stützstellen ' + result.stepM + ' m), eine Probe alle ' + Math.round(result.sampleM) + ' m' +
    (secM ? ', Abschnitte von etwa ' + secM + ' m' : '');
}
function errorSet(keys, i) { return keys.map(function (k) { return deg1(MEDIAN_ERROR[k][i]) + '°'; }).join(' / '); }
export function accuracyNote(source) {
  var keys = source === 'copernicus' ? ['copernicus'] : source === 'terrain' ? ['terrain'] : ['copernicus', 'terrain'];
  var who = keys.length === 1 ? (keys[0] === 'copernicus' ? 'Copernicus' : 'Terrain Tiles') : 'Copernicus / Terrain Tiles';
  return 'Das Höhenmodell zeigt steile Hänge eher zu flach. Gemessen in der Schweiz (Prüfung HN-1, Referenz swissALTI3D mit 2 m Auflösung) liegt der mittlere Fehler (Median, ' + who + ') ' +
    'bei Hängen von 30° bis 35° bei ' + errorSet(keys, 0) + ', von 35° bis 40° bei ' + errorSet(keys, 1) + ', von 40° bis 45° bei ' + errorSet(keys, 2) + ' und über 45° bei ' + errorSet(keys, 3) +
    '; unter 30° stimmt das Modell im Mittel. Die Klassen sind deshalb Untergrenzen: Ein Abschnitt kann steiler sein, als hier gezeigt. Österreich ist nicht geprüft.';
}

// Ansicht zum Zustand: state 'idle' | 'loading' | 'failed' | 'done', result von routeSlope (nur bei 'done').
// Ergebnis { headline, canCompute, items [runItem], shares [routeShares] (leer ohne Werte), notes [Text], details [Text] (Quelle, Auflösung, Genauigkeit), method {text, url} }.
export function buildView(state, result) {
  var view = { headline: '', canCompute: false, items: [], shares: [], notes: [], details: [], method: { text: METHOD_LINK_TEXT, url: METHOD_URL } };
  if (state === 'idle') {
    view.headline = IDLE_TEXT; view.canCompute = true; view.notes = [PRIVACY_NOTE, SCOPE_NOTE];
    return view;
  }
  if (state === 'loading') { view.headline = 'Neigung wird aus dem Höhenmodell berechnet …'; return view; }
  if (state !== 'done' || !result) {
    view.headline = 'Die Neigung konnte nicht berechnet werden (Höhenmodell nicht erreichbar). Das heißt nicht, dass das Gelände flach ist.';
    view.canCompute = true;
    return view;
  }
  var total = result.samples.length, known = total - result.unknown;
  if (!known) {
    view.headline = 'Für diese Route liegen keine Werte aus dem Höhenmodell vor. Das heißt nicht, dass das Gelände flach ist.';
    view.canCompute = true;
    return view;
  }
  var max = result.summary.maxDeg;
  view.headline = 'Steilste Probe: ' + formatDeg(max) + ' (' + classLabel(classOf(max)) + ') bei km ' + km1(result.summary.maxKm) + '. Mittel über die Route: ' + formatDeg(result.summary.meanDeg) + '.';
  view.shares = routeShares(result);
  view.items = sectionRuns(result).map(runItem);
  if (result.unknown) view.notes.push(result.unknown.toLocaleString('de-DE') + ' von ' + total.toLocaleString('de-DE') + ' Proben ohne Wert aus dem Höhenmodell (unbekannt, nicht flach).');
  view.notes.push(SCOPE_NOTE);
  view.details = [sourceLine(result), resolutionLine(result), accuracyNote(result.source)];
  return view;
}

// Band für das Höhenprofil: je Probe das Stück der Strecke bis zur Mitte zum Nachbarn, aufeinanderfolgende gleiche Klassen vereint.
// Ergebnis [{ fromKm, toKm, cls (Index oder null) }], lückenlos von km 0 bis zur Länge; leer ohne Proben.
export function profileBands(result) {
  var s = result && result.samples ? result.samples : [], out = [];
  s.forEach(function (p, i) {
    var from = i === 0 ? 0 : (s[i - 1].km + p.km) / 2, to = i === s.length - 1 ? p.km : (p.km + s[i + 1].km) / 2;
    var cls = classOf(p.slope), last = out[out.length - 1];
    if (last && last.cls === cls) last.toKm = to; else out.push({ fromKm: from, toKm: to, cls: cls });
  });
  return out;
}

// Zusatz zur Positionsanzeige im Profil: " · Hang 33° (30° bis 35°)" bzw. " · Hang unbekannt" an der nächsten Probe; leer ohne Ergebnis.
export function slopeReadout(result, km) {
  var s = result && result.samples ? result.samples : [];
  if (!s.length) return '';
  var best = s[0];
  s.forEach(function (p) { if (Math.abs(p.km - km) < Math.abs(best.km - km)) best = p; });
  var c = classOf(best.slope);
  return c == null ? ' · Hang unbekannt' : ' · Hang ' + formatDeg(best.slope) + ' (' + CLASSES[c].label + ')';
}

// Legende des Bandes: vier Klassen und "unbekannt" als [{ id, label }] sowie der Text mit Quelle und Auflösung.
export function legendItems() {
  return CLASSES.map(function (c) { return { id: c.id, label: c.label }; }).concat([{ id: 'unknown', label: UNKNOWN_LABEL }]);
}
export function legendText(result) {
  return 'Band über dem Profil: Neigung des Geländes laut Höhenmodell. ' + sourceLine(result) + ' · Fenster ' + result.windowM + ' m × ' + result.windowM + ' m. Klassen sind Untergrenzen.';
}
