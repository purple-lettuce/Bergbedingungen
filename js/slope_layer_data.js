// Abruf der swissALTI3D-Kacheln für den Kartenlayer Hangneigung (CT-3a): Kachelliste (STAC, blockweise), Download, Entpacken (LZW-Leser aus js/slope_reference_logic.js)
// und ein Zwischenspeicher im Arbeitsspeicher. Netzzugriffe nur auf https://data.geo.admin.ch/ (swisstopo, Open Government Data, CORS erlaubt); gesendet wird nur
// die Adresse mit dem Rechteck des Blocks, keine Nutzerdaten. Adressen aus der Antwort werden nur genutzt, wenn sie unter data.geo.admin.ch liegen.
//
// Ergebnis von getGrids(keys): { grids (Raster der vorhandenen Kacheln), missing (Kacheln ohne Daten, z. B. außerhalb der Schweiz), errors (Kacheln, die nicht ladbar waren) }.
// "Keine Daten" (die Kachelliste kennt die Kachel nicht) und "Fehler" (Netz, Antwort, Format) werden getrennt: ein Fehler wird nicht zwischengespeichert und beim nächsten
// Mal erneut versucht.

import { parseSwissAlti, parseSwissAltiLazy } from './slope_reference_logic.js';
import { blockOfKey, blockId, stacBlockUrl, parseStacPage, newestByKey, isTrustedTileUrl, isTrustedStacUrl, isValidGrid } from './slope_layer_logic.js';

var MAX_PAGES = 4;                  // Seiten der Kachelliste je Block (100 Einträge je Seite, ein Block hat höchstens etwa 36)
var MAX_BYTES = 12 * 1024 * 1024;   // eine 2-m-Kachel hat etwa 1,2 MB; viel größere Antworten sind keine Kacheln

// opts.fetch (Standard: fetch des Browsers), opts.maxGrids (Zwischenspeicher, Standard 64 Kacheln zu je 1 MB im Speicher: ein Desktop-Fenster bei Zoomstufe 15 braucht etwa 30),
// opts.lazy (Standard: aus; die Anwendung schaltet es ein, js/layers.js): Kacheln werden erst beim Aufbau eines Ausschnitts und nur in den gebrauchten Blöcken entpackt, siehe parseSwissAltiLazy.
export function createLoader(opts) {
  var o = opts || {};
  var doFetch = o.fetch || function (url) { return fetch(url); };
  var maxGrids = o.maxGrids > 0 ? o.maxGrids : 64, lazy = o.lazy === true;
  var hrefs = new Map();     // Kachelname -> { href, year }; fehlt der Name, hat die Kachelliste keine Daten dafür
  var blocks = new Map();    // Blockname -> Promise (Kachelliste geladen)
  var grids = new Map();     // Kachelname -> Promise<Raster | null>
  var stats = { stacRequests: 0, tileRequests: 0, decodeMs: 0, tileBytes: 0, blocks: 0 };

  async function loadBlock(b) {
    var url = stacBlockUrl(b), pages = 0, found = [];
    while (url && pages < MAX_PAGES) {
      if (!isTrustedStacUrl(url)) throw new Error('unerwartete Adresse der Kachelliste');
      stats.stacRequests++;
      var res = await doFetch(url);
      if (!res.ok) throw new Error('Kachelliste HTTP ' + res.status);
      var page = parseStacPage(await res.json());
      found = found.concat(page.items);
      url = page.next;
      pages++;
    }
    var best = newestByKey(found);
    Object.keys(best).forEach(function (k) { hrefs.set(k, { href: best[k].href, year: best[k].year }); });
  }
  function ensureBlock(key) {
    var b = blockOfKey(key), id = blockId(b);
    if (!blocks.has(id)) {
      var p = loadBlock(b);
      blocks.set(id, p);
      p.catch(function () { blocks.delete(id); });   // Fehler nicht merken: beim nächsten Mal neu versuchen
    }
    return blocks.get(id);
  }

  async function loadGrid(key) {
    await ensureBlock(key);
    var h = hrefs.get(key);
    if (!h) return null;
    if (!isTrustedTileUrl(h.href)) throw new Error('unerwartete Kacheladresse');
    stats.tileRequests++;
    var res = await doFetch(h.href);
    if (!res.ok) throw new Error('Kachel HTTP ' + res.status);
    var buf = await res.arrayBuffer();
    if (buf.byteLength > MAX_BYTES) throw new Error('Kachel zu groß');
    var g;
    if (lazy) g = parseSwissAltiLazy(buf, function (ms) { stats.decodeMs += ms; stats.blocks++; });   // entpackt erst beim Aufbau eines Ausschnitts (assembleRegion), nur die gebrauchten Blöcke
    else { var t0 = performance.now(); g = parseSwissAlti(buf); stats.decodeMs += performance.now() - t0; }
    stats.tileBytes += buf.byteLength;   // Zeit des Entpackens und Datenmenge: Messung der Rechenzeit (CT-3b)
    if (!isValidGrid(g)) throw new Error('Kachel hat nicht das erwartete Raster (1 km, 2 m)');
    return g;
  }
  function trim() {
    while (grids.size > maxGrids) grids.delete(grids.keys().next().value);   // älteste zuerst (Zugriffe setzen die Kachel wieder ans Ende)
  }
  function gridFor(key) {
    var p = grids.get(key);
    if (p) { grids.delete(key); grids.set(key, p); return p; }
    p = loadGrid(key);
    grids.set(key, p);
    p.catch(function () { if (grids.get(key) === p) grids.delete(key); });
    trim();
    return p;
  }

  return {
    stats: stats,
    getGrids: async function (keys) {
      var out = { grids: [], missing: 0, errors: 0 };
      await Promise.all(keys.map(async function (k) {
        try {
          var g = await gridFor(k);
          if (g) out.grids.push(g); else out.missing++;
        } catch (e) {
          out.errors++;
        }
      }));
      return out;
    }
  };
}
