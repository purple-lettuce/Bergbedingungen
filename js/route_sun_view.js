// "Sonne und Schatten" (RI15j): Block in der Routenansicht mit Datum, Uhrzeit oder Zeitfenster, Zeitzone, Abschnittsliste (sonnig, gemischt, schattig, Nacht) und dem
// dauerhaften Hinweis. Die Berechnung (RI15i) startet erst auf Knopfdruck: das gemeinsame Streckenraster (TV-3, route_grid.js) lädt Kacheln des Höhenmodells (viele Abrufe bei langen Routen). Danach ändern
// Datum und Uhrzeit das Ergebnis sofort, ohne neuen Abruf (sunFromAspect). Mit gesetzter Tourzeit (TV-2, setSunTourTime) entfällt die eigene Zeitwahl: je Probe gilt die Uhrzeit des Kilometers (opts.etaAt). Das Ergebnis geht zusätzlich an das Höhenprofil (onResult), das es als schaltbares Band
// zeigt. Zustand und Fehler gehen an die Datenstatus-Leiste (onStatus). Texte und Einteilung: route_sun_view_logic.js. Texte aus Daten gelangen nur über textContent in die Seite.

import { elevationsAlong as demElevationsAlong } from './dem.js';
import { getGrid } from './route_grid.js';
import { sunFromAspect, parseQuery } from './route_sun_logic.js';
import { TITLE, HINT, MODES, TOUR_FIELDS_NOTE, buildView, defaultInput, toQuery, tourQuery, tourOptions, timeZoneFor, timeZoneText } from './route_sun_view_logic.js';

var box = null, form = null, out = null, tzNote = null, route = null, token = 0, state = 'idle', aspect = null, result = null, input = null, bandOn = true, inputError = '';
var onResult = null, onStatus = null, onSection = null, along = demElevationsAlong, clock = Date.now, uid = 0;
var tourTime = null, seg = null, row = null, tourNote = null;
var fields = {};

function el(tag, cls, text) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

function swatch(id) { return el('span', 'mr-slope-sw mr-sunshade-sw mr-sunshade--' + id); }

function field(label, type, value, name) {
  var wrap = el('label', 'mr-sun__field'), inp = el('input');
  inp.type = type; inp.value = value; inp.dataset.field = name;
  wrap.append(el('span', 'mr-text-muted mr-text-sm', label), inp);
  fields[name] = { wrap: wrap, input: inp };
  return wrap;
}

function readInput() {
  var next = { date: fields.date.input.value, mode: input.mode, time: fields.time.input.value, from: fields.from.input.value, to: fields.to.input.value };
  var checked = form.querySelector('input[name="' + form.dataset.mode + '"]:checked');
  if (checked) next.mode = checked.value;
  input = next;
}

function showFields() {
  var w = input.mode === 'window', tour = !!tourQuery(tourTime);
  fields.time.wrap.hidden = w;
  fields.from.wrap.hidden = !w;
  fields.to.wrap.hidden = !w;
  seg.hidden = tour;
  row.hidden = tour;
  tourNote.hidden = !tour;
}

// Anfrage und Optionen für sunFromAspect: mit gültiger Tourzeit Startzeitpunkt und Uhrzeit je Kilometer, sonst die Eingabe des Formulars.
function request() {
  var tq = tourQuery(tourTime);
  return tq ? { query: tq, opts: tourOptions(tourTime) } : { query: toQuery(input), opts: null };
}

function updateZone() { tzNote.textContent = timeZoneText(tourTime && tourTime.ok ? tourTime.timeZone : timeZoneFor(input)); }

function publish() {
  var shown = state === 'done' && result && result.ok && bandOn ? result : null;
  if (onResult) onResult(shown);
  if (onSection) onSection(null);
}

function status() { if (onStatus) onStatus(state, result); }

// Eingabeformular: Datum, Wahl Uhrzeit oder Zeitfenster, Zeitzone und Hinweis. Es bleibt beim Rechnen stehen, damit der Fokus nicht verloren geht.
function buildForm() {
  fields = {};
  form = el('div', 'mr-stack mr-gap-xs mr-sun__form');
  form.dataset.mode = 'sun-mode-' + (++uid);
  seg = el('div', 'mr-segment');
  seg.setAttribute('role', 'radiogroup');
  seg.setAttribute('aria-label', 'Uhrzeit oder Zeitfenster');
  MODES.forEach(function (m) {
    var lab = el('label', 'mr-segment__opt'), r = el('input'), t = el('span', null, m.label);
    r.type = 'radio'; r.name = form.dataset.mode; r.value = m.id; r.checked = input.mode === m.id;
    lab.append(r, t);
    seg.append(lab);
  });
  row = el('div', 'mr-sun__fields');
  row.append(field('Datum', 'date', input.date, 'date'), field('Uhrzeit', 'time', input.time, 'time'), field('Von', 'time', input.from, 'from'), field('Bis', 'time', input.to, 'to'));
  tourNote = el('p', 'mr-text-sm mr-m-0', TOUR_FIELDS_NOTE);
  tourNote.dataset.role = 'tour-note';
  tzNote = el('p', 'mr-text-muted mr-text-sm mr-m-0');
  tzNote.dataset.role = 'timezone';
  var hint = el('p', 'mr-text-sm mr-m-0 mr-sun__hint', HINT);
  hint.dataset.role = 'hint';
  form.append(seg, row, tourNote, tzNote, hint);
  form.addEventListener('change', function () {
    readInput();
    showFields();
    updateZone();
    inputError = '';
    if (state === 'done') recalc(); else render();
  });
  showFields();
  updateZone();
}

function item(view) {
  var li = el('li', 'mr-saved__item mr-stack mr-gap-xs');
  li.dataset.sunState = view.state;
  var head = el('div', 'mr-summary__head'), name = el('span', 'mr-ctx__head');
  name.append(swatch(view.id), el('span', 'mr-saved__name', view.title));
  head.append(name, el('span', 'mr-summary__km mr-tabular', view.range));
  li.append(head);
  view.lines.forEach(function (t) { li.append(el('span', 'mr-text-muted mr-text-sm', t)); });
  if (onSection) {
    var b = el('button', null, 'Auf der Karte zeigen');
    b.type = 'button';
    b.setAttribute('aria-label', view.title + ', ' + view.range + ', auf der Karte zeigen');
    b.addEventListener('click', function () { onSection(view); });
    li.append(b);
  }
  return li;
}

function render() {
  var view = buildView(state, result);
  out.replaceChildren();
  out.append(el('p', state === 'done' && result && result.ok && view.items.length ? 'mr-m-0' : 'mr-text-muted mr-text-sm mr-m-0', inputError || view.headline));
  if (state === 'idle') view.notes.forEach(function (t) { out.append(el('p', 'mr-text-muted mr-text-sm mr-m-0', t)); });
  if (view.canCompute) {
    var b = el('button', null, state === 'idle' ? 'Sonne und Schatten berechnen' : 'Erneut versuchen');
    b.type = 'button';
    b.dataset.role = 'compute';
    b.addEventListener('click', compute);
    out.append(b);
  }
  if (view.shares.length) {
    var legend = el('ul', 'mr-slope__shares');
    legend.setAttribute('aria-label', 'Strecke je Zustand');
    view.shares.forEach(function (s) {
      if (!s.count && s.key !== 'sun' && s.key !== 'mixed' && s.key !== 'shade') return;
      var li = el('li', 'mr-slope__share' + (s.count ? '' : ' mr-text-muted'));
      li.append(swatch(s.id), el('span', 'mr-text-sm', s.label + ': ' + s.text));
      legend.append(li);
    });
    out.append(legend);
  }
  if (state === 'done' && result && result.ok && view.items.length) {
    var sw = el('label', 'mr-switch'), cb = el('input');
    cb.type = 'checkbox'; cb.setAttribute('role', 'switch'); cb.checked = bandOn; cb.dataset.role = 'band';
    cb.addEventListener('change', function () { bandOn = cb.checked; publish(); });
    sw.append(cb, el('span', 'mr-switch__track'), el('span', 'mr-switch__text', 'Band im Höhenprofil zeigen'));
    sw.querySelector('.mr-switch__track').setAttribute('aria-hidden', 'true');
    out.append(sw);
    var list = el('ul', 'mr-saved mr-sun__list');
    view.items.forEach(function (it) { list.append(item(it)); });
    out.append(list);
  }
  if (state === 'done') {
    view.notes.forEach(function (t) { out.append(el('p', 'mr-text-muted mr-text-sm mr-m-0', t)); });
    view.details.forEach(function (t) { out.append(el('p', 'mr-text-muted mr-text-sm mr-m-0', t)); });
    var m = el('p', 'mr-text-muted mr-text-sm mr-m-0'), a = el('a', null, view.method.text);
    a.href = view.method.url;
    a.target = '_blank';
    a.rel = 'noopener';
    m.append('Methode: ', a);
    out.append(m);
  }
}

// Rechnet aus dem vorhandenen Ergebnis der Exposition (kein Abruf) für die aktuelle Eingabe.
function recalc() {
  var req = request();
  result = sunFromAspect(aspect, req.query, req.opts);
  publish();
  status();
  render();
}

function compute() {
  if (!route || state === 'loading') return;
  var q = parseQuery(request().query);
  if (!q.ok) { inputError = q.error; render(); return; }   // ungültige Eingabe: kein Abruf
  inputError = '';
  var mine = ++token;
  state = 'loading';
  result = null;
  publish();
  status();
  render();
  getGrid(route, along).then(function (grid) {
    if (mine !== token) return;
    aspect = grid.aspectResult;
    state = 'done';
    recalc();
  }, function (err) {
    if (mine !== token) return;
    console.error('Fehler bei Sonne und Schatten entlang der Route', err);
    state = 'failed';
    aspect = null;
    result = null;
    publish();
    status();
    render();
  });
}

// opts.onResult(Ergebnis | null): Ergebnis für das Band im Höhenprofil (null, solange nichts berechnet ist oder das Band ausgeschaltet ist);
// opts.onStatus(Zustand, Ergebnis): für die Datenstatus-Leiste; opts.onSection({ fromKm, toKm } | null): Abschnitt auf der Karte markieren;
// opts.elevationsAlong ersetzt den Höhenabruf, opts.now die Uhr (Tests).
export function initRouteSun(container, opts) {
  box = container;
  var o = opts || {};
  onResult = o.onResult || null;
  onStatus = o.onStatus || null;
  onSection = o.onSection || null;
  if (typeof o.elevationsAlong === 'function') along = o.elevationsAlong;
  if (typeof o.now === 'function') clock = o.now;
}

// Tourzeit gesetzt (Ergebnis von createTourTime) oder null: ersetzt die feste Uhrzeit durch die Uhrzeit je Kilometer. Ein vorhandenes Ergebnis wird ohne Abruf neu gerechnet.
export function setSunTourTime(t) {
  tourTime = t && t.ok ? t : null;
  if (!box || !route || !form) return;
  showFields();
  updateZone();
  inputError = '';
  if (state === 'done' && aspect) recalc(); else render();
}

// Neue Route (oder null ohne Route): verwirft das Ergebnis der vorigen Route und zeigt Zeitwahl und das Angebot zur Berechnung, es wird noch nichts abgerufen.
export function setRouteSun(r) {
  route = r;
  token++;
  state = 'idle';
  aspect = null;
  result = null;
  inputError = '';
  publish();
  status();
  if (!box) return;
  if (!route) { box.hidden = true; box.replaceChildren(); return; }
  input = defaultInput(clock());
  bandOn = true;
  buildForm();
  out = el('div', 'mr-stack mr-gap-xs');
  out.setAttribute('aria-live', 'polite');   // nur das Ergebnis wird angesagt, nicht das Formular
  box.hidden = false;
  box.replaceChildren(el('h3', 'mr-label', TITLE), form, out);
  render();
}
