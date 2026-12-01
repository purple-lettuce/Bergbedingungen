// Spalten ausblenden (UX2b links, UX2c rechts): Im Layout mit schwebenden Karten (ab 1200 px) blendet ein Knopf am Rand
// die ganze linke Spalte (Wetter, Route, Sperrungen und Hinweise) bzw. das rechte Dock (Karten & Layer, Legende) aus;
// nur der Knopf bleibt am Kartenrand.
// Das Modul setzt nur den Zustand: Klasse `mr-aside-collapsed` am body, aria-Attribute am Knopf, gemerkter Zustand
// im Browser (nur eine Annehmlichkeit, ohne Speicher gilt „eingeblendet“). Aussehen und Platz regelt style.css.
// Mobil (Bottom Sheet) und im klassischen Layout dazwischen ist der Knopf nicht sichtbar.

import { refreshPopupLayout } from './layout.js';

var SIDES = {
  left:  { btn: 'aside-toggle', cls: 'mr-aside-collapsed', key: 'mr-aside-collapsed', name: 'Seitenleiste' },
  right: { btn: 'dock-toggle',  cls: 'mr-dock-collapsed',  key: 'mr-dock-collapsed',  name: 'Kartenmenü und Legende' }
};

function load(key) { try { return window.localStorage.getItem(key) === '1'; } catch (e) { return false; } }
function save(key, collapsed) { try { window.localStorage.setItem(key, collapsed ? '1' : '0'); } catch (e) { /* ohne Speicher: kein Merken */ } }

// Setzt Zustand und Beschriftung; gibt den neuen Zustand zurück (true = ausgeblendet).
export function setCollapsed(side, btn, collapsed) {
  var cfg = SIDES[side];
  document.body.classList.toggle(cfg.cls, collapsed);
  btn.setAttribute('aria-expanded', String(!collapsed));
  var label = cfg.name + (collapsed ? ' einblenden' : ' ausblenden');
  btn.setAttribute('aria-label', label);
  btn.title = label;
  return collapsed;
}
export function setAsideCollapsed(btn, collapsed) { return setCollapsed('left', btn, collapsed); }

export function initSideToggle(map) {
  Object.keys(SIDES).forEach(function (side) {
    var cfg = SIDES[side];
    var btn = document.getElementById(cfg.btn);
    if (!btn) return;
    setCollapsed(side, btn, load(cfg.key));
    btn.addEventListener('click', function () {
      var c = setCollapsed(side, btn, !document.body.classList.contains(cfg.cls));
      save(cfg.key, c);
      refreshPopupLayout(map);   // Popups und Ansichtswechsel halten Abstand zur Spalte nur, wenn sie eingeblendet ist
    });
  });
  refreshPopupLayout(map);
}
