# Mountain Radar – Methoden

Dieses Dokument ist das Nachschlagewerk für die Analyseverfahren, die Mountain Radar heute ausliefert: wie gerechnet wird, mit welchen Konstanten, aus welchen Quellen, mit welchen Grenzen und mit welchen festen Hinweistexten. Es enthält keine Aufgaben und keine Pläne; Aufgaben stehen nur in `docs/ROADMAP.md`. Maßgeblich sind die Konstanten im Code, die Tabellen nennen dazu die Datei. Wer ein Verfahren, eine Konstante oder einen Hinweistext ändert, zieht diesen Text im selben Pull Request nach. Lizenzen und Abrufwege der Quellen stehen zusätzlich in `docs/DATENQUELLEN.md`.

---

## Gemeinsame Grenzen und Formulierungsregeln

Diese Regeln gelten für alle Verfahren unten.

- **Nur reale Werte.** Keine Platzhalter, keine erfundenen Werte, keine Beispielrouten im Produkt. Testdaten liegen unter `scripts/`.
- **Unbekannt statt 0.** Eine fehlende Höhe, ein NoData-Wert oder eine nicht ladbare Kachel ergibt „unbekannt“ (`null`), nie 0, nie „flach“, nie „schattig“ und nie eine Schätzung aus Nachbarwerten. Anteile beziehen sich auf die bekannten Werte; der unbekannte Anteil wird getrennt genannt.
- **Keine Bewertungswörter.** Die Analysen beschreiben (Zahlen, Klassen, Abschnitte in km). Kein Gesamtrisiko, keine Ampel, keine Freigabe, keine Empfehlung („geeignet“, „gefährlich“). Neutrale Verben wie „berührt“, „verläuft durch“.
- **„Keine Treffer“ ist keine Entwarnung.** Ein leeres Ergebnis wird nur gezeigt, wenn alle Quellen geladen sind, und trägt den Hinweis, dass es keine Aussage über Fehlendes ist. Laden und Fehler sind eigene Zustände („nicht verfügbar, hier nicht geprüft“).
- **Quelle, Stand und Grenze nennen.** Jede Ausgabe nennt ihre Quelle, den Stand (nur, wenn die Quelle einen liefert, sonst „ohne Zeitangabe in der Datei“) und was nicht bekannt ist.
- **Oberflächenmodell gegenüber Geländemodell.** Copernicus GLO-30 ist ein Oberflächenmodell (DSM, mit Bäumen und Gebäuden). AWS Terrain Tiles mischen Quellen. swissALTI3D und BEV sind Geländemodelle (DTM, ohne Bewuchs). Im Wald und an Gebäuden erscheinen Neigung und Richtung im DSM verfälscht; an Grenzen zwischen DTM und DSM springen die Werte. Das wird angezeigt, nicht geglättet.
- **Modellhöhe ist keine Gipfelhöhe.** Höhen aus einem Höhenmodell sind Rasterwerte. Ein 30-m-Modell schneidet Spitzen und Grate ab (siehe Höhenmodell).
- **Streckenkilometer statt Punktindex.** Alle Ergebnisse verweisen auf Streckenkilometer des Routenobjekts.
- **Datenschutz.** Eine GPX-Datei verlässt den Browser nicht (E1). Höhenmodelle werden nach Kachel abgerufen, nicht nach Streckenverlauf. Wetter bekommt nur gerundete Stützpunkte. Der Routingdienst bekommt nur die gesetzten Punkte (E19).
- **Keine Aussage über Lawinengefahr** aus Neigung, Exposition oder Besonnung. Der Lawinenbericht ist ein Regionalbericht und beschreibt keine einzelne Route.

---

## Datenmodell der Route

Datei: `js/route_model.js` (`createRoute`), für geplante Routen `js/planner_logic.js` (`assembleRoute`).

```
Route {
  id: string                    // lokal erzeugt ('route-…' bzw. 'planned-…')
  name: string | null           // aus der Datei, unbehandelt: bei der Ausgabe immer esc()
  source: 'gpx' | 'planned'     // 'planned' = im Tourenplaner entstanden
  points: [{ lat, lon, ele, time, dist }]   // ele Meter oder null, time ms seit 1970 oder null, dist Meter ab Start
  bounds: [[south, west], [north, east]]
  hasElevation: boolean         // mindestens ein Punkt mit Höhe
  hasTime: boolean              // mindestens ein Punkt mit Zeit (geplante Routen: false)
  gaps: [{ afterIndex }]        // Lücke zwischen points[afterIndex] und points[afterIndex + 1]
  lengthM: number
  warnings: [string]
}
```

- Koordinaten WGS84 in Grad, Strecken in Metern (Anzeige in km), Höhen in Metern wie in der Datei, ohne Umrechnung (E3).
- Aus einer GPX-Datei wird der erste Track mit allen Segmenten verwendet, ohne Track die erste Route (`rte`). Weitere Tracks oder Routen werden nicht verwendet und als Warnung vermerkt.
- Segmente werden zu einer Linie verbunden; die Übergänge stehen in `gaps`. **Lücken zählen nicht zur Strecke** (`dist` springt dort nicht). Abstands- und Darstellungsfunktionen behandeln den Sprung nicht als Linie.
- Geometrie (`js/geo.js`): Kugelmodell mit R = 6 371 008,8 m (Haversine), lokale ebene Projektion für Abstand und Vereinfachung, Douglas-Peucker für die Darstellung (3 m). `pointAtKm` interpoliert eine Höhe nur, wenn beide Nachbarn eine Höhe haben.
- **Analyseergebnisse hängen nie an der Route.** Jede Analyse liefert ein eigenes Ergebnisobjekt ohne Nebenwirkung. Befunde verweisen auf Streckenkilometer, nicht auf Punktindizes.
- **Geplante Routen** (`source: 'planned'`): Die Planung selbst (Wegpunkte, Modus je Abschnitt) hängt nicht an der Route. Sie steht in der GPX-Datei als Erweiterung `<mr:plan>` im Namensraum `https://purple-lettuce.github.io/Bergbedingungen/ns/plan/1` (`js/gpx_write.js`, `writeGpx` und `readPlan`). Je Wegpunkt ein `<mr:via lat lon mode provisional>`; `mode` ist `route` oder `straight`, `provisional="true"` kennzeichnet einen Abschnitt, der nur vorläufig als Luftlinie im Track steht. Andere Programme überlesen die Erweiterung. Koordinaten werden mit 6 Nachkommastellen (etwa 10 cm), Höhen mit 1 Nachkommastelle geschrieben. `readPlan` lehnt Dokumenttyp-Deklarationen ab und rät nichts.

### Lokale Speicherung

Dateien: `js/route_store.js`, `js/route_store_logic.js` (E2).

- IndexedDB-Datenbank `bergbedingungen-routes` mit zwei Speichern: `routes` (Kopfdaten `id`, `name`, `lengthM`, `points`, `bytes`, `savedAt`) und `files` (Originaltext der GPX-Datei). Beide werden in einer Transaktion geschrieben und gelöscht.
- Gespeichert wird der Originaltext, nicht das Routenobjekt. Beim Öffnen wird er neu gelesen. Der Export gibt die Originaldatei zurück.
- Speichern nur auf ausdrücklichen Wunsch. Grenzen: `MAX_ROUTES` = 20, `MAX_NAME_LENGTH` = 80 Zeichen, je Datei 10 MB (E4).

---

## GPX lesen und Statistik

### Parser

Datei: `js/gpx.js` (`parseGpx`).

| Konstante | Wert | Bedeutung |
|---|---|---|
| `MAX_BYTES` | 10 MB (10 × 1024 × 1024 Byte) | größere Dateien werden abgelehnt, nicht abgeschnitten (E4) |
| `MAX_POINTS` | 200 000 | Track- und Routenpunkte zusammen (E4) |

- XML nur über `DOMParser`. Dateien mit Dokumenttyp-Deklaration oder Entitäten werden abgelehnt.
- Gelesen werden nur direkte Kernelemente (`trk/trkseg/trkpt`, `rte/rtept`, `wpt`, `metadata/name`), unabhängig von Namensraum und Präfix. `extensions` bleiben unbeachtet, auch gleichnamige Elemente darin.
- Punkte mit unlesbaren oder unzulässigen Koordinaten werden übersprungen und als Warnung gezählt. Ein Track ohne gültigen Punkt ist ein Fehler. Mehrere Segmente erzeugen die Warnung „Lücken in der Aufzeichnung“.
- Fehler kommen als Ergebnis zurück (`ok: false` mit deutscher Meldung), der Parser wirft nie.
- Laufzeit (Messung im Headless-Browser): 200 000 kompakte Punkte (6,5 MB) werden in rund 2 s gelesen und blockieren dabei den Hauptthread; deshalb erscheint vorher „Datei wird gelesen …“. Bei üblichen Punkten mit Höhe und Zeit (rund 100 Byte je Punkt) greift die Größengrenze schon bei etwa 100 000 Punkten.

### Statistik

Datei: `js/route_stats.js` (`routeStats`).

| Konstante | Wert | Bedeutung |
|---|---|---|
| `HYSTERESIS_M` | 5 m | Schwelle für Anstieg und Abstieg (E5) |

- **Hysterese mit Bezugspunkt:** Eine Höhenänderung zählt, sobald sie seit dem letzten gezählten Bezugspunkt mindestens 5 m beträgt (genau 5 m zählt, 4,9 m nicht). Der Bezugspunkt wird an Lücken zurückgesetzt; ein Höhensprung über eine Lücke zählt nicht. Eine Änderung, die am Ende noch unter der Schwelle liegt, zählt nicht.
- Höchster und tiefster Punkt sind ungeglättete Rohwerte der Datei. Länge ist `route.lengthM` (Lücken zählen nicht).
- Einzelne fehlende Höhen werden übersprungen und als „x von n Punkten haben keine Höhe“ genannt. Ohne jede Höhe: nur die Länge und „keine Höhendaten in der Datei“.
- Dauer („Dauer der Aufzeichnung“, erster bis letzter Zeitstempel, Pausen eingeschlossen) nur mit mindestens zwei verschiedenen Zeitstempeln in richtiger Reihenfolge.
- Kalibrierung an synthetischen Strecken: Bei ±2 m Rauschen bleibt der Anstieg über 500 m innerhalb von 6 m; auf flacher Strecke werden 0 m gezählt (eine Rohsumme käme auf etwa 4 m je Punkt).

Methodentext (GPX-Datei, `METHOD_TEXT`):

> Höhenmeter aus den Höhen der GPX-Datei; Änderungen unter 5 m werden nicht gezählt (Hysterese gegen GPS-Rauschen). Andere Apps können abweichen.

Methodentext (geplante Route, `elevationMethodText` in `js/planner_logic.js`):

> Höhenmeter aus den Höhen der Abschnitte (Routingdienst bzw. Höhenmodell); Änderungen unter 5 m werden nicht gezählt (Hysterese). Modellwerte, andere Apps können abweichen.

### Höhenprofil

Datei: `js/profile_logic.js`. Linienzüge nur aus Punkten mit Höhe, getrennt an Lücken; fehlende Höhen werden übersprungen, nie als 0 gezeichnet; ohne mindestens zwei Höhenwerte kein Profil. Abtastung auf Pixelbreite (je Spalte kleinster und größter Wert, Spitzen bleiben). Kleinster dargestellter Höhenbereich `MIN_SPAN_M` = 20 m, damit flache Strecken nicht aufgeblasen werden. Achsenmarken in 1-2-5-Schritten.

---

## Schnitt Route × Geometrien und „Entlang der Route“ (RI7, RI8)

### Schnitt (RI7)

Datei: `js/route_overlay.js` (`routeOverlay`, `prepareFeatures`, `pointInPolygon`).

| Konstante | Wert | Bedeutung |
|---|---|---|
| `SAMPLE_STEP_M` | 25 m | Abtastabstand entlang der Route (E6) |
| `NEAR_M` | 30 m | Linien und Punkte gelten als berührt, wenn die Route höchstens so weit entfernt ist |
| `BISECT_ITERATIONS` | 14 | Eingrenzung von Ein- und Austritt auf 25 m / 2^14 ≈ 1,5 mm |

- Die Route wird je zusammenhängendem Stück (an Lücken getrennt) alle 25 m abgetastet. Je Probe werden nur Features geprüft, deren Umgebungsrechteck sie enthält; Features außerhalb der Routen-Begrenzung entfallen vorab.
- **Polygon und MultiPolygon** (Strahlverfahren, mit Löchern): Aufeinanderfolgende Proben innerhalb eines Features bilden einen Abschnitt. **Ein- und Austritt** werden zwischen der letzten Probe außen und der ersten innen durch Halbieren eingegrenzt. Abschnitte entstehen aus Ereignissen; die Genauigkeit der Grenzen hängt nicht vom Abtastabstand ab.
- **Linien und Punkte** (LineString, MultiLineString, Point, MultiPoint; GeometryCollection wird aufgelöst): berührt bei höchstens `NEAR_M` = 30 m Abstand (Größenordnung der GPS-Genauigkeit). Das Band ist 60 m breit und damit breiter als der Abtastabstand: eine Kreuzung entgeht nicht.
- Ausgabe `{ sections: [{ featureId, fromKm, toKm }], skipped }`, sortiert nach `fromKm`. Kennung: `feature.id`, sonst `properties.uuid`, sonst `properties.id`, sonst der Index. Abschnitte reichen nie über eine Lücke der Route. Ungültige Geometrien werden übersprungen und gezählt.
- **Grenze:** Ein Polygon, das die Route zwischen zwei Proben durchquert, ohne dass eine Probe darin liegt (Durchquerung kürzer als 25 m), wird nicht gefunden (Test: 5 m breites Polygon entgeht, 60 m breites wird gefunden). Ein Punkt genau auf dem Rand gilt je nach Kante als innen oder außen (Millimeterbereich).
- Messung an `data/protected_areas_alps.geojson` (2 551 Features, 15,8 MB) mit einer Route von 111 km und 1 001 Punkten: Vorbereitung rund 280 ms (einmalig), Schnitt rund 80 bis 90 ms. 5 m statt 25 m Abtastung ergab dieselben Abschnitte mit derselben Länge.

### Entlang der Route (RI8)

Dateien: `js/route_sources.js`, `js/route_context_logic.js`, `js/route_context.js`.

- Ausgewertet werden die bereits geladenen Schutzgebiete und Sperrungen/Hinweise; es gibt keinen eigenen Abruf. Flächen desselben Gebiets (Name und Kategorie) werden zu einem Eintrag vereint, berührende Abschnitte verschmelzen.
- Abgelaufene Sperrungen zählen nicht. Filter im Bedienfeld und Kartenausschnitt wirken nicht auf die Auswertung. Die Auswertung gilt für die beim Laden vorhandenen Daten.
- Zustände und feste Texte:

| Zustand | Text |
|---|---|
| Treffer | „Die Route berührt …“ mit Anzahl je Quelle (z. B. „2 Schutzgebiete und 1 Sperrung oder Hinweis“) |
| beide Quellen geladen, kein Treffer | „Keine Überschneidung mit der Route.“ |
| eine Quelle lädt noch oder ist gescheitert | „Noch nicht vollständig geprüft.“ |
| Quelle lädt | „&lt;Quelle&gt;: werden noch geladen, hier noch nicht geprüft.“ |
| Quelle gescheitert | „&lt;Quelle&gt;: nicht verfügbar, hier nicht geprüft.“ |
| Bestand | „Datenbestand gesamt: …“ mit Anzahl und „Stand …“ bzw. „ohne Zeitangabe in der Datei“ |

- Sobald beide Quellen geladen sind, steht immer der Zusatz: „Das ist keine Aussage über Risiken oder Einschränkungen, die in diesen Daten fehlen. Aktuelle Lage bei Hütte, Gemeinde oder Behörde prüfen.“
- Anzahlen stehen nur bei Treffern. Vorhandene Treffer einer Quelle werden auch gezeigt, wenn die andere fehlt.

---

## Lawinenlage entlang der Route (RI9a, RI9b)

Dateien: `js/route_avalanche.js` (Logik), `js/route_avalanche_logic.js` (Texte), `js/route_avalanche_view.js`.

### Verfahren (RI9a)

- Region je Abschnitt über den Schnitt (RI7) mit den Regionspolygonen der Lawinenberichte; Stufe je Probe mit `levelAtAltitude` aus `js/avalanche_logic.js`, also derselben Logik wie die Karte.
- Die Lawinenlage wird beim Öffnen einer Route geladen, auch wenn die Ebene ausgeblendet ist (dieselben Dateien wie die Karte, rund 500 KB).

| Konstante | Wert | Bedeutung |
|---|---|---|
| `STEP_M` | 25 m | Abstand der Proben für die Stufe |
| `SMOOTH_SAMPLES` | 3 | Höhe gemittelt über ±3 Proben (bekannte Höhen) |
| `ELE_MARGIN_M` | 10 m | Gilt innerhalb von ±10 m um die Höhe eine andere Stufe, zählt die höhere; der Abschnitt trägt `nearBoundary` |
| `MIN_SEGMENT_M` | 50 m | kürzere Abschnitte gehen im Nachbarn mit der höheren Stufe auf (nie zur niedrigeren hin) |

- **Höhenunsicherheit:** GPS- und Barometerhöhen schwanken. Durch Mittelung und Sicherheitsabstand liegt die Grenze zwischen zwei Stufen bis zu 10 Höhenmeter früher (zur höheren Stufe hin), als es die Zahl der Quelle allein ergäbe. Die drei Werte sind benannte Konstanten ohne Prüfung an echten Aufzeichnungen.
- **Kennzeichnung `basis`:** `route` (Höhe der Route verwendet), `region_max` (Route ohne Höhe an dieser Stelle: höchste Stufe der Region), `region` (Quelle ohne Höhengrenzen wie der SLF: Stufe gilt für die ganze Region).
- **`uncertain`:** Die Stufe hängt von einer Waldgrenze ohne Zahlenwert ab.
- **Ohne gültigen Bericht** (`none`, `expired`): `level` ist null, `reason` der Status. Gültiger Bericht ohne Stufe (kein Schnee, keine Beurteilung): `reason: 'no_rating'`. Ein kürzlich abgelaufener Bericht (`stale`) behält seine Stufe, der Status steht dabei.
- Je Abschnitt: Region, Quelle, Status, Gültigkeit, Veröffentlichung, km-Bereich, Stufe mit Teilstufe, `eleMin`/`eleMax` (ungeglättete Höhen der Datei), Lawinenprobleme der Region (nur Typen, je Typ einmal). `uncovered` nennt Strecken ohne Region.

### Formulierungen (RI9b)

- Immer der Regionalhinweis (`REGIONAL_NOTE`):

> Die Lawinenlage ist ein Regionalbericht für ein ganzes Gebiet. Sie beschreibt keine einzelne Route, keinen einzelnen Hang und ersetzt weder den Lagebericht des Warndienstes noch die eigene Beurteilung vor Ort.

- Ohne gültigen Bericht: „Kein aktueller Lawinenbericht für die Region entlang der Route.“ und `NO_REPORT_NOTE`:

> Außerhalb der Wintersaison werden Berichte nur selten oder gar nicht veröffentlicht. „Kein aktueller Bericht“ heißt nicht „keine Gefahr“.

- Es heißt nie „keine Gefahr“. Ohne gültigen Bericht werden keine Stufe und keine Probleme eines alten Berichts gezeigt.
- Hinweiszeilen je Abschnitt: „Höhe nahe einer Höhengrenze des Berichts: vorsichtig die höhere Stufe“, „Route ohne Höhenangaben: höchste Stufe der Region“, „Die Quelle nennt keine Höhengrenzen: die Stufe gilt für die ganze Region“, „Die Höhengrenze im Bericht ist die Waldgrenze ohne Zahlenwert: Stufe unsicher“, „Bericht abgelaufen, ein neuer wird erwartet: bitte aktuellen Stand beim Warndienst prüfen“.
- Route außerhalb aller Regionen: „Die Route liegt in keiner Region der geladenen Lawinenberichte.“ Ladefehler: „Lawinenlage: nicht verfügbar, hier nicht geprüft.“
- Stufenfelder nutzen die bestehenden Lawinenfarben und die vorhandene Unsicher-Kennzeichnung.

---

## Wetter entlang der Route (RI10)

Dateien: `js/route_weather.js` (Auswahl, Abruf, Zwischenspeicher), `js/weather_api.js` (Abfrage, gemeinsam mit dem Wetterwidget), `js/route_weather_logic.js` (Texte).

| Konstante | Wert | Bedeutung |
|---|---|---|
| `MAX_POINTS` | 6 | höchstens so viele Stützpunkte (über `maxPoints` bis 8 einstellbar) |
| `TARGET_SPACING_KM` | 6 km | etwa alle 6 km ein Punkt |
| `MIN_GAP_KM` | 1,5 km | Zwischenpunkte näher an einem anderen Stützpunkt entfallen; der höchste Punkt zählt nur mit diesem Abstand zu Start und Ziel |
| `ROUND_DECIMALS` | 2 | Koordinaten auf 2 Nachkommastellen gerundet (etwa 1 km) |
| `CACHE_MAX` | 60 | Einträge im Zwischenspeicher |

- **Stützpunkte:** Start, Ziel, höchster Punkt (nur mit Höhen) und gleichmäßig verteilte Zwischenpunkte. Nach dem Runden zusammenfallende Punkte zählen einmal. Bei Kürzung bleiben Start, Ziel und höchster Punkt.
- **Abruf nur auf Knopfdruck** („Wetter laden“), nie automatisch beim Öffnen einer Route. Alle fehlenden Punkte gehen in **einer** Abfrage an Open-Meteo (beim GeoSphere-Modell folgt eine zweite Abfrage derselben gerundeten Punkte nur für die Nullgradgrenze); nie der Streckenverlauf.
- **Zwischenspeicher je gerundetem Punkt und Stunde (UTC)**, nur in der Sitzung, nichts im Browserspeicher. Fehlgeschlagene Abfragen werden nicht gespeichert; ein unbrauchbarer Ort scheitert allein.
- Modell: Liegen alle Punkte im Gebiet des Modells C-LAEF (42,98 bis 51,82 °N, 5,49 bis 22,1 °E), fragt die Abfrage bei Open-Meteo das Modell `geosphere_seamless` ab (GeoSphere Austria, 1 km); antwortet es nicht brauchbar, folgt eine Abfrage mit dem Standardmodell.
- **Nullgradgrenze und Schneefallgrenze (WX-1, E29; gilt auch für Wetterkarte und Punktinfo):** Das Modell C-LAEF liefert bei Open-Meteo keine Nullgradgrenze. Sie kommt deshalb aus einer Zusatzabfrage beim **Standardmodell von Open-Meteo**, die Quellenzeile sagt es: „… über Open-Meteo; Nullgradgrenze: Standardmodell Open-Meteo“. Die **Schneefallgrenze** (`snowfall_height`, Meter über dem Meer) kommt vom C-LAEF, steht in einer eigenen Zeile „Schneefallgrenze“ und wird nie als Nullgradgrenze ausgegeben; beim Standardmodell (außerhalb des Modellgebiets, Rückfall) entfällt die Zeile. Beide Werte sind zur Stunde des aktuellen Werts genommen und auf 10 m gerundet; fehlt einer (Zusatzabfrage gescheitert, Stunde ohne Wert), steht „–“, die Schneefallgrenze ersetzt die Nullgradgrenze nie.
- Fehlende Werte sind `null` und stehen als „–“, nie 0.
- Anzeige je Stützpunkt: Wetter in Worten, Temperatur (gefühlt), Wind und Böen, Niederschlag jetzt, der heutige Tag; **Nullgradgrenze (beim GeoSphere-Modell mit eigener Zeile Schneefallgrenze), Höhe der Route an dieser Stelle und Modellhöhe untereinander als reine Gegenüberstellung**. Es wird nichts daraus abgeleitet („über der Nullgradgrenze“, „Schnee“).
- Zustände: „Wetter wird geladen …“, je Punkt „Wetter für diesen Punkt nicht abrufbar.“, bei Ausfall „Wetter nicht abrufbar, hier nicht geprüft.“ mit „Erneut versuchen“.

Datenschutzhinweis vor dem Laden (`PRIVACY_NOTE`):

> Beim Laden gehen bis zu 6 Punkte der Route, auf etwa 1 km gerundet (Start und Ziel eingeschlossen), an Open-Meteo. Der Streckenverlauf und die GPX-Datei werden nicht übertragen.

Quellenhinweis (`SOURCE_NOTE`):

> Wetterdaten: Open-Meteo (open-meteo.com). Modellwerte für ein Raster, aktuelle Werte und der heutige Tag, keine Prognose für die Tour; die Modellhöhe kann von der Höhe des Punktes abweichen.

### Wetter zur Tourzeit (TV-4)

Dateien: `js/route_weather_hourly_logic.js` (Stützpunkte, Datenfenster, Wert zur Uhrzeit und am Kilometer), `js/weather_api.js` (`fetchHourly`), `js/route_weather.js` (`loadRouteWeatherHourly`), Anzeige in `js/route_weather_view.js`. Ist eine Tourzeit gesetzt (`setWeatherTourTime`, Ergebnis von `createTourTime`), zeigt der Block „Wetter entlang der Route“ statt „jetzt“ die Werte zur Uhrzeit der Ankunft am Stützpunkt. Es sind Modellwerte zur angenommenen Uhrzeit, keine Prognose für die Tour.

| Konstante | Wert | Bedeutung |
|---|---|---|
| `MAX_HOURLY_POINTS` | 10 | höchstens so viele Stützpunkte |
| `MAX_SPACING_KM` | 5 km | zwischen zwei Stützpunkten höchstens etwa so viel Strecke ... |
| `MAX_SPACING_ELE_M` | 400 m | ... oder so viel Spanne der Routenhöhen |
| `WINDOW_PAST_DAYS`, `WINDOW_FUTURE_DAYS` | 92, 15 | Datenfenster: Tourtage von 92 Tagen zurück bis 15 Tage voraus (Messung in DATENQUELLEN) |
| `FINE_MODEL_HOURS` | 60 | bis etwa 60 Stunden nach jetzt liefert C-LAEF, danach das gröbere Standardmodell |

- **Stützpunkte:** Start, Ziel, höchster Punkt (mit Höhen) und Teilungen: Die Lücke mit dem größten Überschuss gegenüber 5 km oder 400 m wird in der Kilometer-Mitte geteilt, bis keine Lücke mehr überschreitet oder 10 Punkte erreicht sind (dann bleiben Lücken über der Grenze). Koordinaten auf 2 Nachkommastellen gerundet, eine Abfrage für alle Punkte (beim GeoSphere-Modell eine zweite für UV-Index und Nullgradgrenze, siehe DATENQUELLEN). Zwischenspeicher je Punkt, Tage und Stunde (UTC).
- **Datenfenster (`weatherWindow`):** Der Tag zählt in der Ortszeit der Tourzeit. Liegen Start- oder Endtag außerhalb, steht „Wetter für diesen Tag nicht verfügbar“, es wird nichts abgerufen und nie auf Klimawerte ausgewichen.
- **Wert zur Uhrzeit (`valueAt`):** Reihen mit Momentanwerten (Temperatur, gefühlte Temperatur, Bewölkung, Wind, UV-Index, Nullgradgrenze, Schneefallgrenze) werden zwischen den Stundenwerten linear zeitlich interpoliert. Open-Meteo stempelt Summen, Mittel und Maxima (Niederschlag, Schneefall, Böen, Strahlung) mit dem **Ende** der Stunde; sie gelten hier für die **Mitte der vorangehenden Stunde** und werden zwischen diesen Mitten linear interpoliert. Wettercode und Tag/Nacht sind Kategorien: Wert der nächsten Stunde, nie interpoliert. Liegt eine Zeit außerhalb der Reihe oder fehlt ein umgebender Wert, ist das Ergebnis `null` („–“), nie 0.
- **Wert am Kilometer (`valueAtKm`, Annahme):** Die Uhrzeit kommt aus `etaAt` der Tourzeit. Zwischen den beiden Stützpunkten um den Kilometer wird der Wert beider Punkte **zur Uhrzeit des Kilometers** linear nach Kilometer interpoliert; außerhalb der Stützpunkte gilt der Wert des nächsten. Fehlt ein umgebender Stützpunkt, ist das Ergebnis `null`. Die Anzeige im Block nennt je Stützpunkt die Werte zur Ankunft am Stützpunkt.
- **Höhe (E26):** Die Werte sind **nicht** auf die Routenhöhe umgerechnet. Der Open-Meteo-Parameter `elevation` war in der Messung vom 11.12.2026 gegen Messstationen nicht nachweislich näher an der Messung (Zahlen in DATENQUELLEN). Die Anzeige nennt „Höhe der Route hier“ und „Modellhöhe“ untereinander, ohne Wertung.
- **Quelle je Stunde:** Beim GeoSphere-Modell stammen Nullgradgrenze und UV-Index aus dem Standardmodell (E29) und stehen in der Quellenzeile („… Nullgradgrenze und UV-Index: Standardmodell Open-Meteo“); die Schneefallgrenze gibt es nur beim C-LAEF und nur in dessen ersten Stunden. Die Quellenzeile nennt, dass ab etwa 60 Stunden voraus ein gröberes Modell liefert.
- **Anzeige je Stützpunkt:** Uhrzeit (Annahme), Wetter, Temperatur (gefühlt), Wind und Böen, Niederschlag (mm/h), Schneefall (cm/h), Bewölkung (tief), Strahlung (Modell, W/m²), UV-Index (Modell, wolkenlos), Nullgradgrenze, Schneefallgrenze, Höhe der Route, Modellhöhe. Die Strahlung ist die Globalstrahlung auf die Horizontale, noch nicht auf den Hang gerechnet (TV-6).

Datenschutzhinweis vor dem Laden mit Tourzeit (`tourPrivacyNote`):

> Beim Laden gehen bis zu 10 Punkte der Route, auf etwa 1 km gerundet (Start und Ziel eingeschlossen), und das Datum der Tour (JJJJ-MM-TT) an Open-Meteo. Der Streckenverlauf, die Startzeit und die GPX-Datei werden nicht übertragen.

Quellenhinweis mit Tourzeit (`TOUR_TAIL`):

> Wetterdaten: … (open-meteo.com). Modellwerte für ein Raster zur angenommenen Uhrzeit der Tourzeit, keine Prognose für die Tour; die Modellhöhe kann von der Höhe des Punktes abweichen, die Werte sind nicht auf die Routenhöhe umgerechnet; Strahlung, Niederschlag, Schneefall und Böen gelten für die Stunde vor dem Stundenwert; ab etwa 60 Stunden voraus liefert ein gröberes Modell.

---

## Höhenmodell (RI12)

Dateien: `js/dem.js` (Quellenwahl, Abruf, Zwischenspeicher), `js/dem_logic.js` (reine Logik), `js/dem_tiff.js` (GeoTIFF-Leser), `js/dem_view.js` (Status und Lizenzhinweis).

### Quellenkette

| Reihenfolge | Quelle | Art (`kind`) | Auflösung | Abruf |
|---|---|---|---|---|
| 1 | Copernicus GLO-30 über OpenTopography (`source: 'copernicus'`) | `surface` (Oberflächenmodell) | etwa 30 m | GeoTIFF je 1°-Kachel, `https://opentopography.s3.sdsc.edu/raster/COP30/COP30_hh/Copernicus_DSM_10_N47_00_E012_00_DEM.tif` (Südwestecke im Namen), Bereichsabruf (HTTP Range) |
| 2 | AWS Terrain Tiles (`source: 'terrain'`) | `mixed` (Mischmodell aus mehreren Quellen) | Zoom 12 (`TERRAIN_ZOOM`), etwa 26 m auf 47° Breite | Terrarium-PNG `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png` |

- Die zweite Quelle springt ein, wenn die erste für den Punkt nicht lesbar ist (Kachel fehlt, Netzfehler, Format nicht unterstützt) oder NoData liefert.
- Copernicus-Kachel bei OpenTopography: 3600 × 3600 Pixel Float32, 57,4 MB je 1°-Kachel; CORS und Range funktionieren aus dem Browser. Die Kopie auf AWS (`_COG_` im Namen) hat keine CORS-Freigabe und ist aus dem Browser nicht nutzbar.
- Terrarium-Dekodierung: Höhe = R · 256 + G + B / 256 − 32768 m. Zellgröße auf 47° Breite: Zoom 11 etwa 52 m, Zoom 12 etwa 26 m, Zoom 13 etwa 13 m, Zoom 14 etwa 6,5 m. Die Quelldaten sind aber nur etwa 10 m bis 30 m fein; feinere Zoomstufen verteilen dieselben Werte auf kleinere Zellen (in der Schweiz gemessen: wirksame Auflösung etwa 30 m oder gröber, siehe HN-1).

### Höhe an einem Punkt

- `elevationAt(lat, lon)` liefert `{ ele, source, kind }` oder wirft `DemError`; `elevationsAlong(points)` liefert je Punkt ein Ergebnis oder `{ ele: null, error }` und wirft nie wegen einzelner Punkte.
- **Bilineare Interpolation** aus vier Nachbarpixeln; am Rand geklemmt (Fehler höchstens ein halbes Pixel). Fehlt eine der vier Ecken, ist das Ergebnis unbekannt; es wird nicht mit den übrigen Ecken geschätzt.
- **NoData = unbekannt:** NaN, unendlich, der NoData-Wert der Datei und Werte unter −1000 m oder über 10 000 m sind `null`, nie 0.
- Fehlercodes und Texte: `tile-unavailable` „Kachel nicht verfügbar“, `outside` „außerhalb der Abdeckung“, `unsupported` „Dateiformat nicht unterstützt“, `network` „Höhenmodell nicht abrufbar“.
- Zwischenspeicher für Dateikopf, Blöcke und Bilder in der Sitzung; fehlgeschlagene Kacheln 5 Minuten im Negativspeicher (Netzfehler nicht); höchstens 4 gleichzeitige Abrufe.
- GeoTIFF-Leser (`js/dem_tiff.js`, eigener Code, E18): klassisches TIFF in beiden Byte-Reihenfolgen, ein Band, Float32 oder Int16/UInt16, gekachelt oder gestreift, unkomprimiert oder Deflate, Predictor 1, 2 und 3, Georeferenz nordorientiert. Nicht unterstützt (Fehler `unsupported`, dann Ersatzquelle): **BigTIFF**, LZW und andere Kompressionen, mehrere Bänder, Gleitkomma 64 Bit, gedrehte Raster, Übersichtsstufen (nur das erste Verzeichnis wird gelesen).
- Lizenzhinweis in der Fußzeile, erst nach der ersten erfolgreichen Abfrage sichtbar; er nennt Copernicus GLO-30 (© ESA, über OpenTopography, DOI 10.5069/G9028PQB), AWS Terrain Tiles und den Haftungsausschluss des Copernicus-Programms.

### Modellhöhe ist keine Gipfelhöhe

Vergleich der Copernicus-Höhe am Gipfelpunkt mit der Kartenhöhe (eigene Vergleichsseite, im Browser gegen die echte OpenTopography-Datei), Differenz Modell minus Karte: Zugspitze −14 m, Wildspitze −40 m, Ortler −58 m, Triglav −69 m, Säntis −83 m, Piz Bernina −135 m, Großglockner −172 m, Matterhorn −232 m. Alle negativ: Ein 30-m-Oberflächenmodell schneidet Spitzen und Grate ab, und Gipfelkoordinaten sind nur auf wenige Meter genau. Höhen und Neigungen an Spitzen und Graten werden deshalb nicht als genau dargestellt. Fairer ist der Vergleich mit dem Höchstwert im Quadrat ±100 m um den Gipfel (`gridAround` in `js/dem_logic.js`, Toleranz 60 m).

---

## Hangneigung entlang der Route (RI13)

Dateien: `js/route_slope_logic.js` (Rechnung, RI13a), `js/route_slope_view_logic.js` (Klassen und Texte, RI13b), `js/route_slope_view.js` (Block „Steigung entlang der Route“), `js/elevation_profile.js` (`setSlope`, Band im Profil). Rechenkern `hornSlope` in `js/slope_logic.js`. Prüfung: `js/slope_reference_logic.js`, Messseite `scripts/spike_hangneigung_ref.html`.

### Hangneigung, nicht Wegneigung

Die Neigung kommt aus dem Höhenmodell im Umfeld des Punktes, nicht aus der GPX-Linie. Die Wegneigung (Höhenunterschied der Linie durch ihre Länge) ist null, wenn der Weg quer am Hang entlangführt, und von den GPX-Höhen verrauscht. Die Hangneigung ist der steilste Gradient des Geländes an dieser Stelle, unabhängig von der Wegrichtung und ohne die GPX-Höhen. Die Werte gelten für das Gelände, nicht für den Weg (Test: ein Weg quer zu einem 35°-Hang hat Wegneigung 0° und Hangneigung 35°).

### Verfahren

| Konstante | Wert | Bedeutung |
|---|---|---|
| `STEP_M` | 30 m | Abstand der 3 × 3 Stützstellen, etwa die Zellgröße von Copernicus GLO-30 |
| Fenster (`windowM`) | 60 m × 60 m | 2 × `STEP_M`, Nord oben |
| `SAMPLE_M` | 50 m | Probenabstand entlang der Route, Start und Ziel eingeschlossen |
| `MAX_SAMPLES` | 2000 | Richtwert; darüber wird der Probenabstand vergrößert (bis 2001 Proben × 9 = 18 009 Höhenabrufe) |
| `SECTION_M` | 500 m | Länge der Abschnitte, wenn keine eigenen übergeben werden |

- **Stützstellen:** Je Probe 9 Höhenabrufe auf einem 3 × 3-Gitter im Abstand 30 m (Zeile −1 im Norden), jede Höhe bilinear aus dem Höhenmodell (Quellenkette siehe Höhenmodell). Entlang der Route gilt immer dieses Fenster.
- **Horn-Verfahren** (wie GDAL und ArcGIS): dx = ((e2 + 2·e5 + e8) − (e0 + 2·e3 + e6)) / (8 · Schritt), dy = ((e6 + 2·e7 + e8) − (e0 + 2·e1 + e2)) / (8 · Schritt), Neigung = atan(√(dx² + dy²)) in Grad.
- **Glättung durch das Fenster:** Rinnen, Steilstufen und Grate unter etwa 60 m Breite fallen heraus, steile Hänge werden eher unterschätzt (Test: eine 20 m breite 45°-Stufe wird bei 30 m Schritt zu unter 30° geglättet, bei 5 m Schritt erkannt). Wald und Gebäude erscheinen im Oberflächenmodell steiler.
- **Abschnitte:** gleich lange Abschnitte (ganze Zahl nahe 500 m, mindestens einer) oder übergebene. Eine Probe gehört zum Abschnitt mit `fromKm <= km < toKm`, das Ziel zum letzten. Lücken der Route werden nicht gesondert behandelt.
- **Mittel und Maximum je Abschnitt:** Mittel = Mittelwert der Probenwerte (bei nahezu gleichen Abständen näherungsweise streckengewichtet); Maximum = größte Probe mit Ort `maxKm`. Das Maximum ist der empfindlichste Wert (eine Probe, Modellrauschen) und keine Aussage über den steilsten Meter.
- **Unbekannt statt 0:** Fehlt eine der neun Höhen, ist die Probe unbekannt (`slope: null`, `error` nennt den ersten Grund). Ein Abschnitt zählt `n` (bekannte) und `total` (alle) Proben; ohne bekannte Probe sind Mittel und Maximum `null`.
- Ergebnis von `routeSlope(route, opts)`: `{ samples, sections: [{ fromKm, toKm, n, total, meanDeg, maxDeg, maxKm }], summary, stepM, sampleM, windowM, source, kind, unknown, method }`; `source` und `kind` sind einheitlich oder `'mixed'`.
- Die Berechnung startet auf Knopfdruck, weil dafür Höhenkacheln geladen werden (nach Kachel, nicht nach Streckenverlauf).

### Klassen

| Klasse (`CLASSES`) | Bereich |
|---|---|
| `flat` | unter 30° |
| `s30` | 30° bis 35° |
| `s35` | 35° bis 40° |
| `s40` | über 40° |
| – | unbekannt (kein Wert, nie flach) |

- Die Klasse folgt dem auf ganze Grad gerundeten Wert, den die Anzeige nennt (34,6° wird als 35° gezeigt und liegt in 35° bis 40°). Die untere Grenze gehört zur steileren Klasse.
- Die Klasse eines Abschnitts ist die Klasse seiner **steilsten Probe**: Die Modelle zeigen steile Hänge eher zu flach (HN-1), eine Einstufung nach dem Mittel würde sie weiter verwässern. Mittel und Anteile stehen daneben. Aufeinanderfolgende Abschnitte gleicher Klasse werden in der Liste vereint.
- Anteile je Klasse beziehen sich auf die bekannten Proben. Das Profilband zeigt je Probe die Klasse bis zur Mitte zum Nachbarn.

### Quelle und Auflösung in der Anzeige

| `source` | Anzeige |
|---|---|
| `copernicus` | Copernicus GLO-30 (Oberflächenmodell, Raster etwa 30 m) |
| `terrain` | AWS Terrain Tiles (Zoom 12, Raster etwa 26 m, Mischmodell) |
| `mixed` | Copernicus GLO-30 und AWS Terrain Tiles (je nach Stelle) |

Die Auflösungszeile nennt Fenster, Stützstellenabstand, Probenabstand und Abschnittslänge.

### Feste Texte

Methodentext (`METHOD_TEXT`):

> Neigung des Geländes aus dem Höhenmodell (Fenster 60 m × 60 m, Horn-Verfahren), nicht aus der GPX-Linie und nicht die Neigung des Weges. Rinnen, Steilstufen und Grate unter etwa 60 m Breite werden geglättet, steile Hänge eher unterschätzt; Wald und Gebäude erscheinen steiler. Keine Aussage über Lawinengefahr.

Geltungshinweis (`SCOPE_NOTE`):

> Neigung des Geländes laut Höhenmodell, nicht des Weges. Keine Aussage über Lawinengefahr.

Abschnitt ohne Wert:

> Kein Wert aus dem Höhenmodell. Das heißt nicht, dass das Gelände flach ist.

Der Genauigkeitshinweis (`accuracyNote`) nennt die Median-Fehler aus HN-1 für die angezeigte Quelle (Tabelle `MEDIAN_ERROR` unten), sagt, dass die Klassen Untergrenzen sind („Ein Abschnitt kann steiler sein, als hier gezeigt.“) und dass Österreich nicht geprüft ist.

### Genauigkeit: Prüfung gegen Referenz (HN-1)

**Messung.** Referenz ist swissALTI3D 2019 (swisstopo, 2 m, Gelände ohne Bewuchs). Die Referenzneigung je Punkt ist der Horn-Wert des 2-m-Pixels; so entsteht auch die swisstopo-Ebene „Hangneigung ab 30°“. 16 Kacheln zu je 1 km² (Davos, Klosters, Zermatt, Grindelwald, Andermatt, Engelberg, Arosa, Val Bever, Saas-Fee, Verbier, Samnaun, Lauterbrunnen, Corvatsch, Surenen, Prättigau, Emmental). Punkte alle 50 m auf West-Ost-Linien im 50-m-Abstand, Rand 64 m, zusammen 5472 Punkte. Die Neigung jeder Variante kommt aus `routeSlope` mit der Höhenquelle der Variante. Klassen der Messung: unter 30°, 30° bis 35°, 35° bis 40°, 40° bis 45°, über 45°; Referenzpunkte je Klasse 3532, 650, 465, 329 und 496. Rechnung in `js/slope_reference_logic.js` (Verwechslungsmatrix, Recall, Präzision, Kappa, Flächenverhältnis, Anteil höchstens eine Klasse daneben). Die Klassen wurden in der Messung ohne Rundung gebildet.

**Referenz gegen swisstopo-Ebene (gleiche 5472 Punkte).** Recall 0,895, Präzision 0,829, Kappa 0,788, Fläche 1,08 (Anteil ab 30°: swisstopo 0,328, Referenz 0,355). Anteil ab 30° je Kachel swisstopo gegen Referenz: Emmental 0,333 / 0,368, Davos 0,272 / 0,313, Verbier 0,225 / 0,287, Engelberg 0,675 / 0,687. Die swisstopo-Ebene ist geglättet und zeigt im Mittel gut 8 % weniger steile Fläche. Der Lagefehler der Näherungsformel WGS84 nach LV95 (etwa 1 m) ist bei 2-m-Pixeln unerheblich. Die swisstopo-Ebene wird über das Pixel der WMTS-Kachel verglichen (`ch.swisstopo.hangneigung-ueber_30`, Alpha > 0 = ab 30°); die Abfrage „identify“ liefert für diese Ebene keine Daten.

**Ergebnis ab 30° (Treffer gegen die 2-m-Referenz).**

| Variante | Recall | Präzision | Kappa | Fläche (Schätzung / Referenz) | höchstens eine Klasse daneben (Referenz ab 30°) | Freigabe |
|---|---|---|---|---|---|---|
| AWS Terrain Tiles Zoom 12, Fenster 60 m (Route, Standard) | 0,520 | 0,820 | 0,498 | 0,63 | 0,579 | nein |
| Copernicus GLO-30, Fenster 60 m (Route, Standard) | 0,646 | 0,845 | 0,614 | 0,76 | 0,681 | nein |
| Terrain Tiles Zoom 12, Fenster 30 m | 0,528 | 0,815 | 0,502 | 0,65 | 0,581 | nein |
| Terrain Tiles Zoom 13 (Zelle 13 m), Fenster 26 m | 0,527 | 0,816 | 0,502 | 0,65 | 0,582 | nein |
| Terrain Tiles Zoom 14 (Zelle 6,5 m), Fenster 13 m | 0,526 | 0,813 | 0,499 | 0,65 | 0,579 | nein |
| swissALTI3D, Fenster 60 m (Fenstereffekt allein) | 0,689 | 0,884 | 0,673 | 0,78 | 0,743 | nein |
| swissALTI3D, Fenster 20 m (Kartenlayer) | 0,836 | 0,903 | 0,800 | 0,93 | 0,889 | ja |
| swissALTI3D, Fenster 8 m | 0,921 | 0,943 | 0,895 | 0,98 | 0,980 | ja |

Ab 35° und ab 40° wird es schlechter. Terrain Tiles: Recall 0,414 und 0,370, Fläche 0,57 und 0,53. Copernicus: Recall 0,563 und 0,487, Fläche 0,73 und 0,66.

**Abweichung je Klasse der Referenz.** Fehler = Modell minus Referenz in Grad. Je Zelle: Anteil gleiche Klasse, Anteil höchstens eine Klasse daneben, mittlerer Fehler (Median in Klammern), mittlerer Betrag; „unterschätzt“ = Anteil in einer niedrigeren Klasse.

| Klasse der Referenz | Terrain Tiles Z12, Fenster 60 m | Copernicus, Fenster 60 m | swissALTI3D, Fenster 60 m | swissALTI3D, Fenster 20 m |
|---|---|---|---|---|
| unter 30° | 93,7 %, 98,0 %, 0,0° (0,1°), 5,8° | 93,5 %, 97,8 %, +0,4° (0,4°), 5,0° | 95,0 %, 98,8 %, +0,1° (0,1°), 4,3° | 95,1 %, 99,2 %, +0,1° (0,1°), 3,0° |
| 30° bis 35° | 18,8 %, 91,8 %, −5,2° (−4,9°), 8,8°; unterschätzt 60,5 % | 28,3 %, 91,7 %, −3,3° (−2,8°), 6,8°; unterschätzt 50,3 % | 32,5 %, 94,8 %, −3,1° (−2,4°), 5,7°; unterschätzt 50,2 % | 47,1 %, 97,1 %, −1,4° (−1,0°), 3,6° |
| 35° bis 40° | 12,5 %, 38,1 %, −9,3° (−8,5°), 11,9°; unterschätzt 74,6 % | 21,5 %, 52,0 %, −6,3° (−5,5°), 8,9°; unterschätzt 63,4 % | 26,0 %, 58,3 %, −4,8° (−3,8°), 7,4° | 41,3 %, 81,5 %, −2,1° (−1,7°), 4,6° |
| 40° bis 45° | 9,1 %, 36,8 %, −11,3° (−10,3°), 13,9°; unterschätzt 76,9 % | 14,3 %, 55,0 %, −7,6° (−6,5°), 10,7°; unterschätzt 69,9 % | 19,8 %, 60,8 %, −5,5° (−4,8°), 8,9° | 32,2 %, 81,5 %, −2,1° (−1,9°), 5,4° |
| über 45° | 36,9 %, 46,2 %, −17,5° (−17,0°), 18,6°; unterschätzt 63,1 % | 42,5 %, 61,1 %, −12,8° (−12,1°), 14,6°; unterschätzt 57,5 % | 53,4 %, 71,4 %, −9,8° (−8,9°), 11,8° | 73,2 %, 90,1 %, −3,8° (−3,9°), 6,5° |

**Befunde.**
1. Die Neigung entlang der Route unterschätzt steile Hänge systematisch, und zwar umso stärker, je steiler sie sind. Unter 30° ist der Fehler null (Fläche der Fehlalarme 6 %). Mit den Quellen der Route liegt die Schätzung für 30° bis 35° im Mittel 3 bis 5° zu niedrig, für über 45° 13 bis 18° zu niedrig.
2. Überschätzung ist selten: Nur Lauterbrunnen liegt über der Referenz (Anteil ab 30°: 0,477 gegen 0,427 mit Terrain Tiles). Der gefährliche Fehler ist „zu flach gezeigt“.
3. Schwerste Kacheln, Anteil ab 30° mit Terrain Tiles gegen Referenz: Emmental 0,006 gegen 0,368, Davos 0,076 gegen 0,313, Verbier 0,085 gegen 0,287, Arosa 0,023 gegen 0,175, Klosters 0,000 gegen 0,079. Mit Copernicus: Emmental 0,108, Davos 0,170, Verbier 0,120, Arosa 0,082.
4. Terrain Tiles bringen in der Schweiz bei Zoom 13 und 14 keine Verbesserung gegenüber Zoom 12 (Recall 0,526 bis 0,528). Die wirksame Auflösung des Modells ist dort etwa 30 m oder gröber. Die Quelle ist die Grenze, nicht die Fenstergröße.
5. Der Fenstereffekt allein (60 m auf 2-m-Daten) kostet auch bei perfekten Daten Recall (0,689) und Fläche (0,78). Ein 20-m-Fenster auf 2-m-Daten besteht die Schwelle, ein 8-m-Fenster erreicht Kappa 0,895.
6. Copernicus (Oberflächenmodell) ist besser als Terrain Tiles, bleibt aber unter der Schwelle.

**Median-Fehler in der Anzeige** (`MEDIAN_ERROR` in `js/route_slope_view_logic.js`, Grad, je Klasse der Referenz 30° bis 35°, 35° bis 40°, 40° bis 45°, über 45°):

| Quelle | 30° bis 35° | 35° bis 40° | 40° bis 45° | über 45° |
|---|---|---|---|---|
| Copernicus GLO-30 | −2,8° | −5,5° | −6,5° | −12,1° |
| AWS Terrain Tiles | −4,9° | −8,5° | −10,3° | −17,0° |

Mit diesen Quellen sind die angezeigten Klassen Untergrenzen.

**Freigabeschwelle für Kartenlayer.** Ein Layer, der Hänge ab 30° färbt, darf nur mit einer Höhenquelle und Fenstergröße erscheinen, die in der Messung (mindestens 16 Kacheln, 5000 Punkte, gleiches Verfahren, Messseite) gegen die 2-m-Referenz alle fünf Bedingungen für „ab 30°“ erfüllt:

1. Recall mindestens 0,70.
2. Präzision mindestens 0,70.
3. Kappa mindestens 0,60.
4. Flächenverhältnis (Schätzung durch Referenz) zwischen 0,80 und 1,25.
5. Für Referenzpunkte ab 30°: mindestens 85 % höchstens eine Klasse daneben.

Fehlt eine Bedingung, ist der Layer nicht freigegeben. Die Werte wurden vor der Messung festgelegt und danach nicht verändert. Die Prüfung rechnet `release` in `js/slope_reference_logic.js`.

**Begründung der Schwelle.**
- Die Karte zeigt keine Farbe für „nicht steil“. Fehlende Farbe liest sich als „kein steiles Gelände“. Der gefährliche Fehler ist deshalb das Übersehen steiler Hänge, nicht die Überschätzung. Deshalb gelten Untergrenzen für Recall und Fläche; die Fläche hat eine Obergrenze nur gegen „zu viel Farbe“.
- Recall und Präzision 0,70: mindestens sieben von zehn steilen Punkten werden gezeigt, mindestens sieben von zehn gezeigten Punkten sind steil.
- Kappa 0,60 ist die untere Grenze der Stufe „erhebliche Übereinstimmung“ (Landis und Koch: 0,61 bis 0,80).
- Fläche 0,80 bis 1,25: höchstens ein Fünftel zu wenig oder ein Viertel zu viel steile Fläche.
- Klassen sind 5° breit: Bei 85 % der steilen Punkte höchstens eine Klasse (etwa 5°) daneben; höchstens 15 % dürfen zwei Klassen oder mehr danebenliegen.
- Anker: Die swisstopo-Ebene erreicht gegen dieselbe Referenz Recall 0,895, Präzision 0,829, Kappa 0,788, Fläche 1,08. Die Schwelle liegt unter dem, was ein veröffentlichtes Produkt schafft. Ein 20-m-Fenster auf 2-m-Daten besteht sie, ein 60-m-Fenster auf denselben Daten nicht. Die Schwelle trennt feine von groben Quellen und ist nicht auf einen bestimmten Wert zugeschnitten.

**Ergebnis je Quelle.**

| Quelle | Ergebnis | Folge |
|---|---|---|
| AWS Terrain Tiles (alle Zoomstufen) | nicht bestanden | kein Kartenlayer; entlang der Route nur mit Genauigkeitshinweis (Klassen sind Untergrenzen) |
| Copernicus GLO-30 | nicht bestanden | wie oben |
| swissALTI3D 2 m, Fenster 20 m | bestanden | Kartenlayer Hangneigung Schweiz (CT-3a) |
| swissALTI3D 2 m, Fenster 8 m | bestanden | – |
| BEV (Österreich) | nicht gemessen | Österreich ist für alle Quellen ungeprüft |

**Grenzen der Messung.** Punkte im 50-m-Abstand liegen dicht beieinander; die wirksame Stichprobe ist kleiner als 5472. Es gibt nur Schweizer Hochgebirgs- und Hügelkacheln aus dem Jahr 2019. Die Referenz ist nicht fehlerfrei (swisstopo-Ebene gegen Referenz Kappa 0,788).

---

## Exposition (RI14a)

Datei: `js/route_aspect_logic.js` (`routeAspect`, `terrainAspect`, `hornAspect`, `sectorOf`). Die Exposition entlang der Route ist noch ohne eigene Anzeige; sie ist die Grundlage für Sonne und Schatten.

- **Exposition** ist die Himmelsrichtung, in die das Gelände abfällt (Falllinie, bergab), nicht die Richtung des Weges, und kommt aus dem Höhenmodell, nicht aus der GPX-Linie.
- **Fenster und Proben wie bei der Neigung:** 3 × 3 Stützstellen im Abstand 30 m (60 m × 60 m, Nord oben), Proben alle 50 m, Abschnitte 500 m.
- **Azimut:** Das Horn-Verfahren liefert den Anstieg nach Osten gx = ((e2 + 2·e5 + e8) − (e0 + 2·e3 + e6)) / (8 · Schritt) und nach Norden gn = ((e0 + 2·e1 + e2) − (e6 + 2·e7 + e8)) / (8 · Schritt). Azimut der Falllinie = atan2(−gx, −gn) in Grad im Uhrzeigersinn von Nord (0 = Nord, 90 = Ost, 180 = Süd, 270 = West), 0 bis unter 360. Ein Hang, der nach Süden ansteigt, fällt nach Norden ab und hat die Exposition Nord.

| Konstante | Wert | Bedeutung |
|---|---|---|
| `FLAT_DEG` | 5° | unter dieser Neigung „flach“ statt eines Sektors (genau 5° gilt als geneigt; über `opts.flatDeg` einstellbar) |
| `SECTORS` | N, NE, E, SE, S, SW, W, NW | acht Sektoren zu je 45° wie die Lawinenrose |

- **Sektoren:** Nord 337,5° bis unter 22,5°, Nordost 22,5° bis unter 67,5° usw.; die Grenze gehört zum Sektor im Uhrzeigersinn dahinter (22,5° ist Nordost). Kennungen wie im Lawinenlagebericht; die Anzeige schreibt N, NO, O, SO, S, SW, W, NW.
- **Flach:** Unter 5° hat das Gelände keine verlässliche Richtung (ein Meter Höhenrauschen kippt sie). Der Punkt bekommt „flach“; der **Azimut bleibt als Zahl erhalten** (Eingang für die Hangbesonnung).
- **Unbekannt statt flach:** Fehlende Höhe ergibt `null` für Neigung, Azimut und Sektor, nie „flach“.
- **Je Abschnitt:** Proben je Sektor, Zahl flacher Proben, vorherrschender Sektor (meiste Proben; bei Gleichstand der erste in der Reihenfolge N bis NW; „flach“ nur, wenn strikt häufiger als jeder einzelne Sektor) mit Anteil. Es wird kein Mittel der Azimute gebildet (Nord und Süd ergäben Ost oder West, wo kein Hang liegt). Ein Abschnitt ohne bekannte Probe hat keinen vorherrschenden Sektor.
- Grenzen: Rinnen, Steilstufen und Grate unter etwa 60 m Breite werden geglättet; Wald und Gebäude (Oberflächenmodell) können die Richtung verfälschen.

Methodentext (`METHOD_TEXT`):

> Exposition des Geländes aus dem Höhenmodell (Fenster 60 m × 60 m, Horn-Verfahren): die Himmelsrichtung, in die der Hang abfällt, in acht Sektoren zu je 45° (N, NO, O, SO, S, SW, W, NW). Unter 5° Neigung steht „flach“ statt einer Richtung. Nicht die Richtung des Weges und nicht aus der GPX-Linie; Rinnen, Steilstufen und Grate unter etwa 60 m Breite werden geglättet, Wald und Gebäude können die Richtung verfälschen. Keine Aussage über Lawinengefahr.

---

## Gemeinsames Streckenraster (TV-3)

Dateien: `js/route_grid_logic.js` (rein: `routeSignature`, `gridFromAspect`, `gridElevationRuns`), `js/route_grid.js` (Abruf und Zwischenspeicher: `getGrid`, `onGrid`), `slopeFromAspect` in `js/route_slope_logic.js`, `profileSeries(route, grid)` in `js/profile_logic.js`. Konzept: [TOURVERLAUF.md](TOURVERLAUF.md), Abschnitt 4.3.

- **Ein Abruf je Route.** Steigung und Sonne brauchten dieselben 3 × 3 Stützstellen alle 50 m und riefen sie getrennt ab. Das Raster entsteht einmal aus `routeAspect` (Fenster, Probenabstand und Abschnitte wie in „Exposition (RI14a)“); wer zuerst „Steigung berechnen“ oder „Sonne und Schatten berechnen“ drückt, löst den Abruf aus, der andere Block liest dasselbe Raster und zeigt sofort. Gleichzeitige Anforderungen derselben Route teilen sich den laufenden Abruf; ein gescheiterter Abruf wird nicht gemerkt.
- **Kennung der Route** (`routeSignature`): Punktzahl, Länge in Metern und eine FNV-1a-Prüfsumme über alle Koordinaten (auf 1e-6° gerundet, etwa 0,1 m). Jede Änderung der Linie (Planänderung, andere Datei) ergibt eine andere Kennung und baut das Raster neu auf; die Höhenkacheln kommen dabei aus dem Zwischenspeicher von `js/dem.js`. Gemerkt wird nur die zuletzt angeforderte Route.
- **Spalten je Probe:** `km`, `lat`, `lon`, `ele` (Höhe aus dem Höhenmodell in der Mitte des Fensters), `slope` (Neigung in Grad), `aspect` (Azimut der Falllinie in Grad, auch bei flachem Gelände), `flat` (Neigung unter `FLAT_DEG`), `source`, `known` (Neigung bekannt). Fehlende Werte sind `null`, nie 0; `known` ist `false`, sobald eine der neun Höhen fehlt.
- **Neigung aus dem Raster** (`slopeFromAspect`) ist je Probe, je Abschnitt und in der Zusammenfassung dieselbe wie bei `routeSlope`: Beide rechnen die Neigung mit demselben Horn-Verfahren aus denselben neun Höhen (Regressionstest `scripts/test_route_grid_logic.html`, gleiche Ergebnisse auch bei Lücken im Höhenmodell und für die Längen, bei denen die Zielprobe an der Grenze des letzten Abschnitts liegt).
- **Höhenprofil ohne Höhen in der Datei:** Hat die GPX-Datei keine Höhen, zeichnet das Profil nach der ersten Berechnung von Steigung oder Sonne die Höhen des Höhenmodells aus dem Raster (Proben mit bekannter Höhe; unbekannte fehlen, werden nie als 0 gezeichnet; Lücken der Route trennen die Linie). Die Zusammenfassung nennt „aus dem Höhenmodell“ und nennt keinen Anstieg und Abstieg (dafür fehlen die Höhen der Datei); die Positionsanzeige trägt „(Höhenmodell)“. Mit Höhen in der Datei bleibt das Profil unverändert. Das Höhenmodell hat 30 m Auflösung und zeigt bei Wald und Gebäuden die Oberfläche; die Linie weicht deshalb von einer gemessenen Höhe ab.

---

## Sonne und Schatten entlang der Route (RI15i, RI15j)

Dateien: `js/sun_logic.js` (Sonnenstand, RI15f), `js/slope_sun_logic.js` (Hangbesonnung, RI15g), `js/route_sun_logic.js` (entlang der Route, RI15i), `js/route_sun_view_logic.js` und `js/route_sun_view.js` (Anzeige, RI15j), `js/elevation_profile.js` (`setSun`, Band im Profil).

Es ist **geometrische Besonnung**: Die Sonne steht so, dass sie die Fläche treffen kann. Bewölkung, Nebel, Wald, Gebäude und Schatten umliegender Berge sind nicht enthalten.

### Sonnenstand (RI15f)

- **Verfahren:** eigener Code ohne Bibliothek (E16). Näherung niedriger Genauigkeit für die Sonne nach Meeus, „Astronomical Algorithms“, Kapitel 25 und 28: mittlere Länge und Anomalie, Mittelpunktsgleichung, scheinbare Länge mit Aberration und Nutation, Schiefe der Ekliptik, Rektaszension und Deklination, Zeitgleichung aus Länge minus Rektaszension, Stundenwinkel aus der mittleren Sternzeit.
- **Genauigkeit:** Richtung und Höhe unter 0,05°, Auf- und Untergang etwa 1 Minute in mittleren Breiten; gültig etwa 1900 bis 2100. Die Differenz Erdzeit minus Weltzeit (ΔT, etwa 70 s) wird vernachlässigt.
- **Refraktion:** `sunPosition` liefert `altitude` geometrisch und `apparentAltitude` mit Strahlenbrechung nach Sæmundsson für Normalluft (1010 hPa, 10 °C): R = 1,02 / tan(h + 10,3 / (h + 5,11)) Bogenminuten; unter −1° keine Brechung. Auf- und Untergang gelten bei `SUNRISE_ALTITUDE` = −0,833° (Sonnenradius 0,267° plus Brechung 0,566°).
- **Schnittstelle:** Winkel in Grad, Azimut 0 = Nord, 90 = Ost; Zeit als `Date` oder UTC-Millisekunden; ungültige Eingabe ergibt `null`. Ortszeit und Sommerzeit sind nicht enthalten (Aufgabe des Aufrufers).
- **Sonnentag:** mittlere Ortszeit von Mitternacht zu Mitternacht, unabhängig von der Zeitzone; der scheinbare Mittag wird über die Zeitgleichung nachgeführt, Auf- und Untergang mit der Deklination zur jeweiligen Zeit nachgerechnet. Polartag und Polarnacht stehen in `state`; dann sind `sunrise` und `sunset` `null`, die Tageslänge 1440 bzw. 0 Minuten.

### Hangbesonnung (RI15g)

Fläche mit Neigung s und Hangrichtung a (bergab, 0 = Nord), Sonnenhöhe h (geometrisch) und Sonnenazimut Az:

cos(Einfall) = sin(h) · cos(s) + cos(h) · sin(s) · cos(Az − a)

- **Besonnt**, wenn h über −0,833° liegt (wie Auf- und Untergang) und der Einfallswinkel unter 90° liegt (cos(Einfall) > 0). Liegt er darüber, steht die Sonne hinter der Hangfläche: **Eigenschatten** (`selfShadow`). Unter dem Horizont: `night`.
- **Flach** (Kennzeichen `flat` oder Neigung 0): keine Richtung („kein Süden erfinden“), nur die Höhe zählt; die erste Besonnung ist der Sonnenaufgang.
- **Geneigt ohne Hangrichtung:** unbekannt (`null`), nicht flach.
- **Abtastung:** über den Sonnentag alle `STEP_MINUTES` = 5 Minuten; jeder Übergang zwischen Licht und Schatten wird per Halbierung auf 1 Sekunde genau bestimmt. Besonnungen kürzer als 5 Minuten zwischen zwei Abtastpunkten können verloren gehen (nur bei streifendem Einfall). Polartag: eine Besonnung über den ganzen Sonnentag.
- **Pflichtfeld `horizon: 'none'`:** Beschattung durch umliegende Berge (Fernschatten) ist nicht enthalten. Das Ergebnisobjekt nennt das, damit Anzeige und Befunde es nicht vergessen.
- Die Strahlenbrechung wirkt nur im Horizontwert, der Einfallswinkel wird mit der geometrischen Höhe gerechnet (Unterschied unter einem Grad nahe dem Horizont). Daraus folgt bei Hängen unter etwa 1° eine kleine Unstetigkeit gegenüber „flach“ (erste Besonnung wenige Minuten nach dem Aufgang); Hänge unter 5° gelten über die Exposition ohnehin als flach.
- `slopeSunFor(sun, hang)` wendet dieselbe Regel auf einen schon berechneten Sonnenstand an (Kartenlayer).

### Abschnitte und Schwellen (RI15i)

Je Probe aus `routeAspect` (Neigung, Azimut, flach; Proben alle 50 m, Fenster 60 m) liefern `slopeSunDay` die Besonnungszeiträume des Sonnentags und `slopeSunAt` den Zustand zum gewählten Zeitpunkt. Eine Probe ohne bekannte Neigung ist unbekannt, nie flach und nie sonnig. Je Abschnitt (500 m wie bei `routeAspect`, zugleich die Mindestlänge eines Streckenstücks):

| Konstante | Wert | Bedeutung |
|---|---|---|
| `MIN_KNOWN_SHARE` | 0,5 | unter diesem Anteil bekannter Proben ist der Abschnitt „unbekannt“ (dann keine Zeiten) |
| `SECTION_LIT_SHARE` | 0,5 | Besonnungszeiträume des Abschnitts = Zeiten, in denen mindestens die Hälfte der bekannten Proben besonnt ist |
| `SUN_SHARE` | 0,8 | „sonnig“ ab 80 % besonnter Proben (unter den besonnten und beschatteten) |
| `SHADE_SHARE` | 0,2 | „schattig“ bis 20 %; dazwischen „gemischt“ |
| `ALL_DAY_SHARE` | 0,9 | „ganztägig sonnig“ ab 90 % der Tageslänge |
| `MOSTLY_SHADE_SHARE` | 0,5 | „überwiegend schattig“ unter 50 % der Tageslänge; dazwischen „überwiegend sonnig“ |

- **Zustand zum Zeitpunkt:** `sun`, `mixed`, `shade` nach den Schwellen oben; `night`, wenn mindestens die Hälfte der bekannten Proben bei Sonne unter dem Horizont liegt; `unknown`, wenn weniger als die Hälfte der Proben bekannt ist.
- **Zeitfenster:** `litMinutes` (Besonnungszeiträume im Fenster) durch `sunUpMinutes` (Zeit mit Sonne über dem Horizont im Fenster, Auf- und Untergang in der Mitte der Route) ergibt den Anteil; Zustand mit denselben Schwellen. Steht die Sonne im Fenster nie über dem Horizont: `night`.
- **Dauer und Tagesklasse:** `durationMinutes` (Summe der Besonnungszeiträume), `firstLight`, `lastLight`, `meanMinutes` (Mittel der Dauer je Probe), `shareOfDay` = Dauer durch mittlere Tageslänge der Proben. Tagesklasse `allDay`, `mostlySun`, `mostlyShade`; Dauer 0 ist `none` („nie besonnt“).
- **Begründung der Schwellen:** 90 % der Tageslänge lassen am Rand der Besonnung (streifender Einfall, Aufgang und Untergang über dem Hang) Spielraum; die Hälfte ist die natürliche Grenze zwischen mehr Sonne und mehr Schatten. Es sind Startwerte ohne Messgrundlage; sie sind beschreibend und keine Bewertung.
- **Streckenstücke** (`runs`): aufeinanderfolgende Abschnitte mit gleichem Zustand. `summary.km` nennt die Strecke je Zustand; der Anteil ohne Daten steht getrennt.
- **Pflichtfelder im Ergebnis:** `horizon: 'none'` (ohne Fernschatten), `clouds: 'none'` (ohne Bewölkung), `label` = „Besonnung ohne Bewölkung und ohne Fernschatten“, `thresholds`, `timeZone`.
- Lücken der Route werden nicht gesondert behandelt.

### Zeitbezug (E17)

- Der Nutzer wählt ein Datum und eine Uhrzeit oder ein Zeitfenster in der Ortszeit der Zeitzone. **Ohne Startzeit gilt ein Zeitpunkt für die ganze Route** (E17); es gibt dann kein Gehzeitmodell. Zeiten aus der GPX-Datei werden nicht verwendet. **Mit Startzeit** in „Wann gehst du?“ (TV-2, E22) gilt der Abschnitt „Sonne zur Tourzeit“ unten; E17 gilt dann nur noch für die feste Uhrzeit und den Kartenlayer Sonne und Schatten Schweiz.
- Ohne Angabe gilt `DEFAULT_TIME_ZONE` = Europe/Vienna und wird im Ergebnis als Voreinstellung gekennzeichnet (`timeZone.source: 'default'`). Aus Koordinaten lässt sich die Zeitzone ohne Zeitzonendatenbank nicht ableiten; deshalb steht die Zeitzone mit Abstand zu UTC und Sommer- oder Standardzeit neben der Zeitwahl.
- Gerechnet wird in UTC (`localToUtc`). Eine Ortszeit, die es bei der Umstellung auf Sommerzeit nicht gibt, gilt mit dem Abstand vor der Umstellung (02:30 wird zu 03:30, `localStatus: 'gap'`); eine doppelte Ortszeit im Herbst gilt als die frühere (`'ambiguous'`). Die Anzeige nennt das.
- Tag ist der Sonnentag, der den lokalen Mittag (12:00 Ortszeit) des gewählten Datums enthält. Voreinstellung der Zeitwahl: heutiges Datum, 12:00 Uhr bzw. Fenster 09:00 bis 15:00.

### Sonne zur Tourzeit (TV-2)

- Mit Startzeit rechnet `sunFromAspect(aspect, query, { etaAt })` den Zustand **je Probe zur Uhrzeit ihres Kilometers** (`etaAt` der Tourzeit, siehe „Tourzeit (TV-1)“) statt zu einem Zeitpunkt für die ganze Route. Der Abschnitt ist sonnig, gemischt, schattig oder Nacht nach denselben Schwellen wie bei der festen Uhrzeit (Anteil der besonnten Proben im Abschnitt). Ergebnis: `query.kind` ist `tour` mit Starttag und Startzeit, je Abschnitt `arrival` (Uhrzeit am Anfang und am Ende, Ortszeit, Annahme der Tourzeit).
- Besonnungszeiträume, Tageslänge und Tagesklasse bleiben die des **Starttags** (Sonnentag um 12:00 Ortszeit des Datums). Eine Tour, die über Mitternacht läuft, rechnet den Zustand zur Uhrzeit des Kilometers, aber die Tageswerte weiter für den Starttag.
- Ein Zeitfenster gibt es mit Tourzeit nicht. Hat ein Kilometer keine Uhrzeit (`etaAt` liefert `null`), ist die Probe unbekannt, nie schattig.
- Eine Änderung von Datum, Startzeit oder Tempo rechnet aus dem vorhandenen Ergebnis der Exposition neu (`sunFromAspect`), ohne Abruf des Höhenmodells.

### Anzeige (RI15j)

- Block „Hangbesonnung (nur Eigenschatten)“ in der Routenansicht (bis SUN-1 „Sonne und Schatten“). Die Berechnung startet auf Knopfdruck (Höhenkacheln werden geladen); danach ändern Datum und Uhrzeit das Ergebnis ohne neuen Abruf (`sunFromAspect` rechnet aus dem fertigen Ergebnis von `routeAspect`).
- Zustände in der Liste: sonnig, gemischt, schattig, Nacht, unbekannt (nie als schattig gezeigt). Aufeinanderfolgende Abschnitte mit gleichem Zustand und gleicher Tagesklasse werden vereint; Dauer und Zeiten stehen dann als Spanne. Dauern sind auf 5 Minuten gerundet.
- Auf- und Untergang am gewählten Tag gelten für die Mitte der Route (Mitte des Rechtecks um die Proben).
- Schaltbares Band im Höhenprofil unter dem Band der Neigung; eigene Palette `--mr-sunshade-*`, nicht die Lawinen- oder Neigungsfarben. Die Datenstatus-Leiste führt die Quelle „Sonne und Schatten“.
- Die Detailzeile nennt `label` und die Schwellen in Prozent.

Dauerhafter Hinweis (`HINT` in `js/route_sun_view_logic.js`; er steht im Block, in der Legende des Profilbands und in der Legende des Kartenlayers Sonne und Schatten Schweiz):

> „Berechnete Hangbesonnung aus Sonnenstand und Gelände, nur Eigenschatten des Hangs: ohne Beschattung durch umliegende Berge und Wald, ohne Gebäude und ohne Bewölkung. Beschreibt Sonne und Schatten, keine Wetterprognose und keine Eignung.“

Weitere feste Texte:

> Die gewählte Uhrzeit gilt für die ganze Route, es gibt keine Gehzeitprognose. Zeiten aus der GPX-Datei werden nicht verwendet.

> Je Abschnitt gilt die Uhrzeit, zu der die Tourzeit („Wann gehst du?“, Annahme des Nutzers, keine Prognose) den Kilometer erreicht. Wetter und Schneelage fließen nicht ein.

> Die Uhrzeit je Kilometer kommt aus „Wann gehst du?“. Ohne Startzeit dort gilt die feste Uhrzeit oder das Zeitfenster.
> Das heißt nicht, dass dort Sonne oder Schatten herrscht.

Methodentext (`METHOD_TEXT` in `js/route_sun_logic.js`):

> Berechnete Besonnung je Abschnitt aus Sonnenstand sowie Neigung und Hangrichtung des Geländes (Höhenmodell, je Probe alle 50 m): sonnig heißt, die Sonne steht über dem Horizont und nicht hinter der Hangfläche. Nur Eigenschatten: ohne Beschattung durch umliegende Berge und Wald, ohne Gebäude und ohne Bewölkung; im Tal, im Winter und an Nordhängen ist die tatsächliche Besonnung oft kürzer. Die Uhrzeit gilt für die ganze Route, es gibt keine Gehzeitprognose. Ortszeit der genannten Zeitzone. Beschreibt Sonne und Schatten, keine Wetterprognose und keine Eignung.

### Grenzen

- **Nur Eigenschatten.** Im Tal, im Winter und an Nordhängen ist die tatsächliche Besonnung oft kürzer, die erste Besonnung später und die letzte früher. Gemessen (SUN-1, siehe unten): Der Fernschatten verkürzt die Besonnung an acht Orten in Österreich im Median um 401 Minuten am 21.12., 154 am 20.03. und 90 am 21.06. Größenordnung des Fernschattens: Bei 5° Sonnenhöhe beschattet ein 1000 m höherer Berg Gelände bis etwa 11 km dahinter.
- Neigung und Richtung stammen aus einem 26- bis 30-m-Modell mit 60-m-Fenster (siehe Hangneigung); Rinnen, Grate und Wände sind geglättet.
- Richtwerte für 47° N ohne Gelände (Orientierung, keine Ergebnisse des Verfahrens): Sonnenhöhe mittags rund 20° im Dezember, 43° zur Tag-und-Nacht-Gleiche, 66° im Juni; Tageslänge rund 8 bis 9 Stunden im Dezember, gut 15,5 Stunden im Juni; Aufgang im Juni bei Azimut rund 54°, im Dezember rund 126°. Ein Nordhang erhält mittags nur direkte Sonne, wenn er flacher ist als die Sonnenhöhe.

### Messung gegen eine Referenz (SUN-1, 10.12.2026)

Die Anzeige der Besonnung galt dem Nutzer als unplausibel (07.12.2026). Gemessen wurde, wie groß jede Ursache ist. **Was die Messung belegt und was nicht:** Die Referenz ist der berechnete Horizont von PVGIS (Joint Research Centre der EU-Kommission, printhorizon, Antwortfeld „DEM-calculated“), kombiniert mit demselben Hang (Neigung und Hangrichtung aus dem Höhenmodell) wie die Rechnung der Anwendung. Sie misst damit den **Fernschatten**, nicht den Wald und nicht die Wirklichkeit vor Ort; ein Abgleich mit Beobachtungen im Gelände steht in TV-18 aus.

**Methode.** Acht Orte in Österreich (Tabelle 1). Je Ort: (1) Horizontprofil von PVGIS (49 Richtungen im Abstand von 7,5°); (2) eigener Horizont aus dem Höhenmodell der Anwendung (Copernicus GLO-30, 30 m): je Richtung der größte Höhenwinkel bis 15 km Entfernung (Abstand der Stützstellen 30 m bis 1 km, 100 m bis 5 km, 250 m bis 15 km; Erdkrümmung mit Brechungsbeiwert 0,13 berücksichtigt); (3) Besonnungsdauer eines Tages mit drei Rechnungen: **Rechnung** = heutiger Code der Anwendung (outeSun, Eigenschatten, Route aus zwei Punkten im Abstand von 60 m, Abschnitt mit Mittelwert der Proben), **Referenz** = derselbe Hang, Sonne zusätzlich hinter dem Horizont von PVGIS nicht sichtbar (Abtastung jede Minute), **Höhenmodell** = wie Referenz mit dem eigenen Horizont; (4) dieselbe Rechnung mit einem Abschnitt von 500 m (West–Ost, Ort in der Mitte, so wie die Anwendung Abschnitte bildet) statt des Punktes. Tage: 21.12.2026, 20.03.2027, 21.06.2026. Wald: Sichtprüfung des Orthofotos von basemap.at (Kachel Zoomstufe 17, 208 m breit) am Ort. Die Messung lief außerhalb des Browsers mit einem Wegwerf-Skript (Node, die Module der Anwendung); das Skript ist gelöscht.

**Tabelle 1: Orte.**

| Ort | Lage | Höhe (DEM) | Hang am Ort (Neigung / Hangrichtung) | Bedeckung (Sichtprüfung Orthofoto) | größter Horizontwinkel PVGIS / Höhenmodell | mittlere Abweichung des Horizonts |
|---|---|---|---|---|---|---|
| Heiligenblut Talboden | Talboden, hoher Gegenhang | 1293 m | 21° / 212° | Ortsrand, offen | 33° / 35° | 3,0° |
| Kaisertal Forstweg | Waldweg im Tal | 881 m | 25° / 167° | dichter Nadelwald | 29° / 29° | 1,0° |
| Tuxertal Südhang | Südhang | 1833 m | 23° / 191° | Wiese, offen | 29° / 30° | 1,7° |
| Tuxertal Osthang | Osthang, Gratnähe | 2341 m | 39° / 123° | Fels und Gras, offen | 36° / 37° | 3,6° |
| Patscherkofel Gipfelnähe | Gratnähe | 2246 m | 13° / 172° | Fels und Gras, offen | 10° / 11° | 3,2° |
| Hallstatt Seeufer | Tal mit hohem Gegenhang | 520 m | 10° / 124° | Gebäude (Ortskern) | 41° / 41° | 0,9° |
| Obergurgl Talboden | Talboden | 1926 m | 18° / 320° | Wiese am Ortsrand | 32° / 35° | 1,5° |
| Kühtai Nordhang | Nordhang | 2020 m | 17° / 358° | Alm, vereinzelte Bäume | 24° / 24° | 1,4° |

**Tabelle 2: Besonnungsdauer in Minuten (Rechnung / Referenz / Abweichung = Rechnung minus Referenz).** Die Abweichung ist der Anteil des Fernschattens, den der heutige Code nicht kennt.

| Ort | 21.12.: Rechnung / Referenz / Abweichung | 20.03.: Rechnung / Referenz / Abweichung | 21.06.: Rechnung / Referenz / Abweichung | Dezember: Besonnung laut Rechnung, laut Referenz (Ortszeit) |
|---|---|---|---|---|
| Heiligenblut Talboden | 510 / 109 / +401 | 672 / 431 / +241 | 825 / 740 / +85 | 07:52–16:22, 09:33–11:21 |
| Kaisertal Forstweg | 492 / 0 / +492 | 651 / 606 / +45 | 815 / 733 / +82 | 07:56–16:08, keine |
| Tuxertal Südhang | 509 / 0 / +509 | 716 / 562 / +154 | 813 / 691 / +122 | 07:57–16:26, keine |
| Tuxertal Osthang | 394 / 301 / +93 | 550 / 456 / +94 | 712 / 677 / +35 | 07:57–14:30, 08:45–13:45 |
| Patscherkofel Gipfelnähe | 491 / 439 / +52 | 673 / 665 / +8 | 861 / 842 / +19 | 07:58–16:09, 08:27–15:45 |
| Hallstatt Seeufer | 459 / 33 / +426 | 671 / 485 / +186 | 888 / 600 / +288 | 07:51–15:29, 11:11–11:43 |
| Obergurgl Talboden | 348 / 47 / +301 | 602 / 408 / +194 | 865 / 639 / +226 | 10:42–16:30, 11:51–12:37 |
| Kühtai Nordhang | 234 / 100 / +134 | 708 / 572 / +136 | 956 / 866 / +90 | 10:36–14:30, 10:37–12:16 |

**Tabelle 3: Weitere Abweichungen in Minuten.** Auflösung: Referenz mit eigenem Horizont aus dem 30-m-Modell minus Referenz mit PVGIS-Horizont. Abschnitt: Rechnung für den Abschnitt von 500 m minus Rechnung für den Punkt.

| Ort | Auflösung: Höhenmodell 30 m statt PVGIS (21.12. / 20.03. / 21.06.) | Abschnitt von 500 m statt Punkt (21.12. / 20.03. / 21.06.) |
|---|---|---|
| Heiligenblut Talboden | +68 / +52 / −4 | −5 / +3 / +10 |
| Kaisertal Forstweg | 0 / −12 / −6 | +14 / +51 / +24 |
| Tuxertal Südhang | 0 / +36 / +8 | 0 / −61 / −2 |
| Tuxertal Osthang | +36 / +99 / +8 | +44 / +43 / +36 |
| Patscherkofel Gipfelnähe | +36 / +4 / −4 | +17 / +13 / +9 |
| Hallstatt Seeufer | −2 / +10 / +9 | −4 / −16 / −12 |
| Obergurgl Talboden | +74 / −19 / −3 | −14 / +9 / +9 |
| Kühtai Nordhang | −78 / −2 / −22 | +14 / +9 / 0 |

**Ergebnis (Reihenfolge der Ursachen nach Größe, Median über die acht Orte).**

1. **Fernschatten (Berge und Grate):** Der heutige Code überschätzt die Besonnungsdauer im Median um **401 Minuten am 21.12.**, **154 Minuten am 20.03.** und **90 Minuten am 21.06.** (größte Abweichung 509, 241 und 288 Minuten). Am 21.12. liegen vier der acht Orte nach der Referenz höchstens 47 Minuten in der Sonne (Kaisertal und Tuxertal Südhang 0, Hallstatt 33, Obergurgl 47), die Rechnung zeigt dort 348 bis 509 Minuten. Der Horizont der Referenz erreicht an sieben Orten 24° bis 41°; nur die gratnahe Probe am Patscherkofel liegt bei 10°. Das ist die mit Abstand größte Ursache und der Grund, warum „sonnig“ im Tal und im Winter oft nicht stimmt.
2. **Wald:** nicht gemessen, es fehlt eine Quelle für die Geländebedeckung (RI15a). Einer der acht Orte (Kaisertal) liegt im dichten Nadelwald, dort kommt Waldschatten zum Fernschatten hinzu und lässt sich davon nicht trennen, weil die Referenz dort schon 0 Minuten ergibt. Das Höhenmodell ist ein Oberflächenmodell: Baumkronen stecken in Neigung und Hangrichtung, aber nicht als Schatten auf den Hang. Eine Größe in Minuten für den Wald gibt es erst mit RI15b bis RI15k.
3. **Auflösung des Höhenmodells (Horizont 30 m statt PVGIS):** Median 36 Minuten am 21.12., 19 am 20.03. und 8 am 21.06. (Betrag), größte Abweichung 78, 99 und 22 Minuten; die mittlere Abweichung des Horizontwinkels beträgt 0,9° bis 3,6°, der größte Horizontwinkel unterscheidet sich um höchstens 3,2° (Obergurgl). Das ist die Unsicherheit des eigenen Horizonts gegen die Referenz. Beide Horizonte stammen aus Oberflächenmodellen; welcher dem Gelände näher kommt, entscheidet die Messung nicht.
4. **Zusammenfassung in Abschnitten von 500 m statt Punkt:** Median 14 Minuten am 21.12., 16 am 20.03. und 10 am 21.06. (Betrag), größte Abweichung 44, 61 und 36 Minuten. Das ist klein gegen den Fernschatten, kann aber an einem Abschnitt mit wechselnder Hangrichtung über eine Stunde Spielraum in den Schwellen „sonnig“ und „schattig“ bedeuten, die auf Anteilen der Proben beruhen.

**Folgerungen.**

- Die Anzeige heißt seit SUN-1 „Hangbesonnung (nur Eigenschatten)“; der Hinweis nennt Berge und Wald an erster Stelle (siehe oben, HINT). Die Wörter „sonnig“ und „schattig“ bleiben beschreibende Zustände der Hangbesonnung, keine Aussage über die Lage vor Ort.
- **Freigabeschwelle für RI15h-a (Bergschatten):** Der Horizont aus dem Höhenmodell weicht von PVGIS im Mittel um 0,9° bis 3,6° ab und verschiebt die Besonnungsdauer im Median um 8 bis 36 Minuten (Maximum 99). RI15h-a soll prüfen, ob das für die Anzeige genügt (Anzeige in 5 Minuten, Dauern gerundet): Ein Verfahren gilt als brauchbar, wenn es die Besonnungsdauer der Referenz in mindestens 20 von 24 Werten (8 Orte, 3 Tage) auf höchstens 60 Minuten trifft (der eigene Horizont aus dem 30-m-Modell erreicht 20 von 24, an vier der acht Orte an allen drei Tagen) und den Fernschatten (Tabelle 2) im Median um mindestens 80 Prozent senkt (der eigene Horizont: 91, 88 und 91 Prozent). Die Schwelle ist ein Vorschlag aus dieser Messung, kein Ergebnis; RI15h-a darf sie mit Begründung ändern.
- Der Abgleich mit dem Gelände (Wald, Wolken, Einzelbäume) bleibt offen: TV-18.

---

## Tourzeit (TV-1, TV-2)

Die Tourzeit ordnet jedem Streckenkilometer eine Uhrzeit zu (`etaAt`) und jeder Uhrzeit einen Kilometer (`kmAt`). Modul `js/tour_time_logic.js`, reine Logik; die Höhenreihe kommt vom Aufrufer. **Es ist eine Annahme des Nutzers, keine Prognose** (E22): Persönliche Leistung, Wetter und Schneelage fließen nicht ein.

### Eingabe

- Datum, Startzeit (Ortszeit) und Zeitzone (fest `Europe/Vienna`, E21; Voreinstellung wie beim Zeitbezug der Sonne, E17). Die Umrechnung nach UTC ist `localToUtc` aus `js/route_sun_logic.js` (über `parseQuery`): eine Ortszeit in der Sommerzeit-Lücke gilt mit dem Abstand vor der Umstellung (02:30 wird 03:30, `localStatus: 'gap'`), eine doppelte als die frühere (`'ambiguous'`).
- Tempo `DEFAULT_PACE`: `horizontalKmh` 4, `ascentMh` 300, `descentMh` 500, `paceFactor` 1. Jeder Wert ist einzeln einstellbar und muss eine positive Zahl sein; `paceFactor` ist ein Geschwindigkeitsfaktor (1,5 = die Zeit sinkt auf zwei Drittel).
- Pausen (`km`, `minutes`): `etaAt(km)` nennt die Ankunft, die Pause schiebt die späteren Zeiten. `kmAt` liefert in einer Pause den Kilometer der Pause.
- Option „Zeiten aus der Datei“ (`source: 'file'`): nur, wenn jeder Punkt eine Zeit hat und die Zeiten nicht rückwärts laufen; sonst Fehler, kein stillschweigender Ersatz. Dann gelten Start und Zeiten der Datei, Tempo und Pausen entfallen.

### Gehzeit je Abschnitt (Schweizer Wanderzeit)

- Horizontal: Länge / `horizontalKmh`. Vertikal: Aufstieg / `ascentMh` + Abstieg / `descentMh`. Je Abschnitt zählt der **größere** Anteil plus die **Hälfte des kleineren**, geteilt durch `paceFactor`.
- Aufstieg und Abstieg mit der Hysterese der Statistik (`HYSTERESIS_M` = 5 m, E5). Eine gezählte Höhenänderung verteilt sich nach Länge auf die Abschnitte seit dem vorigen Bezugspunkt, damit ein Abschnitt von 50 m nicht allein einen Sprung von 5 m trägt. Die Summe entspricht der Statistik; eine Änderung unter der Schwelle am Ende der Strecke zählt nicht.
- Fehlende Höhen: Abschnitte ohne bekannte Höhe zählen nur horizontal. `verticalKnown` ist nur wahr, wenn jeder Punkt eine Höhe hat; sonst steht `missingElevation` und der Hinweis `NO_VERTICAL_TEXT` im Ergebnis. Nie wird 0 Höhenmeter erfunden.

### Quelle der Werte

Die Werte 4 km/h, 300 m/h im Aufstieg, 500 m/h im Abstieg und die Regel „größerer Anteil plus die Hälfte des kleineren“ entsprechen den üblichen Angaben der Wanderwege-Verbände (Schweizer Wanderwege, Alpenverein). **Ungeprüft:** Der Wortlaut von DIN 33466 wurde nicht eingesehen (Norm nicht frei zugänglich); die Werte sind Startwerte und im Feldtest (TV-18) zu prüfen. Sie sind einstellbar.

### Eingabe „Wann gehst du?“ (TV-2)

- Zustand in `js/tour_state.js`, nur für die Sitzung (nichts im Browserspeicher, E8): Datum (leer = heute in Ortszeit Wien), Startzeit, Tempo (die vier Werte von `DEFAULT_PACE`), Route. **Ohne Startzeit gibt es keine Tourzeit**; Sonne rechnet dann mit der festen Uhrzeit (E17), das Wetter mit „jetzt“. Datum, Startzeit und Tempo bleiben beim Wechsel der Route erhalten.
- Tempo aufklappbar: horizontal (km/h), Aufstieg (m/h), Abstieg (m/h) und ein Gesamtfaktor; Zahlen mit Komma oder Punkt, nur Werte größer als 0 gelten, ein ungültiger Wert wird nicht übernommen und benannt. „Zurücksetzen“ stellt die Voreinstellung wieder her (Alpenverein: 4 km/h, 300 m/h, 500 m/h, Faktor 1).
- Abgeleitete Zeiten (Ortszeit): Start, Ankunft am höchsten Punkt der Route (aus den Höhen der Routenpunkte, `etaAt` an dessen Kilometer; ohne Höhen entfällt die Zeile), Ende und Dauer. Die Höhen kommen aus den Punkten der Route (GPX oder Planung); ohne Höhen zählt für die Gehzeit nur der horizontale Anteil, der Hinweis steht im Block. Endet die Tour am Folgetag, nennt der Block das.

### Feste Texte

- Annahme: „Annahme des Nutzers (Start 11:00, Tempo 4 km/h, 300 m/h Aufstieg, 500 m/h Abstieg), keine Prognose.“ (bei einem Faktor ungleich 1 und bei Pausen ergänzt: „, Faktor 1,5, 2 Pausen“).
- Zeiten aus der Datei: „Zeiten aus der Datei (Aufzeichnung), keine Prognose.“
- Ohne Höhen: „Ohne vollständige Höhen zählt für die Gehzeit nur der horizontale Anteil.“
- Block „Wann gehst du?“: „Annahme, keine Prognose: Die Zeiten folgen aus Startzeit und Tempo. Persönliche Leistung, Wetter und Schneelage fließen nicht ein.“ (`NOTE`); ohne Startzeit: „Ohne Startzeit rechnen Sonne und Wetter mit ihrer festen Uhrzeit. Mit Startzeit gilt je Kilometer die Uhrzeit, zu der du ihn nach dieser Annahme erreichst.“ (`NO_START_TEXT`).

## Kartenlayer Hangneigung und Sonne und Schatten Schweiz (CT-3a, CT-3b)

Beide Layer rechnen im Browser aus swissALTI3D (2 m) und gelten nur in der Schweiz. Sie sind die Varianten, die die Freigabeschwelle aus HN-1 bestehen (Fenster 20 m).

### Gemeinsame Grundlage

| Konstante | Wert | Datei |
|---|---|---|
| `MIN_ZOOM` | 15 | `js/slope_layer_logic.js` |
| `STEP_M` | 10 m (Fenster 20 m × 20 m) | `js/slope_layer_logic.js` |
| `CELL_M` | 2 m (Zellgröße der Quelle) | `js/slope_layer_logic.js` |
| `REGION_MARGIN_M` | 16 m Rand um die Kachel | `js/slope_layer_logic.js` |
| `SWISS_BOUNDS` | 45,80 bis 47,85 °N, 5,90 bis 10,60 °E (Vorfilter) | `js/slope_layer_logic.js` |
| `BLOCK_KM` | 5 km (Kachelliste blockweise, höchstens 25 Kacheln je Block) | `js/slope_layer_logic.js` |
| Zwischenspeicher | 64 Kacheln zu je etwa 1 MB entpackt | `js/slope_layer_data.js` |

- **Quelle:** swisstopo swissALTI3D, 2-m-Kacheln zu 1 km² (Name `E-N` in km, untere linke Ecke in LV95, EPSG:2056), neueste Ausgabe je Kachel. Kachelliste über die STAC-Schnittstelle `https://data.geo.admin.ch/api/stac/v0.9/collections/ch.swisstopo.swissalti3d/items`. Eine Kachel hat etwa 1,2 MB. Lizenz: Open Government Data, Quellenangabe Pflicht. Nur Adressen unter `https://data.geo.admin.ch/` werden genutzt. Der Kartenausschnitt wird dabei an swisstopo übermittelt.
- **Leser:** Die Dateien sind LZW-komprimiert; `js/dem_tiff.js` liest sie nicht. Ein eigener Leser in `js/slope_reference_logic.js` liest klassisches Little-Endian-TIFF, gekachelt oder gestreift, ein Band Float32, unkomprimiert oder LZW, ohne Predictor (`parseSwissAlti`, `parseSwissAltiLazy`). Der LZW-Entpacker kopiert jede Folge aus dem schon entpackten Strom, statt die Kette der Vorgänger abzulaufen. Entpackt werden nur die Blöcke (256 m × 256 m), die ein Ausschnitt berührt.
- **Koordinaten:** WGS84 nach LV95 und zurück mit den Näherungsformeln von swisstopo („Näherungslösungen für die direkte Transformation“, Fehler etwa 1 m). Höhe bilinear aus dem 2-m-Raster.
- **Neigung:** 3 × 3 Stützstellen im Abstand 10 m im LV95-Netz (nach Norden des Netzes ausgerichtet), Horn-Verfahren.

### Hangneigung Schweiz (CT-3a)

Dateien: `js/slope_layer_logic.js`, `js/slope_layer_data.js`, `js/slope_layer.js`, `js/slope_legend.js`.

- Je Anzeigekachel 128 × 128 Bildpunkte (`TILE_PX`), je Bildpunkt die Neigung im 20-m-Fenster.
- **Klassen wie entlang der Route** (RI13b, auf ganze Grad gerundet): 30° bis 35°, 35° bis 40°, über 40° farbig (`--mr-slope-s30`, `-s35`, `-s40`); unter 30° nicht eingefärbt; ohne Höhe durchsichtig.
- **Vergleich mit der swisstopo-Ebene** „Hangneigung ab 30°“ bei Zoom 15, bildpunktweise gegen die WMTS-Kacheln:

| Ausschnitt | Kacheln | Recall | Präzision | Anteil ab 30° (Layer gegen swisstopo) |
|---|---|---|---|---|
| Davos (46,80 N, 9,83 O) | 28 | 0,958 | 0,909 | 0,334 gegen 0,317 |
| Grindelwald/Eiger (46,58 N, 8,00 O) | 18 | 0,974 | 0,956 | 0,596 gegen 0,585 |

Das bestätigt Koordinaten und Ausrichtung.

- **Ladeaufwand:** Zoom 14 am Desktop etwa 100 Kacheln und 24 s, Zoom 15 etwa 30 Kacheln und 9 bis 10 s, mobil Zoom 15 etwa 12 Kacheln und 6 s. Deshalb gilt Mindestzoom 15.
- **Grenzen:** Gelände ohne Bewuchs; Rinnen, Steilstufen und Grate unter etwa 20 m Breite können fehlen; steile Hänge eher zu flach (HN-1: Recall 0,84). Abfragen außerhalb des Sichtbereichs werden nicht abgebrochen. Die Klassen folgen dem gerundeten Wert, HN-1 maß ohne Rundung.

Feste Texte der Legende (`LEGEND_NOTES`), unter anderem:

> Modell, keine Messung: Neigung des Geländes aus swisstopo swissALTI3D (2-m-Raster, Gelände ohne Bewuchs), gerechnet im Fenster 20 m × 20 m nach dem Horn-Verfahren.

> In der Prüfung (HN-1, 5472 Punkte) wurden 84 % der Hänge ab 30° erkannt, und 90 % der als steil gezeigten Fläche waren es tatsächlich. Schmale Rinnen, Steilstufen und Grate unter etwa 20 m Breite können fehlen; steile Hänge werden eher zu flach als zu steil gezeigt.

> Keine Aussage über Lawinengefahr, kein Ersatz für Lagebericht und Geländebeurteilung.

### Sonne und Schatten Schweiz (CT-3b)

Dateien: `js/sun_layer_logic.js`, `js/sun_layer.js`, `js/sun_legend.js`.

| Konstante | Wert | Bedeutung |
|---|---|---|
| `GRID_M` | 20 m | höchste Zellweite des Rasters je Anzeigekachel |
| `MAX_CELLS` / `MIN_CELLS` | 64 / 4 | Zellen je Kachel und Richtung (Zoom 15: 42 oder 43, Zoom 16: 21) |
| `SUN_ALPHA` | 110 von 255 | sonnige Zellen nur leicht getönt; Schatten und Nacht deckend |

- **Gelände je Zelle:** Neigung und Hangrichtung aus 3 × 3 Höhen im Abstand 10 m (Fenster 20 m, Horn, `terrainAspect`), Stützstellen in LV95. Die Richtung wird um die Meridiankonvergenz (bis etwa 2°) auf Nord der Karte gedreht. Unter 5° Neigung flach: ohne Richtung, sonnig, sobald die Sonne über dem Horizont steht.
- **Sonnenstand** (RI15f) einmal je Kachel in ihrer Mitte (Kachel unter 1 km breit; der Unterschied liegt weit unter der Genauigkeit des Verfahrens). Regel wie bei der Hangbesonnung (`slopeSunFor`). Gegen `slopeSunAt` je Zelle weicht das Verfahren auf einer Schüssel mit allen Hangrichtungen um höchstens 1 % ab (Test).
- **Zustand je Zelle:** sonnig, Schatten (Eigenschatten), Nacht (Sonne unter dem Horizont), ohne Höhenwert (durchsichtig, nie sonnig, nie flach).
- **Zeit:** Datum und Uhrzeit in Ortszeit Europe/Vienna wie entlang der Route; die Uhrzeit gilt für die ganze Karte. Das Gelände je Kachel hängt nicht von der Zeit ab: Datum und Uhrzeit ändern nur den Sonnenstand, ohne Abruf.
- Ohne Fernschatten, ohne Bewölkung, ohne Wald und Gebäude. Hinweistext wörtlich wie entlang der Route (gleiche Konstante `HINT`).

**Rechenzeit** (Headless Chrome auf einem Windows-Rechner mit 8 Kernen, echte Kacheln von data.geo.admin.ch, Layer kalt eingeschaltet; gemessen wird die Rechenzeit auf dem Hauptthread ohne Wartezeit auf das Netz: Raster zusammensetzen samt Entpacken, Gelände je Zelle, Zeichnen; Messseite `scripts/spike_sonne_schatten_laufzeit.html`, Aufruf `python scripts/messung_sonne_schatten.py 1 4`; Budget 2 s):

| Ausschnitt | Rechenzeit 4-fache CPU-Drosselung / ohne | Entpacken bei 4x | Anzeigekacheln / Höhenkacheln (MB) / entpackte Blöcke |
|---|---|---|---|
| Desktop 1440 × 900, Davos, Zoom 15 | 1,76 s / 0,42 s | 1,41 s | 28 / 28 (30,6 MB) / 363 |
| Desktop 1440 × 900, Zermatt, Zoom 15 | 2,13 s / 0,41 s | 1,66 s | 28 / 35 (38,3 MB) / 375 |
| Laptop 1280 × 720, Grindelwald, Zoom 15 | 1,75 s / 0,37 s | 1,35 s | 24 / 26 (28,5 MB) / 306 |
| Handy 390 × 800, Davos, Zoom 15 | 0,87 s / 0,19 s | 0,64 s | 12 / 16 (17,3 MB) / 154 |
| Desktop 1440 × 900, Davos, Zoom 16 | 0,76 s / 0,13 s | 0,54 s | 28 / 8 (8,5 MB) / 104 |

- Die Schattenrechnung selbst (Gelände plus Zeichnen) braucht bei 4x nur 0,17 bis 0,38 s; das Entpacken der Höhenkacheln (LZW) überwiegt.
- Zweiter Durchlauf mit gemerkten Kacheln: 0,10 bis 0,33 s bei 4x. Datum oder Uhrzeit ändern: 0,03 bis 0,10 s bei 4x (0,01 bis 0,03 s ohne Drosselung).
- Gesamtzeit mit Netz (Wanduhr, nur zur Einordnung): 2,0 bis 8,8 s; der Abruf von 8 bis 38 MB bestimmt sie.
- Vier der fünf Ausschnitte liegen unter dem Budget; das große Desktop-Fenster im Hochgebirge (Zermatt) liegt bei 4x knapp darüber (Läufe 2,10 und 2,13 s). Jede Kachel blockiert den Hauptthread etwa 60 bis 80 ms (4x); Kacheln erscheinen nacheinander.
- Speicher: bis zu 64 Kacheln im Zwischenspeicher zu je etwa 1 MB entpackt; nicht fertig entpackte Kacheln halten zusätzlich ihre komprimierten Daten (bis etwa 1 MB).

---

## Tourenplaner (TP-1)

Dateien: `js/planner_logic.js` (Logik und Texte), `js/routing_api.js` (Routingdienst), `js/planner.js` (Oberfläche), `js/gpx_write.js` (GPX mit `mr:plan`).

### Plan und Modi

- Plan `{ waypoints: [{ lat, lon }], legs: [{ mode }] }`, `legs.length = waypoints.length − 1`.
- Modus je Abschnitt: `route` („Routing auf Wegen“, über den Routingdienst) oder `straight` („Luftlinie“, ohne Abruf; Höhen kachelweise aus dem Höhenmodell).
- Einfügen in einen Abschnitt: beide Teilstücke erben dessen Modus. Entfernen eines Punktes: die angrenzenden Abschnitte werden einer und behalten den Modus des Abschnitts davor (am Start den danach). Rückgängig und Wiederholen mit höchstens 100 Schritten.

| Konstante | Wert | Bedeutung |
|---|---|---|
| `MAX_WAYPOINTS` | 60 | höchstens so viele Punkte; schützt Routingdienst und Browser |
| `MAX_ROUTE_LEG_KM` | 100 km | längere Abschnitte (Luftlinie zwischen den Endpunkten) gehen nicht an den Routingdienst; Luftlinie bleibt möglich |
| `STRAIGHT_STEP_M` | 50 m | Abtastung der Luftlinie und der Höhen-Stützpunkte |
| `MAX_LEG_SAMPLES` | 400 | höchstens so viele Punkte bzw. Höhenabfragen je Abschnitt; bei langen Abschnitten wächst der Schritt |
| `CONNECTOR_ELE_M` | 25 m | Verbindungsstück: Höhe des nächsten Wegpunkts nur bis zu diesem Abstand, sonst unbekannt |
| `SPLIT_TOLERANCE_M` | 3 m | gespeicherte Route an den Wegpunkten teilen: so nah muss ein Trackpunkt liegen |
| `HISTORY_LIMIT` | 100 | Schritte für Rückgängig |
| `JOIN_M` | 2 m | ab diesem Abstand wird ein Verbindungsstück zum gesetzten Punkt ergänzt (`js/planner.js`) |
| Abschnitts-Zwischenspeicher | 400 Einträge, Schlüssel aus Modus und Endpunkten auf 5 Nachkommastellen (etwa 1 m) | Rückgängig und Zurückschieben ohne zweiten Abruf |

### Geometrie und Höhen

- **Luftlinie:** Großkreis von A nach B (sphärische Interpolation), Anfang, etwa alle 50 m ein Punkt, Ende; höchstens 400 Punkte.
- **Höhen-Stützpunkte** (Luftlinie und Abschnitte vom Ersatzdienst ohne Höhen): alle 50 m entlang des Linienzugs, bei langen Linien ein größerer Schritt (höchstens 400 Stützpunkte), Anfang und Ende immer dabei. Abruf über `elevationsAlong` (Höhenmodell, kachelweise). Die Höhen werden linear zwischen den nächsten Stützpunkten mit Höhe übertragen; fehlt ein Nachbar, bleibt die Höhe unbekannt.
- **Höhenherkunft je Abschnitt:** `service` (BRouter liefert Höhen je Punkt), `dem` (Höhenmodell, vollständig), `partial` (teilweise ohne Wert), `saved` (aus der gespeicherten Route), `none`.
- **Verbindungsstück:** Der Routingdienst beginnt und endet am nächsten Weg. Liegt der gesetzte Punkt mehr als 2 m davon entfernt, wird er als gerades Stück ergänzt. Seine Höhe ist die des nächsten Wegpunkts, aber nur bis 25 m Abstand; weiter weg ist sie unbekannt. Ab zusammen 50 m nennt die Anzeige die Länge der Verbindungsstücke („Gesetzte Punkte abseits der Wege …“).
- **Kennzeichnung `provisional`:** Ein Abschnitt, dessen Routing scheitert, wird vorläufig als Luftlinie ohne Höhe eingesetzt und als Warnung genannt („vorläufig als Luftlinie gezeichnet“). In der GPX-Datei trägt er `provisional="true"` und wird beim Weiterplanen neu berechnet.
- **Übernahme gespeicherter Abschnitte („Weiter planen“):** Die gespeicherte Route wird an den Wegpunkten geteilt (je Wegpunkt der erste Trackpunkt ab dem vorigen, der höchstens 3 m entfernt liegt; für das Ziel der letzte passende, damit Rundtouren funktionieren). Anfang und Ende des Tracks müssen Start und Ziel sein, sonst werden alle Abschnitte neu berechnet. Übernommene Abschnitte brauchen keinen neuen Abruf; vorläufige werden neu berechnet.
- Die fertige Route ist ein Routenobjekt mit `source: 'planned'`, ohne Lücken und ohne Zeiten, Standardname „Geplante Route“. Statistik und alle Analysen laufen wie bei einer GPX-Datei.

### Routingdienst (E19)

| Reihenfolge | Dienst | Profil | Höhen |
|---|---|---|---|
| 1 | BRouter (`brouter.de`), Open Source | `hiking-mountain` | ja, je Punkt |
| 2 | OSRM-Fußgängerrouting der FOSSGIS (`routing.openstreetmap.de`) | `foot` | nein (Höhenmodell) |

| Konstante | Wert | Bedeutung |
|---|---|---|
| `TIMEOUT_MS` | 20 000 ms | Zeitgrenze für Antwort und Inhalt; sie läuft erst, wenn die Warteschlange den Abruf startet |
| `MAX_PARALLEL` | 2 | gleichzeitige Abrufe |
| `MIN_INTERVAL_MS` | BRouter 250 ms, OSRM 1100 ms | Mindestabstand je Dienst (FOSSGIS: höchstens eine Anfrage je Sekunde laut Nutzungsbedingungen) |
| `MAX_POINTS` | 20 000 | größere Antworten werden verworfen |

- Je Abschnitt gehen nur die beiden Endpunkte (6 Nachkommastellen) an den Dienst, nie eine Datei und nie die fertige Route. Antwortet der erste Dienst nicht oder findet er keinen Weg, springt der zweite ein. Antworten werden nur gelesen, nie als HTML eingesetzt.
- Fehlertexte: „Routingdienst nicht erreichbar“, „Routingdienst antwortet nicht (Zeitüberschreitung)“, „Routingdienst meldet einen Fehler“, „für diesen Bereich liegen dem Routingdienst keine Daten vor“, „der Routingdienst findet keinen Weg zwischen den Punkten“, „Antwort des Routingdienstes nicht lesbar“, „Abschnitt zu lang für das Routing“.
- Daten beider Dienste: OpenStreetMap (ODbL).

Datenschutzhinweis zum Routing: steht seit UX13 nicht mehr im Planer, sondern im Fußzeilenmenü „Quellen und Lizenzen“ (`app.html`, Zeile „Routing im Tourenplaner“): Je Abschnitt gehen nur die gesetzten Punkte an den Routingdienst, das FOSSGIS-Routing protokolliert jede Anfrage, keine Datei und keine fertige Route verlassen den Browser. Die Quellenzeile „Wegführung“ der Routeninfo entfällt ebenfalls; `sourceNotes` nennt nur noch Punkte abseits der Wege und die Höhenquellen.

---

## Datenmenge der Anzeigedaten (PF-2)

`data/protected_areas_alps.geojson` und `data/closures.json` sind für die Anzeige und die Abfragen „Entlang der Route“ gedacht, nicht für die Vermessung. Die Pipeline verkleinert nur die Geometrie; Eigenschaften, Namen, Kategorien und Texte bleiben unverändert.

**Verfahren** (`scripts/geo_simplify.py`, Konstanten `TOLERANCE_M`, `DECIMALS`):

| Schritt | Wert | Wirkung |
|---|---|---|
| Rundung | 5 Nachkommastellen (etwa 1,1 m), direkt aufeinanderfolgende Duplikate entfallen | höchstens etwa 0,8 m Versatz je Koordinate |
| Vereinfachung | Douglas-Peucker je Ring bzw. Linie in lokalen Metern (Länge mit dem Kosinus der Breite gestreckt), Toleranz **3 m** | nur Stützpunkte werden weggelassen, keine Position wird verschoben; Anfangs- und Endpunkt bleiben |
| Kleine Flächen | Ein Ring mit weniger als 4 Positionen nach der Vereinfachung bleibt in der gerundeten Originalform | keine Fläche verschwindet |
| Entartete Ringe (PF-4) | Ein Ring, der schon nach dem Runden weniger als 4 Positionen oder weniger als 3 verschiedene Ecken hat (Punkt oder Linie), fällt weg: ein solches Loch entfällt, bei einem solchen Außenring entfällt das Polygon, ein Gebiet ohne gültiges Polygon wird verworfen | `preparePolygon` in `js/route_overlay.js` verwarf sonst das ganze Polygon; die Ringe hatten keine Fläche |
| Umriss und Mittelpunkt der Sperrungen (`bbox`, `centroid`) | aus den gerundeten Originalpunkten | Umriss bleibt vollständig |

**Grenze:** Der Abstand der Originalkontur zur ausgelieferten Kontur beträgt höchstens 3 m plus Rundung, also unter 4 m. Das ist weniger als die Lagegenauigkeit der Quellen und eines GPS-Empfängers, aber bei der höchsten Zoomstufe (etwa 0,4 m je Bildpunkt) als leichte Glättung sichtbar. Punktabfragen (Schutzgebiet an einer Stelle) und der Schnitt einer Route mit einem Gebiet ändern sich nur für Punkte innerhalb dieses Streifens am Rand. Benachbarte Gebiete werden einzeln vereinfacht; an gemeinsamen Grenzen können Spalten oder Überlappungen von wenigen Metern entstehen.

**Messung** (10.12.2026, Schutzgebiete aus dem Stand der Datei vom 29.10.2026): 716 770 → 280 439 Stützpunkte (−61 %); Fläche aller Gebiete 8 982,2 → 8 982,0 km² (−0,002 %), größte Abweichung eines Gebiets über 1 km² −0,26 %; von 300 000 zufälligen Punkten im Umkreisrechteck der Gebiete lagen 1 003 (0,33 %) nach der Vereinfachung auf der anderen Seite der Grenze. Größen und Ladezeiten stehen in [DATENQUELLEN.md](DATENQUELLEN.md), Abschnitt Performance.

**Messung PF-4** (11.12.2026, Stand der Rohdaten vom Lauf, 2 550 Gebiete): Der Stand von PF-2 enthielt 13 entartete Ringe (1 Position oder 3 Positionen mit gleichem Anfang und Ende, u. a. Val Val, Wichelsee, Oberwald, Galli/Monstein). Nach der Bereinigung gibt es keinen Ring unter 4 Positionen; die Fläche aller Gebiete bleibt bei 8 979,555 km² (Unterschied zum Stand von PF-2 mit denselben Rohdaten: 0,000 km², die Ringe hatten keine Fläche), die Zahl der Gebiete bleibt 2 550. Stützpunkte 716 770 → 280 412.

---

## Höhendaten Österreich (BEV)

Technisches Wissen zu den österreichischen Höhenquellen. Österreich ist in keinem Verfahren oben angebunden und nicht gegen eine Referenz gemessen.

### Quellen

| Quelle | Auflösung und Datei | Koordinatensystem | Lizenz | Befund |
|---|---|---|---|---|
| BEV Höhenraster 5 m (DGM) | `https://data.bev.gv.at/download/DGM/Hoehenraster/DGM_R5.tif`, eine COG-Datei für ganz Österreich, rund 20 GB; photogrammetrisch, Stand 2020, nicht mehr aktualisiert | EPSG:31287 (MGI / Austria Lambert) | CC BY 4.0 laut Metadatensatz (DOI 10.48677/2f9fe78a-eefb-43c2-8688-b5acfa0d132f); das Produktblatt nennt keine Lizenz | Teilabruf im Browser denkbar; braucht Umrechnung MGI nach WGS84 |
| BEV Höhenraster 5 m als Dienst (WMS/WCS) | WMS `https://data.bev.gv.at/geoserver/INSdataEL/wms`, Ebene `EL.GridCoverage_R5` | – | – | CORS frei, aber `image/tiff` und `image/geotiff` liefern nur gestylte 8-Bit-Bilder, 16-Bit-PNG wird abgelehnt, WCS 1.0.0 und 2.0.1 liefern Fehlerberichte. **Keine Höhenwerte** |
| BEV ALS DTM 1 m (Laser) | 50-km-Kacheln `https://data.bev.gv.at/download/ALS/DTM/20250915/ALS_DTM_CRS3035RES50000mN<N>E<E>.tif`, rund 8,09 GB je Kachel | EPSG:3035 (ETRS89 / LAEA Europe) | CC BY 4.0 (Standardlizenz laut Metadaten), Namensnennung BEV | CORS und Range funktionieren (200 und 206). Die Dateien sind **BigTIFF**; `js/dem_tiff.js` lehnt BigTIFF ab |
| BEV ALS als WMS (`EL-ALS-DTM`, `wsa.bev.gv.at`) | – | – | – | verlangt eine Registrierung |
| geoland DGM 10 m (alt) | 10 m | – | CC BY 3.0 AT | durch das BEV-Raster ersetzt; als Teil der AWS Terrain Tiles enthalten |
| Land Tirol Laserscan | Gelände- und Oberflächenmodell bis 50 cm, Download je Blatt | – | Open Data Tirol: CC BY 4.0, „Datenquelle: Land Tirol - data.tirol.gv.at“; ob die Laserscandaten darunter fallen, ist nicht belegt | nur Tirol |

- **Kachelnamen ALS:** Die Zahlen im Namen sind die untere linke Ecke der 50-km-Kachel in Metern (EPSG:3035), N = Nordwert, E = Ostwert. Beispiele: Innsbruck `N2650000E4400000`; gemessen wurde `N2700000E4600000` (Stichtag 15.09.2025).
- **BigTIFF:** Kennung 43 statt 42 im Dateikopf, 64-Bit-Versätze. `js/dem_tiff.js` meldet dann `unsupported` („BigTIFF“). Kompression, Kachelgröße und Übersichtsstufen der ALS-Dateien sind nicht gemessen.

### EPSG:3035 (ETRS89 / LAEA Europe)

Lambertsche flächentreue Azimutalprojektion, ellipsoidisch (Formeln nach Snyder), umgesetzt in `scripts/spike_hangneigung_at.html` (`laea`).

| Parameter | Wert |
|---|---|
| Ellipsoid | GRS80, a = 6 378 137 m, e² = 0,00669438002290 |
| Ursprung | φ0 = 52° N, λ0 = 10° E |
| Falscher Ostwert (FE) | 4 321 000 m |
| Falscher Nordwert (FN) | 3 210 000 m |
| Prüfpunkt (Rechenbeispiel der EPSG) | 50° N, 5° E → Ostwert 3 962 799,45 m, Nordwert 2 999 718,85 m |

### EPSG:31287 (MGI / Austria Lambert)

- Ellipsoid Bessel 1841, Datum MGI. Die Umrechnung nach WGS84 braucht eine Datumsverschiebung (Helmert-Parameter); ohne sie liegt das Ergebnis um rund 100 m gegenüber OpenStreetMap versetzt.
- Diese Umrechnung ist im Code nicht vorhanden.

---

## Begriffe

| Begriff | Bedeutung |
|---|---|
| DSM / Oberflächenmodell | Höhe der Oberfläche mit Bäumen und Gebäuden (Copernicus GLO-30) |
| DTM / Geländemodell | Höhe des Geländes ohne Bewuchs (swissALTI3D, BEV) |
| Horn-Verfahren | Gradient aus 3 × 3 Höhen mit Gewichten 1-2-1 (wie GDAL und ArcGIS) |
| Recall | Anteil der steilen Referenzpunkte, die auch das Modell als steil zeigt |
| Präzision | Anteil der als steil gezeigten Punkte, die laut Referenz steil sind |
| Kappa | Übereinstimmung über dem Zufall (Cohen) |
| Flächenverhältnis | Anzahl steiler Punkte im Modell durch Anzahl steiler Punkte in der Referenz |
| Eigenschatten | Die Sonne steht über dem Horizont, aber hinter der Hangfläche |
| Fernschatten | Schatten durch umliegende Berge, Grate und Wände (nicht berechnet) |
