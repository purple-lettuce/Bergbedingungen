// Register für das Bedienfeld "Karten & Layer": hier werden Basiskarten, Layer, Filter und Legenden angemeldet.
// Neuer Layer (z. B. Unfälle, Absturzrisiko, GPX): eine Zeile `panel.addOverlay(name, layer, 'Inhalt · Quelle')` und bei Bedarf eine
// Legende über `panel.addLegend(...)` oder ein Filter über `panel.addFilter(...)`. Den Inhalt setzt das Modul der
// Ebene über `legends` bzw. `filters`.

import { map, osm, topo, layerGroup, protectedAreasLayer, avalancheLayer, reliefAt, surfaceAt, freemap, basemapAt, orthoAt } from './map.js';
import { createLayerPanel } from './layer_panel.js';
import { createSlopeLayer } from './slope_layer.js';
import { createLoader } from './slope_layer_data.js';
import { createSunLayer } from './sun_layer.js';
import { LAYER_NAME as SLOPE_NAME, LAYER_DETAIL as SLOPE_DETAIL } from './slope_layer_logic.js';
import { LAYER_NAME as SUN_NAME, LAYER_DETAIL as SUN_DETAIL } from './sun_layer_logic.js';

export var panel = createLayerPanel(map);
var elevationLoader = createLoader({ lazy: true });   // Höhenkacheln swissALTI3D: Hangneigung und Sonne und Schatten teilen Abruf und Zwischenspeicher, entpackt wird erst bei Bedarf
export var slopeLayer = createSlopeLayer({ loader: elevationLoader });   // Hangneigung Schweiz (CT-3a), zunächst aus: lädt erst beim Einschalten
export var sunLayer = createSunLayer({ loader: elevationLoader });       // Sonne und Schatten Schweiz (CT-3b), zunächst aus

// Basiskarten (UX5): Name nach Kartenart, zweite Zeile nennt die Quelle; dieselben Quellennamen stehen in der Fußzeile
panel.addBaseLayer('Straßenkarte', osm, 'OpenStreetMap');
panel.addBaseLayer('Topokarte', topo, 'OpenTopoMap, Höhenlinien');
panel.addBaseLayer('Outdoorkarte', freemap, 'Freemap, Wanderwege');
panel.addBaseLayer('Karte Österreich', basemapAt, 'basemap.at');
panel.addBaseLayer('Luftbild Österreich', orthoAt, 'basemap.at, 30 cm');

// Layer (UX5): Name wie in Legende, Filter und Statusleiste, zweite Zeile nennt Inhalt und Quelle
panel.addOverlay('Sperrungen & Hinweise', layerGroup, 'Pins · Digitize the Planet');
panel.addOverlay('Schutzgebiete', protectedAreasLayer, 'Flächen mit Regeln · Digitize the Planet');
panel.addOverlay('Lawinenlage', avalancheLayer, 'Warnregionen · Lawinenwarndienste');
panel.addOverlay('Schummerung Österreich', reliefAt, 'Gelände 1 m · basemap.at');
panel.addOverlay('Schummerung Oberfläche', surfaceAt, 'Bäume und Gebäude 1 m · basemap.at');
panel.addOverlay(SLOPE_NAME, slopeLayer, SLOPE_DETAIL);
panel.addOverlay(SUN_NAME, sunLayer, SUN_DETAIL);

// Filter (stehen vor den Legenden)
export var filters = {
  closures: panel.addFilter('Filter Sperrungen & Hinweise', layerGroup),
  protectedAreas: panel.addFilter('Filter Schutzgebiete', protectedAreasLayer)
};

// Legenden
export var legends = {
  closures: panel.addLegend('Legende Sperrungen & Hinweise', layerGroup),
  protectedAreas: panel.addLegend('Legende Schutzgebiete', protectedAreasLayer),
  avalanche: panel.addLegend('Legende Lawinenlage', avalancheLayer),
  slope: panel.addLegend('Legende ' + SLOPE_NAME, slopeLayer),
  sun: panel.addLegend('Legende ' + SUN_NAME, sunLayer)
};