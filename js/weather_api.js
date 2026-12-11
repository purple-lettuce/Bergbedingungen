// Open-Meteo-Abruf und Auswertung (reines Modul ohne DOM und Karte), gemeinsam genutzt vom Wetterwidget (weather.js) und von
// "Wetter entlang der Route" (route_weather.js, RI10). Eine Abfrage kann mehrere Orte enthalten (kommagetrennte Koordinaten);
// die Antwort ist dann eine Liste, bei einem Ort ein einzelnes Objekt. Quelle und Stand: docs/DATENQUELLEN.md.
// Nullgradgrenze und Schneefallgrenze (WX-1, Entscheidung E29): Das GeoSphere-Modell liefert über Open-Meteo keine Nullgradgrenze (`freezing_level_height` ist leer),
// wohl aber die Schneefallgrenze (`snowfall_height`). Bei einer Abfrage mit dem Modell holt eine zweite Abfrage nur `freezing_level_height` vom Standardmodell
// (dieselben gerundeten Koordinaten); die Quellenzeile nennt das. Die Schneefallgrenze ist ein eigener Wert und nie die Nullgradgrenze.

export const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const CURRENT = 'temperature_2m,apparent_temperature,precipitation,wind_speed_10m,wind_gusts_10m,weather_code';
const DAILY = 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_gusts_10m_max';
export const FREEZING_NOTE = 'Nullgradgrenze: Standardmodell Open-Meteo';   // Kennzeichnung des liefernden Modells, wenn Wetter und Nullgradgrenze aus verschiedenen Modellen stammen

// GeoSphere (UX10a): Für Punkte im Gebiet des Modells C-LAEF (1 km, Alpen und Umland) fragt die Abfrage das Modell `geosphere_seamless` bei Open-Meteo ab
// (C-LAEF für 60 Stunden, danach ECMWF). Gebiet laut Data Hub: 42,98 bis 51,82 °N, 5,49 bis 22,1 °E. Liegt auch nur ein Punkt außerhalb, bleibt es beim
// Standard von Open-Meteo. Antwortet die Schnittstelle mit dem Modell nicht brauchbar, wird ohne Modell erneut abgefragt (Quelle dann „open-meteo“).
export const GEOSPHERE_MODEL = 'geosphere_seamless';
export const GEOSPHERE_AREA = { south: 42.98, north: 51.82, west: 5.49, east: 22.1 };
export function inGeosphereArea(lat, lon) {
  var a = GEOSPHERE_AREA;
  return isFinite(lat) && isFinite(lon) && lat >= a.south && lat <= a.north && lon >= a.west && lon <= a.east;
}
export function modelFor(points) {
  return points.length && points.every(function (p) { return inGeosphereArea(p.lat, p.lon); }) ? GEOSPHERE_MODEL : null;
}

// Wettercodes (WMO) in Worten
export const WX_CODES = {0:'Klar',1:'Überwiegend klar',2:'Wolkig',3:'Bedeckt',45:'Nebel',48:'Reifnebel',51:'Leichter Nieselregen',53:'Nieselregen',55:'Starker Nieselregen',56:'Gefrierender Nieselregen',57:'Gefrierender Nieselregen',61:'Leichter Regen',63:'Regen',65:'Starker Regen',66:'Gefrierender Regen',67:'Gefrierender Regen',71:'Leichter Schneefall',73:'Schneefall',75:'Starker Schneefall',77:'Schneegriesel',80:'Leichte Schauer',81:'Schauer',82:'Starke Schauer',85:'Schneeschauer',86:'Starke Schneeschauer',95:'Gewitter',96:'Gewitter mit Hagel',99:'Gewitter mit starkem Hagel'};

// points: [{ lat, lon }]; Koordinaten werden auf vier Nachkommastellen gerundet (wie bisher im Wetterwidget).
// Mit Modell fragt die Abfrage `snowfall_height` ab (die Nullgradgrenze kommt aus freezingUrl), ohne Modell `freezing_level_height`.
function coordsQuery(points) {
  return '?latitude=' + points.map(function (p) { return p.lat.toFixed(4); }).join(',') + '&longitude=' + points.map(function (p) { return p.lon.toFixed(4); }).join(',');
}
export function forecastUrl(points, forecastDays, model) {
  return FORECAST_URL + coordsQuery(points) +
    '&current=' + CURRENT + '&hourly=' + (model ? 'snowfall_height' : 'freezing_level_height') + '&daily=' + DAILY +
    '&wind_speed_unit=kmh&timezone=auto&forecast_days=' + forecastDays + (model ? '&models=' + model : '');
}
// Zusatzabfrage der Nullgradgrenze beim Standardmodell von Open-Meteo (kein `models`), dieselben Koordinaten wie forecastUrl.
export function freezingUrl(points, forecastDays) {
  return FORECAST_URL + coordsQuery(points) + '&hourly=freezing_level_height&timezone=auto&forecast_days=' + forecastDays;
}

function num(v) { return typeof v === 'number' && isFinite(v) ? v : null; }

// Wert einer stündlichen Reihe zur Stunde von `time` (aktuelle Zeit der Antwort, "2026-12-09T11:15"); fehlt die Stunde oder der Wert, null.
function hourlyAt(d, key, time) {
  var h = d && d.hourly;
  if (!h || !Array.isArray(h.time) || !Array.isArray(h[key]) || typeof time !== 'string') return null;
  var i = h.time.indexOf(time.slice(0, 13) + ':00');
  return i >= 0 ? num(h[key][i]) : null;
}

// Antwort eines Orts → { time, temperature, apparent, precipitation, wind, gust, code, freezingLevel, snowfallLevel, elevation, days }.
// Fehlende Werte sind null, nie 0. Ohne current-Block (unbrauchbare Antwort) null. snowfallLevel (Meter) steht nur in Antworten mit dem GeoSphere-Modell.
export function parseForecast(d) {
  if (!d || typeof d !== 'object' || !d.current || typeof d.current.time !== 'string') return null;
  var c = d.current;
  var fl = hourlyAt(d, 'freezing_level_height', c.time), sl = hourlyAt(d, 'snowfall_height', c.time);
  var daily = d.daily || {}, times = Array.isArray(daily.time) ? daily.time : [];
  var at = function (arr, i) { return Array.isArray(arr) ? num(arr[i]) : null; };
  return {
    time: c.time, temperature: num(c.temperature_2m), apparent: num(c.apparent_temperature), precipitation: num(c.precipitation),
    wind: num(c.wind_speed_10m), gust: num(c.wind_gusts_10m), code: num(c.weather_code), freezingLevel: fl, snowfallLevel: sl, elevation: num(d.elevation),
    days: times.map(function (t, i) {
      return { date: t, tmax: at(daily.temperature_2m_max, i), tmin: at(daily.temperature_2m_min, i), precipitation: at(daily.precipitation_sum, i),
        gustMax: at(daily.wind_gusts_10m_max, i), code: at(daily.weather_code, i) };
    })
  };
}

// Ruft die Vorhersage für alle Orte mit einer einzigen Abfrage ab; Ergebnis in derselben Reihenfolge, ein unbrauchbarer Eintrag ist null.
// Jeder Eintrag trägt `source`: 'geosphere' (C-LAEF über Open-Meteo) oder 'open-meteo' (Standardmodell).
// Wirft bei Netzwerkfehler, HTTP-Fehler oder unlesbarer Antwort (nach einem zweiten Versuch ohne Modell).
// opts: { forecastDays (Standard 4), fetchFn (Standard fetch), model (Standard automatisch nach Gebiet; null = Standardmodell) }.
async function request(points, days, model, doFetch) {
  var res = await doFetch(forecastUrl(points, days, model));
  if (!res.ok) {
    var why = '';
    try { var eb = await res.json(); if (eb && typeof eb.reason === 'string') why = ': ' + eb.reason.slice(0, 120); } catch (e) { /* ohne Begründung */ }
    throw new Error('HTTP ' + res.status + why);
  }
  var body = await res.json();
  var list = Array.isArray(body) ? body : [body];
  if (list.length !== points.length) throw new Error('Antwort mit ' + list.length + ' statt ' + points.length + ' Orten');
  return list.map(parseForecast);
}
// Nullgradgrenze beim Standardmodell für alle Orte (eine Abfrage). `forecasts` sind die geparsten Antworten derselben Orte (ihre Zeit wählt die Stunde).
// Ergebnis: Liste von Zahlen oder null, gleiche Reihenfolge. Wirft nie: Fehler, falsche Anzahl oder fehlende Werte ergeben null, die Anzeige zeigt dann „–“.
export async function fetchFreezingLevels(points, forecasts, days, doFetch) {
  var none = points.map(function () { return null; });
  try {
    var res = await doFetch(freezingUrl(points, days));
    if (!res.ok) return none;
    var body = await res.json();
    var list = Array.isArray(body) ? body : [body];
    if (list.length !== points.length) return none;
    return list.map(function (d, i) { return forecasts[i] ? hourlyAt(d, 'freezing_level_height', forecasts[i].time) : null; });
  } catch (e) {
    return none;
  }
}
export async function fetchForecasts(points, opts) {
  opts = opts || {};
  var doFetch = opts.fetchFn || fetch, days = opts.forecastDays || 4;
  var model = opts.model === undefined ? modelFor(points) : opts.model;
  var list = null, why = '';
  if (model) {
    try { list = await request(points, days, model, doFetch); } catch (e) { list = null; why = String(e && e.message || e); }
    if (list && !list.some(Boolean)) { list = null; why = 'Antwort ohne aktuelle Werte'; }     // Modell liefert nichts Brauchbares: Standard probieren
  }
  if (list) {
    var fl = await fetchFreezingLevels(points, list, days, doFetch);
    return list.map(function (d, i) {
      if (d) { d.source = 'geosphere'; d.freezingLevel = fl[i]; d.freezingSource = fl[i] == null ? null : 'open-meteo'; }
      return d;
    });
  }
  if (why && typeof console !== 'undefined') console.warn('GeoSphere-Modell nicht verfügbar, Rückfall auf Open-Meteo: ' + why);
  list = await request(points, days, null, doFetch);
  // fallback: Grund, warum das Modell nicht benutzt wurde (nur wenn es versucht wurde); die Anzeige nennt ihn, damit der Rückfall nicht unbemerkt bleibt
  return list.map(function (d) { if (d) { d.source = 'open-meteo'; d.freezingSource = d.freezingLevel == null ? null : 'open-meteo'; if (why) d.fallback = why; } return d; });
}

// ---------- Stündliche Reihen für den Tourtag (TV-4) ----------
// Zeiten als Unix-Sekunden (`timeformat=unixtime`), damit keine Ortszeit geparst werden muss; `timezone=Europe/Vienna` bestimmt nur die Tagesgrenzen von start_date und end_date.
// Gemessen am 11.12.2026: Das GeoSphere-Modell liefert die Felder bis auf `uv_index`, `uv_index_clear_sky` und `freezing_level_height` (leer); diese drei kommen deshalb in
// einer zweiten Abfrage vom Standardmodell (dieselben gerundeten Punkte). `snowfall_height` gibt es nur beim GeoSphere-Modell und nur in den ersten Stunden (C-LAEF).
export const HOURLY_TIME_ZONE = 'Europe/Vienna';
// Schlüssel der Antwort -> Name im Ergebnis; kind: 'instant' (Momentanwert zur Stunde), 'preceding' (Summe, Mittel oder Maximum der vorangehenden Stunde), 'step' (Kategorie, nicht interpolierbar)
export const HOURLY_FIELDS = {
  temperature_2m: { key: 'temperature', kind: 'instant' }, apparent_temperature: { key: 'apparent', kind: 'instant' },
  precipitation: { key: 'precipitation', kind: 'preceding' }, snowfall: { key: 'snowfall', kind: 'preceding' },
  cloud_cover: { key: 'cloud', kind: 'instant' }, cloud_cover_low: { key: 'cloudLow', kind: 'instant' },
  wind_speed_10m: { key: 'wind', kind: 'instant' }, wind_gusts_10m: { key: 'gust', kind: 'preceding' },
  weather_code: { key: 'code', kind: 'step' },
  direct_normal_irradiance: { key: 'directNormal', kind: 'preceding' }, diffuse_radiation: { key: 'diffuse', kind: 'preceding' }, shortwave_radiation: { key: 'shortwave', kind: 'preceding' },
  uv_index: { key: 'uv', kind: 'instant' }, uv_index_clear_sky: { key: 'uvClear', kind: 'instant' }, is_day: { key: 'isDay', kind: 'step' },
  freezing_level_height: { key: 'freezingLevel', kind: 'instant' }, snowfall_height: { key: 'snowfallLevel', kind: 'instant' }
};
var MAIN_FIELDS = ['temperature_2m', 'apparent_temperature', 'precipitation', 'snowfall', 'cloud_cover', 'cloud_cover_low', 'wind_speed_10m', 'wind_gusts_10m', 'weather_code',
  'direct_normal_irradiance', 'diffuse_radiation', 'shortwave_radiation', 'is_day'];
var STANDARD_ONLY = ['freezing_level_height', 'uv_index', 'uv_index_clear_sky'];
function hourlyQuery(points, startDate, endDate, fields, model) {
  return FORECAST_URL + coordsQuery(points) + '&hourly=' + fields.join(',') + '&start_date=' + startDate + '&end_date=' + endDate +
    '&wind_speed_unit=kmh&timezone=' + HOURLY_TIME_ZONE + '&timeformat=unixtime' + (model ? '&models=' + model : '');
}
// Hauptabfrage: mit Modell ohne die drei Felder des Standardmodells, aber mit Schneefallgrenze; ohne Modell alle Felder des Standardmodells.
export function hourlyUrl(points, startDate, endDate, model) {
  return hourlyQuery(points, startDate, endDate, model ? MAIN_FIELDS.concat(['snowfall_height']) : MAIN_FIELDS.concat(STANDARD_ONLY), model);
}
export function hourlyStandardUrl(points, startDate, endDate) { return hourlyQuery(points, startDate, endDate, STANDARD_ONLY, null); }

// Antwort eines Orts -> { times: [UTC-ms], series: { temperature: [..], ... }, elevation } oder null. Fehlende Werte sind null, nie 0.
export function parseHourly(d) {
  var h = d && d.hourly;
  if (!h || !Array.isArray(h.time) || !h.time.length) return null;
  var times = h.time.map(function (t) { return typeof t === 'number' && isFinite(t) ? t * 1000 : null; });
  if (times.some(function (t) { return t == null; })) return null;
  var series = {};
  Object.keys(HOURLY_FIELDS).forEach(function (k) {
    if (Array.isArray(h[k])) series[HOURLY_FIELDS[k].key] = times.map(function (_, i) { return num(h[k][i]); });
  });
  return { times: times, series: series, elevation: num(d.elevation) };
}
async function hourlyRequest(url, count, doFetch) {
  var res = await doFetch(url);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  var body = await res.json();
  var list = Array.isArray(body) ? body : [body];
  if (list.length !== count) throw new Error('Antwort mit ' + list.length + ' statt ' + count + ' Orten');
  return list.map(parseHourly);
}
// Stündliche Reihen für alle Orte und die Tage startDate bis endDate ('JJJJ-MM-TT'), eine Hauptabfrage (beim GeoSphere-Modell eine zweite für UV-Index und Nullgradgrenze
// vom Standardmodell). Ergebnis je Ort in derselben Reihenfolge: Parse-Ergebnis plus `source` ('geosphere' | 'open-meteo'), `extraSource` ('open-meteo' | null) und `fallback`;
// ein unbrauchbarer Ort ist null. Wirft bei Netz-, HTTP-Fehler oder falscher Anzahl der Hauptabfrage (nach einem Versuch ohne Modell). Die Zusatzabfrage wirft nie.
// opts: { fetchFn, model (Standard automatisch nach Gebiet; null = Standardmodell) }.
export async function fetchHourly(points, startDate, endDate, opts) {
  opts = opts || {};
  var doFetch = opts.fetchFn || fetch;
  var model = opts.model === undefined ? modelFor(points) : opts.model;
  var list = null, why = '';
  if (model) {
    try { list = await hourlyRequest(hourlyUrl(points, startDate, endDate, model), points.length, doFetch); } catch (e) { why = String(e && e.message || e); }
    if (list && !list.some(Boolean)) { list = null; why = 'Antwort ohne Stundenwerte'; }
  }
  if (!list) {
    list = await hourlyRequest(hourlyUrl(points, startDate, endDate, null), points.length, doFetch);
    return list.map(function (d) {
      if (d) { d.source = 'open-meteo'; d.extraSource = 'open-meteo'; if (why) d.fallback = why; }
      return d;
    });
  }
  var extra = null;
  try { extra = await hourlyRequest(hourlyStandardUrl(points, startDate, endDate), points.length, doFetch); } catch (e) { extra = null; }
  return list.map(function (d, i) {
    if (!d) return d;
    d.source = 'geosphere'; d.extraSource = null;
    var x = extra && extra[i];
    if (x) {
      // nur Stunden übernehmen, die in beiden Antworten stehen (gleicher Tag, gleiche Reihenfolge); sonst bleibt der Wert null
      STANDARD_ONLY.forEach(function (k) {
        var key = HOURLY_FIELDS[k].key;
        if (!x.series[key]) return;
        d.series[key] = d.times.map(function (t) { var j = x.times.indexOf(t); return j >= 0 ? x.series[key][j] : null; });
        if (d.series[key].some(function (v) { return v != null; })) d.extraSource = 'open-meteo';
      });
    }
    return d;
  });
}

// Quellenzeile für Karte und Popup. source: 'geosphere' | 'open-meteo'
export function weatherSourceText(source, fallback) {
  if (source === 'geosphere') return 'GeoSphere Austria (C-LAEF, 1 km) über Open-Meteo';
  return fallback ? 'Open-Meteo (GeoSphere-Modell nicht verfügbar: ' + fallback + ')' : 'Open-Meteo';
}
// Quellenzeile zu einer Vorhersage: Modell des Wetters und, wenn die Nullgradgrenze aus einem anderen Modell stammt, ein Zusatz mit dem liefernden Modell.
export function weatherSourceLine(d) {
  var t = weatherSourceText(d && d.source, d && d.fallback);
  return d && d.source === 'geosphere' && d.freezingSource === 'open-meteo' ? t + '; ' + FREEZING_NOTE : t;
}
