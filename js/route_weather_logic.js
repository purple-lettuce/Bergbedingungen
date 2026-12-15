// Texte und Zusammenfassung für "Wetter entlang der Route" (RI10b, reine Logik ohne DOM und Karte). Auf den Ergebnissen von route_weather.js (RI10a).
// Nur vorhandene Werte werden gezeigt; Fehlendes steht als "–". Die Nullgradgrenze und die Höhe der Route stehen nebeneinander, ohne Wertung:
// es werden keine Aussagen wie "Schnee" oder "Regen" daraus abgeleitet. Es sind aktuelle Werte und der Tag, keine Prognose für die Tour.

import { WX_CODES, weatherSourceLine, weatherSourceText } from './weather_api.js';
import { weatherStatus } from './status_bar_logic.js';
import { UNAVAILABLE_TEXT, MAX_HOURLY_POINTS } from './route_weather_hourly_logic.js';

export const PRIVACY_NOTE = 'Beim Laden gehen bis zu 6 Punkte der Route, auf etwa 1 km gerundet (Start und Ziel eingeschlossen), an Open-Meteo. Der Streckenverlauf und die GPX-Datei werden nicht übertragen.';
// Mit gesetzter Tourzeit: zusätzlich das Datum der Tour (E1).
export function tourPrivacyNote(dates) {
  var d = dates.startDate === dates.endDate ? 'das Datum der Tour (' + dates.startDate + ')' : 'die Daten der Tour (' + dates.startDate + ' bis ' + dates.endDate + ')';
  return 'Beim Laden gehen bis zu ' + MAX_HOURLY_POINTS + ' Punkte der Route, auf etwa 1 km gerundet (Start und Ziel eingeschlossen), und ' + d + ' an Open-Meteo. Der Streckenverlauf, die Startzeit und die GPX-Datei werden nicht übertragen.';
}
const SOURCE_TAIL = 'Modellwerte für ein Raster, aktuelle Werte und der heutige Tag, keine Prognose für die Tour; die Modellhöhe kann von der Höhe des Punktes abweichen.';
const TOUR_TAIL = 'Modellwerte für ein Raster zur angenommenen Uhrzeit der Tourzeit, keine Prognose für die Tour; die Modellhöhe kann von der Höhe des Punktes abweichen, die Werte sind nicht auf die Routenhöhe umgerechnet; Strahlung, Niederschlag, Schneefall und Böen gelten für die Stunde vor dem Stundenwert; ab etwa 60 Stunden voraus liefert ein gröberes Modell.';
export const SOURCE_NOTE = 'Wetterdaten: Open-Meteo (open-meteo.com). ' + SOURCE_TAIL;   // ohne Ergebnis (noch nichts geladen oder nichts abrufbar)

// Quellenzeile nach den gelieferten Modellen (wie die Wetterkarte): C-LAEF und/oder Standardmodell, bei der Nullgradgrenze aus dem Standardmodell mit Zusatz.
export function sourceNote(results) {
  var lines = [], hourly = false;
  (results || []).forEach(function (r) {
    if (r && r.state === 'ok' && r.forecast) {
      var f = r.forecast, t;
      if (f.hourMs != null) { hourly = true; t = hourlySourceLine(f); } else t = weatherSourceLine(f);
      if (lines.indexOf(t) < 0) lines.push(t);
    }
  });
  return lines.length ? 'Wetterdaten: ' + lines.join(' · ') + ' (open-meteo.com). ' + (hourly ? TOUR_TAIL : SOURCE_TAIL) : SOURCE_NOTE;
}
// Stündliche Reihen: beim GeoSphere-Modell stammen Nullgradgrenze und UV-Index aus dem Standardmodell (E29, gemessen 11.12.2026).
export function hourlySourceLine(f) {
  var t = weatherSourceText(f.source, f.fallback);
  return f.source === 'geosphere' && f.freezingSource === 'open-meteo' ? t + '; Nullgradgrenze und UV-Index: Standardmodell Open-Meteo' : t;
}
export const ROLE_LABELS = { start: 'Start', end: 'Ziel', highest: 'Höchster Punkt', via: 'Zwischenpunkt' };

function r(v) { return Math.round(v); }
function de(v, digits) { return v.toLocaleString('de-DE', { minimumFractionDigits: digits, maximumFractionDigits: digits }); }
function metersText(v) { return r(v).toLocaleString('de-DE') + ' m'; }
function dash(v, fn) { return v == null ? '–' : fn(v); }

// Titel eines Stützpunkts: "Start (km 0,0)", "Höchster Punkt (km 10,3)".
export function pointTitle(point) {
  var km = point.km.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return (ROLE_LABELS[point.role] || 'Punkt') + ' (km ' + km + ')';
}

// Zeilen für einen Stützpunkt mit Wetter: [{ label, value }]. Mit f.hourMs (Wetter zur Tourzeit, TV-4) die Werte zur Uhrzeit der Ankunft, siehe hourlyRows.
export function pointRows(point, f, localTime) {
  if (f.hourMs != null) return hourlyRows(point, f, localTime);
  var day = f.days && f.days[0] ? f.days[0] : null;
  var rows = [
    { label: 'Wetter', value: f.code != null && WX_CODES[f.code] ? WX_CODES[f.code] : '–' },
    { label: 'Temperatur', value: dash(f.temperature, function (v) { return r(v) + ' °C'; }) + (f.apparent != null ? ' (gefühlt ' + r(f.apparent) + ' °C)' : '') },
    { label: 'Wind / Böen', value: f.wind == null && f.gust == null ? '–' : dash(f.wind, r) + ' / ' + dash(f.gust, r) + ' km/h' },
    { label: 'Niederschlag jetzt', value: dash(f.precipitation, function (v) { return de(v, 1) + ' mm'; }) }
  ];
  if (day) {
    rows.push({ label: 'Heute', value: (day.tmax != null && day.tmin != null ? r(day.tmax) + '° / ' + r(day.tmin) + '°' : '–') +
      ' · ' + dash(day.precipitation, function (v) { return de(v, 1) + ' mm'; }) + ' · Böen bis ' + dash(day.gustMax, r) });
  }
  // Gegenüberstellung ohne Wertung: Nullgradgrenze und Höhe der Route
  rows.push({ label: 'Nullgradgrenze', value: dash(f.freezingLevel, function (v) { return metersText(Math.round(v / 10) * 10); }) });
  // Schneefallgrenze nur beim GeoSphere-Modell, als eigener Wert; sie ist nie die Nullgradgrenze (E29)
  if (f.source === 'geosphere') rows.push({ label: 'Schneefallgrenze', value: dash(f.snowfallLevel, function (v) { return metersText(Math.round(v / 10) * 10); }) });
  rows.push({ label: 'Höhe der Route hier', value: point.ele != null ? metersText(point.ele) : 'keine Höhe in der Datei' });
  rows.push({ label: 'Modellhöhe', value: dash(f.elevation, metersText) });
  return rows;
}

// Zeilen zur Tourzeit: Uhrzeit der Ankunft, Werte zu dieser Uhrzeit (Modell), Routenhöhe und Modellhöhe nebeneinander. Fehlendes „–“, keine Wertung, keine Umrechnung auf die Routenhöhe.
function hourlyRows(point, f, localTime) {
  var round10 = function (v) { return metersText(Math.round(v / 10) * 10); };
  var rows = [
    { label: 'Uhrzeit (Annahme)', value: localTime ? 'etwa ' + localTime : '–' },
    { label: 'Wetter', value: f.code != null && WX_CODES[f.code] ? WX_CODES[f.code] : '–' },
    { label: 'Temperatur', value: dash(f.temperature, function (v) { return r(v) + ' °C'; }) + (f.apparent != null ? ' (gefühlt ' + r(f.apparent) + ' °C)' : '') },
    { label: 'Wind / Böen', value: f.wind == null && f.gust == null ? '–' : dash(f.wind, r) + ' / ' + dash(f.gust, r) + ' km/h' },
    { label: 'Niederschlag', value: dash(f.precipitation, function (v) { return de(v, 1) + ' mm/h'; }) },
    { label: 'Schneefall', value: dash(f.snowfall, function (v) { return de(v, 1) + ' cm/h'; }) },
    { label: 'Bewölkung', value: f.cloud == null && f.cloudLow == null ? '–' : dash(f.cloud, function (v) { return r(v) + ' %'; }) + (f.cloudLow != null ? ' (tief ' + r(f.cloudLow) + ' %)' : '') },
    { label: 'Strahlung (Modell)', value: dash(f.shortwave, function (v) { return r(v) + ' W/m²'; }) },
    { label: 'UV-Index (Modell)', value: dash(f.uv, function (v) { return de(v, 1); }) + (f.uvClear != null ? ' (wolkenlos ' + de(f.uvClear, 1) + ')' : '') },
    { label: 'Nullgradgrenze', value: dash(f.freezingLevel, round10) }
  ];
  if (f.source === 'geosphere') rows.push({ label: 'Schneefallgrenze', value: dash(f.snowfallLevel, round10) });
  rows.push({ label: 'Höhe der Route hier', value: point.ele != null ? metersText(point.ele) : 'keine Höhe in der Datei' });
  rows.push({ label: 'Modellhöhe', value: dash(f.elevation, metersText) });
  return rows;
}

// Eintrag der Liste je Stützpunkt.
export function itemOf(res) {
  var p = res.point;
  if (res.state !== 'ok' || !res.forecast) return { title: pointTitle(p), ok: false, rows: [], stand: null, text: 'Wetter für diesen Punkt nicht abrufbar.' };
  if (res.forecast.hourMs != null) return { title: pointTitle(p), ok: true, rows: pointRows(p, res.forecast, res.localTime), stand: null, text: null };
  var st = weatherStatus(res.forecast.time);
  return { title: pointTitle(p), ok: true, rows: pointRows(p, res.forecast), stand: st.text.startsWith('Stand') ? st.text + ' (Ortszeit)' : null, text: null };
}

// state: 'idle' (noch nicht geladen) | 'loading' | 'done'; results: Ergebnis von loadRouteWeather (oder loadRouteWeatherHourly mit attachForecasts).
// tour (optional, TV-4): { dates: { startDate, endDate }, window: weatherWindow(...), assumption } bei gesetzter Tourzeit.
// Ergebnis { headline, notes, items, canLoad } (canLoad: Knopf zum (erneuten) Laden zeigen).
export function summarizeWeather(state, results, tour) {
  if (tour && !tour.window.ok) return { headline: UNAVAILABLE_TEXT, notes: [tour.assumption].filter(Boolean), items: [], canLoad: false };
  if (state === 'idle') {
    return { headline: tour ? 'Wetter zur Tourzeit an den Stützpunkten der Route laden.' : 'Wetter an den Stützpunkten der Route laden.',
      notes: [tour ? tourPrivacyNote(tour.dates) : PRIVACY_NOTE], items: [], canLoad: true };
  }
  if (state === 'loading') return { headline: 'Wetter wird geladen …', notes: [], items: [], canLoad: false };
  var items = (results || []).map(itemOf), ok = items.filter(function (i) { return i.ok; }).length;
  var what = tour ? 'Wetter zur Tourzeit' : 'Wetter';
  var headline = !items.length ? 'Keine Stützpunkte für die Route.'
    : !ok ? 'Wetter nicht abrufbar, hier nicht geprüft.'
    : ok < items.length ? what + ' für ' + ok + ' von ' + items.length + ' Stützpunkten; für die übrigen nicht abrufbar.'
    : what + ' an ' + items.length + (items.length === 1 ? ' Stützpunkt' : ' Stützpunkten') + ' der Route.';
  var notes = [];
  if (tour && tour.assumption) notes.push(tour.assumption);
  var stands = Array.from(new Set(items.map(function (i) { return i.stand; }).filter(Boolean)));
  if (stands.length === 1) notes.push(stands[0] + '.');
  var single = singlePointNote(results);
  if (single) notes.push(single);
  notes.push(sourceNote(results));
  return { headline: headline, notes: notes, items: items, canLoad: ok < items.length };
}

// Hinweis, falls die Route kürzer als ein Stützpunktabstand ist (nur ein Punkt): einmal erklären statt eine leere Liste zu zeigen.
export function singlePointNote(results) {
  return results && results.length === 1 ? 'Die Route ist so kurz, dass ein Stützpunkt reicht.' : null;
}

