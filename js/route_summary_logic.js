// Befund-Zusammenfassung "Was erwartet mich?" (CT-2, reine Logik ohne DOM und Karte). Sie stellt nur Ergebnisse zusammen, die es schon gibt:
// Schutzgebiete und Sperrungen/Hinweise ("Entlang der Route", route_context_logic.js), Lawinenlage (route_avalanche_logic.js) und Wetter
// (route_weather_logic.js). Es gibt keine neue Bewertung, keine Rangfolge und keine Empfehlung (Vorstufe der Befundliste RI16/RI17).
// Jeder Eintrag nennt den Abschnitt der Route in Kilometern, die Quelle und den Stand der Daten. Quellen, die nicht geladen sind oder
// nichts liefern konnten, werden genannt; "kein Eintrag" ist nie "keine Gefahr".
//
// Eingabe: { context, avalanche, weather } mit den Ergebnissen der Blöcke (null = noch nicht vorhanden):
//   context:   { [quellenId]: { state: 'pending' | 'ready' | 'failed', entries, info } } wie in route_context.js
//   avalanche: { state: 'loading' | 'failed' | 'ready', result } mit result von routeAvalanche (route_avalanche.js)
//   weather:   { state: 'idle' | 'loading' | 'done', results } mit results von loadRouteWeather (route_weather.js)

import { SOURCES, rangesText, formatRange, sourceProblem } from './route_context_logic.js';
import { levelText, basisLines, problemsText } from './route_avalanche_logic.js';
import { itemOf as weatherItem, ROLE_LABELS } from './route_weather_logic.js';
import { formatTime } from './avalanche_logic.js';
import { weatherStatus } from './status_bar_logic.js';

export const TITLE = 'Was erwartet mich?';
export const SCOPE_NOTE = 'Diese Zusammenfassung stellt nur die Ergebnisse der Abschnitte darunter zusammen, ohne neue Bewertung und ohne Empfehlung.';
export const LIMIT_NOTE = 'Fehlende Einträge sind keine Aussage über Risiken oder Einschränkungen. Aktuelle Lage bei Hütte, Gemeinde oder Behörde prüfen.';
export const SOURCE_NAMES = { protectedAreas: 'Digitize the Planet e.V.', closures: 'Digitize the Planet e.V.', weather: 'Open-Meteo' };
export const NO_STAND = 'Stand: keine Zeitangabe in den Daten';

function plural(n, one, many) { return n.toLocaleString('de-DE') + ' ' + (n === 1 ? one : many); }

// Einträge der beiden Quellen von "Entlang der Route": Name, Kategorie bzw. Zeitraum, Abschnitte.
function contextGroup(src, r) {
  var stand = r.info && r.info.stand ? 'Stand: ' + r.info.stand : NO_STAND;
  return r.entries.map(function (e) {
    return { title: e.title, range: rangesText(e), firstKm: e.firstKm, facts: e.meta ? [e.meta] : [], source: SOURCE_NAMES[src.id], stand: stand };
  });
}

// Stand eines Lawinenberichts: Veröffentlichung; bei abgelaufenem oder fehlendem Bericht der Grund (ohne zu wiederholen, was die Stufenzeile schon sagt).
export function avalancheStand(seg) {
  if (seg.reason === 'none') return 'Stand: kein aktueller Bericht';
  if (seg.reason === 'expired') return seg.publishedAt ? 'Stand: letzter Bericht vom ' + formatTime(seg.publishedAt) + ' Uhr' : 'Stand: kein aktueller Bericht';
  return seg.publishedAt ? 'Stand: ' + formatTime(seg.publishedAt) + ' Uhr' : NO_STAND;
}

function avalancheGroup(result) {
  return result.segments.map(function (seg) {
    var facts = [levelText(seg)].concat(basisLines(seg)), problems = problemsText(seg);
    if (problems) facts.push(problems);
    return { title: seg.regionName, range: formatRange(seg.fromKm, seg.toKm), firstKm: seg.fromKm, facts: facts,
      source: seg.source && seg.source.name ? seg.source.name : seg.sourceId, stand: avalancheStand(seg) };
  });
}

// Wetter am Stützpunkt: Werte wie im Block, Nullgradgrenze und Höhe der Route ohne Wertung nebeneinander.
function weatherEntry(res) {
  var item = weatherItem(res), rows = {};
  item.rows.forEach(function (row) { rows[row.label] = row.value; });
  var facts = [['Wetter', 'Temperatur', 'Wind / Böen'].filter(function (k) { return rows[k]; }).map(function (k) { return k === 'Wind / Böen' ? 'Wind / Böen ' + rows[k] : rows[k]; }).join(' · '),
    ['Nullgradgrenze', 'Höhe der Route hier'].filter(function (k) { return rows[k]; }).map(function (k) { return k + ' ' + rows[k]; }).join(' · ')].filter(Boolean);
  var st = weatherStatus(res.forecast.time);
  return { title: ROLE_LABELS[res.point.role] || 'Punkt', range: formatRange(res.point.km, res.point.km), firstKm: res.point.km, facts: facts,
    source: SOURCE_NAMES.weather, stand: st.text.indexOf('Stand') === 0 ? 'Stand: ' + st.text.slice(6) + ' (Ortszeit)' : 'Stand: nicht angegeben' };
}

// Zusammenfassung. Ergebnis { title, headline, groups: [{ id, label, entries }], missing: [Text], notes: [Text], count }.
// entries: { title, range, firstKm, facts: [Zeile], source, stand }, je Gruppe nach Kilometer sortiert. groups enthält nur Quellen mit Einträgen.
export function buildSummary(input) {
  var inp = input || {}, groups = [], missing = [], open = false;   // open: mindestens eine Quelle ist nicht (vollständig) geladen
  function add(id, label, entries) {
    if (!entries.length) return;
    groups.push({ id: id, label: label, entries: entries.slice().sort(function (a, b) { return a.firstKm - b.firstKm; }) });
  }

  SOURCES.forEach(function (src) {
    var r = inp.context && inp.context[src.id] ? inp.context[src.id] : { state: 'pending', entries: [] };
    var problem = sourceProblem(src, r.state);
    if (problem) { missing.push(problem); open = true; } else add(src.id, src.label, contextGroup(src, r));
  });

  var av = inp.avalanche;
  if (!av || av.state === 'loading') { missing.push('Lawinenlage: wird noch geladen, hier noch nicht berücksichtigt.'); open = true; }
  else if (av.state !== 'ready' || !av.result) { missing.push('Lawinenlage: nicht verfügbar, hier nicht berücksichtigt.'); open = true; }
  else {
    add('avalanche', 'Lawinenlage', avalancheGroup(av.result));
    if (av.result.segments.length) av.result.uncovered.forEach(function (u) { missing.push('Lawinenlage: für ' + formatRange(u[0], u[1]) + ' liegt keine Region der geladenen Berichte vor.'); });
    else missing.push('Lawinenlage: Die Route liegt in keiner Region der geladenen Berichte.');
  }

  var wx = inp.weather;
  if (!wx || wx.state === 'idle') { missing.push('Wetter: nicht geladen. Es wird nur auf Knopfdruck im Abschnitt „Wetter entlang der Route“ abgerufen.'); open = true; }
  else if (wx.state === 'loading') { missing.push('Wetter: wird noch geladen, hier noch nicht berücksichtigt.'); open = true; }
  else {
    var results = wx.results || [], ok = results.filter(function (res) { return res.state === 'ok'; });
    add('weather', 'Wetter', ok.map(weatherEntry));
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
