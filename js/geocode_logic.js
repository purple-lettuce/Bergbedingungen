// Ortssuche für das Wetter (UX12): Adresse, Auswertung und Anzeige der Treffer der Open-Meteo-Ortssuche (GeoNames-Daten).
// Reine Logik ohne DOM und ohne Netzwerk; der Abruf liegt in weather_menu.js (fetch wird dort übergeben und getestet).

export var MIN_CHARS = 2;
export var MAX_RESULTS = 8;
export var GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search';

export function normalizeQuery(q) { return String(q == null ? '' : q).replace(/\s+/g, ' ').trim(); }
export function isSearchable(q) { return normalizeQuery(q).length >= MIN_CHARS; }

export function buildUrl(q) {
  return GEOCODE_URL + '?name=' + encodeURIComponent(normalizeQuery(q)) + '&count=' + MAX_RESULTS + '&language=de&format=json';
}

function validCoord(lat, lon) {
  return typeof lat === 'number' && typeof lon === 'number' && isFinite(lat) && isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
}

// Antwort der Ortssuche -> [{ id, name, detail, lat, lon, elevation }]. Treffer ohne Namen oder gültige Koordinaten entfallen.
// Die Höhe ist null, wenn die Antwort keine nennt (nie 0). detail: Verwaltungsebenen und Land, ohne Doppelungen.
export function parseResults(doc) {
  var list = doc && Array.isArray(doc.results) ? doc.results : [];
  var out = [];
  list.forEach(function (r) {
    if (!r || typeof r.name !== 'string' || !r.name.trim() || !validCoord(r.latitude, r.longitude)) return;
    var parts = [];
    [r.admin2, r.admin1, r.country].forEach(function (p) {
      if (typeof p === 'string' && p.trim() && parts.indexOf(p.trim()) < 0 && p.trim() !== r.name.trim()) parts.push(p.trim());
    });
    out.push({
      id: r.id != null ? String(r.id) : r.latitude + ',' + r.longitude,
      name: r.name.trim(),
      detail: parts.join(', '),
      lat: r.latitude,
      lon: r.longitude,
      elevation: typeof r.elevation === 'number' && isFinite(r.elevation) ? Math.round(r.elevation) : null
    });
  });
  return out.slice(0, MAX_RESULTS);
}

// Zweite Zeile eines Treffers: "Tirol, Österreich · 574 m"
export function metaText(item) {
  var parts = [];
  if (item.detail) parts.push(item.detail);
  if (item.elevation != null) parts.push(item.elevation.toLocaleString('de-DE') + ' m');
  return parts.join(' · ');
}
