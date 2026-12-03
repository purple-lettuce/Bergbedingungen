// Register für das Bedienfeld "Karten & Layer": hier werden Basiskarten, Layer, Filter und Legenden angemeldet.
// Neuer Layer (z. B. Unfälle, Absturzrisiko, GPX): eine Zeile `panel.addOverlay(name, layer, 'Inhalt · Quelle')` und bei Bedarf eine
// Legende über `panel.addLegend(...)` oder ein Filter über `panel.addFilter(...)`. Den Inhalt setzt das Modul der
// Ebene über `legends` bzw. `filters`.

import { map, osm, topo, layerGroup, protectedAreasLayer, avalancheLayer, reliefAt, surfaceAt, freemap, basemapAt, orthoAt } from './map.js';
import { createLayerPanel } from './layer_panel.js';

export var panel = createLayerPanel(map);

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

// Filter (stehen vor den Legenden)
export var filters = {
  closures: panel.addFilter('Filter Sperrungen & Hinweise', layerGroup),
  protectedAreas: panel.addFilter('Filter Schutzgebiete', protectedAreasLayer)
};

// Legenden
export var legends = {
  closures: panel.addLegend('Legende Sperrungen & Hinweise', layerGroup),
  protectedAreas: panel.addLegend('Legende Schutzgebiete', protectedAreasLayer),
  avalanche: panel.addLegend('Legende Lawinenlage', avalancheLayer)
};