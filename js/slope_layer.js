// Kartenlayer Hangneigung (CT-3a): Leaflet-Kachelebene, die die Hangneigung des Geländes in den Klassen aus RI13b (30° bis 35°, 35° bis 40°, über 40°) als Farbfläche zeigt.
// Höhenquelle swisstopo swissALTI3D (2 m, nur Schweiz), Fenster 20 m, Horn-Verfahren wie in der Prüfung HN-1; Rechnung und Texte in js/slope_layer_logic.js, Abruf in
// js/slope_layer_data.js, Legende in js/slope_legend.js, Eintrag im Bedienfeld "Karten & Layer" in js/layers.js.
// Außerhalb der Schweiz und unter Zoomstufe 15 (MIN_ZOOM) zeigt der Layer nichts; ein Hinweis auf der Karte (links oben unter dem Maßstab, nur solange der Layer eingeschaltet ist) nennt dann den Grund
// und trägt stets den Modellhinweis. Alle Texte sind feste Texte; aus der Antwort des Servers gelangt nichts in die Seite (nur über textContent, nie über innerHTML).

import {
  MIN_ZOOM, TILE_PX, STEP_M, REGION_MARGIN_M, ATTRIBUTION, MODEL_SHORT, planTile, assembleRegion, slopeClasses, classColors, colorize, viewStatus, statusEntry, intersectsSwiss
} from './slope_layer_logic.js';
import { createLoader } from './slope_layer_data.js';
import { setSourceStatus } from './status_bar.js';

// opts.loader ersetzt den Abruf (Tests). Gibt eine L.GridLayer zurück, die erst beim Einschalten etwas lädt.
export function createSlopeLayer(opts) {
  var o = opts || {}, loader = o.loader || createLoader();
  var states = {};                 // Anzeigekachel "z/x/y" -> { s: 'pending' | 'data' | 'nodata' | 'error' }
  var statusLine = null, last = { id: 'ok', text: '' }, mq = null;

  function counts() {
    var c = { pending: 0, errors: 0, withData: 0, noData: 0 };
    Object.keys(states).forEach(function (k) {
      var s = states[k].s;
      if (s === 'pending') c.pending++; else if (s === 'error') c.errors++; else if (s === 'data') c.withData++; else c.noData++;
    });
    return c;
  }
  function mapBounds(map) { var b = map.getBounds(); return { south: b.getSouth(), north: b.getNorth(), west: b.getWest(), east: b.getEast() }; }

  var Layer = L.GridLayer.extend({
    createTile: function (coords, done) {
      var tile = document.createElement('canvas');
      tile.width = TILE_PX; tile.height = TILE_PX;
      tile.setAttribute('aria-hidden', 'true');
      var id = coords.z + '/' + coords.x + '/' + coords.y, rec = { s: 'pending' };
      states[id] = rec;
      var plan = planTile(coords.z, coords.x, coords.y);
      (async function () {
        await Promise.resolve();   // Leaflet kennt die Kachel erst nach der Rückkehr von createTile
        try {
          if (!plan.keys.length) { rec.s = 'nodata'; return; }
          var got = await loader.getGrids(plan.keys);
          if (!got.grids.length) { rec.s = got.errors ? 'error' : 'nodata'; return; }
          var res = slopeClasses(assembleRegion(got.grids, plan.box, REGION_MARGIN_M), coords.z, coords.x, coords.y, TILE_PX, STEP_M);
          var ctx = tile.getContext('2d'), img = ctx.createImageData(TILE_PX, TILE_PX), st = getComputedStyle(document.documentElement);
          img.data.set(colorize(res.classes, classColors(function (n) { return st.getPropertyValue(n); })));
          ctx.putImageData(img, 0, 0);
          rec.s = got.errors ? 'error' : res.any ? 'data' : 'nodata';
        } catch (e) {
          console.error('Hangneigung: Kachel nicht berechnet', e);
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
      if (window.matchMedia) { mq = window.matchMedia('(prefers-color-scheme: dark)'); if (mq.addEventListener) mq.addEventListener('change', recolor); }
      refresh();
    },
    onRemove: function (map) {
      map.off('moveend zoomend', refresh);
      if (mq && mq.removeEventListener) mq.removeEventListener('change', recolor);
      mq = null;
      control.remove();
      L.GridLayer.prototype.onRemove.call(this, map);
      states = {};
      setSourceStatus('slope', 'none', '');
    }
  });

  var layer = new Layer({
    minZoom: MIN_ZOOM, tileSize: 256, opacity: 0.7, keepBuffer: 1, updateWhenIdle: true, updateWhenZooming: false,
    className: 'mr-slope-layer', attribution: ATTRIBUTION
  });
  layer.on('tileunload', function (e) { delete states[e.coords.z + '/' + e.coords.x + '/' + e.coords.y]; refresh(); });

  // Hinweis auf der Karte: Zeile zum Zustand (Geltungsbereich, Zoomstufe, Laden, Fehler) und der Modellhinweis
  var control = L.control({ position: 'topleft' });
  control.onAdd = function () {
    var box = L.DomUtil.create('div', 'mr-card mr-card--tight mr-slope-note');
    statusLine = L.DomUtil.create('p', 'mr-slope-note__status mr-text-sm mr-m-0', box);
    statusLine.setAttribute('role', 'status');
    statusLine.hidden = true;
    var model = L.DomUtil.create('p', 'mr-slope-note__model mr-text-muted mr-text-sm mr-m-0', box);
    model.textContent = MODEL_SHORT;
    L.DomEvent.disableClickPropagation(box);
    L.DomEvent.disableScrollPropagation(box);
    return box;
  };

  function refresh() {
    var map = layer._map;
    if (!map) return;
    var c = counts();
    last = viewStatus({ zoom: map.getZoom(), inBounds: intersectsSwiss(mapBounds(map)), pending: c.pending, errors: c.errors, withData: c.withData, noData: c.noData });
    if (statusLine) { statusLine.textContent = last.text; statusLine.hidden = !last.text; }
    var e = statusEntry(last.id);
    setSourceStatus('slope', e.state, e.text);
  }
  function recolor() { if (layer._map) layer.redraw(); }   // Hell/Dunkel gewechselt: die Farben stammen aus den Designwerten, die Höhen bleiben im Zwischenspeicher

  layer.getStatus = function () { return last; };
  layer.getCounts = counts;
  return layer;
}
