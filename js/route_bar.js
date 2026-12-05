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
  function place() {
    if (isFloating()) { if (bar.parentNode !== main) main.appendChild(bar); }
    else if (bar.parentNode !== aside) aside.insertBefore(bar, after);
    updateWide();
  }
  var set = bindCollapse(toggle, details, true, function (show) {
    var label = show ? 'Routendetails ausblenden' : 'Routendetails einblenden';
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    refreshPopupLayout(map);
  });
  // Eine neu geladene Route zeigt ihre Details wieder, auch wenn sie vorher eingeklappt waren.
  if (window.MutationObserver) {
    new MutationObserver(function () { if (!info.hidden && details.hidden) set(true); }).observe(info, { attributes: true, attributeFilter: ['hidden'] });
    new MutationObserver(updateWide).observe(clear, { attributes: true, attributeFilter: ['hidden'] });   // Route geladen oder entfernt
  }
  if (window.ResizeObserver) new ResizeObserver(syncPanelHeight).observe(bar);
  place();
  onFloatingChange(place);
}
