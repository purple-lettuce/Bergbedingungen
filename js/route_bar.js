// Routenmenü (UX3a, UX3b): Eine Karte mit den Routenknöpfen (GPX laden, andere GPX laden, Route entfernen, auf diesem Gerät speichern)
// und darunter allen Routenblöcken (Statistik, Höhenprofil, „Entlang der Route“, Steigung, Lawinenlage, Wetter, „Meine Routen“) als Abschnitte.
// Im Layout mit schwebenden Karten (ab 1200 px) liegt sie am unteren Kartenrand und wächst nach oben; darunter bleibt sie in der
// Seitenleiste (klassisch: Spalte, mobil: Bottom Sheet). Das Modul verschiebt nur das Element und klappt die Details ein und aus;
// Ids und Logik der Blöcke (js/route*.js) bleiben unverändert. Der belegte Streifen steht in coveredInsets (js/layout.js).
// Vollbreiten-Panel (CT-2): Ab 1200 px und mit geladener Route (Knopf „Route entfernen“ sichtbar) trägt das Menü die Klasse `mr-routebar--wide`
// und liegt über die ganze Breite am unteren Rand. Oben steht das Höhenprofil, darunter die Befund-Zusammenfassung (js/route_summary.js), darunter die
// Blöcke als Text (Reihenfolge und Raster: style.css; der Block „Steigung entlang der Route“, RI13b, steht nach „Entlang der Route“). Die Höhe meldet das Modul als `--mr-panel-h` an `main`; Seitenleiste, Dock, Reiter und Quellenangabe
// enden darüber. Unter 1200 px bleibt alles beim Alten (die Zusammenfassung ist dort nicht sichtbar).

import { isFloating, onFloatingChange, refreshPopupLayout } from './layout.js';
import { bindCollapse } from './collapse.js';

export function initRouteBar(map) {
  var bar = document.getElementById('route-bar');
  var main = document.querySelector('main');
  var aside = main && main.querySelector('aside');
  var list = document.getElementById('list');
  var toggle = document.getElementById('route-details-toggle');
  var details = document.getElementById('route-details');
  var info = document.getElementById('route-info');
  var clear = document.getElementById('route-clear');
  if (!bar || !main || !aside || !list || !toggle || !details || !clear) return;
  var after = list.closest('.mr-card');   // in der Seitenleiste steht das Menü vor „Sperrungen und Hinweise“
  // Höhe des Panels an die Karte melden, damit Spalte, Dock, Reiter und Quellenangabe darüber enden (nur im Vollbreiten-Panel)
  function syncPanelHeight() {
    if (bar.classList.contains('mr-routebar--wide') && bar.parentNode === main) main.style.setProperty('--mr-panel-h', bar.offsetHeight + 'px');
    else main.style.removeProperty('--mr-panel-h');
  }
  function updateWide() {
    bar.classList.toggle('mr-routebar--wide', isFloating() && !clear.hidden);
    syncPanelHeight();
    refreshPopupLayout(map);
  }
  function planning() { return document.body.classList.contains('mr-planning'); }
  // Während der Planung (TP-1, Klasse mr-planning am body) steht das Menü als erste Karte in der Seitenleiste: am Desktop in der linken Spalte statt
  // über der Kartenmitte (die Karte bleibt zum Setzen der Punkte frei), mobil und klassisch vor Wetter und Sperrungen. Ist die linke Spalte am Desktop
  // ausgeblendet (UX2b), bleibt es am unteren Kartenrand.
  function place() {
    var inAside = !isFloating() || (planning() && !document.body.classList.contains('mr-aside-collapsed'));
    if (!inAside) { if (bar.parentNode !== main) main.appendChild(bar); }
    else if (planning()) {
      var first = aside.querySelector(':scope > .mr-card:not(#route-bar)');
      if (bar.parentNode !== aside || bar.nextElementSibling !== first) { aside.insertBefore(bar, first); aside.scrollTop = 0; }
    } else if (bar.parentNode !== aside || bar.nextElementSibling !== after) aside.insertBefore(bar, after);
    updateWide();
  }
  var set = bindCollapse(toggle, details, true, function (show) {
    var label = show ? 'Routendetails ausblenden' : 'Routendetails einblenden';
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    refreshPopupLayout(map);
  });
  // Eine neu geladene Route zeigt ihre Details wieder, auch wenn sie vorher eingeklappt waren; ebenso der Tourenplaner (TP-1), der in den Details steht.
  var planner = document.getElementById('route-planner');
  if (window.MutationObserver) {
    new MutationObserver(function () { if (!info.hidden && details.hidden) set(true); }).observe(info, { attributes: true, attributeFilter: ['hidden'] });
    if (planner) new MutationObserver(function () { if (!planner.hidden && details.hidden) set(true); }).observe(planner, { attributes: true, attributeFilter: ['hidden'] });
    new MutationObserver(updateWide).observe(clear, { attributes: true, attributeFilter: ['hidden'] });   // Route geladen oder entfernt
    var wasPlanning = planning(), wasCollapsed = document.body.classList.contains('mr-aside-collapsed');
    new MutationObserver(function () {   // Planung beginnt oder endet, linke Spalte ein- oder ausgeblendet
      var p = planning(), c = document.body.classList.contains('mr-aside-collapsed');
      if (p !== wasPlanning || c !== wasCollapsed) { wasPlanning = p; wasCollapsed = c; place(); }
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
  if (window.ResizeObserver) new ResizeObserver(syncPanelHeight).observe(bar);
  place();
  onFloatingChange(place);
}
