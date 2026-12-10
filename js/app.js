// Einstieg: erzeugt zuerst nur die Karte (map.js), damit die ersten Kartenkacheln sofort angefragt werden,
// und lädt danach den Rest der Anwendung (start.js). Ohne diese Trennung beginnt die Karte erst, wenn alle
// Module der Anwendung geladen sind (PF-3).

import { osm } from './map.js';
import { whenFirstPaint } from './start_logic.js';

// Muss hier registriert werden: Die Kacheln sind oft fertig, bevor start.js geladen ist, und ein später angemeldeter Handler sähe kein Ereignis mehr.
var firstPaint = whenFirstPaint(osm, 4000);

import('./start.js').then(function (m) { m.loadDataAfter(firstPaint); });
