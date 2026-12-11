// Höhenprofil (RI5): SVG-Diagramm Höhe über Strecke in der Routenkarte, ohne Diagrammbibliothek (E14).
// Zeigen, Berühren oder Pfeiltasten melden die Position über onMove({ lat, lon, ele, dist }) bzw. onMove(null); die Karte zeichnet den Marker (route.js).
// Berechnung und Skalierung stehen in profile_logic.js. Alle Texte sind feste Texte oder Zahlen, nichts aus der Datei gelangt als HTML in die Seite.
// Steigung (RI13b): setSlope(Ergebnis von routeSlope) zeichnet ein Band der Neigungsklassen über dem Diagramm, ergänzt die Positionsanzeige um den Hang an der
// Stelle und zeigt darunter Legende, Quelle, Fenster und den Link zur Methode. Einteilung und Texte: route_slope_view_logic.js.
// Sonne und Schatten (RI15j): setSun(Ergebnis von sunFromAspect) zeichnet ein zweites Band unter dem der Neigung (sonnig, gemischt, schattig, Nacht, unbekannt),
// ergänzt die Positionsanzeige um den Abschnitt und zeigt darunter Legende, Hinweis und den Link zur Methode. Einteilung und Texte: route_sun_view_logic.js.

import { pointAtKm } from './geo.js';
import { profileSeries, seriesEleAt, makeScale, profilePaths, stepPosition, positionText, profileSummary } from './profile_logic.js';
import { routeSignature } from './route_grid_logic.js';
import { profileBands, slopeReadout, classId, legendItems, legendText, METHOD_URL, METHOD_LINK_TEXT } from './route_slope_view_logic.js';
import * as SUN from './route_sun_view_logic.js';

var NS = 'http://www.w3.org/2000/svg';
var HEIGHT = 150;
var MARGIN = { left: 44, right: 8, top: 8, bottom: 20 };
var BAND_H = 8, BAND_GAP = 4;   // Bänder über dem Diagramm: Geländeneigung (RI13b), darunter Sonne und Schatten (RI15j)

function el(name, attrs, parent) {
  var n = document.createElementNS(NS, name);
  Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
  if (parent) parent.appendChild(n);
  return n;
}

export function createProfile(host, onMove) {
  var route = null, stats = null, series = null, scale = null, pos = null, width = 0, grid = null;   // grid: Streckenraster (TV-3), nur bei Höhen aus dem Höhenmodell gesetzt
  var slope = null, bands = null;   // Ergebnis von routeSlope (RI13b) und das Band daraus; null, solange nicht berechnet
  var sun = null, sunBands = null;   // Ergebnis von sunFromAspect (RI15j) und das Band daraus; null, solange nicht berechnet oder ausgeschaltet
  var box, svg, readout, summary, legend, sunLegend, cursor = null, dot = null;

  host.hidden = true;
  box = document.createElement('div');
  box.className = 'mr-profile';
  box.tabIndex = 0;
  box.setAttribute('role', 'slider');
  box.setAttribute('aria-label', 'Position im Höhenprofil');
  box.setAttribute('aria-orientation', 'horizontal');
  svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'mr-profile__svg');
  svg.setAttribute('aria-hidden', 'true');
  box.appendChild(svg);
  readout = document.createElement('p');
  readout.className = 'mr-text-sm mr-m-0 mr-profile__readout';
  summary = document.createElement('p');
  summary.id = 'route-profile-summary';
  summary.className = 'mr-text-muted mr-text-sm mr-m-0';
  box.setAttribute('aria-describedby', summary.id);
  legend = document.createElement('div');
  legend.className = 'mr-stack mr-gap-xs mr-profile__legend';
  legend.hidden = true;
  sunLegend = document.createElement('div');
  sunLegend.className = 'mr-stack mr-gap-xs mr-profile__legend mr-profile__legend--sun';
  sunLegend.hidden = true;
  host.append(box, readout, summary, legend, sunLegend);

  // Legende zum Band: Klassen mit Farbfeld, darunter Quelle, Fenster und Link zur Methode
  function renderLegend() {
    legend.replaceChildren();
    legend.hidden = !bands;
    if (!bands) return;
    var list = document.createElement('ul');
    list.className = 'mr-slope__shares';
    legendItems().forEach(function (it) {
      var li = document.createElement('li'), sw = document.createElement('span'), tx = document.createElement('span');
      li.className = 'mr-slope__share';
      sw.className = 'mr-slope-sw mr-slope--' + it.id;
      tx.className = 'mr-text-sm';
      tx.textContent = it.label;
      li.append(sw, tx);
      list.append(li);
    });
    var note = document.createElement('p'), a = document.createElement('a');
    note.className = 'mr-text-muted mr-text-sm mr-m-0';
    note.textContent = legendText(slope) + ' ';
    a.href = METHOD_URL;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = METHOD_LINK_TEXT;
    note.append(a);
    legend.append(list, note);
  }

  // Legende zum Band der Sonne (RI15j): Zustände mit Farbfeld, darunter Datum, Zeitzone, Hinweis und Link zur Methode
  function renderSunLegend() {
    sunLegend.replaceChildren();
    sunLegend.hidden = !sunBands;
    if (!sunBands) return;
    var list = document.createElement('ul');
    list.className = 'mr-slope__shares';
    SUN.legendItems().forEach(function (it) {
      var li = document.createElement('li'), sw = document.createElement('span'), tx = document.createElement('span');
      li.className = 'mr-slope__share';
      sw.className = 'mr-slope-sw mr-sunshade-sw mr-sunshade--' + it.id;
      tx.className = 'mr-text-sm';
      tx.textContent = it.label;
      li.append(sw, tx);
      list.append(li);
    });
    var note = document.createElement('p'), a = document.createElement('a');
    note.className = 'mr-text-muted mr-text-sm mr-m-0';
    note.textContent = SUN.legendText(sun) + ' ';
    a.href = SUN.METHOD_URL;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = SUN.METHOD_LINK_TEXT;
    note.append(a);
    sunLegend.append(list, note);
  }

  function showSeries() {
    box.setAttribute('aria-valuemin', 0);
    box.setAttribute('aria-valuemax', Math.round(series.lengthM));
    summary.textContent = profileSummary(Object.assign({}, stats, { minEle: series.minEle, maxEle: series.maxEle }), series);
    render();
    updateCursor();
  }

  function emit() {
    if (pos == null) { onMove(null); return; }
    onMove(pointAtKm(route.points, pos / 1000));
  }

  function updateCursor() {
    if (cursor) { cursor.remove(); cursor = null; }
    if (dot) { dot.remove(); dot = null; }
    if (pos == null || !scale) {
      readout.textContent = 'Zeigen oder tippen Sie ins Profil, um die Stelle auf der Karte zu sehen.';
      box.removeAttribute('aria-valuetext');
      return;
    }
    var p = pointAtKm(route.points, pos / 1000), x = scale.x(pos);
    if (series.source === 'dem') p = { dist: p.dist, ele: seriesEleAt(series, pos) };   // Höhe aus dem Höhenmodell, nicht aus der Datei
    cursor = el('line', { class: 'mr-profile__cursor', x1: x, x2: x, y1: scale.plot.y0, y2: scale.plot.y1 }, svg);
    if (p.ele != null) dot = el('circle', { class: 'mr-profile__dot', cx: x, cy: scale.y(p.ele), r: 4 }, svg);
    var text = positionText(p) + (series.source === 'dem' && p.ele != null ? ' (Höhenmodell)' : '') + (slope ? slopeReadout(slope, pos / 1000) : '') + (sun ? SUN.sunReadout(sun, pos / 1000) : '');
    readout.textContent = text;
    box.setAttribute('aria-valuenow', Math.round(pos));
    box.setAttribute('aria-valuetext', text);
  }

  function render() {
    if (!series) return;
    var w = Math.floor(host.clientWidth);
    if (w < 120) return;   // verborgen oder noch ohne Breite
    width = w;
    svg.replaceChildren();
    var rows = (bands ? 1 : 0) + (sunBands ? 1 : 0), extra = rows * (BAND_H + BAND_GAP), h = HEIGHT + extra;
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    svg.setAttribute('width', w);
    svg.setAttribute('height', h);
    scale = makeScale({ lengthM: series.lengthM, minEle: series.minEle, maxEle: series.maxEle, width: w, height: h,
      left: MARGIN.left, right: MARGIN.right, top: MARGIN.top + extra, bottom: MARGIN.bottom });
    var pl = scale.plot;
    var bandY = MARGIN.top;
    if (bands) {
      bands.forEach(function (b) {
        var x0 = scale.x(Math.min(b.fromKm * 1000, series.lengthM)), x1 = scale.x(Math.min(b.toKm * 1000, series.lengthM));
        el('rect', { class: 'mr-profile__band mr-slope--' + classId(b.cls), x: x0, y: bandY, width: Math.max(x1 - x0, 1), height: BAND_H }, svg);
      });
      bandY += BAND_H + BAND_GAP;
    }
    if (sunBands) {
      sunBands.forEach(function (b) {
        var x0 = scale.x(Math.min(b.fromKm * 1000, series.lengthM)), x1 = scale.x(Math.min(b.toKm * 1000, series.lengthM));
        el('rect', { class: 'mr-profile__band mr-sunshade--' + SUN.stateId(b.state), x: x0, y: bandY, width: Math.max(x1 - x0, 1), height: BAND_H }, svg);
      });
    }
    scale.yTicks.forEach(function (t) {
      var y = scale.y(t);
      el('line', { class: 'mr-profile__grid', x1: pl.x0, x2: pl.x1, y1: y, y2: y }, svg);
      var tx = el('text', { class: 'mr-profile__label', x: pl.x0 - 6, y: y + 4, 'text-anchor': 'end' }, svg);
      tx.textContent = Math.round(t).toLocaleString('de-DE');
    });
    scale.xTicksKm.forEach(function (t) {
      var x = scale.x(t * 1000);
      el('line', { class: 'mr-profile__tick', x1: x, x2: x, y1: pl.y1, y2: pl.y1 + 4 }, svg);
      var tx = el('text', { class: 'mr-profile__label', x: x, y: pl.y1 + 15, 'text-anchor': t === 0 ? 'start' : 'middle' }, svg);
      tx.textContent = t.toLocaleString('de-DE') + (t === 0 ? ' km' : '');
    });
    var paths = profilePaths(series, scale);
    el('path', { class: 'mr-profile__area', d: paths.area }, svg);
    el('path', { class: 'mr-profile__line', d: paths.line }, svg);
    cursor = null; dot = null;
    updateCursor();
  }

  function setFromEvent(ev) {
    var r = svg.getBoundingClientRect();
    if (!scale || !r.width) return;
    pos = scale.meterAt((ev.clientX - r.left) * (width / r.width));
    updateCursor();
    emit();
  }

  box.addEventListener('pointerdown', function (ev) {
    if (!series) return;
    if (ev.pointerType !== 'mouse') box.setPointerCapture(ev.pointerId);
    setFromEvent(ev);
  });
  box.addEventListener('pointermove', function (ev) {
    if (!series) return;
    if (ev.pointerType === 'mouse' || ev.buttons) setFromEvent(ev);
  });
  box.addEventListener('pointerleave', function (ev) {
    if (ev.pointerType === 'mouse') { pos = null; updateCursor(); emit(); }
  });
  box.addEventListener('keydown', function (ev) {
    if (!series) return;
    var next = stepPosition(pos == null ? 0 : pos, series.lengthM, ev.key);
    if (next == null) {
      if (ev.key === 'Escape' && pos != null) { pos = null; updateCursor(); emit(); ev.preventDefault(); }
      return;
    }
    ev.preventDefault();
    pos = next;
    updateCursor();
    emit();
  });
  box.addEventListener('blur', function () { if (pos != null && !box.matches(':hover')) { pos = null; updateCursor(); emit(); } });

  if (typeof ResizeObserver === 'function') new ResizeObserver(function () { if (series && Math.floor(host.clientWidth) !== width) render(); }).observe(host);

  return {
    // Zeigt das Profil für die Route; ohne mindestens zwei Höhenwerte bleibt der Bereich verborgen (keine Fehlermeldung nötig, die Statistik nennt es).
    show: function (r, s) {
      route = r; stats = s; grid = null; series = profileSeries(r); pos = null; scale = null; width = 0; slope = null; bands = null; sun = null; sunBands = null;
      renderLegend();
      renderSunLegend();
      host.hidden = !series;
      if (!series) return;
      showSeries();
    },
    // Streckenraster (TV-3): hat die Datei keine Höhen, zeichnet das Profil die Höhen des Höhenmodells daraus (gekennzeichnet). Ein Raster einer anderen
    // Route oder bei Höhen aus der Datei bleibt ohne Wirkung.
    setGrid: function (g) {
      if (!route || !g || g.signature !== routeSignature(route) || (series && series.source !== 'dem')) return;
      var next = profileSeries(route, g);
      if (!next || next.source !== 'dem') return;
      grid = g; series = next; pos = null; scale = null; width = 0;
      host.hidden = false;
      showSeries();
    },
    // Klassen der Geländeneigung (Ergebnis von routeSlope, RI13b) als Band über dem Profil und in der Positionsanzeige; null entfernt sie wieder.
    setSlope: function (res) {
      slope = res && res.samples && res.samples.length ? res : null;
      bands = slope ? profileBands(slope) : null;
      renderLegend();
      if (!series) return;
      width = 0;   // Größe neu bestimmen, das Band ändert die Höhe
      render();
      updateCursor();
    },
    // Sonne und Schatten (Ergebnis von sunFromAspect, RI15j) als zweites Band und in der Positionsanzeige; null entfernt sie wieder.
    setSun: function (res) {
      sun = res && res.ok && res.sections && res.sections.length ? res : null;
      sunBands = sun ? SUN.profileBands(sun) : null;
      renderSunLegend();
      if (!series) return;
      width = 0;
      render();
      updateCursor();
    },
    hide: function () { route = null; stats = null; grid = null; series = null; scale = null; pos = null; slope = null; bands = null; sun = null; sunBands = null; renderLegend(); renderSunLegend(); host.hidden = true; svg.replaceChildren(); onMove(null); }
  };
}
