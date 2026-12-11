// Karte und gemeinsame Bausteine: Leaflet-Karte, Kachelebenen, Ebenengruppen,
// Warnhinweise sowie die gemeinsam genutzten Seitenelemente.
// Kartenstil, Ebenen und Legenden bedient ausschließlich das Bedienfeld "Karten & Layer" (js/layers.js).
// Leaflet (`L`) wird vorher über vendor/leaflet/leaflet.js global geladen.

import { esc } from './html.js';
import { isWinterSeason } from './avalanche_logic.js';
export { esc };   // gemeinsame Maskierung, liegt in html.js, damit reine Module sie ohne Karte nutzen können

export var map = L.map('map', { zoomControl: true }).setView([47.2, 11.4], 10);
// Maßstab (UX8): metrisch, unter den Zoomknöpfen oben links. Dort stehen weder Dock noch Legende noch Routenmenü, und die Spalte rückt im
// Layout mit schwebenden Karten schon neben die Seitenleiste (style.css). Stil über Tokens, Breite begrenzt für kleine Bildschirme.
export var scaleControl = L.control.scale({ position: 'topleft', metric: true, imperial: false, maxWidth: 100 }).addTo(map);

// ---------- Gemeinsame Hilfen ----------
export var el = {
  list: document.getElementById('list'),
  status: document.getElementById('status'),
  wx: document.getElementById('wx')
};

export function setStatus(msg, isErr) {
  el.status.textContent = msg;
  el.status.className = 'status' + (isErr ? ' err' : '');
}

// ---------- Warnhinweise ----------
var warnEl = document.getElementById('warn');
var warnings = {};
export function warn(key, msg) {
  warnings[key] = msg;
  warnEl.innerHTML = Object.keys(warnings).map(function (k) { return '<div>' + esc(warnings[k]) + '</div>'; }).join('');
  warnEl.hidden = false;
}
export function unwarn(key) {
  delete warnings[key];
  warnEl.innerHTML = Object.keys(warnings).map(function (k) { return '<div>' + esc(warnings[k]) + '</div>'; }).join('');
  warnEl.hidden = !Object.keys(warnings).length;
}
export var FILE_HINT = location.protocol === 'file:'
  ? ' Die Seite wurde als lokale Datei geöffnet. Dabei blockiert der Browser das Laden von Daten und Kartenkacheln. Bitte die Seite über ihre Internetadresse (GitHub Pages) öffnen.'
  : '';

// ---------- Kachelebenen ----------
var tileErrors = 0, tileOk = 0;
export var osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 18, className: 'mr-basemap mr-basemap--osm',   // Klassen nur für die gedämpfte Kartenoptik (D12, style.css)
  attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).on('tileerror', function () {
  tileErrors++;
  if (tileErrors >= 3 && tileOk === 0) warn('tiles', 'Die Kartenkacheln von OpenStreetMap lassen sich nicht laden (z. B. 403 „Access blocked“). OpenStreetMap verlangt eine Herkunftsangabe der Seite.' + FILE_HINT);
}).on('tileload', function () {
  tileOk++;
  if (tileOk === 1) unwarn('tiles');
}).addTo(map);
export var topo = L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
  maxZoom: 17, subdomains: 'abc', className: 'mr-basemap mr-basemap--topo',
  attribution: 'Kartendaten © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, SRTM | Darstellung © <a href="https://opentopomap.org">OpenTopoMap</a> (CC-BY-SA)'
});

// Outdoorkarte (UX7b): Freemap Outdoor (OSM-Daten, Höhenlinien, Wanderwege), Kachelvorlage ohne Endung.
// Zoombereich ist nicht dokumentiert: nativ bis 18, darüber wird vergrößert. Kartografie CC BY-SA 2.0, Daten ODbL.
export var freemap = L.tileLayer('https://outdoor.tiles.freemap.sk/{z}/{x}/{y}', {
  maxZoom: 19, maxNativeZoom: 18, className: 'mr-basemap mr-basemap--freemap',
  attribution: 'Kartendaten © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>-Mitwirkende | Kartenbild © <a href="https://www.freemap.sk/" target="_blank" rel="noopener">Freemap Slovakia</a> (CC-BY-SA 2.0)'
});

// Schummerung Österreich (UX7a): basemap.at Gelände, graue JPEG-Kacheln, Zoom 0 bis 17 (1 m), nur Österreich mit Randgebieten.
// Die Kachel ist undurchsichtig; als Layer über der Basiskarte wirkt sie per Multiplikation (style.css), also als Schattierung.
// Die Grenzen verhindern Anfragen außerhalb des Abdeckungsgebiets; über Zoom 17 wird die Kachel vergrößert (maxNativeZoom).
export var reliefAt = L.tileLayer('https://maps.wien.gv.at/basemap/bmapgelaende/grau/google3857/{z}/{y}/{x}.jpeg', {
  minZoom: 6, maxZoom: 18, maxNativeZoom: 17, opacity: 0.7, className: 'mr-relief',
  bounds: [[46.36, 8.78], [49.04, 17.5]],
  attribution: 'Datenquelle: <a href="https://basemap.at" target="_blank" rel="noopener">basemap.at</a>'
});

// basemap.at (UX7f): amtliche Karte, Luftbild und Oberflächenschummerung; WMTS google3857, gleicher Host und gleiche Grenzen wie die Schummerung oben.
// Alle drei Quellen decken nur Österreich mit Randgebieten ab; außerhalb bleibt die Karte leer (kein Fehler). Namensnennung „Datenquelle: basemap.at“ (CC BY 4.0).
var AT_BOUNDS = [[46.36, 8.78], [49.04, 17.5]];
var AT_ATTR = 'Datenquelle: <a href="https://basemap.at" target="_blank" rel="noopener">basemap.at</a>';
export var basemapAt = L.tileLayer('https://maps.wien.gv.at/basemap/bmaphidpi/normal/google3857/{z}/{y}/{x}.jpeg', {
  minZoom: 6, maxZoom: 20, maxNativeZoom: 19, bounds: AT_BOUNDS, className: 'mr-basemap mr-basemap--at', attribution: AT_ATTR
});
export var orthoAt = L.tileLayer('https://maps.wien.gv.at/basemap/bmaporthofoto30cm/normal/google3857/{z}/{y}/{x}.jpeg', {
  minZoom: 6, maxZoom: 20, maxNativeZoom: 19, bounds: AT_BOUNDS, className: 'mr-basemap mr-basemap--ortho', attribution: AT_ATTR
});
// Oberfläche (Bäume und Gebäude) wie die Schummerung als Layer mit Multiplikation über der Basiskarte
export var surfaceAt = L.tileLayer('https://maps.wien.gv.at/basemap/bmapoberflaeche/grau/google3857/{z}/{y}/{x}.jpeg', {
  minZoom: 6, maxZoom: 18, maxNativeZoom: 17, opacity: 0.7, className: 'mr-relief', bounds: AT_BOUNDS, attribution: AT_ATTR
});

// ---------- Ebenengruppen ----------
export var layerGroup = L.layerGroup().addTo(map);
export var protectedAreasLayer = L.layerGroup().addTo(map);
export var routeLayer = L.layerGroup().addTo(map);   // eigene GPX-Route (js/route.js), erst nach dem Laden einer Datei im Bedienfeld angemeldet
// November bis Mai beim Start eingeblendet (ENT-1), sonst ausgeblendet; lädt beim Einblenden bzw. sofort, Wahl gilt nur für die Sitzung (E8)
export var avalancheLayer = L.layerGroup();
if (isWinterSeason(new Date())) avalancheLayer.addTo(map);
