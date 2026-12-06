# Mountain Radar

ALPINE RISK INTELLIGENCE

Know before you go.

Technischer Projektname (Repository):
Bergbedingungen

# 🏔️ Mountain Radar Roadmap

> Version: siehe Versionshistorie am Ende
>
> Letzte Aktualisierung: 05.12.2026
>
> Dieses Dokument ist die **Landkarte** von Mountain Radar: Es zeigt, welche Bereiche es gibt, was in jedem Bereich fertig ist und wo es weitergeht. Der Stand steht an genau einer Stelle, in der **Plattform-Landkarte** (unten); „Kernmodule“, Phasen und Checkliste verweisen darauf und führen keinen eigenen Status. Detailpläne (z. B. ROUTE_INTELLIGENCE_PLAN.md) sind Arbeitsdokumente für die Umsetzung und können nach Abschluss gelöscht werden; was daraus dauerhaft gilt, steht in dieser Roadmap, in DATENQUELLEN.md oder STYLEGUIDE.md.
>
> Technische Details, Datenquellen und APIs sind in DATENQUELLEN.md dokumentiert.

---

## Branding

- **Mountain Radar** ist der offizielle Produktname (Claim: ALPINE RISK INTELLIGENCE, Slogan: „Know before you go.“).
- **Bergbedingungen** ist der technische Projektname (Repository). Das Rebranding ist in der Dokumentation vollzogen (README, ROADMAP, DATENQUELLEN, STYLEGUIDE).
- In der Anwendung tritt der Produktname „Mountain Radar“ auf (Seitentitel, Meta-Beschreibung, Header, Favicon; Design-Migration D1 erledigt). Weitere Design-Schritte gehören zum Arbeitspaket „Design & Branding“ (siehe Plattform-Landkarte, Zeile „Design & Branding“). Die Design-Migration wurde in kleinen PRs (D1–D13) umgesetzt; der Plan ist abgeschlossen und gelöscht, die bleibenden Regeln stehen im STYLEGUIDE („Regeln für Design-Änderungen“).
- Das visuelle Design System (Farben, Typografie, Komponenten) ist in STYLEGUIDE.md beschrieben. Die Umsetzung in der Oberfläche ist noch nicht abgeschlossen.

---

## Dokumentationsregel

Nach Abschluss eines Arbeitspakets müssen folgende Dokumente geprüft werden (Ablauf: docs/WORKFLOW.md):

- ROADMAP.md (dieses Dokument): Plattform-Landkarte und Checkliste
- DATENQUELLEN.md
- IDEENSAMMLUNG.md
- README.md
- STYLEGUIDE.md

Die Dokumentation ist die maßgebliche Quelle für den Projektstatus.

---

# Vision

Mountain Radar entwickelt sich von einer Kartenanwendung zu einem digitalen Tourenassistenten für den Alpenraum.

Die langfristige Mission ist **ALPINE RISK INTELLIGENCE**: Ein Nutzer lädt einen GPX Track hoch oder plant eine Route. Mountain Radar analysiert über 14 verschiedene Risikofaktoren und erstellt daraus eine evidenzbasierte Risikobewertung mit konkreten Warnungen und Empfehlungen.

**Zentrale Frage für den Nutzer:**
> "Wenn ich diese Tour morgen gehe, worauf muss ich achten?"

---

# Produktphilosophie

## Daten vor KI

Die Qualität der Daten hat höchste Priorität.

Neue Datenquellen werden zuerst vollständig integriert, bevor KI-Funktionen entwickelt werden.

Die KI soll bestehende Daten interpretieren und verständlich aufbereiten, nicht ersetzen.

---

## Nutzernutzen vor Komplexität

Neue Funktionen werden vorrangig umgesetzt, wenn sie Bergsportlern einen direkten Mehrwert liefern.

---

## Qualität vor Geschwindigkeit

Lieber wenige, zuverlässige Datenquellen vollständig integrieren als viele halb funktionierende Features bereitstellen.

---

## Karte als zentrale Arbeitsfläche

Die Karte bleibt das Herzstück der Anwendung.

Neue Funktionen sollen möglichst als Layer oder Kartenanalyse eingebunden werden.

---

# Plattform-Landkarte

Stand: 06.12.2026 (Abschluss der Crunchtime). Dies ist die einzige Stelle mit dem aktuellen Stand je Bereich. Nach jedem Arbeitspaket wird die Zeile des betroffenen Bereichs aktualisiert (docs/WORKFLOW.md).

| Bereich | Stand heute | Als Nächstes | Detail |
|---|---|---|---|
| **Kartenebenen** (Schutzgebiete, Wildlife, Sperrungen & Hinweise) | Umgesetzt: Layer, Legende, Filter nach Typ, Popups mit Regeln und Wildlife-Symbolen, globale Suche (Phase 1, nur vorhandene Daten), Hangneigung als Layer für die Schweiz (CT-3a: swissALTI3D 2 m, ab Zoomstufe 15, Modellhinweis, nur Schweiz), Sonne und Schatten als Layer für die Schweiz (CT-3b: berechnete Schattenfläche im Browser, Raster 20 m, Eigenschatten ohne Fernschatten, ab Zoomstufe 15) | Ausgesetztheitskarte (DIGIWAY) als Layer nach Lizenzklärung; Hangneigung für Österreich (BEV 5 m, Messung steht aus); Wildlife-Darstellung verbessern; Suche Phase 2 (Geocoding, eigenes Paket); Risikomodule (Phase 3) | DATENQUELLEN, WILDLIFE_ANALYSE |
| **Lawinenlage** | Umgesetzt für Euregio, Schweiz und Kärnten (Provider-Framework, Popup, Layer); mit aktuellen Berichten im Browser geprüft (04.12.2026) | Standard-Sichtbarkeit der Ebene (Entscheidung Nutzer); weitere Länder als Provider (Phase 4) | AVALANCHE_ARCHITECTURE, LAWINENLAGE_ANALYSE |
| **Route Intelligence, Ebene 2: eigene Route** | Umgesetzt (RI1–RI10): GPX lokal laden, Karte, Statistik, Höhenprofil, Routenverwaltung im Browser, Schutzgebiete, Sperrungen, Lawinenlage und Wetter entlang der Route; Routenansicht als Vollbreiten-Panel mit Befund-Zusammenfassung (CT-2); Tourenplaner (TP-1, 05.12.2026): Route per Klick planen mit Routing auf Wegen (BRouter, Ersatz OSRM/FOSSGIS) oder Luftlinie (Höhen aus dem Höhenmodell), Punkte ziehen, einfügen, entfernen, Rückgängig/Wiederholen, dieselbe Auswertung wie für eine Datei, Speichern, GPX-Download mit Planung, „Weiter planen“; im Browser mit echtem Routing geprüft (Igls–Patscherkofel) | Saisontest der Lawinenanzeige (RI9b); Wegschwierigkeit (sac_scale, OSM) zurückgestellt; Planer: Echtgerät (Touch-Ziehen), Routingprofil-Auswahl (z. B. Skitour) als eigenes Paket | ROUTE_INTELLIGENCE_PLAN |
| **Wetter** | Wetter am Punkt (Open-Meteo, WEB-T1; im Klick-Popup seit UX4b, WEB-T7) und Wetter entlang der Route (RI10) | GeoSphere (Phase 2) | DATENQUELLEN |
| **Route Intelligence, Ebene 3: Gelände** | DEM-Quelle entschieden (RI11), DEM-Zugriff umgesetzt (RI12: Höhe an einem Punkt, Copernicus GLO-30 über OpenTopography, Terrain Tiles als Ersatz) und RI13a umgesetzt, RI13b Anzeige umgesetzt (Klassen je Abschnitt in der Routenansicht und als Band im Höhenprofil, Berechnung auf Knopfdruck, mit Quelle, Auflösung und Hinweis zu Untergrenzen); RI14a (Exposition als Logik, acht Sektoren und Azimut, noch ohne Anzeige) umgesetzt; Sonnenstand als Logik umgesetzt (RI15f: Azimut, Höhe, Auf- und Untergang, ohne Anzeige); Hangbesonnung als Logik umgesetzt (RI15g, Eigenschatten ohne Fernschatten, ohne Anzeige); Sonne und Schatten entlang der Route umgesetzt (RI15i Logik, RI15j Anzeige: Block in der Routenansicht und Band im Höhenprofil, berechnete Besonnung ohne Bewölkung und ohne Fernschatten, Zeitzone sichtbar); HN-1: Hangneigung gegen swissALTI3D geprüft; mit Terrain Tiles und Copernicus nicht für einen Kartenlayer freigegeben (unterschätzt steile Hänge um 3 bis 17°); Sonne und Schatten als Kartenlayer für die Schweiz umgesetzt (CT-3b) | RI14b Anzeige der Exposition, RI15 Gelände im Profil; Steigung als Kartenlayer: Schweiz umgesetzt (CT-3a), Österreich mit BEV 5 m nach Messung; danach Land Cover (RI15a–e) und Sonne/Schatten (RI15g–k); swissALTI3D (Schweiz) und BEV (Österreich, nachrangig) als bessere Quelle je Region | ROUTE_INTELLIGENCE_PLAN |
| **Route Intelligence, Ebene 4 / Alpine Risk Engine** | Konzept (Design); Befund-Zusammenfassung oben in der Routenansicht umgesetzt (Vorstufe aus Stufe 2.2, CT-2; Befundmodell und Befundliste RI16/RI17 offen) | Befundmodell und Befundliste (RI16, RI17) mit Befundmarkern auf der Karte, Orchestrierung (RI18, interne Vorstufe „Alpha“ ohne Oberfläche); erst mit Befundliste die Engine „Beta“ (Phase 3); GA Phase 5 | ROUTE_INTELLIGENCE_PLAN, ALPINE_RISK_ENGINE |
| **Mountain Radar Toolbox** | Website: Wetter, Koordinaten, Höhe und Entfernung zum Standort und zwischen zwei Punkten am Punkt (UX4a, WEB-T4, WEB-T5); Mobile: Zukunft | Website-Werkzeug WEB-T6 (Phase 1; WEB-T2 bis T5 und T7 umgesetzt), Mobile MOB-T1 bis T6 (Phase 4–5) | Abschnitt Toolbox, DATENQUELLEN |
| **Design & Branding** | Design-Migration D1–D13 abgeschlossen (Branding, Tokens, Komponenten, Header, Statusleiste, Karten, Popups, Layout, mobil, Suche) | Weitere Design-Schritte nur mit neuem Arbeitspaket | STYLEGUIDE |
| **Bedienung und Karte** | UX1, UX2, UX2b, UX2c, UX3a, UX3b, UX4a, UX4b, UX5, UX6, UX7a, UX7b, UX8, UX9, UX10, UX10a und UX10b umgesetzt (Kartenquellen entschieden: basemap.at Gelände und Freemap eingebaut, OpenSlopeMap zurückgestellt, Freizeitkarte nein): Kartenmenü mit „Basiskarte“ (Straßenkarte, Topokarte) vor den Layern und Quellenzeile je Eintrag, Klick auf die Karte zeigt Koordinaten, Höhe und Wetter im Popup, Routenmenü mit Höhenprofil und allen Routenblöcken am unteren Kartenrand (ab 1200 px), Seitenleiste links sowie Kartenmenü und Legende rechts ab 1200 px an den Rand einklappbar, eingeklapptes Kartenmenü ohne Leerfläche, breiteres Sperrungs-Popup, Wetterkarte einklappbar, Suchfeld der Seitenleiste entfernt (globale Suche im Header genügt) | UX7d Spike Hangneigung berechnen, UX9 Piktogramme, UX10 GeoSphere | BEDIENUNG_PLAN |
| **Landing Experience** | LP1–LP8b erledigt: Startseite mit Erklärung, Quellen, Vision, Navigation, SEO, absolute Metadaten (öffentliche Adresse GitHub Pages); LP-1: Texte an RI1–RI10 angepasst, eigene Route (GPX laden, Karte, Höhenprofil, Informationen entlang der Strecke) als verfügbar benannt | Texte nach RI13b, RI16/RI17 und weiteren ausgelieferten Funktionen erneut anpassen (RI-L); Sharing-Vorschau mit Debugger prüfen | Checkliste, Abschnitt „Landing Experience“ |
| **Daten und Infrastruktur** | DTP, Closures, Euregio, SLF, Open-Meteo, OSM-Kacheln produktiv; Routing über BRouter und OSRM (FOSSGIS) für den Tourenplaner (TP-1, Browser-Abruf, CORS gemessen 05.12.2026) | OSM Overpass, Basemap.at, GeoSphere; Unfalllayer, Unfall-Heatmap, Digiway Absturzrisiko (Recherche und Konzept, Phase 3) | DATENQUELLEN |
| **Mobile App, PWA, Offline** | Zukunft | Nach Phase 4 | – |

---

# 🧭 Arbeitsliste

Dies ist der Fahrplan für die Umsetzung. Die Pakete stehen in Abhängigkeitsreihenfolge, von oben nach unten. Zeitfenster der Crunchtime: rund drei Tage ab 04.12.2026. Keine neuen Datenquellen.

**Crunchtime abgeschlossen am 06.12.2026.** Erledigt: CT-1, CT-2, CT-3a, RI13a, RI13b, RI14a, RI15f, RI15g, RI15i, RI15j, HN-1, LA-1, LP-1, WEB-T4, WEB-T5; dazu außerhalb der Liste TP-1 (Tourenplaner). Umgesetzt mit offenem Rest: CT-3b (Messung auf einem echten Handy). Offen und ab jetzt im normalen Ablauf nach docs/WORKFLOW.md (ein Paket, ein Pull Request gegen `main`): PF-1, QA-1, DEMO-1 (Nutzer), AT-1 (wartet auf die Lizenzbestätigung des BEV). Der Integrationszweig `crunchtime` ist vollständig in `feature/tourenplaner` enthalten; mit dessen Merge nach `main` ist alles in `main`. Die Agenten-Skripte bleiben für eine spätere Crunchtime (docs/AGENTEN_WORKFLOW.md).

**Regeln für Agenten und Entwickler**

- Ein Paket startet erst, wenn alle Pakete unter „Abhängig von“ den Status *erledigt* haben.
- Pakete ohne offene Abhängigkeit dürfen gleichzeitig laufen. Pakete, die dieselben Dateien ändern, laufen nie gleichzeitig (Feld „Dateien“).
- Die Abnahme ist verbindlich. *Erledigt* heißt: Abnahme erfüllt, Tests grün (JavaScript mit `python scripts/run_js_tests.py --require-browser`, betroffene Python-Tests) und Dokumentation nach docs/WORKFLOW.md.
- Kann ein Paket nicht abgeschlossen werden (fehlende Entscheidung, fehlende Daten), bekommt es den Status *blockiert* mit Begründung. Nachfolger warten dann.

**Nach der Crunchtime offen:** PF-1, QA-1, DEMO-1, AT-1 (siehe oben).

## Übersicht

| Nr. | Paket | Abhängig von |
|---|---|---|
| 1 | CT-1 Fehler „Entlang der Route“ (erledigt) | – |
| 2 | RI13a Steigung aus dem Höhenmodell (erledigt) | RI12 (erledigt) |
| 3 | RI15f Sonnenstand (erledigt) | – |
| 4 | LA-1 Lawinenlage-Test mit aktuellen Berichten (erledigt 04.12.2026) | – |
| 5 | PF-1 Performance messen (offen, nach der Crunchtime) | – |
| 6 | LP-1 Landing-Texte (erledigt) | – |
| 7 | WEB-T4 Entfernung zum Standort (erledigt) | Merge nach main (erledigt) |
| 8 | CT-2 Vollbreiten-Panel mit Befund-Zusammenfassung (erledigt) | CT-1 |
| 9 | RI13b Steigung in Liste und Profil (erledigt) | RI13a, CT-2 |
| 10 | HN-1 Hangneigung gegen Referenzwerte prüfen (erledigt) | RI13a |
| 11 | RI14a Exposition aus dem Höhenmodell (erledigt) | RI13a |
| 12 | CT-3a Kartenlayer Hangneigung (erledigt) | RI13a, HN-1, CT-2 |
| 13 | RI15g Hangbesonnung (Eigenschatten) (erledigt) | RI15f, RI13a, RI14a |
| 14 | RI15i Sonne und Schatten entlang der Route (Logik) (erledigt) | RI15f, RI15g, RI2 |
| 15 | RI15j Sonne und Schatten in der Anzeige (erledigt) | RI15i, RI5, CT-2 |
| 16 | CT-3b Kartenlayer Sonne und Schatten (umgesetzt, Handy-Messung offen) | RI15i, RI15j, Entscheidung 05.12.2026 |
| 17 | WEB-T5 Entfernung zwischen zwei Punkten | WEB-T4 (gemergt) (erledigt) |
| 18 | DEMO-1 Demo-Ablauf mit Rückfall (Nutzer, offen) | CT-2, LA-1, PF-1 |
| 19 | AT-1 BEV-Höhenquelle für Österreich: Messung und Lizenz (offen) | Lizenzbestätigung BEV (Nutzer) |
| 20 | QA-1 Testsuite-Befunde klären (offen) | – |
| 21 | TP-1 Tourenplaner (erledigt, Merge nach main durch den Nutzer) | RI1–RI10, CT-2 (erledigt) |

## Pakete

### CT-1 Fehler „Entlang der Route“ beheben
- **Status:** erledigt (in `main`; Zeile „Datenbestand gesamt“, Anzahl nur bei Treffern)
- **Abhängig von:** –
- **Auftrag:** Der Abschnitt „Entlang der Route“ nennt die Gesamtzahlen des Datenbestands (z. B. „Schutzgebiete: 2.551 Gebiete“). Er soll nur Treffer auf der Route nennen. Der Gesamtbestand mit Datenstand steht in einer eigenen Zeile „Datenbestand gesamt“.
- **Abnahme:** Ohne Treffer steht „Keine Überschneidung mit der Route.“ Eine Anzahl erscheint nur bei Treffern. Gesamtzahl und Stand nur in „Datenbestand gesamt“. Tests `scripts/test_route_context*.html` angepasst und grün.
- **Dateien:** `js/route_context_logic.js` (`standText`, `summarize`), `js/route_context.js`, `scripts/test_route_context*.html`

### RI13a Steigung aus dem Höhenmodell (Logik)
- **Status:** RI13a – Steigung aus dem Höhenmodell (Logik): umgesetzt. js/route_slope_logic.js (routeSlope: Hangneigung je Probe aus 3x3-Fenster mit 30 m Schritt, Horn-Verfahren über slope_logic.js; Mittel, Maximum und Ort je Abschnitt; fehlende Höhe ist unbekannt statt 0), Tests in scripts/test_route_slope_logic.html. Anzeige folgt mit RI13b.
- **Abhängig von:** RI12 (erledigt)
- **Auftrag:** Neigung je Punkt aus dem DEM, aus dem Umfeld des Punktes (nicht aus der GPX-Linie). Je Abschnitt Mittel und Maximum. Methode dokumentieren (Fenstergröße, Unterschied Wegneigung und Hangneigung). Den Rechenkern `js/slope_logic.js` aus UX7d prüfen und wiederverwenden, falls er passt.
- **Abnahme:** Reine Logik mit Tests. Methode in `docs/ROUTE_INTELLIGENCE_PLAN.md` (RI13) dokumentiert.
- **Dateien:** `js/dem.js` (Nutzung), `js/slope_logic.js`, neues Logikmodul für die Route, Test

### RI15f Sonnenstand (Logik)
- **Status:** erledigt (Modul js/sun_logic.js, Testseite scripts/test_sun_logic.html, 22 Tests grün)
- **Abhängig von:** –
- **Auftrag:** Sonnenstand (Azimut und Höhe, Auf- und Untergang) für Datum, Uhrzeit und Ort. Eigener Code, keine Bibliothek (Entscheidung E16). Grundlage für RI15g und RI15i.
- **Abnahme:** Tests gegen Referenzwerte, die im Test benannt sind. Keine DOM-Abhängigkeit.
- **Dateien:** neues Modul `js/sun_logic.js`, Test

### LA-1 Lawinenlage-Test mit aktuellen Berichten
- **Status:** erledigt am 04.12.2026: Euregio, SLF und Kärnten mit aktuellen Berichten im Browser geprüft (267 Regionen, Popups, Statusleiste, keine Fehler; Versionshistorie 4.63, Landkarte Zeile Lawinenlage). Offen geblieben und eigene Punkte: Standard-Sichtbarkeit der Ebene (Entscheidung Nutzer), Salzburg, Steiermark, Oberösterreich und Vorarlberg (Lizenz der Sammeldatei in Klärung).
- **Abhängig von:** –
- **Auftrag:** Lawinenlage im Browser mit aktuellen Berichten prüfen: Euregio, SLF, Österreich (Salzburg, Steiermark, Oberösterreich, Vorarlberg, Kärnten). Abruf, Popup und Anzeige entlang der Route (RI9b).
- **Abnahme:** Ergebnis je Quelle mit Datum, Stand und Befund (in Ordnung oder Abweichung). Abweichungen als eigene Befunde beschreiben. Ergebnis in der Plattform-Landkarte (Zeile Lawinenlage) festgehalten.
- **Dateien:** `docs/ROADMAP.md`. Code nur ändern, wenn ein Befund es verlangt, und dann als eigenes Paket.

### PF-1 Performance messen
- **Status:** offen, nach der Crunchtime im normalen Ablauf. Ein Entwurf des Messskripts (`scripts/measure_performance.py`, CDP-Client, ungeprüft, ohne Ergebnisse) liegt nur im Agenten-Arbeitsordner `D:\Bergbedingungen-wt\pf-1` und ist dort auf `ap/pf-1` als Entwurf gesichert.
- **Abhängig von:** –
- **Auftrag:** `app.html` mit Lighthouse oder dem CDP-Client messen, Desktop und mobile Emulation. Dazu die Größe der beim Start geladenen Dateien.
- **Abnahme:** Zahlen (LCP, Gesamtgewicht, Anzahl Requests) in der Roadmap eingetragen. Keine Optimierung in diesem Paket; Befunde als eigene Pakete vorschlagen.
- **Dateien:** `docs/ROADMAP.md`

### LP-1 Landing-Texte an die gezeigten Funktionen anpassen
- **Status:** umgesetzt auf `ap/lp-2` (Texte der Startseite an ausgelieferte Funktionen angepasst: Block „Heute verfügbar: deine eigene Route“, GPX-Analyse und Terrain Intelligence als Ziele präzisiert, überzogene Tour-Aussagen entfernt; `test_landing.html` 199 grün); Sharing-Vorschau mit Debugger nach Deploy durch den Nutzer
- **Abhängig von:** –
- **Auftrag:** Die Texte der Startseite (RI-L) müssen zu den ausgelieferten Funktionen passen. Keine Aussage über Befunde, die es noch nicht gibt.
- **Abnahme:** `scripts/test_landing.html` grün. Jede Aussage lässt sich auf eine ausgelieferte Funktion zurückführen. Vorschau mit dem Sharing-Debugger nach dem Deploy durch den Nutzer.
- **Dateien:** `index.html`, `scripts/test_landing.html`

### WEB-T4 Entfernung zum Standort
- **Status:** erledigt (in `main`)
- **Abhängig von:** –

### CT-2 Routenansicht als Vollbreiten-Panel mit Befund-Zusammenfassung
- **Status:** umgesetzt, im Review: Vollbreiten-Panel ab 1200 px mit geladener Route (Höhenprofil, Befund-Zusammenfassung „Was erwartet mich?“, Blöcke als Text im Raster; Höhe höchstens 55 % der Karte, scrollbar). Zusammenfassung nur aus vorhandenen Ergebnissen (Schutzgebiete, Sperrungen, Lawinenlage, Wetter) mit Abschnitt in km, Quelle und Stand; nicht geladene Quellen werden genannt; keine Bewertung, keine Empfehlung. Unter 1200 px unverändert. Neu: js/route_summary.js, js/route_summary_logic.js, scripts/test_route_summary_logic.html; geändert: route_bar.js, route.js, route_context.js, route_avalanche_view.js, route_weather_view.js, app.html, style.css, scripts/test_routebar.html.
- **Abhängig von:** CT-1
- **Auftrag:** Ab 1200 px Breite kommt die geladene Tour von unten über die ganze Bildschirmbreite. Oben das Höhenprofil, darunter die Befund-Zusammenfassung „Was erwartet mich?“, darunter die Blöcke als Text (Statistik, Entlang der Route, Lawinenlage, Wetter, Meine Routen). Die Zusammenfassung nutzt nur vorhandene Ergebnisse (Schutzgebiete, Sperrungen, Lawinenlage, Wetter). Jeder Eintrag nennt Abschnitt in km, Quelle und Stand. Keine neue Bewertung, keine Empfehlung (Vorstufe von RI16 und RI17).
- **Abnahme:** Panel über die ganze Breite ab 1200 px, Höhe begrenzt und scrollbar. Reihenfolge oben nach unten wie beschrieben. Ohne Ergebnisse ein klarer Hinweis; nicht geladene Quellen werden genannt. Unter 1200 px bleibt das Bottom-Sheet unverändert. Gestaltung nach STYLEGUIDE, Hell und Dunkel. Tests `scripts/test_routebar.html`, `scripts/test_sheet_logic.html`, `scripts/test_layout.html` grün, neue Tests für die Zusammenfassung.
- **Dateien:** `js/route_bar.js`, `js/route_avalanche_view.js`, `js/route_weather_view.js`, `js/route_context.js`, Stylesheet der Routenansicht

### RI13b Steigung in Liste und Profil (Anzeige)
- **Status:** umgesetzt (Runde 1, im Review): Block "Steigung entlang der Route" in der Routenansicht (Knopf, Berechnung erst auf Klick über routeSlope/dem.js; Klassen unter 30°, 30° bis 35°, 35° bis 40°, über 40° je Abschnitt nach der steilsten Probe, Mittel, Anteile je Klasse, unbekannt statt flach) und Band der Klassen mit Legende und Hang-Anzeige im Höhenprofil; Quelle, Auflösung, Genauigkeitshinweis (Klassen sind Untergrenzen, HN-1) und Methodenlink sichtbar. Neu: js/route_slope_view_logic.js, js/route_slope_view.js, scripts/test_route_slope_view.html (19); geändert: elevation_profile.js, route.js, app.html, style.css, scripts/test_routebar.html
- **Abhängig von:** RI13a, CT-2
- **Auftrag:** Klassen (unter 30°, 30° bis 35°, 35° bis 40°, über 40°) je Abschnitt in der Routenansicht und im Höhenprofil, mit Quelle und Auflösung.
- **Abnahme:** Anzeige in Routenansicht und Profil getestet. Quelle sichtbar, Methode verlinkt.
- **Dateien:** `js/route_bar.js` (Block), `js/elevation_profile.js`

### HN-1 Hangneigung gegen Referenzwerte prüfen
- **Status:** erledigt (Messung 05.12.2026). Hangneigung aus RI13a gegen swissALTI3D (2 m) an 5472 Punkten in 16 Schweizer Kacheln geprüft. Freigabeschwelle festgelegt (fünf Bedingungen ab 30°). AWS Terrain Tiles und Copernicus GLO-30 bestehen nicht (Recall 0,52 bzw. 0,65, Fläche 0,63 bzw. 0,76 der Referenz). Eine 2-m-Quelle mit Fenster 20 m oder kleiner besteht (Recall 0,84, Kappa 0,80). Messseite `scripts/spike_hangneigung_ref.html`, Logik `js/slope_reference_logic.js`, Tests `scripts/test_slope_reference_logic.html`.
- **Abhängig von:** RI13a
- **Auftrag:** Die Hangneigung aus RI13a gegen Referenzwerte prüfen (Messungen aus UX7d, Vergleich mit swisstopo). Abweichungen je Klasse dokumentieren und eine Schwelle für die Freigabe als Layer festlegen.
- **Abnahme:** Ergebnis mit Zahlen in `docs/ROUTE_INTELLIGENCE_PLAN.md` (RI13) und `docs/HANGNEIGUNG_UEBERGABE.md`. Ohne bestandene Schwelle startet CT-3a nicht.
- **Dateien:** Dokumentation, ggf. `scripts/spike_hangneigung*.html`

### RI14a Exposition aus dem Höhenmodell (Logik)
- **Status:** RI14a – Exposition aus dem Höhenmodell (Logik): umgesetzt. js/route_aspect_logic.js (routeAspect: Exposition je Probe aus 3x3-Fenster mit 30 m Schritt, Horn-Verfahren; acht Sektoren, unter 5° Neigung 'flach', Azimut in Grad als Eingang für RI15g; je Abschnitt Zählung je Sektor und vorherrschender Sektor; fehlende Höhe ist unbekannt statt flach), Tests in scripts/test_route_aspect_logic.html (16). Anzeige folgt mit RI14b.
- **Abhängig von:** RI13a (erledigt)
- **Auftrag:** Exposition je Punkt in acht Sektoren, bei flachem Gelände „flach“. Der Azimut in Grad dient als Eingang für RI15g.
- **Abnahme:** Reine Logik mit Tests; Methode in `docs/ROUTE_INTELLIGENCE_PLAN.md` (RI14) dokumentiert.
- **Dateien:** `js/route_aspect_logic.js`, `js/route_slope_logic.js` (Nutzung), `js/slope_logic.js` (Nutzung), Test

### CT-3a Kartenlayer Hangneigung
- **Status:** umgesetzt (Runde 1, im Review): Layer 'Hangneigung Schweiz' im Bedienfeld 'Karten & Layer' mit Legende in den Klassen aus RI13b (unter 30° nicht eingefärbt, 30° bis 35°, 35° bis 40°, über 40°). Höhenquelle swisstopo swissALTI3D (2 m, nur Schweiz; Entscheidung 05.12.2026), Fenster 20 m, Horn, LV95 wie in HN-1 (Recall 0,84, Präzision 0,90, Kappa 0,80). Außerhalb der Schweiz kein Inhalt und keine Anfrage, ein Hinweis nennt den Geltungsbereich. Ab Zoomstufe 15 (Zoom 14 am Desktop brauchte etwa 100 Kacheln zu je etwa 1 MB). Modellhinweis im Layer, in der Legende und in der Statusleiste. Vergleich mit der swisstopo-Ebene 'Hangneigung ab 30°' bei Zoom 15: Recall 0,96 bis 0,97, Präzision 0,91 bis 0,96. Neu: js/slope_layer_logic.js, js/slope_layer_data.js, js/slope_layer.js, js/slope_legend.js, scripts/test_slope_layer.html (38); geändert: layers.js, app.js, status_bar.js, style.css, app.html, test_layer_names.html. Offen: Echtgerät (Touch), Österreich (BEV 5 m, Messung steht aus).
- **Abhängig von:** RI13a, HN-1, CT-2
- **Auftrag:** Hangneigung als Layer auf der Karte, schaltbar im Bedienfeld „Karten & Layer“, mit Legende in den Klassen aus RI13b.
- **Abnahme:** Modellhinweis im Layer und in der Legende. Layer nur mit bestandener Schwelle aus HN-1. Hell und Dunkel, Touch-Ziele ab 44 px. Tests grün.
- **Dateien:** neues Layer-Modul, `js/layers.js` (Registrierung), `js/layer_panel.js` (Legende)

### RI15g Hangbesonnung (Eigenschatten)
- **Status:** RI15g – Hangbesonnung (Eigenschatten, Logik): umgesetzt. js/slope_sun_logic.js (slopeSunAt, slopeSunDay: Besonnungszeiträume, erste und letzte Besonnung, Dauer je Sonnentag aus Neigung und Hangrichtung nach RI13a/RI14a und Sonnenstand RI15f; Pflichtfeld horizon: 'none' (ohne Fernschatten); flach: nur Sonnenhöhe; geneigt ohne Hangrichtung ist unbekannt), js/sun_logic.js (incidenceAngle), Tests in scripts/test_slope_sun_logic.html (29, analytische Referenzfälle Süd-, Nord-, Ost-, West-, Südwand, flach, Polar). Keine Anzeige.
- **Abhängig von:** RI15f, RI13a, RI14a (erledigt)
- **Auftrag:** Sonne gegen Neigung und Exposition je Punkt, Eigenschatten.
- **Abnahme:** Tests mit Referenzfällen (Südhang, Nordhang, flach).
- **Dateien:** `js/slope_sun_logic.js` (neu), `js/sun_logic.js` (incidenceAngle)

### RI15i Sonne und Schatten entlang der Route (Logik)
- **Status:** RI15i – Sonne und Schatten entlang der Route (Logik): umgesetzt. js/route_sun_logic.js (routeSun, sunFromAspect: je Abschnitt Zustand zum Zeitpunkt oder im Zeitfenster (sonnig, schattig, gemischt, Nacht, unbekannt), Besonnungsdauer, erste und letzte Besonnung, Anteil an der Tageslänge und Tagesklasse, Streckenstücke gleichen Verhaltens, Anteil ohne Daten getrennt; Eingabe Datum und Uhrzeit oder Zeitfenster in Ortszeit; Zeitzone (Kennung, Abstand zu UTC, Sommerzeit, angegeben oder Voreinstellung Europe/Vienna) im Ergebnis; Pflichtfelder horizon: 'none' und clouds: 'none'), Tests in scripts/test_route_sun_logic.html (36, feste Routen und Zeiten, Zeitumstellung 29. März und 25. Oktober 2026, Polartag). Keine Anzeige.
- **Abhängig von:** RI15f (erledigt), RI15g (erledigt), RI2 (RI15h optional, zurückgestellt)
- **Auftrag:** Abschnitte einer Route für Datum und Uhrzeit: sonnig oder schattig, Besonnungsdauer, erste und letzte Besonnung.
- **Abnahme:** Tests mit festen Routen und Zeiten. Zeitzone wird ausgegeben.
- **Dateien:** neues Modul `js/route_sun_logic.js`, Test

### RI15j Sonne und Schatten in der Anzeige
- **Status:** RI15j – Sonne und Schatten in der Anzeige: umgesetzt. js/route_sun_view.js und js/route_sun_view_logic.js (Block in der Routenansicht mit Datum, Uhrzeit oder Zeitfenster, Zeitzone, Abschnittsliste mit km, Besonnungsdauer, erster und letzter Besonnung, Anteilen je Zustand, Hinweis wörtlich wie im Plan, Methodenlink, Schalter für das Band, Knopf ‚Auf der Karte zeigen‘; Berechnung auf Knopfdruck, danach Datum und Uhrzeit ohne neuen Abruf), js/elevation_profile.js (setSun: Band unter dem Band der Neigung, Legende, Positionsanzeige), Datenstatus-Leiste (Quelle ‚Sonne und Schatten‘), eigene Palette --mr-sunshade-*, Tests in scripts/test_route_sun_view.html (32) und scripts/test_routebar.html. Offen: Screenshots, Mobil 320, Echtgerät.
- **Abhängig von:** RI15i, RI5, CT-2
- **Auftrag:** Block „Sonne und Schatten“ in der Routenansicht mit Datum, Uhrzeit und Abschnittsliste, Band im Höhenprofil, Hinweistext aus RI15j.
- **Abnahme:** Anzeige getestet. Hinweistext wörtlich wie im Plan. Eigene Palette, nicht verwechselbar mit Lawinen- oder Neigungsfarben.
- **Dateien:** neuer Routenblock, `js/elevation_profile.js`

### CT-3b Kartenlayer Sonne und Schatten
- **Status:** umgesetzt (Runde 1, im Review): Layer 'Sonne und Schatten Schweiz' im Bedienfeld 'Karten & Layer' (standardmäßig aus), berechnet als Schattenfläche für den Kartenausschnitt im Browser (Entscheidung 05.12.2026: Gitterweite 20 m, Geltungsbereich Schweiz). Höhen swisstopo swissALTI3D 2 m wie CT-3a (Fenster 20 m, Horn), Eigenschatten nach RI15g, ohne Fernschatten, ohne Bewölkung; ab Zoomstufe 15; Datum und Uhrzeit wählbar (Ortszeit Europe/Vienna, Zeitzone sichtbar), Hinweistext wörtlich aus RI15j; eigene Palette --mr-sunshade-* (Hell und Dunkel). Rechenzeit gemessen (Headless Chrome, 4x CPU-Drosselung, Budget 2 s): Desktop 1440x900 Zoom 15 1,76 s (Davos) und 2,13 s (Zermatt), Laptop 1280x720 1,75 s, Handy 390x800 0,87 s; ohne Drosselung 0,13 bis 0,42 s; Zeitwechsel 0,03 bis 0,10 s. Dazu LZW-Entpacker schneller (etwa 30 %) und Entpacken nur der gebrauchten Blöcke (vorher 2,10 bis 4,15 s). Neu: js/sun_layer_logic.js, js/sun_layer.js, js/sun_legend.js, scripts/test_sun_layer.html (42), scripts/spike_sonne_schatten_laufzeit.html, scripts/messung_sonne_schatten.py; geändert: layers.js, app.js, status_bar.js, slope_sun_logic.js (slopeSunFor), slope_layer_data.js, slope_layer_logic.js, slope_reference_logic.js, style.css, app.html. Offen: Messung auf einem echten Gerät (Nutzerschritt), großes Desktop-Fenster in Hochgebirgskacheln bei 4x knapp über 2 s, Screenshots, Österreich (BEV) wie CT-3a.
- **Abhängig von:** Entscheidung 05.12.2026
- **Abnahme:** Rechenzeit für einen typischen Kartenausschnitt gemessen und dokumentiert, innerhalb des Budgets. Datum und Uhrzeit wählbar, Zeitzone sichtbar, Hinweistext aus RI15j. Ohne Messung keine Freigabe.
- **Dateien:** neues Layer-Modul, `js/layers.js`, `js/layer_panel.js`

### WEB-T5 Entfernung zwischen zwei Punkten
- **Status:** erledigt (umgesetzt 04.12.2026 mit WEB-T4, Tests am 05.12.2026 bestätigt: `test_point_info.html` 29/29, `test_point_info_logic.html` 17/17).
- **Abhängig von:** WEB-T4 (gemergt)
- **Auftrag:** Entfernung zwischen zwei Punkten wie in WEB-T4 (Luftlinie, mit Genauigkeit).
- **Abnahme:** `scripts/test_point_info*.html` grün, neue Tests für zwei Punkte.
- **Dateien:** `js/point_info.js`, `js/point_info_logic.js`, Tests

### DEMO-1 Demo-Ablauf mit Rückfall (Nutzer)
- **Status:** offen
- **Abhängig von:** CT-2, LA-1, PF-1
- **Auftrag:** Fester Ablauf: Route laden, Lawinenlage entlang der Route, Wetter, Sperrungen, Befund-Zusammenfassung, Layer. Rückfall mit Screenshots (Archivberichte), falls Live-Daten ausfallen.
- **Abnahme:** Ablauf einmal vollständig durchgespielt. Quelle und Stand auf jeder gezeigten Zahl.
- **Hinweis:** Nutzeraufgabe, kein Agent.

### AT-1 BEV-Höhenquelle für Österreich: Messung und Lizenz
- **Status:** offen. Messung ungemessen, Lizenz nicht bestätigt (Metadatensatz CC BY 4.0, Produktblatt ohne Angabe).
- **Abhängig von:** Lizenzbestätigung durch das BEV (Nutzer: kundenservice@bev.gv.at). Die Messung kann vorher laufen.
- **Auftrag:** BEV-Raster 5 m gegen eine feine Referenz prüfen, nach dem Verfahren aus HN-1 (Horn, Fenster und Freigabeschwelle wie in HN-1, Referenz BEV-Laser 1 m wie in `scripts/spike_hangneigung_at.html`). Ergebnis mit Zahlen dokumentieren. Ein Layer für Österreich wird erst eingebaut, wenn die Schwelle besteht und die Lizenz bestätigt ist.
- **Abnahme:** Messung mit Zahlen in `docs/HANGNEIGUNG_UEBERGABE.md` (Abschnitt Österreich) und `docs/ROUTE_INTELLIGENCE_PLAN.md` (RI13). Lizenzstatus im Dokument genannt. Kein Layer-Einbau ohne bestätigte Lizenz.
- **Dateien:** `scripts/spike_hangneigung_at.html`, Dokumentation

### QA-1 Testsuite-Befunde klären
- **Status:** offen. Drei Befunde auf `crunchtime`, die nicht durch Merges entstehen: `test_route_weather.html` („Echter Abruf“, Netz), zwei Nowcast-Tests in `test_point_info.html` (Netz oder Zeit), `test_scale.html` (zeitabhängig, im Einzelaufruf grün). Stand 06.12.2026 (volle Suite, 46 Seiten, 1201 Prüfungen bestanden): nur noch „Echter Abruf“ in `test_route_weather.html` schlägt fehl (die Antwort enthält keine Nullgradgrenze; passt zum Befund aus Version 4.65, dass das Modell `geosphere_seamless` keine Nullgradgrenze liefert); `test_point_info.html` und `test_scale.html` waren in diesem Lauf grün.
- **Abhängig von:** –
- **Auftrag:** Jeden Befund auf die Ursache prüfen (Netz, Zeit, Logik). Netzabhängige Tests nicht löschen und nicht abschwächen, sondern getrennt führen: eigene Liste für Live-Tests im Runner, die nicht den Pflichtlauf bestimmt. Zeitabhängige Tests stabil machen, ohne die geprüfte Aussage zu ändern.
- **Abnahme:** Pflichtlauf `python scripts/run_js_tests.py --require-browser` ohne Netz grün. Live-Tests laufen über eine eigene Liste und sind als Befund ausgewiesen. Ursachen je Befund in dieser Roadmap festgehalten.
- **Dateien:** `scripts/run_js_tests.py`, `scripts/test_route_weather.html`, `scripts/test_point_info.html`, `scripts/test_scale.html`

### TP-1 Tourenplaner: Route per Klick planen
- **Status:** umgesetzt (05.12.2026, Branch `feature/tourenplaner`). Knopf „Route planen“ im Routenmenü neben „GPX laden“. Punkte per Klick oder Tippen setzen, ziehen (Vorschau als Gerade, Berechnung beim Loslassen), per Klick auf einen Abschnitt einfügen, per Klick auf einen Punkt entfernen; je Abschnitt Modus „Routing auf Wegen“ oder „Luftlinie“ (Vorwahl für neue Abschnitte, „Auf alle Abschnitte anwenden“, Umschalten im Abschnitts-Popup); Rückgängig und Wiederholen (Knöpfe, Strg+Z, Strg+Y), Umkehren, Name. Routing: BRouter (brouter.de, Profil hiking-mountain, Höhen aus dem Dienst), bei Ausfall OSRM-Fußgängerrouting der FOSSGIS (Höhen dann aus dem Höhenmodell); Luftlinie als Großkreis alle 50 m mit Höhen kachelweise aus dem Höhenmodell (RI12). Abschnitte über 100 km gehen nicht an den Dienst. Fehlgeschlagene Abschnitte werden mit Grund genannt und vorläufig als Luftlinie gezeichnet („Luftlinie verwenden“, „Erneut versuchen“). Jede Änderung ergibt eine Route im Routenmodell (RI2) und läuft durch dieselben Blöcke wie eine Datei (Statistik, Profil, Entlang der Route, Steigung, Sonne, Lawinenlage, Wetter, Befund-Zusammenfassung). „Planung abschließen“ lässt die Route geöffnet (Speichern, „Als GPX herunterladen“, „Weiter planen“); GPX enthält Track mit Höhen und die Planung als Erweiterung `mr:plan`, die „Weiter planen“ auch aus „Meine Routen“ zurückliest. Während der Planung: Klasse `mr-planning` am `body`, Punktinfo und Wetterklick aus, andere Kartenobjekte lassen Klicks durch. Datenschutz (E19): nur die gesetzten Punkte gehen an den Routingdienst, Hinweis im Planer, Namensnennung in der Fußzeile. Neu: `js/planner.js`, `js/planner_logic.js`, `js/routing_api.js`, `js/gpx_write.js`, Tests `scripts/test_planner_logic.html` (16), `scripts/test_routing_api.html` (10), `scripts/test_gpx_write.html` (7), `scripts/test_planner.html` (44, echte Anwendung mit ersetztem Dienst und Höhenmodell), Echtlauf `scripts/messung_tourenplaner.py` (Screenshots `docs/screenshots/tourenplaner_*.png`); geändert: `js/route.js`, `js/point_info.js`, `app.html`, `style.css`, `scripts/test_routebar.html`, `index.html`, `scripts/test_landing.html`. Offen: Echtgerät (Touch-Ziehen), Wahl des Routingprofils (Skitour, Rad) und Lastverhalten des Community-Servers brouter.de bei vielen Nutzern (eigene BRouter-Instanz wäre ein eigenes Paket).
- **Prüfung und Überarbeitung (06.12.2026):** Code gegengelesen, unabhängige Zweitprüfung durch einen Agenten, Echtlauf mit echten Maus- und Touch-Ereignissen über das DevTools-Protokoll und mit echtem BRouter (`scripts/messung_tourenplaner.py`: Doppelklick, Ziehen, Popup schließen, Routing, Luftlinie, Schutzgebiet, Abschluss; Desktop hell und dunkel, Mobil 390 bestanden). Behoben: Abschluss war möglich, während Höhen noch luden (Höhen fehlten danach); „Verwerfen“ nach „Weiter planen“ löschte die Route (jetzt „Abbrechen“ mit Rückkehr zur vorherigen Route, auch nach „Route planen“ über einer geladenen Datei; Abschluss ohne Änderung behält die gespeicherte Route); Verbindungsstück zu einem Punkt abseits des Weges bekam die Weghöhe (jetzt nur bis 25 m, sonst unbekannt); Doppelklick setzte zwei Punkte, zoomte und öffnete das Punkt-Popup; Klick zum Schließen eines Popups setzte einen Punkt; Namensänderung setzte berechnete Blöcke (Steigung, Sonne, Wetter) zurück; „Weiter planen“ fragte alle Abschnitte neu ab (jetzt aus dem gespeicherten Track übernommen, vorläufige Abschnitte mit Vermerk `provisional` werden neu berechnet); eingeklappte Routendetails verbargen den Planer; Planerkarte verdeckte am Desktop die Kartenmitte (jetzt in der linken Spalte); mobil war der Planer hinter dem eingeklappten Sheet unerreichbar (jetzt Planerleiste auf der Karte mit Zustand, Rückgängig, Mehr, Fertig; Griff nennt den Zustand); Abschnitte waren mit dem Finger kaum zu treffen (unsichtbare Trefferfläche 18 bzw. 28 px); Steuerzeichen im Namen machten das GPX ungültig; die Zeitgrenze galt nicht für den Antworttext; Höhen ließen sich nach einem Netzfehler nicht neu abrufen; Fokus ging beim Start verloren; Nummer der Wegpunkte im Dunkelmodus kontrastarm; keine Drosselung gegenüber den Routingdiensten (FOSSGIS erlaubt 1 Anfrage je Sekunde; jetzt Warteschlange). Neu: „Punkt in Kartenmitte setzen“ (Tastatur), Warnung beim Verlassen der Seite während der Planung, Rückfrage beim Öffnen einer anderen Route während der Planung, Link „Fehler in der Karte melden“. Tests: `test_planner.html` 58, `test_planner_logic.html` 21, `test_routing_api.html` 12, `test_gpx_write.html` 8. Nebenbefund: `scripts/cdp_client.py` löschte seine Chrome-Profile nie; 448 Profile (14 GB) hatten das Laufwerk C: gefüllt; behoben, alte Profile entfernt.
- **Statusleiste (06.12.2026, erledigt nach Entscheidung des Nutzers):** Am Desktop brach die Datenstatus-Leiste um, sobald beim Planen „Route“ und „Höhenmodell“ hinzukamen; die Karte rutschte um rund 35 px, genau zwischen zweitem und drittem Klick. Jetzt ist die Leiste in jeder Breite einzeilig und scrollt seitlich (wie mobil seit D11; Mausrad am Desktop, ausgeblendeter rechter Rand). Echtlauf: Sprung 0 px auf Desktop und Mobil; Test in `scripts/test_layout.html` (neun Einträge, gleiche Höhe, Karte bleibt, Mausrad).
- **Abhängig von:** RI1–RI10, CT-2 (erledigt)
- **Auftrag:** Routen nicht nur als GPX laden, sondern selbst per Mausklick planen, mit Routing und Luftlinie, und die fertige Route durch dieselbe Auswertung schicken (Schutzgebiete, Lawinenlage, Wetter, Gelände).
- **Abnahme:** Punkte setzen, ziehen, einfügen, entfernen; Routing und Luftlinie je Abschnitt; Rückgängig; Abschluss, Speichern, GPX-Download, Weiterplanen; alle Routenblöcke laufen; Datenschutzhinweis sichtbar; Tests grün; Echtlauf mit BRouter dokumentiert.
- **Dateien:** siehe Status

## Zurückgestellt (nach der Crunchtime, nicht in der Abarbeitung)

- **Digiway-Ausgesetztheit als Layer:** Anfrage bei der Euregio verschoben. Erst nach geklärter Lizenz und geklärtem Zugang.
- **Befundliste (RI16, RI17) mit Befundmarkern:** Abhängig von RI13, RI14 und RI16.
- **Bewaldung als Layer (RI15a bis RI15e):** Abhängig von der Quellenentscheidung E15 und RI15b.
- **Fernschatten (RI15h) und Wald-Beschattung (RI15k):** im Plan zurückgestellt.

---

# 📊 Roadmap-Übersicht — Alpine Risk Intelligence

Mountain Radar wird in **5 technischen Phasen** entwickelt:

```
Phase 1: Grundlagen (Q4 2026 - Q1 2027)
├─ Bereits umgesetzt: Schutzgebiete, Wildlife, Sperrungen & Hinweise, Wetter am Punkt (Open-Meteo)
├─ Bereits umgesetzt: GPX-Import, Karte, Statistik, Höhenprofil, Routenverwaltung, Kontext entlang der Route (RI1–RI10)
├─ Bereits umgesetzt: DEM-Zugriff (RI12, Höhe an einem Punkt)
├─ Offen: OSM, Kartografie, Geländeanalyse-Module (Anzeige der Exposition RI14b; Steigung und Sonne als Kartenlayer, CT-3a und CT-3b)
└─ Offen: Website Toolbox (Höhenprofil entlang einer Linie; Koordinaten, Höhe und beide Entfernungswerkzeuge umgesetzt)

Phase 2: Wetterintegration (Q1 - Q2 2027)
├─ GeoSphere-Integration
├─ ALBINA & SLF Lawinenlage (Euregio und Schweiz umgesetzt, Test mit aktuellen Berichten am 04.12.2026 bestanden)
├─ Tourenwarnungen
└─ Website Wetter-am-Punkt erweitert

Phase 3: Gefahrenmodellierung (Q2 - Q3 2027)
├─ Unfallanalyse-Engine (Unfalllayer, Heatmap, Digiway Absturzrisiko)
├─ Steinschlag- & Muren-Indikatoren
├─ Regionale Daten (Tirol)
├─ Schutzgebiete und Wildlife als Risikomodule
└─ Alpine Risk Engine (Beta)

Phase 4: Mobile App & Internationale Expansion (Q4 2027 - Q1 2028)
├─ Mobile App Framework
├─ Mobile Toolbox (Kompass, Hangneigungsmesser, GPS Status, etc.)
├─ Smartphone Sensor Integration
├─ Météo-France, AINEVA, ARSO Integration
└─ Multi-Land Coverage

Phase 5: Production & Optimierung (Q1 2028+)
├─ Alpine Risk Engine (GA)
├─ Performance-Optimierung
├─ Benutzerforschung & Refinement
├─ Community-Features
└─ Erweiterte Toolbox-Features (Sonnenstand, Offline-Nav, etc.)
```

---

# 🎯 Kernmodule

Diese 10 Module sind das Rückgrat der Alpine Risk Intelligence:

| Modul | Phase | Priorität | Stand |
|---|---|---|---|
| **Geländeanalyse** (DEM) | 1 | 🔴 Sehr hoch | Landkarte: Route Intelligence, Ebene 3 |
| **GPX Analyse** | 1 | 🔴 Sehr hoch | Landkarte: Route Intelligence, Ebene 2 |
| **Infrastruktur** (OSM) | 1 | 🔴 Sehr hoch | Landkarte: Daten und Infrastruktur |
| **Wetterrisiko** | 2 | 🔴 Sehr hoch | Landkarte: Wetter |
| **Lawinenlage** | 2 | 🔴 Sehr hoch | Landkarte: Lawinenlage |
| **Unfallanalyse** | 3 | 🟠 Hoch | Landkarte: Daten und Infrastruktur |
| **Schutzgebiete** | 1 (Anzeige), 3 (Risikomodul) | 🟡 Mittel | Landkarte: Kartenebenen |
| **Wildlife** | 1 (Anzeige), 3 (Risikomodul) | 🟡 Mittel | Landkarte: Kartenebenen |
| **Alpine Risk Engine** | 3 (Beta), 5 (GA) | 🔴 Sehr hoch | Landkarte: Ebene 4 |
| **Mountain Radar Toolbox** | 1-2 (Website), 4-5 (Mobile) | 🟡 Mittel-Hoch | Landkarte: Toolbox |

Die Alpine Risk Engine setzt auf DEM, OSM, Wetterintegration (GeoSphere), Lawinenlage, Unfallanalyse und GPX Analyse auf. Deshalb startet sie erst nach Phase 1-2 mit der Beta in Phase 3. Detailkonzept: ALPINE_RISK_ENGINE.md (Phasenliste dort mit dieser Roadmap abgeglichen).

Datenquellen für alle Module sind in **DATENQUELLEN.md** dokumentiert.

---

# 🧰 Mountain Radar Toolbox

**Mission:** Eine zentrale Sammlung alpiner Werkzeuge für Tourenplanung, Orientierung und Risikobeurteilung — sowohl in der Web-App als auch in der zukünftigen Mobile App.

**Vision:** Know before you go. — Mit der Toolbox können Nutzer schnell Koordinaten prüfen, Entfernungen messen, Höhen bestimmen und GPS-Daten validieren.

## Website Toolbox (Phase 1-2)

- **WEB-T1:** Wetter am Punkt ✅ (vorhanden, Open-Meteo; Erweiterung Phase 2)
- **WEB-T2:** Koordinaten anzeigen (umgesetzt mit UX4a: Klick-Popup, Dezimalgrad, Kopieren)
- **WEB-T3:** Höhe anzeigen (umgesetzt mit UX4a: Modellhöhe über den DEM-Zugriff RI12, mit Quellenhinweis)
- **WEB-T4:** Entfernung zum Standort (Phase 1) ✅ (umgesetzt: Knopf im Punktinfo-Popup, Luftlinie mit Genauigkeit des Standorts; Ortung nur auf Knopfdruck, nicht gespeichert)
- **WEB-T5:** Entfernung zwischen zwei Punkten (Phase 1) ✅ (umgesetzt: Messung ab einem Startpunkt im Punktinfo-Popup, Luftlinie und Linie auf der Karte bis „Messung beenden“)
- **WEB-T6:** Höhenprofil entlang Linie (Phase 1)
- **WEB-T7:** Weather Intelligence Popup ✅ umgesetzt mit UX4b (Wetter im Punktinfo-Popup; siehe unten)

### WEB-T7 — Weather Intelligence Popup (umgesetzt mit UX4b)

**Beschreibung:** Beim Klick auf die Karte erscheint optional ein Wetter-Popup direkt an der gewählten Position. Es baut auf dem gemeinsamen Popup-System von D8a–D8c auf (`mr-popup`, `.pa-pop`, `.pa-pop-head`, `.mr-kv`) und zeigt nur reale Wetterdaten, die heute bereits vorhanden sind.

**Status:** Umgesetzt (UX4b, 01.12.2026) als Abschnitt „Wetter“ im Punktinfo-Popup aus UX4a: eine Abfrage je Klick, geteilt mit der Wetterkarte; Niederschlag aktuell wird angezeigt; Standorthöhe des Wettermodells bewusst nicht (das Popup zeigt die Höhe des Höhenmodells); kein Schalter; Wetterkarte der Seitenleiste bleibt; Wetter-Pin bleibt nicht anklickbar. Die folgende Beschreibung gilt weiter als Regelwerk.

**Einordnung:** Toolbox (WEB-T1 „Wetter am Punkt“ zeigt die Werte heute nur in der Wetter-Karte der Seitenleiste). Bewusst *nicht* unter „Wetterintegration (Phase 2)“: Phase 2 (GeoSphere, „Wetter-am-Punkt erweitert“, Wetterrisiko) bringt neue Daten und Modelle, dieses Feature stellt nur vorhandene Daten an der Kartenposition dar.

**Bereits vorhandene Daten (wiederverwendbar, `js/weather.js`, eine Open-Meteo-Abfrage je Punkt):**

| Anzeige | Quelle in der Antwort | Heute sichtbar in |
|---|---|---|
| Temperatur, gefühlte Temperatur | `current.temperature_2m`, `current.apparent_temperature` | Wetter-Karte |
| Wetterzustand (Text) | `current.weather_code` (Zuordnung `WX_CODES`) | Wetter-Karte |
| Wind und Böen | `current.wind_speed_10m`, `current.wind_gusts_10m` | Wetter-Karte |
| Nullgradgrenze | `hourly.freezing_level_height` zur aktuellen Stunde | Wetter-Karte |
| Standorthöhe (Geländehöhe laut Modell) | `elevation` (mit Hinweis „kann von der Gipfelhöhe abweichen“) | Wetter-Karte |
| Zeitstempel | `current.time` (heute: Datenstatus-Leiste, „Stand HH:MM“) | Datenstatus-Leiste |
| Quelle | Open-Meteo (Namensnennung im Fußbereich) | Fußbereich |
| Niederschlag aktuell | `current.precipitation` (wird bereits abgefragt, aber nirgends angezeigt) | – |

Der Viertagesausblick (`daily.*`) ist ebenfalls vorhanden, gehört aber nicht zum Umfang eines Popups.

**Regeln:**
- Keine Platzhalter, keine neuen Wettermodelle, keine neuen Datenquellen, keine Erweiterung der Wetterlogik. Fehlende Werte werden weggelassen oder wie heute mit „–“ gezeigt.
- Keine zweite Abfrage: Der Klick lädt das Wetter heute schon (`map.on('click', …)` in `js/app.js`); das Popup nutzt dieselbe Antwort.
- Sperrungen, Schutzgebiete und Lawinenlage behalten Vorrang: deren Popups werden nicht verdrängt.
- Fehlerzustand wie heute („Wetterdaten sind gerade nicht abrufbar“), Zustand und Zeitstempel weiter über die Datenstatus-Leiste.

**Offene Punkte für die Umsetzung:** „Optional“ (Schalter oder dauerhafte Einstellung?); Verhalten bei „Mein Standort“ und „Für Kartenmitte“; ob `current.precipitation` angezeigt wird (bereits abgefragt, aber heute unsichtbar); Abstimmung mit dem Wetter-Pin (heute nicht anklickbar).

## Mobile Toolbox (Phase 4-5)

- **MOB-T1:** Kompass (Phase 4)
- **MOB-T2:** Peilkompass (Phase 4)
- **MOB-T3:** Hangneigungsmesser — 🔴 Kritisch für Lawinenbeurteilung (Phase 4)
- **MOB-T4:** Entfernungsmesser (Phase 4)
- **MOB-T5:** Standortwerkzeuge / GPS Status (Phase 4)
- **MOB-T6:** Sonnenstand & Dämmerung (Phase 5)

**Zukünftige Erweiterungen:** Mondphase, Wettertrend, Notrufinformationen, Rettungspunkt-Finder, Offline-Navigation, Schneefall-Prognose, Wind-Daten, UV-Index.

Details finden sich in DATENQUELLEN.md (Abschnitt 11. TOOLBOX-DATENQUELLEN).

---

# 📋 Implementierungs-Checkliste

Die Checkliste führt die einzelnen Arbeitspakete; den Stand je Bereich zeigt die Plattform-Landkarte. Noch ohne Code sind OSM Overpass, Wegschwierigkeit und Toolbox-Werkzeug WEB-T6.

### Phase 1 — Status: IN PROGRESS
- [x] Schutzgebiete (Layer, Legende, Filter, Popup mit Regeln), Wildlife (Namen, Symbole), Sperrungen & Hinweise als Kartenebenen
- [x] Wetter am Punkt (Open-Meteo, WEB-T1)
- [x] DEM-Integration (RI12 erledigt: `elevationAt` und `elevationsAlong`, eigener GeoTIFF-Leser, Copernicus GLO-30 von OpenTopography mit Terrain Tiles als Ersatz; Schweiz und Österreich später; RI13 als Nächstes)
- [ ] OSM Overpass API Integration
- [x] GPX-Parser (RI1, reine Logik `js/gpx.js` mit Tests)
- [x] Routenmodell und Geometrie (RI2, reine Logik js/route_model.js und js/geo.js mit Tests)
- [x] GPX laden und auf der Karte anzeigen (RI3, Karte „Route“ mit js/route.js und js/route_logic.js, lokal im Browser)
- [x] Routenstatistik aus den GPX-Höhen (RI4, reine Logik js/route_stats.js mit Tests, Anzeige in der Routenkarte)
- [x] Höhenprofil (RI5, SVG ohne Bibliothek in der Routenkarte: js/elevation_profile.js und reine Logik js/profile_logic.js mit Tests; Hover, Touch und Tastatur zeigen die Stelle auf der Karte)
- [x] Routenverwaltung lokal (RI6, IndexedDB im Browser: speichern, öffnen, umbenennen, als GPX exportieren, löschen; js/route_store.js, js/route_store_logic.js, js/route_saved.js mit Tests)
- [x] Räumlicher Schnitt Route × Polygone (RI7, reine Logik js/route_overlay.js mit Tests und Laufzeitmessung an den Schutzgebieten; noch keine Anzeige, die folgt mit RI8)
- [x] Schutzgebiete und Sperrungen entlang der Route (RI8, Block „Entlang der Route“ in der Routenkarte: js/route_context.js, js/route_context_logic.js, js/route_sources.js mit Tests; Linien und Punkte der Sperrungen gelten bis 30 m Abstand als berührt; Klick öffnet das Popup, Abschnitte auf der Karte hervorgehoben)
- [x] Lawinenlage entlang der Route, Logik (RI9a, reine Logik js/route_avalanche.js mit Tests: Region je Abschnitt, Stufe nach Höhe der Route, vorsichtig bei Höhenunsicherheit; noch keine Anzeige, die folgt mit RI9b)
- [x] Lawinenlage entlang der Route, Anzeige (RI9b, Block „Lawinenlage entlang der Route“: js/route_avalanche_view.js, js/route_avalanche_logic.js mit Tests; geprüft nur mit archiviertem Euregio-Bericht, **Test mit aktuellen Berichten steht aus**; vor dem Test gemergt, weil die Seite noch nicht öffentlich ist)
- [x] Wetter entlang der Route, Datenzugriff (RI10a, js/weather_api.js und js/route_weather.js mit Tests: höchstens 6 gerundete Stützpunkte, eine Abfrage je Route, Zwischenspeicher je Punkt und Stunde; Wetterkarte nachweislich unverändert; noch keine Anzeige, die folgt mit RI10b)
- [x] Wetter entlang der Route, Anzeige (RI10b, Block „Wetter entlang der Route“: js/route_weather_view.js, js/route_weather_logic.js mit Tests; Abruf erst auf Knopfdruck mit Datenschutzhinweis; Nullgradgrenze neben der Höhe der Route ohne Wertung; mit echten Open-Meteo-Daten geprüft)
- [ ] Wegschwierigkeit-Matching (sac_scale)
- [x] Website Toolbox: Koordinaten & Höhe (UX4a)
- [x] Website Toolbox: Entfernungsmessungen (WEB-T4 Entfernung zum Standort, WEB-T5 Entfernung zwischen zwei Punkten)
- [x] Website Toolbox: Weather Intelligence Popup (WEB-T7, umgesetzt mit UX4b)
- [x] Tourenplaner (TP-1): Route per Klick planen mit Routing auf Wegen (BRouter, Ersatz OSRM/FOSSGIS) oder Luftlinie, Bearbeiten, Rückgängig, Abschluss, Speichern, GPX-Download und Weiterplanen; js/planner.js, js/planner_logic.js, js/routing_api.js, js/gpx_write.js mit Tests
- [x] Basemap.at Integration: Schummerung Gelände (UX7a), Karte Österreich, Luftbild Österreich und Schummerung Oberfläche (UX7f, 03.12.2026); Messung im Browser am 04.12.2026: `maps.wien.gv.at` und `mapsneu.wien.gv.at` laden Gelände, Oberfläche, Karte und Luftbild mit und ohne Referrer (Innsbruck, Zillertal, Dolomiten); außerhalb Österreichs erwartungsgemäß leer. `maps1` bis `maps4` waren in dieser Umgebung nicht erreichbar; die App nutzt `maps.wien.gv.at`
- [ ] Arbeitsliste (Abschnitt „Arbeitsliste“): CT-1 bis CT-3, RI13a bis RI15j, HN-1, LA-1, PF-1, LP-1, DEMO-1 in Abhängigkeitsreihenfolge

### Phase 2 — Status: IN PROGRESS
- [x] ALBINA CAAML-Parser
- [x] SLF CAAML-Parser
- [x] Mehrländriges Lawinenframework (siehe Technische Meilensteine)
- [ ] GeoSphere API Integration
- [x] Lawinenlage-Visualisierung für Euregio und Schweiz umgesetzt
- [x] Lawinenlage: Test mit aktuellen Berichten im Browser (04.12.2026): Euregio (90 Regionen), SLF (133 Regionen, 16 ohne Bericht) und Kärnten (28 Regionen) mit gültigem Bericht; Regionen, Popups und Statusleiste ohne Fehler. Salzburg, Steiermark, Oberösterreich und Vorarlberg sind im Datenstand (`data/avalanche/index.json`) noch nicht enthalten; Alpenbogen offen. Die Standard-Sichtbarkeit der Ebene ist eine Nutzerentscheidung und bleibt offen
- [ ] Tourenwarnungen-Logik
- [ ] Website Wetter-am-Punkt erweitert

### Phase 3 — Status: PLANNED
- [ ] BMI-Daten georeferenzieren
- [ ] Unfalllayer, Unfall-Heatmap, Unfall-Hotspot-Algorithmus
- [ ] Digiway Absturzrisiko
- [ ] Steinschlag-/Muren-Indikatoren
- [ ] Regionale Daten (Tirol)
- [ ] Schutzgebiete und Wildlife als Risikomodule der Engine (die Kartenebenen sind umgesetzt, siehe Phase 1)
- [ ] Alpine Risk Engine (Beta)

### Design & Branding — Status: IN PROGRESS (phasenunabhängig)
- [x] Styleguide (STYLEGUIDE.md)
- [x] Produktname und Claim in der Dokumentation
- [x] Design-Tokens und Typografie (D2): `--mr-*`-Tokens, Inter selbst gehostet
- [x] Gemeinsame Komponenten-CSS (D3): `.mr-card`, `.mr-label`, `.mr-badge`, `.mr-switch`, `.mr-kv`, `.mr-segment`, Hilfsklassen
- [x] Header als App-Shell (D4): Emblem, Wortmarke, Claim, Slogan, ohne Navigation
- [x] Datenstatus-Leiste (D5): Status je Quelle mit echten Zeitstempeln und Anzahlen
- [x] Seitenleisten-Karten „Wetter“ und „Sperrungen und Hinweise“ im neuen Stil (D6)
- [x] Layer-Panel „Karten & Layer“ im neuen Stil (D7): Schalter, Segment-Control, Layer-Karten mit Status
- [x] Schutzgebiets-Popups im neuen Stil (D8a): Kopf, Regeln mit Statusschild, Wildlife, folgt Hell/Dunkel
- [x] Lawinenlage-Popups auf das gemeinsame Popup-System migriert (D8b): gleiche Gerüst-Klassen wie D8a, Lawinenfarben unverändert
- [x] Sperrungen- und Hinweise-Popups auf das gemeinsame Popup-System migriert (D8c); ein Wetter-Pin-Popup existiert nicht
- [x] Legendenkarte unten rechts (D9): kompakte Legende, zeigt nur eingeblendete Ebenen, einklappbar
- [x] Vollflächige Karte mit schwebenden Karten (D10, Desktop ≥ 1200 px): Wetter und Sperrungen links, Bedienfeld und Legendenkarte rechts in einem Dock (keine Überlagerung), Popups mit Autopan-Abstand
- [x] Mobiles Layout und Bottom Sheet (D11, bis 820 px): Karte füllt den Bildschirm, Seitenleiste als Bottom Sheet (peek, half, full), „Karten & Layer“ als Sheet über der Karte, einzeilige Statusleiste, Popups begrenzt und scrollbar, Touch-Ziele mind. 44 px; Desktop unverändert
- [x] Gedämpfte Kartenoptik (D12): Sättigungsfilter auf OSM und Topo (Hell und Dunkel), Overlays und Warnfarben unverändert, keine neue Kartenquelle
- [x] Globale Suche Phase 1 (D13): Suchfeld im Header, gruppierte Treffer aus Schutzgebieten, Sperrungen und Hinweisen (nur vorhandene Daten, kein Geocoding, kein ⌘K), Tastaturbedienung, Sprung zur Karte mit vorhandenem Verhalten
- [x] Umsetzung des Design Systems in der Oberfläche abgeschlossen (D1–D13; Plan abgeschlossen, Regeln im STYLEGUIDE)
- [ ] Globale Suche Phase 2: Orts-, Gipfel- und Adresssuche per Geocoding (eigenes Arbeitspaket, neue Datenquelle mit Lizenz- und Datenschutzentscheidung)
- [x] Produktname „Mountain Radar“ in der Anwendung (D1: Titel, Meta-Beschreibung, Header, Favicon)

### Landing Experience — Status: LP1–LP8b erledigt (phasenunabhängig; Plan abgeschlossen und gelöscht, bleibende Regeln im folgenden Abschnitt)
- [x] LP1 Hero & Landing-Struktur: Startseite `index.html` mit Marke, Claim, Slogan, kurzer Einleitung und genau einem Link „Zur Karte“; Kartenanwendung unter `app.html`, Rückweg über die Marke im Header
- [x] LP2 Was ist Mountain Radar?: Abschnitt mit Kurzerklärung und fünf Infokarten (Wetter, Lawinenlage, Schutzgebiete, Wildlife, Sperrungen & Hinweise), Abschnitt „Für wen?“ mit den Zielgruppen und einem Satz „Warum Mountain Radar?“; nur heutige Funktionen, ohne JavaScript
- [x] LP3 Aktuelle Informationsquellen: Abschnitt mit fünf Infokarten (Wetter, Lawinenlage, Schutzgebiete, Wildlife, Sperrungen & Hinweise), je Titel und kurze Beschreibung; nur reale Funktionen, bestehendes Designsystem, ohne JavaScript
- [x] LP4 Alpine Risk Intelligence: Abschnitt mit drei Erklärungen und den Zukunftsthemen GPX-Analyse, Risikoanalyse, Terrain Intelligence und Alpine Risk Engine, ausdrücklich als „Vision – noch nicht verfügbar“ von den heutigen Funktionen getrennt; ohne JavaScript
- [x] LP5 Datenquellen & Transparenz: Abschnitt mit den realen Quellen je Bereich (Open-Meteo, Euregio-Lawinenwarndienste und SLF, Digitize the Planet, OpenStreetMap/OpenTopoMap) und dem Hinweis „ersetzt keine Tourenplanung vor Ort, Quellen können sich ändern, Aktuelles prüfen“; keine geplanten Quellen; ohne JavaScript
- [x] LP6 Produktvision: Abschnitt „Produktvision“ (warum es Mountain Radar gibt: bessere Entscheidungen, Transparenz, Risikobewusstsein, Zugang zu Informationen) mit dem Slogan als Schlussgedanken; ohne Versprechen, ohne JavaScript
- [x] LP7 Navigation & Unterseiten: Hauptnavigation im Header der Startseite (Karte, Alpine Risk Intelligence, Datenquellen, Über Mountain Radar) als reine Links auf `app.html` und die vorhandenen Abschnitte; bewusst keine neuen Unterseiten, keine Inhalte doppelt; ohne JavaScript
- [x] LP8 SEO & Sharing: Titel, Beschreibung, Open Graph und Twitter/X-Karte in `index.html` und `app.html`; Vorschaubild `docs/design/mountain-radar-social-preview.png` (1200 × 630); keine Keyword-Listen, keine Funktionsänderung
- [x] LP8b Produkt-Metadaten finalisieren: `canonical` und `og:url` in `index.html` und `app.html`, `og:image` und `twitter:image` mit absoluter Adresse (öffentliche Adresse: GitHub Pages `https://purple-lettuce.github.io/Bergbedingungen/`); Robots, Sitemap, Icons nur dokumentiert; keine neuen Inhalte, kein Design, keine Funktionsänderung; Vorschaubild öffentlich erst nach dem Deploy prüfbar
- [x] LP1b Hero Visual & Landing-Hintergrund: Hero mit Foto (`docs/design/mountain-radar-hero.jpg`) und Overlay, wärmerer Sandton `#EFE5CF` als Fläche nur auf der Startseite, weiße Karten bleiben weiß; keine neuen Inhalte, Kartenanwendung unverändert

#### Landing Experience: bleibende Regeln (aus dem Landing-Page-Plan)

- **Grundsätze:** Produkt vor Karte (Besucher sollen zuerst verstehen, was Mountain Radar ist; die Karte ist ein Werkzeug). Realität vor Vision (vorhandene Funktionen vorn, Zukünftiges nur klar als Vision erkennbar, keine Fake-Features, keine Attrappen). Vertrauen durch Transparenz (Quellen, Aktualität und Herkunft offen nennen). Moderne Produktkommunikation (Vorbilder: Linear, Stripe, Arc, Mapbox, Komoot), nicht wie eine Behördenseite.
- **Zielgruppen:** primär Wanderer, Bergsteiger, Skitourengeher, Trailrunner; sekundär Bergführer, Vereine, Rettungsorganisationen, Naturschutzakteure.
- **Aufbau der Startseite:** Hero, Was ist Mountain Radar?, Aktuelle Informationsquellen, Alpine Risk Intelligence (als Vision gekennzeichnet), Datenquellen & Transparenz, Produktvision, Einstieg in die Karte. Gestaltung und Komponenten: STYLEGUIDE, Abschnitt „Landing Page“.
- **Fertig, wenn** ein Besucher in wenigen Sekunden beantworten kann: Was ist Mountain Radar? Wer sollte es verwenden? Welche Informationen liefert es heute? Welche Vision verfolgt es?
- **Metadaten (LP8, LP8b):** Titel Startseite „Mountain Radar – Alpine Risk Intelligence“, Karte „Karte – Mountain Radar“; Beschreibung (beide Seiten) „Sperrungen, Hinweise, Schutzgebiete, Wetter und Lawinenlage für den Alpenraum auf einer Karte. Know before you go.“ (nur, was die Karte tatsächlich zeigt, keine Keyword-Listen). Open Graph und Twitter/X (große Karte) wiederholen denselben Text. Vorschaubild `docs/design/mountain-radar-social-preview.png` (1200 × 630), Quelle `docs/design/social-preview.html` (neu erzeugen: Edge/Chrome headless, Fenster 1200 × 630, Screenshot).
- **Öffentliche Adresse:** `https://purple-lettuce.github.io/Bergbedingungen/` (GitHub Pages); `canonical` und `og:url` je Seite, `og:image` und `twitter:image` absolut. Bei eigener Domain oder Umbenennung des Repositorys müssen diese vier Angaben und `PUBLIC_BASE` in `scripts/test_landing.html` angepasst werden.
- **Bewusst nicht vorhanden:** strukturierte Daten (JSON-LD, bringt bei einer Startseite ohne Suche nichts), `robots`-Meta und `robots.txt` (Standardverhalten gewollt), Sitemap (für zwei Seiten nicht nötig; sinnvoll bei weiteren öffentlichen Unterseiten), Apple Touch Icon und Web Manifest (bräuchten neue Grafiken; eigenes Paket bei Bedarf).
- **Offen:** Vorschaubild nach dem Deploy mit einem Sharing-Debugger (LinkedIn Post Inspector, Facebook Sharing Debugger) prüfen; Landing-Texte an neu ausgelieferte Funktionen anpassen (RI-L im ROUTE_INTELLIGENCE_PLAN: Texte entsprechen exakt dem Stand, keine Fake-Features).
- **Test:** `scripts/test_landing.html` (in `scripts/run_js_tests.py`).

### Bedienung und Karte — Status: IN PROGRESS (phasenunabhängig, Plan: docs/BEDIENUNG_PLAN.md)
- [x] UX1 Fehlerkorrekturen: eingeklapptes Kartenmenü zeigt nur den Balken; Sperrungs-Popup verbreitert (gemeinsame Popup-Regel, Mobilbreite bleibt begrenzt); Browser-Test erfolgreich
- [x] UX2 Seitenleiste aufräumen: Wetterkarte einklappbar (`js/collapse.js`), Suchfeld der Seitenleiste samt Listenfilter entfernt; die Karten waren schon deckend und sind jetzt per Test abgesichert
- [x] UX2b Seitenleiste komplett ausblenden (ab 1200 px, Reiter am Rand, Zustand im Browser gemerkt; `js/side_toggle.js`)
- [x] UX2c Kartenmenü und Legende (rechtes Dock) ausblenden, gleiches Muster, Zustand getrennt gemerkt
- [x] UX3a Routenmenü unten: GPX laden, andere GPX laden, Route entfernen, auf diesem Gerät speichern (ab 1200 px am unteren Kartenrand, darunter in der Seitenleiste; `js/route_bar.js`)
- [x] UX3b Routenmenü: Höhenprofil, Statistik und Kontextblöcke ins neue Menü
- [x] UX4a Punktinfo per Klick: Koordinaten und Höhe (WEB-T2, WEB-T3)
- [x] UX4b Punktinfo per Klick: Wetter im selben Popup (WEB-T7)
- [x] UX5 Karten im Kartenmenü klar benennen (Straßenkarte, Topokarte, Quellenzeilen)
- [x] UX6 Weitere Karten: Quellenentscheidung (basemap.at Gelände ja, Freemap und OpenSlopeMap später nach Rückfrage, Freizeitkarte nein; Messung im Browser am 04.12.2026 mit `scripts/spike_tile_sources.html`: OpenStreetMap und Freemap laden an allen vier Orten, basemap.at Gelände und Oberfläche über `mapsneu.wien.gv.at` in den drei Orten in Österreich (Zürich erwartungsgemäß nicht); die OpenSlopeMap-WMTS-Beschreibung ist aus dem Browser nicht abrufbar)
- [x] UX7b Outdoorkarte (Freemap) als Basiskarte; Rückfrage beim Team vor Veröffentlichung nachholen
- [x] UX7a Schummerung Österreich (basemap.at Gelände) als Layer
- [ ] UX7 Weitere Karten einbinden (je bestätigter Karte ein PR; UX7c OpenSlopeMap zurückgestellt am 02.12.2026)
- [ ] UX7d/UX7e Hangneigung: **zurückgestellt am 03.12.2026**; Rechenkern und zwei Messseiten gebaut, Messungen ausgewertet, Übergabe mit Optionen und Startvorlage in `docs/HANGNEIGUNG_UEBERGABE.md` (Ersatz für OpenSlopeMap, Plan in BEDIENUNG_PLAN)
- [x] UX8 Kartenmaßstab
- [x] UX9 Piktogramme der Schutzgebiets-Regeln überarbeiten (Liniensymbole statt Emojis)
- [x] UX10 GeoSphere: Quellenentscheidung (AP-2.1, Phase 2; Entscheidungsvorlage in DATENQUELLEN; Messung im Browser am 04.12.2026: der Data Hub antwortet mit `Access-Control-Allow-Origin: *`, Metadaten, Punktvorhersage (Innsbruck, Zürich) und Nowcast sind aus dem Browser abrufbar)
- [x] UX10a Wetter aus GeoSphere (C-LAEF) über Open-Meteo eingebunden (mit Rückfall auf Standardmodell; Test im Browser am 04.12.2026: Wetter und Quellenzeile live geprüft. Befund offen: `freezing_level_height` ist bei `geosphere_seamless` für alle Stunden leer (Open-Meteo liefert `null`, in Innsbruck, Zillertal und Zürich), die Nullgradgrenze fehlt daher im GeoSphere-Wetter und in der Routen-Wetteransicht (RI10b); der Rückfall greift nur bei Abruffehlern, nicht bei leeren Feldern)
- [x] UX10b Nowcast (15 min, 3 h) vom GeoSphere Data Hub eingebunden (ohne CORS keine Anzeige; CORS ist belegt, Test im Browser am 04.12.2026: Der Abruf gelingt, dauerte aber 4 bis über 60 s (Messung und Live-Prüfung); die App bricht nach 4 s ab, dann erscheint keine Nowcast-Zeile. Befund offen: Ob der Nowcast auf dem Gerät eines Nutzers rechtzeitig kommt, ist nicht gemessen)

### Phase 4 — Status: FUTURE
- [ ] Mobile App Framework
- [ ] Smartphone Sensor Integration
- [ ] Mobile Toolbox (Kompass, Hangneigungsmesser, etc.)
- [ ] Météo-France Integration
- [ ] AINEVA Integration
- [ ] ARSO Integration

### Phase 5 — Status: FUTURE
- [ ] Alpine Risk Engine GA
- [ ] Benutzerforschung & Refinement
- [ ] Community-Features
- [ ] Erweiterte Toolbox-Features

---

# 🔗 Arbeitspaket-Generator

Aus dieser Roadmap können neue Arbeitspakete abgeleitet werden:

**Phase 1 Arbeitspakete:**
- AP-1.1: DEM-Integration ✅ (RI12 umgesetzt; Steigung und Exposition: RI13, RI14)
- AP-1.2: OSM Infrastruktur-Abfragen
- AP-1.3: GPX-Analyse-Pipeline ✅ (RI1–RI10 umgesetzt; Terrain- und Befundebenen siehe ROUTE_INTELLIGENCE_PLAN.md)
- AP-1.4: Website Koordinaten- & Höhen-Werkzeuge
- AP-1.5: Website Distanz-Werkzeuge

**Phase 2 Arbeitspakete:**
- AP-2.1: GeoSphere Integration
- AP-2.2: ALBINA & SLF Parser ✅ (umgesetzt, siehe Technische Meilensteine)
- AP-2.3: Website Wetter-am-Punkt erweitert

**Phase 3 Arbeitspakete:**
- AP-3.1: BMI-Daten Georeferenzierung
- AP-3.2: Alpine Risk Engine (Beta)

**Phasenunabhängig:**
- AP-D.1: Design & Branding (Design System, Umbenennung in der Anwendung)

**Phase 4+ Arbeitspakete:**
- AP-4.1: Mobile App Sensor Integration
- AP-4.2: Internationale Lawinenlage (je Land ein Provider, Anleitung in AVALANCHE_ARCHITECTURE.md)
- AP-5.1: Alpine Risk Engine (GA) & Community

---

# 🏗️ Technische Meilensteine

## Mehrländriges Lawinenframework ✅

Technische Grundlage aller aktuellen und künftigen Lawinenquellen. Details: [AVALANCHE_ARCHITECTURE.md](AVALANCHE_ARCHITECTURE.md).

- [x] Provider-Architektur: `AvalancheProvider`, `CaamlV6Provider`, `AlbinaProvider`, `SLFProvider`, Registry; ein neues Land ist eine Klasse und eine Zeile
- [x] Standardmodell je Region (Quelle, Land, Region, Geometrie, Zeiten, Gefahrenstufen, Höhengrenzen, Lawinenprobleme, Expositionen, Gefahrenmuster, Kernaussage, Bulletintext) mit Schema-Prüfung in der Pipeline
- [x] Standardisiertes GeoJSON (Schema `mountain-radar/avalanche/2`), identische Properties für jede Quelle
- [x] Quellenunabhängiges Frontend: ein Regionsdatensatz, ein Popup, ein Symbolmodell (Gefahrenstufen, Expositionen, Lawinenprobleme, Gefahrenmuster), kein Quellenbezug im Code (per Test geprüft)
- [x] Euregio und Schweiz ohne Änderung der Bulletin-Daten migriert, GitHub Action unverändert, Tests erweitert
- [ ] Weitere Länder (Frankreich, Italien, Slowenien, übrige Bundesländer) als Provider, Lizenzen vorher klären
- [ ] Archiv der Bulletins (historische Lawinenlage), Lawinenunfälle, Risikobewertung, GPX-Tourenanalyse und KI-Auswertung auf Basis des Standardmodells (Konzept: Architektur, Abschnitt 12)

## Schutzgebiete: Filter, Symbole, Wildlife-Namen ✅

- [x] Filter nach Schutzgebietskategorie als Abschnitt „Filter Schutzgebiete“ im Bedienfeld „Karten & Layer“ (Schalter je Kategorie mit Farbfeld und Anzahl, „Alle“ und „Keine“, Statuszeile; gilt auch nach Aus- und Einschalten der Ebene)
- [x] Regeln im Popup mit Themensymbol und farbigem Rand nach Art der Regel (Verbot, eingeschränkt, erlaubt)
- [x] Wildlife im Popup als Schilder mit Symbol, Pflanzen und Lebensräume getrennt (Art laut Digitize API)
- [x] Tiernamen aufgelöst: Verknüpfungs-ID → Schutzgut → Name und Art, an echten Daten geprüft (Details: [WILDLIFE_ANALYSE.md](WILDLIFE_ANALYSE.md), Abschnitt 7)
- [x] Wildlife-Daten im Repository aktualisiert (Lauf „Schutzgebiete aktualisieren“ am 29.10.2026: 685 Gebiete mit Wildlife, 187 Namen)
- [ ] Darstellung der Wildlife-Einträge verbessern (lange Habitatnamen, Gruppierung)

## Kartenfilter im Bedienfeld „Karten & Layer“ ✅

- [x] Filter Sperrungen, Hinweise und Geplant als Abschnitt „Filter Sperrungen & Hinweise“ ins Bedienfeld verschoben (bestehende Filterlogik in `js/closures.js` unverändert, Suche bleibt im rechten Panel)
- [x] Checkboxen im rechten Seitenpanel entfernt, es gibt nur noch eine Bedienstelle für Kartenfilter

---

# 📚 Versionshistorie

| Version | Datum | Änderung |
|---------|-------|----------|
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

---

# 🔗 Zusätzliche Dokumentation

Diese Roadmap ist Teil eines größeren Dokumentationssystems:

- **DATENQUELLEN.md** — Vollständiger Katalog aller Datenquellen (15+) mit URLs, Lizenzen und Phasen
- **docs/WORKFLOW.md** — Entwicklungs-Workflow und Definition of Done
- **docs/STYLEGUIDE.md** — Design System von Mountain Radar
- **docs/BEDIENUNG_PLAN.md** — Arbeitsplan Bedienung und Karte (UX1–UX10: Fehler, Seitenleiste, Routenmenü, Punktinfo, Karten, Maßstab, Piktogramme; Arbeitsdokument)
- **docs/ROUTE_INTELLIGENCE_PLAN.md** — Entwicklungsplan Route Intelligence: GPX, Höhenprofil, Kontext entlang der Route, DEM, Geländebedeckung (Land Cover, RI15a–RI15e), Sonne und Schatten (RI15f–RI15k), Befunde (RI1–RI12 umgesetzt, Rest Plan; Arbeitsdokument)
- **docs/ALPINE_RISK_ENGINE.md** — Konzept der Alpine Risk Engine
- **docs/IDEENSAMMLUNG.md** — Ideen, die noch nicht in der Roadmap stehen
- **docs/LAWINENLAGE_ANALYSE.md** — Detaillierte Analyse der Lawinenlage-Integration
- **docs/AVALANCHE_ARCHITECTURE.md** — Lawinen-Framework: Provider, Datenmodell, GeoJSON-Schema, Erweiterung um neue Länder
- **docs/WILDLIFE_ANALYSE.md** — Analyse und Dokumentation der Wildlife-Daten
