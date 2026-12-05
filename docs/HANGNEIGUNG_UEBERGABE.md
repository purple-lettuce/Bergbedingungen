# Hangneigung (UX7d / UX7e): Übergabe und Arbeitsgrundlage

Stand: 03.12.2026. Das Thema ist **zurückgestellt**. Dieses Dokument enthält alles, was für einen späteren Neustart nötig ist (auch mit GitHub Copilot oder in einer neuen Claude-Sitzung): Ziel, Stand, Messergebnisse, Quellen mit Lizenzen, offene Fragen, Optionen mit Aufwand, Arbeitsplan und Startvorlage.

Verwandte Dokumente: `docs/BEDIENUNG_PLAN.md` (UX7, Absatz „Stand UX7d“), `docs/DATENQUELLEN.md` (Abschnitt „Hangneigung selbst berechnen (UX7d, Spike)“), `docs/ROADMAP.md` (Zeile UX7d), `docs/WORKFLOW.md` (Arbeitsregeln).

---

## 1. Ziel

Eine schaltbare Kartenebene „Hangneigung“ in der Mountain-Radar-Anwendung, farbig ab 30° (30–35°, 35–40°, 40–45°, über 45°), mit **offenen, frei nutzbaren Daten**, für die persönliche, nicht veröffentlichte Anwendung des Betreibers. Der Anspruch: so genau wie mit offenen Daten möglich. Die Ebene ist eine Geländehilfe und **kein Lawinenhinweis**; sie ersetzt weder Lagebericht noch Geländebeurteilung.

Warum selbst berechnen: OpenSlopeMap (UX7c) wurde nicht umgesetzt (Nutzungsbedingungen des Kartenbetreibers, Zustimmung nötig). Die Schweizer Ebene `ch.swisstopo.hangneigung-ueber_30` deckt nur die Schweiz ab.

## 2. Was schon gebaut ist (im Repository, in `main`)

| Datei | Inhalt |
|---|---|
| `js/slope_logic.js` | Reine Rechenfunktionen: `SLOPE_CLASSES`, `slopeClass(deg)`, `cellSizeMeters(lat, z)`, `tileCenterLat(z, y)`, `hornSlope(e, cell)` (Horn-3×3, `null` bei fehlenden Werten), `slopeGrid(elev, w, h, cell)` (Randzellen mit Kantenreplikation, daher halbe Tangente), `slopeToRgba(slope)`, `terrariumToElevation(rgba)` (R·256 + G + B/256 − 32768, NaN außerhalb −500..9000 m) |
| `scripts/test_slope_logic.html` | 7 Tests (Ebenen in x, y, diagonal, fehlende Höhen, Klassengrenzen, Zellgröße, Rand, RGBA, Terrarium-Dekodierung); in `scripts/run_js_tests.py` (`PAGES`) eingetragen |
| `scripts/spike_hangneigung.html` | Messseite 1: Karte mit Neigungsebene (AWS Terrain Tiles, Zoom 9–13), Messung CORS/Zeit je Kachel und Vergleich mit swisstopo bei Zoom 12, 13, 14 an 9 Schweizer Punkten (Treffer „über 30°“ gegen das Pixel der WMTS-Kachel) |
| `scripts/spike_hangneigung_at.html` | Messseite 2: Abrufarten für BEV 5 m (WMS, WCS, GeoTIFF, 16-Bit-PNG), BEV-Laser-COG 1 m (Kopf, Teilabruf, Anteil über 30° bei 1, 5, 13, 26 m), LAEA-Umrechnung EPSG:3035 (gegen EPSG-Rechenbeispiel geprüft: 50°N 5°E → 3962799,45 / 2999718,85) |
| `js/dem_tiff.js`, `js/dem.js`, `js/dem_logic.js` | Bestehender GeoTIFF-Leser (Teilabruf per Range): klassisches TIFF, ein Band, f32/i16/u16, gekachelt oder gestreift, unkomprimiert/Deflate, Predictor 1/2/3. **Kein BigTIFF, kein LZW, keine Übersichtsstufen (nur erstes Verzeichnis)** |
| `js/slope_reference_logic.js` | Rechnung der Prüfung HN-1 (05.12.2026): LZW-Leser für swissALTI3D (`lzwDecode`, `parseSwissAlti`), Umrechnung WGS84 nach LV95 (Näherungsformel), Referenzneigung je Punkt (Horn auf 2 m), Klassen, Kennzahlen (Recall, Präzision, Kappa, Fläche, ±1 Klasse) und Freigabeschwelle |
| `scripts/test_slope_reference_logic.html` | Tests dazu, auch gegen die echte swissALTI3D-Datei; läuft ohne Echtzeit und ohne Netz; in `scripts/run_js_tests.py` (`PAGES`) eingetragen |
| `scripts/spike_hangneigung_ref.html` | Messseite 3 (HN-1): 16 Schweizer Kacheln, 5472 Punkte, Vergleich von `routeSlope` (Terrain Tiles, Copernicus, Fensterbreiten) und der swisstopo-Ebene mit der 2-m-Referenz |
| `js/slope_layer_logic.js` | Layer Hangneigung Schweiz (CT-3a, 05.12.2026): Logik (Fenster 20 m mit 3x3-Stützstellen im Abstand 10 m, Horn, LV95, Klassen wie RI13b, Geltungsbereich, Mindestzoom 15) |
| `js/slope_layer_data.js` | Layer Hangneigung Schweiz: Datenabruf (STAC-Kachelliste je 5-km-Block, 2-m-Kacheln von data.geo.admin.ch, Zwischenspeicher im Arbeitsspeicher) |
| `js/slope_layer.js` | Layer Hangneigung Schweiz: Kartenebene, Hinweise, Registrierung über `js/layers.js` |
| `js/slope_legend.js` | Legende des Layers Hangneigung Schweiz (Klassen, Modellhinweis, Quellenangabe) |
| `scripts/test_slope_layer.html` | 38 Tests zum Layer Hangneigung Schweiz; in `scripts/run_js_tests.py` (`PAGES`) eingetragen |

Seit CT-3a (05.12.2026) ist der Layer 'Hangneigung Schweiz' eingebunden (js/slope_layer_logic.js, js/slope_layer_data.js, js/slope_layer.js, js/slope_legend.js, Registrierung in js/layers.js). Quelle swissALTI3D 2 m, Fenster 20 m (3x3-Stützstellen im Abstand 10 m, Horn, LV95), nur Schweiz, ab Zoomstufe 15; Österreich (BEV 5 m) ist offen.

## 3. Messergebnisse (alle am 03.12.2026, im Browser auf GitHub Pages)

### 3.1 AWS Terrain Tiles (Terrarium-PNG, `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png`)

- CORS: lesbar (Canvas/`createImageBitmap`), keine Probleme.
- Zeit je Kachel: Rechnen 36–156 ms (Horn auf 768×768 Höhen). Holen: 300–400 ms in einem Lauf, 2–15 s in einem späteren (Abendnetz). Je angezeigter Kachel werden bis zu 9 Kacheln benötigt (3×3 wegen der Ränder); Zwischenspeicher hilft.
- Zellgrößen auf 47° Breite: z11 ≈ 52 m, z12 ≈ 26 m, z13 ≈ 13 m, z14 ≈ 6,5 m. Die **Quelldaten sind aber nur etwa 10 m (Österreich/Schweiz) bis 30 m (Copernicus)**, feinere Zoomstufen verteilen dieselben Werte nur auf kleinere Zellen.
- Vergleich mit swisstopo „Hangneigung ab 30°“ (Schweiz, 2-m-Referenz), 9 Punkte, Übereinstimmung je Zoom: **z12 6/9, z13 6/9, z14 6/9**, immer dieselben drei Abweichungen:

| Punkt (lat, lon) | eigene Neigung z12 / z13 / z14 (max 3×3) | swisstopo | Deutung |
|---|---|---|---|
| Matterhorn-Nordseite (45.989, 7.660) | 35,7° / 35,9° / 34,3° | nicht über 30° | Überschätzung, vermutlich Ausschnitt mit kleinräumigem Wechsel oder Punkt zufällig im flacheren Bereich |
| Piz Bernina Flanke (46.382, 9.907) | 26,7° / 23,8° / 23,6° | über 30° | Unterschätzung durch 10–26-m-Glättung gegenüber 2-m-Pixel |
| Engadin „Talboden“ (46.535, 9.965) | 22,3° / 20,1° / 18,4° | über 30° | **Messpunkt liegt vermutlich am Hang (Koordinate falsch)**, nicht dem Modell anzulasten |

Ergänzung 05.12.2026 (HN-1): Die Flächenmessung ersetzt den Punkttest. Ergebnis siehe 3.4.

Stimmig: Eiger-Nordwand (46.578, 8.005; 58–68°, swisstopo steil), Davos, Chur, Gotthard-Passhöhe, Klosters, Samedan (alle flach, alle übereinstimmend).
- Wichtig zur Auswertung: Der Test ist ein **Punkttest gegen ein 2-m-Pixel**. Ein Mittelwert über 10–26 m kann diesen Test nicht bestehen, wo feingliedrig steiles Gelände ist. Die Aussagekraft ist begrenzt; eine belastbare Messung vergleicht **Flächenanteile** (Anteil über 30° in einem Ausschnitt gegen swisstopo) an mehr und besser gewählten Punkten.
- Der Anteil „über 30°“ je Kachel bei z12 und z13 ist **nicht vergleichbar** (die Kacheln decken verschiedene Ausschnitte ab; eine frühere Aussage „zoomabhängig“ war falsch).
- Die swisstopo-Abfrage über „identify“ geht nicht (`No GeoTable was found for ch.swisstopo.hangneigung-ueber_30`). Der Vergleich nutzt das Pixel der WMTS-Kachel `https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.hangneigung-ueber_30/default/current/3857/16/{x}/{y}.png` (Alpha > 0 = Hang über 30°), CORS funktioniert.

### 3.2 BEV Höhenraster 5 m (WMS/WCS) – **liefert keine Höhenwerte**

- Der WMS `https://data.bev.gv.at/geoserver/INSdataEL/wms` (Ebene `EL.GridCoverage_R5`, Web-Mercator möglich) ist per CORS (`Access-Control-Allow-Origin: *`) erreichbar.
- `image/tiff` und `image/geotiff` liefern nur **8-Bit-Bilder** (gestylt, „Opaque Raster“), `image/png; mode=16bit` wird mit Dienstfehler abgelehnt.
- WCS (`/geoserver/INSdataEL/wcs`): 1.0.0 und 2.0.1 liefern Fehlerberichte, die Fähigkeiten listen keine Abdeckungen. Nicht nutzbar.
- Ergebnis: Der Weg „BEV-Dienst liefert fertige Höhenwerte in Web-Mercator“ **entfällt**.

### 3.3 BEV Laser-Geländemodell 1 m (ALS DTM) – Datei erreichbar, aber BigTIFF

- Kachelschema: `https://data.bev.gv.at/download/ALS/DTM/20250915/ALS_DTM_CRS3035RES50000mN<N>E<E>.tif` (EPSG:3035, 50-km-Kacheln, Namen = untere linke Ecke in Metern). Innsbruck: `N2650000E4400000` (existiert).
- Die Datei ist **BigTIFF**; `js/dem_tiff.js` lehnt sie ab. Früher gemessen: CORS und Range funktionieren, ca. 8 GB je Kachel.
- Nicht gemessen (steht aus): Kompression, Kachelgröße, Übersichtsstufen, Fensterabruf, und wie sich der Anteil über 30° bei 1, 5, 13, 26 m ändert (das ist genau der Nutzen feiner Daten).
- Der BEV-WMS für ALS (`EL-ALS-DTM`, `wsa.bev.gv.at`) verlangt eine **Registrierung** und scheidet aus.

### 3.4 Prüfung gegen Referenz (HN-1, 05.12.2026)

Vollständige Zahlen, Methode und Begründung der Schwelle: `docs/ROUTE_INTELLIGENCE_PLAN.md`, Abschnitt RI13, „Prüfung gegen Referenz (HN-1, 05.12.2026)“. Hier die Kurzfassung.

**Messung.** Referenz swissALTI3D 2019 (2 m, Gelände ohne Bewuchs), Horn-Wert des 2-m-Pixels. 16 Schweizer Kacheln zu 1 km², Punkte alle 50 m auf West-Ost-Linien im 50-m-Abstand, zusammen 5472 Punkte (Referenz je Klasse unter 30°, 30° bis 35°, 35° bis 40°, 40° bis 45°, über 45°: 3532, 650, 465, 329, 496). Die Neigung der Varianten kommt aus `routeSlope` (RI13a). Die swisstopo-Ebene „ab 30°“ erreicht gegen dieselbe Referenz Recall 0,895, Präzision 0,829, Kappa 0,788, Fläche 1,08.

**Ergebnis ab 30°** (Treffer gegen die 2-m-Referenz):

| Variante (RI13a) | Recall | Präzision | Kappa | Fläche | höchstens 1 Klasse daneben | Freigabe |
|---|---|---|---|---|---|---|
| AWS Terrain Tiles Zoom 12, Fenster 60 m (Standard) | 0,520 | 0,820 | 0,498 | 0,63 | 0,579 | nein |
| Copernicus GLO-30, Fenster 60 m (Standard) | 0,646 | 0,845 | 0,614 | 0,76 | 0,681 | nein |
| Terrain Tiles Zoom 12, Fenster 30 m | 0,528 | 0,815 | 0,502 | 0,65 | 0,581 | nein |
| Terrain Tiles Zoom 13, Fenster 26 m | 0,527 | 0,816 | 0,502 | 0,65 | 0,582 | nein |
| Terrain Tiles Zoom 14, Fenster 13 m | 0,526 | 0,813 | 0,499 | 0,65 | 0,579 | nein |
| swissALTI3D, Fenster 60 m | 0,689 | 0,884 | 0,673 | 0,78 | 0,743 | nein |
| swissALTI3D, Fenster 20 m | 0,836 | 0,903 | 0,800 | 0,93 | 0,889 | ja |
| swissALTI3D, Fenster 8 m | 0,921 | 0,943 | 0,895 | 0,98 | 0,980 | ja |

**Befunde.**
1. RI13a unterschätzt steile Hänge systematisch, umso stärker, je steiler sie sind: 30° bis 35° im Mittel 3 bis 5° zu niedrig, über 45° 13 bis 18° zu niedrig. Unter 30° ist der Fehler null. Überschätzung ist selten (nur Lauterbrunnen); der gefährliche Fehler ist „zu flach gezeigt“.
2. Schwerste Kacheln, Anteil ab 30° mit Terrain Tiles gegen Referenz: Emmental 0,006 gegen 0,368, Davos 0,076 gegen 0,313, Verbier 0,085 gegen 0,287, Arosa 0,023 gegen 0,175, Klosters 0,000 gegen 0,079.
3. Terrain Tiles bringen bei Zoom 13 und 14 keine Verbesserung gegenüber Zoom 12 (Recall 0,526 bis 0,528): Die wirksame Auflösung ist etwa 30 m oder gröber. Die Quelle ist die Grenze, nicht die Fenstergröße.
4. Der Fenstereffekt allein (60 m auf 2-m-Daten) kostet Recall (0,689) und Fläche (0,78). Ein 20-m-Fenster auf 2-m-Daten besteht, ein 8-m-Fenster erreicht Kappa 0,895.
5. Copernicus ist besser als Terrain Tiles, bleibt aber unter der Schwelle.

**Freigabeschwelle** (ab 30°, mindestens 16 Kacheln und 5000 Punkte, gleiches Verfahren): Recall mindestens 0,70, Präzision mindestens 0,70, Kappa mindestens 0,60, Flächenverhältnis 0,80 bis 1,25, mindestens 85 % der Referenzpunkte ab 30° höchstens eine Klasse daneben. Fehlt eine Bedingung, ist der Layer nicht freigegeben. Die Werte wurden vor der Messung festgelegt.

**Folge.** Terrain Tiles und Copernicus bestehen nicht; CT-3a ist blockiert, bis eine Höhenquelle die Schwelle besteht (Schweiz: swissALTI3D; Österreich: BEV 5 m, ungemessen).

### 3.5 Messung CT-3a (05.12.2026)

Der Layer wurde bei Zoom 15 mit der swisstopo-Ebene 'Hangneigung ab 30°' (WMTS) bildpunktweise verglichen (Kacheln des Layers gegen WMTS-Kacheln).

| Ausschnitt | Kacheln | Recall | Präzision | Anteil ab 30° (Layer gegen swisstopo) |
|---|---|---|---|---|
| Davos (46,80 N, 9,83 O) | 28 | 0,958 | 0,909 | 0,334 gegen 0,317 |
| Grindelwald/Eiger (46,58 N, 8,00 O) | 18 | 0,974 | 0,956 | 0,596 gegen 0,585 |

Das bestätigt Koordinaten und Ausrichtung.

**Ladeaufwand.** Zoom 14 am Desktop etwa 100 Kacheln und 24 s, Zoom 15 etwa 30 Kacheln und 9 bis 10 s, mobil Zoom 15 etwa 12 Kacheln und 6 s; deshalb gilt Mindestzoom 15.

**Grenzen.** Gelände ohne Bewuchs; Rinnen unter etwa 20 m Breite können fehlen; steile Hänge eher zu flach (HN-1: Recall 0,84); Abfragen außerhalb des Sichtbereichs werden nicht abgebrochen; Klassen wie in RI13b nach auf ganze Grad gerundetem Wert (HN-1 maß ohne Rundung).

## 4. Quellen und Lizenzen (Recherche 03.12.2026)

| Quelle | Auflösung, Zugang | Lizenz / Pflicht | Bemerkung |
|---|---|---|---|
| AWS Terrain Tiles (Terrarium) | gemischt, bis ca. 10 m; global; Zoom bis 15 | mehrere Namensnennungen, u. a. DGM Österreich CC BY 3.0 AT, Copernicus; Hinweis „für EC2 gedacht“ | Im Einsatz für Höhen (`js/dem.js`); eine daraus berechnete Ebene ist eine abgeleitete Darstellung und trägt diese Namensnennungen |
| Copernicus GLO-30 (OpenTopography-Kopie, `js/dem.js`) | 30 m, Oberflächenmodell | Copernicus-Lizenz mit Haftungshinweis; Zitierhinweis DOI 10.5069/G9028PQB | Rückfall alpenweit |
| BEV Höhenraster 5 m (`DGM_R5.tif`, `https://data.bev.gv.at/download/DGM/Hoehenraster/DGM_R5.tif`, COG, 20 GB, EPSG:31287 MGI Lambert) | 5 m, ganz Österreich, photogrammetrisch, Stand 2020, nicht mehr aktualisiert | CC BY 4.0 laut Metadatensatz (data.bev.gv.at, DOI 10.48677/2f9fe78a-eefb-43c2-8688-b5acfa0d132f); das Produktblatt nennt keine Lizenz und verweist auf UrhG und BEV-Bedingungen; Namensnennungstext nicht angegeben | Direktes COG-Lesen im Browser (Teilabruf) denkbar; MGI→WGS84 braucht Datumsverschiebung |
| BEV ALS DTM 1 m | s. 3.3 | CC BY 4.0 (Standardlizenz laut Metadaten), Namensnennung BEV | Feinste Daten für ganz Österreich; BigTIFF, 8 GB je Kachel |
| Land Tirol Laserscan (Gelände- und Oberflächenmodell bis 50 cm) | Download je Blatt (1:2000, GeoTIFF/XYZ/DXF), landesweit GeoTIFF, WCS ohne Kachelraster | „frei und kostenlos“; Open-Data-Bedingungen Tirol: CC BY 4.0, Namensnennung „Datenquelle: Land Tirol - data.tirol.gv.at“, Hinweis an opendata@tirol.gv.at, wo Anwendungen mit den Daten zu finden sind; **ob die Laserscandaten darunter fallen, ist nicht belegt** | nur Tirol; Dienstadresse nicht ermittelt |
| geoland DGM 10 m (alt) | 10 m | CC BY 3.0 AT | durch BEV-Raster ersetzt |
| swisstopo swissALTI3D | 0,5 m / 2 m, Schweiz, COG | Open Government Data, Quellenangabe Pflicht | Regionsquelle Schweiz (E7), Kachelabruf per Range gemessen |
| swisstopo „Hangneigung ab 30°“ | WMTS, Schweiz | OGD | Referenz zur Prüfung, nicht Datenquelle für Österreich |
| Südtirol, Bayern, Italien (Dolomiten) | nicht recherchiert | – | für Alpenweite Abdeckung zu prüfen |

**Offene Lizenzfrage:** Ob eine aus diesen Daten berechnete und angezeigte Neigungsebene die jeweiligen Quellenangaben tragen muss (ja, mindestens Namensnennung) und ob zusätzliche Bedingungen gelten, ist nicht rechtlich geprüft. Die Anwendung wird laut Betreiber nicht veröffentlicht; vor einer Veröffentlichung ist die Prüfung nachzuholen (BEV: kundenservice@bev.gv.at).

## 5. Fachliche Grenzen (müssen in der Oberfläche stehen)

- Rasterzellen von 10–26 m glätten Rinnen und Kanten; feingliedrig steile Hänge werden **unterschätzt**, gelegentlich werden Flächen auch überschätzt. Als Lawinenhinweis zu grob.
- Oberflächenmodelle (Copernicus) zeigen Wald und Gebäude steiler als das Gelände.
- Die Ebene ist keine Lawinengefahrenstufe und kein Geländeklassifikationssystem (kein ATES, kein Lawinengelände nach Munter/Graham).
- Ränder: Randzellen einer Kachel brauchen Nachbarkacheln (3×3 Abrufe), sonst sichtbare Nähte.

## 6. Optionen mit Aufwand (Entscheidung steht aus)

**Option A: UX7e mit AWS Terrain Tiles, Zoom 12–13.** Neigungsebene als Übersicht mit Hinweistext und Quellenangaben. Aufwand: klein bis mittel (Ebene in `js/map.js` und `js/layers.js`, Legende, Hinweis, Quellenzeile, Tests, Doku). Risiko: Holzeit (3×3 Kacheln, AWS schwankt zwischen 0,3 und 15 s), Genauigkeit begrenzt. Der Rechenkern ist fertig und getestet.

**Option B: BEV-COG direkt im Browser lesen (5 m oder 1 m).** Nötig: (1) `js/dem_tiff.js` um BigTIFF und LZW (falls nötig), Übersichtsstufen (weitere Verzeichnisse) erweitern; (2) Koordinatenumrechnung WGS84/Web-Mercator ↔ EPSG:3035 (LAEA, Formeln in `scripts/spike_hangneigung_at.html`, geprüft) bzw. EPSG:31287 (Lambert mit Bessel-Ellipsoid und MGI-Datumsverschiebung, noch nicht gebaut); (3) Neuabtastung auf Kartenkacheln; (4) Teilabrufe mit Zwischenspeicher. Aufwand: groß (mehrere Arbeitspakete). Nutzen: deutlich bessere Neigung in Österreich (1 m Laser). Ungeklärt: Übersichtsstufen und Kompression der Dateien, Zugriffszeiten.

**Option C: Vor Option B messen.** Zuerst nur BigTIFF im Leser unterstützen und mit `scripts/spike_hangneigung_at.html` den Anteil über 30° bei 1, 5, 13, 26 m an einem Fenster messen (zeigt den Gewinn feiner Daten, bevor Option B gebaut wird). Dazu: bessere Validierung gegen swisstopo mit Flächenanteilen (siehe 3.1).

**Stand 05.12.2026:** Option C ist für die Schweiz geschehen (HN-1, siehe 3.4; Referenz swissALTI3D, 5472 Punkte). Das Ergebnis aus 3.4 zeigt, dass Option A (UX7e mit Terrain Tiles) die Freigabeschwelle nicht besteht. Option B (feine Quelle) ist der Weg: in der Schweiz mit swissALTI3D (nur LZW-Leser und LV95 nötig, beides bereits in `js/slope_reference_logic.js`), in Österreich mit BEV 5 m (Messung offen). Für die Schweiz ist Option B mit CT-3a erledigt (Layer 'Hangneigung Schweiz', siehe 3.5); Österreich bleibt offen.

**Option D: Vorberechnete Kacheln.** Neigung einmal offline rechnen, als Kacheln (z. B. PMTiles) ablegen. Löst Laufzeit und Ladezeit, braucht aber Hosting; GitHub Pages ist für ganz Österreich zu klein, für einen Ausschnitt (z. B. Nordtirol) denkbar. Nicht untersucht.

**Empfohlene Reihenfolge:** C (BigTIFF + Flächenvergleich) → Entscheidung A oder B → Lizenzprüfung → Umsetzung → Tests und Doku nach `docs/WORKFLOW.md`.

## 7. Technische Hinweise für den Neustart

- Alle Messseiten laufen **nur auf GitHub Pages im Browser** (die Entwicklungsumgebung ohne Internet kann Kachelserver, BEV, swisstopo, Open-Meteo, GeoSphere nicht erreichen). Ablauf: PR mergen → ein bis zwei Minuten warten → Seite mit Strg+F5 laden → „Messung starten“ → JSON in den Chat. **Nie auf einen Branch pushen, dessen PR schon gemergt ist** (der Fix kam sonst nicht auf `main`; dieser Fehler ist am 03.12. passiert). Je Änderung neuer Branch von `main`.
- Die Messseite `scripts/spike_hangneigung_ref.html` (HN-1) braucht keine Anmeldung und läuft lokal mit `?auto=1`.
- Tests: `python3 scripts/run_js_tests.py` (alle Seiten, ca. 3 Minuten, im Hintergrund starten und abfragen). Bekannte, schon vorher bestehende Fehler: Bottom-Sheet-Tests in `test_layout.html` bei 390 und 320 px. `test_scale.html` war einmal unter Last rot (Zoomanimation), danach grün.
- LAEA (EPSG:3035): Parameter lat0 52°, lon0 10°, FE 4321000, FN 3210000, GRS80 (a = 6378137, e² = 0,00669438002290); Formeln Snyder, ellipsoidisch. Kacheln der BEV: Dateiname-Koordinate = untere linke Ecke, 50 km.
- MGI Lambert (EPSG:31287): Bessel 1841, Datum MGI; Umrechnung nach WGS84 braucht Datumsverschiebung (Helmert-Parameter), sonst Versatz von ca. 100 m gegenüber OSM. Noch nicht implementiert.
- `js/dem_tiff.js`: Rückgabe von `openTiff(readRange)` ist ein Info-Objekt mit `width`, `height`, `bits`, `compression`, `kind` (`f32`/`i16`/`u16`), `blockW`, `blockH`, `across`, `down`, `tiled`, `nodata`, `geo` (Ursprung, Pixelgröße) und `readBlocks(indices)`; Fehler als `DemError` (Code `unsupported` mit Detail).
- Die Neigung wird in der Anwendung als Raster-Canvas-Ebene (`L.GridLayer`) gezeichnet (Muster in `scripts/spike_hangneigung.html`). Legende und Ebenenwahl: `addOverlay` in `js/layer_panel.js`, Registrierung in `js/layers.js`. Texte in Deutsch, Quellen im Quellenhinweis der Karte.
- Rechenzeit zwischen 36 und 156 ms je 768×768-Fenster; bei Bedarf in einem Web Worker oder mit Zwischenspeicher je Kachel.

## 8. Arbeitsregeln (Kurzfassung aus `docs/WORKFLOW.md` und Betreiberangaben)

- Dokumentation ist Quelle der Wahrheit; nach jedem Arbeitspaket ROADMAP, Doku, Tests prüfen.
- PRs gehen gegen `main`; der Betreiber merged selbst; keine gestapelten PRs.
- Oberfläche auf Deutsch; Leaflet + OSM; Layout-Modi: schwebende Karten ab 1200 px, klassisch 820–1199 px, mobil bis 820 px (Bottom Sheet).
- Neue Datenquelle → `docs/DATENQUELLEN.md` (Lizenz, Pflichten, Grenzen) und Namensnennung in der Anwendung.
- Commit-Nachrichten mit den vorgesehenen Zeilen für Mitwirkende und Sitzung (siehe Betreiberanweisung).

## 9. Startvorlage für eine neue Sitzung (Copilot oder Claude)

> Lies `docs/HANGNEIGUNG_UEBERGABE.md`, `docs/WORKFLOW.md`, den Absatz „Stand UX7d“ in `docs/BEDIENUNG_PLAN.md` und den Abschnitt „Hangneigung selbst berechnen“ in `docs/DATENQUELLEN.md`. Ziel: eine Hangneigungsebene mit offenen Daten für meine persönliche Anwendung, so genau wie möglich. Beginne mit Option C: (1) BigTIFF in `js/dem_tiff.js` unterstützen (mit Tests, Fixtures wie in `scripts/make_dem_fixtures.py`), (2) `scripts/spike_hangneigung_at.html` um die Flächenmessung erweitern, (3) Validierung gegen swisstopo über Flächenanteile an mehr, besser gewählten Punkten. Danach entscheiden wir zwischen A und B. Arbeite nach `docs/WORKFLOW.md`, ein Branch je Paket, PR gegen `main`, kein Push auf bereits gemergte Branches.

## 10. Offene Fragen an den Betreiber

1. Soll die Anwendung später veröffentlicht werden? (Bestimmt, wie streng die Lizenzprüfung sein muss.)
2. Wie wichtig sind Schweiz, Südtirol und Bayern gegenüber Österreich (Tirol)?
3. Reicht eine grobe Übersicht (Option A), oder ist feine Auflösung für Österreich das Ziel (Option B)?
4. Ist ein Hosting für vorberechnete Kacheln akzeptabel (Option D)?
