// Gemeinsames Streckenraster (TV-3): Abruf und Zwischenspeicher je Routen-Kennung. Wer zuerst „Steigung“ oder „Sonne“ anstößt, lässt routeAspect laden;
// der andere Block (und das Höhenprofil) liest dasselbe Raster, es gibt je Route genau einen Höhenabruf. Höhenkacheln selbst liegen im Zwischenspeicher von dem.js.
// Reine Logik: route_grid_logic.js.

import { routeAspect } from './route_aspect_logic.js';
import { routeSignature, gridFromAspect } from './route_grid_logic.js';

var entry = null, listeners = [];   // ein Eintrag: die Route, deren Raster zuletzt angefordert wurde

// Raster der Route. along ist der Höhenabruf (dem.js elevationsAlong oder ein Ersatz im Test); ein anderer Abruf ergibt ein neues Raster.
// Gleiche Route und gleicher Abruf teilen sich einen Promise (auch während des Ladens). Scheitert der Abruf, wirft der Promise und wird nicht gemerkt.
export function getGrid(route, along) {
  var sig = routeSignature(route);
  if (entry && entry.sig === sig && entry.along === along) return entry.promise;
  var mine = { sig: sig, along: along, promise: null };
  mine.promise = routeAspect(route, { elevationsAlong: along }).then(function (a) {
    var grid = gridFromAspect(a, sig);
    listeners.forEach(function (fn) { try { fn(grid); } catch (err) { console.error('Fehler beim Verarbeiten des Streckenrasters', err); } });
    return grid;
  }, function (err) {
    if (entry === mine) entry = null;
    throw err;
  });
  entry = mine;
  return mine.promise;
}

// fn(grid) wird aufgerufen, sobald ein Raster fertig ist (z. B. für das Höhenprofil). Wer es verwendet, prüft grid.signature gegen seine Route.
export function onGrid(fn) { listeners.push(fn); }

// Verwirft das gemerkte Raster (Tests).
export function clearGrid() { entry = null; }
