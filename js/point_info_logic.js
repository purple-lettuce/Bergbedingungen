// Punktinfo (UX4a): reine Logik für das Klick-Popup, ohne Karte und Oberfläche.
// Koordinaten als Dezimalgrad, Höhentexte mit Hinweis auf Art und Quelle des Höhenwerts, Regel, welche Klicks ein Punktinfo-Popup öffnen.

import { ERR_TEXT } from './dem_logic.js';
import { WX_CODES, weatherSourceLine } from './weather_api.js';
import { haversine } from './geo.js';

export var DECIMALS = 5;   // etwa 1 m; mehr Stellen täuschen eine Genauigkeit vor, die der Klick nicht hat

// Länge in den Bereich -180 bis 180 bringen (Leaflet liefert beim Klick auf eine Kartenkopie der Welt Werte darüber hinaus)
export function wrapLon(lon) {
  var x = ((lon + 180) % 360 + 360) % 360 - 180;
  return x === -180 && lon > 0 ? 180 : x;
}

function de(n) { return n.toFixed(DECIMALS).replace('.', ','); }

// { lat, lon, text } für die Anzeige: „47,26543° N“, „11,39485° O“ (Himmelsrichtung nach deutschem Brauch Ost = O)
export function formatCoords(lat, lon) {
  var lo = wrapLon(lon);
  var a = de(Math.abs(lat)) + '° ' + (lat >= 0 ? 'N' : 'S');
  var b = de(Math.abs(lo)) + '° ' + (lo >= 0 ? 'O' : 'W');
  return { lat: a, lon: b, text: a + ', ' + b };
}

// Text für die Zwischenablage: „47.26543, 11.39485“ (Punkt als Dezimaltrennzeichen, in Karten-Apps und Suchfeldern direkt einfügbar)
export function coordsCopyText(lat, lon) {
  return lat.toFixed(DECIMALS) + ', ' + wrapLon(lon).toFixed(DECIMALS);
}

function meters(n) { return Math.round(n).toLocaleString('de-DE') + ' m'; }

// Anzeige der Höhe. Eingabe: Ergebnis von elevationAt ({ ele, source, kind }) oder { error: Code | Meldung } oder null (wird geladen).
// Ausgabe: { state: 'loading' | 'ok' | 'none' | 'error', value, note }
export function elevationView(res) {
  if (!res) return { state: 'loading', value: 'wird geladen …', note: '' };
  if (res.error) {
    var why = ERR_TEXT[res.error];
    return { state: 'error', value: 'nicht verfügbar', note: why ? 'Höhe nicht verfügbar: ' + why + '.' : 'Höhe nicht verfügbar.' };
  }
  if (res.ele == null || !isFinite(res.ele)) return { state: 'none', value: 'nicht verfügbar', note: 'Das Höhenmodell hat an dieser Stelle keinen Wert.' };
  if (res.source === 'terrain') {
    return { state: 'ok', value: meters(res.ele), note: 'Modellhöhe aus der Ersatzquelle AWS Terrain Tiles (gröber als Copernicus GLO-30); kann von der Höhe vor Ort deutlich abweichen.' };
  }
  return { state: 'ok', value: meters(res.ele), note: 'Modellhöhe Copernicus GLO-30 (Oberflächenmodell, ca. 30 m Raster, inklusive Bewuchs und Gebäude); kann von der Gipfelhöhe oder der Höhe vor Ort abweichen.' };
}

function round(n, unit) { return n == null || !isFinite(n) ? '–' : Math.round(n) + unit; }

// Anzeige des Wetters (UX4b) aus der Antwort von loadWeather/parseForecast. Nur vorhandene Werte, fehlende als „–“ (Regeln WEB-T7).
// Eingabe: Vorhersage-Objekt, null = wird geladen, false = Abruf fehlgeschlagen. Ausgabe: { state, temp, desc, rows: [[Beschriftung, Wert]], stand, text }
export function weatherView(d) {
  if (d === null || d === undefined) return { state: 'loading', text: 'Wetter wird geladen …', rows: [] };
  if (d === false) return { state: 'error', text: 'Wetterdaten sind gerade nicht abrufbar.', rows: [] };
  var fl = d.freezingLevel;
  var level = function (v) { return v == null || !isFinite(v) ? '–' : Math.round(v / 10) * 10 + ' m'; };
  var precip = d.precipitation == null || !isFinite(d.precipitation) ? '–' : d.precipitation.toFixed(1).replace('.', ',') + ' mm';
  return {
    state: 'ok',
    temp: round(d.temperature, ' °C'),
    desc: WX_CODES[d.code] || '',
    rows: [
      ['Gefühlt', round(d.apparent, ' °C')],
      ['Wind / Böen', d.wind == null && d.gust == null ? '–' : round(d.wind, '') + ' / ' + round(d.gust, '') + ' km/h'],
      ['Niederschlag', precip],
      ['Nullgradgrenze', level(fl)]
    ].concat(d.source === 'geosphere' ? [['Schneefallgrenze', level(d.snowfallLevel)]] : []),   // die Schneefallgrenze gibt es nur beim GeoSphere-Modell; sie ist nie die Nullgradgrenze (E29)
    stand: typeof d.time === 'string' && d.time.length >= 16 ? 'Stand ' + d.time.slice(11, 16) + ' Uhr' : '',
    source: weatherSourceLine(d),
    text: ''
  };
}

// Entfernung als Text (WEB-T4): unter 1000 m in Metern, darunter bis 10 km mit einer Nachkommastelle, danach ganze Kilometer.
export function distanceText(m) {
  if (m == null || !isFinite(m) || m < 0) return '–';
  var r = Math.round(m);
  if (r < 1000) return r + ' m';
  if (m < 10000) return (m / 1000).toFixed(1).replace('.', ',') + ' km';
  return Math.round(m / 1000).toLocaleString('de-DE') + ' km';
}

// Messung zwischen zwei Punkten (WEB-T5): Luftlinie vom Startpunkt { lat, lon } zum angeklickten Punkt.
export var MEASURE_START_TEXT = 'Startpunkt gesetzt. Klicke auf der Karte auf den zweiten Punkt.';

export function measureText(from, lat, lon) {
  return 'Luftlinie zum Startpunkt: ' + distanceText(haversine(from, { lat: lat, lon: wrapLon(lon) }));
}

var GEO_ERR_TEXT = {
  1: 'Standort wurde nicht freigegeben.',
  2: 'Standort gerade nicht verfügbar.',
  3: 'Standort nicht rechtzeitig ermittelt. Erneut versuchen.',
  unsupported: 'Standort wird von diesem Browser nicht unterstützt.'
};

// Entfernung zum Standort (WEB-T4), Luftlinie. Eingabe: Ortung { lat, lon, accuracy } (accuracy in Metern, optional), { error: Code }
// (Code wie GeolocationPositionError: 1 verweigert, 2 nicht verfügbar, 3 Zeitüberschreitung; oder 'unsupported') oder null (läuft).
// Ausgabe: { state: 'loading' | 'ok' | 'error', text }. Die Genauigkeit des Standorts steht daneben, damit eine ungefähre Angabe ungefähr wirkt.
export function ownDistanceView(res, lat, lon) {
  if (!res) return { state: 'loading', text: 'Standort wird ermittelt …' };
  if (res.error) return { state: 'error', text: GEO_ERR_TEXT[res.error] || 'Standort nicht verfügbar.' };
  var m = haversine({ lat: res.lat, lon: res.lon }, { lat: lat, lon: wrapLon(lon) });
  var acc = res.accuracy != null && isFinite(res.accuracy) ? ' (Standort auf ±' + distanceText(res.accuracy) + ' genau)' : '';
  return { state: 'ok', text: 'Luftlinie ' + distanceText(m) + acc };
}

// Soll ein Klick ein Punktinfo-Popup öffnen? Nicht, wenn er eine Sperrung, ein Schutzgebiet, die Lawinenlage oder die Route trifft:
// deren Popups haben Vorrang (Elemente mit Klasse leaflet-interactive). `target` ist das Ziel des Klicks (DOM-Element) oder null.
export function opensPointInfo(target) {
  var el = target;
  while (el && el.nodeType === 1) {
    if (el.classList && (el.classList.contains('leaflet-interactive') || el.classList.contains('leaflet-popup') || el.classList.contains('leaflet-control'))) return false;
    el = el.parentNode;
  }
  return true;
}
