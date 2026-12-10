// Tourzeit (TV-1), reine Logik ohne DOM, Karte und Netz. Ordnet jedem Streckenkilometer eine Uhrzeit zu (etaAt) und jeder Uhrzeit einen Kilometer (kmAt).
// Es ist eine Annahme des Nutzers (Datum, Startzeit, Tempo, Pausen), keine Prognose: Persönliche Leistung, Wetter und Schneelage fließen nicht ein (E22).
//
// Eingabe createTourTime(input):
//   samples   [{ km, ele, time }]  Streckenkilometer aufsteigend, ele (m) oder null, time (UTC-ms, nur für source 'file'). Die Höhenreihe kommt vom Aufrufer (GPX-Höhen
//             oder Höhenmodell); fehlende Höhe ist null und zählt nie als 0 Höhenmeter.
//   date, startTime  'JJJJ-MM-TT' und 'HH:MM' in der Ortszeit der Zeitzone (timeZone, Voreinstellung Europe/Vienna, E21; Umrechnung über parseQuery/localToUtc
//             aus route_sun_logic.js, Sommerzeit-Lücke und doppelte Stunde wie in METHODEN, Zeitbezug)
//   pace      { horizontalKmh, ascentMh, descentMh, paceFactor } (fehlende Werte: DEFAULT_PACE). paceFactor ist ein Geschwindigkeitsfaktor (1,2 = 20 Prozent schneller).
//   pauses    [{ km, minutes }]  Pause beim Kilometer km; etaAt(km) nennt die Ankunft, die Pause folgt danach.
//   source    'pace' (Voreinstellung) oder 'file' (Zeiten der Datei; nur, wenn jeder Punkt eine Zeit hat, Datum, Startzeit, Tempo und Pausen entfallen).
//
// Gehzeit je Abschnitt (Begründung in docs/METHODEN.md, Abschnitt „Tourzeit“): Schweizer Wanderzeit. horizontal = Länge / horizontalKmh, vertikal = Aufstieg / ascentMh +
// Abstieg / descentMh; es zählt der größere Anteil plus die Hälfte des kleineren, geteilt durch paceFactor. Aufstieg und Abstieg zählen mit der Hysterese der Statistik
// (HYSTERESIS_M); eine gezählte Höhenänderung verteilt sich nach Länge auf die Abschnitte seit dem vorigen Bezugspunkt, damit ein einzelner Abschnitt nicht
// überzeichnet wird. Abschnitte ohne bekannte Höhe zählen nur horizontal; verticalKnown nennt, ob jeder Punkt eine Höhe hat.

import { parseQuery, localTimeText, describeTimeZone, validTimeZone, DEFAULT_TIME_ZONE } from './route_sun_logic.js';
import { HYSTERESIS_M } from './route_stats.js';

export const DEFAULT_PACE = { horizontalKmh: 4, ascentMh: 300, descentMh: 500, paceFactor: 1 };   // Angaben der Wanderwege-Verbände (Alpenverein, Schweizer Wanderwege)

var HOUR_MS = 3600000, MIN_MS = 60000;

function error(text) { return { ok: false, error: text }; }
function num(v) { return typeof v === 'number' && isFinite(v); }

// Tempo prüfen: fehlende Werte aus DEFAULT_PACE, alle Werte müssen positive Zahlen sein. Ergebnis { ok, pace } oder { ok: false, error }.
export function resolvePace(p) {
  var o = p || {}, out = {};
  var keys = ['horizontalKmh', 'ascentMh', 'descentMh', 'paceFactor'];
  for (var i = 0; i < keys.length; i++) {
    var v = o[keys[i]] == null ? DEFAULT_PACE[keys[i]] : o[keys[i]];
    if (!num(v) || !(v > 0)) return error('Tempo ungültig: ' + keys[i] + ' muss eine positive Zahl sein.');
    out[keys[i]] = v;
  }
  return { ok: true, pace: out };
}

function fmt(n) { return String(Math.round(n * 10) / 10).replace('.', ','); }

// Fester Hinweistext zur Annahme.
export function assumptionText(startText, pace, pauseCount) {
  var t = 'Annahme des Nutzers (Start ' + startText + ', Tempo ' + fmt(pace.horizontalKmh) + ' km/h, ' + fmt(pace.ascentMh) + ' m/h Aufstieg, ' + fmt(pace.descentMh) + ' m/h Abstieg';
  if (pace.paceFactor !== 1) t += ', Faktor ' + fmt(pace.paceFactor);
  if (pauseCount) t += ', ' + pauseCount + (pauseCount === 1 ? ' Pause' : ' Pausen');
  return t + '), keine Prognose.';
}
export const FILE_TEXT = 'Zeiten aus der Datei (Aufzeichnung), keine Prognose.';
export const NO_VERTICAL_TEXT = 'Ohne vollständige Höhen zählt für die Gehzeit nur der horizontale Anteil.';

// Aufstieg und Abstieg je Abschnitt (Index i: Abschnitt von Probe i bis i + 1) mit Hysterese. Ergebnis { up, down }; ohne Höhe überall 0 (Aufrufer prüft verticalKnown).
function verticalPerSegment(samples, h) {
  var n = samples.length, up = [], down = [];
  for (var s = 0; s < n - 1; s++) { up.push(0); down.push(0); }
  var ref = null, refIdx = 0;
  function spread(arr, from, to, amount) {
    var total = samples[to].km - samples[from].km;
    if (!(total > 0)) { arr[to - 1] += amount; return; }
    for (var k = from; k < to; k++) arr[k] += amount * (samples[k + 1].km - samples[k].km) / total;
  }
  for (var i = 0; i < n; i++) {
    var e = samples[i].ele;
    if (e == null) continue;
    if (ref == null) { ref = e; refIdx = i; }
    else if (e - ref >= h) { spread(up, refIdx, i, e - ref); ref = e; refIdx = i; }
    else if (ref - e >= h) { spread(down, refIdx, i, ref - e); ref = e; refIdx = i; }
  }
  return { up: up, down: down };
}

// Lineare Umkehrung auf einer Knotenliste: Schlüssel xs (nicht fallend) -> ys.
function interp(xs, ys, x) {
  var lo = 0, hi = xs.length - 1;
  if (x <= xs[0]) return ys[0];
  if (x >= xs[hi]) return ys[hi];
  while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (xs[mid] <= x) lo = mid; else hi = mid; }
  if (xs[hi] === xs[lo]) return ys[lo];
  return ys[lo] + (ys[hi] - ys[lo]) * (x - xs[lo]) / (xs[hi] - xs[lo]);
}

function checkSamples(samples, needTime) {
  if (!Array.isArray(samples) || samples.length < 2) return 'Mindestens zwei Proben nötig.';
  for (var i = 0; i < samples.length; i++) {
    var s = samples[i];
    if (!s || !num(s.km)) return 'Probe ' + i + ' ohne Kilometer.';
    if (i && s.km < samples[i - 1].km) return 'Kilometer müssen aufsteigen.';
    if (s.ele != null && !num(s.ele)) return 'Probe ' + i + ' hat eine ungültige Höhe.';
    if (needTime) {
      if (!num(s.time)) return 'Nicht jeder Punkt hat eine Zeit; „Zeiten aus der Datei“ ist nicht möglich.';
      if (i && s.time < samples[i - 1].time) return 'Die Zeiten der Datei laufen rückwärts.';
    }
  }
  return null;
}

// Knoten { km, arrive, depart } in UTC-ms. Zwischen depart eines Knotens und arrive des nächsten liegt eine gleichmäßige Bewegung.
function buildNodes(baseKm, baseMs, pauses) {
  var stay = {}, kms = baseKm.slice();
  pauses.forEach(function (p) { if (!(p.km in stay)) { stay[p.km] = 0; kms.push(p.km); } stay[p.km] += p.minutes * MIN_MS; });
  kms.sort(function (a, b) { return a - b; });
  var nodes = [], paused = 0;
  kms.forEach(function (k, i) {
    if (i && k === kms[i - 1]) return;
    var arrive = interp(baseKm, baseMs, k) + paused, d = stay[k] || 0;
    nodes.push({ km: k, arrive: arrive, depart: arrive + d });
    paused += d;
  });
  return nodes;
}

export function createTourTime(input) {
  var o = input || {}, mode = o.source === 'file' ? 'file' : 'pace';
  var samples = o.samples, bad = checkSamples(samples, mode === 'file');
  if (bad) return error(bad);
  var tz = o.timeZone == null ? DEFAULT_TIME_ZONE : o.timeZone;
  if (!validTimeZone(tz)) return error('Unbekannte Zeitzone: ' + String(tz));
  var n = samples.length, km0 = samples[0].km, kmN = samples[n - 1].km;
  var elevationPoints = samples.filter(function (s) { return s.ele != null; }).length;
  var out = { ok: true, error: null, mode: mode, timeZoneId: tz, startKm: km0, endKm: kmN, lengthKm: kmN - km0, verticalKnown: elevationPoints === n, elevationPoints: elevationPoints, missingElevation: n - elevationPoints };
  var baseMs = [], baseKm = [], nodes, startMs;

  if (mode === 'file') {
    startMs = samples[0].time;
    samples.forEach(function (s) { baseKm.push(s.km); baseMs.push(s.time); });
    nodes = buildNodes(baseKm, baseMs, []);
    out.pace = null; out.pauses = []; out.localStatus = 'ok'; out.assumption = FILE_TEXT;
  } else {
    var q = parseQuery({ date: o.date, time: o.startTime, timeZone: tz });
    if (!q.ok) return error(q.error);
    var pr = resolvePace(o.pace);
    if (!pr.ok) return pr;
    var pace = pr.pace, pauses = o.pauses == null ? [] : o.pauses;
    if (!Array.isArray(pauses)) return error('Pausen müssen eine Liste sein.');
    for (var i = 0; i < pauses.length; i++) {
      var p = pauses[i];
      if (!p || !num(p.km) || p.km < km0 || p.km > kmN) return error('Pause ' + i + ' liegt nicht auf der Strecke.');
      if (!num(p.minutes) || p.minutes < 0) return error('Pause ' + i + ' hat eine ungültige Dauer.');
    }
    var v = verticalPerSegment(samples, HYSTERESIS_M), cum = 0;
    baseKm.push(km0); baseMs.push(0);
    for (var s = 0; s < n - 1; s++) {
      var th = (samples[s + 1].km - samples[s].km) / pace.horizontalKmh * HOUR_MS;
      var tv = v.up[s] / pace.ascentMh * HOUR_MS + v.down[s] / pace.descentMh * HOUR_MS;
      cum += (Math.max(th, tv) + Math.min(th, tv) / 2) / pace.paceFactor;
      if (samples[s + 1].km === baseKm[baseKm.length - 1]) baseMs[baseMs.length - 1] = cum;
      else { baseKm.push(samples[s + 1].km); baseMs.push(cum); }
    }
    startMs = q.instantMs;
    baseMs = baseMs.map(function (m) { return startMs + m; });
    nodes = buildNodes(baseKm, baseMs, pauses.filter(function (x) { return x.minutes > 0; }));
    out.pace = pace; out.pauses = pauses; out.localStatus = q.localStatus;
    out.assumption = assumptionText(q.time, pace, pauses.length);
  }

  var endMs = nodes[nodes.length - 1].arrive;
  out.startMs = startMs; out.endMs = endMs; out.durationMs = endMs - startMs;
  out.timeZone = describeTimeZone(startMs, tz, o.timeZone == null ? 'default' : 'given');
  out.verticalNote = mode === 'pace' && !out.verticalKnown ? NO_VERTICAL_TEXT : null;
  out.nodes = nodes;

  function localText(ms) { return localTimeText(ms, tz); }
  out.localTime = localText;

  // Ankunft beim Kilometer km: { ms, local } oder null außerhalb der Strecke.
  out.etaAt = function (km) {
    if (!num(km) || km < km0 || km > kmN) return null;
    var lo = 0, hi = nodes.length - 1;
    while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (nodes[mid].km <= km) lo = mid; else hi = mid; }
    var a = nodes[lo], b = nodes[hi], ms;
    if (km <= a.km) ms = a.arrive;
    else if (km >= b.km) ms = b.arrive;
    else ms = a.depart + (b.arrive - a.depart) * (km - a.km) / (b.km - a.km);
    return { ms: ms, local: localText(ms) };
  };

  // Kilometer zur Zeit ms (UTC); null vor dem Start und nach dem Ende. In einer Pause gilt der Kilometer der Pause.
  out.kmAt = function (ms) {
    if (!num(ms) || ms < startMs || ms > endMs) return null;
    var lo = 0, hi = nodes.length - 1;
    while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (nodes[mid].arrive <= ms) lo = mid; else hi = mid; }
    var a = nodes[lo], b = nodes[hi];
    if (ms <= a.depart) return a.km;
    if (ms >= b.arrive) return b.km;
    return a.km + (b.km - a.km) * (ms - a.depart) / (b.arrive - a.depart);
  };

  return out;
}
