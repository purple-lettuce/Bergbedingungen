# Anweisungen für Agenten (GitHub Copilot, Claude)

## Woran arbeiten

- Aufgaben stehen ausschließlich in der **Arbeitsliste von `docs/ROADMAP.md`**. Jedes Paket hat Kennung, Status, Abhängigkeiten, Auftrag, Abnahme und Dateien. Nur Pakete umsetzen, deren Abhängigkeiten erledigt sind und die nicht als „blockiert“ oder „Nutzer“ markiert sind.
- **„Bearbeite Paket X“** heißt: genau dieses eine Paket nach `docs/WORKFLOW.md` umsetzen — Abhängigkeiten und Status prüfen, Zweig von aktuellem `main`, Auftrag und Abnahme wörtlich nehmen, nur die Dateien des Pakets ändern, Tests, Dokumentation, ein Pull Request gegen `main`. Nichts umsetzen, was nicht im Auftrag steht; Auffälliges als neues Paket eintragen. Ohne Paketangabe („weiter“, „nächstes Paket“) gilt die Warteschlange der Roadmap-Übersicht (Spalte „Nr.“): das offene Paket mit der kleinsten Nummer, dessen Abhängigkeiten erledigt sind.
- Der Ablauf (Zweig, Tests, Dokumentation, Pull Request, Definition of Done) steht verbindlich in **`docs/WORKFLOW.md`**. Ein Paket, ein Zweig von `main`, ein Pull Request gegen `main`.
- Fehlt eine Entscheidung oder ist der Auftrag unklar: nicht raten, sondern nachfragen und das Paket als blockiert markieren. Keine eigenen To-do-Listen anlegen; neue Aufgaben als Paket in die Arbeitsliste eintragen.
- Den aktuellen Stand je Bereich zeigt die Plattform-Landkarte in der Roadmap. Entscheidungen (E1 bis E31) und Produktregeln stehen ebenfalls dort. Analyseverfahren, Konstanten und feste Hinweistexte stehen in `docs/METHODEN.md`, Datenquellen mit Lizenz in `docs/DATENQUELLEN.md`.
- Für die Pakete `TV-*`, `SUN-1`, `AT-3`, `AT-4`, `RI15h-a/b`, `RI15k` und `RI16` bis `RI19` (Tourverlauf: Zeit entlang der Route, Beschattung, Spuren) zuerst **`docs/TOURVERLAUF.md`** lesen (Zielbild, Architektur, Spur-Vertrag, Begriffe). Es enthält keine Aufgaben; die Pakete stehen nur in der Roadmap. Alle Entscheidungen E20 bis E31 sind bestätigt (Stand 08.12.2026); ein Paket mit einer „vorgeschlagenen“ Entscheidung startet erst nach der Bestätigung durch den Nutzer. Der Tourverlauf gilt zuerst für Österreich (E21).

## Aufbau des Projekts

Statische, deutschsprachige Kartenanwendung ohne Build-Schritt und ohne Paketverwaltung, veröffentlicht über GitHub Pages aus `main` (`https://purple-lettuce.github.io/Bergbedingungen/`).

- `index.html`: Startseite ohne Skripte. `app.html`: Kartenanwendung; lädt Leaflet (selbst gehostet in `vendor/leaflet`) klassisch und danach `js/app.js` als ES-Modul.
- `js/`: ein Modul je Aufgabe; reine Logik (`*_logic.js`, `gpx.js`, `geo.js`, `route_model.js`, `route_stats.js` usw.) ohne DOM und ohne Leaflet, Oberfläche in eigenen Modulen. Die vollständige Liste mit Zuständigkeiten steht in `README.md`, Abschnitt „Aufbau des Programmcodes“.
- `js/map.js` ist die gemeinsame Grenze für Karte, Ebenen, Warnhinweise und `esc`; `js/layers.js` meldet Layer, Filter und Legenden im Bedienfeld „Karten & Layer“ an.
- Daten: Sperrungen (`data/closures.json`, Workflow `update-data.yml`), Schutzgebiete (`data/protected_areas_alps.geojson`, Workflow `update-protected-areas.yml`), Lawinenlage (`data/avalanche/`, Workflow `update-avalanche.yml`, Provider in `scripts/avalanche_providers.py`, Architektur in `docs/AVALANCHE_ARCHITECTURE.md`). Live aus dem Browser: Open-Meteo (Wetter), GeoSphere (Nowcast), Höhenmodell (Copernicus über OpenTopography, Terrain Tiles), swisstopo (Hangneigung, Sonne und Schatten Schweiz), BRouter und OSRM der FOSSGIS (Routing im Tourenplaner). Lizenzen, Abrufe und Grenzen: `docs/DATENQUELLEN.md`.

## Befehle

- Lokaler Server im Repository-Stamm: `python -m http.server 8000`, dann `http://localhost:8000/app.html`. Nie als `file://` öffnen (ES-Module, Daten).
- JavaScript-Tests: `python scripts/run_js_tests.py --require-browser` (braucht Chrome, Chromium oder Edge; einzelne Seiten als Argument, z. B. `python scripts/run_js_tests.py --require-browser test_planner.html`). Testseiten sind `scripts/test_*.html` und stehen in `PAGES` in `scripts/run_js_tests.py`; der Pflichtlauf sperrt das Netz und muss grün sein. Prüfungen gegen echte Dienste stehen nur in `scripts/test_live_*.html` (`LIVE_PAGES`) und laufen mit `--live`; Abweichungen sind Befunde, die als Paket in die Arbeitsliste kommen.
- Python-Tests der Datenpipeline: `python scripts/test_avalanche_model.py`, `test_fetch_avalanche.py`, `test_avalanche_framework.py`, `test_avalanche_austria.py`, `test_build_geojson.py`, `test_geo_simplify.py`, `test_fetch_wildlife.py`.
- Datenskripte (`scripts/fetch_*.py`, `scripts/build_geojson.py`) machen Netzabrufe und laufen normalerweise nur in den GitHub-Workflows.

## Regeln im Code

- Keine Abhängigkeiten außer dem selbst gehosteten Leaflet und Browser-APIs; keine externen Ressourcen ohne Self-Hosting (Entscheidung E14).
- Relative ES-Modul-Importe. GeoJSON ist Länge/Breite, Leaflet Breite/Länge.
- Texte aus Daten oder Dateien nur über `textContent` oder `esc()` (aus `js/html.js` bzw. `js/map.js`) in die Seite.
- Nur reale Werte: fehlende Werte sind `null` bzw. „unbekannt“, nie 0 oder geschätzt. Keine Bewertungswörter („sicher“, „gefährlich“), keine Empfehlungen.
- Oberfläche nur mit Tokens (`--mr-*`) und Komponenten (`.mr-*`) aus `docs/STYLEGUIDE.md`; hell und dunkel; Touch-Ziele ab 44 px; Lawinen- und Warnfarben nie ändern.
- Python-Skripte nutzen nur die Standardbibliothek, Pfade relativ zum Skript, UTF-8.
- Keine temporären Dateien, Debug-Seiten oder Vorher-Nachher-Screenshots committen; Screenshots gehören in den Pull Request.
