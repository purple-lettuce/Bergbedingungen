// Datenstatus-Leiste unter dem Header: je Quelle ein Punkt (Zustand), der Name und ein kurzer Text mit echten Werten.
// Die Module melden ihren Zustand mit setSourceStatus(); Text und Zustand kommen aus status_bar_logic.js.
// Es gibt keine Standardwerte: ein Eintrag zeigt nur "wird geladen", "noch nicht geladen" oder das, was ein Modul gemeldet hat.

var SOURCES = [
  { id: 'closures', name: 'Sperrungen & Hinweise', state: 'loading', text: 'wird geladen …' },
  { id: 'protectedAreas', name: 'Schutzgebiete', state: 'loading', text: 'wird geladen …' },
  // Die Lawinenlage lädt erst beim ersten Einblenden der Ebene (js/avalanche.js), vorher gibt es keinen Status.
  { id: 'avalanche', name: 'Lawinenlage', state: 'unavailable', text: 'wird beim Einblenden geladen' },
  { id: 'weather', name: 'Wetter', state: 'loading', text: 'wird geladen …' },
  // Die Route gibt es nur nach dem Laden einer GPX-Datei (js/route.js); ohne Route ist der Eintrag verborgen (Zustand 'none').
  { id: 'route', name: 'Route', state: 'none', text: '' },
  // Sonne und Schatten (js/route_sun_view.js, RI15j): verborgen, bis auf einer Route berechnet wird.
  { id: 'sun', name: 'Sonne und Schatten', state: 'none', text: '' },
  // Hangneigung als Kartenlayer (js/slope_layer.js, CT-3a): verborgen, solange der Layer ausgeschaltet ist.
  { id: 'slope', name: 'Hangneigung', state: 'none', text: '' },
  // Sonne und Schatten als Kartenlayer (js/sun_layer.js, CT-3b): verborgen, solange der Layer ausgeschaltet ist.
  { id: 'sunmap', name: 'Sonne und Schatten (Karte)', state: 'none', text: '' },
  // Höhenmodell (js/dem.js): verborgen, bis die erste Höhe angefragt wurde.
  { id: 'dem', name: 'Höhenmodell', state: 'none', text: '' }
];
var STATE_WORD = { ok: 'geladen', limited: 'eingeschränkt', unavailable: 'nicht verfügbar', error: 'Fehler', loading: 'lädt' };
var rows = {};

// Die Leiste ist einzeilig und scrollt seitlich (style.css), ohne sichtbare Scrollleiste, damit ihre Höhe nie springt. Ein senkrechtes Mausrad
// scrollt sie deshalb seitlich, solange sie überläuft; Wischen und Pfeiltasten (die Leiste ist fokussierbar) scrollen ohnehin.
function bindScroll(bar) {
  if (!bar) return;
  bar.addEventListener('wheel', function (ev) {
    if (bar.scrollWidth <= bar.clientWidth + 1 || Math.abs(ev.deltaY) <= Math.abs(ev.deltaX)) return;
    var max = bar.scrollWidth - bar.clientWidth;
    if ((ev.deltaY < 0 && bar.scrollLeft <= 0) || (ev.deltaY > 0 && bar.scrollLeft >= max - 1)) return;   // am Rand: das Rad gehört wieder der Seite
    bar.scrollLeft = Math.max(0, Math.min(max, bar.scrollLeft + ev.deltaY));
    ev.preventDefault();
  }, { passive: false });
}

function build() {
  var list = document.getElementById('statusbar-list');
  if (!list) return;
  bindScroll(list.closest('.mr-statusbar'));
  SOURCES.forEach(function (s) {
    var li = document.createElement('li');
    li.className = 'mr-statusbar__item';
    var dot = document.createElement('span'); dot.className = 'mr-statusbar__dot'; dot.setAttribute('aria-hidden', 'true');
    var name = document.createElement('span'); name.className = 'mr-label mr-statusbar__name'; name.textContent = s.name;
    var state = document.createElement('span'); state.className = 'mr-visually-hidden';
    var text = document.createElement('span'); text.className = 'mr-statusbar__text';
    li.append(dot, name, state, text);
    list.append(li);
    rows[s.id] = { li: li, state: state, text: text };
    setSourceStatus(s.id, s.state, s.text);
  });
}

// state: 'ok' | 'limited' | 'unavailable' | 'error' | 'loading' | 'none' (Eintrag verborgen)
export function setSourceStatus(id, state, text) {
  var r = rows[id];
  if (!r) return;
  r.li.dataset.state = state;
  r.li.hidden = state === 'none';
  r.state.textContent = ' (' + (STATE_WORD[state] || state) + '): ';
  r.text.textContent = text;
}

build();
