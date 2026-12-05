// Einstieg: verbindet Karte, Wetter, Sperrungen, Schutzgebiete, Lawinenlage und globale Suche,
// registriert die Ereignisse und startet das Laden in der ursprünglichen Reihenfolge.

import { map, el } from './map.js';
import { loadWeather } from './weather.js';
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
import { initRoute } from './route.js';
import { initDemView } from './dem_view.js';
import { bindCollapse } from './collapse.js';
import { initSideToggle } from './side_toggle.js';
import { initRouteBar } from './route_bar.js';
import { initPointInfo } from './point_info.js';

// ---------- Ereignisse ----------
bindCollapse(document.getElementById('wx-toggle'), document.getElementById('wx-body'), true);
map.on('moveend', scheduleRender);
document.getElementById('wx-center').addEventListener('click', function () { var c = map.getCenter(); loadWeather(c.lat, c.lng); });
document.getElementById('wx-geo').addEventListener('click', function () {
  if (!navigator.geolocation) { el.wx.innerHTML = '<span class="muted">Standort wird von diesem Browser nicht unterstützt.</span>'; return; }
  navigator.geolocation.getCurrentPosition(function (p) {
    map.setView([p.coords.latitude, p.coords.longitude], 12);
    loadWeather(p.coords.latitude, p.coords.longitude);
  }, function () { el.wx.innerHTML = '<span class="muted">Standort wurde nicht freigegeben.</span>'; }, { timeout: 10000 });
});

// ---------- Start ----------
initLayout(map);
initSideToggle(map);
initSheet(map);
var c0 = map.getCenter();
loadWeather(c0.lat, c0.lng);

initSearch([protectedAreasSearchSource, closuresSearchSource('closure', 'Sperrungen'), closuresSearchSource('notice', 'Hinweise')]);

initRouteBar(map);
initRoute();
initDemView();
initPointInfo(map, loadWeather);   // Klick auf die Karte: Wetterkarte und Punktinfo-Popup (UX4b) teilen eine Abfrage

initClosuresFilter();
initClosuresLegend();
initSlopeLegend(legends.slope);
initSunLegend(legends.sun);

loadProtectedAreas();

initAvalanche();

loadData();
