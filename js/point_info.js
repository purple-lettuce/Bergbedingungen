// Punktinfo (UX4a): Ein Klick auf eine freie Stelle der Karte öffnet ein Popup mit Koordinaten und Höhe des Punkts.
// Die Koordinaten erscheinen sofort, die Höhe (js/dem.js, elevationAt) und das Wetter (UX4b, dieselbe Antwort, die auch die Wetterkarte der
// Seitenleiste füllt, keine zweite Abfrage) werden nachgeladen und ersetzen „wird geladen …“, auch im Fehlerfall mit einer Meldung. Sperrungen, Schutzgebiete, Lawinenlage und Route behalten ihre Popups (Vorrang, siehe point_info_logic.js).
// Entfernung zum Standort (WEB-T4): erst auf Knopfdruck fragt die Seite den Standort ab, gespeichert wird er nicht.
// Messung (WEB-T5): „Entfernung messen ab diesem Punkt“ merkt den Startpunkt; der nächste Klick zeigt die Luftlinie und eine Linie auf der Karte, bis „Messung beenden“.
// Leaflet (`L`) wird vorher über vendor/leaflet/leaflet.js global geladen.

import { elevationAt } from './dem.js';
import { formatCoords, coordsCopyText, elevationView, weatherView, opensPointInfo, wrapLon, ownDistanceView, measureText, MEASURE_START_TEXT } from './point_info_logic.js';

// Standort für die Entfernung (WEB-T4). Liefert { lat, lon, accuracy } oder { error } mit dem Code aus point_info_logic.js.
function locateOwn() {
  return new Promise(function (resolve) {
    if (!navigator.geolocation) { resolve({ error: 'unsupported' }); return; }
    navigator.geolocation.getCurrentPosition(function (p) {
      resolve({ lat: p.coords.latitude, lon: p.coords.longitude, accuracy: p.coords.accuracy });
    }, function (e) { resolve({ error: e.code }); }, { timeout: 10000 });
  });
}

function build(lat, lon, measure) {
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
  var wx = document.createElement('div');
  wx.className = 'mr-stack mr-gap-xs mr-divider-top mr-pointinfo__wx';
  var wxh = document.createElement('h3');
  wxh.className = 'mr-label'; wxh.textContent = 'Wetter';
  var wxb = document.createElement('div');
  wxb.className = 'mr-stack mr-gap-xs';
  wxb.setAttribute('aria-live', 'polite');
  wx.append(wxh, wxb);
  var own = document.createElement('div');
  own.className = 'mr-stack mr-gap-xs mr-divider-top';
  var locate = document.createElement('button');
  locate.type = 'button';
  locate.textContent = 'Entfernung zu meinem Standort';
  var dist = document.createElement('p');
  dist.className = 'mr-text-sm mr-m-0';
  dist.setAttribute('role', 'status');
  var privacy = document.createElement('p');
  privacy.className = 'mr-text-muted mr-text-sm mr-m-0';
  privacy.textContent = 'Der Standort wird nur für diese Berechnung abgefragt und von Mountain Radar nicht gespeichert.';
  locate.addEventListener('click', function () {
    dist.textContent = ownDistanceView(null, lat, lon).text;
    locateOwn().then(function (res) { dist.textContent = ownDistanceView(res, lat, lon).text; });
  });
  own.append(locate, dist, privacy);
  var meas = document.createElement('div');
  meas.className = 'mr-stack mr-gap-xs mr-divider-top';
  var mtext = document.createElement('p');
  mtext.className = 'mr-text-sm mr-m-0';
  mtext.setAttribute('role', 'status');
  var mbegin = document.createElement('button');
  mbegin.type = 'button';
  var mend = document.createElement('button');
  mend.type = 'button';
  mend.textContent = 'Messung beenden';
  // from: Startpunkt der Messung oder null. Ist dieser Punkt selbst der Startpunkt, bleiben nur der Hinweis und „Messung beenden“.
  function showMeasure(from) {
    var isStart = !!from && from.lat === lat && from.lon === lon;
    mtext.textContent = !from ? '' : isStart ? MEASURE_START_TEXT : measureText(from, lat, lon);
    mbegin.hidden = isStart;
    mbegin.textContent = from ? 'Neue Messung ab diesem Punkt' : 'Entfernung messen ab diesem Punkt';
    mend.hidden = !from;
  }
  mbegin.addEventListener('click', function () { measure.begin(lat, lon); showMeasure({ lat: lat, lon: lon }); });
  mend.addEventListener('click', function () { measure.end(); showMeasure(null); });
  showMeasure(measure.from);
  meas.append(mtext, mbegin, mend);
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
  root.append(kv, note, wx, own, meas, copy, live);
  var ncEl = null;
  function setNowcast(sum) { if (!ncEl || !sum || sum.state === 'unknown') return; ncEl.hidden = false; ncEl.dataset.nowcast = sum.state; ncEl.textContent = sum.text; }
  function setWeather(view) {
    root.dataset.weather = view.state;
    wxb.textContent = '';
    if (view.state !== 'ok') { var m = document.createElement('p'); m.className = 'mr-text-muted mr-text-sm mr-m-0'; m.textContent = view.text; wxb.append(m); return; }
    var now = document.createElement('p');
    now.className = 'mr-m-0';
    var t = document.createElement('b'); t.textContent = view.temp;
    now.append(t, view.desc ? ' · ' + view.desc : '');
    var dl = document.createElement('dl'); dl.className = 'mr-kv';
    view.rows.forEach(function (r) { var dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = r[0]; dd.textContent = r[1]; dl.append(dt, dd); });
    wxb.append(now, dl);
    if (view.stand) { var s = document.createElement('p'); s.className = 'mr-text-muted mr-text-sm mr-m-0'; s.textContent = view.stand + ' · ' + view.source; wxb.append(s); }
    var nc = document.createElement('p'); nc.className = 'mr-text-sm mr-m-0'; nc.hidden = true; nc.dataset.nowcast = ''; wxb.append(nc); ncEl = nc;
  }
  return { root: root, setWeather: setWeather, setNowcast: setNowcast, setElevation: function (view) { dds[2].textContent = view.value; note.textContent = view.note; root.dataset.elevation = view.state; } };
}

// loadWeather(lat, lon): lädt das Wetter für die Wetterkarte und liefert die Vorhersage (oder null). Es wird bei jedem Klick aufgerufen,
// auch wenn ein Sperrungs-, Schutzgebiets-, Lawinen- oder Routen-Popup Vorrang hat (die Wetterkarte folgt wie früher jedem Klick).
export function initPointInfo(map, loadWeather) {
  var current = 0;   // nur das Ergebnis des zuletzt geöffneten Popups wird eingetragen
  var from = null, line = null;   // Messung (WEB-T5): Startpunkt und Linie vom Startpunkt zum letzten Klick, bleiben bis „Messung beenden“
  function clearLine() { if (line) { map.removeLayer(line); line = null; } }
  function beginMeasure(lat, lon) { from = { lat: lat, lon: lon }; clearLine(); }
  function endMeasure() { from = null; clearLine(); }
  map.on('click', function (ev) {
    if (document.body.classList.contains('mr-planning')) return;   // Tourenplaner (TP-1): Klicks setzen Wegpunkte, kein Popup und keine Wetterabfrage
    var oe = ev.originalEvent;
    var lat = ev.latlng.lat, lon = wrapLon(ev.latlng.lng);
    var weather = loadWeather ? loadWeather(lat, lon) : Promise.resolve(null);
    if (!opensPointInfo(oe && oe.target)) return;
    var token = ++current;
    var ui = build(lat, lon, { from: from, begin: beginMeasure, end: endMeasure });
    clearLine();
    if (from && (from.lat !== lat || from.lon !== lon)) line = L.polyline([[from.lat, from.lon], [lat, lon]], { className: 'mr-measure-line', dashArray: '6 6', interactive: false }).addTo(map);
    ui.setElevation(elevationView(null));
    ui.setWeather(weatherView(null));
    var popup = L.popup({ className: 'mr-popup mr-popup--point', maxWidth: 320, minWidth: 220 }).setLatLng([lat, lon]).setContent(ui.root).openOn(map);
    function fill(apply) { return function (res) { if (token !== current || !map.hasLayer(popup)) return; apply(res); popup.update(); }; }
    elevationAt(lat, lon).then(function (res) { return res; }, function (e) { return { error: e && e.code }; })
      .then(fill(function (res) { ui.setElevation(elevationView(res)); }));
    Promise.resolve(weather).then(function (d) { return d || false; }, function () { return false; })
      .then(fill(function (d) {
        ui.setWeather(weatherView(d));
        if (d && d.nowcast) d.nowcast.then(fill(function (sum) { ui.setNowcast(sum); }));   // Nowcast (UX10b) kommt später und blockiert das Wetter nicht
      }));
  });
}
