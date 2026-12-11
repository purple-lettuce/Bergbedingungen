// Befundmodell (RI16, reine Logik ohne DOM und Karte). Ein Befund (Finding) ist eine beschreibende Aussage eines Analysemoduls zu einem Streckenstück:
// Kilometerbereich, Uhrzeit (aus der Tourzeit, TV-1), Werte mit Einheit, Quelle und Stand, Grenzen. Er enthält keine Zahlenwertung, keinen Gesamtwert, keine
// Ampel und keine Empfehlung (E9); die Stufe ist vorerst immer 'info'. Die Adapter wandeln die vorhandenen Ergebnisse der Analysemodule um, ohne diese zu ändern:
// "Entlang der Route" (Schutzgebiete, Sperrungen), Lawinenlage, Wetter, Steigung und Sonne. Schema und Felder: docs/ALPINE_RISK_ENGINE.md.
//
// Finding {
//   schema     'mountain-radar/finding/1'
//   id         stabile Kennung, z. B. 'avalanche:R1:1.000'
//   module     'protected_area' | 'closure' | 'avalanche' | 'weather' | 'terrain' | 'sun' | 'coincidence'
//   lane       Kennung der Spur oder null (Spuren kommen mit TV-8)
//   severity   'info' | 'hinweis' | 'beachten'
//   fromKm, toKm   Kilometerbereich (bei einem Punkt gleich)
//   ranges     [[fromKm, toKm]]  alle Teilstrecken desselben Befunds (z. B. ein Schutzgebiet, das die Route mehrfach schneidet); fromKm/toKm umfassen sie
//   fromTime, toTime   UTC-Millisekunden der Ankunft bei fromKm und toKm nach der Tourzeit (Annahme, keine Prognose) oder null
//   title, explanation   Titel und kurze Erläuterung
//   facts      [{ label, value, unit, text, line }]  value Zahl oder Text oder null (unbekannt, nie 0), unit Einheit oder null, text die angezeigte Zeile,
//              line Nummer der Zeile in der Zusammenfassung (Fakten mit gleicher Nummer stehen in einer Zeile)
//   evidence   Verweis auf die Herkunft im Modul (Objekt, nur Daten)
//   source     { name, url, stand }  stand ist Text ("05.12.2026, 06:51", "keine Zeitangabe in den Daten")
//   limits     Grenzen der Aussage als Text oder null
// }

import { SOURCES, rangesText } from './route_context_logic.js';
import { levelText, basisLines, problemsText, sourceText, reportLink, REGIONAL_NOTE } from './route_avalanche_logic.js';
import { itemOf as weatherItem, ROLE_LABELS } from './route_weather_logic.js';
import { formatTime } from './avalanche_logic.js';
import { weatherStatus } from './status_bar_logic.js';
import { sectionRuns as slopeRuns, runItem as slopeRunItem, classId, classLabel, SOURCE_NAMES as SLOPE_SOURCES, SCOPE_NOTE as SLOPE_LIMITS } from './route_slope_view_logic.js';
import { sectionRuns as sunRuns, runItem as sunRunItem, whenText, HINT as SUN_LIMITS } from './route_sun_view_logic.js';

export const SCHEMA = 'mountain-radar/finding/1';
export const MODULES = ['protected_area', 'closure', 'avalanche', 'weather', 'terrain', 'sun', 'coincidence'];
export const SEVERITIES = ['info', 'hinweis', 'beachten'];
export const NO_STAND = 'keine Zeitangabe in den Daten';
export const SOURCE_NAMES = { protectedAreas: 'Digitize the Planet e.V.', closures: 'Digitize the Planet e.V.', weather: 'Open-Meteo' };
export const SOURCE_URLS = { protectedAreas: 'https://digitizetheplanet.org/', closures: 'https://digitizetheplanet.org/', weather: 'https://open-meteo.com/' };

// Bewertungswörter, die in keinem Text eines Befunds vorkommen dürfen (Informieren statt entscheiden). Der Test prüft alle Adapter damit.
export const BANNED_WORDS = ['sicher', 'sichere', 'sicherer', 'sicheres', 'ungefährlich', 'gefährlich', 'gefährliche', 'empfehle', 'empfehlen', 'empfohlen', 'empfehlung', 'ratsam', 'verboten', 'freigabe', 'unbedenklich'];

function num(v) { return typeof v === 'number' && isFinite(v); }
function km3(v) { return (Math.round(v * 1000) / 1000).toFixed(3); }

// Uhrzeit (UTC-ms) für einen Streckenkilometer aus der Tourzeit (createTourTime, tour_time_logic.js); null ohne Tourzeit oder außerhalb der Strecke.
export function timeAt(tourTime, km) {
  if (!tourTime || typeof tourTime.etaAt !== 'function' || !num(km)) return null;
  var eta = tourTime.etaAt(km);
  return eta && num(eta.ms) ? eta.ms : null;
}

export function fact(label, value, unit, text, line) {
  return { label: label, value: value == null ? null : value, unit: unit || null, text: text, line: line == null ? 0 : line };
}

// Befund anlegen. Fehlende Felder werden zu null bzw. leeren Listen; die Zeiten kommen aus opts.tourTime.
export function makeFinding(f, opts) {
  var tt = opts && opts.tourTime ? opts.tourTime : null;
  var ranges = f.ranges && f.ranges.length ? f.ranges.map(function (r) { return [r[0], r[1]]; }) : [[f.fromKm, f.toKm]];
  var fromKm = Math.min.apply(null, ranges.map(function (r) { return r[0]; })), toKm = Math.max.apply(null, ranges.map(function (r) { return r[1]; }));
  return {
    schema: SCHEMA, id: f.id, module: f.module, lane: f.lane == null ? null : f.lane, severity: f.severity || 'info',
    fromKm: fromKm, toKm: toKm, ranges: ranges, fromTime: timeAt(tt, fromKm), toTime: timeAt(tt, toKm),
    title: f.title, explanation: f.explanation || '', facts: f.facts || [], evidence: f.evidence || null,
    source: { name: f.source.name, url: f.source.url || null, stand: f.source.stand || NO_STAND }, limits: f.limits || null
  };
}

// Prüfung eines Befunds: Liste der Verstöße (leer = gültig). Prüft Schema, Modul, Stufe, Kilometer, Zeiten, Quelle und Bewertungswörter.
export function validateFinding(f) {
  var bad = [];
  if (!f || typeof f !== 'object') return ['kein Objekt'];
  if (f.schema !== SCHEMA) bad.push('Schema');
  if (!f.id || typeof f.id !== 'string') bad.push('id');
  if (MODULES.indexOf(f.module) < 0) bad.push('module');
  if (SEVERITIES.indexOf(f.severity) < 0) bad.push('severity');
  if (!num(f.fromKm) || !num(f.toKm) || f.toKm < f.fromKm) bad.push('Kilometerbereich');
  if (f.fromTime !== null && !num(f.fromTime)) bad.push('fromTime');
  if (f.toTime !== null && !num(f.toTime)) bad.push('toTime');
  if (num(f.fromTime) && num(f.toTime) && f.toTime < f.fromTime) bad.push('Zeitbereich');
  if ((f.fromTime === null) !== (f.toTime === null)) bad.push('Zeiten nur zusammen');
  if (!f.title) bad.push('title');
  if (!Array.isArray(f.facts)) bad.push('facts');
  if (!f.source || !f.source.name || !f.source.stand) bad.push('source');
  var words = bannedWords(textOf(f));
  if (words.length) bad.push('Bewertungswort: ' + words.join(', '));
  return bad;
}

function textOf(f) {
  var parts = [f.title, f.explanation, f.limits, f.source && f.source.name];
  (f.facts || []).forEach(function (x) { parts.push(x.label, x.text); if (typeof x.value === 'string') parts.push(x.value); });
  return parts.filter(Boolean).join('\n');
}

// Bewertungswörter in einem Text (ganze Wörter, Groß-/Kleinschreibung egal).
export function bannedWords(text) {
  var found = [];
  (String(text || '').toLowerCase().match(/[a-zäöüß]+/g) || []).forEach(function (w) { if (BANNED_WORDS.indexOf(w) >= 0 && found.indexOf(w) < 0) found.push(w); });
  return found;
}

// ---- Adapter ----

// "Entlang der Route": Schutzgebiete und Sperrungen. context: { [quellenId]: { state, entries, info } } wie in route_context.js; nur Quellen mit state 'ready'.
export function contextFindings(context, opts) {
  var out = [];
  SOURCES.forEach(function (src) {
    var r = context && context[src.id];
    if (!r || r.state !== 'ready') return;
    var stand = r.info && r.info.stand ? r.info.stand : NO_STAND;
    (r.entries || []).forEach(function (e) {
      out.push(makeFinding({
        id: (src.id === 'closures' ? 'closure:' : 'protected_area:') + e.key + ':' + km3(e.firstKm), module: src.id === 'closures' ? 'closure' : 'protected_area',
        ranges: e.ranges, title: e.title, explanation: src.one + ' berührt die Route ' + rangesText(e) + '.',
        facts: e.meta ? [fact('Art', e.meta, null, e.meta, 0)] : [], evidence: { sourceId: src.id, key: e.key },
        source: { name: SOURCE_NAMES[src.id], url: SOURCE_URLS[src.id], stand: stand }
      }, opts));
    });
  });
  return out;
}

// Stand eines Lawinenberichts (ohne Vorsatz "Stand:"); bei abgelaufenem oder fehlendem Bericht der Grund.
export function avalancheStandText(seg) {
  if (seg.reason === 'none') return 'kein aktueller Bericht';
  if (seg.reason === 'expired') return seg.publishedAt ? 'letzter Bericht vom ' + formatTime(seg.publishedAt) + ' Uhr' : 'kein aktueller Bericht';
  return seg.publishedAt ? formatTime(seg.publishedAt) + ' Uhr' : NO_STAND;
}

// Lawinenlage: ein Befund je Abschnitt (Region) aus dem Ergebnis von routeAvalanche (result.segments).
export function avalancheFindings(result, opts) {
  if (!result || !Array.isArray(result.segments)) return [];
  return result.segments.map(function (seg) {
    var facts = [fact('Gefahrenstufe', seg.level == null ? null : seg.level, null, levelText(seg), 0)];
    basisLines(seg).forEach(function (l, i) { facts.push(fact('Grundlage', null, null, l, i + 1)); });
    var problems = problemsText(seg);
    if (problems) facts.push(fact('Lawinenprobleme', (seg.problemTypes || []).join(', '), null, problems, facts.length));
    return makeFinding({
      id: 'avalanche:' + seg.regionId + ':' + km3(seg.fromKm), module: 'avalanche', fromKm: seg.fromKm, toKm: seg.toKm,
      title: seg.regionName, explanation: sourceText(seg), facts: facts,
      evidence: { regionId: seg.regionId, sourceId: seg.sourceId, status: seg.status || null, validFrom: seg.validFrom || null, validUntil: seg.validUntil || null, link: reportLink(seg) },
      source: { name: seg.source && seg.source.name ? seg.source.name : seg.sourceId, url: seg.source && seg.source.attribution_url ? seg.source.attribution_url : null, stand: avalancheStandText(seg) },
      limits: REGIONAL_NOTE
    }, opts);
  });
}

// Wetter: ein Befund je Stützpunkt mit Wetter (state 'ok'); results von loadRouteWeather. Die Uhrzeit ist die Ankunft am Stützpunkt, der Wert gilt für "jetzt" (bis TV-4).
export function weatherFindings(results, opts) {
  var out = [];
  (results || []).forEach(function (res) {
    if (res.state !== 'ok') return;
    var item = weatherItem(res), rows = {}, f = res.forecast, p = res.point;
    item.rows.forEach(function (row) { rows[row.label] = row.value; });
    var facts = [];
    if (rows['Wetter']) facts.push(fact('Wetter', f.code, null, rows['Wetter'], 0));
    if (rows['Temperatur']) facts.push(fact('Temperatur', num(f.temperature) ? f.temperature : null, '°C', rows['Temperatur'], 0));
    if (rows['Wind / Böen']) facts.push(fact('Wind / Böen', null, 'km/h', 'Wind / Böen ' + rows['Wind / Böen'], 0));
    if (rows['Nullgradgrenze']) facts.push(fact('Nullgradgrenze', num(f.freezingLevel) ? Math.round(f.freezingLevel / 10) * 10 : null, 'm', 'Nullgradgrenze ' + rows['Nullgradgrenze'], 1));
    if (rows['Höhe der Route hier']) facts.push(fact('Höhe der Route hier', num(p.ele) ? Math.round(p.ele) : null, 'm', 'Höhe der Route hier ' + rows['Höhe der Route hier'], 1));
    var hourly = f.hourMs != null, st = weatherStatus(f.time);
    out.push(makeFinding({
      id: 'weather:' + p.role + ':' + km3(p.km), module: 'weather', fromKm: p.km, toKm: p.km, title: ROLE_LABELS[p.role] || 'Punkt',
      explanation: hourly ? 'Wetterwerte des Modells am Stützpunkt der Route zur angenommenen Uhrzeit der Tourzeit.' : 'Wetterwerte des Modells am Stützpunkt der Route.',
      facts: facts, evidence: { role: p.role, lat: p.lat, lon: p.lon, modelTime: f.time || null },
      source: { name: SOURCE_NAMES.weather, url: SOURCE_URLS.weather, stand: hourly ? 'Modellwerte zur Uhrzeit der Tourzeit (Annahme)' : st.text.indexOf('Stand') === 0 ? st.text.slice(6) + ' (Ortszeit)' : 'nicht angegeben' }
    }, opts));
  });
  return out;
}

// Steigung: ein Befund je Streckenstück gleicher Klasse, aber nur ab 30° und für Stücke ohne Wert (unbekannt, nie als flach gemeldet). result von routeSlope.
export function terrainFindings(result, opts) {
  if (!result || !Array.isArray(result.sections)) return [];
  var out = [];
  slopeRuns(result).forEach(function (run) {
    if (run.cls === 0) return;
    var item = slopeRunItem(run);
    out.push(makeFinding({
      id: 'terrain:' + classId(run.cls) + ':' + km3(run.fromKm), module: 'terrain', fromKm: run.fromKm, toKm: run.toKm, title: 'Geländeneigung ' + classLabel(run.cls),
      explanation: 'Neigung des Geländes laut Höhenmodell, nicht des Weges.',
      facts: [fact('Steilste Probe', run.maxDeg == null ? null : Math.round(run.maxDeg), '°', item.lines[0], 0)].concat(item.lines.slice(1).map(function (l, i) { return fact('Anteile', null, null, l, i + 1); })),
      evidence: { classId: classId(run.cls), maxKm: run.maxKm == null ? null : run.maxKm, sections: run.sections },
      source: { name: SLOPE_SOURCES[result.source] || 'Höhenmodell (Quelle unbekannt)', url: null, stand: 'berechnet im Browser' }, limits: SLOPE_LIMITS
    }, opts));
  });
  return out;
}

// Sonne: ein Befund je Streckenstück gleichen Zustands. result und query von routeSun bzw. sunFromAspect (result.query).
export function sunFindings(result, opts) {
  if (!result || !result.ok) return [];
  return sunRuns(result).map(function (run) {
    var item = sunRunItem(run, result.query);
    return makeFinding({
      id: 'sun:' + item.id + ':' + km3(run.fromKm), module: 'sun', fromKm: run.fromKm, toKm: run.toKm, title: item.title,
      explanation: 'Berechnete Hangbesonnung (nur Eigenschatten) ' + whenText(result.query) + '.',
      facts: item.lines.map(function (l, i) { return fact(i === 0 ? 'Besonnung' : 'Zeiten', null, null, l, i); }),
      evidence: { state: run.state, dayClass: run.dayClass || null, sections: run.sections.length },
      source: { name: 'Berechnung aus Sonnenstand und Höhenmodell', url: null, stand: 'berechnet ' + whenText(result.query) }, limits: SUN_LIMITS
    }, opts);
  });
}

// Alle Befunde aus den Ergebnissen der Blöcke. input: { context, avalanche, weather, slope, sun } mit den Zuständen der Blöcke (null oder nicht bereit = keine Befunde);
// opts: { tourTime }. Die Reihenfolge ist Modul, dann Kilometer (keine Rangfolge).
export function collectFindings(input, opts) {
  var inp = input || {}, out = [];
  out = out.concat(contextFindings(inp.context, opts));
  if (inp.avalanche && inp.avalanche.state === 'ready' && inp.avalanche.result) out = out.concat(avalancheFindings(inp.avalanche.result, opts));
  if (inp.weather && inp.weather.state === 'done') out = out.concat(weatherFindings(inp.weather.results, opts));
  if (inp.slope) out = out.concat(terrainFindings(inp.slope, opts));
  if (inp.sun) out = out.concat(sunFindings(inp.sun, opts));
  return out;
}

// Uhrzeitbereich eines Befunds als Text in der Ortszeit ("etwa 09:10 bis 09:40"); leer ohne Zeiten. localTime: tourTime.localTime.
export function timeText(f, localTime) {
  if (!f || f.fromTime == null || typeof localTime !== 'function') return '';
  var a = localTime(f.fromTime), b = localTime(f.toTime);
  return 'etwa ' + (a === b ? a : a + ' bis ' + b);
}
