Projekt:
Mountain Radar

Interner Repositoryname:
Bergbedingungen

# 📚 Datenquellen — Mountain Radar / Alpine Risk Intelligence

> Version: siehe Versionshistorie am Ende
>
> Letzte Aktualisierung: 27.11.2026
>
> Dieses Dokument dokumentiert alle aktuell verwendeten, in Arbeit befindlichen und zukünftig geplanten Datenquellen von Mountain Radar.
>
> Für jede Datenquelle werden Beschreibung, Fachlicher Nutzen, URL, Lizenz, Priorität, Roadmap-Phase, Abhängigkeiten und lokale Dateien dokumentiert.

---

# Statusübersicht — Alle Datenquellen

| Datenquelle | Status | Verwendung | Priorität |
|------------|------------|------------|------------|
| Austrian DEM / DGM (BEV) | 🟡 Nachrangige Qualitätsstufe (E7, 8,09 GB je Kachel, Teilabruf zu prüfen), noch nicht im Einsatz; im Einsatz ist Copernicus GLO-30 über OpenTopography (RI12) | Geländeanalyse | 🔴 Sehr hoch |
| OpenStreetMap (OSM) | 🟡 Kartenkacheln im Einsatz, Overpass geplant | Infrastruktur | 🔴 Sehr hoch |
| BRouter und OSRM (FOSSGIS), Routing auf OSM-Daten | ✅ Umgesetzt (Tourenplaner TP-1, 05.12.2026; Browser-Abruf, CORS gemessen) | Routing auf Wegen im Tourenplaner | 🟠 Hoch |
| Digitize The Planet (DTP) | ✅ Produktiv | Schutzgebiete | 🔴 Sehr hoch |
| Closures | ✅ Produktiv | Sperrungen | 🟡 Mittel |
| GeoSphere Austria | 🟡 Geplant | Wetterrisiko | 🔴 Sehr hoch |
| Meteostat | 🟡 Geplant | Historische Wetterdaten | 🟡 Mittel-Hoch |
| ALBINA Euregio | ✅ Umgesetzt (mit aktuellen Berichten im Browser geprüft, 04.12.2026) | Lawinenlage | 🔴 Sehr hoch |
| SLF Schweiz | ✅ Umgesetzt (mit aktuellen Berichten im Browser geprüft, 04.12.2026) | Lawinenlage | 🔴 Sehr hoch |
| SLF Forschungsdaten | 🔬 Geplant | Unfall-Hotspots | 🔴 Sehr hoch |
| BMI Alpinpolizei | 🔬 Recherche | Unfallstatistiken | 🟠 Hoch |
| Tirol Data Hub | 🔬 Recherche | Schutzgebiete, Wildlife | 🟡 Mittel |
| Basemap.at (Karte, Luftbild, Gelände, Oberfläche) | ✅ Umgesetzt (UX7a, UX7f); Endpunkte im Browser noch zu messen | Basiskarten Österreich, Schummerung | 🟡 Mittel |
| Freemap, OpenSlopeMap, Freizeitkarte (Kartenkacheln) | 🔬 UX6 entschieden: Freemap und OpenSlopeMap später (Rückfrage beim Betreiber), Freizeitkarte nein | weitere Karten im Kartenmenü | 🟡 Mittel |
| Leaflet Plugins | ✅ In Umsetzung | Frontend | 🟡 Mittel |
| Météo-France Lawinenlage | 🔬 Recherche | Lawinenlage FR | 🟠 Mittel |
| AINEVA (Italien) | 🔬 Recherche | Lawinenlage IT | 🟠 Mittel |
| ARSO (Slowenien) | 🔬 Recherche | Lawinenlage SI | 🟠 Mittel |
| Meteomatics | 🟢 Optional | Erweiterte Wetterdaten | 🟢 Niedrig |
| Browser Geolocation API | ✅ Verfügbar | Toolbox | 🔴 Sehr hoch |
| Ephemeris-Daten (SunCalc) | 🟡 Geplant | Toolbox | 🟢 Niedrig-Mittel |
| Smartphone Sensor APIs | 🟡 Geplant | Mobile Toolbox | 🔴 Sehr hoch |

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
- Ein Datum für die Schutzgebiete. Abhilfe wäre ein `generated`-Feld in `scripts/build_geojson.py` (eigenes Arbeitspaket an der Datenpipeline, nicht Teil von D5).
- Kartenkacheln (OpenStreetMap, OpenTopoMap): kein Status außer der bestehenden Warnung bei Ladefehlern.

---

# 1. WETTER & UNWETTERWARNUNGEN

### GeoSphere Austria (🇦🇹 prioritär)

| Eigenschaft | Wert |
|---|---|
| **URL** | https://data.hub.geosphere.at/ |
| **Beschreibung** | Österreichisches Meteorologisches Warnungssystem |
| **Fachlicher Nutzen** | Gewitterwarnungen, Starkregenwarnungen, Windwarnungen, Hitzewarnungen |
| **Geplanter Einsatz** | Wetterrisiko, Gewitterrisiko, Tourenwarnungen |
| **Lizenzsituation** | Open Data (CC BY 4.0) ✅ |
| **Priorität** | 🔴 Sehr hoch |
| **Roadmap-Phase** | Phase 2 (Wetterintegration) |
| **Zugeordnete Module** | Wetterrisiko, Alpine Risk Engine |
| **Status** | Geplant |
| **Abhängigkeiten** | Keine |
| **Notizen** | Grundlage für Tourenwarnungen und die Risikobewertung |

#### Entscheidungsvorlage UX10 (Stand 03.12.2026)

Der Data Hub ist **keine Warnungsquelle**, sondern ein Datenportal (Beobachtungen, Klima, Vorhersagemodelle, Nowcast). Die Zeile oben beschreibt deshalb nur die Absicht; die belegten Eigenschaften:

| Eigenschaft | Befund | Beleg |
|---|---|---|
| Modelle | **C-LAEF** (Ensemble-Modell, deterministischer Lauf) `nwp-v2-1h-1km`, 1 km, stündlich, 60 h, Update alle 3 h; Vorgänger AROME 2,5 km (`nwp-v1-1h-2500m`) ist veraltet, bei Open-Meteo seit 04.11.2026 eingestellt; `nwp-v2-1h-2500m` ebenfalls veraltet, Nachfolger `nwp-v2-1h-1km` (am 24.08.2026 eingeführt, ersetzt ihn Anfang 2027) | Data Hub, Open-Meteo, Changelog |
| Gebiet | `nwp-v2`: 42,98 bis 51,82 °N, 5,49 bis 22,1 °E (Alpen und Umland), also auch Südtirol und Bayern | Data Hub |
| Nowcast | `nowcast-v1-15min-1km`: 15 min, 3 h voraus, 1 km, Update alle 15 min; nur Österreich (45,5 bis 49,48 °N, 8,1 bis 17,74 °E); Temperatur, Niederschlag, Wind, Feuchte | Data Hub |
| Lizenz | Frei zugängliche Daten **CC BY 4.0**; Namensnennung „Datenquelle: GeoSphere Austria - https://data.hub.geosphere.at“; Haftungsausschluss (Nutzung auf eigenes Risiko), Verbot rechtswidriger oder diskriminierender Anwendungen; österreichisches Recht, nur die deutsche Fassung bindend | Data Hub „Legal“ |
| Zugang | REST ohne Konto für offene Datensätze (Anmeldung nur für eingeschränkte); **Schlüssel im Browser nicht nötig**, soweit offene Datensätze: *unbestätigt* | Dokumentation, FAQ |
| Grenzen | 5 Anfragen je Sekunde, **240 je Stunde** (HTTP 429, Kopfzeilen `x-ratelimit-remaining-hour`); Anfragegröße Parameter × Zeitschritte × Orte höchstens 1 Mio. Werte (JSON) | Dokumentation „Request Limit“ |
| Stabilität | Vorhersagemodus der API ist **„prerelease“**: kann sich inkompatibel ändern; neue Datensätze erscheinen mit neuen Namen (v1, v2) | Dokumentation „Modes“ |
| CORS | **Belegt** (Messung 04.12.2026): `Access-Control-Allow-Origin: *` für Metadaten und Nowcast, geprüft für die Herkunft GitHub Pages und für 127.0.0.1; Browser-Messung mit `scripts/spike_geosphere.html` | ✅ belegt |
| Über Open-Meteo | Dasselbe C-LAEF-Modell steht bei Open-Meteo als `models=geosphere_claef_austria` und `geosphere_seamless` (C-LAEF, danach ECMWF bis 15 Tage) zur Verfügung: gleiche Schnittstelle, gleiche Felder, Ergebnis bei Anfragen außerhalb des Gebiets weiterhin ECMWF; kostenlos nur für nicht kommerzielle Nutzung | Open-Meteo |

**Vergleich mit Open-Meteo „best match“ (heute):** Open-Meteo wählt weltweit das beste Modell; in den Alpen ist es meist ECMWF oder ICON mit 9 bis 11 km Gitter. C-LAEF hat 1 km, bildet Täler und Höhenlagen also deutlich besser ab. Das ist für Gebirgswetter der fachliche Gewinn. Offen ist, wie viel besser, das ist mit dem Spike zu messen (Temperatur und Schneefall an drei Orten).

**Empfehlung:**
1. **UX10a (vorgeschlagen, klein):** Das Wetter am Punkt und das Wetter der Seitenleiste fragen bei Open-Meteo `models=geosphere_seamless` ab, wenn der Punkt im Gebiet liegt (Österreich und Umgebung), sonst wie bisher. Keine neue Schnittstelle, kein Schlüssel, kein neues CORS-Risiko, gleiche Auswertung in `js/weather_api.js`. Anzeige erhält die Quellenzeile „Wetter: GeoSphere Austria (C-LAEF) über Open-Meteo“ mit der Namensnennung oben. Voraussetzung: Spike zeigt gleichwertige Felder (Nullwerte bei Nullgrenze und Schneefall).
2. **UX10b (nur nach Spike, optional):** Nowcast (Niederschlag in den nächsten 3 Stunden) direkt vom Data Hub, falls CORS erlaubt ist. Beachten: 240 Anfragen je Stunde und Nutzer, Vorhersagemodus „prerelease“, nur Österreich.
3. **Nicht jetzt:** Wetterrisiko-Bewertung und Warnungen (der Data Hub liefert keine Warnungstexte; Wetterwarnungen kommen als eigenes Paket aus einer anderen Quelle).

**Umsetzung (03.12.2026, auf Wunsch vor der Messung):** UX10a und UX10b sind eingebaut und mit Attrappen getestet, **nicht gegen die echten Dienste**. Die Anwendung ist so gebaut, dass eine falsche Annahme nichts kaputt macht:
- **UX10a:** `js/weather_api.js` fragt für Punkte im Gebiet (alle Punkte der Abfrage) `models=geosphere_seamless` ab. Lehnt Open-Meteo das ab oder ist die Antwort unbrauchbar, folgt automatisch ein zweiter Versuch ohne Modell (Quelle dann Open-Meteo). Die Quelle steht in der Wetterkarte und im Popup („GeoSphere Austria (C-LAEF, 1 km) über Open-Meteo“), die Namensnennung in der Fußzeile und auf der Landingpage. Die Nullgradgrenze kann beim Modell fehlen (in der Variablenliste nicht aufgeführt); sie wird dann als „–“ angezeigt.
- **Rückfall sichtbar:** Wird das Modell nicht benutzt, nennt die Quellenzeile den Grund (z. B. „HTTP 400: …“) und die Konsole eine Warnung. Erster Test am 03.12.2026: Nowcast funktioniert (CORS und `rr` bestätigt), das Modell fiel auf Open-Meteo zurück (Ursache offen). **Messung 04.12.2026:** Der Browser sah erneut einen Rückfall (Konsole: HTTP 500, Ursache offen). Zusätzlich ist `freezing_level_height` bei `geosphere_seamless` für alle Stunden leer (Open-Meteo liefert `null`); die Nullgradgrenze fehlt im GeoSphere-Wetter und in der Routen-Wetteransicht, weil beide dieselbe Abfrage nutzen. Die Behebung ist offen und braucht eine Entscheidung (z. B. Nullgradgrenze aus dem Standardmodell nachladen).
- **UX10b:** `js/nowcast_api.js` ruft den Nowcast direkt ab (`parameters=rr`, Punkt auf zwei Nachkommastellen gerundet, nur in Österreich, 4 s Zeitgrenze, 5 Minuten Zwischenspeicher je 1-km-Zelle, 10 Minuten Pause nach HTTP 429). Fehlschlag jeder Art (CORS blockiert, anderer Parametername, Zeitüberschreitung, unlesbar) ergibt null: dann erscheint keine Nowcast-Zeile und das Wetter bleibt vollständig. Das Wetter wartet nie auf den Nowcast.
- **Datenschutz:** Neu geht der gerundete Klickpunkt (nur Österreich) zusätzlich direkt an GeoSphere Austria (nicht nur an Open-Meteo). Der Hinweis zum Wetter entlang der Route bleibt gültig: dort wird weiterhin nur Open-Meteo angefragt, kein Nowcast.
- **Noch zu bestätigen mit `scripts/spike_geosphere.html` und beim ersten Test:** (1) CORS des Data Hubs; (2) Parametername `rr` und Einheit (Annahme: mm je 15-Minuten-Schritt); (3) dass `geosphere_seamless` die benötigten Felder liefert; (4) ob die Nowcast-Summe plausibel ist (Vergleich mit dem Regenradar).

**Annahmen, die noch bestätigt werden müssen:** (a) Die Anwendung bleibt nicht kommerziell; Open-Meteo verlangt sonst eine Lizenz. (b) Die Seite wird nicht veröffentlicht oder nur mit Namensnennung beider Quellen. (c) Der Spike bestätigt CORS und Felder.

### Meteostat

| Eigenschaft | Wert |
|---|---|
| **URL** | https://meteostat.net/ |
| **Beschreibung** | Historische Wetterdaten-Plattform |
| **Fachlicher Nutzen** | Historische Wetterdaten, Niederschlagsverlauf, Steinschlag-/Murenerkennung |
| **Geplanter Einsatz** | Indikatoren für Steinschlag/Muren |
| **Lizenzsituation** | Open Data (kostenlos) ✅ |
| **Priorität** | 🟡 Mittel-Hoch |
| **Roadmap-Phase** | Phase 3 (Gefahrenmodellierung) |
| **Zugeordnete Module** | Geländeanalyse, Alpine Risk Engine |
| **Status** | Geplant |
| **Abhängigkeiten** | DEM (für Murensimulation) |
| **Notizen** | Historische Kontextualisierung für Risikokalibrierung |

---

# 2. GELÄNDEMODELLE & TOPOGRAPHIE

### Austrian DEM / DGM (🇦🇹 Basis)

| Eigenschaft | Wert |
|---|---|
| **URL** | https://www.data.gv.at/ |
| **Beschreibung** | Österreichisches Digitales Geländemodell. Die frühere Angabe „10 m, CC BY 4.0“ war nicht belegt: das 10-m-DGM stammt aus älterem Projekt unter CC BY 3.0 AT (aktuelle Verfügbarkeit unbestätigt); belegt ist das BEV-Höhenraster ALS DTM/DSM, 1 m, CC BY 4.0, 55 Kacheln zu 50 km, EPSG:3035 (RI11, 17.11.2026) |
| **Fachlicher Nutzen** | Hangneigung, Exposition, Steilheit, Geländeanalyse, Absturzrisiko-Berechnung |
| **Geplanter Einsatz** | Risk Engine, GPX Analyse, Gefahrenmodelle |
| **Lizenzsituation** | BEV ALS: CC BY 4.0 ✅; DGM 10 m: CC BY 3.0 AT (früher Stand) |
| **Priorität** | 🔴 Sehr hoch |
| **Roadmap-Phase** | Phase 1 (Grundlagen) |
| **Zugeordnete Module** | Geländeanalyse, GPX Analyse, Alpine Risk Engine |
| **Status** | BEV ist für Österreich als nachrangige Qualitätsstufe vorgesehen (E7), noch nicht im Einsatz; im Einsatz ist Copernicus GLO-30 über OpenTopography (RI12, `js/dem.js`) |
| **Abhängigkeiten** | Keine (unabhängig) |
| **Notizen** | Fundamentales Datenset für alle geometrischen Analysen. Die Quellenentscheidung E7 (RI11) ist bestätigt und mit Messungen belegt; Begründung und Messwerte in `ROUTE_INTELLIGENCE_PLAN.md` |

### Weitere DEM-Kandidaten (RI11, nur Recherche, kein Code)

| Quelle | Art, Auflösung | Abdeckung | Lizenz, Namensnennung | Stand |
|---|---|---|---|---|
| Copernicus DEM GLO-30 / GLO-90 (COG auf AWS) | DSM, 30 m / 90 m | global | frei nutzbar, Namensnennung nach Anbietertext | Direktabruf von AWS aus dem Browser nicht möglich (CORS fehlt, 17. und 26.11.2026 gemessen, URL bestätigt); 42 MB je 1°-Kachel. Der Abruf läuft stattdessen über die OpenTopography-Kopie (siehe oben, E7) |
| Copernicus GLO-30 bei OpenTopography (S3-kompatibler Bucket `opentopography.s3.sdsc.edu`, Pfad `/raster/COP30/`) | DSM, 30 m | global | wie Copernicus; Version DGED 2023_1, seit 23.07.2024 direkt von ESA (laut Anbieterseite, 26.11.2026 recherchiert); Nutzungsbedingungen von OpenTopography noch zu lesen | **E7: alpenweiter Rückfall (bestätigt 26.11.2026), seit RI12 im Einsatz (`js/dem.js`).** Aus dem Browser gemessen: `https://opentopography.s3.sdsc.edu/raster/COP30/COP30_hh/Copernicus_DSM_10_N47_00_E012_00_DEM.tif` liefert 200 und 206 mit CORS, 57,4 MB je 1°-Kachel. Kachelung, Kompression und Übersichtsstufen der echten Datei noch nicht im Browser geprüft (der Leser unterstützt gekachelt und gestreift, unkomprimiert und Deflate; sonst springen die Terrain Tiles ein). Haftungshinweis und DOI stehen in der Fußzeile von `app.html`. Lizenz: Copernicus-GLO-30-Lizenz mit Haftungshinweis bei Weitergabe; Zitierhinweis (DOI 10.5069/G9028PQB) und OpenTopography-Bedingungen vor Einbau übernehmen. RI13a rechnet die Neigung aus Copernicus GLO-30 (Rückfall Terrain Tiles) im 3x3-Fenster mit 30 m Schritt; keine neue Quelle. |
| BEV ALS DTM (Kachelschema `https://data.bev.gv.at/download/ALS/DTM/<Stichtag>/ALS_DTM_CRS3035RES50000mN<N>E<E>.tif`) | DTM, 1 m | Österreich | CC BY 4.0 (Standardlizenz laut Metadatensatz), Namensnennung BEV | URL-Schema und Lizenz belegt (Metadaten, Stichtag 15.09.2025). Aus dem Browser gemessen (26.11.2026): 200 und 206, CORS funktioniert, aber **8,09 GB je 50-km-Kachel**. E7: nachrangige Qualitätsstufe, nur mit Teilabruf (Kachelung und Übersichtsstufen vorher am TIFF-Kopf prüfen) |
| swisstopo swissALTI3D | DTM, 0,5 m / 2 m | Schweiz | Open Government Data seit 01.03.2021: freie Nutzung auch kommerziell, Quellenangabe Pflicht, bei übermäßiger Nutzung kann der Zugang eingeschränkt werden (swisstopo-Nutzungsbedingungen, 26.11.2026 recherchiert; konkreter Wortlaut der Quellenangabe vor Einbau übernehmen) | **E7: Regionsquelle Schweiz (bestätigt 26.11.2026), 2-m-Fassung.** Kachelabruf mit Range aus dem Browser gemessen (0,5 m: 2,72 MB je km², 2 m: 177 KB je km², GeoTIFF cloud-optimized, LV95) |
| AWS Terrain Tiles (terrarium, GeoTIFF) | gemischt, bis ca. 10 m | global | mehrere Namensnennungen, u. a. DGM Österreich CC BY 3.0 AT; Anbieterhinweis „für EC2 gedacht“ | Vorläufige Ausweichlösung (E7); Abruf aus dem Browser gemessen: funktioniert (Zoom 10: PNG 153 KB, GeoTIFF 257 KB je Kachel) |
| Open-Meteo Elevation API | Punkthöhen, 90 m | global | wie Open-Meteo | nur Einzelhöhen, nicht für das Geländemodell |

---

# 3. SCHUTZGEBIETE & REGELN

### Digitize The Planet (DTP)

| Eigenschaft | Wert |
|---|---|
| **URL** | https://digitizetheplanet.org/ |
| **API** | https://platform.digitizetheplanet.org/api/v2/ |
| **Beschreibung** | Globale Schutzgebietsdatenbank |
| **Fachlicher Nutzen** | Schutzgebiete (Nationalpark, Naturschutzgebiet, Wildruhezone, Winterruhezone) mit Regeln und Wildlife |
| **Geplanter Einsatz** | Schutzgebietslayer, Popupinformationen, Tourenanalyse |
| **Lizenzsituation** | 🔬 Zu recherchieren |
| **Priorität** | 🔴 Sehr hoch |
| **Roadmap-Phase** | Phase 1 (Grundlagen) |
| **Zugeordnete Module** | Schutzgebiete, Alpine Risk Engine |
| **Status** | ✅ Produktiv |
| **Abhängigkeiten** | Keine |

**Lokale Dateien:**
```
data/protected_areas_alps.geojson
data/wildlife_entities.json
data/wildlife_probe.json
```

**Skripte:**
```
scripts/fetch_wildlife.py
scripts/fetch_protected_area_details_v2.py
scripts/build_geojson.py
scripts/test_build_geojson.py
```

**Aktualisierung:** Manuelle Aktualisierung über GitHub Action ✅

**Details:** Siehe [WILDLIFE_ANALYSE.md](WILDLIFE_ANALYSE.md) für Tiernamen-Auflösung (Verknüpfungen, Namen, Art `FAUNA`/`FLORA`/`HABITAT`)

---

# 4. INFRASTRUKTUR & WEGE

### OpenStreetMap — Overpass API (🌍 umfassend)

| Eigenschaft | Wert |
|---|---|
| **URL** | https://wiki.openstreetmap.org/wiki/Overpass_API |
| **Test-Tool** | https://overpass-turbo.eu/ |
| **Beschreibung** | Globales Vektordatennetz mit Wegen, Hütten, Infrastruktur |
| **Fachlicher Nutzen** | Wegschwierigkeit (sac_scale), Oberflächentyp, alpine Infrastruktur, Hütten, Trinkwasser, Klettersteige |
| **Relevante Tags** | sac_scale, trail_visibility, surface, tourism=alpine_hut, amenity=shelter, natural=spring, amenity=drinking_water, emergency=*, highway=via_ferrata |
| **Geplanter Einsatz** | Wegschwierigkeit, Infrastruktur, Notunterkünfte, Klettersteige, Alpine Risk Engine |
| **Lizenzsituation** | Open Data (ODbL 1.0) ✅ |
| **Priorität** | 🔴 Sehr hoch |
| **Roadmap-Phase** | Phase 1 (Grundlagen) |
| **Zugeordnete Module** | Infrastruktur, GPX Analyse, Alpine Risk Engine |
| **Status** | Overpass geplant (noch kein Code im Repository); OSM-Kacheln als Basiskarte im Einsatz |
| **Abhängigkeiten** | Keine (unabhängig) |
| **Notizen** | Deckt 80% der relevanten Infrastruktur ab; Datenqualität variabel nach Region |

### Routingdienste BRouter und OSRM (Tourenplaner TP-1, 🌍 im Einsatz)

| Eigenschaft | Wert |
|---|---|
| **URL** | BRouter: `https://brouter.de/brouter?lonlats=lon,lat|lon,lat&profile=hiking-mountain&alternativeidx=0&format=geojson` (Projekt: https://brouter.de/, Quelltext https://github.com/abrensch/brouter); Ersatz: OSRM der FOSSGIS `https://routing.openstreetmap.de/routed-foot/route/v1/foot/lon,lat;lon,lat?overview=full&geometries=geojson&steps=false` (Nutzungsbedingungen: https://routing.openstreetmap.de/about.html) |
| **Beschreibung** | Routing zwischen zwei gesetzten Punkten auf OpenStreetMap-Wegen. BRouter ist ein Open-Source-Router mit dem Profil `hiking-mountain` (Bergwanderwege, meidet Straßen) und liefert je Punkt eine Höhe (SRTM-basiert) mit; der OSRM-Dienst der FOSSGIS (Profil `foot`) springt ein, wenn BRouter nicht antwortet, keine Daten für den Bereich hat oder keinen Weg findet; er liefert keine Höhen (dann aus dem Höhenmodell, RI12) |
| **Fachlicher Nutzen** | Tourenplaner: Route per Klick planen, Abschnitte auf Wegen statt Luftlinie; die fertige Route läuft durch dieselbe Auswertung wie eine GPX-Datei |
| **Antwort** | BRouter: GeoJSON `FeatureCollection` mit einer `LineString` (Koordinaten `[lon, lat, ele]`) und `properties` (`track-length`, `filtered ascend`, `plain-ascend`, `total-time`, `messages`); Fehler als Klartext mit Status 400 oder 500 (z. B. `datafile W30_N20.rd5 not found`, `no track found`). OSRM: JSON mit `code` (`Ok`, `NoRoute`, `NoSegment`), `routes[0].geometry.coordinates`, `distance` |
| **Gemessen (05.12.2026)** | Beide antworten aus dem Browser mit `Access-Control-Allow-Origin: *`; BRouter Igls–Patscherkofel in unter einer Sekunde; Punkt im Atlantik: Status 400 „datafile … not found“ |
| **Lizenzsituation** | Daten: OpenStreetMap-Mitwirkende, ODbL 1.0 ✅ (Namensnennung in der Fußzeile). BRouter: MIT; brouter.de ist ein Community-Server ohne Schlüssel und ohne Garantie. FOSSGIS: freie Nutzung in angemessenem Umfang, keine Massenabfragen, Namensnennung |
| **Datenschutz** | Es gehen nur die beiden Endpunkte eines Abschnitts (6 Nachkommastellen) an den Dienst, nie eine Datei, nie die fertige Route; nur im Modus „Routing auf Wegen“ und nur bei Bedarf (Zwischenspeicher je Abschnitt in der Sitzung; „Weiter planen“ übernimmt die Abschnitte einer gespeicherten Route ohne neuen Abruf). Die FOSSGIS protokolliert jede Anfrage (Nutzungsbedingungen); das steht im Hinweis des Planers. Entscheidung E19 in ROUTE_INTELLIGENCE_PLAN |
| **Nutzungsbedingungen (geprüft 06.12.2026)** | FOSSGIS (routing.openstreetmap.de/about.html, Volltext auf fossgis.de): höchstens eine Anfrage je Sekunde, kein Scraping und keine starke Nutzung, gültiger User-Agent und Referrer (der Browser sendet beides), Namensnennung und Link „fix the map“ (in Fußzeile und Planer). brouter.de: keine Nutzungsregeln veröffentlicht, Server von der FOSSGIS finanziert. Umsetzung: Warteschlange mit höchstens 2 gleichzeitigen Abrufen, Mindestabstand 250 ms (BRouter) bzw. 1,1 s (OSRM) |
| **Grenzen** | Abschnitte über 100 km gehen nicht an den Dienst; Zeitüberschreitung 20 s (Antwort und Inhalt); höchstens 60 Wegpunkte je Route; keine Wahl des Profils in der Oberfläche (Skitour, Rad als eigenes Paket) |
| **Priorität** | 🟠 Hoch |
| **Roadmap-Phase** | Phase 1 (Grundlagen), Arbeitspaket TP-1 |
| **Zugeordnete Module** | GPX Analyse, Tourenplaner |
| **Status** | ✅ Umgesetzt (`js/routing_api.js`, Tests `scripts/test_routing_api.html`) |
| **Notizen** | Bei vielen Nutzern wäre eine eigene BRouter-Instanz (Docker, Segmentdateien für den Alpenraum) fair gegenüber dem Community-Server; eigenes Paket |

### Closures (Sperrungen)

| Eigenschaft | Wert |
|---|---|
| **Beschreibung** | Wege- und Gebietsperrungen |
| **Fachlicher Nutzen** | Sperrungen, Wegsperren, Einschränkungen |
| **Geplanter Einsatz** | Closures Layer, Tourenanalyse |
| **Lizenzsituation** | 🔬 Zu recherchieren |
| **Priorität** | 🟡 Mittel |
| **Status** | ✅ Produktiv |
| **Aktualisierung** | Automatisch ✅ |

### Tirol Data Hub (🇦🇹 regional)

| Eigenschaft | Wert |
|---|---|
| **URL** | https://www.datahub.tirol/leistungen/datenkatalog |
| **Beschreibung** | Open Data Portal des Landes Tirol |
| **Potenziale** | Sperrungen, Forstwege, Infrastruktur, Rettungspunkte, Wildnis-Daten |
| **Geplanter Einsatz** | Infrastruktur-Verfeinerung, Wildlife, Schutzgebiete |
| **Lizenzsituation** | CC BY 4.0 (meist) ✅ |
| **Priorität** | 🟡 Mittel |
| **Roadmap-Phase** | Phase 3 (Gefahrenmodellierung) |
| **Status** | 🔬 Recherche erforderlich |

---

# 5. LAWINENLAGE & SCHNEE

### ALBINA — Euregio Lawinenlage (🇦🇹🇮🇹 operativ)

| Eigenschaft | Wert |
|---|---|
| **URL** | https://lawis.at/lawis_api/public/swagger/ |
| **Bulletin** | https://static.avalanche.report/bulletins/latest/EUREGIO_de_CAAMLv6.json |
| **Beschreibung** | Gemeinsames Lawinenwarnungssystem Euregio (Österreich, Südtirol, Liechtenstein) |
| **Fachlicher Nutzen** | Operative Lawinenwarnungen nach Höhenstufe und Exposition |
| **Geplanter Einsatz** | Lawinenlage-Layer, Tourenwarnungen, Alpine Risk Engine |
| **Lizenzsituation** | CC BY 4.0 ✅ |
| **Priorität** | 🔴 Sehr hoch |
| **Roadmap-Phase** | Phase 2 (Wetterintegration) |
| **Zugeordnete Module** | Lawinenlage, Alpine Risk Engine |
| **Status** | 🟡 In Umsetzung (Test ab Wintersaison 2026/27) |
| **Abhängigkeiten** | OSM (Kontext), DEM (Exposition) |
| **Notizen** | Saisonale Verfügbarkeit (Winter); CC BY 4.0 Lizenz beachten |

**Lokale Dateien:**
```
data/avalanche/euregio.json
data/avalanche/euregio_regions.geojson
```

**Details:** Siehe [LAWINENLAGE_ANALYSE.md](LAWINENLAGE_ANALYSE.md)

### SLF Schweiz — CAAML Bulletin (🇨🇭 operativ)

| Eigenschaft | Wert |
|---|---|
| **URL** | https://aws.slf.ch/api/bulletin/caaml/v4/de/json |
| **Beschreibung** | Schweizer Lawinenwarnungssystem des SLF |
| **Fachlicher Nutzen** | Schweizer Lawinenlage mit Teilstufen (-, =, +) |
| **Geplanter Einsatz** | Lawinenlage-Layer, Tourenwarnungen, Alpine Risk Engine |
| **Lizenzsituation** | CC BY 4.0 ✅ |
| **Priorität** | 🔴 Sehr hoch |
| **Roadmap-Phase** | Phase 2 (Wetterintegration) |
| **Zugeordnete Module** | Lawinenlage, Alpine Risk Engine |
| **Status** | 🟡 In Umsetzung (Test mit archivierten Berichten) |
| **Abhängigkeiten** | OSM, DEM |
| **Notizen** | Komplementär zu ALBINA; erweitert Coverage auf Schweiz; CC BY 4.0 Lizenz |

**Lokale Dateien:**
```
data/avalanche/slf.json
data/avalanche/slf_regions.geojson
```

**Details:** Siehe [LAWINENLAGE_ANALYSE.md](LAWINENLAGE_ANALYSE.md)

**Gemeinsame Pipeline:** Alle Lawinenquellen durchlaufen dasselbe Datenmodell, siehe Abschnitt „Gemeinsame Lawinen-Pipeline“ und [AVALANCHE_ARCHITECTURE.md](AVALANCHE_ARCHITECTURE.md):
```
scripts/avalanche_providers.py     (Provider je Quelle)
scripts/avalanche_sources.py       (Registry der Provider)
scripts/avalanche_model.py         (Normalisierung)
scripts/avalanche_schema.py        (Standardmodell, GeoJSON-Schema)
scripts/fetch_avalanche.py         (zentrale Pipeline)
scripts/test_avalanche_model.py    (Tests)
data/avalanche/index.json          (Verzeichnis für Frontend)
```

---

# 5b. LAWINENLAGE — FOLGEQUELLEN

### Météo-France — Lawinenbulletin (🇫🇷 geplant)

| Eigenschaft | Wert |
|---|---|
| **URL** | https://meteofrance.com/ |
| **Beschreibung** | Französisches Lawinenwarnungssystem |
| **Fachlicher Nutzen** | Lawinenlage in Französischen Alpen |
| **Geplanter Einsatz** | Erweiterung Coverage auf Frankreich |
| **Lizenzsituation** | ⚠️ **Zu recherchieren** |
| **Priorität** | 🟠 Mittel |
| **Roadmap-Phase** | Phase 4 (Internationale Expansion) |
| **Status** | 🔬 Nicht gestartet |
| **Abhängigkeiten** | ALBINA/SLF-Integration (precedent) |
| **Notizen** | Regionale Erweiterung; Lizenz und Nutzungsbedingungen zu klären |

### AINEVA — Italien (🇮🇹 geplant)

| Eigenschaft | Wert |
|---|---|
| **URL** | https://www.aineva.it/ |
| **Beschreibung** | Italienische Lawinen-Datenbank und Warnsystem |
| **Fachlicher Nutzen** | Lawinenlage in italienischen Alpen |
| **Geplanter Einsatz** | Erweiterung Coverage auf Italien |
| **Lizenzsituation** | ⚠️ **Zu recherchieren** |
| **Priorität** | 🟠 Mittel |
| **Roadmap-Phase** | Phase 4 (Internationale Expansion) |
| **Status** | 🔬 Nicht gestartet |
| **Abhängigkeiten** | ALBINA/SLF-Integration |

### ARSO — Slowenien (🇸🇮 geplant)

| Eigenschaft | Wert |
|---|---|
| **URL** | https://www.arso.gov.si/ |
| **Beschreibung** | Slowenisches Lawinenwarnungssystem |
| **Fachlicher Nutzen** | Lawinenlage in slowenischen Alpen |
| **Geplanter Einsatz** | Erweiterung Coverage auf Slowenien |
| **Lizenzsituation** | ⚠️ **Zu recherchieren** |
| **Priorität** | 🟠 Mittel |
| **Roadmap-Phase** | Phase 4 (Internationale Expansion) |
| **Status** | 🔬 Nicht gestartet |

### SLF Forschungsdaten — Lawinenunfälle (🇨🇭 historisch)

| Eigenschaft | Wert |
|---|---|
| **URL** | https://www.slf.ch/ |
| **Beschreibung** | Historische Datenbank von Lawinenunfällen und Ereignissen |
| **Fachlicher Nutzen** | Unfall-Hotspots, historische Analyse, Häufungen nach Exposition/Höhe |
| **Geplanter Einsatz** | Unfallanalyse, Lawinengefahr-Hotspots, Alpine Risk Engine |
| **Lizenzsituation** | 🔬 Zu klären |
| **Priorität** | 🔴 Sehr hoch |
| **Roadmap-Phase** | Phase 3 (Gefahrenmodellierung) |
| **Zugeordnete Module** | Unfallanalyse, Alpine Risk Engine |
| **Status** | 🔬 Geplant |
| **Abhängigkeiten** | DEM, OSM (Kontext) |
| **Notizen** | Enables evidence-based risk calibration |

---

# 6. UNFÄLLE & EREIGNISSE

### BMI Alpinpolizei — Alpinstatistik (🇦🇹 jährlich)

| Eigenschaft | Wert |
|---|---|
| **URL** | https://www.bmi.gv.at/202/alpinpolizei/ |
| **Beschreibung** | Jährliche Statistik von Alpin- und Bergunfällen in Österreich |
| **Fachlicher Nutzen** | Alpine Unfallstatistiken, Unfalltypen (Sturz, Absturz, Erfrierung, etc.) |
| **Geplanter Einsatz** | Unfallanalyse, Risikokalibrierung, Warnsysteme |
| **Lizenzsituation** | Open Data ✅ |
| **Priorität** | 🟠 Hoch |
| **Roadmap-Phase** | Phase 3 (Gefahrenmodellierung) |
| **Zugeordnete Module** | Unfallanalyse, Alpine Risk Engine |
| **Status** | 🔬 Recherche |
| **Abhängigkeiten** | Georeferenzierung notwendig |
| **Offen** | Gibt es georeferenzierte Unfalldaten? (nur PDF-Reports verfügbar?) |
| **Notizen** | Statistiken werden ca. März des Folgejahrs veröffentlicht |

### Kuratorium für Alpine Sicherheit (Österreich)

| Eigenschaft | Wert |
|---|---|
| **URL** | https://alpinesicherheit.at/ |
| **Beschreibung** | Österreichische Unfalldatenbank |
| **Geplanter Einsatz** | Unfalllayer, Unfall-Heatmap |
| **Lizenzsituation** | 🔬 Zu recherchieren |
| **Priorität** | 🟠 Hoch |
| **Status** | 🔬 Recherche |
| **Abhängigkeiten** | API oder Datenexport erforderlich |

---

# 7. KARTOGRAPHISCHE GRUNDLAGEN

### Basemap.at (🇦🇹 Kartografik)

| Eigenschaft | Wert |
|---|---|
| **URL** | https://basemap.at/#anwendungen |
| **Beschreibung** | Österreichische Grundkarten und Hintergrundlayer |
| **Fachlicher Nutzen** | Hintergrundkarten, Orthofotos, Schummerung, Terrain-Kontext |
| **Geplanter Einsatz** | Kartendarstellung, UI/UX-Kontext |
| **Lizenzsituation** | Open Government Data Austria, CC BY 4.0; „for any purpose, even commercially“ ✅ (belegt UX6, siehe unten) |
| **Priorität** | 🟡 Mittel |
| **Roadmap-Phase** | Phase 1 (Grundlagen) |
| **Zugeordnete Module** | GPX Analyse (UI) |
| **Status** | Umgesetzt: Schummerung Gelände (UX7a), Karte Österreich, Luftbild Österreich und Schummerung Oberfläche (UX7f). Kachelvorlagen: `bmaphidpi/normal`, `bmaporthofoto30cm/normal` (jeweils `google3857`, JPEG, Zoom 0–19, 256 px), `bmapoberflaeche/grau` (Zoom bis 17). Host `maps.wien.gv.at` (ohne Ziffer). Die nummerierten Hosts `maps1` bis `maps4` wurden im Netz des Nutzers per Proxy blockiert (ERR_TUNNEL_CONNECTION_FAILED), `maps` funktioniert |
| **Notizen** | Ergänzt OSM-Daten mit amtlichen Kartographien |

### Weitere Kartenquellen für das Kartenmenü (UX6, Recherche am 01.12.2026, kein Code in der Anwendung)

Maßstab laut Arbeitsplan: keine Karte ohne belegte Nutzungserlaubnis. Wichtig vorab: Leaflet lädt Kartenkacheln als Bilder (`<img>`), dafür ist **kein CORS** nötig; CORS betrifft nur Abrufe per `fetch` (Beschreibungen, Höhenraster). Die Kachel-URLs wurden aus dem Arbeitsrechner nicht abgerufen (Netzwerk gesperrt), die Messung im Browser übernimmt `scripts/spike_tile_sources.html`. **Messung 04.12.2026** (headless Chrome, Herkunft 127.0.0.1): OpenStreetMap und Freemap laden in Innsbruck, Zillertal, Dolomiten und Zürich; basemap.at Gelände und Oberfläche über `mapsneu.wien.gv.at` in den drei Orten in Österreich (Zürich erwartungsgemäß nicht); die OpenSlopeMap-WMTS-Beschreibung ist aus dem Browser nicht abrufbar. `maps1` bis `maps4` waren in dieser Umgebung nicht erreichbar, die Anwendung nutzt `maps.wien.gv.at` (geprüft, lädt mit und ohne Referrer).

| Quelle | Kachelschema und URL | Zoom, Abdeckung | Lizenz, Namensnennung | Nutzungsbedingungen, Kosten, Last | Aktualität | Entscheidung |
|---|---|---|---|---|---|---|
| **basemap.at Gelände** (Schummerung) und **Oberfläche** (Höhe von Bäumen und Gebäuden) | WMTS, `google3857` (Web-Mercator), JPEG, Graustufen: `https://maps1.wien.gv.at/basemap/bmapgelaende/grau/google3857/{z}/{y}/{x}.jpeg` (bzw. `bmapoberflaeche`). Die offizielle Seite nennt als Endpunkt der Beschreibung `https://mapsneu.wien.gv.at/basemapneu/1.0.0/WMTSCapabilities.xml`; die abgerufene ältere Beschreibung (`…/basemap/1.0.0/…`) nennt die Hosts `maps1` bis `maps4.wien.gv.at`. Welcher Host gilt, klärt der Spike | Zoom 0 bis 17 (1 m Auflösung); Österreich mit Randgebieten (Länge 8,78 bis 17,5 Ost, Breite 46,36 bis 49,04 Nord), also ohne Schweiz, Trentino und Südtirol südlich von Bozen | Open Government Data Austria und CC BY 4.0, „for any purpose, even commercially“; Namensnennung „Datenquelle: basemap.at“ mit Link auf basemap.at | Keine Gebühren; keine eigenen Bedingungen für Kachelabruf aus Webanwendungen, keine Ratenbegrenzung angegeben; gemeinsame Infrastruktur aller Nutzer, Verfügbarkeit 99,985 %, kein Exklusivvertrag | Gelände und Oberfläche jährlich | **Ja**, seit UX7a als Layer „Schummerung Österreich“ eingebaut (Host `maps.wien.gv.at`, Grenzen Österreich, Zoom 17 nativ); Browsermessung offen; nur für Österreich |
| **Freemap** (freemap.eu, Freemap Slovakia), Ebene Outdoor | `https://outdoor.tiles.freemap.sk/{z}/{x}/{y}` (auch `@2x` bis `@4x`) | Zoombereich nicht dokumentiert; Premium-Nutzer erhalten „higher zoom levels on selected map layers“; Outdoor-Karte für 46 europäische Länder, Relief aus nationalen Geländemodellen in 18 Ländern | Kartografie CC BY-SA 2.0; vorgeschrieben: „Mapový vizuál: (c) Freemap Slovakia, CC-BY-SA 2.0“ und „© OpenStreetMap contributors“, bei Kacheln mit ODbL- und CC-BY-SA-Hinweis; DMR20-Relief nur als Bitmap zusammen mit der Freemap-Karte weitergebbar | „The tile sets are free, but please contact the team before using them in larger or high-traffic projects.“ Eine Kachel-API mit Bedingungen wird nicht beschrieben | laufend (OSM-basiert) | **Später**: erst nach Rückfrage beim Team (Betrieb, erwartete Last) und Messung, ob die Zoomstufen ohne Premium reichen und die Alpen abgedeckt sind |
| **OpenSlopeMap** (openslopemap.org, Hangneigung für Skitouren) | WMTS `https://wmts.openslopemap.org/wmts`; Kartenbezeichnungen und Kachelvorlage stehen nicht auf den gelesenen Seiten, sie kommen aus der Beschreibung (Spike) | Zoom nicht genannt; Österreich, Südtirol, Trentino, Bayern, Slowenien (Projektbericht 2017/18 und Lizenzseite; Schweiz separat); Höhendaten je Land 5 bis 50 m aus offenen Landesdaten | CC BY-SA; Namensnennung „OpenSlopeMap.org“ (Link) | „Eine entgeltliche Weitergabe oder Verwendung in sonstigen Projekten/Webangeboten/Webseiten“ ist ohne ausdrückliche Zustimmung nicht erlaubt; privater Gebrauch frei; keine Lastgrenzen genannt; kostenlos | Datenstände je Land, ohne Datum | **Später**: Zustimmung des Betreibers einholen (Verwendung in einem Webangebot), danach Beschreibung lesen und Layer festlegen. Hängt davon ab, ob Mountain Radar als nicht-kommerzielles Projekt auftritt (Betreiberstatus bestätigen) |
| **Freizeitkarte OSM** (freizeitkarte-osm.de) | **kein Online-Kachelserver**; angeboten werden Downloads (Garmin, Android/Mapsforge) | – | Karten frei für beliebige Zwecke, Daten ODbL, Höhendaten Sonny (CC BY 4.0), USGS (Public Domain), JAXA (CC BY 4.0) | Nutzung auf eigene Gefahr; Spenden freiwillig | Download-Stände | **Nein** für das Kartenmenü (keine Kacheln zum Abruf; eigene Kachelerzeugung nicht im Umfang) |

**Schummerungskarten Österreich:** Der Wunsch wurde als basemap.at Gelände (Schummerung) gelesen. Ein gleichnamiger Beitrag steht in den Neuigkeiten von OpenSlopeMap, der Inhalt war nicht abrufbar; die Schummerung der Länder (z. B. Steiermark als WMS) wäre ein anderer Weg und ist nicht Teil dieser Entscheidung.

**Quellen der Recherche:** basemap.at (Startseite, Rasterprodukte, Produkte), WMTS-Beschreibung `mapsneu.wien.gv.at/basemap/1.0.0/WMTSCapabilities.xml`, OSM-Wiki „AT/basemap“; Freemap (Wiki `wiki.freemap.sk/Copyright`, OSM-Wiki „Freemap Slovakia“, `freemap.sk/llms.txt`); OpenSlopeMap (Seiten „Lizenzen“ und „OpenSlopeMap via WMTS“, Powderguide-Bericht, ODIN-Handbuch); Freizeitkarte (Impressum der Android-Seite). Das Netzwerk des Arbeitsrechners erreicht die Kachelserver nicht; die Aussagen stammen aus den gelesenen Seiten und sind vor dem Einbau einer Karte durch den Spike und, wo nötig, durch Anfrage beim Betreiber zu bestätigen.

### Leaflet Plugins

| Eigenschaft | Wert |
|---|---|
| **URL** | https://leafletjs.com/plugins.html |
| **Beschreibung** | Umfangreiche Plugin-Bibliothek für Kartenvisualisierung |
| **Fachlicher Nutzen** | Kartenfunktionen, GPX-Import, Analysewerkzeuge, Layer-Management |
| **Geplanter Einsatz** | Frontend-Komponenten für GPX-Visualisierung und -Analyse |
| **Lizenzsituation** | Gemischt (meist Open Source) ✅ |
| **Priorität** | 🟡 Mittel |
| **Status** | In Umsetzung |
| **Abhängigkeiten** | Keine |

---

# 8. WETTER — ERWEITERTE QUELLEN

### Meteomatics Weather API

| Eigenschaft | Wert |
|---|---|
| **URL** | https://www.meteomatics.com/en/weather-api/ |
| **Beschreibung** | Kommerzielle erweiterte Wetterdaten und Prognosen |
| **Fachlicher Nutzen** | Hochauflösende Wetter-Prognosen, Windmodelle, Temperaturgradienten |
| **Geplanter Einsatz** | Alternative/Ergänzung zu GeoSphere, Mikroklima-Modellierung |
| **Lizenzsituation** | Kommerziell 💰 |
| **Priorität** | 🟢 Niedrig-Mittel |
| **Roadmap-Phase** | Phase 3+ (Optional) |
| **Status** | Alternative Quelle |
| **Abhängigkeiten** | GeoSphere (Primär) |
| **Notizen** | Fallback/Ergänzung; höhere Granularität, aber kommerziell |

---

# 9. TOOLBOX-DATENQUELLEN

Datenquellen speziell für die Mountain Radar Toolbox (Website + Mobile App).

### Browser Geolocation API

| Eigenschaft | Wert |
|---|---|
| **Beschreibung** | Standard-Browser-API für Standorterkennung |
| **Fachlicher Nutzen** | Nutzer-Standort für Entfernungsmessung |
| **Geplanter Einsatz** | WEB-T4 umgesetzt (nur auf Knopfdruck, nicht gespeichert); MOB-T4, MOB-T5 geplant — Standort-basierte Werkzeuge |
| **Lizenzsituation** | Open Standard (W3C Geolocation API) ✅ |
| **Priorität** | 🔴 Sehr hoch |
| **Roadmap-Phase** | Phase 1 (Website Toolbox) |
| **Zugeordnete Module** | Mountain Radar Toolbox (Website) |
| **Status** | ✅ Verfügbar in allen modernen Browsern |
| **Abhängigkeiten** | HTTPS-Verbindung, Nutzer-Erlaubnis |
| **Notizen** | Genauigkeit 10-100m je nach Device/Location |

### Ephemeris-Daten für Sonnenstand & Mondphasen

| Eigenschaft | Wert |
|---|---|
| **URL** | https://github.com/mourner/suncalc |
| **Beschreibung** | Berechnung von Sonnenaufgang, Sonnenuntergang, Mondphasen |
| **Fachlicher Nutzen** | Touren-Planung nach Lichtverhältnissen, Fotografie |
| **Geplanter Einsatz** | MOB-T6 (Sonnenstand), Mondphase, Golden Hour |
| **Lizenzsituation** | MIT ✅ (Open Source) |
| **Priorität** | 🟢 Niedrig-Mittel |
| **Roadmap-Phase** | Phase 5 (Mobile App Erweiterte Werkzeuge) |
| **Status** | 🟡 Geplant |
| **Abhängigkeiten** | Keine (nur Koordinaten + Zeit) |
| **Notizen** | SunCalc.js ist leicht und offline-fähig. Für die Route-Intelligence-Linie (RI15f) wurde entschieden, den Sonnenstand im eigenen Code zu berechnen (E16 im Route Intelligence Plan); SunCalc wird dort nicht eingebunden. Umgesetzt in `js/sun_logic.js` (RI15f, Näherung nach Meeus, ohne externe Daten). Die Hangbesonnung (RI15g, `js/slope_sun_logic.js`) nutzt dieselbe eigene Berechnung und keine neue Datenquelle. Für MOB-T6 (Phase 5) ist die Wiederverwendung des Moduls möglich |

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
| **Status** | ✅ Bereits in OSM vorhanden |
| **Abhängigkeiten** | OSM Overpass API |
| **Notizen** | Kritisch für Notfall-Szenarien |

### Smartphone Sensor APIs

| Eigenschaft | Wert |
|---|---|
| **Beschreibung** | Smartphone-Sensoren für Mobile App (Magnetometer, Accelerometer, Gyroskop, GPS) |
| **Fachlicher Nutzen** | Kompass, Hangneigungsmesser, Standort-Sensoren |
| **Geplanter Einsatz** | MOB-T1, MOB-T2, MOB-T3, MOB-T5 |
| **Lizenzsituation** | Native APIs (Android, iOS) ✅ |
| **Priorität** | 🔴 Sehr hoch |
| **Roadmap-Phase** | Phase 4 (Mobile App) |
| **Status** | 🟡 Geplant |
| **Abhängigkeiten** | Mobile App Framework (React Native, Flutter o.ä.) |
| **Notizen** | Erfordert OS-Erlaubnis, Batterieintensiv |

---

# Abhängigkeitsmatrix

```
Alpine Risk Engine (Zielmodul)
├── Geländeanalyse
│   ├── DEM ✓ (Foundation)
│   ├── Meteostat (Steinschlag/Muren)
│   └── Exposition (aus DEM)
│
├── Wetterrisiko
│   ├── GeoSphere ✓ (Primary)
│   └── Meteostat (Historisch)
│
├── Lawinenlage
│   ├── ALBINA ✓ (Euregio)
│   ├── SLF ✓ (Schweiz)
│   ├── Météo-France (Frankreich)
│   ├── AINEVA (Italien)
│   └── ARSO (Slowenien)
│
├── Infrastruktur
│   ├── OSM ✓ (Primary)
│   ├── Tirol Data Hub (Regional)
│   └── Basemap.at (Context)
│
└── Unfallanalyse
    ├── SLF Forschungsdaten ✓
    └── BMI Alpinpolizei (AT)
```

---

# Lizenzsituation Übersicht

| Quelle | Lizenz | Status |
|---|---|---|
| DEM AT (BEV ALS 1 m) | CC BY 4.0 ✅ | Klar; DGM 10 m: CC BY 3.0 AT, Stand unbestätigt |
| DEM swissALTI3D | OGD, Quellenangabe Pflicht ✅ | Frei, auch kommerziell; Zugang bei übermäßiger Nutzung einschränkbar |
| DEM Copernicus (OpenTopography) / Terrain Tiles | je Quelle, siehe oben | Nutzungsbedingungen von OpenTopography und Namensnennung vor Einbau zu bestätigen |
| OSM | ODbL 1.0 ✅ | Klar |
| GeoSphere | CC BY 4.0 ✅ | Klar |
| Basemap.at | CC BY 4.0 und OGD Austria, auch kommerziell ✅ | Klar (UX6), Namensnennung „Datenquelle: basemap.at“ |
| Freemap (Kacheln) | CC BY-SA 2.0 (Kartografie), ODbL (Daten) | Nutzung frei, Rückfrage bei größerem Einsatz; eingebaut mit UX7b, Anfrage vor Veröffentlichung nachholen |
| OpenSlopeMap | CC BY-SA | Verwendung in Webangeboten nur mit Zustimmung (UX6) |
| Freizeitkarte OSM | frei, ODbL | keine Kacheln (UX6) |
| ALBINA/SLF | CC BY 4.0 ✅ | Klar |
| Meteostat | CC0 ✅ | Klar |
| Tirol Hub | CC BY 4.0 (meist) ✅ | Klar |
| Leaflet | MIT/gemischt ✅ | Klar |
| Browser APIs | Open Standards ✅ | Klar |
| Ephemeris-Daten | MIT ✅ | Klar |
| **Digitize The Planet** | ⚠️ **Zu recherchieren** | Offen |
| **Closures** | ⚠️ **Zu recherchieren** | Offen |
| **Météo-France** | ⚠️ **Zu recherchieren** | Offen |
| **AINEVA** | ⚠️ **Zu recherchieren** | Offen |
| **ARSO** | ⚠️ **Zu recherchieren** | Offen |
| **BMI** | ⚠️ **Zu recherchieren** | Offen |
| Meteomatics | Kommerziell 💰 | Klar |

---

# Priorisierungslogik

🔴 **Sehr hoch**: Foundation (DEM, OSM, GeoSphere, ALBINA/SLF, Browser APIs)  
🟠 **Hoch**: Unfallanalyse, Erweiterung (Météo-France, AINEVA, ARSO)  
🟡 **Mittel**: Kontext/Verfeinerung (Basemap, Tirol Hub, Meteostat, Leaflet)  
🟢 **Niedrig**: Optional/Zukunft (Meteomatics, Ephemeris für Toolbox)

---

# Offene Rechercheaufgaben

## Sehr hohe Priorität
- [x] ALBINA Euregio
- [x] SLF Schweiz
- [ ] Digitize The Planet Lizenz
- [ ] Closures Details
- [ ] GeoSphere Integration

## Hohe Priorität
- [ ] SLF Forschungsdaten Lizenz
- [ ] BMI Daten Georeferenzierung
- [ ] Méteo-France Lizenz & API
- [ ] AINEVA Lizenz & API
- [ ] ARSO Lizenz & API

## Mittlere Priorität
- [ ] Tirol Data Hub Details
- [ ] Zusätzliche DEM für andere Länder (Kandidaten und Lizenzfragen: siehe RI11)
- [ ] Kuratorium für Alpine Sicherheit

## Hangneigung selbst berechnen (UX7d, Spike)

| Punkt | Stand 03.12.2026 |
|---|---|
| Idee | Neigung im Browser aus den Höhenkacheln rechnen (Horn-Verfahren, `js/slope_logic.js`), farbig ab 30° (30–35, 35–40, 40–45, über 45°); keine Kacheln Dritter, deshalb keine Zustimmung eines Kartenbetreibers nötig (anders als OpenSlopeMap, zurückgestellt) |
| Datenbasis | AWS Terrain Tiles (Terrarium-PNG, CORS ist in der Anwendung schon bestätigt, Zoom 12 ca. 26 m Zelle), gemischtes Höhenmodell; Copernicus GLO-30 (Oberflächenmodell, 30 m) |
| Lizenz abgeleiteter Darstellung | **Nicht abschließend geklärt.** Die Terrain Tiles verlangen mehrere Namensnennungen (u. a. DGM Österreich CC BY 3.0 AT); eine daraus berechnete Ebene ist eine abgeleitete Darstellung und trüge diese Namensnennungen mit. Copernicus erlaubt Nutzung und Ableitungen mit Quellenangabe („Contains modified Copernicus Sentinel/DEM data“, Wortlaut vor Einbau prüfen). Rechtsprüfung vor einem Einbau (UX7e). |
| swissALTI3D 2 m, GeoTIFF, LZW, CORS * (`data.geo.admin.ch`) | Nutzung ab 05.12.2026 als Höhenquelle des Kartenlayers Hangneigung Schweiz (CT-3a), davor als Referenz in HN-1. Neue externe Anfragen des Browsers an data.geo.admin.ch, nur solange der Layer eingeschaltet ist und ab Zoomstufe 15: (a) Kachelliste (STAC) je 5-km-Block: GET `https://data.geo.admin.ch/api/stac/v0.9/collections/ch.swisstopo.swissalti3d/items?bbox=<west>,<süd>,<ost>,<nord>&limit=100` (JSON, klein; je Kachel die neueste Ausgabe, Jahr wechselt je Kachel, 2019 bis 2023 beobachtet); (b) Kacheln: GET `https://data.geo.admin.ch/ch.swisstopo.swissalti3d/swissalti3d_<Jahr>_<E>-<N>/swissalti3d_<Jahr>_<E>-<N>_2_2056_5728.tif` (1 km², etwa 1,1 bis 1,2 MB, GeoTIFF mit LZW, 500 x 500 Zellen zu 2 m). Mengen am Desktop (1440 x 900): Zoom 15 etwa 30 Kacheln (etwa 35 MB, 9 bis 10 s), Zoom 14 etwa 100 Kacheln (24 s), mobil (390 px) Zoom 15 etwa 12 Kacheln. Zwischenspeicher im Arbeitsspeicher (64 Kacheln), kein Dauerspeicher. Datenschutz: swisstopo erhält IP-Adresse und die Rechtecke der angefragten Kacheln (Kartenausschnitt), keine Cookies, keine Nutzerdaten. Außerhalb eines groben Rechtecks um die Schweiz (45,80 bis 47,85 N, 5,90 bis 10,60 O) erfolgt keine Anfrage. Lizenz Open Government Data, Quellenangabe 'swisstopo swissALTI3D' in Kartenquelle, Fußzeile und Legende. Bei übermäßiger Nutzung kann swisstopo den Zugang einschränken; Dienstverfügbarkeit nicht zugesichert; bei Ausfall zeigt der Layer 'Höhendaten nicht abrufbar'. Seit CT-3b nutzt auch der Kartenlayer Sonne und Schatten Schweiz dieselben Kacheln wie der Layer Hangneigung (gemeinsamer Abruf und Zwischenspeicher, STAC je 5-km-Block und 2-m-GeoTIFF unter data.geo.admin.ch); die Kacheln werden blockweise (256 m) erst bei Bedarf entpackt. Keine neue Quelle. |
| Fachliche Grenzen | Zellgröße 26 bis 30 m glättet Rinnen und Kanten (lawinenrelevante Hänge werden eher unterschätzt); Oberflächenmodell: Wald und Gebäude erscheinen steiler; Zellen am Kartenrand brauchen Nachbarkacheln (3×3 Abrufe je Kachel). Die Ebene ist **keine Lawinenlage** und darf nicht so benannt werden („Hangneigung (Gelände ca. 30 m)“, Hinweis in der Legende). |
| Vergleich | swisstopo „Hangneigung ab 30°“ (`ch.swisstopo.hangneigung-ueber_30`, Open Government Data) gilt als Referenz für die Schweiz; die Messseite vergleicht 8 Stichpunkte |
| Messung 1 (03.12.2026, Browser, Pages) | AWS-Höhenkacheln per CORS lesbar; Holen 300–400 ms (kalt) bzw. 40 ms (Cache), Rechnen ca. 60 ms je Kachel. Vergleich mit swisstopo „ab 30°“ an 8 Punkten: 5 stimmen überein (Eiger-Nordwand und vier flache Punkte); Bernina-Flanke wird unterschätzt (16° statt über 30°, Glättung durch 26-m-Zellen), Matterhorn-Nordseite überschätzt (35° gegen „nicht über 30°“), der Punkt „Engadin Talboden“ liegt vermutlich am Hang (Koordinate zu prüfen). (Die Anteile je Kachel bei z12 und z13 sind nicht vergleichbar, die Kacheln decken verschiedene Ausschnitte ab.) Die swisstopo-Abfrage über „identify“ ist nicht möglich („No GeoTable“), der Vergleich läuft über das Pixel der WMTS-Kachel. Fazit: für Übersicht brauchbar, als Lawinenhinweis zu grob. |

### Bessere Daten für Österreich (Recherche 03.12.2026)

| Quelle | Auflösung, Zugang | Lizenz | Befund |
|---|---|---|---|
| BEV Digitales Geländehöhenmodell, Höhenraster 5 m (`EL.GridCoverage_R5`) | 5 m, ganz Österreich, photogrammetrisch, Stand 2020, nicht mehr aktualisiert. Download `https://data.bev.gv.at/download/DGM/Hoehenraster/DGM_R5.tif` (COG, 20 GB, EPSG:31287); öffentlicher WMS `https://data.bev.gv.at/geoserver/INSdataEL/wms` (EPSG:31287, laut Fähigkeitenabruf auch 3857; Ausgabe `image/geotiff` und `image/tiff`) | CC BY 4.0 laut Metadatensatz (data.bev.gv.at), das Produktblatt nennt keine Lizenz und verweist auf UrhG und BEV-Bedingungen; WMS: `Fees NONE`, `AccessConstraints NONE`; Wortlaut der Namensnennung nicht angegeben | Kandidat für eine Ebene (WMS rechnet nach 3857 um, kein eigenes Reprojizieren nötig); CORS und Rasterwerte stehen mit `scripts/spike_hangneigung_at.html` aus |
| BEV ALS DTM 1 m (Laserscan) | Kacheln zu 50 km, EPSG:3035, 8 GB je Kachel, Schema `https://data.bev.gv.at/download/ALS/DTM/20250915/ALS_DTM_CRS3035RES50000mN<N>E<E>.tif`; CORS und Range früher gemessen. Der WMS `EL-ALS-DTM` verlangt eine **Registrierung** (wsa.bev.gv.at) und scheidet für eine freie Ebene aus | CC BY 4.0 (Standardlizenz laut Metadaten) | feinste Daten; Kompression und Übersichtsstufen noch zu prüfen (Spike); für ganz Österreich nicht in einem statischen Webauftritt auslieferbar |
| Land Tirol Laserscan (DGM/DOM bis 50 cm) | Download je Blatt (GeoTIFF), landesweit als GeoTIFF, WCS ohne Kachelraster (Adresse auf der Seite nicht genannt) | „frei und kostenlos“; Open-Data-Bedingungen des Landes: CC BY 4.0, Namensnennung „Datenquelle: Land Tirol - data.tirol.gv.at“, Hinweis an opendata@tirol.gv.at, wo Anwendungen mit den Daten zu finden sind; ob die Laserscandaten darunter fallen, ist nicht belegt | nur Tirol; zusätzliche Option, sobald Lizenz und Dienst bestätigt sind |
| geoland DGM 10 m (alte Länder-Zusammenstellung) | 10 m | CC BY 3.0 AT | durch das BEV-Raster ersetzt, nicht weiter verfolgt |

**Annahme zu prüfen:** Das BEV-Raster 5 m steht laut Metadatensatz unter CC BY 4.0; das Produktblatt widerspricht dem nicht ausdrücklich, nennt aber die Lizenz nicht. Vor einem Einbau BEV anschreiben (kundenservice@bev.gv.at) oder die Lizenz im Metadatensatz bestätigen.

**Messung 3 (03.12.2026, swisstopo-Vergleich bei z12/13/14):** je 6 von 9 Punkten, immer dieselben drei Abweichungen (Matterhorn-Nordseite überschätzt, Bernina-Flanke unterschätzt, Engadin-Punkt vermutlich falsch gelegt); feinere Zoomstufen helfen nicht, weil die Quelldaten etwa 10 m auflösen. **Thema zurückgestellt; vollständige Übergabe (Optionen, Aufwand, Startvorlage): `docs/HANGNEIGUNG_UEBERGABE.md`.**

**Messung 2 (03.12.2026, zweiter Lauf):** Weder WMS (`image/geotiff`, `image/tiff`; 16-Bit-PNG nicht unterstützt) noch WCS (1.0.0 und 2.0.1 liefern Fehler, keine Abdeckungen aufgelistet) geben echte Höhenwerte des 5-m-Rasters heraus; alles per CORS erreichbar, aber nur 8-Bit-Bilder. Der Weg über den BEV-Dienst entfällt damit. Offen: direktes Lesen der COG-Dateien (5 m: EPSG:31287; 1 m: BigTIFF, EPSG:3035) mit eigener Umrechnung, oder feinere AWS-Zoomstufen (z13/z14, Messung `spike_hangneigung.html` erweitert).

**Messung 2 (03.12.2026, erster Lauf):** Der BEV-WMS ist aus dem Browser erreichbar (CORS), liefert als `image/tiff` aber nur **8-Bit-Bilder** (gestylt, keine Höhenwerte). Das 1-m-Laser-COG ist **BigTIFF** (Kachelname `N2650000E4400000` für Innsbruck, Datei vorhanden), `js/dem_tiff.js` unterstützt BigTIFF nicht. Zweiter Lauf prüft 16-Bit-PNG, WCS 1.0.0/2.0.1 und weitere Formate (Messseite erweitert). Ursprünglich vorgesehen war: `scripts/spike_hangneigung_at.html` (WMS 5 m: CORS, Format, Zeit, Neigung gegen AWS; ALS 1 m: Kopf, Kompression, Fenster, Anteil über 30° bei 1, 5, 13, 26 m).

---

## Symbole im Popup (UX9)

| Satz | Lizenz | Pflicht | Verwendung |
|------|--------|---------|------------|
| Lucide (lucide.dev, Paket `lucide-static` 0.544.0) | ISC | Urheberhinweis und Lizenztext beibehalten | Tiere, Regeln; Pfade in `js/icon_set.js` |
| Tabler Icons (tabler.io/icons, Paket `@tabler/icons` 3.34.0) | MIT | Urheberhinweis und Lizenztext beibehalten | Hirsch, Wildschwein, Fledermaus, Schmetterling, Spinne, Pfote, Pferd, Pilz, Gleitschirm, Schwimmen, Angelhaken |

Urheberhinweise: Lucide: Copyright (c) Lucide Contributors 2025; Teile Copyright (c) Cole Bemis 2013–2023 (Feather, MIT). Tabler: Copyright (c) 2020–2024 Paweł Kuna. Beide Lizenzen erlauben Nutzung, Kopie und Änderung auch ohne Entgelt; der Hinweis steht im Kopf von `js/icon_set.js`. Die Symbole sind keine Daten Dritter und lösen keine Anfragen aus (eingebettet, keine Nachladung).

---

### Lawinenlage Österreich (UX-Folge, 04.12.2026)

| Punkt | Stand |
|---|---|
| Ziel | Alle österreichischen Warngebiete anzeigen (bisher nur Tirol über Euregio), danach der Alpenbogen |
| Quelle Salzburg, Steiermark, Oberösterreich, Vorarlberg | EAWS-Sammeldatei „GEOSPHERE“ bei lawinen-warnung.eu: `https://static.lawinen-warnung.eu/bulletins/{Datum}/{Datum}_GEOSPHERE_{de\|en}_CAAMLv6.json` (CAAML v6; die XML-Fassung desselben Namens ist über Suchtreffer belegt, die JSON-Adresse und `latest/` sind Annahmen nach dem Muster von avalanche.report). Regionen: `AT-04-01…08`, `AT-05-01…21`, `AT-06-01…18`, `AT-08-01…07`; die Datei enthält auch Bayern (`DE-BY-11…60`) und Slowenien (`SI-1…10`). GeoSphere Austria betreibt im Auftrag der Länder die Dienste für Salzburg, Steiermark und Niederösterreich (laut geosphere.at); Oberösterreich und Vorarlberg haben eigene Dienste |
| Quelle Kärnten | `https://static.avalanche.report/bulletins/{Datum}/{Datum}_AT-02_{de\|en}_CAAMLv6.json` (belegt für `en`), CC BY 4.0 wie die übrigen Daten von avalanche.report; die Datei enthält auch Nachbarregionen (Osttirol, Südtirol), die der Provider herausfiltert |
| Lizenz Sammeldatei | **Nicht bestätigt.** Die Dateien tragen keine Lizenzangabe. Annahme: CC BY 4.0 wie bei avalanche.report; im Provider und in der Fußzeile als „Lizenz in Klärung“ gekennzeichnet. Vor einer Veröffentlichung klären (Anfrage an die Betreiber über avalanche.report bzw. die Länder-Warndienste) |
| Technik | `FallbackCaamlV6Provider` probiert mehrere Adressen (latest, heute, gestern; de, en); erste mit Bulletin gewinnt, Protokollzeile „Adresse: …“ zeigt, welche. Optionale Polygondateien (`AT-03`) dürfen fehlen. Tests: `scripts/test_avalanche_austria.py` |
| Nicht prüfbar aus der Entwicklungsumgebung | Alle Adressen (Netz gesperrt). Der erste Lauf des Workflows „Lawinenlage“ entscheidet: Protokoll lesen (welche Adresse, wie viele Regionen mit Bericht, „Polygone ohne Bericht“) |
| Offen | Niederösterreich (`AT-03`: bisher keine Region in der Sammeldatei gesehen), Liechtenstein, Bayern und Slowenien aus derselben Sammeldatei (Kennungen der Polygone abgleichen: `SI`-Polygone heißen teils `SI4`), Frankreich (Météo-France), Italien (AINEVA, Meteomont), Details siehe Architektur, Abschnitt „Weitere Länder“ |

---

# Versionshistorie

| Version | Datum | Änderung |
|---------|-------|----------|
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



---

# 1. Digitize The Planet (DTP)

## Status

✅ Produktiv

---

## Quelle

Website:

https://digitizetheplanet.org/

Plattform:

https://platform.digitizetheplanet.org/

API:

https://platform.digitizetheplanet.org/api/v2/

---

## Lizenz

🔬 Lizenzbedingungen dokumentieren

Zu prüfen:

- Nutzungsbedingungen
- Veröffentlichungsrechte
- Kartenintegration
- Attribution

---

## Aktualisierungsintervall

Quelle:

Unbekannt

Projektseitig:

Manuelle Aktualisierung über GitHub Action.

---

## Aktualisierung

### Workflow

```text
GitHub Actions
↓
Schutzgebiete aktualisieren
↓
Run workflow
```

### Status

✅ Funktioniert

### Automatisch

❌ Nein

### Manuell

✅ Ja

---

## Verwendete Daten

### Schutzgebiete

- UUID
- Name
- Kategorie
- Beschreibung

### Kategorien

- Nationalpark
- Naturschutzgebiet
- Wildruhezone
- Winterruhezone
- weitere Kategorien

### Wildlife

- Verknüpfungen Schutzgebiet → Schutzgut (`protected_entity_id`) über `GET /wildlife` (`id` = Verknüpfung, `protected_area_uuid`, `protected_entity_id`). Die `id` eines Wildlife-Eintrags in den Gebietsdetails ist die Verknüpfungs-ID.
- Namen und Art der Schutzgüter (`type`: `FAUNA`, `FLORA`, `HABITAT`) über `GET /protected-entities` (8079 Einträge, alle 564 benötigten aufgelöst)
- Details, Prüfung der Zuordnung an echten Daten und Grenzen: [WILDLIFE_ANALYSE.md](WILDLIFE_ANALYSE.md), Abschnitt 7

### Regeln

- Verhaltensregeln
- Schutzvorschriften

---

## Lokale Dateien

```text
data/protected_areas_alps.geojson
```

```text
data/wildlife_entities.json
```

```text
data/wildlife_probe.json
```

---

## Skripte

```text
scripts/fetch_wildlife.py
```

```text
scripts/fetch_protected_area_details_v2.py
```

```text
scripts/build_geojson.py
```

```text
scripts/test_build_geojson.py
```

---

## Verwendung im Projekt

- Schutzgebietslayer
- Popupinformationen
- Wildlife
- Regeln
- Tourenanalyse (zukünftig)

---

# 2. Closures

## Status

✅ Produktiv

---

## Quelle

🔬 Dokumentation ergänzen

---

## Lizenz

🔬 Recherche erforderlich

---

## API

🔬 Dokumentation ergänzen

---

## Aktualisierungsintervall

✅ Automatisch

---

## Verwendete Daten

- Sperrungen
- Wegsperren
- Einschränkungen

---

## Verwendung im Projekt

- Closures Layer
- Popupinformationen
- Tourenanalyse (zukünftig)

---

# 3. Wetter

## Status

✅ Produktiv

---

## Quelle

🔬 Dokumentation ergänzen

---

## Lizenz

🔬 Recherche erforderlich

---

## API

🔬 Dokumentation ergänzen

---

## Aktualisierungsintervall

✅ Automatisch

---

## Verwendete Daten

- Temperatur
- Niederschlag
- Wind
- Wetterlage

---

## Verwendung im Projekt

- Wetterlayer
- Tourenanalyse
- KI-Auswertung

---

# 4. Lawinenlage Euregio Tirol, Südtirol, Trentino (ALBINA)

## Status

🟡 Umgesetzt. Pipeline, Workflow und Frontend sind getestet (Frontend mit archivierten Berichten vom 15.03.2026 in einem Headless-Browser). Der Test mit aktuellen Berichten steht aus, weil der Lawinenwarndienst die Saison 2026/27 noch nicht begonnen hat: Der aktuell veröffentlichte Bericht ist der letzte des Winters 2025/26 (gültig bis 03.05.2026).

Analyse, Datenmodell, Unterschiede zur Schweiz: [LAWINENLAGE_ANALYSE.md](LAWINENLAGE_ANALYSE.md)

---

## Quellen

| Quelle | URL | Lizenz |
|---|---|---|
| Bulletin (CAAML v6, deutsch) | https://static.avalanche.report/bulletins/latest/EUREGIO_de_CAAMLv6.json | CC BY 4.0 |
| Bulletin-Archiv | `https://static.avalanche.report/bulletins/{Datum}/{Datum}_EUREGIO_de_CAAMLv6.json` | CC BY 4.0 |
| Mikroregion-Polygone | https://gitlab.com/eaws/eaws-regions (`public/micro-regions/{AT-07,IT-32-BZ,IT-32-TN}_micro-regions.geojson.json`) | CC0 1.0 |
| Symbole, Bezeichnungen, Farben | https://gitlab.com/albina-euregio/albina-website (`public/images/pro/`, `app/i18n/caaml/de.json`) | AGPL-3.0, Grafiklizenz offen |
| Open-Data-Übersicht | https://lawinen.report/more/open-data | |

Namensnennung: „Lawinenwarndienste Tirol, Südtirol und Trentino (Euregio, avalanche.report)“, CC BY 4.0. Sie steht in Legende, Popup, Kartenquellenangabe und Seitenfuß.

## Aktualisierungsintervall

Quelle: Regelbericht täglich um 17:00 Ortszeit für den Folgetag (beobachtet), bei Bedarf außerplanmäßige Updates. Außerhalb der Wintersaison keine neuen Berichte, `latest` bleibt auf dem letzten Bericht stehen.

Projektseitig: GitHub Action `Lawinenlage aktualisieren` (`.github/workflows/update-avalanche.yml`) für alle Lawinenquellen gemeinsam, täglich 07:20 und 16:20 UTC sowie manuell. ✅ Automatisch, ✅ Manuell.

## Verwendete Daten

- Region (`regionID`, Name), Mikroregion-Polygone
- Gefahrenstufen (1 bis 5, `no_snow`, `no_rating`) mit Höhengrenze (Meter oder Waldgrenze) und Tageszeit
- Lawinenprobleme mit Höhenbereich, Expositionen, Schneedeckenstabilität, Gefahrenstellen, Lawinengröße
- Gültigkeit und Veröffentlichungszeit, außerplanmäßige Berichte
- Texte: Kernaussage, Zusammenfassung, Lawinensituation, Schneedecke, Tendenz, Wetter, Tourenempfehlung, Gefahrenmuster

Nicht übernommen: Kärnten (`AT-02`) und weitere Regionen der EUREGIO-Datei, Sprachen außer Deutsch.

## Lokale Dateien

```text
data/avalanche/euregio.json
data/avalanche/euregio_regions.geojson
```

## Wichtige Erkenntnisse

- Ein Bericht liefert je Gefahrenstufe **eine** Höhengrenze (Zahl oder Waldgrenze ohne Wert). Eine echte Höhenaufteilung der Polygone ist nicht möglich, ALBINA färbt selbst nach der höchsten Stufe.
- Die Polygon-Gültigkeit heißt in den Daten `start_date` / `end_date` (nicht `valid_from` / `valid_until` wie im README von eaws-regions).

---

# 4a. Lawinenlage Schweiz (SLF)

## Status

🟡 Umgesetzt wie Euregio. Der SLF-Dienst liefert derzeit keinen aktiven Bericht (`{"bulletins":[]}`, Saisonpause); mit archivierten Berichten (`activeAt`) getestet.

## Quelle

WSL-Institut für Schnee- und Lawinenforschung SLF, https://www.slf.ch, Datenservice: https://www.slf.ch/en/services-and-products/slf-data-service/ (Kontakt data@slf.ch).

## API-Endpunkte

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

## Lizenz und Pflichten

CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Verlangt: ein deutlich sichtbarer Verweis auf die Datenquelle (WSL-Institut für Schnee- und Lawinenforschung SLF), bei digitalen Produkten als Link auf www.slf.ch. Weitere Bedingungen: Das Bulletin ist eine sicherheitsrelevante Warnung des Bundes, die Inhalte sind korrekt und aktuell zu halten. Keine Haftung des SLF, kein Bereitschaftsdienst. **Die Schnittstellen sind nicht dafür ausgelegt, Anfragen aus Informationssystemen der Kunden direkt zu bedienen.** Deshalb holt nur die GitHub Action die Daten, der Browser fragt das SLF nie ab. Namensnennung in Legende, Popup, Kartenquellenangabe und Seitenfuß.

Offen: eine Nachricht an data@slf.ch, um in die Mailingliste „Avalanche Bulletin“ (Hinweise zu Änderungen und Unterbrüchen) aufgenommen zu werden.

## Aktualisierungsintervall

Quelle: Regel-Ausgabe täglich 17 Uhr, gültig bis 17 Uhr des Folgetags. Update um 8 Uhr vor allem im Winter, im Sommer und Herbst nur bei starkem Schneefall. Beobachtet: Veröffentlichung 07:00Z, 16:00Z (Winter), 15:00Z (Sommerzeit).

Projektseitig: dieselbe GitHub Action wie Euregio (07:20 und 16:20 UTC). ✅ Automatisch, ✅ Manuell.

## Verwendete Daten

- Region (`CH-<sector_id>`, Name), Polygone
- Gefahrenstufe je Region und Tageszeit mit Teilstufe (`-`, `=`, `+`), **ohne Höhengrenze**
- Lawinenprobleme mit Höhe, Expositionen, eigener Gefahrenstufe, Beschreibung und Kernzonen-Text, Gruppierung nach trockenen und nassen Lawinen
- Gültigkeit, Veröffentlichung, nächste Aktualisierung
- Texte (HTML): Schneedecke, Wetter-Prognose, Wetter-Rückblick, Tendenz

Nicht vorhanden: Zusammenfassung, Lawinengröße, Stabilität, Häufigkeit, Tourenempfehlung.

## Lokale Dateien

```text
data/avalanche/slf.json
data/avalanche/slf_regions.geojson
```

## Unterschiede zu Euregio

Siehe [LAWINENLAGE_ANALYSE.md](LAWINENLAGE_ANALYSE.md), Abschnitt 3.

---

# Gemeinsame Lawinen-Pipeline

Alle Lawinenquellen laufen durch dieselbe Pipeline und dasselbe Datenmodell (Schema `mountain-radar/avalanche/2`). Architektur, Provider-Konzept, Datenmodell, GeoJSON-Schema und die Anleitung für neue Länder: [AVALANCHE_ARCHITECTURE.md](AVALANCHE_ARCHITECTURE.md). Befunde zu den Daten: [LAWINENLAGE_ANALYSE.md](LAWINENLAGE_ANALYSE.md).

```text
scripts/avalanche_providers.py    Provider je Quelle (AvalancheProvider, CaamlV6Provider, AlbinaProvider, SLFProvider)
scripts/avalanche_sources.py      Registry der Provider (neues Land = eine Klasse + eine Zeile)
scripts/avalanche_model.py        Normalisierung CAAML v6 -> gemeinsames Modell, Geometrie, Symbolposition
scripts/avalanche_schema.py       Standardmodell je Region, GeoJSON-Schema, Prüfung
scripts/fetch_avalanche.py        zentrale Pipeline: Abruf über die Provider, Prüfung, Schreiben (data/avalanche/)
scripts/test_avalanche_model.py   Tests des Modells
scripts/test_fetch_avalanche.py   Tests der Pipeline (Netzwerk simuliert)
scripts/test_avalanche_framework.py  Tests von Standardmodell, GeoJSON-Schema und Provider-Vertrag
scripts/test_avalanche_logic.html, scripts/test_avalanche_frontend.html  JavaScript-Tests, ausgeführt mit scripts/run_js_tests.py
data/avalanche/index.json         Verzeichnis der Quellen für das Frontend
```

---
# 4b. Lawinenlage weitere Länder

## Status

🔬 Recherche (Österreich: umgesetzt am 04.12.2026, siehe „Lawinenlage Österreich“)

## Regionen

- ~~Österreich (übrige Bundesländer)~~ umgesetzt
- Frankreich
- Italien (außerhalb der Euregio)
- Slowenien

## Hinweis

Die ALBINA-Website zeigt weitere Regionen als `extraRegions` (u. a. `AT-02`, `AT-03` bis `AT-06`, `AT-08`, `DE-BY`, `IT-21`, `IT-23`, `IT-25`, `IT-34`, `IT-36`, `IT-57`, `SI`) und lädt dafür ebenfalls CAAML. Die Quelle und Lizenz dieser Bulletins ist nicht geprüft.

Erste Recherche und Empfehlung für Frankreich, Italien und Slowenien: [LAWINENLAGE_ANALYSE.md](LAWINENLAGE_ANALYSE.md), Abschnitt 9. Belegt: ALBINA veröffentlicht täglich eine `ratings.json` mit der höchsten Gefahrenstufe je EAWS-Region (`https://static.avalanche.report/eaws_bulletins/{Datum}/{Datum}.ratings.json`), und pyAvaCore (GPL-3.0) parst die Dienste von Météo-France, AINEVA und ARSO. 🔬 Offen: Lizenz und Nutzungsbedingungen der ursprünglichen Warndienste, Bedeutung der Schlüssel `high`/`low`.

---
# 5. Kuratorium für Alpine Sicherheit (Österreich)

## Status

🔬 Recherche

---

## Quelle

https://alpinesicherheit.at/

---

## Lizenz

🔬 Recherche erforderlich

---

## API

🔬 Recherche erforderlich

---

## Aktualisierungsintervall

🔬 Recherche erforderlich

---

## Geplante Datenfelder

- Unfallort
- Unfalltyp
- Datum
- Beschreibung
- Schweregrad

---

## Geplante Verwendung

- Unfalllayer
- Unfall-Heatmap
- Tourenanalyse

---

# 6. Bayerisches Kuratorium für Alpine Sicherheit

## Status

🔬 Recherche

---

## Quelle

🔬 Recherche erforderlich

---

## Lizenz

🔬 Recherche erforderlich

---

## API

🔬 Recherche erforderlich

---

## Aktualisierungsintervall

🔬 Recherche erforderlich

---

## Geplante Datenfelder

- Unfallort
- Unfalltyp
- Datum
- Beschreibung

---

## Geplante Verwendung

- Unfalllayer
- Unfall-Heatmap
- Tourenanalyse

---

# 7. Unfall-Heatmap

## Status

📝 Konzept

---

## Datenbasis

Geplant:

- Österreichische Unfalldaten
- Bayerische Unfalldaten

---

## Geplante Layer

- Gesamtunfälle
- Lawinenunfälle
- Absturzunfälle
- Rettungseinsätze

---

## Verwendung

- Risikobewertung
- Tourenanalyse
- KI-Auswertung

---

# 8. Digiway Absturzrisiko

## Status

🔎 Zugang bekannt, Lizenz offen (Stand 04.12.2026)

---

## Quelle

Euregio (Europaregion Tirol, Südtirol, Trentino), Projekt DIGIWAY „Geodaten für Sicherheit am Berg“, Ausgesetztheitskarte: https://www.europaregion.info/euregio/projekte/nachhaltigkeit/digiway-geodaten-fuer-sicherheit-am-berg/ausgesetztheitskarte/

Ansprechpartner laut Seite: Matthias Fink (Generalsekretär der Euregio). Fachkontakte: Land Tirol (Abteilung Forstorganisation), Provinz Trient (Dienststelle für Sport und Tourismus).

---

## Lizenz

🔬 Nicht angegeben. Die Seite nennt weder Lizenz noch Nutzungsbedingungen. Vor Nutzung im Kartenlayer Rückfrage bei der Euregio.

---

## API

Zugang laut Seite: Web-Karte, Desktop- und Mobil-Anwendung (ArcGIS), Kartendienst ArcGIS MapServer auf gis.tirol.gv.at. Ein Download oder WMS wird nicht genannt. Technische Prüfung (Abruf, CORS, Abdeckung Südtirol und Trentino) steht aus.

---

## Methode

Geoinformations-Berechnung mit vier Klassen (gering, mäßig, hoch, sehr hoch) und Markierung potenzieller Absturzbereiche. Nicht enthalten: technische Schwierigkeit, Wegoberfläche, Sicherungen. Die Übergänge zwischen den Klassen sind fließend.

---

## Aktualisierungsintervall

🔬 Recherche erforderlich

---

## Geplante Datenfelder

- Risikoklasse
- Wegsegment
- Geometrie
- Bewertung

---

## Geplante Geometrie

Vermutlich:

- Liniengeometrien
- Wegsegmente

🔬 Verifizieren

---

## Verwendung

- Risikolayer
- GPX Analyse
- Routing
- Tourenbewertung

---

# Offene Rechercheaufgaben

## Hohe Priorität

- [x] Lawinenlage Euregio Tirol, Südtirol, Trentino (siehe 4.)
- [x] Lawinenlage Schweiz (siehe 4a.)
- [ ] Lawinenlage Österreich (übrige Bundesländer)
- [ ] Lawinenlage Frankreich
- [ ] Lawinenlage Italien
- [ ] Lawinenlage Slowenien

---

## Mittlere Priorität

- [ ] Kuratorium für Alpine Sicherheit
- [ ] Bayerisches Kuratorium für Alpine Sicherheit

---

## Danach

- [ ] Digiway Absturzrisiko

---

# Zielarchitektur

```text
Wetter
+
Sperrungen
+
Schutzgebiete
+
Wildlife
+
Regeln
+
Lawinenlage
+
Unfallereignisse
+
Absturzrisiko
↓
Tourenanalyse
↓
KI-Assistent
```