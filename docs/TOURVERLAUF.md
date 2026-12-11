# Tourverlauf – Zielbild und Konzept

> Letzte Aktualisierung: 07.12.2026
>
> Konzeptdokument wie [ALPINE_RISK_ENGINE.md](ALPINE_RISK_ENGINE.md): Es beschreibt Ziel, Architektur und Darstellung, enthält aber **keine Aufgaben**. Aufgaben, Reihenfolge, Abhängigkeiten und Abnahmen stehen nur in der Arbeitsliste der [ROADMAP](ROADMAP.md); hier stehen nur die Kennungen der Pakete als Verweis (Gruppen: `TV-*`, `SUN-1`, `AT-*`, `RI15*`, `RI16`–`RI19`). Verbindliche Entscheidungen (E21 bis E27) stehen in der Roadmap, Verfahren und Konstanten nach der Umsetzung in [METHODEN.md](METHODEN.md).

## Inhalt

1. Userstory und Zielbild
2. Marktvergleich
3. Ist-Zustand: was heute getrennt läuft
4. Zielarchitektur
5. Darstellung
6. Faktoren und Datenquellen in Österreich
7. Qualitätssicherung
8. Risiken
9. Abgrenzung
10. Begriffe

---

## 1. Userstory und Zielbild

**Kern:** Der Nutzer lädt einen Track oder plant eine Route, sagt **wann** er geht, und sieht auf **einer gemeinsamen Achse** (Streckenkilometer und Uhrzeit), was die Daten zu jeder Stelle der Tour zu der Zeit sagen, an der er dort voraussichtlich ist. Alle Faktoren liegen übereinander statt in getrennten Blöcken.

> „Ich starte um 11:00. Um 14:10 bin ich bei km 6,2 auf 2.340 m in einem 38° steilen Südosthang. Dort steht die Sonne laut Modell direkt auf dem Hang, kein Wald, keine Bergschatten; das Wettermodell nennt zu der Stunde 19 °C, schwache Bewölkung. Eine Stunde später, bei km 7,4, liegt der Weg im Wald und im Schatten des Gegenhangs.“

Mountain Radar **informiert, entscheidet aber nicht** (Produktregeln der Roadmap): keine Ampel, keine Gesamtnote, keine Empfehlung zur Startzeit.

### Szenarien

| Szenario | Frage des Nutzers | Was er sehen soll |
|---|---|---|
| **Sommer, Nachmittag** | „Wo wird es auf der Tour heiß, wo habe ich Schatten?“ | Je Kilometer und Uhrzeit: Sonne direkt, Bergschatten, Waldschatten oder Eigenschatten; Strahlung auf den Hang und Temperatur aus dem Wettermodell; Hangneigung und Exposition daneben |
| **Skitour, Winter** | „Welche Abschnitte liegen in den Höhen und Expositionen, die der Lawinenbericht nennt, und wann bin ich dort?“ | Lawinenbericht (Stufe, Problem, Höhe, Exposition, Tageszeit) gegenüber Höhe und Hangrichtung der Route; Uhrzeit je Abschnitt; Sonne ab wann auf dem Hang |
| **Was wäre, wenn** | „Was ändert sich, wenn ich eine Stunde früher oder später starte?“ | Startzeit per Regler; alle zeitabhängigen Spuren rechnen sofort neu, ohne neuen Abruf; keine „beste“ Startzeit (Empfehlung ist Nicht-Ziel) |

### Anforderungen aus der Userstory

| Nr. | Anforderung | Umgesetzt durch (Pakete) |
|---|---|---|
| A1 | Der Nutzer gibt Datum und Startzeit an; je Kilometer gibt es eine Uhrzeit (Annahme, keine Prognose) | TV-1, TV-2 (E22) |
| A2 | Alle Faktoren teilen ein Streckenraster und eine Achse | TV-3, RI18, TV-8, TV-9 |
| A3 | Wetter stündlich zur Uhrzeit des Kilometers, nicht „jetzt“ | TV-4, TV-10 |
| A4 | Beschattung nach Ursache getrennt: Eigenschatten, Berge, Wald; Wald wird berücksichtigt | SUN-1, RI15h-a/b, RI15a–e, RI15k, TV-5 (E25) |
| A5 | Strahlung auf den Hang und UV-Index als Zahl (die Sonne „brennt“) ohne Bewertungswort | TV-6, TV-10 (E24) |
| A6 | Lawinenlage mit Gültigkeit für das Datum, Tageszeit und Gegenüberstellung mit Höhe und Exposition | TV-7, TV-11 |
| A7 | Schutzgebiete und Sperrungen als Spuren, mit Datumsbezug, wo die Daten ihn haben | TV-11, AT-4 |
| A8 | Hangneigung und Exposition aus einem Höhenmodell, das steile Hänge nicht verflacht (Österreich) | AT-1, AT-3 |
| A9 | Ein Zeiger über allen Spuren, synchron mit der Karte; Detailkarte „An dieser Stelle“ | TV-9, TV-12 |
| A10 | Zusammentreffen mehrerer Merkmale als beschreibende Aussage mit Quelle und Stand | RI16, RI17, TV-13 (E23) |
| A11 | Jede Spur nennt Quelle, Stand, Zeitbezug und Grenze; keine Spur ist ohne Grund leer | TV-8, TV-16 |
| A12 | Übersichtlich auf Desktop und Handy; ein Knopf für die Berechnung | TV-14, TV-15 |
| A13 | Fokus Österreich: alles dort vollständig und geprüft; außerhalb ehrliche Hinweise | E21, TV-16, AT-3, AT-4, LA-2 |
| A14 | Summen je Spur und Streckenabschnitte in Worten („insgesamt 5,0 km volle Sonne“, „km 2 bis 3 Waldschatten“, „danach 5 km Sonne, ab km 5,4 steil“) | TV-13, TV-14 (E23) |

---

## 2. Marktvergleich

Stand 07.12.2026. **Grundlage und Grenzen:** Ausgewertet wurden nur die öffentlich abrufbaren Seiten (Miraneve: Landingpage `miraneve.com/landing/en/`; skitour.app: Startseite; Komoot: Startseite, Funktionen, Premium). Die eingeloggten Anwendungen (Miraneve verlangt „Sign in with Google“ oder „Request access“) und Preise waren nicht einsehbar. „Auf der Seite nicht genannt“ heißt nicht „nicht vorhanden“. Aussagen sind Selbstbeschreibungen der Anbieter, nicht nachgeprüft.

| Merkmal | Mountain Radar heute | Miraneve | skitour.app | Komoot |
|---|---|---|---|---|
| Region | Alpenraum, Lawinenlage nur Tirol/Südtirol/Trentino, Schweiz, Kärnten | Alpenbogen (FR bis SI) | Nordtirol (rund 2.000 Touren) | weltweit |
| Track laden / zeichnen | GPX laden, Planer (BRouter) | GPX laden, mit dem Finger zeichnen, Linie wird „settled“ (Wege, Gelände, Waldbedeckung) | fertige Touren der Alpenvereine | Planer, Navigation |
| Höhenprofil | ja, mit Bändern Steigung und Sonne | ja, eingefärbt nach Schnee, aperem Boden, Gletscher | nicht genannt | ja, mit Untergrund-Aufschlüsselung |
| Hangneigung, Exposition | Neigung ja, Exposition nur berechnet, nicht angezeigt; Höhenmodell 30 m | je Abschnitt Höhe, Neigung, Exposition | Hangneigungskarte aus dem 1-m-Laserscan, Exposition | nicht genannt |
| Lawinenbericht auf der Route | Stufe nach Höhe je Abschnitt | Bericht für Höhen und Hänge der Route, **mit Tageszeit** (Beispiel: morgens Stufe 1, nachmittags Stufe 2 über 2.200 m, Nassschnee) | Bericht auf die Route projiziert: Abschnitte in den genannten Höhen und Expositionen | nicht genannt |
| Wetter entlang der Route | auf Knopfdruck, nur „jetzt“ und heutiger Tag | Stationsmesswerte (letzte Messung), Webcams | Wetter und Schneehöhen (Quelle nicht genannt) | „Weather on route“ (Premium) |
| Wetter nach Uhrzeit der Tour | nein | in der App nicht beschrieben; Landingpage zeigt stündliche Sonne als Effekt mit 400 hm/h | Tagesplan mit Startzeit und Umkehrzeit | nicht genannt |
| Sonne und Schatten nach Uhrzeit | Eigenschatten, ein Zeitpunkt für die ganze Route | stündlich mit Sonnenmodell **nur im Landing-Effekt** | nicht genannt | nicht genannt |
| Fernschatten (Berge) | nein | nicht genannt | nicht genannt | nicht genannt |
| Wald, Bewuchs | nein | Waldbedeckung beim Einpassen der Linie; Tree Cover Density, ESA WorldCover | nicht genannt | Untergrundarten |
| Satellitenschnee | nein | ja (Sentinel-2, Nassschnee Sentinel-1) | nein | nein |
| Schutzgebiete, Sperrungen | ja (Digitize the Planet) | nicht genannt | Hütten mit Winterstatus | nicht genannt |
| Offline, Konto, Preis | nein; kein Konto | Konto nötig, Lawinenberichte immer frei | offline, kein Konto, kostenlos | Premium, Offline |

### Erkenntnisse

1. **Der Mehrwert liegt im Verschneiden entlang der Strecke.** Miraneve und skitour.app projizieren den Lawinenbericht (Höhe, Exposition, bei Miraneve auch die Tageszeit) auf die Route. Mountain Radar hat die Bestandteile, aber getrennt und ohne gemeinsame Zeit.
2. **Die Zeitidee ist belegt.** Die Miraneve-Landingpage inszeniert genau die Vorstellung des Zielbilds (stündliche Sonne entlang eines Aufstiegs mit angenommenen 400 Höhenmetern je Stunde), bietet sie nach der Selbstbeschreibung aber nicht als App-Funktion an. Das stützt E22 (Tourzeit aus Startzeit und sichtbarer Tempo-Annahme).
3. **Nach den geprüften Seiten zeigt keiner der drei Beschattung durch Berge und Wald zur Uhrzeit** und keiner Schutzgebiete und Sperrungen im Zeitverlauf. Hier liegt die Lücke, die Mountain Radar besetzen kann.
4. **Tageszeit im Lawinenbericht** (`earlier`, `later`) führt Mountain Radar im Datenmodell bereits; sie ist in der Routenansicht noch nicht sichtbar (TV-7).
5. **Prinzipien decken sich:** „Decision support, not a decision“ (Miraneve), „Planungshilfe, ersetzt nicht den Lawinenreport“ (skitour.app), Alter und Herkunft je Ebene (Miraneve) entsprechen den Regeln von Mountain Radar.
6. **Nicht übernehmen:** „Umkehrzeit“ und „Tagesplan“ von skitour.app sind Empfehlungen und damit Nicht-Ziel; als Idee notiert ([IDEENSAMMLUNG](IDEENSAMMLUNG.md)). Satellitenschnee ist ein eigenes Thema (Spike SNOW-1 in der Roadmap).
7. **Komoot ist kein Alpingefahren-Produkt;** übertragbar ist die Aufschlüsselung nach Untergrund (OSM `surface`), das gehört zum zurückgestellten Wegmodul.

---

## 3. Ist-Zustand: was heute getrennt läuft

Belegt aus dem Code (Stand 07.12.2026; Dateien in `js/`).

### Darstellung

- Es gibt zehn Blöcke im Routenmenü (Planer, Info, Profil, Zusammenfassung, Entlang der Route, Steigung, Sonne, Lawine, Wetter, Meine Routen; `app.html`), in DOM-Reihenfolge statt nach Zusammenhang. Im Vollbreiten-Panel liegen sie in einem Bereich von höchstens etwa 340 px Höhe mit eigenem Scroll (`style.css`).
- Die **Befund-Zusammenfassung** wiederholt Kontext, Lawine und Wetter (`route_summary_logic.js`), ist nach Quelle gruppiert, nicht nach Kilometer, und unter 1200 px ausgeblendet.
- Das Höhenprofil (`elevation_profile.js`) hat eine reine Kilometerachse und zwei Bänder (Neigung, Sonne); die Positionsanzeige nennt keine Uhrzeit und keine Exposition. Ohne GPX-Höhen entfällt das Profil samt Bändern, obwohl Neigung und Sonne aus dem Höhenmodell kämen.
- Sehr viel Methodentext je Block (Quelle, Auflösung, Schwellen, Hinweis) drängt die Zahl in den Hintergrund.

### Daten und Zustand

- **Kein gemeinsamer Speicher:** `route.js` ruft die Blöcke nacheinander auf (`applyBlocks`); jeder hält Zustand, Zustandsnamen (`pending/ready/failed`, `loading/failed/ready`, `idle/loading/done`) und Abruf selbst.
- **Doppelter Höhenabruf und Doppelrechnung:** `route_slope_view.js` (`routeSlope`) und `route_sun_view.js` (`routeAspect`) holen und rechnen dieselben 3×3-Stützstellen alle 50 m getrennt; `routeAspect` liefert die Neigung schon mit.
- **Drei Höhenquellen ohne Abgleich:** GPX-Höhe (Profil, Lawinenstufe), DEM-Höhe (Neigung, Sonne), Modellhöhe des Wetters.
- **Zeit:** Nur der Sonnenblock hat Datum und Uhrzeit, **ein Zeitpunkt für die ganze Route** (E17), Zeitzone fest Europe/Vienna; der Kartenlayer Sonne und Schatten Schweiz hat eine zweite, getrennte Zeitwahl. Das Wetter holt `current` und die Nullgradgrenze der aktuellen Stunde, nicht den Tourtag; GPX-Zeitstempel zählen nur für die Aufzeichnungsdauer.
- **Verschiedene Raster:** 500-m-Abschnitte (Steigung, Sonne), Polygonschnitt (Schutzgebiete, Sperrungen, Lawine), Punkte (Wetter). Es gibt kein gemeinsames Schema für „was gilt wo und wann“; Fragen wie „Hang über 35° UND Nordost UND Lawinenproblem für Nordost“ lassen sich nicht stellen.
- **Auslösung uneinheitlich:** Kontext und Lawine automatisch, Steigung, Sonne und Wetter auf Knopfdruck; eine Planänderung setzt Steigung, Sonne und Wetter zurück.
- **Teilweise ohne Anzeige:** Exposition ist berechnet, hat aber keinen Block und keinen Hover-Wert.

### Warum die Beschattung falsch wirkt (Hypothesen, in SUN-1 zu messen)

Die heutige Sonnenansicht beschreibt nur **Eigenschatten**: Die Sonne steht über dem Horizont und nicht hinter der Hangfläche (`slope_sun_logic.js`, Pflichtfeld `horizon: 'none'`). Nach der Reihenfolge ihres vermuteten Gewichts:

1. **Kein Fernschatten.** Suchradius 0: Im Tal und auf flachem Gelände (unter 5° Neigung) gilt „besonnt, sobald die Sonne über −0,833° steht“. METHODEN nennt selbst: Bei 5° Sonnenhöhe beschattet ein 1000 m höherer Berg Gelände bis etwa 11 km dahinter.
2. **Kein Wald.** Copernicus GLO-30 ist ein Oberflächenmodell (Bäume eingerechnet); Neigung und Exposition im Wald sind verfälscht, die Beschattung durch das Kronendach fehlt ganz. Land Cover ist nicht angebunden (E15 offen).
3. **Grobes Gelände.** 30-m-Modell, Fenster 60 m: Rinnen, Grate und Steilstufen unter etwa 60 m verschwinden; HN-1 zeigt für Copernicus je Neigungsklasse eine Median-Abweichung der Neigung von −2,8° bis −12,1° (Schweiz, `route_slope_view_logic.js`), für Österreich ist es nicht geprüft.
4. **Aggregation.** Abschnitte zu 500 m und die Schwellen 80 % und 20 % sind Startwerte ohne Messgrundlage; der Wechsel Sonne/Schatten ist auf dem Profil nur auf etwa 500 m aufgelöst, obwohl Proben alle 50 m vorliegen.
5. **Ein Zeitpunkt für die ganze Route.** „12:00 bei km 0“ und „12:00 bei km 12“ passen nicht zu einer Tour über mehrere Stunden.
6. **Darstellung.** Wörter „sonnig“ und „schattig“ auf dem Band wirken wie Realaussagen; der Hinweis nennt Wald und Gebäude nur im längeren Methodentext.

Nebenbefund: `sunPosition` liefert `apparentAltitude` (mit Refraktion), die Anzeige nutzt sie nicht; der Unterschied liegt unter einem Grad am Horizont und ist gegenüber den Punkten 1 bis 5 klein.

---

## 4. Zielarchitektur

### 4.1 Schichten

```text
Eingang:     GPX-Datei | Tourenplaner                       (unverändert, E1)
                   │
Routenmodell:  points[{lat, lon, ele, time, dist}]          (route_model.js)
                   │
Tourzeit:      Datum + Startzeit + Tempo → etaAt(km)        (TV-1, TV-2; E22)
                   │
Streckenraster: Proben alle 50 m, Spalten je Merkmal        (TV-3)
   zeitunabhängig: Höhe, Neigung, Exposition, Bewuchs, Horizont, Schutzgebiet, Sperrung
   zeitabhängig:   Sonnenzustand, Strahlung, Wetter, Lawine (Datum, Tageszeit)
                   │
Engine:        Modulregister, Zustände, Abbruch, Zeitwechsel (RI18)
                   │
Spuren (Lanes): ein Vertrag, je Faktor eine Datei           (TV-8)
                   │
Ansichten:     Verlaufsdiagramm, „An dieser Stelle“, Befunde, Karte  (TV-9 bis TV-14)
```

Grundsatz der Roadmap bleibt: **Parser, Modell, Datenzugriff, Logik und Anzeige sind getrennt**; die Anzeige rechnet nicht selbst; Logik ohne DOM mit Testseite.

### 4.2 Tourzeit (E22)

- Eingabe: Datum, Startzeit (Ortszeit, fest Europe/Vienna wegen E21), Tempo (Voreinstellung nach den Angaben des Alpenvereins, DIN 33466, vom Nutzer **individuell einstellbar** (die drei Werte und ein Gesamtfaktor): 4 km/h horizontal, 300 Höhenmeter je Stunde im Aufstieg, 500 im Abstieg; je Abschnitt zählt der größere Anteil plus die Hälfte des kleineren; Quelle und Formel: TV-1 setzt die üblichen Angaben der Wanderwege-Verbände um; der Wortlaut von DIN 33466 wurde nicht eingesehen, Prüfung im Feldtest TV-18), Pausen optional.
- Ausgabe: `etaAt(km)` und `kmAt(zeit)`; Zeiten aus der GPX-Datei nur auf ausdrücklichen Wunsch und nur, wenn jeder Punkt eine Zeit hat.
- **Es ist eine Annahme des Nutzers, keine Prognose.** Die Oberfläche nennt Startzeit und Tempo immer neben jeder Uhrzeit („bei Start 11:00 und 300 hm/h“). Persönliche Leistung, Wetter und Schneelage fließen nicht ein.
- Höhen für die Gehzeit: GPX-Höhen mit der Hysterese der Statistik (5 m); fehlen sie, zählt nur der horizontale Anteil und das steht dabei. Nie „0 Höhenmeter“ erfinden.
- Sommerzeitumstellung wie in METHODEN (Zeitbezug).

### 4.3 Streckenraster

Eine Probe alle 50 m (wie `routeAspect`, `SAMPLE_M`), je Probe Kilometer, Koordinate und Spalten. Das Raster wird **einmal je Route** aufgebaut; Steigung, Sonne, Bewuchs und Horizont lesen daraus. **Umgesetzt (TV-3):** `js/route_grid_logic.js` und `js/route_grid.js` (`getGrid(route, elevationsAlong)`, Zwischenspeicher je Routen-Kennung); Spalten heute `km`, `lat`, `lon`, `ele`, `slope`, `aspect`, `flat`, `source`, `known`, weitere Spalten (Bewuchs, Horizont) kommen mit ihren Paketen dazu. Das Raster hält zusätzlich das Ergebnis von `routeAspect` (`aspectResult`), aus dem die Sonnenrechnung liest; der Steigungsblock rechnet daraus über `slopeFromAspect`. Zwei Arten von Ergebnissen, damit Änderungen billig bleiben:

| Art | Beispiele | Neu berechnet bei |
|---|---|---|
| **Zeitunabhängig** (teuer, einmal) | Höhe, Neigung, Exposition, Bewuchs, Baumhöhe, Horizontprofil, Schutzgebiet, Sperrung | geänderter Route |
| **Tagescache** (mittel, je Datum) | Sonnenstand-Verlauf, Besonnungszeiträume je Probe, Wetterreihen des Tages, gültiger Lawinenbericht | geändertem Datum |
| **Nachschlag** (billig, je Startzeit) | Sonnenzustand zur Uhrzeit des Kilometers, Wert der Wetterreihe, Tageszeit des Lawinenberichts | geänderter Startzeit oder geändertem Tempo, ohne Abruf |

Damit rechnet der Regler „Startzeit“ in Echtzeit. (Heute rechnet die Sonnenansicht bei jeder Eingabe den ganzen Sonnentag aller Proben neu; TV-15 behebt das.)

### 4.3a Reihenfolge der Abhängigkeit

Die Gehzeit braucht Höhen (Aufstieg), das Raster braucht die Zeit nur für die zeitabhängigen Spalten. Deshalb ist die Tourzeit (TV-1) reine Logik mit einer vom Aufrufer übergebenen Höhenreihe, und das Raster (TV-3) entsteht unabhängig davon.

### 4.4 Spur-Vertrag (Lane)

Jeder Faktor liefert eine **Spur**; die Ansicht kennt keine Faktoren, nur Spuren. Ein neuer Faktor ist eine Datei und eine Zeile (wie bei RI18).

| Feld | Bedeutung |
|---|---|
| `id`, `module`, `label` | Kennung, Modul (`terrain`, `sun`, `weather`, `avalanche`, `protected_area`, `closure`, `cover`), Titel |
| `kind` | `class` (Zustandsband), `value` (Linie oder Fläche mit Einheit), `marker` (Ereignisse), `range` (Bereiche mit Beschriftung) |
| `timeDependent` | ob die Spur von der Uhrzeit abhängt |
| `legend` | Klassen mit Farbe, Muster und Beschriftung (Farbe nie allein) |
| `valueAt(km, timeMs)` | Wert an einer Stelle und Zeit; `null` heißt unbekannt |
| `segments()` | Streckenstücke von km bis km mit Wert, für die Darstellung |
| `source` | Name, Adresse, Stand; `limits`: Grenzen als Text |
| `state` | `idle`, `loading`, `ready`, `failed`, `unavailable` |
| `reason` | bei `unavailable`: `outsideCoverage`, `outsideDateWindow`, `noData`, `notComputed` mit Text |

Regel: **Keine Spur ist ohne Grund leer.** „Nicht berechnet“, „nicht verfügbar für dieses Datum“, „außerhalb des Abdeckungsgebiets“ und „Fehler“ sind eigene, sichtbare Zustände. „Kein Eintrag“ heißt nie „keine Gefahr“.

### 4.5 Datenfenster je Datum

Nicht jede Quelle kennt jedes Datum. Die Oberfläche zeigt das, bevor der Nutzer etwas erwartet.

| Faktor | Verfügbar für | Sonst |
|---|---|---|
| Gelände, Bewuchs, Horizont, Sonnenstand | jedes Datum | – |
| Wetter (Open-Meteo, Modell `geosphere_seamless`) | rückwärts bis 92 Tage (`past_days`), vorwärts bis 16 Tage; C-LAEF stündlich nur für etwa 60 Stunden, danach ECMWF mit 9 km (Quelle je Stunde nennen) | „Wetter für diesen Tag nicht verfügbar“; keine Klimawerte |
| Lawinenbericht | Gültigkeitszeitraum des Berichts (heute und meist morgen) | „Für dieses Datum liegt kein Lawinenbericht vor“; den heutigen Bericht nie für ein anderes Datum als gültig darstellen |
| Schutzgebiete, Sperrungen | Daten ohne Gültigkeitsdatum; **saisonale Regeln** (viele Wildruhezonen gelten nur im Winter) müssen geprüft werden (AT-4) | Hinweis „Regeln können zeitlich gelten, siehe Popup“, bis die Daten es hergeben |

Quelle der Wetterangaben: Recherche 07.12.2026 in der Dokumentation von Open-Meteo (siehe [DATENQUELLEN](DATENQUELLEN.md), Abschnitt Open-Meteo).

### 4.6 Beschattungsmodell (E25)

Je Probe und Uhrzeit **genau ein Zustand mit Ursache**; die Ursachen werden getrennt gerechnet und getrennt gezeigt:

| Zustand | Ursache | Verfahren | Paket |
|---|---|---|---|
| `selfShade` Eigenschatten | Hang ist der Sonne abgewandt | Einfallswinkel (heute) | vorhanden |
| `terrainShade` Bergschatten | umliegendes Gelände verdeckt die Sonne | Horizontwinkel je Azimut (Raster 5°) aus dem Höhenmodell im Suchradius; Schatten, wenn Sonnenhöhe ≤ Horizont | RI15h-a/b |
| `canopyShade` Wald kann beschatten | Baumkrone zwischen Sonne und Weg | Baumbedeckung und Baumhöhe; Schattenlänge `Baumhöhe / tan(Sonnenhöhe)` gegen die Ausdehnung des Waldes in Sonnenrichtung | RI15a–e, RI15k |
| `night` | Sonne unter dem Horizont | Sonnenstand | vorhanden |
| `sun` Sonne direkt | keine der Ursachen trifft zu | – | TV-5 |
| `unknown` | Daten fehlen | – | vorhanden |

- **Wald ist keine Ja/Nein-Aussage:** Kronendichte, Laubzustand (Lärche und Laubwald im Winter) und der Weg als Lichtung im 10-m-Pixel sind aus den Daten nicht bekannt. Die Ansicht sagt „Wald kann beschatten“ mit Baumbedeckung, Baumhöhe und Quelle, nicht „beschattet“.
- **Mehrere Ursachen** werden zusammen genannt (`causes[]`); die Darstellungsfarbe folgt einer festen Reihenfolge.
- **Bewölkung ist eine eigene Spur** (Wettermodell), nicht in den Zustand eingerechnet; so bleibt „geometrische Sonne“ von „Modellwetter“ getrennt.
- Aggregation je 50-m-Probe, Streckenstücke ab 100 m; die Schwellen 80 %/20 % der 500-m-Abschnitte entfallen.
- **Die Höhenquelle entscheidet über die Wald-Logik:** Ein Oberflächenmodell (DSM) enthält Bäume. Für den Horizont (Berge) ist das nützlich oder unschädlich, für Neigung und Exposition im Wald verfälschend; ein Geländemodell (DTM) ist dort richtig, enthält aber keine Bäume. Welche Kombination gilt (DTM aus BEV plus Baumhöhe aus einer Land-Cover-Quelle, oder DSM-Differenz), entscheiden AT-1 und RI15a.

### 4.7 Strahlung auf den Hang (E24)

Aus dem stündlichen Wettermodell (direkte Normalstrahlung `direct_normal_irradiance`, diffuse Strahlung `diffuse_radiation`) und der Geometrie:

- direkt: `E_dir = DNI × cos(Einfallswinkel)` wenn Zustand `sun`, sonst 0 (bei `canopyShade` unbestimmt, nicht skaliert);
- diffus: `DHI × Himmelsöffnung` (aus dem Horizont, Näherung isotrop);
- Ausgabe als Zahl in W/m², gekennzeichnet als **Modellwert für die Hangfläche**, ohne Klassenwort („heiß“) und ohne Hitzeindex.
- **UV-Index** als Zahl aus dem Wettermodell (`uv_index`; Verfügbarkeit beim GeoSphere-Modell in TV-4 zu prüfen). Er gilt für eine horizontale Fläche auf Modellhöhe; Hangneigung und Höhenlage sind nicht eingerechnet, das steht in der Quellenangabe. Der Nutzer kennt den Index; **Einstufung in Stufen und Schutzempfehlungen** (etwa nach Texten des Deutschen Wetterdienstes) sind eine spätere, eigene Entscheidung (Zurückgestellt), weil Empfehlungen heute Nicht-Ziel sind (E24). Das Wettermodell C-LAEF liefert nativ nur die Globalstrahlung; die direkte Strahlung entsteht bei Open-Meteo über ein Trennmodell (Dokumentation Open-Meteo, 07.12.2026). Das steht in der Quellenangabe.

### 4.8 Wetter zur Tourzeit

- Stützpunkte: Start, Ziel, höchster Punkt und weitere so, dass zwischen zwei Punkten höchstens etwa 5 km oder 400 Höhenmeter liegen (höchstens 10); Koordinaten wie heute auf 2 Nachkommastellen gerundet, eine Abfrage.
- Je Punkt stündliche Reihen für den Tourtag: Temperatur, gefühlte Temperatur, Niederschlag, Schneefall, Bewölkung, Wind und Böen, Wettercode, Strahlung, Nullgradgrenze (beim GeoSphere-Modell aus dem Standardmodell von Open-Meteo mit Quellenangabe, Lösung aus WX-1, E29) und Schneefallgrenze (C-LAEF, eigener Wert).
- Wert an (Kilometer, Zeit): lineare Interpolation in der Zeit zwischen Stundenwerten (Strahlung ist ein Mittel der vorangehenden Stunde) und in Kilometern zwischen den Stützpunkten. Diese Interpolation ist eine Annahme und wird in METHODEN genannt.
- **Höhe (E26):** Modellwerte gelten für die Höhe des Modellgitters. In den Bergen liegen Route und Gitterpunkt oft Hunderte Meter auseinander (Temperaturunterschied etwa 0,65 K je 100 m, Größenordnung). Die Ansicht nennt Routenhöhe und Modellhöhe nebeneinander; ob zusätzlich auf Routenhöhe umgerechnet wird (Parameter `elevation` von Open-Meteo), entscheidet eine Messung gegen gemessene Werte einer Bergstation in TV-4 (E26): Es werden nur verlässliche Werte gezeigt.

### 4.9 Lawinenlage zur Tourzeit

Das Datenmodell trägt Gefahrenstufen und Probleme mit Höhe, Exposition und Tageszeit (`all_day`, `earlier`, `later`; `scripts/avalanche_model.py`). Zur Tourzeit kommt hinzu:

1. **Gültigkeit für das Datum** (4.5).
2. **Tageszeit neben der Uhrzeit:** „später am Tag: Stufe 3 (Nassschnee)“ steht neben „Abschnitt km 6 bis 8, etwa 11:30 bis 12:10“. Es wird **keine** Uhrzeit für „früher“ und „später“ erfunden.
3. **Gegenüberstellung** je Probe: Exposition und Höhe des Geländes neben den Expositionen und Höhen der Lawinenprobleme („Hang exponiert NO auf 2.350 m; Bericht nennt N, NO, O über 2.200 m“). Die Neigung wird **nicht** als Lawinenaussage verwendet (Regel der Roadmap und METHODEN).

### 4.10 Summen, Streckenabschnitte und Befunde (E23)

Drei Arten von Aussagen, alle beschreibend:

1. **Summen je Spur** (Aufschlüsselung wie die Untergrund-Aufschlüsselung bei Komoot: „insgesamt 5 km über Asphalt“): Strecke in km und Anteil je Klasse, zum Beispiel für Sonne und Schatten „Sonne direkt 5,0 km · Wald kann beschatten 2,1 km · Bergschatten 1,2 km · Eigenschatten 0,8 km · unbekannt 0,3 km“, für die Neigung „über 35°: 1,8 km“. Die Klassen plus die unbekannte Strecke ergeben die Routenlänge. Zeitabhängige Spuren gelten für die gewählte Startzeit und das Tempo, die Summen ändern sich also mit dem Regler. Dazu der längste zusammenhängende Abschnitt je Klasse.
2. **Streckenabschnitte in Worten:** Die Route wird entlang der Spur Sonne und Schatten in Stücke ab 100 m zerlegt; je Stück nennt der Text die übrigen Merkmale als Tatsachen: „km 2,0 bis 3,0 (1,0 km, etwa 09:40 bis 10:05): Wald kann beschatten, Hang 10° bis 20°.“ – „km 3,0 bis 8,0 (5,0 km, etwa 10:05 bis 11:50): Sonne direkt, weder Berge noch Wald beschatten; ab km 5,4 Hang 38° nach Süd, 640 W/m² laut Modell.“
3. **Zusammentreffen:** Regeln, die mindestens zwei auffällige Merkmale an derselben Stelle und Zeit zusammenführen (Neigungsklasse, Exposition, Sonnenzustand, Wald, Lawinenproblem-Gegenüberstellung, Schutzgebiet, Sperrung), mit Schwellen nur aus belegten Quellen.

Gemeinsam: Das Befundmodell `Finding` (RI16) trägt `fromTime`, `toTime` und `lane`; Aussagen aus 2 und 3 sind `Finding` mit Stufe `info`, bis E9 die Gewichtung regelt, mit Quelle und Stand. **Verboten** sind ein Gesamtwert, der verschiedene Faktoren verrechnet, eine Ampel, eine Rangfolge und eine Empfehlung; ein Wortlistentest prüft auf Bewertungswörter. Summen je Spur sind keine Wertung: Sie zählen Kilometer, sie sagen nicht, ob etwas gut oder schlecht ist.

Die Befundliste „Worauf achten?“ (RI17) ist nach Kilometer und Uhrzeit sortiert, filterbar nach Spur, mit Sprung in Karte und Diagramm.

### 4.11 Rechenlast

Besonnungstag je Probe (288 Auswertungen alle 5 Minuten), Horizont je Probe und Azimut, Waldstrahl über das Raster: bei 2.000 Proben erheblich. Vorgaben: Horizont nur alle 250 m rechnen und dazwischen interpolieren (in RI15h-a zu messen), Tagescache (4.3), Web Worker mit Fortschritt und Abbruch beim Routenwechsel (TV-15), Messung auf einem Handy (PF-1, TV-18).

### 4.12 Datenschutz und Außenkontakte (E1)

Die GPX-Datei verlässt den Browser nicht. Neu oder erweitert, jeweils vor dem Abruf in einem Hinweis aufzulisten („Tourverlauf berechnen“):

| Ziel | Was geht hin |
|---|---|
| Höhenmodell (OpenTopography, später BEV) | Kachelanfragen (Raster, nicht der Streckenverlauf); für den Horizont zusätzlich Kacheln im Umkreis |
| Land Cover und Baumhöhe | Kachelanfragen |
| Open-Meteo | bis zu 10 gerundete Punkte **und das Datum der Tour** |
| Lawinen- und Schutzgebietsdaten | liegen als Dateien im Repository; kein Abruf mit Routenbezug |

---

## 5. Darstellung

### 5.1 Prinzipien

1. **Eine Achse, ein Zeiger.** Alle Spuren teilen die Kilometerachse mit Uhrzeit; ein Zeiger (Maus, Finger, Pfeiltasten) wirkt auf alle Spuren und die Karte.
2. **Das Wichtige zuerst, Methoden auf Abruf.** Quelle, Stand, Auflösung und Grenzen stehen hinter einem Info-Knopf je Spur und in „Quellen“, nicht als Dauertext je Block. Die Pflichtangaben („ohne Bewölkung“, „Modellwert“) bleiben als kurze Zeile an der Spur sichtbar.
3. **Spuren schaltbar, sinnvolle Voreinstellung.** Sichtbar sind zunächst Höhe, Neigung, Sonne und Schatten, Temperatur und Strahlung, Lawine, Schutzgebiete und Sperrungen; Exposition, Wind, Niederschlag, Bewuchs per Schalter.
4. **Farbe nie allein.** Muster und Beschriftung zusätzlich; Kontrast AA; neue Palette `--mr-lane-*`; **Lawinen- und Warnfarben bleiben unverändert**.
5. **Karte folgt.** Zeiger-Marker mit Uhrzeit, Stundenmarken auf der Route, „Route einfärben nach …“.
6. **Berechnung auf einen Knopf.** „Tourverlauf berechnen“ nach Datenschutzhinweis; Spuren laden einzeln und zeigen ihren Zustand.

### 5.2 Desktop (ab 1200 px, Vollbreiten-Panel am unteren Kartenrand)

```text
┌ Tour: Name · 12,4 km · ↑ 1.050 m · ↓ 1.050 m · Dauer (Annahme) 5 h 10 ────────────────┐
│ Wann gehst du?  Datum [ 14.12.2026 ]  Start [ 08:30 ]  Tempo [ 300 hm/h ▾ ]  [Berechnen]│
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ Höhe  2.800 ┤        ╱╲___                                         [Spuren ▾]          │
│               │   ___╱     ╲___╱╲                                                          │
│       1.600 ┤__╱                 ╲___                                                    │
│ Neigung      ▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮                       ⓘ  │
│ Exposition   ▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮                       ⓘ  │
│ Sonne/Schatten ░░░▮▮▮▮▮▮▓▓▓▮▮▮▮▮▮▮▮░░░░░░▮▮▮▮▮▮▮▮▮▮▮▮                              ⓘ  │
│ Strahlung W/m² ╱‾‾‾╲___╱‾‾‾‾‾‾╲                                                    ⓘ  │
│ Temperatur °C  ──────────────╲___                                                  ⓘ  │
│ Lawine / Schutz/Sperrung  ▬▬▬▬▬▬▬▬▬▬▬ ▲ ▲                                          ⓘ  │
│ km 0        2        4        6        8       10       12                              │
│ Uhr 08:30   09:15    10:05    11:00    12:10   13:20     14:40                         │
├────────────────────────┬─────────────────────────────────────────────────────────────────┤
│ An dieser Stelle       │ Worauf achten?  (km und Uhrzeit, Quelle, Stand)                 │
│ km 6,2 · 11:00 · 2.340 │ ▸ km 6,2–7,0 · 11:00–11:20  Hang 35–40° nach S, Sonne direkt … │
│ 38° SO · Sonne direkt  │ ▸ km 9,1–9,8 · 12:40–13:00  Schutzgebiet …  (Regeln im Popup)  │
│ 640 W/m² (Modell) …    │ Informiert, entscheidet nicht. Ersetzt keine Tourenplanung.      │
└────────────────────────┴─────────────────────────────────────────────────────────────────┘
 Details je Faktor ▸ Entlang der Route · Steigung · Sonne · Lawine · Wetter · Quellen
```

Die Skizze zeigt die Struktur, nicht die endgültige Gestaltung; maßgeblich ist der [STYLEGUIDE](STYLEGUIDE.md) (Tokens `--mr-*`, Komponenten `.mr-*`).

### 5.3 Spuren

| Spur | Art | Darstellung | Zeitbezug | Pakete |
|---|---|---|---|---|
| Höhe | Linie | Profil aus GPX-Höhen oder, wenn sie fehlen, Höhenmodell (gekennzeichnet); Nullgradgrenze als Linie, wenn vorhanden | – | TV-9, TV-10 |
| Neigung | Klassen | 4 Klassen (unter 30°, 30–35°, 35–40°, über 40°), Hinweis Genauigkeit | – | TV-9 |
| Exposition | Klassen | 8 Sektoren und „flach“, Hinweis Oberflächenmodell | – | TV-9 |
| Bewuchs | Klassen | Wald, Gebüsch, Wiese, Fels, Schnee/Eis, Wasser (Gruppen aus RI15a) | – | RI15d |
| Sonne und Schatten | Klassen | Sonne, Eigenschatten, Bergschatten, Wald, Nacht, unbekannt; Muster zusätzlich | Uhrzeit des Kilometers | TV-5, TV-9 |
| Strahlung und UV-Index | Linie | W/m² auf die Hangfläche und UV-Index, Modellwerte | Uhrzeit | TV-6, TV-10 |
| Temperatur | Linie | Temperatur und gefühlte Temperatur, Modell | Uhrzeit | TV-10 |
| Niederschlag, Bewölkung, Wind | Balken, Fläche, Linie | mm/h, Prozent, km/h mit Böen | Uhrzeit | TV-10 |
| Lawinenlage | Bereiche | Stufe in Routenhöhe mit den offiziellen Lawinenfarben, Tageszeit, Gültigkeit | Datum, Tageszeit | TV-7, TV-11 |
| Schutzgebiete, Sperrungen | Bereiche, Marker | Kategorie, Klick öffnet das Popup | Datum, wo Daten es hergeben | TV-11, AT-4 |

### 5.4 „An dieser Stelle“

Textblock mit den Werten aller sichtbaren Spuren am Zeiger: Kilometer, Uhrzeit (mit Annahme), Höhe, Neigung und Exposition, Sonnenzustand mit Ursache, Strahlung, Temperatur, Lawinenzeile, Schutzgebiet und Sperrung. Dient zugleich als Textalternative für Screenreader (`aria-live` bei Tastaturbedienung) (TV-12).

### 5.4a Aufschlüsselung und Streckenabschnitte

Im Kopf des Panels steht die **Aufschlüsselung** der gewählten Spuren als gestapelte Leiste mit Kilometern und Anteilen je Klasse (Muster wie die Untergrund-Leiste bei Komoot): Sonne und Schatten nach Ursache, Neigung, Bewuchs. Darunter, in den Befunden, stehen die **Streckenabschnitte in Worten** in Reihenfolge der Strecke. Beide folgen dem Regler der Startzeit (TV-13, TV-14).

### 5.5 Eingabe „Wann gehst du?“

Datum, Startzeit und Tempo (aufklappbar: horizontal, Aufstieg, Abstieg, Pausen) im Kopf des Panels; daneben abgeleitete Zeiten (Ankunft am höchsten Punkt, Ende) und der Hinweis „Annahme, keine Prognose“. Meldet das Datenfenster (4.5) und die Abdeckung (TV-16) (TV-2).

### 5.6 Handy (bis 820 px, Bottom Sheet) und klassisch (821 bis 1199 px)

- Im Sheet drei Reiter: **Verlauf** (Zeitwahl, Diagramm, „An dieser Stelle“ als feste Zeile unter dem Diagramm), **Befunde**, **Details**. Heute ist die Befund-Zusammenfassung unter 1200 px ausgeblendet; künftig ist sie auch dort vorhanden.
- Das Diagramm nutzt die volle Breite; 6 bis 8 Spuren zu je 14 bis 18 px; Touch-Ziele für Schalter ab 44 px.
- Zeiger per Finger (Pointer Capture wie im Profil heute), Feineinstellung per Pfeiltasten am Gerät mit Tastatur.

### 5.7 Was wegfällt oder zusammengelegt wird

- Die zehn gestapelten Blöcke werden zu: Kopf, „Wann gehst du?“, Verlaufsdiagramm, „An dieser Stelle“, Befunde, „Details je Faktor“ (die heutigen Blöcke als einklappbare Abschnitte ohne eigene Zeitwahl und ohne doppelte Methodentexte).
- Die doppelte Befund-Zusammenfassung wird durch die Befundliste ersetzt.
- Die Bänder des Höhenprofils gehen im Verlaufsdiagramm auf.
- Der Kartenlayer „Sonne und Schatten Schweiz“ bleibt unverändert (E21).

---

## 6. Faktoren und Datenquellen in Österreich

Stand heute und Lücke je Faktor; Lizenzen und Abrufe in [DATENQUELLEN](DATENQUELLEN.md).

| Faktor | Quelle (Österreich) | Zeitbezug | Stand heute | Lücke | Pakete |
|---|---|---|---|---|---|
| Höhenmodell, Neigung | Copernicus GLO-30 (DSM, 30 m); BEV 5 m (COG, 20 GB, EPSG:31287) und ALS 1 m (BigTIFF, 8 GB je Kachel) nicht angebunden, Lizenz nicht bestätigt; die BEV-Daten 1 m liegen bei Mapterhorn als Terrarium-Webkacheln mit CORS vor (Recherche 10.12.2026) | – | Copernicus im Einsatz; Neigung ab 30° im Median zu flach (HN-1, Schweiz) | feine Quelle für Österreich: Mapterhorn messen, Rückfall auf BigTIFF und Koordinatensysteme | AT-1, AT-3 |
| Exposition | aus dem Höhenmodell | – | berechnet, ohne Anzeige | Anzeige, Spur | TV-3, TV-9 |
| Sonne, Eigenschatten | eigener Code (Meeus) | Uhrzeit | ein Zeitpunkt je Route | Tourzeit | TV-2 |
| Bergschatten | Höhenmodell im Umkreis | Uhrzeit | fehlt | Machbarkeit, Umsetzung | RI15h-a, RI15h-b |
| Wald, Baumhöhe | Kandidaten: ESA WorldCover 2021, CLC+ Backbone 2021, Tree Cover Density, ETH Canopy Height 10 m (CC BY 4.0 laut Produktseite), BEV Land Cover (Lizenz offen) | Jahr | nicht angebunden | Quelle wählen, Abruf ohne Backend | RI15a–e, RI15k |
| Wetter stündlich | Open-Meteo mit GeoSphere C-LAEF (1 km, 60 h), danach ECMWF | stündlich | nur „jetzt“ | stündliche Reihen; Nullgradgrenze wie in WX-1 aus dem Standardmodell | TV-4 |
| Strahlung | C-LAEF Globalstrahlung, direkte Strahlung über Trennmodell | stündlich | fehlt | Rechnung auf den Hang | TV-6 |
| Lawinenlage | Euregio (Tirol), Kärnten produktiv; Salzburg, Steiermark, Oberösterreich, Vorarlberg registriert, ohne Daten; Niederösterreich nicht erfasst | Datum, Tageszeit | Stufe je Abschnitt nach Höhe | fünf Bundesländer, Tageszeit, Gültigkeit | LA-2, TV-7 |
| Schutzgebiete | Digitize the Planet (CC0), Datei ohne Erstellungsdatum | Saison unklar | Schnitt mit der Route | Abdeckung gegen amtliche Daten, Datenstand, Saison | AT-4, DS-1 |
| Sperrungen | Digitize the Planet, alle 3 Stunden | Datum | Schnitt mit der Route | Abdeckung in Österreich | AT-4 |
| Wetterwarnungen | GeoSphere liefert keine Texte im Data Hub | – | fehlt | Quelle | zurückgestellt |

---

## 7. Qualitätssicherung

### 7.1 Beschattung gegen Referenz (SUN-1, RI15h-a, TV-18)

Die Beschattung ist der Teil, dem der Nutzer heute misstraut. Deshalb gilt: **keine neue Beschattungsanzeige ohne Messung gegen eine Referenz.**

| Prüfung | Referenz | Wer |
|---|---|---|
| Horizontwinkel je Azimut | PVGIS-Horizontprofil des JRC (Erreichbarkeit, Lizenz und — für den Abruf aus der App — CORS zu prüfen; für Messungen ist der Abruf außerhalb des Browsers erlaubt) | Agent |
| Zeit von Sonne und Schatten an realen Stellen | primär PVGIS-Horizont an mindestens 6 Orten in Österreich (Tal, Wald, Süd- und Nordhang, Grat); Fotos und Beobachtungen des Nutzers mit Zeitstempel fließen ein, falls vorhanden (Feldabgleich: TV-18) | Agent (Nutzer optional) |
| Waldschatten | Plausibilität gegen Orthofoto (basemap.at 30 cm, Schattenlängen), Beobachtung | Agent, Nutzer |
| Wirkung der Höhenquelle | Neigung und Exposition mit DSM gegen DTM an Waldstellen | Agent |

Vorschlag der Freigabeschwelle (in RI15h-a endgültig festzulegen): Horizontwinkel weicht an den Referenzorten bei 90 % der Azimute um höchstens 2° ab; Auf- und Untergangszeit im Tal weicht von der Referenz (PVGIS oder Beobachtung) höchstens um 10 Minuten ab.

### 7.2 Tests

- Reine Logik mit Testseite je Modul, wie bisher (`scripts/test_*.html`, Eintrag in `PAGES`).
- **Referenztouren in Österreich** als Testdaten (TV-17): drei Touren (Aufzeichnungen des Nutzers, falls vorhanden; sonst plant der Agent sie im Tourenplaner entlang realer Wege), gespeicherte Antworten von Höhenmodell, Wetter und Lawinenbericht als Fixtures, Golden-Test der ganzen Kette ohne Netz.
- Netzabhängige Tests getrennt (QA-1).
- Oberfläche: Desktop, klassisch, mobil 390 und 320 px, hell und dunkel, Tastatur, Screenreader-Alternative; Screenshots im Pull Request.
- Regressionsvergleich: Neigung aus `routeAspect` gleich der aus `routeSlope`, bevor beide zusammengelegt werden (TV-3).

---

## 8. Risiken

| Risiko | Gegenmaßnahme |
|---|---|
| Die Tourzeit wird als Prognose gelesen („ich bin um 14:10 dort“) | Annahme neben jeder Uhrzeit, Startzeit und Tempo sichtbar, Regler statt Festwert, Text in METHODEN |
| Die Zusammenschau wirkt wie ein Gesamturteil | Summen nur je Spur und Klasse, kein Gesamtwert über Faktoren, keine Ampel, keine Rangfolge, Wortlistentest auf Bewertungswörter (TV-13), Dauerhinweis |
| „Sonne direkt“ wird als Wettervorhersage gelesen | Bewölkung als eigene Spur, Pflichtangabe „geometrisch, ohne Bewölkung“ an der Sonnenspur |
| Wald-Logik behauptet mehr, als die Daten tragen | „kann beschatten“ mit Bedeckung und Quelle, Laubzustand und Lichtungen als Grenze |
| Modellwerte in der Höhe weichen ab (Gitterhöhe gegen Routenhöhe) | beide Höhen nennen, E26 |
| Rechenlast auf dem Handy | Worker, Tagescache, Nachschlag, Messung (TV-15, PF-1) |
| Eine Quelle fällt aus oder liegt außerhalb des Datenfensters | eigener Spurzustand mit Grund, nie leer, nie geschätzt |
| Lizenz der Höhen- und Baumdaten ungeklärt (BEV, Copernicus, Open-Meteo nur nicht kommerziell) | private Nutzung (E27), Lizenzstatus in DATENQUELLEN, Vorbehalt vor jeder Veröffentlichung (PUB-1), Quellenkette mit Rückfall |
| Zu viele Spuren überfordern | Voreinstellung mit wenigen Spuren, Schalter, Methoden hinter Info-Knopf |
| Aufwand: sehr viele Pakete | nummerierte Warteschlange und disjunkte Dateien in der Arbeitsliste, Spuren als eigene Dateien |

---

## 9. Abgrenzung

Nicht Teil des Zielbilds (Nicht-Ziele der Roadmap): Empfehlung der besten Startzeit, Umkehrzeit, Tagesplan, Gesamtrisiko oder Ampel, persönliche Gehzeit- und Konditionsprognose, Hitzeindex und Gesundheitsbewertung, Schneeprognose, Konten und Backend, Offline-Betrieb, native App. Wetterstationen, Webcams und 3D-Ansicht sind Ideen ohne Auftrag ([IDEENSAMMLUNG](IDEENSAMMLUNG.md)); für den Satellitenschnee bereitet der Spike SNOW-1 eine Entscheidung vor (als Beobachtung mit Aufnahmedatum, nie als Prognose).

---

## 10. Begriffe

| Begriff | Bedeutung |
|---|---|
| **Tourzeit** | Startzeit plus Tempo-Annahme des Nutzers; ergibt je Kilometer eine Uhrzeit (`etaAt`) |
| **Streckenraster** | Proben alle 50 m entlang der Route mit einer Spalte je Merkmal |
| **Spur (Lane)** | ein Faktor entlang der Strecke nach dem Spur-Vertrag (4.4) |
| **Zeiger** | die gewählte Stelle (Kilometer und Zeit) im Diagramm, synchron mit der Karte |
| **Eigenschatten** | Hang ist der Sonne abgewandt |
| **Bergschatten (Fernschatten)** | umliegendes Gelände verdeckt die Sonne |
| **Waldschatten** | Baumkrone kann die Sonne verdecken |
| **Zusammentreffen** | beschreibende Aussage über mehrere Spuren an derselben Stelle und Zeit |
| **Aufschlüsselung** | Summe je Spur: Strecke in km und Anteil je Klasse, wie die Untergrund-Aufschlüsselung bei Komoot |
| **Streckenabschnitt in Worten** | Satz zu einem Streckenstück ab 100 m, der die Merkmale an dieser Stelle nebeneinander nennt |
| **Datenfenster** | Zeitraum, für den eine Quelle Werte liefert |
| **DSM, DTM** | Oberflächenmodell (mit Bäumen und Gebäuden), Geländemodell (ohne) |
