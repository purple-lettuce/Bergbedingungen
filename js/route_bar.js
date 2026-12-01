// Routenmenü (UX3a, UX3b): Eine Karte mit den Routenknöpfen (GPX laden, andere GPX laden, Route entfernen, auf diesem Gerät speichern)
// und darunter allen Routenblöcken (Statistik, Höhenprofil, „Entlang der Route“, Lawinenlage, Wetter, „Meine Routen“) als Abschnitte.
// Im Layout mit schwebenden Karten (ab 1200 px) liegt sie am unteren Kartenrand und wächst nach oben; darunter bleibt sie in der
// Seitenleiste (klassisch: Spalte, mobil: Bottom Sheet). Das Modul verschiebt nur das Element und klappt die Details ein und aus;
// Ids und Logik der Blöcke (js/route*.js) bleiben unverändert. Der belegte Streifen steht in coveredInsets (js/layout.js).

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
  if (!bar || !main || !aside || !list || !toggle || !details) return;
  var after = list.closest('.mr-card');   // in der Seitenleiste steht das Menü vor „Sperrungen und Hinweise“
  function place() {
    if (isFloating()) { if (bar.parentNode !== main) main.appendChild(bar); }
    else if (bar.parentNode !== aside) aside.insertBefore(bar, after);
    refreshPopupLayout(map);
  }
  var set = bindCollapse(toggle, details, true, function (show) {
    var label = show ? 'Routendetails ausblenden' : 'Routendetails einblenden';
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    refreshPopupLayout(map);
  });
  // Eine neu geladene Route zeigt ihre Details wieder, auch wenn sie vorher eingeklappt waren.
  if (window.MutationObserver) new MutationObserver(function () { if (!info.hidden && details.hidden) set(true); }).observe(info, { attributes: true, attributeFilter: ['hidden'] });
  place();
  onFloatingChange(place);
}
