// Legende der Hangneigung (CT-3a): Abschnitt "Legende Hangneigung Schweiz" im Bedienfeld "Karten & Layer" (siehe js/layers.js) und die kompakte Legendenkarte.
// Klassen wie in der Routenansicht (RI13b), gleiche Farben (--mr-slope-*, Hell und Dunkel); darunter der Modellhinweis (Quelle, Fenster, Prüfergebnis HN-1), der Geltungsbereich
// und der Hinweis zum Abruf. Alle Texte sind feste Texte aus js/slope_layer_logic.js und gelangen nur über textContent in die Seite.

import { legendItems, LEGEND_TITLE, LEGEND_NOTES, SOURCE_URL, SOURCE_NAME, MIN_ZOOM } from './slope_layer_logic.js';

function el(tag, cls, text) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

// compact: kurze Fassung für die Legendenkarte unten rechts, sonst die ausführliche für das Bedienfeld.
export function buildSlopeLegend(compact) {
  var root = el('div', 'mr-stack mr-gap-sm mr-slope-legend');
  var list = el('ul', 'pa-list');
  list.setAttribute('aria-label', LEGEND_TITLE);
  legendItems().forEach(function (it) {
    var li = el('li');
    li.dataset.slopeClass = it.id;
    li.append(el('span', 'mr-slope-sw ' + (it.colored ? 'mr-slope--' + it.id : 'mr-slope-sw--clear')), el('span', 'pa-label', it.label));
    list.append(li);
  });
  if (compact) {
    root.append(list, el('p', 'mr-text-muted mr-text-sm mr-m-0', 'Modell · nur Schweiz · ' + SOURCE_NAME + ', Fenster 20 m · ab Zoomstufe ' + MIN_ZOOM));
    return root;
  }
  root.append(el('p', 'mr-label', LEGEND_TITLE), list);
  LEGEND_NOTES.forEach(function (t) { root.append(el('p', 'mr-text-muted mr-text-sm mr-m-0', t)); });
  var src = el('p', 'mr-text-muted mr-text-sm mr-m-0'), a = el('a', null, SOURCE_NAME);
  a.href = SOURCE_URL; a.target = '_blank'; a.rel = 'noopener';
  src.append('Quelle: ', a, ' (Open Government Data)');
  root.append(src);
  return root;
}

// legend: Legendenabschnitt aus js/layers.js (legends.slope); die Datei kennt die Karte nicht und bleibt so ohne sie testbar.
export function initSlopeLegend(legend) {
  legend.setContent(buildSlopeLegend(false));
  legend.setCompact(buildSlopeLegend(true));
}
