// Tourenplaner (TP-1), reine Logik ohne Karte und ohne Zugriff auf die Seite: Planung als Datenmodell, Änderungen (Punkt setzen, einfügen,
// verschieben, entfernen, Modus je Abschnitt, umkehren), Rückgängig und Wiederholen, Geometrie der Luftlinien, Höhen aus Stützpunkten,
// Zusammenbau der fertigen Route im Routenmodell (RI2) und alle Texte. Routing und Höhenabruf liegen in routing_api.js und dem.js;
// die Oberfläche in planner.js.
//
// Plan { waypoints: [{ lat, lon }], legs: [{ mode: 'route' | 'straight' }] }   // legs.length = waypoints.length - 1
//   'route'    = Routing auf Wegen über den Routingdienst (die Punkte gehen an den Dienst, siehe routing_api.js)
//   'straight' = Luftlinie, Höhen aus dem Höhenmodell (kein Abruf nach Routenverlauf, nur Kacheln)
// Abschnittsergebnis (LegResult, von planner.js aus Routing oder Luftlinie gebildet):
//   { state: 'pending' | 'ready' | 'failed', mode, points: [{ lat, lon, ele }] | null, lengthM, provider: 'brouter' | 'osrm' | null,
//     elevation: 'service' | 'dem' | 'partial' | 'none' | 'pending', demSources: [string], error: { code, text } | null }
// Alle Funktionen geben neue Objekte zurück und verändern die Eingabe nicht.

import { haversine, cumulativeDistances, pointAtKm } from './geo.js';
import { formatKm, formatMeters } from './route_stats.js';

export const MODES = ['route', 'straight'];
export const MODE_LABELS = { route: 'Routing auf Wegen', straight: 'Luftlinie' };
export const MODE_SHORT = { route: 'Routing', straight: 'Luftlinie' };
export const DEFAULT_NAME = 'Geplante Route';
export const MAX_WAYPOINTS = 60;            // mehr Punkte braucht keine Tagestour; schützt Routingdienst und Browser
export const MAX_ROUTE_LEG_KM = 100;        // längere Abschnitte gehen nicht an den Routingdienst (Luftlinie bleibt möglich)
export const STRAIGHT_STEP_M = 50;          // Abtastung der Luftlinie (auch für Höhen aus dem Höhenmodell)
export const MAX_LEG_SAMPLES = 400;         // je Abschnitt höchstens so viele Höhenabfragen; bei langen Abschnitten wächst der Schritt
export const HISTORY_LIMIT = 100;
export const PROVISIONAL_TEXT = 'vorläufig als Luftlinie gezeichnet';
export const CONNECTOR_ELE_M = 25;          // Verbindungsstück vom gesetzten Punkt zum Weg: Höhe des Wegpunkts nur bis zu diesem Abstand übernehmen, sonst unbekannt
export const SPLIT_TOLERANCE_M = 3;         // gespeicherte Route an den Wegpunkten teilen: so nah muss ein Trackpunkt am Wegpunkt liegen
export const NO_ELEVATION_TEXT = 'keine Höhen verfügbar (Routingdienst ohne Höhen, Höhenmodell nicht erreichbar)';

const RAD = Math.PI / 180;
const EPS = 1e-9;

function validCoord(p) {
  return !!p && typeof p.lat === 'number' && typeof p.lon === 'number' && isFinite(p.lat) && isFinite(p.lon) && Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180;
}
function pt(p) { return { lat: p.lat, lon: p.lon }; }
function mode(m) { return MODES.indexOf(m) >= 0 ? m : 'route'; }

// ---------- Plan ----------

export function emptyPlan() { return { waypoints: [], legs: [] }; }

export function clonePlan(plan) {
  return { waypoints: (plan.waypoints || []).map(pt), legs: (plan.legs || []).map(function (l) { return { mode: mode(l.mode) }; }) };
}

export function isValidPlan(plan) {
  if (!plan || !Array.isArray(plan.waypoints) || !Array.isArray(plan.legs)) return false;
  if (plan.waypoints.length > MAX_WAYPOINTS) return false;
  if (plan.legs.length !== Math.max(0, plan.waypoints.length - 1)) return false;
  return plan.waypoints.every(validCoord) && plan.legs.every(function (l) { return l && MODES.indexOf(l.mode) >= 0; });
}

// Punkt ans Ende; der neue Abschnitt bekommt den übergebenen Modus. Über der Höchstzahl bleibt der Plan unverändert.
export function addWaypoint(plan, p, legMode) {
  var next = clonePlan(plan);
  if (!validCoord(p) || next.waypoints.length >= MAX_WAYPOINTS) return next;
  next.waypoints.push(pt(p));
  if (next.waypoints.length > 1) next.legs.push({ mode: mode(legMode) });
  return next;
}

// Punkt in Abschnitt legIndex einfügen (zwischen dessen Endpunkten); beide Teilstücke erben den Modus des Abschnitts.
export function insertWaypoint(plan, legIndex, p) {
  var next = clonePlan(plan);
  if (!validCoord(p) || legIndex < 0 || legIndex >= next.legs.length || next.waypoints.length >= MAX_WAYPOINTS) return next;
  next.waypoints.splice(legIndex + 1, 0, pt(p));
  next.legs.splice(legIndex + 1, 0, { mode: next.legs[legIndex].mode });
  return next;
}

export function moveWaypoint(plan, index, p) {
  var next = clonePlan(plan);
  if (!validCoord(p) || index < 0 || index >= next.waypoints.length) return next;
  next.waypoints[index] = pt(p);
  return next;
}

// Punkt entfernen: Die beiden angrenzenden Abschnitte werden einer; er behält den Modus des Abschnitts davor (am Start den des Abschnitts danach).
export function removeWaypoint(plan, index) {
  var next = clonePlan(plan);
  if (index < 0 || index >= next.waypoints.length) return next;
  next.waypoints.splice(index, 1);
  if (!next.legs.length) return next;
  if (index === 0) next.legs.splice(0, 1);
  else if (index === next.waypoints.length) next.legs.splice(next.legs.length - 1, 1);
  else next.legs.splice(index, 1);   // Abschnitt nach dem Punkt entfällt, der davor führt jetzt bis zum nächsten Punkt
  return next;
}

export function setLegMode(plan, legIndex, m) {
  var next = clonePlan(plan);
  if (legIndex >= 0 && legIndex < next.legs.length) next.legs[legIndex] = { mode: mode(m) };
  return next;
}

export function setAllModes(plan, m) {
  var next = clonePlan(plan);
  next.legs = next.legs.map(function () { return { mode: mode(m) }; });
  return next;
}

export function reversePlan(plan) {
  var next = clonePlan(plan);
  next.waypoints.reverse();
  next.legs.reverse();
  return next;
}

export function legEndpoints(plan, legIndex) { return [plan.waypoints[legIndex], plan.waypoints[legIndex + 1]]; }

// Schlüssel für den Zwischenspeicher der Abschnittsergebnisse: Endpunkte auf 5 Nachkommastellen (etwa 1 m) und Modus.
export function legKey(a, b, m) {
  function f(p) { return p.lat.toFixed(5) + ',' + p.lon.toFixed(5); }
  return mode(m) + ':' + f(a) + '>' + f(b);
}

// ---------- Rückgängig und Wiederholen ----------

export function createHistory(limit) { return { past: [], future: [], limit: limit > 0 ? limit : HISTORY_LIMIT }; }

// Vor einer Änderung den bisherigen Plan ablegen; eine neue Änderung verwirft die Wiederholen-Liste.
export function pushHistory(h, plan) {
  var past = h.past.concat([clonePlan(plan)]);
  if (past.length > h.limit) past = past.slice(past.length - h.limit);
  return { past: past, future: [], limit: h.limit };
}

// Ergebnis { history, plan } oder null, wenn es nichts rückgängig zu machen gibt. current = der Plan vor dem Rückgängig.
export function undoHistory(h, current) {
  if (!h.past.length) return null;
  return { history: { past: h.past.slice(0, -1), future: [clonePlan(current)].concat(h.future), limit: h.limit }, plan: clonePlan(h.past[h.past.length - 1]) };
}

export function redoHistory(h, current) {
  if (!h.future.length) return null;
  return { history: { past: h.past.concat([clonePlan(current)]), future: h.future.slice(1), limit: h.limit }, plan: clonePlan(h.future[0]) };
}

// ---------- Geometrie ----------

// Punkte entlang der Luftlinie (Großkreis) von a nach b: Anfang, alle etwa stepM Meter, Ende; höchstens maxN Punkte. Ohne Höhe (ele null).
export function straightPoints(a, b, stepM, maxN) {
  var step = stepM > 0 ? stepM : STRAIGHT_STEP_M, max = maxN > 1 ? maxN : MAX_LEG_SAMPLES;
  var d = haversine(a, b);
  if (!(d > 0)) return [{ lat: a.lat, lon: a.lon, ele: null }, { lat: b.lat, lon: b.lon, ele: null }];
  var n = Math.min(max - 1, Math.max(1, Math.ceil(d / step)));
  var la1 = a.lat * RAD, lo1 = a.lon * RAD, la2 = b.lat * RAD, lo2 = b.lon * RAD;
  var x1 = Math.cos(la1) * Math.cos(lo1), y1 = Math.cos(la1) * Math.sin(lo1), z1 = Math.sin(la1);
  var x2 = Math.cos(la2) * Math.cos(lo2), y2 = Math.cos(la2) * Math.sin(lo2), z2 = Math.sin(la2);
  var omega = Math.acos(Math.max(-1, Math.min(1, x1 * x2 + y1 * y2 + z1 * z2))), so = Math.sin(omega), out = [];
  for (var i = 0; i <= n; i++) {
    var t = i / n, lat, lon;
    if (i === 0) { lat = a.lat; lon = a.lon; }
    else if (i === n) { lat = b.lat; lon = b.lon; }
    else if (so < 1e-12) { lat = a.lat + (b.lat - a.lat) * t; lon = a.lon + (b.lon - a.lon) * t; }
    else {
      var A = Math.sin((1 - t) * omega) / so, B = Math.sin(t * omega) / so;
      var x = A * x1 + B * x2, y = A * y1 + B * y2, z = A * z1 + B * z2;
      lat = Math.atan2(z, Math.sqrt(x * x + y * y)) / RAD;
      lon = Math.atan2(y, x) / RAD;
    }
    out.push({ lat: lat, lon: lon, ele: null });
  }
  return out;
}

export function pointsLength(points) {
  var d = 0;
  for (var i = 1; i < points.length; i++) d += haversine(points[i - 1], points[i]);
  return d;
}

// Stützpunkte für Höhenabfragen entlang eines Linienzugs: alle stepM Meter (bei langen Linien ein größerer Schritt, höchstens maxN Punkte),
// Anfang und Ende immer dabei. Ergebnis [{ lat, lon, dist }].
export function elevationTargets(points, stepM, maxN) {
  if (!points || !points.length) return [];
  var max = maxN > 1 ? maxN : MAX_LEG_SAMPLES, dist = cumulativeDistances(points, []), total = dist[dist.length - 1];
  var withDist = points.map(function (p, i) { return { lat: p.lat, lon: p.lon, ele: null, dist: dist[i] }; });
  if (!(total > 0)) return [{ lat: points[0].lat, lon: points[0].lon, dist: 0 }];
  var step = Math.max(stepM > 0 ? stepM : STRAIGHT_STEP_M, total / (max - 1)), out = [];
  for (var d = 0; d < total; d += step) { var q = pointAtKm(withDist, d / 1000); out.push({ lat: q.lat, lon: q.lon, dist: d }); }
  out.push({ lat: points[points.length - 1].lat, lon: points[points.length - 1].lon, dist: total });
  return out;
}

// Höhen der Stützpunkte (eles[i] = Meter oder null) auf die Punkte des Linienzugs übertragen: linear zwischen den nächsten Stützpunkten mit Höhe,
// unbekannt (null), wenn ein Nachbar fehlt. Ergebnis: neue Punkte mit ele und die Zählung { known, unknown }.
export function applyElevations(points, targets, eles) {
  var dist = cumulativeDistances(points, []), known = 0, unknown = 0, last = targets.length - 1;
  function val(i) { var e = eles[i]; return e != null && typeof e === 'number' && isFinite(e) ? e : null; }
  var out = points.map(function (p, i) {
    var d = dist[i], ele = null;
    if (targets.length) {
      var lo = 0, hi = last;
      while (lo < hi) { var mid = (lo + hi) >> 1; if (targets[mid].dist >= d) hi = mid; else lo = mid + 1; }   // erster Stützpunkt bei oder hinter d
      var j = lo, k = lo > 0 ? lo - 1 : lo;
      if (Math.abs(targets[j].dist - d) < 1e-6 || j === k || d > targets[last].dist) ele = val(j);
      else if (val(j) != null && val(k) != null) ele = val(k) + (val(j) - val(k)) * (d - targets[k].dist) / (targets[j].dist - targets[k].dist);
    }
    if (ele == null) unknown++; else known++;
    return { lat: p.lat, lon: p.lon, ele: ele };
  });
  return { points: out, known: known, unknown: unknown };
}

// ---------- Zusammenbau der Route ----------

// Verbindungsstücke an einem gerouteten Abschnitt: Der Routingdienst beginnt und endet am nächsten Weg; liegt der gesetzte Punkt weiter als
// minM entfernt, wird er als gerades Stück ergänzt. Höhe: die des nächsten Wegpunkts, aber nur bis CONNECTOR_ELE_M Abstand; weiter weg ist sie
// unbekannt (null), damit kein Höhenwert erfunden wird. Ergebnis: neue Punktliste und Länge der Verbindungsstücke { points, offRoadM }.
export function joinEnds(points, a, b, minM) {
  var out = points.slice(), first = out[0], last = out[out.length - 1], off = 0, min = minM > 0 ? minM : 2;
  var da = haversine(a, first), db = haversine(last, b);
  if (da > min) { out.unshift({ lat: a.lat, lon: a.lon, ele: da <= CONNECTOR_ELE_M ? first.ele : null }); off += da; }
  if (db > min) { out.push({ lat: b.lat, lon: b.lon, ele: db <= CONNECTOR_ELE_M ? last.ele : null }); off += db; }
  return { points: out, offRoadM: off };
}

// Gespeicherte Route an den Wegpunkten in Abschnitte teilen („Weiter planen“, ohne neuen Abruf): je Wegpunkt der erste Trackpunkt ab dem vorigen,
// der höchstens tolM entfernt liegt. Ergebnis: Liste der Abschnitte (Punktlisten { lat, lon, ele }) oder null, wenn ein Wegpunkt nicht auf dem Track liegt.
export function splitTrack(plan, points, tolM) {
  var tol = tolM > 0 ? tolM : SPLIT_TOLERANCE_M;
  if (!plan || plan.waypoints.length < 2 || !points || points.length < 2) return null;
  var idx = [], from = 0;
  for (var w = 0; w < plan.waypoints.length; w++) {
    var wp = plan.waypoints[w], found = -1;
    for (var j = from; j < points.length; j++) { if (haversine(wp, points[j]) <= tol) { found = j; break; } }
    if (found < 0) return null;
    if (w === plan.waypoints.length - 1) {   // das Ziel: den letzten passenden Trackpunkt nehmen (Rundtour endet am Start)
      for (var k = points.length - 1; k > found; k--) if (haversine(wp, points[k]) <= tol) { found = k; break; }
    }
    idx.push(found);
    from = found;
  }
  if (idx[0] !== 0 || idx[idx.length - 1] !== points.length - 1) return null;   // Anfang und Ende der Datei müssen Start und Ziel sein
  var legs = [];
  for (var i = 0; i < idx.length - 1; i++) {
    var part = points.slice(idx[i], idx[i + 1] + 1).map(function (p) { return { lat: p.lat, lon: p.lon, ele: p.ele == null ? null : p.ele }; });
    if (part.length < 2) part = [part[0], part[0]];
    legs.push(part);
  }
  return legs;
}

var counter = 0;

function samePoint(a, b) { return Math.abs(a.lat - b.lat) < EPS && Math.abs(a.lon - b.lon) < EPS; }

// Route im Routenmodell (RI2) aus Plan und Abschnittsergebnissen. Abschnitte ohne fertige Geometrie (Routing läuft oder fehlgeschlagen)
// werden vorläufig als Luftlinie ohne Höhe eingesetzt; fehlgeschlagene Abschnitte stehen als Warnung in der Route.
// Ergebnis null bei weniger als zwei Punkten. opts: { name, id }.
export function assembleRoute(plan, legResults, opts) {
  if (!plan || plan.waypoints.length < 2) return null;
  var o = opts || {}, points = [], warnings = [], hasEle = false;
  plan.legs.forEach(function (leg, i) {
    var res = legResults && legResults[i], a = plan.waypoints[i], b = plan.waypoints[i + 1];
    var pts = res && res.state === 'ready' && res.points && res.points.length >= 2 ? res.points : straightPoints(a, b);
    if (res && res.state === 'failed') warnings.push(legLabel(i, plan.legs.length) + ': ' + (res.error && res.error.text ? res.error.text : 'Routing nicht möglich') + ', ' + PROVISIONAL_TEXT + '.');
    pts.forEach(function (p, k) {
      if (k === 0 && points.length && samePoint(points[points.length - 1], p)) return;
      var ele = p.ele != null && isFinite(p.ele) ? p.ele : null;
      if (ele != null) hasEle = true;
      points.push({ lat: p.lat, lon: p.lon, ele: ele, time: null, dist: 0 });
    });
  });
  if (points.length < 2) return null;
  var dist = cumulativeDistances(points, []);
  var s = 90, w = 180, n = -90, e = -180;
  points.forEach(function (p, i) {
    p.dist = dist[i];
    if (p.lat < s) s = p.lat; if (p.lat > n) n = p.lat;
    if (p.lon < w) w = p.lon; if (p.lon > e) e = p.lon;
  });
  return {
    id: o.id || ('planned-' + Date.now().toString(36) + '-' + (++counter)),
    name: o.name || DEFAULT_NAME, source: 'planned', points: points,
    bounds: [[s, w], [n, e]], hasElevation: hasEle, hasTime: false, gaps: [],
    lengthM: dist[dist.length - 1], warnings: warnings
  };
}

// ---------- Zusammenfassung und Texte ----------

// Zählung über die Abschnittsergebnisse: { legs, pending, failed, ready, route, straight, providers: { brouter: n, osrm: n, saved: n }, offRoadM, elevation: { service, saved, dem, partial, none, pending }, demSources: [..] }
export function legSummary(plan, legResults) {
  var s = { legs: plan ? plan.legs.length : 0, pending: 0, failed: 0, ready: 0, route: 0, straight: 0, providers: {}, offRoadM: 0, elevation: { service: 0, saved: 0, dem: 0, partial: 0, none: 0, pending: 0 }, demSources: [] };
  (plan ? plan.legs : []).forEach(function (leg, i) {
    var r = legResults && legResults[i];
    if (leg.mode === 'route') s.route++; else s.straight++;
    if (!r || r.state === 'pending') { s.pending++; return; }
    if (r.state === 'failed') { s.failed++; return; }
    s.ready++;
    if (r.provider) s.providers[r.provider] = (s.providers[r.provider] || 0) + 1;
    if (r.offRoadM > 0) s.offRoadM += r.offRoadM;
    if (r.elevation && s.elevation[r.elevation] != null) s.elevation[r.elevation]++;
    (r.demSources || []).forEach(function (src) { if (s.demSources.indexOf(src) < 0) s.demSources.push(src); });
  });
  return s;
}

function plural(n, one, many) { return n.toLocaleString('de-DE') + ' ' + (n === 1 ? one : many); }

export function waypointLabel(index, count) {
  if (index === 0) return 'Start';
  if (index === count - 1) return 'Ziel';
  return 'Punkt ' + (index + 1);
}

export function legLabel(index, count) {
  return 'Abschnitt ' + (index + 1) + (count > 1 ? ' von ' + count : '');
}

export const PROVIDER_NAMES = { brouter: 'BRouter (Profil hiking-mountain)', osrm: 'OSRM-Fußgängerrouting der FOSSGIS (Ersatzdienst)' };
export const DEM_NAMES = { copernicus: 'Copernicus GLO-30', terrain: 'AWS Terrain Tiles' };

// Hinweiszeilen zur fertigen Route: woher Wege und Höhen stammen. Ergebnis [Text], leer ohne Abschnitte.
export function sourceNotes(plan, legResults) {
  var s = legSummary(plan, legResults), out = [];
  if (!s.legs) return out;
  var ways = [];
  Object.keys(s.providers).forEach(function (id) {
    if (id === 'saved') ways.push(plural(s.providers[id], 'Abschnitt', 'Abschnitte') + ' mit Routing aus der gespeicherten Route übernommen');
    else ways.push(plural(s.providers[id], 'Abschnitt', 'Abschnitte') + ' mit Routing über ' + (PROVIDER_NAMES[id] || id));
  });
  if (s.straight) ways.push(plural(s.straight, 'Abschnitt', 'Abschnitte') + ' als Luftlinie');
  if (s.failed) ways.push(plural(s.failed, 'Abschnitt', 'Abschnitte') + ' ohne Routing (' + PROVISIONAL_TEXT + ')');
  if (ways.length) out.push('Wegführung: ' + ways.join('; ') + '.');
  if (s.offRoadM >= 50) out.push('Gesetzte Punkte abseits der Wege: zusammen ' + formatMeters(s.offRoadM) + ' als gerade Verbindung zum nächsten Weg ergänzt.');
  var ele = [];
  if (s.elevation.service) ele.push(plural(s.elevation.service, 'Abschnitt', 'Abschnitte') + ' aus dem Routingdienst');
  if (s.elevation.saved) ele.push(plural(s.elevation.saved, 'Abschnitt', 'Abschnitte') + ' aus der gespeicherten Route');
  var dem = s.elevation.dem + s.elevation.partial;
  if (dem) ele.push(plural(dem, 'Abschnitt', 'Abschnitte') + ' aus dem Höhenmodell' + (s.demSources.length ? ' (' + s.demSources.map(function (d) { return DEM_NAMES[d] || d; }).join(', ') + ')' : '') + (s.elevation.partial ? ', teilweise ohne Wert' : ''));
  if (s.elevation.none) ele.push(plural(s.elevation.none, 'Abschnitt', 'Abschnitte') + ' ohne Höhen');
  if (s.elevation.pending) ele.push(plural(s.elevation.pending, 'Abschnitt', 'Abschnitte') + ' noch ohne Höhen (werden ermittelt)');
  if (ele.length) out.push('Höhen: ' + ele.join('; ') + '. Modellwerte, keine Messung vor Ort.');
  return out;
}

// Ist die Planung fertig berechnet (kein Routing und keine Höhenabfrage offen)?
export function isSettled(plan, legResults) {
  var s = legSummary(plan, legResults);
  return s.pending === 0 && s.elevation.pending === 0;
}

// Kurzer Zustand für den Griff des Bottom Sheets (mobil), z. B. "Route planen · 3 Punkte · 7,2 km".
export function shortStatus(plan, legResults, route) {
  var n = plan ? plan.waypoints.length : 0, parts = ['Route planen'];
  if (!n) return parts[0] + ' · Punkt auf die Karte setzen';
  parts.push(plural(n, 'Punkt', 'Punkte'));
  if (route) parts.push(formatKm(route.lengthM));
  if (!isSettled(plan, legResults)) parts.push('wird berechnet');
  return parts.join(' · ');
}

// Statuszeile im Planer, z. B. "3 Punkte · 2 Abschnitte · 5,2 km · Anstieg 320 m, Abstieg 80 m · Routing läuft für 1 Abschnitt".
// stats = Ergebnis von routeStats oder null.
export function statusLine(plan, legResults, stats) {
  var n = plan ? plan.waypoints.length : 0;
  if (!n) return 'Noch kein Punkt gesetzt.';
  var parts = [plural(n, 'Punkt', 'Punkte')];
  var s = legSummary(plan, legResults);
  if (s.legs) parts.push(plural(s.legs, 'Abschnitt', 'Abschnitte'));
  if (stats) {
    parts.push(formatKm(stats.lengthM));
    if (stats.hasElevation) parts.push('Anstieg ' + formatMeters(stats.ascentM) + ', Abstieg ' + formatMeters(stats.descentM));
  }
  if (s.pending) parts.push('Routing oder Höhen laufen für ' + plural(s.pending, 'Abschnitt', 'Abschnitte'));
  else if (s.elevation.pending) parts.push('Höhen werden ermittelt für ' + plural(s.elevation.pending, 'Abschnitt', 'Abschnitte'));
  if (s.failed) parts.push(plural(s.failed, 'Abschnitt', 'Abschnitte') + ' ohne Routing');
  return parts.join(' · ');
}

// Bedienhinweis je Zustand.
export function hintText(plan) {
  var n = plan ? plan.waypoints.length : 0;
  if (n === 0) return 'Klicken oder tippen Sie auf die Karte, um den Start zu setzen.';
  if (n === 1) return 'Nächsten Punkt setzen: Klick auf die Karte. Der Abschnitt entsteht im gewählten Modus.';
  return 'Weitere Punkte per Klick anhängen. Punkte lassen sich ziehen; ein Klick auf einen Punkt oder Abschnitt öffnet Entfernen, Einfügen und Moduswechsel.';
}

// Hinweis am Knopf „Planung abschließen“, solange er gesperrt ist (leer, wenn abschließen möglich ist).
export function finishBlockedText(plan, legResults) {
  if (!plan || plan.waypoints.length < 2) return 'Mindestens zwei Punkte setzen.';
  var s = legSummary(plan, legResults);
  if (s.pending) return 'Bitte warten, bis das Routing berechnet ist.';
  if (s.elevation.pending) return 'Bitte warten, bis die Höhen ermittelt sind.';
  return '';
}

// Datenstatus-Leiste für eine geplante Route.
export function plannedStatus(plan, legResults, route) {
  var s = legSummary(plan, legResults);
  var text = plural(plan.waypoints.length, 'Wegpunkt', 'Wegpunkte') + (route ? ' · ' + formatKm(route.lengthM) : '') + ' · geplant';
  if (s.pending) return { state: 'loading', text: text + ' · wird berechnet' };
  if (s.elevation.pending) return { state: 'loading', text: text + ' · Höhen werden ermittelt' };
  if (s.failed) return { state: 'limited', text: text + ' · ' + plural(s.failed, 'Abschnitt', 'Abschnitte') + ' ohne Routing' };
  return { state: 'ok', text: text };
}

// Hinweis zur Höhenstatistik der geplanten Route (ersetzt den Methodentext der GPX-Statistik, der von Dateihöhen spricht).
export function elevationMethodText(hysteresisM) {
  return 'Höhenmeter aus den Höhen der Abschnitte (Routingdienst bzw. Höhenmodell); Änderungen unter ' + hysteresisM + ' m werden nicht gezählt (Hysterese). Modellwerte, andere Apps können abweichen.';
}

export const PRIVACY_TEXT = 'Im Modus „Routing auf Wegen“ gehen nur die gesetzten Punkte (Start, Ziel, Zwischenpunkte) an den Routingdienst BRouter (brouter.de, OpenStreetMap-Daten); ' +
  'antwortet er nicht, an das Fußgängerrouting der FOSSGIS (routing.openstreetmap.de), das jede Anfrage protokolliert. Keine Datei und keine fertige Route verlassen den Browser. Luftlinien werden ohne Abruf berechnet; ihre Höhen kommen kachelweise aus dem Höhenmodell.';

export const FIX_THE_MAP_URL = 'https://www.openstreetmap.org/fixthemap';
export const FIX_THE_MAP_TEXT = 'Fehlt ein Weg oder ist er falsch? In OpenStreetMap melden';

export const TOO_LONG_TEXT = 'Abschnitt länger als ' + MAX_ROUTE_LEG_KM + ' km: Routing nur bis ' + MAX_ROUTE_LEG_KM + ' km je Abschnitt. Zwischenpunkt setzen oder Luftlinie verwenden.';

// Darf der Abschnitt an den Routingdienst gehen?
export function canRoute(a, b) { return haversine(a, b) <= MAX_ROUTE_LEG_KM * 1000; }
