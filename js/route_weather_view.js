// "Wetter entlang der Route" (RI10b): Wetter an wenigen Stützpunkten der geöffneten Route (Open-Meteo). Der Abruf geschieht erst auf Knopfdruck,
// weil dabei gerundete Stützpunkte an einen externen Dienst gehen (Datenschutzhinweis steht vor dem Laden). Auswahl der Punkte und Abruf:
// route_weather.js (RI10a), Texte: route_weather_logic.js. Texte aus den Daten gelangen nur über textContent in die Seite.
// Mit gesetzter Tourzeit (TV-4, setWeatherTourTime) zeigt der Block stattdessen die Werte zur Uhrzeit der Ankunft am Stützpunkt (stündliche Reihen für den Tourtag);
// liegt der Tag außerhalb des Datenfensters, steht dort „Wetter für diesen Tag nicht verfügbar“ und nichts wird abgerufen.

import { pickPoints, loadRouteWeather, loadRouteWeatherHourly } from './route_weather.js';
import { pickHourlyPoints, weatherWindow, tourDates, attachForecasts } from './route_weather_hourly_logic.js';
import { summarizeWeather } from './route_weather_logic.js';
import { setSummaryPart } from './route_summary.js';

var box = null, route = null, token = 0, points = [], results = null, tourTime = null;

function el(tag, cls, text) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

// Zustand der Tourzeit für die Anzeige: null ohne Tourzeit, sonst { dates, window, assumption }; das Fenster gilt nur, wenn Start- und Endtag darin liegen.
function usableTour() {
  if (!tourTime || !tourTime.ok) return null;
  var dates = tourDates(tourTime), now = Date.now();
  var a = weatherWindow(dates.startDate, now, tourTime.timeZoneId), b = weatherWindow(dates.endDate, now, tourTime.timeZoneId);
  return { dates: dates, window: a.ok ? b : a, assumption: tourTime.assumption };
}

function render(state) {
  var tour = usableTour();
  setSummaryPart('weather', { state: tour && !tour.window.ok ? 'idle' : state, results: results });   // dasselbe Ergebnis für die Befund-Zusammenfassung (CT-2)
  var sum = summarizeWeather(state, results, tour);
  var title = tour ? 'Wetter zur Tourzeit' : 'Wetter entlang der Route';
  box.replaceChildren(el('h3', 'mr-label', title), el('p', state === 'done' ? 'mr-m-0' : 'mr-text-muted mr-text-sm mr-m-0', sum.headline));
  if (state === 'idle' || (tour && !tour.window.ok)) sum.notes.forEach(function (t) { box.append(el('p', 'mr-text-muted mr-text-sm mr-m-0', t)); });
  if (sum.canLoad) {
    var b = el('button', null, state === 'idle' ? 'Wetter laden' : 'Erneut versuchen');
    b.type = 'button';
    b.addEventListener('click', load);
    box.append(b);
  }
  if (sum.items.length) {
    var list = el('ul', 'mr-saved');
    sum.items.forEach(function (item) {
      var li = el('li', 'mr-saved__item mr-stack mr-gap-xs');
      li.append(el('span', 'mr-saved__name', item.title));
      if (!item.ok) li.append(el('span', 'mr-text-muted mr-text-sm', item.text));
      else {
        var kv = el('dl', 'mr-kv');
        item.rows.forEach(function (row) { kv.append(el('dt', null, row.label), el('dd', null, row.value)); });
        li.append(kv);
      }
      list.append(li);
    });
    box.append(list);
  }
  if (state === 'done' && !(tour && !tour.window.ok)) sum.notes.forEach(function (t) { box.append(el('p', 'mr-text-muted mr-text-sm mr-m-0', t)); });
}

function load() {
  var mine = ++token, tour = usableTour();
  render('loading');
  var promise;
  if (tour && tour.window.ok) {
    var pts = pickHourlyPoints(route);
    promise = loadRouteWeatherHourly(pts, tour.dates.startDate, tour.dates.endDate).then(function (res) { return attachForecasts(res, tourTime); });
  } else {
    promise = loadRouteWeather(points);
  }
  promise.then(function (res) {
    if (mine !== token) return;
    results = res;
    render('done');
  });
}

export function initRouteWeather(container) { box = container; }

// Neue Route (oder null ohne Route): zeigt nur das Angebot zum Laden, es wird noch nichts abgerufen.
export function setRouteWeather(r) {
  route = r;
  token++;
  results = null;
  if (!box) return;
  if (!route) { box.hidden = true; box.replaceChildren(); return; }
  points = pickPoints(route);
  box.hidden = false;
  render('idle');
}

// Tourzeit gesetzt (Ergebnis von createTourTime) oder null: verwirft geladene Werte (die Uhrzeiten stimmen nicht mehr) und zeigt wieder das Angebot zum Laden.
// Eine Änderung von Startzeit oder Tempo am selben Tag braucht keinen neuen Abruf: der Zwischenspeicher liefert die Stundenreihen.
export function setWeatherTourTime(t) {
  tourTime = t || null;
  token++;
  results = null;
  if (!box || !route) return;
  render('idle');
}
