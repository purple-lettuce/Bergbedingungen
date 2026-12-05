// Legende Sonne und Schatten (CT-3b): Abschnitt "Legende Sonne und Schatten Schweiz" im Bedienfeld "Karten & Layer" (siehe js/layers.js) und die kompakte Legendenkarte.
// Farben aus der eigenen Palette --mr-sunshade-* (Hell und Dunkel, wie die Routenansicht, RI15j), nicht aus den Lawinen- oder Neigungsfarben. Darunter der Hinweistext
// (wörtlich aus RI15j), Modellhinweis, Geltungsbereich und Hinweis zum Abruf. Alle Texte sind feste Texte aus js/sun_layer_logic.js und gelangen nur über textContent in die Seite.

import { legendItems, LEGEND_TITLE, LEGEND_NOTES, HINT_TEXT, MIN_ZOOM, GRID_M } from './sun_layer_logic.js';
import { SOURCE_URL, SOURCE_NAME } from './slope_layer_logic.js';

function el(tag, cls, text) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

// compact: kurze Fassung für die Legendenkarte unten rechts, sonst die ausführliche für das Bedienfeld.
export function buildSunLegend(compact) {
  var root = el('div', 'mr-stack mr-gap-sm mr-sun-legend');
  var list = el('ul', 'pa-list');
  list.setAttribute('aria-label', LEGEND_TITLE);
  legendItems().forEach(function (it) {
    var li = el('li');
    li.dataset.sunClass = it.id;
    li.append(el('span', 'mr-slope-sw mr-sunshade-sw ' + (it.kind === 'color' ? 'mr-sunshade--' + it.id : 'mr-slope-sw--clear')), el('span', 'pa-label', it.label));
    list.append(li);
  });
  if (compact) {
    root.append(list, el('p', 'mr-text-muted mr-text-sm mr-m-0', 'Modell · nur Schweiz · Eigenschatten, Raster ' + GRID_M + ' m · ab Zoomstufe ' + MIN_ZOOM));
    root.append(el('p', 'mr-text-muted mr-text-sm mr-m-0', HINT_TEXT));
    return root;
  }
  root.append(el('p', 'mr-label', LEGEND_TITLE), list);
  LEGEND_NOTES.forEach(function (t) { root.append(el('p', 'mr-text-muted mr-text-sm mr-m-0', t)); });
  var src = el('p', 'mr-text-muted mr-text-sm mr-m-0'), a = el('a', null, SOURCE_NAME);
  a.href = SOURCE_URL; a.target = '_blank'; a.rel = 'noopener';
  src.append('Quelle der Höhen: ', a, ' (Open Government Data)');
  root.append(src);
  return root;
}

// legend: Legendenabschnitt aus js/layers.js (legends.sun); die Datei kennt die Karte nicht und bleibt so ohne sie testbar.
export function initSunLegend(legend) {
  legend.setContent(buildSunLegend(false));
  legend.setCompact(buildSunLegend(true));
}
