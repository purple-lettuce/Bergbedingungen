// „Wann gehst du?“ (TV-2): Block in der Routenansicht mit Datum, Startzeit und Tempo (aufklappbar: drei Werte und ein Gesamtfaktor, „Zurücksetzen“), den abgeleiteten Zeiten
// (Start, Ankunft am höchsten Punkt, Ende, Dauer) und dem Hinweis „Annahme, keine Prognose“. Der Zustand liegt in tour_state.js, Texte und Einteilung in tour_input_view_logic.js.
// Die Felder bleiben beim Rechnen stehen (der Fokus geht nicht verloren); nur die abgeleiteten Zeiten werden neu gezeichnet. Texte aus Eingaben gelangen nur über textContent in die Seite.

import { tourState, getTourInput, getTourTime, setTourInput, resetPace, todayText } from './tour_state.js';
import { TITLE, PACE_SUMMARY, PACE_SOURCE_TEXT, PACE_FIELDS, parseNumber, formatNumber, isDefaultPace, buildView } from './tour_input_view_logic.js';

var box = null, route = null, derived = null, fields = {}, paceErrors = null, resetBtn = null, uid = 0;

function el(tag, cls, text) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

function field(label, type, name, value) {
  var wrap = el('label', 'mr-sun__field'), inp = el('input');
  inp.type = type; inp.value = value; inp.dataset.field = name;
  wrap.append(el('span', 'mr-text-muted mr-text-sm', label), inp);
  fields[name] = inp;
  return wrap;
}

function numberField(f, value) {
  var wrap = field(f.label, 'text', f.key, formatNumber(value));
  fields[f.key].inputMode = 'decimal';
  return wrap;
}

function syncReset() { resetBtn.disabled = isDefaultPace(getTourInput().pace); }

// Abgeleitete Zeiten (Start, höchster Punkt, Ende, Dauer) und Hinweise; wird bei jeder Änderung der Tourzeit neu gezeichnet.
function renderDerived() {
  var view = buildView(getTourTime(), route);
  derived.replaceChildren();
  if (view.message) derived.append(el('p', view.state === 'error' ? 'mr-m-0' : 'mr-text-muted mr-text-sm mr-m-0', view.message));
  if (view.rows.length) {
    var kv = el('dl', 'mr-kv');
    view.rows.forEach(function (r) {
      var dt = el('dt', null, r.label), dd = el('dd', 'mr-tabular', r.value);
      dd.dataset.row = r.key;
      kv.append(dt, dd);
    });
    derived.append(kv);
  }
  view.notes.forEach(function (t, i) {
    var p = el('p', 'mr-text-muted mr-text-sm mr-m-0', t);
    if (i === 0) p.dataset.role = 'assumption';
    derived.append(p);
  });
}

// Tempo aus den Feldern lesen: nur gültige Zahlen gehen in den Zustand, ein Fehler steht neben den Feldern. Leere Felder bleiben unverändert.
function readPace() {
  var pace = {}, bad = [];
  PACE_FIELDS.forEach(function (f) {
    var text = fields[f.key].value.trim();
    if (!text) return;
    var v = parseNumber(text);
    if (v === null || !(v > 0)) bad.push(f.label); else pace[f.key] = v;
  });
  paceErrors.textContent = bad.length ? 'Bitte eine Zahl größer als 0 eingeben: ' + bad.join(', ') + '.' : '';
  paceErrors.hidden = !bad.length;
  if (Object.keys(pace).length) setTourInput({ pace: pace });
}

function fillPace() {
  var pace = getTourInput().pace;
  PACE_FIELDS.forEach(function (f) { fields[f.key].value = formatNumber(pace[f.key]); });
  paceErrors.hidden = true;
  syncReset();
}

function build() {
  fields = {};
  var input = getTourInput(), id = ++uid;
  var row = el('div', 'mr-sun__fields');
  row.append(field('Datum', 'date', 'date', input.date || todayText()), field('Startzeit', 'time', 'startTime', input.startTime));
  var det = el('details', 'mr-tour__pace'), sum = el('summary', null, PACE_SUMMARY);
  var prow = el('div', 'mr-sun__fields');
  PACE_FIELDS.forEach(function (f) { prow.append(numberField(f, input.pace[f.key])); });
  paceErrors = el('p', 'mr-text-sm mr-m-0');
  paceErrors.dataset.role = 'pace-error';
  paceErrors.setAttribute('role', 'alert');
  paceErrors.hidden = true;
  resetBtn = el('button', null, 'Zurücksetzen');
  resetBtn.type = 'button';
  resetBtn.dataset.role = 'reset';
  resetBtn.addEventListener('click', function () { resetPace(); fillPace(); });
  var body = el('div', 'mr-stack mr-gap-xs');
  body.append(prow, paceErrors, el('p', 'mr-text-muted mr-text-sm mr-m-0', PACE_SOURCE_TEXT), resetBtn);
  det.append(sum, body);
  det.id = 'tour-pace-' + id;
  derived = el('div', 'mr-stack mr-gap-xs');
  derived.setAttribute('aria-live', 'polite');
  box.replaceChildren(el('h3', 'mr-label', TITLE), row, det, derived);
  fields.date.addEventListener('change', function () { setTourInput({ date: fields.date.value || null }); });
  fields.startTime.addEventListener('change', function () { setTourInput({ startTime: fields.startTime.value }); });
  PACE_FIELDS.forEach(function (f) { fields[f.key].addEventListener('change', readPace); });
  syncReset();
  renderDerived();
}

// container: Platz des Blocks. Der Block zeichnet sich neu, wenn sich die Tourzeit ändert (tourState, Ereignis 'change').
export function initTourInput(container) {
  box = container;
  tourState.addEventListener('change', function () {
    if (!box || !route || !derived) return;
    syncReset();
    renderDerived();
  });
}

// Neue Route (oder null ohne Route): zeigt den Block mit der aktuellen Eingabe (Datum, Startzeit und Tempo bleiben erhalten).
export function setTourInputRoute(r) {
  route = r || null;
  if (!box) return;
  if (!route) { box.hidden = true; box.replaceChildren(); derived = null; return; }
  box.hidden = false;
  build();
}
