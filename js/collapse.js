// Einklappbarer Kartenbereich (UX2): ein Knopf in der Überschrift zeigt und verbirgt den Inhalt.
// aria-expanded am Knopf und hidden am Inhalt bleiben synchron; der Knopf trägt aria-controls.
// Kein Fachwissen: der Aufrufer liefert Knopf und Inhalt, optional einen Rückruf bei jedem Wechsel.

export function bindCollapse(btn, body, open, onChange) {
  function set(show) {
    body.hidden = !show;
    btn.setAttribute('aria-expanded', String(show));
    if (onChange) onChange(show);
  }
  set(open !== false);
  btn.addEventListener('click', function () { set(body.hidden); });
  return set;
}
