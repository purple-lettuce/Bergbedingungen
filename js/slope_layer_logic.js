// Kartenlayer Hangneigung (CT-3a), reine Rechnung und Texte ohne DOM, Karte und Netz. Genutzt von js/slope_layer.js (Leaflet), js/slope_layer_data.js (Abruf)
// und js/slope_legend.js; getestet in scripts/test_slope_layer.html.
//
// Entscheidung 05.12.2026: Höhenquelle swisstopo swissALTI3D (2 m), nur Schweiz. Der Layer zeigt außerhalb nichts, sondern einen Hinweis zum Geltungsbereich.
// Verfahren wie in der Prüfung HN-1 (js/slope_reference_logic.js, dort der LZW-Leser, die Umrechnung WGS84 nach LV95 und die bilineare Höhe): je Bildpunkt die Höhe
// an 3 × 3 Stützstellen im Abstand STEP_M (10 m, also Fenster 20 m × 20 m, in LV95 nach Norden ausgerichtet), daraus die Neigung nach Horn (hornSlope aus slope_logic.js).
// Mit diesem Fenster besteht die Quelle die Freigabeschwelle (Recall 0,84, Präzision 0,90, Kappa 0,80, Fläche 0,93, 89 % höchstens eine Klasse daneben; 5472 Punkte).
// Klassen und Rundung wie in der Routenansicht (RI13b, js/route_slope_view_logic.js): unter 30°, 30° bis 35°, 35° bis 40°, über 40°; unter 30° wird nicht eingefärbt.
// Es ist die Neigung des Geländes laut Modell, keine Aussage über Lawinengefahr.

import { hornSlope } from './slope_logic.js';
import { wgs84ToLv95, lv95ToWgs84, gridHeight } from './slope_reference_logic.js';
import { CLASSES, classOf } from './route_slope_view_logic.js';

export const MIN_ZOOM = 15;            // Messung 05.12.2026: bei Zoomstufe 14 braucht ein Desktop-Fenster etwa 100 Kacheln zu je etwa 1 MB; ab Zoomstufe 15 sind es etwa 30. Der Layer erscheint erst ab dieser Zoomstufe
export const STEP_M = 10;              // Abstand der Stützstellen im Fenster (HN-1: „swissALTI3D, Fenster 20 m“)
export const WINDOW_M = 2 * STEP_M;
export const TILE_PX = 128;            // Bildpunkte je Kachel und Richtung (die Kachel wird auf 256 CSS-Pixel gezeigt); 2 CSS-Pixel entsprechen bei Zoom 14 etwa 13 m
export const CELL_M = 2;               // Zellgröße der Quelle
export const NO_DATA = 255;            // Klassenwert ohne Höhe (außerhalb der Daten)
export const REGION_MARGIN_M = 16;     // Rand um die Kachel: Fenster (10 m) plus bilineare Nachbarn plus Reserve für die Drehung des LV95-Netzes

// Grobes Rechteck um die Schweiz und Liechtenstein: nur ein Vorfilter, damit außerhalb nichts angefragt wird. Ob swissALTI3D an einer Stelle Daten hat, entscheidet die Abfrage.
export const SWISS_BOUNDS = { south: 45.80, west: 5.90, north: 47.85, east: 10.60 };

export const DATA_HOST = 'https://data.geo.admin.ch/';
export const STAC_ITEMS_URL = DATA_HOST + 'api/stac/v0.9/collections/ch.swisstopo.swissalti3d/items';
export const BLOCK_KM = 5;             // Die Kacheln werden blockweise (5 km × 5 km, höchstens 25 Kacheln) über eine Abfrage der Kachelliste gefunden

export const LAYER_NAME = 'Hangneigung Schweiz';
export const LAYER_DETAIL = 'Gelände 2 m · nur Schweiz · swisstopo';
export const SOURCE_URL = 'https://www.swisstopo.admin.ch/de/hoehenmodell-swissalti3d';
export const SOURCE_NAME = 'swisstopo swissALTI3D';
export const ATTRIBUTION = 'Hangneigung: Berechnung aus <a href="' + SOURCE_URL + '" target="_blank" rel="noopener">swisstopo swissALTI3D</a> (Open Government Data)';

export const MODEL_SHORT = 'Modell: ' + SOURCE_NAME + ' (2 m), Fenster 20 m. Keine Aussage über Lawinengefahr.';
export const SCOPE_NOTE = 'Gilt nur in der Schweiz: Die Quelle swissALTI3D deckt nur die Schweiz ab. Außerhalb zeigt der Layer nichts.';
export const OUTSIDE_TEXT = 'Außerhalb der Schweiz zeigt dieser Layer nichts: Die Höhenquelle swissALTI3D deckt nur die Schweiz ab.';
export const LEGEND_TITLE = 'Hangneigung des Geländes (Modell)';
export const LEGEND_NOTES = [
  'Modell, keine Messung: Neigung des Geländes aus ' + SOURCE_NAME + ' (2-m-Raster, Gelände ohne Bewuchs), gerechnet im Fenster 20 m × 20 m nach dem Horn-Verfahren.',
  'In der Prüfung (HN-1, 5472 Punkte) wurden 84 % der Hänge ab 30° erkannt, und 90 % der als steil gezeigten Fläche waren es tatsächlich. Schmale Rinnen, Steilstufen und Grate unter etwa 20 m Breite können fehlen; steile Hänge werden eher zu flach als zu steil gezeigt.',
  'Keine Aussage über Lawinengefahr, kein Ersatz für Lagebericht und Geländebeurteilung.',
  SCOPE_NOTE + ' Sichtbar ab Zoomstufe ' + MIN_ZOOM + '.',
  'Der Browser lädt die Höhenkacheln direkt von swisstopo (data.geo.admin.ch, etwa 1 MB je Quadratkilometer); der Kartenausschnitt wird dabei an swisstopo übermittelt.'
];

// Legendeneinträge in den Klassen aus RI13b: { id, label, colored }. „unter 30°“ ist auf der Karte nicht eingefärbt.
export function legendItems() {
  return CLASSES.map(function (c) { return { id: c.id, label: c.id === 'flat' ? c.label + ' (nicht eingefärbt)' : c.label, colored: c.id !== 'flat' }; });
}

// ---------- Kachelgeometrie ----------

// Kacheln auf Zoom z (Web-Mercator, Schema XYZ): Kachel (x, y) zu Breite und Länge.
export function tileXY(lat, lon, z) {
  var n = Math.pow(2, z), lr = lat * Math.PI / 180;
  return { x: Math.floor((lon + 180) / 360 * n), y: Math.floor((1 - Math.log(Math.tan(lr) + 1 / Math.cos(lr)) / Math.PI) / 2 * n) };
}
export function tileBounds(z, x, y) {
  var n = Math.pow(2, z);
  function lat(yy) { return Math.atan(Math.sinh(Math.PI * (1 - 2 * yy / n))) * 180 / Math.PI; }
  return { south: lat(y + 1), north: lat(y), west: x / n * 360 - 180, east: (x + 1) / n * 360 - 180 };
}
// Breiten und Längen der Bildpunktmitten einer Kachel mit n × n Bildpunkten: { lats (Zeile j), lons (Spalte i) }.
export function tileAxes(z, x, y, n) {
  var m = Math.pow(2, z), lats = new Float64Array(n), lons = new Float64Array(n);
  for (var i = 0; i < n; i++) lons[i] = (x + (i + 0.5) / n) / m * 360 - 180;
  for (var j = 0; j < n; j++) lats[j] = Math.atan(Math.sinh(Math.PI * (1 - 2 * (y + (j + 0.5) / n) / m))) * 180 / Math.PI;
  return { lats: lats, lons: lons };
}
export function intersectsSwiss(b) { return b.north >= SWISS_BOUNDS.south && b.south <= SWISS_BOUNDS.north && b.east >= SWISS_BOUNDS.west && b.west <= SWISS_BOUNDS.east; }

// Kachelname der Quelle: "E-N" mit E und N in km (untere linke Ecke der 1-km-Kachel, LV95).
export function keyOf(e, n) { return Math.floor(e / 1000) + '-' + Math.floor(n / 1000); }

// Rechteck der Kachel in LV95 ({ minE, maxE, minN, maxN }) aus den vier Ecken.
export function lv95Box(z, x, y) {
  var b = tileBounds(z, x, y), pts = [[b.south, b.west], [b.south, b.east], [b.north, b.west], [b.north, b.east]].map(function (p) { return wgs84ToLv95(p[0], p[1]); });
  return {
    minE: Math.min.apply(null, pts.map(function (p) { return p.e; })), maxE: Math.max.apply(null, pts.map(function (p) { return p.e; })),
    minN: Math.min.apply(null, pts.map(function (p) { return p.n; })), maxN: Math.max.apply(null, pts.map(function (p) { return p.n; }))
  };
}
// Kachelnamen aller 1-km-Kacheln, die das Rechteck (mit Rand marginM) berühren.
export function keysForBox(box, marginM) {
  var m = marginM || 0, out = [];
  for (var e = Math.floor((box.minE - m) / 1000); e <= Math.floor((box.maxE + m) / 1000); e++)
    for (var n = Math.floor((box.minN - m) / 1000); n <= Math.floor((box.maxN + m) / 1000); n++) out.push(e + '-' + n);
  return out;
}
// Plan einer Anzeigekachel: { inBounds, box, keys }; außerhalb des Schweizer Rechtecks keine Kacheln.
export function planTile(z, x, y) {
  if (!intersectsSwiss(tileBounds(z, x, y))) return { inBounds: false, box: null, keys: [] };
  var box = lv95Box(z, x, y);
  return { inBounds: true, box: box, keys: keysForBox(box, REGION_MARGIN_M) };
}

// ---------- Kachelliste (STAC) ----------

export function blockOfKey(key) {
  var p = key.split('-');
  return { e: Math.floor(Number(p[0]) / BLOCK_KM), n: Math.floor(Number(p[1]) / BLOCK_KM) };
}
export function blockId(b) { return b.e + '-' + b.n; }
// Abfrage der Kachelliste für einen Block (WGS84-Rechteck, 50 m nach innen gezogen, damit nur Kacheln des Blocks zurückkommen).
export function stacBlockUrl(b) {
  var inset = 50, e0 = b.e * BLOCK_KM * 1000 + inset, e1 = (b.e + 1) * BLOCK_KM * 1000 - inset, n0 = b.n * BLOCK_KM * 1000 + inset, n1 = (b.n + 1) * BLOCK_KM * 1000 - inset;
  var pts = [[e0, n0], [e1, n0], [e0, n1], [e1, n1]].map(function (p) { return lv95ToWgs84(p[0], p[1]); });
  var w = Math.min.apply(null, pts.map(function (p) { return p.lon; })), e = Math.max.apply(null, pts.map(function (p) { return p.lon; }));
  var s = Math.min.apply(null, pts.map(function (p) { return p.lat; })), n = Math.max.apply(null, pts.map(function (p) { return p.lat; }));
  return STAC_ITEMS_URL + '?bbox=' + [w, s, e, n].map(function (v) { return v.toFixed(5); }).join(',') + '&limit=100';
}

export function isTrustedTileUrl(href) { return typeof href === 'string' && href.indexOf(DATA_HOST + 'ch.swisstopo.swissalti3d/') === 0 && /\.tif$/.test(href) && href.indexOf('..') < 0; }
export function isTrustedStacUrl(href) { return typeof href === 'string' && href.indexOf(DATA_HOST + 'api/stac/') === 0; }

// Eine Seite der Kachelliste (GeoJSON) auswerten: { items: [{ key, year, href }], next (Adresse der nächsten Seite oder null) }.
// Es zählen nur Einträge mit Name swissalti3d_<Jahr>_<E>-<N> und dem 2-m-GeoTIFF unter data.geo.admin.ch; alles andere aus der Antwort wird ignoriert.
export function parseStacPage(json) {
  var items = [], next = null;
  if (!json || typeof json !== 'object') return { items: items, next: next };
  (Array.isArray(json.features) ? json.features : []).forEach(function (f) {
    var m = f && typeof f.id === 'string' ? /^swissalti3d_(\d{4})_(\d{4})-(\d{4})$/.exec(f.id) : null;
    if (!m || !f.assets || typeof f.assets !== 'object') return;
    var name = Object.keys(f.assets).filter(function (k) { return /_2_2056_\d+\.tif$/.test(k); })[0];
    var href = name && f.assets[name] ? f.assets[name].href : null;
    if (isTrustedTileUrl(href)) items.push({ key: m[2] + '-' + m[3], year: Number(m[1]), href: href });
  });
  (Array.isArray(json.links) ? json.links : []).forEach(function (l) { if (l && l.rel === 'next' && isTrustedStacUrl(l.href)) next = l.href; });
  return { items: items, next: next };
}
// Je Kachel die neueste Ausgabe (höchstes Jahr).
export function newestByKey(items) {
  var best = {};
  items.forEach(function (it) { if (!best[it.key] || it.year > best[it.key].year) best[it.key] = it; });
  return best;
}

// Ein geladenes Raster ist brauchbar, wenn es eine 1-km-Kachel mit 2-m-Zellen auf dem Kachelnetz ist (sonst passt die Zuordnung der Kachelnamen nicht).
export function isValidGrid(g) {
  return !!g && g.cell === CELL_M && g.width === 1000 / CELL_M && g.height === 1000 / CELL_M && g.e0 % 1000 === 0 && g.n0 % 1000 === 0 && g.data && g.data.length === g.width * g.height;
}

// ---------- Höhenfeld und Neigung ----------

// Ein zusammenhängendes Höhenraster (Konvention von slope_reference_logic.js, Zeile 0 oben) um das LV95-Rechteck box (Rand marginM) aus den Rastern grids.
// Fehlende Kacheln bleiben NaN.
export function assembleRegion(grids, box, marginM) {
  var cell = CELL_M, m = marginM || 0;
  var e0 = Math.floor((box.minE - m) / cell) * cell, n0 = Math.ceil((box.maxN + m) / cell) * cell;
  var width = Math.ceil((box.maxE + m - e0) / cell) + 2, height = Math.ceil((n0 - (box.minN - m)) / cell) + 2;
  if (width * height > 16e6) throw new Error('Ausschnitt zu groß');
  var data = new Float32Array(width * height).fill(NaN);
  grids.forEach(function (g) {
    if (!g || g.cell !== cell) return;
    if (g.ensure) g.ensure(e0, e0 + width * cell, n0 - height * cell, n0);   // Raster mit Entpacken bei Bedarf (CT-3b): nur die Blöcke dieses Ausschnitts entpacken
    var cs = Math.round((g.e0 - e0) / cell), rs = Math.round((n0 - g.n0) / cell);
    var c0 = Math.max(0, -cs), c1 = Math.min(g.width, width - cs);
    if (c1 <= c0) return;
    for (var r = 0; r < g.height; r++) {
      var rr = rs + r;
      if (rr < 0 || rr >= height) continue;
      data.set(g.data.subarray(r * g.width + c0, r * g.width + c1), rr * width + cs + c0);
    }
  });
  return { width: width, height: height, data: data, e0: e0, n0: n0, cell: cell };
}

// Neigung (Grad) am LV95-Punkt (e, n) aus 3 × 3 Stützstellen im Abstand step (Fenster 2 · step), Höhen bilinear aus dem Raster; null, wenn eine Höhe fehlt.
// Reihenfolge der Stützstellen wie hornSlope: zeilenweise von Nordwesten nach Südosten (Zeile -1 liegt im Norden).
export function slopeAt(region, e, n, stepM, w) {
  var step = stepM > 0 ? stepM : STEP_M, h = w || new Array(9), k = 0;
  for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) h[k++] = gridHeight(region, e + dc * step, n - dr * step);
  return hornSlope(h, step);
}

// Neigungsklasse (0 bis 3 wie CLASSES, NO_DATA ohne Höhe) je Bildpunkt einer Kachel (n × n, Zeile für Zeile von Nordwesten); region aus assembleRegion.
// Ergebnis { classes (Uint8Array), any (mindestens ein Bildpunkt mit Wert) }.
export function slopeClasses(region, z, x, y, n, stepM) {
  var ax = tileAxes(z, x, y, n), out = new Uint8Array(n * n).fill(NO_DATA), any = false, w = new Array(9);
  for (var j = 0; j < n; j++) for (var i = 0; i < n; i++) {
    var q = wgs84ToLv95(ax.lats[j], ax.lons[i]), s = slopeAt(region, q.e, q.n, stepM, w);
    if (s != null) { out[j * n + i] = classOf(s); any = true; }
  }
  return { classes: out, any: any };
}

// ---------- Farben ----------

// Farben der Klassen aus den Designwerten (--mr-slope-s30 usw., Hell und Dunkel): "#rrggbb" zu [r, g, b]; ungültig ergibt null.
export function parseHex(s) {
  var m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(String(s || '').trim());
  return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : null;
}
export const DEFAULT_COLORS = { s30: [230, 184, 0], s35: [224, 123, 0], s40: [196, 32, 32] };   // Werte von --mr-slope-* im hellen Schema
// getVar(name) liest den Wert einer CSS-Variablen; Ergebnis je Klasse (Index wie CLASSES) [r, g, b] oder null für „nicht eingefärbt“.
export function classColors(getVar) {
  return CLASSES.map(function (c) {
    if (c.id === 'flat') return null;
    return (getVar && parseHex(getVar('--mr-slope-' + c.id))) || DEFAULT_COLORS[c.id];
  });
}
// Klassen zu RGBA (deckend; die Durchsichtigkeit setzt die Ebene). Ohne Farbe und ohne Wert durchsichtig.
export function colorize(classes, colors) {
  var out = new Uint8ClampedArray(classes.length * 4);
  for (var i = 0; i < classes.length; i++) {
    var c = colors[classes[i]];
    if (c) { out[i * 4] = c[0]; out[i * 4 + 1] = c[1]; out[i * 4 + 2] = c[2]; out[i * 4 + 3] = 255; }
  }
  return out;
}

// ---------- Zustand und Hinweise ----------

// Zustand der Anzeige für den Hinweis auf der Karte und die Statusleiste.
// s: { zoom, inBounds (Kartenausschnitt schneidet das Schweizer Rechteck), pending, errors, withData, noData (Anzahl der Anzeigekacheln je Zustand) }.
// Ergebnis { id: 'outside' | 'zoom' | 'loading' | 'error' | 'partial' | 'ok', text }.
export function viewStatus(s) {
  if (!s.inBounds) return { id: 'outside', text: OUTSIDE_TEXT };
  if (s.zoom < MIN_ZOOM) return { id: 'zoom', text: 'Die Hangneigung erscheint ab Zoomstufe ' + MIN_ZOOM + '. Bitte weiter hineinzoomen.' };
  if (s.pending > 0) return { id: 'loading', text: 'Höhendaten werden geladen …' };
  if (s.errors > 0) return { id: 'error', text: 'Höhendaten von swisstopo nicht abrufbar. Die Hangneigung ist unvollständig. Später erneut versuchen.' };
  if (s.withData === 0 && s.noData > 0) return { id: 'outside', text: OUTSIDE_TEXT };
  if (s.noData > 0) return { id: 'partial', text: 'Teile dieses Ausschnitts liegen außerhalb der Schweiz. Dort zeigt der Layer nichts: Die Quelle swissALTI3D deckt nur die Schweiz ab.' };
  return { id: 'ok', text: '' };
}

// Eintrag der Datenstatus-Leiste: { state, text } (Zustände wie status_bar.js).
export function statusEntry(id) {
  if (id === 'loading') return { state: 'loading', text: 'Höhendaten werden geladen …' };
  if (id === 'error') return { state: 'error', text: 'Höhendaten nicht abrufbar' };
  if (id === 'outside' || id === 'partial') return { state: 'limited', text: 'nur Schweiz (swissALTI3D)' };
  if (id === 'zoom') return { state: 'limited', text: 'sichtbar ab Zoomstufe ' + MIN_ZOOM };
  return { state: 'ok', text: SOURCE_NAME + ', Fenster 20 m (Modell)' };
}
