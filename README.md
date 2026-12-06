# Mountain Radar

ALPINE RISK INTELLIGENCE

Know before you go.

Mountain Radar ist der öffentliche Produktname des Projekts. Der interne Repository-Name lautet derzeit weiterhin "Bergbedingungen".

## Projektvision

Mountain Radar soll Bergsportlern eine klare, verständliche Lagebild-Übersicht für den Alpenraum liefern: Wetter, Schutzgebiete, Sperrungen, Risiken und relevante Hinweise an einem Ort.

Die Vision ist ein digitaler Tourenassistent, der vor einer Tour sofort beantwortet:

> "Wenn ich diese Tour morgen gehe, worauf muss ich achten?"

Ziel ist es, Entscheidungshilfe zu bieten, ohne dass Nutzer mehrere Websites, Karten oder Informationsquellen manuell zusammenführen müssen. Die Plattform soll dabei besonders für alpine Touren, Wanderungen und Bergaktivitäten im Alltag und im Vorfeld einer Tour relevant sein.

## Features

**Aktuell implementiert:**

- Startseite (Landing Page, LP1–LP8b) mit Hauptnavigation (Karte, Alpine Risk Intelligence, Datenquellen, Über Mountain Radar), Produktname, Claim, Slogan, dem Link „Zur Karte“ zur Kartenanwendung (`app.html`), der Erklärung „Was ist Mountain Radar?“, den Zielgruppen und den aktuellen Informationsquellen und der Vision „Alpine Risk Intelligence“ (als noch nicht verfügbar gekennzeichnet) sowie den Datenquellen mit Hinweis zur Tourenplanung und der Produktvision (warum es Mountain Radar gibt) sowie Titel, Beschreibung und Vorschaubild für Suchmaschinen und das Teilen (Open Graph, Twitter/X)
- Karte mit relevanten Inhalten für alpine Regionen
- Anzeige von Sperrungen und Hinweisen aus aktuellen Daten
- Schutzgebietskarten mit Kategorien, Regeln und Wildlife-Informationen, mit Symbolen im Popup und Filter nach Schutzgebietskategorie
- Layer-basierte Darstellung für schnellere Orientierung auf der Karte
- Bedienfeld „Karten & Layer” für Basiskarte (Straßenkarte, Topokarte), Layer, Filter und Legenden, per Klick bedienbar (auch auf Touchgeräten)
- Basiskarte „Outdoorkarte“ (Freemap, CC-BY-SA 2.0)
- Maßstab (metrisch) oben links unter den Zoomknöpfen
- Liniensymbole (Lucide, Tabler) statt Emojis im Schutzgebiets-Popup
- Wetter in Österreich und Umgebung mit dem GeoSphere-Modell C-LAEF (1 km) über Open-Meteo und Niederschlags-Nowcast (3 h) von GeoSphere Austria
- Layer „Schummerung Österreich“ (basemap.at Gelände, CC BY 4.0) als Schattierung über der Basiskarte
- Layer 'Hangneigung Schweiz' (swisstopo swissALTI3D 2 m, ab Zoomstufe 15, Modell, keine Lawinenaussage)
- Layer 'Sonne und Schatten Schweiz' (berechnete Schattenfläche für Datum und Uhrzeit, Raster 20 m, swisstopo swissALTI3D, ab Zoomstufe 15, Eigenschatten ohne Fernschatten und Bewölkung, keine Wetterprognose)
- Legendenkarte unten rechts: kompakte Legende, zeigt nur die eingeblendeten Ebenen, einklappbar
- Am Desktop (ab 1200 px) füllt die Karte die ganze Fläche; Wetter und Sperrungen schweben links, Bedienfeld und Legendenkarte rechts in einem Dock (unter 1200 px bleibt das bisherige Layout)
- Auf dem Smartphone (bis 820 px) füllt die Karte den Bildschirm; Wetter und Sperrungen sind ein Bottom Sheet (Griff antippen oder wischen: zu, halb, voll), „Karten & Layer“ öffnet als Sheet über der Karte, die Statusleiste läuft einzeilig
- Lawinenlage für Euregio (Tirol, Südtirol, Trentino) und Schweiz als gemeinsamer Layer: Warnregionen nach Gefahrenstufe, ein Symbol je Region, vollständiger Lagebericht mit Höhenangaben im Popup (mit aktuellen Berichten im Browser geprüft, 04.12.2026)
- Eigene Route: GPX-Datei laden (nur lokal im Browser, die Datei wird nicht übertragen), als Linie mit Start und Ziel auf der Karte anzeigen und wieder entfernen; dazu Länge, Anstieg, Abstieg, höchster und tiefster Punkt (aus den Höhen der Datei, mit genanntem Glättungsverfahren) und Dauer, falls die Datei Zeitstempel enthält; dazu ein Höhenprofil (Höhe über Strecke), das per Maus, Touch oder Pfeiltasten die Stelle auf der Karte zeigt; auf Wunsch lässt sich die Route im Browser speichern („Meine Routen“: öffnen, umbenennen, als GPX exportieren, löschen; die Daten bleiben auf diesem Gerät und werden nicht übertragen); dazu der Block „Entlang der Route“: welche Schutzgebiete und Sperrungen/Hinweise die Route in den geladenen Daten berühren, mit Kilometerbereich, Popup per Klick und hervorgehobenen Abschnitten auf der Karte (neutral formuliert, ohne Bewertung); dazu „Lawinenlage entlang der Route“: Region und Gefahrenstufe in der Höhe der Route je Abschnitt, mit Lawinenproblemen, Quelle, Stand und dem Hinweis, dass es ein Regionalbericht ist (noch nur mit einem archivierten Bericht geprüft); dazu „Wetter entlang der Route“ auf Knopfdruck: Wetter an bis zu 6 Stützpunkten (Temperatur, Wind, Böen, Niederschlag, Nullgradgrenze neben der Höhe der Route; dabei gehen nur diese Punkte, auf etwa 1 km gerundet, an Open-Meteo); dazu „Steigung entlang der Route“ auf Knopfdruck: Steigung des Geländes je Abschnitt in Klassen (unter 30°, 30° bis 35°, 35° bis 40°, über 40°; aus dem Höhenmodell, mit Quelle, Auflösung und dem Hinweis, dass die Klassen Untergrenzen sind) und im Höhenprofil als Band; ohne Aussage zur Lawinengefahr; dazu „Sonne und Schatten“ auf Knopfdruck (berechnete Besonnung ohne Bewölkung und ohne Fernschatten, Datum und Uhrzeit wählbar, Zeitzone sichtbar, als Abschnittsliste und als zweites Band im Höhenprofil); Exposition noch ohne Anzeige; ab 1200 px zeigt die geladene Route ein Vollbreiten-Panel am unteren Kartenrand mit Höhenprofil und der Befund-Zusammenfassung „Was erwartet mich?“ (Treffer aus Schutzgebieten, Sperrungen, Lawinenlage und Wetter mit Abschnitt in km, Quelle und Stand, nicht geladene Quellen werden genannt; ohne Bewertung und Empfehlung), die Blöcke stehen als Text darunter (CT-2)
- Punktinfo per Klick: Koordinaten, Höhe, Wetter und auf Knopfdruck die Entfernung zum Standort (Luftlinie; der Standort wird nicht gespeichert) sowie Entfernung zwischen zwei Punkten (Messung ab einem Startpunkt, Linie auf der Karte bis „Messung beenden“)
- Tourenplaner (TP-1): „Route planen“ im Routenmenü; Punkte per Klick oder Tippen auf die Karte setzen, ziehen, einfügen (Klick auf einen Abschnitt) und entfernen (Klick auf einen Punkt); je Abschnitt „Routing auf Wegen“ (BRouter, Profil hiking-mountain; fällt er aus, OSRM-Fußgängerrouting der FOSSGIS, jeweils OpenStreetMap-Daten) oder „Luftlinie“ (Höhen kachelweise aus dem Höhenmodell), Modus für neue Abschnitte und „Auf alle Abschnitte anwenden“, Rückgängig und Wiederholen (auch Strg+Z, Strg+Y), Umkehren, Name; jede Änderung wird sofort wie eine geladene Datei ausgewertet (Statistik, Höhenprofil, Schutzgebiete, Sperrungen, Lawinenlage, Steigung, Sonne, Wetter auf Knopfdruck); schlägt das Routing fehl, nennt der Planer Abschnitt und Grund und bietet Luftlinie oder einen neuen Versuch an; nach „Planung abschließen“ bleibt die Route geöffnet, lässt sich speichern, als GPX herunterladen (Track mit Höhen, Planung als Erweiterung `mr:plan`) und mit „Weiter planen“ erneut bearbeiten, auch aus „Meine Routen“ (unveränderte Abschnitte werden ohne neuen Abruf übernommen; „Abbrechen“ kehrt zur vorherigen Route zurück); abschließen lässt sich erst, wenn Routing und Höhen fertig sind; am Desktop steht der Planer während der Planung in der linken Spalte, mobil gibt es eine Planerleiste auf der Karte (Zustand, Rückgängig, Mehr, Fertig); ein Doppelklick setzt einen Punkt, „Punkt in Kartenmitte setzen“ hilft bei Tastaturbedienung; Anfragen an die Routingdienste laufen gedrosselt (FOSSGIS: höchstens eine je Sekunde); Datenschutz: nur die gesetzten Punkte gehen an den Routingdienst, keine Datei und keine fertige Route; Beispiele: [Planung](docs/screenshots/tourenplaner_desktop_planung.png), [fertige Route](docs/screenshots/tourenplaner_desktop_fertig.png), [mobil](docs/screenshots/tourenplaner_mobil_planung.png)
- Globale Suche im Header: Schutzgebiete, Sperrungen und Hinweise aus den geladenen Daten, Treffer in Gruppen, per Tastatur bedienbar, Klick springt zur Karte (keine Ortssuche)
- Datenstatus-Leiste unter dem Header: je Quelle (Sperrungen, Schutzgebiete, Lawinenlage, Wetter) Ladezustand und, wo die Daten einen Zeitstempel liefern, der Datenstand; nur echte Werte; in jeder Breite einzeilig, weitere Einträge per seitlichem Scrollen (Mausrad, Wischen, Pfeiltasten), damit die Karte nicht springt, wenn Einträge hinzukommen

**Geplant (Roadmap Phase 1-2):**

- Website Toolbox: Höhenprofil entlang einer Linie
- Geländeanalyse entlang der Route (Steigung und Exposition aus dem Höhenmodell; der Höhenzugriff ist umgesetzt, die Anzeige folgt)
- Wetterrisiko-Integration (GeoSphere)
- OSM Overpass (Wege, Infrastruktur)

**Zukünftig (Roadmap Phase 3-5):**

- Alpine Risk Engine (Risikobewertung basierend auf 14 Faktoren)
- Unfallanalyse und Unfall-Hotspot-Visualisierung
- Mobile App mit Toolbox (Kompass, Hangneigungsmesser, Standort-Sensoren)
- Internationale Expansion (Frankreich, Italien, Slowenien)
- Community-Features (Echtzeit-Meldungen)

## Screenshots

Derzeit noch kein Final-Design. Der Platz für Screenshots ist hier reserviert:

```text
[ Screenshot 1: Kartenansicht mit Sperrungen und Wetter ]
[ Screenshot 2: Schutzgebiete mit Popup-Informationen ]
[ Screenshot 3: Filter- und Lageansicht auf der Karte ]
```

## Roadmap und Dokumentation

Mountain Radar entwickelt sich schrittweise zu einer **Alpine Risk Intelligence Plattform**. Die langfristige Produkt- und Entwicklungsplanung, einschließlich der Kernmodule und technischen Phasen, findet sich in [docs/ROADMAP.md](docs/ROADMAP.md).

**Roadmap-Übersicht (Alpine Risk Intelligence):**

Die Entwicklung erfolgt in **5 technischen Phasen** (bis Q1 2028+):

1. **Phase 1 — Grundlagen** (Q4 2026 - Q1 2027): GPX und DEM (umgesetzt), OSM, Kartografie, Website Toolbox
2. **Phase 2 — Wetterintegration** (Q1 - Q2 2027): GeoSphere, ALBINA/SLF Lawinenlage, Wetterwarnungen
3. **Phase 3 — Gefahrenmodellierung** (Q2 - Q3 2027): Unfallanalyse, Alpine Risk Engine (Beta)
4. **Phase 4 — Mobile App & Internationale Expansion** (Q4 2027 - Q1 2028): Mobile Toolbox, Météo-France, AINEVA, ARSO
5. **Phase 5 — Production & Optimierung** (Q1 2028+): Alpine Risk Engine (GA), Community-Features

**Kernmodule:**
- Geländeanalyse
- GPX Analyse
- Infrastruktur
- Wetterrisiko
- Lawinenlage
- Unfallanalyse
- Schutzgebiete & Wildlife
- Alpine Risk Engine
- **Mountain Radar Toolbox** (Website + Mobile)

Die Kernfrage für den Nutzer:
> "Wenn ich diese Tour morgen gehe, worauf muss ich achten?"

## Dokumentationsübersicht

Die Dokumentation des Projekts liegt im Ordner [docs/](docs/):

### Hauptdokumentation (Source of Truth)

- **[docs/ROADMAP.md](docs/ROADMAP.md)** — Alpine Risk Intelligence Roadmap mit 5 Phasen, 10 Kernmodulen, Mountain Radar Toolbox (Website + Mobile), Abhängigkeiten und Akzeptanzkriterien
- **[docs/DATENQUELLEN.md](docs/DATENQUELLEN.md)** — Vollständiger Katalog aller Datenquellen (20+) mit URLs, Lizenzen, Prioritäten, Roadmap-Phasen, lokalen Dateien und Skripten
- **[docs/WORKFLOW.md](docs/WORKFLOW.md)** — Arbeitsabläufe, Definition of Done, Dokumentations-Prozesse
- **[docs/ROUTE_INTELLIGENCE_PLAN.md](docs/ROUTE_INTELLIGENCE_PLAN.md)** — Entwicklungsplan für GPX, Routenanalyse und die Alpine Risk Engine (geplant, noch nicht umgesetzt)

### Fachliche Analysen

- **[docs/AVALANCHE_ARCHITECTURE.md](docs/AVALANCHE_ARCHITECTURE.md)** — Lawinen-Framework: Datenfluss, Provider-Konzept, Standardmodell, GeoJSON-Schema, Anleitung für neue Länder
- **[docs/LAWINENLAGE_ANALYSE.md](docs/LAWINENLAGE_ANALYSE.md)** — Lawinenlage Euregio und Schweiz: Quellen, API-Endpunkte, Höhenanalyse, Befunde, Empfehlungen für weitere Länder
- **[docs/WILDLIFE_ANALYSE.md](docs/WILDLIFE_ANALYSE.md)** — Wildlife-Daten: Tiernamen-Auflösung, Datenquellen, Lösungswege
- **[docs/RECHERCHE_LAWINEN.md](docs/RECHERCHE_LAWINEN.md)** — Recherche zu Lawinen- und Risikodaten

### Richtlinien

- **[docs/STYLEGUIDE.md](docs/STYLEGUIDE.md)** — Visuelle und inhaltliche Richtlinien

## Produktüberblick

Mountain Radar kombiniert eine interaktive Kartenoberfläche mit relevanten Berg- und Sicherheitsinformationen. Die Anwendung nutzt OpenStreetMap-, OpenTopoMap- und Leaflet-Technologien und verarbeitet strukturierte Geodaten für die Karte.

### Kernbereiche

- **Karte:** OpenStreetMap, OpenTopoMap, Freemap Outdoor und optional basemap.at Gelände, dargestellt mit Leaflet (im Ordner `vendor/leaflet`)
- **Sperrungen und Hinweise:** Daten von [Digitize the Planet e.V.](https://platform.digitizetheplanet.org/en/api/docs/) (Lizenz CC0)
- **Wetter:** [Open-Meteo](https://open-meteo.com/), ohne Schlüssel
- **Schutzgebiete:** regionale Informationen aus GeoJSON- und API-Daten mit Wildlife- und Regeltexten
- **Routing (Tourenplaner):** [BRouter](https://brouter.de/) (brouter.de, Profil hiking-mountain) und als Ersatz das OSRM-Fußgängerrouting der [FOSSGIS e.V.](https://www.fossgis.de/) (routing.openstreetmap.de), jeweils mit OpenStreetMap-Daten (ODbL); nur die gesetzten Wegpunkte gehen an den Dienst
- **Lawinenlage:** Lawinenreport der Euregio ([avalanche.report](https://lawinen.report/more/open-data), CC BY 4.0) und Lawinenbulletin des [WSL-Instituts für Schnee- und Lawinenforschung SLF](https://www.slf.ch) (CC BY 4.0), Polygone aus [EAWS Regions](https://gitlab.com/eaws/eaws-regions) (CC0)

## So kommen die Daten auf die Seite

Der Browser darf die Digitize API nicht direkt abfragen. Deshalb holt die GitHub Action
`Sperrungen aktualisieren` (`.github/workflows/update-data.yml`) alle drei Stunden die Daten
und speichert sie in `data/closures.json`. Die Seite liest nur diese Datei.

Sofort aktualisieren: Reiter **Actions** → **Sperrungen aktualisieren** → **Run workflow**.

## Projektstruktur

| Datei / Ordner | Inhalt |
| --- | --- |
| `index.html` | Startseite (Landing Page, LP1–LP3): Produktname, Claim, Slogan, Produkterklärung, Zielgruppen, aktuelle Informationsquellen, Vision und der Link „Zur Karte“ |
| `app.html`, `style.css` | Kartenanwendung und Styling von Startseite und Anwendung |
| `js/` | Frontend-Programmcode der Map-Anwendung |
| `scripts/fetch_closures.py` | Abruf von Sperrungen und Hinweisen |
| `data/closures.json` | aktuelle Sperrungen und Hinweise |
| `scripts/fetch_protected_areas.py`, `scripts/fetch_protected_area_details_v2.py`, `scripts/fetch_wildlife.py`, `scripts/build_geojson.py` | Schutzgebiets-Pipeline |
| `data/protected_areas_alps.geojson` | kompaktes GeoJSON für Schutzgebiete auf der Karte |
| `data/wildlife_entities.json` | aufgelöste Schutzgüter: Kennung → Name, Kennung → Art (`FAUNA`, `FLORA`, `HABITAT`) und Verknüpfung → Kennung, nur aus der Digitize API |
| `data/wildlife_probe.json` | Diagnosebericht der Wildlife-Auflösung (was die API geliefert hat, was fehlt) |
| `scripts/avalanche_providers.py`, `scripts/avalanche_sources.py`, `scripts/avalanche_model.py`, `scripts/avalanche_schema.py`, `scripts/fetch_avalanche.py` | Lawinen-Framework: Provider je Quelle, Registry, Normalisierung, Standardmodell und GeoJSON-Schema, zentrale Pipeline ([docs/AVALANCHE_ARCHITECTURE.md](docs/AVALANCHE_ARCHITECTURE.md)) |
| `scripts/test_avalanche_model.py`, `scripts/test_fetch_avalanche.py`, `scripts/test_avalanche_framework.py`, `scripts/test_avalanche_logic.html`, `scripts/test_avalanche_frontend.html`, `scripts/test_protected_areas.html`, `scripts/test_layout.html`, `scripts/test_sidebar.html`, `scripts/test_routebar.html`, `scripts/test_layer_names.html`, `scripts/test_sheet_logic.html`, `scripts/test_gpx.html`, `scripts/test_route_model.html`, `scripts/test_route_load.html`, `scripts/test_route_stats.html`, `scripts/test_gpx_write.html`, `scripts/test_planner_logic.html`, `scripts/test_routing_api.html`, `scripts/test_planner.html`, `scripts/run_js_tests.py` | Tests der Lawinenlage, der Schutzgebiets-Oberfläche, des Layouts, des Bottom Sheets und des Tourenplaners (Python und JavaScript im Headless-Browser) |
| `data/avalanche/` | Lawinenlage: `index.json`, je Quelle `<id>.json` (Bulletins) und `<id>_regions.geojson` (Polygone) für `euregio` und `slf` |
| `vendor/inter/` | Schrift Inter (variable, SIL OFL 1.1), selbst gehostet, Lizenz in `vendor/inter/OFL.txt` |
| `docs/design/komponenten.html` | Referenzseite der gemeinsamen UI-Komponenten (`.mr-*`), nur zur Ansicht, nicht Teil der Anwendung |
| `docs/design/mountain-radar-emblem.svg` | Emblem für den Header der Anwendung (Ausschnitt aus `mountain-radar-main-hauptlogo.svg`, ohne Schrift) |
| `vendor/albina/` | offizielle ALBINA-Symbole (Gefahrenstufen, Lawinenprobleme), Herkunft in `vendor/albina/README.md` |

## Aufbau des Programmcodes (`js/`)

Die Seite lädt `js/app.js` als ES-Modul (`<script type="module">`). Leaflet wird davor klassisch
geladen und steht als globales `L` zur Verfügung.

| Datei | Zuständig für |
| --- | --- |
| `js/app.js` | Einstieg: Ereignisse verbinden (Kartenbewegung, Klick, Suche, Filter, Wetterknöpfe) und das Laden starten (Wetter, Schutzgebiete, Sperrungen) |
| `js/map.js` | Leaflet-Karte, Kachelebenen (OpenStreetMap, OpenTopoMap, Freemap, basemap.at Gelände), Ebenengruppen, Warnhinweise sowie gemeinsame Hilfen (`el`, `esc`, `setStatus`) |
| `js/closures.js` | Sperrungen und Hinweise: `data/closures.json` laden, filtern, auf der Karte und in der Liste darstellen, Popups, Sprung zu einem Eintrag |
| `js/weather.js` | Wetterwidget mit Open-Meteo und Standortmarker |
| `js/dem.js`, `js/dem_tiff.js`, `js/dem_logic.js`, `js/dem_view.js` | Höhenmodell (RI12, noch ohne Anzeige): `elevationAt` und `elevationsAlong` mit Copernicus GLO-30 (OpenTopography, eigener GeoTIFF-Leser mit Bereichsabrufen) und Terrain Tiles als Ersatz, Zwischenspeicher, NoData als „unbekannt“, Statuseintrag und Lizenzhinweis; getestet mit `scripts/test_dem_logic.html`, `test_dem_tiff.html`, `test_dem.html`; Entwicklerseite `scripts/dem_compare.html` |
| `js/status_bar.js` | Datenstatus-Leiste unter dem Header: je Quelle Zustand und Text; Module melden mit `setSourceStatus()` |
| `js/status_bar_logic.js` | reine Logik der Statusleiste: Zustand und Text aus echten Werten (Anzahl, Zeitstempel, Berichtsstatus), getestet mit `scripts/test_status_bar_logic.html` |
| `js/protected_areas.js` | Schutzgebiete aus `data/protected_areas_alps.geojson` als Ebene, Farben nach Kategorie, bindet Popup, Legende und Filter an |
| `js/protected_areas_popup.js` | Popup der Schutzgebiete als HTML-Text (rein): Kategorie, Beschreibung, Wildlife-Schilder, Regeln mit Symbol |
| `js/popup_icons.js` | Symbole für die Popups (rein): Wildlife nach Art und Tiername (unbekannt: Pfotensymbol), Regeln nach Thema und Art (Verbot, eingeschränkt, erlaubt) aus dem Wortlaut |
| `js/protected_areas_filter.js` | Filterlogik nach Schutzgebietskategorie: blendet die vorhandenen Flächen ein und aus, ohne neu zu laden |
| `js/protected_areas_legend.js` | Legende der Schutzgebiete (Abschnitt im Bedienfeld „Karten & Layer“): Farben der Kategorien, die in den Daten vorkommen |
| `js/layers.js` | Register des Bedienfelds „Karten & Layer“: meldet Basiskarten, Layer, Filter und Legenden an (neuer Layer: eine Zeile `panel.addOverlay(name, layer, 'Inhalt · Quelle')`, Filter: `panel.addFilter(...)`) |
| `js/layer_panel.js` | Bedienfeld „Karten & Layer“ (Kartenelement oben rechts, ab 1200 px zusammen mit der Legendenkarte in einem Dock, mobil ein Knopf oben rechts, aufgeklappt ein Sheet über der Karte): Layer, Kartenstil, einklappbare Filter und Legenden, alles per Klick, ohne Fachlogik; dazu die Legendenkarte (nur eingeblendete Ebenen; unter 1200 px eigenes Element unten rechts) |
| `js/layout.js` | Layout mit schwebenden Karten (ab 1200 px, Klasse `mr-floating` am `body`) und mobiles Layout (bis 820 px): Layout-Zustand, Abstand und Höhe der Popups (Autopan) gegenüber schwebenden Karten und Bottom Sheet, Kartengröße bei Layoutänderungen; getestet mit `scripts/test_layout.html` |
| `js/sheet.js` | Bottom Sheet (mobil, bis 820 px): Seitenleiste als Sheet mit den Zuständen peek, half, full (Griff, Wischen, Tastatur), Fußzeile am Ende des Sheets; ohne Fachlogik |
| `js/point_info.js`, `js/point_info_logic.js` | Punktinfo (UX4a/b): Klick auf die Karte öffnet ein Popup mit Koordinaten, Höhe (`js/dem.js`), Wetter (Antwort von `js/weather.js`, keine zweite Abfrage) und der Entfernung zum Standort auf Knopfdruck und der Messung zwischen zwei Punkten (WEB-T5: Startpunkt, Luftlinie, Linie auf der Karte) (WEB-T4, `navigator.geolocation`); Logik (Formate, Höhen- und Wettertexte, Entfernungstexte, Vorrangregel) getrennt; getestet mit `scripts/test_point_info_logic.html` und `scripts/test_point_info.html` |
| `js/route_bar.js` | Routenmenü (UX3a/b): verschiebt die Karte mit Routenknöpfen und Routendetails ab 1200 px an den unteren Kartenrand, darunter bleibt sie in der Seitenleiste; getestet mit `scripts/test_routebar.html` |
| `js/side_toggle.js` | Spalten ausblenden (UX2b links, UX2c rechts das Dock mit Kartenmenü und Legende): Reiter am Rand der schwebenden Spalten (ab 1200 px), Klasse `mr-aside-collapsed`, Zustand in `localStorage`; getestet mit `scripts/test_sidebar.html` |
| `js/collapse.js` | Einklappbarer Kartenbereich (UX2): Knopf in der Überschrift, `aria-expanded` und `hidden` synchron; genutzt für die Wetterkarte; getestet mit `scripts/test_sidebar.html` |
| `js/sheet_logic.js` | Bottom Sheet: reine Berechnung von Höhen und Zuständen; getestet mit `scripts/test_sheet_logic.html` |
| `js/search.js` | Globale Suche (Header): Suchfeld, gruppierte Trefferliste, Tastaturbedienung; ohne Fachdaten, Quellen kommen aus `closures.js` und `protected_areas.js` |
| `js/search_logic.js` | Globale Suche: Index und Suche (ohne Akzente, ab 2 Zeichen, Rang); getestet mit `scripts/test_search_logic.html` |
| `js/closures_legend.js` | Legende der Sperrungen und Hinweise (Abschnitt im Bedienfeld) |
| `js/closures_filter.js` | Filter Sperrungen, Hinweise und Geplant (Abschnitt „Filter Sperrungen & Hinweise“ im Bedienfeld) |
| `js/avalanche.js` | Lawinenlage aller Quellen (Karte): Datensatz je Region aufbauen, Polygone nach Gefahrenstufe einfärben (Stufe 5 als Schachbrett), Regionssymbol mit Stufe, Höhenwahl; lädt erst beim ersten Einblenden |
| `js/avalanche_popup.js` | dieselbe Popup-Komponente für jede Quelle: Lagebericht aus einem Regionsdatensatz, rein (ohne DOM und Leaflet) |
| `js/avalanche_symbols.js` | gemeinsames Symbolmodell: Gefahrenstufen, Expositionen, Lawinenprobleme, Gefahrenmuster, Höhenangaben, Piktogramme, deutsche Bezeichnungen |
| `js/avalanche_model.js` | Regionsdatensatz im Browser (Standardmodell aus Polygon-Properties und Bulletin) |
| `js/route.js`, `js/route_logic.js` | Eigene Route (RI3, ab RI4 mit Statistik): Oberfläche und Karte (Datei wählen, Ebene „Meine Route“, entfernen, seit TP-1 auch „Route planen“, „Weiter planen“ und „Als GPX herunterladen“) und reine Texte/Prüfungen; getestet mit `scripts/test_route_load.html` |
| `js/planner.js`, `js/planner_logic.js` | Tourenplaner (TP-1): Oberfläche und Karte (Wegpunkte als nummerierte, ziehbare Marker, Abschnitte als Linien mit Popups zum Einfügen und Moduswechsel, Planerblock im Routenmenü, Klasse `mr-planning` am `body`) und reine Logik (Plan mit Wegpunkten und Modus je Abschnitt, Einfügen, Verschieben, Entfernen, Umkehren, Rückgängig und Wiederholen, Luftlinie als Großkreis, Höhen-Stützpunkte und Übertragung, Zusammenbau der Route im Routenmodell, Texte und Datenschutzhinweis); getestet mit `scripts/test_planner_logic.html` und `scripts/test_planner.html` (echte Anwendung im Rahmen, Routingdienst und Höhenmodell ersetzt) |
| `js/routing_api.js` | Routingdienst des Tourenplaners (rein, Netzwerk austauschbar): BRouter (brouter.de, Profil hiking-mountain, Höhen je Punkt) und als Ersatz OSRM-Fußgängerrouting der FOSSGIS; Adressen, Antworten lesen, Fehler einordnen (nicht erreichbar, Zeitüberschreitung, keine Daten, kein Weg), Namensnennung; getestet mit `scripts/test_routing_api.html` |
| `js/gpx_write.js` | GPX schreiben (rein): geplante Route als GPX-1.1-Track mit Höhen und Namen, Planung als Erweiterung `mr:plan` im eigenen Namensraum; `readPlan` liest sie zurück („Weiter planen“ aus gespeicherten Dateien); getestet mit `scripts/test_gpx_write.html` |
| `js/gpx.js` | GPX-Parser (RI1, rein): Text einer GPX-Datei → Tracks, Routen, Wegpunkte und Warnungen, mit Größenlimit; Fehler als Ergebnis; getestet mit `scripts/test_gpx.html` |
| `js/elevation_profile.js`, `js/profile_logic.js` | Höhenprofil (RI5): SVG-Diagramm in der Routenkarte (Hover/Touch/Tastatur, Marker auf der Karte) und reine Logik (Datenreihe, Abtastung auf Pixelbreite, Skalierung, Achsenmarken, Tastaturschritte, Texte); getestet mit `scripts/test_profile.html` |
| `js/route_store.js`, `js/route_store_logic.js`, `js/route_saved.js` | Lokale Routenverwaltung (RI6): IndexedDB (Kopfdaten und Originaltext der GPX-Datei, gemeinsam geschrieben und gelöscht), reine Logik (Namen, Grenzen, Sortierung, Dateiname, Fehlertexte) und die Liste „Meine Routen“; getestet mit `scripts/test_route_store.html` (läuft in echter Zeit über `scripts/cdp_client.py`) |
| `js/route_overlay.js` | Schnitt Route × Geometrien (RI7/RI8, rein): Abschnitte `{ featureId, fromKm, toKm }` aus Abtastung alle 25 m mit genauer Eingrenzung von Ein- und Austritt; Polygone (Löcher, MultiPolygon) und Linien/Punkte (berührt bis 30 m Abstand); getestet mit `scripts/test_route_overlay.html` inklusive Laufzeitmessung an Schutzgebieten und Sperrungen |
| `js/route_context.js`, `js/route_context_logic.js`, `js/route_sources.js` | „Entlang der Route“ (RI8): Oberfläche mit Liste, Popup-Sprung und Hervorhebung; reine Logik (Einträge, neutrale Texte, Zustände „noch nicht geladen“ und „keine Überschneidung“); Anmeldestelle, über die Schutzgebiete und Sperrungen ihre geladenen Daten melden; getestet mit `scripts/test_route_context.html` |
| `js/route_avalanche.js` | Lawinenlage entlang der Route (RI9a, rein): Region je Abschnitt (über `route_overlay.js`), Stufe nach Höhe der Route mit `levelAtAltitude` (vorsichtig bei Höhenunsicherheit, Kennzeichnung bei Route ohne Höhe, Waldgrenze ohne Zahl und Quellen ohne Höhengrenzen); noch ohne Anzeige; getestet mit `scripts/test_route_avalanche.html` inklusive echtem Euregio-Bericht |
| `js/route_avalanche_view.js`, `js/route_avalanche_logic.js` | „Lawinenlage entlang der Route“ (RI9b): Oberfläche (Abschnitte mit Stufenfeld, Höhe, Problemen, Quelle und Link, Popup per Klick) und reine Logik (Texte, Zusammenfassung, „kein aktueller Bericht“ nie als „keine Gefahr“, Regionalhinweis); lädt die Lawinendaten über `requestAvalancheData()` aus `js/avalanche.js`; getestet mit `scripts/test_route_avalanche_logic.html` |
| `js/weather_api.js`, `js/route_weather.js` | Wetter: Abruf und Auswertung von Open-Meteo (gemeinsam mit dem Wetterwidget `js/weather.js`, mehrere Orte in einer Abfrage) und „Wetter entlang der Route“ (RI10a, rein): höchstens 6 Stützpunkte (Start, Ziel, höchster Punkt, Zwischenpunkte, auf rund 1 km gerundet), Zwischenspeicher je Punkt und Stunde; noch ohne Anzeige; getestet mit `scripts/test_route_weather.html` |
| `js/route_weather_view.js`, `js/route_weather_logic.js` | „Wetter entlang der Route“ (RI10b): Oberfläche (Angebot mit Datenschutzhinweis, Laden auf Knopfdruck, eine Karte je Stützpunkt, Fehler je Punkt, erneut versuchen) und reine Logik (Texte, Gegenüberstellung von Nullgradgrenze und Höhe der Route ohne Wertung, Zusammenfassung); getestet mit `scripts/test_route_weather_logic.html` |
| `js/route_stats.js` | Routenstatistik (RI4, rein): Länge, Anstieg/Abstieg (Hysterese 5 m), höchster/tiefster Punkt, Dauer nur mit Zeitstempeln; Texte und Formate; getestet mit `scripts/test_route_stats.html` |
| `js/route_model.js`, `js/geo.js` | Routenmodell (rein, RI2): Rohmodell des GPX-Parsers → eine Route mit Streckenposition, Grenzen und vermerkten Lücken; Geometrie: Haversine-Distanz, Punkt bei Kilometer, Abtastung, Abstand Punkt–Linie, Vereinfachung (Douglas-Peucker); getestet mit `scripts/test_route_model.html` |
| `js/html.js` | HTML-Maskierung `esc` ohne Abhängigkeiten (`map.js` exportiert sie weiter) |
| `js/avalanche_legend.js` | Legende der Lawinenlage mit Berichtsstatus je Quelle, Stufenfarben, Höhenwahl, Hinweisen und Namensnennung (Abschnitt im Bedienfeld „Karten & Layer“) |
| `js/avalanche_logic.js` | reine Logik ohne DOM und Leaflet auf dem Regionsdatensatz: Gefahrenstufe je Höhe, Gültigkeit, Gruppierung, Link zum Lagebericht (getestet mit `scripts/run_js_tests.py`) |

Abhängigkeiten: `app.js` → alle anderen; `closures.js` → `map.js`, `weather.js`; `weather.js` → `map.js`;
`protected_areas.js` → `map.js`, `layers.js`, `protected_areas_legend.js`, `protected_areas_filter.js`, `protected_areas_popup.js`; `protected_areas_popup.js` → `html.js`, `popup_icons.js`; `avalanche.js` → `map.js`, `html.js`, `avalanche_legend.js`, `avalanche_symbols.js`, `avalanche_logic.js`, `avalanche_model.js`, `avalanche_popup.js`;
`avalanche_popup.js` → `html.js`, `avalanche_symbols.js`, `avalanche_logic.js`; `avalanche_symbols.js` → `html.js`;
`avalanche_legend.js` → `html.js`, `layers.js`, `avalanche_logic.js`, `avalanche_symbols.js`; `layers.js` → `map.js`, `layer_panel.js`; die Legendenmodule `protected_areas_legend.js` und `closures_legend.js` → `layers.js`. `map.js` → `html.js`. `layer_panel.js`, `closures.js`, `sheet.js` und `app.js` → `layout.js`. `sheet.js` → `sheet_logic.js`; `closures.js` und `app.js` → `sheet.js`. `html.js`, `layout.js`, `sheet_logic.js`, `popup_icons.js`, `protected_areas_filter.js`, `avalanche_logic.js` und `avalanche_model.js` hängen von keiner
anderen Datei ab.

Hinweis: Wegen der Module muss die Seite über einen Webserver (zum Beispiel GitHub Pages) geöffnet
werden, nicht per Doppelklick als lokale Datei. Das galt für Karte und Daten schon vorher.

## Schutzgebiete: Datenpipeline, Wildlife und Regeln

Die Popups der Schutzgebiete zeigen Kategorie, Beschreibung, **Wildlife** und **Regeln**, jeweils mit Symbolen. Im Bedienfeld „Karten & Layer“ lassen sich die Schutzgebiete unter **Filter Schutzgebiete** nach Kategorie ein- und ausblenden.

**Filter:** Ein Schalter je Kategorie, die in den Daten vorkommt (mit Farbfeld und Anzahl), dazu „Alle“ und „Keine“ und eine Statuszeile („10 von 11 sichtbar“). Der Filter blendet nur die vorhandenen Flächen ein und aus, ohne neu zu laden. Er bleibt beim Zoomen und Verschieben erhalten und gilt auch, wenn die Ebene „Schutzgebiete“ aus- und wieder eingeschaltet wird. Der Abschnitt ist zunächst eingeklappt.

**Symbole im Popup:** Regeln bekommen ein Themensymbol (Hunde, Drohnen, Zelten, Radfahren, ...) und einen farbigen Rand nach Art der Regel (Verbot, eingeschränkt, erlaubt), ein Zeitraum steht in einer eigenen Zeile. Wildlife erscheint als Schilder mit Symbol: Tiere (Art `FAUNA`) unter „Wildlife“ mit einem Symbol nach dem Tiernamen, Pflanzen und Lebensräume (`FLORA`, `HABITAT`) getrennt darunter mit festem Symbol. Die Art stammt aus der Digitize API, die Symbole sind reine Darstellung, der Text bleibt unverändert. Nicht erkannte Tiernamen bekommen ein neutrales Pfotensymbol, nichts wird geraten.

```
fetch_protected_areas.py            Liste aller Schutzgebiete -> data/protected_areas.json
fetch_protected_area_details_v2.py  Details je Gebiet (fields=all, mit "wildlife" und "rules")
                                    -> data/protected_areas_alps.json (nicht im Repo, groß)
fetch_wildlife.py                   Namen, Arten und Verknüpfungen der Schutzgüter aus der API
                                    -> data/wildlife_entities.json, data/wildlife_probe.json
build_geojson.py                    alles zusammenführen -> data/protected_areas_alps.geojson
```

**Woher kommen die Tiernamen?** Ein Schutzgebiet verweist bei `wildlife` nur auf Verknüpfungseinträge. Deren
`id` ist die id der Verknüpfung (`GET /api/v2/wildlife`: `id`, `protected_area_uuid`, `protected_entity_id`),
nicht die der Tierart. `fetch_wildlife.py` speichert diese Verknüpfungen (`links`) und holt Namen und Art
(`type`) der Schutzgüter ausschließlich aus offiziellen DTP-Quellen (zum Beispiel `GET /protected-entities`).
`build_geojson.py` löst über die Verknüpfungs-ID auf: Wildlife-Eintrag → Verknüpfung → `protected_entity_id`
→ Name und Art. Diesen Weg haben wir an den echten Daten geprüft (alle 1315 prüfbaren Verknüpfungen gehören zum
richtigen Schutzgebiet). Es gibt keine eigenen Zuordnungstabellen, und was die API nicht liefert, wird nicht
angezeigt. Ob und wie weit die Auflösung gelingt, steht im Protokoll des Workflows und in
`data/wildlife_probe.json`. Ausführliche Analyse: [docs/WILDLIFE_ANALYSE.md](docs/WILDLIFE_ANALYSE.md).

**Regeln** werden mit dem ausgeschriebenen Text der API übernommen (`text_de`, sonst `text`, sonst
`text_en`), wichtige Regeln (`is_important`) zuerst, ohne Doppelte, höchstens 8 je Gebiet,
saisonale Regeln mit Zeitraum (z. B. „01.12.–30.04.\"). Regeln ohne Text werden ausgelassen, weil sich
aus Aktivität und Bedingungen allein nicht sicher ableiten lässt, ob etwas erlaubt oder verboten ist.

**Kompakte Datei:** Namen, Arten und Regeltexte stehen einmal in Tabellen am Ende der GeoJSON-Datei
(`wildlife_names`, dazu parallel `wildlife_types`, und `rule_texts`), die Gebiete verweisen per Index darauf
(`properties.w`, `properties.r`). Interne IDs gelangen nicht in die Datei. Das Frontend
(`js/protected_areas_popup.js`) zeigt die Einträge maskiert im Popup an; bei Gebieten ohne Angaben bleibt das Popup wie bisher.

**Daten erzeugen:** Reiter **Actions** → **Schutzgebiete aktualisieren** → **Run workflow**
(`.github/workflows/update-protected-areas.yml`, dauert länger, weil jedes Gebiet einzeln abgefragt
wird). Das Ergebnis wird als Commit gespeichert. Lokal: die Skripte in der oben stehenden
Reihenfolge ausführen (`fetch_wildlife.py` liest das OpenAPI-Schema der API als YAML, dafür braucht es das Python-Paket
`pyyaml`, auf den GitHub-Runnern ist es vorhanden; ohne lesbares Schema fragt das Skript den bekannten Endpunkt
`/protected-entities` ab und lässt eine vorhandene Namensdatei unverändert, wenn ein Lauf keine Namen liefert). Tests: `python3 scripts/test_build_geojson.py`,
`python3 scripts/test_fetch_wildlife.py` und, mit installiertem Chrome oder Edge, `python3 scripts/run_js_tests.py`.

## Lawinenlage (Euregio und Schweiz)

Die Ebene **Lawinenlage** (Bedienfeld „Karten & Layer“ oben rechts, standardmäßig aus; die Legende steht im selben Bedienfeld) zeigt die Warnregionen von Tirol, Südtirol und Trentino (90) und der Schweiz (149) in den offiziellen Farben der Gefahrenskala (Stufe 5 als rot-schwarzes Schachbrett). Jede Region hat ein anklickbares Symbol mit Stufe (Schweiz mit Teilstufe, z. B. 3+) ab Zoomstufe 9. Ein Klick öffnet den Lagebericht: Veröffentlichung und Gültigkeit, Zusammenfassung, Gefahrenstufen nach Höhe, Lawinenprobleme mit Höhenbereich und Expositionen, Bulletintext, Tendenz, mit den offiziellen ALBINA-Symbolen. Beispiele: [Übersicht](docs/screenshots/lawinenlage_uebersicht.jpg), [Popup Schweiz](docs/screenshots/lawinenlage_schweiz_popup.jpg), [Popup Euregio](docs/screenshots/lawinenlage_euregio_popup.jpg) (archivierte Berichte vom 15.03.2026).

```
static.avalanche.report (CAAML v6)  aws.slf.ch (CAAML v6, V4)  eaws-regions (Polygone)
  -> scripts/fetch_avalanche.py  (GitHub Action "Lawinenlage aktualisieren", 07:20 und 16:20 UTC)
  -> data/avalanche/index.json, <quelle>.json, <quelle>_regions.geojson  (ein gemeinsames Datenmodell)
  -> js/avalanche.js
```

**Ein System für mehrere Länder:** Jede Quelle ist ein Provider (eine Klasse in `scripts/avalanche_providers.py`) und wird auf dasselbe Standardmodell und GeoJSON-Schema abgebildet, geprüft in der Pipeline. Das Frontend kennt keine Quelle: ein Regionsdatensatz, ein Popup, ein Symbolmodell. Ein neues Land ist eine Provider-Klasse und eine Zeile in `scripts/avalanche_sources.py`, Frontend und Workflow bleiben unverändert. Architektur, Datenmodell, GeoJSON-Schema und Anleitung für neue Länder: [docs/AVALANCHE_ARCHITECTURE.md](docs/AVALANCHE_ARCHITECTURE.md). Befunde zu den Daten und Empfehlungen für Frankreich, Italien und Slowenien: [docs/LAWINENLAGE_ANALYSE.md](docs/LAWINENLAGE_ANALYSE.md).

**Höhenabhängige Gefahrenstufen:** Eine echte Teilung der Polygone ist mit den offenen Daten nicht möglich. Die Karte färbt wie die offiziellen Karten nach der **höchsten** Stufe. Das Popup zeigt die Höhenaufteilung: bei Euregio aus den Gefahrenstufen (mit offiziellem Piktogramm), bei der Schweiz aus den Lawinenproblemen, weil der SLF seine Gefahrenstufen ohne Höhengrenze angibt. Die Legende erlaubt eine Höhenwahl, die nur bei Quellen mit Höhe in den Gefahrenstufen (Euregio) wirkt.

**Außerhalb der Saison:** Nach Ablauf eines Berichts werden die Regionen grau ohne Gefahrenstufe dargestellt, ein alter Bericht wird nie als aktuell gezeigt. Der Euregio-Bericht ist der letzte des Winters 2025/26, der SLF liefert derzeit keinen aktiven Bericht.

**Daten erzeugen:** Reiter **Actions** → **Lawinenlage aktualisieren** → **Run workflow**. Lokal: `python3 scripts/fetch_avalanche.py [euregio|slf]`. Tests: `python3 scripts/test_avalanche_model.py`, `python3 scripts/test_fetch_avalanche.py`, `python3 scripts/test_avalanche_framework.py` und, mit installiertem Chrome oder Edge, `python3 scripts/run_js_tests.py`.

**Namensnennung (CC BY 4.0):** Euregio-Lawinenwarndienste und WSL-Institut für Schnee- und Lawinenforschung SLF (Link auf www.slf.ch) stehen in Legende, Popup, Kartenquellenangabe und Seitenfuß. Der Browser fragt die Dienste nie direkt ab, das SLF verlangt das für seine Schnittstellen.

**Teststand:** Pipeline und JavaScript-Logik getestet, das Frontend mit archivierten Berichten vom 15.03.2026 und am 04.12.2026 mit aktuellen Berichten beider Dienste sowie Kärntens in einem Headless-Browser geprüft (Regionen, Popups, Statusleiste).
## Status

Das Projekt befindet sich in der **Entwicklung zur Alpine Risk Intelligence Plattform**:

- ✅ **Phase 1 (Grundlagen):** Schutzgebiete, Wildlife, Sperrungen, Wetter am Punkt, GPX-Route mit Statistik, Höhenprofil, Routenverwaltung und Kontext entlang der Route sowie der DEM-Zugriff umgesetzt; OSM Overpass, Exposition (Anzeige) und Website Toolbox offen
- 🟡 **Phase 2 (Wetterintegration):** Lawinenlage für Euregio und Schweiz umgesetzt (Test ab Saisonstart), GeoSphere geplant
- 🔬 **Phase 3+ (Gefahrenmodellierung, Mobile App, Internationale Expansion):** In Planung

Die Roadmap (mit der Plattform-Landkarte als Gesamtstand), Datenquellen und Entwicklungs-Workflows sind vollständig dokumentiert. Neue Arbeitspakete können direkt aus [docs/ROADMAP.md](docs/ROADMAP.md) und [docs/DATENQUELLEN.md](docs/DATENQUELLEN.md) abgeleitet werden.

Der Repository-Name ist weiterhin "Bergbedingungen", der öffentliche Produktname ist **Mountain Radar**.

## Lizenz und Hinweise

Die Anwendung und die enthaltenen Projektdateien werden gemäß den jeweiligen Datenquellen und Repository-Regeln gepflegt. Für externe Datenquellen gelten die jeweiligen Lizenz- und Nutzungsbedingungen, insbesondere bei Digitize the Planet, Open-Meteo, dem Euregio-Lawinenreport und dem SLF-Lawinenbulletin (beide CC BY 4.0, Namensnennung erforderlich).