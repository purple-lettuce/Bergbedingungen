// Tourenplaner (TP-1): Oberfläche und Karte. Punkte per Klick setzen, ziehen, einfügen und entfernen; je Abschnitt Routing auf Wegen
// (routing_api.js) oder Luftlinie; Höhen der Luftlinien und der Ersatzrouten aus dem Höhenmodell (dem.js); Rückgängig und Wiederholen;
// nach jeder Änderung entsteht eine Route im Routenmodell (planner_logic.js), die route.js wie eine geladene GPX-Datei anzeigt und auswertet
// (Statistik, Profil, Schutzgebiete, Sperrungen, Lawinenlage, Wetter, Steigung, Sonne). Beim Abschluss bleibt die Route geöffnet und lässt
// sich speichern oder als GPX herunterladen (gpx_write.js); „Weiter planen“ nimmt die Wegpunkte wieder auf und übernimmt die Abschnitte der
// gespeicherten Route ohne neuen Abruf.
// Während der Planung trägt <body> die Klasse mr-planning: Punktinfo und Wetterklick bleiben aus, andere Kartenobjekte lassen Klicks durch
// (style.css), damit auch in Schutzgebieten gesetzt werden kann; Doppelklick-Zoom ist aus (ein Doppelklick setzt einen Punkt, nicht zwei).
// Alle Texte sind feste Texte oder Zahlen; Namen gehen nur über textContent/value.
// Leaflet (`L`) wird vorher über vendor/leaflet/leaflet.js global geladen.

import { map } from './map.js';
import { revealMap, setSheetTitle, setSheetState } from './sheet.js';
import { coveredInsets } from './layout.js';
import { elevationsAlong as demElevationsAlong } from './dem.js';
import { routeLeg as apiRouteLeg } from './routing_api.js';
import { routeStats } from './route_stats.js';
import { writeGpx } from './gpx_write.js';
import { formatCoords, wrapLon } from './point_info_logic.js';
import * as P from './planner_logic.js';

var CACHE_MAX = 400;      // Abschnittsergebnisse je Sitzung (Rückgängig und Verschieben zurück greifen darauf zu, kein zweiter Abruf)
var EMIT_DELAY_MS = 200;  // Änderungen bündeln, bevor route.js alles neu auswertet
var JOIN_M = 2;           // Routing endet am nächsten Weg; liegt der gesetzte Punkt weiter weg, wird er als gerades Verbindungsstück ergänzt
var DUPLICATE_PX = 8;     // ein Klick so nah am letzten Punkt setzt keinen zweiten Punkt (Doppelklick, versehentliches Tippen)
var MARKER_CLICK_GRACE_MS = 450;   // so kurz nach dem Zeichnen öffnet ein Klick auf den Punkt kein Popup (zweiter Klick eines Doppelklicks)

var layer = L.layerGroup();
var hooks = {}, box = null, ui = {}, deps = { elevationsAlong: demElevationsAlong, routeLeg: apiRouteLeg };
var planning = false, plan = P.emptyPlan(), history = P.createHistory(), newMode = 'route', name = '', hasPrevious = false;
var cache = new Map();    // legKey → Abschnittsergebnis (lebendes Objekt, wird nach Abschluss der Berechnung ergänzt)
var markers = [], lines = [];
var emitTimer = null, lastRoute = null, lastStats = null, lastSig = '', dblZoom = true;
var popupOpen = false, closingPopup = false;   // ein Klick, der nur ein offenes Popup schließt, setzt keinen Punkt
var bar = null, barUi = {};                    // kompakte Planerleiste auf der Karte (mobil, style.css)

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

function keyOf(p, i) { var e = P.legEndpoints(p, i); return P.legKey(e[0], e[1], p.legs[i].mode); }

function trimCache() {
  if (cache.size <= CACHE_MAX) return;
  var inUse = new Set(plan.legs.map(function (_, i) { return keyOf(plan, i); }));
  var keys = Array.from(cache.keys());
  for (var i = 0; i < keys.length && cache.size > CACHE_MAX; i++) if (!inUse.has(keys[i])) cache.delete(keys[i]);
}

function usesKey(key) { return plan.legs.some(function (_, i) { return keyOf(plan, i) === key; }); }

function legDone(key) {
  if (!planning || !usesKey(key)) return;
  drawLegs();
  render();
  emitSoon();
}

// Höhen aus dem Höhenmodell für einen Abschnitt ohne Höhen (Luftlinie, Ersatzdienst): wenige Stützpunkte, kachelweise Abruf in dem.js.
function sampleElevations(entry) {
  var targets = P.elevationTargets(entry.points, P.STRAIGHT_STEP_M, P.MAX_LEG_SAMPLES);
  entry.elevation = 'pending';
  Promise.resolve().then(function () { return deps.elevationsAlong(targets); }).then(function (res) {
    var eles = res.map(function (r) { return r && r.ele != null ? r.ele : null; });
    var applied = P.applyElevations(entry.points, targets, eles);
    entry.points = applied.points;
    entry.elevation = applied.unknown === 0 ? 'dem' : applied.known === 0 ? 'none' : 'partial';
    entry.demSources = [];
    res.forEach(function (r) { if (r && r.ele != null && r.source && entry.demSources.indexOf(r.source) < 0) entry.demSources.push(r.source); });
  }, function (err) {
    console.error('Fehler beim Abruf der Höhen', err);
    entry.elevation = 'none';
  }).then(function () { legDone(entry.key); });
}

function newEntry(key, mode) {
  return { key: key, state: 'pending', mode: mode, points: null, lengthM: null, provider: null, elevation: 'pending', demSources: [], error: null, offRoadM: 0 };
}

function fail(entry, code, text) {
  entry.state = 'failed';
  entry.elevation = 'none';
  entry.error = { code: code, text: text };
}

function startLeg(key, a, b, mode) {
  var entry = newEntry(key, mode);
  cache.set(key, entry);
  trimCache();
  if (mode === 'straight') {
    entry.points = P.straightPoints(a, b, P.STRAIGHT_STEP_M, P.MAX_LEG_SAMPLES);
    entry.lengthM = P.pointsLength(entry.points);
    entry.state = 'ready';
    sampleElevations(entry);
    return entry;
  }
  if (!P.canRoute(a, b)) { fail(entry, 'toolong', P.TOO_LONG_TEXT); return entry; }
  Promise.resolve().then(function () { return deps.routeLeg({ lat: a.lat, lon: a.lon }, { lat: b.lat, lon: b.lon }); }).then(function (res) {
    if (cache.get(key) !== entry) return;
    if (res && res.ok) {
      var joined = P.joinEnds(res.points, a, b, JOIN_M);
      entry.points = joined.points;
      entry.offRoadM = joined.offRoadM;
      entry.lengthM = P.pointsLength(entry.points);
      entry.provider = res.provider;
      entry.state = 'ready';
      if (res.hasElevation) { entry.elevation = 'service'; legDone(key); }
      else sampleElevations(entry);
    } else {
      fail(entry, 'routing', 'Routing nicht möglich (' + (res && res.text ? res.text : 'keine Antwort') + ')');
      legDone(key);
    }
  }, function (err) {
    if (cache.get(key) !== entry) return;
    console.error('Fehler beim Routing', err);
    fail(entry, 'routing', 'Routing nicht möglich (unerwarteter Fehler)');
    legDone(key);
  });
  return entry;
}

function legEntry(i) {
  var e = P.legEndpoints(plan, i), key = keyOf(plan, i);
  return cache.get(key) || startLeg(key, e[0], e[1], plan.legs[i].mode);
}

function legResults() { return plan.legs.map(function (_, i) { return legEntry(i); }); }

function retryLeg(i) {
  cache.delete(keyOf(plan, i));
  afterChange();
}

// Abschnitte einer gespeicherten Route übernehmen („Weiter planen“): kein neuer Abruf für unveränderte Abschnitte. Nur, wenn sich der Track an den
// Wegpunkten sauber teilen lässt; sonst werden die Abschnitte wie neu gesetzte berechnet.
function seedFromTrack(p, track) {
  var parts = P.splitTrack(p, track, P.SPLIT_TOLERANCE_M);
  if (!parts) return;
  parts.forEach(function (pts, i) {
    if (p.legs[i].provisional) return;   // war beim Speichern nur vorläufig als Luftlinie eingesetzt: neu berechnen
    var key = keyOf(p, i);
    if (cache.has(key) && cache.get(key).state === 'ready') return;   // ein frisches Ergebnis dieser Sitzung hat Vorrang
    var entry = newEntry(key, p.legs[i].mode), withEle = pts.filter(function (q) { return q.ele != null; }).length;
    entry.state = 'ready';
    entry.points = pts;
    entry.lengthM = P.pointsLength(pts);
    entry.provider = p.legs[i].mode === 'route' ? 'saved' : null;
    if (p.legs[i].mode === 'straight' && withEle === pts.length) { entry.elevation = 'dem'; }
    else entry.elevation = withEle === pts.length ? 'saved' : withEle === 0 ? 'none' : 'partial';
    cache.set(key, entry);
  });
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

function lengthText(m) { return m < 1000 ? Math.round(m) + ' m' : (m / 1000).toLocaleString('de-DE', { maximumFractionDigits: 1 }) + ' km'; }

function legPopup(i, latlng) {
  var leg = plan.legs[i], entry = legEntry(i), other = leg.mode === 'route' ? 'straight' : 'route';
  var root = el('div', 'mr-stack mr-gap-sm mr-plan-pop');
  var len = entry.state === 'ready' && entry.lengthM != null ? ' · ' + lengthText(entry.lengthM) : '';
  root.append(el('h3', 'mr-plan-pop__title', P.legLabel(i, plan.legs.length)));
  root.append(el('p', 'mr-text-muted mr-text-sm mr-m-0', P.MODE_LABELS[leg.mode] + len + (entry.state === 'pending' ? ' · wird berechnet' : '')));
  if (entry.state === 'failed' && entry.error) root.append(el('p', 'mr-text-sm mr-m-0', entry.error.text));
  var row = el('div', 'mr-cluster mr-gap-xs');
  row.append(button('Punkt hier einfügen', 'insert', function () { map.closePopup(); commit(P.insertWaypoint(plan, i, { lat: latlng.lat, lon: wrapLon(latlng.lng) })); }));
  row.append(button(other === 'straight' ? 'Als Luftlinie' : 'Mit Routing berechnen', 'mode', function () { map.closePopup(); commit(P.setLegMode(plan, i, other)); }));
  if (entry.state === 'failed' && entry.error && entry.error.code !== 'toolong') row.append(button('Erneut versuchen', 'retry', function () { map.closePopup(); retryLeg(i); }));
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
    var label = P.waypointLabel(i, n);
    var m = L.marker([w.lat, w.lon], { icon: wpIcon(i, n), draggable: true, keyboard: true, title: label, alt: label, bubblingMouseEvents: false, autoPan: true, zIndexOffset: i === 0 || i === n - 1 ? 1000 : 0 });
    var created = Date.now();
    m.on('click', function (ev) {
      // Der zweite Klick eines Doppelklicks (oder ein Doppeltippen) trifft den gerade gesetzten Punkt: kein Popup, sonst schlüge der nächste Kartenklick nur dieses Popup zu
      var oe = ev && ev.originalEvent;
      if ((oe && oe.detail > 1) || Date.now() - created < MARKER_CLICK_GRACE_MS) return;
      openPopup(m.getLatLng(), waypointPopup(i));
    });
    m.on('dragstart', function () { map.closePopup(); });
    m.on('drag', function () { previewDrag(i, m.getLatLng()); });
    m.on('dragend', function () { var ll = m.getLatLng(); commit(P.moveWaypoint(plan, i, { lat: ll.lat, lon: wrapLon(ll.lng) })); });
    m.addTo(layer);
    var icon = m.getElement();
    if (icon) icon.setAttribute('aria-label', label + ', Punkt ' + (i + 1) + ' von ' + n + '. Eingabetaste öffnet Entfernen.');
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
    line.hit.setLatLngs(pts);
    var e = line.line.getElement();
    if (e) e.classList.add('is-pending');
  });
}

function legLatLngs(i, entry) {
  var pts = entry.state === 'ready' && entry.points ? entry.points : P.straightPoints(plan.waypoints[i], plan.waypoints[i + 1], 1000, 64);
  return pts.map(function (p) { return [p.lat, p.lon]; });
}

function drawLegs() {
  lines.forEach(function (l) { layer.removeLayer(l.casing); layer.removeLayer(l.line); layer.removeLayer(l.hit); });
  lines = [];
  plan.legs.forEach(function (leg, i) {
    var entry = legEntry(i), ll = legLatLngs(i, entry);
    var cls = 'mr-plan-leg mr-plan-interactive mr-plan-leg--' + leg.mode + (entry.state === 'pending' ? ' is-pending' : entry.state === 'failed' ? ' is-failed' : '');
    var casing = L.polyline(ll, { className: 'mr-plan-casing', interactive: false, lineCap: 'round', lineJoin: 'round' }).addTo(layer);
    var line = L.polyline(ll, { className: cls, interactive: false, lineCap: 'round', lineJoin: 'round' }).addTo(layer);
    // unsichtbare, breite Trefferfläche darüber: ein Abschnitt lässt sich auch mit dem Finger treffen (die Linie selbst ist nur 5 px breit)
    var hit = L.polyline(ll, { className: 'mr-plan-hit mr-plan-interactive', interactive: true, bubblingMouseEvents: false, lineCap: 'round', lineJoin: 'round' }).addTo(layer);
    hit.on('click', function (ev) { openPopup(ev.latlng, legPopup(i, ev.latlng)); });
    lines.push({ casing: casing, line: line, hit: hit });
  });
}

function redraw() {
  drawLegs();
  drawMarkers();
}

// ---------- Oberfläche ----------

function buildPanel() {
  box.replaceChildren();
  box.classList.add('mr-planner');
  box.setAttribute('aria-label', 'Route planen');
  box.append(el('h3', 'mr-label', 'Route planen'));
  ui.hint = el('p', 'mr-m-0 mr-text-sm');
  ui.hint.dataset.role = 'hint';
  box.append(ui.hint);

  // Zustand, Probleme und Abschluss stehen oben: in der linken Spalte (Desktop) bleiben sie ohne Scrollen sichtbar
  ui.status = el('p', 'mr-m-0 mr-text-sm mr-tabular');
  ui.status.dataset.role = 'status';
  ui.status.setAttribute('role', 'status');
  ui.issues = el('div', 'mr-stack mr-gap-xs');
  ui.issues.dataset.role = 'issues';
  box.append(ui.status, ui.issues);

  var done = el('div', 'mr-cluster');
  ui.finish = button('Planung abschließen', 'finish', finish, 'primary');
  ui.finishNote = el('span', 'mr-text-muted mr-text-sm');
  ui.finishNote.id = 'route-planner-finish-note';
  ui.finishNote.dataset.role = 'finish-note';
  ui.finish.setAttribute('aria-describedby', ui.finishNote.id);
  ui.cancel = button('Verwerfen', 'cancel', cancel);
  done.append(ui.finish, ui.cancel, ui.finishNote);
  box.append(done);

  var modeRow = el('div', 'mr-cluster mr-divider-top');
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
  ui.center = button('Punkt in Kartenmitte setzen', 'center', addAtCenter);
  ui.undo = button('Rückgängig', 'undo', undo);
  ui.redo = button('Wiederholen', 'redo', redo);
  ui.pop = button('Letzten Punkt entfernen', 'pop', function () { if (plan.waypoints.length) commit(P.removeWaypoint(plan, plan.waypoints.length - 1)); });
  ui.reverse = button('Umkehren', 'reverse', function () { commit(P.reversePlan(plan)); });
  ui.undo.setAttribute('aria-keyshortcuts', 'Control+Z');
  ui.redo.setAttribute('aria-keyshortcuts', 'Control+Y');
  actions.append(ui.center, ui.undo, ui.redo, ui.pop, ui.reverse);
  box.append(actions);

  var nameLab = el('label', 'mr-planner__name');
  ui.name = el('input');
  ui.name.type = 'text'; ui.name.maxLength = 80; ui.name.placeholder = P.DEFAULT_NAME; ui.name.dataset.role = 'name';
  ui.name.addEventListener('input', function () { name = ui.name.value.replace(/\s+/g, ' ').trim(); emitSoon(); });
  nameLab.append(el('span', 'mr-text-muted mr-text-sm', 'Name der Route'), ui.name);
  box.append(nameLab);

  ui.notes = el('div', 'mr-stack mr-gap-xs');
  ui.notes.dataset.role = 'notes';
  box.append(ui.notes);

  var privacy = el('p', 'mr-text-muted mr-text-sm mr-m-0', P.PRIVACY_TEXT);
  privacy.dataset.role = 'privacy';
  var fix = el('p', 'mr-text-muted mr-text-sm mr-m-0');
  var a = el('a', null, P.FIX_THE_MAP_TEXT);
  a.href = P.FIX_THE_MAP_URL; a.target = '_blank'; a.rel = 'noopener';
  fix.append(a);
  box.append(privacy, fix);
}

function render() {
  if (!box || !planning) return;
  var results = legResults(), blocked = P.finishBlockedText(plan, results);
  ui.hint.textContent = P.hintText(plan);
  P.MODES.forEach(function (m) { ui.radios[m].checked = m === newMode; });
  ui.applyAll.hidden = !plan.legs.length || plan.legs.every(function (l) { return l.mode === newMode; });
  ui.undo.disabled = !history.past.length;
  ui.redo.disabled = !history.future.length;
  ui.pop.disabled = !plan.waypoints.length;
  ui.reverse.disabled = plan.waypoints.length < 2;
  ui.center.disabled = plan.waypoints.length >= P.MAX_WAYPOINTS;
  ui.finish.disabled = !!blocked;
  ui.finishNote.textContent = blocked;
  ui.cancel.textContent = hasPrevious ? 'Abbrechen' : 'Verwerfen';
  ui.cancel.title = hasPrevious ? 'Planung beenden, die vorherige Route bleibt unverändert.' : 'Planung beenden und verwerfen.';
  ui.status.textContent = plan.waypoints.length >= P.MAX_WAYPOINTS ? P.statusLine(plan, results, lastStats) + ' · Höchstzahl von ' + P.MAX_WAYPOINTS + ' Punkten erreicht' : P.statusLine(plan, results, lastStats);
  ui.issues.replaceChildren();
  results.forEach(function (r, i) {
    if (r.state === 'ready' && (r.elevation === 'none' || r.elevation === 'partial')) {
      var erow = el('div', 'mr-planner__issue mr-stack mr-gap-xs');
      erow.append(el('p', 'mr-m-0 mr-text-sm', P.legLabel(i, plan.legs.length) + ': ' + (r.elevation === 'none' ? 'keine Höhen verfügbar' : 'Höhen nur teilweise verfügbar') + ' (Höhenmodell). Die Statistik zählt nur bekannte Höhen.'));
      var eacts = el('div', 'mr-cluster mr-gap-xs');
      eacts.append(button('Höhen erneut abrufen', 'retry-ele', function () { retryLeg(i); }));
      erow.append(eacts);
      ui.issues.append(erow);
      return;
    }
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
  var short = P.shortStatus(plan, results, lastRoute);
  setSheetTitle(short);
  if (bar) {
    barUi.status.textContent = short.replace(/^Route planen · /, '');
    barUi.undo.disabled = !history.past.length;
    barUi.finish.disabled = !!blocked;
  }
}

// ---------- Ablauf ----------

function emitSoon() {
  clearTimeout(emitTimer);
  emitTimer = setTimeout(emitNow, EMIT_DELAY_MS);
}

// Route neu zusammensetzen, aber nur, wenn sich Geometrie oder Höhen geändert haben. Bleibt alles gleich (z. B. nur der Name), bleibt dasselbe
// Routenobjekt; route.js wertet dann nicht neu aus und berechnete Blöcke (Steigung, Sonne, Wetter) bleiben stehen.
function buildRoute(results, title) {
  var sig = plan.waypoints.length + '|' + results.map(function (r) { return r.key + ':' + r.state + ':' + r.elevation + ':' + (r.points ? r.points.length : 0); }).join(';');
  if (sig !== lastSig || !lastRoute) {
    lastSig = sig;
    lastRoute = P.assembleRoute(plan, results, { name: title });
    lastStats = lastRoute ? routeStats(lastRoute) : null;
  } else lastRoute.name = title;
}

function emitNow() {
  clearTimeout(emitTimer);
  emitTimer = null;
  if (!planning) return;
  var results = legResults(), title = name || P.DEFAULT_NAME;
  buildRoute(results, title);
  render();
  if (hooks.onChange) hooks.onChange(currentState(results, title));
}

function currentState(results, title) {
  // Abschnitte, deren Routing scheiterte, stehen nur vorläufig als Luftlinie im Track; die Datei vermerkt das (mr:plan provisional="true").
  var gpxPlan = P.clonePlan(plan);
  gpxPlan.legs.forEach(function (leg, i) { if (results[i] && results[i].state === 'failed') leg.provisional = true; });
  return {
    route: lastRoute, plan: P.clonePlan(plan), name: title,
    gpxText: lastRoute ? writeGpx({ name: title, points: lastRoute.points, plan: gpxPlan, time: new Date().toISOString() }) : '',
    status: lastRoute ? P.plannedStatus(plan, results, lastRoute) : null,
    notes: P.sourceNotes(plan, results)
  };
}

function afterChange() {
  redraw();
  render();
  emitSoon();
}

function commit(next) {
  if (!P.isValidPlan(next)) return;
  if (JSON.stringify(next) === JSON.stringify(plan)) return;   // nichts geändert (z. B. Punkt an dieselbe Stelle gezogen): kein Eintrag im Verlauf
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

function addPoint(latlng) {
  if (plan.waypoints.length >= P.MAX_WAYPOINTS) { render(); return; }
  commit(P.addWaypoint(plan, { lat: latlng.lat, lon: wrapLon(latlng.lng) }, newMode));
}

function onMapClick(ev) {
  if (!planning) return;
  if (closingPopup) { closingPopup = false; return; }
  var oe = ev.originalEvent;
  if (oe && ownTarget(oe.target)) return;
  var last = plan.waypoints[plan.waypoints.length - 1];
  if (last && ev.containerPoint && map.latLngToContainerPoint([last.lat, last.lon]).distanceTo(ev.containerPoint) < DUPLICATE_PX) return;
  addPoint(ev.latlng);
}

// Punkt in der Mitte des sichtbaren Kartenbereichs (ohne die überdeckenden Karten) setzen: für Tastatur und Screenreader (Karte mit Pfeiltasten verschieben).
function addAtCenter() {
  var size = map.getSize(), ins = coveredInsets(map);
  var x = (ins.left + size.x - ins.right) / 2, y = (ins.top + size.y - ins.bottom) / 2;
  if (!(x > 0 && y > 0 && x < size.x && y < size.y)) { x = size.x / 2; y = size.y / 2; }
  addPoint(map.containerPointToLatLng([x, y]));
}

function onKey(ev) {
  if (!planning) return;
  var t = ev.target, tag = t && t.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
  var mod = ev.ctrlKey || ev.metaKey, k = (ev.key || '').toLowerCase();
  if (mod && k === 'z' && !ev.shiftKey) { ev.preventDefault(); undo(); }
  else if (mod && (k === 'y' || (k === 'z' && ev.shiftKey))) { ev.preventDefault(); redo(); }
}

function onBeforeUnload(ev) {
  if (!planning || !plan.waypoints.length) return;
  ev.preventDefault();
  ev.returnValue = '';   // ältere Browser brauchen einen Rückgabewert, der Text selbst wird nicht angezeigt
}

function teardown() {
  planning = false;
  clearTimeout(emitTimer);
  emitTimer = null;
  document.body.classList.remove('mr-planning');
  if (dblZoom) map.doubleClickZoom.enable();
  map.closePopup();
  layer.clearLayers();
  markers = []; lines = [];
  if (map.hasLayer(layer)) map.removeLayer(layer);
  if (bar) bar.hidden = true;
  box.hidden = true;
  setSheetTitle(null);
}

// Abschluss: nur, wenn Routing und Höhen fertig sind (sonst fehlten Höhen in der fertigen Route). Ausstehende Änderungen (z. B. der Name) werden vorher übernommen.
function finish() {
  if (!planning) return;
  var results = legResults();
  if (P.finishBlockedText(plan, results)) return;
  var title = name || P.DEFAULT_NAME;
  clearTimeout(emitTimer);
  emitTimer = null;
  buildRoute(results, title);
  if (!lastRoute) return;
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

// Kompakte Leiste auf der Karte (nur mobil sichtbar, style.css): Zustand, Rückgängig, Abschließen und „Mehr“ (öffnet das Sheet mit dem Planer).
// Mobil liegt der Planer im Bottom Sheet, das während der Planung eingeklappt ist, damit die Karte frei bleibt.
function buildBar() {
  var ctl = L.control({ position: 'bottomleft' });
  ctl.onAdd = function () {
    var root = el('div', 'mr-planbar mr-plan-interactive');
    root.setAttribute('role', 'group');
    root.setAttribute('aria-label', 'Route planen');
    barUi.status = el('span', 'mr-planbar__status mr-text-sm mr-tabular');
    barUi.status.setAttribute('aria-live', 'polite');
    barUi.undo = button('Rückgängig', 'bar-undo', undo);
    barUi.more = button('Mehr', 'bar-more', function () { setSheetState('half'); });
    barUi.more.setAttribute('aria-label', 'Planer öffnen: Modus, Name, Hinweise');
    barUi.finish = button('Fertig', 'bar-finish', finish, 'primary');
    barUi.finish.setAttribute('aria-label', 'Planung abschließen');
    var row = el('div', 'mr-planbar__actions');
    row.append(barUi.undo, barUi.more, barUi.finish);
    root.append(barUi.status, row);
    L.DomEvent.disableClickPropagation(root);
    L.DomEvent.disableScrollPropagation(root);
    return root;
  };
  ctl.addTo(map);
  bar = ctl.getContainer();
  bar.hidden = true;
}

// container: Block im Routenmenü; hooks: onChange(state), onFinish(state), onCancel(); state = { route, plan, name, gpxText, status, notes }.
// opts.elevationsAlong und opts.routeLeg ersetzen Höhenabruf und Routingdienst (Tests).
export function initPlanner(container, h, opts) {
  box = container;
  hooks = h || {};
  if (opts && typeof opts.elevationsAlong === 'function') deps.elevationsAlong = opts.elevationsAlong;
  if (opts && typeof opts.routeLeg === 'function') deps.routeLeg = opts.routeLeg;
  buildPanel();
  buildBar();
  box.hidden = true;
  map.on('popupopen', function () { popupOpen = true; });
  map.on('popupclose', function () { popupOpen = false; });
  // Leaflet schließt ein offenes Popup bei „preclick“; dieser Klick soll keinen Punkt setzen. Jeder Klick setzt den Merker neu.
  map.on('preclick', function () { closingPopup = planning && popupOpen; });
  map.on('click', onMapClick);
  document.addEventListener('keydown', onKey);
  window.addEventListener('beforeunload', onBeforeUnload);
}

// Planung beginnen: leer oder mit vorhandenem Plan (Weiter planen). opts: { track: Punkte der gespeicherten Route (Abschnitte werden übernommen),
// hasPrevious: es gibt eine Route, zu der „Abbrechen“ zurückkehrt }. Die Karte bleibt, wo sie ist; mobil gibt das Sheet die Karte frei.
export function startPlanning(existingPlan, existingName, opts) {
  if (!box || planning) return;
  var o = opts || {};
  plan = existingPlan && P.isValidPlan(existingPlan) ? P.clonePlan(existingPlan) : P.emptyPlan();
  if (plan.legs.length && o.track) seedFromTrack(existingPlan, o.track);   // mit den Vermerken (provisional) der gespeicherten Planung
  history = P.createHistory();
  hasPrevious = !!o.hasPrevious;
  name = existingName && existingName !== P.DEFAULT_NAME ? String(existingName) : '';
  ui.name.value = name;
  if (plan.legs.length) newMode = plan.legs[plan.legs.length - 1].mode;
  lastRoute = null; lastStats = null; lastSig = '';
  planning = true;
  closingPopup = false;
  document.body.classList.add('mr-planning');
  dblZoom = map.doubleClickZoom.enabled();
  map.doubleClickZoom.disable();
  if (!map.hasLayer(layer)) layer.addTo(map);
  box.hidden = false;
  if (bar) bar.hidden = false;
  revealMap();
  redraw();
  emitNow();
  // Fokus in den Planer: der Knopf „Route planen“ ist jetzt verborgen und darf den Fokus nicht verlieren. Erst nach dem Aufklappen der Routendetails
  // (route_bar.js reagiert per MutationObserver), sonst ist das Ziel noch verborgen und nicht fokussierbar.
  var head = box.querySelector('h3');
  if (head) { head.tabIndex = -1; setTimeout(function () { if (planning) head.focus({ preventScroll: true }); }, 0); }
}

export function isPlanning() { return planning; }
export function finishPlanning() { finish(); }
export function cancelPlanning() { cancel(); }

// Für Tests: aktueller Plan und Abschnittsergebnisse.
export function debugState() { return { plan: P.clonePlan(plan), results: planning ? legResults() : [], mode: newMode, route: lastRoute }; }
