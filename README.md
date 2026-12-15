# Mountain Radar

ALPINE RISK INTELLIGENCE

Know before you go.

Mountain Radar ist der öffentliche Produktname des Projekts. Der interne Repository-Name lautet weiterhin "Bergbedingungen". Die Anwendung läuft auf GitHub Pages: [purple-lettuce.github.io/Bergbedingungen](https://purple-lettuce.github.io/Bergbedingungen/).

## Projektvision

Mountain Radar soll Bergsportlern eine klare, verständliche Lagebild-Übersicht für den Alpenraum liefern: Wetter, Schutzgebiete, Sperrungen, Risiken und relevante Hinweise an einem Ort.

Die Vision ist ein digitaler Tourenassistent, der vor einer Tour sofort beantwortet:

> "Wenn ich diese Tour morgen gehe, worauf muss ich achten?"

Ziel ist es, Entscheidungshilfe zu bieten, ohne dass Nutzer mehrere Websites, Karten oder Informationsquellen manuell zusammenführen müssen. Mountain Radar informiert, entscheidet aber nicht: Es gibt keine Gesamtnote und keine Freigabe von Touren.

## Funktionen

Stand: 06.12.2026.

**Startseite** (`index.html`): Produkterklärung, Zielgruppen, aktuelle Informationsquellen, Vision „Alpine Risk Intelligence“ (als noch nicht verfügbar gekennzeichnet), Datenquellen, Produktvision, Link „Zur Karte“; Titel, Beschreibung und Vorschaubild für Suchmaschinen und das Teilen (Open Graph, Twitter/X).

**Karte** (`app.html`):

- Basiskarten: Straßenkarte (OpenStreetMap), Topokarte (OpenTopoMap), Outdoorkarte (Freemap), Karte Österreich und Luftbild Österreich (basemap.at); Maßstab oben links
- Layer: Sperrungen & Hinweise, Schutzgebiete (Filter nach Kategorie, Regeln und Wildlife mit Liniensymbolen im Popup), Lawinenlage (Euregio, Schweiz, Kärnten), Schummerung Österreich und Schummerung Oberfläche (basemap.at), Hangneigung Schweiz (swissALTI3D 2 m, ab Zoomstufe 15, Modell, keine Lawinenaussage), Sonne und Schatten Schweiz (berechnete Schattenfläche für Datum und Uhrzeit, Raster 20 m, Eigenschatten ohne Fernschatten und Bewölkung)
- Bedienfeld „Karten & Layer“ mit Basiskarte, Layern, Filtern und Legenden; Legendenkarte zeigt nur die eingeblendeten Ebenen
- Durchgehender Header (UX14): Startseite und Anwendung zeigen denselben Header mit Navigation (Karte, Tour planen, Wetter, Mehr; UX15); „Tour planen“ startet den Tourenplaner (auf der Startseite Link nach `app.html#planen`), „Mehr“ (Aufklappmenü ohne Skript) enthält Alpine Risk Intelligence, Datenquellen, Über Mountain Radar; „Wetter“ klappt ein Panel mit Ortssuche (Open-Meteo-Ortssuche), „Für Kartenmitte“, „Mein Standort“ und der Wetterkarte auf (auf der Startseite führt der Link nach `app.html#wetter`); die Einträge unter „Mehr“ führen zu den Abschnitten der Startseite
- Wetter: Open-Meteo, in Österreich mit dem GeoSphere-Modell C-LAEF (1 km) und Niederschlags-Nowcast (3 h) von GeoSphere Austria
- Punktinfo per Klick: Koordinaten, Höhe, Wetter, auf Knopfdruck Entfernung zum Standort (Luftlinie, der Standort wird nicht gespeichert) und Messung zwischen zwei Punkten
- Globale Suche (einklappbare Karte „Suche“ oben in der Seitenleiste, nicht auf der Startseite): Schutzgebiete, Sperrungen und Hinweise aus den geladenen Daten (keine Ortssuche; die Ortssuche gibt es nur im Wetter-Panel)
- Datenstatus-Leiste: je Quelle Ladezustand und, wo vorhanden, Datenstand; in jeder Breite einzeilig, weitere Einträge per seitlichem Scrollen
- Layout: ab 1200 px füllt die Karte die Fläche, Seitenleiste und Dock schweben und lassen sich einklappen; bis 820 px Bottom Sheet und Bedienfeld als Sheet über der Karte

**Eigene Route** (alles im Browser; Dateien und Routen werden nicht übertragen):

- GPX-Datei laden oder im **Tourenplaner** planen: Punkte per Klick oder Tippen setzen, ziehen, einfügen, entfernen; je Abschnitt Routing auf Wegen (BRouter, Profil hiking-mountain; Ersatz OSRM-Fußgängerrouting der FOSSGIS) oder Luftlinie (Höhen aus dem Höhenmodell); Rückgängig und Wiederholen, Umkehren; nach dem Abschluss speichern, als GPX herunterladen (Planung als Erweiterung `mr:plan`) und „Weiter planen“. An den Routingdienst gehen nur die gesetzten Punkte.
- Statistik (Länge, Anstieg, Abstieg, höchster und tiefster Punkt, Dauer bei Zeitstempeln) und Höhenprofil mit Bändern für Steigung und Sonne, mit der Karte verbunden (Maus, Touch, Pfeiltasten)
- „Entlang der Route“: berührte Schutzgebiete und Sperrungen/Hinweise mit Kilometerbereich, neutral formuliert
- Steigung entlang der Route (Klassen unter 30°, 30° bis 35°, 35° bis 40°, über 40°; Hangneigung aus dem Höhenmodell, ohne Lawinenaussage)
- Hangbesonnung entlang der Route (nur Eigenschatten: berechnet ohne Berge, Wald und Bewölkung, Datum und Uhrzeit wählbar, Zeitzone sichtbar)
- „Wann gehst du?“: Datum, Startzeit und Tempo (Annahme, keine Prognose) ergeben je Kilometer eine Uhrzeit; Sonne und Schatten sowie das Wetter entlang der Route rechnen damit statt mit einer festen Uhrzeit
- Lawinenlage entlang der Route (Region und Gefahrenstufe in der Höhe der Route je Abschnitt, mit Regionalhinweis) und Wetter entlang der Route auf Knopfdruck (bis zu 6 Stützpunkte, auf etwa 1 km gerundet an Open-Meteo)
- Befund-Zusammenfassung „Was erwartet mich?“ ab 1200 px: Treffer aus Schutzgebieten, Sperrungen, Lawinenlage und Wetter mit Abschnitt, Quelle und Stand; nicht geladene Quellen werden genannt; ohne Bewertung und Empfehlung
- „Meine Routen“: Routen im Browser speichern (IndexedDB), öffnen, umbenennen, als GPX exportieren, löschen

Die Exposition des Geländes wird bereits berechnet (Grundlage für Sonne und Schatten), aber noch nicht angezeigt.

Was als Nächstes kommt, steht in der Arbeitsliste der [docs/ROADMAP.md](docs/ROADMAP.md).

## Screenshots

Tourenplaner während der Planung (Desktop):

![Tourenplaner: Planung am Desktop](docs/screenshots/tourenplaner_desktop_planung.png)

Fertig geplante Route mit Höhenprofil und Befund-Zusammenfassung (Desktop):

![Tourenplaner: fertige Route am Desktop](docs/screenshots/tourenplaner_desktop_fertig.png)

Tourenplaner auf dem Smartphone:

<img src="docs/screenshots/tourenplaner_mobil_planung.png" alt="Tourenplaner: Planung auf dem Smartphone" width="320">

Lawinenlage (archivierte Berichte vom 15.03.2026): Übersicht, Popup Schweiz, Popup Euregio:

![Lawinenlage: Übersicht](docs/screenshots/lawinenlage_uebersicht.jpg)

![Lawinenlage: Popup Schweiz](docs/screenshots/lawinenlage_schweiz_popup.jpg)

![Lawinenlage: Popup Euregio](docs/screenshots/lawinenlage_euregio_popup.jpg)

Die Tourenplaner-Bilder erzeugt `scripts/messung_tourenplaner.py`.

## Dokumentationsübersicht

| Dokument | Zweck |
| --- | --- |
| [README.md](README.md) | Einstieg: Funktionen, Aufbau, Datenpipelines, Entwicklung. |
| [CLAUDE.md](CLAUDE.md) | Arbeitsanweisungen für Claude Code in diesem Repository. |
| [.github/copilot-instructions.md](.github/copilot-instructions.md) | Verbindliche Projektregeln für Agenten und Mitwirkende (Sprache, Qualität, Dokumentation). |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Plattform-Landkarte (Stand je Bereich), einzige Arbeitsliste und Entscheidungen E1–E27. |
| [docs/TOURVERLAUF.md](docs/TOURVERLAUF.md) | Zielbild „Tourverlauf“ (Zeit entlang der Route, Beschattung, Spuren): Userstory, Marktvergleich, Ist-Analyse, Architektur, Darstellung. Konzept ohne Aufgaben. |
| [docs/WORKFLOW.md](docs/WORKFLOW.md) | Ablauf je Arbeitspaket von der Umsetzung bis zur Übernahme. |
| [docs/DATENQUELLEN.md](docs/DATENQUELLEN.md) | Katalog der Datenquellen mit Zugang, Lizenz und Nutzung im Projekt. |
| [docs/METHODEN.md](docs/METHODEN.md) | Analyseverfahren, Konstanten und Hinweistexte: Hangneigung, Exposition, Sonne und Schatten, Lawinenlage und Wetter entlang der Route, Tourenplaner, Datenmodell der Route. |
| [docs/STYLEGUIDE.md](docs/STYLEGUIDE.md) | Visuelle und sprachliche Richtlinien. |
| [docs/AVALANCHE_ARCHITECTURE.md](docs/AVALANCHE_ARCHITECTURE.md) | Lawinen-Framework: Datenfluss, Provider, Standardmodell, GeoJSON-Schema, Anleitung für neue Länder. |
| [docs/LAWINENLAGE_ANALYSE.md](docs/LAWINENLAGE_ANALYSE.md) | Befunde zu den Lawinendaten (Quellen, Endpunkte, Höhenangaben) und Bewertung weiterer Länder. |
| [docs/WILDLIFE_ANALYSE.md](docs/WILDLIFE_ANALYSE.md) | Wie die Namen der Schutzgüter aus der Digitize API aufgelöst werden und wie das geprüft wurde. |
| [docs/ALPINE_RISK_ENGINE.md](docs/ALPINE_RISK_ENGINE.md) | Konzept und Prinzipien der Alpine Risk Engine. |
| [docs/IDEENSAMMLUNG.md](docs/IDEENSAMMLUNG.md) | Ideen ohne Auftrag. |
| [docs/design/komponenten.html](docs/design/komponenten.html) | Referenzseite der gemeinsamen UI-Komponenten (`.mr-*`), nur zur Ansicht. |

## Produktüberblick

Mountain Radar ist eine statische Webanwendung (HTML, CSS, JavaScript als ES-Module, Leaflet). Daten, die der Browser nicht selbst abfragen darf, holen GitHub Actions und legen sie als Dateien unter `data/` ab.

### Kernbereiche

- **Karte:** OpenStreetMap, OpenTopoMap, Freemap und basemap.at (Karte, Luftbild, Schummerung Gelände und Oberfläche), dargestellt mit Leaflet (`vendor/leaflet`)
- **Sperrungen und Hinweise:** [Digitize the Planet e.V.](https://platform.digitizetheplanet.org/en/api/docs/) (CC0)
- **Schutzgebiete:** Digitize the Planet, mit Regeltexten und aufgelösten Schutzgütern (Wildlife)
- **Wetter und Ortssuche:** [Open-Meteo](https://open-meteo.com/) ohne Schlüssel (Ortssuche: Open-Meteo Geocoding, GeoNames), in Österreich mit dem GeoSphere-Modell C-LAEF; Nowcast direkt vom GeoSphere Data Hub (CC BY 4.0)
- **Lawinenlage:** Euregio-Lawinenreport ([avalanche.report](https://lawinen.report/more/open-data), CC BY 4.0), Lawinenbulletin des [WSL-Instituts für Schnee- und Lawinenforschung SLF](https://www.slf.ch) (CC BY 4.0) und Lawinenwarndienst Kärnten (über avalanche.report, CC BY 4.0); Polygone aus [EAWS Regions](https://gitlab.com/eaws/eaws-regions) (CC0). Die Lawinenwarndienste Niederösterreich, Oberösterreich, Salzburg, Steiermark und Vorarlberg kommen über avalanche.report (CC BY 4.0); Burgenland und Wien haben keinen Lawinenwarndienst.
- **Höhenmodell:** Copernicus GLO-30 über OpenTopography, Terrain Tiles als Ersatz; für die Schweizer Layer swisstopo swissALTI3D (2 m)
- **Routing (Tourenplaner):** [BRouter](https://brouter.de/) (Profil hiking-mountain) und als Ersatz das OSRM-Fußgängerrouting der [FOSSGIS e.V.](https://www.fossgis.de/) (routing.openstreetmap.de), jeweils mit OpenStreetMap-Daten (ODbL); nur die gesetzten Wegpunkte gehen an den Dienst

Details zu allen Quellen: [docs/DATENQUELLEN.md](docs/DATENQUELLEN.md).

## So kommen die Daten auf die Seite

Der Browser darf die Digitize API nicht direkt abfragen, das SLF verlangt dasselbe für seine Schnittstellen. Deshalb holen GitHub Actions die Daten und speichern sie im Repository; die Seite liest nur diese Dateien.

| Workflow | Zeitplan | Ergebnis |
| --- | --- | --- |
| Sperrungen aktualisieren (`.github/workflows/update-data.yml`) | alle drei Stunden | `data/closures.json` |
| Schutzgebiete aktualisieren (`.github/workflows/update-protected-areas.yml`) | von Hand | `data/protected_areas_alps.geojson`, `data/wildlife_entities.json`, `data/wildlife_probe.json` |
| Lawinenlage aktualisieren (`.github/workflows/update-avalanche.yml`) | 07:20 und 16:20 UTC | `data/avalanche/` |

Sofort aktualisieren: Reiter **Actions** → Workflow wählen → **Run workflow**.

## Projektstruktur

| Datei / Ordner | Inhalt |
| --- | --- |
| `index.html` | Startseite (Landing Page) |
| `app.html` | Kartenanwendung |
| `style.css` | Styling von Startseite und Anwendung (Design-Tokens, Komponenten `.mr-*`) |
| `js/` | Programmcode der Kartenanwendung (siehe unten) |
| `data/closures.json` | Sperrungen und Hinweise |
| `data/protected_areas.json`, `data/protected_area_categories.json` | Liste der Schutzgebiete und ihre Kategorien (Zwischenstand der Pipeline) |
| `data/protected_areas_alps.geojson` | kompaktes GeoJSON der Schutzgebiete für die Karte |
| `data/wildlife_entities.json` | aufgelöste Schutzgüter: Kennung → Name, Kennung → Art (`FAUNA`, `FLORA`, `HABITAT`), Verknüpfung → Kennung; nur aus der Digitize API |
| `data/wildlife_probe.json` | Diagnosebericht der Wildlife-Auflösung |
| `data/avalanche/` | Lawinenlage: `index.json`, je Quelle `<id>.json` (Bulletins) und `<id>_regions.geojson` (Polygone); derzeit `euregio`, `slf`, `kaernten` |
| `scripts/` | Datenpipelines, Tests, Mess- und Hilfsskripte (siehe unten) |
| `scripts/fixtures/dem/` | kleine GeoTIFF-Testdateien für die Tests des Höhenmodells |
| `vendor/leaflet/` | Leaflet |
| `vendor/inter/` | Schrift Inter (SIL OFL 1.1), Lizenz in `vendor/inter/OFL.txt` |
| `vendor/albina/` | offizielle ALBINA-Symbole (Gefahrenstufen, Lawinenprobleme), Herkunft in `vendor/albina/README.md` |
| `docs/` | Dokumentation (siehe Dokumentationsübersicht) |
| `docs/design/` | Logo, Emblem, App-Symbol, Startbild, Vorschaubild für das Teilen (Quelle: `social-preview.html`), Desktop-Mockup und `komponenten.html` |
| `docs/screenshots/` | Screenshots für dieses README |
| `.github/workflows/` | GitHub Actions (siehe oben) |

### Skripte (`scripts/`)

| Datei | Zweck |
| --- | --- |
| `fetch_closures.py` | Sperrungen und Hinweise abrufen |
| `fetch_protected_areas.py`, `fetch_protected_area_details_v2.py`, `fetch_wildlife.py`, `wildlife_lookup.py`, `build_geojson.py` | Schutzgebiets-Pipeline (siehe Abschnitt Schutzgebiete) |
| `avalanche_providers.py`, `avalanche_sources.py`, `avalanche_model.py`, `avalanche_schema.py`, `fetch_avalanche.py` | Lawinen-Framework: Provider je Quelle, Registry, Standardmodell, GeoJSON-Schema, Pipeline |
| `geo_simplify.py` | Vereinfachung der Geometrien für die Anzeige (Douglas-Peucker, Rundung auf 5 Nachkommastellen); von `build_geojson.py` und `fetch_closures.py` genutzt |
| `test_*.py` | Python-Tests der Pipelines |
| `test_*.html`, `run_js_tests.py` | JavaScript-Tests im Headless-Browser; `run_js_tests.py` führt alle Testseiten aus seiner Liste `PAGES` aus (Pflichtlauf, Netz gesperrt); mit `--live` die Seiten aus `LIVE_PAGES` |
| `test_live_route_weather.html` | Live-Test: echter Abruf bei Open-Meteo (nur mit `--live`, Abweichungen sind Befunde, ohne Netz übersprungen) |
| `cdp_client.py` | minimaler Chrome-DevTools-Client (nur Standardbibliothek) für Tests mit echter Zeit und für die Messskripte |
| `make_dem_fixtures.py` | erzeugt die GeoTIFF-Testdateien in `scripts/fixtures/dem/` neu |
| `messung_tourenplaner.py` | Echtlauf des Tourenplaners mit echtem Routing, Höhenmodell und echten Maus- und Touch-Ereignissen; erzeugt die Tourenplaner-Screenshots |
| `spike_sonne_schatten_laufzeit.html`, `messung_sonne_schatten.py` | Messung der Rechenzeit des Layers Sonne und Schatten bei gedrosselter CPU |
| `spike_hangneigung_at.html`, `spike_hangneigung_ref.html` | Messseiten der Hangneigung: österreichische Höhendaten (BEV) und Prüfung gegen Referenzwerte (swissALTI3D) |
| `build_icons.py` | erzeugt `js/icon_set.js` aus den SVG-Dateien von Lucide und Tabler Icons |

Mess- und Spike-Seiten sind nicht Teil der Anwendung.

## Aufbau des Programmcodes (`js/`)

`app.html` lädt `js/app.js` als ES-Modul. Leaflet wird davor klassisch geladen und steht als globales `L` zur Verfügung. Module mit `_logic` im Namen (und einige weitere, als „rein“ bezeichnet) arbeiten ohne DOM, Karte und eigenes Netz und sind einzeln getestet; die Testseiten heißen `scripts/test_<modul>.html`.

**Grundgerüst**

| Datei | Zuständig für |
| --- | --- |
| `app.js` | Einstieg: baut zuerst nur die Karte (`map.js`) und lädt danach `start.js` (PF-3) |
| `start.js` | Start der Anwendung: Module verbinden, Ereignisse registrieren, Laden starten; Schutzgebiete und Sperrungen erst nach dem ersten Kartenbild |
| `start_logic.js` | rein: `whenFirstPaint` (wartet auf das Ereignis `load` einer Ebene, mit Zeitgeber) |
| `map.js` | Leaflet-Karte, Kachelebenen (OpenStreetMap, OpenTopoMap, Freemap, basemap.at Karte, Luftbild und Schummerungen), Ebenengruppen, gemeinsame Hilfen (`el`, `esc`, `setStatus`) |
| `html.js` | HTML-Maskierung `esc` ohne Abhängigkeiten |
| `layers.js` | Register des Bedienfelds „Karten & Layer“: Basiskarten, Layer, Filter, Legenden (neuer Layer: `panel.addOverlay(name, layer, 'Inhalt · Quelle')`) |
| `layer_panel.js` | Bedienfeld „Karten & Layer“ und Legendenkarte, ohne Fachlogik |
| `layout.js` | Layout mit schwebenden Karten (ab 1200 px) und mobiles Layout (bis 820 px), Autopan der Popups, Kartengröße |
| `sheet.js`, `sheet_logic.js` | Bottom Sheet (mobil): Zustände peek, half, full; Berechnung der Höhen |
| `side_toggle.js` | Seitenleiste und Dock ab 1200 px einklappen, Zustand in `localStorage` |
| `collapse.js` | einklappbarer Kartenbereich (z. B. Routendetails) |
| `status_bar.js`, `status_bar_logic.js` | Datenstatus (seit UX12 unsichtbar, für Screenreader): Module melden mit `setSourceStatus()`; Zustand und Text nur aus echten Werten |
| `nav_menu.js` | Hauptnavigation (UX15): „Mehr“ schließt bei Klick außerhalb und mit Esc, „Tour planen“ und `app.html#planen` rufen `openPlanner` (`route.js`) |
| `weather_menu.js`, `geocode_logic.js` | Header-Menü „Wetter“ (UX12, UX14): Panel mit Ortssuche, Kartenmitte, Standort; Adresse und Auswertung der Open-Meteo-Ortssuche (rein, getestet) |
| `search.js`, `search_logic.js` | globale Suche: Suchfeld und Trefferliste; Index und Suche |
| `icon_set.js` | Liniensymbole (Lucide, Tabler) als Pfaddaten, erzeugt von `scripts/build_icons.py` |

**Sperrungen, Schutzgebiete, Wetter, Punktinfo**

| Datei | Zuständig für |
| --- | --- |
| `closures.js`, `closures_filter.js`, `closures_legend.js` | Sperrungen und Hinweise: Laden, Karte, Liste, Popups; Filter (Sperrungen, Hinweise, Geplant); Legende |
| `protected_areas.js`, `protected_areas_filter.js`, `protected_areas_legend.js`, `protected_areas_popup.js` | Schutzgebiete: Ebene mit Farben nach Kategorie; Filter nach Kategorie; Legende; Popup mit Kategorie, Beschreibung, Wildlife und Regeln |
| `popup_icons.js` | Zuordnung der Symbole in den Schutzgebiets-Popups (Wildlife nach Art und Tiername, Regeln nach Thema und Art), unbekannt: neutrales Symbol |
| `weather.js`, `weather_api.js` | Wetterwidget und Standortmarker; Abruf und Auswertung von Open-Meteo (gemeinsam mit „Wetter entlang der Route“), beim GeoSphere-Modell mit Zusatzabfrage der Nullgradgrenze und Schneefallgrenze |
| `nowcast_api.js` | Niederschlags-Nowcast (3 h) vom GeoSphere Data Hub, nur Österreich |
| `point_info.js`, `point_info_logic.js` | Punktinfo: Koordinaten, Höhe, Wetter, Entfernung zum Standort, Messung zwischen zwei Punkten; Formate und Texte |

**Lawinenlage**

| Datei | Zuständig für |
| --- | --- |
| `avalanche.js` | Layer Lawinenlage aller Quellen: Polygone nach Gefahrenstufe, Regionssymbol, Höhenwahl; lädt beim ersten Einblenden |
| `avalanche_popup.js` | Lagebericht-Popup, für alle Quellen gleich |
| `avalanche_symbols.js` | Symbolmodell: Gefahrenstufen, Expositionen, Lawinenprobleme, Höhenangaben, Piktogramme, Bezeichnungen |
| `avalanche_model.js` | Regionsdatensatz im Browser (Standardmodell aus Polygon und Bulletin) |
| `avalanche_logic.js` | Gefahrenstufe je Höhe, Gültigkeit, Gruppierung, Link zum Lagebericht |
| `avalanche_legend.js` | Legende mit Berichtsstatus je Quelle, Stufenfarben, Höhenwahl, Namensnennung |

**Höhenmodell und Gelände-Layer**

| Datei | Zuständig für |
| --- | --- |
| `dem.js`, `dem_logic.js`, `dem_tiff.js` | Höhenmodell: `elevationAt` und `elevationsAlong` mit Copernicus GLO-30 (eigener GeoTIFF-Leser mit Bereichsabrufen) und Terrain Tiles als Ersatz; NoData ist „unbekannt“. Genutzt von Punktinfo, Luftlinie im Tourenplaner, Steigung und Sonne entlang der Route |
| `dem_view.js` | Statuseintrag und Lizenzhinweis des Höhenmodells |
| `slope_logic.js` | Hangneigung nach Horn aus Höhenrastern, Neigungsklassen |
| `slope_reference_logic.js` | Referenzprüfung gegen swissALTI3D: LZW-Leser, Umrechnung WGS84 ↔ LV95, Kennzahlen; auch vom Layer Hangneigung genutzt |
| `slope_layer.js`, `slope_layer_logic.js`, `slope_layer_data.js`, `slope_legend.js` | Layer Hangneigung Schweiz: Kachelebene; Rechnung und Texte; Abruf der swissALTI3D-Kacheln mit Zwischenspeicher; Legende |
| `sun_logic.js` | Sonnenstand (Azimut, Höhe, Auf- und Untergang), eigener Code nach Meeus |
| `slope_sun_logic.js` | Hangbesonnung: Eigenschatten eines Hangs aus Neigung, Hangrichtung und Sonnenstand |
| `sun_layer.js`, `sun_layer_logic.js`, `sun_legend.js` | Layer Sonne und Schatten Schweiz: Kachelebene mit Datum und Uhrzeit; Rechnung und Texte; Legende |

**Eigene Route und Tourenplaner**

| Datei | Zuständig für |
| --- | --- |
| `route.js`, `route_logic.js` | eigene Route: Datei wählen, Ebene „Meine Route“, entfernen, Route planen, Weiter planen, GPX herunterladen; Texte und Prüfungen |
| `gpx.js` | GPX-Parser: Tracks, Routen, Wegpunkte, Warnungen, Größenlimit |
| `gpx_write.js` | GPX schreiben: Track mit Höhen, Planung als Erweiterung `mr:plan`; `readPlan` liest sie zurück |
| `route_model.js`, `geo.js` | Routenmodell mit Streckenposition und Lücken; Geometrie (Distanz, Punkt bei Kilometer, Abtastung, Abstand Punkt–Linie, Vereinfachung) |
| `route_stats.js` | Routenstatistik: Länge, Anstieg/Abstieg, höchster/tiefster Punkt, Dauer |
| `elevation_profile.js`, `profile_logic.js` | Höhenprofil (SVG, Maus, Touch, Tastatur, Marker auf der Karte) mit Bändern für Steigung und Sonne; Datenreihe, Skalierung, Achsen |
| `route_bar.js` | Routenmenü: ab 1200 px Vollbreiten-Panel am unteren Kartenrand (auch während der Planung), darunter in der Seitenleiste |
| `route_store.js`, `route_store_logic.js`, `route_saved.js` | „Meine Routen“: IndexedDB, Namen, Grenzen, Sortierung, Liste |
| `route_overlay.js` | Schnitt Route × Geometrien: Abschnitte von km bis km für Polygone, Linien und Punkte |
| `route_context.js`, `route_context_logic.js`, `route_sources.js` | „Entlang der Route“: Liste, Popup-Sprung, Hervorhebung; neutrale Texte; Anmeldestelle der geladenen Daten |
| `route_avalanche.js`, `route_avalanche_logic.js`, `route_avalanche_view.js` | Lawinenlage entlang der Route: Region und Stufe je Abschnitt in der Höhe der Route; Texte und Zusammenfassung; Anzeige |
| `route_weather.js`, `route_weather_logic.js`, `route_weather_hourly_logic.js`, `route_weather_view.js` | Wetter entlang der Route: Stützpunkte, gerundeter Abruf und Zwischenspeicher; Texte; stündliches Wetter zur Tourzeit (Stützpunkte, Datenfenster, Wert zur Uhrzeit und am Kilometer); Anzeige auf Knopfdruck |
| `route_slope_logic.js`, `route_slope_view_logic.js`, `route_slope_view.js` | Steigung entlang der Route: Hangneigung je Probe aus dem Höhenmodell; Klassen, Abschnitte, Band; Anzeige auf Knopfdruck |
| `route_aspect_logic.js` | Exposition entlang der Route (Falllinie aus dem Höhenmodell); Grundlage für Sonne und Schatten, ohne eigene Anzeige |
| `route_grid_logic.js`, `route_grid.js` | Gemeinsames Streckenraster (TV-3): ein Höhenabruf je Route für Steigung, Sonne und das Profil ohne Dateihöhen; Kennung der Route, Spalten, Zwischenspeicher |
| `route_sun_logic.js`, `route_sun_view_logic.js`, `route_sun_view.js` | Hangbesonnung (nur Eigenschatten) entlang der Route: Besonnung je Abschnitt; Zustände, Liste, Band; Anzeige mit Datum und Uhrzeit oder, mit Startzeit, mit der Uhrzeit je Kilometer |
| `tour_time_logic.js` | Tourzeit: Uhrzeit je Streckenkilometer aus Datum, Startzeit, Tempo und Pausen (Annahme, keine Prognose), Gehzeit nach der Schweizer Wanderzeit; Umkehrung Kilometer zur Uhrzeit |
| `tour_state.js`, `tour_input_view_logic.js`, `tour_input_view.js` | „Wann gehst du?“: Datum, Startzeit und Tempo nur für die Sitzung (Ereignis `change`), Block im Routenmenü mit aufklappbarem Tempo und abgeleiteten Zeiten; Sonne und Wetter rechnen damit je Kilometer |
| `finding_logic.js` | Befundmodell (RI16): `Finding` mit Kilometerbereich, Uhrzeit aus der Tourzeit, Quelle, Stand und Grenzen; Adapter für Entlang der Route, Lawinenlage, Wetter, Steigung und Sonne; Prüfung und Wortlistentest |
| `route_summary.js`, `route_summary_logic.js` | Befund-Zusammenfassung „Was erwartet mich?“: bildet ihre Einträge aus den Befunden (`finding_logic.js`), ohne Bewertung |
| `planner.js`, `planner_logic.js` | Tourenplaner: Wegpunkte, Abschnitte, Planerblock und mobile Planerleiste; Plan mit Modus je Abschnitt, Bearbeiten, Rückgängig/Wiederholen, Luftlinie, Zusammenbau der Route |
| `routing_api.js` | Routingdienste BRouter und OSRM (FOSSGIS): Adressen, Antworten, Fehlerarten, Drosselung, Namensnennung |

Verfahren, Konstanten und Hinweistexte der Analysen stehen in [docs/METHODEN.md](docs/METHODEN.md).

## Schutzgebiete: Datenpipeline, Wildlife und Regeln

Die Popups der Schutzgebiete zeigen Kategorie, Beschreibung, **Wildlife** und **Regeln**, jeweils mit Symbolen. Im Bedienfeld „Karten & Layer“ lassen sich die Schutzgebiete unter **Filter Schutzgebiete** nach Kategorie ein- und ausblenden.

**Filter:** Ein Schalter je Kategorie, die in den Daten vorkommt (mit Farbfeld und Anzahl), dazu „Alle“ und „Keine“ und eine Statuszeile („10 von 11 sichtbar“). Der Filter blendet nur die vorhandenen Flächen ein und aus, ohne neu zu laden, und bleibt beim Zoomen, Verschieben und Aus- und Einschalten der Ebene erhalten.

**Symbole im Popup:** Liniensymbole (Lucide, Tabler; `js/icon_set.js`). Regeln bekommen ein Themensymbol (Hunde, Drohnen, Zelten, Radfahren, ...) und einen farbigen Rand nach Art der Regel (Verbot, eingeschränkt, erlaubt), ein Zeitraum steht in einer eigenen Zeile. Tiere (Art `FAUNA`) stehen unter „Wildlife“ mit einem Symbol nach dem Tiernamen, Pflanzen und Lebensräume (`FLORA`, `HABITAT`) getrennt darunter mit festem Symbol. Die Art stammt aus der Digitize API, die Symbole sind reine Darstellung, der Text bleibt unverändert. Nicht erkannte Tiernamen bekommen ein neutrales Pfotensymbol, nichts wird geraten.

```
fetch_protected_areas.py            Liste aller Schutzgebiete -> data/protected_areas.json
fetch_protected_area_details_v2.py  Details je Gebiet (fields=all, mit "wildlife" und "rules")
                                    -> data/protected_areas_alps.json (nicht im Repo, groß)
fetch_wildlife.py                   Namen, Arten und Verknüpfungen der Schutzgüter aus der API
                                    -> data/wildlife_entities.json, data/wildlife_probe.json
build_geojson.py                    alles zusammenführen -> data/protected_areas_alps.geojson
```

**Woher kommen die Tiernamen?** Ein Wildlife-Eintrag in den Gebietsdetails trägt nur die `id` einer Verknüpfung (`GET /wildlife`: `id`, `protected_area_uuid`, `protected_entity_id`), nicht die der Art. `fetch_wildlife.py` speichert diese Verknüpfungen und holt Namen und Art der Schutzgüter aus `GET /protected-entities`. `build_geojson.py` löst auf: Wildlife-Eintrag → Verknüpfung → `protected_entity_id` → Name und Art. Es gibt keine eigenen Zuordnungstabellen; was die API nicht liefert, wird nicht angezeigt. Analyse und Prüfung: [docs/WILDLIFE_ANALYSE.md](docs/WILDLIFE_ANALYSE.md).

**Regeln** werden mit dem ausgeschriebenen Text der API übernommen (`text_de`, sonst `text`, sonst `text_en`), wichtige Regeln (`is_important`) zuerst, ohne Doppelte, höchstens 8 je Gebiet, saisonale Regeln mit Zeitraum (z. B. „01.12.–30.04.“). Regeln ohne Text werden ausgelassen, weil sich aus Aktivität und Bedingungen allein nicht sicher ableiten lässt, ob etwas erlaubt oder verboten ist.

**Kompakte Datei:** Namen, Arten und Regeltexte stehen einmal in Tabellen am Ende der GeoJSON-Datei (`wildlife_names`, parallel `wildlife_types`, und `rule_texts`), die Gebiete verweisen per Index darauf (`properties.w`, `properties.r`). Interne IDs gelangen nicht in die Datei.

**Vereinfachte Geometrie:** `build_geojson.py` und `fetch_closures.py` lassen Stützpunkte weg, die weniger als 3 m von der vereinfachten Linie entfernt sind, und runden auf 5 Nachkommastellen (etwa 1 m). Eigenschaften, Namen und Texte bleiben unverändert (Verfahren und Messung: [docs/METHODEN.md](docs/METHODEN.md), Abschnitt „Datenmenge der Anzeigedaten“).

**Daten erzeugen:** Reiter **Actions** → **Schutzgebiete aktualisieren** → **Run workflow** (dauert länger, weil jedes Gebiet einzeln abgefragt wird; das Ergebnis wird als Commit gespeichert). Lokal: die Skripte in der oben stehenden Reihenfolge ausführen. `fetch_wildlife.py` liest das OpenAPI-Schema der API als YAML (Python-Paket `pyyaml`); ohne lesbares Schema fragt es den bekannten Endpunkt `/protected-entities` ab und lässt eine vorhandene Namensdatei unverändert, wenn ein Lauf keine Namen liefert. Tests: `python scripts/test_build_geojson.py`, `python scripts/test_fetch_wildlife.py`.

## Lawinenlage

Die Ebene **Lawinenlage** (Bedienfeld „Karten & Layer“, von November bis Mai beim Start eingeblendet, sonst aus; Legende im selben Bedienfeld) zeigt die Warnregionen der Euregio Tirol, Südtirol, Trentino (90), der Schweiz (149) und Kärntens (28) in den offiziellen Farben der Gefahrenskala (Stufe 5 als rot-schwarzes Schachbrett). Jede Region hat ab Zoomstufe 9 ein anklickbares Symbol mit Stufe (Schweiz mit Teilstufe, z. B. 3+). Ein Klick öffnet den Lagebericht: Veröffentlichung und Gültigkeit, Zusammenfassung, Gefahrenstufen nach Höhe, Lawinenprobleme mit Höhenbereich und Expositionen, Bulletintext, Tendenz, mit den offiziellen ALBINA-Symbolen.

```
static.avalanche.report (Euregio, Kärnten)   aws.slf.ch (Schweiz)   eaws-regions (Polygone)
  -> scripts/fetch_avalanche.py  (GitHub Action "Lawinenlage aktualisieren", 07:20 und 16:20 UTC)
  -> data/avalanche/index.json, <quelle>.json, <quelle>_regions.geojson  (ein gemeinsames Datenmodell)
  -> js/avalanche.js
```

**Ein System für mehrere Länder:** Jede Quelle ist ein Provider (eine Klasse in `scripts/avalanche_providers.py`) und wird auf dasselbe Standardmodell und GeoJSON-Schema abgebildet. Das Frontend kennt keine Quelle: ein Regionsdatensatz, ein Popup, ein Symbolmodell. Ein neues Land ist eine Provider-Klasse und eine Zeile in `scripts/avalanche_sources.py`. Registriert sind `euregio`, `slf`, `oesterreich` und `kaernten`. Die Quelle `oesterreich` holt Niederösterreich, Oberösterreich, Salzburg, Steiermark und Vorarlberg je Bundesland und Tag von avalanche.report (`eaws_bulletins`). Architektur und Anleitung für neue Länder: [docs/AVALANCHE_ARCHITECTURE.md](docs/AVALANCHE_ARCHITECTURE.md); Befunde zu den Daten: [docs/LAWINENLAGE_ANALYSE.md](docs/LAWINENLAGE_ANALYSE.md).

**Höhenabhängige Gefahrenstufen:** Eine echte Teilung der Polygone ist mit den offenen Daten nicht möglich. Die Karte färbt wie die offiziellen Karten nach der **höchsten** Stufe. Das Popup zeigt die Höhenaufteilung: bei Euregio aus den Gefahrenstufen, bei der Schweiz aus den Lawinenproblemen, weil der SLF seine Gefahrenstufen ohne Höhengrenze angibt. Die Höhenwahl in der Legende wirkt nur bei Quellen mit Höhe in den Gefahrenstufen.

**Abgelaufene Berichte:** Nach Ablauf eines Berichts werden die Regionen grau ohne Gefahrenstufe dargestellt; ein alter Bericht wird nie als aktuell gezeigt.

**Daten erzeugen:** Reiter **Actions** → **Lawinenlage aktualisieren** → **Run workflow**. Lokal: `python scripts/fetch_avalanche.py [euregio] [slf] [oesterreich] [kaernten]` (ohne Angabe alle Quellen). Tests: `python scripts/test_avalanche_model.py`, `python scripts/test_fetch_avalanche.py`, `python scripts/test_avalanche_framework.py`, `python scripts/test_avalanche_austria.py`.

**Teststand:** Pipeline und JavaScript-Logik getestet; das Frontend am 04.12.2026 mit aktuellen Berichten von Euregio, SLF und Kärnten im Headless-Browser geprüft (Regionen, Popups, Statusleiste) und bestanden.

**Namensnennung (CC BY 4.0):** Die Lawinenwarndienste und das WSL-Institut für Schnee- und Lawinenforschung SLF (Link auf www.slf.ch) stehen in Legende, Popup, Kartenquellenangabe und Seitenfuß. Der Browser fragt die Dienste nie direkt ab.

## Entwicklung und Beitrag

Die Seite nutzt ES-Module und muss deshalb über einen Webserver geöffnet werden, nicht per Doppelklick als lokale Datei:

```
python -m http.server 8000
```

Danach im Browser `http://localhost:8000/app.html` öffnen (Startseite: `http://localhost:8000/`).

Tests:

```
python scripts/run_js_tests.py --require-browser
```

führt alle JavaScript-Testseiten in Chrome oder Edge (headless) aus; ohne `--require-browser` wird der Lauf übersprungen, wenn kein Browser gefunden wird. Einzelne Seiten: Dateinamen anhängen. Der Pflichtlauf sperrt das Netz (nur `127.0.0.1` ist erreichbar) und muss ohne Netz grün sein. Prüfungen gegen echte Dienste laufen getrennt:

```
python scripts/run_js_tests.py --require-browser --live
```

führt die Seiten aus `LIVE_PAGES` mit echtem Netz aus; Abweichungen erscheinen als BEFUND (kein Fehler im Code, sondern ein Hinweis für die Arbeitsliste), ohne erreichbaren Dienst als „übersprungen“. Die Python-Tests liegen als `scripts/test_*.py` daneben.

Ablauf je Arbeitspaket: [docs/WORKFLOW.md](docs/WORKFLOW.md). Verbindliche Regeln (Sprache, Qualität, Dokumentation): [.github/copilot-instructions.md](.github/copilot-instructions.md).

## Status

Den aktuellen Stand je Bereich zeigt die Plattform-Landkarte in [docs/ROADMAP.md](docs/ROADMAP.md); dort steht auch die Arbeitsliste.

## Lizenz und Hinweise

Die Anwendung und die enthaltenen Projektdateien werden gemäß den jeweiligen Datenquellen und Repository-Regeln gepflegt. Für externe Datenquellen gelten deren Lizenz- und Nutzungsbedingungen, insbesondere Digitize the Planet, Open-Meteo, GeoSphere Austria, basemap.at, swisstopo, OpenStreetMap (ODbL) sowie der Euregio-Lawinenreport, das SLF-Lawinenbulletin und der Lawinenwarndienst Kärnten (CC BY 4.0, Namensnennung erforderlich). Einzelheiten: [docs/DATENQUELLEN.md](docs/DATENQUELLEN.md).
