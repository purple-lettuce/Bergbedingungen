// Reine Logik für den Start (PF-3): wartet auf das erste Kartenbild, ohne Karte und DOM.

// Löst auf, sobald `layer` das Ereignis 'load' meldet (alle sichtbaren Kacheln geladen oder fehlgeschlagen),
// spätestens nach `maxMs` Millisekunden. Der Zeitgeber ist nötig, falls die Ebene nie lädt (z. B. andere Basiskarte, Netzfehler).
export function whenFirstPaint(layer, maxMs) {
  return new Promise(function (resolve) {
    var done = false, timer = null;
    function finish() {
      if (done) return;
      done = true;
      clearTimeout(timer);
      layer.off('load', finish);
      resolve();
    }
    layer.on('load', finish);
    timer = setTimeout(finish, maxMs);
  });
}
