// Routingdienst für den Tourenplaner (TP-1): ein Abschnitt zwischen zwei Punkten wird auf Wegen berechnet.
// Dienste (in dieser Reihenfolge, der nächste springt ein, wenn der vorige nicht antwortet oder keine Route findet):
//   1. BRouter (brouter.de, Open Source, Profil "hiking-mountain" für Bergwanderwege; liefert Höhen je Punkt mit)
//   2. OSRM-Fußgängerrouting der FOSSGIS (routing.openstreetmap.de, Profil "foot"; ohne Höhen, die holt planner.js aus dem Höhenmodell)
// Beide nutzen OpenStreetMap-Daten (ODbL) und erlauben Anfragen aus dem Browser (CORS, gemessen am 05.12.2026). Es gehen nur die beiden
// Endpunkte des Abschnitts an den Dienst (auf 6 Nachkommastellen), nie eine Datei oder die ganze Route (Entscheidung E19).
// Das Netzwerk kommt über configure() herein (fetchFn), damit Tests ohne Dienst laufen. Antworten werden nur gelesen, nie als HTML eingesetzt.
// Fairness: Anfragen laufen über eine Warteschlange mit höchstens MAX_PARALLEL gleichzeitigen Abrufen und einem Mindestabstand je Dienst.
// Die FOSSGIS erlaubt höchstens eine Anfrage pro Sekunde (Nutzungsbedingungen, routing.openstreetmap.de/about.html, geprüft am 06.12.2026);
// brouter.de nennt keine Grenze, ein kleiner Abstand schont den Community-Server beim schnellen Setzen vieler Punkte.

export const PROVIDERS = [
  { id: 'brouter', name: 'BRouter', host: 'brouter.de', profile: 'hiking-mountain', hasElevation: true, attribution: 'Routing: BRouter (brouter.de), Daten © OpenStreetMap-Mitwirkende (ODbL)' },
  { id: 'osrm', name: 'OSRM (FOSSGIS)', host: 'routing.openstreetmap.de', profile: 'foot', hasElevation: false, attribution: 'Routing (Ersatz): OSRM der FOSSGIS e.V. (routing.openstreetmap.de), Daten © OpenStreetMap-Mitwirkende (ODbL)' }
];
export const TIMEOUT_MS = 20000;
export const MAX_POINTS = 20000;   // Schutz vor übergroßen Antworten
export const MAX_PARALLEL = 2;
export const MIN_INTERVAL_MS = { brouter: 250, osrm: 1100 };
const DECIMALS = 6;

export const ERR = { NETWORK: 'network', TIMEOUT: 'timeout', HTTP: 'http', NODATA: 'nodata', NOROUTE: 'noroute', BAD: 'bad', TOOLONG: 'toolong' };
export const ERR_TEXT = {
  network: 'Routingdienst nicht erreichbar',
  timeout: 'Routingdienst antwortet nicht (Zeitüberschreitung)',
  http: 'Routingdienst meldet einen Fehler',
  nodata: 'für diesen Bereich liegen dem Routingdienst keine Daten vor',
  noroute: 'der Routingdienst findet keinen Weg zwischen den Punkten',
  bad: 'Antwort des Routingdienstes nicht lesbar',
  toolong: 'Abschnitt zu lang für das Routing'
};

var net = { fetchFn: null, timeoutMs: TIMEOUT_MS, providers: null, minIntervalMs: null, maxParallel: MAX_PARALLEL };

// opts: { fetchFn(url, init) → Promise<Response-ähnlich { ok, status, text() }>, timeoutMs, providers: ['brouter', 'osrm'],
//         minIntervalMs: { brouter, osrm } (Tests: 0), maxParallel }
export function configure(opts) { Object.assign(net, opts || {}); }

// ---------- Warteschlange ----------

var queue = [], active = 0, lastStart = {}, pumpTimer = null;

function interval(id) {
  var m = net.minIntervalMs && net.minIntervalMs[id] != null ? net.minIntervalMs[id] : MIN_INTERVAL_MS[id];
  return m > 0 ? m : 0;
}

function pump() {
  while (active < (net.maxParallel || MAX_PARALLEL) && queue.length) {
    var item = queue[0], wait = (lastStart[item.id] != null ? lastStart[item.id] + interval(item.id) : 0) - Date.now();
    if (wait > 0) {
      if (!pumpTimer) pumpTimer = setTimeout(function () { pumpTimer = null; pump(); }, wait);
      return;
    }
    queue.shift();
    active++;
    lastStart[item.id] = Date.now();
    Promise.resolve().then(item.fn).then(item.resolve, item.reject).then(function () { active--; pump(); });
  }
}

// Führt fn() für den Dienst id aus, sobald Platz in der Warteschlange ist und der Mindestabstand eingehalten wird.
function scheduled(id, fn) {
  return new Promise(function (resolve, reject) { queue.push({ id: id, fn: fn, resolve: resolve, reject: reject }); pump(); });
}

// Zustand der Warteschlange (Tests).
export function queueState() { return { waiting: queue.length, active: active }; }

function c(v) { return Number(v).toFixed(DECIMALS); }

export function brouterUrl(from, to, profile) {
  return 'https://brouter.de/brouter?lonlats=' + c(from.lon) + ',' + c(from.lat) + '|' + c(to.lon) + ',' + c(to.lat) +
    '&profile=' + encodeURIComponent(profile || 'hiking-mountain') + '&alternativeidx=0&format=geojson';
}

export function osrmUrl(from, to) {
  return 'https://routing.openstreetmap.de/routed-foot/route/v1/foot/' + c(from.lon) + ',' + c(from.lat) + ';' + c(to.lon) + ',' + c(to.lat) +
    '?overview=full&geometries=geojson&steps=false';
}

function validCoord(lat, lon) { return typeof lat === 'number' && typeof lon === 'number' && isFinite(lat) && isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180; }

function readCoords(coords) {
  if (!Array.isArray(coords) || coords.length < 2 || coords.length > MAX_POINTS) return null;
  var out = [];
  for (var i = 0; i < coords.length; i++) {
    var p = coords[i];
    if (!Array.isArray(p) || !validCoord(p[1], p[0])) return null;
    var ele = p.length > 2 && typeof p[2] === 'number' && isFinite(p[2]) ? p[2] : null;
    out.push({ lat: p[1], lon: p[0], ele: ele });
  }
  return out;
}

// GeoJSON von BRouter → { ok, points: [{ lat, lon, ele }], lengthM, ascentM } oder { ok: false, code }.
export function parseBRouter(json) {
  var f = json && json.type === 'FeatureCollection' && json.features && json.features[0];
  if (!f || !f.geometry || f.geometry.type !== 'LineString') return { ok: false, code: ERR.BAD };
  var points = readCoords(f.geometry.coordinates);
  if (!points) return { ok: false, code: ERR.BAD };
  var props = f.properties || {}, len = Number(props['track-length']), asc = Number(props['filtered ascend']);
  return { ok: true, points: points, lengthM: isFinite(len) ? len : null, ascentM: isFinite(asc) ? asc : null };
}

// Antwort von OSRM → wie oben (ohne Höhen). code 'NoRoute' / 'NoSegment' → kein Weg.
export function parseOsrm(json) {
  if (!json || typeof json.code !== 'string') return { ok: false, code: ERR.BAD };
  if (json.code !== 'Ok') return { ok: false, code: /^No(Route|Segment)$/.test(json.code) ? ERR.NOROUTE : ERR.HTTP };
  var r = json.routes && json.routes[0];
  if (!r || !r.geometry || r.geometry.type !== 'LineString') return { ok: false, code: ERR.BAD };
  var points = readCoords(r.geometry.coordinates);
  if (!points) return { ok: false, code: ERR.BAD };
  var len = Number(r.distance);
  return { ok: true, points: points, lengthM: isFinite(len) ? len : null, ascentM: null };
}

// Fehlertext aus dem Klartext, den BRouter bei Fehlern schickt (Status 400/500, z. B. "datafile W30_N20.rd5 not found", "no track found").
export function classifyBRouterError(status, bodyText) {
  var t = String(bodyText || '').toLowerCase();
  if (/datafile .* not found/.test(t) || /no data/.test(t)) return ERR.NODATA;
  if (/no track found|not found|no route/.test(t)) return ERR.NOROUTE;
  return ERR.HTTP;
}

// Abruf mit Zeitgrenze für Antwort und Inhalt: { ok, status, body } oder Fehler { code }. Die Zeit läuft erst, wenn die Warteschlange den Abruf startet.
function fetchText(url, ms) {
  var f = net.fetchFn || (typeof fetch === 'function' ? fetch.bind(globalThis) : null);
  if (!f) return Promise.reject({ code: ERR.NETWORK });
  var ctl = typeof AbortController === 'function' ? new AbortController() : null, timer = null;
  return new Promise(function (resolve, reject) {
    timer = setTimeout(function () { if (ctl) ctl.abort(); reject({ code: ERR.TIMEOUT }); }, ms);
    Promise.resolve().then(function () { return f(url, ctl ? { signal: ctl.signal } : undefined); }).then(function (res) {
      return Promise.resolve(res.text()).then(function (body) { resolve({ ok: !!res.ok, status: res.status, body: body }); }, function () { reject({ code: ERR.BAD }); });
    }, function () { reject({ code: ERR.NETWORK }); });
  }).finally(function () { clearTimeout(timer); });
}

async function askProvider(prov, from, to) {
  var url = prov.id === 'brouter' ? brouterUrl(from, to, prov.profile) : osrmUrl(from, to);
  var res;
  try { res = await scheduled(prov.id, function () { return fetchText(url, net.timeoutMs || TIMEOUT_MS); }); }
  catch (e) { return { ok: false, code: e && e.code || ERR.NETWORK }; }
  var body = res.body;
  if (!res.ok) {
    if (prov.id === 'brouter') return { ok: false, code: classifyBRouterError(res.status, body) };
    var j = null;
    try { j = JSON.parse(body); } catch (e) { /* kein JSON */ }
    return { ok: false, code: j && typeof j.code === 'string' ? parseOsrm(j).code : ERR.HTTP };
  }
  var json;
  try { json = JSON.parse(body); } catch (e) { return { ok: false, code: prov.id === 'brouter' ? classifyBRouterError(res.status, body) : ERR.BAD }; }
  return prov.id === 'brouter' ? parseBRouter(json) : parseOsrm(json);
}

// Fehlertext für die Oberfläche: Dienst und Grund.
export function errorText(errors) {
  return (errors || []).map(function (e) { return e.provider + ': ' + (ERR_TEXT[e.code] || e.code); }).join(' · ');
}

// Abschnitt von from nach to ({ lat, lon }). Ergebnis:
//   { ok: true, points, lengthM, ascentM, provider: id, providerName, hasElevation, fallback: bool, errors: [{ provider, code }] }
//   { ok: false, errors: [{ provider, code }], text }
export async function routeLeg(from, to) {
  if (!validCoord(from.lat, from.lon) || !validCoord(to.lat, to.lon)) return { ok: false, errors: [{ provider: 'Eingabe', code: ERR.BAD }], text: 'ungültige Koordinaten' };
  var ids = net.providers || PROVIDERS.map(function (p) { return p.id; }), errors = [];
  for (var i = 0; i < ids.length; i++) {
    var prov = PROVIDERS.filter(function (p) { return p.id === ids[i]; })[0];
    if (!prov) continue;
    var r = await askProvider(prov, from, to);
    if (r.ok) return { ok: true, points: r.points, lengthM: r.lengthM, ascentM: r.ascentM, provider: prov.id, providerName: prov.name, hasElevation: prov.hasElevation && r.points.some(function (p) { return p.ele != null; }), fallback: i > 0, errors: errors };
    errors.push({ provider: prov.name, code: r.code });
  }
  return { ok: false, errors: errors, text: errorText(errors) };
}

export function attributionTexts() { return PROVIDERS.map(function (p) { return p.attribution; }); }
