// Start der Anwendung nach dem Aufbau der Karte (von app.js geladen): verbindet Karte, Wetter, Sperrungen,
// Schutzgebiete, Lawinenlage und globale Suche, registriert die Ereignisse und startet das Laden.
// Die großen Datendateien (Schutzgebiete, Sperrungen) werden erst nach dem ersten Kartenbild abgerufen,
// damit sie nicht gegen die Kartenkacheln um die Bandbreite laufen (PF-3).

import { map } from './map.js';
import { loadWeather } from './weather.js';
import { initWeatherMenu } from './weather_menu.js';
import { loadProtectedAreas, protectedAreasSearchSource } from './protected_areas.js';
import { initAvalanche } from './avalanche.js';
import { loadData, render, scheduleRender, closuresSearchSource } from './closures.js';
import { initClosuresFilter } from './closures_filter.js';
import { initClosuresLegend } from './closures_legend.js';
import { initSlopeLegend } from './slope_legend.js';
import { initSunLegend } from './sun_legend.js';
import { legends } from './layers.js';
import { initLayout } from './layout.js';
import { initSheet } from './sheet.js';
import { initSearch } from './search.js';
import { initRoute, openPlanner } from './route.js';
import { initNavMenu } from './nav_menu.js';
import { initDemView } from './dem_view.js';
import { initSideToggle } from './side_toggle.js';
import { initRouteBar } from './route_bar.js';
import { initPointInfo } from './point_info.js';

// ---------- Ereignisse ----------
map.on('moveend', scheduleRender);

// ---------- Start ----------
initLayout(map);
initSideToggle(map);
initSheet(map);
var c0 = map.getCenter();
loadWeather(c0.lat, c0.lng, 'Kartenmitte beim Start');
initWeatherMenu(map, loadWeather);

initSearch([protectedAreasSearchSource, closuresSearchSource('closure', 'Sperrungen'), closuresSearchSource('notice', 'Hinweise')]);

initRouteBar(map);
initRoute();
initNavMenu(openPlanner);
initDemView();
initPointInfo(map, loadWeather);   // Klick auf die Karte: Wetterkarte und Punktinfo-Popup (UX4b) teilen eine Abfrage

initClosuresFilter();
initClosuresLegend();
initSlopeLegend(legends.slope);
initSunLegend(legends.sun);

initAvalanche();

// Die großen Datendateien erst nach dem ersten Kartenbild abrufen (firstPaint kommt von app.js)
export function loadDataAfter(firstPaint) {
  firstPaint.then(function () {
    loadProtectedAreas();
    loadData();
  });
}
