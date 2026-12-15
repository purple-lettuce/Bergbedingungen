// Eigene Route (RI3): GPX-Datei wählen, lesen, als Ebene "Meine Route" auf der Karte zeigen und wieder entfernen.
// Die Datei wird nur im Browser gelesen (File-API) und nicht übertragen (E1). Es ist genau eine Route zugleich geöffnet (E2); ohne Speichern verwirft Neuladen der Seite sie.
// Auf Wunsch wird die Route lokal im Browser gespeichert (RI6: route_store.js, Liste in route_saved.js, Regeln in route_store_logic.js).
// Parser, Modell, Statistik und Texte liegen in gpx.js, route_model.js, route_stats.js und route_logic.js; hier stehen nur Oberfläche und Karte.
// Tourenplaner (TP-1): „Route planen“ startet planner.js; jede Änderung der Planung kommt als Route im selben Modell hier an und wird wie eine
// geladene Datei ausgewertet. Die fertige Route lässt sich speichern (GPX-Text aus gpx_write.js, mit der Planung als Erweiterung) oder direkt
// als GPX herunterladen; „Weiter planen“ nimmt die Wegpunkte wieder auf, auch aus einer gespeicherten Route.
// Texte aus der Datei (Name, Warnungen) gelangen nur über textContent oder esc() in die Seite.

import { map, routeLayer, esc, warn, unwarn } from './map.js';
import { panel } from './layers.js';
import { fitPadded, coveredInsets, isFloating } from './layout.js';
import { revealMap, getSheetState, setSheetState } from './sheet.js';
import { setSourceStatus } from './status_bar.js';
import { parseGpx } from './gpx.js';
import { createRoute, displayLines } from './route_model.js';
import { checkFile, routeTitle, routeStatus, STATUS_LOADING } from './route_logic.js';
import { routeStats, statsRows, HYSTERESIS_M, NO_ELEVATION_TEXT } from './route_stats.js';
import { createProfile } from './elevation_profile.js';
import { store, newId } from './route_store.js';
import { canSave, makeMeta, storeErrorText, exportFileName } from './route_store_logic.js';
import { createSaved } from './route_saved.js';
import { initRouteContext, setRouteContext } from './route_context.js';
import { initRouteAvalanche, setRouteAvalanche } from './route_avalanche_view.js';
import { initRouteWeather, setRouteWeather, setWeatherTourTime } from './route_weather_view.js';
import { initRouteSlope, setRouteSlope } from './route_slope_view.js';
import { initRouteSun, setRouteSun, setSunTourTime } from './route_sun_view.js';
import { tourState, setTourRoute } from './tour_state.js';
import { initTourInput, setTourInputRoute } from './tour_input_view.js';
import { onGrid } from './route_grid.js';
import { sunStatus } from './route_sun_view_logic.js';
import { sectionPath } from './route_context_logic.js';
import { initRouteSummary, setSummaryRoute } from './route_summary.js';
import { readPlan } from './gpx_write.js';
import { initPlanner, startPlanning, isPlanning, cancelPlanning } from './planner.js';
import { elevationMethodText, NO_ELEVATION_TEXT as PLAN_NO_ELEVATION_TEXT } from './planner_logic.js';

var DISPLAY_TOLERANCE_M = 3;   // Vereinfachung der Linie für die Darstellung; die Route selbst bleibt unverändert
var MAX_ZOOM = 15;
var REFIT_DELAY_MS = 400;   // so lange braucht das Routenmenü, bis es als Vollbreiten-Panel steht (Blöcke melden ihre Ergebnisse)

var route = null, stats = null, title = '', loading = false, registered = false;
var gpxText = '', savedId = null;   // Originaltext der geöffneten Route; Kennung im Speicher (null = nicht gespeichert)
var plan = null, planNotes = [], planStatus = null;   // Planung der geöffneten Route (TP-1), null bei einer geladenen Datei ohne Planung
var btnLoad, btnClear, btnSave, btnPlan, btnDownload, fileInput, info, profile, saved, posMarker = null, sunMark = null;

// Ebene und Legende werden erst beim ersten Laden im Bedienfeld angemeldet: ohne Route bleibt die Oberfläche unverändert.
function register() {
  if (registered) return;
  registered = true;
  panel.addOverlay('Meine Route', routeLayer);
  panel.addLegend('Legende Meine Route', routeLayer).setContent(
    '<ul class="pa-list"><li><span class="mr-route-sw" aria-hidden="true"></span><span class="pa-label">Meine Route</span></li>' +
    '<li><span class="mr-route-pin mr-route-pin--start" aria-hidden="true"></span><span class="pa-label">Start</span></li>' +
    '<li><span class="mr-route-pin mr-route-pin--end" aria-hidden="true"></span><span class="pa-label">Ziel</span></li></ul>');
}

function popupHtml() {
  var note = plan ? 'In Mountain Radar geplant. Nur die gesetzten Punkte gingen für das Routing an den Routingdienst, die Route selbst bleibt im Browser.'
    : 'Die Datei wurde nur in diesem Browser gelesen und nicht übertragen.';
  return '<div class="pa-pop mr-stack mr-gap-sm"><div class="pa-pop-head"><div class="mr-stack mr-gap-xs"><h3>' + esc(title) + '</h3>' +
    '<div class="mr-cluster mr-gap-xs"><span class="mr-badge">' + (plan ? 'Geplante Route' : 'Eigene Route') + '</span></div></div></div>' +
    '<p class="mr-text-muted mr-text-sm mr-m-0">' + note + '</p></div>';
}

// Marker für die Position, die im Höhenprofil gezeigt wird (null = ausblenden). Er liegt in der Routenebene und verschwindet mit ihr.
function showPosition(p) {
  if (!p) { if (posMarker) routeLayer.removeLayer(posMarker); return; }
  if (!posMarker) posMarker = L.circleMarker([p.lat, p.lon], { radius: 8, weight: 3, fillOpacity: 1, interactive: false, className: 'mr-route-pos' });
  posMarker.setLatLng([p.lat, p.lon]);
  if (!routeLayer.hasLayer(posMarker)) posMarker.addTo(routeLayer);
  // Marker nicht unter Seitenleiste oder Sheet liegen lassen (mobil verdeckt das Sheet mit dem Profil einen Teil der Karte)
  var ins = coveredInsets(map);
  map.panInside([p.lat, p.lon], { paddingTopLeft: [24 + ins.left, 24 + ins.top], paddingBottomRight: [24 + ins.right, 24 + ins.bottom], animate: false });
}

// Abschnitt aus "Sonne und Schatten" auf der Karte markieren und zeigen (null = Markierung entfernen). Sie liegt in der Routenebene und verschwindet mit ihr.
function showSection(sec) {
  if (sunMark) { routeLayer.removeLayer(sunMark); sunMark = null; }
  if (!sec || !route) return;
  var path = sectionPath(route, sec.fromKm, sec.toKm);
  if (path.length < 2) return;
  sunMark = L.polyline(path, { className: 'mr-route-sunmark', interactive: false, lineCap: 'round' }).addTo(routeLayer);
  revealMap();   // mobil gibt das Bottom Sheet die Karte frei, bevor die Ränder berechnet werden
  fitPadded(map, L.latLngBounds(path), MAX_ZOOM);
}

// Zeichnet die Route; während der Planung zeichnet planner.js die Abschnitte und Wegpunkte selbst (withLine = false), die Ebene wird nur geleert.
function draw(withLine) {
  routeLayer.clearLayers();
  posMarker = null;
  sunMark = null;
  if (withLine === false) return;
  var lines = displayLines(route, DISPLAY_TOLERANCE_M);
  var opts = { interactive: true, lineCap: 'round', lineJoin: 'round' };
  lines.forEach(function (line) {
    if (line.length < 2) return;
    L.polyline(line, Object.assign({ className: 'mr-route-casing' }, opts)).addTo(routeLayer);
    L.polyline(line, Object.assign({ className: 'mr-route-line' }, opts)).bindPopup(popupHtml, { className: 'mr-popup' }).addTo(routeLayer);
  });
  var first = route.points[0], last = route.points[route.points.length - 1];
  [[first, 'start', 'Start'], [last, 'end', 'Ziel']].forEach(function (m) {
    L.circleMarker([m[0].lat, m[0].lon], { radius: 7, weight: 3, fillOpacity: 1, className: 'mr-route-pin mr-route-pin--' + m[1] })
      .bindTooltip(m[2]).bindPopup(popupHtml, { className: 'mr-popup' }).addTo(routeLayer);
  });
}

function renderInfo(warnings) {
  info.replaceChildren();
  if (!route) { info.hidden = true; return; }
  var name = document.createElement('p');
  name.className = 'mr-m-0';
  name.textContent = title;
  name.style.fontWeight = '600';
  name.style.overflowWrap = 'anywhere';
  var meta = document.createElement('p');
  meta.className = 'mr-text-muted mr-text-sm mr-m-0';
  meta.textContent = route.points.length.toLocaleString('de-DE') + ' Punkte · ' + (plan ? 'in Mountain Radar geplant, ' + plan.waypoints.length.toLocaleString('de-DE') + ' Wegpunkte' : 'Datei nur lokal gelesen');
  info.append(name, meta);
  var view = statsRows(stats);
  var kv = document.createElement('dl');
  kv.className = 'mr-kv';
  view.rows.forEach(function (r) {
    var dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = r.label;
    dd.textContent = plan && r.value === NO_ELEVATION_TEXT ? PLAN_NO_ELEVATION_TEXT : r.value;   // eine geplante Route hat keine Datei
    kv.append(dt, dd);
  });
  info.append(kv);
  var note = plan && stats.hasElevation ? elevationMethodText(HYSTERESIS_M) : view.note;
  [view.caveat, note].concat(plan ? planNotes : []).forEach(function (text) {
    if (!text) return;
    var p = document.createElement('p');
    p.className = 'mr-text-muted mr-text-sm mr-m-0';
    p.textContent = text;
    info.append(p);
  });
  warnings.forEach(function (w) {
    var p = document.createElement('p');
    p.className = 'mr-text-muted mr-text-sm mr-m-0';
    p.textContent = w;
    info.append(p);
  });
  info.hidden = false;
}

// Zustand der Oberfläche passend zur aktuellen Route (oder ohne Route). Während der Planung zeigt das Menü nur den Planer (planner.js).
function showCurrent() {
  var planning = isPlanning();
  btnClear.hidden = !route || planning;
  btnSave.hidden = !route || !!savedId || planning;
  btnDownload.hidden = !route || !plan || planning;
  btnLoad.hidden = planning;
  btnPlan.hidden = planning;
  btnLoad.disabled = false;
  btnLoad.textContent = route ? 'Andere GPX laden' : 'GPX laden';
  btnPlan.textContent = route && plan ? 'Weiter planen' : 'Route planen';
  if (route) {
    var st = planning && planStatus ? planStatus : routeStatus(route);
    if (!planning && plan) st = { state: st.state, text: st.text + ' · geplant' };
    setSourceStatus('route', st.state, st.text);
    renderInfo(route.warnings);
  } else { setSourceStatus('route', 'none', ''); renderInfo([]); }
}

function frame() { return new Promise(function (r) { requestAnimationFrame(function () { setTimeout(r, 0); }); }); }

// Blöcke der Routenansicht auf die aktuelle Route setzen (oder leeren).
function applyBlocks(r) {
  setSummaryRoute(r);   // zuerst: die Blöcke melden ihre Ergebnisse an die Befund-Zusammenfassung (CT-2)
  setTourRoute(r);      // Tourzeit vor den Blöcken, die sie lesen (Sonne, Wetter); das Ereignis 'change' reicht sie weiter
  setTourInputRoute(r);
  setRouteContext(r);   // nach draw(): clearLayers entfernt die Hervorhebung der Abschnitte
  setRouteSlope(r);
  setRouteSun(r);
  setRouteAvalanche(r);
  setRouteWeather(r);
  if (r) profile.show(r, stats); else profile.hide();
}

// Öffnet eine Route aus einer Datei oder aus dem Speicher: readText() liefert den GPX-Text, meta ist der gespeicherte Datensatz (oder null).
// Während einer Planung (TP-1) wird erst gefragt; die Planung endet erst, wenn die neue Datei gültig ist, sonst läuft sie weiter.
async function load(readText, fileName, meta) {
  if (loading) return;
  if (isPlanning() && !window.confirm('Die laufende Planung wird beendet und nicht übernommen. Andere Route öffnen?')) return;
  loading = true;
  var loaded = false, planningBefore = isPlanning();
  unwarn('route');
  btnLoad.disabled = true;
  if (!planningBefore) {
    setSourceStatus('route', STATUS_LOADING.state, STATUS_LOADING.text);
    info.replaceChildren(); info.hidden = false;
    var busy = document.createElement('p');
    busy.className = 'mr-text-muted mr-text-sm mr-m-0';
    busy.textContent = STATUS_LOADING.text;
    info.append(busy);
  }
  try {
    await frame();   // Hinweis erst zeichnen lassen: Parsen großer Dateien blockiert den Hauptthread (Messung RI1)
    var text = await readText();
    var made = createRoute(parseGpx(text));
    if (!made.ok) { warn('route', made.error); return; }   // eine bereits geladene Route (oder die laufende Planung) bleibt bestehen
    if (isPlanning()) { before = null; cancelPlanning(); }   // ohne Rückkehr zur vorherigen Route: die neue ersetzt sie
    route = made.route;
    gpxText = text;
    savedId = meta ? meta.id : null;
    plan = readPlan(text);   // Planung aus einer mit Mountain Radar erzeugten Datei (TP-1), sonst null
    planNotes = [];
    planStatus = null;
    var provisional = plan ? plan.legs.filter(function (l) { return l.provisional; }).length : 0;
    if (provisional) route.warnings.push(provisionalText(provisional));
    stats = routeStats(route);
    title = meta ? meta.name : routeTitle(route, fileName);
    register();
    draw(true);
    applyBlocks(route);
    if (!map.hasLayer(routeLayer)) map.addLayer(routeLayer);
    map.closePopup();
    revealMap();
    fitPadded(map, route.bounds, MAX_ZOOM);
    loaded = true;
  } catch (err) {
    console.error('Fehler beim Lesen der GPX-Datei', err);
    warn('route', 'Die Datei konnte nicht gelesen werden.');
  } finally {
    loading = false;
    showCurrent();
    saved.setCurrent(savedId);
    if (loaded) refitAfterLayout(route);
  }
}

// Das Routenmenü wird nach dem Laden breiter und höher (Vollbreiten-Panel ab 1200 px, CT-2): die Route danach noch einmal auf die dann freie Karte einpassen.
function refitAfterLayout(shown) {
  if (!isFloating()) return;
  setTimeout(function () { if (route === shown) fitPadded(map, route.bounds, MAX_ZOOM); }, REFIT_DELAY_MS);
}

function loadFile(file) {
  if (loading) return;
  var check = checkFile(file);
  if (!check.ok) { warn('route', check.error); return; }
  load(function () { return file.text(); }, file.name, null);
}

function openSaved(meta) {
  load(function () { return store.getFile(meta.id); }, meta.name, meta);
}

// Speichert die geöffnete Route auf Wunsch im Browser (nichts wird übertragen).
function saveCurrent() {
  if (!route || savedId || btnSave.disabled) return;
  var can = canSave(saved.count());
  if (!can.ok) { warn('route', can.error); return; }
  unwarn('route');
  var meta = makeMeta(newId(), title, route, new Blob([gpxText]).size, Date.now());
  btnSave.disabled = true;
  store.add(meta, gpxText).then(function () {
    savedId = meta.id;
    return saved.refresh();
  }).catch(function (err) {
    warn('route', storeErrorText(err));
  }).then(function () {
    btnSave.disabled = false;
    showCurrent();
    saved.setCurrent(savedId);
  });
}

// Geplante Route als GPX-Datei herunterladen (TP-1): derselbe Text, der auch gespeichert würde; nichts verlässt den Browser.
function downloadCurrent() {
  if (!route || !gpxText) return;
  var url = URL.createObjectURL(new Blob([gpxText], { type: 'application/gpx+xml' }));
  var a = document.createElement('a');
  a.href = url;
  a.download = exportFileName(title);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
}

function clearRoute(keepFocus) {
  route = null;
  stats = null;
  gpxText = '';
  savedId = null;
  plan = null;
  planNotes = [];
  planStatus = null;
  profile.hide();
  routeLayer.clearLayers();
  applyBlocks(null);
  map.closePopup();
  unwarn('route');
  showCurrent();
  saved.setCurrent(null);
  if (!keepFocus) btnLoad.focus();
}

// ---------- Tourenplaner (TP-1) ----------

function provisionalText(n) {
  return (n === 1 ? '1 Abschnitt steht' : n + ' Abschnitte stehen') + ' nur vorläufig als Luftlinie in der Route, weil das Routing beim Planen nicht möglich war. „Weiter planen“ berechnet sie neu.';
}

// Zustand vor der Planung: „Abbrechen“ kehrt dorthin zurück, und ein Abschluss ohne Änderung behält ihn (gespeicherte Route bleibt „Geöffnet“).
var before = null;

function snapshot() {
  return route ? { route: route, stats: stats, gpxText: gpxText, savedId: savedId, plan: plan, planNotes: planNotes, title: title } : null;
}

function restore(s) {
  route = s.route; stats = s.stats; gpxText = s.gpxText; savedId = s.savedId; plan = s.plan; planNotes = s.planNotes; title = s.title; planStatus = null;
  register();
  draw(true);
  applyBlocks(route);
  if (!map.hasLayer(routeLayer)) map.addLayer(routeLayer);
  showCurrent();
  saved.setCurrent(savedId);
}

// Jede Änderung der Planung: Route (oder null bei weniger als zwei Punkten) wie eine geladene Datei anzeigen und auswerten, ohne die Karte zu bewegen.
// Ist die Route dasselbe Objekt wie bisher (nur Name oder Zustand geändert), bleiben die berechneten Blöcke (Steigung, Sonne, Wetter) stehen.
function onPlanChange(state) {
  plan = state.plan;
  planNotes = state.notes || [];
  planStatus = state.status;
  savedId = null;
  title = state.name;
  if (!state.route) {
    if (route) { route = null; stats = null; gpxText = ''; routeLayer.clearLayers(); applyBlocks(null); }
    showCurrent();
    saved.setCurrent(null);
    return;
  }
  gpxText = state.gpxText;
  if (state.route !== route) {
    route = state.route;
    stats = routeStats(route);
    register();
    draw(false);
    applyBlocks(route);
    if (!map.hasLayer(routeLayer)) map.addLayer(routeLayer);
  }
  showCurrent();
  saved.setCurrent(null);
}

function samePlan(a, b) {
  function strip(p) { return p ? { waypoints: p.waypoints, legs: p.legs.map(function (l) { return { mode: l.mode }; }) } : null; }
  return JSON.stringify(strip(a)) === JSON.stringify(strip(b));
}

function onPlanFinish(state) {
  var prev = before;
  before = null;
  // „Weiter planen“ ohne Änderung: die bisherige Route bleibt, wie sie war (auch gespeichert und mit berechneten Blöcken)
  if (prev && prev.plan && samePlan(prev.plan, state.plan) && prev.title === state.name && !prev.route.warnings.length) { restore(prev); btnPlan.focus(); return; }
  onPlanChange(state);
  if (!route) return;
  draw(true);
  setRouteContext(route);   // Hervorhebung der Abschnitte neu, draw() hat die Ebene geleert
  map.closePopup();
  revealMap();
  fitPadded(map, route.bounds, MAX_ZOOM);
  showCurrent();
  refitAfterLayout(route);
  btnPlan.focus();
}

function onPlanCancel() {
  var prev = before;
  before = null;
  if (prev) restore(prev); else clearRoute(true);
  btnPlan.focus();
}

// „Route planen“ beginnt leer, „Weiter planen“ (geöffnete Route mit Planung) mit deren Wegpunkten; die Abschnitte der Route werden übernommen.
// Eine geöffnete Route bleibt bis zum Abschluss erhalten: „Abbrechen“ kehrt zu ihr zurück.
function beginPlanning() {
  if (loading || isPlanning()) return;
  unwarn('route');
  before = snapshot();
  if (route && plan) startPlanning(plan, title, { track: route.points, hasPrevious: true });
  else startPlanning(null, '', { hasPrevious: !!before });
  showCurrent();
}

// Einstieg „Tour planen“ (UX15, Header und app.html#planen): ohne Route und ohne laufende Planung beginnt eine neue Planung wie der Knopf „Route planen“.
// Läuft eine Planung oder ist eine Route geladen, führt der Aufruf nur zum Routenpanel (Details auf, mobil das Sheet offen, Fokus dorthin); nichts wird verworfen.
export function openPlanner() {
  if (loading) return;
  if (!route && !isPlanning()) { beginPlanning(); return; }
  var details = document.getElementById('route-details'), toggle = document.getElementById('route-details-toggle');
  if (details && details.hidden && toggle) toggle.click();
  if (getSheetState() === 'peek') setSheetState('half');
  var target = isPlanning() ? document.getElementById('route-planner') : btnPlan;
  if (target) { if (isPlanning()) target.tabIndex = -1; target.focus({ preventScroll: false }); }
}

export function initRoute() {
  btnLoad = document.getElementById('route-load');
  btnClear = document.getElementById('route-clear');
  btnSave = document.getElementById('route-save');
  btnPlan = document.getElementById('route-plan');
  btnDownload = document.getElementById('route-download');
  fileInput = document.getElementById('route-file');
  info = document.getElementById('route-info');
  initRouteContext(document.getElementById('route-context'));
  initRouteSlope(document.getElementById('route-slope'), { onResult: function (res) { profile.setSlope(res); } });   // Ergebnis geht auch ans Höhenprofil (RI13b)
  onGrid(function (grid) { profile.setGrid(grid); });   // ohne Höhen in der GPX-Datei zeichnet das Profil die Höhen des Streckenrasters (TV-3)
  initRouteSun(document.getElementById('route-sun'), {   // Band im Höhenprofil, Datenstatus-Leiste und Markierung auf der Karte (RI15j)
    onResult: function (res) { profile.setSun(res); },
    onStatus: function (state, res) { var st = sunStatus(state, res); setSourceStatus('sun', st.state, st.text); },
    onSection: showSection
  });
  initRouteSummary(document.getElementById('route-summary'));
  initRouteAvalanche(document.getElementById('route-avalanche'));
  initRouteWeather(document.getElementById('route-weather'));
  initTourInput(document.getElementById('route-tour'));
  tourState.addEventListener('change', function (ev) {   // Tourzeit (TV-2): Sonne und Wetter rechnen mit der Uhrzeit je Kilometer
    setSunTourTime(ev.detail.tourTime);
    setWeatherTourTime(ev.detail.tourTime);
  });
  profile = createProfile(document.getElementById('route-profile'), showPosition);
  initPlanner(document.getElementById('route-planner'), { onChange: onPlanChange, onFinish: onPlanFinish, onCancel: onPlanCancel });
  btnLoad.addEventListener('click', function () { fileInput.click(); });
  fileInput.addEventListener('change', function () {
    var file = fileInput.files && fileInput.files[0];
    fileInput.value = '';   // dieselbe Datei lässt sich danach erneut wählen
    if (file) loadFile(file);
  });
  btnClear.addEventListener('click', function () { clearRoute(); });
  btnSave.addEventListener('click', saveCurrent);
  btnPlan.addEventListener('click', beginPlanning);
  btnDownload.addEventListener('click', downloadCurrent);
  saved = createSaved(document.getElementById('route-saved'), document.getElementById('route-saved-list'), document.getElementById('route-saved-note'), {
    open: openSaved,
    error: function (text) { warn('route', text); },
    renamed: function (id, name) { if (id === savedId) { title = name; showCurrent(); } },
    removed: function (id) { if (id === savedId) { savedId = null; showCurrent(); saved.setCurrent(null); } }
  });
  saved.refresh();
  // Drag & Drop auf die Karte (Desktop)
  var dropArea = map.getContainer();
  function hasFiles(ev) { return ev.dataTransfer && Array.prototype.indexOf.call(ev.dataTransfer.types || [], 'Files') >= 0; }
  dropArea.addEventListener('dragover', function (ev) { if (hasFiles(ev)) { ev.preventDefault(); ev.dataTransfer.dropEffect = 'copy'; } });
  dropArea.addEventListener('drop', function (ev) {
    if (!hasFiles(ev)) return;
    ev.preventDefault();
    var file = ev.dataTransfer.files && ev.dataTransfer.files[0];
    if (file) loadFile(file);
  });
  showCurrent();
}
