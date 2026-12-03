// Hangneigung aus Höhenrastern (UX7d, Spike): reine Rechenfunktionen ohne DOM und Netz. Noch nicht Teil der Anwendung;
// genutzt von scripts/spike_hangneigung.html und getestet in scripts/test_slope_logic.html. Entscheidung über den Einbau: docs/DATENQUELLEN.md.
// Verfahren: Horn (3×3-Nachbarschaft, wie GDAL und ArcGIS), Neigung in Grad aus den Höhen in Metern und der Zellgröße in Metern.

// Klassen wie im Lawinenlagebericht üblich (Hänge ab 30° gelten als lawinenfähig): untere Grenze, Beschriftung, Farbe (RGBA, halbtransparent).
export const SLOPE_CLASSES = [
  { min: 30, max: 35, label: '30° bis 35°', rgba: [255, 221, 0, 150] },
  { min: 35, max: 40, label: '35° bis 40°', rgba: [255, 140, 0, 165] },
  { min: 40, max: 45, label: '40° bis 45°', rgba: [220, 30, 30, 175] },
  { min: 45, max: 90.01, label: 'über 45°', rgba: [120, 0, 140, 185] }
];
export const TRANSPARENT = [0, 0, 0, 0];

export function slopeClass(deg) {
  if (typeof deg !== 'number' || !isFinite(deg)) return null;
  for (var i = 0; i < SLOPE_CLASSES.length; i++) if (deg >= SLOPE_CLASSES[i].min && deg < SLOPE_CLASSES[i].max) return SLOPE_CLASSES[i];
  return null;
}

// Zellgröße am Boden in Metern für Web-Mercator-Kacheln (256 Pixel) auf Breite lat bei Zoom z.
export function cellSizeMeters(lat, z) { return 156543.03392804097 * Math.cos(lat * Math.PI / 180) / Math.pow(2, z); }
export function tileCenterLat(z, y) { var n = Math.PI - 2 * Math.PI * (y + 0.5) / Math.pow(2, z); return 180 / Math.PI * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n))); }

// Neigung (Grad) in der Mitte einer 3×3-Nachbarschaft. e = neun Höhen zeilenweise (links oben bis rechts unten), cell = Zellgröße in Metern.
// Fehlt eine Höhe (null/NaN), ergibt das null.
export function hornSlope(e, cell) {
  for (var i = 0; i < 9; i++) if (typeof e[i] !== 'number' || !isFinite(e[i])) return null;
  var dx = ((e[2] + 2 * e[5] + e[8]) - (e[0] + 2 * e[3] + e[6])) / (8 * cell);
  var dy = ((e[6] + 2 * e[7] + e[8]) - (e[0] + 2 * e[1] + e[2])) / (8 * cell);
  return Math.atan(Math.sqrt(dx * dx + dy * dy)) * 180 / Math.PI;
}

// Neigung für ein ganzes Raster: elev = Float32Array (width·height), Rand wird durch Wiederholung der Randzeile/-spalte ergänzt.
// Ergebnis Float32Array derselben Größe; Pixel mit fehlenden Nachbarhöhen sind NaN.
export function slopeGrid(elev, width, height, cell) {
  var out = new Float32Array(width * height), n = new Array(9);
  for (var y = 0; y < height; y++) for (var x = 0; x < width; x++) {
    var k = 0;
    for (var j = -1; j <= 1; j++) for (var i = -1; i <= 1; i++) {
      var xx = Math.min(width - 1, Math.max(0, x + i)), yy = Math.min(height - 1, Math.max(0, y + j));
      n[k++] = elev[yy * width + xx];
    }
    var s = hornSlope(n, cell);
    out[y * width + x] = s == null ? NaN : s;
  }
  return out;
}

// Neigung → RGBA-Bild (Uint8ClampedArray, 4 Bytes je Pixel); unter 30° und ohne Wert durchsichtig.
export function slopeToRgba(slope) {
  var out = new Uint8ClampedArray(slope.length * 4);
  for (var i = 0; i < slope.length; i++) {
    var c = slopeClass(slope[i]);
    if (c) { out[i * 4] = c.rgba[0]; out[i * 4 + 1] = c.rgba[1]; out[i * 4 + 2] = c.rgba[2]; out[i * 4 + 3] = c.rgba[3]; }
  }
  return out;
}

// Terrarium-RGBA → Höhen in Metern (Float32Array); Wasserflächen und Ausreißer unter -500 m oder über 9000 m sind NaN.
export function terrariumToElevation(rgba) {
  var n = rgba.length / 4, out = new Float32Array(n);
  for (var i = 0; i < n; i++) {
    var h = rgba[i * 4] * 256 + rgba[i * 4 + 1] + rgba[i * 4 + 2] / 256 - 32768;
    out[i] = h > -500 && h < 9000 ? h : NaN;
  }
  return out;
}
