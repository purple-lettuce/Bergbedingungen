// Sonne und Schatten entlang der Route (RI15i), reine Logik ohne DOM, Karte und eigenes Netz. Wendet die Hangbesonnung (RI15g, slope_sun_logic.js) auf die Proben
// der Exposition (RI14a, route_aspect_logic.js, daraus Neigung und Hangrichtung je Probe) an und fasst sie je Abschnitt der Route zusammen. Der Sonnenstand
// kommt aus sun_logic.js (RI15f). Der Höhenabruf kommt wie bei routeAspect über opts.elevationsAlong herein; sunFromAspect rechnet ohne Abruf aus einem fertigen
// Ergebnis von routeAspect (neues Datum oder neue Uhrzeit, ohne die Kacheln noch einmal zu laden).
//
// Methode (Text für die Anzeige: METHOD_TEXT; Begründung in docs/METHODEN.md, Abschnitte und Schwellen RI15i):
// - Nur der Eigenschatten: Pflichtfelder horizon: 'none' (ohne Fernschatten) und clouds: 'none' (ohne Bewölkung). "Sonnig" heißt hier: Die Sonne steht über dem
//   Horizont und nicht hinter der Hangfläche. Es ist keine Aussage über Sonnenschein, Wetter, Wald oder Gebäude. Im Tal, im Winter und an Nordhängen ist die
//   tatsächliche Besonnung oft kürzer.
// - Zeitbezug (Entscheidung E17, ab TV-2 nur noch für die feste Uhrzeit): Der Nutzer wählt Datum und eine Uhrzeit (time) oder ein Zeitfenster (from, to) in der Ortszeit der Zeitzone timeZone. Ohne Tourzeit gibt es kein Gehzeitmodell:
//   dieselbe Uhrzeit gilt für alle Abschnitte. Mit opts.etaAt (Tourzeit, E22, tour_time_logic.js) gilt je Probe die Uhrzeit ihres Kilometers; query nennt dann nur den Starttag (Datum, Startzeit; kind 'tour'),
//   ein Zeitfenster gibt es dort nicht, und der Sonnentag für Besonnungszeiträume und Tageslänge ist der des Starttags. Alternativ at (Date oder ms) für einen Zeitpunkt. Die Zeitzone ist Pflichtbestandteil des Ergebnisses (timeZone: Kennung,
//   Abstand zu UTC zum gewählten Zeitpunkt, Sommerzeit, ob sie angegeben oder die Voreinstellung ist). Ohne Angabe gilt DEFAULT_TIME_ZONE (Europe/Vienna): Aus Koordinaten
//   lässt sich die Zeitzone ohne Zeitzonendatenbank nicht ableiten, die Anzeige muss sie deshalb neben der Zeitwahl nennen. Gerechnet wird in UTC; die Umrechnung
//   der Ortszeit (Sommerzeit, Zeitumstellung) steht in localToUtc. Eine Ortszeit, die es bei der Umstellung nicht gibt (Lücke im Frühjahr), gilt mit dem Abstand vor
//   der Umstellung (02:30 wird zu 03:30), eine doppelte (Herbst) als die frühere; localStatus im Ergebnis nennt 'gap' oder 'ambiguous'.
// - Tag: Der Sonnentag, der den lokalen Mittag (12:00 Ortszeit) des gewählten Datums enthält (Mitternacht zu Mitternacht nach mittlerer Ortszeit, wie sunTimes).
// - Je Probe: slopeSunDay liefert die Besonnungszeiträume des Tages und slopeSunAt den Zustand zum gewählten Zeitpunkt (lit, selfShadow, night). Probe ohne bekannte Neigung
//   (fehlende Höhe) ist unbekannt, nie flach und nie sonnig.
// - Je Abschnitt (die Abschnitte von routeAspect, Standard 500 m, das ist zugleich die Mindestlänge eines Streckenstücks):
//   * Zustand zum Zeitpunkt: 'sun' (Anteil besonnter Proben unter den besonnten und beschatteten mindestens SUN_SHARE), 'shade' (höchstens SHADE_SHARE), 'mixed' (dazwischen),
//     'night' (mindestens die Hälfte der bekannten Proben bei Sonne unter dem Horizont), 'unknown' (weniger als MIN_KNOWN_SHARE der Proben bekannt oder keine Probe).
//   * Besonnungszeiträume: Zeiten, in denen mindestens SECTION_LIT_SHARE (die Hälfte) der bekannten Proben besonnt ist; daraus durationMinutes, firstLight, lastLight.
//     Zusätzlich meanMinutes (Mittel der Dauer je Probe) und der Anteil an der Tageslänge (shareOfDay).
//   * Tagesklasse dayClass aus shareOfDay: 'allDay' (ganztägig sonnig, ab ALL_DAY_SHARE), 'mostlySun', 'mostlyShade' (überwiegend schattig, unter MOSTLY_SHADE_SHARE), 'none' (nie besonnt).
//     Die Schwellen sind Startwerte ohne Messgrundlage: 90 Prozent der Tageslänge lassen am Rand der Besonnung (streifender Einfall, Aufgang und Untergang über dem Hang)
//     Spielraum, die Hälfte ist die natürliche Grenze zwischen mehr Sonne und mehr Schatten. Sie sind beschreibend und keine Bewertung.
//   * Zeitfenster: litMinutes (Zeit der Besonnungszeiträume im Fenster) und sunUpMinutes (Zeit mit Sonne über dem Horizont im Fenster) bestimmen den Anteil und den Zustand
//     des Fensters mit denselben Schwellen (windowState).
// - Streckenstücke gleichen Verhaltens (runs): aufeinanderfolgende Abschnitte mit gleichem Zustand, mit km von bis. Der Anteil ohne Daten (unknown) steht getrennt in summary.
// Lücken der Route (route.gaps) werden wie in den anderen Routenanalysen nicht gesondert behandelt. Zeiten aus der GPX-Datei werden nicht verwendet.

import { routeAspect } from './route_aspect_logic.js';
import { slopeSunAt, slopeSunDay, HORIZON } from './slope_sun_logic.js';
import { sunTimes, validCoord } from './sun_logic.js';

export const DEFAULT_TIME_ZONE = 'Europe/Vienna';   // Voreinstellung, wenn keine Zeitzone angegeben ist (Alpenraum, wie die Zeitangaben des Lawinenberichts)
export const ALL_DAY_SHARE = 0.9;           // Anteil der Tageslänge, ab dem ein Abschnitt "ganztägig sonnig" heißt
export const MOSTLY_SHADE_SHARE = 0.5;      // Anteil der Tageslänge, unter dem ein Abschnitt "überwiegend schattig" heißt
export const SUN_SHARE = 0.8;               // Anteil besonnter Proben, ab dem ein Abschnitt zum Zeitpunkt (oder im Fenster) "sonnig" heißt
export const SHADE_SHARE = 0.2;             // Anteil besonnter Proben, bis zu dem er "schattig" heißt
export const SECTION_LIT_SHARE = 0.5;       // Anteil der bekannten Proben, ab dem ein Abschnitt für die Besonnungszeiträume als besonnt gilt
export const MIN_KNOWN_SHARE = 0.5;         // Anteil bekannter Proben, unter dem ein Abschnitt "unbekannt" ist
export const LABEL = 'Hangbesonnung (nur Eigenschatten), ohne Berge, Wald und Bewölkung';
export const THRESHOLDS = { allDayShare: ALL_DAY_SHARE, mostlyShadeShare: MOSTLY_SHADE_SHARE, sunShare: SUN_SHARE, shadeShare: SHADE_SHARE, sectionLitShare: SECTION_LIT_SHARE, minKnownShare: MIN_KNOWN_SHARE };

export const METHOD_TEXT = 'Berechnete Besonnung je Abschnitt aus Sonnenstand sowie Neigung und Hangrichtung des Geländes (Höhenmodell, je Probe alle 50 m): sonnig heißt, die Sonne steht ' +
  'über dem Horizont und nicht hinter der Hangfläche. Nur Eigenschatten: ohne Beschattung durch umliegende Berge und Wald, ohne Gebäude und ohne Bewölkung; im Tal, im Winter und an Nordhängen ist ' +
  'die tatsächliche Besonnung oft kürzer. Die Uhrzeit gilt für die ganze Route, es gibt keine Gehzeitprognose. Ortszeit der genannten Zeitzone. Beschreibt Sonne und Schatten, ' +
  'keine Wetterprognose und keine Eignung.';

var MIN_MS = 60000, DAY_MS = 86400000;

// ---- Zeitzone und Ortszeit ----

var formatters = {};
function formatterFor(tz) {
  if (!formatters[tz]) formatters[tz] = new Intl.DateTimeFormat('en-US', {
    timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit'
  });
  return formatters[tz];
}

// Ist tz eine gültige IANA-Kennung (z. B. 'Europe/Vienna', 'UTC')?
export function validTimeZone(tz) {
  if (typeof tz !== 'string' || !tz) return false;
  try { formatterFor(tz); return true; } catch (e) { return false; }
}

// Ortszeit eines Zeitpunkts ms (UTC) in der Zeitzone tz: { year, month, day, hour, minute, second }.
export function localParts(ms, tz) {
  var p = {};
  formatterFor(tz).formatToParts(new Date(ms)).forEach(function (x) { p[x.type] = x.value; });
  return { year: +p.year, month: +p.month, day: +p.day, hour: +p.hour % 24, minute: +p.minute, second: +p.second };
}

// Abstand der Ortszeit zu UTC in Minuten (Ost positiv) zum Zeitpunkt ms.
export function utcOffsetMinutes(ms, tz) {
  var l = localParts(ms, tz);
  return (Date.UTC(l.year, l.month - 1, l.day, l.hour, l.minute, l.second) - Math.floor(ms / 1000) * 1000) / MIN_MS;
}

function pad(n) { return (n < 10 ? '0' : '') + n; }

// "UTC+02:00" für einen Abstand in Minuten.
export function offsetText(minutes) {
  var a = Math.abs(minutes);
  return 'UTC' + (minutes < 0 ? '-' : '+') + pad(Math.floor(a / 60)) + ':' + pad(a % 60);
}

// Ortszeit als 'HH:MM' (auf die Minute gerundet); null bei ungültigem Zeitpunkt.
export function localTimeText(ms, tz) {
  if (typeof ms !== 'number' || !isFinite(ms)) return null;
  var l = localParts(Math.round(ms / MIN_MS) * MIN_MS, tz);
  return pad(l.hour) + ':' + pad(l.minute);
}

// Ortszeit (Jahr, Monat 1 bis 12, Tag, Stunde, Minute) in der Zeitzone tz -> { ms (UTC), status }. status: 'ok', 'gap' (die Ortszeit gibt es bei der Umstellung auf Sommerzeit nicht;
// es gilt der Abstand vor der Umstellung) oder 'ambiguous' (sie kommt bei der Rückstellung zweimal vor; es gilt die frühere).
export function localToUtc(year, month, day, hour, minute, tz) {
  var naive = Date.UTC(year, month - 1, day, hour, minute);
  var oA = utcOffsetMinutes(naive - DAY_MS, tz), oB = utcOffsetMinutes(naive + DAY_MS, tz);
  var uA = naive - oA * MIN_MS, uB = naive - oB * MIN_MS;
  if (oA === oB) return { ms: uA, status: 'ok' };
  var okA = utcOffsetMinutes(uA, tz) === oA, okB = utcOffsetMinutes(uB, tz) === oB;
  if (okA && okB) return { ms: Math.min(uA, uB), status: 'ambiguous' };
  if (okA) return { ms: uA, status: 'ok' };
  if (okB) return { ms: uB, status: 'ok' };
  return { ms: uA, status: 'gap' };
}

// Beschreibung der Zeitzone zum Zeitpunkt ms: { id, source ('given' | 'default'), utcOffsetMinutes, offsetText, dst }.
// dst: der Abstand ist größer als der kleinere der Abstände am 1. Januar und 1. Juli des Jahres (Sommerzeit).
export function describeTimeZone(ms, tz, source) {
  var off = utcOffsetMinutes(ms, tz), y = localParts(ms, tz).year;
  var std = Math.min(utcOffsetMinutes(Date.UTC(y, 0, 1, 12), tz), utcOffsetMinutes(Date.UTC(y, 6, 1, 12), tz));
  return { id: tz, source: source, utcOffsetMinutes: off, offsetText: offsetText(off), dst: off > std };
}

// ---- Eingabe ----

function parseDate(s) {
  var m = typeof s === 'string' && /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  var y = +m[1], mo = +m[2], d = +m[3], t = new Date(Date.UTC(y, mo - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === mo - 1 && t.getUTCDate() === d ? { year: y, month: mo, day: d } : null;
}

function parseClock(s) {
  var m = typeof s === 'string' && /^(\d{1,2}):(\d{2})$/.exec(s);
  if (!m || +m[1] > 23 || +m[2] > 59) return null;
  return { hour: +m[1], minute: +m[2] };
}

function error(text) { return { ok: false, error: text }; }

// Eingabe prüfen und in UTC umrechnen. q: { date: 'JJJJ-MM-TT', time: 'HH:MM' | from: 'HH:MM', to: 'HH:MM' | at (Date oder ms), timeZone }.
// Ergebnis { ok, error, tz, tzSource, kind ('instant' | 'window'), date, time, from, to (Ortszeit-Texte), instantMs, fromMs, toMs, noonMs, localStatus } oder { ok: false, error }.
export function parseQuery(q) {
  var o = q || {}, tz = o.timeZone == null ? DEFAULT_TIME_ZONE : o.timeZone, src = o.timeZone == null ? 'default' : 'given';
  if (!validTimeZone(tz)) return error('Unbekannte Zeitzone: ' + String(tz));
  var out = { ok: true, error: null, tz: tz, tzSource: src, localStatus: 'ok' };
  var d;
  if (o.at != null) {
    var ms = o.at instanceof Date ? o.at.getTime() : o.at;
    if (typeof ms !== 'number' || !isFinite(ms)) return error('Ungültiger Zeitpunkt.');
    var l = localParts(ms, tz);
    d = { year: l.year, month: l.month, day: l.day };
    out.kind = 'instant'; out.instantMs = ms; out.time = pad(l.hour) + ':' + pad(l.minute);
  } else {
    d = parseDate(o.date);
    if (!d) return error('Datum fehlt oder ist ungültig (Form JJJJ-MM-TT).');
    if (o.from != null || o.to != null) {
      var a = parseClock(o.from), b = parseClock(o.to);
      if (!a || !b) return error('Zeitfenster ungültig (Form HH:MM).');
      var fa = localToUtc(d.year, d.month, d.day, a.hour, a.minute, tz), fb = localToUtc(d.year, d.month, d.day, b.hour, b.minute, tz);
      if (!(fb.ms > fa.ms)) return error('Das Ende des Zeitfensters muss nach dem Anfang liegen.');
      out.kind = 'window'; out.from = pad(a.hour) + ':' + pad(a.minute); out.to = pad(b.hour) + ':' + pad(b.minute);
      out.fromMs = fa.ms; out.toMs = fb.ms; out.instantMs = fa.ms;
      out.localStatus = fa.status !== 'ok' ? fa.status : fb.status;
    } else {
      var c = parseClock(o.time);
      if (!c) return error('Uhrzeit fehlt oder ist ungültig (Form HH:MM).');
      var r = localToUtc(d.year, d.month, d.day, c.hour, c.minute, tz);
      out.kind = 'instant'; out.instantMs = r.ms; out.time = pad(c.hour) + ':' + pad(c.minute); out.localStatus = r.status;
    }
  }
  out.date = d.year + '-' + pad(d.month) + '-' + pad(d.day);
  out.noonMs = localToUtc(d.year, d.month, d.day, 12, 0, tz).ms;   // bestimmt den Sonnentag
  return out;
}

// ---- Abschnitte ----

// Zeiträume, in denen mindestens SECTION_LIT_SHARE der bekannten Proben besonnt ist. days: Ergebnisse von slopeSunDay (eines je bekannte Probe). Ergebnis [[startMs, endMs]].
function majorityIntervals(days) {
  var n = days.length, events = [];
  if (!n) return [];
  days.forEach(function (d) { d.intervals.forEach(function (iv) { events.push([iv.start.getTime(), 1], [iv.end.getTime(), -1]); }); });
  events.sort(function (a, b) { return a[0] - b[0]; });
  var out = [], active = 0, open = null, i = 0;
  while (i < events.length) {
    var t = events[i][0];
    while (i < events.length && events[i][0] === t) { active += events[i][1]; i++; }
    var lit = active > 0 && active >= SECTION_LIT_SHARE * n;
    if (lit && open === null) open = t;
    else if (!lit && open !== null) { if (t > open) out.push([open, t]); open = null; }
  }
  return out;
}

function overlapMinutes(ivs, from, to) {
  var s = 0;
  ivs.forEach(function (iv) { var a = Math.max(iv[0], from), b = Math.min(iv[1], to); if (b > a) s += (b - a) / MIN_MS; });
  return s;
}

function stateOf(share) { return share >= SUN_SHARE ? 'sun' : share <= SHADE_SHARE ? 'shade' : 'mixed'; }

// Tagesklasse aus dem Anteil an der Tageslänge (null, wenn der Anteil unbekannt ist).
export function dayClassOf(durationMinutes, shareOfDay) {
  if (durationMinutes <= 0) return 'none';
  if (shareOfDay == null) return null;
  return shareOfDay >= ALL_DAY_SHARE ? 'allDay' : shareOfDay >= MOSTLY_SHADE_SHARE ? 'mostlySun' : 'mostlyShade';
}

function inSection(s, sec, last) { return s.km >= sec.fromKm && (s.km < sec.toKm || (last && s.km <= sec.toKm)); }

function analyzeSection(sec, last, samples, ctx) {
  var inside = samples.filter(function (s) { return inSection(s, sec, last); });
  var counts = { sun: 0, shade: 0, night: 0, unknown: 0 }, days = [];
  inside.forEach(function (s) {
    var hang = { slope: s.slope, azimuthDeg: s.azimuthDeg, flat: s.flat };
    var day = validCoord(s.lat, s.lon) ? slopeSunDay(ctx.noonMs, s.lat, s.lon, hang) : null;
    var eta = ctx.etaAt ? ctx.etaAt(s.km) : null;   // Tourzeit: je Probe die Uhrzeit des Kilometers
    if (!day || (ctx.etaAt && !eta)) { counts.unknown++; return; }
    days.push(day);
    if (ctx.q.kind !== 'window') {
      var at = slopeSunAt(ctx.etaAt ? eta.ms : ctx.q.instantMs, s.lat, s.lon, hang);
      counts[at.reason === 'lit' ? 'sun' : at.reason === 'night' ? 'night' : 'shade']++;
    }
  });
  var total = inside.length, known = days.length;
  var enough = total > 0 && known >= MIN_KNOWN_SHARE * total;
  if (!enough) days = [];   // zu wenig bekannte Proben: keine Zeiten, der Abschnitt ist unbekannt (keine Aussage aus einem kleinen Rest)
  var ivs = majorityIntervals(days), duration = 0, meanMinutes = null, dayLen = null;
  ivs.forEach(function (iv) { duration += (iv[1] - iv[0]) / MIN_MS; });
  if (days.length) {
    meanMinutes = days.reduce(function (a, d) { return a + d.durationMinutes; }, 0) / days.length;
    dayLen = days.reduce(function (a, d) { return a + d.dayLengthMinutes; }, 0) / days.length;
  }
  var shareOfDay = dayLen > 0 ? Math.min(1, duration / dayLen) : null;

  var state, window = null;
  if (ctx.q.kind !== 'window') {
    var up = counts.sun + counts.shade;
    if (!enough) state = 'unknown';
    else if (counts.night * 2 >= known) state = 'night';
    else state = stateOf(counts.sun / up);
  } else {
    var lit = overlapMinutes(ivs, ctx.q.fromMs, ctx.q.toMs), sunUp = ctx.sunUpMinutes;
    var share = sunUp > 0 ? Math.min(1, lit / sunUp) : null;
    state = !enough ? 'unknown' : sunUp > 0 ? stateOf(share) : 'night';
    window = { fromMs: ctx.q.fromMs, toMs: ctx.q.toMs, litMinutes: enough ? lit : null, sunUpMinutes: sunUp, share: enough ? share : null };
  }

  var first = ivs.length ? ivs[0][0] : null, lastMs = ivs.length ? ivs[ivs.length - 1][1] : null;
  return {
    fromKm: sec.fromKm, toKm: sec.toKm, lengthKm: sec.toKm - sec.fromKm,
    n: total, known: known, unknown: total - known, counts: counts, state: state,
    sunShare: ctx.q.kind !== 'window' && counts.sun + counts.shade > 0 ? counts.sun / (counts.sun + counts.shade) : null,
    intervals: ivs.map(function (iv) { return { start: new Date(iv[0]), end: new Date(iv[1]), minutes: (iv[1] - iv[0]) / MIN_MS }; }),
    durationMinutes: enough ? duration : null, meanMinutes: meanMinutes, dayLengthMinutes: dayLen, shareOfDay: enough ? shareOfDay : null,
    dayClass: enough ? dayClassOf(duration, shareOfDay) : null,
    firstLight: first === null ? null : new Date(first), lastLight: lastMs === null ? null : new Date(lastMs),
    firstLightLocal: first === null ? null : localTimeText(first, ctx.q.tz), lastLightLocal: lastMs === null ? null : localTimeText(lastMs, ctx.q.tz),
    window: window,
    arrival: arrivalOf(sec, ctx)
  };
}

// Uhrzeiten (Annahme der Tourzeit) am Anfang und am Ende des Abschnitts; null ohne Tourzeit.
function arrivalOf(sec, ctx) {
  if (!ctx.etaAt) return null;
  var a = ctx.etaAt(sec.fromKm), b = ctx.etaAt(sec.toKm);
  if (!a || !b) return null;
  return { fromMs: a.ms, toMs: b.ms, fromLocal: localTimeText(a.ms, ctx.q.tz), toLocal: localTimeText(b.ms, ctx.q.tz) };
}

// Aufeinanderfolgende Abschnitte mit gleichem Zustand zu Streckenstücken { state, fromKm, toKm, lengthKm, sections } zusammenfassen.
export function runsOf(sections) {
  var runs = [];
  sections.forEach(function (s) {
    var r = runs[runs.length - 1];
    if (r && r.state === s.state) { r.toKm = s.toKm; r.lengthKm = r.toKm - r.fromKm; r.sections++; }
    else runs.push({ state: s.state, fromKm: s.fromKm, toKm: s.toKm, lengthKm: s.toKm - s.fromKm, sections: 1 });
  });
  return runs;
}

function referencePoint(samples) {
  var s = 90, n = -90, w = 180, e = -180, any = false;
  samples.forEach(function (p) {
    if (!validCoord(p.lat, p.lon)) return;
    any = true;
    s = Math.min(s, p.lat); n = Math.max(n, p.lat); w = Math.min(w, p.lon); e = Math.max(e, p.lon);
  });
  return any ? { lat: (s + n) / 2, lon: (w + e) / 2 } : null;
}

// Besonnung entlang der Route aus einem fertigen Ergebnis von routeAspect (aspect: { samples, sections }), ohne Höhenabruf.
// query: { date, time | from + to | at, timeZone }, siehe parseQuery. Ergebnis (Fehler: { ok: false, error }) {
//   ok, horizon: 'none', clouds: 'none', label (LABEL), method, thresholds,
//   timeZone { id, source, utcOffsetMinutes, offsetText, dst }, query { kind, date, time | from, to, instant | fromAt, toAt (Date), localStatus },
//   day { state ('normal' | 'polarDay' | 'polarNight'), sunrise, sunset, solarNoon (Date), dayLengthMinutes, sunriseLocal, sunsetLocal },
//   sections [{ fromKm, toKm, lengthKm, n, known, unknown, counts { sun, shade, night, unknown }, state, sunShare, intervals, durationMinutes, meanMinutes, dayLengthMinutes,
//     shareOfDay, dayClass, firstLight, lastLight, firstLightLocal, lastLightLocal, window }],
//   runs [{ state, fromKm, toKm, lengthKm, sections }],
//   summary { lengthKm, km { sun, shade, mixed, night, unknown }, samples, unknownSamples }
// }
export function sunFromAspect(aspect, query, opts) {
  var q = parseQuery(query);
  if (!q.ok) return q;
  var etaAt = opts && typeof opts.etaAt === 'function' ? opts.etaAt : null;
  if (etaAt && q.kind !== 'instant') return error('Mit der Tourzeit gibt es kein Zeitfenster.');
  if (etaAt) q.kind = 'tour';
  var samples = aspect && Array.isArray(aspect.samples) ? aspect.samples : [], secs = aspect && Array.isArray(aspect.sections) ? aspect.sections : [];
  var ref = referencePoint(samples), times = ref && sunTimes(q.noonMs, ref.lat, ref.lon);
  var day = null, sunUp = 0;
  if (times) {
    var dayStart = times.solarNoon.getTime() - 12 * 3600000, dayEnd = dayStart + DAY_MS;
    var rise = times.sunrise ? times.sunrise.getTime() : null, set = times.sunset ? times.sunset.getTime() : null;
    if (q.kind === 'window') sunUp = times.state === 'polarDay' ? overlapMinutes([[dayStart, dayEnd]], q.fromMs, q.toMs) : rise !== null ? overlapMinutes([[rise, set]], q.fromMs, q.toMs) : 0;
    day = {
      state: times.state, sunrise: times.sunrise, sunset: times.sunset, solarNoon: times.solarNoon, dayLengthMinutes: times.dayLengthMinutes,
      sunriseLocal: rise === null ? null : localTimeText(rise, q.tz), sunsetLocal: set === null ? null : localTimeText(set, q.tz)
    };
  }
  var ctx = { q: q, noonMs: q.noonMs, sunUpMinutes: sunUp, etaAt: etaAt };
  var sections = secs.map(function (sec, i) { return analyzeSection(sec, i === secs.length - 1, samples, ctx); });
  var km = { sun: 0, shade: 0, mixed: 0, night: 0, unknown: 0 }, length = 0, unknownSamples = 0;
  sections.forEach(function (s) { km[s.state] += s.lengthKm; length += s.lengthKm; unknownSamples += s.unknown; });
  var qOut = { kind: q.kind, date: q.date, localStatus: q.localStatus };
  if (q.kind !== 'window') { qOut.time = q.time; qOut.instant = new Date(q.instantMs); }
  else { qOut.from = q.from; qOut.to = q.to; qOut.fromAt = new Date(q.fromMs); qOut.toAt = new Date(q.toMs); }
  return {
    ok: true, error: null, horizon: HORIZON, clouds: 'none', label: LABEL, method: METHOD_TEXT, thresholds: THRESHOLDS,
    timeZone: describeTimeZone(q.instantMs, q.tz, q.tzSource), query: qOut, day: day,
    sections: sections, runs: runsOf(sections),
    summary: { lengthKm: length, km: km, samples: samples.length, unknownSamples: unknownSamples }
  };
}

// Besonnung entlang der Route. route: Routenobjekt (route_model.js). opts: Eingabe wie bei sunFromAspect (date, time | from + to | at, timeZone) und die Optionen von routeAspect
// (elevationsAlong Pflicht, außer aspect ist gegeben; stepM, sampleM, flatDeg, sections, sectionM). opts.aspect: fertiges Ergebnis von routeAspect, dann entfällt der Höhenabruf.
// Eine ungültige Eingabe ergibt { ok: false, error } noch vor dem Höhenabruf. Ergebnis wie sunFromAspect, zusätzlich aspect (das Ergebnis von routeAspect, zum Wiederverwenden).
export async function routeSun(route, opts) {
  var o = opts || {}, q = parseQuery(o);
  if (!q.ok) return q;
  var aspect = o.aspect || await routeAspect(route, o);
  var res = sunFromAspect(aspect, o, o);
  if (res.ok) res.aspect = aspect;
  return res;
}
