# Mountain Radar – Roadmap

ALPINE RISK INTELLIGENCE · Know before you go.

> Letzte Aktualisierung: 07.12.2026 · Version: siehe Versionshistorie am Ende · Repository: `Bergbedingungen` · Live: https://purple-lettuce.github.io/Bergbedingungen/
>
> **Für Menschen und Agenten:** Diese Roadmap ist die einzige Stelle mit Aufgaben. Den Stand je Bereich zeigt die **Plattform-Landkarte**, die Aufgaben stehen in der **Arbeitsliste**, verbindliche **Entscheidungen** und **Produktregeln** stehen weiter unten. Wie ein Paket umgesetzt wird, regelt [WORKFLOW.md](WORKFLOW.md). Analyseverfahren und Konstanten: [METHODEN.md](METHODEN.md). Datenquellen: [DATENQUELLEN.md](DATENQUELLEN.md). Gestaltung: [STYLEGUIDE.md](STYLEGUIDE.md).

---

# Vision

Mountain Radar wird vom Lagebild auf der Karte zum digitalen Tourenassistenten für den Alpenraum. Ein Nutzer lädt einen GPX-Track oder plant eine Route; Mountain Radar zeigt entlang der Strecke, was die verfügbaren Daten dazu sagen (Schutzgebiete, Sperrungen, Lawinenlage, Wetter, Gelände, Sonne) und fasst es später als nachvollziehbare Befunde zusammen (Alpine Risk Engine, [ALPINE_RISK_ENGINE.md](ALPINE_RISK_ENGINE.md)).

> Zentrale Frage: „Wenn ich diese Tour morgen gehe, worauf muss ich achten?“

**Produktphilosophie:** Daten vor KI (KI erklärt erst, wenn die Daten belastbar sind). Nutzernutzen vor Komplexität. Qualität vor Geschwindigkeit. Die Karte bleibt die zentrale Arbeitsfläche; Neues kommt als Layer, Kartenanalyse oder Routenblock. Informieren statt entscheiden.

**Marke:** Produktname „Mountain Radar“, Claim „ALPINE RISK INTELLIGENCE“, Slogan „Know before you go.“; technischer Name des Repositorys „Bergbedingungen“. Gestaltung und Regeln für Design-Änderungen: [STYLEGUIDE.md](STYLEGUIDE.md).

---

# Plattform-Landkarte

Stand: 07.12.2026. Einzige Stelle mit dem Gesamtstand je Bereich; nach jedem Paket wird die betroffene Zeile nachgezogen ([WORKFLOW.md](WORKFLOW.md)).

| Bereich | Stand heute | Als Nächstes (Pakete) |
|---|---|---|
| **Karte und Kartenebenen** | Basiskarten Straßenkarte (OSM), Topokarte (OpenTopoMap), Outdoorkarte (Freemap), Karte und Luftbild Österreich (basemap.at); Layer Sperrungen & Hinweise, Schutzgebiete (Filter nach Kategorie, Regeln und Wildlife im Popup), Lawinenlage, Schummerung Österreich und Oberfläche, Hangneigung Schweiz (swissALTI3D 2 m, ab Zoomstufe 15), Sonne und Schatten Schweiz (berechnet, ab Zoomstufe 15); Legendenkarte; Maßstab; globale Suche über vorhandene Daten | WL-1, BK-1, CT-3c; Österreich-Layer nach AT-1/AT-2; Suche mit Orten (SUCH-2, zurückgestellt) |
| **Lawinenlage** | Provider-Framework mit einem Datenmodell; Euregio, Schweiz (SLF) und Kärnten produktiv; Quelle `oesterreich` (Salzburg, Steiermark, Oberösterreich, Vorarlberg) registriert, liefert derzeit keine Daten; Popup mit Lagebericht; Lawinenlage entlang der Route; mit aktuellen Berichten im Browser geprüft (04.12.2026) | LA-2, ENT-1; weitere Länder (zurückgestellt) |
| **Wetter** | Wetter am Punkt (Wetter-Panel der Menüleiste mit Ortssuche über Open-Meteo Geocoding, und Punktinfo) über Open-Meteo, in Österreich und Umgebung mit dem GeoSphere-Modell C-LAEF; Niederschlags-Nowcast (GeoSphere Data Hub); Wetter entlang der Route auf Knopfdruck | WX-1, WX-2 |
| **Eigene Route und Tourenplaner** | GPX lokal laden oder im Tourenplaner planen (Routing auf Wegen über BRouter, Ersatz OSRM der FOSSGIS, oder Luftlinie); Statistik, Höhenprofil, Meine Routen (IndexedDB), GPX-Export mit Planung; Entlang der Route (Schutzgebiete, Sperrungen); Lawinenlage, Wetter, Steigung und Sonne und Schatten entlang der Route; Befund-Zusammenfassung „Was erwartet mich?“ im Vollbreiten-Panel (ab 1200 px) | TP-2, RI14b, RI15 |
| **Gelände (Höhenmodell)** | Höhe an jedem Punkt (Copernicus GLO-30 über OpenTopography, Ersatz AWS Terrain Tiles); Hangneigung und Exposition aus dem Höhenmodell (Exposition ohne Anzeige); Sonnenstand und Hangbesonnung (eigener Code); Hangneigung gegen swissALTI3D geprüft (HN-1) | RI14b, RI15, AT-1a, AT-1, AT-2; Land Cover (RI15a–e) |
| **Alpine Risk Engine** | Konzept; Befund-Zusammenfassung als Vorstufe (stellt vorhandene Ergebnisse zusammen, ohne Bewertung) | RI16, RI17, RI18, RI19 |
| **Toolbox (Website)** | Punktinfo: Koordinaten (kopierbar), Modellhöhe, Wetter, Entfernung zum Standort, Messung zwischen zwei Punkten; Höhenprofil entlang einer Linie über die Luftlinie im Tourenplaner | Mobile Toolbox (zurückgestellt) |
| **Startseite und Auftritt** | Startseite mit Erklärung, Quellen, Vision, Navigation, Metadaten für Suchmaschinen und Teilen | RI-L, PUB-1 |
| **Qualität und Betrieb** | 48 JavaScript-Testseiten und Python-Tests; GitHub-Workflows für Sperrungen (alle 3 h), Lawinenlage (2× täglich), Schutzgebiete (manuell); Veröffentlichung über GitHub Pages aus `main` | TEST-1, QA-1, PF-1, RI-Q |
| **Mobile App, Offline** | nicht begonnen | zurückgestellt |

---

# Arbeitsliste

Die einzige Aufgabenliste des Projekts. Regeln:

- Ein Paket startet erst, wenn alle Pakete unter „Abhängig von“ erledigt sind. Pakete, die dieselben Dateien ändern, laufen nicht gleichzeitig.
- **Nutzer:** Das Paket erledigt der Nutzer selbst (Test, Entscheidung, Anfrage). **Entscheidung:** Das Paket braucht vorher eine Entscheidung des Nutzers; ein Agent bereitet sie vor (Optionen mit Belegen), entscheidet aber nicht.
- Die Abnahme ist verbindlich. Erledigt heißt: Abnahme erfüllt, Tests grün, Dokumentation nach [WORKFLOW.md](WORKFLOW.md), Pull Request in `main`. Dann wandert das Paket in den Abschnitt „Erledigt“.
- Kann ein Paket nicht abgeschlossen werden, bekommt es den Status „blockiert“ mit Grund. Neue Erkenntnisse werden als neues Paket eingetragen, nicht als Notiz an anderer Stelle.

## Übersicht

| Reihenfolge | Paket | Art | Abhängig von |
|---|---|---|---|
| 1 | TEST-1 Live-Test der veröffentlichten Seite | Nutzer | – |
| 2 | QA-1 Live-Tests von Pflichttests trennen | Agent | – |
| 3 | WX-1 Nullgradgrenze beim GeoSphere-Modell | Agent, Entscheidung | – |
| 4 | RI-L Startseite an die ausgelieferten Funktionen anpassen | Agent | – |
| 5 | PF-1 Performance messen | Agent | – |
| 6 | RI14b Exposition in der Routenansicht | Agent | – |
| 7 | RI15 Gelände im Höhenprofil vervollständigen | Agent | RI14b |
| 8 | TP-2 Routingprofil im Tourenplaner wählen | Agent, Entscheidung | – |
| 9 | WL-1 Wildlife-Darstellung im Popup | Agent | – |
| 10 | BK-1 Hinweis „nur Österreich“ bei basemap.at | Agent | – |
| 11 | CT-3c Veraltete Kachelabrufe der Schweiz-Layer abbrechen | Agent | – |
| 12 | WX-2 Antwortzeit des Nowcasts | Agent, Entscheidung | PF-1 |
| 13 | LA-2 Lawinenlage Österreich (Sammeldatei) | Agent, Entscheidung | PUB-1 (Lizenzteil) |
| 14 | RI-Q Offene Prüfreste der Routenanalyse | Agent und Nutzer | TEST-1 |
| 15 | RI16 Befundmodell | Agent | – |
| 16 | RI17 Befundliste „Worauf achten?“ | Agent | RI16 |
| 17 | RI18 Orchestrierung der Analysemodule | Agent | RI16, RI17 |
| 18 | RI19 Befunde aus dem Gelände | Agent | RI14b, RI16 |
| 19 | AT-1a Leser für die Höhendaten des BEV | Agent | – |
| 20 | AT-1 BEV-Höhendaten messen und Lizenz klären | Agent und Nutzer | AT-1a |
| 21 | AT-2 Hangneigung und Sonne und Schatten für Österreich | Agent | AT-1 |
| 22 | RI15a Land-Cover-Quelle wählen (Spike) | Agent, Entscheidung | – |
| 23 | RI15b–RI15e Geländebedeckung | Agent | RI15a |
| 24 | DEM-1 Feinere Höhenquelle für die Routenanalyse in der Schweiz | Agent, Entscheidung | – |
| 25 | DS-1 Datenstand der Schutzgebiete | Agent | – |
| 26 | ENT-1 Standard-Sichtbarkeit der Lawinenebene | Nutzer | – |
| 27 | PUB-1 Vorbehalte vor einer breiten Veröffentlichung | Nutzer | – |
| 28 | DEMO-1 Demo-Ablauf mit Rückfall | Nutzer | TEST-1 |

## Pakete

### TEST-1 Live-Test der veröffentlichten Seite (Nutzer)
- **Status:** offen
- **Auftrag:** Nach dem Merge des Tourenplaners die Seite auf GitHub Pages ausführlich testen: Desktop (Chrome oder Edge, Firefox), Smartphone (echtes Gerät), hell und dunkel. Ablauf: Startseite und Navigation; Karte mit allen Basiskarten und Layern (Hangneigung und Sonne und Schatten in der Schweiz ab Zoomstufe 15, Messung der Rechenzeit auf dem Handy für CT-3b); Punktinfo mit Höhe, Wetter, Entfernung und Messung; globale Suche; Tourenplaner (Punkte setzen, ziehen mit Maus und Finger, einfügen, entfernen, Routing und Luftlinie, Rückgängig, Abschluss, Speichern, GPX-Download, Weiter planen, Abbrechen); GPX-Datei laden; Routenblöcke (Entlang der Route, Lawinenlage, Wetter, Steigung, Sonne und Schatten, Befund-Zusammenfassung); Meine Routen; Datenstatus-Leiste.
- **Abnahme:** Jeder Fehler und jeder Verbesserungswunsch ist als neues Paket in dieser Arbeitsliste eingetragen (Titel, Auftrag, Abnahme). Die Messung der Rechenzeit von „Sonne und Schatten Schweiz“ auf dem Handy steht in [METHODEN.md](METHODEN.md) (Abschnitt Kartenlayer Schweiz); ohne Messung bleibt CT-3b als eingeschränkt vermerkt.

### QA-1 Live-Tests von Pflichttests trennen
- **Status:** offen
- **Auftrag:** Tests, die echte Dienste abrufen, getrennt führen, damit der Pflichtlauf ohne Netz grün sein kann. Stand 06.12.2026 (46 Testseiten, 1201 Prüfungen bestanden): Es schlägt nur „Echter Abruf“ in `scripts/test_route_weather.html` fehl, weil die Antwort des GeoSphere-Modells keine Nullgradgrenze enthält (siehe WX-1). Früher zeitweise betroffen: Nowcast-Tests in `test_point_info.html` und `test_scale.html` (zeitabhängig). Netzabhängige Prüfungen nicht löschen und nicht abschwächen, sondern über eine eigene Liste im Runner (z. B. `LIVE_PAGES` oder Schalter `--live`) laufen lassen.
- **Abnahme:** `python scripts/run_js_tests.py --require-browser` ohne Netz grün; Live-Tests über einen eigenen Aufruf, als Befund ausgewiesen; zeitabhängige Tests stabil; Ursache je Befund hier vermerkt.
- **Dateien:** `scripts/run_js_tests.py`, `scripts/test_route_weather.html`, `scripts/test_point_info.html`, `scripts/test_scale.html`

### WX-1 Nullgradgrenze beim GeoSphere-Modell (Entscheidung)
- **Status:** offen
- **Auftrag:** Open-Meteo liefert für `geosphere_seamless` (C-LAEF) die Nullgradgrenze (`freezing_level_height`) für alle Stunden leer (gemessen 04.12.2026 in Innsbruck, Zillertal, Zürich). Dadurch fehlt sie in Wetterkarte, Punktinfo und „Wetter entlang der Route“; der Rückfall auf das Standardmodell greift nur bei Abruffehlern (`js/weather_api.js`). Optionen vorbereiten und nach Entscheidung umsetzen: Nullgradgrenze aus dem Standardmodell ergänzen (mit Quellenangabe) oder den Grund sichtbar nennen. Zusätzlich: Die Quellenzeile von „Wetter entlang der Route“ nennt nur „Open-Meteo“, nicht das gelieferte Modell (C-LAEF oder Standardmodell); sie soll es wie die Wetterkarte nennen. Ursache der beobachteten Rückfälle auf das Standardmodell (03.12. unbekannt, 04.12. HTTP 500) festhalten.
- **Abnahme:** Wetterkarte, Punktinfo und Routen-Wetter zeigen die Nullgradgrenze mit Quelle oder einen Grund; Test mit gespeicherter Antwort ohne Netz; DATENQUELLEN aktualisiert.
- **Dateien:** `js/weather_api.js`, `js/weather.js`, `js/point_info_logic.js`, `js/route_weather_logic.js`, Tests
- **Hinweis:** nicht gleichzeitig mit QA-1 (gleiche Testseite).

### RI-L Startseite an die ausgelieferten Funktionen anpassen
- **Status:** offen
- **Auftrag:** Der Block „Heute verfügbar“ auf `index.html` nennt Steigung und Sonne und Schatten entlang der Route, die Layer Hangneigung und Sonne und Schatten (nur Schweiz) und die Befund-Zusammenfassung noch nicht; die Vision-Karte „Terrain Intelligence“ beschreibt teils Vorhandenes als Ziel. Texte so anpassen, dass jede Aussage einer ausgelieferten Funktion entspricht (Regeln unter „Produktregeln: Startseite“).
- **Abnahme:** `scripts/test_landing.html` grün und um die neuen Aussagen ergänzt; keine Aussage über nicht vorhandene Funktionen; Vorschau beim Teilen nach dem Deploy mit einem Sharing-Debugger geprüft (Nutzer).
- **Dateien:** `index.html`, `scripts/test_landing.html`

### PF-1 Performance messen
- **Status:** offen
- **Auftrag:** `app.html` mit dem CDP-Client (`scripts/cdp_client.py`) oder Lighthouse messen, Desktop und mobile Emulation mit Drosselung: Ladezeit, Largest Contentful Paint, Gesamtgewicht, Anzahl Anfragen, größte Dateien (Schutzgebiete 16,6 MB, Sperrungen 5 MB). Keine Optimierung in diesem Paket.
- **Abnahme:** Zahlen mit Datum und Methode in DATENQUELLEN (Abschnitt Zeitstempel und Datenstatus oder eigener Abschnitt „Performance“); Optimierungen als neue Pakete eingetragen; Messskript nur behalten, wenn es wiederholt gebraucht wird ([WORKFLOW.md](WORKFLOW.md), Messungen).

### RI14b Exposition in der Routenansicht
- **Status:** offen
- **Auftrag:** Block „Exposition entlang der Route“: vorherrschender Sektor und Anteile je Abschnitt aus `routeAspect` (`js/route_aspect_logic.js`), „flach“ und „unbekannt“ getrennt; Gegenüberstellung mit den Expositionen der Lawinenprobleme der Region („Lawinenproblem betrifft N, NO, O; Abschnitt exponiert NO“) ohne Schlussfolgerung. Berechnung nur auf Knopfdruck; das Ergebnis mit „Sonne und Schatten“ teilen statt doppelt abzurufen.
- **Abnahme:** Testseite für die Ansicht-Logik grün; Quelle, Auflösung und Hinweis „Oberflächenmodell, Grate unter etwa 60 m geglättet, keine Aussage über Lawinengefahr“ sichtbar; hell, dunkel, mobil 390 und 320 px; Verfahren in METHODEN aktualisiert.
- **Dateien:** neu `js/route_aspect_view.js`, `js/route_aspect_view_logic.js`, `scripts/test_route_aspect_view.html`; `js/route.js`, `app.html`, `style.css`

### RI15 Gelände im Höhenprofil vervollständigen
- **Status:** offen
- **Abhängig von:** RI14b
- **Auftrag:** Hover und Tastatur im Höhenprofil zeigen Neigung und Exposition an der Stelle; das Neigungsband wird schaltbar wie das Sonnenband. Keine neue Berechnung.
- **Abnahme:** `scripts/test_routebar.html` erweitert; Kontrast AA belegt; Palette nicht mit Lawinenfarben verwechselbar (STYLEGUIDE).
- **Dateien:** `js/elevation_profile.js`, `js/route.js`, `scripts/test_routebar.html`

### TP-2 Routingprofil im Tourenplaner wählen (Entscheidung)
- **Status:** offen
- **Auftrag:** Der Tourenplaner nutzt fest das BRouter-Profil `hiking-mountain`. Vorbereiten, welche Profile BRouter anbietet und sinnvoll sind (z. B. Wandern, Bergwandern, Skitour, Rad), Entscheidung des Nutzers einholen, dann eine Auswahl im Planer anbieten. Profil in der Planung speichern (`mr:plan`) und in den Quellenzeilen nennen.
- **Abnahme:** Auswahl im Planer, Profil in GPX und „Weiter planen“ erhalten; `scripts/test_planner*.html` und `test_routing_api.html` erweitert; Echtlauf mit `scripts/messung_tourenplaner.py`; METHODEN und DATENQUELLEN aktualisiert.
- **Dateien:** `js/routing_api.js`, `js/planner.js`, `js/planner_logic.js`, `js/gpx_write.js`, Tests

### WL-1 Wildlife-Darstellung im Popup
- **Status:** offen
- **Auftrag:** Lange Habitatnamen kürzen oder einklappen, Einträge gruppieren, damit auch das Gebiet mit den meisten Einträgen (etwa 45) lesbar bleibt. Texte bleiben unverändert (nur Darstellung).
- **Abnahme:** Popup mit dem größten Gebiet lesbar; hell, dunkel, mobil 320 px; `scripts/test_protected_areas.html` erweitert.
- **Dateien:** `js/protected_areas_popup.js`, `style.css`, Test

### BK-1 Hinweis „nur Österreich“ bei basemap.at
- **Status:** offen
- **Auftrag:** Karte, Luftbild und Schummerung von basemap.at bleiben außerhalb Österreichs leer, ohne Hinweis. Einen Hinweis wie beim Layer „Hangneigung Schweiz“ zeigen, wenn der Kartenausschnitt außerhalb der Abdeckung liegt.
- **Abnahme:** Hinweis erscheint nur außerhalb der Abdeckung; `scripts/test_layer_names.html` erweitert.
- **Dateien:** `js/map.js`, `js/layers.js`, ggf. neues kleines Modul, Test

### CT-3c Veraltete Kachelabrufe der Schweiz-Layer abbrechen
- **Status:** offen
- **Auftrag:** Hangneigung Schweiz und Sonne und Schatten Schweiz brechen Abrufe für Kacheln außerhalb des Sichtbereichs beim Verschieben nicht ab. Abbruch ergänzen (gemeinsamer Lader `js/slope_layer_data.js`).
- **Abnahme:** Test, dass beim Verschieben keine alten Abrufe weiterlaufen; `scripts/test_slope_layer.html` und `test_sun_layer.html` grün.
- **Dateien:** `js/slope_layer_data.js`, `js/slope_layer.js`, `js/sun_layer.js`, Tests

### WX-2 Antwortzeit des Nowcasts (Entscheidung)
- **Status:** offen
- **Abhängig von:** PF-1 (gleiches Messwerkzeug)
- **Auftrag:** Der Nowcast des GeoSphere Data Hub antwortete am 04.12.2026 in 4 bis über 60 s; die App bricht nach 4 s ab, dann fehlt die Nowcast-Zeile. Antwortzeit über mehrere Tage und auf einem Gerät messen, Einheit von `rr` (angenommen mm je 15 min) bestätigen und die Summe mit einem Regenradar vergleichen, dann Entscheidung vorbereiten: Zeitgrenze anheben, später nachtragen oder Funktion entfernen.
- **Abnahme:** Messwerte mit Datum in DATENQUELLEN; Entscheidung des Nutzers umgesetzt; Tests grün.
- **Dateien:** `js/nowcast_api.js`, `js/weather.js`, `js/point_info.js`, Tests

### LA-2 Lawinenlage Österreich (Sammeldatei) (Entscheidung)
- **Status:** offen
- **Abhängig von:** PUB-1 (Lizenz der Sammeldatei)
- **Auftrag:** Die Quelle `oesterreich` (Sammeldatei von lawinen-warnung.eu für Salzburg, Steiermark, Oberösterreich, Vorarlberg) ist in `scripts/avalanche_sources.py` registriert, fehlt aber in `data/avalanche/index.json`. Ursache klären (Diagnose mit `scripts/probe_austria.py` bzw. Workflow `probe-avalanche-urls.yml`), Lizenz klären, dann aufnehmen oder entfernen.
- **Abnahme:** Quelle liefert Regionen und erscheint in Karte, Popup und Datenstatus, oder sie ist mit Begründung entfernt; `python scripts/test_avalanche_austria.py` grün; DATENQUELLEN, AVALANCHE_ARCHITECTURE und Fußzeile aktuell.
- **Dateien:** `scripts/avalanche_providers.py`, `scripts/avalanche_sources.py`, `scripts/fetch_avalanche.py`, Tests

### RI-Q Offene Prüfreste der Routenanalyse
- **Status:** offen
- **Abhängig von:** TEST-1
- **Auftrag:** Bündelt kleine Prüfungen, die bei der Umsetzung offen blieben: Kontrast AA belegen für Höhenprofil, „Entlang der Route“, Lawinenlage und Wetter entlang der Route; vorläufige Werte an echten Spuren prüfen (E4 Größenlimit, E5 Hysterese 5 m, E6 Abtastung 25 m, Berührungsabstand 30 m, Konstanten der Höhenunsicherheit der Lawinenlage); Sonnenstand gegen eine externe Referenz (NOAA oder timeanddate) prüfen; Kopf einer echten Copernicus-Datei von OpenTopography im Browser prüfen; Sonne und Schatten an einer echten Route gegen eine Beobachtung vergleichen (Nutzer); Hinweistexte der Lawinenlage entlang der Route mit dem Nutzer abstimmen; Neigungsklassen vereinheitlichen oder die Abweichung begründen (Routenansicht und Kartenlayer fassen „über 40°“ zusammen, `SLOPE_CLASSES` und HN-1 trennen 40–45° und über 45°).
- **Abnahme:** Ergebnisse mit Zahlen in METHODEN; Werte, die sich ändern, im Code als benannte Konstanten angepasst und getestet.

### RI16 Befundmodell
- **Status:** offen
- **Auftrag:** Gemeinsames Schema `Finding` (Schemaversion `mountain-radar/finding/1`): `id`, `module` (`protected_area`, `closure`, `avalanche`, `weather`, `terrain`, `sun`), `severity` (`info`, `hinweis`, `beachten`; keine Zahlen, E9), `fromKm`, `toKm`, `title`, `explanation`, `evidence`, `source` (Name, URL, Stand), `limits`. Adapter für „Entlang der Route“, Lawinenlage, Wetter, Steigung und Sonne, ohne die Analysemodule zu ändern; die Befund-Zusammenfassung wird daraus gespeist.
- **Abnahme:** Reine Logik mit Testseite; jeder Adapter getestet; Schema in ALPINE_RISK_ENGINE dokumentiert; Befund-Zusammenfassung unverändert sichtbar (Tests grün).
- **Dateien:** neu `js/finding_logic.js`, Test; `js/route_summary_logic.js`

### RI17 Befundliste „Worauf achten?“
- **Status:** offen
- **Abhängig von:** RI16
- **Auftrag:** Befunde nach km sortiert mit Quelle und Stand; Klick springt zu Karte und Profil, Marker im Profil, Filter nach Modul. Kein Gesamtrisiko, keine Ampel, keine Empfehlung. Dauerhinweis wörtlich: „Informiert, entscheidet nicht. Ersetzt keine Tourenplanung vor Ort.“
- **Abnahme:** Alle ausgelieferten Befundtypen erscheinen; Tastatur und Screenreader geprüft; hell, dunkel, mobil; STYLEGUIDE ergänzt.

### RI18 Orchestrierung der Analysemodule
- **Status:** offen
- **Abhängig von:** RI16, RI17
- **Auftrag:** `js/route_engine.js` mit Modulregister (ein neues Modul ist eine Datei und eine Zeile), Zustand je Modul, Ausfall als „nicht ausgewertet“, Abbruch beim Wechsel der Route.
- **Abnahme:** Testseite mit Attrappen-Modulen; bestehende Routenblöcke unverändert.

### RI19 Befunde aus dem Gelände
- **Status:** offen
- **Abhängig von:** RI14b, RI16
- **Auftrag:** Befunde aus Neigung und Exposition mit der Formulierung „Gelände steiler als …“ und der Quelle der Schwelle; Lawinenbericht nur als Gegenüberstellung.
- **Abnahme:** Tests; Formulierungen ohne Bewertung; METHODEN ergänzt.

### AT-1a Leser für die Höhendaten des BEV
- **Status:** offen
- **Auftrag:** Voraussetzung für Österreich: `js/dem_tiff.js` lehnt BigTIFF ab (BEV-Laser 1 m ist BigTIFF); BEV 5 m liegt in EPSG:31287 (MGI Lambert), die Laser-Kacheln in EPSG:3035. Kachelung und Übersichtsstufen der Laser-Kacheln am TIFF-Kopf prüfen (Teilabruf), BigTIFF lesen und beide Umrechnungen nach WGS84 bauen (Parameter und Prüfpunkte in [METHODEN.md](METHODEN.md), Abschnitt Österreich-Höhendaten).
- **Abnahme:** Tests mit Fixtures (`scripts/make_dem_fixtures.py`) und Prüfpunkten; Lesen eines Fensters der echten Innsbrucker Kachel.
- **Dateien:** `js/dem_tiff.js`, `js/dem_logic.js`, Tests

### AT-1 BEV-Höhendaten messen und Lizenz klären
- **Status:** offen
- **Abhängig von:** AT-1a; Lizenzbestätigung durch das BEV (Nutzer: kundenservice@bev.gv.at; Metadatensatz nennt CC BY 4.0, Produktblatt nicht)
- **Auftrag:** BEV 5 m gegen den BEV-Laser 1 m nach dem Verfahren von HN-1 prüfen; als Alternative Lizenz (CC BY 4.0) und Dienst des Laserscans des Landes Tirol prüfen (Messseiten `scripts/spike_hangneigung_at.html` und `scripts/spike_hangneigung_ref.html`, Freigabeschwelle in METHODEN).
- **Abnahme:** Messung mit Zahlen in METHODEN (Abschnitt Hangneigung, Österreich); Lizenzstatus in DATENQUELLEN.

### AT-2 Hangneigung und Sonne und Schatten für Österreich
- **Status:** offen
- **Abhängig von:** AT-1 (Schwelle bestanden, Lizenz bestätigt)
- **Auftrag:** Die Schweiz-Layer auf Österreich erweitern (gemeinsamer Lader, Abdeckungshinweis, Datenstatus).
- **Abnahme:** wie CT-3a und CT-3b (Rechenzeit gemessen, Modellhinweis, hell und dunkel, Tests); Fußzeile und DATENQUELLEN ergänzt.

### RI15a Land-Cover-Quelle wählen (Spike, Entscheidung E15)
- **Status:** offen
- **Auftrag:** ESA WorldCover 2021 gegen CLC+ Backbone 2021 prüfen, Tree Cover Density als Ergänzung: Abruf ohne Backend (CORS, Bereichsabrufe), Abruf nach Kachelkoordinate statt Routenverlauf, Datenmenge, Projektion, Lizenzwortlaut, Qualitätsprobe an 10 bis 15 Stellen gegen Orthofoto.
- **Abnahme:** E15 entschieden; Stichprobentabelle und Klassengruppen in DATENQUELLEN (neuer Abschnitt Land Cover); kein Code in der App.

### RI15b–RI15e Geländebedeckung
- **Status:** offen
- **Abhängig von:** RI15a
- **Auftrag:** RI15b Zugriff `js/landcover.js` (`coverAt`, `coversAlong`; nächster Pixel, NoData = unbekannt); RI15c Abschnitte und Anteile je Gruppe entlang der Route (Mindestlänge 50 m); RI15d Block „Geländebedeckung“ und Band im Profil mit Dauerhinweis „Landbedeckung aus Satellitendaten (Referenzjahr …, 10-m-Raster). Beschreibt die Oberfläche, keine Gefahr und keine Begehbarkeit.“; RI15e (optional) Bedeckung mit Neigung und Exposition kombinieren. Je Teil ein Pull Request.
- **Abnahme:** je Teil Tests, Namensnennung in der Fußzeile, Eintrag im Datenstatus, METHODEN und STYLEGUIDE ergänzt.

### DEM-1 Feinere Höhenquelle für die Routenanalyse in der Schweiz (Entscheidung)
- **Status:** offen
- **Auftrag:** Steigung, Exposition und Sonne und Schatten entlang der Route nutzen überall Copernicus GLO-30 (Rückfall Terrain Tiles), auch in der Schweiz; HN-1 zeigt, dass diese Quellen steile Hänge deutlich zu flach zeigen. Die Kartenlayer nutzen in der Schweiz bereits swissALTI3D 2 m. Vorbereiten, ob die Routenanalyse in der Schweiz swissALTI3D nutzen soll (Datenmenge je Route, Rechenzeit, Lizenz, Darstellung der Quelle je Abschnitt), Entscheidung einholen, dann umsetzen.
- **Abnahme:** Entscheidung mit Messwerten in METHODEN und E7 nachgezogen; bei Umsetzung Quelle je Abschnitt sichtbar, Tests grün.
- **Dateien:** `js/dem.js`, `js/slope_layer_data.js`, Routenmodule der Steigung und Sonne

### DS-1 Datenstand der Schutzgebiete
- **Status:** offen
- **Auftrag:** `data/protected_areas_alps.geojson` hat kein Erstellungsdatum; die Datenstatus-Leiste kann für Schutzgebiete keinen Stand nennen. `scripts/build_geojson.py` soll ein Feld `generated` (UTC, ISO 8601) schreiben, die App zeigt es wie bei Sperrungen und Lawinenlage.
- **Abnahme:** `python scripts/test_build_geojson.py` und `scripts/test_status_bar_logic.html` erweitert und grün; DATENQUELLEN nachgezogen. Die Datei selbst erneuert der Workflow `update-protected-areas.yml` (manuell auslösen).
- **Dateien:** `scripts/build_geojson.py`, `js/protected_areas.js`, `js/status_bar.js`, Tests

### ENT-1 Standard-Sichtbarkeit der Lawinenebene (Nutzer)
- **Status:** offen
- **Auftrag:** Entscheiden, ob die Ebene „Lawinenlage“ beim Start eingeblendet ist (heute aus; sie lädt erst beim Einblenden). Danach als kleines Paket umsetzen.

### PUB-1 Vorbehalte vor einer breiten Veröffentlichung (Nutzer)
- **Status:** offen
- **Auftrag:** Die Seite ist über GitHub Pages erreichbar. Vor einer Bewerbung oder breiten Veröffentlichung klären: Rückfrage bei Freemap; Namensnennung von Digitize the Planet auch für Schutzgebiete in der Fußzeile; Lizenz der Österreich-Sammeldatei der Lawinenlage; Lizenz abgeleiteter Höhendarstellungen (Hangneigung, Schatten); BEV-Lizenz (AT-1); Nutzungsbedingungen von OpenTopography; Last auf dem Community-Server brouter.de (eigene BRouter-Instanz als Option); Lizenz der Schutzgebietsdaten von Digitize the Planet (Nutzungsbedingungen, Veröffentlichung, Kartenintegration); nicht kommerzielle Nutzung für Open-Meteo und GeoSphere bestätigen; Wortlaut der Quellenangaben für swisstopo und Copernicus („Contains modified …“) übernehmen; Lizenzdatei von Leaflet (BSD-2-Clause) nach `vendor/leaflet/` legen; Eintrag in die SLF-Mailingliste „Avalanche Bulletin“ (data@slf.ch); Lizenzangabe von Meteostat, falls die Quelle genutzt wird.
- **Abnahme:** Je Punkt Antwort oder Entscheidung mit Datum in DATENQUELLEN; Fußzeile angepasst; Folgepakete eingetragen.

### DEMO-1 Demo-Ablauf mit Rückfall (Nutzer)
- **Status:** offen
- **Abhängig von:** TEST-1
- **Auftrag:** Fester Ablauf für Vorführungen: Route planen oder laden, Lawinenlage und Wetter entlang der Route, Sperrungen, Befund-Zusammenfassung, Layer; Rückfall mit Screenshots, falls Live-Daten ausfallen.
- **Abnahme:** Ablauf einmal vollständig durchgespielt; Quelle und Stand auf jeder gezeigten Zahl.

## Zurückgestellt

Diese Themen werden erst zu Paketen, wenn die Voraussetzung erfüllt ist. Dann werden sie mit Auftrag und Abnahme in die Übersicht übernommen.

| Thema | Voraussetzung |
|---|---|
| OSM Overpass: Infrastruktur entlang der Route (Hütten, Wasser, Notunterkünfte) und Wegschwierigkeit (`sac_scale`) | Abfrage- und Cache-Konzept (E8), Umgang mit widersprüchlichen Daten (E12) |
| SUCH-2 Globale Suche mit Orten, Gipfeln und Adressen in der Header-Suche | Messung der Ortssuche aus UX12 (E20) im Betrieb, Entscheidung über Gipfel- und Adressquelle |
| Fernschatten durch umliegende Berge (RI15h) | Machbarkeit (Suchradius, Datenmenge, Rechenzeit) nach Rückmeldungen zu Sonne und Schatten |
| Wald-Beschattung und Hitze (RI15k) | RI15c, Rückmeldungen; kein Hitzeindex ohne fachliche Prüfung |
| Geländecharakteristik: Grat, Steilstufe, Rinne (RI20) | Machbarkeit mit swissALTI3D 2 m |
| Risikobewertung (RI21) | RI17 im Einsatz mit Rückmeldungen, Gewichtung (E9), E12 |
| Ausgesetztheitskarte DIGIWAY als Layer | Lizenz und Zugang (Anfrage bei der Euregio) |
| Unfallanalyse (BMI-Daten, Unfalllayer, Heatmap), Steinschlag- und Murenindikatoren | georeferenzierte Daten, Lizenz |
| Lawinenlage weiterer Länder: Niederösterreich, Liechtenstein, Bayern, Slowenien aus der Sammeldatei (Polygon-Kennungen abgleichen, z. B. `SI4`); Frankreich (Météo-France), Italien (AINEVA), Slowenien (ARSO) direkt | LA-2; Lizenz und API je Warndienst; Anleitung in AVALANCHE_ARCHITECTURE |
| Wetterwarnungen | Quelle mit Warnungstexten und Lizenz (der GeoSphere Data Hub liefert keine) |
| Historische Wetterdaten (Meteostat) | Anwendungsfall und Lizenzprüfung |
| Vergleich GeoSphere C-LAEF gegen das Standardmodell von Open-Meteo (Temperatur, Schneefall an drei Orten) | WX-1; Messverfahren mit Referenzwerten |
| Weitere Datenquellen: Tirol Data Hub, Höhenmodelle weiterer Länder, SLF-Forschungsdaten, Kuratorium für alpine Sicherheit (Österreich, Bayern), BMI Alpinpolizei | Recherche je Quelle (Lizenz, API, Aktualisierung) in DATENQUELLEN |
| OpenSlopeMap als Layer | Zustimmung des Betreibers; Bedarf neben der eigenen Hangneigung |
| Tourenwarnungen, Startzeit und Wetterfenster | Befundmodell (RI16), Wetterdaten mit Vorhersage je Stunde |
| Tourenvergleich, PDF-Bericht, Teilen | RI17 |
| KI-Erklärungen (Assistent „ARI“) | belastbare Befunde (RI18), Evaluation |
| Mobile App und Mobile Toolbox (Kompass, Peilkompass, Hangneigungsmesser, Entfernungsmesser, GPS-Status, Sonnenstand), Offline/PWA | eigene Plattformentscheidung |
| Konten, Synchronisation, Community | Datenschutz- und Betriebskonzept (E1, E10) |

## Erledigt

Einzelheiten stehen in der Versionshistorie unten und in der Git-Historie.

- **Route Intelligence:** RI0–RI12 (GPX, Routenmodell, Anzeige, Statistik, Höhenprofil, Meine Routen, Schnitt, Entlang der Route, Lawinenlage und Wetter entlang der Route, Höhenmodell), RI13a/b (Steigung), RI14a (Exposition, Logik), RI15f/g/i/j (Sonne und Schatten), HN-1 (Hangneigung gegen Referenz), CT-1, CT-2 (Vollbreiten-Panel, Befund-Zusammenfassung), CT-3a/b (Layer Hangneigung und Sonne und Schatten Schweiz; Handy-Messung in TEST-1), TP-1 (Tourenplaner).
- **Toolbox:** WEB-T1 bis WEB-T5 und WEB-T7 (Wetter, Koordinaten, Höhe, Entfernung zum Standort und zwischen zwei Punkten, Wetter im Punktinfo); WEB-T6 (Höhenprofil entlang einer Linie) über die Luftlinie im Tourenplaner.
- **Lawinenlage:** mehrländriges Provider-Framework, Euregio, Schweiz, Kärnten; LA-1 (Test mit aktuellen Berichten, 04.12.2026).
- **Bedienung und Karte:** UX1–UX10b (Seitenleiste, Routenmenü, Punktinfo, Kartenquellen, Maßstab, Symbole, GeoSphere); Statusleiste einzeilig (06.12.2026, seit UX12 ersetzt); UX11 (Planer als Vollbreiten-Panel, Quellenangaben einklappbar, 06.12.2026); UX12 (Menüleiste mit Wetter-Panel und Ortssuche, Quellen-Link, 07.12.2026); UX13 (Tourenplaner-Menü in der Reihenfolge des Ablaufs, weniger Texte, 07.12.2026).
- **Design:** D1–D13 (Branding, Tokens, Komponenten, Header, Statusleiste, Karten, Popups, Layout, mobil, Suche).
- **Startseite:** LP1–LP8b, LP-1.
- **Crunchtime 04.–06.12.2026:** abgeschlossen; seitdem gilt nur noch [WORKFLOW.md](WORKFLOW.md).

---

# Entscheidungen

Verbindlich für alle Pakete. Eine Änderung braucht einen eigenen Pull Request mit Begründung.

| Nr. | Frage | Entscheidung | Status |
|---|---|---|---|
| E1 | GPX lokal oder serverseitig? | Nur lokal im Browser; kein Server, keine Konten. Außenkontakte nur: Wetter mit gerundeten Stützpunkten auf Knopfdruck, Höhenmodell nach Kachel, Routing nach E19; die Kartenlayer Schweiz übermitteln den Kartenausschnitt an swisstopo. | bestätigt |
| E2 | Wo werden Routen gespeichert? | IndexedDB im Browser (`bergbedingungen-routes`), nur auf ausdrücklichen Wunsch, höchstens 20 Routen, Export als GPX. | bestätigt |
| E3 | Koordinaten, Einheiten, Höhenbezug | WGS84 in Grad, Strecken in Metern (Anzeige km), Höhen wie in der Datei; fehlende Höhe ist `null`, nie 0. | bestätigt |
| E4 | Größenlimit der GPX-Datei | 10 MB und 200 000 Punkte (`js/gpx.js`); darüber wird abgelehnt, nicht abgeschnitten. | bestätigt |
| E5 | Glättung der GPX-Höhen | Hysterese 5 m (`HYSTERESIS_M`), Methode in der Oberfläche genannt. | vorläufig (Prüfung an echten Spuren in RI-Q) |
| E6 | Abtastung für Schnitte | 25 m, Grenzen auf etwa 1,5 mm eingegrenzt; Linien und Punkte gelten bis 30 m (`NEAR_M`) als berührt. | vorläufig (RI-Q) |
| E7 | Höhenquelle | Route: Copernicus GLO-30 über OpenTopography, Rückfall AWS Terrain Tiles. Kartenlayer Schweiz: swissALTI3D 2 m. BEV nicht angebunden (AT-1a, AT-1). | bestätigt |
| E8 | Zwischenspeicher | Je Sitzung plus Browser-Cache, nichts dauerhaft im Browserspeicher; keine vorberechneten Kacheln im Repository. | bestätigt |
| E9 | Skala von Befunden | Keine Zahlenskala, kein Gesamtwert; Stufen `info`, `hinweis`, `beachten`. | Skala bestätigt, Gewichtung offen |
| E10 | Analyse lokal oder mit Backend? | Lokal im Browser; ein Backend nur nach eigener Architekturentscheidung. | bestätigt |
| E11 | Offline-Unterstützung | Nicht vorgesehen; die Logik bleibt serverunabhängig und ohne DOM. | bestätigt |
| E12 | Widersprüchliche Daten | Jedes Modul liefert seine eigene Aussage; Widersprüche werden nicht aufgelöst. | offen |
| E13 | Suche in eigenen Routen | Nicht vorgesehen. | bestätigt |
| E14 | Bibliotheken | Keine neuen Bibliotheken außer dem selbst gehosteten Leaflet; Parser, Geometrie, Diagramm, GeoTIFF, LZW und Sonnenstand sind eigener Code. | bestätigt |
| E15 | Quelle für Geländebedeckung | Kandidaten ESA WorldCover 2021 und CLC+ Backbone 2021; Entscheidung in RI15a. | offen |
| E16 | Sonnenstand | Eigener Code nach Meeus; Genauigkeit in METHODEN. | festgelegt |
| E17 | Zeitbezug der Sonnenanalyse | Datum und Uhrzeit oder Zeitfenster in Ortszeit (Voreinstellung Europe/Vienna); ein Zeitpunkt für die ganze Route, keine Gehzeitprognose. | bestätigt |
| E18 | GeoTIFF und Koordinaten | Eigener Code (`js/dem_tiff.js`, LZW und LV95 in `js/slope_reference_logic.js`); BigTIFF, EPSG:3035 und MGI folgen in AT-1a. | entschieden |
| E19 | Routing im Tourenplaner | BRouter (Profil `hiking-mountain`), Ersatz OSRM der FOSSGIS; nur die gesetzten Punkte gehen an den Dienst; Drosselung nach den Nutzungsbedingungen (METHODEN, Tourenplaner). | bestätigt |
| E20 | Ortssuche für das Wetter | Open-Meteo Geocoding (GeoNames), direkt aus dem Browser, nur nach Eingabe im Wetter-Panel der Menüleiste; der Suchtext geht an Open-Meteo (Hinweis im Panel). Die globale Suche mit Gipfeln und Adressen (SUCH-2) bleibt zurückgestellt. Vorschlag des Agenten (UX12), vom Nutzer zu bestätigen; Messung gegen den echten Dienst offen. | vorgeschlagen |

---

# Produktregeln

## Grundsätze für Analysen

- **Getrennte Schichten:** Parser, Modell und Geometrie, Datenzugriff, Analyse-Logik und Anzeige sind getrennt; die Anzeige rechnet nicht selbst.
- **Reine Logik zuerst:** Berechnungen liegen in Modulen ohne DOM und ohne Leaflet und haben eine Testseite.
- **Nur reale Daten:** Keine Platzhalter, keine erfundenen Werte, keine Beispielrouten. Fehlende Werte heißen „unbekannt“.
- **Informieren statt entscheiden:** Keine Freigabe, kein Verbot, kein Gesamtrisiko, keine Ampel für die ganze Tour.
- **Erklärbar:** Jede Aussage nennt was, wo (km), woher (Quelle, Stand) und was nicht bekannt ist. „Kein Eintrag“ heißt nie „keine Gefahr“.
- **Datenschutz:** Die GPX-Datei verlässt den Browser nicht (E1).
- **Rückbaubar:** Ohne Route bleibt die Oberfläche unverändert; jede Funktion lässt sich einzeln entfernen.

## Nicht-Ziele

Gesamtrisiko, Note oder Ampel für eine Tour; Empfehlungen oder Freigaben („geeignet“); Gehzeit- und Konditionsprognosen; KI-Texte ohne belastbare Befunde; Konten, Synchronisation, Community; native App; Backend ohne Architekturentscheidung (E10); Gesundheits- und Hitzebewertung, Prognosen der Schneeverhältnisse; neue Kartenanbieter ohne eigene Lizenzprüfung.

## Dauerhafte Risiken

| Risiko | Gegenmaßnahme |
|---|---|
| Aussagen werden als Freigabe verstanden | neutrale Sprache, kein Gesamturteil, Dauerhinweis, Quelle und Stand je Aussage |
| „Keine Treffer“ wirkt wie „kein Risiko“ | immer „in den geladenen Daten“ mit Stand; Nebensaison und Ladefehler als eigene Zustände |
| Höhenmodelle zeigen steile Hänge zu flach (HN-1) | Klassen als Untergrenzen, Genauigkeitshinweis, Kartenlayer nur nach bestandener Freigabeschwelle |
| „Sonnig“ wird als Wetter- oder Sicherheitsaussage gelesen | Pflichtangaben „ohne Bewölkung“ und „ohne Fernschatten“, wörtlicher Hinweis |
| Fremddienste ohne Garantie (OpenTopography, AWS, BRouter, FOSSGIS) | Quellenkette mit Rückfall, Drosselung, Fehlerzustand statt Schätzung |
| Performance bei langen Spuren, großen Polygonen, Höhenkacheln | Vereinfachung, Vorfilter, Mindestzoom, Messungen dokumentiert (PF-1) |
| Wenig Platz auf dem Handy | alles in vorhandenen Karten und im Sheet, kein neues schwebendes Panel |

## Startseite

- **Grundsätze:** Produkt vor Karte (Besucher verstehen zuerst, was Mountain Radar ist). Realität vor Vision (vorhandene Funktionen vorn, Zukünftiges nur klar als Vision erkennbar, keine Attrappen). Vertrauen durch Transparenz (Quellen, Aktualität und Herkunft offen nennen).
- **Zielgruppen:** primär Wanderer, Bergsteiger, Skitourengeher, Trailrunner; sekundär Bergführer, Vereine, Rettungsorganisationen, Naturschutzakteure.
- **Aufbau:** Hero, Was ist Mountain Radar?, Aktuelle Informationsquellen, Alpine Risk Intelligence (Heute verfügbar, dann Vision), Datenquellen & Transparenz, Produktvision. Gestaltung: STYLEGUIDE, Abschnitt „Landing Page“.
- **Metadaten:** Titel Startseite „Mountain Radar – Alpine Risk Intelligence“, Karte „Karte – Mountain Radar“; Beschreibung beider Seiten „Sperrungen, Hinweise, Schutzgebiete, Wetter und Lawinenlage für den Alpenraum auf einer Karte. Know before you go.“; Open Graph und Twitter/X wiederholen sie; Vorschaubild `docs/design/mountain-radar-social-preview.png` (1200 × 630, Quelle `docs/design/social-preview.html`). `canonical`, `og:url`, `og:image`, `twitter:image` absolut auf `https://purple-lettuce.github.io/Bergbedingungen/`; bei eigener Domain diese Angaben und `PUBLIC_BASE` in `scripts/test_landing.html` anpassen.
- **Bewusst nicht vorhanden:** JSON-LD, `robots`-Meta und `robots.txt`, Sitemap, Apple Touch Icon und Web Manifest.
- **Test:** `scripts/test_landing.html`.

## Wetter im Punktinfo-Popup

Nur vorhandene Wetterdaten, keine zweite Abfrage (die Wetterkarte und das Popup teilen die Antwort eines Klicks), fehlende Werte als „–“; Sperrungen, Schutzgebiete, Lawinenlage und Route behalten Vorrang mit ihren Popups; Fehlerzustand „Wetterdaten sind gerade nicht abrufbar“, Zustand und Zeitstempel in der Datenstatus-Leiste.

---

# Zusätzliche Dokumentation

- [README.md](../README.md): Überblick, Funktionen, Aufbau des Programmcodes, Datenpipeline
- [WORKFLOW.md](WORKFLOW.md): Ablauf je Paket, Definition of Done
- [METHODEN.md](METHODEN.md): Analyseverfahren, Konstanten, Hinweistexte
- [DATENQUELLEN.md](DATENQUELLEN.md): alle Datenquellen mit Lizenz, Abruf, Messungen
- [STYLEGUIDE.md](STYLEGUIDE.md): Gestaltung, Tokens, Komponenten
- [AVALANCHE_ARCHITECTURE.md](AVALANCHE_ARCHITECTURE.md) und [LAWINENLAGE_ANALYSE.md](LAWINENLAGE_ANALYSE.md): Lawinenlage
- [WILDLIFE_ANALYSE.md](WILDLIFE_ANALYSE.md): Wildlife-Daten der Schutzgebiete
- [ALPINE_RISK_ENGINE.md](ALPINE_RISK_ENGINE.md): Konzept der Befunde und der Engine
- [IDEENSAMMLUNG.md](IDEENSAMMLUNG.md): Ideen ohne Auftrag
- [`.github/copilot-instructions.md`](../.github/copilot-instructions.md) und [`CLAUDE.md`](../CLAUDE.md): Anweisungen für Agenten

---

# Versionshistorie

Ältere Einträge nennen Dateien und Pläne, die inzwischen gelöscht sind (z. B. Route-Intelligence-Plan, Bedienungsplan, Messseiten). Sie dokumentieren nur den Verlauf; maßgeblich sind Arbeitsliste, Entscheidungen und METHODEN.

| Version | Datum | Änderung |
|---------|-------|----------|
| 4.75 | 2026-12-07 | UX13: Tourenplaner-Menü folgt dem Ablauf von oben nach unten: Name der Route, Rückgängig/Wiederholen/Umkehren, Modus, Hinweis und Status, „Planung abschließen“ und „Verwerfen“ ganz unten; entfernt: Überschrift, „Punkt in Kartenmitte setzen“, „Letzten Punkt entfernen“, Quellenzeile „Wegführung“ und Datenschutz-Erklärtext (BRouter, Ersatzdienst und Datenschutzhinweis stehen im Fußzeilenmenü „Quellen und Lizenzen“) |
| 4.74 | 2026-12-07 | UX12: Menüleiste unter dem Header ersetzt die sichtbare Datenstatus-Leiste (der Status bleibt unsichtbar für Screenreader): „Wetter“ klappt ein Panel mit Ortssuche (Open-Meteo Geocoding, Entscheidung E20), Kartenmitte, Standort und Wetterkarte auf, die Wetterkarte der Seitenleiste entfällt; „Quellen“ führt zum Abschnitt Datenquellen der Startseite; Module `js/weather_menu.js`, `js/geocode_logic.js`; Tests `scripts/test_geocode_logic.html`, `scripts/test_weather_menu.html`, Tests der Seitenleiste und des Layouts angepasst; STYLEGUIDE, DATENQUELLEN, README |
| 4.73 | 2026-12-06 | UX11: Routenmenü ist ab 1200 px auch während der Planung das Vollbreiten-Panel am unteren Kartenrand (Planer in Spalten, nicht mehr schmale Karte in der linken Spalte); Größenwahl des Vollbreiten-Panels „Minimieren“, „Halbe Höhe“, „Vollbild“ (Planer, geladene Route); Quellenangaben der Fußzeile eingeklappt („Quellen und Lizenzen“), geöffnet als Fläche über der Fußzeile; Test in `test_planner.html` |
| 4.72 | 2026-12-06 | Aufräumen nach Crunchtime und TP-1: Roadmap mit einer einzigen Arbeitsliste (alle offenen Pakete mit Auftrag, Abnahme, Abhängigkeiten; Zurückgestellt; Erledigt), Entscheidungen E1–E19 und Produktregeln aus dem Route-Intelligence-Plan übernommen; Verfahren und Konstanten in neuem `docs/METHODEN.md`; gelöscht: ROUTE_INTELLIGENCE_PLAN, BEDIENUNG_PLAN, HANGNEIGUNG_UEBERGABE, AGENTEN_WORKFLOW, RECHERCHE_LAWINEN, Crunchtime-Workflows, alte Screenshots und Spikes; DATENQUELLEN, STYLEGUIDE, README, Lawinendokumente, ALPINE_RISK_ENGINE, IDEENSAMMLUNG, WILDLIFE_ANALYSE, WORKFLOW und Agentenanweisungen (Copilot, CLAUDE.md) aktualisiert |
| 4.71 | 2026-12-06 | Crunchtime abgeschlossen: Bilanz in der Arbeitsliste (15 Pakete erledigt, dazu TP-1; CT-3b mit offener Handy-Messung; PF-1, QA-1, DEMO-1, AT-1 gehen in den normalen Ablauf), veraltete Stände bereinigt (CT-1, LA-1, WEB-T4), QA-1 mit dem Ergebnis der vollen Suite vom 06.12.2026; ab jetzt gilt wieder docs/WORKFLOW.md |
| 4.70 | 2026-12-06 | Datenstatus-Leiste in jeder Breite einzeilig mit seitlichem Scrollen (D5 geändert, Entscheidung des Nutzers): kein Kartensprung mehr beim Planen, Mausrad scrollt die Leiste; Test in `test_layout.html`, STYLEGUIDE und README angepasst |
| 4.69 | 2026-12-06 | TP-1 geprüft und überarbeitet: Echtlauf mit echten Maus- und Touch-Ereignissen und BRouter, 17 Fehler behoben (u. a. Abschluss vor Höhen, Abbrechen mit Rückkehr, Doppelklick, Popup-Schließklick, Weiterplanen ohne neuen Abruf, Planer am Desktop in der linken Spalte, mobile Planerleiste, Drosselung nach FOSSGIS-Bedingungen); Testprofile von `cdp_client.py` werden jetzt gelöscht; Befund Statusleiste (Kartensprung) offen |
| 4.68 | 2026-12-05 | TP-1 Tourenplaner: Route per Klick planen (Routing auf Wegen über BRouter, Ersatz OSRM/FOSSGIS; Luftlinie mit Höhen aus dem Höhenmodell), Punkte ziehen, einfügen, entfernen, Rückgängig/Wiederholen, Umkehren, Name; Auswertung wie bei einer Datei; Abschluss, Speichern, GPX-Download mit Planung (`mr:plan`), „Weiter planen“; Module `js/planner.js`, `js/planner_logic.js`, `js/routing_api.js`, `js/gpx_write.js`; Tests `test_planner_logic.html` (16), `test_routing_api.html` (10), `test_gpx_write.html` (7), `test_planner.html` (44); Echtlauf mit BRouter (Igls–Patscherkofel), Screenshots; Entscheidung E19 (Routingdienst) im Route Intelligence Plan |
| 4.67 | 2026-12-05 | CT-3b: Layer Sonne und Schatten Schweiz (Schattenfläche im Browser, Raster 20 m, swissALTI3D); Module js/sun_layer_logic.js, js/sun_layer.js, js/sun_legend.js; Tests scripts/test_sun_layer.html (42); LZW-Entpacker schneller und Entpacken bei Bedarf; Rechenzeit gemessen |
| 4.66 | 2026-12-05 | CT-3a: Layer 'Hangneigung Schweiz' (swisstopo swissALTI3D 2 m, Fenster 20 m, ab Zoomstufe 15, nur Schweiz, Modellhinweis); Module `js/slope_layer_logic.js`, `js/slope_layer_data.js`, `js/slope_layer.js`, `js/slope_legend.js`; Tests `scripts/test_slope_layer.html` (38); Österreich (BEV 5 m) offen |
| 4.65 | 2026-12-04 | GeoSphere im Browser geprüft (UX10, UX10a, UX10b): CORS belegt, Wetter mit C-LAEF live sichtbar; Befunde: Nullgradgrenze bei `geosphere_seamless` immer leer, Nowcast-Antwortzeit über dem 4-s-Limit der App |
| 4.64 | 2026-12-04 | Kartenquellen im Browser gemessen (UX6, UX7f): OpenStreetMap, Freemap und basemap.at über `maps.wien.gv.at` und `mapsneu.wien.gv.at` laden; OpenSlopeMap-WMTS aus dem Browser nicht abrufbar; Ergebnisse in DATENQUELLEN |
| 4.63 | 2026-12-04 | Lawinenlage: Test mit aktuellen Berichten im Browser (Euregio, SLF, Kärnten) bestanden: 267 Regionen geladen, Popups und Statusleiste geprüft, keine Fehler; Messung mit headless Chrome über den Browser-Test-Client |
| 4.62 | 2026-12-04 | WEB-T5 umgesetzt: „Entfernung messen ab diesem Punkt“ im Punktinfo-Popup, der nächste Klick zeigt die Luftlinie und eine Linie auf der Karte, „Messung beenden“ entfernt beides; Tests in `scripts/test_point_info_logic.html` und `scripts/test_point_info.html` |
| 4.61 | 2026-12-05 | RI15j: Sonne und Schatten in der Anzeige: Block in der Routenansicht (Datum, Uhrzeit oder Zeitfenster, Zeitzone, Abschnittsliste, Hinweis, Methodenlink), Band im Höhenprofil unter dem der Neigung, Datenstatus-Quelle „Sonne und Schatten“, Palette `--mr-sunshade-*`; Tests `scripts/test_route_sun_view.html` (32) und `scripts/test_routebar.html`; Screenshots, Mobil 320 und Echtgerät offen |
| 4.60 | 2026-12-05 | HN-1: Hangneigung gegen swissALTI3D (2 m) an 5472 Punkten in 16 Schweizer Kacheln geprüft; Freigabeschwelle festgelegt (Recall, Präzision, Kappa, Fläche, ±1 Klasse); Terrain Tiles und Copernicus bestehen nicht, CT-3a blockiert bis zu einer feinen Quelle; Messseite `scripts/spike_hangneigung_ref.html`, Logik `js/slope_reference_logic.js`. |
| 4.59 | 2026-12-04 | Arbeitsliste mit Abhängigkeiten (Abschnitt „Arbeitsliste“) ersetzt den Crunchtime-Abschnitt: CT-Pakete, Gelände-Logik (RI13a, RI14a, RI15f, RI15g, RI15i, RI15j), HN-1, Layer Hangneigung und Sonne und Schatten, Spur-B-Punkte; Digiway-Anfrage zurückgestellt; nur Dokumentation |
| 4.58 | 2026-12-04 | WEB-T4 umgesetzt: „Entfernung zu meinem Standort“ im Punktinfo-Popup (Luftlinie mit Genauigkeit des Standorts, Ortung nur auf Knopfdruck, nicht gespeichert); Tests in `scripts/test_point_info_logic.html` und `scripts/test_point_info.html` |
| 4.57 | 2026-12-04 | Lawinenlage Österreich: neue Quellen `oesterreich` und `kaernten` (Provider mit Ausweichadressen, Tests `test_avalanche_austria.py`), Fußzeile und Landingpage ergänzt; Lizenz der Sammeldatei offen |
| 4.56 | 2026-12-03 | UX7f: basemap.at ausgebaut: Basiskarten „Karte Österreich“ (bmaphidpi) und „Luftbild Österreich“ (Orthofoto 30 cm), Layer „Schummerung Oberfläche“; Quellenangabe in Fußzeile und Landingpage, Tests erweitert |
| 4.55 | 2026-12-03 | UX7d/UX7e Hangneigung zurückgestellt; Übergabedokument `docs/HANGNEIGUNG_UEBERGABE.md` (Stand, Messergebnisse z12–z14, BEV-Dienste ohne Höhenwerte, BigTIFF, Quellen und Lizenzen, Optionen A–D, Startvorlage) |
| 4.54 | 2026-12-03 | UX7d: Messung 1 ausgewertet (5 von 8 Punkten wie swisstopo, Unterschätzung feiner Steilhänge); Recherche BEV 5 m / 1 m und Tirol Laserscan; Messseite 2 `scripts/spike_hangneigung_at.html` |
| 4.53 | 2026-12-03 | UX7d: Spike Hangneigung: Rechenkern `js/slope_logic.js` (Horn, Klassen ab 30°, getestet) und Messseite `scripts/spike_hangneigung.html`; Befund und Entscheidung nach der Messung |
| 4.52.1 | 2026-12-03 | UX10a: Bei Rückfall auf das Standardmodell nennt die Quellenzeile den Grund („Open-Meteo (GeoSphere-Modell nicht verfügbar: …)“), damit er nicht unbemerkt bleibt |
| 4.52 | 2026-12-03 | UX10, UX10a, UX10b: GeoSphere-Quellenentscheidung, Wetter mit Modell C-LAEF über Open-Meteo (Rückfall auf Standardmodell), Nowcast (Niederschlag 3 h) vom Data Hub in Wetterkarte und Punktinfo-Popup; Quelle und Namensnennung in Fußzeile und Landingpage; Tests `test_nowcast.html` u. a.; Messseite `scripts/spike_geosphere.html` |
| 4.51 | 2026-12-02 | UX9: Emojis im Schutzgebiets-Popup durch Liniensymbole ersetzt (Lucide ISC, Tabler MIT, selbst gehostet als `js/icon_set.js`, Farben über Tokens, Hell und Dunkel); Zuordnung in `js/popup_icons.js`, Erzeugung `scripts/build_icons.py` |
| 4.50.1 | 2026-12-02 | Fehlerbehebung: Bei ausgeblendeter linker Spalte sprang der Reiter des rechten Docks an den linken Rand; die Regel gilt jetzt nur für `#aside-toggle`. Test über alle vier Kombinationen in `test_sidebar.html` |
| 4.50 | 2026-12-02 | UX8: metrischer Maßstab oben links unter den Zoomknöpfen (Hell/Dunkel über Tokens), Basiskarten im Kartenmenü untereinander; Test `scripts/test_scale.html` |
| 4.49 | 2026-12-02 | UX7b: Basiskarte „Outdoorkarte“ (Freemap Outdoor, CC-BY-SA 2.0) mit Namensnennung in Kartenquelle, Fußzeile und Landingpage; Rückfrage beim Team vor Veröffentlichung nachzuholen |
| 4.48 | 2026-12-02 | UX7a: Layer „Schummerung Österreich“ (basemap.at Gelände, CC BY 4.0) mit Namensnennung in Kartenquelle, Fußzeile und Landingpage; Tests in `test_layer_names.html`, `test_landing.html` |
| 4.47 | 2026-12-02 | UX6 (Stand 02.12.): OpenSlopeMap (UX7c) zurückgestellt, Spike UX7d „Hangneigung selbst berechnen“ eingeplant; UX6: Quellenentscheidung für weitere Karten (basemap.at Gelände/Oberfläche ja, Freemap und OpenSlopeMap später, Freizeitkarte nein), Belege in DATENQUELLEN, Messseite `scripts/spike_tile_sources.html`; UX7 auf bestätigte Karten angepasst |
| 4.46 | 2026-12-01 | UX5 umgesetzt: Basiskarten „Straßenkarte“ (OpenStreetMap) und „Topokarte“ (OpenTopoMap) vor den Layern, Quellenzeile je Eintrag, „Aktive Layer · N von M“; Tests `scripts/test_layer_names.html` |
| 4.45 | 2026-12-01 | UX4b umgesetzt (WEB-T7): Wetter im Punktinfo-Popup, eine Abfrage je Klick geteilt mit der Wetterkarte, Fehlerzustand wie bisher; Tests `scripts/test_point_info*.html` erweitert |
| 4.44 | 2026-12-01 | UX4a umgesetzt (WEB-T2, WEB-T3): Klick auf die Karte öffnet ein Popup mit Koordinaten und Höhe (Modellhöhe mit Quellenhinweis), Vorrang für Sperrungen, Schutzgebiete, Lawinenlage und Route; Tests `scripts/test_point_info*.html` |
| 4.43 | 2026-12-01 | UX3b umgesetzt: Höhenprofil, Statistik, „Entlang der Route“, Lawinenlage, Wetter und „Meine Routen“ als Abschnitte im Routenmenü (ein- und ausklappbar, wächst nach oben); Karte „Routendetails“ entfällt; Tests in `scripts/test_routebar.html` |
| 4.42 | 2026-12-01 | UX3a umgesetzt: Routenmenü (GPX laden, andere GPX laden, Route entfernen, speichern) als schwebende Karte am unteren Kartenrand ab 1200 px; Karte „Routendetails“ in der Seitenleiste bis UX3b; Tests `scripts/test_routebar.html` |
| 4.41 | 2026-11-29 | UX2c: rechtes Dock (Kartenmenü und Legende) per Reiter an den rechten Rand ausblendbar, getrennter gemerkter Zustand, Tests in `scripts/test_sidebar.html` |
| 4.40 | 2026-11-29 | UX2b: gesamte Seitenleiste per Reiter an den linken Rand einklappbar (ab 1200 px), Zustand in `localStorage`, Tests in `scripts/test_sidebar.html` |
| 4.39 | 2026-11-29 | UX2 umgesetzt: Wetterkarte einklappbar, Suchfeld der Seitenleiste und Listenfilter entfernt, Deckkraft der Seitenleistenkarten per Test abgesichert (`scripts/test_sidebar.html`) |
| 4.38 | 2026-11-27 | UX1 umgesetzt: Leerfläche unter eingeklapptem Kartenmenü entfernt, gemeinsame Popup-Breite erweitert und Sperrungs-Popups auf 420 px Maximalbreite gesetzt; Layouttests ergänzt und erfolgreich |
| 4.37 | 2026-11-27 | Bedienung und Karte: Arbeitsplan UX1–UX10 aus Nutzerbeobachtungen (Fehler, Seitenleiste, Routenmenü, Punktinfo, Karten, Maßstab, Piktogramme, GeoSphere); nur Dokumentation |
| 4.36 | 2026-11-27 | Dokumentation: Landing-Page-Plan und Design-Migrationsplan abgeschlossen und gelöscht; Dauerhaftes in ROADMAP (Landing Experience: bleibende Regeln) und STYLEGUIDE (Regeln für Design-Änderungen) übernommen |
| 4.35 | 2026-11-27 | Dokumentation: Plattform-Landkarte statt vier Statussichten, veraltete Statusangaben in ROADMAP, README, DATENQUELLEN, Plänen und IDEENSAMMLUNG korrigiert, WORKFLOW-Regel zur Landkarte |
| 4.34 | 2026-11-27 | Landing Experience: LP8b (Produkt-Metadaten finalisieren) umgesetzt: canonical, og:url, absolute Bildadressen |
| 4.33 | 2026-11-26 | RI12: Vergleichsseite um Höchstwert in der Umgebung (±100 m) erweitert, erste Messung gegen die echte Copernicus-Datei eingetragen (Gipfel 14 bis 232 m unter der Karte, erwartbar bei 30 m) |
| 4.32 | 2026-11-26 | RI12 erledigt: DEM-Zugriff (`js/dem.js`, `js/dem_tiff.js`, `js/dem_logic.js`), E18 entschieden (eigener Code), Statuseintrag und Lizenzhinweis; RI13 als Nächstes |
| 4.31 | 2026-11-26 | RI11 erledigt: Messlauf im Browser ausgewertet (OpenTopography-Kopie von Copernicus GLO-30 abrufbar, 57,4 MB je Kachel; swissALTI3D 2 m 177 KB je km²; BEV 8,09 GB je Kachel), E7 bestätigt; RI12 freigegeben |
| 4.30 | 2026-11-26 | RI11: Recherche abgeschlossen (swissALTI3D-Lizenz OGD, BEV-Kachelschema und CC BY 4.0, OpenTopography-Bucket), Messseite sucht den OpenTopography-Dateipfad selbst, E7 als Entscheidungsvorlage mit Rückfallregel; Messlauf im Browser und Bestätigung offen |
| 4.29 | 2026-11-17 | RI11: zweite Messung dokumentiert (swissALTI3D-Kachel aus dem Browser abrufbar, OpenTopography-Kopie mit CORS, Pfad offen); E7 weiter offen, BEV ungemessen |
| 4.28 | 2026-11-17 | RI11: erstes Messergebnis im Browser dokumentiert (Copernicus-Direktabruf von AWS scheitert wegen fehlendem CORS (bestätigt), AWS Terrain Tiles funktionieren), Messseite um swissALTI3D-Kachel und Direktlinks erweitert; E7 weiter offen |
| 4.27 | 2026-11-17 | RI11: DEM-Quellenvergleich und Vorschlag für E7 (beste Auflösung je Region, Copernicus als Rückfall, Bewuchs aus Land Cover; E18 Bibliotheksfrage offen) im Route Intelligence Plan, DEM-Eintrag in DATENQUELLEN korrigiert (10 m / CC BY 4.0 nicht belegt), Messseite `scripts/spike_dem_cors.html` außerhalb der Anwendung; Messwerte (CORS, Range, Datenmenge) stehen aus |
| 4.26 | 2026-11-17 | Route Intelligence Plan: Entscheidung E16 (Sonnenstand im eigenen Code, keine Bibliothek) bestätigt, DATENQUELLEN-Notiz zu SunCalc angepasst; nur Dokumentation |
| 4.25 | 2026-11-17 | Route Intelligence Plan: Entscheidung E17 (Zeitbezug der Sonnenanalyse: Nutzer wählt Datum und Uhrzeit) bestätigt; nur Dokumentation |
| 4.24 | 2026-11-16 | Route Intelligence Plan: Geländebedeckung (Land Cover, RI15a–RI15e) und Sonneneinstrahlung/Schatten (RI15f–RI15k) in Stufe 3.3 ergänzt, Entscheidungen E15–E17 offen; nur Dokumentation |
| 4.23 | 2026-11-16 | Route Intelligence: RI10b (Wetter entlang der Route: Anzeige je Stützpunkt auf Knopfdruck, Datenschutzhinweis, Nullgradgrenze neben der Routenhöhe) umgesetzt; Stufe 2.2 damit abgeschlossen |
| 4.22 | 2026-11-16 | Route Intelligence: RI10a (Wetter entlang der Route, Datenzugriff: Stützpunkte, Abruf in einer Abfrage, Zwischenspeicher; Wetterkarte unverändert) umgesetzt |
| 4.21 | 2026-11-15 | Route Intelligence: RI9b (Lawinenlage entlang der Route: Abschnitte mit Stufe nach Höhe, Probleme, Quelle, Regionalhinweis; nur mit archiviertem Bericht geprüft, Saisontest offen) umgesetzt |
| 4.20 | 2026-11-15 | Route Intelligence: RI9a (Lawinenlage entlang der Route als reine Logik: Region je Abschnitt, Stufe nach Höhe der Route) umgesetzt |
| 4.19 | 2026-11-15 | Route Intelligence: RI8 (Schutzgebiete und Sperrungen entlang der Route: Liste mit km-Bereichen, Popup, Hervorhebung auf der Karte; Schnitt um Linien und Punkte erweitert) umgesetzt |
| 4.18 | 2026-11-15 | Route Intelligence: RI7 (räumlicher Schnitt Route × Polygone als reine Logik, Abschnitte von km bis km, Messung an den Schutzgebieten) umgesetzt |
| 4.17 | 2026-11-15 | Route Intelligence: RI6 (lokale Routenverwaltung: speichern, öffnen, umbenennen, als GPX exportieren, löschen; IndexedDB, nichts wird übertragen) umgesetzt |
| 4.16 | 2026-11-15 | Route Intelligence: RI5 (Höhenprofil in der Routenkarte, verbunden mit der Karte) umgesetzt |
| 4.15 | 2026-11-15 | Route Intelligence: RI4 (Routenstatistik aus den GPX-Höhen: Länge, Anstieg/Abstieg mit Hysterese, höchster/tiefster Punkt, Dauer) umgesetzt |
| 4.14 | 2026-11-15 | Route Intelligence: RI3 (GPX laden und auf der Karte anzeigen, lokal im Browser) umgesetzt |
| 4.13 | 2026-11-15 | Dokumentation: README, DATENQUELLEN und ALPINE_RISK_ENGINE mit der ROADMAP abgeglichen (Status DEM/OSM, Phasen, Modulanzahl) |
| 4.13b | 2026-11-15 | Route Intelligence: RI2 (Routenmodell und Geometrie, reine Logik ohne Oberfläche) umgesetzt |
| 4.12 | 2026-11-15 | Route Intelligence: RI1 (GPX-Parser, reine Logik ohne Oberfläche) umgesetzt |
| 4.11 | 2026-11-13 | Route Intelligence: RI0 (Grundsatzentscheidungen E1–E14) bestätigt, GPX nur lokal im Browser, nur Dokumentation |
| 4.10 | 2026-11-13 | Route Intelligence Plan (docs/ROUTE_INTELLIGENCE_PLAN.md) ergänzt, nur Dokumentation |
| 4.9 | 2026-11-13 | Landing Experience: LP1b (Hero Visual & Landing-Hintergrund) umgesetzt |
| 4.8 | 2026-11-04 | Landing Experience: LP8 (SEO & Sharing) umgesetzt |
| 4.7 | 2026-11-04 | Landing Experience: LP7 (Navigation & Unterseiten) umgesetzt |
| 4.6 | 2026-11-04 | Landing Experience: LP6 (Produktvision) umgesetzt |
| 4.5 | 2026-11-04 | Landing Experience: LP5 (Datenquellen & Transparenz) umgesetzt |
| 4.4 | 2026-11-04 | Landing Experience: LP4 (Alpine Risk Intelligence) umgesetzt |
| 4.3 | 2026-11-04 | Landing Experience: LP3 (Aktuelle Informationsquellen) umgesetzt |
| 4.2 | 2026-11-04 | Landing Experience: LP2 (Was ist Mountain Radar?) umgesetzt |
| 4.1 | 2026-11-04 | Landing Experience: LP1 (Hero & Landing-Struktur) umgesetzt, Startseite `index.html`, Anwendung nach `app.html` verschoben |
| 4.0 | 2026-11-03 | Design-Migrationsplan D13 (globale Suche, Phase 1) umgesetzt, Design-Migration D1–D13 abgeschlossen |
| 3.9 | 2026-11-03 | Design-Migrationsplan D12 (gedämpfte Kartenoptik) umgesetzt |
| 3.8 | 2026-11-03 | Design-Migrationsplan D11 (mobiles Layout mit Bottom Sheet, bis 820 px) umgesetzt |
| 3.7 | 2026-11-03 | Design-Migrationsplan D10 (vollflächige Karte, schwebende Karten ab 1200 px) umgesetzt |
| 3.6 | 2026-11-01 | Weather Intelligence Popup (WEB-T7) als geplantes Feature in der Toolbox ergänzt (nur Dokumentation) |
| 3.5 | 2026-11-01 | Design-Migrationsplan D9 (Legendenkarte) umgesetzt |
| 3.4 | 2026-11-01 | Design-Migrationsplan D8c (Sperrungen- und Hinweise-Popups) umgesetzt |
| 3.3 | 2026-10-31 | Design-Migrationsplan D8b (Lawinenlage-Popups) umgesetzt |
| 3.2 | 2026-10-31 | Design-Migrationsplan D8a (Schutzgebiets-Popups) umgesetzt |
| 3.1 | 2026-10-31 | Design-Migrationsplan D7 (Layer-Panel „Intelligence Layers“) umgesetzt |
| 3.0 | 2026-10-31 | Design-Migrationsplan D6 (Seitenleisten-Karten im neuen Stil) umgesetzt |
| 2.9 | 2026-10-31 | Design-Migrationsplan D5 (Datenstatus-Leiste) umgesetzt |
| 2.8 | 2026-10-30 | Design-Migrationsplan D4 (Header als App-Shell) umgesetzt |
| 2.7 | 2026-10-30 | Design-Migrationsplan D3 (gemeinsame Komponenten-CSS) umgesetzt |
| 2.6 | 2026-10-30 | Design-Migrationsplan D2 (Design-Tokens, Inter selbst gehostet) umgesetzt |
| 2.5 | 2026-10-30 | Design-Migrationsplan D1 (Branding, Titel, Favicon) umgesetzt |
| 2.4 | 2026-10-30 | Konsistenzprüfung: Status von DEM, GPX, OSM, Schutzgebiete und Wildlife korrigiert, Branding-Abschnitt, Phasen und Prioritäten abgeglichen |
| 2.3 | 2026-10-30 | Filter Sperrungen & Hinweise im Bedienfeld „Karten & Layer“ |
| 2.2 | 2026-10-29 | Schutzgebiete: Filter, Symbole, Wildlife-Namen |
| 2.1 | 2026-10-29 | Meilenstein „Mehrländriges Lawinenframework“ |
| 2.0 | 2026-10-29 | Konsolidation: Alpine Risk Intelligence Roadmap + Mountain Radar Toolbox integriert |
| 1.0 | 2026-10 | Initial Bergbedingungen Roadmap |
