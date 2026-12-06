# Mountain Radar – Route Intelligence Plan

> Status: Arbeitsplan. RI0 bis RI13a sind umgesetzt (Stand 05.12.2026), alles ab RI13b ist Plan. Der Gesamtstand steht in der Plattform-Landkarte der ROADMAP. Nach vollständiger Umsetzung wird dieser Plan gelöscht und Dauerhaftes (Entscheidungen E1 bis E18, Regeln) in ROADMAP und DATENQUELLEN übernommen.
>
> Ziel: Mountain Radar entwickelt sich in kleinen, einzeln mergebaren Schritten von der Kartenplattform zur Verarbeitung eigener Touren (Route Intelligence) und darauf aufbauend zur Alpine Risk Intelligence.
>
> Dieses Dokument ist ein Arbeitsplan, keine Zusage. Es beschreibt nur Geplantes. Was heute existiert, steht in ROADMAP und README. Maßgeblich für Phasen und Priorität bleibt die ROADMAP (die technischen Phasen 1–5 der ROADMAP und die vier Produktebenen dieses Plans sind zwei verschiedene Gliederungen: Ebene 2 und 3 liegen überwiegend in Phase 1–2, Ebene 4 in Phase 3 und später) (Phase 1: GPX, DEM, Höhenprofil; Phase 2: Wetter, Lawinenlage, Tourenwarnungen; Phase 3: Alpine Risk Engine Beta).

```
Ebene 1                Ebene 2                Ebene 3                Ebene 4
Kartenplattform   →    Route Intelligence  →  Terrain Intelligence → Alpine Risk Intelligence
(heute)                eine konkrete Tour     Gelände entlang        Quellen zusammenführen,
                                              der Route              später bewerten
```

---

# Produktevolution: vier Ebenen

Der Plan folgt einer Produktentwicklung in vier aufeinander aufbauenden Ebenen. Jede Ebene beantwortet eine andere Frage, nutzt die darunterliegende und ist für sich nützlich, auch wenn die nächste nie gebaut würde. Pakete (RI…) sind die Bausteine; **Stufen** (z. B. 2.1) gliedern die Ebenen in mergebare Zwischenschritte.

| Ebene | Leitfrage | Gegenstand | Ergebnis für Nutzer | Status |
|---|---|---|---|---|
| **1 Kartenplattform** | „Was ist hier?“ | ein Ort bzw. Kartenausschnitt | Karte mit Wetter, Lawinenlage, Schutzgebieten, Wildlife, Sperrungen & Hinweisen | **heute verfügbar** |
| **2 Route Intelligence** | „Was ist das für eine Tour?“ | eine konkrete Route (GPX) | eigene Tour auf der Karte, Länge, Höhenmeter, Höhenprofil; die vorhandenen Datenebenen entlang der Route | geplant (RI1–RI10) |
| **3 Terrain Intelligence** | „Wie ist das Gelände entlang der Tour?“ | Gelände unter und neben der Route | Steigung, Exposition, Hangneigung, Geländecharakteristik aus einem Höhenmodell; Geländebedeckung (Wald, offenes Gelände, Fels, Gewässer, Schnee/Eis) aus einem Land-Cover-Raster; Sonneneinstrahlung und Schatten aus Sonnenstand, Höhenmodell und Exposition | geplant (RI11–RI15k, RI20) |
| **4 Alpine Risk Intelligence** | „Worauf muss ich achten?“ | alle Quellen zusammen | einheitliche, erklärbare Befunde; später eine Risikobewertung | geplant (RI16–RI19, RI21) |

## Was jede Ebene ausmacht

### Ebene 1 – Kartenplattform (heute)

Ein Ort oder Ausschnitt wird betrachtet; jede Datenquelle steht für sich: Wetter am Punkt (Open-Meteo), Lawinenlage (Euregio, Schweiz), Schutzgebiete mit Regeln, Wildlife, Sperrungen & Hinweise; dazu Layer-System, Popup-System, Datenstatus, globale Suche, mobile Bedienung. **Liefert den späteren Ebenen:** Layer- und Popup-Gerüst, Standardmodell der Lawinenlage mit `levelAtAltitude`, Geometrien der Schutzgebiete und Sperrungen, Wetterabruf, Testmuster. Im Plan nur eine Aufgabe: Grundsatzentscheidungen (RI0).

### Ebene 2 – Route Intelligence

Der Gegenstand wechselt vom Ort zur **Tour**: Eine eigene Route wird geladen, dargestellt und gemessen. Danach wird sie mit den Quellen der Ebene 1 verknüpft („Route trifft Karte“). Die Ebene arbeitet mit dem, was in der GPX-Datei und in den vorhandenen Daten steht; sie berechnet kein Gelände und bewertet nichts.
- **Stufe 2.1 – Route als Objekt:** GPX-Parser, Routenmodell, Anzeige, Statistik, Höhenprofil, lokale Verwaltung (RI1–RI6).
- **Stufe 2.2 – Route trifft Kartenplattform (Übergangsphase):** Die bestehenden Quellen werden entlang der Route ausgewertet, **jede für sich und ohne Zusammenführung**: Schutzgebiete und Sperrungen, Lawinenlage, Wetter (RI7–RI10). Das ist das Verbindungsglied zwischen Ebene 1 und den höheren Ebenen: Es nutzt nur vorhandene Daten, bringt aber erstmals Routenpositionen (km) in alle Ergebnisse.

### Ebene 3 – Terrain Intelligence

Neue Information entsteht, die weder in der GPX-Datei noch in den vorhandenen Daten steht: aus einem **Höhenmodell** (DEM), aus der **Geländebedeckung** (Land Cover) und aus **Sonnenstand und Schatten**.
- **Stufe 3.1 – Höhenmodell:** Quelle klären, Zugriff bauen (RI11, RI12).
- **Stufe 3.2 – Geländeanalyse:** Steigung/Hangneigung und Exposition entlang der Route (RI13, RI14).
- **Stufe 3.3 – Darstellung und ergänzende Geländeanalysen:** Gelände im Höhenprofil (RI15); Geländebedeckung (Land Cover) entlang der Route (RI15a–RI15e); Sonneneinstrahlung und Schatten entlang der Route (RI15f–RI15k).
- **Stufe 3.4 – Geländecharakteristik:** Geländeformen wie Grat, Steilstufe, Mulde (RI20, zurückgestellt).

Terrain Intelligence **beschreibt** das Gelände (Zahlen, Klassen, Abschnitte). Sie sagt nichts über Gefahr; die Deutung gehört zu Ebene 4.

### Ebene 4 – Alpine Risk Intelligence

Hier werden die Ergebnisse der Ebenen 2 und 3 und der Plattformdaten **zusammengeführt**: Route, Wetter, Lawinenlage, Schutzgebiete, Terrain. Der Unterschied zu Stufe 2.2 ist die gemeinsame Sprache: ein Befundmodell, eine Liste, eine Engine, die Module nacheinander ausführt und Ausfälle sichtbar macht.
- **Stufe 4.1 – Befunde:** Befundmodell und Befundliste „Worauf achten?“ (RI16, RI17).
- **Stufe 4.2 – Zusammenführung:** Engine-Orchestrierung (RI18).
- **Stufe 4.3 – Terrain in der Zusammenführung:** Terrain-Befunde (RI19).
- **Stufe 4.4 – Risikobewertung (Konzept):** Ob und wie bewertet wird, ist offen; zunächst nur ein Konzept auf Basis der gesammelten Erfahrung (RI21, zurückgestellt).

Bis einschließlich Stufe 4.3 gilt: informieren, nicht entscheiden; kein Gesamtrisiko. Die Risikobewertung ist ausdrücklich das **spätere Ziel**, nicht Teil der ersten Engine.

## Übergänge zwischen den Ebenen (Gates)

Eine Ebene gilt als erreicht, wenn ihre Kriterien erfüllt sind; erst dann beginnt die nächste inhaltlich (Vorarbeiten wie RI0, RI7, RI11 dürfen früher laufen, weil sie keine Nutzerfunktion ändern).

| Übergang | Kriterien |
|---|---|
| **1 → 2** | RI0 entschieden; GPX-Verarbeitung läuft vollständig lokal; Route kann geladen und entfernt werden, ohne die vorhandene Anwendung zu verändern (RI1–RI3). |
| **2.1 → 2.2** | Routenobjekt mit km-Position stabil (RI2); Statistik und Profil liefern verlässliche Werte (RI4, RI5). |
| **2 → 3** | Mindestens Schutzgebiete/Sperrungen entlang der Route (RI8) sind nutzbar und das Muster „Route × Datenquelle“ hat sich bewährt; DEM-Quelle entschieden (RI11). |
| **3 → 4** | Mindestens zwei unabhängige Analysen liefern Ergebnisse mit km-Position (aus RI8, RI9, RI10 und/oder RI13/RI14); das Befundmodell kann an echten Ergebnissen geprüft werden. |
| **Innerhalb 4** | Risikobewertung (RI21) erst, wenn Befunde im Einsatz sind und Rückmeldungen vorliegen; Entscheidung E9 (Skala, Gewichtung) vorher getroffen. |

Hinweis zur Reihenfolge: Die Befunde (Ebene 4) brauchen Terrain nicht zwingend. RI16 bis RI18 können schon mit den Ergebnissen aus Stufe 2.2 starten, Terrain-Befunde (RI19) kommen nach. Ebene 4 beginnt also vor dem Ende von Ebene 3, ohne dass sich die Reihenfolge der Ergebnisse ändert.

---

# 1. Ausgangslage (Analyse)
## Was heute vorhanden ist und wiederverwendet wird

| Baustein | Stand | Bedeutung für Routen |
|---|---|---|
| Hosting | Statische Seite (GitHub Pages), kein Backend, ES-Module ohne Build, Leaflet 1.9.4 selbst gehostet | Alles Neue läuft zunächst **lokal im Browser**. Ein Backend ist eine eigene Entscheidung (E1, E10). |
| Karte | `js/map.js` (Karte, Kachelebenen, Ebenengruppen), `js/app.js` (Einstieg, Ereignisse) | Eine Route wird eine weitere Ebenengruppe, kein Umbau. |
| Layer-System | `js/layers.js`: `panel.addOverlay`, `addFilter`, `addLegend`; Panel in `js/layer_panel.js` | Die Routenebene wird mit einer Zeile angemeldet, die Legende über denselben Weg. |
| Popup-System | `mr-popup`, `.pa-pop`, `.pa-pop-head`, `.mr-kv`, `.mr-badge` (D8a–D8c), `esc()` in `js/html.js` | Routen- und Befund-Popups nutzen das Gerüst. Jeder Text aus einer GPX-Datei (Name, Beschreibung) läuft durch `esc()`. |
| Seitenleiste und Bottom Sheet | Karten `.mr-card`; Desktop schwebend (D10), mobil Sheet (D11); Überdeckungsabstände in `js/layout.js` (`coveredInsets`, `fitPadded`) | Eine „Route“-Karte passt in die Seitenleiste; Sprünge zur Route halten die Abstände bereits ein. |
| Datenstatus-Leiste | `js/status_bar.js` mit `setSourceStatus` | Analysen melden echte Zustände (lädt, Fehler, Quelle nicht erreichbar). |
| Globale Suche | `js/search.js`, `js/search_logic.js` mit Quellen-Schnittstelle | Später eine Gruppe „Meine Routen“ möglich (E13). |
| Wetter | `js/weather.js`: Open-Meteo, eine Abfrage je Punkt, inkl. `freezing_level_height` | Wetter entlang der Route = wenige Punktabfragen, keine neue Quelle. |
| Lawinenlage | Standardmodell mit Regionspolygonen (`data/avalanche/*_regions.geojson`); reine Logik `js/avalanche_logic.js` mit `levelAtAltitude(bulletin, altitude)` und `bulletinStatus` | Die Höhenlogik „Stufe in Höhe X“ existiert; es fehlt nur die Zuordnung Routenpunkt → Region. |
| Schutzgebiete, Sperrungen | GeoJSON-Geometrien in `data/`, Kategorien, Regeln, Wildlife | Der räumliche Schnitt mit einer Route ist reine Geometrie auf vorhandenen Daten. |
| Tests | Reine Logikmodule mit Browser-Testseiten `scripts/test_*.html`, gesammelt in `scripts/run_js_tests.py`; Python-Tests für die Pipeline | Das Muster „reine Logik ohne DOM + Testseite“ gilt für jedes Paket. |
| Risk-Engine-Konzept | `docs/ALPINE_RISK_ENGINE.md`: Module, Segmentierung, „Informieren statt entscheiden“, **kein Gesamtrisiko** | Die Prinzipien werden übernommen (Abschnitt 2). |

## Was fehlt (Stand 27.11.2026)

Umgesetzt sind GPX-Parser, Routenmodell, Anzeige, Statistik, Höhenprofil, Routenverwaltung, Kontext entlang der Route (Schutzgebiete, Sperrungen, Lawinenlage, Wetter) und der DEM-Zugriff (RI1 bis RI12). Offen laut ROADMAP: OSM Overpass, Wegschwierigkeit, Toolbox-Werkzeuge WEB-T2 bis T6, Tourenwarnungen und alles ab RI13. Seit 05.12.2026 gibt es zusätzlich den Tourenplaner (TP-1): Routen entstehen auch per Klick (Routing oder Luftlinie) und laufen durch dieselben Blöcke wie eine Datei.

Hinweis: Die frühere Abweichung zwischen `DATENQUELLEN.md` („In Umsetzung“) und ROADMAP („kein Code“) ist mit RI11 und RI12 behoben; DATENQUELLEN führt den DEM-Status jetzt nach dem tatsächlichen Stand.


## Kommunikation nach außen (Landing)

Die Landing Page benennt GPX-Analyse, Risikoanalyse, Terrain Intelligence und Alpine Risk Engine ausdrücklich als „Vision – noch nicht verfügbar“ (LP4). Kein Paket dieses Plans ändert die Landing Page, bevor eine Funktion nutzbar ist. Danach passt das Paket RI-L den Text an.

Statusnotiz: RI-L ist teilweise umgesetzt durch LP-1. Die Landing zeigt die eigene Route (RI1–RI10) als verfügbar im Abschnitt LP4 („Heute verfügbar: deine eigene Route“). GPX-Analyse bleibt Vision, jetzt als „Befunde je Abschnitt“ (RI16/RI17). Terrain Intelligence bleibt Vision (Steigung RI13a und Sonnenstand RI15f nur als Logik, ohne Anzeige). Bei jeder weiteren Anzeige (RI13b, RI14, RI15) und bei den Befunden (RI16/RI17) wird der Block bzw. die Vision-Karte erneut angepasst. Die Aussage „Kein Paket dieses Plans ändert die Landing Page, bevor eine Funktion nutzbar ist“ gilt weiter.

---

# 2. Grundprinzipien

1. **Eine Schicht pro Paket.** Jedes Paket gehört genau einer Schicht an: *Parser*, *Modell/Geometrie*, *Anzeige*, *Datenzugriff (DEM, Wetter)*, *Analyse-Logik*, *Befunde*. Kein Paket mischt GPX, DEM, Risk Engine, Analyse und UI. Wo UI nötig ist, steht die Logik vorher getestet bereit; das UI-Paket enthält keine neue Rechenlogik.
2. **Reine Logik zuerst.** Berechnungen liegen in Modulen ohne DOM und ohne Leaflet, mit Testseite (wie `avalanche_logic.js`, `search_logic.js`).
3. **Nur reale Daten.** Keine Platzhalter, keine erfundenen Werte, keine Beispielrouten im Produkt. Testdaten liegen unter `scripts/`. Fehlende Werte erscheinen als „unbekannt“, nie als Schätzung.
4. **Daten vor KI.** Die Engine liefert Befunde mit Quelle. KI-Erklärungen setzen belastbare Befunde voraus (Zurückgestellt, Abschnitt 9).
5. **Informieren statt entscheiden.** Keine Freigabe, keine Verbote, **kein Gesamtrisiko und keine Ampel für die ganze Tour**, solange nicht ausdrücklich entschieden (ALPINE_RISK_ENGINE.md: „Zu hohe Vereinfachung“).
6. **Erklärbar.** Jeder Befund nennt: was, wo (Abschnitt in km), woher (Quelle, Stand), was nicht bekannt ist.
7. **Karte bleibt Arbeitsfläche.** Neues erscheint als Layer, Seitenleisten-Karte oder Popup im bestehenden Designsystem (Komponenten aus D3), mit Hell/Dunkel, Mobil (Bottom Sheet), Tastatur und Touch-Zielen ab 44 px.
8. **Datenschutz.** Eine GPX-Datei verlässt den Browser nicht (E1). Abfragen an externe Dienste senden nur gerundete Koordinaten einzelner Stützpunkte.
9. **Rückbaubar.** Jedes Paket lässt sich per Revert entfernen. Neue UI-Elemente bleiben unsichtbar, solange keine Route geladen ist.

## Paketregeln für jeden PR

- Ein PR, ein Paket, eine Schicht; Ziel unter ca. 600 geänderten Zeilen ohne Testdaten. Große Pakete werden in a/b geteilt.
- PR immer gegen `main`; nach dem Merge prüfen, ob die Änderung wirklich in `main` liegt. Abhängige Pakete beginnen erst nach dem Merge ihrer Voraussetzung (keine gestapelten PRs).
- Tests: reine Logik per Testseite in `scripts/run_js_tests.py`; UI per Browser-Prüfung (Desktop 1440, Mobil 390 und 320, hell und dunkel) mit Screenshots unter `docs/screenshots/`.
- Dokumentation nach docs/WORKFLOW.md (ROADMAP, DATENQUELLEN, IDEENSAMMLUNG, README, STYLEGUIDE).
- Lawinen- und Warnfarben bleiben unverändert (STYLEGUIDE). Keine externen Ressourcen ohne Self-Hosting.

---

# 3. Ebenen, Stufen und Pakete

| Ebene | Stufe | Pakete | Schicht(en) | Nutzer sieht | Neue externe Daten |
|---|---|---|---|---|---|
| 1 Kartenplattform | 1.1 Entscheidungen | RI0 | Dokumentation | nichts | – |
| 2 Route Intelligence | 2.1 Route als Objekt | RI1–RI6 | Parser, Modell, Anzeige, Speicherung | eigene GPX-Route, Statistik, Höhenprofil | keine |
| 2 Route Intelligence | 2.2 Route trifft Kartenplattform | RI7–RI10 | Analyse-Logik, Anzeige, Datenzugriff | Schutzgebiete, Sperrungen, Lawinenlage, Wetter entlang der Route (je Quelle getrennt) | keine neue Quelle |
| 3 Terrain Intelligence | 3.1 Höhenmodell | RI11–RI12 | Entscheidung, Datenzugriff | nichts (Grundlage) | DEM |
| 3 Terrain Intelligence | 3.2 Geländeanalyse | RI13–RI14 | Analyse-Logik, Anzeige | Steigung, Exposition | – |
| 3 Terrain Intelligence | 3.3 Darstellung und ergänzende Geländeanalysen | RI15, RI15a–RI15k | Anzeige; Entscheidung, Datenzugriff, Analyse-Logik | Gelände im Profil; Geländebedeckung, Sonne und Schatten entlang der Route | Land Cover (Quelle offen, E15); Sonne: keine eigene Quelle, Berechnung im eigenen Code (E16) |
| 3 Terrain Intelligence | 3.4 Geländecharakteristik | RI20 (zurückgestellt) | Analyse-Logik | Geländeformen | ggf. DEM mit höherer Auflösung |
| 4 Alpine Risk Intelligence | 4.1 Befunde | RI16–RI17 | Modell, Anzeige | Liste „Worauf achten?“ | – |
| 4 Alpine Risk Intelligence | 4.2 Zusammenführung | RI18 | Orchestrierung | Einstieg „Route analysieren“ | – |
| 4 Alpine Risk Intelligence | 4.3 Terrain-Befunde | RI19 | Analyse-Logik | Gelände in der Befundliste | – |
| 4 Alpine Risk Intelligence | 4.4 Risikobewertung | RI21 (Konzept, zurückgestellt) | Konzept | – | – |
| übergreifend | Kommunikation | RI-L | Dokumentation | Landing, README | – |

Warum diese Reihenfolge: Ebene 2 ist ohne Datenquelle machbar und liefert sofort Nutzen (Toolbox WEB-T6). Stufe 2.2 nutzt nur Daten, die heute im Repository liegen, und liefert den ersten Mehrwert gegenüber einer normalen GPX-Anzeige. Ebene 3 braucht eine Quellen-, Lizenz- und Cache-Entscheidung und kommt erst, wenn Ebene 2 trägt. Ebene 4 bündelt, was vorher einzeln nachvollziehbar gebaut wurde; ihre Befundmodell-Pakete können bereits auf den Ergebnissen der Stufe 2.2 aufsetzen (siehe Gates).

**Abgrenzung 2.2 gegen Ebene 4:** In 2.2 zeigt jede Quelle ihr eigenes Ergebnis in ihrer eigenen Form (Schutzgebietsliste, Lawinenstufen je Abschnitt, Wetterwerte je Stützpunkt). Erst Ebene 4 übersetzt alle in ein gemeinsames Befundformat und führt sie zusammen.

**Vorstufe seit CT-2:** In der Routenansicht (Vollbreiten-Panel ab 1200 px) steht eine Befund-Zusammenfassung „Was erwartet mich?“ ohne Bewertung. Sie listet nur vorhandene Ergebnisse aus Stufe 2.2 (Schutzgebiete, Sperrungen, Lawinenlage, Wetter) mit Abschnitt in km, Quelle und Stand und nennt nicht geladene Quellen; sie ruft keine Quelle selbst ab und gibt keine Empfehlung. RI16 und RI17 ersetzen sie später durch Befundmodell und Befundliste oder speisen sie daraus.

---
# 4. Ebene 1 – Kartenplattform: Entscheidungen (Stufe 1.1)

### RI0 – Grundsatzentscheidungen festhalten

Ebene 1 · Stufe 1.1. Status: Erledigt (13.11.2026). Schicht: Dokumentation. Ergebnis: Abschnitt 13.

**Ziel:** Die Entscheidungen E1 bis E14 (Abschnitt 13) vor dem ersten Code bestätigen oder ändern. Ergebnis: E1 bis E6, E8, E10, E11, E13, E14 bestätigt (E4, E5, E6, E8 vorläufig bis zur Prüfung in RI1, RI4, RI7, RI10/RI11), E7 und E12 offen mit Frist, E9 Skala bestätigt.

**Umfang:** Eintrag der Entscheidungen im Plan; kein Code.

**Voraussetzungen:** keine.

**Risiken:** Entscheidungen werden verschoben. Gegenmaßnahme: Die Empfehlungen in Abschnitt 13 gelten, solange nichts anderes entschieden ist.

**Abhängigkeiten:** keine.

**Definition of Done:** Entscheidungen stehen im Plan, PR gemerged. (Erfüllt.)

---

# 5. Ebene 2 – Route Intelligence, Stufe 2.1: Route als Objekt

Ziel: Eine eigene Tour laden, auf der Karte sehen und messen. Keine externen Daten, keine Bewertung.

### RI1 – GPX-Parser (reine Logik)

Ebene 2 · Stufe 2.1. Status: Erledigt (15.11.2026). Schicht: Parser.

**Ziel:** GPX-Text in ein Rohmodell umwandeln.

**Umfang:**
- Neues Modul `js/gpx.js` ohne Karten- und DOM-Bezug; Eingabe ein String, Ausgabe `{ name, tracks[{ segments[[{lat, lon, ele?, time?}]] }], waypoints[], warnings[] }`.
- Unterstützt `trk/trkseg/trkpt`, optional `rte/rtept` und `wpt`; `ele` und `time` optional.
- Fehlerfälle liefern verständliche Meldungen statt Ausnahmen: ungültiges XML, leere Datei, Koordinaten außerhalb des Bereichs, fehlende Höhen.
- Sicherheit: XML nur über `DOMParser`, keine Auswertung von Inhalten, Größenlimit (E4).
- Testseite `scripts/test_gpx.html` mit kleinen synthetischen GPX-Strings (gültig, mehrere Segmente, ohne Höhe, ohne Zeit, defekt, sehr groß), aufgenommen in `scripts/run_js_tests.py`.

**Nicht im Umfang:** Datei-Auswahl, Anzeige, Statistik, Glättung, Speichern.

**Voraussetzungen:** RI0.

**Risiken:** GPX-Varianten (Garmin-, Komoot-, Strava-Erweiterungen, Namensräume), Mehrdeutigkeit Track/Route, große Dateien blockieren den Hauptthread. Gegenmaßnahme: nur Kernelemente lesen, Erweiterungen ignorieren, Limit mit klarer Meldung.

**Abhängigkeiten:** keine.

**Definition of Done:** Testseite grün, Fehlerfälle getestet, keine Änderung der Oberfläche, ROADMAP („GPX-Parser“) und Plan aktualisiert, PR gemerged.

**Umsetzungshinweise (15.11.2026):**
- `js/gpx.js` exportiert `parseGpx(text)`, `MAX_BYTES` (10 MB) und `MAX_POINTS` (200 000) nach E4. Ergebnis: `{ ok, error, name, tracks, routes, waypoints, warnings }`; bei Fehlern `ok: false` mit deutscher Meldung und leeren Listen, es wird nie geworfen. `routes` (rte/rtept) kam zum Rohmodell des Plans hinzu, `name` ist `null`, wenn die Datei keinen Namen enthält. `time` ist ein Zeitpunkt in Millisekunden seit 1970 oder `null`, `ele` Meter oder `null` (E3).
- Gelesen wird nur über direkte Kindelemente (`trk/trkseg/trkpt`, `rte/rtept`, `wpt`, `metadata/name`), unabhängig von Namensraum und Präfix; Erweiterungen (`extensions`) bleiben unbeachtet, auch gleichnamige Elemente darin. Punkte mit unlesbaren oder außerhalb des Bereichs liegenden Koordinaten werden übersprungen und als Warnung gezählt; ein Track ohne gültigen Punkt gilt als Fehler. Dateien mit Dokumenttyp-Deklaration oder Entitäten werden abgelehnt.
- Messung zu E4 (Headless-Browser, synthetische Datei): 200 000 Punkte (6,5 MB, kompakte Punkte) werden in rund 2 s gelesen; 200 001 Punkte und Dateien über 10 MB werden abgelehnt. Bei üblichen Punkten mit Höhe und Zeit (rund 100 Byte je Punkt) greift die Größengrenze schon bei etwa 100 000 Punkten. **Die Werte aus E4 bleiben unverändert**; die Lesezeit von rund 2 s am Limit blockiert den Hauptthread und ist bei RI3 (Laden) mit einem Hinweis „Datei wird gelesen“ zu beachten.
- Ein Segment wird nicht zusammengesetzt (RI2); mehrere Segmente erzeugen die Warnung „Lücken in der Aufzeichnung“. Sind Track und Route vorhanden, werden beide geliefert, RI2 wählt den Track.

### RI2 – Routenmodell und Geometrie (reine Logik)

Ebene 2 · Stufe 2.1. Status: Erledigt (15.11.2026). Schicht: Modell/Geometrie.

**Ziel:** Aus dem Rohmodell ein einheitliches Routenobjekt bilden, auf dem alle späteren Analysen aufsetzen (Entwurf in Abschnitt 11).

**Umfang:**
- `js/route_model.js`: `createRoute(gpxModel)`; mehrere Segmente werden zu einer Linie zusammengesetzt, Lücken werden vermerkt.
- `js/geo.js`: Haversine-Distanz, kumulierte Strecke, Punkt bei Streckenkilometer, Abstand Punkt–Linie, Vereinfachung (Douglas-Peucker) für die Darstellung, Abtastung in festen Abständen.
- Testseite `scripts/test_route_model.html` mit bekannten Referenzdistanzen.

**Nicht im Umfang:** Höhenstatistik, Anzeige.

**Voraussetzungen:** RI1.

**Risiken:** Genauigkeit bei Sprüngen und Duplikaten. Gegenmaßnahme: Toleranzen im Test dokumentieren.

**Abhängigkeiten:** RI1.

**Definition of Done:** Funktionen getestet, Modellfelder dokumentiert, keine UI-Änderung, PR gemerged.

**Umsetzungshinweise (15.11.2026):**
- js/route_model.js exportiert createRoute(gpxModel) (Ergebnis { ok, error, route }, wirft nie) und displayLines(route, toleranceM) (Linien für die Karte, an Lücken getrennt, vereinfacht). Das Routenobjekt entspricht dem Entwurf in Abschnitt 11; ergänzt um lengthM und warnings. hasElevation/hasTime sind wahr, wenn mindestens ein Punkt Höhe bzw. Zeit hat; einzelne fehlende Höhen bleiben 
ull (RI4 muss damit umgehen).
- Auswahl: der erste Track mit allen Segmenten, ohne Track die erste Route; weitere Tracks/Routen werden nicht verwendet und als Warnung vermerkt. Lücken zwischen Segmenten werden in gaps vermerkt und **zählen nicht zur Strecke** (dist springt dort nicht); Abstands- und Darstellungsfunktionen behandeln den Sprung nicht als Linie.
- js/geo.js: haversine, cumulativeDistances, pointAtKm, sampleAlong, distanceToLine (liefert Abstand und Streckenkilometer), simplify (Douglas-Peucker, iterativ, gibt Indizes zurück). Kugelmodell (R = 6 371 008,8 m), lokale ebene Projektion für Abstand und Vereinfachung. Toleranzen im Test: 0,5 m bei Kilometerstrecken, Zentimeter bei Abstand und Interpolation. Höhen werden bei pointAtKm nur interpoliert, wenn beide Nachbarn eine Höhe haben.
- Getestet mit scripts/test_route_model.html (16 Tests, analytische Referenzwerte, 200 000 Punkte für simplify).
### RI3 – GPX laden und auf der Karte anzeigen

Ebene 2 · Stufe 2.1. Status: Erledigt (15.11.2026). Schicht: Anzeige.

**Ziel:** Der Nutzer wählt eine GPX-Datei, die Route erscheint als Ebene auf der Karte.

**Umfang:**
- Knopf „GPX laden“ (Dateiauswahl, am Desktop optional Drag & Drop) und „Route entfernen“ in einer Karte „Route“ der Seitenleiste bzw. des Sheets; ohne Route erscheint nur der Knopf, kein Platzhaltertext.
- Neue Ebenengruppe in `js/map.js`, Anmeldung in `js/layers.js` („Meine Route“), Legendenzeile, Linie, Start- und Zielmarker, Zoom auf die Route mit `fitPadded`.
- Fehler über `warn`/`unwarn`, Zustand über die Datenstatus-Leiste („Route: geladen“, ohne erfundenen Zeitstempel).
- Ladehinweis: Während die Datei gelesen wird, erscheint „Datei wird gelesen“ (Zustand „lädt“ in der Datenstatus-Leiste bzw. in der Routenkarte), danach Erfolg oder Fehlermeldung. Grund: Der Parser braucht bei Dateien am Limit (E4) rund 2 s und blockiert dabei den Hauptthread (Messung in RI1). Der Hinweis muss vor dem Parsen sichtbar gezeichnet sein (z. B. ein Frame Pause vor `parseGpx`).
- Nur eine Route gleichzeitig geöffnet (Verwaltung in RI6). Popup mit Namen über `esc()`.

**Nicht im Umfang:** Statistik, Profil, Speichern, Analyse.

**Voraussetzungen:** RI1, RI2.

**Risiken:** Überdeckung durch schwebende Karten, Performance bei sehr vielen Punkten (vereinfachte Darstellung aus RI2), Kontrast der Linie in Hell/Dunkel, Dateidialog auf iOS/Android.

**Abhängigkeiten:** RI1, RI2.

**Definition of Done:** Route lädt, wird angezeigt und lässt sich entfernen; ohne Route ist die Anwendung unverändert; Screenshots Desktop/Mobil, hell/dunkel; STYLEGUIDE ergänzt; ROADMAP aktualisiert; PR gemerged.

**Umsetzungshinweise (15.11.2026):**
- `js/route.js` (Oberfläche und Karte) und `js/route_logic.js` (rein: `checkFile`, `routeTitle`, `routeStatus`, `STATUS_LOADING`; getestet mit `scripts/test_route_load.html`). Die Karte „Route“ steht in `app.html` zwischen Wetter und Sperrungen; „Route entfernen“ erscheint erst mit einer Route, der Knopf heißt danach „Andere GPX laden“.
- Ablauf: Dateiprüfung vor dem Lesen (leer oder über 10 MB wird gar nicht gelesen), Ladehinweis „Datei wird gelesen …“ (Routenkarte und Datenstatus-Leiste), ein Frame Pause, dann `file.text()` → `parseGpx` → `createRoute`. Schlägt das Laden fehl, bleibt eine bereits geladene Route bestehen; die Meldung kommt über `warn('route', …)`. Während des Lesens ist der Knopf gesperrt.
- Anzeige: Linie aus `displayLines` (Vereinfachung 3 m, an Lücken getrennt) mit heller Kontur, Start und Ziel als Punkte mit Tooltip, Popup mit Namen über `esc()`; Zoom mit `fitPadded` (höchstens Zoomstufe 15), mobil gibt das Sheet vorher die Karte frei. Ebene „Meine Route“ und Legende werden erst beim ersten Laden im Bedienfeld angemeldet (ohne Route bleibt die Oberfläche unverändert) und bleiben nach „Route entfernen“ als leere Ebene bestehen, der Statuseintrag „Route“ verschwindet wieder (neuer Zustand `none` in `status_bar.js`). Drag & Drop der Datei auf die Karte ist umgesetzt.
- Die Datenstatus-Leiste zeigt „Route: geladen“ mit Punktzahl; Lücken und Warnungen des Parsers machen den Zustand „eingeschränkt“. Es gibt keinen Zeitstempel. Länge und Höhenmeter folgen mit RI4, nicht hier.
- Seitenleiste jetzt mit drei Karten: Auf 900 px hohen Desktops scrollt die Seitenleiste, die Liste der Sperrungen liegt unter der Routenkarte; `scripts/test_layout.html` prüft drei statt zwei Karten. Der Titel des Sheets lautet weiterhin „Wetter und Sperrungen“.
- Geprüft in einem Headless-Browser (CDP) mit synthetischer GPX (zwei Segmente, Name mit HTML-Zeichen, defekte Datei): Laden, Fehlermeldung, Entfernen, Popup maskiert; Desktop 1440 und Mobil 390 und 320, hell und dunkel. Screenshots: `docs/screenshots/route-*.png`. Echtgerät-Test (iOS/Android Dateidialog) steht aus.

### RI4 – Routenstatistik (aus den GPX-Höhen)

Ebene 2 · Stufe 2.1. Status: Erledigt (15.11.2026). Schicht: Analyse-Logik mit kleiner Anzeige.

**Ziel:** Länge, Höhenmeter und Höhenbereich der Route zeigen.

**Umfang:**
- `js/route_stats.js`: Länge, Anstieg, Abstieg, höchster und tiefster Punkt, Dauer nur bei vorhandenen Zeitstempeln. Höhen aus der Datei, mit dokumentierter Glättung (E5); fehlende Höhen als „keine Höhendaten in der Datei“.
- Anzeige als `.mr-kv`-Zeilen in der Routenkarte, mit Hinweis zur Methode.
- Testseite `scripts/test_route_stats.html`.

**Nicht im Umfang:** DEM-Höhen, Steigung, Profil, Gehzeitschätzung.

**Voraussetzungen:** RI2, RI3.

**Risiken:** Abweichung der Höhenmeter zu anderen Apps. Gegenmaßnahme: Methode im UI nennen.

**Abhängigkeiten:** RI2, RI3.

**Definition of Done:** Werte gegen Referenzstrecken getestet, Methodenhinweis sichtbar, Dokumentation und ROADMAP aktualisiert, PR gemerged.

**Umsetzungshinweise (15.11.2026):**
- `js/route_stats.js` (rein): `routeStats(route, hysteresisM)` liefert Länge, Anstieg, Abstieg, höchsten und tiefsten Punkt, Zahl der Punkte mit und ohne Höhe und die Dauer; `statsRows(stats)` liefert die Anzeigezeilen, den Methodenhinweis und einen Datenhinweis. Getestet mit `scripts/test_route_stats.html` (12 Tests). Die Oberfläche (`js/route.js`) berechnet die Statistik einmal beim Laden und zeigt sie als `.mr-kv` in der Routenkarte; Analyseergebnisse hängen nicht an der Route.
- Verfahren (E5): Hysterese mit Bezugspunkt, Schwelle `HYSTERESIS_M = 5`. Eine Änderung zählt, sobald sie seit dem letzten gezählten Bezugspunkt mindestens 5 m beträgt (genau 5 m zählt, 4,9 m nicht). Der Bezugspunkt wird an Lücken zurückgesetzt, ein Höhensprung über eine Lücke zählt nicht. Eine am Ende noch unter der Schwelle liegende Änderung zählt nicht. Höchster und tiefster Punkt sind ungeglättete Rohwerte der Datei.
- Fehlende Höhen: Einzelne fehlende Höhen werden übersprungen, die Zahl steht als Hinweis in der Anzeige („x von n Punkten haben keine Höhe“). Ohne jede Höhe erscheint nur die Länge und „Höhen: keine Höhendaten in der Datei“, kein Methodenhinweis. Die Dauer („Dauer der Aufzeichnung“, erster bis letzter Zeitstempel, Pausen eingeschlossen) erscheint nur mit mindestens zwei verschiedenen Zeitstempeln in richtiger Reihenfolge.
- Länge ist `route.lengthM` aus RI2 (Lücken zählen nicht). Anzeige in Metern unter 1 km, sonst Kilometer mit einer Nachkommastelle.
- Kalibrierung zu E5: Geprüft an synthetischen Referenzstrecken mit bekanntem Anstieg (glatt exakt; mit ±2 m Rauschen bleibt der Anstieg bei 500 m innerhalb von 6 m, auf flacher Strecke werden 0 m gezählt, eine Rohsumme käme dort auf 4 m je Punkt). **E5 bleibt „bestätigt, vorläufig“**: Echte Aufzeichnungen (Smartphone, Barometer, Uhr) und der Vergleich mit anderen Apps stehen aus; der Wert 5 m ist eine benannte Konstante und lässt sich ändern.
- Geprüft in einem Headless-Browser mit synthetischer GPX (60 Punkte, Höhen, Zeitstempel, Name mit HTML-Zeichen): Statistik erscheint, der Name bleibt als Text. Screenshots stehen aus.
### RI5 – Höhenprofil

Ebene 2 · Stufe 2.1. Status: Erledigt (15.11.2026). Schicht: Anzeige (Diagramm).

**Ziel:** Profil Höhe über Strecke, verbunden mit der Karte (Toolbox WEB-T6).

**Umfang:**
- `js/elevation_profile.js`: SVG-Diagramm ohne Chart-Bibliothek, Achsenbeschriftung, Hover/Touch zeigt die Position auf der Karte, Tastaturbedienung, Textalternative mit Kerndaten.
- Platz in der Routenkarte; keine neue schwebende Karte.
- Skalierung und Abtastung als getestete Logik.

**Nicht im Umfang:** Befundmarker (RI17). Steigung als Kartenlayer ist ein eigenes Paket (ROADMAP, Phase 1).

**Voraussetzungen:** RI4.

**Risiken:** Platz mobil, Touch-Genauigkeit, Performance (Abtastung auf Pixelbreite).

**Abhängigkeiten:** RI4.

**Definition of Done:** Profil Desktop und Mobil lesbar, Karte und Diagramm verbunden, Kontrast AA, Screenshots, Dokumentation, PR gemerged.

**Umsetzungshinweise (15.11.2026):**
- `js/profile_logic.js` (rein, getestet mit `scripts/test_profile.html`, 13 Tests): `profileSeries` (Linienzüge aus den Punkten mit Höhe, getrennt an Lücken; einzelne fehlende Höhen werden übersprungen, nie als 0 gezeichnet; ohne mindestens zwei Höhenwerte kein Profil), `decimate` (Abtastung auf Pixelbreite: je Pixelspalte höchstens kleinster und größter Wert, Spitzen bleiben erhalten), `niceTicks` und `makeScale` (1-2-5-Achsenmarken, mindestens 20 m Höhenbereich, damit flache Strecken nicht aufgeblasen werden), `profilePaths`, `stepPosition` (Tastaturschritte), `positionText`, `profileSummary`. Beim Test fiel ein Gleitkommarest in den Achsenmarken (0,30000000000000004) auf; behoben.
- `js/elevation_profile.js` (Oberfläche): SVG in der Routenkarte unter der Statistik, keine neue schwebende Karte. Maus (Hover), Touch (waagerechtes Wischen, `touch-action: pan-y`) und Tastatur (Pfeile 1 %, Bild 10 %, Pos1/Ende, Esc) melden die Position an `js/route.js`; dort erscheint ein Marker in der Routenebene. Der Marker wird bei Bedarf mit `panInside` und den überdeckten Rändern aus `coveredInsets` ins freie Kartenfeld geholt (mobil verdeckt das Sheet einen Teil der Karte). Die Breite folgt der Karte (ResizeObserver); ohne Höhendaten bleibt der Bereich verborgen (die Statistik nennt „keine Höhendaten in der Datei“).
- Barrierefreiheit: Das Diagramm ist ein `role="slider"` mit `aria-valuetext` („km 7,1 · 1.457 m“), sichtbarem Textfeld mit derselben Angabe und einer Textalternative mit Kerndaten (Länge, tiefster/höchster Punkt, Anstieg, Abstieg). Linie und Beschriftung nutzen die vorhandenen Farben `--mr-route`/`--mr-text-muted`; ein gesonderter Kontrastnachweis (AA) mit Messwerten steht noch aus. STYLEGUIDE ergänzt.
- Geprüft in einem Headless-Browser (CDP) mit synthetischer GPX (300 Punkte, eine Lücke): Desktop 1440, Mobil 390 und 320, hell und dunkel; Maus-Hover, Touch, Tastatur, Marker auf der Karte, Entfernen der Route (Profil und Marker verschwinden). Screenshots: `docs/screenshots/profil-*.png`. Dabei fiel ein Fehler auf (der Marker erschien nach dem Ausblenden nicht wieder) und wurde behoben. Echtgerät-Test (Touch-Genauigkeit, iOS/Android) steht aus.

### RI6 – Routenverwaltung (lokal)

Ebene 2 · Stufe 2.1. Status: Erledigt (15.11.2026), auf ausdrücklichen Wunsch vor der Rückmeldung zu RI3 bis RI5 umgesetzt. Schicht: Speicherung.

**Ziel:** Mehrere Routen im Browser behalten, wechseln, benennen, löschen, exportieren.

**Umfang:** Speicherung nach E2 (Empfehlung IndexedDB), Liste „Meine Routen“, Umbenennen, Löschen, GPX-Export; Hinweis, dass Daten nur auf diesem Gerät liegen. Test der Speicherlogik inklusive Fehlerfälle (Speicher voll, privater Modus).

**Nicht im Umfang:** Konto, Synchronisation, Teilen, Server.

**Voraussetzungen:** RI3, E2.

**Risiken:** Datenverlust durch Browserbereinigung, Speicherlimits, Datenschutz (Routen verraten Wohnorte). Gegenmaßnahme: Export, deutliche Hinweise, keine Übertragung.

**Abhängigkeiten:** RI3, E2.

**Definition of Done:** Routen überleben Neuladen, Löschen entfernt sie vollständig, Fehlerfälle sichtbar, Dokumentation, PR gemerged.

**Umsetzungshinweise (15.11.2026):**
- Speicher (E2): IndexedDB-Datenbank `bergbedingungen-routes` (Version 1) mit zwei Speichern: `routes` (Kopfdaten: `id`, `name`, `lengthM`, `points`, `bytes`, `savedAt`) und `files` (Originaltext der GPX-Datei unter derselben `id`). Beide werden in **einer** Transaktion geschrieben und gelöscht, sodass nichts halb gespeichert wird und nach dem Löschen nichts zurückbleibt (im Test auch im Rohspeicher geprüft). Gespeichert wird der Originaltext, nicht das Routenobjekt: Der Export ist verlustfrei, und Parser und Statistik können sich ändern, ohne dass ein Datenformat migriert werden muss. Beim Öffnen wird die Datei wie beim Laden neu gelesen (`parseGpx` → `createRoute`).
- Module: `js/route_store.js` (IndexedDB, `createStore`: `list`, `add`, `getFile`, `rename`, `remove`), `js/route_store_logic.js` (rein: Namen, Grenzen, Sortierung, Dateiname, Fehlertexte, Hinweistext), `js/route_saved.js` (Liste „Meine Routen“), Anbindung in `js/route.js`. Getestet mit `scripts/test_route_store.html` (11 Tests, echtes IndexedDB mit eigener Test-Datenbank: Neuladen simuliert durch neue Verbindung, Umbenennen, doppelte Kennung, vollständiges Löschen, fehlendes IndexedDB). Weil IndexedDB in einem eigenen Thread läuft, wartet der Modus `--dump-dom` mit virtueller Zeit nicht darauf; `scripts/run_js_tests.py` führt diese Seite daher über den kleinen Chrome-DevTools-Client `scripts/cdp_client.py` (nur Standardbibliothek) in echter Zeit aus.
- Bedienung: Speichern ist **ausdrücklich** („Auf diesem Gerät speichern“ erscheint, sobald eine nicht gespeicherte Route geöffnet ist); nichts wird automatisch abgelegt, weil Routen Wohnorte verraten können. Die Karte „Meine Routen“ erscheint erst mit mindestens einer gespeicherten Route (ohne Routen bleibt die Oberfläche unverändert) und zeigt je Route Name, Länge und Speicherdatum (das Datum des Speicherns, kein erfundener Zeitstempel). Aktionen: Öffnen, Umbenennen (Eingabefeld in der Zeile, Enter/Esc), Exportieren (Originaldatei, Dateiname aus dem Namen), Löschen (mit Rückfrage). Die geöffnete Route ist als „Geöffnet“ markiert. Hinweis in der Liste: Routen liegen nur in diesem Browser auf diesem Gerät, nichts wird übertragen, eine Browserbereinigung kann sie löschen, daher Export.
- Grenzen: höchstens 20 gespeicherte Routen (`MAX_ROUTES`), Namen höchstens 80 Zeichen; je Datei gilt weiter die Grenze von 10 MB aus E4. Der Export gibt die Originaldatei zurück; ein nach dem Speichern geänderter Name steht nur im Dateinamen und in der Liste, nicht im `<name>` der GPX-Datei.
- Fehlerfälle: Speicher voll (`QuotaExceededError`), IndexedDB nicht verfügbar (fehlt, gesperrt, privater Modus), Route nicht gefunden und Limit erreicht erscheinen als Meldung über `warn('route', …)`; die geöffnete Route bleibt dabei unverändert. Ist der Speicher beim Start nicht verfügbar, bleibt die Oberfläche still, der Hinweis erscheint erst beim Versuch zu speichern.
- Geprüft in einem Headless-Browser (CDP): Laden → Speichern → Neuladen → Öffnen → Umbenennen → Exportieren → Löschen (danach 0 Köpfe und 0 Dateien im Speicher); Name mit HTML-Zeichen bleibt Text; Fehlertext bei nicht verfügbarem IndexedDB; Desktop 1440 hell und dunkel, Mobil 390 dunkel. Screenshots: `docs/screenshots/verwaltung-*.png`. **Nicht geprüft:** echter privater Modus und echter voller Speicher, Echtgerät (iOS/Android; Safari löscht Website-Daten nach längerer Nichtnutzung), Verhalten bei mehreren offenen Tabs.
- Offen: Rückmeldung zu Bedienung und Grenzen (20 Routen). `navigator.storage.persist()` wurde bewusst nicht eingebaut, weil die Anfrage ein Bestätigungsfenster auslösen kann.

---
# 6. Ebene 2 – Route Intelligence, Stufe 2.2: Route trifft Kartenplattform (Übergangsphase)

Ziel: Die Route mit Daten verknüpfen, die Mountain Radar schon besitzt. Keine neue Datenquelle, kein DEM. Logik und Anzeige kommen in getrennten PRs.

### RI7 – Räumlicher Schnitt Route × Polygone (reine Logik)

Ebene 2 · Stufe 2.2. Status: Erledigt (15.11.2026). Schicht: Analyse-Logik.

**Ziel:** Berechnen, welche Streckenabschnitte (von km bis km) in welchen Polygonen liegen.

**Umfang:**
- `js/route_overlay.js`: Punkt-in-Polygon (Löcher, MultiPolygon), Bounding-Box-Vorauswahl, Abschnittsbildung entlang der Route; Abtastung in festen Abständen (E6).
- Allgemein gehalten: Eingabe Route plus GeoJSON-Features, Ausgabe `{ featureId, fromKm, toKm }`. Kennt weder Schutzgebiete noch Lawinen.
- Testseite `scripts/test_route_overlay.html`.

**Nicht im Umfang:** Daten laden, Anzeige, Regeln der Gebiete.

**Voraussetzungen:** RI2.

**Risiken:** Performance mit `data/protected_areas_alps.geojson`, Randfälle an Polygongrenzen. Gegenmaßnahme: Bounding-Box-Filter, Messung an der echten Datei.

**Abhängigkeiten:** RI2.

**Definition of Done:** Logik inklusive Randfällen getestet, Laufzeitmessung dokumentiert, keine UI-Änderung, PR gemerged.

**Umsetzungshinweise (15.11.2026):**
- `js/route_overlay.js` (rein, keine UI-Änderung): `routeOverlay(route, features, opts)` liefert `{ sections: [{ featureId, fromKm, toKm }], skipped }`, sortiert nach `fromKm`; `prepareFeatures(features, idOf)` bereitet die Features einmal vor (flache Ringe, Umgebungsrechteck je Polygon und Feature) und lässt sich für mehrere Routen wiederverwenden; `pointInPolygon(lon, lat, polygon)` (Strahlverfahren, Löcher, MultiPolygon). Unterstützt `Polygon` und `MultiPolygon` (seit RI8 auch Linien und Punkte, siehe dort); andere oder ungültige Geometrien werden übersprungen und in `skipped` gezählt, die Funktionen werfen nie. Kennung: `feature.id`, sonst `properties.uuid` (so heißt sie in `protected_areas_alps.geojson`), sonst `properties.id`, sonst der Index; mit `opts.idOf` überschreibbar.
- Verfahren (E6): Abtastung je zusammenhängendem Routenstück (an Lücken getrennt) alle 25 m (`SAMPLE_STEP_M`, mit `opts.stepM` änderbar). Je Probe werden nur Features geprüft, deren Umgebungsrechteck sie enthält; Features außerhalb der Routen-Begrenzung entfallen vorab. Aufeinanderfolgende Proben innerhalb eines Features bilden einen Abschnitt; Ein- und Austritt werden zwischen der letzten Probe außen und der ersten innen durch Halbieren auf rund 1,5 mm eingegrenzt. Abschnitte entstehen also aus Ereignissen, die Genauigkeit der Grenzen hängt nicht vom Abtastabstand ab (Test mit 7, 25 und 100 m). Abschnitte reichen nie über eine Lücke der Route hinweg; die Kilometerangaben sind Streckenkilometer des Routenobjekts (Lücken zählen nicht zur Strecke).
- **Bekannte Grenze:** Eine Durchquerung, die kürzer als der Abtastabstand ist und zwischen zwei Proben liegt, wird nicht gefunden (im Test: 5 m breites Polygon zwischen zwei Proben entgeht, 60 m breites wird gefunden). Ein Punkt genau auf dem Polygonrand gilt je nach Kante als innen oder außen; das wirkt sich nur im Millimeterbereich aus.
- Messung an der echten Datei (Headless-Browser, `data/protected_areas_alps.geojson`, 2 551 Features, 15,8 MB; synthetische Route Garmisch bis Meran, 111 km, 1 001 Punkte): Vorbereitung aller Features rund 280 ms (einmalig), Schnitt rund 80 bis 90 ms, 3 Abschnitte. Mit 5 m statt 25 m Abtastung ergeben sich dieselben 3 Abschnitte mit derselben Gesamtlänge; E6 (25 m) bleibt damit für diese Strecke bestätigt. **Das ist eine einzelne Strecke**: ein Vergleich an mehreren echten Touren in dichten Schutzgebietsgebieten steht aus, E6 bleibt „bestätigt, vorläufig“.
- Getestet mit `scripts/test_route_overlay.html` (14 Tests; laufen im Runner über den DevTools-Client in echter Zeit, weil die Laufzeit gemessen wird): Punkt in Polygon (Loch, konkave Form), Ein- und Austritt, Start oder Ziel im Polygon, MultiPolygon, Loch trennt Abschnitt, überlappende Features, Lücke, Unabhängigkeit vom Abtastabstand, Abtastgrenze, ungültige Eingaben, leere Eingaben, einzelner Punkt, echte Daten.

### RI8 – Schutzgebiete und Sperrungen entlang der Route

Ebene 2 · Stufe 2.2. Status: Erledigt (15.11.2026). Schicht: Anzeige auf vorhandener Logik.

**Ziel:** „Diese Route berührt folgende Schutzgebiete und Sperrungen“ mit Abschnitt und Regeln.

**Umfang:**
- RI7 auf die bereits geladenen Schutzgebiete und Sperrungen/Hinweise anwenden (kein neuer Abruf); Liste „Entlang der Route“ mit Namen, Kategorie, km-Bereich; Klick springt zum Abschnitt und öffnet das vorhandene Popup.
- Betroffene Streckenabschnitte auf der Karte hervorheben (ohne Änderung der Warnfarben).
- Neutrale Sprache („berührt“), Regeln wie im Popup mit Quelle und Stand.
- Zustand „noch nicht geladen“ statt leerem „keine Treffer“.

**Nicht im Umfang:** Bewertung („Konflikt“), Empfehlungen, Gesamturteil.

**Voraussetzungen:** RI3, RI7.

**Risiken:** „Keine Treffer“ wirkt wie „kein Risiko“. Gegenmaßnahme: Ohne Treffer steht „Keine Überschneidung mit der Route.“ ohne Zahl. Gesamtbestand und Datenstand stehen getrennt in der Zeile „Datenbestand gesamt“. Der Hinweis „keine Aussage über Risiken“ bleibt.

**Abhängigkeiten:** RI3, RI7.

**Definition of Done:** Treffer stimmen mit der Kartendarstellung überein (Stichproben an echten Gebieten), Lade- und Fehlerzustände, Screenshots, Dokumentation, PR gemerged.

**Umsetzungshinweise (15.11.2026):**
- Aufbau: `js/route_sources.js` (Anmeldestelle ohne Abhängigkeiten: Quellen melden `{ state, features, describe(index), count, stand }`), `js/route_context_logic.js` (rein: Einträge bilden, Texte, Zusammenfassung, Linienzug eines Abschnitts), `js/route_context.js` (Oberfläche und Hervorhebung auf der Karte). `js/protected_areas.js` und `js/closures.js` melden nach dem Laden bzw. bei Fehlern ihre bereits geladenen Daten; es gibt keinen neuen Abruf. Ein `describe` liefert Titel, Kategorie bzw. Zeitraum und genau das Popup-HTML der Karte; Flächen desselben Gebiets (Name und Kategorie wie in der globalen Suche) werden zu einem Eintrag vereint, berührende Abschnitte verschmelzen.
- **Erweiterung von RI7 (nötig, weil Sperrungen fast nur Linien und Punkte sind):** In den Daten stehen 1 046 Sperrungen als MultiLineString, 184 als Punkt und nur 9 als Fläche. `route_overlay.js` behandelt deshalb auch Linien und Punkte: berührt, wenn die Route höchstens `NEAR_M = 30` m entfernt ist (vorläufig, in Höhe der GPS-Genauigkeit; änderbar über `opts.nearM`). Das 60 m breite Band ist breiter als der Abtastabstand von 25 m, eine Kreuzung entgeht also nicht (Test über 25 Lagen). Außerdem wird je Routenstück nur einmal abgetastet statt je Feature. Zusätzliche Tests in `scripts/test_route_overlay.html` (jetzt 19).
- Anzeige: Block „Entlang der Route“ in der Routenkarte unter dem Profil, nur mit geöffneter Route. Kopfzeile neutral („Die Route berührt 2 Schutzgebiete und 1 Sperrung oder Hinweis.“), darunter je Quelle eine Liste mit Name, Kategorie bzw. Typ und Zeitraum, Kilometerbereich. Klick auf einen Eintrag springt zum ersten Abschnitt (mit `fitPadded`, mobil gibt das Sheet vorher die Karte frei) und öffnet dasselbe Popup wie in der Karte, mit Regeln bzw. Quelle. Betroffene Abschnitte sind auf der Karte als gepunktete Linie in der Oberflächenfarbe (`--mr-surface`) über der Routenlinie hervorgehoben; die Warnfarben bleiben unverändert. Mit „Route entfernen“ verschwinden Block und Hervorhebung.
- **Zustände und Formulierung:** „Keine Überschneidung mit der Route.“ erscheint nur, wenn beide Quellen geladen sind, und trägt immer den Zusatz, dass das keine Aussage über Risiken ist, die in diesen Daten fehlen. Solange eine Quelle noch lädt oder gescheitert ist, steht „Noch nicht vollständig geprüft.“ mit der Zeile „… werden noch geladen / nicht verfügbar, hier nicht geprüft“; vorhandene Treffer der anderen Quelle werden trotzdem gezeigt. Anzahlen stehen nur bei Treffern; Gesamtbestand und Datenstand stehen getrennt in der Zeile „Datenbestand gesamt“. Datenstand: Sperrungen mit dem Zeitstempel der Datei, Schutzgebiete „ohne Zeitangabe in der Datei“ (wie in der Datenstatus-Leiste, nichts erfunden). Sperrungen ohne Daten (leere Datei) gelten als nicht verfügbar. Abgelaufene Sperrungen zählen nicht; der Filter im Bedienfeld und der Kartenausschnitt wirken nicht auf die Auswertung.
- Getestet mit `scripts/test_route_context.html` (8 Tests: Bereiche und Formate, Vereinigung und Verschmelzen, alle Zusammenfassungs-Zustände, Datenstand, Linienzug, Zusammenspiel mit dem Schnitt, Anmeldestelle) und an den echten Daten in `scripts/test_route_overlay.html`: Route entlang einer echten Sperrlinie findet sie über die ganze Länge (1 239 Einträge: Vorbereitung rund 75 ms, Schnitt wenige ms). Geprüft in einem Headless-Browser (CDP) mit der echten App: Route entlang der Sperrung „Sperre Schutzsteig Nasskamm - GH Moassa“ und durch das Schutzgebiet „Hochreuthe“ (Punkt per RI7-Funktion als innen bestätigt): jeweils genau ein Eintrag, nach Klick öffnet sich das Popup mit demselben Titel; Route in der Nordsee: „keine Überschneidung“; blockierte Sperrungsdatei: „nicht verfügbar, hier nicht geprüft“, Schutzgebiets-Treffer bleiben sichtbar; Desktop 1440 und Mobil 390, hell und dunkel. Screenshots: `docs/screenshots/entlang-route-*.png`.
- **Nicht geprüft / offen:** Stichproben an mehreren echten Touren (bisher zwei Beispiele); Echtgerät; Grenzwert 30 m ist ungeprüft gegen echte GPS-Spuren (E6 und `NEAR_M` bleiben vorläufig). Kontrastnachweis (AA) für die gepunktete Hervorhebung steht aus. Die Auswertung gilt für die beim Laden vorhandenen Daten; wird die Seite lange offen gelassen, ändert sich der Status „aktuell/geplant“ einer Sperrung nicht mehr.

### RI9 – Lawinenlage entlang der Route

Ebene 2 · Stufe 2.2. Status: RI9a Erledigt (15.11.2026), RI9b umgesetzt (15.11.2026), gemergt vor dem Saisontest (Freigabe durch den Nutzer am 16.11.2026, Seite noch nicht öffentlich). Zwei PRs: RI9a Analyse-Logik, RI9b Anzeige.

**Ziel:** Für Routenabschnitte Region und Gefahrenstufe in der jeweiligen Höhe nennen.

**Umfang:**
- RI9a (`js/route_avalanche.js`): Region je Abschnitt über RI7 mit den Regionspolygonen; Stufe je Abschnitt mit `levelAtAltitude(bulletin, ele)`; Ergebnis enthält `uncertain` (Waldgrenze ohne Zahl), Berichtsstatus (`bulletinStatus`) und Quelle. Ohne Höhe in der Route: höchste Stufe der Region, so gekennzeichnet.
- RI9b: Abschnitte mit km-Bereich, Stufe (bestehende Chips und Farben), Lawinenprobleme der Region, Link zur Quelle. Nebensaison: „Kein aktueller Lawinenbericht“, nicht „keine Gefahr“. Hinweis, dass die Lawinenlage ein Regionalbericht ist und keine einzelne Route beschreibt.

**Nicht im Umfang:** Exposition und Hangneigung (Ebene 3), Empfehlung zum Gehen oder Lassen.

**Voraussetzungen:** RI3, RI7. Der Browser-Test der Lawinenlage mit echten Berichten ist ab Saisonstart 2026/27 offen (ROADMAP); RI9b wird erst danach gemergt, RI9a kann vorher mit Testdaten entstehen.

**Risiken:** Region ohne Bericht, Waldgrenze ohne Zahl, abgelaufene Berichte, Missverständnis als Freigabe. Gegenmaßnahme: neutrale Texte, Quelle und Stand in jeder Zeile.

**Abhängigkeiten:** RI3, RI7; für RI9b der Saisontest.

**Definition of Done:** Logik gegen Testdaten mit Höhengrenzen getestet, Anzeige mit echtem Bericht geprüft, Hinweistexte abgestimmt, Dokumentation, PR gemerged.

**Umsetzungshinweise RI9a (15.11.2026):**
- `js/route_avalanche.js` (rein, keine UI-Änderung): `routeAvalanche(route, regions)` mit `regions = { features, view(regionId) }`; `view` liefert wie in `avalanche.js` `{ record, source, status }`. Ergebnis `{ segments, uncovered, routeKm }`. Region je Abschnitt über `routeOverlay` (RI7) mit den Regionspolygonen, Stufe je Probe (alle 25 m) mit `levelAtAltitude` aus `avalanche_logic.js`, also dieselbe Logik wie die Karte (im Test an einem echten Bericht gegengeprüft).
- Ein Abschnitt nennt Region, Quelle (Metadaten), Status des Berichts, Gültigkeit und Veröffentlichung, km-Bereich, Stufe mit Teilstufe, `uncertain` (Waldgrenze ohne Zahl), `eleMin`/`eleMax` (ungeglättete Höhen der Datei) und die Lawinenprobleme der Region (nur die Typen, je Typ einmal). `basis` sagt, worauf die Stufe beruht: `route` (Höhe der Route verwendet), `region_max` (Route ohne Höhe: höchste Stufe der Region, so gekennzeichnet), `region` (Quelle ohne Höhengrenzen wie der SLF: Stufe gilt für die ganze Region). Ohne gültigen Bericht (`none`, `expired`) ist `level` null und `reason` der Status, bei gültigem Bericht ohne Stufe (kein Schnee, keine Beurteilung) `reason: 'no_rating'`. Ein kürzlich abgelaufener Bericht (`stale`) behält seine Stufe, der Status steht dabei. `uncovered` nennt Strecken ohne Region.
- **Neu festgelegt (vorläufig):** Höhenunsicherheit. GPX-Höhen schwanken, und eine Route, die um eine Höhengrenze pendelt, würde sonst in viele kurze Abschnitte zerfallen. Die Höhe wird über ±3 Proben gemittelt (`SMOOTH_SAMPLES`), die Stufe vorsichtig bestimmt (die höchste Stufe, die innerhalb von ±10 m `ELE_MARGIN_M` gilt; der Abschnitt trägt dann `nearBoundary`), und Abschnitte unter 50 m (`MIN_SEGMENT_M`) gehen in den Nachbarn mit der höheren Stufe auf. Folge: Die Grenze zwischen zwei Stufen liegt bis zu 10 Höhenmeter früher (zur höheren Stufe hin) als die Zahl der Quelle allein. Die drei Werte sind benannte Konstanten, nicht an echten Aufzeichnungen geprüft.
- Getestet mit `scripts/test_route_avalanche.html` (11 Tests, Referenzwerte analytisch): Höhengrenze auf einer steigenden Strecke, Route ganz unter/über der Grenze, Route ohne Höhe, Waldgrenze ohne Zahl, Quelle ohne Höhengrenzen mit Teilstufe, ungültiger Bericht und abgelaufener Bericht, kein Schnee, zwei Regionen mit Lücke dazwischen, Rauschen an der Grenze, leere Eingaben und ein echter Euregio-Bericht (`data/avalanche/euregio.json`, 02./03.05.2026, Bewertungszeitpunkt innerhalb der Gültigkeit): Stufe je Abschnitt stimmt mit der Karte überein.
- Offen: RI9b (Anzeige).

**Umsetzungshinweise RI9b (15.11.2026):**
- **Merge-Vorbehalt (aufgehoben, Abnahme offen):** Laut Plan wird RI9b erst nach dem Browser-Test der Lawinenlage mit aktuellen Berichten (Saisonstart 2026/27, ROADMAP) gemergt. Dieser Test ist nicht erfolgt: Es gibt keinen aktuellen Bericht (Euregio zuletzt 03.05.2026, SLF ohne aktiven Bericht). Die Anzeige wurde deshalb mit dem **echten, aber archivierten** Euregio-Bericht vom 02./03.05.2026 geprüft (Browseruhr auf den 03.05.2026 gesetzt) und mit der echten Uhr (Nebensaison). Der PR war als Entwurf angelegt und wurde am 16.11.2026 auf ausdrückliche Anweisung des Nutzers trotzdem gemergt (die Seite wird noch nicht mit Nutzern geteilt, die Berichte gehen bald online); die Abnahme mit aktuellen Berichten und mit dem SLF steht weiterhin aus und ist der nächste Schritt für RI9b.
- Aufbau: `js/route_avalanche_logic.js` (rein: Texte, Zusammenfassung, Einträge), `js/route_avalanche_view.js` (Oberfläche). `js/avalanche.js` bekommt `requestAvalancheData()`: Es lädt die Lawinenlage bei Bedarf, **auch wenn die Ebene ausgeblendet ist**, und liefert Regionspolygone und die Ansicht je Region; sonst unverändert. Das ist ein Abruf der Lawinendateien (rund 500 KB, dieselben wie beim Einblenden der Ebene), der jetzt schon beim Öffnen einer Route stattfindet; der Eintrag „Lawinenlage“ der Datenstatus-Leiste zeigt danach den Zustand, auch ohne eingeblendete Ebene.
- Anzeige: Block „Lawinenlage entlang der Route“ unter „Entlang der Route“, nur mit geöffneter Route. Je Abschnitt: Stufenfeld (bestehende Chips und Farben, bei Unsicherheit mit der vorhandenen Unsicher-Kennzeichnung), Region und km-Bereich, „Stufe 2 – Mäßig“, Höhe der Route, Hinweise (nahe einer Höhengrenze, Route ohne Höhe, Quelle ohne Höhengrenzen, Waldgrenze ohne Zahl, Bericht abgelaufen), Lawinenprobleme der Region, darunter Quelle mit Stand, Link zum Lagebericht und zur Datenquelle (nur https). Klick springt zum Abschnitt und öffnet das Popup der Region wie in der Karte.
- **Formulierung:** Immer der Hinweis, dass die Lawinenlage ein Regionalbericht ist, keine einzelne Route und keinen Hang beschreibt und weder den Lagebericht noch die eigene Beurteilung ersetzt. Ohne gültigen Bericht: „Kein aktueller Lawinenbericht für die Region entlang der Route.“ mit „Kein aktueller Bericht heißt nicht keine Gefahr“, keine Stufe, keine Probleme eines alten Berichts. Liegt die Route in keiner Region der geladenen Berichte (z. B. außerhalb von Euregio und Schweiz), steht das so da; Strecken ohne Region werden mit km-Bereich genannt. Ladefehler: „nicht verfügbar, hier nicht geprüft“.
- Getestet mit `scripts/test_route_avalanche_logic.html` (9 Tests) und in einem Headless-Browser (CDP) an der echten App: Route über die 2 600-m-Grenze in der Region „Adamello - Presanella“ ergibt zwei Abschnitte (Stufe 1 bis 2 589 m, Stufe 2 ab 2 594 m mit Hinweis „nahe Höhengrenze“), Popup mit demselben Titel; Nebensaison; Route in der Nordsee; blockierte Lawinendateien; Entfernen der Route; Desktop 1440 und Mobil 390, hell und dunkel. Screenshots: `docs/screenshots/lawine-route-*.png`.
- **Nicht geprüft / offen:** aktuelle Berichte im Winter 2026/27, SLF-Bericht (derzeit leer), Echtgerät, Hinweistexte sind noch nicht mit dem Nutzer abgestimmt (Definition of Done), Kontrastnachweis. Das Popup öffnet die Region mit der höchsten Stufe, nicht die Stufe in der Höhe der Route (so ist auch das Karten-Popup aufgebaut).

### RI10 – Wetter entlang der Route

Ebene 2 · Stufe 2.2. Status: Erledigt (16.11.2026). Zwei PRs: RI10a Datenzugriff, RI10b Anzeige.

**Ziel:** Wetterlage an wenigen Stützpunkten, keine Prognose für die ganze Tour.

**Umfang:**
- RI10a: Auswahl von höchstens 5 bis 8 Stützpunkten (Start, Ziel, höchster Punkt, Zwischenpunkte); Abruf- und Auswertefunktion aus `js/weather.js` als wiederverwendbares Modul herauslösen (Verhalten der Wetterkarte unverändert); Zwischenspeicher je Punkt und Stunde.
- RI10b: Anzeige je Stützpunkt (Temperatur, Wind, Böen, Nullgradgrenze, Niederschlag); Nullgradgrenze neben der Höhe des Abschnitts als reine Gegenüberstellung.
- Zunächst nur „jetzt“ und die vorhandenen Tageswerte; eine Startzeit-Auswahl ist ein späteres Paket.

**Nicht im Umfang:** neue Wettermodelle, GeoSphere (AP-2.1), Gewitterrisiko, „Wetterfenster“.

**Voraussetzungen:** RI3 (RI4 für den höchsten Punkt).

**Risiken:** Abfragelimits, Datenschutz (Stützpunkte gehen an Open-Meteo), Aussagekraft von Modellpunkten im Hochgebirge. Gegenmaßnahme: wenige, gerundete Punkte, Hinweis zur Modellhöhe wie in der Wetterkarte, Quelle sichtbar.

**Abhängigkeiten:** RI3.

**Definition of Done:** Abfragen gedrosselt und zwischengespeichert, Fehlerzustände sichtbar, Datenschutzhinweis, DATENQUELLEN aktualisiert, bestehende Wetterkarte unverändert, PR gemerged.

**Umsetzungshinweise RI10a (16.11.2026):**
- `js/weather_api.js` (rein, neu): `forecastUrl`, `parseForecast`, `fetchForecasts` und die Wettercodes, aus `js/weather.js` herausgelöst. Eine Abfrage kann mehrere Orte enthalten (kommagetrennte Koordinaten; Antwort bei einem Ort ein Objekt, bei mehreren eine Liste, an der echten Schnittstelle geprüft). Fehlende Werte sind `null`, nie 0.
- **Wetterkarte unverändert:** `js/weather.js` nutzt jetzt das neue Modul. Nachweis: Mit einer festen Open-Meteo-Antwort liefern der alte (`main`) und der neue Stand im Browser dieselbe Abfrage-URL und dasselbe HTML des Widgets (889 Zeichen, Zeichen für Zeichen gleich). Die Wetterkarte nutzt keinen Zwischenspeicher.
- `js/route_weather.js` (rein, Netzwerk wird übergeben): `pickPoints(route)` wählt Start, Ziel, höchsten Punkt (nur mit Höhen und mindestens 1,5 km von Start und Ziel entfernt) und gleichmäßig verteilte Zwischenpunkte: etwa alle 6 km ein Punkt, höchstens 6 (einstellbar bis 8), Zwischenpunkte nahe einem vorhandenen Stützpunkt entfallen, nach dem Runden zusammenfallende Punkte zählen einmal; bei Kürzung bleiben Start, Ziel und höchster Punkt. `loadRouteWeather(points, deps)` holt alle fehlenden Punkte mit **einer** Abfrage, wirft nie und liefert je Punkt `{ point, state, forecast, cached, error }`.
- **Datenschutz:** Die Koordinaten der Stützpunkte werden auf zwei Nachkommastellen (rund 1 km) gerundet, bevor sie an Open-Meteo gehen; nie der Streckenverlauf, Start und Ziel werden aber als Stützpunkte genannt (auf rund 1 km genau). Das gehört in den Hinweis der Anzeige (RI10b). DATENQUELLEN ist ergänzt.
- **Drosselung und Zwischenspeicher:** höchstens eine Abfrage je Route; Zwischenspeicher je gerundetem Punkt und Stunde (UTC) in der Sitzung (nichts im Browserspeicher), höchstens 60 Einträge; fehlgeschlagene Abfragen werden nicht gespeichert, ein einzelner unbrauchbarer Ort scheitert allein, die übrigen bleiben gültig.
- Getestet mit `scripts/test_route_weather.html` (14 Tests, Attrappe für das Netzwerk; der letzte Test ruft Open-Meteo wirklich ab und meldet sich als übersprungen, wenn es kein Netz gibt): URL, Auswertung, Fehlerfälle, Auswahl der Punkte (Gipfel in der Mitte, Rundung, kurze Route, ohne Höhe, Kürzung), Zwischenspeicher (eine Abfrage, Stunde, nur fehlende Orte, Fehler, Grenze).
**Umsetzungshinweise RI10b (16.11.2026):**
- Aufbau: `js/route_weather_logic.js` (rein: Texte, Zeilen je Stützpunkt, Zusammenfassung) und `js/route_weather_view.js` (Oberfläche). Der Block „Wetter entlang der Route“ steht unter der Lawinenlage, nur mit geöffneter Route.
- **Abruf erst auf Knopfdruck („Wetter laden“)**, nicht automatisch beim Öffnen einer Route. Grund: Es ist die einzige Funktion, bei der Daten zur Route an einen externen Dienst gehen; bis dahin gilt „GPX bleibt lokal“ (E1) ohne Ausnahme. Vor dem Laden steht der Datenschutzhinweis: bis zu 6 Punkte der Route, auf etwa 1 km gerundet (Start und Ziel eingeschlossen), gehen an Open-Meteo; Streckenverlauf und Datei werden nicht übertragen. Im Browser nachgewiesen: vor dem Klick 0 Anfragen an Open-Meteo, nach dem Klick genau eine Abfrage mit den gerundeten Punkten; dieselbe Route erneut laden kommt aus dem Zwischenspeicher (0 Anfragen).
- Anzeige je Stützpunkt (Start, Ziel, höchster Punkt, Zwischenpunkte mit Streckenkilometer): Wetter in Worten, Temperatur (gefühlt), Wind und Böen, Niederschlag jetzt, der heutige Tag (Höchst-/Tiefstwert, Niederschlagssumme, Böen), **Nullgradgrenze, Höhe der Route an dieser Stelle und Modellhöhe untereinander als reine Gegenüberstellung** – es wird bewusst nichts daraus abgeleitet („über der Nullgradgrenze“, „Schnee“ o. Ä.; als Test festgehalten). Fehlende Werte stehen als „–“, eine Route ohne Höhe als „keine Höhe in der Datei“. Darunter Stand (Ortszeit) und der Quellenhinweis: Open-Meteo, Modellwerte für ein Raster, aktuelle Werte und heutiger Tag, **keine Prognose für die Tour**, Modellhöhe kann von der Höhe des Punktes abweichen.
- Zustände: „Wetter wird geladen …“, je Punkt „nicht abrufbar“, bei Totalausfall „Wetter nicht abrufbar, hier nicht geprüft.“ mit „Erneut versuchen“ (auch bei teilweisem Ausfall); ein einzelner Stützpunkt bei sehr kurzer Route wird erklärt.
- Getestet mit `scripts/test_route_weather_logic.html` (8 Tests) und in einem Headless-Browser (CDP) mit **echten Open-Meteo-Daten**: Route im Karwendel (16 km, Gipfel in der Mitte): 5 Stützpunkte, eine Abfrage; Abruf blockiert → Fehlerzustand und erfolgreiche Wiederholung; Desktop 1440 und Mobil 390, hell und dunkel. Screenshots: `docs/screenshots/wetter-route-*.png`.
- **Nicht geprüft / offen:** Abfragelimits bei vielen Nutzern (derzeit höchstens eine Abfrage je Route und Klick, Zwischenspeicher je Punkt und Stunde); Echtgerät; Kontrastnachweis; keine Startzeit-Auswahl (späteres Paket); Aussagekraft von Modellpunkten im Hochgebirge bleibt begrenzt (Hinweis steht in der Anzeige).

---

# 7. Ebene 3 – Terrain Intelligence (Stufen 3.1 bis 3.4)

Ziel: Eigene Geländeinformation aus einem Höhenmodell. Hier liegt das größte technische und rechtliche Risiko; die Ebene beginnt mit Entscheidung und Prototyp, nicht mit Produktcode.

### RI11 – DEM-Quellenentscheidung und Spike

Ebene 3 · Stufe 3.1. Status: Erledigt (26.11.2026), E7 bestätigt. Schicht: Recherche/Entscheidung.

**Ziel:** Quelle, Format, Abruf, Lizenz und Cache festlegen (E7, E8).

**Umfang:**
- Vergleich der Optionen: Österreichisches DGM (data.gv.at, 10 m, CC BY 4.0, nur Österreich), alpenweite Modelle (z. B. Copernicus GLO-30), swisstopo swissALTI3D für die Schweiz; Abruf als Kacheln direkt im Browser, als vorberechnete statische Kacheln oder über einen Dienst.
- Gemessen werden: Auflösung, Abdeckung (Ost-, West-, Südalpen), Datenmenge je Tour, Abruf ohne Backend (CORS), Lizenz und Namensnennung, Aktualität.
- Ergebnis: Entscheidungsvorlage in Abschnitt 13 und Korrektur des Eintrags in DATENQUELLEN. Der Prototyp bleibt außerhalb der Anwendung.

**Nicht im Umfang:** Einbindung in die Anwendung.

**Voraussetzungen:** RI0; sinnvoll nach RI5 (GPX-Höhen als Vergleich).

**Risiken:** Keine Quelle erfüllt „frei, ohne Backend, alpenweit“; Namensnennungspflicht; Datenmenge.

**Abhängigkeiten:** RI0.

**Definition of Done:** Entscheidung dokumentiert, DATENQUELLEN korrigiert, Folgepakete bei Bedarf angepasst, PR gemerged.

**Umsetzungshinweise RI11 (17.11.2026):**

Stand: Recherche aus den Produkt- und Lizenzseiten der Anbieter. **Nicht gemessen** sind CORS, Range-Anfragen, Dateigrößen und die Genauigkeit im Alpenraum, weil die Arbeitsumgebung keinen Zugriff auf die Hosts hat (Zugriff gesperrt, keine Umgehung versucht). Dafür gibt es die Messseite `scripts/spike_dem_cors.html` (eigenständig, nicht Teil der Anwendung, kein `js/dem.js`). Sie läuft im Browser des Nutzers und liefert die Messwerte als JSON.

| Kandidat | Art | Auflösung | Abdeckung | Format und Abruf | Lizenz und Namensnennung | Befund |
|---|---|---|---|---|---|---|
| Copernicus GLO-30 | DSM (Oberfläche, mit Bäumen und Gebäuden) | 30 m | global, damit Ost-, West- und Südalpen | Cloud Optimized GeoTIFF, 1°×1°-Kacheln, öffentlicher Bucket AWS `eu-central-1` | frei nutzbar, Namensnennung nach Anbietertext (Produktseite) | Einzige Quelle mit durchgehender Alpenabdeckung. Vertikale Genauigkeit laut Anbieter < 4 m (90 %), im steilen Gelände schlechter. CORS und Range **offen** |
| Copernicus GLO-90 | DSM | 90 m | global | wie GLO-30 | wie GLO-30 | Für Hangneigung zu grob. Von Open-Meteo als Punkthöhe genutzt |
| BEV ALS DTM (Österreich) | DTM (Gelände ohne Bewuchs) | 1 m | Österreich | COG und GeoTIFF, 55 Kacheln zu je 50 km, EPSG:3035 | CC BY 4.0, Namensnennung BEV | Beste Qualität, aber sehr große Kacheln und anderes Koordinatensystem. Passt nur mit Range-Abruf und Neuprojektion im Browser. Nur Österreich |
| Österreichisches DGM 10 m (data.gv.at) | DTM | 10 m | Österreich | in dieser Recherche kein aktueller Direktabruf gefunden | frühere Fassung CC BY 3.0 AT, **nicht CC BY 4.0**; aktuelle Fassung unbestätigt | Der Eintrag „10 m, CC BY 4.0“ in DATENQUELLEN war nicht belegt und wird korrigiert |
| swisstopo swissALTI3D | DTM | 0,5 m und 2 m | Schweiz | STAC-Schnittstelle, Kacheln als GeoTIFF/COG | Lizenzfeld im STAC „proprietary“, Bedingungen auf geo.admin.ch; Wortlaut **zu bestätigen** | Nur Schweiz. Nutzungsbedingungen vor einer Entscheidung lesen |
| AWS Terrain Tiles | gemischt (u. a. Copernicus/EU-DEM, nationale Modelle) | je nach Zoom bis ca. 10 m | global | fertige Kacheln, `terrarium`-PNG und GeoTIFF, Zoom 0 bis 15 | mehrere Namensnennungen je Quelle (u. a. DGM Österreich unter CC BY 3.0 AT) | Bequem, weil Web-Kacheln. Hinweis des Anbieters, der Bucket sei für EC2 gedacht, daher Dauerbetrieb von GitHub Pages aus unsicher. Gemischte Quellen erschweren die Genauigkeitsaussage |
| Open-Meteo Elevation API | Punkthöhen | 90 m (GLO-90) | global | JSON, bis 100 Koordinaten je Anfrage | wie Open-Meteo | Nur für Einzelhöhen. Für Steigung und Exposition nicht geeignet, außerdem Anfrage mit Routenpunkten (E1, E6) |

**Vorschlag für E7 (noch nicht bestätigt, mit Nutzerkommentar vom 17.11.2026 angepasst):** ein Anbieter je Region, nach Zweck getrennt.

| Zweck | Quelle |
|---|---|
| Steigung, Exposition, Höhe an der Route | Wo verfügbar die am besten aufgelöste Quelle: BEV ALS DTM (Österreich), swissALTI3D (Schweiz); sonst Copernicus GLO-30 als Rückfall |
| Horizont und ferne Berge für Sonne und Schatten (RI15h) | Copernicus GLO-30 überall (einheitlich, geringe Datenmenge); gröber geglättetes BEV/swissALTI3D nur, wenn die Messung es trägt |
| Wald und Baumschatten | Land Cover (RI15a, Baumbedeckung). Später optional die Differenz BEV DSM minus DTM (Bewuchshöhe, nur Österreich, doppelte Datenmenge) |

Grundsätze dazu:
- **Gemeinsame Schnittstelle, Quelle je Region.** Das Modul liefert Höhe, Steigung und Exposition und meldet je Abschnitt Quelle, Auflösung und Art (Gelände oder Oberfläche). Die Anzeige benennt das (E12, informieren statt entscheiden).
- **DTM/DSM-Bruch.** BEV und swissALTI3D sind Geländemodelle ohne Bewuchs, Copernicus ein Oberflächenmodell. An Regionsgrenzen und im Wald ändern sich Steigung und Exposition deshalb sprunghaft. Das ist bekannt und wird angezeigt, nicht geglättet.
- **Zellgröße.** Rohe 1-m-Werte sind für Steigung und Exposition zu unruhig; die Auswertung rechnet auf etwa 5 bis 10 m (Wert in RI12 festlegen). Ein 30-m-Modell glättet Rinnen und Steilstufen und unterschätzt die Neigung im steilen Gelände, deshalb die feinere Quelle, wo es sie gibt.
- **Bauphasen.** Zuerst Copernicus (gilt überall und ist der Rückfall), dann BEV und swissALTI3D als Qualitätsstufe, sobald die Messung zeigt, dass der Abruf trägt. Die Reihenfolge ist Detail, die Richtung steht.
- **Neue Entscheidung nötig (E18, offen):** BEV (EPSG:3035) und swissALTI3D (LV95) erfordern GeoTIFF-Lesen und Koordinatenumrechnung im Browser, voraussichtlich mit einer Bibliothek. Eigener Code oder Bibliothek wird in RI12 anhand der Messung entschieden (Maßstab wie E16: Aufwand, Größe, Wartung).
- **Ausweichlösungen**, falls CORS oder Range fehlen: AWS Terrain Tiles; als letzte Möglichkeit vorberechnete statische Kacheln im Repository (nur bei tragbarer Datenmenge, E8) oder ein Dienst, was E10 (kein Backend) ändern würde und eine eigene Entscheidung bräuchte. Ohne Range-Abruf ist 1 m nicht ohne Vorverarbeitung machbar.
- **Nicht verwendet:** Open-Meteo Elevation API für das Geländemodell.

**Offen, vor Bestätigung zu messen (mit `scripts/spike_dem_cors.html`):** CORS vom Herkunftsdomain GitHub Pages, Range-Anfragen (206), tatsächliche Kachelgröße und Datenmenge je Tour (Korridor und RI15h), Antwortzeit, Abgleich mit den GPX-Höhen einer bekannten Tour (RI5), BEV-Kachel-URL und swisstopo-Bedingungen.

**Messergebnis (17.11.2026, Chrome 157 unter Windows, Herkunft `https://purple-lettuce.github.io`, mit `scripts/spike_dem_cors.html`):**

| Quelle | Ergebnis | Bedeutung |
|---|---|---|
| Copernicus GLO-30 und GLO-90 (Direkt-COG auf AWS) | Abruf scheitert („Failed to fetch“), mit und ohne Range. **Befund gesichert:** Die URL stimmt (die Datei lässt sich in der Adressleiste laden und ist ein gültiges COG: 3600 × 3600 Pixel, Float32, gekachelt 1024 × 1024, Deflate, 4 Ebenen, **42 MB je 1°-Kachel**). Es fehlt also die CORS-Freigabe des Servers | Direkter Abruf von GitHub Pages aus nicht möglich. Mit freigegebenem CORS wäre ein Range-Teilabruf wegen Kachelung und Übersichtsstufen gut möglich gewesen. Ohne eigenen Server (E10) entfällt dieser Weg, außer eine andere Kopie erlaubt CORS |
| AWS Terrain Tiles (terrarium PNG, GeoTIFF) | 200 und 206, Abruf aus dem Browser funktioniert; Zoom 10: PNG 153 KB, GeoTIFF 257 KB je Kachel | Kachelabruf ohne Backend ist machbar. Content-Range und CORS-Header sind für die Seite nicht lesbar (nicht freigegeben), für den Abruf unerheblich |
| swisstopo STAC (Collection-Antwort) | 200 und 206, JSON | STAC-Abfrage aus dem Browser möglich. Die Kachel-Dateien selbst sind damit noch nicht geprüft (Seite sucht sie jetzt selbst heraus) |
| Copernicus GLO-30 bei OpenTopography (geratener Pfad) | 404, aber **der Server antwortet mit CORS-Freigabe für die Herkunft** (`Access-Control-Allow-Origin` gleich GitHub Pages) und `Accept-Ranges: bytes` | Die Kopie erlaubt grundsätzlich Abruf und Range aus dem Browser. Der Dateipfad war falsch; der richtige Pfad und die Nutzungsbedingungen sind noch zu klären |
| **swissALTI3D-Kachel** (aus STAC, 0,5 m, LV95/EPSG:2056, Stand 2019) | 200 und 206; Typ „GeoTIFF, cloud-optimized“; **2,7 MB** für eine 1-km-Kachel bei 0,5 m | Schweiz: Abruf und Range ohne Backend bestätigt. Die 2-m-Fassung ist deutlich kleiner (Schätzung, nicht gemessen). Koordinatenumrechnung LV95 nötig (E18). Nutzungsbedingungen noch offen |
| Open-Meteo Elevation API | 200, 30 Byte | Funktioniert, bleibt wegen Punktabfrage und 90 m ausgeschlossen |
| BEV Kachel (ALS DTM) | nicht gemessen | URL fehlte |

Einordnung (Schätzung, nicht gemessen): Eine Web-Kachel bei Zoom 13 deckt am Breitengrad 47° etwa 3,3 km mit rund 13 m je Pixel ab. Ein Tourenkorridor von 20 km Länge braucht dann etwa 7 bis 10 Kacheln, also grob 1 bis 3 MB. Die tatsächliche Größe je Kachel bei Zoom 12 bis 14 ist noch zu messen.

Folgerung für E7: Der Copernicus-Direktabruf von AWS entfällt (CORS fehlt, bestätigt). **swissALTI3D ist aus dem Browser nutzbar** (gemessen). Für Copernicus ist die OpenTopography-Kopie aussichtsreich (CORS vorhanden, Pfad offen). BEV ist weiter ungemessen. Bis Copernicus über eine Kopie geklärt ist, ist **AWS Terrain Tiles die erste lauffähige Basis außerhalb der Schweiz** (Kacheln, ohne Backend, alpenweit), mit dem Vorbehalt, dass Quellen gemischt sind, Namensnennungen je Quelle nötig sind und der Betreiber den Bucket als „für EC2 gedacht“ beschreibt (Dauerbetrieb von GitHub Pages aus unsicher). BEV und swissALTI3D als bessere Region bleiben das Ziel, wenn ihre Kacheln aus dem Browser erreichbar sind.

**Folgepakete:** RI12 ist erledigt (E7 bestätigt, E18 entschieden, siehe „Umsetzung (RI12)“); es startete mit Copernicus von OpenTopography. RI13 bis RI15 arbeiten mit der Quelle je Abschnitt und zeigen Quelle und Auflösung an. RI15f und RI15g nutzen die Routenquelle, RI15h den Copernicus-Horizont und hängt an der gemessenen Datenmenge; Baumschatten kommen aus RI15a. RI15a (Land Cover) nutzt dieselbe Messseite für seine Quellen.

**Recherche-Ergebnis (26.11.2026, ohne Messung):** Die Arbeitsumgebung erreicht die Hosts weiterhin nicht (DNS gesperrt, keine Umgehung); die Punkte stammen aus Anbieterseiten und Metadaten, nicht aus Messungen.

| Punkt | Befund | Folge |
|---|---|---|
| OpenTopography | Der Bucket heißt `raster` auf dem S3-kompatiblen Host `opentopography.s3.sdsc.edu`, Daten unter `COP30/`, öffentlich ohne Signatur listbar (laut Anbieterseite). Version DGED 2023_1, seit 23.07.2024 direkt von ESA statt aus dem Sinergise-Bucket. Der in der Messseite geratene Unterordner `COP30_hh/` ist nicht belegt | Die Messseite listet den Bucket jetzt selbst, leitet den Dateinamen der Kachel ab und prüft ihn (CORS, Range, Größe). Gelistete Namen stehen im JSON-Ergebnis |
| BEV | Kachelschema `https://data.bev.gv.at/download/ALS/DTM/<Stichtag>/ALS_DTM_CRS3035RES50000mN<N>E<E>.tif`, Standardlizenz CC BY 4.0 (Metadaten, Stichtag 15.09.2025) | Messseite prüft eine Kachel; CORS, Range und Größe offen |
| swisstopo | Open Government Data seit 01.03.2021: freie Nutzung auch kommerziell, Quellenangabe Pflicht, Zugang bei übermäßiger Nutzung einschränkbar | Lizenzfrage für die Schweiz erledigt; Wortlaut der Quellenangabe in RI12 übernehmen. Messseite bevorzugt jetzt die 2-m-Kachel, um die Datenmenge zu messen |

**Messergebnis (26.11.2026, Herkunft `https://purple-lettuce.github.io`, zweiter Lauf mit `scripts/spike_dem_cors.html`):**

| Quelle | Ergebnis | Bedeutung |
|---|---|---|
| **Copernicus GLO-30 bei OpenTopography**, Pfad aus der Bucket-Liste abgeleitet: `https://opentopography.s3.sdsc.edu/raster/COP30/COP30_hh/Copernicus_DSM_10_N47_00_E012_00_DEM.tif` | 200 und 206, Content-Range `bytes 0-1023/57385117`, CORS-Freigabe für die Herkunft; **57,4 MB je 1°-Kachel** | Alpenweiter Rückfall ohne Backend abrufbar. Der Dateiname hat **kein** `_COG_` (der AWS-Name war geraten und falsch). Ob die Datei gekachelt ist und Übersichtsstufen hat, ist nicht gemessen (die Größe passt zu unkomprimiertem Float32, 3600 × 3600; ohne Kachelung wäre Teilabruf nicht möglich), Prüfung des TIFF-Kopfs in RI12 |
| Copernicus GLO-30 und GLO-90 bei AWS | weiter „Failed to fetch“ | Entfällt (CORS fehlt, jetzt zweimal bestätigt) |
| **BEV ALS DTM**, Kachel `…N2700000E4600000.tif`, Stichtag 15.09.2025 | 200 und 206, `bytes 0-1023/8090077562`, `image/tiff` | CORS und Range funktionieren. **8,09 GB je 50-km-Kachel**: nur mit Teilabruf nutzbar, und nur, wenn die Datei gekachelt ist und Übersichtsstufen hat (nicht gemessen). Koordinatensystem EPSG:3035 |
| **swissALTI3D**-Kachel 0,5 m (km² 2485-1109) | 200 und 206, **2,72 MB** | wie bisher |
| **swissALTI3D**-Kachel 2 m (dieselbe km²) | 200 und 206, **177 KB**, cloud-optimized GeoTIFF | 15-mal kleiner als 0,5 m. Ein 20-km-Korridor liegt grob bei 20 bis 40 Kacheln, also etwa 4 bis 7 MB (Schätzung aus der Einzelkachel) |
| AWS Terrain Tiles (z10) | 200 und 206, PNG 153 KB, GeoTIFF 257 KB | wie bisher |
| swisstopo STAC, Open-Meteo Elevation | 200 | wie bisher |

**Abschluss von RI11: E7 bestätigt (26.11.2026).** Quelle je Region hinter einer gemeinsamen Schnittstelle; je Abschnitt werden Quelle, Auflösung und Art (Gelände oder Oberfläche) angezeigt.
1. **Alpenweit (Rückfall und Horizont): Copernicus GLO-30 von OpenTopography.** Aus dem Browser abrufbar (gemessen). Bedingungen für RI12: TIFF-Kopf prüfen (Kachelung, Übersichtsstufen); sonst Terrain Tiles als vorläufige Basis. Lizenz: Copernicus-GLO-30-Lizenz (frei, mit dem Haftungshinweis „The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30“ bei Weitergabe, laut Lizenztext); Zitierhinweis und Nutzungsbedingungen von OpenTopography (DOI 10.5069/G9028PQB laut Datensatzseite) vor dem Einbau übernehmen.
2. **Schweiz: swissALTI3D in der 2-m-Fassung.** Datenmenge tragbar, Lizenz OGD mit Quellenangabe. 0,5 m ist wegen der Größe (2,7 MB je km²) nicht Standard.
3. **Österreich: BEV bleibt Qualitätsstufe, zunächst nachrangig.** CORS und Range funktionieren, aber 8,09 GB je Kachel verlangen einen Teilabruf mit Übersichtsstufen, den RI12 vorher am TIFF-Kopf prüft. Bis dahin liefert der Rückfall aus Punkt 1 Österreich mit.
4. **AWS Terrain Tiles:** nur vorläufige Ausweichlösung, wenn Punkt 1 an der Dateistruktur scheitert (gemischte Quellen, Namensnennung je Quelle, Anbieterhinweis „für EC2 gedacht“).
5. **Bewuchs und Baumschatten** aus Land Cover (RI15a). **Nicht verwendet:** Open-Meteo Elevation für das Geländemodell.

**Offen für RI12 (kein Blocker für den Start):** E18 (GeoTIFF-Lesen und Umrechnung LV95/EPSG:3035 im Browser, eigener Code oder Bibliothek), Zellgröße, Wortlaut der swisstopo-Quellenangabe, Nutzungsbedingungen von OpenTopography, Kopf- und Kachelprüfung der Copernicus- und BEV-Dateien. E8 (Datenmenge): Schweiz gemessen, Copernicus-Datenmenge je Tour hängt an der Kachelung.

### RI12 – DEM-Zugriff (Höhe an einem Punkt)

Ebene 3 · Stufe 3.1. Status: Erledigt (Ende November 2026). Schicht: Datenzugriff.

**Ziel:** Modul, das für Koordinaten die Geländehöhe liefert.

**Umfang:** `js/dem.js` mit `elevationAt(lat, lon)` und `elevationsAlong(points)`, bilineare Interpolation, Kachel-Zwischenspeicher, klare Fehler („Kachel nicht verfügbar“, „außerhalb der Abdeckung“); NoData wird „unbekannt“, nie 0. Statusmeldung in der Datenstatus-Leiste. Interpolation als getestete Logik; Vergleichsseite für Entwickler (GPX-Höhen gegen DEM an bekannten Gipfeln).

**Nicht im Umfang:** Steigung, Exposition, Anzeige.

**Umsetzung (RI12):**
- `js/dem_logic.js` (rein): Fehlercodes, NoData-Bereinigung, bilineare Interpolation (am Rand geklemmt, Fehler höchstens ein halbes Pixel), Kachelname und -URL von Copernicus, Pixelposition aus der Georeferenz (Fläche oder Punkt), Terrarium-Kachel und -Dekodierung, Zusammenfassen von Bereichsabrufen.
- `js/dem_tiff.js`: eigener GeoTIFF-Leser (**E18 entschieden: eigener Code, keine Bibliothek**, weil nur Höhenraster in Grad gelesen werden und das Projekt keine Abhängigkeiten außer Leaflet hat). Klassisches TIFF, beide Byte-Reihenfolgen, gekachelt oder gestreift, unkomprimiert oder Deflate, Predictor 1, 2 und 3, Float32 und Int16/UInt16; Kopf, Verzeichnis und einzelne Blöcke per Bereichsabruf. Nicht unterstützt (klarer Fehler, dann Ersatzquelle): BigTIFF, LZW und andere Kompressionen, mehrere Bänder.
- `js/dem.js`: `elevationAt(lat, lon)` liefert `{ ele, source, kind }` (`ele` null = unbekannt) oder wirft `DemError`; `elevationsAlong(points)` liefert je Punkt ein Ergebnis oder `{ ele: null, error }`. Quellenkette: Copernicus GLO-30 (OpenTopography, `kind: 'surface'`), dann AWS Terrain Tiles (Zoom 12, etwa 26 m, `kind: 'mixed'`). Zwischenspeicher für Dateikopf, Blöcke und Bilder, kurzer Negativspeicher für fehlende Kacheln, höchstens 4 gleichzeitige Abrufe.
- `js/dem_view.js`: Statusleiste („Höhenmodell“, erst nach der ersten Abfrage sichtbar) und Lizenzhinweis in der Fußzeile.
- **Zellgröße:** keine Neuberechnung; die Quelle liefert etwa 30 m (Copernicus) und etwa 26 m (Terrain Tiles Zoom 12). Die Mittelung auf 5 bis 10 m für feinere Quellen bleibt RI13.
- Getestet mit `scripts/test_dem_logic.html`, `test_dem_tiff.html` (GDAL- und tifffile-Dateien aus `scripts/make_dem_fixtures.py`, also unabhängig vom Leser) und `test_dem.html` (Netz ersetzt). Vergleichsseite `scripts/dem_compare.html` (Gipfel und GPX; braucht Netzzugang, Toleranz einstellbar, Vorgabe 40 m, weil ein 30-m-Oberflächenmodell Gipfelspitzen und Grate abschneidet).
- **Erster Lauf gegen die echte Datei (26.11.2026, `dem_compare.html`, am Punkt):** Der Leser liest die OpenTopography-Datei im Browser; alle 8 Gipfel kamen von Copernicus. Differenz DEM − Karte: Zugspitze −14 m, Wildspitze −40, Ortler −58, Triglav −69, Säntis −83, Piz Bernina −135, Großglockner −172, Matterhorn −232. Alle negativ: ein 30-m-Oberflächenmodell schneidet Spitzen und Grate ab, und Gipfelkoordinaten sind nur auf wenige Meter genau. Deshalb vergleicht die Seite zusätzlich den Höchstwert im Quadrat ±100 m (Toleranz Vorgabe 60 m). **Folgerung für RI13 bis RI15:** Höhen und Neigungen an Spitzen und Graten nicht als genau darstellen; Höhen sind Modellwerte, kein Gipfelmaß.
- **Grenzen:** Der Leser ist nur gegen die Fixtures geprüft; die echte OpenTopography-Datei (Kachelung, Kompression, Übersichtsstufen) ist im Browser noch nicht geprüft. Ist sie ungekachelt und unkomprimiert, wird sie in Streifen gelesen (viele Bereichsabrufe, aber funktionsfähig); ist sie LZW-komprimiert, springt die Ersatzquelle ein. Werte sind Oberflächenhöhen (Bäume, Gebäude), keine Gipfelhöhen. Schweiz (swissALTI3D, LV95) und Österreich (BEV, EPSG:3035) sind noch nicht angebunden (spätere Qualitätsstufe; Umrechnung dann nötig).

**Voraussetzungen:** RI11.

**Risiken:** Kachelgrenzen, Cache-Größe, Dienstausfall.

**Abhängigkeiten:** RI11.

**Definition of Done:** Höhen an Referenzpunkten innerhalb dokumentierter Toleranz, Fehlerfälle getestet, Lizenzhinweis im Fußbereich, DATENQUELLEN aktualisiert, PR gemerged.

### RI13 – Steigung entlang der Route

Ebene 3 · Stufe 3.2. Status: RI13a und RI13b umgesetzt, HN-1 durchgeführt. Zwei PRs: RI13a Logik, RI13b Anzeige.

**Ziel:** Hangneigung des Geländes je Routenabschnitt.

**Umfang:**
- RI13a: Neigung aus dem DEM (Umfeld des Punktes, nicht aus der verrauschten GPX-Linie); Methode dokumentiert (Fenstergröße, Unterschied Wegneigung/Hangneigung); je Abschnitt Mittel und Maximum.
- RI13b: Anzeige in Klassen (z. B. unter 30°, 30° bis 35°, 35° bis 40°, über 40°; Klassengrenzen mit Quelle) in Liste und Profil.
- Hinweis: Neigung aus einem Modell begrenzter Auflösung; keine Aussage über Lawinengefahr.

**Umsetzung (RI13a):** Modul `js/route_slope_logic.js` (reine Logik, kein DOM, kein eigenes Netz), Tests `scripts/test_route_slope_logic.html`. Der Höhenabruf kommt über `opts.elevationsAlong` herein (im Betrieb `elevationsAlong` aus `js/dem.js`). Der Rechenkern `hornSlope` aus `js/slope_logic.js` (UX7d) wird unverändert wiederverwendet.

**Umsetzung (RI13b):** Modul `js/route_slope_view_logic.js` (reine Logik und Texte), `js/route_slope_view.js` (Block „Steigung entlang der Route“ in der Routenansicht), Band im Höhenprofil über `setSlope` in `js/elevation_profile.js`, Tests `scripts/test_route_slope_view.html`. Regeln:
- Vier Klassen mit den Grenzen 30, 35 und 40 Grad (unter 30°, 30° bis 35°, 35° bis 40°, über 40°). Die Klasse folgt dem auf ganze Grad gerundeten Wert; die untere Grenze gehört zur steileren Klasse.
- Die Klasse eines Abschnitts ist die Klasse seiner steilsten Probe. Aufeinanderfolgende Abschnitte gleicher Klasse werden in der Liste vereint.
- Anteile je Klasse beziehen sich auf die bekannten Proben. Unbekannte Proben (keine Höhe) erscheinen als „unbekannt“, nie als flach.
- Die Berechnung läuft nur auf Knopfdruck, weil dafür DEM-Kacheln geladen werden (Datenfluss wie E1: nach Kachel, nicht nach Verlauf).
- Genauigkeitshinweis mit den Median-Fehlern aus HN-1 je Quelle (Klasse 30° bis 35°, 35° bis 40°, 40° bis 45°, über 45°): Copernicus −2,8°, −5,5°, −6,5°, −12,1°; Terrain Tiles −4,9°, −8,5°, −10,3°, −17,0°. Die angezeigten Klassen sind Untergrenzen. Österreich ist ungeprüft.
- Die Anzeige verlinkt die Methode auf `docs/ROUTE_INTELLIGENCE_PLAN.md#ri13--steigung-entlang-der-route` (Konstante `METHOD_URL`, GitHub-Blob auf main). Der Link funktioniert erst nach dem Merge nach main. Wird dieser Plan nach vollständiger Umsetzung gelöscht, muss die Methode in ein bleibendes Dokument (z. B. `DATENQUELLEN.md`) wandern und `METHOD_URL` angepasst werden.

**Methode:**
- **Hangneigung, nicht Wegneigung.** Die Neigung kommt aus dem Höhenmodell im Umfeld des Punktes, nicht aus der GPX-Linie. Die Wegneigung (Höhenunterschied der Linie durch ihre Länge) ist null, wenn der Weg quer am Hang entlangführt, und von den GPX-Höhen verrauscht. Die Hangneigung ist der steilste Gradient des Geländes an dieser Stelle, unabhängig von der Wegrichtung und ohne die GPX-Höhen. Die Werte gelten für das Gelände, nicht für den Weg (Test: Weg quer zum 35°-Hang hat Wegneigung 0°, Hangneigung 35°).
- **Fenster:** 3x3 Stützstellen im Abstand `STEP_M` = 30 m (etwa die Zellgröße von Copernicus GLO-30), also 60 m x 60 m um den Punkt, Nord oben. Jede Stützstelle fragt die Höhe bilinear interpoliert über das DEM ab; das Horn-Verfahren (wie GDAL und ArcGIS) rechnet daraus die Neigung in Grad. Das Fenster glättet: Rinnen, Steilstufen und Grate unter etwa 60 m Breite fallen heraus, steile Hänge werden eher unterschätzt (Test: 20 m breite 45°-Stufe wird bei 30 m Schritt zu unter 30° geglättet, bei 5 m Schritt erkannt). Für feinere Quellen (BEV, swissALTI3D) wird `stepM` kleiner gewählt (5 bis 10 m). Das Modell ist ein Oberflächenmodell: Wald und Gebäude erscheinen steiler.
- **Proben:** Die Route wird alle `SAMPLE_M` = 50 m abgetastet (Start und Ziel eingeschlossen, `sampleAlong`), bei langen Routen gröber (Richtwert `MAX_SAMPLES` = 2000, plus Ziel, also höchstens 2001 x 9 = 18 009 Höhenabrufe). Je Probe 9 Höhenabrufe.
- **Abschnitt:** Mittel (Mittelwert der Probenwerte in Grad, bei nahezu gleichen Abständen näherungsweise streckengewichtet) und Maximum (größte Probe, mit Ort `maxKm`). Das Maximum ist der empfindlichste Wert (eine Probe, Modellrauschen) und keine Aussage über den steilsten Meter. Abschnitte sind entweder gleich lange (`sectionM`, Standard 500 m, ganze Zahl von Abschnitten, mindestens einer) oder eigene (`sections`, z. B. aus der Lawinenlage). Eine Probe gehört zum Abschnitt mit `fromKm <= km < toKm`, das Ziel zum letzten.
- **Fehlende Höhe:** NoData oder nicht verfügbare Kachel macht die Probe unbekannt (`slope: null`, `error` nennt den Grund), nie 0 und nie eine Schätzung aus den übrigen Stützstellen. Ein Abschnitt zählt `n` (bekannte) und `total` (alle) Proben; ohne bekannte Probe sind Mittel und Maximum `null`.
- **Ergebnis von `routeSlope(route, opts)`:** `{ samples: [{ km, lat, lon, slope, ele, source, kind, error }], sections: [{ fromKm, toKm, n, total, meanDeg, maxDeg, maxKm }], summary, stepM, sampleM, windowM, source, kind, unknown, method }`; `source` und `kind` sind einheitlich oder `'mixed'`. `method` ist der Anzeigetext (`METHOD_TEXT`) für RI13b. Keine Aussage über Lawinengefahr. Lücken der Route (`route.gaps`) werden nicht gesondert behandelt.
- **Übergabe an RI13b:** Klassen (Grenzen 30, 35, 40, 45 Grad) bleiben Sache der Anzeige; `SLOPE_CLASSES` in `js/slope_logic.js` liegt bereit.

**Nicht im Umfang:** Exposition, Lawinengelände-Klassifikation, Bewertung.

**Voraussetzungen:** RI12, RI5.

**Risiken:** Auflösung glättet Steilstufen und Grate; Zahlen werden als Gefahrenurteil missverstanden. Gegenmaßnahme: Hinweistext, Methodenbeschreibung.

**Abhängigkeiten:** RI12.

**Definition of Done:** Logik gegen synthetische Hänge getestet, Stichproben gegen eine Referenzkarte dokumentiert, Anzeige in Hell/Dunkel/Mobil, PR gemerged.

**Prüfung gegen Referenz (HN-1, 05.12.2026).**

**Messung.** Referenz ist swissALTI3D 2019 (swisstopo, 2 m, Gelände ohne Bewuchs). Die Referenzneigung je Punkt ist der Horn-Wert des 2-m-Pixels, so entsteht auch die swisstopo-Ebene „Hangneigung ab 30°“. 16 Kacheln zu je 1 km² (Davos, Klosters, Zermatt, Grindelwald, Andermatt, Engelberg, Arosa, Val Bever, Saas-Fee, Verbier, Samnaun, Lauterbrunnen, Corvatsch, Surenen, Prättigau, Emmental). Punkte alle 50 m auf West-Ost-Linien im 50-m-Abstand, Rand 64 m, zusammen 5472 Punkte. Die Punkte entstehen mit `routeSlope` wie bei einer Route; die Neigung kommt je Variante aus `routeSlope` mit der Höhenquelle der Variante. Klassen: unter 30°, 30° bis 35°, 35° bis 40°, 40° bis 45°, über 45°. Referenz je Klasse: 3532, 650, 465, 329 und 496 Punkte. Messseite `scripts/spike_hangneigung_ref.html` (Lauf: 05.12.2026, zweimal mit gleichem Ergebnis), Rechnung `js/slope_reference_logic.js`.

**Referenz gegen swisstopo-Ebene (gleiche 5472 Punkte).** Recall 0,895, Präzision 0,829, Kappa 0,788, Fläche 1,08 (Anteil ab 30°: swisstopo 0,328, eigene Referenz 0,355). Anteil ab 30° je Kachel swisstopo gegen Referenz: Emmental 0,333 / 0,368, Davos 0,272 / 0,313, Verbier 0,225 / 0,287, Engelberg 0,675 / 0,687. Die Referenz liegt etwas über der swisstopo-Ebene (im Mittel gut 8 % mehr Fläche, die swisstopo-Ebene ist geglättet). Ein Lagefehler der Näherungsformel WGS84 nach LV95 (etwa 1 m) ist bei 2-m-Pixeln unerheblich.

**Ergebnis ab 30° (Treffer gegen die 2-m-Referenz).**

| Variante (RI13a) | Recall | Präzision | Kappa | Fläche (Schätzung / Referenz) | höchstens eine Klasse daneben (Referenz ab 30°) | Freigabe |
|---|---|---|---|---|---|---|
| AWS Terrain Tiles Zoom 12, Fenster 60 m (Standard) | 0,520 | 0,820 | 0,498 | 0,63 | 0,579 | nein |
| Copernicus GLO-30, Fenster 60 m (Standard) | 0,646 | 0,845 | 0,614 | 0,76 | 0,681 | nein |
| Terrain Tiles Zoom 12, Fenster 30 m | 0,528 | 0,815 | 0,502 | 0,65 | 0,581 | nein |
| Terrain Tiles Zoom 13 (Zelle 13 m), Fenster 26 m | 0,527 | 0,816 | 0,502 | 0,65 | 0,582 | nein |
| Terrain Tiles Zoom 14 (Zelle 6,5 m), Fenster 13 m | 0,526 | 0,813 | 0,499 | 0,65 | 0,579 | nein |
| swissALTI3D, Fenster 60 m (Fenstereffekt allein) | 0,689 | 0,884 | 0,673 | 0,78 | 0,743 | nein |
| swissALTI3D, Fenster 20 m | 0,836 | 0,903 | 0,800 | 0,93 | 0,889 | ja |
| swissALTI3D, Fenster 8 m | 0,921 | 0,943 | 0,895 | 0,98 | 0,980 | ja |

Ab 35° und ab 40° wird es schlechter. Terrain Tiles: Recall 0,414 und 0,370, Fläche 0,57 und 0,53. Copernicus: Recall 0,563 und 0,487, Fläche 0,73 und 0,66.

**Abweichung je Klasse der Referenz** (Fehler = RI13a minus Referenz, in Grad; „gleiche“ = gleiche Klasse; „±1“ = höchstens eine Klasse daneben; Median in Klammern).

| Klasse der Referenz | Terrain Tiles Z12, Fenster 60 m | Copernicus, Fenster 60 m | swissALTI3D, Fenster 60 m | swissALTI3D, Fenster 20 m |
|---|---|---|---|---|
| unter 30° | gleiche 93,7 %, ±1 98,0 %, Fehler 0,0° (Median 0,1°), Betrag 5,8° | 93,5 %, 97,8 %, +0,4° (0,4°), 5,0° | 95,0 %, 98,8 %, +0,1° (0,1°), 4,3° | 95,1 %, 99,2 %, +0,1° (0,1°), 3,0° |
| 30° bis 35° | 18,8 %, 91,8 %, −5,2° (−4,9°), 8,8°; unterschätzt 60,5 % | 28,3 %, 91,7 %, −3,3° (−2,8°), 6,8°; 50,3 % | 32,5 %, 94,8 %, −3,1° (−2,4°), 5,7°; 50,2 % | 47,1 %, 97,1 %, −1,4° (−1,0°), 3,6° |
| 35° bis 40° | 12,5 %, 38,1 %, −9,3° (−8,5°), 11,9°; 74,6 % | 21,5 %, 52,0 %, −6,3° (−5,5°), 8,9°; 63,4 % | 26,0 %, 58,3 %, −4,8° (−3,8°), 7,4° | 41,3 %, 81,5 %, −2,1° (−1,7°), 4,6° |
| 40° bis 45° | 9,1 %, 36,8 %, −11,3° (−10,3°), 13,9°; 76,9 % | 14,3 %, 55,0 %, −7,6° (−6,5°), 10,7°; 69,9 % | 19,8 %, 60,8 %, −5,5° (−4,8°), 8,9° | 32,2 %, 81,5 %, −2,1° (−1,9°), 5,4° |
| über 45° | 36,9 %, 46,2 %, −17,5° (−17,0°), 18,6°; 63,1 % | 42,5 %, 61,1 %, −12,8° (−12,1°), 14,6°; 57,5 % | 53,4 %, 71,4 %, −9,8° (−8,9°), 11,8° | 73,2 %, 90,1 %, −3,8° (−3,9°), 6,5° |

**Befunde.**
1. RI13a unterschätzt steile Hänge systematisch, und zwar umso stärker, je steiler sie sind. Unter 30° ist der Fehler null (Fläche der Fehlalarme 6 %). Mit den Quellen der Anwendung liegt die Schätzung für 30° bis 35° im Mittel 3 bis 5° zu niedrig, für über 45° 13 bis 18° zu niedrig.
2. Überschätzung ist selten: Nur Lauterbrunnen liegt über der Referenz (Anteil ab 30°: 0,477 gegen 0,427 mit Terrain Tiles). Der gefährliche Fehler ist „zu flach gezeigt“.
3. Schwerste Kacheln, Anteil ab 30° mit Terrain Tiles gegen Referenz: Emmental 0,006 gegen 0,368, Davos 0,076 gegen 0,313, Verbier 0,085 gegen 0,287, Arosa 0,023 gegen 0,175, Klosters 0,000 gegen 0,079. Mit Copernicus: Emmental 0,108, Davos 0,170, Verbier 0,120, Arosa 0,082.
4. Die AWS Terrain Tiles bringen in der Schweiz bei Zoom 13 und 14 keine Verbesserung gegenüber Zoom 12. Zellgröße und Fensterbreite ändern das Ergebnis nicht (Recall 0,526 bis 0,528). Die wirksame Auflösung des Modells ist dort etwa 30 m oder gröber, nicht 10 m. Die Quelle ist die Grenze, nicht die Fenstergröße.
5. Der Fenstereffekt allein (60 m auf 2-m-Daten) kostet auch bei perfekten Daten Recall (0,689) und Fläche (0,78). Ein 20-m-Fenster auf 2-m-Daten besteht die Schwelle, ein 8-m-Fenster erreicht Kappa 0,895.
6. Copernicus (Oberflächenmodell) ist besser als Terrain Tiles, bleibt aber unter der Schwelle.

**Freigabeschwelle für Kartenlayer.** Ein Layer, der Hänge ab 30° färbt, darf nur mit einer Höhenquelle und Fenstergröße erscheinen, die in der Messung (mindestens 16 Kacheln, 5000 Punkte, gleiches Verfahren, Messseite) gegen die 2-m-Referenz alle fünf Bedingungen für „ab 30°“ erfüllt:
- Recall mindestens 0,70.
- Präzision mindestens 0,70.
- Kappa mindestens 0,60.
- Flächenverhältnis (Schätzung durch Referenz) zwischen 0,80 und 1,25.
- Für Referenzpunkte ab 30°: mindestens 85 % höchstens eine Klasse daneben.

Fehlt eine Bedingung, ist der Layer nicht freigegeben. Die Werte wurden vor der Messung festgelegt (Kommentar in der Messseite) und danach nicht verändert.

**Begründung.**
- Die Karte zeigt keine Farbe für „nicht steil“. Fehlende Farbe liest sich als „kein steiles Gelände“. Der gefährliche Fehler ist deshalb das Übersehen steiler Hänge, nicht die Überschätzung. Deshalb gelten Untergrenzen für Recall und Fläche, und die Fläche hat eine Obergrenze nur gegen „zu viel Farbe“.
- Recall und Präzision 0,70: mindestens sieben von zehn steilen Punkten werden gezeigt, mindestens sieben von zehn gezeigten Punkten sind steil.
- Kappa 0,60 ist die untere Grenze der Stufe „erhebliche Übereinstimmung“ (Landis und Koch: 0,61 bis 0,80).
- Fläche 0,80 bis 1,25: höchstens ein Fünftel zu wenig oder ein Viertel zu viel steile Fläche.
- Klassen sind 5° breit: Bei 85 % der steilen Punkte höchstens eine Klasse (etwa 5°) daneben, höchstens 15 % dürfen zwei Klassen oder mehr danebenliegen.
- Anker: Die swisstopo-Ebene erreicht gegen dieselbe Referenz Recall 0,895, Präzision 0,829, Kappa 0,788, Fläche 1,08. Die Schwelle liegt unter dem, was ein veröffentlichtes Produkt schafft. Ein 20-m-Fenster auf 2-m-Daten (Recall 0,836, Präzision 0,903, Kappa 0,800, Fläche 0,93, ±1-Klasse 0,889) besteht sie, ein 60-m-Fenster auf denselben Daten nicht. Die Schwelle trennt feine von groben Quellen und ist nicht auf einen bestimmten Wert zugeschnitten.

**Folgen.**
- CT-3a startet nicht mit den AWS Terrain Tiles und nicht mit Copernicus.
- Gebraucht wird eine Quelle mit wirksamer Auflösung von etwa 10 m oder feiner und ein Fenster von höchstens 20 m. Für die Schweiz ist das swissALTI3D (2 m). Der vorhandene Leser `js/dem_tiff.js` kann sie nicht lesen (LZW); die Kachel ist 1 km² mit etwa 1,2 MB je Datei. Ein LZW-Leser (`lzwDecode`, `parseSwissAlti`) liegt in `js/slope_reference_logic.js`, getestet gegen die echte Datei. Für Österreich ist BEV 5 m vorgesehen; ungemessen.
- Österreich ist nicht gemessen. AWS nennt für Österreich ein 10-m-Modell, das besser abschneiden könnte als die Schweizer Quelle. Es fehlt eine lesbare Referenz (BEV ALS 1 m ist BigTIFF, BEV 5 m liegt in MGI Lambert). Ein gleichartiger Lauf mit österreichischer Referenz ist die Voraussetzung, bevor Terrain Tiles dort freigegeben werden.
- RI13b zeigt Klassen aus der Neigung des Geländes laut Modell und nennt die Abweichung: Mit Terrain Tiles und Copernicus sind sie Untergrenzen. Median-Fehler je Klasse der Referenz (Terrain Tiles / Copernicus): 30° bis 35° −4,9° / −2,8°, 35° bis 40° −8,5° / −5,5°, 40° bis 45° −10,3° / −6,5°, über 45° −17,0° / −12,1°. Der Methodentext (`METHOD_TEXT`) darf diese Zahlen nennen; er sagt bisher nur „eher unterschätzt“.
- Grenzen der Messung: Punkte im 50-m-Abstand liegen dicht beieinander, die wirksame Stichprobe ist kleiner als 5472. Es gibt nur Schweizer Hochgebirgs- und Hügelkacheln aus dem Jahr 2019. Die Referenz ist nicht fehlerfrei (swisstopo-Ebene gegen Referenz Kappa 0,788).

Der Kartenlayer Hangneigung Schweiz (CT-3a) nutzt dasselbe Verfahren wie die bestandene Variante 'swissALTI3D, Fenster 20 m' (Horn, 3x3-Stützstellen im Abstand 10 m, LV95) und dieselben Klassen wie RI13b; Österreich folgt erst nach einer Messung mit BEV 5 m.

### RI14 – Exposition entlang der Route

Ebene 3 · Stufe 3.2. Status: RI14a umgesetzt (Logik), RI14b Anzeige offen. Zwei PRs: RI14a Logik, RI14b Anzeige.

**Ziel:** Himmelsrichtung, in die das Gelände an der Route abfällt.

**Umfang:**
- RI14a: Exposition aus dem DEM in acht Sektoren (wie die Lawinenrose); bei flachem Gelände „flach“ statt einer Richtung. Zusätzlich wird der Azimut der Hangrichtung in Grad ausgegeben (Eingang für RI15g, Sonne und Schatten).
- RI14b: Anzeige je Abschnitt; Gegenüberstellung mit den im Bericht genannten Expositionen als Information („Lawinenproblem betrifft N, NO, O; Abschnitt exponiert NO“), ohne Schlussfolgerung.

**Methode RI14a (js/route_aspect_logic.js):** Exposition ist die Himmelsrichtung, in die das Gelände abfällt (Falllinie), nicht die Richtung des Weges, und kommt aus dem Höhenmodell im Umfeld des Punktes, nicht aus der GPX-Linie. Fenster wie bei der Neigung (RI13a): 3×3 Stützstellen im Abstand 30 m (60 m × 60 m, Nord oben), Horn-Verfahren liefert den Anstieg nach Osten (gx) und Norden (gn); die Falllinie zeigt bergab, ihr Azimut ist atan2(-gx, -gn) in Grad im Uhrzeigersinn von Nord (0 = Nord, 90 = Ost, 180 = Süd, 270 = West). Ein nach Norden ansteigender Hang fällt nach Süden ab und hat die Exposition Süd. Acht Sektoren zu je 45° wie die Lawinenrose (Kennungen N, NE, E, SE, S, SW, W, NW wie im Lawinenlagebericht): Nord 337,5° bis unter 22,5°, Nordost 22,5° bis unter 67,5° usw.; die Grenze gehört zum Sektor im Uhrzeigersinn dahinter. Flach: unter 5° Neigung (FLAT_DEG, über opts.flatDeg einstellbar) hat das Gelände keine verlässliche Richtung (Höhenrauschen kippt sie), der Punkt bekommt 'flach' statt eines Sektors; der Azimut bleibt als Zahl erhalten (Eingang für RI15g, Sonne und Schatten), genau 5° gilt als geneigt. Proben alle 50 m (Start und Ziel eingeschlossen). Je Abschnitt: Zahl der Proben je Sektor, Zahl flacher Proben, vorherrschender Sektor (meiste Proben; bei Gleichstand der erste von N bis NW; 'flach' nur, wenn strikt häufiger als jeder Sektor) mit Anteil. Es wird kein Mittel der Azimute gebildet (Nord und Süd ergäben Ost oder West, wo kein Hang liegt). Fehlende Höhe (NoData, Kachel nicht verfügbar) ergibt unbekannt (null), nie 'flach' und keine Schätzung; ein Abschnitt ohne bekannte Probe hat keinen vorherrschenden Sektor. Grenzen: Rinnen, Steilstufen und Grate unter etwa 60 m Breite werden geglättet, Wald und Gebäude (Oberflächenmodell) können die Richtung verfälschen; keine Aussage über Lawinengefahr. Schnittstelle: routeAspect(route, { elevationsAlong, stepM, sampleM, flatDeg, sections | sectionM }) -> { samples [{ km, lat, lon, azimuthDeg, sector, flat, slope, ele, source, kind, error }], sections [{ fromKm, toKm, n, total, counts, flat, dominant, dominantShare }], summary, stepM, sampleM, windowM, flatDeg, source, kind, unknown, method }; terrainAspect(neun Höhen, stepM, flatDeg) für Einzelpunkte (RI15g).

**Nicht im Umfang:** automatische Einstufung, Gesamtwertung.

**Voraussetzungen:** RI13; RI9 für die Gegenüberstellung.

**Risiken:** Exposition an flachem Gelände und Graten instabil. Gegenmaßnahme: Mindestneigung.

**Abhängigkeiten:** RI13, RI9.

**Definition of Done:** Logik inklusive Randfällen getestet, Anzeige geprüft, Dokumentation, PR gemerged.

### RI15 – Gelände im Höhenprofil

Ebene 3 · Stufe 3.3. Status: Geplant. Schicht: Anzeige.

**Ziel:** Steigung und Exposition im bestehenden Profil.

**Umfang:** Band oder Färbung nach Neigungsklasse, Hover zeigt Neigung und Exposition, schaltbar. Keine neue Berechnung.

**Voraussetzungen:** RI5, RI13 (RI14).

**Risiken:** Farbkonflikt mit Lawinenfarben (unverändert laut STYLEGUIDE). Gegenmaßnahme: eigene Palette, die nicht mit Lawinenstufen verwechselt wird, im STYLEGUIDE dokumentiert.

**Abhängigkeiten:** RI5, RI13.

**Definition of Done:** Umschaltbar, Kontrast AA, Screenshots, PR gemerged.

### Geländebedeckung (Land Cover): Einordnung und Analyse für RI15a–RI15e

Ebene 3 · Stufe 3.3. Status: Plan (16.11.2026), nichts umgesetzt, keine Datenquelle angebunden. Ergänzt Terrain Intelligence, ersetzt kein DEM-Paket.

**Befund aus der Planung.** Der Plan deckt das Höhenmodell (RI11–RI15), die daraus abgeleiteten Größen (Steigung, Exposition, Profil) und die spätere Zusammenführung (RI16–RI19) ab. Die Frage „Was bedeckt das Gelände, durch das die Route führt?“ (Wald, offenes Gelände, Fels und Schutt, Gewässer, Schnee und Eis) hatte keinen eigenen Schritt. Ein Höhenmodell kann sie nicht beantworten: Es kennt die Form der Oberfläche, nicht ihre Bedeckung. Beides zusammen beschreibt das Gelände erst vollständig.

**Begriffe.** *Land Cover* (Bodenbedeckung, hier „Geländebedeckung“) beschreibt, was die Oberfläche physisch bedeckt. *Land Use* (Nutzung) beschreibt, wofür sie genutzt wird. Dieser Plan behandelt nur die Bedeckung. „Alm“, „Skigebiet“ oder „Forstweg“ sind Nutzung und aus einem Bedeckungsraster nicht verlässlich ableitbar: Grünland oberhalb der Waldgrenze ist nicht automatisch Alm.

#### Einordnung

- **Keine neue Ebene, keine neue Hierarchie.** Die Pakete gehören zu Ebene 3, Stufe 3.3 (jetzt „Darstellung und ergänzende Geländeanalysen“). Es entsteht kein neues Epic.
- **Pakete RI15a bis RI15e.** Die Buchstaben bezeichnen hier eigenständige Pakete, die nacheinander umgesetzt werden, nicht die Teil-PRs eines Pakets wie bei RI13a/RI13b. RI15 („Gelände im Höhenprofil“) bleibt unverändert.
- **Gleiche Regeln wie überall:** eine Schicht je Paket, reine Logik zuerst, nur reale Daten, informieren statt entscheiden (Abschnitt 2), Paketregeln (ein PR, unter ca. 600 Zeilen).

| Paket | Schicht | Inhalt | Nutzer sieht |
|---|---|---|---|
| RI15a | Recherche/Entscheidung | Quelle, Klassenschema, Abruf, Lizenz (E15) | nichts |
| RI15b | Datenzugriff | Bedeckungsklasse an einem Punkt | nichts (Grundlage) |
| RI15c | Analyse-Logik | Abschnitte und Anteile entlang der Route | nichts (getestete Logik) |
| RI15d | Anzeige | Block „Geländebedeckung“ in der Routenkarte, Band im Profil | Anteile, Abschnitte, Profilband |
| RI15e | Analyse-Logik (optional) | Bedeckung zusammen mit Steigung und Exposition | Kombinationen (über RI15d) |

#### Warum diese Position

1. **Nach RI12:** Land Cover ist wie das DEM ein Raster mit Kachelabruf, Zwischenspeicher, NoData-Fall, Statusmeldung und Lizenzhinweis (E1, E8). Diese Zugriffsart wird einmal mit RI12 gebaut und danach wiederverwendet, statt sie zweimal zu erfinden.
2. **Unabhängig von RI13 und RI14:** RI15a bis RI15d brauchen weder Neigung noch Exposition. Nur RI15e kombiniert beides und kommt deshalb zuletzt.
3. **Nach RI15 nummeriert:** Die Nummern RI16 bis RI21 und alle Verweise darauf bleiben stabil. RI15d nutzt das Profil (RI5) und kann die Bandkomponente und Farbregeln aus RI15 mitbenutzen.
4. **Vor Ebene 4:** Befunde (RI16 ff.) sollen nur zusammenführen, was vorher einzeln nachvollziehbar vorliegt (Abschnitt 2, Prinzip 6). Die Befunde brauchen Land Cover nicht zwingend; RI16 bis RI18 werden dadurch nicht verzögert.
5. **In Ebene 3, nicht in Ebene 4:** Land Cover beschreibt (Anteile, Abschnitte, Klassen) und bewertet nicht. Das ist die Aufgabe von Terrain Intelligence.

```
Kartenplattform → Route Intelligence → Terrain Intelligence → Alpine Risk Intelligence
                                       ├─ Höhenmodell: Steigung, Exposition (RI11–RI15)
                                       └─ Geländebedeckung: Wald, Offenland, Fels, Gewässer,
                                          Schnee/Eis (RI15a–RI15e)
```

#### Welche Fähigkeiten entstehen

Die Beispielsätze zeigen nur die Form der Aussage, es sind keine Daten.

| Fähigkeit | Beispielform der Aussage | Braucht | Wann |
|---|---|---|---|
| Anteile je Bedeckungsgruppe | „Von 14,2 km: x km Wald, y km Offenland, z km vegetationsarm“ | Land Cover, Route | nach RI15c/d |
| Abschnitte nach Bedeckung | „km 3,2 bis 5,1: Wald; danach offenes Gelände“ | Land Cover, Route | nach RI15c/d |
| Übergang Wald zu offenem Gelände (Waldgrenze entlang der Route) | „Die Route verlässt den Wald bei km 5,1, rund 1 780 m laut GPX-Höhe“ | Land Cover, Route, GPX-Höhen (kein DEM) | nach RI15c/d |
| Freigelände-Anteil | zusammenhängende Abschnitte ohne Baumbedeckung | Land Cover | nach RI15c/d |
| Grünland (nur Bedeckung) | „Grünland“, nicht „Alm“ | Land Cover | nach RI15c/d |
| Vegetationsarmes Gelände | „vegetationsarm (Fels, Schutt, Boden)“, die Klasse trennt Fels und Schutt nicht | Land Cover | nach RI15c/d |
| Gewässer und Feuchtflächen in der Nähe | größere Flächen (Seen, Feuchtflächen) im Abstand; Bäche und Quellen werden bei 10 m nicht verlässlich erfasst | Land Cover | nach RI15c/d, eingeschränkt |
| Schnee- und Eisflächen | Abschnitte mit „Schnee/Eis“ laut Aufnahmezeitraum | Land Cover | nach RI15c/d, mit Stand |
| Geländecharakter (grobe Gesamtbeschreibung) | „überwiegend bewaldet“ oder „überwiegend offen“, aus den Anteilen | Land Cover | nach RI15c/d |
| Bedeckung × Neigung und Exposition | „offenes Gelände steiler als 30°: x km“ | Land Cover, DEM (RI13a, RI14a) | RI15e |

**Was Land Cover nicht liefert:** Nutzung (Alm, Skigebiet), Wegbeschaffenheit, Bäche und Quellen, aktuelle Schneelage, Gletscherspalten, Waldstruktur oder Schutzwirkung, Gefahr. Die Aussagen beschreiben die Bedeckung zum Zeitpunkt der Satellitenaufnahmen.

#### Abhängigkeit zum DEM

- **Keine harte Abhängigkeit für RI15a bis RI15d.** Das Bedeckungsraster ist ein eigener Datensatz. Die Pakete brauchen die Route (RI2) und optional die GPX-Höhen (RI4), aber kein Höhenmodell. Auch die Waldgrenze entlang der Route lässt sich mit der Höhe aus der GPX-Datei angeben.
- **Weiche Abhängigkeit über das Zugriffsmuster.** RI11 und RI15a stellen dieselben Fragen (Abruf ohne Backend, CORS, Kachelzugriff, Datenmenge, Lizenz). Beide Spikes können gemeinsam laufen und ihre Ergebnisse in Abschnitt 13 festhalten. RI15b nutzt das Zugriffsmodul aus RI12.
- **Harte Abhängigkeit nur für RI15e.** Die Kombination braucht Neigung und Exposition aus RI13a und RI14a.
- **Unterschiedliche Gitter.** Bedeckungsraster und DEM haben eigene Gitter und Projektionen (CLC+ Backbone liegt zum Beispiel in EPSG:3035) und unterschiedliche Auflösung (10 m gegenüber 10 bis 30 m beim DEM). Die Umrechnung gehört in den Zugriff, nicht in die Analyse. Kombinationen laufen auf einer gemeinsamen Abtastung entlang der Route (E6, 25 m), die Unschärfe an Klassengrenzen wird dokumentiert.
- **Klassendaten werden nicht interpoliert.** Anders als beim DEM (bilinear) gilt hier „nächster Pixel“, sonst entstehen Phantomklassen.

#### Mögliche Datenquellen

Angaben aus den Produktseiten der Anbieter, Stand der Recherche 16.11.2026. Sie sind eine Entscheidungsgrundlage, keine Zusage; die Prüfung (Abruf, Lizenz im Detail, Qualität in den Alpen) folgt in RI15a. Es wurde nichts abgerufen oder angebunden.

| Quelle | Inhalt und Auflösung | Abdeckung | Lizenz und Zugang (laut Produktseite) | Einschätzung |
|---|---|---|---|---|
| **ESA WorldCover** 2020 (v100) und 2021 (v200), Sentinel-1/-2 | 10 m, 11 Klassen (u. a. Baumbedeckung, Strauchland, Grünland, vegetationsarm, Schnee und Eis, Gewässer, Feuchtgebiet, Moos und Flechten) | global | CC BY 4.0; öffentlich auf AWS (`esa-worldcover`, Region eu-central-1, ohne Anmeldung), STAC-Endpunkt, auch als Kachel-Downloads; jährliche Aktualisierung geplant. Änderungen 2020 → 2021 nicht als echte Veränderung lesen (andere Algorithmusversion) | **Primärkandidat:** einheitlich für alle Alpenländer, klare Lizenz, 10 m |
| **CLC+ Backbone 2021** (Copernicus Land Monitoring Service) | 10 m, EPSG:3035, Referenz 2021 (Sentinel-2, Okt. 2020 bis März 2022), 11 Klassen: versiegelt, Nadelbäume, Laubbäume, immergrüne Laubbäume, niedrigwüchsige Gehölze, dauerhaft krautig, periodisch krautig, Flechten und Moose, vegetationsarm, Wasser, Schnee und Eis | EEA38 (Europa, ohne Großbritannien) | frei und offen nach Copernicus-Datenpolitik; Pflicht zur Quellenangabe, keine Zustimmung der EU suggerieren, Änderungen nennen, EU-Förderung nennen. GeoTIFF (rund 7 GB) oder Download-API, WMS vorhanden. Zielgenauigkeit 90 %; höhere Unsicherheit bei niedrigwüchsigen Gehölzen sowie Flechten und Moosen; Hinweis auf Überkorrektur an Nord- und Westhängen | **Primärkandidat:** trennt Nadel- und Laubwald und weist niedrigwüchsige Gehölze aus (nützlich an der Waldgrenze). Abruf ohne Backend ist die offene Frage (Dateigröße) |
| **Copernicus HRL Tree Cover Density** (und davon abgeleitet Dominant Leaf Type, Forest Type) | 10 m, jährlich ab 2018, Baumbedeckung in Prozent | paneuropäisch | Lizenz auf der Produktseite nicht genannt; Teilprodukte auf Anfrage über den Service Desk | **Ergänzung:** Prozentwert eignet sich besser für „Wald wird lichter“ als ein Klassenraster. Lizenz und Zugang klären |
| **CORINE Land Cover 2018** (CLMS) | 100 m, Mindestkartierfläche 25 ha, 44 Klassen, Referenz 2018 | Europa | frei und offen (Copernicus-Datenpolitik); GeoTIFF (rund 125 MB), Vektor, WMS | **Zu grob für Routen:** schmale Waldstreifen, Wege und kleine Flächen verschwinden. Nur Vergleich und Notlösung; Nutzungsnähere Klassen (Weiden, natürliches Grasland) als Hinweis |
| **OpenStreetMap** (`natural=wood/scree/bare_rock/glacier/water/wetland/spring`, `landuse=meadow` u. a.) über Overpass | Vektor, je nach Region sehr unterschiedlich vollständig | global | ODbL; Overpass-Abfragen mit Lastgrenzen | **Ergänzung, keine Basis:** im Hochgebirge lückenhaft; sinnvoll für Quellen und Wasserstellen. Gehört zum zurückgestellten Overpass-Konzept (Abschnitt 9) |
| **Österreich: BEV Land Cover** | 20 cm, 6 Klassen (hohe, mittlere, niedrige Vegetation, Gebäude, Bodenflächen, Wasser); Aktualisierung alle drei Jahre | Österreich | frei zum Download (COG, WMS) laut BEV; Lizenz auf der Seite nicht genannt | sehr genau, aber nur Österreich und ohne Trennung von Fels, Schutt und Boden. Später als Ländermodul denkbar |
| **Schweiz: swissTLM3D** (Wald u. a. auf opendata.swiss), **Arealstatistik des BFS** | Vektor bzw. Hektar-Raster | Schweiz | offene Verwaltungsdaten; Lizenz im Einzelfall prüfen | Ländermodul nach dem Provider-Muster, erst nach der Basisquelle (Abschnitt 9, „Weitere Länder“) |
| Italien, Frankreich, Slowenien (und weitere) | nicht geprüft | | | erst bei Bedarf |
| Dynamic World, Esri 10 m Land Cover | nicht geprüft; nach bisherigem Kenntnisstand überwiegend über Google Earth Engine bzw. eigene Portale bereitgestellt | global | | wegen fehlendem Backend (E1, E10) voraussichtlich ungeeignet, im Spike nicht weiter verfolgen, falls sich das bestätigt |

**Empfehlung für den Spike (keine Entscheidung):** WorldCover 2021 und CLC+ Backbone 2021 als Hauptkandidaten gegeneinander prüfen, Tree Cover Density als Ergänzung für die Waldgrenze, CORINE nur als Vergleich. Nationale Daten bleiben Ausblick.

**Datenmenge (grobe Schätzung, in RI15a zu messen):** Der Alpenbogen umfasst rund 190 000 km². Bei 10 m sind das etwa 1,9 Milliarden Pixel. Vorberechnete Kacheln im Repository sind deshalb kaum vertretbar (E8); wahrscheinlicher ist der Abruf einzelner Kacheln oder Ausschnitte nach Bedarf, wenn die Quelle das ohne Backend erlaubt. Ob das gelingt, ist das zentrale Risiko von RI15a.

**Klassengruppen (Entwurf für RI15a):** Die Quellen haben unterschiedliche Klassen. Die Anwendung arbeitet mit wenigen Gruppen, die Zuordnung steht als Datentabelle im Zugriffsmodul (RI15b).

| Gruppe | WorldCover | CLC+ Backbone |
|---|---|---|
| Wald | Baumbedeckung | Nadelbäume, Laubbäume, immergrüne Laubbäume |
| Niedrige Gehölze (Strauchland, Krummholz o. ä.) | Strauchland | niedrigwüchsige Gehölze |
| Offenland (Grünland, Acker) | Grünland, Ackerland | dauerhaft krautig, periodisch krautig |
| Vegetationsarm (Fels, Schutt, Boden) | vegetationsarm; Moos und Flechten (Zuordnung prüfen) | vegetationsarm; Flechten und Moose (Zuordnung prüfen) |
| Schnee und Eis | Schnee und Eis | Schnee und Eis |
| Gewässer und Feuchtflächen | Gewässer, krautiges Feuchtgebiet | Wasser |
| Bebaut | bebaut | versiegelt |

Die Klassennamen von WorldCover stammen aus der Produktdokumentation und sind in RI15a gegen sie zu bestätigen.

#### Was sofort möglich ist und was später interessant wird

**Sofort möglich** (nur Bedeckung und Route, kein DEM; Pakete RI15b bis RI15d): Anteile und Abschnitte je Gruppe, Übergang Wald zu offenem Gelände mit GPX-Höhe, vegetationsarme Abschnitte, Schnee- und Eisabschnitte mit Stand, größere Gewässer in der Nähe, grobe Beschreibung des Geländecharakters. Zusätzlich liefert die Waldgrenze entlang der Route Kontext zur Lawinenlage (siehe „Nutzen“).

**Später für Alpine Intelligence** (nach RI15e, RI16 ff.; jeweils eigenes Paket und eigene Entscheidung):

| Funktion | Nutzen | Zusätzlich nötig | Vorbehalt |
|---|---|---|---|
| Bedeckung als Befundtyp (Modul `terrain` in RI16) | einheitliche Liste „Worauf achten?“, z. B. „Route quert x km Schnee/Eis laut Landbedeckung“ | RI16, RI17, Erweiterung von RI19 | nur Beschreibung, Quelle und Stand je Befund |
| Lawinenlage mit Wald und Offenland im Kontext | Abschnitte oberhalb und unterhalb der Waldgrenze neben der Lawinenstufe | RI9, RI14b, RI15c | Wald ist keine Schutzaussage; keine Lawinenbewertung |
| Gletscher- und Spaltenbereiche | hohe Sicherheitsrelevanz | eigene Quelle (Gletscherinventare), nicht Land Cover | „Schnee und Eis“ im Bedeckungsraster ist kein Spaltenhinweis |
| Steinschlag- und Murgang-Indikatoren (Abschnitt 9) | vegetationsarmes Gelände und Neigung als Eingangsgrößen | RI15e, Geologie- und Ereignisdaten | Land Cover allein sagt nichts über Ereignisse |
| Orientierung und Sicht bei Schlechtwetter | Waldstrecken und offenes Gelände unterschiedlich beschreiben | Wetter (RI10), Konzept | qualitativ, nicht prognostisch |
| Exponiertheit gegenüber Gewitter und Wind | offenes Gelände ohne Deckung entlang der Route | Wetter (RI10), Gratnähe (RI20) | Beschreibung, keine Prognose |
| Wegbeschaffenheit und Schwierigkeit | Fels- und Schuttanteile als Hintergrund | OSM-Wege (`sac_scale`, Abschnitt 9) | Land Cover ist kein Wegdatensatz |
| Lebensraumkontext zu Schutzgebieten | Wald oder Offenland innerhalb von Schutzgebieten neben den Regeln | RI8, Konzept | keine Aussage über das Vorkommen von Arten |
| Wasserstellen | Quellen und Brunnen | OSM (Abschnitt 9) | aus Land Cover nicht ableitbar |

#### Nutzen: was kurzfristig am meisten bringt

1. **Anteile und Abschnitte nach Bedeckung (RI15c/RI15d).** Sofort verständlich und beantwortet die Leitfrage von Ebene 2 und 3 („Was ist das für eine Tour?“). Braucht kein DEM.
2. **Waldgrenze entlang der Route.** Der Lawinenbericht nennt Höhengrenzen teils als „Waldgrenze“ ohne Zahlenwert. Die Lawinenlage entlang der Route (RI9) meldet für solche Abschnitte heute „Stufe unsicher“ (siehe `levelAtAltitude`). Die Landbedeckung kann daneben angeben, wo die Route den Wald verlässt. Das löst die Unsicherheit **nicht** auf (die Waldgrenze im Bericht ist ein regionaler, fachlicher Begriff, E12), liefert aber nachvollziehbaren Kontext als Gegenüberstellung mit Quelle. Das ist die engste Verbindung zu vorhandenen Funktionen.
3. **Schnee- und Eisabschnitte als Hinweis** mit Stand der Aufnahme und deutlicher Einschränkung.
4. **Kombination mit der Neigung (RI15e).** Fachlich der größte Gewinn („offenes Gelände steiler als 30°“), liegt aber hinter RI13/RI14 und damit hinter der DEM-Entscheidung.

#### Nicht Bestandteil dieser Erweiterung

Keine Implementierung, keine Anbindung einer Datenquelle, keine Architekturänderung, keine neue Ebene oder Hauptphase. Ausdrücklich nicht geplant: Nutzung (Alm, Skigebiet), Gesamtrisiko, Empfehlungen („gut begehbar“), aktuelle Schneebedeckung, Gletscherspalten, Waldstruktur und Schutzwald, Wasserstellen, Wegbeschaffenheit, Routing.

### RI15a – Land-Cover-Quellenentscheidung und Spike

Ebene 3 · Stufe 3.3. Status: Geplant. Schicht: Recherche/Entscheidung.

**Ziel:** Quelle, Klassenschema, Abruf, Lizenz und Cache für die Geländebedeckung festlegen (E15).

**Umfang:**
- Vergleich der Kandidaten aus der Quellenübersicht: WorldCover 2021 und CLC+ Backbone 2021 (Hauptkandidaten), Tree Cover Density (Ergänzung), CORINE 2018 (Vergleich); nationale Daten (BEV, swissTLM3D) nur als Prüfung, ob sie die Basisquelle ergänzen können.
- Gemessen werden: Abruf ohne Backend (CORS, HTTP-Range-Abfragen auf Cloud-optimierte Rasterdateien, Kachel- oder Kartendienst), Abruf nach Kachelkoordinate statt nach Routenverlauf (E1), Datenmenge je Tour und je Alpenregion, Gitter und Projektion, Klassenschema und Zuordnung zu den Gruppen, Lizenz und genauer Wortlaut der Namensnennung, Referenzjahr und Aktualität.
- Qualitätsprobe in den Alpen: etwa 10 bis 15 bekannte Referenzstellen (geschlossener Wald, Waldgrenze, Fels und Schutt, Gletscher oder Firn, See, Almwiese) gegen Orthofoto und Topokarte; Ergebnis als Tabelle. Beachtet werden Schatten- und Nordhänge, Schnee im Aufnahmezeitraum, schmale Waldstreifen.
- Ergebnis: Entscheidungsvorlage (E15) in Abschnitt 13, neuer Abschnitt „Land Cover“ in DATENQUELLEN, Entwurf der Klassengruppen. Der Prototyp bleibt außerhalb der Anwendung.

**Nicht im Umfang:** Einbindung in die Anwendung, Vorberechnung, Pipeline, Pakete der Ebene 4.

**Voraussetzungen:** RI0; sinnvoll gemeinsam mit RI11 (gleiche Fragen zu Abruf, Datenmenge und Lizenz, Ergebnisse gemeinsam festhalten). Nicht abhängig von RI12.

**Risiken:** Keine Quelle lässt sich ohne Backend abrufen (CORS, Dateigröße). Die Klassifikation ist in den Alpen bei Schatten, Schnee und schmalen Strukturen unzuverlässig. Lizenz der Tree Cover Density unklar. Vorberechnete Kacheln für den Alpenbogen sind zu groß (E8). Gegenmaßnahme: Messung vor Entscheidung; ohne tragfähigen Abruf bleibt das Paket mit dokumentiertem Ergebnis stehen, die Ebenen 2 und 3 bleiben ohne Land Cover nutzbar.

**Abhängigkeiten:** RI0 (inhaltlich verwandt mit RI11).

**Definition of Done:** E15 entschieden und dokumentiert, Stichprobentabelle dokumentiert, DATENQUELLEN ergänzt, Folgepakete bei Bedarf angepasst, PR gemerged.

### RI15b – Land-Cover-Zugriff (Klasse an einem Punkt)

Ebene 3 · Stufe 3.3. Status: Geplant. Schicht: Datenzugriff.

**Ziel:** Modul, das für Koordinaten die Bedeckungsklasse und die Gruppe liefert.

**Umfang:** `js/landcover.js` mit `coverAt(lat, lon)` und `coversAlong(points)`; Ergebnis je Punkt `{ class, group, source, referenceYear }`. Klassentabelle (Code → Gruppe → deutscher Name) als Daten. Zugriff über das Kachelmodul aus RI12, Zwischenspeicher je Sitzung (E8). Nächster Pixel statt Interpolation. Klare Fehler („Kachel nicht verfügbar“, „außerhalb der Abdeckung“); NoData wird „unbekannt“, nie eine Standardklasse. Statusmeldung in der Datenstatus-Leiste, Namensnennung im Fußbereich. Gitter-zu-Pixel-Zuordnung und Klassenzuordnung als getestete Logik mit synthetischen Rastern, dazu eine Vergleichsseite für Entwickler (Referenzpunkte aus RI15a).

**Nicht im Umfang:** Abschnitte, Anteile, Anzeige, Kombination mit dem DEM.

**Voraussetzungen:** RI15a, RI12 (Zugriffsmuster und Kachelmodul).

**Risiken:** CORS und Range-Abfragen, Datenmenge bei langen Routen (viele Kacheln), Dienstausfall, Pixelränder, anderes Gitter als das DEM. Gegenmaßnahme: Abtastung in 25 m Abstand (E6), Abruf nach Kachelkoordinate, Limit und eigener Fehlerzustand.

**Abhängigkeiten:** RI15a, RI12.

**Definition of Done:** Klassen an den Referenzpunkten wie erwartet, Fehlerfälle getestet, Lizenzhinweis im Fußbereich, DATENQUELLEN aktualisiert, PR gemerged.

### RI15c – Geländebedeckung entlang der Route

Ebene 3 · Stufe 3.3. Status: Geplant. Schicht: Analyse-Logik (ohne DOM).

**Ziel:** Aus den Klassen entlang der Route Abschnitte und Anteile bilden.

**Umfang:** Neues Modul (z. B. `js/route_cover_logic.js`): Abtastung (E6, 25 m); gleiche Gruppen zu Abschnitten von km bis km zusammenfassen; Einzelpixel unterdrücken (Mindestlänge eines Abschnitts als benannte Konstante, Startwert 50 m, an echten Daten zu prüfen; kürzere Stücke zählen in den Anteilen mit, bilden aber keinen eigenen Abschnitt); Anteile je Gruppe in km und Prozent der bewerteten Strecke, Anteil „unbekannt“ getrennt ausgewiesen; Übergang Wald zu offenem Gelände mit km und GPX-Höhe (fehlt die Höhe, bleibt sie `null`). Das Ergebnis ist ein eigenes Objekt neben der Route (Abschnitt 11). Testseite mit synthetischer Route und synthetischem Raster mit bekannten Anteilen; Randfälle: Route außerhalb der Abdeckung, Lücken (`gaps`), nur NoData, Route genau auf einer Klassengrenze.

**Nicht im Umfang:** Anzeige, Befunde, Bewertung, Kombination mit dem DEM.

**Voraussetzungen:** RI15b, RI2; RI4 für die Höhen.

**Risiken:** GPS-Versatz und 10-m-Raster: Ein Weg am Waldrand kann dem Nachbarpixel zugeordnet werden; ein schmaler Weg im Wald erscheint als „Offenland“. Prozentwerte wirken genauer, als sie sind. Gegenmaßnahme: Mindestlänge, geprüfte Option einer Umfeldauswertung (Mehrheit im Umfeld des Punktes), Methodenbeschreibung, Anzeige „laut Landbedeckung“.

**Abhängigkeiten:** RI15b, RI2.

**Definition of Done:** Logik gegen synthetische Raster getestet (Anteile, Abschnitte, Randfälle), Methode dokumentiert (Abtastung, Mindestlänge, Umfeld), Stichprobe mit einer echten Route gegen eine Referenzkarte dokumentiert, keine Änderung der Oberfläche, Plan und ROADMAP aktualisiert, PR gemerged.

### RI15d – Geländebedeckung in der Anzeige

Ebene 3 · Stufe 3.3. Status: Geplant. Schicht: Anzeige. Bei Bedarf nach Paketregel in zwei PRs geteilt (Block in der Routenkarte, Band im Profil).

**Ziel:** Anteile und Abschnitte der Geländebedeckung sichtbar machen.

**Umfang:**
- Block „Geländebedeckung“ in der Routenkarte, nach dem Muster der Blöcke zu Schutzgebieten, Lawinenlage und Wetter; weil Kacheln aus dem Netz geladen werden, auf Knopfdruck. Anteile je Gruppe (km und Prozent), Abschnittsliste mit km von bis, „unbekannt“ ausgewiesen.
- Optionales, schaltbares Band im Höhenprofil (gemeinsame Bandkomponente mit RI15), Hover und Tastatur zeigen die Gruppe.
- Legende, eigene Palette, die weder mit den Lawinenstufen noch mit den Neigungsklassen verwechselt wird (STYLEGUIDE), Quelle, Referenzjahr und Namensnennung.
- Dauerhafter Hinweis: „Landbedeckung aus Satellitendaten (Referenzjahr …, 10-m-Raster). Beschreibt die Oberfläche, keine Gefahr und keine Begehbarkeit.“
- Zustand und Fehler über die Datenstatus-Leiste; mobil im Sheet. Keine neue Rechenlogik.

**Nicht im Umfang:** neue Analysen, Befunde, Kombination mit dem DEM, Exportfunktionen.

**Voraussetzungen:** RI15c, RI5; abgestimmt mit RI15 (Bandkomponente, Palette).

**Risiken:** Farbkonflikt mit Lawinen- und Neigungsfarben, überladene Routenkarte, Prozentwerte wirken präzise, Netzlast durch Kachelabruf. Gegenmaßnahme: eigene Palette im STYLEGUIDE, Abruf nur auf Knopfdruck, Hinweistext, gerundete Anzeige.

**Abhängigkeiten:** RI15c, RI5, RI15.

**Definition of Done:** Anzeige in Hell, Dunkel und Mobil (390 und 320), Kontrast AA, Tastatur und Textalternative geprüft, Screenshots unter `docs/screenshots/`, STYLEGUIDE, ROADMAP und README aktualisiert, Namensnennung im Fußbereich, PR gemerged.

### RI15e – Geländebedeckung mit Gelände kombinieren (optional)

Ebene 3 · Stufe 3.3. Status: Geplant, optional. Schicht: Analyse-Logik.

**Ziel:** Bedeckung zusammen mit Steigung und Exposition beschreiben, zum Beispiel „offenes Gelände steiler als 30°: x km“ oder die Waldgrenze mit Höhe aus dem DEM.

**Umfang:** Kreuzung der Abschnitte aus RI15c mit den Ergebnissen aus RI13a und RI14a auf gemeinsamer km-Basis; Waldgrenzhöhe aus dem DEM, wenn die GPX-Datei keine Höhen hat; Gegenüberstellung mit Höhengrenzen des Lawinenberichts (`treeline`) als Information, ohne die Unsicherheit aus RI9 aufzulösen (E12). Reine Logik und Testseite; die Anzeige der Kombinationen übernimmt der Block aus RI15d in einem kleinen Folge-PR.

**Nicht im Umfang:** Einstufung, Gesamtwert, Befunde (Ebene 4), Empfehlungen.

**Voraussetzungen:** RI15c, RI13a, RI14a; RI9 für die Gegenüberstellung.

**Risiken:** Unterschiedliche Gitter und Auflösung führen zu scheinbar genauen Kreuzungen. Die „Waldgrenze“ im Bericht ist ein regionaler, fachlicher Begriff, die Landbedeckung zeigt nur die lokale Baumbedeckung. Die Kombination wird als Gefahrenurteil missverstanden. Gegenmaßnahme: Formulierung „laut Landbedeckung“, dokumentierte Toleranzen, beide Angaben nebeneinander mit Quelle.

**Abhängigkeiten:** RI15c, RI13, RI14, RI9.

**Definition of Done:** Logik inklusive Randfälle (NoData, flaches Gelände) getestet, Stichproben dokumentiert, Plan und ROADMAP aktualisiert, PR gemerged.

### Sonneneinstrahlung und Schatten: Einordnung und Analyse für RI15f–RI15k

Ebene 3 · Stufe 3.3. Status: Plan (16.11.2026), nichts umgesetzt. Es wird nichts berechnet, keine Bibliothek gewählt und keine Datenquelle angebunden. Erweitert Terrain Intelligence und kann später in Alpine Risk Intelligence einfließen.

**Befund aus der Planung.** Der Plan beschreibt das Gelände bisher nach Form (Steigung, Exposition) und Bedeckung (RI15a–RI15e). Die Frage „Wann scheint hier die Sonne, und wo liegt die Route im Schatten?“ fehlt. Sie entsteht erst aus dem Zusammenspiel von Sonnenstand, Höhenmodell und Exposition, und sie hängt an Tages- und Jahreszeit. Anwendungen wie Shademap zeigen das als Schattenkarte für eine Fläche. Für Mountain Radar ist die passende Perspektive die **Route**: Welche Abschnitte liegen wann in Sonne oder Schatten?

**Zwei Dinge, die nicht verwechselt werden dürfen:**
- **Geometrische Besonnung** (hier geplant): Die Sonne steht so, dass sie die Fläche treffen *kann*. Bewölkung und Nebel sind nicht enthalten.
- **Tatsächliche Sonne:** hängt zusätzlich vom Wetter ab (Bewölkung, Strahlung). Das kommt erst mit RI15k und der Wetterintegration aus RI10.

#### Einordnung

- **Keine neue Ebene, keine neue Hierarchie.** Die Pakete gehören zu Ebene 3, Stufe 3.3 (jetzt „Darstellung und ergänzende Geländeanalysen“), neben Geländebedeckung (RI15a–RI15e).
- **Pakete RI15f bis RI15k.** Wie bei RI15a–RI15e sind die Buchstaben eigenständige Pakete, keine Teil-PRs. Gleiche Regeln: eine Schicht je Paket, reine Logik zuerst, nur reale Daten, informieren statt entscheiden.

| Paket | Schicht | Inhalt | Nutzer sieht |
|---|---|---|---|
| RI15f | Analyse-Logik (ohne DOM) | Sonnenstand: Richtung und Höhe der Sonne, Auf- und Untergang | nichts (Grundlage) |
| RI15g | Analyse-Logik | Hangbesonnung: Sonne gegen Neigung und Exposition (Eigenschatten) | nichts (Grundlage) |
| RI15h | Machbarkeit, dann Logik | Geländeschatten durch umliegende Berge (Fernschatten), Horizontmodell | nichts; Entscheidung, zurückgestellt |
| RI15i | Analyse-Logik | Sonne und Schatten entlang der Route (Route Sun Exposure, Route Shadow Analysis); umgesetzt (05.12.2026), Ergebnis mit Pflichtfeldern `horizon: 'none'` und `clouds: 'none'`, „Besonnung ohne Bewölkung und ohne Fernschatten“ | nichts (getestete Logik) |
| RI15j | Anzeige | Block „Sonne und Schatten“, Zeitwahl, Band im Profil; umgesetzt (05.12.2026) | sonnige und schattige Abschnitte |
| RI15k | Konzept (zurückgestellt) | Wald-Beschattung und Hitzebelastung | nichts; Konzept |

#### Warum diese Position

1. **Nach RI14:** Die Hangbesonnung (RI15g) baut auf Neigung (RI13a) und Exposition (RI14a) auf. Dort steckt schon die halbe Antwort.
2. **RI15f früh möglich:** Der Sonnenstand braucht nur Koordinaten und Zeit, kein DEM. Er ist reine Logik und kann als erstes Paket der Linie unabhängig vom DEM entstehen.
3. **Nach RI15 und RI15a–RI15e nummeriert:** Nummern und Verweise bleiben stabil. Land Cover wird nur von RI15k benötigt.
4. **Vor Ebene 4:** Ebene 4 führt zusammen, was vorher einzeln nachvollziehbar vorliegt. Sonne und Schatten sind eine Geländebeschreibung (Ebene 3), keine Bewertung.
5. **Schwierigstes zuletzt:** Der Fernschatten (RI15h) braucht das DEM weit über die Route hinaus und ist der größte Rechen- und Genauigkeitsschritt. Er wird erst angegangen, wenn die einfachere Hangbesonnung im Einsatz ist.

```
Terrain Intelligence
├─ Höhenmodell:       Höhe, Steigung, Exposition              (RI11–RI15)
├─ Geländebedeckung:  Wald, Offenland, Fels, Schnee/Eis       (RI15a–RI15e)
└─ Sonne und Schatten: Sonnenstand × Hang × Horizont          (RI15f–RI15k)
                        └→ später: Befunde in Alpine Risk Intelligence
```

#### Welche Fähigkeiten entstehen

| Frage | Form der Antwort | Braucht | Paket | Grenze |
|---|---|---|---|---|
| Wann gehen Sonne auf und unter, wie lang ist der Tag am Startpunkt? | Uhrzeiten, Tageslänge | Koordinaten, Datum | RI15f | ohne Gelände: Aufgang im Tal liegt später |
| Wann erreicht die Sonne einen Hang? | Uhrzeit der ersten und letzten Besonnung des Abschnitts | Sonnenstand, Neigung, Exposition | RI15g (erste Näherung), RI15h (mit Fernschatten) | RI15g kennt nur den Eigenschatten und nennt den Zeitpunkt zu früh, wo Berge gegenüber das Tal beschatten |
| Wann wird ein Osthang erstmals besonnt? | Uhrzeit je Abschnitt | wie oben | RI15g, RI15h | wie oben |
| Welche Teile der Route liegen am Vormittag im Schatten? | Abschnitte (km von bis) für ein Zeitfenster | Route, RI15g (RI15h) | RI15i | Zeitbezug ist eine feste Uhrzeit oder ein Zeitfenster, keine Gehzeitprognose |
| Welche Abschnitte sind ganztägig sonnig oder schattig? | Besonnungsdauer je Abschnitt, Anteil an der Tageslänge | wie oben | RI15i | „ganztägig“ braucht eine Schwelle (z. B. Anteil der Tageslänge), in RI15i festzulegen |
| Wie verteilen sich Süd-, Nord-, Ost- und Westhänge auf der Route? | Anteile und Abschnitte je Himmelsrichtung, nach Sonnenverhalten beschrieben | Exposition (RI14a) | schon mit RI14, Erweiterung in RI15i | Exposition allein sagt noch nichts über die Uhrzeit |
| Wie unterscheidet sich der Verlauf je Datum? | gleiche Route für Sommer, Frühjahr, Winter | Datum als Eingabe | RI15i, RI15j | im Winter dominiert der Fernschatten stärker (siehe unten) |
| Welche Route verläuft überwiegend im Waldschatten? | Waldabschnitte, in denen Baumkronen wahrscheinlich beschatten | Land Cover (RI15c), Sonnenstand | RI15k | Baumhöhe und Kronenschluss sind nicht modelliert; „Wald“ ist ein Hinweis, kein Schattenmodell |
| Welche Abschnitte besitzen hohe Hitzebelastung? | Sonnenstunden, Temperatur laut Prognose, Höhenlage nebeneinander | RI15i, Wetter (RI10) | RI15k | keine Bewertung der Gesundheit, kein Hitzeindex ohne eigenes Konzept |

**Hangrichtungen (Richtwerte für 47° N, Mittag, ohne Fernschatten):** Ein nach Süden geneigter Hang wird mittags immer direkt getroffen. Ein nach Norden geneigter Hang erhält mittags nur dann direkte Sonne, wenn er flacher ist als die Sonnenhöhe: im Juni (Sonnenhöhe rund 66°) fast alle Nordhänge, zur Tag-und-Nacht-Gleiche (rund 43°) Nordhänge flacher als etwa 43°, im Dezember (rund 20°) nur Nordhänge flacher als etwa 20°. Ost- und Westhänge werden vormittags bzw. nachmittags getroffen. Das sind astronomische Richtwerte zur Orientierung, keine Ergebnisse der geplanten Analyse.

**Tages- und Jahreszeit.** Die Sonnenbahn ändert sich stark mit dem Datum. Richtwerte für 47° N ohne Gelände: Tageslänge rund 8 bis 9 Stunden im Dezember und gut 15,5 Stunden im Juni; Sonnenhöhe mittags rund 20° im Dezember, rund 43° zur Tag-und-Nacht-Gleiche, rund 66° im Juni; Aufgang im Juni im Nordosten (Azimut rund 54°), im Dezember im Südosten (rund 126°). Folgen für die Analyse: Im Sommer steht die Sonne hoch, der Eigenschatten bestimmt den Tagesgang, und lange Besonnung ist die Regel. Im Winter steht sie tief; Täler und Nordhänge liegen oft stundenlang oder ganztägig im Fernschatten, und der Unterschied zwischen RI15g (nur Eigenschatten) und RI15h (mit Fernschatten) ist am größten. Zeitumstellung und Zeitzone sind Teil der Planung (siehe Daten).

#### Welche Daten für eine spätere Sonnenanalyse erforderlich wären

| Datum | Wofür | Quelle | Stand |
|---|---|---|---|
| Route mit Streckenposition | Abschnitte und km-Angaben | RI2 | vorhanden |
| Datum, Uhrzeit oder Zeitfenster, Zeitzone | Sonnenstand; Sommerzeit und Reisezone müssen stimmen | Eingabe des Nutzers; Zeitzone aus Ort der Route | neu (E17) |
| Zeiten aus der GPX-Datei | optional: aufgezeichnete Tour rückblickend zuordnen | RI1/RI4 (`time`, sofern vorhanden) | vorhanden, optional |
| Sonnenstand (Azimut, Höhe, Auf- und Untergang) | Grundlage jeder Besonnung | Berechnung nach astronomischem Verfahren im eigenen Code (E16) | neu |
| Geländehöhe | Neigung, Exposition, Horizont | DEM (RI11, RI12) | geplant |
| Neigung und Exposition je Abschnitt | Hangbesonnung | RI13a, RI14a | geplant |
| DEM im Umfeld der Route (Suchradius) | Fernschatten: Beispiel bei 5° Sonnenhöhe beschattet ein 1 000 m höherer Berg Gelände bis etwa 11 km dahinter | RI12 mit größerem Kachelbedarf | geplant, Datenmenge offen (RI15h) |
| Bedeckung (Wald) | grober Hinweis auf Beschattung durch Bäume | RI15c | geplant |
| Bewölkung, Strahlung, Sonnenscheindauer | tatsächliche Sonne statt geometrischer Besonnung | Wetterquelle aus RI10; ob sie die Werte liefert, ist in RI15k zu prüfen | nicht geprüft |
| Gebäude, einzelne Bäume, Felswände unterhalb der DEM-Auflösung | genauere Schatten | nicht vorgesehen | Grenze |

Die Anforderungen an Genauigkeit (Sonnenstand, Horizontwinkel, Auflösung) werden in RI15f und RI15h festgelegt und im Plan ergänzt.

#### Abhängigkeiten zu DEM und Exposition

| Paket | Höhe (RI12) | Neigung (RI13a) | Exposition (RI14a) | DEM im Umfeld | Sonnenstand (RI15f) | Wetter (RI10) | Land Cover (RI15c) |
|---|---|---|---|---|---|---|---|
| RI15f | – | – | – | – | selbst | – | – |
| RI15g | ja | ja | ja | nein | ja | – | – |
| RI15h | ja | ja | – | **ja** | ja | – | – |
| RI15i | ja | ja | ja | optional (RI15h) | ja | – | – |
| RI15j | – | – | – | – | über RI15i | – | – |
| RI15k | – | – | – | – | über RI15i | ja | ja |

- **RI15f hängt an nichts** außer den Koordinaten und kann unabhängig vom DEM entstehen.
- **RI15g ist die kleinste DEM-Erweiterung:** Sie nutzt nur, was RI13a und RI14a liefern, und braucht keine weiteren Kacheln.
- **RI15h ist die größte Abhängigkeit:** DEM weit über den Routenkorridor hinaus. Abruf bleibt kachelweise (E1), die Datenmenge ist die zentrale Frage (E8, RI11).
- **Auflösung des DEM begrenzt die Aussage:** Bei 10 bis 30 m werden Grate, Rinnen und Felswände geglättet; Schatten schmaler Täler und steiler Wände sind unscharf (gleiche Grenze wie bei RI20).
- **Exposition:** RI14a liefert acht Sektoren. Für die Besonnung ist der genaue Azimut in Grad nötig. RI14a soll ihn deshalb zusätzlich zum Sektor ausgeben (Ergänzung dort vermerkt); die Sektoren dienen nur der Anzeige.

#### Was kurzfristig realistisch ist und was erst langfristig relevant wird

**Kurzfristig realistisch** (nach RI14a, jeweils kleine PRs ohne neue Datenquelle über das DEM hinaus):
- **RI15f Sonnenstand:** reine Logik, jederzeit machbar. Liefert Sonnenauf- und -untergang und Tageslänge am Startpunkt. Das überschneidet sich mit der geplanten Toolbox-Funktion „Sonnenstand & Dämmerung“ (ROADMAP, MOB-T6, derzeit Phase 5) und kann dort wiederverwendet werden. Die ROADMAP-Priorität ändert dieser Plan nicht.
- **RI15g Hangbesonnung:** erste ehrliche Antwort auf „Wann erreicht die Sonne einen Hang?“, mit dem Vorbehalt Eigenschatten.
- **RI15i Sonne und Schatten entlang der Route** auf Basis von RI15g.
- **RI15j Anzeige** dazu.

**Mittelfristig:** RI15h Fernschatten, erst wenn RI15g im Einsatz ist und Rückmeldungen vorliegen, ob der Eigenschatten genügt.

**Langfristig und für Alpine Risk Intelligence relevant** (jeweils eigenes Paket und eigene Entscheidung; nur beschreibend):

| Funktion | Nutzen | Zusätzlich nötig | Vorbehalt |
|---|---|---|---|
| Sonne und Schatten als Befundtyp (neues Modul oder Teil von `terrain` in RI16) | einheitliche Liste „Worauf achten?“, z. B. „Abschnitt km 4 bis 6 laut Berechnung bis 11:30 im Schatten“ | RI16, RI17, Schemaerweiterung | Quelle, Datum und „ohne Bewölkung“ in jedem Befund |
| Sonne neben dem Lawinenbericht (Erwärmung, Nassschnee, Gleitschnee) | Zeiten der Besonnung je Abschnitt neben den im Bericht genannten Problemen und Expositionen | RI9, RI14b, RI15i, möglichst RI15h | Gegenüberstellung als Information, kein Schluss auf Gefahr (E12) |
| Firn und Frost (Frühjahrstouren, Schattenhänge am Morgen) | Besonnungszeit als Kontext zur Wahl der Tageszeit | Wetter (RI10), Konzept | Schneebeschaffenheit wird nicht modelliert |
| Hitzebelastung im Sommer | Sonnenstunden, Temperatur laut Prognose und Höhenlage nebeneinander; Hinweis auf Abschnitte ohne Schatten | RI15k, RI10, ggf. Wasserstellen (OSM, Abschnitt 9) | keine Gesundheitsbewertung, kein Hitzeindex ohne eigenes Konzept |
| Tageslicht entlang der Tour | Sonnenuntergang und Dämmerung im Verhältnis zur Tour | RI15f, Zeitbezug (E17) | keine Gehzeitprognose (Abschnitt 12) |
| Wald-Beschattung | Waldabschnitte als Hinweis auf Schatten im Sommer | RI15k, Baumhöhendaten (nicht geprüft) | Land Cover kennt keine Kronenhöhe |
| Schattenkarte als Flächenlayer (wie Shademap) | Gelände unabhängig von einer Route betrachten | Rechenkonzept im Browser, Datenmenge | eigene Kartenebene, Ebene 1; erst nach der Routenanalyse zu bewerten (Abschnitt 9) |

#### Nutzen für Sommeraktivitäten

- **Wandern und Bergtouren:** Abschnitte in praller Sonne und im Schatten für die Wahl der Tageszeit sichtbar machen; Frühstart und Rückweg planen, wenn der Aufstieg mittags in der Sonne läge.
- **Mehrtagestouren und Alpenüberquerungen:** Hitzeabschnitte und Sonnenuntergang je Etappe im Blick.
- **Radfahren und Trailrunning:** lange besonnte Rampen und schattige Passagen für Trinkplanung und Tageszeit (Hinweis, keine Empfehlung).
- **Gletscher und Firn:** nur indirekt; Gletscher- und Spaltenfragen gehören zu eigenen Quellen (siehe RI15a–RI15e).

Die Aussagen beschreiben Sonne und Schatten, keine Eignung und keine Belastungsgrenze.

#### Nicht Bestandteil dieser Erweiterung

Keine Implementierung, keine Sonnenberechnung, keine Wahl einer Bibliothek, keine Datenquelle, keine Architekturänderung, keine neue Ebene oder Hauptphase. Ausdrücklich nicht geplant: Gehzeit- und Konditionsprognosen, Gesundheits- oder Hitzebewertung, Empfehlungen („geeignet bei Hitze“), Gesamtrisiko, Prognose von Schneeverhältnissen, Gebäude- und Einzelbaumschatten.

### RI15f – Sonnenstand

Ebene 3 · Stufe 3.3. Status: Umgesetzt (05.12.2026). Schicht: Analyse-Logik (ohne DOM). Umgesetzt als Modul `js/sun_logic.js` (statt `js/sun.js`) mit der Testseite `scripts/test_sun_logic.html` (statt `scripts/test_sun.html`); Funktionen `sunPosition`, `sunTimes`, `sunDeclination`, `refraction`, `validCoord`. Verfahren, Genauigkeit und Refraktion siehe Entscheidung E16; keine Anzeige.

**Ziel:** Für einen Ort und einen Zeitpunkt Richtung und Höhe der Sonne sowie Auf- und Untergang liefern.

**Umfang:**
- Neues Modul ohne Karten- und DOM-Bezug (`js/sun_logic.js`, geplant als `js/sun.js`): Sonnenazimut und Sonnenhöhe für Breite, Länge und Zeitpunkt; Sonnenauf- und -untergang, Tageslänge, Dämmerung; Eingaben und Ausgaben in Grad und UTC, Umrechnung in Ortszeit getrennt (Zeitzone und Sommerzeit).
- Entscheidung E16: Die Berechnung erfolgt als eigener Code (E14), ohne Bibliothek; SunCalc wird nicht eingebunden. Festzulegen sind in diesem Paket: geforderte Genauigkeit, das gewählte Verfahren und ob Refraktion berücksichtigt wird.
- Testseite `scripts/test_sun_logic.html` (geplant als `scripts/test_sun.html`) mit Referenzwerten aus unabhängigen Quellen (Sonnenauf- und -untergang an bekannten Orten und Daten, Sommer- und Wintersonnenwende, Tag-und-Nacht-Gleiche, Zeitumstellung, hohe und niedrige Breiten).

**Nicht im Umfang:** Gelände, Schatten, Route, Anzeige, Wetter.

**Voraussetzungen:** RI0; keine DEM-Abhängigkeit.

**Risiken:** Zeitzonen- und Sommerzeitfehler, Verwechslung von Orts- und Weltzeit, Genauigkeit am Horizont. Gegenmaßnahme: Berechnung in UTC, Referenzfälle für Zeitumstellung, dokumentierte Toleranz.

**Abhängigkeiten:** keine; Wiederverwendung für die Toolbox-Funktion „Sonnenstand & Dämmerung“ möglich.

**Definition of Done:** Referenzwerte innerhalb der dokumentierten Toleranz, Zeitzonenfälle getestet, Verfahren und Genauigkeit (E16) dokumentiert, DATENQUELLEN-Eintrag abgeglichen, keine Änderung der Oberfläche, PR gemerged.

### RI15g – Hangbesonnung (Eigenschatten)

Ebene 3 · Stufe 3.3. Status: Umgesetzt (05.12.2026). Schicht: Analyse-Logik (ohne DOM). Umgesetzt als Modul `js/slope_sun_logic.js` (Funktionen `slopeSunAt`, `slopeSunDay`) mit der Testseite `scripts/test_slope_sun_logic.html`; der Einfallswinkel `incidenceAngle` liegt in `js/sun_logic.js`. Keine Anzeige.

**Ziel:** Für einen Hang (Neigung und Exposition) angeben, in welchen Zeiträumen ihn die Sonne treffen kann, soweit nur seine eigene Lage das bestimmt.

**Umfang:**
- Reine Logik: Winkel zwischen Sonnenrichtung (RI15f) und Hangfläche aus Neigung und Azimut der Hangrichtung (RI13a, RI14a); ergibt für einen Tag die Zeiträume mit Besonnung, Zeitpunkt der ersten und letzten Besonnung und die Dauer.
- Ausdrücklich „ohne Fernschatten“: Beschattung durch umliegende Berge ist nicht enthalten. Ergebnisobjekt nennt das als Feld (`horizon: 'none'`), damit Anzeige und Befunde es nicht vergessen.
- Flaches Gelände: keine Exposition, Besonnung nur durch die Sonnenhöhe (kein „Süden“ erfinden).
- Testseite mit synthetischen Hängen und Sonnenständen: Süd-, Nord-, Ost- und Westhang, flach, sehr steil, Sommer, Winter.

**Methode:** Fläche mit Neigung s und Hangrichtung a (bergab, 0 = Nord). cos(Einfall) = sin(h) cos(s) + cos(h) sin(s) cos(Az - a) mit Sonnenhöhe h und Sonnenazimut Az (geometrisch). Besonnt, wenn h über -0,833 Grad liegt (wie Auf- und Untergang in `sunTimes`) und cos(Einfall) größer als 0 ist. Flach (Kennzeichen `flat` oder Neigung 0): nur die Höhe zählt, keine Richtung, die erste Besonnung ist der Sonnenaufgang. Geneigt ohne Hangrichtung: unbekannt (`null`), nicht flach. Über den Sonnentag (Mitternacht zu Mitternacht mittlere Ortszeit, wie `sunTimes`) wird alle 5 Minuten abgetastet und jeder Übergang per Halbierung auf 1 Sekunde genau bestimmt; Besonnungen unter 5 Minuten zwischen zwei Abtastpunkten können verloren gehen (nur bei streifendem Einfall). Polartag: eine Besonnung über den ganzen Sonnentag. Ergebnisfeld `horizon: 'none'` ist Pflicht, ebenso der Methodentext mit dem Vorbehalt Fernschatten. Der Horizontwert hat bei schwach geneigten Hängen unter etwa 1 Grad eine kleine Unstetigkeit gegenüber „flach“ (erste Besonnung bis wenige Minuten nach dem Aufgang), weil die Strahlenbrechung nur in den Horizontwert eingeht; Hänge unter 5 Grad gelten über `terrainAspect` ohnehin als flach.

**Nicht im Umfang:** Fernschatten, Route, Anzeige, Wetter, Bewertung.

**Voraussetzungen:** RI15f, RI13a, RI14a.

**Risiken:** Der Eigenschatten überschätzt die Besonnung in tiefen Tälern, vor allem im Winter und an Nordhängen; Nutzer lesen „sonnig“ als Zusage. Neigung und Exposition aus einem 10- bis 30-m-Modell sind geglättet. Gegenmaßnahme: Pflichtfeld „ohne Fernschatten“, Hinweistext, Beschreibung der Methode.

**Abhängigkeiten:** RI15f, RI13a, RI14a.

**Definition of Done:** Logik gegen analytische Referenzfälle getestet, Randfälle (flach, Grenzwinkel) getestet, Methode und Grenzen dokumentiert, keine Änderung der Oberfläche, PR gemerged. Erfüllt: Referenzfälle analytisch getestet, Randfälle flach, Grenzwinkel, Polar getestet.

### RI15h – Geländeschatten durch umliegende Berge (zurückgestellt)

Ebene 3 · Stufe 3.3. Status: Zurückgestellt, bis RI15g im Einsatz ist. Schicht: Machbarkeit, bei „machbar“ Analyse-Logik.

**Ziel:** Klären, ob und wie die Beschattung durch umliegende Berge (Fernschatten) im Browser belastbar berechnet werden kann, und bei positivem Ergebnis die Logik dafür bereitstellen.

**Umfang:**
- Machbarkeitsprüfung: Verfahren (Horizontwinkel je Punkt in mehreren Richtungen aus dem DEM, oder rasterweise Schattenberechnung), nötiger Suchradius (Größenordnung: bei 5° Sonnenhöhe beschattet ein 1 000 m höherer Berg Gelände bis etwa 11 km dahinter), Kachelbedarf und Datenmenge, Rechenzeit im Browser (ohne Backend, E10), Genauigkeit gegen Referenzstellen (bekannte Schattengrenzen, Beobachtungen, vergleichbare Anwendungen als Gegenprobe).
- Ergebnis: Entscheidung „machbar“ oder „nicht machbar“ mit Stichproben, Anforderungen an das DEM (Auflösung aus RI11), Datenmengenabschätzung. Bei „machbar“ folgt ein eigenes Logikpaket (nicht Teil dieses Pakets).

**Nicht im Umfang:** Produktcode vor dem Nachweis, Anzeige, Schattenkarte als Flächenlayer, Gebäude und Bäume.

**Voraussetzungen:** RI12, RI15f, RI15g im Einsatz; DEM-Auflösung aus RI11 bekannt.

**Risiken:** Datenmenge und Rechenzeit tragen im Browser nicht; Ergebnisse wirken genauer, als ein 10- bis 30-m-Modell hergibt (Grate und Wände); Winter und tiefe Sonnenstände sind am empfindlichsten. Gegenmaßnahme: Wenn der Nachweis nicht gelingt, bleibt das Paket zurückgestellt, RI15g bleibt mit seinem Vorbehalt bestehen.

**Abhängigkeiten:** RI12, RI15f, RI15g.

**Definition of Done:** Entscheidung mit Stichproben dokumentiert; bei „machbar“ Folgepakete geschnitten; DATENQUELLEN und Plan angepasst, PR gemerged.

### RI15i – Sonne und Schatten entlang der Route

Ebene 3 · Stufe 3.3. Status: Umgesetzt (05.12.2026). Schicht: Analyse-Logik (ohne DOM). Umgesetzt als Modul `js/route_sun_logic.js` (Funktionen `routeSun`, `sunFromAspect`) mit der Testseite `scripts/test_route_sun_logic.html` (36 Tests). Keine Anzeige. Offen bleibt die Stichprobe mit einer echten Route gegen eine Beobachtung (Definition of Done).

**Ziel:** Für eine Route und ein Datum angeben, welche Abschnitte wann in Sonne oder Schatten liegen (Route Sun Exposure, Route Shadow Analysis).

**Methode (umgesetzt):** Je Probe (aus `routeAspect`) liefern `slopeSunDay` und `slopeSunAt` der Hangbesonnung RI15g die Besonnungszeiträume des Sonnentags und den Zustand zum gewählten Zeitpunkt. Je Abschnitt (500 m wie bei `routeAspect`, das ist zugleich die Mindestlänge eines Streckenstücks) gilt:
- Besonnungszeiträume sind die Zeiten, in denen mindestens die Hälfte der bekannten Proben besonnt ist; daraus folgen Dauer, erste und letzte Besonnung und der Anteil an der Tageslänge.
- Zustand zum Zeitpunkt: sonnig ab 80 Prozent besonnter Proben, schattig bis 20 Prozent, dazwischen gemischt; Nacht, wenn mindestens die Hälfte der Proben bei Sonne unter dem Horizont liegt; unbekannt, wenn weniger als die Hälfte der Proben bekannt ist.
- Tagesklasse: ganztägig sonnig ab 90 Prozent der Tageslänge, überwiegend schattig unter 50 Prozent, dazwischen überwiegend sonnig, 0 ist „nie besonnt“. Begründung: 90 Prozent lassen am Rand der Besonnung (streifender Einfall, Aufgang und Untergang über dem Hang) Spielraum, die Hälfte ist die natürliche Grenze zwischen mehr Sonne und mehr Schatten. Das sind Startwerte ohne Messgrundlage; sie sind beschreibend und keine Bewertung.

Zeitbezug (E17): Datum plus Uhrzeit oder Zeitfenster in der Ortszeit der gewählten Zeitzone, ein Zeitpunkt für die ganze Route, kein Gehzeitmodell. Ohne Angabe gilt Europe/Vienna und wird im Ergebnis als Voreinstellung gekennzeichnet. Die Anzeige in RI15j muss die Zeitzone neben der Zeitwahl nennen, weil sie sich ohne Zeitzonendatenbank nicht aus Koordinaten ableiten lässt. Ortszeit in der Lücke der Zeitumstellung gilt mit dem Abstand vor der Umstellung (`localStatus` 'gap'), doppelte Ortszeit als die frühere ('ambiguous'). Zeiten aus der GPX-Datei werden nicht verwendet.

Das Ergebnis trägt die Pflichtfelder `horizon: 'none'` (ohne Fernschatten) und `clouds: 'none'` (ohne Bewölkung) sowie die Bezeichnung „Besonnung ohne Bewölkung und ohne Fernschatten“.

**Umfang:**
- Reine Logik, die RI15g (und später RI15h) entlang der Route anwendet: Abschnitte mit gleichem Besonnungsverhalten (km von bis), Besonnungsdauer je Abschnitt, Zeitpunkt der ersten und letzten Besonnung, Anteil an der Tageslänge; „ganztägig sonnig“ und „überwiegend schattig“ über benannte Schwellen (Startwerte in diesem Paket festzulegen und zu begründen).
- Eingaben: Route, Datum, Uhrzeit oder Zeitfenster. Zeitbezug laut E17: fester Zeitpunkt oder Fenster; kein Gehzeitmodell. Enthält die GPX-Datei Zeiten, kann eine aufgezeichnete Tour rückblickend zugeordnet werden (optional).
- Abtastung und Zusammenfassen wie bei den anderen Routenanalysen (E6, Mindestlänge); Anteile „ohne Daten“ getrennt ausgewiesen.
- Ergebnisobjekt neben der Route, mit Pflichtfeldern „ohne Bewölkung“ und, solange RI15h fehlt, „ohne Fernschatten“.
- Testseite mit synthetischer Route und synthetischem Gelände mit bekannten Ergebnissen; Randfälle: Route ohne DEM-Abdeckung, Lücken, Zeitumstellungstag, kurzer Wintertag.

**Nicht im Umfang:** Anzeige, Wetter, Hitzebewertung, Befunde, Empfehlungen.

**Voraussetzungen:** RI15g, RI15f, RI2; RI15h optional.

**Risiken:** „Sonnig“ wird als Wetteraussage gelesen. Ohne Fernschatten stimmen Zeiten im Tal nicht. Die Schwellen für „ganztägig“ sind willkürlich. Gegenmaßnahme: Feldbezeichnung „Besonnung ohne Bewölkung und ohne Fernschatten“, dokumentierte Schwellen, Methodenbeschreibung.

**Abhängigkeiten:** RI15f, RI15g, RI2 (RI15h optional).

**Definition of Done:** Logik gegen synthetische Fälle getestet, Zeitzonen- und Sommerzeitfälle getestet, Schwellen dokumentiert, Stichprobe mit einer echten Route gegen eine Beobachtung oder Referenz dokumentiert, keine Änderung der Oberfläche, Plan und ROADMAP aktualisiert, PR gemerged.

### RI15j – Sonne und Schatten in der Anzeige

Ebene 3 · Stufe 3.3. Status: Umgesetzt (05.12.2026). Schicht: Anzeige. Umgesetzt in `js/route_sun_view.js`, `js/route_sun_view_logic.js`, `js/elevation_profile.js` (`setSun`) und mit der Testseite `scripts/test_route_sun_view.html` (32 Tests). Bei Bedarf nach Paketregel in zwei PRs geteilt (Block in der Routenkarte, Band im Profil).

**Umsetzung:** Der Block „Sonne und Schatten“ steht in der Routenansicht nach der Steigung. Zeitwahl: Datum plus Uhrzeit oder Zeitfenster; die Zeitzone steht neben der Zeitwahl (nur die Voreinstellung Europe/Vienna, keine Auswahl in der Oberfläche). Die Abschnittsliste fasst gleiche Zustände und gleiche Tagesklasse zusammen, Dauern sind auf 5 Minuten gerundet. Datum und Uhrzeit ändern das Ergebnis ohne neuen Abruf (die Berechnung läuft auf Knopfdruck, danach wird nur neu ausgewertet). Das Band ist schaltbar und liegt als zweites Band unter dem der Neigung. Die Markierung auf der Karte setzt der Knopf „Auf der Karte zeigen“ (Abschnitt hervorgehoben und eingepasst). Die Datenstatus-Leiste führt die eigene Quelle „Sonne und Schatten“. Eigene Palette `--mr-sunshade-*` (STYLEGUIDE, Tabelle „Farben“). Offen: Screenshots, Mobil 320, Echtgerät.

**Ziel:** Sonnige und schattige Abschnitte für ein wählbares Datum und eine wählbare Zeit sichtbar machen.

**Umfang:**
- Block „Sonne und Schatten“ in der Routenkarte: Datumswahl, Uhrzeit oder Zeitfenster, Abschnittsliste (km von bis, Besonnungsdauer, erste und letzte Besonnung); Zustand und Fehler über die Datenstatus-Leiste. Rechenarbeit im Browser, ohne Netz außer den DEM-Kacheln.
- Optionales, schaltbares Band im Höhenprofil (gemeinsame Bandkomponente mit RI15 und RI15d), Hover und Tastatur zeigen den Abschnitt; Markierung auf der Karte.
- Eigene Palette, die weder mit Lawinenstufen noch mit Neigungs- oder Bedeckungsfarben verwechselt wird (STYLEGUIDE).
- Dauerhafter Hinweis: „Berechnete Besonnung aus Sonnenstand und Gelände, ohne Bewölkung und ohne Beschattung durch umliegende Berge. Beschreibt Sonne und Schatten, keine Wetterprognose und keine Eignung.“
- Mobil im Sheet. Keine neue Rechenlogik.

**Nicht im Umfang:** neue Analysen, Wetter, Hitzebewertung, Befunde. Die Schattenkarte als Kartenlayer ist ein eigenes Paket nach RI15j (ROADMAP, Phase 1).

**Voraussetzungen:** RI15i, RI5; abgestimmt mit RI15 und RI15d (Bandkomponente, Palette).

**Risiken:** Missverständnis „sonnig = Sonnenschein“; Farbkonflikte; überladene Routenkarte; Zeitwahl ohne Zeitzone. Gegenmaßnahme: eigene Palette, Hinweistext, Zeitzone neben der Zeitwahl sichtbar.

**Abhängigkeiten:** RI15i, RI5, RI15.

**Definition of Done:** Anzeige in Hell, Dunkel und Mobil (390 und 320), Kontrast AA, Tastatur und Textalternative geprüft, Screenshots unter `docs/screenshots/`, STYLEGUIDE, ROADMAP und README aktualisiert, PR gemerged.

### CT-3b – Kartenlayer Sonne und Schatten (Methode und Rechenzeit)

Status: Runde 1 umgesetzt (05.12.2026). Entscheidung 05.12.2026: Berechnung im Browser, Gitterweite 20 m, Geltungsbereich Schweiz (dieselbe Höhenquelle wie CT-3a). Umsetzung in `js/sun_layer_logic.js`, `js/sun_layer.js`, `js/sun_legend.js`, Tests `scripts/test_sun_layer.html` (42).

**Methode:** Der sichtbare Ausschnitt wird in die Anzeigekacheln der Karte zerlegt (ab Zoomstufe 15). Jede Kachel bekommt ein Raster mit höchstens 20 m Zellweite (Zoom 15: 42 oder 43 Zellen je Richtung, Zoom 16: 21). Je Zelle Neigung und Hangrichtung aus 3 x 3 Höhen im Abstand 10 m (Fenster 20 m, Horn, swissALTI3D 2 m, wie die in HN-1 bestandene Variante), Stützstellen in LV95, Richtung um die Meridiankonvergenz (bis etwa 2 Grad) auf Nord der Karte gedreht; unter 5 Grad Neigung flach (ohne Richtung, sonnig, sobald die Sonne über dem Horizont steht). Der Sonnenstand (RI15f) wird einmal je Kachel in ihrer Mitte bestimmt (Kachel unter 1 km breit, Unterschied weit unter der Genauigkeit); die Regel „Sonne über dem Horizont und nicht hinter der Hangfläche“ ist die der Hangbesonnung (RI15g, `slopeSunFor`). Zustand je Zelle: sonnig, Schatten (Eigenschatten), Nacht (Sonne unter dem Horizont), ohne Höhenwert (durchsichtig, nie sonnig, nie flach). Gegen `slopeSunAt` je Zelle weicht das Verfahren auf einer Schüssel mit allen Hangrichtungen um höchstens 1 % ab (Test). Ohne Fernschatten, ohne Bewölkung, ohne Wald und Gebäude. Zeit: Datum und Uhrzeit in Ortszeit Europe/Vienna wie in RI15j, Zeitzone mit Abstand zu UTC und Sommerzeit neben der Zeitwahl; die Uhrzeit gilt für die ganze Karte. Das Gelände je Kachel hängt nicht von der Zeit ab: Datum und Uhrzeit ändern nur den Sonnenstand und zeichnen neu, ohne Abruf. Hinweistext wörtlich wie in RI15j (gleiche Konstante `HINT`). Farben: eigene Palette `--mr-sunshade-*` (sonnig leicht getönt, Schatten und Nacht deckend), nicht die Lawinen- oder Neigungsfarben.

**Rechenzeit** (Messung 05.12.2026, Headless Chrome 158 auf einem Windows-Rechner mit 8 Kernen, echte Kacheln von data.geo.admin.ch, Layer kalt eingeschaltet, Budget 2 s): Gemessen wird die Rechenzeit auf dem Hauptthread ohne Wartezeit auf das Netz: Raster zusammensetzen samt Entpacken der gebrauchten Blöcke, Gelände je Zelle und Zeichnen mit Sonnenstand (Seite `scripts/spike_sonne_schatten_laufzeit.html`, Aufruf `python scripts/messung_sonne_schatten.py 1 4`). Tabelle (Rechenzeit 4-fache CPU-Drosselung / ohne Drosselung; Entpacken allein bei 4x; Anzeigekacheln / Höhenkacheln (MB) / entpackte Blöcke):

| Ausschnitt | Rechenzeit 4x / ohne | Entpacken bei 4x | Anzeigekacheln / Höhenkacheln (MB) / Blöcke |
|---|---|---|---|
| Desktop 1440x900, Davos, Zoom 15 | 1,76 s / 0,42 s | 1,41 s | 28 / 28 (30,6 MB) / 363 |
| Desktop 1440x900, Zermatt, Zoom 15 | 2,13 s / 0,41 s | 1,66 s | 28 / 35 (38,3 MB) / 375 |
| Laptop 1280x720, Grindelwald, Zoom 15 | 1,75 s / 0,37 s | 1,35 s | 24 / 26 (28,5 MB) / 306 |
| Handy 390x800, Davos, Zoom 15 | 0,87 s / 0,19 s | 0,64 s | 12 / 16 (17,3 MB) / 154 |
| Desktop 1440x900, Davos, Zoom 16 | 0,76 s / 0,13 s | 0,54 s | 28 / 8 (8,5 MB) / 104 |

Die Schattenrechnung selbst (Gelände plus Zeichnen) braucht bei 4x nur 0,17 bis 0,38 s; das Entpacken der Höhenkacheln (LZW) überwiegt. Zweiter Durchlauf mit gemerkten Kacheln (Layer aus und an): 0,10 bis 0,33 s bei 4x. Datum oder Uhrzeit ändern: 0,03 bis 0,10 s bei 4x (0,01 bis 0,03 s ohne Drosselung). Gesamtzeit mit Netz (Wanduhr, nur zur Einordnung, hängt vom Netz ab): 2,0 bis 8,8 s, der Abruf von 8 bis 38 MB bestimmt sie. Vor den Änderungen an CT-3b (alter Entpacker, ganze Kacheln) lag die Rechenzeit bei 4x zwischen 1,04 und 4,15 s (Desktop Davos 3,20 s, Zermatt 4,15 s, Laptop 2,94 s, Handy 2,10 s). Maßnahmen: LZW-Entpacker auf Kopieren statt Rückverfolgen der Kette umgestellt und Bitlesen vereinfacht (etwa 30 % schneller, byteweise gleiche Ausgabe wie vorher, getestet gegen den alten Entpacker auf Höhendaten, Wiederholungen, abgeschnittenem Strom und Müll), und Entpacken nur der Blöcke (256 m x 256 m), die ein Ausschnitt berührt (etwa 19 bis 45 % weniger Blöcke); beides ändert die Neigung nicht (Bilder von Hangneigung und Sonne und Schatten sind mit und ohne Entpacken bei Bedarf gleich, Test). Bewertung gegen das Budget von 2 s: vier der fünf Ausschnitte liegen darunter; das große Desktop-Fenster im Hochgebirge (Zermatt) liegt bei 4x mit 2,13 s knapp darüber (Läufe 2,10 und 2,13 s). Das Fenster entspricht einem Handy-Prozessor mit Desktop-Bildschirm; bei Handybreite sind es 0,87 s. Kacheln erscheinen nacheinander, jede Kachel blockiert den Hauptthread nur etwa 60 bis 80 ms (4x). Weitere Möglichkeiten, falls nötig: Entpacken in Web Workern (Messung mit Drosselung nicht vergleichbar, weil die Drosselung Worker nicht bremst), Mindestzoom 16. Die Messung auf einem echten Gerät ist ein Nutzerschritt (`python scripts/messung_sonne_schatten.py` nur im Browser des Geräts: Seite `scripts/spike_sonne_schatten_laufzeit.html?w=...&h=...&lat=46.80&lon=9.84&z=15` öffnen, Ergebnis steht auf der Seite). Speicher: bis zu 64 Kacheln im Zwischenspeicher zu je etwa 1 MB entpackt, nicht fertig entpackte Kacheln halten zusätzlich ihre komprimierten Daten (bis etwa 1 MB).

**Nicht im Umfang:** Fernschatten (RI15h), Bewölkung, Wald, Österreich.
### RI15k – Wald-Beschattung und Hitzebelastung: Konzept (zurückgestellt)

Ebene 3 · Stufe 3.3. Status: Zurückgestellt. Schicht: Konzept (kein Code).

**Ziel:** Klären, ob und wie sich Waldschatten und Hitzebelastung entlang der Route belastbar und ohne Fehlinterpretation darstellen lassen.

**Umfang:** Konzeptdokument auf Basis von RI15c (Wald), RI15i (Sonne), der Wetterintegration (RI10) und der Frage, welche Strahlungs- und Bewölkungswerte die Wetterquelle liefert (ungeprüft). Zu klären: Wie sich Baumhöhe und Kronenschluss abbilden lassen (Land Cover kennt sie nicht; Tree Cover Density gibt einen Prozentwert, Baumhöhendaten wurden nicht geprüft); ob „Hitzebelastung“ überhaupt als Begriff dargestellt wird oder nur Sonnenstunden, Temperatur und Höhe nebeneinander; Abgrenzung zu Gesundheitsaussagen; Umgang mit Wasserstellen (OSM, Abschnitt 9); ausdrücklich auch die Möglichkeit „nicht darstellen“.

**Nicht im Umfang:** Umsetzung, Hitzeindex, Gesundheits- oder Trinkmengenempfehlungen.

**Voraussetzungen:** RI15c, RI15i im Einsatz; RI10; Rückmeldungen zu RI15j.

**Risiken:** Sicherheitsrelevante Vereinfachung („im Schatten“ bedeutet nicht „kühl“), falsche Präzision, Haftungsfragen. Gegenmaßnahme: Fachliche Prüfung vor jeder Umsetzung; Umsetzung nur als eigenes Paket nach Freigabe des Konzepts.

**Abhängigkeiten:** RI15c, RI15i, RI10.

**Definition of Done:** Konzept liegt vor und ist entschieden; erst danach werden Umsetzungspakete geschnitten.

### RI20 – Geländecharakteristik (zurückgestellt)

Ebene 3 · Stufe 3.4. Status: Zurückgestellt. Schicht: Analyse-Logik.

**Ziel:** Geländeformen entlang der Route beschreiben (Grat, Steilstufe, Mulde, Rinne), soweit das Höhenmodell das verlässlich hergibt.

**Umfang:** Nur Konzept und Machbarkeitsprüfung mit Stichproben; Entscheidung, ob die Auflösung der gewählten DEM-Quelle ausreicht. Kein Produktcode, bevor das nachgewiesen ist.

**Voraussetzungen:** RI13, RI14 im Einsatz; DEM-Auflösung aus RI11 bekannt.

**Risiken:** 10 bis 30 m Auflösung bildet Grate, Rinnen und Steilstufen oft nicht ab; Ergebnisse wirken genauer, als sie sind. Gegenmaßnahme: Wenn die Auflösung nicht reicht, bleibt das Paket zurückgestellt.

**Abhängigkeiten:** RI13, RI14.

**Definition of Done:** Entscheidung „machbar/nicht machbar“ mit Stichproben dokumentiert; bei „machbar“ folgen eigene Pakete.
---

# 8. Ebene 4 – Alpine Risk Intelligence (Stufen 4.1 bis 4.4)

Ziel: Die Ergebnisse der Einzelanalysen einheitlich als **Befunde** darstellen, ohne Gesamtnote. Erst hier wird aus Route Intelligence die Alpine Risk Engine. Begriffe: „Alpha“ ist die interne Orchestrierung (RI18, ohne Oberfläche), „Beta“ (ROADMAP Phase 3) ist die Engine mit Befundliste für Nutzer.

### RI16 – Befundmodell (Schema, keine UI)

Ebene 4 · Stufe 4.1. Status: Geplant. Schicht: Modell.

**Ziel:** Gemeinsame Form für alle Aussagen der Engine.

**Umfang:**
- Schema `Finding`: `id`, `module` (`protected_area`, `closure`, `avalanche`, `weather`, `terrain`), `severity` (`info`, `hinweis`, `beachten`; bewusst keine Zahlen 0–5, solange E9 offen ist), `fromKm`, `toKm`, `title`, `explanation`, `evidence` (Rohwerte), `source` (Name, URL, Stand), `limits` (was nicht bekannt ist).
- Adapter je Modul, die Ergebnisse aus RI8, RI9, RI10, RI13/14 in Befunde übersetzen, ohne die Analysemodule zu ändern.
- Testseite mit Beispielbefunden; Schema dokumentiert in `docs/ALPINE_RISK_ENGINE.md` (neuer Abschnitt, bestehender Text bleibt).

**Nicht im Umfang:** Darstellung, Gewichtung, Gesamtwert.

**Voraussetzungen:** mindestens zwei der Pakete RI8, RI9, RI10, damit das Schema an echten Ergebnissen geprüft wird.

**Risiken:** Schema zu früh festgelegt. Gegenmaßnahme: Schemaversion (`mountain-radar/finding/1`), Änderungen per eigenem PR.

**Abhängigkeiten:** RI8 bis RI10.

**Definition of Done:** Schema dokumentiert, Adapter getestet, PR gemerged.

### RI17 – Befundliste „Worauf achten?“

Ebene 4 · Stufe 4.1. Status: Geplant. Schicht: Anzeige.

**Ziel:** Die zentrale Frage der Roadmap beantworten: „Wenn ich diese Tour morgen gehe, worauf muss ich achten?“

**Umfang:**
- Karte „Worauf achten?“: Befunde nach Kilometer sortiert, je Befund Titel, Abschnitt, Quelle und Stand, aufklappbare Erklärung; Klick springt zu Karte und Profil; Markierungen im Profil; Filter nach Modul.
- Kein Befund ohne Quelle. Kein Gesamtrisiko, keine Ampel, keine Empfehlung. Dauerhafter Hinweis: „Informiert, entscheidet nicht. Ersetzt keine Tourenplanung vor Ort.“

**Nicht im Umfang:** neue Analysen, PDF, Teilen.

**Voraussetzungen:** RI16.

**Risiken:** Informationsflut, Missverständnis als Freigabe. Gegenmaßnahme: Sortierung nach Position, neutrale Texte, Prüfung der Texte mit Nutzern.

**Abhängigkeiten:** RI16.

**Definition of Done:** Alle Befundtypen der ausgelieferten Pakete erscheinen; Screenshots Desktop/Mobil, hell/dunkel; Tastatur und Screenreader geprüft; PR gemerged.

### RI18 – Engine-Orchestrierung (interne Vorstufe „Alpha“, ohne Oberfläche)

Ebene 4 · Stufe 4.2. Status: Geplant. Schicht: Orchestrierung.

**Ziel:** Ein Einstieg „Route analysieren“, der die vorhandenen Module ausführt.

**Umfang:** `js/route_engine.js` mit Modulregister (analog zum Provider-Muster der Lawinenlage: ein Modul ist eine Datei und eine Zeile), Fortschritt und Fehlerzustand je Modul; Ausfall eines Moduls erscheint als Hinweis „nicht ausgewertet“, die übrigen Ergebnisse bleiben nutzbar; Abbruch beim Wechsel oder Entfernen der Route. Einzelansichten bleiben bestehen. Testseite mit Attrappen-Modulen.

**Nicht im Umfang:** Gewichtung, Gesamtwert, KI.

**Voraussetzungen:** RI16, RI17.

**Risiken:** Laufzeit, Abfragelast, Teilergebnisse. Gegenmaßnahme: Zeitlimits und Zustände je Modul.

**Abhängigkeiten:** RI16, RI17.

**Definition of Done:** Engine ohne UI testbar, Fehlerfälle getestet, ROADMAP („Alpine Risk Engine (Beta)“) aktualisiert, PR gemerged.

### RI19 – Terrain-Befunde

Ebene 4 · Stufe 4.3. Status: Geplant, optional. Schicht: Analyse-Logik.

**Ziel:** Aus Neigung und Exposition Befunde bilden (Beispiel aus der Engine-Dokumentation: „3 Abschnitte > 35° Hangneigung“).

**Umfang:** Schwellen aus RI13, nur Beschreibung der Geländeform; Kopplung mit dem Lawinenbericht nur als Gegenüberstellung (RI14b). Die Geländebedeckung (RI15c) kann später als weitere Eingangsgröße folgen (siehe „Was später interessant wird“ bei RI15a–RI15e); das ist kein Bestandteil dieses Pakets.

**Voraussetzungen:** RI13, RI14, RI16.

**Risiken:** Schwellen werden als Gefahrenurteil missverstanden. Gegenmaßnahme: Formulierung „Gelände steiler als …“ mit Quelle der Schwelle.

**Abhängigkeiten:** RI13, RI14, RI16.

**Definition of Done:** Befunde getestet und in RI17 sichtbar, PR gemerged.

### RI21 – Risikobewertung: Konzept (zurückgestellt)

Ebene 4 · Stufe 4.4. Status: Zurückgestellt. Schicht: Konzept (kein Code).

**Ziel:** Klären, ob und in welcher Form Befunde zu einer Bewertung verdichtet werden (Skala, Gewichtung, Umgang mit widersprüchlichen Daten; E9, E12).

**Umfang:** Konzeptdokument auf Basis realer Befunde und Rückmeldungen, mit Begründung, wie eine Bewertung erklärbar bleibt und wie Fehlinterpretation („Freigabe“) verhindert wird; ausdrücklich auch die Möglichkeit „keine Gesamtbewertung“.

**Voraussetzungen:** RI17 im Einsatz mit Rückmeldungen, RI18; Entscheidung E9.

**Risiken:** Sicherheitsrelevante Vereinfachung, Haftungsfragen, falsche Präzision. Gegenmaßnahme: Fachliche Prüfung vor jeder Umsetzung; Umsetzung nur als eigenes Paket nach Freigabe des Konzepts.

**Abhängigkeiten:** RI16 bis RI18.

**Definition of Done:** Konzept liegt vor und ist entschieden; erst danach werden Umsetzungspakete geschnitten.
### RI-L – Landing und Dokumentation anpassen

ebenenübergreifend. Status: Geplant, erst wenn Funktionen nutzbar sind. Teilweise umgesetzt durch LP-1: Die Landing zeigt die eigene Route (RI1–RI10) als verfügbar im Abschnitt LP4 („Heute verfügbar: deine eigene Route“). GPX-Analyse bleibt Vision, jetzt als „Befunde je Abschnitt“ (RI16/RI17). Terrain Intelligence bleibt Vision (Steigung RI13a und Sonnenstand RI15f nur als Logik, ohne Anzeige). Bei jeder weiteren Anzeige (RI13b, RI14, RI15) und bei den Befunden (RI16/RI17) wird der Block bzw. die Vision-Karte erneut angepasst.

**Ziel:** Landing, README und ROADMAP spiegeln den echten Stand.

**Umfang:** LP4 („Vision – noch nicht verfügbar“) nur für tatsächlich ausgelieferte Teile anpassen, LP5 um das DEM ergänzen, README-Funktionsliste, Screenshots. Keine Fake-Features; Vision bleibt als solche erkennbar.

**Voraussetzungen:** Die beschriebenen Funktionen sind gemerged und produktiv.

**Risiken:** Versprechen, die der Stand nicht hält.

**Abhängigkeiten:** jeweilige Funktionspakete.

**Definition of Done:** Texte entsprechen exakt dem Stand, STYLEGUIDE (Abschnitt Landing Page) und ROADMAP (Landing Experience) aktualisiert, PR gemerged.

---
# 9. Zurückgestellt (Ausblick über alle Ebenen)

| Thema | Warum später | Voraussetzung |
|---|---|---|
| OSM-Wege und Infrastruktur (`sac_scale`, Hütten, Wasser) | Overpass-Last, Datenqualität, widersprüchliche Wegedaten (ALPINE_RISK_ENGINE.md, offene Fragen); eigenes Abfrage- und Cache-Konzept nötig | stabile Stufe 2.2, E8 |
| Unfallanalyse, Digiway Absturzrisiko | Daten noch in Recherche (ROADMAP Phase 3) | georeferenzierte Daten |
| Steinschlag-, Muren-Indikatoren | Datengrundlage fehlt | DEM, Daten |
| GeoSphere (Wetter Österreich) | eigenes Wetterpaket AP-2.1 | Entscheidung zu Zugang |
| Gewitter-/Wetterfensterlogik, Startzeit-Auswahl | Modelllogik statt Anzeige | ROADMAP Phase 2 |
| Routenplanung (Linie zeichnen, Routing) | **Umgesetzt am 05.12.2026 als TP-1 (Tourenplaner)**: Routing über BRouter (Ersatz OSRM/FOSSGIS) oder Luftlinie, Entscheidung E19; Beschreibung in ROADMAP (Arbeitsliste TP-1) und DATENQUELLEN (Routingdienste) | – |
| Tourenvergleich, Alternativrouten, GPX-Qualitätsbewertung | setzt Befundmodell voraus | RI16 |
| Personalisierte Tourenbewertung | setzt Profile und Konto voraus (IDEENSAMMLUNG) | Konto, Datenschutzkonzept |
| PDF-Tourenbericht, Teilen | setzt stabile Befunde voraus | RI17 |
| KI-Erklärungen (ARI) | „Daten vor KI“ | RI18 und Evaluation |
| Offline/PWA, Mobile App | ROADMAP Phase 4, Cache- und Plattformkonzept | Ebene 2 und 3 stabil |
| Backend, Konten, Synchronisation | Betrieb, Datenschutz, Kosten | E1, E2, E10 |
| Weitere Länder (DEM, Lawinen) | Lizenzen je Land | Provider-Muster, E7 |
| Schattenkarte als Flächenlayer (Sonne und Schatten für einen Kartenausschnitt, wie Shademap) | andere Perspektive als die Routenanalyse, Rechen- und Datenaufwand im Browser, eigene Kartenebene | RI15g bewährt, RI15h entschieden |
| Hitzeindex, Gesundheits- und Trinkmengenhinweise | sicherheitsrelevant, fachliche Prüfung nötig | RI15k |
| Nationale Land-Cover-Quellen (BEV, swissTLM3D u. a.), Gletscherinventare, Wasserstellen | je Land andere Klassen, Lizenzen und Abrufwege; Gletscherspalten und Wasserstellen sind aus Land Cover nicht ableitbar | Basisquelle aus RI15a, Provider-Muster, OSM-Konzept |

---

# 10. Empfohlene Reihenfolge

```
Ebene 1   RI0
Ebene 2.1 RI1 → RI2 → RI3 → RI4 → RI5            (RI6 auf Wunsch vorgezogen)
Ebene 2.2 RI2 → RI7 → RI8
                    └→ RI9a → (Saisontest) → RI9b
          RI3 → RI10a → RI10b
Ebene 3   RI4 + RI5 → RI11 → RI12 → RI13a → RI13b → RI14a → RI14b → RI15   (RI20 zurückgestellt)
          Land Cover: RI11 ~ RI15a;  RI12 + RI15a → RI15b → RI15c → RI15d;  RI15c + RI13a + RI14a → RI15e
          Sonne:      RI15f (unabhängig);  RI15f + RI13a + RI14a → RI15g → RI15i → RI15j;  RI12 + RI15g → RI15h (zurückgestellt);  RI15c + RI15i + RI10 → RI15k (Konzept)
Ebene 4   RI8 + RI9 + RI10 → RI16 → RI17 → RI18 → RI19   (RI21 zurückgestellt)
RI-L      nach jedem ausgelieferten Funktionsblock
```

1. **Ebene 1 → 2 (RI0 bis RI3):** Nach RI3 ist die erste sichtbare Verbesserung da (eigene GPX auf der Karte), ohne externe Daten.
2. **Ebene 2.1 (RI4, RI5):** Statistik und Profil liefern den Toolbox-Nutzen (WEB-T6) und die Anzeigeposition, an der später alles hängt.
3. **Ebene 2.2 (RI7, RI8):** Erste Intelligenz aus vorhandenen Daten, ohne neue Quelle und ohne Saisonabhängigkeit.
4. **RI9:** Lawinenlage; die Logik darf vorher entstehen, die Anzeige erst nach dem Browser-Test mit echten Berichten.
5. **RI10:** Wetter, getrennt von der Geometrie, wegen externer Abfragen und Limits.
6. **Ebene 3 (RI11 bis RI15k):** DEM erst jetzt, weil Quelle, Lizenz und Datenmenge nicht vor Paketen stehen sollen, die ohne sie auskommen. Die Geländebedeckung (RI15a bis RI15e) folgt derselben Linie, weil Abruf, Lizenz und Datenmenge dieselben Fragen stellen; RI15a bis RI15d sind von Neigung und Exposition unabhängig, nur RI15e kombiniert beides. Sonne und Schatten (RI15f bis RI15k) kommen nach RI14, weil die Hangbesonnung Neigung und Exposition braucht; nur der Sonnenstand (RI15f) ist davon unabhängig.
7. **Ebene 4 (RI16 bis RI19):** Befunde, sobald mehrere Module real vorliegen. RI16 bis RI18 können bereits mit den Ergebnissen der Stufe 2.2 starten; RI19 folgt, wenn Ebene 3 liefert.
8. **RI6:** Speicherung bindet Datenformate und war für nach der Rückmeldung zu den Anzeigepaketen vorgesehen; sie wurde auf Wunsch vorgezogen. Das Datenformat ist bewusst der Originaltext der GPX-Datei, damit sich später nichts migrieren lässt.

## Kurzfristig realistisch

RI0 bis RI5 sowie die Logikpakete RI7, RI9a und RI10a. Sie brauchen keine neue Datenquelle, keine Lizenzentscheidung und keinen Server und lassen sich als kleine PRs umsetzen. Grobe Schätzung: eine bis zwei Arbeitssitzungen je Paket, die Anzeigepakete (RI3, RI5) eher zwei.

## Mittelfristig

RI8, RI9b (nach Saisontest), RI10b, RI11, RI12, RI6.

## Bewusst weiter in der Zukunft

RI13 bis RI21 einschließlich RI15a bis RI15k (hängen an der DEM-Entscheidung bzw. an der Reife von Stufe 2.2) und alles aus Abschnitt 9.

---

# 11. Datenmodell der Route (Entwurf)

Wird mit RI2 verbindlich und dort dokumentiert.

```
Route {
  id: string                   // lokal erzeugt
  name: string                 // aus der Datei, immer mit esc() ausgeben
  source: 'gpx' | 'planned'    // 'planned' seit TP-1 (Tourenplaner); die Planung selbst (Wegpunkte, Modus je Abschnitt) hängt nicht an der Route, sondern steht in der GPX-Erweiterung mr:plan (js/gpx_write.js)
  points: [{ lat, lon, ele?, time?, dist }]   // dist = Strecke ab Start in Metern
  bounds: [[south, west], [north, east]]
  hasElevation: boolean
  hasTime: boolean
  gaps: [{ afterIndex }]       // Lücken zwischen GPX-Segmenten
}
```

Analyseergebnisse hängen nie an der Route selbst, sondern sind getrennte Ergebnisobjekte (Berechnung ohne Nebenwirkung). Ein Befund (RI16) verweist auf Streckenkilometer, nicht auf Punktindizes.

---

# 12. Nicht Bestandteil

**Aktuelles Produkt (Stand dieses Plans):** Karte mit OpenStreetMap und OpenTopoMap; Ebenen für Schutzgebiete, Wildlife, Sperrungen und Hinweise, Lawinenlage (Euregio, Schweiz); Wetter am Punkt; globale Suche über vorhandene Daten; Landing Page; mobiles Layout.

**Dieser Plan führt nichts davon ein und ändert keinen Code.** Heute gibt es **nicht**: GPX-Import, Routen, Höhenprofil, DEM, Hangneigung, Exposition, Befunde, Risikoanalyse, Alpine Risk Engine, Konto, Speicherung eigener Daten, Offline-Nutzung.

**Auch in den Ebenen 2 bis 4 (bis einschließlich RI19) nicht vorgesehen:**
- ein Gesamtrisiko, eine Note oder Ampel für eine Tour
- Empfehlungen oder Freigaben („geeignet“, „nicht geeignet“)
- Gehzeit-, Konditions- oder Zeitprognosen
- KI-generierte Texte
- Konten, Synchronisation, Teilen, Community
- neue Kartenanbieter (Satellit, Basemap.at) ohne eigene Lizenzentscheidung
- eine native Mobile App

Bis ein Paket gemerged ist, bleibt seine Funktion in Landing, README und ROADMAP als geplant gekennzeichnet.

Routing und Routenplanung standen hier bis zum 05.12.2026; mit dem Tourenplaner (TP-1) sind sie Teil des Produkts (Entscheidung E19, Beschreibung in der ROADMAP-Arbeitsliste).

---

# 13. Entscheidungen E1–E17

Stand: 13.11.2026 (RI0). Statuswerte: **Bestätigt** (gilt verbindlich für die genannten Pakete), **Bestätigt, vorläufig** (Grundsatz gilt, ein Zahlenwert wird im genannten Paket an echten Daten geprüft), **Offen** (bewusst vertagt, mit Frist). Eine Änderung einer bestätigten Entscheidung braucht einen eigenen Dokumentations-PR.

## Bestätigte Grundsatzentscheidung E1

**E1 – GPX-Verarbeitung: ausschließlich lokal im Browser. Bestätigt.**

- GPX-Dateien werden nur im Browser des Nutzers gelesen und verarbeitet (Dateiauswahl über das Dateisystem-Dialogelement, Inhalt per `File`-API). Die Datei und ihr Inhalt werden nicht übertragen.
- **Keine Server-Komponente** für GPX, Routen oder Analyse. Die Anwendung bleibt statisch (GitHub Pages).
- **Keine Benutzerkonten**, keine Anmeldung.
- **Keine Speicherung auf dem Server.** Die lokale Speicherung im Browser (RI6, E2) ist davon getrennt, geschieht nur auf ausdrücklichen Wunsch und bleibt auf dem Gerät.
- Externe Abfragen für Routen sind nur zulässig, wenn sie einzelne, gerundete Stützpunkte senden, nie die Datei oder die Linie als Ganzes (Wetter, RI10; DEM-Kacheln, RI12, werden nach Kachelkoordinate abgerufen, nicht nach Routenverlauf, soweit die Quelle das erlaubt; Prüfung in RI11).
- **Begründung:** Eine GPX-Datei enthält Aufenthaltsorte und Zeiten und ist damit personenbezogen und sensibel. Lokale Verarbeitung vermeidet Datenschutz-, Konto- und Betriebsfragen und passt zur statischen Architektur (kein Backend vorhanden). Alle geplanten Pakete bis einschließlich RI10 sind lokal machbar; die Wetter- und Höhenmodellabfragen sind die einzigen Außenkontakte und unterliegen der Stützpunktregel.
- **Änderung** (z. B. ein Backend für große DEM-Daten oder Konten) wäre eine eigene Architekturentscheidung (siehe E10) mit Datenschutzbewertung und kein Nebeneffekt eines Funktionspakets.

## Übersicht

| Nr. | Frage | Entscheidung | Status | Begründung und Hinweise | Nötig vor |
|---|---|---|---|---|---|
| E1 | GPX lokal oder serverseitig? | Nur lokal im Browser; kein Server, keine Konten, keine Serverspeicherung (siehe oben) | **Bestätigt** | Datenschutz (Standortdaten), statische Architektur | RI1 |
| E2 | Wo werden Routen gespeichert? | RI1–RI5: nirgends, genau eine Route im Arbeitsspeicher der Sitzung (Neuladen verwirft sie). RI6: IndexedDB im Browser mit GPX-Export, kein Server | **Bestätigt, in RI6 umgesetzt** | Kein Datenformat festlegen, bevor die Anzeigepakete bewährt sind; `localStorage` ist für große Tracks zu klein. Entschieden in RI6: Originaltext der GPX-Datei plus Kopfdaten, Schema siehe RI6 | RI6 |
| E3 | Koordinaten, Einheiten, Höhenbezug | WGS84; Koordinaten intern als `lat`, `lon` in Grad; Strecken in Metern (Anzeige in km); Höhen in Metern wie in der Datei. GPX-Höhen werden nicht umgerechnet oder korrigiert; fehlende Höhe ist `null`, nie 0. Ellipsoid/Geoid wird erst beim DEM-Vergleich (RI12) betrachtet | **Bestätigt** | Entspricht der GPX-Spezifikation (WGS84) und dem Leaflet-Standard; keine Umrechnung vermeidet Scheinpräzision | RI1 |
| E4 | Größenlimit der GPX-Datei | 10 MB und 200 000 Trackpunkte; Überschreitung wird abgelehnt (nicht abgeschnitten) mit klarer Meldung. Beide Werte stehen als benannte Konstanten im Parser | **Bestätigt, vorläufig** | Reicht für lange Mehrtagestouren. Die Grenzen werden mit dem Parser (RI1) an einer großen Testdatei auf Laufzeit geprüft und nur bei Bedarf in einem Dokumentations-PR angepasst | RI1 |
| E5 | Glättung der GPX-Höhen | Anstieg/Abstieg per Hysterese (Höhenänderung zählt erst ab einer Schwelle); Startwert 5 m als benannte Konstante. Die Methode wird im UI genannt, keine versteckte Filterung | **Bestätigt, vorläufig** | Rohsummen überzeichnen durch GPS-Rauschen. Der Zahlenwert wird in RI4 an Referenzstrecken kalibriert | RI4 |
| E6 | Abtastabstand für Flächenschnitte | 25 m; Abschnitte entstehen aus Ereignissen (Ein-/Austritt), nicht aus festen Längen | **Bestätigt, vorläufig** | Wert wird in RI7 gegen die echten Geometrien (Schutzgebiete, Regionen) und Laufzeit geprüft | RI7 |
| E7 | DEM-Quelle | Keine Entscheidung | **Bestätigt (26.11.2026, RI11)** | Quelle je Region hinter gemeinsamer Schnittstelle: alpenweit Copernicus GLO-30 von OpenTopography (Rückfall und Horizont; im Browser gemessen: CORS und Range, 57,4 MB je 1°-Kachel); Schweiz swissALTI3D 2 m (177 KB je km², OGD); Österreich BEV als nachrangige Qualitätsstufe (CORS und Range gemessen, aber 8,09 GB je Kachel, Teilabruf vorher prüfen); AWS Terrain Tiles nur vorläufige Ausweichlösung. Bewuchs aus Land Cover. Offen für RI12: E18, TIFF-Kopf (Kachelung, Übersichtsstufen), Zitierhinweise | RI11 |
| E8 | Cache-Strategie (DEM, Wetter, Overpass) | Grundsatz: Zwischenspeicher je Sitzung plus normaler Browser-Cache; vorberechnete statische Kacheln im Repository nur bei vertretbarer Datenmenge. Details je Quelle in RI10 bzw. RI11 | **Bestätigt, vorläufig** | Für RI1–RI5 ohne Bedeutung (keine externen Daten) | RI10, RI11 |
| E9 | Skala und Gewichtung von Befunden | Keine Zahlenskala, kein Gesamtwert; drei Stufen `info`, `hinweis`, `beachten`. Gewichtung bleibt offen | **Bestätigt** (Skala), Gewichtung **offen** | Folgt `ALPINE_RISK_ENGINE.md` („kein Gesamtrisiko“). Gewichtung gehört zu RI21 | RI16 |
| E10 | Analyse lokal oder backendgestützt? | Lokal im Browser. Ein Backend nur nach eigener Architekturentscheidung (große DEM-Daten, Archive, Konten) | **Bestätigt** | Folgt aus E1; bis einschließlich Ebene 4 (RI19) ist kein Backend vorgesehen | RI18 |
| E11 | Offline-Unterstützung | Nicht in den Ebenen 2 bis 4. Die Logik bleibt serverunabhängig und ohne DOM, damit PWA/Offline später möglich ist | **Bestätigt** | ROADMAP: PWA/Offline „Zukunft (nach Phase 4)“ | später |
| E12 | Umgang mit widersprüchlichen Daten | Jedes Modul liefert eigene Befunde; keine Auflösung der Widersprüche | **Offen** | Offene Frage in `ALPINE_RISK_ENGINE.md`; gehört zu RI21 | RI21 |
| E13 | Suche in eigenen Routen | Nicht in den Ebenen 2 bis 4; später als zusätzliche Gruppe der globalen Suche | **Bestätigt** | Eigene Routen sind lokal und privat; die Suche indexiert sie nicht | später |
| E14 | Bibliotheken | Keine neuen Bibliotheken; Parser, Geometrie und Diagramm als eigener Code (Leaflet bleibt). Falls später doch nötig: Self-Hosting unter `vendor/`, Lizenzprüfung, eigener Beschluss | **Bestätigt** | Keine externen Ressourcen ohne Self-Hosting; kleiner Umfang, volle Kontrolle über Sicherheit (`esc()`, XML-Parser) | RI1 |
| E15 | Land-Cover-Quelle und Klassenschema | Keine Entscheidung. Kandidaten: ESA WorldCover 2021 und CLC+ Backbone 2021 (je 10 m), Tree Cover Density als Ergänzung. Bedeckung wird nur beschreibend verwendet; Abruf nach Kachelkoordinate, nicht nach Routenverlauf; Klassen werden zu Gruppen zusammengefasst, nicht interpoliert | **Offen** (bewusst vertagt) | Lizenz, Abruf ohne Backend und Qualität in den Alpen sind ungeprüft; Spike in RI15a, möglichst gemeinsam mit RI11. Bis dahin wird kein Land-Cover-Code geschrieben | RI15a |
| E16 | Sonnenstand: eigener Code oder Bibliothek, geforderte Genauigkeit | Eigener Code, keine Bibliothek (E14); SunCalc wird nicht eingebunden. **Festgelegt in RI15f:** Verfahren: Näherung für die Sonne nach Meeus, Astronomical Algorithms, Kapitel 25 und 28. Genauigkeit: Richtung und Höhe unter 0,05 Grad, Auf- und Untergang etwa 1 Minute in mittleren Breiten, gültig 1900 bis 2100, ΔT (etwa 70 s) vernachlässigt. Refraktion: `sunPosition` liefert `altitude` geometrisch und `apparentAltitude` mit Brechung (Sæmundsson, 1010 hPa und 10 °C); der Auf- und Untergang nutzt -0,833 Grad (Sonnenradius 0,267 plus Brechung 0,566). Schnittstelle: Winkel in Grad, Azimut 0 Nord und 90 Ost, Zeit als Date oder UTC-Millisekunden, Rückgabe null bei ungültiger Eingabe; Ortszeit und Sommerzeit sind nicht enthalten (E17, Aufgabe des Aufrufers). Sonnentag: mittlere Ortszeit von Mitternacht zu Mitternacht, unabhängig von der Zeitzone. Polartag und Polarnacht über `state`, dann sind `sunrise` und `sunset` null. Nur Geometrie, ohne Gelände und Wetter. Die Referenzwerte im Test sind als GERECHNET oder AUS DEM GEDÄCHTNIS (nicht nachgeschlagen) benannt. Empfehlung für den Prüfer: einzelne Werte gegen eine unabhängige Quelle abgleichen (z. B. NOAA oder timeanddate) | **Bestätigt, vorläufig** (17.11.2026) | Volle Kontrolle, keine Abhängigkeit, kein Lizenz- oder Updateaufwand; Aufwand und Fehlerverantwortung liegen bei uns, daher Referenzwert-Tests in RI15f. Vorläufig, weil Genauigkeit und Verfahren erst dort festgelegt werden | RI15f |
| E17 | Zeitbezug der Sonnenanalyse | Nutzer wählt Datum und Uhrzeit (bzw. Zeitfenster); keine Gehzeitprognose (Abschnitt 12). Zeiten aus der GPX-Datei für eine rückblickende Zuordnung bleiben optional und werden in RI15i geprüft. Umsetzung in RI15i (05.12.2026): Datum plus Uhrzeit oder Zeitfenster in der Ortszeit der gewählten Zeitzone (ohne Angabe Europe/Vienna, im Ergebnis als Voreinstellung gekennzeichnet), ein Zeitpunkt für die ganze Route; Zeiten aus der GPX-Datei werden nicht verwendet; Ergebnis mit Pflichtfeldern `horizon: 'none'` und `clouds: 'none'` („Besonnung ohne Bewölkung und ohne Fernschatten“) | **Bestätigt** (17.11.2026) | Hält die Analyse beschreibend und vermeidet ein Zeitmodell; Zeitzone und Sommerzeit sind Teil der Eingabe | RI15f, RI15i |
| E18 | GeoTIFF lesen und Koordinaten umrechnen (für BEV EPSG:3035, swissALTI3D LV95) | Keine Entscheidung | **Entschieden (RI12): eigener Code** | `js/dem_tiff.js` für geografische Höhenraster (Copernicus); für LV95 und EPSG:3035 (swissALTI3D, BEV) wird bei Anbindung neu bewertet, ob die Umrechnung eigener Code oder Bibliothek wird | RI12 |
| E19 | Routing für den Tourenplaner: externer Dienst oder eigener Code? | Externer Dienst, nur mit den gesetzten Wegpunkten: BRouter (brouter.de, Profil hiking-mountain, OpenStreetMap-Daten), als Ersatz OSRM der FOSSGIS. Es gehen je Abschnitt nur die beiden Endpunkte an den Dienst, nie eine Datei und nie die fertige Route; Luftlinien ohne Abruf. Ergänzung zu E1: Routing ist der einzige Außenkontakt mit ungerundeten Punkten, weil Wegsuche Genauigkeit braucht; Hinweis im Planer | **Bestätigt (05.12.2026, TP-1)** | Ein eigener Router bräuchte OSM-Wegedaten im Browser (Overpass-Last, Datenmenge) und widerspräche E10; BRouter ist Open Source, ohne Schlüssel, CORS gemessen. Risiko: Community-Server ohne Garantie; bei Last eigene Instanz als eigenes Paket. Seit 06.12.2026 gedrosselt nach den Nutzungsbedingungen der FOSSGIS (höchstens eine Anfrage je Sekunde, Protokollierung im Hinweis genannt); „Weiter planen“ übernimmt gespeicherte Abschnitte ohne neuen Abruf | TP-1 |

## Festlegungen für RI1 bis RI5

Aus den bestätigten Entscheidungen folgen diese Vorgaben. Sie ändern weder Umfang noch Reihenfolge der Pakete, sondern konkretisieren sie.

| Thema | Festlegung | Grundlage |
|---|---|---|
| Datenfluss | Dateiauswahl → Text per `File`-API im Browser → Parser → Routenobjekt im Arbeitsspeicher. Kein `fetch`/Upload mit Routeninhalt, kein Cookie, keine Speicherung in RI1–RI5; ab RI6 nur auf ausdrücklichen Wunsch im Browser (IndexedDB) | E1, E2 |
| Parser (RI1) | Reine Funktion `Text → Ergebnisobjekt` ohne DOM-Zugriff auf die Seite; Parsing über `DOMParser` (XML). Fehler werden als Ergebnis zurückgegeben (Meldung), nicht geworfen; Limits aus E4 als benannte Konstanten | E1, E4, E14 |
| Koordinaten und Einheiten | `lat`, `lon` in Grad (WGS84); `dist` in Metern; `ele` in Metern oder `null`; `time` als Zeitpunkt oder `null`. Anzeige in km und m | E3 |
| Routenmodell (RI2) | Eine zusammenhängende Punktliste mit Streckenposition je Punkt, Lücken vermerkt (Entwurf Abschnitt 11). Keine Analyseergebnisse im Routenobjekt | E3 |
| Anzahl Routen (RI3) | Genau eine Route zugleich; „Route entfernen“ verwirft sie vollständig. Texte aus der Datei nur über `esc()` | E2 |
| Statistik (RI4) | Höhen nur aus der Datei; Hysterese-Schwelle als benannte Konstante (Startwert 5 m), Methode im UI genannt; ohne Höhen: „keine Höhendaten in der Datei“ | E3, E5 |
| Höhenprofil (RI5) | Eigenes SVG ohne Diagrammbibliothek; Logik (Skalierung, Abtastung) getrennt und getestet | E14 |
| Externe Dienste | RI1–RI5 sprechen mit keinem externen Dienst | E1 |
| Tests | Logik als Testseite in `scripts/run_js_tests.py`, Testdaten synthetisch unter `scripts/`; keine echten Fremdtracks im Repository | Prinzip 3 |

---
# 14. Risiken des Gesamtvorhabens

| Risiko | Wirkung | Gegenmaßnahme |
|---|---|---|
| Befunde werden als Freigabe verstanden | sicherheitsrelevant | neutrale Sprache, kein Gesamturteil, Dauerhinweis, Quelle und Stand je Befund |
| „Keine Treffer“ wirkt wie „kein Risiko“ | falsche Sicherheit | immer „in den geladenen Daten“, Stand nennen, Nebensaison und Ladefehler als eigener Zustand |
| DEM-Lizenz oder Datenmenge tragen nicht | Ebene 3 blockiert | Spike RI11 vor Produktcode; Ebene 2 bleibt ohne DEM nutzbar |
| GPX-Varianten, Fehlerdateien | Ausfälle, Sicherheit | Parser mit Limits und Tests, `esc()` für alle Texte |
| Datenschutz der Routen | Standortdaten verraten Gewohnheiten | lokal, Datei wird nicht übertragen, nur einzelne gerundete Stützpunkte an den Wetterdienst, Hinweis im UI |
| Pakete wachsen | große, riskante PRs | Paketregeln, eine Schicht je Paket, Teilung in a/b |
| Lawinen-Browser-Test steht aus | RI9b nicht verifizierbar | RI9b erst nach dem Saisontest |
| Performance bei langen Tracks und großen Polygonen | träge Oberfläche | vereinfachte Darstellung, Bounding-Box-Filter, Messungen in den PRs |
| Landbedeckung wird als Aussage über Begehbarkeit oder Sicherheit gelesen („Wald schützt“, „offen ist gefährlich“) | falsche Sicherheit oder falsche Warnung | neutrale Sprache („laut Landbedeckung“), Referenzjahr und Auflösung nennen, kein Schutz- oder Gefahrenurteil, Hinweis im UI |
| Land Cover stammt aus Satellitenbildern früherer Jahre (Schnee, Gletscherrückgang, Schatten) | veraltete oder falsche Klasse | Referenzjahr anzeigen, „Schnee/Eis“ nur mit Stand, Qualitätsprobe in RI15a |
| „Sonnig“ oder „Schatten“ wird als Wetter- oder Sicherheitsaussage gelesen; Besonnung ohne Fernschatten überschätzt die Sonne im Tal | falsche Tourenplanung (Zeit, Hitze, Erwärmung) | Pflichtfelder „ohne Bewölkung“ und „ohne Fernschatten“ im Ergebnis und in der Anzeige, Hinweistext, kein Hitze- oder Eignungsurteil |
| Platz mobil | überladene Karte | alles in vorhandenen Karten und im Sheet, kein neues schwebendes Panel |

---

# 15. Dokumentationspflege je Paket

Nach docs/WORKFLOW.md bei jedem Paket prüfen und, falls betroffen, aktualisieren:

- **ROADMAP.md:** Checkliste (GPX-Parser, Höhenprofil, DEM-Integration, Tourenwarnungen), Versionshistorie; bestehende Inhalte werden nur abgehakt oder ergänzt.
- **DATENQUELLEN.md:** DEM (Status korrigieren), Open-Meteo-Nutzung für Routen, spätere OSM-Abfragen, Land Cover (neuer Abschnitt mit RI15a, Quellen und Lizenzen aus der Übersicht bei RI15a–RI15e), Sonnenstand-Berechnung (Eintrag „Ephemeris-Daten“ mit RI15f abgleichen, E16: eigener Code).
- **STYLEGUIDE.md:** Routenlinie, Befundkomponenten, Neigungsfarben, Bedeckungsfarben, Besonnungsfarben.
- **ALPINE_RISK_ENGINE.md:** Befundmodell (RI16), Modulstatus.
- **IDEENSAMMLUNG.md:** umgesetzte Ideen (GPX Upload, GPX Statistik) entfernen oder verschieben.
- **README.md:** sichtbare Funktionen, Dateiübersicht.
- **Dieser Plan:** Status je Paket (Geplant, In Arbeit, Erledigt mit Datum) und Umsetzungshinweise, wie in der Design-Migration (D1–D13).