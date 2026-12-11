// Hauptnavigation (UX15): „Mehr“ ist ein <details> und funktioniert ohne Skript; dieses Modul ergänzt in der Anwendung das Schließen
// bei Klick außerhalb und mit Esc (Fokus zurück auf „Mehr“) sowie den Einstieg „Tour planen“ (Knopf im Header und app.html#planen).
// initNavMenu(openPlanner): openPlanner kommt aus route.js.

export function initNavMenu(openPlanner) {
  var more = document.getElementById('menu-more');
  if (more) {
    var summary = more.querySelector('summary');
    document.addEventListener('click', function (ev) { if (more.open && !more.contains(ev.target)) more.open = false; });
    more.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && more.open) { more.open = false; if (summary) summary.focus(); ev.stopPropagation(); }
    });
    more.addEventListener('focusout', function (ev) { if (more.open && ev.relatedTarget && !more.contains(ev.relatedTarget)) more.open = false; });
  }
  var plan = document.getElementById('menu-plan');
  if (plan) plan.addEventListener('click', function () { if (more) more.open = false; openPlanner(); });
  if (location.hash === '#planen') openPlanner();
}
