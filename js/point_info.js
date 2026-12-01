// Punktinfo (UX4a): Ein Klick auf eine freie Stelle der Karte öffnet ein Popup mit Koordinaten und Höhe des Punkts.
// Die Koordinaten erscheinen sofort, die Höhe (js/dem.js, elevationAt) wird nachgeladen und ersetzt „wird geladen …“,
// auch im Fehlerfall mit einer Meldung. Sperrungen, Schutzgebiete, Lawinenlage und Route behalten ihre Popups (Vorrang, siehe point_info_logic.js).
// Leaflet (`L`) wird vorher über vendor/leaflet/leaflet.js global geladen.

import { elevationAt } from './dem.js';
import { formatCoords, coordsCopyText, elevationView, opensPointInfo, wrapLon } from './point_info_logic.js';

function build(lat, lon) {
  var root = document.createElement('div');
  root.className = 'mr-stack mr-gap-sm mr-pointinfo';
  var kv = document.createElement('dl');
  kv.className = 'mr-kv';
  var c = formatCoords(lat, lon);
  var rows = [['Breite', c.lat], ['Länge', c.lon], ['Höhe', '']];
  var dds = rows.map(function (r) {
    var dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = r[0]; dd.textContent = r[1];
    kv.append(dt, dd);
    return dd;
  });
  var note = document.createElement('p');
  note.className = 'mr-text-muted mr-text-sm mr-m-0';
  var copy = document.createElement('button');
  copy.type = 'button';
  copy.textContent = 'Koordinaten kopieren';
  var live = document.createElement('p');
  live.className = 'mr-text-muted mr-text-sm mr-m-0';
  live.setAttribute('role', 'status');
  copy.addEventListener('click', function () {
    var text = coordsCopyText(lat, lon);
    var done = function (ok) { live.textContent = ok ? 'Koordinaten kopiert: ' + text : 'Kopieren nicht möglich. Koordinaten: ' + text; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
    else done(false);
  });
  root.append(kv, note, copy, live);
  return { root: root, setElevation: function (view) { dds[2].textContent = view.value; note.textContent = view.note; root.dataset.elevation = view.state; } };
}

export function initPointInfo(map) {
  var current = 0;   // nur das Ergebnis des zuletzt geöffneten Popups wird eingetragen
  map.on('click', function (ev) {
    var oe = ev.originalEvent;
    if (!opensPointInfo(oe && oe.target)) return;
    var lat = ev.latlng.lat, lon = wrapLon(ev.latlng.lng);
    var token = ++current;
    var ui = build(lat, lon);
    ui.setElevation(elevationView(null));
    var popup = L.popup({ className: 'mr-popup mr-popup--point', maxWidth: 320, minWidth: 220 }).setLatLng([lat, lon]).setContent(ui.root).openOn(map);
    elevationAt(lat, lon).then(function (res) { return res; }, function (e) { return { error: e && e.code }; }).then(function (res) {
      if (token !== current || !map.hasLayer(popup)) return;
      ui.setElevation(elevationView(res));
      popup.update();
    });
  });
}
