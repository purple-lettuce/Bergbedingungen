// Seitenleiste ausblenden (UX2b): Im Layout mit schwebenden Karten (ab 1200 px) blendet ein Knopf am Rand der Spalte
// die ganze linke Spalte (Wetter, Route, Sperrungen und Hinweise) aus; nur der Knopf bleibt am linken Kartenrand.
// Das Modul setzt nur den Zustand: Klasse `mr-aside-collapsed` am body, aria-Attribute am Knopf, gemerkter Zustand
// im Browser (nur eine Annehmlichkeit, ohne Speicher gilt „eingeblendet“). Aussehen und Platz regelt style.css.
// Mobil (Bottom Sheet) und im klassischen Layout dazwischen ist der Knopf nicht sichtbar.

import { refreshPopupLayout } from './layout.js';

var KEY = 'mr-aside-collapsed';

function load() { try { return window.localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
function save(collapsed) { try { window.localStorage.setItem(KEY, collapsed ? '1' : '0'); } catch (e) { /* ohne Speicher: kein Merken */ } }

// Setzt Zustand und Beschriftung; gibt den neuen Zustand zurück (true = ausgeblendet).
export function setAsideCollapsed(btn, collapsed) {
  document.body.classList.toggle('mr-aside-collapsed', collapsed);
  btn.setAttribute('aria-expanded', String(!collapsed));
  var label = collapsed ? 'Seitenleiste einblenden' : 'Seitenleiste ausblenden';
  btn.setAttribute('aria-label', label);
  btn.title = label;
  return collapsed;
}

export function initSideToggle(map) {
  var btn = document.getElementById('aside-toggle');
  if (!btn) return;
  setAsideCollapsed(btn, load());
  btn.addEventListener('click', function () {
    var c = setAsideCollapsed(btn, !document.body.classList.contains('mr-aside-collapsed'));
    save(c);
    refreshPopupLayout(map);   // Popups und Ansichtswechsel halten Abstand zur Spalte nur, wenn sie eingeblendet ist
  });
  refreshPopupLayout(map);
}
