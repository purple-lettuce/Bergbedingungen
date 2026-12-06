// Kartenlayer Sonne und Schatten (CT-3b): Leaflet-Kachelebene, die für ein wählbares Datum und eine wählbare Uhrzeit zeigt, wo im Kartenausschnitt Schatten liegt
// (Eigenschatten, ohne Fernschatten und ohne Bewölkung). Höhenquelle swisstopo swissALTI3D (2 m, nur Schweiz), Raster 20 m. Rechnung und Texte in js/sun_layer_logic.js,
// Abruf in js/slope_layer_data.js (derselbe Abruf und Zwischenspeicher wie der Layer Hangneigung, siehe js/layers.js), Legende in js/sun_legend.js, Eintrag im Bedienfeld
// "Karten & Layer" in js/layers.js.
// Auf der Karte (links oben, nur solange der Layer eingeschaltet ist) steht eine Karte mit Datum und Uhrzeit, der Zeitzone, dem Hinweistext aus RI15j, dem Modellhinweis und,
// wenn nichts zu sehen ist, dem Grund. Außerhalb der Schweiz und unter Zoomstufe 15 (MIN_ZOOM) zeigt der Layer nichts. Das Gelände (Neigung und Hangrichtung je Zelle) wird je Kachel
// einmal berechnet und gemerkt; Datum und Uhrzeit beurteilen nur den Sonnenstand neu und zeichnen die Kacheln neu, ohne neuen Abruf. Alle Texte sind feste Texte;
// aus der Antwort des Servers gelangt nichts in die Seite (nur über textContent, nie über innerHTML).

import { MIN_ZOOM, STEP_M, REGION_MARGIN_M, planTile, assembleRegion, intersectsSwiss } from './slope_layer_logic.js';
import { createLoader } from './slope_layer_data.js';
import { setSourceStatus } from './status_bar.js';
import * as S from './sun_layer_logic.js';

var STATUS_ID = 'sunmap';

function now() { return typeof performance !== 'undefined' ? performance.now() : Date.now(); }

// opts.loader ersetzt den Abruf (Tests, gemeinsamer Abruf mit der Hangneigung), opts.now die Uhr für die Voreinstellung des Datums (Tests).
// Gibt eine L.GridLayer zurück, die erst beim Einschalten etwas lädt.
export function createSunLayer(opts) {
  var o = opts || {}, loader = o.loader || createLoader(), clock = typeof o.now === 'function' ? o.now : Date.now;
  var input = S.defaultTime(clock()), tq = S.resolveTime(input);
  var states = {};                 // Anzeigekachel "z/x/y" -> { s: 'pending' | 'data' | 'nodata' | 'error', canvas, n, terrain }
  var statusLine = null, zoneLine = null, sunInfo = null, dateInput = null, timeInput = null, last = { id: 'ok', text: '' }, mq = null;
  var timing = { tiles: 0, cells: 0, fetchMs: 0, regionMs: 0, terrainMs: 0, paintMs: 0 };

  function counts() {
    var c = { pending: 0, errors: 0, withData: 0, noData: 0 };
    Object.keys(states).forEach(function (k) {
      var s = states[k].s;
      if (s === 'pending') c.pending++; else if (s === 'error') c.errors++; else if (s === 'data') c.withData++; else c.noData++;
    });
    return c;
  }
  function mapBounds(map) { var b = map.getBounds(); return { south: b.getSouth(), north: b.getNorth(), west: b.getWest(), east: b.getEast() }; }
  function colors() { var st = getComputedStyle(document.documentElement); return S.stateColors(function (n) { return st.getPropertyValue(n); }); }

  // Kachel zeichnen: Sonnenstand in der Mitte der Kachel, Zustand je Zelle, Farben aus den Designwerten.
  function paint(rec, cols) {
    if (!rec.terrain) return;
    var ctx = rec.canvas.getContext('2d'), n = rec.n;
    if (!tq.ok) { ctx.clearRect(0, 0, n, n); return; }   // ungültige Eingabe: kein Bild statt eines falschen
    var t0 = now(), sun = S.sunAt(tq.instantMs, rec.terrain.lat, rec.terrain.lon), img = ctx.createImageData(n, n);
    img.data.set(S.colorize(S.shadeStates(rec.terrain, sun), cols));
    ctx.putImageData(img, 0, 0);
    timing.paintMs += now() - t0;
  }
  function repaintAll() {
    var cols = colors();
    Object.keys(states).forEach(function (k) { paint(states[k], cols); });
    refresh();
  }

  var Layer = L.GridLayer.extend({
    createTile: function (coords, done) {
      var tile = document.createElement('canvas'), n = S.cellsPerTile(coords.z, S.tileInfo(coords.z, coords.x, coords.y, 1).lat);
      tile.width = n; tile.height = n;
      tile.setAttribute('aria-hidden', 'true');
      var id = coords.z + '/' + coords.x + '/' + coords.y, rec = { s: 'pending', canvas: tile, n: n, terrain: null };
      states[id] = rec;
      var plan = planTile(coords.z, coords.x, coords.y);
      (async function () {
        await Promise.resolve();   // Leaflet kennt die Kachel erst nach der Rückkehr von createTile
        try {
          if (!plan.keys.length) { rec.s = 'nodata'; return; }
          var t0 = now(), got = await loader.getGrids(plan.keys);
          timing.fetchMs += now() - t0;
          if (!got.grids.length) { rec.s = got.errors ? 'error' : 'nodata'; return; }
          var t1 = now(), region = assembleRegion(got.grids, plan.box, REGION_MARGIN_M), t2 = now();   // bei Raster mit Entpacken bei Bedarf (js/layers.js) entpackt assembleRegion die gebrauchten Blöcke
          rec.terrain = S.terrainTile(region, coords.z, coords.x, coords.y, n, STEP_M);
          timing.regionMs += t2 - t1; timing.terrainMs += now() - t2; timing.tiles++; timing.cells += n * n;
          rec.s = got.errors ? 'error' : rec.terrain.any ? 'data' : 'nodata';
          paint(rec, colors());
        } catch (e) {
          console.error('Sonne und Schatten: Kachel nicht berechnet', e);
          rec.s = 'error';
        } finally {
          done(null, tile);
          refresh();
        }
      })();
      return tile;
    },
    onAdd: function (map) {
      L.GridLayer.prototype.onAdd.call(this, map);
      control.addTo(map);
      map.on('moveend zoomend', refresh);
      if (window.matchMedia) { mq = window.matchMedia('(prefers-color-scheme: dark)'); if (mq.addEventListener) mq.addEventListener('change', repaintAll); }
      refresh();
    },
    onRemove: function (map) {
      map.off('moveend zoomend', refresh);
      if (mq && mq.removeEventListener) mq.removeEventListener('change', repaintAll);
      mq = null;
      control.remove();
      L.GridLayer.prototype.onRemove.call(this, map);
      states = {};
      setSourceStatus(STATUS_ID, 'none', '');
    }
  });

  var layer = new Layer({
    minZoom: MIN_ZOOM, tileSize: 256, opacity: 0.7, keepBuffer: 1, updateWhenIdle: true, updateWhenZooming: false,
    className: 'mr-sunshade-layer', attribution: S.ATTRIBUTION
  });
  layer.on('tileunload', function (e) { delete states[e.coords.z + '/' + e.coords.x + '/' + e.coords.y]; refresh(); });

  function el(tag, cls, parent, text) {
    var e = L.DomUtil.create(tag, cls || '', parent);
    if (text != null) e.textContent = text;
    return e;
  }
  function field(parent, label, type, name, value) {
    var wrap = el('label', 'mr-sun__field', parent), inp;
    el('span', 'mr-text-muted mr-text-sm', wrap, label);
    inp = el('input', '', wrap);
    inp.type = type; inp.value = value || ''; inp.dataset.field = name;
    return inp;
  }

  // Karte auf der Karte: Datum und Uhrzeit, Zeitzone, Zustand, Sonnenstand, Hinweis (wörtlich aus RI15j) und Modellhinweis
  var control = L.control({ position: 'topleft' });
  control.onAdd = function () {
    var box = L.DomUtil.create('div', 'mr-card mr-card--tight mr-sunmap-note');
    el('p', 'mr-label mr-m-0', box, S.TITLE);
    var row = el('div', 'mr-sun__fields', box);
    dateInput = field(row, 'Datum', 'date', 'date', input.date);
    timeInput = field(row, 'Uhrzeit', 'time', 'time', input.time);
    zoneLine = el('p', 'mr-text-muted mr-text-sm mr-m-0', box);
    zoneLine.dataset.role = 'timezone';
    statusLine = el('p', 'mr-sunmap-note__status mr-text-sm mr-m-0', box);
    statusLine.setAttribute('role', 'status');
    statusLine.hidden = true;
    sunInfo = el('p', 'mr-text-muted mr-text-sm mr-m-0', box);
    var hint = el('p', 'mr-text-sm mr-m-0 mr-sun__hint', box, S.HINT_TEXT);
    hint.dataset.role = 'hint';
    el('p', 'mr-sunmap-note__model mr-text-muted mr-text-sm mr-m-0', box, S.MODEL_SHORT);
    function onTime() { layer.setTime(dateInput.value, timeInput.value); }
    dateInput.addEventListener('input', onTime); dateInput.addEventListener('change', onTime);
    timeInput.addEventListener('input', onTime); timeInput.addEventListener('change', onTime);
    L.DomEvent.disableClickPropagation(box);
    L.DomEvent.disableScrollPropagation(box);
    L.DomEvent.on(box, 'keydown keyup', L.DomEvent.stopPropagation);   // Pfeil- und Plustasten in den Feldern bewegen die Karte nicht
    return box;
  }

  function refresh() {
    var map = layer._map;
    if (!map) return;
    var c = counts(), c0 = map.getCenter(), sun = tq.ok ? S.sunAt(tq.instantMs, c0.lat, c0.lng) : null;
    last = S.viewStatus({
      zoom: map.getZoom(), inBounds: intersectsSwiss(mapBounds(map)), timeOk: tq.ok, timeError: tq.error, night: S.isNight(sun),
      pending: c.pending, errors: c.errors, withData: c.withData, noData: c.noData
    });
    if (statusLine) { statusLine.textContent = last.text; statusLine.hidden = !last.text; }
    if (zoneLine) zoneLine.textContent = tq.zoneText + (tq.note ? ' ' + tq.note : '');
    if (sunInfo) { sunInfo.textContent = S.sunLine(sun); sunInfo.hidden = !sun; }
    var e = S.statusEntry(last.id, tq.when);
    setSourceStatus(STATUS_ID, e.state, e.text);
  }

  // Datum ('JJJJ-MM-TT') und Uhrzeit ('HH:MM') in Ortszeit Europe/Vienna setzen: nur der Sonnenstand wird neu beurteilt, es gibt keinen neuen Abruf.
  layer.setTime = function (date, time) {
    input = { date: date, time: time };
    tq = S.resolveTime(input);
    if (dateInput && dateInput.value !== date) dateInput.value = date || '';
    if (timeInput && timeInput.value !== time) timeInput.value = time || '';
    repaintAll();
  };
  layer.getTime = function () { return tq; };
  layer.getStatus = function () { return last; };
  layer.getCounts = counts;
  // Zeiten der Berechnung seit dem Einschalten (Messung der Rechenzeit): Abruf (Wanduhr, überlappt), Höhenfeld je Kachel (Raster zusammensetzen, bei Entpacken bei Bedarf samt Entpacken),
  // Gelände (Neigung und Hangrichtung je Zelle) und Zeichnen (Sonnenstand je Zelle und Bild).
  layer.getTiming = function () { return Object.assign({}, timing); };
  layer.resetTiming = function () { timing = { tiles: 0, cells: 0, fetchMs: 0, regionMs: 0, terrainMs: 0, paintMs: 0 }; };
  return layer;
}
