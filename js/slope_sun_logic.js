// Hangbesonnung (RI15g): Wann kann die Sonne einen Hang treffen, soweit nur seine eigene Lage das bestimmt (Eigenschatten)? Reine Logik ohne DOM, Karte und Netz.
// Eingang: Sonnenstand aus sun_logic.js (RI15f) und ein Hang aus Neigung (RI13a) und Azimut der Hangrichtung (RI14a), z. B. eine Probe aus routeAspect
// ({ slope, azimuthDeg, flat }) oder das Ergebnis von terrainAspect.
//
// Methode (Text für die Anzeige: METHOD_TEXT; Begründung in docs/METHODEN.md, Hangbesonnung RI15g):
// - Die Fläche des Hangs hat die Neigung slope (0 = waagrecht) und schaut in die Richtung azimuthDeg (bergab gesehen, 0 = Nord, 90 = Ost). Die Sonne trifft sie, wenn
//   der Winkel zwischen Sonnenstrahl und Flächennormale unter 90 Grad liegt (incidenceAngle in sun_logic.js) und die Sonne über dem Horizont steht. Liegt der Winkel
//   darüber, steht die Sonne hinter dem Hang: Eigenschatten.
// - Horizont: Die Sonne zählt als aufgegangen, wenn ihre geometrische Höhe über SUNRISE_ALTITUDE (-0,833 Grad) liegt, wie bei Auf- und Untergang in sunTimes. Auf flachem
//   Gelände fällt die erste Besonnung daher genau mit dem Sonnenaufgang zusammen. Die Strahlenbrechung wirkt nur in diesem Horizontwert; der Einfallswinkel wird mit
//   der geometrischen Höhe gerechnet (Unterschied unter einem Grad nahe dem Horizont, darüber vernachlässigbar). Mit opts.altitude lässt sich ein anderer Horizontwinkel wählen.
// - Flach: Ist der Hang als flach gekennzeichnet (flat) oder hat er keine Neigung, gibt es keine Richtung ("kein Süden erfinden"); die Sonne trifft ihn, sobald sie über
//   dem Horizont steht. Ein Hang mit Neigung, aber ohne Hangrichtung ist unbekannt, nicht flach.
// - Tag: Der Sonnentag von sunTimes (Mitternacht zu Mitternacht nach mittlerer Ortszeit, unabhängig von der Zeitzone). Die Zeiträume werden im Abstand stepMinutes
//   (5 Minuten) abgetastet und die Übergänge zwischen Licht und Schatten auf eine Sekunde genau eingegrenzt. Eine Besonnung, die kürzer als der Abtastabstand ist und
//   zwischen zwei Abtastpunkten beginnt und endet, geht verloren (nur bei streifendem Einfall am Rand der Besonnung möglich).
// - Polartag: Steht die Sonne den ganzen Tag über dem Horizont, beginnt die Besonnung am Tagesanfang und endet am Tagesende; erste und letzte Besonnung sind dann
//   die Grenzen des Sonnentags (dayStart, dayEnd).
// Nur der Eigenschatten: Berge, Grate und Wände im Umfeld werfen Schatten, die hier nicht vorkommen (horizon: 'none'). Im Tal, im Winter und an Nordhängen
// ist die tatsächliche Besonnung deshalb oft kürzer, die Zeit der ersten Besonnung später und die der letzten früher. Auch Wald, Wolken und Gebäude fehlen. Keine Bewertung.

import { sunPosition, sunTimes, incidenceAngle, validCoord, SUNRISE_ALTITUDE } from './sun_logic.js';

export const STEP_MINUTES = 5;   // Abtastabstand über den Tag (Minuten)
export const HORIZON = 'none';   // Pflichtfeld im Ergebnis: ohne Fernschatten

export const METHOD_TEXT = 'Besonnung des Hangs nur aus seiner eigenen Lage: Die Sonne trifft ihn, wenn sie über dem Horizont steht und nicht hinter der Hangfläche (Neigung und Hangrichtung ' +
  'aus dem Höhenmodell). Beschattung durch umliegende Berge ist nicht enthalten, im Tal, im Winter und an Nordhängen ist die tatsächliche Besonnung deshalb oft kürzer und beginnt später ' +
  'und endet früher. Wald, Wolken und Gebäude fehlen ebenfalls. Reine Geometrie, keine Zusage und keine Bewertung.';

// Hang prüfen und vereinheitlichen. hang = { slope, azimuthDeg, flat } (Grad). Ergebnis { slope, azimuthDeg, flat } oder null, wenn unbekannt oder ungültig.
function normalizeSlope(hang) {
  if (!hang || typeof hang.slope !== 'number' || !isFinite(hang.slope) || hang.slope < 0 || hang.slope > 90) return null;
  if (hang.flat === true || hang.slope === 0) return { slope: hang.slope, azimuthDeg: null, flat: true };
  if (typeof hang.azimuthDeg !== 'number' || !isFinite(hang.azimuthDeg)) return null;
  return { slope: hang.slope, azimuthDeg: ((hang.azimuthDeg % 360) + 360) % 360, flat: false };
}

function horizonOf(opts) {
  return opts && typeof opts.altitude === 'number' && isFinite(opts.altitude) ? opts.altitude : SUNRISE_ALTITUDE;
}

// Beurteilung für einen Sonnenstand sun = { azimuth, altitude }: { lit, reason, incidenceDeg }.
// reason: 'lit' (besonnt), 'night' (Sonne unter dem Horizont) oder 'selfShadow' (Sonne über dem Horizont, aber hinter der Hangfläche).
// incidenceDeg ist bei flachem Hang der Winkel zum Zenit (90 - Höhe) und bei Sonne unter dem Horizont trotzdem gerechnet.
function judge(h, sun, horizon) {
  var inc = incidenceAngle(h.flat ? 0 : h.slope, h.flat ? 0 : h.azimuthDeg, sun.azimuth, sun.altitude);
  if (!(sun.altitude > horizon)) return { lit: false, reason: 'night', incidenceDeg: inc };
  if (h.flat || inc < 90) return { lit: true, reason: 'lit', incidenceDeg: inc };   // flach: nur die Höhe zählt (Horizont schon geprüft)
  return { lit: false, reason: 'selfShadow', incidenceDeg: inc };
}

// Besonnung eines Hangs zu einem Zeitpunkt t (Date oder ms, UTC) am Ort lat, lon (Grad, Ost positiv).
// Ergebnis { lit, reason ('lit' | 'night' | 'selfShadow'), incidenceDeg, azimuth, altitude, horizon: 'none' }. Null bei ungültiger Eingabe oder unbekanntem Hang.
export function slopeSunAt(t, lat, lon, hang, opts) {
  return slopeSunFor(sunPosition(t, lat, lon), hang, opts);
}

// Wie slopeSunAt für einen schon berechneten Sonnenstand sun = { azimuth, altitude } (Grad). Der Kartenlayer Sonne und Schatten (CT-3b) rechnet den Sonnenstand
// einmal je Kartenkachel und beurteilt damit viele Rasterzellen, ohne ihn für jede Zelle neu zu bestimmen. Gleiche Regel und gleiches Ergebnis wie slopeSunAt.
export function slopeSunFor(sun, hang, opts) {
  var h = normalizeSlope(hang);
  if (!h || !sun) return null;
  var j = judge(h, sun, horizonOf(opts));
  return { lit: j.lit, reason: j.reason, incidenceDeg: j.incidenceDeg, azimuth: sun.azimuth, altitude: sun.altitude, horizon: HORIZON };
}

// Besonnung eines Hangs über den Sonnentag, in den t fällt (Tag wie in sunTimes).
// opts: stepMinutes (Abtastabstand, Standard STEP_MINUTES), altitude (Horizontwinkel in Grad, Standard SUNRISE_ALTITUDE).
// Ergebnis {
//   horizon: 'none' (Pflichtfeld: ohne Fernschatten), flat (Hang ohne Richtung), state ('normal' | 'polarDay' | 'polarNight' aus sunTimes),
//   dayStart, dayEnd (Date, Grenzen des Sonnentags), intervals [{ start, end, minutes }] (Zeiträume mit Besonnung, aufsteigend),
//   firstLight, lastLight (Date, null ohne Besonnung), durationMinutes (Summe), dayLengthMinutes (Zeit mit Sonne über dem Horizont, wie sunTimes),
//   stepMinutes, method
// }. Null bei ungültiger Eingabe oder unbekanntem Hang (slope fehlt oder Hangrichtung fehlt bei geneigtem, nicht flachem Hang).
export function slopeSunDay(t, lat, lon, hang, opts) {
  var h = normalizeSlope(hang);
  if (!h || !validCoord(lat, lon)) return null;
  var times = sunTimes(t, lat, lon, opts && opts.altitude);
  if (!times) return null;
  var horizon = horizonOf(opts);
  var stepMin = opts && opts.stepMinutes > 0 ? opts.stepMinutes : STEP_MINUTES, stepMs = stepMin * 60000;
  var t0 = times.solarNoon.getTime() - 12 * 3600000, t1 = t0 + 24 * 3600000;

  function lit(ms) { return judge(h, sunPosition(ms, lat, lon), horizon).lit; }
  // Übergang zwischen a (Zustand fa) und b (anderer Zustand) auf eine Sekunde genau: Halbierung
  function edge(a, fa, b) {
    while (b - a > 1000) { var m = (a + b) / 2; if (lit(m) === fa) a = m; else b = m; }
    return (a + b) / 2;
  }

  var intervals = [], prev = t0, prevLit = lit(t0), start = prevLit ? t0 : null;
  for (var ms = t0 + stepMs; ; ms += stepMs) {
    var cur = Math.min(ms, t1), curLit = lit(cur);
    if (curLit !== prevLit) {
      var e = edge(prev, prevLit, cur);
      if (curLit) start = e; else { intervals.push([start, e]); start = null; }
    }
    prev = cur; prevLit = curLit;
    if (cur >= t1) break;
  }
  if (prevLit && start !== null) intervals.push([start, t1]);

  var out = intervals.map(function (iv) { return { start: new Date(iv[0]), end: new Date(iv[1]), minutes: (iv[1] - iv[0]) / 60000 }; });
  var total = 0;
  out.forEach(function (iv) { total += iv.minutes; });
  return {
    horizon: HORIZON, flat: h.flat, state: times.state,
    dayStart: new Date(t0), dayEnd: new Date(t1), intervals: out,
    firstLight: out.length ? out[0].start : null, lastLight: out.length ? out[out.length - 1].end : null,
    durationMinutes: total, dayLengthMinutes: times.dayLengthMinutes,
    stepMinutes: stepMin, method: METHOD_TEXT
  };
}
