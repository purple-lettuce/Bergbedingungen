// Hauptnavigation (UX12, UX14): „Wetter“ im Header klappt ein Panel auf mit Ortssuche, den Knöpfen „Für Kartenmitte“ und „Mein Standort“ und der Wetterkarte (#wx).
// Die Ortssuche fragt die Open-Meteo-Ortssuche (js/geocode_logic.js) erst nach der Eingabe ab (ab 2 Zeichen, 300 ms Pause); ein Treffer setzt die Karte
// und lädt das Wetter dort. Bedienung wie die globale Suche: Pfeile wählen, Enter nimmt den gewählten (sonst den ersten) Treffer, Esc schließt.
// Der Link „Wetter“ der Startseite führt nach app.html#wetter und öffnet das Panel beim Laden.
// initWeatherMenu(map, loadWeather, options): options.fetchJson(url) ersetzt den Netzabruf (Tests), options.delay die Pause.

import { isSearchable, buildUrl, parseResults, metaText, MIN_CHARS } from './geocode_logic.js';

var ZOOM = 11;
var HINT = 'Ort eingeben (mindestens ' + MIN_CHARS + ' Zeichen).';

function node(tag, cls, text) {
  var n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

function defaultFetchJson(url, signal) {
  return fetch(url, { signal: signal }).then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  });
}

export function initWeatherMenu(map, loadWeather, options) {
  options = options || {};
  var fetchJson = options.fetchJson || defaultFetchJson;
  var delay = options.delay != null ? options.delay : 300;
  var btn = document.getElementById('menu-wx');
  var panel = document.getElementById('wx-panel');
  var input = document.getElementById('wx-q');
  var results = document.getElementById('wx-results');
  var list = document.getElementById('wx-list');
  var note = document.getElementById('wx-note');
  var wx = document.getElementById('wx');
  if (!btn || !panel || !input || !results || !list || !note) return;
  var items = [];      // sichtbare Treffer: { li, place }
  var active = -1;
  var timer = null, seq = 0, controller = null;

  function setPanel(on) {
    panel.hidden = !on;
    btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (!on) setResults(false);
  }
  function setResults(on) {
    results.hidden = !on;
    input.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (!on) setActive(-1);
  }
  function setActive(i) {
    if (items[active]) { items[active].li.classList.remove('is-active'); items[active].li.setAttribute('aria-selected', 'false'); }
    active = i;
    if (items[i]) {
      items[i].li.classList.add('is-active');
      items[i].li.setAttribute('aria-selected', 'true');
      input.setAttribute('aria-activedescendant', items[i].li.id);
      var li = items[i].li;
      if (li.offsetTop < results.scrollTop) results.scrollTop = li.offsetTop;
      else if (li.offsetTop + li.offsetHeight > results.scrollTop + results.clientHeight) results.scrollTop = li.offsetTop + li.offsetHeight - results.clientHeight;
    } else input.removeAttribute('aria-activedescendant');
  }

  function showNote(text) { list.textContent = ''; items = []; active = -1; note.textContent = text; setResults(true); }

  function showResults(places, q) {
    list.textContent = '';
    items = [];
    active = -1;
    input.removeAttribute('aria-activedescendant');
    if (!places.length) { note.textContent = 'Keine Orte für „' + q + '“ gefunden.'; setResults(true); return; }
    note.textContent = '';
    places.forEach(function (p, i) {
      var li = node('li', 'mr-search__option');
      li.id = 'wx-opt-' + i;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', 'false');
      li.append(node('span', 'mr-search__title', p.name));
      var meta = metaText(p);
      if (meta) li.append(node('span', 'mr-search__meta', meta));
      li.addEventListener('mousedown', function (ev) { ev.preventDefault(); });   // Eingabefeld behält den Fokus, bis der Treffer gewählt ist
      li.addEventListener('click', function () { choose(p); });
      list.append(li);
      items.push({ li: li, place: p });
    });
    setResults(true);
  }

  function choose(p) {
    input.value = p.name;
    setResults(false);
    map.setView([p.lat, p.lon], ZOOM);
    loadWeather(p.lat, p.lon, p.name + (p.detail ? ' (' + p.detail + ')' : ''));
  }

  function search() {
    var q = input.value.trim().replace(/\s+/g, ' ');
    if (controller) controller.abort();
    var my = ++seq;
    if (!isSearchable(q)) { showNote(HINT); return Promise.resolve(); }
    showNote('Suche …');
    controller = typeof AbortController === 'function' ? new AbortController() : null;
    return Promise.resolve().then(function () { return fetchJson(buildUrl(q), controller && controller.signal); }).then(function (doc) {
      if (my !== seq) return;
      showResults(parseResults(doc), q);
    }, function (e) {
      if (my !== seq || (e && e.name === 'AbortError')) return;
      showNote('Die Ortssuche ist gerade nicht erreichbar.');
    });
  }

  btn.addEventListener('click', function () {
    var open = panel.hidden;
    setPanel(open);
    if (open) input.focus();
  });
  input.addEventListener('input', function () {
    clearTimeout(timer);
    if (!input.value.trim()) { seq++; if (controller) controller.abort(); setResults(false); return; }
    timer = setTimeout(search, delay);
  });
  input.addEventListener('focus', function () { if (items.length && input.value.trim()) setResults(true); });
  input.addEventListener('keydown', function (ev) {
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      if (!items.length) return;
      ev.preventDefault();
      if (results.hidden) setResults(true);
      var n = items.length, next = ev.key === 'ArrowDown' ? (active + 1) % n : (active <= 0 ? n - 1 : active - 1);
      setActive(next);
    } else if (ev.key === 'Enter') {
      ev.preventDefault();
      if (items.length && !results.hidden) choose(items[active >= 0 ? active : 0].place);
      else { clearTimeout(timer); search().then(function () { if (items.length) choose(items[0].place); }); }
    } else if (ev.key === 'Escape') {
      if (!results.hidden) { setResults(false); ev.stopPropagation(); }
    }
  });
  panel.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && !ev.defaultPrevented && results.hidden) { setPanel(false); btn.focus(); }
  });
  document.addEventListener('click', function (ev) {
    if (!results.hidden && !results.contains(ev.target) && ev.target !== input) setResults(false);
  });

  if (location.hash === '#wetter') { setPanel(true); input.focus(); }

  document.getElementById('wx-center').addEventListener('click', function () { var c = map.getCenter(); loadWeather(c.lat, c.lng, 'Kartenmitte'); });
  document.getElementById('wx-geo').addEventListener('click', function () {
    if (!navigator.geolocation) { wx.innerHTML = '<span class="muted">Standort wird von diesem Browser nicht unterstützt.</span>'; return; }
    navigator.geolocation.getCurrentPosition(function (p) {
      map.setView([p.coords.latitude, p.coords.longitude], 12);
      loadWeather(p.coords.latitude, p.coords.longitude, 'Mein Standort');
    }, function () { wx.innerHTML = '<span class="muted">Standort wurde nicht freigegeben.</span>'; }, { timeout: 10000 });
  });
}
