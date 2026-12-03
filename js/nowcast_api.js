// Nowcast (UX10b): Niederschlag der nächsten 3 Stunden am Punkt, direkt vom GeoSphere Data Hub (CC BY 4.0, nur Österreich).
// Reines Modul ohne DOM. Annahmen, die erst im Browser zu bestätigen sind (docs/DATENQUELLEN.md, UX10): Der Dienst erlaubt Abrufe aus dem Browser (CORS)
// ohne Schlüssel, der Parameter heißt `rr` und ist die Niederschlagssumme je 15-Minuten-Schritt in mm. Trifft eine Annahme nicht zu, ergibt der Abruf
// einfach null und die Anwendung zeigt nichts an (nie eine falsche Zahl). Grenzen des Dienstes: 5 Anfragen je Sekunde, 240 je Stunde; deshalb höchstens
// eine Anfrage je Klick, Zwischenspeicher je ~1-km-Zelle für 5 Minuten, und nach einer 429-Antwort 10 Minuten Pause.
// Datenschutz: Der Punkt wird auf zwei Nachkommastellen (~1 km, die Rasterweite) gerundet an GeoSphere gesendet, nichts sonst.

export const NOWCAST_URL = 'https://dataset.api.hub.geosphere.at/v1/timeseries/forecast/nowcast-v1-15min-1km';
export const NOWCAST_AREA = { south: 45.5, north: 49.48, west: 8.1, east: 17.74 };   // laut Data Hub, EPSG:4326
const WET_MM = 0.1;                    // ab dieser Summe je 15 Minuten gilt ein Schritt als nass
const CACHE_MS = 5 * 60 * 1000, PAUSE_MS = 10 * 60 * 1000, CACHE_MAX = 30;
var cache = new Map(), pausedUntil = 0;

export function inNowcastArea(lat, lon) {
  var a = NOWCAST_AREA;
  return isFinite(lat) && isFinite(lon) && lat >= a.south && lat <= a.north && lon >= a.west && lon <= a.east;
}

function r2(v) { return (Math.round(v * 100) / 100).toFixed(2); }
export function nowcastUrl(lat, lon) {
  return NOWCAST_URL + '?lat_lon=' + r2(lat) + ',' + r2(lon) + '&parameters=rr&output_format=geojson';
}

// GeoJSON der Zeitreihen-Schnittstelle → { steps: [{ t (ms), mm }] } oder null. Unlesbares ergibt null.
export function parseNowcast(body) {
  try {
    var ts = body && body.timestamps, f = body && body.features && body.features[0];
    var rr = f && f.properties && f.properties.parameters && f.properties.parameters.rr;
    var data = rr && rr.data;
    if (!Array.isArray(ts) || !Array.isArray(data) || ts.length !== data.length || !ts.length) return null;
    var steps = [];
    for (var i = 0; i < ts.length; i++) {
      var t = Date.parse(ts[i]);
      if (!isFinite(t)) return null;
      steps.push({ t: t, mm: typeof data[i] === 'number' && isFinite(data[i]) && data[i] >= 0 ? data[i] : null });
    }
    return { steps: steps };
  } catch (e) { return null; }
}

function hhmm(ms) { return new Date(ms).toLocaleTimeString('de-AT', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Vienna' }); }
function dez(v) { return v.toFixed(1).replace('.', ','); }

// Zusammenfassung ab `nowMs`: { state: 'dry'|'wet'|'unknown', text }. Schritte ohne Wert zählen nicht; ohne einen einzigen Wert ist der Zustand unbekannt.
export function summarizeNowcast(nc, nowMs) {
  if (!nc || !nc.steps) return { state: 'unknown', text: '' };
  var steps = nc.steps.filter(function (s) { return s.t > nowMs - 15 * 60 * 1000 && s.mm != null; });
  if (!steps.length) return { state: 'unknown', text: '' };
  var wet = steps.filter(function (s) { return s.mm >= WET_MM; });
  var hours = Math.max(1, Math.round((steps[steps.length - 1].t - nowMs) / 360000) / 10);   // Länge in Stunden, auf 0,1 gerundet
  var horizon = 'in den nächsten ' + (hours >= 2.5 ? '3' : String(hours).replace('.', ',')) + ' Stunden';
  if (!wet.length) return { state: 'dry', text: 'Kein Niederschlag ' + horizon };
  var total = steps.reduce(function (a, s) { return a + s.mm; }, 0);
  var peak = Math.max.apply(null, steps.map(function (s) { return s.mm; })) * 4;   // mm je 15 min → mm/h
  var first = wet[0], now = first.t <= nowMs + 5 * 60 * 1000;
  return { state: 'wet', text: (now ? 'Niederschlag jetzt' : 'Niederschlag ab ' + hhmm(first.t) + ' Uhr') + ', ' + dez(total) + ' mm ' + horizon + ', stärkste Phase ' + dez(peak) + ' mm/h' };
}

// Ruft den Nowcast ab und fasst ihn zusammen. Wirft nie; Ergebnis { state, text } oder null (außerhalb Österreichs, Fehler, Pause, unlesbar).
// opts: { fetchFn, now (ms), timeoutMs (Standard 4000) }.
export async function fetchNowcast(lat, lon, opts) {
  opts = opts || {};
  var now = opts.now != null ? opts.now : Date.now();
  if (!inNowcastArea(lat, lon) || now < pausedUntil) return null;
  var key = r2(lat) + ',' + r2(lon), hit = cache.get(key);
  if (hit && now - hit.at < CACHE_MS) return summarizeNowcast(hit.nc, now);
  var ctl = typeof AbortController === 'function' ? new AbortController() : null, timer = null;
  try {
    var doFetch = opts.fetchFn || fetch;
    if (ctl) timer = setTimeout(function () { ctl.abort(); }, opts.timeoutMs || 4000);
    var res = await doFetch(nowcastUrl(lat, lon), ctl ? { signal: ctl.signal } : undefined);
    if (res.status === 429) { pausedUntil = now + PAUSE_MS; return null; }
    if (!res.ok) return null;
    var nc = parseNowcast(await res.json());
    if (!nc) return null;
    cache.set(key, { at: now, nc: nc });
    while (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value);
    var s = summarizeNowcast(nc, now);
    return s.state === 'unknown' ? null : s;
  } catch (e) { return null; }
  finally { if (timer) clearTimeout(timer); }
}

// Nur für Tests: Zwischenspeicher und Pause zurücksetzen.
export function resetNowcast() { cache.clear(); pausedUntil = 0; }
