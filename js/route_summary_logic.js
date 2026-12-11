// Befund-Zusammenfassung "Was erwartet mich?" (CT-2, reine Logik ohne DOM und Karte). Sie stellt nur Ergebnisse zusammen, die es schon gibt:
// Schutzgebiete und Sperrungen/Hinweise ("Entlang der Route", route_context_logic.js), Lawinenlage (route_avalanche_logic.js) und Wetter
// (route_weather_logic.js). Die Einträge werden aus den Befunden (finding_logic.js, RI16) gebildet. Es gibt keine neue Bewertung, keine Rangfolge und keine Empfehlung.
// Jeder Eintrag nennt den Abschnitt der Route in Kilometern, die Quelle und den Stand der Daten. Quellen, die nicht geladen sind oder
// nichts liefern konnten, werden genannt; "kein Eintrag" ist nie "keine Gefahr".
//
// Eingabe: { context, avalanche, weather } mit den Ergebnissen der Blöcke (null = noch nicht vorhanden):
//   context:   { [quellenId]: { state: 'pending' | 'ready' | 'failed', entries, info } } wie in route_context.js
//   avalanche: { state: 'loading' | 'failed' | 'ready', result } mit result von routeAvalanche (route_avalanche.js)
//   weather:   { state: 'idle' | 'loading' | 'done', results } mit results von loadRouteWeather (route_weather.js)

import { SOURCES, formatRange, sourceProblem } from './route_context_logic.js';
import { contextFindings, avalancheFindings, weatherFindings, avalancheStandText } from './finding_logic.js';

export const TITLE = 'Was erwartet mich?';
export const SCOPE_NOTE = 'Diese Zusammenfassung stellt nur die Ergebnisse der Abschnitte darunter zusammen, ohne neue Bewertung und ohne Empfehlung.';
export const LIMIT_NOTE = 'Fehlende Einträge sind keine Aussage über Risiken oder Einschränkungen. Aktuelle Lage bei Hütte, Gemeinde oder Behörde prüfen.';
export { SOURCE_NAMES } from './finding_logic.js';
export const NO_STAND = 'Stand: keine Zeitangabe in den Daten';

function plural(n, one, many) { return n.toLocaleString('de-DE') + ' ' + (n === 1 ? one : many); }

// Stand eines Lawinenberichts: Veröffentlichung; bei abgelaufenem oder fehlendem Bericht der Grund (ohne zu wiederholen, was die Stufenzeile schon sagt).
export function avalancheStand(seg) { return 'Stand: ' + avalancheStandText(seg); }

// Eintrag der Zusammenfassung aus einem Befund (finding_logic.js): Fakten mit gleicher Zeilennummer stehen in einer Zeile.
function entryOf(f) {
  var lines = [], byLine = new Map();
  f.facts.forEach(function (x) {
    if (!byLine.has(x.line)) { byLine.set(x.line, []); lines.push(byLine.get(x.line)); }
    byLine.get(x.line).push(x.text);
  });
  return { title: f.title, range: f.ranges.map(function (r) { return formatRange(r[0], r[1]); }).join('; '), firstKm: f.fromKm,
    facts: lines.map(function (l) { return l.join(' · '); }), source: f.source.name, stand: 'Stand: ' + f.source.stand };
}
// Zusammenfassung. Ergebnis { title, headline, groups: [{ id, label, entries }], missing: [Text], notes: [Text], count }.
// entries: { title, range, firstKm, facts: [Zeile], source, stand }, je Gruppe nach Kilometer sortiert. groups enthält nur Quellen mit Einträgen.
export function buildSummary(input, opts) {
  var inp = input || {}, groups = [], missing = [], open = false;   // open: mindestens eine Quelle ist nicht (vollständig) geladen
  function add(id, label, entries) {
    if (!entries.length) return;
    groups.push({ id: id, label: label, entries: entries.slice().sort(function (a, b) { return a.firstKm - b.firstKm; }) });
  }

  SOURCES.forEach(function (src) {
    var r = inp.context && inp.context[src.id] ? inp.context[src.id] : { state: 'pending', entries: [] };
    var problem = sourceProblem(src, r.state);
    if (problem) { missing.push(problem); open = true; }
  });
  var ctxFindings = contextFindings(inp.context, opts);
  SOURCES.forEach(function (src) {
    add(src.id, src.label, ctxFindings.filter(function (f) { return f.evidence.sourceId === src.id; }).map(entryOf));
  });

  var av = inp.avalanche;
  if (!av || av.state === 'loading') { missing.push('Lawinenlage: wird noch geladen, hier noch nicht berücksichtigt.'); open = true; }
  else if (av.state !== 'ready' || !av.result) { missing.push('Lawinenlage: nicht verfügbar, hier nicht berücksichtigt.'); open = true; }
  else {
    add('avalanche', 'Lawinenlage', avalancheFindings(av.result, opts).map(entryOf));
    if (av.result.segments.length) av.result.uncovered.forEach(function (u) { missing.push('Lawinenlage: für ' + formatRange(u[0], u[1]) + ' liegt keine Region der geladenen Berichte vor.'); });
    else missing.push('Lawinenlage: Die Route liegt in keiner Region der geladenen Berichte.');
  }

  var wx = inp.weather;
  if (!wx || wx.state === 'idle') { missing.push('Wetter: nicht geladen. Es wird nur auf Knopfdruck im Abschnitt „Wetter entlang der Route“ abgerufen.'); open = true; }
  else if (wx.state === 'loading') { missing.push('Wetter: wird noch geladen, hier noch nicht berücksichtigt.'); open = true; }
  else {
    var results = wx.results || [], ok = results.filter(function (res) { return res.state === 'ok'; });
    add('weather', 'Wetter', weatherFindings(ok, opts).map(entryOf));
    if (!results.length) missing.push('Wetter: keine Stützpunkte für die Route.');
    else if (!ok.length) { missing.push('Wetter: nicht abrufbar, hier nicht berücksichtigt.'); open = true; }
    else if (ok.length < results.length) { missing.push('Wetter: für ' + ok.length + ' von ' + results.length + ' Stützpunkten nicht abrufbar.'); open = true; }
  }

  var count = groups.reduce(function (n, g) { return n + g.entries.length; }, 0), headline;
  if (count) headline = plural(count, 'Eintrag', 'Einträge') + ' aus ' + plural(groups.length, 'Quelle', 'Quellen') + ' zur Route.';
  else if (open) headline = 'Noch keine Ergebnisse: nicht alle Quellen sind geladen.';
  else headline = 'Keine Ergebnisse: Die geladenen Quellen enthalten nichts zu dieser Route.';
  return { title: TITLE, headline: headline, groups: groups, missing: missing, notes: [SCOPE_NOTE, LIMIT_NOTE], count: count };
}
