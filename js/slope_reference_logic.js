// Referenzprüfung der Hangneigung (HN-1): reine Rechnung ohne DOM und Netz. Genutzt von scripts/spike_hangneigung_ref.html, getestet in
// scripts/test_slope_reference_logic.html. Seit CT-3a nutzt auch der Kartenlayer Hangneigung (js/slope_layer_logic.js) den LZW-Leser, die Umrechnung nach LV95 und die Höhe aus dem Raster.
//
// Referenz ist swissALTI3D (swisstopo, 2 m Raster, Gelände ohne Bewuchs): daraus entsteht auch die swisstopo-Ebene „Hangneigung ab 30°“. Die Datei ist ein
// GeoTIFF (EPSG:2056, LV95) mit LZW-Kompression, die js/dem_tiff.js nicht liest; der Leser hier kennt nur dieses Format (klassisches TIFF, gekachelt, ein Band,
// Float32, unkomprimiert oder LZW, ohne Predictor). Dazu die Näherungsformeln von swisstopo für WGS84 <-> LV95 (Fehler etwa 1 m, bei 2-m-Pixeln ohne Belang für
// ein 60-m-Fenster) und die Kennzahlen: Verwechslungsmatrix je Klasse, Treffer ab einer Schwelle (Recall, Präzision, Kappa, Flächenverhältnis) und die Freigabeprüfung.

import { hornSlope, SLOPE_CLASSES } from './slope_logic.js';

// ---------- LZW (TIFF, MSB zuerst, Code 256 = Löschen, 257 = Ende, „Early Change“) ----------

// Entpackt einen LZW-Strom (Uint8Array) zu einem Uint8Array; expected = erwartete Länge (der Rest bleibt 0, Überlänge wird abgeschnitten).
// Seit CT-3b schnell (Messung der Rechenzeit des Kartenlayers Sonne und Schatten: das Entpacken der Höhenkacheln überwog): Jeder Tabelleneintrag merkt sich Anfang und Länge seiner Folge
// im Ausgabestrom (Anfang des vorigen Codes, Länge um eins größer) und die Folge wird von dort kopiert, statt die Kette der Vorgänger von hinten abzulaufen. Ergebnis und Fehler wie vorher.
export function lzwDecode(src, expected) {
  var out = new Uint8Array(expected), pos = 0;
  var start = new Int32Array(4096), len = new Int32Array(4096);   // Eintrag >= 258: Folge = out[start .. start + len); Codes unter 256 sind das Byte selbst
  for (var i = 0; i < 256; i++) len[i] = 1;
  var next = 258, size = 9, old = -1, prev = 0, bp = 0, nbits = src.length * 8;   // bp = Bitposition im Strom (MSB zuerst)
  while (pos < expected) {
    if (bp + size > nbits) return out;   // Strom endet mitten im Code
    var bi = bp >> 3, code = (((src[bi] << 16) | (src[bi + 1] << 8) | src[bi + 2]) >> (24 - size - (bp & 7))) & ((1 << size) - 1);   // drei Bytes reichen für bis zu 12 Bit ab beliebigem Bit
    bp += size;
    if (code === 257) break;
    if (code === 256) { next = 258; size = 9; old = -1; continue; }
    if (old >= 0) {
      if (code > next) throw new Error('LZW: Code ' + code + ' jenseits der Tabelle');
      if (next < 4096) { start[next] = prev; len[next] = len[old] + 1; next++; }   // vorige Folge plus erstes Zeichen der jetzigen (diese steht gleich danach im Strom)
    } else if (code > 255) throw new Error('LZW: ungültiger erster Code');
    var at = pos, l = len[code];
    if (code < 256) out[pos] = code;
    else {
      var s = start[code], m = at + l <= expected ? l : expected - at;
      for (var k = 0; k < m; k++) out[at + k] = out[s + k];   // vorwärts, byteweise: bei code === next überlappt die Folge sich selbst (erstes Zeichen der Folge wiederholt)
    }
    pos += l;
    prev = at;
    old = code;
    if (next + 1 >= (1 << size) && size < 12) size++;
  }
  return out;
}

// ---------- swissALTI3D lesen ----------

var TAG = { W: 256, H: 257, BITS: 258, COMP: 259, SPP: 277, PRED: 317, TW: 322, TH: 323, OFFS: 324, COUNTS: 325, FORMAT: 339, SCALE: 33550, TIE: 33922, NODATA: 42113 };

// Liest ein klassisches little-endian-TIFF (ArrayBuffer) mit Float32-Höhen, gekachelt oder gestreift, LZW oder unkomprimiert: Kopf lesen, Blöcke bei Bedarf entpacken.
function openSwissAlti(buf) {
  var dv = new DataView(buf), u8 = new Uint8Array(buf);
  if (dv.getUint16(0, true) !== 0x4949 || dv.getUint16(2, true) !== 42) throw new Error('kein klassisches little-endian-TIFF');
  var ifd = dv.getUint32(4, true), n = dv.getUint16(ifd, true), tags = {};
  var SIZE = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 12: 8 };
  function values(type, count, valueAt) {       // Werte eines Eintrags: ≤ 4 Byte direkt im Eintrag, sonst am Versatz
    var bytes = (SIZE[type] || 1) * count, base = bytes <= 4 ? valueAt : dv.getUint32(valueAt, true), out = [];
    for (var i = 0; i < count; i++) {
      if (type === 3) out.push(dv.getUint16(base + 2 * i, true));
      else if (type === 4) out.push(dv.getUint32(base + 4 * i, true));
      else if (type === 12) out.push(dv.getFloat64(base + 8 * i, true));
      else if (type === 2) out.push(dv.getUint8(base + i));
      else out.push(dv.getUint8(base + i));
    }
    return out;
  }
  for (var i = 0; i < n; i++) {
    var e = ifd + 2 + i * 12;
    tags[dv.getUint16(e, true)] = values(dv.getUint16(e + 2, true), dv.getUint32(e + 4, true), e + 8);
  }
  function one(t, d) { return tags[t] ? tags[t][0] : d; }
  var width = one(TAG.W), height = one(TAG.H), comp = one(TAG.COMP, 1);
  if (one(TAG.BITS) !== 32 || one(TAG.FORMAT, 1) !== 3 || one(TAG.SPP, 1) !== 1) throw new Error('nur ein Band mit Float32 unterstützt');
  if (comp !== 1 && comp !== 5) throw new Error('Kompression ' + comp + ' nicht unterstützt');
  if (one(TAG.PRED, 1) !== 1) throw new Error('Predictor nicht unterstützt');
  if (!tags[TAG.SCALE] || !tags[TAG.TIE]) throw new Error('Georeferenz fehlt');
  var tiled = !!tags[TAG.TW], tw = tiled ? one(TAG.TW) : width, th = tiled ? one(TAG.TH) : one(278, height);   // 278 = RowsPerStrip
  var offs = tags[TAG.OFFS], counts = tags[TAG.COUNTS] || tags[279];
  var across = Math.ceil(width / tw), down = Math.ceil(height / th), blocks = offs.length;
  var nodata = tags[TAG.NODATA] ? parseFloat(String.fromCharCode.apply(null, tags[TAG.NODATA].filter(function (c) { return c > 0; }))) : NaN;
  // Entpackt Block b (Kachel oder Streifen des TIFF) und schreibt seine Höhen in data (Zeile 0 oben, ungültig = NaN).
  function decodeBlock(b, data) {
    var raw = u8.subarray(offs[b], offs[b] + counts[b]);
    var bytes = comp === 5 ? lzwDecode(raw, tw * th * 4) : raw;
    var vals = comp === 5 ? new Float32Array(bytes.buffer, 0, tw * th) : new Float32Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + tw * th * 4));   // entpackt: eigener Puffer ab 0, keine Kopie nötig
    var tx = (b % across) * tw, ty = Math.floor(b / across) * th;
    for (var r = 0; r < th && ty + r < height; r++) for (var c = 0; c < tw && tx + c < width; c++) {
      var v = vals[r * tw + c];
      data[(ty + r) * width + tx + c] = isFinite(v) && v !== nodata && v > -500 && v < 9000 ? v : NaN;
    }
  }
  return { width: width, height: height, e0: tags[TAG.TIE][3], n0: tags[TAG.TIE][4], cell: tags[TAG.SCALE][0], tw: tw, th: th, across: across, down: down, blocks: blocks, decodeBlock: decodeBlock };
}

// Liest die ganze Datei. Ergebnis { width, height, data (Float32Array, nur Zeilen/Spalten des Bildes, ungültig = NaN), e0, n0 (obere linke Ecke in LV95), cell }.
export function parseSwissAlti(buf) {
  var t = openSwissAlti(buf), data = new Float32Array(t.width * t.height);
  for (var b = 0; b < t.blocks; b++) t.decodeBlock(b, data);
  return { width: t.width, height: t.height, data: data, e0: t.e0, n0: t.n0, cell: t.cell };
}

// Wie parseSwissAlti, entpackt aber erst bei Bedarf (CT-3b: das Entpacken der Höhenkacheln bestimmt die Rechenzeit der Kartenlayer; ein Kartenausschnitt braucht von den Kacheln am Rand
// und von den Nachbarkacheln, die nur wegen des Randes gelesen werden, nur einen Teil der Blöcke). Das Raster hat dieselben Felder, data ist aber zunächst NaN; grid.ensure(minE, maxE, minN, maxN)
// entpackt die Blöcke, die das Rechteck (LV95) berühren, und merkt sich, welche schon da sind (assembleRegion in js/slope_layer_logic.js ruft es auf). onDecode(ms) meldet die Zeit je Block.
// Nach dem letzten Block wird der Verweis auf die komprimierten Daten freigegeben.
export function parseSwissAltiLazy(buf, onDecode) {
  var t = openSwissAlti(buf), data = new Float32Array(t.width * t.height).fill(NaN), done = new Uint8Array(t.blocks), left = t.blocks, open = t;
  var grid = { width: t.width, height: t.height, data: data, e0: t.e0, n0: t.n0, cell: t.cell, lazy: true, decoded: function () { return t.blocks - left; } };
  grid.ensure = function (minE, maxE, minN, maxN) {
    if (!open) return;
    var c0 = Math.max(0, Math.floor((minE - t.e0) / t.cell) - 1), c1 = Math.min(t.width - 1, Math.ceil((maxE - t.e0) / t.cell) + 1);
    var r0 = Math.max(0, Math.floor((t.n0 - maxN) / t.cell) - 1), r1 = Math.min(t.height - 1, Math.ceil((t.n0 - minN) / t.cell) + 1);
    if (!(c1 >= c0) || !(r1 >= r0)) return;
    for (var by = Math.floor(r0 / t.th); by <= Math.floor(r1 / t.th); by++) for (var bx = Math.floor(c0 / t.tw); bx <= Math.floor(c1 / t.tw); bx++) {
      var b = by * t.across + bx;
      if (b >= t.blocks || done[b]) continue;
      var t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
      t.decodeBlock(b, data);
      done[b] = 1; left--;
      if (onDecode) onDecode((typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0);
    }
    if (left === 0) open = null;
  };
  return grid;
}

// ---------- Koordinaten WGS84 <-> LV95 (Näherungsformeln swisstopo, „Näherungslösungen für die direkte Transformation“) ----------

export function wgs84ToLv95(lat, lon) {
  var p = (lat * 3600 - 169028.66) / 10000, l = (lon * 3600 - 26782.5) / 10000;
  return {
    e: 2600072.37 + 211455.93 * l - 10938.51 * l * p - 0.36 * l * p * p - 44.54 * l * l * l,
    n: 1200147.07 + 308807.95 * p + 3745.25 * l * l + 76.63 * p * p - 194.56 * l * l * p + 119.79 * p * p * p
  };
}
export function lv95ToWgs84(e, n) {
  var y = (e - 2600000) / 1e6, x = (n - 1200000) / 1e6;
  var l = 2.6779094 + 4.728982 * y + 0.791484 * y * x + 0.1306 * y * x * x - 0.0436 * y * y * y;
  var p = 16.9023892 + 3.238272 * x - 0.270978 * y * y - 0.002528 * x * x - 0.0447 * y * y * x - 0.0140 * x * x * x;
  return { lat: p * 100 / 36, lon: l * 100 / 36 };
}

// ---------- Höhe und Referenzneigung aus dem Raster ----------

// Pixelmitte (Spalte, Zeile) als Gleitkomma; Pixel (0, 0) hat seine Mitte eine halbe Zelle innerhalb der oberen linken Ecke.
function gridPos(g, e, n) { return { c: (e - g.e0) / g.cell - 0.5, r: (g.n0 - n) / g.cell - 0.5 }; }

// Höhe bilinear an (E, N); NaN außerhalb oder bei fehlendem Nachbarpixel.
export function gridHeight(g, e, n) {
  var p = gridPos(g, e, n), c0 = Math.floor(p.c), r0 = Math.floor(p.r), fc = p.c - c0, fr = p.r - r0;
  if (c0 < 0 || r0 < 0 || c0 + 1 >= g.width || r0 + 1 >= g.height) return NaN;
  var a = g.data[r0 * g.width + c0], b = g.data[r0 * g.width + c0 + 1], c = g.data[(r0 + 1) * g.width + c0], d = g.data[(r0 + 1) * g.width + c0 + 1];
  return (a * (1 - fc) + b * fc) * (1 - fr) + (c * (1 - fc) + d * fc) * fr;
}

// Neigung (Grad) des Pixels, das (E, N) enthält, nach Horn aus seinen acht Nachbarn und der Zellgröße (wie die swisstopo-Ebene, Rastereinzelwert);
// null am Rand oder bei fehlenden Nachbarn.
export function gridSlopeAt(g, e, n) {
  var c = Math.floor((e - g.e0) / g.cell), r = Math.floor((g.n0 - n) / g.cell);
  if (c < 1 || r < 1 || c + 1 >= g.width || r + 1 >= g.height) return null;
  var w = [];
  for (var j = -1; j <= 1; j++) for (var i = -1; i <= 1; i++) w.push(g.data[(r + j) * g.width + c + i]);
  return hornSlope(w, g.cell);
}

// Ersatz für elevationsAlong aus dem Raster (Regionsquelle Schweiz): points [{ lat, lon }] -> [{ ele, source, kind }], ele null außerhalb.
export function gridElevationsAlong(g) {
  return async function (points) {
    return points.map(function (pt) {
      var q = wgs84ToLv95(pt.lat, pt.lon), h = gridHeight(g, q.e, q.n);
      return isFinite(h) ? { ele: h, source: 'swissalti3d', kind: 'terrain' } : { ele: null, error: 'nodata' };
    });
  };
}

// ---------- Klassen und Kennzahlen ----------

export var BIN_LABELS = ['unter 30°'].concat(SLOPE_CLASSES.map(function (c) { return c.label; }));   // 0 = unter 30°, 1..4 = Klassen aus slope_logic.js

// Klassennummer: 0 = unter 30°, 1 = 30° bis 35°, 2 = 35° bis 40°, 3 = 40° bis 45°, 4 = über 45°; null bei fehlendem Wert.
export function slopeBin(deg) {
  if (typeof deg !== 'number' || !isFinite(deg)) return null;
  for (var i = 0; i < SLOPE_CLASSES.length; i++) if (deg >= SLOPE_CLASSES[i].min && deg < SLOPE_CLASSES[i].max) return i + 1;
  return deg >= SLOPE_CLASSES[SLOPE_CLASSES.length - 1].max ? 4 : 0;
}

function valid(pairs) { return pairs.filter(function (q) { return slopeBin(q.ref) != null && slopeBin(q.est) != null; }); }
function round(x, d) { var f = Math.pow(10, d || 1); return x == null || !isFinite(x) ? null : Math.round(x * f) / f; }
function median(a) { if (!a.length) return null; var s = a.slice().sort(function (x, y) { return x - y; }), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }

// Verwechslungsmatrix: Zeile = Klasse der Referenz, Spalte = Klasse der Schätzung (5 × 5, Anzahl). pairs: [{ ref, est }] in Grad.
export function confusion(pairs) {
  var m = [0, 1, 2, 3, 4].map(function () { return [0, 0, 0, 0, 0]; });
  valid(pairs).forEach(function (q) { m[slopeBin(q.ref)][slopeBin(q.est)]++; });
  return m;
}

// Je Klasse der Referenz: Anzahl, Anteil gleicher Klasse, Anteil höchstens eine Klasse daneben, Anteil „unterschätzt“ (niedrigere Klasse) und „überschätzt“,
// Fehler est − ref in Grad (Mittel, Median, mittlerer Betrag). Ergebnis [{ bin, label, n, same, within1, under, over, biasDeg, medianDeg, maeDeg }] (Anteile 0..1, null ohne Punkte).
export function classReport(pairs) {
  var ps = valid(pairs);
  return [0, 1, 2, 3, 4].map(function (bin) {
    var sel = ps.filter(function (q) { return slopeBin(q.ref) === bin; }), n = sel.length;
    function share(f) { return n ? sel.filter(f).length / n : null; }
    var err = sel.map(function (q) { return q.est - q.ref; });
    return {
      bin: bin, label: BIN_LABELS[bin], n: n,
      same: round(share(function (q) { return slopeBin(q.est) === bin; }), 3),
      within1: round(share(function (q) { return Math.abs(slopeBin(q.est) - bin) <= 1; }), 3),
      under: round(share(function (q) { return slopeBin(q.est) < bin; }), 3),
      over: round(share(function (q) { return slopeBin(q.est) > bin; }), 3),
      biasDeg: n ? round(err.reduce(function (a, b) { return a + b; }, 0) / n, 1) : null,
      medianDeg: round(median(err), 1),
      maeDeg: n ? round(err.reduce(function (a, b) { return a + Math.abs(b); }, 0) / n, 1) : null
    };
  });
}

// Treffer „ab thr Grad“ (Standard 30): Referenz positiv = ref >= thr. Ergebnis { n, tp, fp, fn, tn, recall, precision, f1, kappa, areaRatio (Anzahl positiver Schätzungen
// durch Anzahl positiver Referenzen), refShare, estShare }.
export function binaryReport(pairs, thr) {
  var t = thr == null ? 30 : thr, ps = valid(pairs), tp = 0, fp = 0, fn = 0, tn = 0;
  ps.forEach(function (q) {
    var r = q.ref >= t, e = q.est >= t;
    if (r && e) tp++; else if (!r && e) fp++; else if (r && !e) fn++; else tn++;
  });
  var n = ps.length, recall = tp + fn ? tp / (tp + fn) : null, precision = tp + fp ? tp / (tp + fp) : null;
  var po = n ? (tp + tn) / n : null, pe = n ? ((tp + fn) * (tp + fp) + (tn + fp) * (tn + fn)) / (n * n) : null;
  return {
    thr: t, n: n, tp: tp, fp: fp, fn: fn, tn: tn,
    recall: round(recall, 3), precision: round(precision, 3),
    f1: recall != null && precision != null && recall + precision > 0 ? round(2 * recall * precision / (recall + precision), 3) : null,
    kappa: n && pe < 1 ? round((po - pe) / (1 - pe), 3) : null,
    areaRatio: tp + fn ? round((tp + fp) / (tp + fn), 2) : null,
    refShare: n ? round((tp + fn) / n, 3) : null, estShare: n ? round((tp + fp) / n, 3) : null
  };
}

// Freigabeprüfung: report = binaryReport (Schwelle 30°) und within1 über alle Punkte der Referenz ab 30° (classReport). criteria { minRecall, minPrecision, minKappa,
// minAreaRatio, maxAreaRatio, minWithin1 }. Ergebnis { passed, checks: [{ name, value, need, ok }] }.
export function release(binary, classes, criteria) {
  var steep = classes.filter(function (c) { return c.bin >= 1 && c.n > 0; }), nSteep = steep.reduce(function (a, c) { return a + c.n; }, 0);
  var within1 = nSteep ? steep.reduce(function (a, c) { return a + c.within1 * c.n; }, 0) / nSteep : null;
  var checks = [
    { name: 'Recall ab 30°', value: binary.recall, need: '≥ ' + criteria.minRecall, ok: binary.recall != null && binary.recall >= criteria.minRecall },
    { name: 'Präzision ab 30°', value: binary.precision, need: '≥ ' + criteria.minPrecision, ok: binary.precision != null && binary.precision >= criteria.minPrecision },
    { name: 'Kappa ab 30°', value: binary.kappa, need: '≥ ' + criteria.minKappa, ok: binary.kappa != null && binary.kappa >= criteria.minKappa },
    { name: 'Flächenverhältnis ab 30°', value: binary.areaRatio, need: criteria.minAreaRatio + ' bis ' + criteria.maxAreaRatio, ok: binary.areaRatio != null && binary.areaRatio >= criteria.minAreaRatio && binary.areaRatio <= criteria.maxAreaRatio },
    { name: 'höchstens eine Klasse daneben (Referenz ab 30°)', value: round(within1, 3), need: '≥ ' + criteria.minWithin1, ok: within1 != null && within1 >= criteria.minWithin1 }
  ];
  return { passed: checks.every(function (c) { return c.ok; }), checks: checks };
}
