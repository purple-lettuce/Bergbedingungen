// Sonne und Schatten in Liste und Profil (RI15j), reine Logik ohne DOM, Karte und Netz: Eingabe (Datum, Uhrzeit oder Zeitfenster), Zustände, Abschnittsliste, Band für das
// Höhenprofil und alle Texte. Die Werte kommen aus sunFromAspect (js/route_sun_logic.js, RI15i); hier wird nichts neu berechnet, nur eingeteilt und beschriftet.
// Es ist berechnete Besonnung aus Sonnenstand und Gelände (Eigenschatten) ohne Bewölkung und ohne Fernschatten: keine Aussage über Sonnenschein, Wetter oder Eignung.
//
// Zustände je Abschnitt (wie in RI15i): sonnig, gemischt, schattig, Nacht (Sonne unter dem Horizont), unbekannt (zu wenige Höhenwerte, nie als schattig gezeigt).
// In der Abschnittsliste werden aufeinanderfolgende Abschnitte mit gleichem Zustand und gleicher Tagesklasse (ganztägig sonnig, überwiegend sonnig, überwiegend schattig,
// nie besonnt) zu einem Eintrag vereint; Dauer und Zeiten stehen dort als Spanne, wenn die Abschnitte nicht übereinstimmen. Dauern sind auf 5 Minuten gerundet
// (die Besonnung wird alle 5 Minuten abgetastet).

import { formatRange } from './route_context_logic.js';
import { DEFAULT_TIME_ZONE, parseQuery, describeTimeZone, localParts } from './route_sun_logic.js';

export const TITLE = 'Hangbesonnung (nur Eigenschatten)';
// Dauerhafter Hinweis, wörtlich wie in docs/METHODEN.md (Sonne und Schatten entlang der Route). Er steht im Block (immer) und bei der Legende des Bandes im Profil.
export const HINT = 'Berechnete Hangbesonnung aus Sonnenstand und Gelände, nur Eigenschatten des Hangs: ohne Beschattung durch umliegende Berge und Wald, ohne Gebäude und ohne Bewölkung. Beschreibt Sonne und Schatten, keine Wetterprognose und keine Eignung.';
export const IDLE_TEXT = 'Welche Abschnitte der Route liegen an einem gewählten Tag zu einer Uhrzeit oder in einem Zeitfenster in der Sonne und welche im Schatten? Die Berechnung startet auf Knopfdruck.';
export const PRIVACY_NOTE = 'Beim Berechnen lädt der Browser Kacheln des Höhenmodells (Copernicus GLO-30 über OpenTopography, ersatzweise AWS Terrain Tiles). Abgerufen wird nach Kachel, nicht nach Streckenverlauf; die GPX-Datei wird nicht übertragen. Datum und Uhrzeit lassen sich danach ohne neuen Abruf ändern.';
export const TIME_NOTE = 'Die gewählte Uhrzeit gilt für die ganze Route, es gibt keine Gehzeitprognose. Zeiten aus der GPX-Datei werden nicht verwendet.';
export const TOUR_NOTE = 'Je Abschnitt gilt die Uhrzeit, zu der die Tourzeit („Wann gehst du?“, Annahme des Nutzers, keine Prognose) den Kilometer erreicht. Wetter und Schneelage fließen nicht ein.';
export const TOUR_FIELDS_NOTE = 'Die Uhrzeit je Kilometer kommt aus „Wann gehst du?“. Ohne Startzeit dort gilt die feste Uhrzeit oder das Zeitfenster.';
export const NO_DATA_NOTE = 'Das heißt nicht, dass dort Sonne oder Schatten herrscht.';

// Die Methode steht in docs/METHODEN.md; wird der Abschnitt umbenannt, muss dieser Link (Anker) mitgezogen werden.
export const METHOD_URL = 'https://github.com/purple-lettuce/Bergbedingungen/blob/main/docs/METHODEN.md#sonne-und-schatten-entlang-der-route-ri15i-ri15j';
export const METHOD_LINK_TEXT = 'Methode und Prüfung (RI15i)';

export const MODES = [{ id: 'time', label: 'Uhrzeit' }, { id: 'window', label: 'Zeitfenster' }];
export const DEFAULT_TIME = '12:00', DEFAULT_FROM = '09:00', DEFAULT_TO = '15:00';

// Zustände in der Reihenfolge von Liste, Anteilen und Legende. id ist Teil des CSS-Klassennamens (mr-sunshade--<id>).
export const STATES = [
  { key: 'sun', id: 'sun', label: 'sonnig' },
  { key: 'mixed', id: 'mixed', label: 'gemischt' },
  { key: 'shade', id: 'shade', label: 'schattig' },
  { key: 'night', id: 'night', label: 'Nacht' },
  { key: 'unknown', id: 'unknown', label: 'unbekannt' }
];
var BY_KEY = {};
STATES.forEach(function (s) { BY_KEY[s.key] = s; });
export function stateLabel(key) { return (BY_KEY[key] || BY_KEY.unknown).label; }
export function stateId(key) { return (BY_KEY[key] || BY_KEY.unknown).id; }

export const DAY_CLASS_LABELS = { allDay: 'ganztägig sonnig', mostlySun: 'überwiegend sonnig', mostlyShade: 'überwiegend schattig', none: 'nie besonnt' };

function km1(v) { return v.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
function pad(n) { return (n < 10 ? '0' : '') + n; }

// 'JJJJ-MM-TT' -> 'TT.MM.JJJJ'; ungültige Werte bleiben unverändert.
export function formatDate(iso) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso));
  return m ? m[3] + '.' + m[2] + '.' + m[1] : String(iso);
}

// Dauer in Minuten als "5 h 10 min", "40 min" oder "6 h", auf 5 Minuten gerundet; null ergibt "unbekannt".
export function formatDuration(minutes) {
  if (typeof minutes !== 'number' || !isFinite(minutes)) return 'unbekannt';
  var r = Math.max(0, Math.round(minutes / 5) * 5), h = Math.floor(r / 60), m = r % 60;
  if (!h) return m + ' min';
  return h + ' h' + (m ? ' ' + m + ' min' : '');
}

// ---- Eingabe ----

// Voreinstellung der Zeitwahl: heutiges Datum in der Zeitzone tz, Uhrzeit 12:00 (Fenster 09:00 bis 15:00).
export function defaultInput(nowMs, tz) {
  var l = localParts(typeof nowMs === 'number' && isFinite(nowMs) ? nowMs : Date.now(), tz || DEFAULT_TIME_ZONE);
  return { date: l.year + '-' + pad(l.month) + '-' + pad(l.day), mode: 'time', time: DEFAULT_TIME, from: DEFAULT_FROM, to: DEFAULT_TO };
}

// Eingabe des Formulars als Anfrage an sunFromAspect: { date, time } oder { date, from, to }, Zeitzone nur, wenn angegeben.
export function toQuery(input, tz) {
  var q = { date: input.date };
  if (input.mode === 'window') { q.from = input.from; q.to = input.to; } else q.time = input.time;
  if (tz) q.timeZone = tz;
  return q;
}

// Anfrage an sunFromAspect aus der Tourzeit (createTourTime, ok): Zeitpunkt des Starts; die Uhrzeit je Kilometer kommt über opts.etaAt (tourOptions). null ohne gültige Tourzeit.
export function tourQuery(tourTime) {
  if (!tourTime || !tourTime.ok) return null;
  var q = { at: tourTime.startMs };
  if (tourTime.timeZone && tourTime.timeZone.source === 'given') q.timeZone = tourTime.timeZoneId;
  return q;
}
export function tourOptions(tourTime) { return tourTime && tourTime.ok ? { etaAt: tourTime.etaAt } : null; }

// Beschreibung der Zeitzone zur Eingabe, auch vor der Berechnung (die Zeitzone steht neben der Zeitwahl): { id, source, utcOffsetMinutes, offsetText, dst }
// oder null bei ungültiger Eingabe.
export function timeZoneFor(input, tz) {
  var q = parseQuery(toQuery(input, tz));
  return q.ok ? describeTimeZone(q.instantMs, q.tz, q.tzSource) : null;
}

// "Ortszeit Europe/Vienna (UTC+01:00, Standardzeit), Voreinstellung. Alle Uhrzeiten gelten in dieser Zeitzone."
export function timeZoneText(tz) {
  if (!tz) return 'Ortszeit Europe/Vienna (Voreinstellung). Alle Uhrzeiten gelten in dieser Zeitzone.';
  return 'Ortszeit ' + tz.id + ' (' + tz.offsetText + ', ' + (tz.dst ? 'Sommerzeit' : 'Standardzeit') + ')' + (tz.source === 'default' ? ', Voreinstellung' : '') +
    '. Alle Uhrzeiten gelten in dieser Zeitzone, auch wenn die Route in einer anderen liegt.';
}

// Hinweis zur Zeitumstellung (localStatus aus der Eingabe); leer, wenn nichts zu sagen ist.
export function localStatusNote(status) {
  if (status === 'gap') return 'Diese Uhrzeit gibt es am gewählten Tag wegen der Zeitumstellung nicht. Gerechnet wird mit dem Abstand vor der Umstellung.';
  if (status === 'ambiguous') return 'Diese Uhrzeit kommt am gewählten Tag wegen der Zeitumstellung zweimal vor. Gerechnet wird mit der früheren.';
  return '';
}

// Zeitangabe zur Eingabe: "am 04.12.2026 um 12:00", "am 04.12.2026 von 09:00 bis 15:00" bzw. mit Tourzeit "am 04.12.2026 ab 08:30 nach Tourzeit".
export function whenText(query) {
  if (!query) return '';
  if (query.kind === 'tour') return 'am ' + formatDate(query.date) + ' ab ' + query.time + ' nach Tourzeit';
  return 'am ' + formatDate(query.date) + (query.kind === 'window' ? ' von ' + query.from + ' bis ' + query.to : ' um ' + query.time);
}

// ---- Abschnitte ----

// Zusammenfassung von Spannen: "a" bei gleichen Werten, sonst "a bis b".
function spanText(a, b) { return a === b ? a : a + ' bis ' + b; }

function minMax(items, field) {
  var vals = items.map(function (s) { return s[field]; }).filter(function (v) { return typeof v === 'number' && isFinite(v); });
  return vals.length ? { min: Math.min.apply(null, vals), max: Math.max.apply(null, vals) } : null;
}

function timeSpan(items, dateField, textField) {
  var best = null, worst = null;
  items.forEach(function (s) {
    if (!s[dateField]) return;
    var t = s[dateField].getTime();
    if (!best || t < best.t) best = { t: t, text: s[textField] };
    if (!worst || t > worst.t) worst = { t: t, text: s[textField] };
  });
  return best ? spanText(best.text, worst.text) : null;
}

function durationSpan(items, field) {
  var mm = minMax(items, field);
  return mm ? spanText(formatDuration(mm.min), formatDuration(mm.max)) : null;
}

// Aufeinanderfolgende Abschnitte mit gleichem Zustand und gleicher Tagesklasse vereinen.
// Ergebnis [{ state, dayClass, fromKm, toKm, sections [Abschnitte aus sunFromAspect] }].
export function sectionRuns(result) {
  var secs = result && result.ok && Array.isArray(result.sections) ? result.sections : [], runs = [];
  secs.forEach(function (s) {
    var prev = runs[runs.length - 1];
    if (prev && prev.state === s.state && prev.dayClass === s.dayClass) { prev.toKm = s.toKm; prev.sections.push(s); }
    else runs.push({ state: s.state, dayClass: s.dayClass, fromKm: s.fromKm, toKm: s.toKm, sections: [s] });
  });
  return runs;
}

// Eintrag der Liste: { state, id, title, range, fromKm, toKm, lines [Text] }.
export function runItem(run, query) {
  var secs = run.sections, lines = [];
  var known = secs.filter(function (s) { return s.state !== 'unknown'; });
  if (run.state === 'unknown' || !known.length) {
    lines.push('Kein Wert aus dem Höhenmodell. ' + NO_DATA_NOTE);
  } else {
    var day = DAY_CLASS_LABELS[run.dayClass];
    var dur = durationSpan(known, 'durationMinutes');
    if (run.dayClass === 'none') lines.push('Am gewählten Tag nie besonnt (berechnet).');
    else lines.push((day ? day[0].toUpperCase() + day.slice(1) + ' am gewählten Tag' : 'Am gewählten Tag') + ': besonnt ' + (dur || 'unbekannt') + '.');
    if (query && query.kind === 'window') {
      var wl = windowSpan(known);
      if (wl) lines.push(wl);
    }
    if (query && query.kind === 'tour') {
      var tl = tourSpan(secs);
      if (tl) lines.push(tl);
    }
    var first = timeSpan(known, 'firstLight', 'firstLightLocal'), last = timeSpan(known, 'lastLight', 'lastLightLocal');
    if (first && last) lines.push('Erste Besonnung ' + first + ' · letzte Besonnung ' + last);
  }
  return { state: run.state, id: stateId(run.state), title: stateLabel(run.state), range: formatRange(run.fromKm, run.toKm), fromKm: run.fromKm, toKm: run.toKm, lines: lines };
}

// Uhrzeit auf dem Abschnitt nach der Tourzeit: "Auf der Strecke etwa 09:10 bis 09:40 (Annahme)"; null ohne Zeiten.
function tourSpan(secs) {
  var first = secs[0] && secs[0].arrival, last = secs[secs.length - 1] && secs[secs.length - 1].arrival;
  if (!first || !last) return null;
  return 'Auf der Strecke etwa ' + spanText(first.fromLocal, last.toLocal) + ' (Annahme der Tourzeit)';
}

// Im Zeitfenster besonnte Zeit der Abschnitte: "Im Zeitfenster besonnt: 3 h 40 min bis 4 h von 6 h mit Sonne über dem Horizont".
function windowSpan(secs) {
  var lit = secs.map(function (s) { return s.window ? { litMinutes: s.window.litMinutes, sunUpMinutes: s.window.sunUpMinutes } : null; }).filter(Boolean);
  if (!lit.length) return null;
  var l = durationSpan(lit, 'litMinutes'), up = durationSpan(lit, 'sunUpMinutes');
  if (!l) return null;
  return 'Im Zeitfenster besonnt: ' + l + (up ? ' von ' + up + ' mit Sonne über dem Horizont' : '');
}

export function sectionItems(result, query) {
  return sectionRuns(result).map(function (r) { return runItem(r, query); });
}

// Strecke je Zustand in km und als Anteil an der Route: [{ key, id, label, km, count, text }], "text" z. B. "3,5 km (55 %)". Alle fünf Zustände,
// die Reihenfolge ist die der Legende; count ist die Zahl der Abschnitte (0 = kommt nicht vor).
export function stateShares(result) {
  var sum = result && result.ok ? result.summary : null, total = sum ? sum.lengthKm : 0, secs = result && result.ok ? result.sections : [];
  return STATES.map(function (st) {
    var km = sum && sum.km ? sum.km[st.key] || 0 : 0, count = secs.filter(function (s) { return s.state === st.key; }).length;
    var pct = total > 0 && km > 0 ? Math.round(100 * km / total) : 0;
    return { key: st.key, id: st.id, label: st.label, km: km, count: count, text: km1(km) + ' km (' + (km > 0 && pct < 1 ? '<1' : pct) + ' %)' };
  });
}

// Zeilen zu Sonnenauf- und -untergang am gewählten Tag (Mitte der Route, Ortszeit der Zeitzone); leer ohne Tag.
export function dayText(result) {
  var d = result && result.ok ? result.day : null;
  if (!d) return '';
  if (d.state === 'polarDay') return 'Polartag: Die Sonne geht an diesem Tag nicht unter.';
  if (d.state === 'polarNight') return 'Polarnacht: Die Sonne geht an diesem Tag nicht auf.';
  return 'Sonne über dem Horizont von ' + d.sunriseLocal + ' bis ' + d.sunsetLocal + ' (Mitte der Route, Ortszeit).';
}

// Ansicht zum Zustand: state 'idle' | 'loading' | 'failed' | 'done', result von sunFromAspect (nur bei 'done'; { ok: false, error } zeigt den Fehler der Eingabe).
// Ergebnis { headline, canCompute, items [runItem], shares [stateShares] (leer ohne Werte), notes [Text], details [Text], method {text, url} }.
export function buildView(state, result) {
  var view = { headline: '', canCompute: false, items: [], shares: [], notes: [], details: [], method: { text: METHOD_LINK_TEXT, url: METHOD_URL } };
  if (state === 'idle') { view.headline = IDLE_TEXT; view.canCompute = true; view.notes = [PRIVACY_NOTE]; return view; }
  if (state === 'loading') { view.headline = 'Sonne und Schatten werden aus dem Höhenmodell berechnet …'; return view; }
  if (state !== 'done' || !result) {
    view.headline = 'Sonne und Schatten konnten nicht berechnet werden (Höhenmodell nicht erreichbar). Das heißt nicht, dass die Route im Schatten oder in der Sonne liegt.';
    view.canCompute = true;
    return view;
  }
  if (!result.ok) { view.headline = result.error; return view; }
  var sum = result.summary, total = sum.lengthKm, when = whenText(result.query);
  var known = total - sum.km.unknown;
  if (!result.sections.length || !(known > 1e-9)) {
    view.headline = 'Für diese Route liegen keine Werte aus dem Höhenmodell vor. ' + NO_DATA_NOTE;
    view.canCompute = true;
    return view;
  }
  var parts = [];
  STATES.forEach(function (st) { if (sum.km[st.key] > 1e-9) parts.push(km1(sum.km[st.key]) + ' km ' + st.label); });
  view.headline = when.charAt(0).toUpperCase() + when.slice(1) + ': ' + parts.join(', ') + '.';
  view.shares = stateShares(result);
  view.items = sectionItems(result, result.query);
  var dt = dayText(result);
  if (dt) view.details.push(dt);
  if (sum.unknownSamples) view.notes.push(sum.unknownSamples.toLocaleString('de-DE') + ' von ' + sum.samples.toLocaleString('de-DE') + ' Proben ohne Wert aus dem Höhenmodell (unbekannt, nicht schattig).');
  var ln = localStatusNote(result.query.localStatus);
  if (ln) view.notes.push(ln);
  view.notes.push(result.query.kind === 'tour' ? TOUR_NOTE : TIME_NOTE);
  view.details.push(result.label + '. Schwellen: sonnig ab ' + Math.round(100 * result.thresholds.sunShare) + ' %, schattig bis ' + Math.round(100 * result.thresholds.shadeShare) +
    ' % besonnter Proben im Abschnitt, ganztägig sonnig ab ' + Math.round(100 * result.thresholds.allDayShare) + ' % und überwiegend schattig unter ' + Math.round(100 * result.thresholds.mostlyShadeShare) + ' % der Tageslänge (Startwerte, beschreibend).');
  return view;
}

// Eintrag der Datenstatus-Leiste (status_bar.js, Quelle 'sun'): { state, text }.
export function sunStatus(state, result) {
  if (state === 'loading') return { state: 'loading', text: 'wird berechnet …' };
  if (state === 'failed') return { state: 'error', text: 'Höhenmodell nicht erreichbar' };
  if (state !== 'done' || !result || !result.ok) return { state: 'none', text: '' };
  var sum = result.summary, unknown = sum.lengthKm > 0 ? sum.km.unknown / sum.lengthKm : 1;
  var text = 'berechnet ' + whenText(result.query) + ', ohne Bewölkung und Fernschatten';
  if (unknown >= 1 - 1e-9) return { state: 'unavailable', text: 'keine Werte aus dem Höhenmodell' };
  if (unknown > 1e-9) return { state: 'limited', text: text + '; ' + Math.round(100 * unknown) + ' % der Strecke ohne Wert' };
  return { state: 'ok', text: text };
}

// ---- Profil ----

// Band für das Höhenprofil: aufeinanderfolgende Abschnitte gleichen Zustands, lückenlos von km 0 bis zur Länge der Route; leer ohne Ergebnis.
// Ergebnis [{ fromKm, toKm, state }].
export function profileBands(result) {
  var runs = result && result.ok && Array.isArray(result.runs) ? result.runs : [];
  return runs.map(function (r) { return { fromKm: r.fromKm, toKm: r.toKm, state: r.state }; });
}

// Abschnitt an der Stelle km (der letzte Abschnitt schließt das Ende der Route ein); null ohne Ergebnis.
export function sectionAt(result, km) {
  var secs = result && result.ok && Array.isArray(result.sections) ? result.sections : [];
  for (var i = 0; i < secs.length; i++) {
    if (km >= secs[i].fromKm && (km < secs[i].toKm || (i === secs.length - 1 && km <= secs[i].toKm))) return secs[i];
  }
  return secs.length && km > secs[secs.length - 1].toKm ? secs[secs.length - 1] : null;
}

// Zusatz zur Positionsanzeige im Profil: " · Sonne: sonnig am 04.12.2026 um 12:00 (km 1,5–2,0, besonnt 5 h 10 min)" bzw. " · Sonne: unbekannt"; leer ohne Ergebnis.
export function sunReadout(result, km) {
  var s = sectionAt(result, km);
  if (!s) return '';
  var q = result.query;
  if (s.state === 'unknown') return ' · Sonne: unbekannt (' + formatRange(s.fromKm, s.toKm) + ')';
  var text = ' · Sonne: ' + stateLabel(s.state) + ' ' + (q.kind === 'tour' && s.arrival ? 'um etwa ' + spanText(s.arrival.fromLocal, s.arrival.toLocal) + ' nach Tourzeit' : whenText(q)) + ' (' + formatRange(s.fromKm, s.toKm);
  if (s.durationMinutes != null) text += ', besonnt ' + formatDuration(s.durationMinutes) + (s.firstLightLocal ? ', ' + s.firstLightLocal + ' bis ' + s.lastLightLocal : '');
  return text + ')';
}

// Legende des Bandes: Zustände als [{ id, label }] und der Text mit Datum, Zeitzone und Hinweis.
export function legendItems() { return STATES.map(function (s) { return { id: s.id, label: s.label }; }); }
export function legendText(result) {
  var q = result && result.ok ? result.query : null, tz = result && result.ok ? result.timeZone : null;
  return 'Band über dem Profil: berechnete Besonnung ' + (q ? whenText(q) : '') + (tz ? ' (Ortszeit ' + tz.id + ', ' + tz.offsetText + ')' : '') + '. ' + HINT;
}
