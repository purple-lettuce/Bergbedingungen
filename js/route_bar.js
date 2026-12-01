// Routenmenü (UX3a): Die Karte mit den Routenknöpfen (GPX laden, andere GPX laden, Route entfernen, auf diesem Gerät speichern)
// liegt im Layout mit schwebenden Karten (ab 1200 px) am unteren Kartenrand; darunter bleibt sie in der Seitenleiste
// (klassisch: Spalte, mobil: Bottom Sheet), wo sie vorher auch stand. Das Modul verschiebt nur das Element und ändert weder
// Ids noch Logik (js/route.js). Der Platz, den die Karte am Kartenrand belegt, steht in coveredInsets (js/layout.js).

import { isFloating, onFloatingChange, refreshPopupLayout } from './layout.js';

export function initRouteBar(map) {
  var bar = document.getElementById('route-bar');
  var main = document.querySelector('main');
  var aside = main && main.querySelector('aside');
  if (!bar || !main || !aside) return;
  var details = document.getElementById('route-details');
  function place() {
    if (isFloating()) { if (bar.parentNode !== main) main.appendChild(bar); }
    else if (bar.parentNode !== aside) aside.insertBefore(bar, details);
    refreshPopupLayout(map);
  }
  place();
  onFloatingChange(place);
}
