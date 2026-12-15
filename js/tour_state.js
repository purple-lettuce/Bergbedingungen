// Zustand der Tourzeit (TV-2): Datum, Startzeit und Tempo des Nutzers sowie die Route, auf die sie sich beziehen. Nur für die Sitzung, nichts im Browserspeicher (E8).
// Aus dem Zustand entsteht mit createTourTime (tour_time_logic.js) die Tourzeit (etaAt, kmAt); wer sie braucht (Sonne, Wetter, die Zeitwahl selbst), hört auf das Ereignis
// 'change' von tourState (event.detail.tourTime) oder fragt getTourTime ab. Ohne Startzeit gibt es keine Tourzeit (null): Die Blöcke rechnen dann mit ihrer festen Uhrzeit (E17).
// Eine Änderung von Startzeit oder Tempo ruft nichts ab, sie rechnet nur die Zeiten neu. Die Höhen der Route kommen aus den Punkten der Route (GPX oder Planung); fehlen sie,
// zählt für die Gehzeit nur der horizontale Anteil (verticalNote der Tourzeit).

import { createTourTime, DEFAULT_PACE } from './tour_time_logic.js';
import { localParts, DEFAULT_TIME_ZONE } from './route_sun_logic.js';

export const tourState = new EventTarget();

var route = null, input = { date: null, startTime: '', pace: Object.assign({}, DEFAULT_PACE) }, cached = null;

function pad(n) { return (n < 10 ? '0' : '') + n; }

// Heutiges Datum 'JJJJ-MM-TT' in der Zeitzone der Tourzeit.
export function todayText(nowMs) {
  var l = localParts(typeof nowMs === 'number' && isFinite(nowMs) ? nowMs : Date.now(), DEFAULT_TIME_ZONE);
  return l.year + '-' + pad(l.month) + '-' + pad(l.day);
}

function samplesOf(r) {
  return r && r.points ? r.points.map(function (p) { return { km: p.dist / 1000, ele: p.ele == null ? null : p.ele, time: null }; }) : [];
}

function compute() {
  if (!route || !input.startTime) return null;
  return createTourTime({ samples: samplesOf(route), date: input.date || todayText(), startTime: input.startTime, pace: input.pace });
}

function changed() {
  cached = compute();
  tourState.dispatchEvent(new CustomEvent('change', { detail: { tourTime: cached } }));
}

// Eingabe des Nutzers (Kopie): { date ('JJJJ-MM-TT' oder null = heute), startTime ('HH:MM' oder ''), pace { horizontalKmh, ascentMh, descentMh, paceFactor } }.
export function getTourInput() {
  return { date: input.date, startTime: input.startTime, pace: Object.assign({}, input.pace) };
}

// Tourzeit zum Zustand: Ergebnis von createTourTime (auch { ok: false, error }) oder null ohne Route oder Startzeit.
export function getTourTime() { return cached; }

// Eingabe ändern: patch { date, startTime, pace { … } }, nur die genannten Felder. pace-Werte bleiben wie eingegeben (ungültige Werte ergeben { ok: false, error } in der Tourzeit).
export function setTourInput(patch) {
  var p = patch || {};
  if ('date' in p) input.date = p.date || null;
  if ('startTime' in p) input.startTime = p.startTime || '';
  if (p.pace) input.pace = Object.assign({}, input.pace, p.pace);
  changed();
}

// Tempo auf die Voreinstellung (Alpenverein) zurücksetzen.
export function resetPace() {
  input.pace = Object.assign({}, DEFAULT_PACE);
  changed();
}

// Route, auf die sich die Tourzeit bezieht (oder null ohne Route). Datum, Startzeit und Tempo bleiben beim Wechsel erhalten.
export function setTourRoute(r) {
  route = r || null;
  changed();
}
