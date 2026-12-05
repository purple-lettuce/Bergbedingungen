// Tourenplaner (TP-1): Oberfläche und Karte. Punkte per Klick setzen, ziehen, einfügen und entfernen; je Abschnitt Routing auf Wegen
// (routing_api.js) oder Luftlinie; Höhen der Luftlinien und der Ersatzrouten aus dem Höhenmodell (dem.js); Rückgängig und Wiederholen;
// nach jeder Änderung entsteht eine Route im Routenmodell (planner_logic.js), die route.js wie eine geladene GPX-Datei anzeigt und auswertet
// (Statistik, Profil, Schutzgebiete, Sperrungen, Lawinenlage, Wetter, Steigung, Sonne). Beim Abschluss bleibt die Route geöffnet und lässt
// sich speichern oder als GPX herunterladen (gpx_write.js); „Weiter planen“ nimmt die Wegpunkte wieder auf.
// Während der Planung trägt <body> die Klasse mr-planning: Punktinfo und Wetterklick bleiben aus, andere Kartenobjekte lassen Klicks durch
// (style.css), damit auch in Schutzgebieten gesetzt werden kann. Alle Texte sind feste Texte oder Zahlen; Namen gehen nur über textContent/value.
// Leaflet (`L`) wird vorher über vendor/leaflet/leaflet.js global geladen.

import { map } from './map.js';
import { revealMap } from './sheet.js';
import { elevationsAlong as demElevationsAlong } from './dem.js';
import { routeLeg as apiRouteLeg } from './routing_api.js';
import { routeStats } from './route_stats.js';
import { writeGpx } from './gpx_write.js';
import { formatCoords, wrapLon } from './point_info_logic.js';
import * as P from './planner_logic.js';

var CACHE_MAX = 400;      // Abschnittsergebnisse je Sitzung (Rückgängig und Verschieben zurück greifen darauf zu, kein zweiter Abruf)
var EMIT_DELAY_MS = 200;  // Änderungen bündeln, bevor route.js alles neu auswertet
var JOIN_M = 2;           // Routing endet am nächsten Weg; liegt der gesetzte Punkt weiter weg, wird er als kurzes Verbindungsstück ergänzt

var layer = L.layerGroup();
var hooks = {}, box = null, ui = {}, deps = { elevationsAlong: demElevationsAlong, routeLeg: apiRouteLeg };
var planning = false, plan = P.emptyPlan(), history = P.createHistory(), newMode = 'route', name = '';
var cache = new Map();    // legKey → Abschnittsergebnis (lebendes Objekt, wird nach Abschluss der Berechnung ergänzt)
var markers = [], lines = [];
var emitTimer = null, lastRoute = null, lastStats = null;

function el(tag, cls, text) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
function button(label, role, onClick, cls) {
  var b = el('button', cls || null, label);
  b.type = 'button';
  if (role) b.dataset.role = role;
  b.addEventListener('click', onClick);
  return b;
}

// ---------- Abschnittsergebnisse ----------

function trimCache() {
  if (cache.size <= CACHE_MAX) return;
  var inUse = new Set(plan.legs.map(function (leg, i) { var e = P.legEndpoints(plan, i); return P.legKey(e[0], e[1], leg.mode); }));
  var keys = Array.from(cache.keys());
  for (var i = 0; i < keys.length && cache.size > CACHE_MAX; i++) if (!inUse.has(keys[i])) cache.delete(keys[i]);
}

function usesKey(key) {
  return plan.legs.some(function (leg, i) { var e = P.legEndpoints(plan, i); return P.legKey(e[0], e[1], leg.mode) === key; });
}

function legDone(key) {
  if (!planning || !usesKey(key)) return;
  drawLegs();
  emitSoon();
}

// Höhen aus dem Höhenmodell für einen Abschnitt ohne Höhen (Luftlinie, Ersatzdienst): wenige Stützpunkte, kachelweise Abruf in dem.js.
function sampleElevations(entry, key) {
  var targets = P.elevationTargets(entry.points, P.STRAIGHT_STEP_M, P.MAX_LEG_SAMPLES);
  entry.elevation = 'pending';
  Promise.resolve().then(function () { return deps.elevationsAlong(targets); }).then(function (res) {
    var eles = res.map(function (r) { return r && r.ele != null ? r.ele : null; });
    var applied = P.applyElevations(entry.points, targets, eles);
    entry.points = applied.points;
    entry.elevation = applied.unknown === 0 ? 'dem' : applied.known === 0 ? 'none' : 'partial';
    entry.demSources = [];
    res.forEach(function (r) { if (r && r.ele != null && r.source && entry.demSources.indexOf(r.source) < 0) entry.demSources.push(r.source); });
  }, function () {
    entry.elevation = 'none';
  }).then(function () { legDone(key); });
}

// Routing endet und beginnt am nächsten Weg: den gesetzten Punkt als Verbindungsstück ergänzen, wenn er weiter als JOIN_M entfernt liegt.
function joinEnds(points, a, b) {
  var out = points.slice();
  var first = out[0], last = out[out.length - 1];
  if (P.pointsLength([a, first]) > JOIN_M) out.unshift({ lat: a.lat, lon: a.lon, ele: first.ele });
  if (P.pointsLength([last, b]) > JOIN_M) out.push({ lat: b.lat, lon: b.lon, ele: last.ele });
  return out;
}

function startLeg(key, a, b, mode) {
  var entry = { key: key, state: 'pending', mode: mode, points: null, lengthM: null, provider: null, elevation: 'pending', demSources: [], error: null };
  cache.set(key, entry);
  trimCache();
  if (mode === 'straight') {
    entry.points = P.straightPoints(a, b, P.STRAIGHT_STEP_M, P.MAX_LEG_SAMPLES);
    entry.lengthM = P.pointsLength(entry.points);
    entry.state = 'ready';
    sampleElevations(entry, key);
    return entry;
  }
  if (!P.canRoute(a, b)) {
    entry.state = 'failed';
    entry.elevation = 'none';
    entry.error = { code: 'toolong', text: P.TOO_LONG_TEXT };
    return entry;
  }
  Promise.resolve().then(function () { return deps.routeLeg({ lat: a.lat, lon: a.lon }, { lat: b.lat, lon: b.lon }); }).then(function (res) {
    if (cache.get(key) !== entry) return;
    if (res && res.ok) {
      entry.points = joinEnds(res.points, a, b);
      entry.lengthM = P.pointsLength(entry.points);
      entry.provider = res.provider;
      entry.state = 'ready';
      if (res.hasElevation) { entry.elevation = 'service'; legDone(key); }
      else sampleElevations(entry, key);
    } else {
      entry.state = 'failed';
      entry.elevation = 'none';
      entry.error = { code: 'routing', text: 'Routing nicht möglich (' + (res && res.text ? res.text : 'keine Antwort') + ')' };
      legDone(key);
    }
  }, function (err) {
    if (cache.get(key) !== entry) return;
    console.error('Fehler beim Routing', err);
    entry.state = 'failed';
    entry.elevation = 'none';
    entry.error = { code: 'routing', text: 'Routing nicht möglich (unerwarteter Fehler)' };
    legDone(key);
  });
  return entry;
}

function legEntry(i) {
  var e = P.legEndpoints(plan, i), key = P.legKey(e[0], e[1], plan.legs[i].mode);
  return cache.get(key) || startLeg(key, e[0], e[1], plan.legs[i].mode);
}

function legResults() { return plan.legs.map(function (_, i) { return legEntry(i); }); }

function retryLeg(i) {
  var e = P.legEndpoints(plan, i);
  cache.delete(P.legKey(e[0], e[1], plan.legs[i].mode));
  afterChange();
}

// ---------- Karte ----------

function wpIcon(i, n) {
  var cls = 'mr-plan-wp mr-plan-interactive' + (i === 0 ? ' mr-plan-wp--start' : i === n - 1 ? ' mr-plan-wp--end' : '');
  return L.divIcon({ className: cls, html: '<span>' + (i + 1) + '</span>', iconSize: [26, 26], iconAnchor: [13, 13] });
}

function waypointPopup(i) {
  var n = plan.waypoints.length, w = plan.waypoints[i];
  var root = el('div', 'mr-stack mr-gap-sm mr-plan-pop');
  root.append(el('h3', 'mr-plan-pop__title', P.waypointLabel(i, n) + (n > 2 ? ' (' + (i + 1) + ' von ' + n + ')' : '')));
  root.append(el('p', 'mr-text-muted mr-text-sm mr-m-0', formatCoords(w.lat, w.lon).text));
  var row = el('div', 'mr-cluster mr-gap-xs');
  row.append(button('Punkt entfernen', 'remove', function () { map.closePopup(); commit(P.removeWaypoint(plan, i)); }));
  root.append(row, el('p', 'mr-text-muted mr-text-sm mr-m-0', 'Zum Verschieben den Punkt ziehen.'));
  return root;
}

function legPopup(i, latlng) {
  var leg = plan.legs[i], entry = legEntry(i), other = leg.mode === 'route' ? 'straight' : 'route';
  var root = el('div', 'mr-stack mr-gap-sm mr-plan-pop');
  var len = entry.state === 'ready' && entry.lengthM != null ? ' · ' + (entry.lengthM < 1000 ? Math.round(entry.lengthM) + ' m' : (entry.lengthM / 1000).toLocaleString('de-DE', { maximumFractionDigits: 1 }) + ' km') : '';
  root.append(el('h3', 'mr-plan-pop__title', P.legLabel(i, plan.legs.length)));
  root.append(el('p', 'mr-text-muted mr-text-sm mr-m-0', P.MODE_LABELS[leg.mode] + len + (entry.state === 'pending' ? ' · wird berechnet' : '')));
  if (entry.state === 'failed' && entry.error) root.append(el('p', 'mr-text-sm mr-m-0', entry.error.text));
  var row = el('div', 'mr-cluster mr-gap-xs');
  row.append(button('Punkt hier einfügen', 'insert', function () { map.closePopup(); commit(P.insertWaypoint(plan, i, { lat: latlng.lat, lon: wrapLon(latlng.lng) })); }));
  row.append(button(other === 'straight' ? 'Als Luftlinie' : 'Mit Routing berechnen', 'mode', function () { map.closePopup(); commit(P.setLegMode(plan, i, other)); }));
  if (entry.state === 'failed') row.append(button('Erneut versuchen', 'retry', function () { map.closePopup(); retryLeg(i); }));
  root.append(row);
  return root;
}

function openPopup(latlng, content) {
  L.popup({ className: 'mr-popup mr-popup--plan', maxWidth: 300, minWidth: 200 }).setLatLng(latlng).setContent(content).openOn(map);
}

function drawMarkers() {
  markers.forEach(function (m) { layer.removeLayer(m); });
  markers = [];
  var n = plan.waypoints.length;
  plan.waypoints.forEach(function (w, i) {
    var m = L.marker([w.lat, w.lon], { icon: wpIcon(i, n), draggable: true, keyboard: true, title: P.waypointLabel(i, n), alt: P.waypointLabel(i, n), bubblingMouseEvents: false, autoPan: true });
    m.on('click', function () { openPopup(m.getLatLng(), waypointPopup(i)); });
    m.on('dragstart', function () { map.closePopup(); });
    m.on('drag', function () { previewDrag(i, m.getLatLng()); });
    m.on('dragend', function () { var ll = m.getLatLng(); commit(P.moveWaypoint(plan, i, { lat: ll.lat, lon: wrapLon(ll.lng) })); });
    m.addTo(layer);
    markers.push(m);
  });
}

// Während des Ziehens zeigen die angrenzenden Abschnitte eine gerade Vorschau; gerechnet wird erst beim Loslassen.
function previewDrag(i, ll) {
  var cur = { lat: ll.lat, lon: ll.lng };
  [[i - 1, plan.waypoints[i - 1], cur], [i, cur, plan.waypoints[i + 1]]].forEach(function (p) {
    var line = lines[p[0]];
    if (!line || !p[1] || !p[2]) return;
    var pts = [[p[1].lat, p[1].lon], [p[2].lat, p[2].lon]];
    line.casing.setLatLngs(pts);
    line.line.setLatLngs(pts);
    var e = line.line.getElement();
    if (e) e.classList.add('is-pending');
  });
}

function legLatLngs(i, entry) {
  var pts = entry.state === 'ready' && entry.points ? entry.points : P.straightPoints(plan.waypoints[i], plan.waypoints[i + 1], 1000, 64);
  return pts.map(function (p) { return [p.lat, p.lon]; });
}

function drawLegs() {
  lines.forEach(function (l) { layer.removeLayer(l.casing); layer.removeLayer(l.line); });
  lines = [];
  plan.legs.forEach(function (leg, i) {
    var entry = legEntry(i), ll = legLatLngs(i, entry);
    var cls = 'mr-plan-leg mr-plan-interactive mr-plan-leg--' + leg.mode + (entry.state === 'pending' ? ' is-pending' : entry.state === 'failed' ? ' is-failed' : '');
    var casing = L.polyline(ll, { className: 'mr-plan-casing', interactive: false, lineCap: 'round', lineJoin: 'round' }).addTo(layer);
    var line = L.polyline(ll, { className: cls, interactive: true, bubblingMouseEvents: false, lineCap: 'round', lineJoin: 'round' }).addTo(layer);
    line.on('click', function (ev) { openPopup(ev.latlng, legPopup(i, ev.latlng)); });
    lines.push({ casing: casing, line: line });
  });
  // Marker über den Linien halten (Leaflet zeichnet Marker in einer eigenen Ebene, die Reihenfolge der Linien untereinander bleibt)
}

function redraw() {
  drawLegs();
  drawMarkers();
}

// ---------- Oberfläche ----------

function buildPanel() {
  box.replaceChildren();
  box.classList.add('mr-planner');
  box.append(el('h3', 'mr-label', 'Route planen'));
  ui.hint = el('p', 'mr-m-0 mr-text-sm');
  ui.hint.dataset.role = 'hint';
  box.append(ui.hint);

  var modeRow = el('div', 'mr-cluster');
  var seg = el('div', 'mr-segment');
  seg.setAttribute('role', 'radiogroup');
  seg.setAttribute('aria-label', 'Modus für neue Abschnitte');
  var radioName = 'plan-mode-' + Math.random().toString(36).slice(2, 7);
  ui.radios = {};
  P.MODES.forEach(function (m) {
    var lab = el('label', 'mr-segment__opt'), inp = el('input');
    inp.type = 'radio'; inp.name = radioName; inp.value = m; inp.checked = m === newMode;
    inp.addEventListener('change', function () { if (inp.checked) { newMode = m; render(); } });
    lab.append(inp, el('span', null, P.MODE_LABELS[m]));
    seg.append(lab);
    ui.radios[m] = inp;
  });
  ui.applyAll = button('Auf alle Abschnitte anwenden', 'apply-all', function () { commit(P.setAllModes(plan, newMode)); });
  modeRow.append(seg, ui.applyAll);
  box.append(modeRow);

  var actions = el('div', 'mr-cluster');
  actions.dataset.role = 'actions';
  ui.undo = button('Rückgängig', 'undo', undo);
  ui.redo = button('Wiederholen', 'redo', redo);
  ui.pop = button('Letzten Punkt entfernen', 'pop', function () { if (plan.waypoints.length) commit(P.removeWaypoint(plan, plan.waypoints.length - 1)); });
  ui.reverse = button('Umkehren', 'reverse', function () { commit(P.reversePlan(plan)); });
  actions.append(ui.undo, ui.redo, ui.pop, ui.reverse);
  box.append(actions);

  var nameLab = el('label', 'mr-planner__name');
  ui.name = el('input');
  ui.name.type = 'text'; ui.name.maxLength = 80; ui.name.placeholder = P.DEFAULT_NAME; ui.name.dataset.role = 'name';
  ui.name.addEventListener('input', function () { name = ui.name.value.replace(/\s+/g, ' ').trim(); emitSoon(); });
  nameLab.append(el('span', 'mr-text-muted mr-text-sm', 'Name der Route'), ui.name);
  box.append(nameLab);

  ui.status = el('p', 'mr-m-0 mr-text-sm mr-tabular');
  ui.status.dataset.role = 'status';
  ui.status.setAttribute('role', 'status');
  ui.issues = el('div', 'mr-stack mr-gap-xs');
  ui.issues.dataset.role = 'issues';
  ui.notes = el('div', 'mr-stack mr-gap-xs');
  ui.notes.dataset.role = 'notes';
  box.append(ui.status, ui.issues, ui.notes);

  var done = el('div', 'mr-cluster');
  ui.finish = button('Planung abschließen', 'finish', finish, 'primary');
  ui.cancel = button('Verwerfen', 'cancel', cancel);
  done.append(ui.finish, ui.cancel);
  box.append(done);

  var privacy = el('p', 'mr-text-muted mr-text-sm mr-m-0', P.PRIVACY_TEXT);
  privacy.dataset.role = 'privacy';
  box.append(privacy);
}

function render() {
  if (!box) return;
  var results = legResults(), s = P.legSummary(plan, results);
  ui.hint.textContent = P.hintText(plan);
  P.MODES.forEach(function (m) { ui.radios[m].checked = m === newMode; });
  ui.applyAll.hidden = !plan.legs.length || plan.legs.every(function (l) { return l.mode === newMode; });
  ui.undo.disabled = !history.past.length;
  ui.redo.disabled = !history.future.length;
  ui.pop.disabled = !plan.waypoints.length;
  ui.reverse.disabled = plan.waypoints.length < 2;
  ui.finish.disabled = plan.waypoints.length < 2 || s.pending > 0;
  ui.finish.title = s.pending > 0 ? 'Bitte warten, bis Routing und Höhen berechnet sind.' : '';
  ui.status.textContent = P.statusLine(plan, results, lastStats);
  ui.issues.replaceChildren();
  results.forEach(function (r, i) {
    if (r.state !== 'failed') return;
    var row = el('div', 'mr-planner__issue mr-stack mr-gap-xs');
    row.append(el('p', 'mr-m-0 mr-text-sm', P.legLabel(i, plan.legs.length) + ': ' + (r.error ? r.error.text : 'Routing nicht möglich') + '. ' + P.PROVISIONAL_TEXT.charAt(0).toUpperCase() + P.PROVISIONAL_TEXT.slice(1) + '.'));
    var acts = el('div', 'mr-cluster mr-gap-xs');
    acts.append(button('Luftlinie verwenden', 'use-straight', function () { commit(P.setLegMode(plan, i, 'straight')); }));
    if (r.error && r.error.code !== 'toolong') acts.append(button('Erneut versuchen', 'retry', function () { retryLeg(i); }));
    row.append(acts);
    ui.issues.append(row);
  });
  ui.notes.replaceChildren();
  P.sourceNotes(plan, results).forEach(function (t) { ui.notes.append(el('p', 'mr-text-muted mr-text-sm mr-m-0', t)); });
}

// ---------- Ablauf ----------

function emitSoon() {
  clearTimeout(emitTimer);
  emitTimer = setTimeout(emitNow, EMIT_DELAY_MS);
}

function emitNow() {
  clearTimeout(emitTimer);
  emitTimer = null;
  if (!planning) return;
  var results = legResults(), title = name || P.DEFAULT_NAME;
  lastRoute = P.assembleRoute(plan, results, { name: title });
  lastStats = lastRoute ? routeStats(lastRoute) : null;
  render();
  if (hooks.onChange) hooks.onChange(currentState(results, title));
}

function currentState(results, title) {
  return {
    route: lastRoute, plan: P.clonePlan(plan), name: title,
    gpxText: lastRoute ? writeGpx({ name: title, points: lastRoute.points, plan: plan, time: new Date().toISOString() }) : '',
    status: lastRoute ? P.plannedStatus(plan, results, lastRoute) : null,
    notes: P.sourceNotes(plan, results)
  };
}

function afterChange() {
  redraw();
  emitSoon();
  render();
}

function commit(next) {
  if (!P.isValidPlan(next)) return;
  history = P.pushHistory(history, plan);
  plan = next;
  map.closePopup();
  afterChange();
}

function undo() {
  var r = P.undoHistory(history, plan);
  if (!r) return;
  history = r.history; plan = r.plan;
  map.closePopup();
  afterChange();
}

function redo() {
  var r = P.redoHistory(history, plan);
  if (!r) return;
  history = r.history; plan = r.plan;
  map.closePopup();
  afterChange();
}

function ownTarget(t) {
  var e = t;
  while (e && e.nodeType === 1) {
    if (e.classList && (e.classList.contains('mr-plan-interactive') || e.classList.contains('leaflet-popup') || e.classList.contains('leaflet-control'))) return true;
    e = e.parentNode;
  }
  return false;
}

function onMapClick(ev) {
  if (!planning) return;
  var oe = ev.originalEvent;
  if (oe && ownTarget(oe.target)) return;
  if (plan.waypoints.length >= P.MAX_WAYPOINTS) { ui.status.textContent = 'Höchstens ' + P.MAX_WAYPOINTS + ' Punkte je Route.'; return; }
  commit(P.addWaypoint(plan, { lat: ev.latlng.lat, lon: wrapLon(ev.latlng.lng) }, newMode));
}

function onKey(ev) {
  if (!planning) return;
  var t = ev.target, tag = t && t.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
  var mod = ev.ctrlKey || ev.metaKey, k = ev.key.toLowerCase();
  if (mod && k === 'z' && !ev.shiftKey) { ev.preventDefault(); undo(); }
  else if (mod && (k === 'y' || (k === 'z' && ev.shiftKey))) { ev.preventDefault(); redo(); }
}

function teardown() {
  planning = false;
  clearTimeout(emitTimer);
  emitTimer = null;
  document.body.classList.remove('mr-planning');
  map.closePopup();
  layer.clearLayers();
  markers = []; lines = [];
  if (map.hasLayer(layer)) map.removeLayer(layer);
  box.hidden = true;
}

function finish() {
  if (!planning || !lastRoute) return;
  var results = legResults(), title = name || P.DEFAULT_NAME;
  var state = currentState(results, title);
  teardown();
  if (hooks.onFinish) hooks.onFinish(state);
}

function cancel() {
  if (!planning) return;
  teardown();
  if (hooks.onCancel) hooks.onCancel();
}

// ---------- Öffentliche Schnittstelle ----------

// container: Block im Routenmenü; hooks: onChange(state), onFinish(state), onCancel(); state = { route, plan, name, gpxText, status, notes }.
// opts.elevationsAlong und opts.routeLeg ersetzen Höhenabruf und Routingdienst (Tests).
export function initPlanner(container, h, opts) {
  box = container;
  hooks = h || {};
  if (opts && typeof opts.elevationsAlong === 'function') deps.elevationsAlong = opts.elevationsAlong;
  if (opts && typeof opts.routeLeg === 'function') deps.routeLeg = opts.routeLeg;
  buildPanel();
  box.hidden = true;
  map.on('click', onMapClick);
  document.addEventListener('keydown', onKey);
}

// Planung beginnen: leer oder mit vorhandenem Plan (Weiter planen). Die Karte bleibt, wo sie ist; mobil gibt das Sheet die Karte frei.
export function startPlanning(existingPlan, existingName) {
  if (!box) return;
  plan = existingPlan && P.isValidPlan(existingPlan) ? P.clonePlan(existingPlan) : P.emptyPlan();
  history = P.createHistory();
  name = existingName && existingName !== P.DEFAULT_NAME ? String(existingName) : '';
  ui.name.value = name;
  if (plan.legs.length) newMode = plan.legs[plan.legs.length - 1].mode;
  lastRoute = null; lastStats = null;
  planning = true;
  document.body.classList.add('mr-planning');
  if (!map.hasLayer(layer)) layer.addTo(map);
  box.hidden = false;
  revealMap();
  redraw();
  emitNow();
}

export function isPlanning() { return planning; }
export function finishPlanning() { finish(); }
export function cancelPlanning() { cancel(); }

// Für Tests: aktueller Plan und Abschnittsergebnisse.
export function debugState() { return { plan: P.clonePlan(plan), results: planning ? legResults() : [], mode: newMode }; }
