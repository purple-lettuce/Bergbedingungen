Projekt:
Mountain Radar

Interner Repositoryname:
Bergbedingungen

# 📚 Datenquellen — Mountain Radar / Alpine Risk Intelligence

> Version: siehe Versionshistorie am Ende
>
> Letzte Aktualisierung: 10.12.2026
>
> Dieses Dokument ist der dauerhafte Katalog aller Datenquellen von Mountain Radar: verwendete, zurückgestellte und geplante. Je Quelle stehen URL, Lizenz, Abruf, Felder, Messungen, Grenzen, Status und Verwendung.
>
> Aufgaben stehen nicht hier, sondern nur in [ROADMAP.md](ROADMAP.md). Offene Punkte erscheinen hier nur als Status (z. B. „Lizenz: nicht geklärt“).

---

# Statusübersicht — Alle Datenquellen

Stand 06.12.2026. ✅ produktiv · 🟡 eingebaut mit Einschränkung · ⏸ zurückgestellt oder nicht im Einsatz · ❌ abgelehnt · 🔬 Recherche · 📝 geplant

| Datenquelle | Status | Verwendung | Priorität |
|------------|------------|------------|------------|
| **Wetter** | | | |
| Open-Meteo (Forecast API) | ✅ Produktiv, Live-Abruf im Browser (`js/weather_api.js`) | Wetter am Punkt, Wetterkarte, Wetter entlang der Route | 🔴 Sehr hoch |
| Open-Meteo Geocoding (Ortssuche) | ✅ Produktiv seit UX12, Live-Abruf im Browser (`js/weather_menu.js`, `js/geocode_logic.js`); im Projekt noch nicht gegen den echten Dienst gemessen | Ortssuche im Wetter-Panel des Header-Menüs | 🟡 Mittel |
| GeoSphere Austria C-LAEF über Open-Meteo (`geosphere_seamless`) | 🟡 Produktiv im Modellgebiet (Österreich und Umgebung), Rückfall auf das Standardmodell; Schneefallgrenze (`snowfall_height`) vom C-LAEF, Nullgradgrenze aus einer Zusatzabfrage beim Standardmodell (`freezing_level_height` ist beim C-LAEF leer, WX-1) | Wetter | 🔴 Sehr hoch |
| GeoSphere Data Hub Nowcast (15 min, 3 h) | 🟡 Produktiv, nur Österreich (`js/nowcast_api.js`); CORS belegt, Antwortzeit gemessen 4 bis über 60 s, die App bricht nach 4 s ab | Niederschlag der nächsten 3 Stunden am Punkt | 🟠 Hoch |
| Meteostat | 📝 Geplant | Historische Wetterdaten | 🟡 Mittel-Hoch |
| Meteomatics | 📝 Optional, kommerziell | Erweiterte Wetterdaten | 🟢 Niedrig |
| Weitere Wetterdienste (MeteoSwiss, DWD, Provinz Bozen, Météo-France, Meteotrentino, ARPA, ARSO) | 🔬 Kurzrecherche 03.12.2026 | Radar, Stationen, Warnungen | 🟢 Niedrig-Mittel |
| **Höhen und Gelände** | | | |
| Copernicus GLO-30 über OpenTopography | ✅ Produktiv (`js/dem.js`, seit RI12) | Höhen für Routenanalyse (Profil, Steigung, Exposition) und Punktinfo | 🔴 Sehr hoch |
| AWS Terrain Tiles (Terrarium) | ✅ Rückfall, wenn Copernicus nicht lesbar ist | Höhen | 🟡 Mittel |
| swisstopo swissALTI3D 2 m | ✅ Produktiv (CT-3a, CT-3b) | Layer Hangneigung Schweiz, Layer Sonne und Schatten Schweiz | 🟠 Hoch |
| BEV Höhenraster 5 m und ALS 1 m (Österreich) | ⏸ Nicht im Einsatz; Lizenz nicht bestätigt (Paket AT-1) | vorgesehen: Hangneigung Österreich, erster Weg über Mapterhorn | 🔴 Sehr hoch |
| Mapterhorn (Terrarium-Kacheln, u. a. BEV 1 m, swissALTI3D, Copernicus GLO-30) | 🔬 Recherche 10.12.2026: CORS und Zoomstufen gemessen, nicht angebunden (Paket AT-1) | vorgesehen: Höhenquelle Österreich (Route, Horizont, Kartenlayer) | 🔴 Sehr hoch |
| Land Cover (ESA WorldCover, CLC+ Backbone) | 🔬 Recherche (16.11.2026), nichts abgerufen | Geländebedeckung entlang der Route | 🟡 Mittel |
| **Schutzgebiete, Sperrungen, Wege** | | | |
| Digitize the Planet (DTP), Schutzgebiete | ✅ Produktiv (manuelle GitHub Action) | Schutzgebietslayer, Popups, Wildlife, Regeln | 🔴 Sehr hoch |
| Digitize the Planet (DTP), Sperrungen und Hinweise | ✅ Produktiv (GitHub Action alle 3 Stunden), CC0 1.0 | Sperrungen | 🟡 Mittel |
| OpenStreetMap Overpass API | 📝 Geplant, kein Code im Repository | Infrastruktur, Wegschwierigkeit | 🔴 Sehr hoch |
| BRouter und OSRM (FOSSGIS), Routing auf OSM-Daten | ✅ Produktiv (Tourenplaner TP-1, 05.12.2026; CORS gemessen) | Routing auf Wegen im Tourenplaner | 🟠 Hoch |
| Tirol Data Hub | 🔬 Recherche | Sperrungen, Forstwege, Wildlife | 🟡 Mittel |
| **Lawinenlage** | | | |
| Euregio-Lawinenreport (ALBINA) | ✅ Produktiv; mit aktuellen Berichten im Browser geprüft 04.12.2026 (90 Regionen) | Lawinenlage | 🔴 Sehr hoch |
| SLF Schweiz | ✅ Produktiv; geprüft 04.12.2026 (133 Regionen mit Bericht) | Lawinenlage | 🔴 Sehr hoch |
| Lawinenwarndienst Kärnten (über avalanche.report) | ✅ Produktiv; geprüft 04.12.2026 (28 Regionen) | Lawinenlage | 🔴 Sehr hoch |
| Lawinenwarndienste Niederösterreich, Oberösterreich, Salzburg, Steiermark, Vorarlberg (avalanche.report, `eaws_bulletins`), Provider `oesterreich` | ✅ Produktiv seit 11.12.2026 (LA-2); CC BY 4.0 | Lawinenlage | 🔴 Sehr hoch |
| Copernicus HR-S&I (Satellitenschnee: FSC, GFSC, SWS) | 🔬 Recherche 10.12.2026: Katalog mit CORS, Download nur mit Token (Paket SNOW-1) | Schneebedeckung entlang der Route | 🟡 Mittel |
| Météo-France (Lawinen) | 🔬 Recherche | Lawinenlage FR | 🟠 Mittel |
| AINEVA (Italien) | 🔬 Recherche | Lawinenlage IT | 🟠 Mittel |
| ARSO (Slowenien) | 🔬 Recherche | Lawinenlage SI | 🟠 Mittel |
| **Unfälle und Absturzrisiko** | | | |
| SLF Forschungsdaten (Lawinenunfälle) | 🔬 Recherche | Unfall-Hotspots | 🔴 Sehr hoch |
| BMI Alpinpolizei | 🔬 Recherche | Unfallstatistiken | 🟠 Hoch |
| Kuratorium für Alpine Sicherheit (Österreich) | 🔬 Recherche | Unfalllayer | 🟠 Hoch |
| Bayerisches Kuratorium für Alpine Sicherheit | 🔬 Recherche, Quelle nicht ermittelt | Unfalllayer | 🟡 Mittel |
| Digiway Ausgesetztheitskarte (Euregio) | 🔬 Zugang bekannt, Lizenz nicht angegeben | Absturzrisiko | 🟡 Mittel |
| **Karten** | | | |
| OpenStreetMap (Kacheln) | ✅ Produktiv | Basiskarte „Straßenkarte“ | 🔴 Sehr hoch |
| OpenTopoMap | ✅ Produktiv | Basiskarte „Topokarte“ | 🟠 Hoch |
| Freemap Outdoor | 🟡 Eingebaut (UX7b); Rückfrage beim Betreiber vor einer Veröffentlichung nicht erfolgt | Basiskarte „Outdoorkarte“ | 🟡 Mittel |
| basemap.at (Karte, Luftbild, Schummerung Gelände und Oberfläche) | ✅ Eingebaut (UX7a, UX7f); im Browser gemessen 04.12.2026 über `maps.wien.gv.at` | Basiskarten und Schummerung Österreich | 🟡 Mittel |
| OpenSlopeMap | ⏸ Zurückgestellt (Zustimmung des Betreibers nötig) | Hangneigung als Kartenbild | 🟢 Niedrig |
| Freizeitkarte OSM | ❌ Abgelehnt (keine Online-Kacheln) | – | – |
| Leaflet 1.9.4 | ✅ Selbst gehostet (`vendor/leaflet/`), keine Plugins | Kartenbibliothek | 🟡 Mittel |
| Symbole Lucide und Tabler | ✅ Eingebettet (`js/icon_set.js`), keine Abrufe | Popup-Symbole | 🟢 Niedrig |
| **Toolbox** | | | |
| Browser Geolocation API | ✅ Verfügbar (WEB-T4, nur auf Knopfdruck) | Entfernung zum Standort | 🔴 Sehr hoch |
| Sonnenstand | ✅ Eigener Code (`js/sun_logic.js`), keine externe Quelle, keine Bibliothek (SunCalc nicht im Einsatz) | Sonne und Schatten (Route, Layer) | 🟢 Niedrig-Mittel |
| OSM Emergency Tags | 📝 Geplant (setzt Overpass voraus) | Rettungspunkte | 🔴 Sehr hoch |
| Smartphone Sensor APIs | 📝 Geplant (Mobile App) | Mobile Toolbox | 🔴 Sehr hoch |

---

# Zeitstempel und Datenstatus (seit D5)

Die Datenstatus-Leiste (siehe STYLEGUIDE.md, „Datenstatus-Leiste“) zeigt nur Werte, die in den geladenen Daten oder im Ladezustand der Module stehen. Was die Quellen tatsächlich hergeben:

| Quelle (Datei) | Zeitstempel | Bedeutung | In der Leiste |
|---|---|---|---|
| Sperrungen und Hinweise (`data/closures.json`) | `generated` (UTC, ISO 8601), dazu `count` | Zeitpunkt, zu dem die Datei zuletzt geschrieben wurde. Der Workflow läuft alle 3 Stunden, schreibt aber nur bei geänderten Einträgen oder wenn die Datei älter als 24 Stunden ist (`HEARTBEAT_HOURS` in `scripts/fetch_closures.py`). `generated` ist damit der **Datenstand** (letzte Änderung oder Bestätigung), nicht der Zeitpunkt der letzten Abfrage. Ein Abrufzeitpunkt wird nicht gespeichert. | Anzahl der Einträge und „Stand“; gelb, wenn `generated` älter als 48 Stunden ist (doppelte Heartbeat-Zeit, Hinweis auf stehende Pipeline) |
| Lawinenlage (`data/avalanche/<quelle>.json`) | `bulletins[].publication_time` (vom Lawinenwarndienst), `validity_period`; zusätzlich `generated` | `publication_time` und `validity_period` stammen vom Warndienst und sind belastbar. `generated` ist nur Änderung oder Wochen-Heartbeat (`HEARTBEAT_DAYS` = 7 in `scripts/fetch_avalanche.py`) und sagt nichts über die Aktualität des Berichts. `index.json` hat keinen Zeitstempel. | Veröffentlichung des neuesten gültigen Berichts; ohne gültigen Bericht „Kein aktueller Bericht · zuletzt <Datum>“ (gelb). Die Daten laden erst beim ersten Einblenden der Ebene, vorher steht „wird beim Einblenden geladen“ |
| Schutzgebiete (`data/protected_areas_alps.geojson`) | **keiner** | Die geladene Datei ist eine FeatureCollection ohne Zeitfeld (nur `features`, `wildlife_*`, `rule_texts`). `data/protected_areas.json` hat zwar `generated`, ist aber die Rohdatei der Abfrage, wird von der App nicht geladen und ist nicht der Stand der GeoJSON. Das Commit-Datum ist im Browser nicht verfügbar. | nur die Anzahl der Gebiete; **kein** Datum (nichts simuliert) |
| Wetter (Open-Meteo, Live-Abruf) | `current.time` in der Antwort | Zeitpunkt der aktuellen Werte in Ortszeit des abgefragten Punkts. Die Abfrage ist punktbezogen (Kartenmitte, Klick, Standort) und wird bei jeder neuen Abfrage aktualisiert. | „Stand HH:MM“ aus `current.time`; „nicht abrufbar“ (grau) bei Fehler |
| Wetter entlang der Route (Open-Meteo, Live-Abruf, seit RI10a) | `current.time` je Stützpunkt | Wie oben, aber für höchstens 6 Stützpunkte der geöffneten Route in **einer** Abfrage (kommagetrennte Koordinaten, Antwort als Liste). Die Koordinaten werden vor dem Abruf auf zwei Nachkommastellen (rund 1 km) gerundet; es gehen nur diese Punkte an Open-Meteo, nie der Streckenverlauf. Der Abruf geschieht erst auf Knopfdruck („Wetter laden“, RI10b), nie automatisch. Zwischenspeicher je Punkt und Stunde (UTC) nur für die Sitzung. Parameter wie in der Wetterkarte, aber `forecast_days=1`. | Stand je Stützpunkt aus `current.time`; „nicht abrufbar“ je Stützpunkt bei Fehler |

Nicht dargestellt, weil keine belastbare Grundlage existiert:

- „Aktualisiert vor X Min.“: Es gibt nirgends einen gespeicherten Abrufzeitpunkt, nur den Datenstand.
- Ein Datum für die Schutzgebiete: `scripts/build_geojson.py` schreibt kein `generated`-Feld in die GeoJSON.
- Kartenkacheln (OpenStreetMap, OpenTopoMap): kein Status außer der bestehenden Warnung bei Ladefehlern.

---

# Performance (Messung 10.12.2026, Paket PF-1)

**Methode.** `app.html` der veröffentlichten Seite (`https://purple-lettuce.github.io/Bergbedingungen/app.html`, Stand `main` nach PR #119) mit dem CDP-Client (`scripts/cdp_client.py`) in Edge ohne Zwischenspeicher, je Profil drei Läufe mit frischem Profil, Median. Die Zahlen stammen aus der Navigation-Timing-, Paint-, LCP- und Layout-Shift-Schnittstelle der Seite und aus den Netzwerkereignissen von CDP (komprimierte Größen). Profile: **Desktop** 1350 × 900, 10 Mbit/s, 40 ms Laufzeit, keine CPU-Drosselung; **Mobil** 390 × 844, Gerätepixelverhältnis 3, Touch-Emulation, CPU 4-fach gedrosselt, 1,6 Mbit/s, 150 ms Laufzeit (entspricht „Slow 4G“ von Lighthouse). Ausgangsansicht: Standardkarte (OpenStreetMap), Standard-Layer, kein Zustand im Speicher des Browsers. Echte Kartenkacheln und Dienste, also schwankt der Netzanteil; die drei Läufe liegen bei Desktop und Mobil innerhalb von etwa 10 %. Lighthouse wurde nicht verwendet (nicht installiert, keine Abhängigkeit); Gesamtblockierzeit und Interaktionszeiten sind nicht gemessen.

| Kennzahl | Desktop | Mobil (gedrosselt) |
|---|---|---|
| Erste Darstellung (FCP) | 0,50 s | 1,3 s |
| Größte Darstellung (LCP, jeweils eine Kartenkachel) | 1,7 s | 6,0 s |
| DOMContentLoaded | 0,9 s | 3,9 s |
| Load-Ereignis | 2,0 s | 6,0 s |
| Layout-Verschiebung (CLS) | 0,010 | 0,033 |
| Anfragen insgesamt | 126 (28 Kartenkacheln) | 107 (9 Kartenkacheln) |
| Übertragen (komprimiert) | 6,0 MB eigene Seite + 0,9 MB Kacheln | 6,0 MB eigene Seite + 0,3 MB Kacheln |
| Schutzgebiete (`data/protected_areas_alps.geojson`) fertig | 6,8 s | 34,8 s |
| Sperrungen (`data/closures.json`) fertig | 0,5 s | 2,1 s |
| Letztes Skriptmodul geladen | 0,9 s | 3,4 s |

**Gewicht der eigenen Seite** (komprimiert, Gzip von GitHub Pages; entpackt in Klammern): zwei Datendateien 5,76 MB (21,7 MB), davon Schutzgebiete 4,59 MB (16,6 MB, Verhältnis 28 %) und Sperrungen 1,18 MB (5,1 MB, 23 %); 86 Skriptmodule aus `js/` 0,27 MB (0,63 MB); Leaflet 0,04 MB (0,15 MB), Schrift 0,05 MB, `style.css` 19 kB (78 kB); Dokument 4 kB. Die Datendateien sind 96 % der übertragenen Bytes. Externe Dienste beim Start: OpenStreetMap-Kacheln, ein Aufruf bei Open-Meteo und einer bei GeoSphere (zusammen unter 5 kB). `Cache-Control` von GitHub Pages ist `max-age=600`.

**Beobachtungen** (Ursachen sind Vermutungen, bis ein Folgepaket sie misst):
- Beide Datendateien blockieren das Load-Ereignis nicht, aber die Schutzgebiete erscheinen mobil erst nach 35 s; bei Desktop nach 7 s. Bei langsamer Verbindung ist das die längste Wartezeit der Seite.
- Mobil beginnt die erste Kartenkachel erst bei 3,7 s (nach dem letzten Skriptmodul bei 3,4 s) und ist bei 5,6 s fertig; in dieser Zeit läuft der Abruf der 5,8 MB. Der LCP hängt damit an der Skriptkette (86 einzeln geladene Module, auch solche, die erst bei einer Funktion gebraucht werden) und vermutlich an der Konkurrenz um die Bandbreite.
- Hohe Entpackgröße (21,7 MB) belastet Speicher und Rechenzeit auf dem Handy zusätzlich; die Parse- und Zeichenzeit der GeoJSON ist hier nicht getrennt gemessen.
- Layout-Verschiebung ist unkritisch (unter 0,1).

Folgepakete: PF-2 (Datenmenge der Schutzgebiete und Sperrungen) und PF-3 (Startreihenfolge und Skriptkette), beide unten gemessen.

## Performance nach PF-2 (Messung 10.12.2026)

**Maßnahme:** Geometrie der Schutzgebiete und der Sperrungen vereinfacht (Toleranz 3 m, 5 Nachkommastellen; Verfahren, Grenzen und Fläche in [METHODEN.md](METHODEN.md), Abschnitt „Datenmenge der Anzeigedaten“). Eigenschaften, Lizenz (CC0 1.0, Digitize the Planet e.V.) und Quellenangabe sind unverändert. Die Schutzgebietsdatei hat danach 6,7 statt 16,6 MB (entpackt), 280 439 statt 716 770 Stützpunkte; Sperrungen 2,0 statt 5,1 MB (entpackt).

**Methode.** Wie PF-1 (CDP-Client, Edge, ohne Zwischenspeicher, frisches Profil, drei Läufe, Profile Desktop und Mobil mit Drosselung), aber gegen einen lokalen Server mit Gzip (Stufe 6) statt gegen GitHub Pages; vorher (Stand `main` nach PR #120) und nachher am selben Tag mit demselben Server, damit der Vergleich nur die Daten ändert. Die Zeiten sind deshalb nicht mit der Tabelle oben vergleichbar (Gzip-Stufe, Kachelserver, Reihenfolge der Antworten). Kartenkacheln kommen von OpenStreetMap. Zeiten sind Mediane, in Sekunden seit Beginn der Navigation.

| Kennzahl | Desktop vorher | Desktop nachher | Mobil vorher | Mobil nachher |
|---|---|---|---|---|
| Übertragen von der eigenen Seite | 6,48 MB | 2,70 MB (−58 %) | 6,48 MB | 2,70 MB (−58 %) |
| Schutzgebiete (komprimiert) | 4,82 MB | 1,80 MB | 4,82 MB | 1,80 MB |
| Sperrungen (komprimiert) | 1,29 MB | 0,52 MB | 1,29 MB | 0,52 MB |
| Schutzgebiete fertig | 7,6 s | 3,9 s | 37,6 s | 18,2 s |
| Sperrungen fertig | 4,4 s | 2,7 s | 19,5 s | 11,7 s |
| LCP | 2,1 s | 1,9 s | 6,8 s | 6,8 s |
| Load | 2,2 s | 1,9 s | 6,8 s | 6,8 s |
| DOMContentLoaded | 1,4 s | 1,1 s | 4,7 s | 4,7 s |

**Ergebnis und Grenze.** Die Datenmenge sinkt um 58 %, die Schutzgebiete erscheinen mobil nach 18 statt 38 s. LCP und Load ändern sich mobil nicht: Sie hängen an der Skriptkette (PF-3), nicht an den Daten. 18 s bis zu den Schutzgebieten auf Slow 4G sind weiter lang; ein weiterer Schritt wäre Aufteilung in Kacheln mit Nachladen im Kartenausschnitt (als eigenes Paket, falls nach PF-3 die Wartezeit der Schutzgebiete weiter stört). `data/closures.json` wird bei jedem Lauf des Workflows `update-data.yml` neu erzeugt und ist erst nach dem nächsten Lauf nach dem Merge vereinfacht; die Zahlen oben beruhen auf einer gleichwertigen Umrechnung der bisherigen Datei.

## Performance nach PF-3 (Messung 10.12.2026)

**Ursachen (getrennt gemessen, mobil gedrosselt).** Die Karte (`js/map.js`) wurde erst ausgewertet, nachdem alle 86 Skriptmodule geladen waren: ES-Module werden zuerst als ganzer Baum geladen (mehrere Ebenen von Importen, je Ebene mindestens eine Laufzeit von 150 ms), erst dann läuft das erste Modul. Deshalb begann die erste Kartenkachel bei 4,7 s, obwohl das letzte Modul schon bei 4,3 s da war. Danach läuft der Abruf der Daten gegen die Kacheln. Die Bandbreite allein erklärt den LCP nicht: Ohne die Skriptkette liegt die erste Kachel bei 1,5 s und die letzte bei 3,9 s.

**Maßnahmen.** (1) `js/app.js` importiert nur noch `map.js` und `start_logic.js` und lädt den Rest über `import()` aus dem neuen `js/start.js`; die Karte entsteht damit nach zwei statt 86 Modulen. (2) `app.html` lädt `map.js`, `html.js` und `start_logic.js` vorab (`modulepreload`), damit der Baum von `app.js` nicht Ebene für Ebene geholt wird. (3) Schutzgebiete und Sperrungen werden erst abgerufen, wenn die Basiskarte ihr Ereignis `load` meldet (alle sichtbaren Kacheln geladen oder fehlgeschlagen), spätestens nach 4 s (`whenFirstPaint` in `js/start_logic.js`). Das Ereignis wird in `app.js` angemeldet, weil die Kacheln oft vor `start.js` fertig sind. Kein Build-Schritt, keine neue Abhängigkeit; Verhalten der Anwendung unverändert (Pflichtlauf).

**Methode.** Wie bei PF-2 (CDP-Client, Edge, ohne Zwischenspeicher, frisches Profil, drei Läufe, Mediane, lokaler Server mit Gzip Stufe 6, Profile Desktop und Mobil mit Drosselung, Kacheln von OpenStreetMap), vorher (`main` nach PR #121) und nachher am selben Tag. Zeiten in Sekunden seit Beginn der Navigation; „Start Daten“ ist der Beginn des Abrufs der Schutzgebiete.

| Kennzahl | Desktop vorher | Desktop nachher | Mobil vorher | Mobil nachher |
|---|---|---|---|---|
| Erste Kartenkachel angefragt | 1,2 s | 0,35 s | 4,7 s | 1,5 s |
| LCP | 1,9 s | 1,2 s | 6,9 s | 3,9 s |
| Load | 2,0 s | 1,2 s | 6,9 s | 3,9 s |
| DOMContentLoaded | 1,2 s | 0,35 s | 4,8 s | 1,5 s |
| Letztes Skriptmodul geladen | 1,1 s | 1,6 s | 4,3 s | 5,4 s |
| Start Daten | 1,1 s | 1,6 s | 4,3 s | 5,8 s |
| Schutzgebiete fertig | 4,7 s | 4,5 s | 22,1 s | 21,6 s |
| Sperrungen fertig | 4,2 s | 4,1 s | 19,4 s | 18,9 s |

**Verworfene Varianten (mobil, drei Läufe, LCP).** Alle 86 Module vorab laden (`modulepreload` für die ganze Liste): 5,8 s, schlechter, weil die Module die Kacheln und `map.js` um die Bandbreite verdrängen (erste Kachel bei 3,9 s). `start.js` erst nach dem ersten Kartenbild laden: 3,7 s, aber die Oberfläche (Seitenleiste, Layer, Suche) wäre bis 6,6 s ohne Funktion; 0,2 s besserer LCP rechtfertigen das nicht. Nur die Trennung ohne Vorabladen: 4,2 s.

**Ergebnis und Grenze.** Mobil sinken LCP und Load von 6,9 auf 3,9 s, die Karte ist bei 1,5 statt 4,7 s angefragt; die Zeit bis zu den Schutzgebieten ändert sich nicht (21,6 s), weil der Abruf zwar später beginnt, aber ohne Konkurrenz der Kacheln läuft. Die letzten Skriptmodule kommen mobil eine Sekunde später (5,4 statt 4,3 s), weil die Kacheln jetzt zuerst Bandbreite bekommen; die Oberfläche der Seitenleiste ist ab dann bedienbar. Die Restzeit des LCP (etwa 2,4 s ab erster Kachel) ist die Übertragung der Kacheln selbst. Planer, Sonne und Schatten und Höhenprofil erst bei Gebrauch zu laden (dynamisches `import()` in `route.js`) ist nicht umgesetzt: Es betrifft Initialisierung und Tests der Routenblöcke, und die Skriptbytes sind mit 0,27 MB komprimiert klein gegen die Kacheln; nach den Messungen oben bringt auch das Weglassen aller Module höchstens die 0,2 s der Variante ohne Oberfläche. Die Wartezeit auf die Schutzgebiete (Übertragung 1,8 MB plus Verarbeitung von 6,7 MB bei vierfacher CPU-Drosselung) bleibt; ein Nachladen im Kartenausschnitt wäre ein eigenes Paket.


---

# 1. WETTER & UNWETTERWARNUNGEN

### Open-Meteo (🌍 im Einsatz)

| Eigenschaft | Wert |
|---|---|
| **URL** | `https://api.open-meteo.com/v1/forecast` (Projekt: https://open-meteo.com/) |
| **Beschreibung** | Wettervorhersage-Schnittstelle mit vielen Modellen; ohne Angabe wählt Open-Meteo je Ort das beste Modell („best match“, in den Alpen meist ECMWF oder ICON mit 9 bis 11 km Gitter) |
| **Abruf** | Direkt aus dem Browser, ohne Schlüssel (`js/weather_api.js`, genutzt von `js/weather.js` und `js/route_weather.js`). Eine Abfrage kann mehrere Orte enthalten (kommagetrennt, Antwort als Liste) |
| **Felder** | `current`: `temperature_2m`, `apparent_temperature`, `precipitation`, `wind_speed_10m`, `wind_gusts_10m`, `weather_code`; `hourly`: `freezing_level_height` (Nullgradgrenze zur aktuellen Stunde; bei Abfragen mit dem GeoSphere-Modell stattdessen `snowfall_height`, die Schneefallgrenze in Metern, und die Nullgradgrenze aus einer Zusatzabfrage, siehe Modellwahl); `daily`: `weather_code`, `temperature_2m_max`, `temperature_2m_min`, `precipitation_sum`, `wind_gusts_10m_max`; `wind_speed_unit=kmh`, `timezone=auto`, `forecast_days` 4 (Wetterkarte) bzw. 1 (Route) |
| **Modellwahl** | Liegen alle Punkte im Gebiet des GeoSphere-Modells (42,98 bis 51,82 °N, 5,49 bis 22,1 °E), fragt die App `models=geosphere_seamless` ab (siehe GeoSphere Austria). Sonst und bei Fehler des Modells: Standard von Open-Meteo. **Zusatzabfrage (WX-1):** Bei einer Abfrage mit dem Modell folgt eine zweite Abfrage derselben vierstellig gerundeten Punkte ohne `models`, ohne `current` und ohne `daily`, nur `hourly=freezing_level_height&timezone=auto&forecast_days=N`; ihre Nullgradgrenze gilt für die Stunde des aktuellen Werts der ersten Abfrage. Scheitert sie (HTTP-Fehler, Netzfehler, falsche Anzahl, fehlender Wert), bleibt das Wetter und die Nullgradgrenze steht als „–“; es gibt keinen Rückfall. Ohne Modell (Standardmodell) entfällt sie, die Nullgradgrenze kommt aus der Hauptabfrage |
| **Stündliche Felder und Zeitraum (Recherche 07.12.2026, Dokumentation von Open-Meteo; gemessen für TV-4 am 11.12.2026)** | Stündlich verfügbar laut Dokumentation: Strahlung (`shortwave_radiation`, `direct_radiation`, `direct_normal_irradiance`, `diffuse_radiation`; Mittel der vorangehenden Stunde, je mit Variante `_instant`), Bewölkung (`cloud_cover`, `cloud_cover_low`, `cloud_cover_mid`, `cloud_cover_high`), `precipitation`, `snowfall`, `snow_depth`, `freezing_level_height`, `temperature_2m`, `apparent_temperature`, Wind (`wind_speed_10m`, `wind_gusts_10m`), `weather_code`, `is_day`, `uv_index`. Zeitraum: `forecast_days` höchstens 16, `past_days` bis 92, feiner mit `start_date` und `end_date`. Variablen und Länge hängen vom Modell ab. **C-LAEF** (`geosphere_claef_austria`, `geosphere_seamless`): 1 km, stündlich, alle 3 Stunden aktualisiert, etwa 60 Stunden, in `geosphere_seamless` danach ECMWF IFS (9 km) bis 15 Tage; nativ nur die Globalstrahlung, die direkte Strahlung entsteht über ein Trennmodell (Razo, Müller, Witwer), DNI und die Varianten `_instant` folgen aus der Sonnengeometrie; keine Nullgradgrenze (Dokumentation nennt eine Schneefallgrenze); Schneefall aus dem Wasseräquivalent mit festem Faktor umgerechnet. Der Open-Meteo-Parameter `elevation` (Höhenkorrektur der Temperatur): Prüfung E26 siehe die nächste Zeile |
| **Stündliche Abfrage zur Tourzeit (TV-4, Messung 11.12.2026, 10 Orte bei Innsbruck, 24 Stunden, `timeformat=unixtime`, `timezone=Europe/Vienna`)** | `js/weather_api.js` `fetchHourly`: `start_date` und `end_date` für den Tourtag. Hauptabfrage mit `models=geosphere_seamless`: `temperature_2m`, `apparent_temperature`, `precipitation`, `snowfall`, `cloud_cover`, `cloud_cover_low`, `wind_speed_10m`, `wind_gusts_10m`, `weather_code`, `direct_normal_irradiance`, `diffuse_radiation`, `shortwave_radiation`, `is_day`, `snowfall_height`; alle diese Felder lieferten für den 12.12.2026 alle 24 Werte. **Zusatzabfrage ohne `models`** (Standardmodell, dieselben gerundeten Punkte): `freezing_level_height`, `uv_index`, `uv_index_clear_sky`. **Verfügbarkeit des UV-Index:** `geosphere_seamless` liefert `uv_index` und `uv_index_clear_sky` nicht (0 von 24 Werten, ebenso `freezing_level_height`), das Standardmodell liefert alle 24. **`snowfall_height`** liefert das GeoSphere-Modell für den 12.12.2026 (24 Werte), für den 21.12. (+10 Tage) und für den 12.10.2026 (vor 60 Tagen) keinen Wert (0 von 24). **Datenfenster:** Am 11.12.2026 lehnte Open-Meteo `start_date` 2027-01-01 mit „out of allowed range from 2026-09-09 to 2026-12-26“ ab, das sind 93 Tage zurück und 15 Tage voraus; die App nimmt vorsichtig 92 Tage zurück und 15 Tage voraus (`WINDOW_PAST_DAYS`, `WINDOW_FUTURE_DAYS`). Das Standardmodell reicht damit einen Tag kürzer als die 16 Tage der Roadmap (16 Tage `forecast_days` zählen den heutigen Tag mit). Rückwirkend (12.10.2026) lieferte `geosphere_seamless` alle Hauptfelder. **Antwortgröße:** 29,2 kB (GeoSphere-Modell mit allen Feldern) und 29,3 kB (Standardmodell mit allen Feldern) für 10 Orte und 24 Stunden, je Abfrage; mehrtägige Touren wachsen entsprechend |
| **Höhenumrechnung `elevation` (Prüfung E26 für TV-4, 11.12.2026)** | Vergleich der Lufttemperatur von sieben Stationen des GeoSphere-Messnetzes TAWES (`tawes-v1-10min`, Parameter `TL`, Wert zur vollen Stunde UTC, Lizenz CC BY 4.0, Quelle: GeoSphere Austria) mit `temperature_2m` von `geosphere_seamless` zu den Stationskoordinaten, 04. bis 10.12.2026 (bis zu 168 Stunden je Station), einmal ohne und einmal mit `elevation=<Stationshöhe>`. Bias und mittlerer absoluter Fehler (MAE) in K, ohne / mit: Innsbruck Universität 578 m (Modellhöhe 580 m) −0,27 / 0,64 gegen −0,27 / 0,64; Hungerburg 920 m (921 m) 0,55 / 0,86 gegen 0,60 / 0,89; Rastlboden 1204 m (1217 m) 0,49 / 0,94 gegen 0,54 / 0,96; Hötting Alm 1566 m (1617 m) −1,90 / 2,11 gegen −1,54 / 1,90; Obergurgl 1941 m (1924 m) 0,21 / 1,05 gegen 0,11 / 1,03; Patscherkofel 2251 m (2240 m) −1,96 / 2,03 gegen −2,00 / 2,06; Brunnenkogel 3437 m (3378 m) −1,21 / 1,35 gegen −1,56 / 1,62; der Pitztaler Gletscher (2864 m) lieferte keine Werte. **Ergebnis:** Das 1-km-Gitter des C-LAEF liegt an diesen Stationen höchstens 59 m neben der Stationshöhe; die Umrechnung ändert die Werte um weniger als 0,4 K und liegt nur bei 2 von 7 Stationen näher an der Messung (Hötting Alm, Obergurgl), bei einer gleich (Innsbruck Universität) und bei vier schlechter (Hungerburg, Rastlboden, Patscherkofel, Brunnenkogel). Sie ist nicht nachweislich näher an der Messung und wird deshalb **nicht gezeigt**: Die Anzeige nennt Modellwerte mit Routenhöhe und Modellhöhe nebeneinander. Grenzen: eine Woche mit einer Wetterlage, ein Modell, Stationen mit kleiner Höhendifferenz zum Gitter; für Punkte mit großem Abstand zur Gitterhöhe (Grat über einem Tal) belegt die Messung nichts, das Skript wurde danach gelöscht |
| **Datenschutz** | Wetterkarte: Koordinaten auf vier Nachkommastellen gerundet; Route: auf zwei Nachkommastellen, höchstens 6 Stützpunkte (mit gesetzter Tourzeit höchstens 10 und zusätzlich das Datum der Tour, nie die Startzeit), nur auf Knopfdruck (siehe „Zeitstempel und Datenstatus“) |
| **Lizenzsituation** | Nutzung kostenlos nur für nicht kommerzielle Zwecke (laut Open-Meteo, Recherche UX10, 03.12.2026). Lizenz der Daten im Projekt nicht dokumentiert. Namensnennung „Open-Meteo“ mit Link in der Fußzeile von `app.html` |
| **Priorität** | 🔴 Sehr hoch |
| **Status** | ✅ Produktiv |

### Open-Meteo Geocoding (🌍 im Einsatz seit UX12)

| Eigenschaft | Wert |
|---|---|
| **URL** | `https://geocoding-api.open-meteo.com/v1/search?name=<Text>&count=8&language=de&format=json` (Dokumentation: https://open-meteo.com/en/docs/geocoding-api) |
| **Beschreibung** | Ortssuche über GeoNames-Daten: Orte, Berge und Verwaltungseinheiten mit Name, Koordinaten, Höhe, Land und Verwaltungsebenen |
| **Abruf** | Direkt aus dem Browser, ohne Schlüssel, nur nach Eingabe im Wetter-Panel des Header-Menüs (ab 2 Zeichen, 300 ms nach der letzten Eingabe, ein laufender Abruf wird beim nächsten abgebrochen). Verarbeitung: `js/geocode_logic.js` (rein, getestet), Oberfläche: `js/weather_menu.js` |
| **Felder** | `results[]`: `id`, `name`, `latitude`, `longitude`, `elevation`, `admin1`, `admin2`, `country`; ohne Treffer fehlt `results` ganz |
| **Datenschutz** | Der eingegebene Suchtext geht an Open-Meteo (derselbe Anbieter wie beim Wetter); das Panel sagt es in einer Zeile. Es werden keine Koordinaten des Nutzers übertragen, der Text wird nicht gespeichert |
| **Lizenzsituation** | Wie die Open-Meteo-Schnittstellen (kostenlos für nicht kommerzielle Nutzung, laut Open-Meteo); GeoNames-Daten unter CC BY 4.0. Namensnennung „Open-Meteo“ in der Fußzeile von `app.html`; die Lizenzfrage fällt unter PUB-1 |
| **Entscheidung** | Gewählt, weil derselbe Anbieter wie das Wetter, ohne Schlüssel und mit Browserzugriff; verworfen vorerst: Nominatim (nach der Nutzungsrichtlinie, hier nicht neu geprüft: höchstens 1 Abfrage je Sekunde und keine Vervollständigung beim Tippen). Die globale Suche (SUCH-2: Gipfel, Adressen) bleibt zurückgestellt |
| **Offen** | Messung gegen den echten Dienst im Browser (Antwortzeit, CORS, Treffer für Gipfel wie „Großglockner“, „Zugspitze“); aus dem Arbeitsrechner nicht erreichbar |
| **Status** | ✅ Produktiv, ungeprüft gegen den echten Dienst |

### GeoSphere Austria (🇦🇹 im Einsatz: C-LAEF über Open-Meteo, Nowcast direkt)

| Eigenschaft | Wert |
|---|---|
| **URL** | Data Hub: https://data.hub.geosphere.at/ · Nowcast: `https://dataset.api.hub.geosphere.at/v1/timeseries/forecast/nowcast-v1-15min-1km` |
| **Beschreibung** | Datenportal von GeoSphere Austria (Beobachtungen, Klima, Vorhersagemodelle, Nowcast). **Keine Warnungsquelle:** Der Data Hub liefert keine Warnungstexte |
| **Fachlicher Nutzen** | Feineres Gebirgswetter (1 km statt 9 bis 11 km), Niederschlag der nächsten 3 Stunden |
| **Lizenzsituation** | CC BY 4.0 ✅; Namensnennung „Datenquelle: GeoSphere Austria - https://data.hub.geosphere.at“ (steht in der Fußzeile) |
| **Priorität** | 🔴 Sehr hoch |
| **Roadmap-Phase** | Phase 2 (Wetterintegration) |
| **Zugeordnete Module** | Wetter, Punktinfo, Wetter entlang der Route |
| **Status** | 🟡 Produktiv mit Einschränkungen (UX10a, UX10b; siehe unten) |

**Belegte Eigenschaften (Recherche UX10, 03.12.2026, Messung 04.12.2026):**

| Eigenschaft | Befund | Beleg |
|---|---|---|
| Modelle | **C-LAEF** (Ensemble-Modell, deterministischer Lauf) `nwp-v2-1h-1km`, 1 km, stündlich, 60 h, Update alle 3 h; Vorgänger AROME 2,5 km (`nwp-v1-1h-2500m`) ist veraltet, bei Open-Meteo seit 04.11.2026 eingestellt; `nwp-v2-1h-2500m` ebenfalls veraltet, Nachfolger `nwp-v2-1h-1km` (am 24.08.2026 eingeführt, ersetzt ihn Anfang 2027) | Data Hub, Open-Meteo, Changelog |
| Gebiet | `nwp-v2`: 42,98 bis 51,82 °N, 5,49 bis 22,1 °E (Alpen und Umland), also auch Schweiz, Südtirol und Bayern | Data Hub |
| Nowcast | `nowcast-v1-15min-1km`: 15 min, 3 h voraus, 1 km, Update alle 15 min; nur Österreich (45,5 bis 49,48 °N, 8,1 bis 17,74 °E); Temperatur, Niederschlag, Wind, Feuchte | Data Hub |
| Lizenz | Frei zugängliche Daten **CC BY 4.0**; Haftungsausschluss (Nutzung auf eigenes Risiko), Verbot rechtswidriger oder diskriminierender Anwendungen; österreichisches Recht, nur die deutsche Fassung bindend | Data Hub „Legal“ |
| Zugang | REST ohne Konto für offene Datensätze (Anmeldung nur für eingeschränkte). Der Nowcast-Abruf aus dem Browser gelingt ohne Schlüssel (Test 03.12.2026) | Dokumentation, Test |
| Grenzen | 5 Anfragen je Sekunde, **240 je Stunde** (HTTP 429, Kopfzeilen `x-ratelimit-remaining-hour`); Anfragegröße Parameter × Zeitschritte × Orte höchstens 1 Mio. Werte (JSON) | Dokumentation „Request Limit“ |
| Stabilität | Vorhersagemodus der API ist **„prerelease“**: kann sich inkompatibel ändern; neue Datensätze erscheinen mit neuen Namen (v1, v2) | Dokumentation „Modes“ |
| CORS | `Access-Control-Allow-Origin: *` für Metadaten und Nowcast, geprüft für die Herkunft GitHub Pages und für 127.0.0.1 (Browser-Messung 04.12.2026) | ✅ belegt |
| Über Open-Meteo | Dasselbe C-LAEF-Modell steht bei Open-Meteo als `models=geosphere_claef_austria` und `geosphere_seamless` (C-LAEF, danach ECMWF bis 15 Tage) zur Verfügung: gleiche Schnittstelle, gleiche Felder, außerhalb des Gebiets ECMWF | Open-Meteo |

**UX10a — Wetter aus C-LAEF über Open-Meteo (`js/weather_api.js`):**
- Für Punkte im Modellgebiet (alle Punkte der Abfrage) fragt die App `models=geosphere_seamless` ab. Lehnt Open-Meteo das ab oder ist die Antwort ohne aktuelle Werte, folgt ein zweiter Versuch ohne Modell (Quelle dann Open-Meteo). Der Rückfall greift nur bei Abruffehlern, nicht bei leeren Einzelfeldern.
- Die Quelle steht in der Wetterkarte und im Popup („GeoSphere Austria (C-LAEF, 1 km) über Open-Meteo“), bei Rückfall mit Grund („Open-Meteo (GeoSphere-Modell nicht verfügbar: …)“) und als Warnung in der Konsole.
- Beobachtet: 03.12.2026 Rückfall auf Open-Meteo (Ursache nicht ermittelt); 04.12.2026 erneut zeitweise Rückfall (HTTP 500, Ursache nicht ermittelt) sowie Antworten mit Modell in Innsbruck, Zillertal und Zürich.
- **Befund Nullgradgrenze (04.12.2026), behoben mit WX-1 (Entscheidung E29, 10.12.2026):** `freezing_level_height` ist bei `geosphere_seamless` für alle Stunden leer (Open-Meteo liefert `null`). Die Nullgradgrenze fehlte daher im GeoSphere-Wetter, im Punktinfo und in der Routen-Wetteransicht.
- **Messung 09.12.2026 (durch den Nutzer, Innsbruck 47.2654 / 11.3948, `forecast_days=1`, `timezone=auto`, 24 Stunden):** (1) `models=geosphere_seamless`: `freezing_level_height` für alle 24 Stunden `null` (Einheit in `hourly_units`: „undefined“), `snowfall_height` für alle 24 Stunden vorhanden, 410 bis 1.060 m (Einheit „m“). (2) `models=geosphere_seamless,best_match`: dieselben Werte; zusätzlich liefert das Standardmodell beide Felder (Nullgradgrenze 1.290 bis 1.510 m, Schneefallgrenze 480 bis 1.120 m). Alle stündlichen Felder tragen dann ein Suffix (`freezing_level_height_geosphere_seamless`, `freezing_level_height_best_match`, …), der `current`-Block bleibt ohne Suffix; welches Modell die aktuellen Werte liefert, ist in der Antwort nicht erkennbar. Die Abfrage der App fragt mehr Felder ab als diese Messung (nur `current=temperature_2m`); die Größe der vollständigen App-Abfragen ist nicht gemessen.
- **Entscheidung (a):** Die Modellliste scheidet aus (Zuordnung der aktuellen Werte zum Modell unklar, Auswertung müsste für Suffixe umgebaut werden, Antwort größer). Gewählt ist die Zusatzabfrage nur für `freezing_level_height`. **Antwortgrößen** (ein Ort, 24 Stunden, nur diese Felder, nach der Form der gemessenen Antworten berechnet, ohne Kompression): Modell allein 1.241 Bytes, Modellliste 1.824 Bytes (+47 %), Zusatzabfrage allein 938 Bytes. Die App sendet demnach je Wetterabfrage im Modellgebiet eine Abfrage mehr (bei „Wetter entlang der Route“ für alle Stützpunkte in einer Abfrage); in der Hauptabfrage mit Modell steht `snowfall_height` anstelle von `freezing_level_height`, ihre Größe ändert sich dadurch kaum (nicht gemessen).
- **Schneefallgrenze (b):** `snowfall_height` des C-LAEF steht in Wetterkarte, Punktinfo und Routen-Wetter als eigene Zeile „Schneefallgrenze“, nur beim GeoSphere-Modell, auf 10 m gerundet, nie als Nullgradgrenze. Die Dokumentation von Open-Meteo gibt sie in Metern über dem Meeresspiegel an. Dass das Standardmodell die Variable auch liefert (Messung oben), wird nicht angezeigt: Der Auftrag von WX-1 verlangt die Schneefallgrenze des C-LAEF als eigenen Wert.
- **Quellenzeile (c):** „GeoSphere Austria (C-LAEF, 1 km) über Open-Meteo; Nullgradgrenze: Standardmodell Open-Meteo“ in Wetterkarte, Punktinfo und Routen-Wetter. Beim Routen-Wetter nennt die Zeile alle gelieferten Modelle (C-LAEF, Standardmodell, Rückfall mit Grund), mehrere durch „ · “ getrennt. Steht die Nullgradgrenze als „–“, entfällt der Zusatz.
- **Ursache der Rückfälle (d):** 03.12.2026 Rückfall auf Open-Meteo, 04.12.2026 zeitweise Rückfall mit HTTP 500. Die Ursache lässt sich nicht ermitteln: Für den 03.12. wurde der Grund damals nicht festgehalten, für den 04.12. ist nur der Statuscode bekannt (HTTP 500 ist ein Serverfehler auf Seiten von Open-Meteo), und die Seite „Model Updates“ von Open-Meteo (Recherche 09.12.2026) nennt keine Störungen oder Ausfälle des GeoSphere-Modells. Seit UX10a steht der Grund bei jedem Rückfall in `fallback`, in der Quellenzeile und in der Konsole; tritt er wieder auf, mit Datum und Grund hier eintragen. Der Live-Test (`--live`) prüft, ob das Modell antwortet.
- Stand der Umsetzung: Die Auswertung der Zusatzabfrage ist mit gespeicherten Antworten vom 09.12.2026 getestet; gegen den echten Dienst lief sie bei der Umsetzung nicht (Umgebung ohne Zugriff auf Open-Meteo), das übernimmt der Live-Test `scripts/test_live_route_weather.html`.
- Fachlicher Unterschied zu „best match“: C-LAEF hat 1 km statt 9 bis 11 km und bildet Täler und Höhenlagen feiner ab. Wie viel besser die Werte in den Alpen sind, ist nicht gemessen.

**UX10b — Nowcast direkt vom Data Hub (`js/nowcast_api.js`):**
- Abfrage `parameters=rr`, `output_format=geojson`, Punkt auf zwei Nachkommastellen gerundet, nur in Österreich; 4 s Zeitgrenze, 5 Minuten Zwischenspeicher je 1-km-Zelle (höchstens 30 Einträge), 10 Minuten Pause nach HTTP 429.
- Parameter `rr` bestätigt (Test 03.12.2026). Einheit: Annahme mm je 15-Minuten-Schritt (nicht belegt); ab 0,1 mm gilt ein Schritt als nass.
- **Antwortzeit (Messung 04.12.2026):** 4 bis über 60 s. Die App bricht nach 4 s ab; dann erscheint keine Nowcast-Zeile, das Wetter bleibt vollständig. Das Wetter wartet nie auf den Nowcast. Ein Fehlschlag jeder Art ergibt keine Anzeige, nie eine falsche Zahl.
- **Datenschutz:** Der gerundete Klickpunkt (nur Österreich) geht zusätzlich direkt an GeoSphere Austria. Das Wetter entlang der Route fragt nur Open-Meteo an, keinen Nowcast.

**Voraussetzungen der Nutzung:** Die Anwendung bleibt nicht kommerziell (Open-Meteo verlangt sonst eine Lizenz); bei einer Veröffentlichung Namensnennung beider Quellen (steht in der Fußzeile).

**Nicht im Einsatz:** Wetterwarnungen und eine Wetterrisiko-Bewertung (der Data Hub liefert keine Warnungstexte; eine Warnungsquelle ist nicht festgelegt).

### Meteostat

| Eigenschaft | Wert |
|---|---|
| **URL** | https://meteostat.net/ |
| **Beschreibung** | Historische Wetterdaten-Plattform |
| **Fachlicher Nutzen** | Historische Wetterdaten, Niederschlagsverlauf, Steinschlag-/Murenerkennung |
| **Geplanter Einsatz** | Indikatoren für Steinschlag/Muren |
| **Lizenzsituation** | Nicht geprüft (frühere Fassungen dieses Dokuments nannten widersprüchlich „Open Data (kostenlos)“ und „CC0“, beides unbelegt) |
| **Priorität** | 🟡 Mittel-Hoch |
| **Roadmap-Phase** | Phase 3 (Gefahrenmodellierung) |
| **Zugeordnete Module** | Geländeanalyse, Alpine Risk Engine |
| **Status** | 📝 Geplant, kein Code |
| **Abhängigkeiten** | DEM (für Murensimulation) |

---

# 2. GELÄNDEMODELLE & TOPOGRAPHIE

### Höhenquellen: Einsatz und Kandidaten (RI11, Entscheidung E7)

Quellenentscheidung E7 (bestätigt 26.11.2026): Copernicus GLO-30 über OpenTopography als alpenweite Quelle, swissALTI3D 2 m als Regionsquelle Schweiz, BEV als nachrangige Qualitätsstufe für Österreich, AWS Terrain Tiles als Ausweichlösung. Der GeoTIFF-Leser `js/dem_tiff.js` liest gekachelte und gestreifte Dateien, unkomprimiert und Deflate; BigTIFF und LZW meldet er als „nicht unterstützt“ (dann springen die Terrain Tiles ein). Die swissALTI3D-Kacheln (LZW) liest ein eigener Leser in `js/slope_reference_logic.js`.

| Quelle | Art, Auflösung | Abdeckung | Lizenz, Namensnennung | Status und Messungen |
|---|---|---|---|---|
| **Copernicus GLO-30 bei OpenTopography** (S3-kompatibler Bucket `opentopography.s3.sdsc.edu`, Pfad `/raster/COP30/COP30_hh/`) | DSM, 30 m | global | Copernicus-GLO-30-Lizenz mit Haftungshinweis bei Weitergabe; Zitierhinweis DOI 10.5069/G9028PQB; Version DGED 2023_1, seit 23.07.2024 direkt von ESA (laut Anbieterseite, 26.11.2026). Haftungshinweis und DOI stehen in der Fußzeile von `app.html`. Nutzungsbedingungen von OpenTopography: im Projekt nicht dokumentiert | ✅ **Im Einsatz seit RI12** (`js/dem.js`, `js/dem_logic.js`): Höhen für Routenprofil, Steigung (RI13a: 3x3-Fenster, 30 m Schritt), Exposition (RI14a) und Punktinfo (UX4a, mit Hinweis auf Modellhöhe). Aus dem Browser gemessen: `https://opentopography.s3.sdsc.edu/raster/COP30/COP30_hh/Copernicus_DSM_10_N47_00_E012_00_DEM.tif` liefert 200 und 206 mit CORS, 57,4 MB je 1°-Kachel. Kachelung, Kompression und Übersichtsstufen der echten Datei sind nicht im Browser geprüft |
| AWS Terrain Tiles (Terrarium-PNG, `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/`) | gemischt, bis ca. 10 m; App nutzt Zoom 12 (ca. 26 m je Pixel auf 47° Breite) | global | mehrere Namensnennungen, u. a. DGM Österreich CC BY 3.0 AT; Anbieterhinweis „für EC2 gedacht“; Nennung „AWS Terrain Tiles“ in der Fußzeile | ✅ **Rückfall** (E7). Abruf aus dem Browser gemessen: funktioniert (Zoom 10: PNG 153 KB, GeoTIFF 257 KB je Kachel); UX7d: Holen 300–400 ms kalt, 40 ms aus dem Cache |
| **swisstopo swissALTI3D** | DTM, 0,5 m / 2 m | Schweiz | Open Government Data seit 01.03.2021: freie Nutzung auch kommerziell, Quellenangabe Pflicht, bei übermäßiger Nutzung kann der Zugang eingeschränkt werden (swisstopo-Nutzungsbedingungen, 26.11.2026). Quellenangabe in der App: „swisstopo swissALTI3D“ | ✅ **Im Einsatz (2-m-Fassung)** für die Layer Hangneigung Schweiz (CT-3a) und Sonne und Schatten Schweiz (CT-3b); Abruf siehe nächster Abschnitt. Gemessen 26.11.2026: 0,5 m 2,72 MB je km², 2 m 177 KB je km² (Kachelabruf mit Range), GeoTIFF cloud-optimized, LV95 |
| BEV ALS DTM (Kachelschema `https://data.bev.gv.at/download/ALS/DTM/<Stichtag>/ALS_DTM_CRS3035RES50000mN<N>E<E>.tif`) | DTM, 1 m, BigTIFF, EPSG:3035, 50-km-Kacheln (55 Kacheln) | Österreich | CC BY 4.0 (Standardlizenz laut Metadatensatz, Stichtag 15.09.2025), Namensnennung BEV | ⏸ Nicht im Einsatz (siehe „Höhendaten Österreich“). Gemessen 26.11.2026: 200 und 206, CORS funktioniert, aber **8,09 GB je 50-km-Kachel**; BigTIFF wird von `js/dem_tiff.js` nicht gelesen |
| Copernicus DEM GLO-30 / GLO-90 (COG auf AWS) | DSM, 30 m / 90 m | global | frei nutzbar, Namensnennung nach Anbietertext | Nicht verwendet: Direktabruf aus dem Browser nicht möglich (CORS fehlt, gemessen 17. und 26.11.2026); 42 MB je 1°-Kachel |
| Open-Meteo Elevation API | Punkthöhen, 90 m | global | wie Open-Meteo | Nicht verwendet: nur Einzelhöhen, nicht für das Geländemodell |
| **Mapterhorn** (`https://tiles.mapterhorn.com/{z}/{x}/{y}.webp`, TileJSON `https://tiles.mapterhorn.com/tilejson.json`; PMTiles-Archive unter `https://download.mapterhorn.com/`) | DTM aus offenen Quellen, Terrarium-Kodierung (wie die AWS Terrain Tiles), WebP **verlustfrei** (`VP8L`), 512 px, Web-Mercator. Österreich: BEV „Digitales Geländehöhenmodell (ALS-DGM) – Höhenraster“ 1 m, dazu Länderdaten Kärnten, Salzburg, Oberösterreich (je 1 m) und Burgenland (5 m); Schweiz: swissALTI3D 0,5 m; Bayern DGM1 1 m; Bozen 2,5 m; Trentino 5 m; Slowenien 1 m; sonst Copernicus GLO-30 | global, fein in großen Teilen Europas | Mapterhorn vergibt keine eigene Lizenz; es gilt die Lizenz je Quelle (BEV und Länder Österreich CC BY 4.0, swissALTI3D Open Government Data, Bozen CC0, Trentino CC BY 2.5, GLO-30 Copernicus-Lizenz). Liste mit Lizenz-PDFs: `https://download.mapterhorn.com/attribution.json` (151 Quellen). Laut FAQ (10.12.2026) kommerziell und nicht kommerziell nutzbar nach den Quelllizenzen, Zwischenspeichern erlaubt, keine Ratenbegrenzung, keine Zusage zur Verfügbarkeit; Code BSD-3; Betrieb auf Cloudflare R2, gefördert über NLnet (NGI0 Core) | 🔬 **Recherche 10.12.2026, nicht angebunden** (Paket AT-1). Gemessen bei Innsbruck (47,269 N, 11,404 O) mit `Origin: https://purple-lettuce.github.io`: Zoom 12 bis 16 liefern 200 mit `Access-Control-Allow-Origin: *` und `Cache-Control: public, max-age=604800`, Zoom 17 liefert 404. Größe je Kachel: Zoom 12 106 KB, 13 87 KB, 14 73 KB, 15 69 KB, 16 61 KB; Zoom 10 171 KB. Pixelgröße auf 47° Breite: Zoom 14 etwa 3,3 m, Zoom 16 etwa 0,8 m. Nicht geprüft: Höhenwerte gegen die BEV-Originaldaten, Genauigkeit der Hangneigung (HN-1), Verhalten von `createImageBitmap` bei WebP |

Die frühere Angabe „Austrian DEM 10 m, CC BY 4.0“ war nicht belegt: Das 10-m-DGM (geoland) stammt aus einem älteren Projekt unter CC BY 3.0 AT und ist durch die BEV-Daten ersetzt (RI11, 17.11.2026).

### swissALTI3D: Abruf durch die Layer Hangneigung und Sonne und Schatten Schweiz (CT-3a, CT-3b)

- **Format:** 2 m, GeoTIFF, LZW, CORS `*` (`data.geo.admin.ch`). Seit 05.12.2026 Höhenquelle des Layers Hangneigung Schweiz (CT-3a), davor Referenz der Prüfung HN-1. Seit CT-3b nutzt der Layer Sonne und Schatten Schweiz dieselben Kacheln (gemeinsamer Abruf und Zwischenspeicher); die Kacheln werden blockweise (256 m) erst bei Bedarf entpackt.
- **Anfragen** (nur solange ein Layer eingeschaltet ist und ab Zoomstufe 15): (a) Kachelliste (STAC) je 5-km-Block: GET `https://data.geo.admin.ch/api/stac/v0.9/collections/ch.swisstopo.swissalti3d/items?bbox=<west>,<süd>,<ost>,<nord>&limit=100` (JSON, klein; je Kachel die neueste Ausgabe, Jahr wechselt je Kachel, 2019 bis 2023 beobachtet); (b) Kacheln: GET `https://data.geo.admin.ch/ch.swisstopo.swissalti3d/swissalti3d_<Jahr>_<E>-<N>/swissalti3d_<Jahr>_<E>-<N>_2_2056_5728.tif` (1 km², etwa 1,1 bis 1,2 MB, 500 x 500 Zellen zu 2 m).
- **Mengen:** Desktop (1440 x 900) Zoom 15 etwa 30 Kacheln (etwa 35 MB, 9 bis 10 s), Zoom 14 etwa 100 Kacheln (24 s); mobil (390 px) Zoom 15 etwa 12 Kacheln. Zwischenspeicher im Arbeitsspeicher (64 Kacheln), kein Dauerspeicher.
- **Gebiet:** Außerhalb eines groben Rechtecks um die Schweiz (45,80 bis 47,85 N, 5,90 bis 10,60 O) erfolgt keine Anfrage.
- **Datenschutz:** swisstopo erhält IP-Adresse und die Rechtecke der angefragten Kacheln (Kartenausschnitt), keine Cookies, keine Nutzerdaten.
- **Lizenz und Grenzen:** Open Government Data, Quellenangabe „swisstopo swissALTI3D“ in Kartenquelle, Fußzeile und Legende. Dienstverfügbarkeit nicht zugesichert; bei Ausfall zeigt der Layer „Höhendaten nicht abrufbar“.

### Hangneigung: Messungen (UX7d 03.12.2026, HN-1 05.12.2026)

Verfahren und Prüfung im Detail: [METHODEN.md](METHODEN.md), Abschnitte „Hangneigung entlang der Route (RI13)“ und „Kartenlayer Hangneigung und Sonne und Schatten Schweiz (CT-3a, CT-3b)“.

| Punkt | Stand |
|---|---|
| Verfahren | Neigung im Browser aus Höhenrastern (Horn-Verfahren, `js/slope_logic.js`), Klassen ab 30° |
| Referenz | swisstopo „Hangneigung ab 30°“ (`ch.swisstopo.hangneigung-ueber_30`, Open Government Data) für die Schweiz. Abfrage über „identify“ nicht möglich („No GeoTable“), Vergleich über das Pixel der WMTS-Kachel |
| Messung 1 (03.12.2026, AWS Terrain Tiles) | Höhenkacheln per CORS lesbar; Holen 300–400 ms (kalt) bzw. 40 ms (Cache), Rechnen ca. 60 ms je Kachel. Vergleich an 8 Punkten: 5 stimmen überein (Eiger-Nordwand und vier flache Punkte); Bernina-Flanke unterschätzt (16° statt über 30°, Glättung durch 26-m-Zellen), Matterhorn-Nordseite überschätzt (35° gegen „nicht über 30°“); der Punkt „Engadin Talboden“ liegt vermutlich am Hang (Koordinate nicht überprüft). Fazit: für Übersicht brauchbar, als Lawinenhinweis zu grob |
| Messung 3 (03.12.2026, Zoom 12/13/14) | je 6 von 9 Punkten, immer dieselben drei Abweichungen; feinere Zoomstufen helfen nicht, weil die Quelldaten etwa 10 m auflösen |
| HN-1 (05.12.2026) | Hangneigung gegen swissALTI3D (2 m) an 5472 Punkten in 16 Schweizer Kacheln geprüft, Freigabeschwelle mit fünf Bedingungen ab 30°. AWS Terrain Tiles und Copernicus GLO-30 bestehen nicht (Recall 0,52 bzw. 0,65, Fläche 0,63 bzw. 0,76 der Referenz). Eine 2-m-Quelle mit Fenster 20 m oder kleiner besteht (Recall 0,84, Präzision 0,90, Kappa 0,80). Messseite `scripts/spike_hangneigung_ref.html`, Logik `js/slope_reference_logic.js`, Tests `scripts/test_slope_reference_logic.html` |
| CT-3a (05.12.2026) | Layer Hangneigung Schweiz mit swissALTI3D 2 m, Fenster 20 m; Vergleich mit swisstopo „Hangneigung ab 30°“ bei Zoom 15: Recall 0,96 bis 0,97, Präzision 0,91 bis 0,96 |
| Fachliche Grenzen | Zellgröße 26 bis 30 m (Terrain Tiles, Copernicus) glättet Rinnen und Kanten (lawinenrelevante Hänge werden eher unterschätzt); Oberflächenmodell (Copernicus): Wald und Gebäude erscheinen steiler. Hangneigung ist **keine Lawinenlage** und wird nicht so benannt |
| Lizenz abgeleiteter Darstellung | swissALTI3D: Open Government Data, Ableitungen mit Quellenangabe zulässig. Terrain Tiles und Copernicus: für eine daraus berechnete Kartenebene nicht abschließend geklärt (Terrain Tiles tragen mehrere Namensnennungen, u. a. DGM Österreich CC BY 3.0 AT; Copernicus verlangt eine Quellenangabe in der Art „Contains modified Copernicus … data“, Wortlaut nicht geprüft). Ein Kartenlayer aus diesen Quellen ist nicht gebaut |

### Höhendaten Österreich (Recherche und Messung 03.12.2026, Paket AT-1)

Status: Keine österreichische Höhenquelle im Einsatz. Lizenz des BEV-Rasters 5 m nicht bestätigt (Metadatensatz CC BY 4.0, Produktblatt ohne Lizenzangabe, verweist auf UrhG und BEV-Bedingungen). Messseite für AT-1: `scripts/spike_hangneigung_at.html`. Koordinatensysteme und Quellen: [METHODEN.md](METHODEN.md), Abschnitt „Höhendaten Österreich (BEV)“.

| Quelle | Auflösung, Zugang | Lizenz | Befund |
|---|---|---|---|
| BEV Digitales Geländehöhenmodell, Höhenraster 5 m (`EL.GridCoverage_R5`) | 5 m, ganz Österreich, photogrammetrisch, Stand 2020, nicht mehr aktualisiert. Download `https://data.bev.gv.at/download/DGM/Hoehenraster/DGM_R5.tif` (COG, 20 GB, EPSG:31287); öffentlicher WMS `https://data.bev.gv.at/geoserver/INSdataEL/wms` (EPSG:31287, laut Fähigkeitenabruf auch 3857) | CC BY 4.0 laut Metadatensatz; Produktblatt ohne Lizenz; WMS: `Fees NONE`, `AccessConstraints NONE`; Wortlaut der Namensnennung nicht angegeben | WMS und WCS per CORS erreichbar, liefern aber **keine Höhenwerte**: WMS als `image/geotiff`/`image/tiff` nur 8-Bit-Bilder (gestylt), 16-Bit-PNG nicht unterstützt; WCS 1.0.0 und 2.0.1 liefern Fehler, keine Abdeckungen aufgelistet (Messung 2, 03.12.2026). Nutzbar bliebe nur das direkte Lesen der COG-Datei mit eigener Umrechnung aus EPSG:31287 |
| BEV ALS DTM 1 m (Laserscan) | Kacheln zu 50 km, EPSG:3035, BigTIFF, 8 GB je Kachel, Schema `https://data.bev.gv.at/download/ALS/DTM/20250915/ALS_DTM_CRS3035RES50000mN<N>E<E>.tif` (Innsbruck: `N2650000E4400000`); CORS und Range gemessen. Der WMS `EL-ALS-DTM` verlangt eine **Registrierung** (wsa.bev.gv.at) und scheidet für eine freie Ebene aus | CC BY 4.0 (Standardlizenz laut Metadaten) | feinste Daten; Kompression und Übersichtsstufen nicht geprüft; für ganz Österreich nicht in einem statischen Webauftritt auslieferbar; vorgesehen als Referenz der Messung in AT-1 |
| Land Tirol Laserscan (DGM/DOM bis 50 cm) | Download je Blatt (GeoTIFF), landesweit als GeoTIFF, WCS ohne Kachelraster (Adresse auf der Seite nicht genannt) | „frei und kostenlos“; Open-Data-Bedingungen des Landes: CC BY 4.0, Namensnennung „Datenquelle: Land Tirol - data.tirol.gv.at“, Hinweis an opendata@tirol.gv.at, wo Anwendungen mit den Daten zu finden sind; ob die Laserscandaten darunter fallen, ist nicht belegt | nur Tirol; Lizenz und Dienst nicht bestätigt |
| geoland DGM 10 m (alte Länder-Zusammenstellung) | 10 m | CC BY 3.0 AT | durch das BEV-Raster ersetzt, nicht weiter verfolgt |

### Land Cover / Geländebedeckung (🔬 Recherche 16.11.2026)

Angaben aus den Produktseiten der Anbieter; nichts abgerufen oder angebunden. Status: Recherche, keine Quelle entschieden (Entscheidung E15 offen).

| Quelle | Inhalt und Auflösung | Abdeckung | Lizenz und Zugang (laut Produktseite) | Einschätzung |
|---|---|---|---|---|
| **ESA WorldCover** 2020 (v100) und 2021 (v200), Sentinel-1/-2 | 10 m, 11 Klassen (u. a. Baumbedeckung, Strauchland, Grünland, vegetationsarm, Schnee und Eis, Gewässer, Feuchtgebiet, Moos und Flechten) | global | CC BY 4.0; öffentlich auf AWS (`esa-worldcover`, eu-central-1, ohne Anmeldung), STAC-Endpunkt, Kachel-Downloads. Änderungen 2020 → 2021 nicht als echte Veränderung lesen (andere Algorithmusversion) | Hauptkandidat: einheitlich für alle Alpenländer, klare Lizenz |
| **CLC+ Backbone 2021** (Copernicus Land Monitoring Service) | 10 m, EPSG:3035, 11 Klassen (u. a. Nadel- und Laubbäume, niedrigwüchsige Gehölze, krautig, vegetationsarm, Schnee und Eis) | EEA38 | frei und offen nach Copernicus-Datenpolitik; Quellenangabe Pflicht. GeoTIFF (rund 7 GB) oder Download-API, WMS vorhanden. Zielgenauigkeit 90 % | Hauptkandidat (trennt Nadel- und Laubwald); Abruf ohne Backend wegen Dateigröße ungeklärt |
| Copernicus HRL Tree Cover Density | 10 m, jährlich ab 2018, Baumbedeckung in Prozent | paneuropäisch | Lizenz auf der Produktseite nicht genannt | Ergänzung für die Waldgrenze |
| CORINE Land Cover 2018 | 100 m, Mindestkartierfläche 25 ha, 44 Klassen | Europa | frei und offen (Copernicus-Datenpolitik) | zu grob für Routen, nur Vergleich |
| BEV Land Cover (Österreich), swissTLM3D und Arealstatistik (Schweiz) | 20 cm (BEV) bzw. Vektor | national | BEV: Lizenz auf der Seite nicht genannt; Schweiz: offene Verwaltungsdaten, im Einzelfall | Ländermodule, nachrangig |
| **ETH Global Canopy Height 2020** (Lang et al. 2023, Sentinel-2 mit GEDI-Lidar als Training) | 10 m, **Kronenhöhe** mit Unsicherheitsschicht | global | CC BY 4.0 „frei, ohne Nutzungsbeschränkung“, Zitierpflicht (Datensatz und Aufsatz, Nature Ecology & Evolution) laut Produktseite (07.12.2026); Verteilung über Google Earth Engine, ESRI Living Atlas und eine Kachelübersicht, DOI 10.3929/ethz-b-000609802; ob Cloud-optimierte Dateien und CORS vorliegen, ist nicht belegt; Genauigkeit im Gebirge nicht angegeben | Kandidat für die Baumhöhe der Waldbeschattung (RI15k); Abruf und Qualität in RI15a zu prüfen |

Für die Waldbeschattung zählt außer der Bedeckung die **Baumhöhe** (Schattenlänge = Baumhöhe geteilt durch den Tangens der Sonnenhöhe). Möglich sind eine Kronenhöhenkarte wie die obige oder die Differenz aus Oberflächen- und Geländemodell, wo beide offen vorliegen (Österreich: in AT-1 zu prüfen). Stand 07.12.2026: nichts abgerufen oder angebunden.

---

# 3. SCHUTZGEBIETE & REGELN

### Digitize The Planet (DTP) — Schutzgebiete

| Eigenschaft | Wert |
|---|---|
| **URL** | Website https://digitizetheplanet.org/ · Plattform https://platform.digitizetheplanet.org/ · API https://platform.digitizetheplanet.org/api/v2/ (Dokumentation https://platform.digitizetheplanet.org/en/api/docs/) |
| **Beschreibung** | Schutzgebietsdatenbank mit Regeln und Schutzgütern |
| **Fachlicher Nutzen** | Schutzgebiete (Nationalpark, Naturschutzgebiet, Wildruhezone, Winterruhezone u. a.) mit Regeln und Wildlife |
| **Lizenzsituation** | Für die Schutzgebietsdaten im Projekt **nicht geklärt** (Nutzungsbedingungen, Veröffentlichungsrechte, Kartenintegration und Namensnennung nicht dokumentiert; die Fußzeile nennt DTP nur für Sperrungen und Hinweise) |
| **Priorität** | 🔴 Sehr hoch |
| **Roadmap-Phase** | Phase 1 (Grundlagen) |
| **Zugeordnete Module** | Schutzgebiete, Popups, Entlang der Route, Alpine Risk Engine |
| **Status** | ✅ Produktiv |
| **Aktualisierungsintervall der Quelle** | unbekannt |

**Aktualisierung:** GitHub Action „Schutzgebiete aktualisieren“ (`.github/workflows/update-protected-areas.yml`), nur manuell („Run workflow“), Zeitgrenze 180 min. Ablauf: Tests (`scripts/test_fetch_wildlife.py`, `scripts/test_build_geojson.py`) → `scripts/fetch_wildlife.py` (Wildlife-Namen) → `scripts/fetch_protected_area_details_v2.py` (Details je Schutzgebiet, liest `data/protected_areas.json`, schreibt die nicht eingecheckte Zwischendatei `data/protected_areas_alps.json`) → `scripts/build_geojson.py` (optional `--wildlife-key`) → Commit von `data/wildlife_entities.json`, `data/wildlife_probe.json`, `data/protected_areas_alps.geojson`. Die Ausgangsliste `data/protected_areas.json` und `data/protected_area_categories.json` schreibt `scripts/fetch_protected_areas.py` (in keinem Workflow, manuell; Stand der Datei: 21.10.2026).

**Verwendete Daten:**
- Schutzgebiete: UUID, Name, Kategorie, Beschreibung, Geometrie
- Wildlife: Verknüpfungen Schutzgebiet → Schutzgut (`protected_entity_id`) über `GET /wildlife` (`id` = Verknüpfung, `protected_area_uuid`, `protected_entity_id`). Die `id` eines Wildlife-Eintrags in den Gebietsdetails ist die Verknüpfungs-ID. Namen und Art der Schutzgüter (`type`: `FAUNA`, `FLORA`, `HABITAT`) über `GET /protected-entities` (8079 Einträge, alle 564 benötigten aufgelöst). Nur Namen, die die API zusammen mit der Kennung liefert; keine eigenen Zuordnungstabellen (`scripts/wildlife_lookup.py`)
- Regeln: ausgeschriebener Regeltext der API (`text_de`, sonst `text`, sonst `text_en`); Regeln ohne Text werden weggelassen

**Lokale Dateien:** `data/protected_areas_alps.geojson` (von der App geladen), `data/wildlife_entities.json`, `data/wildlife_probe.json`, `data/protected_areas.json` (Rohliste), `data/protected_area_categories.json`

**Verwendung im Projekt:** Schutzgebietslayer, Popups (Wildlife, Regeln), Entlang der Route, Befund-Zusammenfassung

**Details:** [WILDLIFE_ANALYSE.md](WILDLIFE_ANALYSE.md) (Tiernamen-Auflösung, Prüfung an echten Daten, Grenzen; Abschnitt 7)

### Digitize The Planet (DTP) — Sperrungen und Hinweise (Closures)

| Eigenschaft | Wert |
|---|---|
| **API** | `https://platform.digitizetheplanet.org/api/v2/closures-and-notices` (Standardliste und `?fields=uuid,name,type,geometry`, über die UUID zusammengeführt), dazu `/activities` (Namen der Aktivitäten) |
| **Beschreibung** | Wege- und Gebietssperrungen sowie Hinweise mit Zeiträumen und Aktivitäten |
| **Fachlicher Nutzen** | Sperrungen, Wegsperren, Einschränkungen |
| **Lizenzsituation** | **CC0 1.0**, Namensnennung „Digitize the Planet e.V.“ (belegt in `scripts/fetch_closures.py`, in `data/closures.json` als `license`/`attribution`, README und Fußzeile von `app.html`). Die Einzeldatensätze haben ein eigenes Feld `license`, das beim Abruf verworfen wird |
| **Priorität** | 🟡 Mittel |
| **Status** | ✅ Produktiv |
| **Aktualisierung** | GitHub Action „Sperrungen aktualisieren“ (`.github/workflows/update-data.yml`), automatisch alle 3 Stunden (cron `17 */3 * * *`) und manuell; schreibt nur bei Änderung oder nach 24 Stunden (Heartbeat) |
| **Abruf** | `scripts/fetch_closures.py`: User-Agent mit Projektlink, 0,3 s Pause zwischen Seiten, bis 4 Versuche; Einträge ohne Geometrie werden übersprungen; ohne Einträge bleibt die alte Datei stehen |
| **Felder** | Felder der API außer `name_sl`, `created_at`, `source_id`, `license`; Geometrie auf 5 Nachkommastellen (ca. 1 m) gerundet, ergänzt um `bbox` und `centroid`; Dateikopf `generated`, `source`, `license`, `attribution`, `count`, `activities` |
| **Lokale Datei** | `data/closures.json` (von der App geladen, `js/closures.js`) |
| **Verwendung** | Sperrungslayer, Popups, Liste in der Seitenleiste, Entlang der Route, Befund-Zusammenfassung |

---

# 4. INFRASTRUKTUR & WEGE

### OpenStreetMap — Overpass API (🌍 geplant)

| Eigenschaft | Wert |
|---|---|
| **URL** | https://wiki.openstreetmap.org/wiki/Overpass_API |
| **Test-Tool** | https://overpass-turbo.eu/ |
| **Beschreibung** | Globales Vektordatennetz mit Wegen, Hütten, Infrastruktur |
| **Fachlicher Nutzen** | Wegschwierigkeit (sac_scale), Oberflächentyp, alpine Infrastruktur, Hütten, Trinkwasser, Klettersteige |
| **Relevante Tags** | sac_scale, trail_visibility, surface, tourism=alpine_hut, amenity=shelter, natural=spring, amenity=drinking_water, emergency=*, highway=via_ferrata |
| **Lizenzsituation** | ODbL 1.0 ✅ |
| **Priorität** | 🔴 Sehr hoch |
| **Roadmap-Phase** | Phase 1 (Grundlagen) |
| **Zugeordnete Module** | Infrastruktur, GPX Analyse, Alpine Risk Engine |
| **Status** | 📝 Geplant, kein Code im Repository (OSM-Kacheln als Basiskarte und OSM-Daten über die Routingdienste sind im Einsatz, siehe dort) |
| **Notizen** | Datenqualität variabel nach Region |

### Routingdienste BRouter und OSRM (Tourenplaner TP-1, 🌍 im Einsatz)

| Eigenschaft | Wert |
|---|---|
| **URL** | BRouter: `https://brouter.de/brouter?lonlats=lon,lat|lon,lat&profile=hiking-mountain&alternativeidx=0&format=geojson` (Projekt: https://brouter.de/, Quelltext https://github.com/abrensch/brouter); Ersatz: OSRM der FOSSGIS `https://routing.openstreetmap.de/routed-foot/route/v1/foot/lon,lat;lon,lat?overview=full&geometries=geojson&steps=false` (Nutzungsbedingungen: https://routing.openstreetmap.de/about.html) |
| **Beschreibung** | Routing zwischen zwei gesetzten Punkten auf OpenStreetMap-Wegen. BRouter ist ein Open-Source-Router mit dem Profil `hiking-mountain` (Bergwanderwege, meidet Straßen) und liefert je Punkt eine Höhe (SRTM-basiert) mit; der OSRM-Dienst der FOSSGIS (Profil `foot`) springt ein, wenn BRouter nicht antwortet, keine Daten für den Bereich hat oder keinen Weg findet; er liefert keine Höhen (dann aus dem Höhenmodell, RI12) |
| **Fachlicher Nutzen** | Tourenplaner: Route per Klick planen, Abschnitte auf Wegen statt Luftlinie; die fertige Route läuft durch dieselbe Auswertung wie eine GPX-Datei |
| **Antwort** | BRouter: GeoJSON `FeatureCollection` mit einer `LineString` (Koordinaten `[lon, lat, ele]`) und `properties` (`track-length`, `filtered ascend`, `plain-ascend`, `total-time`, `messages`); Fehler als Klartext mit Status 400 oder 500 (z. B. `datafile W30_N20.rd5 not found`, `no track found`). OSRM: JSON mit `code` (`Ok`, `NoRoute`, `NoSegment`), `routes[0].geometry.coordinates`, `distance` |
| **Gemessen (05.12.2026)** | Beide antworten aus dem Browser mit `Access-Control-Allow-Origin: *`; BRouter Igls–Patscherkofel in unter einer Sekunde; Punkt im Atlantik: Status 400 „datafile … not found“ |
| **Lizenzsituation** | Daten: OpenStreetMap-Mitwirkende, ODbL 1.0 ✅ (Namensnennung in der Fußzeile). BRouter: MIT; brouter.de ist ein Community-Server ohne Schlüssel und ohne Garantie. FOSSGIS: freie Nutzung in angemessenem Umfang, keine Massenabfragen, Namensnennung |
| **Datenschutz** | Es gehen nur die beiden Endpunkte eines Abschnitts (6 Nachkommastellen) an den Dienst, nie eine Datei, nie die fertige Route; nur im Modus „Routing auf Wegen“ und nur bei Bedarf (Zwischenspeicher je Abschnitt in der Sitzung; „Weiter planen“ übernimmt die Abschnitte einer gespeicherten Route ohne neuen Abruf). Die FOSSGIS protokolliert jede Anfrage (Nutzungsbedingungen); das steht im Hinweis des Planers. Entscheidung E19 in [ROADMAP.md](ROADMAP.md) (Paket TP-1) |
| **Nutzungsbedingungen (geprüft 06.12.2026)** | FOSSGIS (routing.openstreetmap.de/about.html, Volltext auf fossgis.de): höchstens eine Anfrage je Sekunde, kein Scraping und keine starke Nutzung, gültiger User-Agent und Referrer (der Browser sendet beides), Namensnennung und Link „fix the map“ (in Fußzeile und Planer). brouter.de: keine Nutzungsregeln veröffentlicht, Server von der FOSSGIS finanziert. Umsetzung: Warteschlange mit höchstens 2 gleichzeitigen Abrufen, Mindestabstand 250 ms (BRouter) bzw. 1,1 s (OSRM) |
| **Grenzen** | Abschnitte über 100 km gehen nicht an den Dienst; Zeitüberschreitung 20 s (Antwort und Inhalt); höchstens 60 Wegpunkte je Route; nur das Profil `hiking-mountain` bzw. `foot`, keine Wahl des Profils in der Oberfläche; Lastverhalten des Community-Servers bei vielen Nutzern nicht bekannt |
| **Priorität** | 🟠 Hoch |
| **Roadmap-Phase** | Phase 1 (Grundlagen), Arbeitspaket TP-1 |
| **Zugeordnete Module** | GPX Analyse, Tourenplaner |
| **Status** | ✅ Umgesetzt (`js/routing_api.js`, Tests `scripts/test_routing_api.html`); Methode: [METHODEN.md](METHODEN.md), Abschnitt Tourenplaner |

### Tirol Data Hub (🇦🇹 regional)

| Eigenschaft | Wert |
|---|---|
| **URL** | https://www.datahub.tirol/leistungen/datenkatalog |
| **Beschreibung** | Open Data Portal des Landes Tirol |
| **Potenziale** | Sperrungen, Forstwege, Infrastruktur, Rettungspunkte, Wildnis-Daten |
| **Geplanter Einsatz** | Infrastruktur-Verfeinerung, Wildlife, Schutzgebiete |
| **Lizenzsituation** | laut Portal meist CC BY 4.0; je Datensatz nicht geprüft |
| **Priorität** | 🟡 Mittel |
| **Roadmap-Phase** | Phase 3 (Gefahrenmodellierung) |
| **Status** | 🔬 Recherche, kein Datensatz ausgewählt |

---

# 5. LAWINENLAGE & SCHNEE

Alle Lawinenquellen werden serverseitig von einer GitHub Action geholt; der Browser fragt keinen Lawinenwarndienst direkt ab. Test mit aktuellen Berichten im Browser bestanden am 04.12.2026 (LA-1): Euregio 90 Regionen, SLF 133 Regionen mit Bericht, Kärnten 28 Regionen; Popups und Statusleiste ohne Fehler.

**Aktualisierung (alle Quellen gemeinsam):** GitHub Action „Lawinenlage aktualisieren“ (`.github/workflows/update-avalanche.yml`), täglich 07:20 und 16:20 UTC sowie manuell. Vorher laufen `scripts/test_avalanche_model.py`, `scripts/test_fetch_avalanche.py`, `scripts/test_avalanche_framework.py`, `scripts/test_avalanche_austria.py`. Fällt eine Quelle aus, werden die anderen trotzdem gespeichert und der Lauf meldet den Fehler. Dateien ändern sich nur bei neuem Inhalt, spätestens nach 7 Tagen.

### Satellitenschnee: Copernicus High Resolution Snow & Ice (🔬 Recherche 10.12.2026, Paket SNOW-1)

Produkte des Copernicus Land Monitoring Service (CLMS), heute im Copernicus Data Space Ecosystem (CDSE). Nichts angebunden; die Prüfung und die Entscheidungsvorlage stehen in SNOW-1.

| Produkt | Inhalt | Auflösung, Takt | Sensor |
|---|---|---|---|
| FSC (Fractional Snow Cover) | Anteil der Schneebedeckung je Pixel, nur bei wolkenfreier Aufnahme | 20 m, täglich je Überflug | Sentinel-2 |
| GFSC (Gap-filled FSC) | wie FSC, Lücken aus den vorangehenden Tagen gefüllt (Produktname `P7D`) | 60 m, täglich | Sentinel-1 und -2 |
| SWS / WDS (Snow State) | nasser oder trockener Schnee | 60 m, täglich, Hochgebirge | Sentinel-1 |
| Schneephänologie | Dauer der Schneebedeckung | 20 bzw. 60 m, jährlich | Sentinel-1 und -2 |

- **Katalog:** `https://catalogue.dataspace.copernicus.eu/odata/v1/Products` mit `Access-Control-Allow-Origin: *`, ohne Anmeldung. Abfrage am 10.12.2026 für Innsbruck (Kachel T32TPT): `CLMS_WSI_FSC_020m_T32TPT_20261208T101747_S2B_V200` (41,4 MB) und `CLMS_WSI_GFSC_060m_T32TPT_20261209P7D_COMB_V102` (3,7 MB).
- **Download:** `https://download.dataspace.copernicus.eu/odata/v1/Products(<Id>)/$value` antwortet ohne Anmeldung mit 401 („Token not found“). Ein Abruf direkt aus dem Browser ohne Konto ist damit nicht möglich.
- **Kartendienste:** `wms.cryo.land.copernicus.eu` und die Produktseite `land.copernicus.eu/en/products/snow` antworteten am 10.12.2026 mit 503. Der STAC-Katalog des CDSE (`stac.dataspace.copernicus.eu`) führte keine Schnee-Sammlung.
- **Lizenz:** frei und offen nach der Copernicus-Datenpolitik, Quellenangabe Pflicht (Wortlaut in SNOW-1 festzuhalten).
- **Grenzen:** Wolken (FSC), Lückenfüllung über Tage (GFSC), Wald verdeckt den Boden, Aufnahmedatum statt Tourdatum. Eine Beobachtung, keine Prognose.

### Euregio-Lawinenreport (ALBINA) — Tirol, Südtirol, Trentino (🇦🇹🇮🇹 operativ)

| Eigenschaft | Wert |
|---|---|
| **Open-Data-Übersicht** | https://lawinen.report/more/open-data |
| **Bulletin** | https://static.avalanche.report/bulletins/latest/EUREGIO_de_CAAMLv6.json (CAAML v6, deutsch) |
| **Beschreibung** | Gemeinsames Lawinenwarnungssystem der Euregio (Tirol, Südtirol, Trentino) |
| **Fachlicher Nutzen** | Operative Lawinenwarnungen nach Höhenstufe und Exposition |
| **Lizenzsituation** | CC BY 4.0 ✅ |
| **Priorität** | 🔴 Sehr hoch |
| **Roadmap-Phase** | Phase 2 (Wetterintegration) |
| **Zugeordnete Module** | Lawinenlage, Lawinenlage entlang der Route, Alpine Risk Engine |
| **Status** | ✅ Produktiv (Provider `AlbinaProvider`, Kennung `euregio`) |
| **Notizen** | Saisonale Verfügbarkeit (Winter). Die LAWIS-API (lawis.at) wird nicht verwendet |

**Quellen:**

| Quelle | URL | Lizenz |
|---|---|---|
| Bulletin (CAAML v6, deutsch) | https://static.avalanche.report/bulletins/latest/EUREGIO_de_CAAMLv6.json | CC BY 4.0 |
| Bulletin-Archiv | `https://static.avalanche.report/bulletins/{Datum}/{Datum}_EUREGIO_de_CAAMLv6.json` | CC BY 4.0 |
| Mikroregion-Polygone | https://gitlab.com/eaws/eaws-regions (`public/micro-regions/{AT-07,IT-32-BZ,IT-32-TN}_micro-regions.geojson.json`) | CC0 1.0 |
| Symbole, Bezeichnungen, Farben | https://gitlab.com/albina-euregio/albina-website (`public/images/pro/`, `app/i18n/caaml/de.json`); lokal in `vendor/albina/` (Herkunft und Lizenzstand: `vendor/albina/README.md`) | AGPL-3.0, Grafiklizenz nicht geklärt |

Namensnennung: „Lawinenwarndienste Tirol, Südtirol und Trentino (Euregio-Lawinenreport, avalanche.report)“, CC BY 4.0. Sie steht in Legende, Popup, Kartenquellenangabe und Seitenfuß.

**Aktualisierungsintervall der Quelle:** Regelbericht täglich um 17:00 Ortszeit für den Folgetag (beobachtet), bei Bedarf außerplanmäßige Updates. Außerhalb der Wintersaison keine neuen Berichte, `latest` bleibt auf dem letzten Bericht stehen.

**Verwendete Daten:**
- Region (`regionID`, Name), Mikroregion-Polygone
- Gefahrenstufen (1 bis 5, `no_snow`, `no_rating`) mit Höhengrenze (Meter oder Waldgrenze) und Tageszeit
- Lawinenprobleme mit Höhenbereich, Expositionen, Schneedeckenstabilität, Gefahrenstellen, Lawinengröße
- Gültigkeit und Veröffentlichungszeit, außerplanmäßige Berichte
- Texte: Kernaussage, Zusammenfassung, Lawinensituation, Schneedecke, Tendenz, Wetter, Tourenempfehlung, Gefahrenmuster

Der Euregio-Provider übernimmt nur Tirol, Südtirol und Trentino auf Deutsch; weitere Regionen der EUREGIO-Datei werden nicht übernommen. Kärnten kommt über einen eigenen Provider (siehe unten).

**Lokale Dateien:** `data/avalanche/euregio.json`, `data/avalanche/euregio_regions.geojson`

**Erkenntnisse:**
- Ein Bericht liefert je Gefahrenstufe **eine** Höhengrenze (Zahl oder Waldgrenze ohne Wert). Eine echte Höhenaufteilung der Polygone ist nicht möglich, ALBINA färbt selbst nach der höchsten Stufe.
- Die Polygon-Gültigkeit heißt in den Daten `start_date` / `end_date` (nicht `valid_from` / `valid_until` wie im README von eaws-regions).

**Details:** [LAWINENLAGE_ANALYSE.md](LAWINENLAGE_ANALYSE.md)

### SLF Schweiz — CAAML Bulletin (🇨🇭 operativ)

| Eigenschaft | Wert |
|---|---|
| **URL** | `https://aws.slf.ch/api/bulletin/caaml/v4/de/json` |
| **Quelle** | WSL-Institut für Schnee- und Lawinenforschung SLF, https://www.slf.ch, Datenservice: https://www.slf.ch/en/services-and-products/slf-data-service/ (Kontakt data@slf.ch) |
| **Fachlicher Nutzen** | Schweizer Lawinenlage mit Teilstufen (-, =, +) |
| **Lizenzsituation** | CC BY 4.0 ✅ (Bedingungen siehe unten) |
| **Priorität** | 🔴 Sehr hoch |
| **Roadmap-Phase** | Phase 2 (Wetterintegration) |
| **Zugeordnete Module** | Lawinenlage, Lawinenlage entlang der Route, Alpine Risk Engine |
| **Status** | ✅ Produktiv (Provider `SLFProvider`, Kennung `slf`) |

**API-Endpunkte:**

| Zweck | URL |
|---|---|
| Bulletin CAAML v6, V4 (verwendet) | `https://aws.slf.ch/api/bulletin/caaml/v4/{lang}/json` |
| Bulletin V3 (Standardversion) | `https://aws.slf.ch/api/bulletin/caaml/{lang}/json` |
| Bulletin als GeoJSON | `https://aws.slf.ch/api/bulletin/caaml/{lang}/geojson`, `.../caaml/v4/{lang}/geojson` |
| frühere Bulletins | Parameter `?activeAt=<ISO-Zeitpunkt>` |
| Liste veröffentlichter Bulletins | `https://aws.slf.ch/api/bulletin-list/caaml/{lang}/json` |
| Warnregionen (Namen, verwendet) | `https://aws.slf.ch/api/warningregion/warnregionDefinition/current` |
| Warnregionen GeoJSON / KML | `https://aws.slf.ch/api/warningregion/warnregionDefinition/current/geojson`, `.../current/kml` |
| Polygone (verwendet, identisch zur SLF-Geometrie) | https://gitlab.com/eaws/eaws-regions, `public/micro-regions/CH_micro-regions.geojson.json` (CC0 1.0) |
| API-Dokumentation | https://aws.slf.ch/api/bulletin/caaml (OpenAPI), https://aws.slf.ch/api/warningregion/ (Swagger UI) |

Sprachen `de`, `fr`, `it`, `en`, verwendet wird `de`. Keine Anmeldung.

**Lizenz und Pflichten:** CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Verlangt: ein deutlich sichtbarer Verweis auf die Datenquelle (WSL-Institut für Schnee- und Lawinenforschung SLF), bei digitalen Produkten als Link auf www.slf.ch. Weitere Bedingungen: Das Bulletin ist eine sicherheitsrelevante Warnung des Bundes, die Inhalte sind korrekt und aktuell zu halten. Keine Haftung des SLF, kein Bereitschaftsdienst. **Die Schnittstellen sind nicht dafür ausgelegt, Anfragen aus Informationssystemen der Kunden direkt zu bedienen.** Deshalb holt nur die GitHub Action die Daten, der Browser fragt das SLF nie ab. Namensnennung in Legende, Popup, Kartenquellenangabe und Seitenfuß. Eine Anmeldung zur SLF-Mailingliste „Avalanche Bulletin“ (Hinweise zu Änderungen und Unterbrüchen) besteht nicht.

**Aktualisierungsintervall der Quelle:** Regel-Ausgabe täglich 17 Uhr, gültig bis 17 Uhr des Folgetags. Update um 8 Uhr vor allem im Winter, im Sommer und Herbst nur bei starkem Schneefall. Beobachtet: Veröffentlichung 07:00Z, 16:00Z (Winter), 15:00Z (Sommerzeit).

**Verwendete Daten:**
- Region (`CH-<sector_id>`, Name), Polygone
- Gefahrenstufe je Region und Tageszeit mit Teilstufe (`-`, `=`, `+`), **ohne Höhengrenze**
- Lawinenprobleme mit Höhe, Expositionen, eigener Gefahrenstufe, Beschreibung und Kernzonen-Text, Gruppierung nach trockenen und nassen Lawinen
- Gültigkeit, Veröffentlichung, nächste Aktualisierung
- Texte (HTML): Schneedecke, Wetter-Prognose, Wetter-Rückblick, Tendenz

Nicht vorhanden: Zusammenfassung, Lawinengröße, Stabilität, Häufigkeit, Tourenempfehlung.

**Lokale Dateien:** `data/avalanche/slf.json`, `data/avalanche/slf_regions.geojson`

**Unterschiede zu Euregio:** [LAWINENLAGE_ANALYSE.md](LAWINENLAGE_ANALYSE.md), Abschnitt 3

### Lawinenwarndienst Kärnten (🇦🇹 operativ, über avalanche.report)

| Eigenschaft | Wert |
|---|---|
| **URL** | `https://static.avalanche.report/bulletins/latest/AT-02_de_CAAMLv6.json`; Ersatzadressen: `https://static.avalanche.report/bulletins/{Datum}/{Datum}_AT-02_de_CAAMLv6.json` sowie dieselben mit `en` |
| **Quelle** | Lawinenwarndienst Kärnten, https://lawinenwarndienst.ktn.gv.at/ |
| **Lizenzsituation** | CC BY 4.0 wie die übrigen Daten von avalanche.report; Namensnennung „Lawinenwarndienst Kärnten (bereitgestellt über avalanche.report)“ |
| **Technik** | `KaerntenProvider` (Kennung `kaernten`, Basis `FallbackCaamlV6Provider`): probiert die Adressen der Reihe nach (latest, heute, gestern UTC; de, en), die erste mit gültigem Bulletin gilt, die Protokollzeile „Adresse: …“ nennt sie. Die Datei enthält auch Nachbarregionen (Osttirol, Südtirol), der Provider übernimmt nur `AT-02` |
| **Status** | ✅ Produktiv; geprüft 04.12.2026 (28 Regionen) |
| **Lokale Dateien** | `data/avalanche/kaernten.json`, `data/avalanche/kaernten_regions.geojson` |

### Lawinenwarndienste Niederösterreich, Oberösterreich, Salzburg, Steiermark, Vorarlberg (🇦🇹 operativ, über avalanche.report, Provider `oesterreich`)

| Eigenschaft | Wert |
|---|---|
| **URL** | je Bundesland und Tag: `https://static.avalanche.report/eaws_bulletins/{Datum}/{Datum}-{Land}.de.json` mit `{Land}` = `AT-03` (Niederösterreich), `AT-04` (Oberösterreich), `AT-05` (Salzburg), `AT-06` (Steiermark), `AT-08` (Vorarlberg); Verzeichnis: `https://static.avalanche.report/eaws_bulletins/{Datum}/`. Ein `latest/` gibt es dort nicht |
| **Quelle** | die Warndienste der Länder (je Bulletin im Feld `source.provider`: LWD Niederösterreich, Oberösterreich, Salzburg, Steiermark, Vorarlberg), aufbereitet und bereitgestellt von avalanche.report (CAAML v6, Hauptdatum in `customData.ALBINA.mainDate`) |
| **Lizenzsituation** | wie die übrigen Daten von avalanche.report CC BY 4.0 ([Open Data](https://lawinen.report/more/open-data)); die einzelnen Dateien tragen keine eigene Angabe. Für die private Nutzung ohnehin kein Blocker (E27). Namensnennung „Lawinenwarndienste Niederösterreich, Oberösterreich, Salzburg, Steiermark und Vorarlberg (bereitgestellt über avalanche.report)“ |
| **Technik** | `AustriaProvider` (Kennung `oesterreich`, Basis `CaamlV6Provider`, darf leer sein): holt je Bundesland die Datei von morgen (nach der Abendausgabe), sonst heute, sonst gestern (UTC), und führt die Bulletins zu einem Dokument zusammen; die Protokollzeilen „AT-xx: Adresse“ nennen die gewählte Datei. Fällt ein Bundesland aus, erscheint es ohne Bericht (Protokollzeile „WARNUNG“); antwortet kein Bundesland, ist es ein Fehler. Tests: `scripts/test_avalanche_austria.py` |
| **Status** | ✅ Produktiv; geprüft 11.12.2026: 15 Bulletins, 71 Regionen mit Bericht (NÖ 9, OÖ 9, Salzburg 21, Steiermark 23 von 28, Vorarlberg 9); fünf steirische Polygone (`AT-06-13-02`, `AT-06-13-03`, `AT-06-14-01`, `AT-06-14-02`, `AT-06-15-02`) erscheinen als „kein Bericht“, weil der Warndienst sie in den Bulletins nicht nennt. Gültigkeit je Bulletin `2026-12-10T16:00Z` bis `2026-12-11T16:00Z`, Tageszeit je Gefahrenstufe (`all_day` oder Vormittag/Nachmittag) im Datenmodell |
| **Lokale Dateien** | `data/avalanche/oesterreich.json`, `data/avalanche/oesterreich_regions.geojson` |

**Befund zur Ursache (11.12.2026):** Die frühere Annahme, die Sammeldatei `GEOSPHERE` bei lawinen-warnung.eu liefere Salzburg, Steiermark, Oberösterreich und Vorarlberg, trifft nicht zu: `static.lawinen-warnung.eu/bulletins/latest/` enthält nur `AT-08` (Vorarlberg), alle Adressen `GEOSPHERE_*` antworten mit 404. Die Länderdateien aller österreichischen Dienste liegen bei avalanche.report unter `eaws_bulletins/`. Grenze: Außerhalb der Saison, wenn die Tagesordner fehlen, schlägt der Abruf fehl; die vorhandenen Dateien bleiben dann unverändert, der Lauf meldet den Fehler.

#### Abdeckung der Bundesländer (Stand 11.12.2026)

| Bundesland | Warndienst | Quelle im Projekt | Stand |
|---|---|---|---|
| Vorarlberg (`AT-08`) | LWD Vorarlberg | `oesterreich` (avalanche.report) | ✅ 9 Regionen |
| Tirol (`AT-07`) | Lawinenwarndienst Tirol | `euregio` (avalanche.report, Euregio-Lawinenreport) | ✅ |
| Salzburg (`AT-05`) | LWD Salzburg | `oesterreich` | ✅ 21 Regionen |
| Oberösterreich (`AT-04`) | LWD Oberösterreich | `oesterreich` | ✅ 9 Regionen |
| Niederösterreich (`AT-03`) | LWD Niederösterreich | `oesterreich` | ✅ 9 Regionen |
| Steiermark (`AT-06`) | LWD Steiermark | `oesterreich` | ✅ 23 von 28 Regionen mit Bericht |
| Kärnten (`AT-02`) | Lawinenwarndienst Kärnten | `kaernten` (avalanche.report) | ✅ |
| Burgenland (`AT-01`), Wien (`AT-09`) | kein Lawinenwarndienst | – | Lücke benannt: keine Quelle vorhanden |

### Gemeinsame Lawinen-Pipeline

Alle Lawinenquellen laufen durch dieselbe Pipeline und dasselbe Datenmodell (Schema `mountain-radar/avalanche/2`). Architektur, Provider-Konzept, Datenmodell, GeoJSON-Schema und die Anleitung für neue Länder: [AVALANCHE_ARCHITECTURE.md](AVALANCHE_ARCHITECTURE.md). Befunde zu den Daten: [LAWINENLAGE_ANALYSE.md](LAWINENLAGE_ANALYSE.md).

```text
scripts/avalanche_providers.py    Provider je Quelle: AvalancheProvider (Basis), CaamlV6Provider, FallbackCaamlV6Provider (mehrere Adressen),
                                  AlbinaProvider (euregio), SLFProvider (slf), AustriaProvider (oesterreich, je Bundesland eine Datei), KaerntenProvider (kaernten)
scripts/avalanche_sources.py      Registry der Provider (neues Land = eine Klasse + eine Zeile)
scripts/avalanche_model.py        Normalisierung CAAML v6 -> gemeinsames Modell, Geometrie, Symbolposition
scripts/avalanche_schema.py       Standardmodell je Region, GeoJSON-Schema, Prüfung
scripts/fetch_avalanche.py        zentrale Pipeline: Abruf über die Provider, Prüfung, Schreiben (data/avalanche/)
scripts/test_avalanche_model.py   Tests des Modells
scripts/test_fetch_avalanche.py   Tests der Pipeline (Netzwerk simuliert)
scripts/test_avalanche_framework.py  Tests von Standardmodell, GeoJSON-Schema und Provider-Vertrag
scripts/test_avalanche_austria.py Tests der österreichischen Provider
scripts/test_avalanche_logic.html, scripts/test_avalanche_frontend.html  JavaScript-Tests, ausgeführt mit scripts/run_js_tests.py
data/avalanche/index.json         Verzeichnis der Quellen für das Frontend (derzeit euregio, slf, kaernten)
```

Polygone aller Länder: https://gitlab.com/eaws/eaws-regions (CC0 1.0).

### Lawinenlage weitere Länder (Stand)

- **Abgedeckt:** Tirol, Südtirol, Trentino (Euregio), Schweiz (SLF), Kärnten.
- **Registriert ohne Daten:** Salzburg, Steiermark, Oberösterreich, Vorarlberg (Sammeldatei, siehe oben).
- **Nicht abgedeckt:** Niederösterreich, Liechtenstein, Bayern und Slowenien (die beiden letzten stehen in der Sammeldatei; die Kennungen der Polygone weichen teils ab, z. B. `SI4`), Frankreich, Italien außerhalb der Euregio, Slowenien über ARSO.
- Die ALBINA-Website zeigt weitere Regionen als `extraRegions` (u. a. `AT-02`, `AT-03` bis `AT-06`, `AT-08`, `DE-BY`, `IT-21`, `IT-23`, `IT-25`, `IT-34`, `IT-36`, `IT-57`, `SI`) und lädt dafür ebenfalls CAAML. Quelle und Lizenz dieser Bulletins: nicht geprüft.
- Belegt: ALBINA veröffentlicht täglich eine `ratings.json` mit der höchsten Gefahrenstufe je EAWS-Region (`https://static.avalanche.report/eaws_bulletins/{Datum}/{Datum}.ratings.json`); pyAvaCore (GPL-3.0) parst die Dienste von Météo-France, AINEVA und ARSO. Lizenz und Nutzungsbedingungen der ursprünglichen Warndienste sowie die Bedeutung der Schlüssel `high`/`low`: nicht geklärt. Erste Recherche: [LAWINENLAGE_ANALYSE.md](LAWINENLAGE_ANALYSE.md), Abschnitt 9; Architektur: [AVALANCHE_ARCHITECTURE.md](AVALANCHE_ARCHITECTURE.md), Abschnitt „Weitere Länder“.

---

# 5b. LAWINENLAGE — FOLGEQUELLEN

### Météo-France — Lawinenbulletin (🇫🇷 Recherche)

| Eigenschaft | Wert |
|---|---|
| **URL** | https://meteofrance.com/ |
| **Beschreibung** | Französisches Lawinenwarnungssystem |
| **Fachlicher Nutzen** | Lawinenlage in den französischen Alpen |
| **Lizenzsituation** | Nicht geklärt (Lizenz und Nutzungsbedingungen) |
| **Priorität** | 🟠 Mittel |
| **Roadmap-Phase** | Phase 4 (Internationale Expansion) |
| **Status** | 🔬 Recherche, kein Code |
| **Abhängigkeiten** | Provider-Muster der Lawinen-Pipeline |

### AINEVA — Italien (🇮🇹 Recherche)

| Eigenschaft | Wert |
|---|---|
| **URL** | https://www.aineva.it/ |
| **Beschreibung** | Italienische Lawinen-Datenbank und Warnsystem (zusätzlich Meteomont als möglicher Dienst genannt) |
| **Fachlicher Nutzen** | Lawinenlage in den italienischen Alpen außerhalb der Euregio |
| **Lizenzsituation** | Nicht geklärt |
| **Priorität** | 🟠 Mittel |
| **Roadmap-Phase** | Phase 4 (Internationale Expansion) |
| **Status** | 🔬 Recherche, kein Code |

### ARSO — Slowenien (🇸🇮 Recherche)

| Eigenschaft | Wert |
|---|---|
| **URL** | https://www.arso.gov.si/ |
| **Beschreibung** | Slowenisches Lawinenwarnungssystem |
| **Fachlicher Nutzen** | Lawinenlage in den slowenischen Alpen |
| **Lizenzsituation** | Nicht geklärt |
| **Priorität** | 🟠 Mittel |
| **Roadmap-Phase** | Phase 4 (Internationale Expansion) |
| **Status** | 🔬 Recherche, kein Code |

### SLF Forschungsdaten — Lawinenunfälle (🇨🇭 historisch)

| Eigenschaft | Wert |
|---|---|
| **URL** | https://www.slf.ch/ |
| **Beschreibung** | Historische Datenbank von Lawinenunfällen und Ereignissen |
| **Fachlicher Nutzen** | Unfall-Hotspots, historische Analyse, Häufungen nach Exposition/Höhe |
| **Geplanter Einsatz** | Unfallanalyse, Lawinengefahr-Hotspots, Alpine Risk Engine |
| **Lizenzsituation** | Nicht geklärt |
| **Priorität** | 🔴 Sehr hoch |
| **Roadmap-Phase** | Phase 3 (Gefahrenmodellierung) |
| **Zugeordnete Module** | Unfallanalyse, Alpine Risk Engine |
| **Status** | 🔬 Recherche, kein Code |
| **Abhängigkeiten** | DEM, OSM (Kontext) |
| **Notizen** | Grundlage für eine empirisch kalibrierte Risikobewertung |

---

# 6. UNFÄLLE, EREIGNISSE & ABSTURZRISIKO

Geplante Verwendung aller Unfallquellen: Unfalllayer und **Unfall-Heatmap** (Status: Konzept) mit den Ebenen Gesamtunfälle, Lawinenunfälle, Absturzunfälle, Rettungseinsätze; dazu Risikobewertung und Tourenanalyse. Geplante Felder: Unfallort, Unfalltyp, Datum, Beschreibung, Schweregrad. Keine dieser Quellen ist angebunden.

### BMI Alpinpolizei — Alpinstatistik (🇦🇹 jährlich)

| Eigenschaft | Wert |
|---|---|
| **URL** | https://www.bmi.gv.at/202/alpinpolizei/ |
| **Beschreibung** | Jährliche Statistik von Alpin- und Bergunfällen in Österreich |
| **Fachlicher Nutzen** | Alpine Unfallstatistiken, Unfalltypen (Sturz, Absturz, Erfrierung usw.) |
| **Lizenzsituation** | Nicht geklärt (frühere Angabe „Open Data“ unbelegt) |
| **Priorität** | 🟠 Hoch |
| **Roadmap-Phase** | Phase 3 (Gefahrenmodellierung) |
| **Status** | 🔬 Recherche |
| **Bekannte Grenzen** | Ob georeferenzierte Unfalldaten existieren oder nur PDF-Berichte, ist nicht bekannt; Statistiken erscheinen ca. im März des Folgejahrs |

### Kuratorium für Alpine Sicherheit (Österreich)

| Eigenschaft | Wert |
|---|---|
| **URL** | https://alpinesicherheit.at/ |
| **Beschreibung** | Österreichische Unfalldatenbank |
| **Lizenzsituation** | Nicht geklärt |
| **Zugang (API, Export)** | Nicht bekannt |
| **Aktualisierungsintervall** | Nicht bekannt |
| **Priorität** | 🟠 Hoch |
| **Status** | 🔬 Recherche |

### Bayerisches Kuratorium für Alpine Sicherheit

| Eigenschaft | Wert |
|---|---|
| **URL** | nicht ermittelt |
| **Lizenzsituation, Zugang, Aktualisierung** | nicht bekannt |
| **Priorität** | 🟡 Mittel |
| **Status** | 🔬 Recherche |

### Digiway — Ausgesetztheitskarte (Euregio)

| Eigenschaft | Wert |
|---|---|
| **URL** | https://www.europaregion.info/euregio/projekte/nachhaltigkeit/digiway-geodaten-fuer-sicherheit-am-berg/ausgesetztheitskarte/ |
| **Beschreibung** | Euregio (Tirol, Südtirol, Trentino), Projekt DIGIWAY „Geodaten für Sicherheit am Berg“. Ansprechpartner laut Seite: Matthias Fink (Generalsekretär der Euregio); Fachkontakte: Land Tirol (Abteilung Forstorganisation), Provinz Trient (Dienststelle für Sport und Tourismus) |
| **Methode** | Geoinformations-Berechnung mit vier Klassen (gering, mäßig, hoch, sehr hoch) und Markierung potenzieller Absturzbereiche. Nicht enthalten: technische Schwierigkeit, Wegoberfläche, Sicherungen. Die Übergänge zwischen den Klassen sind fließend |
| **Zugang** | Laut Seite: Web-Karte, Desktop- und Mobil-Anwendung (ArcGIS), Kartendienst ArcGIS MapServer auf gis.tirol.gv.at. Download oder WMS nicht genannt. Abruf, CORS und Abdeckung Südtirol und Trentino nicht geprüft |
| **Geometrie** | vermutlich Linien (Wegsegmente), nicht belegt |
| **Lizenzsituation** | Nicht angegeben (weder Lizenz noch Nutzungsbedingungen auf der Seite) |
| **Aktualisierungsintervall** | nicht bekannt |
| **Geplante Verwendung** | Risikolayer, GPX-Analyse, Routing, Tourenbewertung |
| **Status** | 🔬 Zugang bekannt, Lizenz offen (Stand 04.12.2026) |

---

# 7. KARTOGRAPHISCHE GRUNDLAGEN

Alle Kachelebenen sind in `js/map.js` definiert. Leaflet lädt Kartenkacheln als Bilder (`<img>`), dafür ist **kein CORS** nötig; CORS betrifft nur Abrufe per `fetch` (Beschreibungen, Höhenraster).

### OpenStreetMap — Kacheln (🌍 im Einsatz)

| Eigenschaft | Wert |
|---|---|
| **URL** | `https://tile.openstreetmap.org/{z}/{x}/{y}.png` |
| **Verwendung** | Basiskarte „Straßenkarte“ (Standard), bis Zoom 18 |
| **Lizenzsituation** | Daten ODbL 1.0; Namensnennung „© OpenStreetMap“ mit Link auf openstreetmap.org/copyright |
| **Grenzen** | OpenStreetMap verlangt eine Herkunftsangabe der Seite; ohne sie antworten die Server mit 403 „Access blocked“ (die App warnt nach drei Ladefehlern ohne geladene Kachel) |
| **Status** | ✅ Produktiv |

### OpenTopoMap (🌍 im Einsatz)

| Eigenschaft | Wert |
|---|---|
| **URL** | `https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png` (Subdomains a, b, c) |
| **Verwendung** | Basiskarte „Topokarte“, bis Zoom 17 |
| **Lizenzsituation** | Kartendaten © OpenStreetMap, SRTM; Darstellung © OpenTopoMap (CC-BY-SA), so in der Namensnennung der Ebene. Nutzungsbedingungen des Kachelservers im Projekt nicht dokumentiert |
| **Status** | ✅ Produktiv |

### Freemap Outdoor (🇸🇰, im Einsatz seit UX7b)

| Eigenschaft | Wert |
|---|---|
| **URL** | `https://outdoor.tiles.freemap.sk/{z}/{x}/{y}` (auch `@2x` bis `@4x`) |
| **Verwendung** | Basiskarte „Outdoorkarte“; nativ bis Zoom 18, darüber vergrößert |
| **Abdeckung** | Outdoor-Karte für 46 europäische Länder, Relief aus nationalen Geländemodellen in 18 Ländern; Zoombereich nicht dokumentiert (Premium-Nutzer erhalten „higher zoom levels on selected map layers“) |
| **Lizenzsituation** | Kartografie CC BY-SA 2.0, Daten ODbL; vorgeschrieben: „Mapový vizuál: (c) Freemap Slovakia, CC-BY-SA 2.0“ und „© OpenStreetMap contributors“; DMR20-Relief nur als Bitmap zusammen mit der Freemap-Karte weitergebbar |
| **Nutzungsbedingungen** | „The tile sets are free, but please contact the team before using them in larger or high-traffic projects.“ Eine Kachel-API mit Bedingungen wird nicht beschrieben. Rückfrage beim Team: nicht erfolgt |
| **Messung** | 04.12.2026 (headless Chrome, Herkunft 127.0.0.1): lädt in Innsbruck, Zillertal, Dolomiten und Zürich |
| **Status** | 🟡 Eingebaut; vor einer Veröffentlichung fehlt die Rückfrage beim Betreiber |

### Basemap.at (🇦🇹, im Einsatz seit UX7a und UX7f)

| Eigenschaft | Wert |
|---|---|
| **URL** | https://basemap.at/ |
| **Beschreibung** | Österreichische Grundkarten, Orthofotos und Schummerungen |
| **Ebenen in der App** | Karte Österreich `https://maps.wien.gv.at/basemap/bmaphidpi/normal/google3857/{z}/{y}/{x}.jpeg` und Luftbild Österreich `…/bmaporthofoto30cm/normal/…` (Zoom 6 bis 20, nativ bis 19); Schummerung Gelände `…/bmapgelaende/grau/…` und Schummerung Oberfläche `…/bmapoberflaeche/grau/…` (Zoom 6 bis 18, nativ bis 17, als Layer mit Multiplikation über der Basiskarte, Deckkraft 0,7). Alle `google3857`, JPEG, 256 px |
| **Abdeckung** | Österreich mit Randgebieten (Länge 8,78 bis 17,5 Ost, Breite 46,36 bis 49,04 Nord), also ohne Schweiz, Trentino und Südtirol südlich von Bozen; die App fragt außerhalb dieser Grenzen nichts an |
| **Host** | `maps.wien.gv.at` (ohne Ziffer). Die nummerierten Hosts `maps1` bis `maps4` (aus der älteren WMTS-Beschreibung `…/basemap/1.0.0/WMTSCapabilities.xml`) waren im Netz des Nutzers per Proxy blockiert (ERR_TUNNEL_CONNECTION_FAILED) und in der Messumgebung nicht erreichbar. Die offizielle Seite nennt als Beschreibung `https://mapsneu.wien.gv.at/basemapneu/1.0.0/WMTSCapabilities.xml` |
| **Messung (04.12.2026)** | Im Browser über `maps.wien.gv.at` geprüft, lädt mit und ohne Referrer; Gelände und Oberfläche laden zusätzlich über `mapsneu.wien.gv.at` in Innsbruck, Zillertal und Dolomiten (Zürich erwartungsgemäß nicht) |
| **Lizenzsituation** | Open Government Data Austria, CC BY 4.0; „for any purpose, even commercially“ ✅; Namensnennung „Datenquelle: basemap.at“ mit Link (in Ebene und Fußzeile) |
| **Nutzungsbedingungen** | Keine Gebühren; keine eigenen Bedingungen für Kachelabruf aus Webanwendungen, keine Ratenbegrenzung angegeben; gemeinsame Infrastruktur aller Nutzer, Verfügbarkeit 99,985 %, kein Exklusivvertrag |
| **Aktualität** | Gelände und Oberfläche jährlich |
| **Priorität** | 🟡 Mittel |
| **Status** | ✅ Produktiv |

### Weitere Kartenquellen (Recherche UX6, 01.12.2026)

Maßstab: keine Karte ohne belegte Nutzungserlaubnis.

| Quelle | Kachelschema | Abdeckung | Lizenz | Nutzungsbedingungen | Entscheidung |
|---|---|---|---|---|---|
| **OpenSlopeMap** (openslopemap.org, Hangneigung für Skitouren) | WMTS `https://wmts.openslopemap.org/wmts`; Kartenbezeichnungen und Kachelvorlage stehen nicht auf den gelesenen Seiten; die WMTS-Beschreibung war aus dem Browser nicht abrufbar (Messung 04.12.2026) | Österreich, Südtirol, Trentino, Bayern, Slowenien (Projektbericht 2017/18 und Lizenzseite; Schweiz separat); Höhendaten je Land 5 bis 50 m aus offenen Landesdaten | CC BY-SA; Namensnennung „OpenSlopeMap.org“ (Link) | „Eine entgeltliche Weitergabe oder Verwendung in sonstigen Projekten/Webangeboten/Webseiten“ ist ohne ausdrückliche Zustimmung nicht erlaubt; privater Gebrauch frei; kostenlos | ⏸ **Zurückgestellt**: Verwendung nur mit Zustimmung des Betreibers. Die Hangneigung kommt stattdessen aus eigener Berechnung (Layer Hangneigung Schweiz) |
| **Freizeitkarte OSM** (freizeitkarte-osm.de) | **kein Online-Kachelserver**; nur Downloads (Garmin, Android/Mapsforge) | – | Karten frei für beliebige Zwecke, Daten ODbL, Höhendaten Sonny (CC BY 4.0), USGS (Public Domain), JAXA (CC BY 4.0) | Nutzung auf eigene Gefahr | ❌ **Nein** (keine Kacheln zum Abruf; eigene Kachelerzeugung nicht im Umfang) |

Schummerungen der Bundesländer (z. B. Steiermark als WMS) sind ein anderer Weg und nicht untersucht.

**Quellen der Recherche:** basemap.at (Startseite, Rasterprodukte, Produkte), WMTS-Beschreibung, OSM-Wiki „AT/basemap“; Freemap (Wiki `wiki.freemap.sk/Copyright`, OSM-Wiki „Freemap Slovakia“, `freemap.sk/llms.txt`); OpenSlopeMap (Seiten „Lizenzen“ und „OpenSlopeMap via WMTS“, Powderguide-Bericht, ODIN-Handbuch); Freizeitkarte (Impressum der Android-Seite).

### Leaflet

| Eigenschaft | Wert |
|---|---|
| **URL** | https://leafletjs.com/ |
| **Einsatz** | Leaflet 1.9.4, selbst gehostet in `vendor/leaflet/` (`leaflet.js`, `leaflet.css`, Bilder); **keine Plugins** |
| **Lizenzsituation** | BSD-2-Clause laut Leaflet-Projekt; im Repository liegt keine eigene Lizenzdatei, der Urheberhinweis steht im Kopf von `leaflet.js` |
| **Status** | ✅ Produktiv |

### Symbole im Popup (UX9)

| Satz | Lizenz | Pflicht | Verwendung |
|------|--------|---------|------------|
| Lucide (lucide.dev, Paket `lucide-static` 0.544.0) | ISC | Urheberhinweis und Lizenztext beibehalten | Tiere, Regeln; Pfade in `js/icon_set.js` |
| Tabler Icons (tabler.io/icons, Paket `@tabler/icons` 3.34.0) | MIT | Urheberhinweis und Lizenztext beibehalten | Hirsch, Wildschwein, Fledermaus, Schmetterling, Spinne, Pfote, Pferd, Pilz, Gleitschirm, Schwimmen, Angelhaken |

Urheberhinweise: Lucide: Copyright (c) Lucide Contributors 2025; Teile Copyright (c) Cole Bemis 2013–2023 (Feather, MIT). Tabler: Copyright (c) 2020–2024 Paweł Kuna. Beide Lizenzen erlauben Nutzung, Kopie und Änderung auch ohne Entgelt; der Hinweis steht im Kopf von `js/icon_set.js` (erzeugt mit `scripts/build_icons.py`). Die Symbole sind keine Daten Dritter und lösen keine Anfragen aus (eingebettet, keine Nachladung).

---

# 8. WETTER — ERWEITERTE QUELLEN

### Meteomatics Weather API

| Eigenschaft | Wert |
|---|---|
| **URL** | https://www.meteomatics.com/en/weather-api/ |
| **Beschreibung** | Kommerzielle erweiterte Wetterdaten und Prognosen |
| **Fachlicher Nutzen** | Hochauflösende Wetter-Prognosen, Windmodelle, Temperaturgradienten |
| **Lizenzsituation** | Kommerziell 💰 |
| **Priorität** | 🟢 Niedrig |
| **Roadmap-Phase** | Phase 3+ (Optional) |
| **Status** | 📝 Optional, kein Code |

### Weitere Wetterdienste im Alpenraum (Kurzrecherche 03.12.2026)

Nicht im Browser geprüft, Lizenzen laut Anbieterseiten, rechtliche Bewertung nicht erfolgt. Nutzen für Berg und Skitour: genauere Vorhersage in den Tälern, Radar, Stationen.

| Dienst | Was | Zugang und Lizenz | Anmerkung |
|---|---|---|---|
| **MeteoSwiss** (Schweiz) | Seit Mai 2025 Open Government Data: Niederschlagsradar (RZC alle 5 min, CombiPrecip stündlich mit Messnetz), Vorhersagemodell ICON-CH1 (1 km), Stationen | STAC-Schnittstelle (data.geo.admin.ch), Dateien (ODIM-HDF5, Koordinaten LV95), 14 Tage rollierend; frei nutzbar mit Quellenangabe „Quelle: MeteoSchweiz“ | ICON-CH1 auch über Open-Meteo (`meteoswiss`-Modelle); Radar nur als Datei, nicht als Kartenbild |
| **DWD** (Deutschland) | Radar RADOLAN, Vorhersagemodelle ICON-D2 (2 km, Alpen Nordseite) und ICON-EU, Stationen, Warnungen | Open Data (opendata.dwd.de), WMS/WFS; CC BY 4.0 laut Nutzungsbedingungen, Quellenangabe nach dwd.de/copyright | ICON-D2 ist über Open-Meteo schon Teil von „best match“; Radar deckt Deutschland und Randgebiete (Bayern) |
| **GeoSphere Austria** | C-LAEF 1 km, Nowcast 15 min, Beobachtungen, Klima (siehe Abschnitt 1) | Data Hub, CC BY 4.0, 240 Anfragen/Stunde | schon eingebaut (Modell über Open-Meteo, Nowcast direkt) |
| **Provinz Bozen (Südtirol)** | Radarbilder (15 Bilder, 5-Minuten-Takt, auch HD), Wetterstationen, Temperaturtrend, Lawinenbericht | Open-Data-Webservice (api-weather.services.siag.it), JSON/XML, **CC0**; neues Portal „Meteo Alto Adige“ seit 21.01.2026 | Radar nur für Südtirol und Umgebung; Standardversion wird abgeschaltet, HD nutzen |
| **Météo-France** (Frankreich) | AROME France (1,5 bis 2,5 km), ARPEGE; Radar | Offene Daten (Lizenz Ouverte), Portal und data.gouv.fr; über Open-Meteo als eigene Modelle | deckt nur die französischen Alpen und Nachbargebiete; Nullgrenze nicht als Variable aufgeführt |
| **Meteotrentino, ARPA (Italien), ARSO (Slowenien)** | Stationen, Radar, Vorhersagen | nicht geprüft | Euregio-Wetterbericht (Tirol, Südtirol, Trentino) als Textquelle denkbar |

Einordnung: Für Vorhersagewerte ist der Weg über Open-Meteo am kleinsten (eine Schnittstelle, viele Modelle: GeoSphere, MeteoSwiss, DWD, Météo-France). Eigene Anbindungen lohnen nur für Daten, die Open-Meteo nicht bietet: Radar, Stationen (Messwerte statt Modell), amtliche Warnungen.

---

# 9. TOOLBOX-DATENQUELLEN

Datenquellen speziell für die Mountain Radar Toolbox (Website + Mobile App).

### Browser Geolocation API

| Eigenschaft | Wert |
|---|---|
| **Beschreibung** | Standard-Browser-API für Standorterkennung |
| **Fachlicher Nutzen** | Nutzer-Standort für Entfernungsmessung |
| **Einsatz** | WEB-T4 umgesetzt (nur auf Knopfdruck, nicht gespeichert); MOB-T4, MOB-T5 geplant |
| **Lizenzsituation** | Open Standard (W3C Geolocation API) ✅ |
| **Priorität** | 🔴 Sehr hoch |
| **Status** | ✅ Verfügbar in allen modernen Browsern |
| **Abhängigkeiten** | HTTPS-Verbindung, Nutzer-Erlaubnis |
| **Notizen** | Genauigkeit 10–100 m je nach Gerät und Ort |

### PVGIS des Joint Research Centre: Horizontprofil (🔬 Messung 10.12.2026, Paket SUN-1, nicht angebunden)

| Eigenschaft | Wert |
|---|---|
| **URL** | https://re.jrc.ec.europa.eu/api/v5_3/printhorizon?lat=…&lon=…&outputformat=json |
| **Beschreibung** | Horizontprofil eines Ortes: Höhenwinkel des Horizonts in 49 Richtungen (Abstand 7,5°, `A` in Grad mit 0 = Süd, Ost negativ, `H_hor` in Grad). Die Antwort nennt `horizon_db: "DEM-calculated"` und die Höhe des Ortes im verwendeten Modell; Auflösung und Suchradius des Modells nennt sie nicht |
| **Erreichbarkeit** | Abruf ohne Schlüssel am 10.12.2026 erreichbar (Status 200, rund 180 ms je Abruf, Antwort rund 6 kB); in der Messung 8 Abrufe ohne Fehler. Rate-Limit laut API-Beschreibung der Kommission: 30 Abrufe je Sekunde und IP-Adresse |
| **CORS** | **Nicht vorhanden:** Die Antwort auf einen Abruf mit `Origin: https://purple-lettuce.github.io` enthält kein `Access-Control-Allow-Origin` (Header geprüft am 10.12.2026). Ein Abruf aus dem Browser der Anwendung ist damit nicht möglich; für die Anwendung bliebe nur der eigene Horizont aus dem Höhenmodell (RI15h-a) |
| **Lizenz** | Die Wiederverwendungsbedingungen der Kommission für PVGIS wurden in diesem Paket **nicht abschließend geprüft**; die Werte dienten nur der einmaligen Messung (kein Eintrag in ein Repository, keine Weitergabe). Vor jeder Nutzung in der Anwendung klären |
| **Verwendung** | Referenz der Messung der Beschattung (SUN-1, Ergebnis in [METHODEN.md](METHODEN.md), Abschnitt „Messung gegen eine Referenz“). Kein Einsatz in der Anwendung |
| **Grenzen** | Das Profil ist selbst aus einem Oberflächenmodell gerechnet; es kennt keinen Wald auf dem Hang und keine Wolken. Als Referenz taugt es für den Fernschatten, nicht für die Besonnung vor Ort |
### Sonnenstand (eigene Berechnung, keine Datenquelle)

| Eigenschaft | Wert |
|---|---|
| **Umsetzung** | `js/sun_logic.js` (RI15f): Näherung niedriger Genauigkeit nach Meeus, „Astronomical Algorithms“, Kapitel 25 und 28; ohne externe Daten, ohne Bibliothek. SunCalc ist nicht im Einsatz (Entscheidung E16) |
| **Verwendung** | Hangbesonnung (RI15g, `js/slope_sun_logic.js`), Sonne und Schatten entlang der Route (RI15i, RI15j), Layer Sonne und Schatten Schweiz (CT-3b, Höhen aus swissALTI3D) |
| **Grenzen** | ohne Fernschatten (Horizont), ohne Wald, ohne Bewölkung; Größe des Fernschattens gemessen in SUN-1 (METHODEN.md) |
| **Status** | ✅ Produktiv; für MOB-T6 (Phase 5) wiederverwendbar |

### OSM Emergency Tags & Rettungspunkte

| Eigenschaft | Wert |
|---|---|
| **URL** | https://wiki.openstreetmap.org/wiki/Key:emergency |
| **Beschreibung** | OpenStreetMap-Tags für Notfallpunkte und Rettungsstationen |
| **Fachlicher Nutzen** | Notruf-Information, nächste Rettungsstation, Biwak-Finder |
| **Geplanter Einsatz** | MOB-T5 Rettungspunkt-Finder, Notrufnummern |
| **Lizenzsituation** | ODbL 1.0 ✅ (wie OSM) |
| **Priorität** | 🔴 Sehr hoch |
| **Roadmap-Phase** | Phase 4 (Mobile App) |
| **Status** | 📝 Geplant; die Daten sind in OSM vorhanden, der Abruf setzt Overpass voraus (nicht im Einsatz) |

### Smartphone Sensor APIs

| Eigenschaft | Wert |
|---|---|
| **Beschreibung** | Smartphone-Sensoren für Mobile App (Magnetometer, Accelerometer, Gyroskop, GPS) |
| **Fachlicher Nutzen** | Kompass, Hangneigungsmesser, Standort-Sensoren |
| **Geplanter Einsatz** | MOB-T1, MOB-T2, MOB-T3, MOB-T5 |
| **Lizenzsituation** | Native APIs (Android, iOS) ✅ |
| **Priorität** | 🔴 Sehr hoch |
| **Roadmap-Phase** | Phase 4 (Mobile App) |
| **Status** | 📝 Geplant |
| **Abhängigkeiten** | Mobile App Framework (React Native, Flutter o. ä.) |
| **Notizen** | Erfordert OS-Erlaubnis, batterieintensiv |

---

# Abhängigkeitsmatrix und Zielarchitektur

✓ = produktiv im Einsatz; ohne Zeichen = geplant oder Recherche.

```
Alpine Risk Engine (Zielmodul)
├── Geländeanalyse
│   ├── Copernicus GLO-30 ✓ (alpenweit), AWS Terrain Tiles ✓ (Rückfall)
│   ├── swissALTI3D ✓ (Schweiz), BEV (Österreich, nicht im Einsatz)
│   ├── Land Cover (WorldCover, CLC+)
│   └── Meteostat (Steinschlag/Muren)
│
├── Wetterrisiko
│   ├── Open-Meteo ✓, GeoSphere C-LAEF ✓ (über Open-Meteo), GeoSphere Nowcast ✓
│   └── Meteostat (historisch)
│
├── Lawinenlage
│   ├── Euregio ✓, SLF ✓, Kärnten ✓
│   ├── Sammeldatei Österreich (registriert, ohne Daten)
│   └── Météo-France, AINEVA, ARSO
│
├── Schutzgebiete, Sperrungen
│   └── Digitize the Planet ✓ (Schutzgebiete, Wildlife, Regeln, Sperrungen)
│
├── Infrastruktur und Wege
│   ├── OSM-Kacheln ✓, BRouter/OSRM ✓ (Routing), OSM Overpass
│   ├── Tirol Data Hub
│   └── basemap.at ✓ (Kontext)
│
└── Unfallanalyse und Absturzrisiko
    ├── SLF Forschungsdaten, BMI Alpinpolizei
    ├── Kuratorien Österreich und Bayern
    └── Digiway Ausgesetztheitskarte
```

Zielbild: Wetter, Sperrungen, Schutzgebiete, Wildlife, Regeln, Lawinenlage, Unfallereignisse und Absturzrisiko fließen in die Tourenanalyse und später in einen KI-Assistenten.

---

# Lizenzsituation Übersicht

| Quelle | Lizenz | Status |
|---|---|---|
| Open-Meteo | kostenlos nur nicht kommerziell; Datenlizenz im Projekt nicht dokumentiert | im Einsatz unter der Voraussetzung nicht kommerzieller Nutzung |
| GeoSphere Austria (C-LAEF, Nowcast) | CC BY 4.0 ✅ | geklärt, Namensnennung in der Fußzeile |
| Copernicus GLO-30 (OpenTopography) | Copernicus-GLO-30-Lizenz, Haftungshinweis, DOI | Haftungshinweis und DOI in der Fußzeile; Nutzungsbedingungen von OpenTopography nicht dokumentiert |
| AWS Terrain Tiles | mehrere Namensnennungen (u. a. DGM Österreich CC BY 3.0 AT) | genannt in der Fußzeile; Lizenz abgeleiteter Kartenebenen nicht geklärt |
| swissALTI3D | OGD, Quellenangabe Pflicht ✅ | geklärt; frei, auch kommerziell; Zugang bei übermäßiger Nutzung einschränkbar |
| BEV Höhenraster 5 m / ALS 1 m | CC BY 4.0 laut Metadatensatz | nicht bestätigt (Produktblatt ohne Lizenz; AT-1) |
| OSM (Kacheln, Daten) | ODbL 1.0 ✅ | geklärt |
| OpenTopoMap | CC-BY-SA (Darstellung), ODbL (Daten) | Namensnennung in der Ebene; Server-Nutzungsbedingungen nicht dokumentiert |
| BRouter / OSRM (FOSSGIS) | Daten ODbL; BRouter MIT; FOSSGIS-Nutzungsbedingungen | geprüft 06.12.2026 |
| basemap.at | CC BY 4.0 und OGD Austria, auch kommerziell ✅ | geklärt, Namensnennung „Datenquelle: basemap.at“ |
| Freemap (Kacheln) | CC BY-SA 2.0 (Kartografie), ODbL (Daten) | eingebaut; Rückfrage beim Betreiber vor Veröffentlichung nicht erfolgt |
| OpenSlopeMap | CC BY-SA | Verwendung in Webangeboten nur mit Zustimmung; zurückgestellt |
| Freizeitkarte OSM | frei, ODbL | abgelehnt (keine Kacheln) |
| Euregio, SLF, Kärnten | CC BY 4.0 ✅ | geklärt |
| Länderdateien `eaws_bulletins` (avalanche.report) für Niederösterreich, Oberösterreich, Salzburg, Steiermark, Vorarlberg | CC BY 4.0 wie die übrigen Daten von avalanche.report | geklärt (LA-2) |
| EAWS-Regionen (Polygone) | CC0 1.0 ✅ | geklärt |
| ALBINA-Symbole | AGPL-3.0 (Website-Code) | Grafiklizenz nicht geklärt |
| Digitize the Planet, Sperrungen | CC0 1.0 ✅ | geklärt (Skript, Datei, README, Fußzeile) |
| Digitize the Planet, Schutzgebiete | – | nicht geklärt |
| Leaflet | BSD-2-Clause | geklärt |
| Lucide, Tabler | ISC, MIT ✅ | geklärt |
| Browser APIs | Open Standards ✅ | geklärt |
| Tirol Data Hub | meist CC BY 4.0 | je Datensatz nicht geprüft |
| Meteostat | – | nicht geprüft (frühere Angaben widersprüchlich) |
| Meteomatics | kommerziell 💰 | geklärt |
| Météo-France, AINEVA, ARSO | – | nicht geklärt |
| SLF Forschungsdaten, BMI, Kuratorien | – | nicht geklärt |
| Digiway | keine Angabe | nicht geklärt |

---

# Priorisierungslogik

🔴 **Sehr hoch**: Grundlage (Höhenmodell, OSM, Wetter, Lawinenlage, Schutzgebiete, Browser APIs)  
🟠 **Hoch**: Routing, Unfallanalyse, Erweiterung der Lawinenlage (Météo-France, AINEVA, ARSO)  
🟡 **Mittel**: Kontext und Verfeinerung (basemap.at, Freemap, Tirol Data Hub, Meteostat, Leaflet)  
🟢 **Niedrig**: Optional (Meteomatics, OpenSlopeMap, Symbole)

---

# Versionshistorie

| Version | Datum | Änderung |
|---------|-------|----------|
| 4.9 | 2026-12-11 | LA-2: Lawinenlage Österreich: Quelle `oesterreich` auf die Länderdateien von avalanche.report (`eaws_bulletins`) umgestellt (Niederösterreich, Oberösterreich, Salzburg, Steiermark, Vorarlberg), Ursache des Ausfalls (Sammeldatei GEOSPHERE bei lawinen-warnung.eu liefert nur noch Vorarlberg), Lizenz CC BY 4.0, Tabelle der Bundesländer
| 4.8 | 2026-12-10 | SUN-1: PVGIS (Horizontprofil) als Messreferenz eingetragen: erreichbar, kein CORS, Lizenz nicht abschließend geprüft, keine Anbindung |
| 4.7 | 2026-12-10 | Recherche Mapterhorn (Höhenquellen: Kacheln, CORS, Größen je Zoomstufe, Quellen und Lizenzen für den Alpenraum) und Copernicus HR-S&I (neuer Abschnitt „Satellitenschnee“: Produkte, Katalog mit CORS, Download nur mit Token); Statusübersicht ergänzt; nichts angebunden (Pakete AT-1, SNOW-1) |
| 4.6 | 2026-12-06 | Aufräumen: doppelte zweite Hälfte zusammengeführt, Aufgabenlisten entfernt (Aufgaben jetzt nur in der ROADMAP), Status aller Quellen auf den Stand vom 06.12.2026, Wetterdienste-Tabelle aus der IDEENSAMMLUNG übernommen. Ältere Einträge nennen teils gelöschte Messseiten und Pläne; sie dokumentieren nur den Verlauf |
| 4.5 | 2026-12-06 | TP-1 Prüfung: Nutzungsbedingungen der FOSSGIS eingetragen (höchstens 1 Anfrage je Sekunde, Protokollierung, Link „Fehler in der Karte melden“); Warteschlange im Planer (höchstens 2 parallel, Abstand BRouter 250 ms, OSRM 1,1 s), Zeitgrenze 20 s inklusive Antworttext; brouter.de nennt keine Nutzungsregeln (geprüft 06.12.2026) |
| 4.4 | 2026-12-05 | TP-1 Tourenplaner: Routingdienste BRouter (brouter.de, hiking-mountain) und OSRM der FOSSGIS (Ersatz) als neue Quelle mit Lizenz, Datenschutz (nur Endpunkte je Abschnitt), Grenzen und Messung |
| 4.3 | 2026-12-05 | CT-3b: Layer Sonne und Schatten Schweiz nutzt die swissALTI3D-Kacheln von CT-3a mit; keine neue Datenquelle, gleiche Anfragen an data.geo.admin.ch |
| 4.2 | 2026-12-05 | CT-3a: neue Anfragen an data.geo.admin.ch (STAC und 2-m-Kacheln) für den Layer Hangneigung Schweiz |
| 4.1 | 2026-12-05 | HN-1: swissALTI3D 2 m (GeoTIFF, LZW, CORS, OGD) als Referenz der Hangneigungsprüfung eingetragen; keine neue Datenquelle der Anwendung |
| 4.0 | 2026-12-04 | Lawinenlage Österreich: Quellen Salzburg, Steiermark, Oberösterreich, Vorarlberg (Sammeldatei lawinen-warnung.eu) und Kärnten (avalanche.report) mit offener Lizenzfrage |
| 3.9 | 2026-12-03 | UX7f: basemap.at Karte, Luftbild und Oberfläche eingebunden (Kachelvorlagen, Grenzen, Namensnennung) |
| 3.8 | 2026-12-03 | UX7d: Hangneigung zurückgestellt; Messung bei Zoom 12/13/14 und Befunde zu BEV-Diensten; Übergabe in `docs/HANGNEIGUNG_UEBERGABE.md` |
| 3.7 | 2026-12-03 | UX7d: Messung 1 (AWS, Vergleich swisstopo) eingetragen; Recherche österreichischer Höhendaten (BEV 5 m und 1 m, Tirol Laserscan) mit Lizenzlage; Messseite 2 |
| 3.6 | 2026-12-03 | UX7d: Spike Hangneigung (Messseite und Rechenkern), Lizenzlage der Höhendaten für abgeleitete Darstellungen vermerkt; Messbefund steht aus |
| 3.5 | 2026-12-03 | UX10: Entscheidungsvorlage GeoSphere (Modelle, Lizenz, Grenzen, Empfehlung UX10a/UX10b), Messseite `scripts/spike_geosphere.html`; UX10a und UX10b eingebaut (ungemessen, mit Rückfall) |
| 3.4 | 2026-12-02 | UX9: Abschnitt „Symbole im Popup“ (Lucide ISC, Tabler MIT) |
| 3.3 | 2026-12-02 | UX7b: Freemap Outdoor als Basiskarte „Outdoorkarte“ eingebaut; Rückfrage beim Team vor Veröffentlichung nachzuholen |
| 3.2 | 2026-12-02 | UX7a: basemap.at Gelände eingebaut (Layer „Schummerung Österreich“) |
| 3.1 | 2026-12-01 | UX6: Kartenquellen recherchiert (basemap.at Gelände/Oberfläche, Freemap, OpenSlopeMap, Freizeitkarte), Entscheidungen und Belege eingetragen, Messseite `scripts/spike_tile_sources.html` |
| 3.0 | 2026-12-01 | UX4a: Höhen aus Copernicus GLO-30 (Ersatz Terrain Tiles) erscheinen jetzt im Klick-Popup der Karte, mit Hinweis auf Modellhöhe; Quellen und Lizenzhinweis unverändert |
| 2.9 | 2026-11-27 | Statusübersicht mit ROADMAP abgeglichen (DEM, ALBINA, SLF), Kopfzeile aktualisiert |
| 2.8 | 2026-11-26 | RI12: Copernicus von OpenTopography im Einsatz, Lizenzhinweis in der Fußzeile, Terrain Tiles als Ersatzquelle (Zoom 12) |
| 2.7 | 2026-11-26 | RI11: Messergebnis 26.11. eingetragen (OpenTopography-Kopie, BEV 8,09 GB je Kachel, swissALTI3D 2 m 177 KB), E7 bestätigt |
| 2.6 | 2026-11-26 | RI11: swissALTI3D-Lizenz (OGD, Quellenangabe) belegt, BEV-Kachelschema und Lizenz belegt, OpenTopography-Bucket und Herkunft der Daten ergänzt |
| 2.5 | 2026-11-17 | RI11: swissALTI3D-Kachel und OpenTopography-CORS gemessen |
| 2.4 | 2026-11-17 | RI11: Messergebnis (Browser-Abruf) bei Copernicus und Terrain Tiles vermerkt |
| 2.3 | 2026-11-17 | RI11: DEM-Eintrag korrigiert (10 m / CC BY 4.0 nicht belegt), weitere DEM-Kandidaten und Lizenzzeilen ergänzt |
| 2.2 | 2026-11-15 | Status DEM und OSM Overpass mit ROADMAP abgeglichen (geplant, kein Code im Repository) |
| 2.1 | 2026-10-31 | Abschnitt „Zeitstempel und Datenstatus“ (D5) |
| 2.0 | 2026-10-29 | Konsolidation: Neue strukturierte Datenquellen mit allen Details + alte Workflow-Informationen |
| 1.0 | 2026-10 | Initial Bergbedingungen Datenquellen |
