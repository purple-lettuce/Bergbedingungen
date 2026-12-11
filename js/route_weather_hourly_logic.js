// Wetter zur Tourzeit (TV-4), reine Logik ohne DOM, Karte und Netz. Stützpunkte, Datenfenster, Wert zur Uhrzeit und am Kilometer aus den stündlichen Reihen
// von weather_api.js (fetchHourly). Es sind Modellwerte zur angenommenen Uhrzeit der Tourzeit (tour_time_logic.js), keine Prognose für die Tour; das Verfahren
// steht in docs/METHODEN.md, Abschnitt „Wetter zur Tourzeit“. Fehlende Werte sind null, nie 0; es wird nichts geschätzt oder aus Klimawerten ergänzt.

import { pointAtKm } from './geo.js';
import { HOURLY_FIELDS, HOURLY_TIME_ZONE } from './weather_api.js';

export const MAX_HOURLY_POINTS = 10;
export const MAX_SPACING_KM = 5;        // zwischen zwei Stützpunkten höchstens etwa 5 km ...
export const MAX_SPACING_ELE_M = 400;   // ... oder 400 Höhenmeter (Spanne der Routenhöhen zwischen den Punkten)
export const MIN_GAP_KM = 1.5;
export const ROUND_DECIMALS = 2;
export const WINDOW_PAST_DAYS = 92;     // Open-Meteo: start_date am 11.12.2026 frühestens 2026-09-09 (92 Tage zurück)
export const WINDOW_FUTURE_DAYS = 15;   // und spätestens 2026-12-26 (15 Tage voraus; forecast_days höchstens 16 mit dem heutigen Tag)
export const FINE_MODEL_HOURS = 60;     // C-LAEF liefert etwa 60 Stunden; danach das Standardmodell mit gröberem Gitter
export const UNAVAILABLE_TEXT = 'Wetter für diesen Tag nicht verfügbar';
export const HOUR_MS = 3600000;

function round(v) { var f = Math.pow(10, ROUND_DECIMALS); return Math.round(v * f) / f; }
function num(v) { return typeof v === 'number' && isFinite(v); }

// ---------- Datenfenster ----------

// Kalendertag ('JJJJ-MM-TT') des Zeitpunkts ms (UTC) in der Zeitzone.
export function localDate(ms, tz) {
  var p = new Intl.DateTimeFormat('en-CA', { timeZone: tz || HOURLY_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(ms));
  var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
  return o.year + '-' + o.month + '-' + o.day;
}
function dayNumber(date) {
  var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(date || '');
  return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000 : null;
}

// Liegt der Tag im Datenfenster? Ergebnis { ok, days (Tage ab heute, negativ = zurück), text } mit text nur außerhalb.
export function weatherWindow(date, nowMs, tz) {
  var d = dayNumber(date), t = dayNumber(localDate(nowMs, tz));
  if (d == null) return { ok: false, days: null, text: UNAVAILABLE_TEXT };
  var days = d - t;
  return days >= -WINDOW_PAST_DAYS && days <= WINDOW_FUTURE_DAYS ? { ok: true, days: days, text: null } : { ok: false, days: days, text: UNAVAILABLE_TEXT };
}

// Tage der Tour in der Zeitzone: { startDate, endDate } (beide 'JJJJ-MM-TT') aus tourTime (createTourTime).
export function tourDates(tourTime) {
  if (!tourTime || !tourTime.ok) return null;
  return { startDate: localDate(tourTime.startMs, tourTime.timeZoneId), endDate: localDate(tourTime.endMs, tourTime.timeZoneId) };
}

// Feineres oder gröberes Modell zur Stunde ms: bis FINE_MODEL_HOURS nach jetzt C-LAEF (beim GeoSphere-Modell), danach das gröbere Standardmodell.
export function hourSource(ms, nowMs) { return ms <= nowMs + FINE_MODEL_HOURS * HOUR_MS ? 'fine' : 'coarse'; }

// ---------- Stützpunkte ----------

function eleRange(route, km0, km1) {
  var lo = null, hi = null;
  function add(e) { if (e == null) return; if (lo == null || e < lo) lo = e; if (hi == null || e > hi) hi = e; }
  add(pointAtKm(route.points, km0).ele); add(pointAtKm(route.points, km1).ele);
  route.points.forEach(function (p) { var k = p.dist / 1000; if (k > km0 && k < km1) add(p.ele); });
  return lo == null ? null : hi - lo;
}

// Stützpunkte für die stündliche Abfrage: Start, Ziel, höchster Punkt (mit Höhen) und Teilungen, bis zwischen zwei Punkten höchstens MAX_SPACING_KM und
// MAX_SPACING_ELE_M liegen oder MAX_HOURLY_POINTS erreicht sind. [{ role, km, lat, lon, ele }], nach Kilometer geordnet, lat/lon auf 2 Nachkommastellen gerundet.
export function pickHourlyPoints(route, opts) {
  if (!route || !route.points || !route.points.length) return [];
  var max = Math.min(opts && opts.maxPoints > 0 ? opts.maxPoints : MAX_HOURLY_POINTS, MAX_HOURLY_POINTS);
  var total = route.lengthM / 1000, hi = null;
  route.points.forEach(function (p) { if (p.ele != null && (!hi || p.ele > hi.ele)) hi = { km: p.dist / 1000, ele: p.ele }; });
  var list = [{ role: 'start', km: 0 }, { role: 'end', km: total }];
  if (hi && hi.km >= MIN_GAP_KM && total - hi.km >= MIN_GAP_KM) list.push({ role: 'highest', km: hi.km });
  var seen = new Map();
  function key(km) { var a = pointAtKm(route.points, km); return round(a.lat) + ',' + round(a.lon); }
  list.sort(function (a, b) { return a.km - b.km; });
  list = list.filter(function (p) { var k = key(p.km); if (seen.has(k)) return false; seen.set(k, true); return true; });
  var blocked = {};
  while (list.length < max) {
    var worst = -1, ratio = 1;
    for (var i = 0; i + 1 < list.length; i++) {
      var gk = list[i].km + '|' + list[i + 1].km;
      if (blocked[gk]) continue;
      var r = Math.max((list[i + 1].km - list[i].km) / MAX_SPACING_KM, (eleRange(route, list[i].km, list[i + 1].km) || 0) / MAX_SPACING_ELE_M);
      if (r > ratio) { ratio = r; worst = i; }
    }
    if (worst < 0) break;
    var mid = (list[worst].km + list[worst + 1].km) / 2, mk = key(mid);
    if (seen.has(mk)) { blocked[list[worst].km + '|' + list[worst + 1].km] = true; continue; }
    seen.set(mk, true);
    list.splice(worst + 1, 0, { role: 'via', km: mid });
  }
  return list.map(function (p) {
    var at = pointAtKm(route.points, p.km), ele = p.role === 'highest' ? hi.ele : at.ele;
    return { role: p.role, km: p.km, lat: round(at.lat), lon: round(at.lon), ele: ele == null ? null : ele };
  });
}

// ---------- Wert zur Uhrzeit und am Kilometer ----------

// Wert der Reihe `key` (Name im Ergebnis von parseHourly, z. B. 'temperature') zur Zeit ms (UTC). Schlüssel nach Art der Reihe (weather_api.js HOURLY_FIELDS):
// 'instant' linear zwischen den Stundenwerten; 'preceding' (Summe, Mittel, Maximum der vorangehenden Stunde, bei Open-Meteo am Ende der Stunde gestempelt) gilt für
// die Mitte der Stunde und wird dazwischen linear interpoliert; 'step' (Wettercode, Tag/Nacht) ist der Wert der nächsten Stunde ohne Interpolation.
// Außerhalb der Reihe oder bei fehlendem Wert null (zwischen zwei Stunden mit einem null-Wert ebenfalls null).
var KIND = {};
Object.keys(HOURLY_FIELDS).forEach(function (k) { KIND[HOURLY_FIELDS[k].key] = HOURLY_FIELDS[k].kind; });
export function valueAt(hourly, key, ms) {
  if (!hourly || !hourly.series || !hourly.series[key] || !num(ms)) return null;
  var kind = KIND[key] || 'instant', t = hourly.times, v = hourly.series[key], n = t.length;
  var shift = kind === 'preceding' ? -HOUR_MS / 2 : 0;
  if (kind === 'step') {
    var best = -1, bd = Infinity;
    for (var s = 0; s < n; s++) { var d = Math.abs(t[s] - ms); if (d < bd) { bd = d; best = s; } }
    return best >= 0 && bd <= HOUR_MS / 2 ? v[best] : null;
  }
  if (ms < t[0] + shift || ms > t[n - 1] + shift) return null;
  var lo = 0;
  while (lo + 1 < n && t[lo + 1] + shift <= ms) lo++;
  if (t[lo] + shift === ms || lo + 1 >= n) return v[lo];
  var a = v[lo], b = v[lo + 1];
  if (a == null || b == null) return null;
  return a + (b - a) * (ms - (t[lo] + shift)) / (t[lo + 1] - t[lo]);
}

// Wert am Kilometer km zur Uhrzeit, die tourTime.etaAt dem Kilometer gibt: Wert an den beiden Stützpunkten um km, je zur Uhrzeit von km (nicht zur Ankunft am
// Stützpunkt), dazwischen linear nach Kilometer (Annahme, METHODEN). Vor dem ersten und nach dem letzten Stützpunkt gilt dessen Wert. results: Ergebnis von
// loadRouteWeatherHourly ({ point, state, hourly }). Ist ein umgebender Stützpunkt ohne Wetter oder fehlt der Wert, ist das Ergebnis null (nie überbrückt).
export function valueAtKm(results, key, km, ms) {
  var list = (results || []).slice().sort(function (a, b) { return a.point.km - b.point.km; });
  if (!list.length || !num(km) || !num(ms)) return null;
  function at(r) { return r.state === 'ok' && r.hourly ? valueAt(r.hourly, key, ms) : null; }
  if (km <= list[0].point.km) return at(list[0]);
  var last = list[list.length - 1];
  if (km >= last.point.km) return at(last);
  var i = 0;
  while (list[i + 1].point.km <= km) i++;
  var a = list[i], b = list[i + 1], va = at(a), vb = at(b);
  if (km === a.point.km) return va;
  if (va == null || vb == null) return null;
  return va + (vb - va) * (km - a.point.km) / (b.point.km - a.point.km);
}

// Setzt je Ergebnis mit Wetter `ms` (Ankunft am Stützpunkt nach tourTime.etaAt) und `forecast` (Werte zu dieser Uhrzeit, Form von forecastAt); Ergebnis ohne Wetter bleibt
// unverändert. So lesen Anzeige und Befunde dieselben Felder wie beim Wetter „jetzt“.
export function attachForecasts(results, tourTime) {
  (results || []).forEach(function (r) {
    if (r.state !== 'ok' || !r.hourly || !tourTime || !tourTime.ok) return;
    var eta = tourTime.etaAt(Math.min(Math.max(r.point.km, tourTime.startKm), tourTime.endKm));
    r.ms = eta ? eta.ms : null;
    r.localTime = eta ? eta.local : null;
    r.forecast = eta ? forecastAt(r.hourly, eta.ms) : null;
  });
  return results;
}

// Werte eines Stützpunkts zur Zeit ms in der Form des aktuellen Wetters (weather_api.js parseForecast), damit Anzeige und Befunde dieselben Felder lesen.
// time bleibt null (kein Stand von „jetzt“); days ist leer. Zusätzlich: Strahlung, UV, Wolken, Schnee, hourMs.
export function forecastAt(hourly, ms) {
  var g = function (k) { return valueAt(hourly, k, ms); };
  return {
    time: null, hourMs: ms, temperature: g('temperature'), apparent: g('apparent'), precipitation: g('precipitation'), wind: g('wind'), gust: g('gust'),
    code: g('code'), freezingLevel: g('freezingLevel'), snowfallLevel: g('snowfallLevel'), elevation: hourly.elevation, days: [],
    snowfall: g('snowfall'), cloud: g('cloud'), cloudLow: g('cloudLow'), shortwave: g('shortwave'), directNormal: g('directNormal'), diffuse: g('diffuse'), uv: g('uv'), uvClear: g('uvClear'), isDay: g('isDay'),
    source: hourly.source, freezingSource: hourly.extraSource, fine: hourSource(ms, hourly.nowMs == null ? ms : hourly.nowMs) === 'fine'
  };
}
