# Lawinenlage (Euregio, Schweiz, Österreich): Analyse, Entscheidungen und gemeinsames Datenmodell

> Stand: 06.12.2026
>
> Dieses Dokument hält fest, was die Datenquellen tatsächlich liefern, welche Entscheidungen daraus folgen und wie die Daten im Projekt fließen. Aussagen sind als **verifiziert** (an echten Daten geprüft), **abgeleitet** (aus dem Quelltext oder der Dokumentation der Anbieter), **Annahme** oder **nicht geprüft** gekennzeichnet.
>
> Zugehörige Dokumente: [AVALANCHE_ARCHITECTURE.md](AVALANCHE_ARCHITECTURE.md) (Framework: Provider, Datenmodell, GeoJSON-Schema, Erweiterung), [DATENQUELLEN.md](DATENQUELLEN.md) (Quellen, Lizenzen), [ROADMAP.md](ROADMAP.md) (Status und Aufgaben).
>
> **Hinweis:** Die technische Beschreibung des Datenmodells und der Pipeline steht in [AVALANCHE_ARCHITECTURE.md](AVALANCHE_ARCHITECTURE.md) und ist dort maßgeblich. Die Abschnitte 6, 7 und 9.3 dieses Dokuments fassen sie zusammen. Dieses Dokument bleibt die Quelle für Befunde an den Daten und Entscheidungen zur Darstellung.

---

# Ergebnis in Kürze

- Quellen im Betrieb (`scripts/avalanche_sources.py`, Daten in `data/avalanche/`): **Euregio** (`euregio`: Tirol, Südtirol, Trentino, 90 Regionen), **Schweiz** (`slf`: 149 Warnregionen, davon je nach Tag 119 bis 135 mit Bericht, am 06.12.2026 133) und **Kärnten** (`kaernten`: 28 Regionen). Registriert ist zusätzlich **Österreich** (`oesterreich`: Sammeldatei für Salzburg, Steiermark, Oberösterreich und Vorarlberg); diese Quelle liefert derzeit keine Daten (keine Dateien in `data/avalanche/`, fehlt in `index.json`), ihre Lizenz ist in Klärung.
- Alle Dienste liefern CAAML v6 nach dem EAWS-Schema. Alle Quellen werden auf **ein gemeinsames Datenmodell** abgebildet, Frontend und Pipeline kennen nur dieses Modell. Ein neues Land ist eine Provider-Klasse in `scripts/avalanche_providers.py` und eine Zeile in `scripts/avalanche_sources.py`.
- Die Geometrie kommt für alle Länder aus [eaws-regions](https://gitlab.com/eaws/eaws-regions). Die Polygone der Schweiz dort sind **identisch** mit der Warnregion-API des SLF (149 von 149 Polygonen, gleiche Kennungen `CH-<sector_id>`).
- **Höhe:** Euregio und Kärnten nennen Höhengrenzen bei den Gefahrenstufen, **SLF nicht** (in 71 von 71 Stufen der Stichprobe keine Höhe). Beim SLF steht die Höhe nur bei den Lawinenproblemen, jedes Problem hat dort eine eigene Gefahrenstufe. Eine echte Teilung der Polygone ist bei keiner Quelle möglich. Die Karte färbt nach der **höchsten Stufe**, das Popup zeigt die höhenabhängigen Stufen (Euregio und Kärnten: aus den Gefahrenstufen, Schweiz: aus den Lawinenproblemen, jeweils mit Herkunftshinweis).
- Abgelaufene Berichte werden nicht als Gefahrenstufe dargestellt. Am 06.12.2026 liegen für Euregio, Schweiz und Kärnten gültige Berichte vor (Gültigkeit 05.12.2026 17 Uhr bis 06.12.2026 17 Uhr Ortszeit). Der Test mit aktuellen Berichten im Browser ist am 04.12.2026 bestanden (Abschnitt 11).

---

# 1. Quellen und API-Endpunkte

## 1.1 Euregio (ALBINA)

| Zweck | URL | Lizenz |
|---|---|---|
| aktuelles Bulletin, CAAML v6, deutsch | `https://static.avalanche.report/bulletins/latest/EUREGIO_de_CAAMLv6.json` | CC BY 4.0 |
| Archiv | `https://static.avalanche.report/bulletins/{Datum}/{Datum}_EUREGIO_de_CAAMLv6.json` | CC BY 4.0 |
| Open-Data-Übersicht | https://lawinen.report/more/open-data | |
| Symbole, Bezeichnungen, Farben | https://gitlab.com/albina-euregio/albina-website (`public/images/pro/`, `app/i18n/caaml/de.json`, `app/css/scss/abstracts/_variables.scss`) | AGPL-3.0, eigene Grafiklizenz nicht genannt (Abschnitt 10) |

Ansprechpartner laut ALBINA-README: lawine@tirol.gv.at.

## 1.2 Schweiz (SLF)

| Zweck | URL | Status |
|---|---|---|
| Bulletin, CAAML v6, **V4** (verwendet) | `https://aws.slf.ch/api/bulletin/caaml/v4/{lang}/json` | verifiziert |
| Bulletin V3 (Standardversion) | `https://aws.slf.ch/api/bulletin/caaml/{lang}/json` | verifiziert |
| Bulletin als GeoJSON (Polygone mit Bulletin je Feature) | `.../caaml/{lang}/geojson`, `.../caaml/v4/{lang}/geojson` | abgeleitet (OpenAPI) |
| frühere Bulletins | Parameter `?activeAt=<ISO-Zeitpunkt>` an den Bulletin-Endpunkten | verifiziert (Daten ab März 2025 abgerufen) |
| Liste veröffentlichter Bulletins | `/api/bulletin-list/caaml/{lang}/json` | abgeleitet |
| Vorschau unveröffentlichter Bulletins | `/api/bulletin-preview/...` | nicht verwendet |
| API-Dokumentation (OpenAPI 4.0, in der Seite eingebettet) | https://aws.slf.ch/api/bulletin/caaml | verifiziert |
| Warnregionen (verwendet für Namen) | `https://aws.slf.ch/api/warningregion/warnregionDefinition/current` | verifiziert |
| Warnregionen als GeoJSON / KML | `.../warnregionDefinition/current/geojson`, `.../current/kml`, `.../findByDate/geojson`, `.../{id}/geojson` | verifiziert (`current/geojson`), übrige abgeleitet |
| Warnregion-API-Dokumentation | https://aws.slf.ch/api/warningregion/ (Swagger UI) | verifiziert |
| Bedingungen / Datenservice | https://www.slf.ch/en/services-and-products/slf-data-service/ | verifiziert |
| Veröffentlichungszeiten | https://www.slf.ch/en/avalanche-bulletin-and-snow-situation/about-the-avalanche-bulletin/publication-times-and-validity/ | verifiziert |

Sprachen: `de`, `fr`, `it`, `en` (existiert eine Sprache nicht, liefert der Dienst deutsch). Ohne Anmeldung nutzbar. Kontakt: data@slf.ch.

**V3 gegen V4** (laut OpenAPI-Beschreibung): In V4 sind Höhengrenzen Texte statt Zahlen (wie im CAAML-Standard und bei ALBINA), der ganze Berg ist ein leeres Objekt `"elevation": {}`, und alle leeren Werte (`null`, `""`, `{}`) sind entfernt. Verwendet wird V4.

## 1.3 Österreich (ohne Tirol)

Beide Quellen nutzen `FallbackCaamlV6Provider`: Er probiert die Adressen der Reihe nach (`latest`, dann der Datumsordner von heute und gestern, jeweils erst `de`, dann `en`); die erste Adresse mit Bulletin gilt, das Protokoll nennt sie („Adresse: …“).

| Quelle | Adressen | Regionen | Lizenz | Status |
|---|---|---|---|---|
| Kärnten (`kaernten`, `KaerntenProvider`) | `https://static.avalanche.report/bulletins/latest/AT-02_{de\|en}_CAAMLv6.json`, `.../bulletins/{Datum}/{Datum}_AT-02_{de\|en}_CAAMLv6.json` | `AT-02-...` (28); die Datei nennt auch Nachbarregionen (Osttirol, Südtirol), der Provider filtert sie heraus | CC BY 4.0 (wie die übrigen Daten von avalanche.report) | verifiziert (im Betrieb, 28 Regionen mit Bericht am 06.12.2026) |
| Salzburg, Steiermark, Oberösterreich, Vorarlberg (`oesterreich`, `AustriaProvider`) | EAWS-Sammeldatei „GEOSPHERE“: `https://static.lawinen-warnung.eu/bulletins/latest/GEOSPHERE_{de\|en}_CAAMLv6.json`, `.../bulletins/{Datum}/{Datum}_GEOSPHERE_{de\|en}_CAAMLv6.json` | `AT-04`, `AT-05`, `AT-06`, `AT-08`; `AT-03` (Niederösterreich) optional, bisher in der Sammeldatei nicht gesehen; Bayern (`DE-BY`) und Slowenien (`SI`) aus derselben Datei werden nicht übernommen | nicht bestätigt (Annahme CC BY 4.0, in Klärung) | registriert, liefert derzeit keine Daten (fehlt in `data/avalanche/index.json`); die JSON-Adressen und `latest/` sind Annahmen nach dem Muster von avalanche.report ([DATENQUELLEN.md](DATENQUELLEN.md)) |

Kärnten erscheint teils auch in der EUREGIO-Datei (`AT-02-...`); der `AlbinaProvider` übernimmt diese Regionen nicht, Kärnten kommt nur aus der eigenen Quelle.

## 1.4 Geometrie

| Quelle | Inhalt | Lizenz |
|---|---|---|
| `https://gitlab.com/eaws/eaws-regions/-/raw/master/public/micro-regions/{Code}_micro-regions.geojson.json` mit `{Code}` = `AT-07`, `IT-32-BZ`, `IT-32-TN` (Euregio), `CH` (Schweiz), `AT-02` (Kärnten), `AT-03`, `AT-04`, `AT-05`, `AT-06`, `AT-08` (Österreich) | Polygone mit `id` und optional `start_date` / `end_date` | CC0 1.0 |
| SLF-Warnregion-API (s. o.) | dieselben Schweizer Polygone, dazu Namen in 4 Sprachen | CC BY 4.0 |

---

# 2. Befunde zu den Daten

## 2.1 Euregio

Stichprobe: das `latest`-Bulletin und archivierte Bulletins von 2025-03-10, 2025-12-20, 2026-01-15, 2026-02-10, 2026-03-05, 2026-03-25, 2026-04-15 und 2026-05-02 (53 Bulletins); dazu der Datenstand vom 06.12.2026 (11 Bulletins, 90 Regionen).

| Befund | Status |
|---|---|
| Außerhalb der Saison bleibt `latest` auf dem letzten Bulletin des Winters stehen (beobachtet im Oktober 2026: Text „Dies ist die letzte Gefahrenkarte des Winters 2025/26“, `Last-Modified` 02.05.2026) | verifiziert |
| Die EUREGIO-Datei enthält teils auch Kärnten (`AT-02-...`), diese Regionen werden nicht übernommen (Kärnten kommt aus der eigenen Quelle `kaernten`) | verifiziert |
| Alle Regionen im Bulletin haben genau ein gültiges Polygon und umgekehrt (86 bis 90 Regionen an 8 Stichtagen, 90 am 06.12.2026) | verifiziert |
| Polygon-Gültigkeit steht in `start_date` / `end_date` (das README von eaws-regions nennt `valid_from` / `valid_until`). Auswahl wie in der ALBINA-Website: `start_date <= Datum < end_date` | verifiziert |
| Regionsnamen stehen nur im Bulletin (`regions[].name`) | verifiziert |
| Regelbericht um 17:00 Ortszeit des Vortags, gültig 24 Stunden. Außerplanmäßige Berichte kommen vor (`unscheduled: true`, 15.04.2026, 06:00Z) | verifiziert |
| Gefahrenstufen tragen Höhengrenzen (`lowerBound` / `upperBound`, Meter oder `treeline`) und Tageszeit (`all_day`, `earlier`, `later`). 70 von 98 Stufen haben eine Höhengrenze, 14 davon `treeline` | verifiziert |
| Beobachtet: `low`, `moderate`, `considerable`; Stufen 4 und 5 in keiner Stichprobe (Darstellung folgt der Skala) | verifiziert / nicht beobachtet |
| Texte enthalten als HTML nur `<br/>`; `weatherForecast` / `travelAdvisory` waren immer leer; Kernaussage `highlights` und Gefahrenmuster (`customData.LWD_Tyrol.dangerPatterns`) kommen vor | verifiziert |

## 2.2 Schweiz (SLF)

Stichprobe: V4-Bulletins zu 7 Zeitpunkten (15.03.2025, 20.12.2025, 15.01., 10.02., 15.03., 20.04. und 10.05.2026), zusammen 62 Bulletins. Am 29.10.2026 war das Bulletin leer (Saisonpause); am 06.12.2026 liefert der Dienst Berichte für 133 von 149 Regionen.

| Befund | Status |
|---|---|
| Ohne aktives Bulletin liefert der Dienst `{"bulletins":[]}` (Saisonpause, beobachtet am 29.10.2026) | verifiziert |
| Regel-Ausgabe täglich 17 Uhr, gültig bis 17 Uhr des Folgetags; Update um 8 Uhr vor allem im Winter (bei Stufe 3 oder höher irgendwo in der Schweiz, sonst nach Lage); im Sommer und Herbst nur bei starkem Schneefall (Angabe des SLF). Beobachtet: Veröffentlichung 07:00Z (Morgen-Update, Winter), 16:00Z (Winter) bzw. 15:00Z (Sommerzeit, Abendausgabe); `nextUpdate` entspricht dem Ende der Gültigkeit | verifiziert |
| `regionID` ist `CH-<sector_id>` (z. B. `CH-1111`). Alle Regionen aller 7 Stichtage haben ein Polygon (149 Sektoren). 119 bis 135 Regionen haben je Tag einen Bericht (06.12.2026: 133), 13 Sektoren hatten in der Stichprobe nie einen (Jura, Mittelland) | verifiziert |
| Eine Gefahrenstufe je Region und Tageszeit (`all_day`, teils zusätzlich `later`), **in keiner der 71 Stufen eine Höhengrenze** | verifiziert |
| Teilstufen in `customData.CH.subdivision`: `minus`, `neutral`, `plus` (Schreibweise 3-, 3=, 3+). Bei 51 von 71 Stufen vorhanden, nicht bei Nassschnee. Bedeutung laut SLF: unteres Ende, Mitte, oberes Ende der Stufe, bei Trockenschneelawinen ab Stufe 2 | verifiziert |
| Lawinenprobleme tragen Höhe (`lowerBound` / `upperBound`), Expositionen, eigene Gefahrenstufe (`dangerRatingValue`, mit Teilstufe), `comment` (Beschreibung) und `customData.CH.coreZoneText` (z. B. „Gefahrenstufe „erheblich“ (3+) an West- über Nordost- bis Südosthängen über 2000m.“). 93 von 109 Problemen haben Höhe und Expositionen | verifiziert |
| Keine Lawinengröße, Stabilität oder Häufigkeit bei den Problemen | verifiziert |
| Beobachtete Problemtypen: `new_snow`, `persistent_weak_layers`, `wet_snow`, `wind_slab`, `no_distinct_avalanche_problem`, `gliding_snow` | verifiziert |
| `customData.CH.aggregation` fasst Probleme mit gleichem Inhalt zusammen (z. B. „Trockene Lawinen“: Neuschnee, Altschnee) | verifiziert |
| Texte nur als `comment` in `weatherForecast`, `weatherReview`, `snowpackStructure`, `tendency`, als **HTML** (`h1`, `h2`, `p`, `ul`, `li`, `span`, `br`). Keine Felder `avalancheActivity`, `highlights`, `travelAdvisory`, keine Zusammenfassung | verifiziert |
| `unscheduled` war in allen 62 Bulletins `false` | verifiziert |
| Das Schema nennt für das GeoJSON-Produkt ein Feld `fill` mit den Farben `#CCFF66`, `#FFFF00`, `#FF9900`, `#FF0000` und `#800000` (Stufe 5) | abgeleitet (OpenAPI) |

## 2.3 Geometrie der Schweiz

eaws-regions `CH_micro-regions` und die SLF-Warnregion-API (`current/geojson`) enthalten dieselben 149 Polygone mit denselben Kennungen (`CH-1111`, ...). Die Punktmengen sind bei 4 Nachkommastellen für alle 149 Regionen gleich (verifiziert). Die SLF-Definition ist `id` 21, gültig 01.10.2019 bis 01.10.2071. Weil dadurch alle Länder dieselbe Geometrie-Pipeline nutzen können, kommt die Geometrie aus eaws-regions, die SLF-API liefert nur die **Namen** (`sector_names.de`) für Regionen ohne Bericht.

---

# 3. Unterschiede SLF und Euregio

| Thema | Euregio (ALBINA) | Schweiz (SLF) |
|---|---|---|
| Format | CAAML v6 JSON, eine Datei mit allen Bulletins | CAAML v6 JSON (V4), aktives Bulletin zum Abrufzeitpunkt |
| Regionskennung | `AT-07-14-01`, `IT-32-BZ-08-03`, ... | `CH-1111` |
| Höhe bei den Gefahrenstufen | ja (Meter oder Waldgrenze) | **nein** |
| Höhe bei den Lawinenproblemen | ja | ja, mit eigener Gefahrenstufe je Problem |
| Teilstufen | nein | ja (`-`, `=`, `+`) |
| Lawinengröße, Stabilität, Häufigkeit | ja | nein |
| Zusammenfassung / Kernaussage | ja (`highlights`, `avalancheActivity.highlights`) | nein |
| Beschreibung der Gefahr | `avalancheActivity.comment` | Kommentar je Lawinenproblem, dazu Kernzonen-Text |
| Texte | Absätze mit `<br/>` | HTML mit Überschriften, Absätzen und Listen |
| Wetter | Vorhersage (meist leer) | Prognose und Rückblick (lang, mit Zwischenüberschriften) |
| Tendenz | Typ, Zeitraum, Text | Text |
| Hauptdatum für Verlinkung | `customData.ALBINA.mainDate` | keines |
| Außerplanmäßige Berichte | `unscheduled` kommt vor | in der Stichprobe nie |
| Saison | `latest` bleibt auf dem letzten Winterbericht stehen | leeres Bulletin ohne aktiven Bericht |
| Regionsnamen | im Bulletin | im Bulletin, für alle 149 Regionen in der Warnregion-API |
| Lizenz / Namensnennung | CC BY 4.0, Nennung der Warndienste | CC BY 4.0, deutlich sichtbarer Verweis auf das SLF mit Link auf www.slf.ch |
| Nutzungsbedingungen | Open Data | Schnittstelle nicht für direkte Abfragen aus Kundensystemen gedacht |

**Kärnten** kommt ebenfalls von avalanche.report und hat im Datenstand vom 06.12.2026 dieselben Merkmale wie Euregio: Höhengrenzen bei den Gefahrenstufen, Hauptdatum (`main_date`), Zusammenfassung, Gefahrenmuster und Lawinengröße; keine Teilstufen und keine Problemgruppen (verifiziert). Anders als bei Euregio ist ein leeres Bulletin bei Kärnten die Saisonpause (`empty_ok`).

---
# 4. Höhenabhängige Gefahrenstufen

## 4.1 Was die Quellen liefern

**Euregio:** Je Gefahrenstufe **eine** Höhengrenze (`upperBound` = unter, `lowerBound` = über), Meter oder `treeline`, die Schwelle wechselt von Bericht zu Bericht (beobachtet 2000, 2600, 2800 m und `treeline`), zusätzlich die Tageszeit.

**SLF:** Eine Stufe je Region (und Tageszeit) ohne Höhe. Die Höhe steht bei den Lawinenproblemen, die jeweils eine eigene Stufe tragen. Typisches Beispiel aus den Daten vom 15.03.2025: Region mit Stufe 3+, Neuschnee und Altschnee „über 2200 m: Stufe 3+“, Nassschnee „unter 1800 m: Stufe 2“. Das entspricht dem Beispiel „unter 2200 m Stufe 2, darüber Stufe 3“, ist aber aus den Lawinenproblemen abgeleitet, nicht aus einer Höhenaufteilung der Region.

In beiden Fällen sind die Polygone rein zweidimensional.

## 4.2 Optionen

| Option | Bewertung |
|---|---|
| A. Vorberechnete Höhen-Polygone von ALBINA (`eaws-regions/public/micro-regions_elevation`) | nicht verwendbar: je Region ein festes Paar `low`/`high` mit **einer** Schwelle unklarer Bedeutung, von ALBINA als obsolet geführt, passt nicht zur täglich wechselnden Grenze. Für die Schweiz gibt es nichts Vergleichbares |
| B. Polygone selbst per Geländemodell an der Tagesgrenze teilen | technisch möglich (EU-DEM, CC BY 4.0), aber aufwendig; `treeline` hat keinen Wert; weder ALBINA noch SLF stellen die Stufe so dar. Als Idee in [IDEENSAMMLUNG.md](IDEENSAMMLUNG.md) |
| C. Färbung nach höchster Stufe, Aufteilung im Popup | **umgesetzt**, entspricht der offiziellen ALBINA-Karte (`micro_regions_a`, `maxDangerRatings`) und der SLF-Icon-Karte („pro Region die höchste Stufe“, Angabe auf der SLF-Produktseite) |
| D. Höhenwahl in der Legende | **umgesetzt** für Quellen, die Höhen bei den Gefahrenstufen angeben (Euregio). Für die Schweiz wirkungslos, weil die Stufen keine Höhe tragen |

## 4.3 Entscheidung

- Füllfarbe und Regionssymbol zeigen die **höchste Stufe** des Bulletins (alle Höhen, alle Tageszeiten), bei der Schweiz mit Teilstufe (`3+`).
- Das Popup zeigt „Gefahrenstufe nach Höhe“ (Feld `danger_by_elevation`): Bei Euregio sind das die Gefahrenstufen mit Höhe (Piktogramm `levels_<unten>_<oben>`). Bei der Schweiz zuerst die Stufe der Region, dann „Gefahrenstufe nach Höhe (je Lawinenproblem)“, zusammengefasst nach Höhe und Stufe, mit den beteiligten Problemen und dem Hinweis, dass die Quelle die Höhe nur bei den Lawinenproblemen nennt.
- **Waldgrenze:** Ohne Zahlenwert wird sie nicht geschätzt. Hängt das Ergebnis der Höhenwahl davon ab, gilt die höchste mögliche Stufe, die Region erhält einen gestrichelten Rand.
- **Höhenwahl:** Bei Quellen ohne Höhe in den Gefahrenstufen (SLF) bleibt die höchste Stufe, die Legende sagt das. Eine Ableitung der Stufe je Höhe aus den Lawinenproblemen wäre eine Interpretation (außerhalb der genannten Höhe ist die Stufe nicht angegeben) und unterbleibt.

## 4.4 Grenzen

- Die Farbe ist die Obergrenze der Region, nicht ein Mittelwert. In tiefen Lagen kann die Gefahr deutlich geringer sein.
- Bei der Schweiz stammen die höhenabhängigen Stufen von den Lawinenproblemen. Wo kein Problem eine Höhe nennt, ist keine Höhenaufteilung bekannt.

---

# 5. Darstellung

| Stufe | Name | Farbe | Quelle |
|---|---|---|---|
| 1 | Gering | `#ccff66` | ALBINA `_variables.scss`, SLF `fill` |
| 2 | Mäßig | `#ffff00` | ALBINA, SLF |
| 3 | Erheblich | `#ff9900` | ALBINA, SLF |
| 4 | Groß | `#ff0000` | ALBINA, SLF |
| 5 | Sehr groß | `#ff0000` mit rot-schwarzem Schachbrett | ALBINA (`bg_checkered`); der SLF-Hinweis `fill` nennt für Stufe 5 `#800000`, die einheitliche EAWS-Darstellung (Schachbrett) hat Vorrang |

- Die Farben der Europäischen Gefahrenskala bleiben bewusst unverändert und weichen von den allgemeinen Warnfarben im [STYLEGUIDE.md](STYLEGUIDE.md) ab.
- **Regionssymbol:** Ein anklickbares Symbol je Region mit Stufe (und Teilstufe) in der Stufenfarbe. Die Position ist der Pol der Unzugänglichkeit des größten Teilpolygons (der Punkt mit dem größten Abstand zum Rand, Algorithmus von Mapbox), in der Pipeline berechnet (`label_point`), damit das Symbol auch bei konkaven Regionen innerhalb liegt. Sichtbar ab Zoomstufe 9 (Regionen sind ca. 15 km groß, darunter überlagern sich die Symbole). Bei Waldgrenze ohne Wert gestrichelter Rand.
- **Popup:** Regionsname, Quelle, Stufe, Veröffentlichung, Gültigkeit, nächste Aktualisierung, Zusammenfassung (wenn die Quelle eine liefert), Gefahrenstufen nach Höhe und Tageszeit, Lawinenprobleme (Höhenbereich, Expositionen, Stufe, Stabilität, Häufigkeit, Größe, Beschreibung, Kernzonen-Text), Lawinensituation, Schneedecke, Wetter, Wetterrückblick, Tourenempfehlung, Tendenz, Gefahrenmuster, Link zum Lagebericht und Namensnennung. Texte werden als geprüfte Blöcke (Absatz, Überschrift, Liste) angezeigt, nie als HTML.
- **Abgelaufene Berichte:** Nach Ende der Gültigkeit gilt der Bericht noch 6 Stunden als „abgelaufen, neuer folgt“ (Farben bleiben, Hinweis im Popup und in der Legende). Danach werden die Regionen grau und gestrichelt ohne Stufe dargestellt, das Popup nennt nur den Ablauf. Regionen ohne Bericht (Quelle ohne aktives Bulletin, Sektoren ohne Bericht) sind ebenso grau mit Hinweis.
- **Ebene standardmäßig aus:** Die Daten laden erst beim ersten Einblenden.
- **Symbole:** Die Quellen stellen keine eigenen Icon-Downloads bereit (SLF: nur das Produkt „Icon-Karte“). Verwendet werden die EAWS-Standardpiktogramme in der ALBINA-Fassung (Gefahrenstufen `levels_<unten>_<oben>`, Lawinenprobleme, Expositionsrose und Höhenpiktogramm als SVG) für beide Länder. Die Stufenfelder zeichnet das Frontend selbst. Die Grafiklizenz ist nicht geklärt (Abschnitt 10).

---

# 6. Gemeinsames Datenmodell

Schema `mountain-radar/avalanche/2` (löste `/1` ab: einheitliche Property-Namen der Polygon-Datei, `main_date` im Regionsdatensatz). Je Quelle zwei Dateien plus ein Verzeichnis, alles in `data/avalanche/`. Das Standardmodell je Region (Regionsdatensatz, alle Felder, Typen, Regeln) und das GeoJSON-Schema beschreibt [AVALANCHE_ARCHITECTURE.md](AVALANCHE_ARCHITECTURE.md), Abschnitte 5 und 6. Hier die Speicherform:

```text
data/avalanche/index.json              Verzeichnis der Quellen für das Frontend
data/avalanche/<id>.json               Bulletins und Regionenindex der Quelle (täglich)
data/avalanche/<id>_regions.geojson    Polygone der Quelle (ändert sich selten)
```

`<id>` ist die Kennung der Quelle: `euregio`, `slf`, `kaernten` (im Betrieb) oder `oesterreich` (registriert, derzeit ohne Dateien). Eine Quelle ist von den anderen unabhängig: Fällt sie aus, bleiben ihre Dateien unverändert. `index.json` führt nur Quellen, deren beide Dateien vorhanden sind.

## 6.1 `index.json`

```json
{ "schema": "mountain-radar/avalanche/2",
  "sources": [ { "id": "slf", "bulletin_file": "slf.json", "regions_file": "slf_regions.geojson" } ] }
```

## 6.2 `<id>.json`

```json
{
  "schema": "mountain-radar/avalanche/2",
  "source": { "id": "slf", "name": "SLF Lawinenbulletin Schweiz", "provider": "WSL-Institut für Schnee- und Lawinenforschung SLF",
              "countries": ["CH"], "attribution": "...", "attribution_url": "https://www.slf.ch",
              "license": "CC BY 4.0", "license_url": "...", "report_url": "...", "report_url_fallback": "...", "bulletin_url": "...", "notes": [ "optional, Hinweise für die Legende" ] },
  "generated": "2026-10-29T10:37:56Z",
  "status": "active | no_active_bulletin",
  "reference_date": "2026-03-15",
  "validity_period": { "start": "...", "end": "..." },
  "bulletins": [ { "...": "Bulletin, siehe 6.3" } ],
  "regions": { "CH-1111": { "name": "Waadtländer Voralpen", "country": "CH", "bulletin": 4 } }
}
```

`regions[id].bulletin` ist der Index in `bulletins` oder `null` (Region ohne Bericht). Ein Bulletin gilt für viele Regionen und steht deshalb nur einmal in der Datei. `validity_period` ist `null` ohne Bulletins.

## 6.3 Bulletin

| Feld | Bedeutung |
|---|---|
| `id`, `source` | Kennung des Bulletins, Quelle |
| `publication_time`, `validity_period` `{start, end}`, `next_update?`, `main_date?`, `unscheduled` | Zeiten laut CAAML (`main_date` nur, wo die Quelle ein Hauptdatum nennt; im Datenstand Euregio und Kärnten) |
| `max_level`, `max_subdivision?` | höchste Gefahrenstufe 1 bis 5 mit Teilstufe (`minus`, `neutral`, `plus`), `null` bei `no_snow`/`no_rating`. Abgeleitet |
| `danger_ratings[]` | `{ value, level, period, subdivision?, elevation? }` unverändert aus der Quelle; `elevation` = `{ lower_bound?, upper_bound? }` mit Meterzahl oder `"treeline"` |
| `danger_by_elevation[]` | Gefahrenstufe nach Höhe und Tageszeit für die Anzeige. `basis` = `danger_rating` (Quelle gibt die Höhe bei den Stufen an) oder `avalanche_problem` (Höhe nur bei den Lawinenproblemen, gleiche Kombinationen zusammengefasst, mit `problem_types`). Abgeleitet |
| `elevation_thresholds[]` | alle Höhengrenzen des Bulletins, Meter aufsteigend, `"treeline"` zuletzt. Abgeleitet |
| `avalanche_problems[]` | `{ type, period, elevation?, aspects?, snowpack_stability?, frequency?, avalanche_size?, danger_rating?, comment?, core_zone_text? }`; `aspects` in der Reihenfolge N, NE, E, SE, S, SW, W, NW; `danger_rating` = `{ value, level, subdivision? }`; `comment` als Textblöcke |
| `problem_groups[]` | `{ types, period, category?, title? }`, Probleme mit gleichem Inhalt (SLF) |
| `text` | `headline?`, `summary?`, `sections[]` (`key` = `activity`, `snowpack`, `weather_forecast`, `weather_review`, `travel_advisory`; je `highlights?`, `blocks[]`), `tendency[]` (`type?`, `validity_period?`, `highlights?`, `blocks[]`) |
| `danger_patterns[]` | Gefahrenmuster-Kennungen (Tirol-spezifisch) |

Textblöcke: `{ "type": "paragraph", "text": "..." }`, `{ "type": "heading", "level": 2, "text": "..." }`, `{ "type": "list", "items": ["..."] }`. Die Pipeline wandelt das in CAAML erlaubte HTML (`br`, `p`, `h1` bis `h6`, `ul`, `li`) in Blöcke um, alle anderen Tags entfallen, ihr Text bleibt. Fettdruck geht dabei verloren.

## 6.4 Geometrie `<id>_regions.geojson`

`FeatureCollection` mit `schema`, `source`, `geometry_source`, `geometry_license`. Je Feature `properties` = `{ "source", "country", "region_id", "region_name", "label_point": [lon, lat] }` und `MultiPolygon` (nur zum Bulletin-Datum gültige Polygone, Koordinaten auf 5 Nachkommastellen gerundet, entartete Ringe entfernt, sonst keine Vereinfachung). Dieselben Properties für jede Quelle, geprüft in der Pipeline und in den Tests.

## 6.5 Abbildung auf die geforderten Felder

| Geforderte Angabe | Ort im Modell |
|---|---|
| country | `regions[id].country` und `properties.country` (erste zwei Zeichen der EAWS-Kennung) |
| source | `source.id` der Datei und `bulletin.source`; Lizenz und Namensnennung in `source` |
| region_id | Schlüssel in `regions`, `properties.region_id` der Polygone |
| region_name | `regions[id].name`, `properties.region_name` der Polygone |
| geometry | `<id>_regions.geojson` |
| danger_ratings | `bulletin.danger_ratings` (dazu `danger_by_elevation`, `max_level`) |
| elevation_thresholds | `bulletin.elevation_thresholds` (Quelle: `danger_ratings` und `avalanche_problems`) |
| avalanche_problems | `bulletin.avalanche_problems` |
| aspects | `avalanche_problems[].aspects` |
| publication_time | `bulletin.publication_time` |
| validity_period | `bulletin.validity_period` (Datei: gesamter Zeitraum) |
| bulletin_text | `bulletin.text` (dazu die Beschreibungen in `avalanche_problems[].comment`) |

Die Aufteilung in Bulletin und Region (statt alles je Region zu wiederholen) ist eine Entscheidung zur Dateigröße: Ein Bulletin gilt für bis zu 60 Regionen. Die Zusammenführung zu einem Datensatz je Region passiert im Frontend über `regions[id].bulletin`.

## 6.6 Regeln der Pipeline

- Werte der Quelle bleiben unverändert (Umbenennung auf snake_case), fehlende Felder bleiben fehlend. Abgeleitet werden nur `max_level`, `max_subdivision`, `danger_by_elevation`, `elevation_thresholds` und `label_point`.
- Kommt eine Region in zwei Bulletins vor, gilt das jüngere; bei gleichem Veröffentlichungszeitpunkt bricht die Pipeline für diese Quelle ab. Ein Bulletin ohne Gefahrenstufen ebenso.
- Regionen im Bulletin ohne Polygon werden gemeldet und nicht dargestellt. Polygone ohne Bulletin bleiben als „kein Bericht“ sichtbar, Namen aus der Quelle (SLF: Warnregion-API).
- Ein leeres Euregio-Bulletin ist ein Fehler; ein leeres Bulletin bei SLF, Kärnten und Österreich ist die Saisonpause (`empty_ok`).

---
# 7. Datenfluss und Aktualisierung

```mermaid
flowchart LR
  A["static.avalanche.report<br/>CAAML v6 Euregio und Kärnten (AT-02)"] --> P
  B["aws.slf.ch<br/>CAAML v6 (V4) und Warnregion-Namen"] --> P
  L["static.lawinen-warnung.eu<br/>CAAML v6 Sammeldatei GEOSPHERE<br/>(registriert, derzeit ohne Daten)"] -.-> P
  C["gitlab.com/eaws/eaws-regions<br/>Polygone (CC0)"] --> P
  P["GitHub Action 'Lawinenlage aktualisieren'<br/>scripts/fetch_avalanche.py<br/>avalanche_sources.py, avalanche_providers.py,<br/>avalanche_model.py, avalanche_schema.py"] --> D["data/avalanche/<br/>index.json, euregio.json, slf.json, kaernten.json,<br/>euregio_regions.geojson, slf_regions.geojson, kaernten_regions.geojson"]
  D --> F["Browser: js/avalanche.js<br/>Layer, Regionssymbole, Popup, Legende"]
```

- **Zeitplan:** täglich 07:20 UTC und 16:20 UTC, zusätzlich manuell startbar. Das SLF-Morgenupdate liegt um 8 Uhr Ortszeit (07:00Z Winterzeit), die Abendausgabe beider Dienste um 17 Uhr Ortszeit (16:00Z Winterzeit, 15:00Z Sommerzeit). Die Uhrzeiten sind eine Projektentscheidung auf Basis dieser Zeiten und der beobachteten Veröffentlichungen.
- **Der Browser fragt die Dienste nie direkt ab.** Das SLF verlangt, dass seine Schnittstellen nicht aus Kundensystemen direkt bedient werden. Die Action holt je Lauf wenige Dateien (SLF: Bulletin, Namen, Polygone) mit Pause zwischen den Abfragen.
- **Commits:** Dateien werden nur bei neuem Inhalt geschrieben, spätestens nach 7 Tagen (damit das Repository auch außerhalb der Saison aktiv bleibt).
- **Fehlerverhalten:** Fällt eine Quelle aus, bleiben ihre Dateien unverändert, die übrigen werden gespeichert, der Lauf endet mit Fehler (E-Mail von GitHub). Das Frontend zeigt Berichte nach Ablauf grau, nie veraltete Stufen als aktuell.
- **Latenz:** Zwischen Veröffentlichung und Lauf liegt etwa eine Stunde (Sommerzeit länger), die Frist „abgelaufen, neuer folgt“ (6 Stunden) deckt auch Verzögerungen der GitHub-Zeitplanung.
- **Ablauf:** Die Action führt zuerst die Python-Tests aus (`test_avalanche_model.py`, `test_fetch_avalanche.py`, `test_avalanche_framework.py`, `test_avalanche_austria.py`) und ruft dann alle Quellen ab.
- **Lokal:** `python scripts/fetch_avalanche.py [<quelle>]` mit `<quelle>` = `euregio`, `slf`, `oesterreich` oder `kaernten` (mehrere durch Leerzeichen getrennt; ohne Angabe alle Quellen). Zum Test mit früheren Berichten (nur Entwicklung): Umgebungsvariablen `AVALANCHE_URL_<ID>` (Kennung in Großbuchstaben, z. B. `AVALANCHE_URL_SLF` mit `?activeAt=2026-03-15T08:00:00Z` oder `AVALANCHE_URL_EUREGIO` mit einer Archiv-URL), `AVALANCHE_DATA_DIR` und `AVALANCHE_REGIONS_URL`.

---

# 8. Lizenz und Namensnennung

| Quelle | Lizenz | Pflichten |
|---|---|---|
| Euregio-Lawinenreport | CC BY 4.0 | Namensnennung „Lawinenwarndienste Tirol, Südtirol und Trentino (Euregio-Lawinenreport, avalanche.report)“ |
| SLF | CC BY 4.0 | „deutlich sichtbarer Verweis auf die Datenquelle (WSL-Institut für Schnee- und Lawinenforschung SLF)“, bei digitalen Produkten als Link auf www.slf.ch (Wortlaut der Datenservice-Seite, dort englisch). Der Bericht ist eine sicherheitsrelevante Warnung des Bundes: Inhalte korrekt und aktuell halten. Keine Haftung des SLF für Fehler, Verzögerungen oder Ausfälle, kein Bereitschaftsdienst. Schnittstellen nicht überlasten |
| eaws-regions | CC0 1.0 | keine |
| Lawinenwarndienst Kärnten (avalanche.report) | CC BY 4.0 | Namensnennung „Lawinenwarndienst Kärnten (bereitgestellt über avalanche.report)“ |
| Sammeldatei „GEOSPHERE“ (lawinen-warnung.eu) für Salzburg, Steiermark, Oberösterreich, Vorarlberg | nicht bestätigt, die Dateien tragen keine Lizenzangabe; Annahme CC BY 4.0, in Klärung | Namensnennung „Lawinenwarndienste Salzburg, Steiermark, Oberösterreich und Vorarlberg (bereitgestellt über lawinen-warnung.eu)“; im Provider und in der Fußzeile als „Lizenz in Klärung“ gekennzeichnet |

Die Namensnennung steht in der Legende, im Popup, in der Kartenquellenangabe und im Seitenfuß. Das SLF empfiehlt außerdem die Aufnahme in seine Mailingliste „Avalanche Bulletin“ (Hinweise zu Änderungen und Unterbrüchen, Anmeldung per Nachricht an data@slf.ch) und optional einen Link auf sein Feedback-Tool (https://pro.slf.ch/reply/public/#/); beides ist nicht umgesetzt.

---

# 9. Weitere Länder: Quellenlage

## 9.1 Befunde

- Die ALBINA-Gruppe veröffentlicht täglich `https://static.avalanche.report/eaws_bulletins/{Datum}/{Datum}.ratings.json` (verifiziert für 15.01. und 15.03.2026) mit der **höchsten Gefahrenstufe je EAWS-Region** für viele Länder (u. a. FR, IT, SI, CH, DE, ES, NO). Schlüssel: `REGION`, `REGION:am`, `REGION:pm`, `REGION:high`, `REGION:low` und Kombinationen (z. B. `FR-01=3`, `FR-01:low=2`). Verifiziert: 35 Regionen für Frankreich, 8 für Slowenien (`SI-1`, `SI-10`, ...), 158 für Italien. Die Bedeutung von `high` und `low` ist nicht dokumentiert.
- [pyAvaCore](https://gitlab.com/albina-euregio/pyAvaCore) (GPL-3.0) wandelt Bulletins vieler Dienste in CAAML v6 und `ratings.json` um. Laut README unterstützt: Frankreich (Météo-France, meteofrance.com/meteo-montagne), Italien (AINEVA: Piemonte, Valle d'Aosta, Lombardia, Veneto, Friuli-Venezia Giulia, Marche; Bozen und Trentino über avalanche.report), Slowenien (ARSO, meteo.arso.gov.si).
- eaws-regions enthält Polygone für diese Länder (verifiziert: FR 35, SI 19, IT-34 8).
- Nicht gelungen: vollständiges CAAML für Italien und Slowenien über ALBINAs Zusatzregionen-Pfade. Die erratenen Pfade lieferten 404, die Konfiguration der ALBINA-Website nennt das Muster `/eaws_bulletins/{date}/{date}{region}{lang}.json`; wie die Platzhalter aufzulösen sind, ist nicht bekannt.
- Die Sammeldatei „GEOSPHERE“ (Abschnitt 1.3) enthält zusätzlich Bayern (`DE-BY`) und Slowenien (`SI`); der `AustriaProvider` übernimmt sie nicht.

## 9.2 Einordnung

- **Lizenz:** Die Lizenz von avalanche.report (CC BY 4.0) gilt für ihre eigenen Daten, nicht automatisch für Daten Dritter in `ratings.json`. Maßgeblich sind Lizenz und Nutzungsbedingungen des **ursprünglichen Warndienstes** (Météo-France, AINEVA, ARSO); geprüft ist keine davon.
- **Nur Gefahrenstufen aus `ratings.json`:** Ein Modellbulletin nur mit `danger_ratings` (Stufe, sonst nichts) passt ins Datenmodell; das Popup zeigt dann nur Stufe und Link, keine Probleme oder Texte. Die Bedeutung von `high`/`low`/`am`/`pm` ist nicht dokumentiert. Die Kennungen weichen teils ab: Die Polygone für Slowenien in eaws-regions heißen z. B. `SI4`, die Schlüssel der `ratings.json` `SI-10`.
- **Vollständige Bulletins:** je Land eine Provider-Klasse in `scripts/avalanche_providers.py` (bei einem Dienst ohne CAAML v6 mit eigenem `parse_bulletins`, Anleitung in [AVALANCHE_ARCHITECTURE.md](AVALANCHE_ARCHITECTURE.md), Abschnitt 8). pyAvaCore zeigt, wie die Quellen aufgebaut sind; es steht unter GPL-3.0, sein Code ist deshalb nicht übernommen. Die Datenformate selbst sind frei lesbar.
- **Kandidaten je Land:** Frankreich: BRA je Massiv (35 Polygone). Italien: AINEVA-Bulletins je Region sowie Meteomont (`IT-MeteoMont`, `IT-34` und weitere Polygon-Dateien in eaws-regions). Slowenien: ARSO (Quelle slowenisch).
- **Sprache:** Das Datenmodell enthält Texte einer Sprache je Quelle. Mehrsprachige Quellen (SLF liefert de, fr, it, en) werden nur deutsch abgerufen; für eine Sprachwahl bräuchte es je Sprache eine Datei oder ein Feld `lang`.

## 9.3 Neue Quelle anlegen (Checkliste)

Die Schritte für ein neues Land stehen in [AVALANCHE_ARCHITECTURE.md](AVALANCHE_ARCHITECTURE.md), Abschnitt 8. Kurzfassung:

1. Provider-Klasse in `scripts/avalanche_providers.py` (Metadaten wie `id`, `bulletin_url`, `region_codes`, `geometry_codes`, Lizenz, Namensnennung, `empty_ok`; bei mehreren möglichen Adressen von `FallbackCaamlV6Provider` ableiten und `bulletin_urls` setzen; bei Formaten ohne CAAML v6 zusätzlich `parse_bulletins`, optional `fetch_names`) und eine Zeile in `PROVIDERS` in `scripts/avalanche_sources.py`.
2. Polygone prüfen: `python scripts/fetch_avalanche.py <id>` meldet Regionen ohne Polygon und Verstöße gegen das Schema.
3. Tests ergänzen (`scripts/test_avalanche_framework.py`, `scripts/test_avalanche_model.py`, für Quellen mit Ausweichadressen nach dem Muster von `scripts/test_avalanche_austria.py`), mit einem echten Bulletin der Quelle als Fixture.
4. Frontend: keine Änderung nötig, `index.json` führt die Quelle auf. Legende und Popup übernehmen Namen, Lizenz, Hinweise und Status. Der Footer in `app.html` nennt die Quelle von Hand.
5. Dokumentation: [DATENQUELLEN.md](DATENQUELLEN.md), [AVALANCHE_ARCHITECTURE.md](AVALANCHE_ARCHITECTURE.md) (Abschnitt 10), ROADMAP.

---

# 10. Annahmen und Grenzen

| Punkt | Stand |
|---|---|
| Lizenz der Grafiken in `vendor/albina/` (Pictos, Problem-Icons): Daten CC BY 4.0, das ALBINA-Repository AGPL-3.0, eine eigene Grafiklizenz nennt es nicht (Kontakt laut ALBINA: lawine@tirol.gv.at). Ob das SLF eigene Icons bereitstellt, ist nicht bekannt (Kontakt: data@slf.ch) | nicht geklärt |
| Verlinkung: Euregio `https://lawinen.report/{Datum}` ist aus dem Routing der ALBINA-Website abgeleitet; SLF `https://www.slf.ch/de/lawinenbulletin-und-schneesituation/` (Seite erreichbar); Kärnten und Österreich verlinken auf die Startseite des Warndienstes | Deep Links nicht geprüft |
| Lizenz der Sammeldatei „GEOSPHERE“ (Quelle `oesterreich`) | Annahme CC BY 4.0, in Klärung |
| Veröffentlichungszeiten sind beobachtet bzw. vom SLF genannt, nicht zugesichert | Annahme |
| Grenzen der Höhenbereiche gelten beidseitig als eingeschlossen | Annahme |
| Frist von 6 Stunden für „abgelaufen, neuer folgt“ | Annahme |
| Euregio-Stufen 4 und 5, `weatherForecast`/`travelAdvisory` mit Inhalt und SLF-Stufe 5 | in keiner Stichprobe beobachtet (Datenstand 06.12.2026: bei allen Quellen nur Stufen 1 und 2); Darstellung nur über Tests geprüft |
| SLF-Texte mit anderen Tags als `h1`, `h2`, `p`, `ul`, `li`, `span`, `br` (laut Schema auch `b`, `h3` bis `h6`) | nur über den Parser und seine Tests abgedeckt, nicht an echten Daten |
| Waldgrenze ohne Zahlenwert: Eine Näherung wäre erfunden | bewusst keine Näherung |
| SLF-Sprachen fr, it, en | nicht abgerufen, nur deutsch |
| Abdeckung Österreich: Tirol (Euregio) und Kärnten im Betrieb; Salzburg, Steiermark, Oberösterreich, Vorarlberg registriert, derzeit ohne Daten; Niederösterreich (`AT-03`) optional, bisher in der Sammeldatei nicht gesehen | Stand 06.12.2026 |
| Liechtenstein, Bayern, Frankreich, Italien außerhalb der Euregio, Slowenien | nicht abgedeckt (Quellenlage: Abschnitt 9) |
| Archiv (frühere Berichte) | nicht umgesetzt; lokal über `AVALANCHE_URL_<ID>` und `AVALANCHE_DATA_DIR` möglich (Abschnitt 7) |

---

# 11. Teststand

| Test | Anzahl | Inhalt |
|---|---|---|
| `scripts/test_avalanche_model.py` | 27 | u. a. echte SLF-Struktur, HTML-Parser, Höhenableitung, Pol der Unzugänglichkeit |
| `scripts/test_fetch_avalanche.py` | 11 | simuliertes Netzwerk: Saisonpause, Idempotenz, Ausfall einer Quelle, Heartbeat |
| `scripts/test_avalanche_framework.py` | 11 | Standardmodell und GeoJSON-Schema für Euregio und SLF identisch, Prüfung von Abweichungen, neuer Provider ohne CAAML durch die Pipeline |
| `scripts/test_avalanche_austria.py` | 8 | Quellen `oesterreich` und `kaernten` ohne Netzwerk: Reihenfolge der Ausweichadressen, Wechsel zur nächsten Adresse, Fehler mit Nennung aller Adressen, Geltungsbereich (ohne Tirol, Kärnten, Bayern, Slowenien), Pipeline mit fremden Regionen und fehlenden optionalen Polygonen, leeres Bulletin außerhalb der Saison, Kärnten nur eigene Regionen, Registry mit allen vier Quellen samt Lizenz und Links |
| `scripts/test_avalanche_logic.html` | 12 | Logik |
| `scripts/test_avalanche_frontend.html` | 10 | Regionsdatensatz, Popup, Symbolik, echte Dateien aus `data/avalanche/`, kein Quellenbezug im Quellcode |

Die Python-Tests laufen in der GitHub Action vor jedem Abruf. Die Browsertests laufen mit `python scripts/run_js_tests.py` in einem Headless-Browser (Chrome oder Edge). Ein absichtlich eingebauter Fehler (Verzweigung nach Quelle im Popup) wird erkannt.

- **Archivierte Berichte (15.03.2026):** Pipeline-Lauf mit dem archivierten SLF-Bericht vom 15.03.2026 erfolgreich (134 Regionen im Standardschema gültig). Im Browser (Headless-Edge, Browseruhr auf 15.03.2026): 224 Regionssymbole (90 Euregio, 134 Schweiz), Farben je Stufe, Popups beider Quellen ohne JavaScript-Fehler und ohne Skript-Elemente im Popup, Höhenwahl, die Zustände „gültig“, „abgelaufen, neuer folgt“, „abgelaufen“ und „Quelle ohne aktives Bulletin“. Nach dem Framework-Umbau wiederholt: Popups beider Quellen über dieselbe Komponente ohne Fehler und ohne defekte Bilder, Legende mit den Hinweisen aus den Metadaten. Die Screenshots `docs/screenshots/lawinenlage_*.jpg` stammen aus diesen Berichten.
- **Aktuelle Berichte (04.12.2026, bestanden):** Im Browser mit den gültigen Berichten geprüft: Euregio 90 Regionen, SLF 133 Regionen mit Bericht (16 ohne), Kärnten 28 Regionen; Regionen, Popups und Datenstatus-Leiste ohne Fehler.
- **Nicht geprüft:** echte Mobilgeräte; Stufen 4 und 5 an echten Berichten (bisher nicht veröffentlicht, siehe Abschnitt 10); die Quelle `oesterreich` mit echten Daten.