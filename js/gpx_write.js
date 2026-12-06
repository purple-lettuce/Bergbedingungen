// GPX schreiben (Tourenplaner TP-1), reine Logik ohne Karte und ohne Zugriff auf die Seite.
// writeGpx() macht aus einer geplanten Route einen GPX-1.1-Text: ein Track mit allen Punkten (lat, lon, ele), damit jede andere App
// die Route lesen kann. Die Planung selbst (Wegpunkte und Modus je Abschnitt: Routing oder Luftlinie) steht als Erweiterung
// <mr:plan> im eigenen Namensraum, damit Mountain Radar eine gespeicherte oder exportierte Route später weiter bearbeiten kann;
// andere Programme überlesen die Erweiterung (GPX erlaubt das ausdrücklich). readPlan() liest sie wieder ein.
// Texte (Name) werden für XML maskiert; Zahlen stehen mit begrenzten Nachkommastellen (6 für Koordinaten = etwa 10 cm, 1 für Höhen).

export const PLAN_NS = 'https://purple-lettuce.github.io/Bergbedingungen/ns/plan/1';
export const CREATOR = 'Mountain Radar';
const GPX_NS = 'http://www.topografix.com/GPX/1/1';
const COORD_DECIMALS = 6;
const ELE_DECIMALS = 1;
const MODES = ['route', 'straight'];

// Für XML maskieren; Steuerzeichen, die XML 1.0 verbietet (z. B. aus einem eingefügten Namen), entfallen, sonst wäre die Datei nicht mehr lesbar.
export function escapeXml(s) {
  return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Zahl mit höchstens `decimals` Nachkommastellen, ohne nachlaufende Nullen ("47.200000" → "47.2", "100" bleibt "100").
export function formatNumber(v, decimals) {
  var s = Number(v).toFixed(decimals);
  if (s.indexOf('.') < 0) return s;
  return s.replace(/0+$/, '').replace(/\.$/, '');
}

function validCoord(p) {
  return p && typeof p.lat === 'number' && typeof p.lon === 'number' && isFinite(p.lat) && isFinite(p.lon) && Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180;
}

// opts: { name, points: [{ lat, lon, ele }], plan: { waypoints: [{ lat, lon }], legs: [{ mode, provisional }] } | null, time: ISO-Text oder null }
// legs[i].provisional = true: der Abschnitt steht nur vorläufig als Luftlinie im Track (Routing war nicht möglich); er wird beim Weiterplanen neu berechnet.
// Ergebnis: GPX-Text. Punkte ohne Höhe (ele null) bekommen kein <ele>; ungültige Punkte werden ausgelassen.
export function writeGpx(opts) {
  var o = opts || {}, name = o.name ? String(o.name) : '', points = (o.points || []).filter(validCoord);
  var out = ['<?xml version="1.0" encoding="UTF-8"?>'];
  out.push('<gpx version="1.1" creator="' + CREATOR + '" xmlns="' + GPX_NS + '" xmlns:mr="' + PLAN_NS + '">');
  out.push('<metadata>' + (name ? '<name>' + escapeXml(name) + '</name>' : '') + (o.time ? '<time>' + escapeXml(o.time) + '</time>' : '') + '</metadata>');
  out.push('<trk>' + (name ? '<name>' + escapeXml(name) + '</name>' : '') + '<trkseg>');
  points.forEach(function (p) {
    var ele = p.ele != null && isFinite(p.ele) ? '<ele>' + formatNumber(p.ele, ELE_DECIMALS) + '</ele>' : '';
    out.push('<trkpt lat="' + formatNumber(p.lat, COORD_DECIMALS) + '" lon="' + formatNumber(p.lon, COORD_DECIMALS) + '">' + ele + '</trkpt>');
  });
  out.push('</trkseg></trk>');
  var plan = o.plan;
  if (plan && plan.waypoints && plan.waypoints.length) {
    out.push('<extensions><mr:plan>');
    plan.waypoints.forEach(function (w, i) {
      if (!validCoord(w)) return;
      var leg = plan.legs && plan.legs[i], mode = leg && MODES.indexOf(leg.mode) >= 0 ? leg.mode : null, last = i === plan.waypoints.length - 1;
      out.push('<mr:via lat="' + formatNumber(w.lat, COORD_DECIMALS) + '" lon="' + formatNumber(w.lon, COORD_DECIMALS) + '"' +
        (mode && !last ? ' mode="' + mode + '"' : '') + (leg && leg.provisional && !last ? ' provisional="true"' : '') + '/>');
    });
    out.push('</mr:plan></extensions>');
  }
  out.push('</gpx>');
  return out.join('\n');
}

function num(s) {
  if (s == null) return null;
  var t = String(s).trim();
  return /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(t) ? Number(t) : null;
}

// Liest die Planung aus einem GPX-Text: { waypoints: [{ lat, lon }], legs: [{ mode, provisional }] } oder null (keine oder unbrauchbare Erweiterung).
// Dieselben Sicherheitsregeln wie der Parser: keine Dokumenttyp-Deklaration, nur Kernwerte, nichts wird geraten.
export function readPlan(text) {
  if (typeof text !== 'string' || !text || /<!DOCTYPE|<!ENTITY/i.test(text) || text.indexOf('mr:plan') < 0) return null;
  var doc;
  try { doc = new DOMParser().parseFromString(text, 'application/xml'); } catch (e) { return null; }
  if (!doc || !doc.documentElement || doc.getElementsByTagName('parsererror').length) return null;
  var plans = doc.getElementsByTagNameNS(PLAN_NS, 'plan');
  if (!plans.length) return null;
  var waypoints = [], modes = [], provisional = [];
  for (var c = plans[0].firstElementChild; c; c = c.nextElementSibling) {
    if (c.localName !== 'via' || c.namespaceURI !== PLAN_NS) continue;
    var p = { lat: num(c.getAttribute('lat')), lon: num(c.getAttribute('lon')) };
    if (p.lat == null || p.lon == null || !validCoord(p)) return null;
    waypoints.push(p);
    modes.push(c.getAttribute('mode'));
    provisional.push(c.getAttribute('provisional') === 'true');
  }
  if (waypoints.length < 2) return null;
  var legs = [];
  for (var i = 0; i < waypoints.length - 1; i++) {
    var leg = { mode: MODES.indexOf(modes[i]) >= 0 ? modes[i] : 'route' };
    if (provisional[i]) leg.provisional = true;
    legs.push(leg);
  }
  return { waypoints: waypoints, legs: legs };
}
