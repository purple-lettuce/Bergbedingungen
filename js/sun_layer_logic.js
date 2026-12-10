// Kartenlayer Sonne und Schatten (CT-3b), reine Rechnung und Texte ohne DOM, Karte und Netz. Genutzt von js/sun_layer.js (Leaflet) und js/sun_legend.js;
// getestet in scripts/test_sun_layer.html.
//
// Entscheidung 05.12.2026: Berechnung im Browser, Gitterweite 20 m, Geltungsbereich Schweiz. Die Höhen kommen aus derselben Quelle wie der Layer Hangneigung (CT-3a,
// swisstopo swissALTI3D, 2 m; Abruf in js/slope_layer_data.js, Raster und Kachelgeometrie in js/slope_layer_logic.js), der Layer gilt deshalb nur in der Schweiz.
//
// Methode: Der sichtbare Kartenausschnitt wird in die Anzeigekacheln der Karte zerlegt. Jede Kachel bekommt ein Raster mit höchstens 20 m Zellweite (GRID_M). Je Zelle
// werden Neigung und Hangrichtung aus 3 × 3 Höhen im Abstand STEP_M (10 m, Fenster 20 m wie in HN-1 geprüft) nach Horn bestimmt (terrainAspect, RI14a; unter FLAT_DEG
// Neigung ist das Gelände „flach“ und hat keine Richtung). Die Stützstellen liegen im Netz LV95; die Richtung wird um die Meridiankonvergenz auf Nord der Karte gedreht.
// Der Sonnenstand (RI15f) wird einmal je Kachel in ihrer Mitte bestimmt (die Kachel ist unter 1 km breit, der Unterschied im Sonnenstand liegt weit unter der Genauigkeit
// des Verfahrens). Die Regel „Sonne über dem Horizont und nicht hinter der Hangfläche“ ist die der Hangbesonnung (RI15g, slopeSunFor) und der Besonnung entlang der Route
// (RI15i). Je Zelle ergibt das: sonnig, Schatten (Eigenschatten), Nacht (Sonne unter dem Horizont) oder keine Daten (Höhe fehlt, nie „sonnig“ und nie „flach“).
// Nur der Eigenschatten: kein Fernschatten durch Berge, Grate und Wände im Umfeld, keine Bewölkung, kein Wald, keine Gebäude. Es ist berechnete Besonnung, keine
// Wetteraussage, keine Eignung und keine Aussage über Lawinengefahr.
// Zeit: Datum und Uhrzeit in Ortszeit Europe/Vienna wie in der Routenansicht (RI15j, js/route_sun_logic.js), die Zeitzone steht neben der Zeitwahl.
// Terrain (Neigung, Richtung) hängt nicht von der Zeit ab: bei neuem Datum oder neuer Uhrzeit wird nur der Sonnenstand neu beurteilt, ohne neuen Abruf und ohne neues Raster.

import {
  MIN_ZOOM, STEP_M, NO_DATA, SOURCE_NAME, SOURCE_URL, OUTSIDE_TEXT, SCOPE_NOTE, tileBounds, tileAxes, parseHex
} from './slope_layer_logic.js';
import { gridHeight, wgs84ToLv95 } from './slope_reference_logic.js';
import { terrainAspect, FLAT_DEG } from './route_aspect_logic.js';
import { slopeSunFor } from './slope_sun_logic.js';
import { sunPosition } from './sun_logic.js';
import { parseQuery, describeTimeZone } from './route_sun_logic.js';
import { HINT, defaultInput, toQuery, localStatusNote, whenText } from './route_sun_view_logic.js';

export { MIN_ZOOM, STEP_M, NO_DATA };
export const GRID_M = 20;                 // Gitterweite (Entscheidung 05.12.2026): höchstens 20 m je Zelle
export const MAX_CELLS = 64;              // Zellen je Kachel und Richtung (Obergrenze, bei Zoomstufe 15 sind es 43)
export const MIN_CELLS = 4;
export const EARTH_M = 40075016.686;      // Umfang der Erde am Äquator (Web-Mercator)

export const STATE_SUN = 0, STATE_SHADE = 1, STATE_NIGHT = 2;   // Zustand je Zelle (NO_DATA = keine Höhe)
export const SUN_ALPHA = 110;             // Sonnige Zellen sind nur leicht getönt (0 bis 255), damit die Karte lesbar bleibt; Schatten und Nacht sind deckend

export const LAYER_NAME = 'Sonne und Schatten Schweiz';
export const LAYER_DETAIL = 'Schattenfläche 20 m · nur Schweiz · swisstopo';
export const ATTRIBUTION = 'Sonne und Schatten: Berechnung aus <a href="' + SOURCE_URL + '" target="_blank" rel="noopener">swisstopo swissALTI3D</a> (Open Government Data)';

export const TITLE = 'Hangbesonnung (nur Eigenschatten)';
// Der Hinweis steht wörtlich so in docs/METHODEN.md (Sonne und Schatten entlang der Route) und kommt aus derselben Konstante wie in der Routenansicht.
export const HINT_TEXT = HINT;
export const MODEL_SHORT = 'Modell: Eigenschatten aus ' + SOURCE_NAME + ' (2 m), Raster 20 m, ohne Fernschatten und ohne Bewölkung.';
export const LEGEND_TITLE = 'Hangbesonnung (nur Eigenschatten)';
export const FETCH_NOTE = 'Der Browser lädt die Höhenkacheln direkt von swisstopo (data.geo.admin.ch, etwa 1 MB je Quadratkilometer); der Kartenausschnitt wird dabei an swisstopo übermittelt. ' +
  'Datum und Uhrzeit lassen sich danach ohne neuen Abruf ändern.';
export const LEGEND_NOTES = [
  HINT,
  'Schatten heißt hier Eigenschatten: Die Sonne steht über dem Horizont, aber hinter der Hangfläche. Berechnet je Rasterzelle von 20 m aus Neigung und Hangrichtung ' +
    '(' + SOURCE_NAME + ', 2-m-Raster, Fenster 20 m × 20 m, Horn-Verfahren) und dem Sonnenstand in der Mitte der Kartenkachel.',
  'Ohne Fernschatten und ohne Wald: Berge, Grate und Wände im Umfeld sowie Bäume werfen Schatten, die hier fehlen. Im Tal, im Winter und an Nordhängen ist die tatsächliche Besonnung oft kürzer. ' +
    'Auch Wolken und Gebäude fehlen. Die Uhrzeit gilt für die ganze Karte.',
  'Zellen ohne Höhenwert sind nicht eingefärbt (unbekannt, nicht sonnig). Flaches Gelände (unter ' + FLAT_DEG + '° Neigung) hat keine Hangrichtung und ist sonnig, sobald die Sonne über dem Horizont steht.',
  SCOPE_NOTE + ' Sichtbar ab Zoomstufe ' + MIN_ZOOM + '.',
  FETCH_NOTE
];

// Legendeneinträge: { id, label, kind }. kind 'color' trägt die Farbe --mr-sunshade-<id>, 'clear' ist nicht eingefärbt.
export function legendItems() {
  return [
    { id: 'sun', label: 'sonnig (leicht getönt)', kind: 'color' },
    { id: 'shade', label: 'Schatten (Eigenschatten)', kind: 'color' },
    { id: 'night', label: 'Nacht (Sonne unter dem Horizont)', kind: 'color' },
    { id: 'nodata', label: 'ohne Höhenwert (nicht eingefärbt)', kind: 'clear' }
  ];
}

// ---------- Raster ----------

// Zellen je Kachel und Richtung: so viele, dass die Zelle höchstens GRID_M breit ist (Breite der Kachel am Boden in der Mitte der Kachel auf Zoomstufe z).
export function cellsPerTile(z, lat) {
  var tileM = EARTH_M * Math.cos(lat * Math.PI / 180) / Math.pow(2, z);
  return Math.min(MAX_CELLS, Math.max(MIN_CELLS, Math.ceil(tileM / GRID_M - 1e-9)));
}
// Mitte der Kachel (Breite, Länge) und Zellweite am Boden in Metern bei n Zellen.
export function tileInfo(z, x, y, n) {
  var b = tileBounds(z, x, y), lat = (b.north + b.south) / 2, lon = (b.east + b.west) / 2;
  return { lat: lat, lon: lon, cellM: EARTH_M * Math.cos(lat * Math.PI / 180) / Math.pow(2, z) / n };
}

// Winkel (Grad, im Uhrzeigersinn), um den Nord der Karte von Nord des Netzes LV95 abweicht: Richtung zum Nordpol im Netz. Richtung nach Karte = Richtung im Netz minus dieser Winkel.
// Im Osten der Schweiz ist er negativ (Nord der Karte liegt links von Nord des Netzes), höchstens etwa 2°.
export function gridNorthDeg(lat, lon) {
  var a = wgs84ToLv95(lat, lon), b = wgs84ToLv95(lat + 0.001, lon);
  return Math.atan2(b.e - a.e, b.n - a.n) * 180 / Math.PI;
}

// Gelände je Zelle einer Kachel (n × n, Zeile für Zeile von Nordwesten); region aus assembleRegion (js/slope_layer_logic.js).
// Ergebnis { n, slope (Grad, NaN ohne Höhe), az (Richtung des Hangs in Grad nach Nord der Karte, NaN bei flachem Gelände oder ohne Höhe), any, lat, lon, cellM }.
export function terrainTile(region, z, x, y, n, stepM) {
  var step = stepM > 0 ? stepM : STEP_M, ax = tileAxes(z, x, y, n), info = tileInfo(z, x, y, n), conv = gridNorthDeg(info.lat, info.lon);
  var slope = new Float32Array(n * n).fill(NaN), az = new Float32Array(n * n).fill(NaN), any = false, h = new Array(9);
  for (var j = 0; j < n; j++) for (var i = 0; i < n; i++) {
    var q = wgs84ToLv95(ax.lats[j], ax.lons[i]), k = 0;
    for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) h[k++] = gridHeight(region, q.e + dc * step, q.n - dr * step);
    var t = terrainAspect(h, step, FLAT_DEG);
    if (t.slope == null) continue;
    any = true;
    slope[j * n + i] = t.slope;
    if (!t.flat) az[j * n + i] = ((t.azimuthDeg - conv) % 360 + 360) % 360;
  }
  return { n: n, slope: slope, az: az, any: any, lat: info.lat, lon: info.lon, cellM: info.cellM };
}

// Zustand je Zelle für einen Sonnenstand sun = { azimuth, altitude } (sunPosition): STATE_SUN, STATE_SHADE, STATE_NIGHT oder NO_DATA. Ohne Sonnenstand ist alles NO_DATA.
export function shadeStates(terrain, sun) {
  var len = terrain.slope.length, out = new Uint8Array(len).fill(NO_DATA);
  if (!sun) return out;
  for (var i = 0; i < len; i++) {
    var s = terrain.slope[i];
    if (s !== s) continue;   // keine Höhe: unbekannt, nie sonnig
    var a = terrain.az[i], flat = a !== a, r = slopeSunFor(sun, { slope: s, azimuthDeg: flat ? null : a, flat: flat });
    if (r) out[i] = r.lit ? STATE_SUN : r.reason === 'night' ? STATE_NIGHT : STATE_SHADE;
  }
  return out;
}

// Zustand zählen: { sun, shade, night, noData }.
export function countStates(states) {
  var c = { sun: 0, shade: 0, night: 0, noData: 0 };
  for (var i = 0; i < states.length; i++) {
    var s = states[i];
    if (s === STATE_SUN) c.sun++; else if (s === STATE_SHADE) c.shade++; else if (s === STATE_NIGHT) c.night++; else c.noData++;
  }
  return c;
}

// ---------- Farben ----------

// Farben der Zustände aus den Designwerten (--mr-sunshade-sun, -shade, -night; Hell und Dunkel), Werte des hellen Schemas als Rückfall.
export const DEFAULT_COLORS = { sun: [155, 235, 255], shade: [31, 92, 147], night: [22, 30, 43] };
// Ergebnis je Zustand (Index STATE_*) [r, g, b, a].
export function stateColors(getVar) {
  function pick(id) { return (getVar && parseHex(getVar('--mr-sunshade-' + id))) || DEFAULT_COLORS[id]; }
  var s = pick('sun'), d = pick('shade'), n = pick('night');
  return [[s[0], s[1], s[2], SUN_ALPHA], [d[0], d[1], d[2], 255], [n[0], n[1], n[2], 255]];
}
// Zustände zu RGBA; ohne Wert durchsichtig.
export function colorize(states, colors) {
  var out = new Uint8ClampedArray(states.length * 4);
  for (var i = 0; i < states.length; i++) {
    var c = colors[states[i]];
    if (c) { out[i * 4] = c[0]; out[i * 4 + 1] = c[1]; out[i * 4 + 2] = c[2]; out[i * 4 + 3] = c[3]; }
  }
  return out;
}

// ---------- Zeit ----------

// Eingabe { date: 'JJJJ-MM-TT', time: 'HH:MM' } (Ortszeit Europe/Vienna) prüfen: { ok, error, instantMs, date, time, timeZone (describeTimeZone), when ("am 05.12.2026 um 12:00"), zoneText, note (Zeitumstellung) }.
export function zoneTextFor(tz) {
  if (!tz) return 'Ortszeit Europe/Vienna (Voreinstellung). Die Uhrzeit gilt für die ganze Karte.';
  return 'Ortszeit ' + tz.id + ' (' + tz.offsetText + ', ' + (tz.dst ? 'Sommerzeit' : 'Standardzeit') + ')' + (tz.source === 'default' ? ', Voreinstellung' : '') + '. Die Uhrzeit gilt für die ganze Karte.';
}
export function resolveTime(input) {
  var inp = defaultInput(0);
  inp.date = input && input.date; inp.time = input && input.time;
  var q = parseQuery(toQuery(inp));
  if (!q.ok) return { ok: false, error: q.error, instantMs: null, date: null, time: null, timeZone: null, when: '', zoneText: zoneTextFor(null), note: '' };
  var tz = describeTimeZone(q.instantMs, q.tz, q.tzSource);
  return {
    ok: true, error: null, instantMs: q.instantMs, date: q.date, time: q.time, timeZone: tz, when: whenText({ kind: 'instant', date: q.date, time: q.time }),
    zoneText: zoneTextFor(tz), note: localStatusNote(q.localStatus)
  };
}
// Voreinstellung: heutiges Datum in der Zeitzone der Routenansicht, 12:00 Uhr.
export function defaultTime(nowMs) { var d = defaultInput(nowMs); return { date: d.date, time: d.time }; }

export function sunAt(instantMs, lat, lon) { return sunPosition(instantMs, lat, lon); }
export function isNight(sun) { var r = sun && slopeSunFor(sun, { slope: 0, flat: true }); return !!r && r.reason === 'night'; }

// Zeile zum Sonnenstand in der Kartenmitte.
export function sunLine(sun) {
  if (!sun) return '';
  if (isNight(sun)) return 'Sonnenstand in der Kartenmitte: Die Sonne steht unter dem Horizont (Nacht).';
  return 'Sonnenstand in der Kartenmitte: Azimut ' + Math.round(sun.azimuth) + '° (0° = Nord, 90° = Ost), Höhe ' + Math.round(sun.altitude) + '° über dem Horizont.';
}

// ---------- Zustand und Hinweise ----------

// Zustand der Anzeige für den Hinweis auf der Karte und die Statusleiste.
// s: { zoom, inBounds (Kartenausschnitt schneidet das Schweizer Rechteck), timeOk, timeError, night (Sonne in der Kartenmitte unter dem Horizont), pending, errors, withData, noData }.
// Ergebnis { id: 'outside' | 'zoom' | 'time' | 'loading' | 'error' | 'partial' | 'night' | 'ok', text }.
export function viewStatus(s) {
  if (!s.inBounds) return { id: 'outside', text: OUTSIDE_TEXT };
  if (s.zoom < MIN_ZOOM) return { id: 'zoom', text: 'Sonne und Schatten erscheinen ab Zoomstufe ' + MIN_ZOOM + '. Bitte weiter hineinzoomen.' };
  if (!s.timeOk) return { id: 'time', text: (s.timeError || 'Datum oder Uhrzeit ungültig.') + ' Solange zeigt der Layer nichts.' };
  if (s.pending > 0) return { id: 'loading', text: 'Höhendaten werden geladen …' };
  if (s.errors > 0) return { id: 'error', text: 'Höhendaten von swisstopo nicht abrufbar. Die Schattenfläche ist unvollständig. Später erneut versuchen.' };
  if (s.withData === 0 && s.noData > 0) return { id: 'outside', text: OUTSIDE_TEXT };
  if (s.noData > 0) return { id: 'partial', text: 'Teile dieses Ausschnitts liegen außerhalb der Schweiz. Dort zeigt der Layer nichts: Die Quelle swissALTI3D deckt nur die Schweiz ab.' };
  if (s.night) return { id: 'night', text: 'Zu dieser Zeit steht die Sonne unter dem Horizont: Die ganze Fläche ist Nacht.' };
  return { id: 'ok', text: '' };
}

// Eintrag der Datenstatus-Leiste: { state, text } (Zustände wie status_bar.js). when: Zeitangabe wie "am 05.12.2026 um 12:00".
export function statusEntry(id, when) {
  if (id === 'loading') return { state: 'loading', text: 'Höhendaten werden geladen …' };
  if (id === 'error') return { state: 'error', text: 'Höhendaten nicht abrufbar' };
  if (id === 'outside' || id === 'partial') return { state: 'limited', text: 'nur Schweiz (swissALTI3D)' };
  if (id === 'zoom') return { state: 'limited', text: 'sichtbar ab Zoomstufe ' + MIN_ZOOM };
  if (id === 'time') return { state: 'limited', text: 'Datum oder Uhrzeit ungültig' };
  var base = 'berechnet' + (when ? ' ' + when : '') + ', Raster ' + GRID_M + ' m, ohne Bewölkung und Fernschatten';
  return { state: 'ok', text: id === 'night' ? base + ' (Nacht)' : base };
}
