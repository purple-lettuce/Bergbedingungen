// Befund-Zusammenfassung "Was erwartet mich?" (CT-2): Oberfläche im Vollbreiten-Panel der Routenansicht (ab 1200 px, siehe route_bar.js).
// Sie sammelt nur die Ergebnisse, die die Blöcke "Entlang der Route", "Lawinenlage" und "Wetter" ohnehin berechnen (setSummaryPart), und stellt sie
// nach Quelle geordnet dar: Abschnitt in km, Quelle, Stand. Texte und Zusammenstellung: route_summary_logic.js. Keine Bewertung, keine Empfehlung.
// Texte aus den Daten gelangen nur über textContent in die Seite.

import { buildSummary } from './route_summary_logic.js';

var box = null, route = null, parts = {};

function el(tag, cls, text) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

function entryItem(e) {
  var li = el('li', 'mr-saved__item mr-stack mr-gap-xs');
  var head = el('div', 'mr-summary__head');
  head.append(el('span', 'mr-saved__name', e.title), el('span', 'mr-summary__km mr-tabular', e.range));
  li.append(head);
  e.facts.forEach(function (t) { li.append(el('span', 'mr-text-sm', t)); });
  li.append(el('span', 'mr-text-muted mr-text-sm', 'Quelle: ' + e.source + ' · ' + e.stand));
  return li;
}

function render() {
  if (!box) return;
  box.hidden = !route;
  if (!route) { box.replaceChildren(); return; }
  var sum = buildSummary(parts);
  box.replaceChildren(el('h3', 'mr-label', sum.title), el('p', sum.count ? 'mr-m-0' : 'mr-text-muted mr-m-0', sum.headline));
  if (sum.groups.length) {
    var grid = el('div', 'mr-summary__groups');
    sum.groups.forEach(function (g) {
      var group = el('div', 'mr-stack mr-gap-xs mr-summary__group');
      group.dataset.source = g.id;
      group.append(el('h4', 'mr-label', g.label));
      var list = el('ul', 'mr-saved');
      g.entries.forEach(function (e) { list.append(entryItem(e)); });
      group.append(list);
      grid.append(group);
    });
    box.append(grid);
  }
  if (sum.missing.length) {
    var miss = el('div', 'mr-stack mr-gap-xs mr-summary__missing');
    miss.append(el('h4', 'mr-label', 'Nicht berücksichtigt'));
    sum.missing.forEach(function (t) { miss.append(el('p', 'mr-text-muted mr-text-sm mr-m-0', t)); });
    box.append(miss);
  }
  sum.notes.forEach(function (t) { box.append(el('p', 'mr-text-muted mr-text-sm mr-m-0', t)); });
}

export function initRouteSummary(container) { box = container; render(); }

// Neue Route (oder null ohne Route): verwirft die Ergebnisse der vorigen Route.
export function setSummaryRoute(r) {
  route = r;
  parts = {};
  render();
}

// Ergebnis eines Blocks melden: id 'context' | 'avalanche' | 'weather', data wie in route_summary_logic.js (null = noch nicht vorhanden).
export function setSummaryPart(id, data) {
  parts[id] = data;
  render();
}
