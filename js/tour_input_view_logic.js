// Eingabe „Wann gehst du?“ (TV-2), reine Logik ohne DOM, Karte und Netz: Felder, Zahlen aus Text, abgeleitete Zeiten und feste Texte. Die Tourzeit selbst rechnet
// tour_time_logic.js (createTourTime), den Zustand hält tour_state.js. Es sind Annahmen des Nutzers (Datum, Startzeit, Tempo), keine Prognose (E22).

import { DEFAULT_PACE } from './tour_time_logic.js';
import { formatDate, formatDuration } from './route_sun_view_logic.js';

export const TITLE = 'Wann gehst du?';
export const NOTE = 'Annahme, keine Prognose: Die Zeiten folgen aus Startzeit und Tempo. Persönliche Leistung, Wetter und Schneelage fließen nicht ein.';
export const NO_START_TEXT = 'Ohne Startzeit rechnen Sonne und Wetter mit ihrer festen Uhrzeit. Mit Startzeit gilt je Kilometer die Uhrzeit, zu der du ihn nach dieser Annahme erreichst.';
export const PACE_SUMMARY = 'Tempo';
export const PACE_SOURCE_TEXT = 'Voreinstellung nach den Angaben des Alpenvereins: 4 km/h horizontal, 300 m/h Aufstieg, 500 m/h Abstieg.';

// Felder des Tempos. key ist der Schlüssel in pace (tour_time_logic.js), step die Schrittweite des Zahlenfelds.
export const PACE_FIELDS = [
  { key: 'horizontalKmh', label: 'Horizontal (km/h)', step: 0.5 },
  { key: 'ascentMh', label: 'Aufstieg (m/h)', step: 10 },
  { key: 'descentMh', label: 'Abstieg (m/h)', step: 10 },
  { key: 'paceFactor', label: 'Gesamtfaktor (1 = Voreinstellung)', step: 0.05 }
];

// Zahl aus Eingabetext (Komma oder Punkt als Dezimaltrenner); null bei leerem oder ungültigem Text.
export function parseNumber(text) {
  var s = String(text == null ? '' : text).trim().replace(',', '.');
  if (!s || !/^[0-9]*\.?[0-9]+$|^[0-9]+\.$/.test(s)) return null;
  var v = +s;
  return isFinite(v) ? v : null;
}

// Zahl für das Feld: Komma, höchstens zwei Nachkommastellen.
export function formatNumber(v) { return String(Math.round(v * 100) / 100).replace('.', ','); }

// Ist das Tempo die Voreinstellung (alle vier Werte)?
export function isDefaultPace(pace) {
  return Object.keys(DEFAULT_PACE).every(function (k) { return pace && pace[k] === DEFAULT_PACE[k]; });
}

// Höchster Punkt der Route aus den Punkten mit Höhe: { km, ele } oder null ohne Höhen.
export function highestPoint(route) {
  var best = null;
  if (route && route.points) route.points.forEach(function (p) {
    if (p.ele != null && (best === null || p.ele > best.ele)) best = { km: p.dist / 1000, ele: p.ele };
  });
  return best;
}

function km1(v) { return v.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }

// Ansicht zur Tourzeit (Ergebnis von createTourTime, { ok: false, error } oder null ohne Startzeit) und Route:
// { state ('none' | 'error' | 'ok'), message (Text zu 'none' und 'error', sonst null), rows [{ key, label, value }], notes [Text] }.
// rows: Start, Ankunft am höchsten Punkt (nur mit Höhen), Ende und Gehzeit, alle in der Ortszeit der Tourzeit.
export function buildView(tourTime, route) {
  var view = { state: 'none', message: NO_START_TEXT, rows: [], notes: [] };
  if (!tourTime) return view;
  if (!tourTime.ok) { view.state = 'error'; view.message = tourTime.error; return view; }
  view.state = 'ok'; view.message = null;
  var tz = tourTime.timeZoneId, local = tourTime.localTime;
  var date = formatDate(dateOf(tourTime.startMs, tz));
  view.rows.push({ key: 'start', label: 'Start', value: date + ', ' + local(tourTime.startMs) });
  var top = highestPoint(route);
  if (top) {
    var eta = tourTime.etaAt(Math.min(Math.max(top.km, tourTime.startKm), tourTime.endKm));
    if (eta) view.rows.push({ key: 'top', label: 'Höchster Punkt', value: local(eta.ms) + ' (' + Math.round(top.ele).toLocaleString('de-DE') + ' m, km ' + km1(top.km) + ')' });
  }
  view.rows.push({ key: 'end', label: 'Ende', value: local(tourTime.endMs) });
  view.rows.push({ key: 'duration', label: 'Dauer', value: formatDuration(tourTime.durationMs / 60000) });
  view.notes.push(tourTime.assumption);
  if (tourTime.verticalNote) view.notes.push(tourTime.verticalNote);
  var tzn = tourTime.timeZone;
  view.notes.push('Ortszeit ' + tzn.id + ' (' + tzn.offsetText + ', ' + (tzn.dst ? 'Sommerzeit' : 'Standardzeit') + ').');
  if (tourTime.localStatus === 'gap') view.notes.push('Diese Uhrzeit gibt es am gewählten Tag wegen der Zeitumstellung nicht. Gerechnet wird mit dem Abstand vor der Umstellung.');
  if (tourTime.localStatus === 'ambiguous') view.notes.push('Diese Uhrzeit kommt am gewählten Tag wegen der Zeitumstellung zweimal vor. Gerechnet wird mit der früheren.');
  if (tourTime.endMs - tourTime.startMs > 0 && dateOf(tourTime.endMs, tz) !== dateOf(tourTime.startMs, tz)) view.notes.push('Die Tour endet am Folgetag (' + formatDate(dateOf(tourTime.endMs, tz)) + ').');
  return view;
}

function pad(n) { return (n < 10 ? '0' : '') + n; }

// Datum 'JJJJ-MM-TT' eines Zeitpunkts in der Zeitzone tz.
function dateOf(ms, tz) {
  var p = {};
  new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(ms)).forEach(function (x) { p[x.type] = x.value; });
  return p.year + '-' + pad(+p.month) + '-' + pad(+p.day);
}
