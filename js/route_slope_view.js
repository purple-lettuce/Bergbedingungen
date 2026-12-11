// "Steigung entlang der Route" (RI13b): Neigung des Geländes je Abschnitt in den Klassen unter 30°, 30° bis 35°, 35° bis 40° und über 40°, mit Quelle, Auflösung,
// Hinweis zur Genauigkeit und Link zur Methode. Die Berechnung startet erst auf Knopfdruck: sie lädt Kacheln des Höhenmodells (viele Abrufe bei langen
// Routen) über das gemeinsame Streckenraster (TV-3, route_grid.js); hat der Sonnenblock es schon geladen, steht das Ergebnis sofort da (slopeFromAspect, RI13a). Das Ergebnis geht zusätzlich an das Höhenprofil (onResult), das die Klassen als Band zeigt. Texte und Einteilung: route_slope_view_logic.js.
// Texte aus Daten gelangen nur über textContent in die Seite.

import { elevationsAlong as demElevationsAlong } from './dem.js';
import { getGrid } from './route_grid.js';
import { slopeFromAspect } from './route_slope_logic.js';
import { buildView, TITLE, classId } from './route_slope_view_logic.js';

var box = null, route = null, token = 0, state = 'idle', result = null, onResult = null, along = demElevationsAlong;

function el(tag, cls, text) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

function swatch(id) { return el('span', 'mr-slope-sw mr-slope--' + id); }

function render() {
  var view = buildView(state, result);
  box.replaceChildren(el('h3', 'mr-label', TITLE), el('p', state === 'done' ? 'mr-m-0' : 'mr-text-muted mr-text-sm mr-m-0', view.headline));
  if (state === 'idle') view.notes.forEach(function (t) { box.append(el('p', 'mr-text-muted mr-text-sm mr-m-0', t)); });
  if (view.canCompute) {
    var b = el('button', null, state === 'idle' ? 'Steigung berechnen' : 'Erneut versuchen');
    b.type = 'button';
    b.addEventListener('click', compute);
    box.append(b);
  }
  if (view.shares.length) {
    var legend = el('ul', 'mr-slope__shares');
    legend.setAttribute('aria-label', 'Anteil der Strecke je Klasse');
    view.shares.forEach(function (s) {
      var li = el('li', 'mr-slope__share' + (s.count ? '' : ' mr-text-muted'));
      li.append(swatch(s.id), el('span', 'mr-text-sm', s.label + ': ' + s.text));
      legend.append(li);
    });
    box.append(legend);
  }
  if (view.items.length) {
    var list = el('ul', 'mr-saved mr-slope__list');
    view.items.forEach(function (item) {
      var li = el('li', 'mr-saved__item mr-stack mr-gap-xs');
      li.dataset.slopeClass = classId(item.cls);
      var head = el('div', 'mr-summary__head');
      var name = el('span', 'mr-ctx__head');
      name.append(swatch(item.id), el('span', 'mr-saved__name', item.title));
      head.append(name, el('span', 'mr-summary__km mr-tabular', item.range));
      li.append(head);
      item.lines.forEach(function (t) { li.append(el('span', 'mr-text-muted mr-text-sm', t)); });
      list.append(li);
    });
    box.append(list);
  }
  if (state === 'done') view.notes.forEach(function (t) { box.append(el('p', 'mr-text-muted mr-text-sm mr-m-0', t)); });
  if (state === 'done') {
    view.details.forEach(function (t) { box.append(el('p', 'mr-text-muted mr-text-sm mr-m-0', t)); });
    var m = el('p', 'mr-text-muted mr-text-sm mr-m-0');
    var a = el('a', null, view.method.text);
    a.href = view.method.url;
    a.target = '_blank';
    a.rel = 'noopener';
    m.append('Methode: ', a);
    box.append(m);
  }
}

function setResult(res) { result = res; if (onResult) onResult(res); }

function compute() {
  if (!route || state === 'loading') return;
  var mine = ++token;
  state = 'loading';
  setResult(null);
  render();
  getGrid(route, along).then(function (grid) {
    if (mine !== token) return;
    state = 'done';
    setResult(slopeFromAspect(grid.aspectResult));
    render();
  }, function (err) {
    if (mine !== token) return;
    console.error('Fehler bei der Steigung entlang der Route', err);
    state = 'failed';
    setResult(null);
    render();
  });
}

// opts.onResult(result | null): Ergebnis für das Höhenprofil; opts.elevationsAlong ersetzt den Höhenabruf (Tests).
export function initRouteSlope(container, opts) {
  box = container;
  onResult = opts && opts.onResult || null;
  if (opts && typeof opts.elevationsAlong === 'function') along = opts.elevationsAlong;
}

// Neue Route (oder null ohne Route): verwirft das Ergebnis der vorigen Route und zeigt nur das Angebot zur Berechnung, es wird noch nichts abgerufen.
export function setRouteSlope(r) {
  route = r;
  token++;
  state = 'idle';
  setResult(null);
  if (!box) return;
  if (!route) { box.hidden = true; box.replaceChildren(); return; }
  box.hidden = false;
  render();
}
