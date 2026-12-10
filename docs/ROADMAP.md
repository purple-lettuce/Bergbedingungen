# Mountain Radar – Roadmap

ALPINE RISK INTELLIGENCE · Know before you go.

> Letzte Aktualisierung: 10.12.2026 · Version: siehe Versionshistorie am Ende · Repository: `Bergbedingungen` · Live: https://purple-lettuce.github.io/Bergbedingungen/
>
> **Für Menschen und Agenten:** Diese Roadmap ist die einzige Stelle mit Aufgaben. Den Stand je Bereich zeigt die **Plattform-Landkarte**, die Aufgaben stehen in der **Arbeitsliste**, verbindliche **Entscheidungen** und **Produktregeln** stehen weiter unten. Wie ein Paket umgesetzt wird, regelt [WORKFLOW.md](WORKFLOW.md). Analyseverfahren und Konstanten: [METHODEN.md](METHODEN.md). Datenquellen: [DATENQUELLEN.md](DATENQUELLEN.md). Gestaltung: [STYLEGUIDE.md](STYLEGUIDE.md).

---

# Vision

Mountain Radar wird vom Lagebild auf der Karte zum digitalen Tourenassistenten für den Alpenraum. Ein Nutzer lädt einen GPX-Track oder plant eine Route; Mountain Radar zeigt entlang der Strecke, was die verfügbaren Daten dazu sagen (Schutzgebiete, Sperrungen, Lawinenlage, Wetter, Gelände, Sonne) und fasst es später als nachvollziehbare Befunde zusammen (Alpine Risk Engine, [ALPINE_RISK_ENGINE.md](ALPINE_RISK_ENGINE.md)).

> Zentrale Frage: „Wenn ich diese Tour morgen gehe, worauf muss ich achten?“

**Zielbild „Tourverlauf“ (seit 07.12.2026):** Der Nutzer sagt, **wann** er die Tour geht. Mountain Radar legt über die Strecke, was die Daten zu jeder Stelle und zu der Uhrzeit sagen, zu der er dort voraussichtlich ist: Gelände (Neigung, Exposition), Sonne und Schatten nach Ursache (Eigenschatten, Berge, Wald), Wetter und Strahlung stündlich, Lawinenlage mit Tageszeit, Schutzgebiete und Sperrungen. Alle Faktoren liegen als Spuren auf einer gemeinsamen Achse (Kilometer und Uhrzeit) statt in getrennten Blöcken, zuerst **vollständig und geprüft für Österreich** (E21). Beispiel: „Um 14:10 bin ich bei km 6,2 in einem 38° steilen Südosthang, die Sonne steht direkt auf dem Hang, kein Wald.“ Dazu kommen Summen je Faktor wie bei der Untergrund-Aufschlüsselung von Komoot („insgesamt 5,0 km volle Sonne, 1,0 km Waldschatten“). Das bleibt Information: keine Ampel, keine Gesamtnote, keine Empfehlung zur Startzeit. Zielbild, Marktvergleich, Ist-Analyse, Architektur und Darstellung: [TOURVERLAUF.md](TOURVERLAUF.md); die Aufgaben stehen in dieser Arbeitsliste (Pakete `TV-*`).

**Leitbild Bedienung (seit 08.12.2026, E28):** Mountain Radar führt den Nutzer intuitiv durch die Tourenplanung und gibt ihm in diesem Ablauf alle Informationen, die zur Verfügung stehen; das Angebot wächst mit der Zeit. Navigation und Oberfläche sind schlank und elegant; Vorbilder für Gestaltung und Menüführung sind Komoot, Strava, Outdooractive und Miraneve. Erklärungen, Methoden und Quellen sind auffindbar (Info-Knopf, Fußzeile, Startseite), stehen aber nicht als Dauertext im Weg. Die analytische Tiefe geht über diese Vorbilder hinaus und orientiert sich an Skitourenguru (Lawinenbericht gegen Gelände je Abschnitt, Summen, Gegenüberstellungen) — bleibt aber **beschreibend**: kein Risikoindikator, keine Ampel, keine Gesamtnote (RI21 bleibt zurückgestellt). Verbindlich als Produktregel „Bedienung und Navigation“ weiter unten.

**Produktphilosophie:** Daten vor KI (KI erklärt erst, wenn die Daten belastbar sind). Nutzernutzen vor Komplexität. Qualität vor Geschwindigkeit. Die Karte bleibt die zentrale Arbeitsfläche; Neues kommt als Layer, Kartenanalyse oder Routenblock. Informieren statt entscheiden.

**Marke:** Produktname „Mountain Radar“, Claim „ALPINE RISK INTELLIGENCE“, Slogan „Know before you go.“; technischer Name des Repositorys „Bergbedingungen“. Gestaltung und Regeln für Design-Änderungen: [STYLEGUIDE.md](STYLEGUIDE.md).

---

# Plattform-Landkarte

Stand: 10.12.2026. Einzige Stelle mit dem Gesamtstand je Bereich; nach jedem Paket wird die betroffene Zeile nachgezogen ([WORKFLOW.md](WORKFLOW.md)).

| Bereich | Stand heute | Als Nächstes (Pakete) |
|---|---|---|
| **Karte und Kartenebenen** | Basiskarten Straßenkarte (OSM), Topokarte (OpenTopoMap), Outdoorkarte (Freemap), Karte und Luftbild Österreich (basemap.at); Layer Sperrungen & Hinweise, Schutzgebiete (Filter nach Kategorie, Regeln und Wildlife im Popup), Lawinenlage, Schummerung Österreich und Oberfläche, Hangneigung Schweiz (swissALTI3D 2 m, ab Zoomstufe 15), Sonne und Schatten Schweiz (berechnet, ab Zoomstufe 15); Legendenkarte; Maßstab; globale Suche über vorhandene Daten. Die Schweiz-Layer bleiben unverändert (E21) | WL-1, BK-1, CT-3c; Route einfärben und Uhrzeitmarken (TV-12); Österreich-Layer nach AT-1/AT-2; Suche mit Orten (SUCH-2, zurückgestellt) |
| **Lawinenlage** | Provider-Framework mit einem Datenmodell (Gefahrenstufe, Höhe, Exposition, Tageszeit); Euregio (Tirol, Südtirol, Trentino), Schweiz (SLF) und Kärnten produktiv; Quelle `oesterreich` (Salzburg, Steiermark, Oberösterreich, Vorarlberg) registriert, liefert derzeit keine Daten; Niederösterreich nicht erfasst; Popup mit Lagebericht; Lawinenlage entlang der Route (ohne Tageszeit und ohne Gültigkeit für ein Tourdatum); mit aktuellen Berichten im Browser geprüft (04.12.2026); Satellitenschnee (Copernicus HR-S&I) recherchiert, nicht angebunden (Download nur mit Konto) | LA-2 (alle Bundesländer), TV-7, ENT-1, SNOW-1 (Satellitenschnee, Spike); weitere Länder (zurückgestellt) |
| **Wetter** | Wetter am Punkt (Wetter-Panel im Header-Menü mit Ortssuche über Open-Meteo Geocoding, und Punktinfo) über Open-Meteo, in Österreich und Umgebung mit dem GeoSphere-Modell C-LAEF (Schneefallgrenze vom C-LAEF, Nullgradgrenze aus dem Standardmodell, beide mit Quellenangabe); Niederschlags-Nowcast (GeoSphere Data Hub); Wetter entlang der Route auf Knopfdruck, nur „jetzt“ und der heutige Tag, keine Stundenwerte zur Tourzeit | TV-4, TV-6, TV-10, WX-2, WX-3 |
| **Eigene Route und Tourenplaner** | GPX lokal laden oder im Tourenplaner planen (Routing auf Wegen über BRouter, Ersatz OSRM der FOSSGIS, oder Luftlinie); Statistik, Höhenprofil, Meine Routen (IndexedDB), GPX-Export mit Planung; zehn getrennte Routenblöcke ohne gemeinsamen Speicher (Entlang der Route, Lawinenlage, Wetter, Steigung, Sonne und Schatten, Befund-Zusammenfassung); Vollbreiten-Panel ab 1200 px | TP-2; Neuordnung zum Tourverlauf (TV-14) |
| **Tourverlauf (Zeit entlang der Route)** | Tourzeit als reine Logik vorhanden (`js/tour_time_logic.js`, TV-1: Uhrzeit je Kilometer aus Datum, Startzeit und Tempo), noch ohne Oberfläche; in der Anwendung gilt weiter ein Zeitpunkt für die ganze Route (nur Sonne, E17); Zielbild und Architektur: [TOURVERLAUF.md](TOURVERLAUF.md) | TV-2 bis TV-18 (Zeitwahl, Streckenraster, Wetter stündlich, Beschattungsmodell, Strahlung, Lawine zur Tourzeit, Spuren und Verlaufsdiagramm, Befunde, Panel, Rechnen im Worker, Referenztouren, Feldtest) |
| **Gelände (Höhenmodell)** | Höhe an jedem Punkt (Copernicus GLO-30 DSM 30 m über OpenTopography, Ersatz AWS Terrain Tiles); Hangneigung und Exposition aus dem Höhenmodell (Exposition ohne Anzeige; doppelt gerechnet in Steigung und Sonne); Sonnenstand und Eigenschatten (eigener Code; kein Fernschatten, kein Wald); Hangneigung gegen swissALTI3D geprüft (HN-1: Copernicus zu flach ab 30°); Mapterhorn als Kandidat recherchiert (10.12.2026: Geländemodell als Terrarium-Kacheln mit CORS, Österreich BEV 1 m, nicht angebunden); Beschattung gegen PVGIS gemessen (SUN-1, 10.12.2026: Der Fernschatten kürzt die Besonnung an acht Orten im Median um 401, 154 und 90 Minuten am 21.12., 20.03. und 21.06.; die Anzeige heißt „Hangbesonnung (nur Eigenschatten)“) | TV-3, AT-1 (Mapterhorn messen), AT-3, RI15h-a/b (Bergschatten), RI15a, RI15b–RI15e und RI15k (Wald), AT-2 |
| **Österreich (Fokus, E21)** | Lawinenlage Tirol und Kärnten; Wetter C-LAEF; Karte und Luftbild basemap.at; Schutzgebiete und Sperrungen aus Digitize the Planet (Abdeckung in Österreich nicht geprüft, Datei ohne Datenstand); keine österreichische Höhenquelle im Einsatz; die BEV-Laserdaten 1 m liegen bei Mapterhorn fertig als Webkacheln vor (kein BigTIFF, keine Umprojektion), BEV-Lizenz für die private Nutzung kein Hindernis (E27) | AT-1, AT-3, AT-4, LA-2, DS-1, TV-16; Lizenzen vor einer Veröffentlichung in PUB-1 |
| **Alpine Risk Engine** | Konzept; Befund-Zusammenfassung als Vorstufe (stellt vorhandene Ergebnisse zusammen, ohne Bewertung) | RI16 (mit Zeit), RI18 (Engine und Spur-Vertrag), RI17, RI19, TV-13 (Zusammentreffen) |
| **Toolbox (Website)** | Punktinfo: Koordinaten (kopierbar), Modellhöhe, Wetter, Entfernung zum Standort, Messung zwischen zwei Punkten; Höhenprofil entlang einer Linie über die Luftlinie im Tourenplaner | Mobile Toolbox (zurückgestellt) |
| **Startseite und Auftritt** | Startseite mit Erklärung, Quellen, Vision, Navigation, Metadaten für Suchmaschinen und Teilen; durchgehender Header mit fünf Einträgen (Verschlankung nach E31 offen) | RI-L, UX15, RI-L2 (nach TV-14), PUB-1 |
| **Qualität und Betrieb** | 50 JavaScript-Testseiten im Pflichtlauf (Netz gesperrt, ohne Netz grün), 1 Live-Testseite gegen echte Dienste (`--live`, Abweichungen als Befund) und Python-Tests; GitHub-Workflows für Sperrungen (alle 3 h), Lawinenlage (2× täglich), Schutzgebiete (manuell); Veröffentlichung über GitHub Pages aus `main` | TEST-1, PF-4, TV-15, TV-17, TV-18, RI-Q |
| **Mobile App, Offline** | nicht begonnen | zurückgestellt |

---

# Arbeitsliste

Die einzige Aufgabenliste des Projekts. Regeln:

- **„Bearbeite Paket X“** (Auftrag des Nutzers an einen Agenten) heißt immer: genau dieses eine Paket nach [WORKFLOW.md](WORKFLOW.md) umsetzen — Abhängigkeiten und Status prüfen, Zweig von aktuellem `main`, Auftrag und Abnahme wörtlich nehmen, nur die Dateien des Pakets ändern, Tests, Dokumentation, ein Pull Request gegen `main`. Nichts umsetzen, was nicht im Auftrag steht: keine Nebenverbesserungen, keine neuen Funktionen, keine Umbauten „bei der Gelegenheit“. Auffälliges wird als neues Paket eingetragen. Ist etwas unklar oder fehlt eine Entscheidung, nicht raten: Paket auf „blockiert“ setzen und die Frage stellen.
- Ein Paket startet erst, wenn alle Pakete unter „Abhängig von“ erledigt sind. Pakete, die dieselben Dateien ändern, laufen nicht gleichzeitig.
- **Nutzer:** Pakete der Tabelle „Nutzerpakete“ erledigt der Nutzer selbst (Test, Anfrage, Feldtest, Konto); sie halten keinen Agenten auf, außer ein Paket nennt sie unter „Abhängig von“. **Entscheidung:** Braucht ein künftiges Paket eine Entscheidung des Nutzers, bereitet ein Agent sie vor (Optionen mit Belegen), entscheidet aber nicht; bis zur Entscheidung ist das Paket „blockiert“. Heute trägt kein offenes Paket diesen Vermerk — wo eine Wahl nötig ist, steht eine Entscheidungsregel im Paket.
- Die Abnahme ist verbindlich. Erledigt heißt: Abnahme erfüllt, Tests grün, Dokumentation nach [WORKFLOW.md](WORKFLOW.md), Pull Request in `main`. Dann wandert das Paket in den Abschnitt „Erledigt“.
- Kann ein Paket nicht abgeschlossen werden, bekommt es den Status „blockiert“ mit Grund. Neue Erkenntnisse werden als neues Paket eingetragen, nicht als Notiz an anderer Stelle.
- **Tourverlauf:** Die Pakete `TV-*`, `SUN-1`, `AT-3`, `AT-4`, `RI15h-a/b`, `RI15k` und die erweiterten `RI15a`–`RI19` setzen das Zielbild aus [TOURVERLAUF.md](TOURVERLAUF.md) um. Wer eines aufnimmt, liest zuerst dieses Dokument (Architektur, Spur-Vertrag, Begriffe) und hält den dortigen Vertrag ein; ändert ein Paket den Vertrag, zieht es TOURVERLAUF.md im selben Pull Request nach. Ein Paket, dessen Entscheidung noch „vorgeschlagen“ ist, startet erst nach der Bestätigung durch den Nutzer; heute (08.12.2026) sind alle Entscheidungen E20 bis E31 bestätigt — kein offenes Paket wartet mehr auf eine Grundsatzentscheidung.
- Neue Spuren sind eigene Dateien, die sich über den Spur-Vertrag anmelden (TV-8), damit parallele Pakete dieselbe Ansicht nicht gleichzeitig ändern.
- Aufgegangene Pakete (07.12.2026): RI14b (Exposition anzeigen) und RI15 (Gelände im Profil) sind in TV-3, TV-7, TV-9 und TV-12 aufgegangen; DEM-1 (Schweiz) ist zurückgestellt (E21); RI15h und RI15k sind aus „Zurückgestellt“ in die Arbeitsliste gewandert. Am 10.12.2026 ist AT-1a (BigTIFF-Leser für die BEV-Daten) im neuen AT-1 aufgegangen, weil Mapterhorn die BEV-Daten fertig als Webkacheln liefert; der Leser ist als Rückfall zurückgestellt. Die Schneebedeckung aus Satelliten ist als Spike SNOW-1 aus „Zurückgestellt“ übernommen.

## Übersicht

Die Spalte **Nr.** ist die Warteschlange. **Das nächste Paket ist das offene Paket mit der kleinsten Nummer, dessen Abhängigkeiten erledigt sind** („blockiert“ wird übersprungen und gemeldet). Sagt der Nutzer nur „weiter“ oder „nächstes Paket“, gilt diese Regel. Laufen mehrere Agenten parallel, nimmt jeder das kleinste freie Paket, dessen Dateien sich nicht mit einem laufenden Paket überschneiden (Feld „Dateien“ im Paket; häufige Überschneidungen: `style.css`, `app.html`, `js/route.js`, `scripts/run_js_tests.py`, die Dokumente); überschneiden sich zwei, wird nacheinander gemergt und das zweite rebased. Die Nummer ist eine Empfehlung nach Nutzen und Abhängigkeiten; verbindlich sind nur Abhängigkeiten, Status und Abnahme. Das Zielbild und die Gründe für die Reihenfolge stehen in [TOURVERLAUF.md](TOURVERLAUF.md).

### Warteschlange (Agenten)

| Nr. | Paket | Abhängig von |
|---|---|---|
| 5a | PF-4 Entartete Ringe in den Schutzgebieten nach der Vereinfachung entfernen (Pflichtlauf rot) | – |
| 6 | LA-2 Lawinenlage Österreich (alle Bundesländer) | – |
| 7 | ENT-1 Lawinenlage im Winter beim Start eingeblendet | – |
| 8 | UX15 Hauptnavigation verschlanken („Tour planen“, „Mehr“) | – |
| 9 | RI-L Startseite an die ausgelieferten Funktionen anpassen | – (nach UX15, gleiche Dateien) |
| 10 | TV-3 Gemeinsames Streckenraster und geteilter Geländeabruf | SUN-1 (gleiche Dateien) |
| 11 | RI16 Befundmodell (mit Zeitbezug) | TV-1 |
| 12 | TV-4 Stündliches Wetter zur Tourzeit | TV-1 |
| 13 | TV-2 Zeitwahl „Wann gehst du?“ und Sonne zur Tourzeit | TV-1, TV-3 |
| 14 | TP-2 Routingprofile im Tourenplaner | – |
| 15 | TV-7 Lawinenlage zur Tourzeit | TV-1, TV-3 |
| 16 | AT-1 Feine Höhendaten für Österreich über Mapterhorn (BEV 1 m) messen | – |
| 17 | SNOW-1 Satellitenschnee aus Copernicus: Zugang und Entscheidungsvorlage (Spike) | CDSE-1 (Nutzer) |
| 18 | RI15a Land-Cover- und Baumhöhen-Quelle wählen (Spike, Regel E15) | – |
| 19 | AT-4 Österreich: Abdeckung von Schutzgebieten und Sperrungen prüfen (Spike) | – |
| 20 | DS-1 Datenstand der Schutzgebiete | – |
| 21 | RI18 Tour-Engine: Orchestrierung der Analysemodule | TV-3, RI16 |
| 22 | RI15h-a Bergschatten: Machbarkeit und Referenz (Spike) | TV-3, SUN-1 |
| 23 | RI15b–RI15c Geländebedeckung: Zugriff und Abschnitte | RI15a, TV-3 |
| 24 | AT-3 Österreichische Höhenquelle in der Routenanalyse | AT-1 (Schwelle bestanden), TV-3 |
| 25 | RI15h-b Bergschatten (Umsetzung) | RI15h-a (Schwelle bestanden) |
| 26 | RI15k Waldbeschattung | RI15b–RI15c |
| 27 | TV-8 Spur-Vertrag und Verlaufsdiagramm (Logik) | TV-1, TV-3, RI18 |
| 28 | TV-5 Beschattungsmodell zusammenführen | TV-2, RI15h-b, RI15k |
| 29 | TV-6 Strahlung und UV-Index auf den Hang (Logik) | TV-4, TV-5 |
| 30 | TV-9 Verlaufsdiagramm (Ansicht) | TV-8 |
| 31 | TV-15 Rechnen im Worker | TV-5, PF-1 |
| 32 | RI19 Befunde aus dem Gelände | TV-3, RI16 |
| 33 | TV-13 Summen je Spur, Streckenabschnitte in Worten und Zusammentreffen | RI16, TV-4, TV-5, TV-7, TV-8 |
| 34 | TV-10 Spuren Wetter und Strahlung | TV-4, TV-6, TV-9 |
| 35 | TV-11 Spuren Schutzgebiete, Sperrungen, Lawinenlage | TV-7, TV-9 |
| 36 | TV-12 „An dieser Stelle“ und Route einfärben | TV-9 |
| 37 | TV-16 Abdeckung je Spur | TV-9 |
| 38 | RI15d–RI15e Spur „Bewuchs“ und Kombination mit dem Gelände | RI15b–RI15c, TV-9 |
| 39 | RI17 Befundliste „Worauf achten?“ | RI16, RI18, TV-9 |
| 40 | TV-14 Neuordnung des Routenpanels zum Tourverlauf | TV-10, TV-11, TV-12, TV-13, RI17 |
| 41 | TV-17 Referenztouren in Österreich (Testdaten) | TV-14 (Aufzeichnungen des Nutzers optional) |
| 42 | RI-L2 Startseite um den Tourverlauf ergänzen | TV-14 |
| 43 | AT-2 Hangneigung und Sonne und Schatten (Kartenlayer) für Österreich | AT-1 (Schwelle bestanden), AT-3, TV-5 |
| 44 | WX-2 Antwortzeit des Nowcasts (Regel im Paket) | PF-1 |
| 45 | WL-1 Wildlife-Darstellung im Popup | – |
| 46 | BK-1 Hinweis „nur Österreich“ bei basemap.at | – |
| 47 | CT-3c Veraltete Kachelabrufe der Schweiz-Layer abbrechen | – |
| 48 | RI-Q Offene Prüfreste der Routenanalyse | TEST-1 (Nutzer), mit dem Nutzer |
| 49 | WX-3 Quellenzeile der Befund-Zusammenfassung nennt das Wettermodell | – |

### Nutzerpakete

Erledigt der Nutzer selbst; sie stehen nicht in der Warteschlange und halten keinen Agenten auf, außer ein Agentenpaket nennt sie unter „Abhängig von“ (heute nur CDSE-1 für SNOW-1).

| Paket | Wann |
|---|---|
| TEST-1 Live-Test der veröffentlichten Seite | jederzeit möglich, je früher desto besser (speist RI-Q und neue Pakete) |
| PUB-1 Vorbehalte vor einer breiten Veröffentlichung | vor jeder Weitergabe des Links, Bewerbung oder Veröffentlichung (E27) |
| TV-18 Feldtest des Tourverlaufs | nach TV-14 |
| DEMO-1 Demo-Ablauf mit Rückfall | nach TEST-1 und TV-14 |
| **CDSE-1 Konto beim Copernicus Data Space Ecosystem anlegen** | **notwendig, Voraussetzung für SNOW-1**; jederzeit möglich (Zusage des Nutzers vom 10.12.2026) |

CDSE-1 ist das einzige Nutzerpaket, auf das ein Agentenpaket wartet: SNOW-1 startet erst, wenn es erledigt ist.

Freiwillige Beiträge des Nutzers, die Pakete verbessern, aber nicht aufhalten: Beobachtungsorte mit Zeitstempel für TV-18, Tourenaufzeichnungen für TV-17, BEV-Lizenzantwort für AT-1/PUB-1.

## Pakete

### TEST-1 Live-Test der veröffentlichten Seite (Nutzer)
- **Status:** offen
- **Auftrag:** Die Seite auf GitHub Pages ausführlich testen: Desktop (Chrome oder Edge, Firefox), Smartphone (echtes Gerät), hell und dunkel. Ablauf: Startseite, Header-Navigation und Wetter-Panel mit Ortssuche (UX12/UX14); Karte mit allen Basiskarten und Layern (Hangneigung und Sonne und Schatten in der Schweiz ab Zoomstufe 15, Messung der Rechenzeit auf dem Handy für CT-3b); Punktinfo mit Höhe, Wetter, Entfernung und Messung; Suche in der Seitenleiste; Tourenplaner (Punkte setzen, ziehen mit Maus und Finger, einfügen, entfernen, Routing und Luftlinie, Rückgängig, Abschluss, Speichern, GPX-Download, Weiter planen, Abbrechen); GPX-Datei laden; Routenblöcke (Entlang der Route, Lawinenlage, Wetter, Steigung, Sonne und Schatten, Befund-Zusammenfassung); Meine Routen; Fußzeile „Quellen und Lizenzen“.
- **Abnahme:** Jeder Fehler und jeder Verbesserungswunsch ist als neues Paket in dieser Arbeitsliste eingetragen (Titel, Auftrag, Abnahme). Die Messung der Rechenzeit von „Sonne und Schatten Schweiz“ auf dem Handy steht in [METHODEN.md](METHODEN.md) (Abschnitt Kartenlayer Schweiz); ohne Messung bleibt CT-3b als eingeschränkt vermerkt.

### PF-4 Entartete Ringe in den Schutzgebieten nach der Vereinfachung entfernen
- **Status:** offen
- **Abhängig von:** – (Befund beim Paket PF-3, Folge von PF-2)
- **Auftrag:** `python scripts/run_js_tests.py --require-browser` ist auf `main` rot: `test_route_overlay.html`, Prüfung „Echte Daten: Schnitt einer 100-km-Route mit allen Schutzgebieten“ meldet „1 Features übersprungen“. Ursache: `scripts/geo_simplify.py` (PF-2) lässt Ringe mit weniger als 4 Punkten stehen, in `data/protected_areas_alps.geojson` 13 Ringe (u. a. Val Val, Wichelsee, Oberwald, Galli/Monstein: 1 Punkt oder 3 Punkte, ersten und letzten Punkt gleich), `preparePolygon` in `js/route_overlay.js` verwirft ein Polygon mit so einem Ring als Ganzes. Entartete Löcher und Außenringe in `geo_simplify.py` entfernen (ein Loch, das zur Linie oder zum Punkt wird, fällt weg; ein Außenring, der entartet, lässt das Polygon wegfallen, ein Feature ohne Polygon bleibt nur, wenn es vorher schon keines hatte), Datei neu umrechnen, Test in `test_geo_simplify.py` ergänzen. Prüfen, ob damit Fläche und Punktabfragen unverändert bleiben (Zahlen in METHODEN, Abschnitt „Datenmenge der Anzeigedaten“).
- **Abnahme:** Pflichtlauf grün; keine Ringe mit weniger als 4 Punkten in den Anzeigedaten (Test); Flächenänderung gemessen und in METHODEN nachgetragen.
- **Dateien:** `scripts/geo_simplify.py`, `scripts/build_geojson.py`, `data/protected_areas_alps.geojson`, `scripts/test_geo_simplify.py`, `docs/METHODEN.md`

### AT-1 Feine Höhendaten für Österreich über Mapterhorn (BEV 1 m) messen
- **Status:** offen
- **Ersetzt** das frühere AT-1a (BigTIFF-Leser, Umrechnung aus EPSG:3035 und EPSG:31287) und die BEV-Messung des alten AT-1. Grund (Recherche 10.12.2026, Zahlen in [DATENQUELLEN.md](DATENQUELLEN.md), Abschnitt Höhenquellen): Mapterhorn liefert das BEV-Geländemodell „ALS-DGM Höhenraster“ 1 m (CC BY 4.0) für ganz Österreich als Webkacheln (Terrarium, verlustfreies WebP, 512 px, Web-Mercator, bis Zoomstufe 16, etwa 0,8 m je Pixel auf 47° Breite) mit `Access-Control-Allow-Origin: *`. Den Terrarium-Decoder gibt es schon (`decodeTerrarium` in `js/dem_logic.js`); BigTIFF, 8 GB je Kachel und die Umprojektion entfallen. Die Lizenzbestätigung des BEV blockiert die private Nutzung nicht (E27), sie bleibt Vorbehalt vor einer Veröffentlichung (PUB-1).
- **Auftrag:** (a) **Abruf und Dekodierung im Browser:** WebP über `createImageBitmap` ohne Farbumrechnung und ohne Vormultiplikation (`colorSpaceConversion: 'none'`, `premultiplyAlpha: 'none'`) in Höhen umrechnen. An mindestens 10 Punkten prüfen, dass die Werte bitgenau dem Terrarium-Wert entsprechen (Gegenprobe mit einem Wegwerf-Skript außerhalb des Browsers). Antwortzeit und Größe je Kachel bei den Zoomstufen 13 bis 16 messen, Datenmenge für eine Route von 15 km. (b) **Pipeline-Prüfung in der Schweiz:** Mapterhorn (swissALTI3D) gegen swissALTI3D direkt nach dem Verfahren von HN-1 (`scripts/spike_hangneigung_ref.html`, Logik `js/slope_reference_logic.js`), damit Umrechnung und Kachelung von Mapterhorn belegt sind. (c) **Freigabe für Österreich:** Mapterhorn an mindestens 8 Stellen in Österreich (Steilhang, Rinne, Grat, Waldhang, Talboden) gegen die BEV-Originalkachel (Teilabruf mit Range, Wegwerf-Skript außerhalb des Browsers) oder, falls das nicht machbar ist, gegen den Laserscan des Landes Tirol prüfen; die Freigabeschwelle aus METHODEN (HN-1) gilt. Dazu: Zoomstufe und Fenster für Neigung und Exposition festlegen (Vorschlag: Zoom 14 mit etwa 3,3 m je Pixel und ein 20-m-Fenster wie CT-3a). (d) **Abdeckung:** Grenzbereiche nach Bayern, Südtirol und Slowenien und die Länderdaten (Kärnten, Salzburg, Oberösterreich 1 m, Burgenland 5 m) laut `attribution.json` und Abdeckungskarte festhalten. (e) Prüfen, ob für Österreich ein offenes **Oberflächenmodell** vorliegt (BEV oder Länder, z. B. Kärnten „Gelände- und Oberflächenmodell“), das zusammen mit dem Geländemodell eine Baumhöhe ergibt (RI15a). (f) Die Nutzungsbedingungen des Dienstes festhalten: keine Zusage zur Verfügbarkeit, laut FAQ keine Ratenbegrenzung, Lizenz je Quelle, Namensnennung über `attribution.json`. (g) Das Ergebnis als Vorschlag für E7 (Österreich) formulieren: Mapterhorn zuerst, dann Copernicus, dann Terrain Tiles.
- **Entscheidungsregel:** Besteht Mapterhorn (a) bis (c), schlägt der Agent E7 so vor. Besteht es nicht, wird das frühere AT-1a aus „Zurückgestellt“ als Paket wieder aufgenommen (BEV-Originaldaten direkt lesen); der Grund steht in METHODEN.
- **Abnahme:** Messung mit Zahlen in METHODEN (Abschnitt Hangneigung, Österreich); DATENQUELLEN (Mapterhorn: Abruf, Größen, Lizenz je Quelle, Namensnennung, Abdeckung; Antworten zu (d) bis (f)); Vorschlag für E7 in der Entscheidungstabelle; Wegwerf-Skripte gelöscht ([WORKFLOW.md](WORKFLOW.md), Messungen); kein Code in der App.

### RI15a Land-Cover- und Baumhöhen-Quelle wählen (Spike, Regel E15)
- **Status:** offen
- **Auftrag:** ESA WorldCover 2021 gegen CLC+ Backbone 2021 prüfen, Tree Cover Density als Ergänzung; **neu:** eine Quelle für die **Baumhöhe** (globale Kronenhöhenkarte ETH 10 m, CC BY 4.0 laut Produktseite, Verteilung und CORS ungeklärt; BEV Land Cover, Lizenz offen; falls für Österreich ein offenes Oberflächenmodell vorliegt, die Differenz aus Oberflächen- und Geländemodell, siehe AT-1; das Geländemodell von Mapterhorn enthält keine Bäume). Für Produkte aus dem Copernicus Data Space Ecosystem gilt: Der Katalog hat CORS, der Download verlangt ein Token (gemessen am 10.12.2026 an einem Schneeprodukt des Copernicus-Landdienstes). Ein Abruf ohne Backend muss deshalb über einen anderen Weg belegt werden. Prüfen: Abruf ohne Backend (CORS, Bereichsabrufe), Abruf nach Kachelkoordinate statt Routenverlauf, Datenmenge, Projektion, Lizenzwortlaut, Qualitätsprobe an 10 bis 15 Stellen in Österreich gegen Orthofoto (Hochwald, Latschen, Waldgrenze, Lärchenwald, Schneise, Skipiste, Almfläche); Laubabwurf (Lärche ist Nadelbaum und wirft die Nadeln ab) als Grenze benennen. **Entscheidungsregel (Nutzer, 08.12.2026):** Der Agent wählt selbst die Quelle, die alle Pflichtkriterien erfüllt (Abruf ohne Backend mit CORS, Abruf nach Kachel, offene Lizenz mit machbarer Namensnennung) und in der Stichprobe gegen das Orthofoto am besten abschneidet; bei Gleichstand entscheidet die kleinere Datenmenge je Route. Erfüllt keine Quelle die Pflichtkriterien, wird das Paket blockiert und die Frage gestellt.
- **Abnahme:** E15 entschieden und in der Entscheidungstabelle nachgetragen (Land Cover und Baumhöhe, mit Begründung nach der Regel); Stichprobentabelle und Klassengruppen in DATENQUELLEN (Abschnitt Land Cover); kein Code in der App.

### AT-4 Österreich: Abdeckung von Schutzgebieten und Sperrungen prüfen (Spike)
- **Status:** offen
- **Auftrag:** Prüfen, was die Daten von Digitize the Planet für Österreich enthalten (Kategorien, Zahl, Fläche, Wildruhezonen, Wald-Wild-Schongebiete, Nationalparks, Natura 2000, Naturschutzgebiete, Sperrungen) und was amtliche offene Quellen der Länder zusätzlich oder anders liefern (Tirol Data Hub, data.gv.at, Länderportale; Lizenz, Format, Aktualisierung). Zwei Fragen für den Tourverlauf: (1) **Saisonale Gültigkeit:** Haben die Daten ein Datum oder eine Saison (viele Wildruhezonen gelten nur im Winter)? Wenn nicht, wie nennt die Anzeige das? (2) **Sperrungen:** Welche Quellen decken Forstwege- und Wegesperren in Österreich ab (Alpenverein, Länder)?
- **Abnahme:** Vergleichstabelle mit Zahlen und Datum in DATENQUELLEN; Lücken und Möglichkeiten als neue Pakete eingetragen; Antwort zur Saison mit Folgepaket für die Spur (TV-11).

### DS-1 Datenstand der Schutzgebiete
- **Status:** offen
- **Auftrag:** `data/protected_areas_alps.geojson` hat kein Erstellungsdatum; der Datenstatus (seit UX12 unsichtbarer Block für Screenreader und Tests) kann für Schutzgebiete keinen Stand nennen. `scripts/build_geojson.py` soll ein Feld `generated` (UTC, ISO 8601) schreiben, die App zeigt es wie bei Sperrungen und Lawinenlage.
- **Abnahme:** `python scripts/test_build_geojson.py` und `scripts/test_status_bar_logic.html` erweitert und grün; DATENQUELLEN nachgezogen. Die Datei selbst erneuert der Workflow `update-protected-areas.yml` (manuell auslösen).
- **Dateien:** `scripts/build_geojson.py`, `js/protected_areas.js`, `js/status_bar.js`, Tests

### PUB-1 Vorbehalte vor einer breiten Veröffentlichung (Nutzer)
- **Status:** offen
- **Auftrag:** Der Nutzer verwendet das Produkt derzeit nur privat (E27); das Paket ist deshalb keine Voraussetzung für die Entwicklung, aber für jede Weitergabe des Links, Bewerbung oder Veröffentlichung. Die Seite ist über GitHub Pages öffentlich erreichbar. Vor einer Bewerbung oder breiten Veröffentlichung klären: Rückfrage bei Freemap; Namensnennung von Digitize the Planet auch für Schutzgebiete in der Fußzeile; Lizenz der Österreich-Sammeldatei der Lawinenlage; Lizenz abgeleiteter Höhendarstellungen (Hangneigung, Schatten); BEV-Lizenz (AT-1); Nutzungsbedingungen von OpenTopography; Last auf dem Community-Server brouter.de (eigene BRouter-Instanz als Option); Lizenz der Schutzgebietsdaten von Digitize the Planet (Nutzungsbedingungen, Veröffentlichung, Kartenintegration); nicht kommerzielle Nutzung für Open-Meteo und GeoSphere bestätigen; Wortlaut der Quellenangaben für swisstopo und Copernicus („Contains modified …“) übernehmen; Lizenzdatei von Leaflet (BSD-2-Clause) nach `vendor/leaflet/` legen; Eintrag in die SLF-Mailingliste „Avalanche Bulletin“ (data@slf.ch); Lizenzangabe von Meteostat, falls die Quelle genutzt wird. **Neu für den Tourverlauf:** Lizenz der gewählten Land-Cover- und Baumhöhen-Quelle (RI15a), Lizenz von Natural Earth für die Österreich-Grenze (TV-16, Gemeingut, zur Kontrolle), Open-Meteo-Parameter und Trennmodell der Strahlung im Rahmen der nicht kommerziellen Nutzung. **Neu (10.12.2026):** Namensnennung der über Mapterhorn genutzten Höhenquellen (BEV und Länder, CC BY 4.0; Mapterhorn selbst vergibt keine eigene Lizenz, freiwillige Nennung erwünscht) und Lizenz abgeleiteter Darstellungen daraus; Bedingungen des Copernicus Data Space Ecosystem, falls SNOW-1 einen Zugang wählt. **Reihenfolge:** Die Punkte, die Österreich betreffen (Sammeldatei, BEV, Open-Meteo und GeoSphere, Schutzgebietsdaten, Land Cover), zuerst.
- **Abnahme:** Je Punkt Antwort oder Entscheidung mit Datum in DATENQUELLEN; Fußzeile angepasst; Folgepakete eingetragen.

### TV-3 Gemeinsames Streckenraster und geteilter Geländeabruf
- **Status:** offen
- **Abhängig von:** SUN-1 (gleiche Dateien)
- **Auftrag:** Heute holen Steigung (`routeSlope`) und Sonne (`routeAspect`) dieselben 3×3-Stützstellen alle 50 m getrennt und rechnen doppelt. Neu: ein Streckenraster (Konzept in TOURVERLAUF, Abschnitt 4.3) `js/route_grid_logic.js` (rein) und `js/route_grid.js` (Abruf und Zwischenspeicher je Routen-Signatur). Spalten je Probe: `km`, `lat`, `lon`, `ele` (Höhenmodell), `slope`, `aspect`, `flat`, `source`, `known`. Aufgebaut wird es einmal aus dem Ergebnis von `routeAspect`; der Steigungsblock und der Sonnenblock lesen daraus (kein zweiter `elevationsAlong`-Abruf). Wer zuerst „Steigung“ oder „Sonne“ anstößt, rechnet, der andere zeigt sofort. Eine Planänderung baut das Raster neu auf; Höhenkacheln kommen aus dem Zwischenspeicher von `js/dem.js`. Das Profil kann seine Höhen aus dem Raster beziehen, wenn die GPX-Datei keine hat (`profileSeries`, gekennzeichnet „Höhenmodell“). Regression: Neigung und Exposition bleiben je Probe gleich (Vergleich `routeAspect` gegen `routeSlope` an einer Fixture; weichen sie ab, steht die Ursache im Paket).
- **Abnahme:** Test, dass `elevationsAlong` bei Steigung und Sonne zusammen je Route genau einmal läuft; Regressionstest der Werte; `test_route_slope_*`, `test_route_aspect_logic`, `test_route_sun_*`, `test_routebar` grün; METHODEN (Hangneigung, Exposition) um „Gemeinsames Streckenraster“ ergänzt; TOURVERLAUF (Spaltenliste) nachgezogen.
- **Dateien:** neu `js/route_grid_logic.js`, `js/route_grid.js`, `scripts/test_route_grid_logic.html`; `js/route_aspect_logic.js`, `js/route_slope_logic.js`, `js/route_slope_view.js`, `js/route_sun_view.js`, `js/profile_logic.js`, `js/route.js`, `scripts/run_js_tests.py`

### CDSE-1 Konto beim Copernicus Data Space Ecosystem anlegen (Nutzer)
- **Status:** offen (der Nutzer legt das Konto an, Zusage vom 10.12.2026)
- **Auftrag:** Ein kostenloses Konto unter https://dataspace.copernicus.eu anlegen. Die Zugangsdaten kommen nie ins Repository, in Issues oder in Pull Requests. Für die Messung in SNOW-1 stellt der Nutzer sie lokal als Umgebungsvariablen bereit (`CDSE_USER`, `CDSE_PASSWORD`). Ein GitHub-Secret wird erst angelegt, wenn E32 einen Workflow wählt.
- **Abnahme:** Das Konto besteht, und ein Testabruf eines Tokens mit den lokalen Umgebungsvariablen gelingt. Der Nutzer meldet „CDSE-1 erledigt“; danach ist SNOW-1 frei.

### SNOW-1 Satellitenschnee aus Copernicus: Zugang und Entscheidungsvorlage (Spike)
- **Status:** offen
- **Abhängig von:** CDSE-1 (Nutzer: Konto beim Copernicus Data Space Ecosystem)
- **Herkunft:** Übernommen aus „Zurückgestellt“ (Schneebedeckung entlang der Route, Vorbild Miraneve: Sentinel-2 für Schnee, Sentinel-1 für Nassschnee; TOURVERLAUF, Abschnitt 2). Voraussetzung dort war eine Recherche zu Quelle, Auflösung, Lizenz und Abruf ohne Backend; die Recherche vom 10.12.2026 ergab:
  - **Quelle:** Der Copernicus Land Monitoring Service liefert „High Resolution Snow & Ice“ für Europa: FSC (Anteil der Schneebedeckung, 20 m, täglich aus Sentinel-2, nur bei wolkenfreier Aufnahme), GFSC (lückengefüllt, 60 m, täglich aus Sentinel-1 und -2, Fenster von 7 Tagen laut Produktname `P7D`), SWS und WDS (nasser oder trockener Schnee, 60 m, täglich aus Sentinel-1, Hochgebirge) und Schneephänologie (jährlich).
  - **Katalog:** Der OData-Katalog des Copernicus Data Space Ecosystem ist mit CORS abrufbar. Für Innsbruck (Kachel T32TPT) gab es am 10.12.2026 FSC vom 08.12. und GFSC vom 09.12.2026.
  - **Download:** Er verlangt ein Token („401 Token not found“). Ein Abruf direkt aus dem Browser ohne Konto scheidet damit aus.
  - **Kartendienst:** Der frühere Dienst `wms.cryo.land.copernicus.eu` antwortete am 10.12.2026 mit 503.
- **Auftrag:** Eine Entscheidungsvorlage für die Spur „Schnee (Satellit)“ im Tourverlauf vorbereiten. Sie ist eine Beobachtung mit Aufnahmedatum, keine Prognose; das Nicht-Ziel „Prognosen der Schneeverhältnisse“ bleibt. Der Agent entscheidet nicht.
  - (a) **Zugang:**
    - Option 1: Abruf in einem GitHub-Workflow mit einem Konto als Secret, wie bei der Lawinenlage. Zu messen sind Zuschnitt auf Österreich, Format für den Browser, Größe je Tag, Wachstum des Repositorys und der Widerspruch zu E8 („keine vorberechneten Kacheln im Repository“).
    - Option 2: öffentlicher Kartendienst mit CORS, falls einer erreichbar wird (WMS oder WMTS des Copernicus-Landdienstes, Sentinel Hub OGC mit Konto und Kontingent).
    - Option 3: nicht umsetzen.
  - (b) **Aktualität:** Über mindestens 7 Tage messen, ohne Konto aus dem Katalog: Abstand von der Aufnahme bis zur Verfügbarkeit, Anteil der Tage mit FSC je Kachel in Österreich (Wolken), Größe je Produkt und Kachel.
  - (c) **Inhalt:** mit dem Konto aus CDSE-1 Produkte herunterladen und Klassen und Kennwerte prüfen (`NoData`, Wolke, Wald: Schnee am Boden gegen Schnee auf den Kronen). Dafür an 10 Stellen in Österreich mit gemessenen Schneehöhen von Stationen vergleichen (Quelle und Lizenz festhalten). Die Zugangsdaten liest das Wegwerf-Skript nur aus den Umgebungsvariablen und schreibt sie nirgends hin.
  - (d) **Darstellung und Grenzen:** Aufnahmedatum je Abschnitt, „lückengefüllt“ bei GFSC, Wald, 20 bzw. 60 m Auflösung. Nassschnee steht nur als Messwert ohne Lawinenaussage da; die Lawinenlage bleibt die Quelle für die Lawinengefahr.
- **Abnahme:** DATENQUELLEN mit dem Abschnitt „Satellitenschnee (Copernicus HR-S&I)“ (Produkte, Abrufwege, Messung aus (b), Lizenz und Namensnennung, Ergebnis aus (c)). Entscheidungsvorlage E32 in der Entscheidungstabelle mit dem Status „vorgeschlagen“ (Optionen mit Belegen). Folgepaket „Spur Schnee“ (abhängig von E32 und TV-9) eingetragen. Kein Code in der App; Wegwerf-Skripte gelöscht.

### TV-2 Zeitwahl „Wann gehst du?“ und Sonne zur Tourzeit
- **Status:** offen
- **Abhängig von:** TV-1, TV-3
- **Auftrag:** Block „Wann gehst du?“ im Routenmenü: Datum, Startzeit, Tempo (aufklappbar: die drei Werte und ein Gesamtfaktor frei einstellbar, Voreinstellung Alpenverein, „Zurücksetzen“), abgeleitete Zeiten (Ankunft am höchsten Punkt, Ende), Hinweis „Annahme, keine Prognose“. Zustand in `js/tour_state.js` (nur Sitzung, nichts im Browserspeicher, E8; Ereignis `change`). Der Sonnenblock rechnet den Zustand je Probe zur **Uhrzeit des Kilometers** (`etaAt`) statt zu einem Zeitpunkt für die ganze Route (`sunFromAspect` mit Option `etaAt`); die feste Uhrzeit und das Zeitfenster aus E17 bleiben als zweite Betriebsart, solange es keine Startzeit gibt. Der Kartenlayer Sonne und Schatten Schweiz behält seine eigene Zeitwahl (E21). Änderung von Startzeit oder Tempo rechnet ohne Abruf neu. E17 gilt ab diesem Paket nur noch für die feste Uhrzeit und den Kartenlayer; METHODEN und Hinweistexte entsprechend.
- **Abnahme:** `scripts/test_tour_state.html` und `test_tour_input_view.html`; `test_route_sun_logic.html` und `test_route_sun_view.html` erweitert (Route von Nord nach Süd: Zustand folgt der Uhrzeit des Kilometers); `test_routebar.html` für die Anordnung; hell, dunkel, mobil 390 und 320 px, Touch-Ziele 44 px; STYLEGUIDE ergänzt; Screenshots im Pull Request.
- **Dateien:** neu `js/tour_state.js`, `js/tour_input_view.js`, `js/tour_input_view_logic.js`, drei Testseiten; `js/route.js`, `js/route_sun_logic.js`, `js/route_sun_view.js`, `js/route_sun_view_logic.js`, `app.html`, `style.css`, `scripts/run_js_tests.py`

### TV-4 Stündliches Wetter zur Tourzeit
- **Status:** offen
- **Abhängig von:** TV-1
- **Auftrag:** `js/weather_api.js` um stündliche Reihen für den Tourtag erweitern (`start_date`, `end_date`, Zeitzone Europe/Vienna): `temperature_2m`, `apparent_temperature`, `precipitation`, `snowfall`, `cloud_cover`, `cloud_cover_low`, `wind_speed_10m`, `wind_gusts_10m`, `weather_code`, `direct_normal_irradiance`, `diffuse_radiation`, `shortwave_radiation`, `freezing_level_height` (beim GeoSphere-Modell aus dem Standardmodell mit Quellenangabe, Lösung aus WX-1), `uv_index` und `uv_index_clear_sky` (Verfügbarkeit je Modell prüfen; fehlt sie beim GeoSphere-Modell, Wert des Standardmodells mit Quellenangabe), `is_day`. Stützpunkte: Start, Ziel, höchster Punkt und weitere, sodass zwischen zwei Punkten höchstens etwa 5 km oder 400 Höhenmeter liegen, höchstens 10, gerundet auf 2 Nachkommastellen, eine Abfrage. Neue reine Logik `js/route_weather_hourly_logic.js`: Wert zur Uhrzeit (lineare Zeitinterpolation; die Strahlung ist das Mittel der vorangehenden Stunde, Zuordnung beachten) und an einem Kilometer (lineare Interpolation zwischen Stützpunkten, als Annahme in METHODEN), Modellhöhe und Routenhöhe je Punkt nebeneinander, **Prüfung der Höhenumrechnung (E26):** Messung, ob der Open-Meteo-Parameter `elevation` Temperatur und Folgewerte auf Routenhöhe verlässlich umrechnet: Vergleich an mindestens 3 Stützpunkten in Österreich mit unterschiedlicher Höhe (Tal, Mittelhang, Gipfelbereich) gegen gemessene Werte einer Bergstation (Messstationen von GeoSphere oder der Länder; Quelle und Lizenz in DATENQUELLEN) und gegen den Wert ohne Umrechnung. Nur wenn die Umrechnung nachweislich näher an der Messung liegt, wird sie gezeigt, und zwar gekennzeichnet; sonst bleiben Modellwerte mit Höhenangabe. **Datenfenster** `weatherWindow(date)`: rückwärts bis 92 Tage, vorwärts bis 16 Tage, Quelle je Stunde (C-LAEF für etwa 60 Stunden, danach das Standardmodell mit gröberem Gitter); außerhalb „Wetter für diesen Tag nicht verfügbar“, nie Klimawerte. Der bestehende Block „Wetter entlang der Route“ zeigt bei gesetzter Tourzeit den Wert zur Ankunftszeit am Stützpunkt statt „jetzt“. Das Modell steht in der Quellenzeile (Teil von WX-1). Der Datenschutzhinweis nennt zusätzlich das Datum der Tour.
- **Abnahme:** Tests mit gespeicherten Antworten ohne Netz (`scripts/test_route_weather_hourly_logic.html`, `test_route_weather.html` erweitert): Stützpunktwahl, Interpolation, Datenfenster, Rückfall, fehlende Werte als `null`; DATENQUELLEN (stündliche Felder, Grenzen, Antwortgröße bei 10 Punkten und 24 Stunden gemessen, Ergebnis der Höhenprüfung mit Zahlen, Verfügbarkeit des UV-Index) und METHODEN (Abschnitt „Wetter zur Tourzeit“) aktualisiert.
- **Dateien:** `js/weather_api.js`, `js/route_weather.js`, `js/route_weather_logic.js`, `js/route_weather_view.js`, neu `js/route_weather_hourly_logic.js`, Tests

### RI16 Befundmodell (mit Zeitbezug)
- **Status:** offen
- **Abhängig von:** TV-1
- **Auftrag:** Gemeinsames Schema `Finding` (Schemaversion `mountain-radar/finding/1`): `id`, `module` (`protected_area`, `closure`, `avalanche`, `weather`, `terrain`, `sun`, `coincidence`), `lane` (Kennung der Spur oder `null`), `severity` (`info`, `hinweis`, `beachten`; keine Zahlen, E9), `fromKm`, `toKm`, **`fromTime`, `toTime`** (UTC-Millisekunden oder `null`, aus `etaAt`), `title`, `explanation`, `facts[]` (Werte mit Einheit und Quelle), `evidence`, `source` (Name, URL, Stand), `limits`. Adapter für „Entlang der Route“, Lawinenlage, Wetter, Steigung und Sonne, ohne die Analysemodule zu ändern; die Befund-Zusammenfassung wird daraus gespeist.
- **Abnahme:** Reine Logik mit Testseite; jeder Adapter getestet; Schema in ALPINE_RISK_ENGINE dokumentiert; Befund-Zusammenfassung unverändert sichtbar (Tests grün).
- **Dateien:** neu `js/finding_logic.js`, `scripts/test_finding_logic.html`; `js/route_summary_logic.js`, `docs/ALPINE_RISK_ENGINE.md`, `scripts/run_js_tests.py`

### TV-7 Lawinenlage zur Tourzeit
- **Status:** offen
- **Abhängig von:** TV-1, TV-3
- **Auftrag:** (a) **Gültigkeit für das Datum:** Der Bericht gilt für sein Gültigkeitsfenster; Zustände `validForDate`, `outsideValidity` („Bericht gilt von … bis …“), `noBulletin`; der heutige Bericht wird nie für ein anderes Datum als gültig dargestellt. (b) **Tageszeit:** `earlier` und `later` stehen neben der Uhrzeit des Abschnitts („später am Tag: Stufe 3, Nassschnee; Abschnitt km 6 bis 8, etwa 11:30 bis 12:10“); es wird keine Uhrzeit für „früher“ oder „später“ erfunden. (c) **Gegenüberstellung** je Probe (Auftrag aus RI14b): Exposition und Höhe des Geländes neben den Expositionen und Höhenbereichen der Lawinenprobleme („Hang exponiert NO auf 2.350 m; Bericht nennt N, NO, O über 2.200 m“) ohne Schlussfolgerung; Waldgrenze ohne Zahl bleibt „unsicher“; die Neigung wird nicht als Lawinenaussage verwendet; Höhe aus dem Höhenmodell, Unsicherheit wie bisher.
- **Abnahme:** Tests mit archivierten Berichten als Fixture (`data/avalanche/`): alle Zustände, Mehrfachprobleme, Tageszeiten, Waldgrenze; Wortwahl ohne Bewertung; METHODEN (Lawinenlage entlang der Route) aktualisiert; Quelle und Stand je Aussage.
- **Dateien:** neu `js/route_avalanche_time_logic.js`, `scripts/test_route_avalanche_time_logic.html`; `js/route_avalanche_logic.js`, `js/route_avalanche.js`, `js/route_avalanche_view.js`, `js/route_avalanche_view_logic.js`, `scripts/run_js_tests.py`

### AT-3 Österreichische Höhenquelle in der Routenanalyse
- **Status:** offen
- **Abhängig von:** AT-1 (Schwelle bestanden), TV-3
- **Auftrag:** Routen in Österreich nutzen die in AT-1 freigegebene Quelle (Mapterhorn mit BEV 1 m, Zoomstufe und Fenster aus AT-1) statt Copernicus GLO-30. Quellenkette: Mapterhorn, Copernicus, Terrain Tiles (E7 für Österreich nachgezogen). Mapterhorn liefert Terrarium-Kacheln wie die Terrain Tiles, aber als WebP mit 512 px; `js/dem.js` und `js/dem_logic.js` bekommen dafür Adresse, Kachelgröße, Zoomstufe und WebP-Dekodierung (ohne Farbumrechnung, AT-1). Die Quelle steht je Probe im Streckenraster und je Abschnitt in der Anzeige (Quelle, Auflösung, Fenster); die Datenschutzhinweise (`PRIVACY_NOTE`) nennen Mapterhorn. Die Freigabeschwelle von HN-1 wird für die Routenanalyse in Österreich wiederholt; besteht die Quelle nicht, bleibt der Hinweis „Hangneigung wird ab 30° unterschätzt“ und AT-3 wird auf „blockiert“ gesetzt.
- **Abnahme:** Messung mit Zahlen in METHODEN; Tests mit Fixtures (gespeicherte WebP-Kacheln, ohne Netz) und Prüfpunkten; Quelle je Abschnitt sichtbar; DATENQUELLEN, E7 und die Fußzeile (Namensnennung der genutzten Quellen nach `attribution.json`, Lizenzwortlaut) aktualisiert.
- **Dateien:** `js/dem.js`, `js/dem_logic.js`, `js/route_grid.js`, `js/route_slope_view_logic.js`, `js/route_sun_view_logic.js`, `app.html` (Fußzeile), Tests

### RI15h-a Bergschatten: Machbarkeit und Referenz (Spike)
- **Status:** offen
- **Abhängig von:** TV-3, SUN-1
- **Auftrag:** Messen, ob und wie ein Horizont je Probe im Browser machbar ist. Fragen: Suchradius (10, 20, 30 km), Höhenraster im Umkreis (GLO-30 mit 30 m gegen die gröberen Zoomstufen von Mapterhorn: Zoom 10 bis 12 mit etwa 52, 26 und 13 m je Pixel auf 47° Breite, Kacheln zu 512 px, freigegeben in AT-1), Azimutschritt (5°), Probenabstand für den Horizont (alle 250 m statt 50 m, dazwischen interpolieren), Zahl und Größe der Kacheln je Route, Rechenzeit auf Desktop und Handy, Wirkung von Gelände- gegen Oberflächenmodell (Mapterhorn ist ein Geländemodell ohne Bäume, Copernicus ein Oberflächenmodell; Bäume am Talrand gehören nach E25 zur Ursache Wald, nicht zum Bergschatten). Referenz: Horizontprofil an mindestens 8 Orten in Österreich aus PVGIS (JRC; Ergebnis aus SUN-1: erreichbar, aber **ohne CORS**, also nur außerhalb des Browsers für die Messung nutzbar; Lizenz nicht abschließend geprüft; die acht Orte und die Werte stehen in METHODEN, „Messung gegen eine Referenz“) oder, falls nicht nutzbar, Beobachtungen und Fotos aus SUN-1 oder vom Nutzer, falls vorhanden; gibt es keine Referenz, wird das Paket blockiert und die Frage gestellt. Entscheidungsvorlage: Radius, Raster, Quelle, Worker nötig (TV-15).
- **Abnahme:** Zahlen mit Datum und Methode in METHODEN (Abschnitt „Bergschatten, Messung“) und DATENQUELLEN; Freigabeschwelle endgültig festgelegt (Vorschlag: Horizontwinkel weicht bei 90 % der Azimute um höchstens 2° von der Referenz ab; die Besonnungsdauer-Schwelle aus SUN-1 steht in METHODEN: mindestens 20 von 24 Werten auf 60 Minuten; der Horizont des 30-m-Modells erreicht sie, seine mittlere Abweichung liegt an 5 von 8 Orten bei höchstens 2°); Empfehlung für RI15h-b; Messseite `scripts/spike_horizont.html` nur solange das Paket dauert.

### RI15b–RI15c Geländebedeckung: Zugriff und Abschnitte
- **Status:** offen
- **Abhängig von:** RI15a, TV-3
- **Auftrag:** RI15b Zugriff `js/landcover.js` (`coverAt`, `coversAlong`; nächster Pixel, NoData = unbekannt; Baumbedeckung und Baumhöhe, wenn die Quelle sie liefert) und Spalte `cover` im Streckenraster; RI15c Abschnitte und Anteile je Gruppe entlang der Route (Mindestlänge 50 m). Je Teil ein Pull Request.
- **Abnahme:** je Teil Tests, Namensnennung in der Fußzeile, Eintrag im Datenstatus, METHODEN ergänzt.
- **Dateien:** neu `js/landcover.js`, `js/landcover_logic.js`, `scripts/test_landcover.html`; `js/route_grid.js`, `scripts/run_js_tests.py`

### LA-2 Lawinenlage Österreich (alle Bundesländer)
- **Status:** offen
- **Auftrag:** Die Quelle `oesterreich` (Sammeldatei von lawinen-warnung.eu für Salzburg, Steiermark, Oberösterreich, Vorarlberg) ist in `scripts/avalanche_sources.py` registriert, fehlt aber in `data/avalanche/index.json`. Ursache klären (Diagnose mit `scripts/probe_austria.py` bzw. Workflow `probe-avalanche-urls.yml`), den Lizenzstatus in DATENQUELLEN festhalten (für die private Nutzung kein Blocker, E27), dann aufnehmen oder entfernen. **Ziel für den Österreich-Fokus (E21):** jedes Bundesland mit Lawinenwarndienst ist abgedeckt oder die Lücke ist benannt; **Niederösterreich** wird geprüft und, wenn die Quelle es hergibt, aufgenommen (aus „Zurückgestellt“ übernommen). Gültigkeitsfenster und Tageszeiten (`validFrom`, `validUntil`, `period`) müssen im Datenmodell für jede Quelle vorliegen (Voraussetzung für TV-7).
- **Abnahme:** Quelle liefert Regionen und erscheint in Karte, Popup und Datenstatus, oder sie ist mit Begründung entfernt; Tabelle „Bundesland, Warndienst, Quelle, Stand“ in DATENQUELLEN; `python scripts/test_avalanche_austria.py` grün; DATENQUELLEN, AVALANCHE_ARCHITECTURE und Fußzeile aktuell; Plattform-Landkarte nennt die abgedeckten Bundesländer.
- **Dateien:** `scripts/avalanche_providers.py`, `scripts/avalanche_sources.py`, `scripts/fetch_avalanche.py`, Tests

### RI18 Tour-Engine: Orchestrierung der Analysemodule
- **Status:** offen
- **Abhängig von:** TV-3, RI16
- **Auftrag:** `js/route_engine.js` mit Modulregister (ein neues Modul ist eine Datei und eine Zeile), Abhängigkeiten zwischen Modulen (Gelände vor Sonne, Wetter vor Strahlung), einheitlichem Zustand je Modul (`idle`, `loading`, `ready`, `failed`, `unavailable` mit Grund; heute hat jeder Block eigene Zustandsnamen), Ausfall als „nicht ausgewertet“, Abbruch beim Wechsel der Route, Ereignis bei Zeitwechsel (nur zeitabhängige Teile rechnen neu, TOURVERLAUF 4.3) und Besitz des Streckenrasters. Die bestehenden Blöcke melden sich an und bleiben unverändert. Ersetzt die feste Aufrufreihenfolge in `applyBlocks` (`js/route.js`).
- **Abnahme:** `scripts/test_route_engine.html` mit Attrappen-Modulen (Abhängigkeit, Ausfall, Abbruch, Zeitwechsel); bestehende Routenblöcke unverändert (Tests grün).
- **Dateien:** neu `js/route_engine.js`, `scripts/test_route_engine.html`; `js/route.js`, `scripts/run_js_tests.py`

### RI15h-b Bergschatten (Umsetzung)
- **Status:** offen
- **Abhängig von:** RI15h-a (Schwelle bestanden)
- **Auftrag:** `js/horizon_logic.js` (rein): Horizontwinkel je Azimut aus einem Höhenraster, Strahlmarsch mit Erdkrümmung, Interpolation zwischen Proben, Himmelsöffnung (Näherung für die diffuse Strahlung in TV-6). `js/route_horizon.js` (Abruf der Höhenfenster um die Route, Zwischenspeicher). Der Besonnungstag je Probe (`slopeSunDay`) bekommt den Horizont als Eingang; neuer Zustand `terrainShade` (Bergschatten) neben Eigenschatten; das Pflichtfeld `horizon: 'none'` wird durch Quelle und Radius ersetzt, der Hinweis `HINT` entsprechend. In der bestehenden Sonnenansicht erscheint der Zustand „Bergschatten“ mit Legende.
- **Abnahme:** Tests mit synthetischem Gelände (Kegel, Wand, Tal) mit bekannter Geometrie; Sonnenaufgang im Tal später als auf dem Hang; Rechenzeit gemessen und innerhalb der Grenze aus RI15h-a; METHODEN (Grenzen, Hinweistext) aktualisiert; hell, dunkel; Kontrast AA.
- **Dateien:** neu `js/horizon_logic.js`, `js/route_horizon.js`, `scripts/test_horizon_logic.html`; `js/slope_sun_logic.js`, `js/route_sun_logic.js`, `js/route_sun_view_logic.js`, `style.css`, `scripts/run_js_tests.py`

### RI15k Waldbeschattung
- **Status:** offen
- **Abhängig von:** RI15b–RI15c
- **Auftrag:** `js/canopy_shade_logic.js` (rein): Je Probe und Uhrzeit Zustand `canopyShade` („Wald kann beschatten“), wenn die Probe in Baumbedeckung liegt und die Baumfläche in Sonnenrichtung mindestens `Baumhöhe / tan(Sonnenhöhe)` weit reicht (Strahl über das Land-Cover-Raster, 10-m-Pixel). Ausgabe mit Baumbedeckung, Baumhöhe und Quelle, **nicht** als Ja/Nein-Schatten. Grenzen im Text: Kronendichte, Laubzustand (Lärche und Laubwald im Winter) und Lichtungen unter 10 m (der Weg selbst) sind nicht bekannt. Schwellen (Mindestbedeckung, Mindesthöhe) als benannte Konstanten, Startwerte ohne Messgrundlage, in SUN-1 und TV-18 zu prüfen.
- **Abnahme:** Tests mit synthetischem Wald (Waldrand zur Sonne, Lichtung, niedrige Sonne, hohe Sonne); mindestens 5 echte Stellen als Fixture; METHODEN neuer Abschnitt „Waldbeschattung“ mit Formel, Konstanten und Hinweistext; Legende; Kontrast AA.
- **Dateien:** neu `js/canopy_shade_logic.js`, `scripts/test_canopy_shade_logic.html`; `js/landcover.js`, `scripts/run_js_tests.py`

### TV-5 Beschattungsmodell zusammenführen
- **Status:** offen
- **Abhängig von:** TV-2, RI15h-b, RI15k
- **Auftrag:** `js/shade_model_logic.js`: je Probe und Uhrzeit genau ein Zustand mit Ursache (TOURVERLAUF, Abschnitt 4.6): `sun`, `selfShade`, `terrainShade`, `canopyShade`, `night`, `unknown`; treffen mehrere Ursachen zu, nennt `causes[]` alle, die Darstellungsfarbe folgt einer festen Reihenfolge (Nacht, Eigenschatten, Bergschatten, Wald, Sonne). Aggregation je 50-m-Probe, Streckenstücke ab 100 m; die 500-m-Abschnitte und die Schwellen 80 % und 20 % entfallen. Besonnungszeiträume je Probe („ab 10:40 Sonne bis 15:20“) bleiben. Ersetzt die Zustandslogik in `route_sun_logic.js` und `route_sun_view_logic.js`; Palette `--mr-sunshade-*` erweitert (nicht die Lawinen- oder Neigungsfarben); Pflichtfelder: `horizon` und `canopy` mit Quelle, `clouds: 'none'` bleibt (Bewölkung ist eine eigene Spur). Vergleich der Orte aus SUN-1 vor und nach dem Paket.
- **Abnahme:** Tests für alle Zustände und Mehrfachursachen; Regressionstests; `test_route_sun_*` angepasst; Tabelle „vorher und nachher“ für die Orte aus SUN-1 in METHODEN (Abweichung zur Beobachtung kleiner als vorher, sonst Ursache genannt); Rechenzeit gemessen; hell, dunkel; Kontrast AA; METHODEN (Sonne und Schatten) neu gefasst, `HINT` und `METHOD_TEXT` aktualisiert.
- **Dateien:** neu `js/shade_model_logic.js`, `scripts/test_shade_model_logic.html`; `js/route_sun_logic.js`, `js/route_sun_view_logic.js`, `js/route_sun_view.js`, `js/elevation_profile.js`, `style.css`

### TV-8 Spur-Vertrag und Verlaufsdiagramm (Logik)
- **Status:** offen
- **Abhängig von:** TV-1, TV-3, RI18
- **Auftrag:** Reine Logik für das Diagramm ohne DOM: `js/tour_lanes.js` (Spur-Vertrag nach TOURVERLAUF, Abschnitt 4.4, `registerLane`, Zustände `idle/loading/ready/failed/unavailable` mit Grund) und `js/tour_chart_logic.js` (Achsen: Kilometer und Uhrzeit aus `etaAt`, Ticks zur vollen Stunde; Dezimierung nach Pixelspalten wie `profile_logic.js`; Zeigerlogik Kilometer, Pixel und Zeit; Tastatur wie `profile_logic.js`, Pfeile, Bild, Pos1/Ende, zusätzlich Sprung um eine Stunde; `valueAt(km, timeMs)` je Spur; Textalternative als Tabelle nach Kilometer). Der Vertrag wird so gebaut, dass Faktoren sich als eigene Dateien anmelden und die Ansicht keine Faktoren kennt.
- **Abnahme:** `scripts/test_tour_chart_logic.html` mit mindestens 30 Prüfungen, mit Attrappen-Spuren aller Arten (`class`, `value`, `marker`, `range`) und allen Zuständen; ein Test prüft die Pflichtfelder gegen die Tabelle in TOURVERLAUF (Vertrag und Dokument stimmen überein); Eintrag in `PAGES`.
- **Dateien:** neu `js/tour_lanes.js`, `js/tour_chart_logic.js`, `scripts/test_tour_chart_logic.html`; `scripts/run_js_tests.py`, `docs/TOURVERLAUF.md`

### TV-6 Strahlung und UV-Index auf den Hang (Logik)
- **Status:** offen
- **Abhängig von:** TV-4, TV-5
- **Auftrag:** `js/irradiance_logic.js` (rein): direkte Einstrahlung auf die Hangfläche = `direct_normal_irradiance × cos(Einfallswinkel)`, wenn der Zustand `sun` ist, sonst 0; bei `canopyShade` unbestimmt und so gekennzeichnet (nicht skaliert); diffuse Einstrahlung = `diffuse_radiation × Himmelsöffnung` (aus dem Horizont, Näherung isotrop); Ausgabe als Zahl in W/m², Quelle und Hinweis „Modellwert für die Hangfläche; direkte Strahlung bei Open-Meteo aus der Globalstrahlung des Modells abgeleitet“. Fehlt ein Eingang, ist der Wert `null`. **UV-Index** (E24): aus dem Modell (`uv_index`, bei klarem Himmel `uv_index_clear_sky`) als Zahl mit Quelle; Grenze im Text: Modellwert für eine horizontale Fläche auf Modellhöhe, Hangneigung und Höhenlage nicht eingerechnet. Kein Klassenwort („heiß“), keine Einstufung des UV-Index in Stufen, keine Schutzempfehlung und kein Hitzeindex (Empfehlungen: Zurückgestellt).
- **Abnahme:** `scripts/test_irradiance_logic.html`: senkrechter Einfall, Nordhang bei niedriger Sonne, Nacht, fehlende Eingänge, Bergschatten; Formeln und Grenzen in METHODEN.
- **Dateien:** neu `js/irradiance_logic.js`, `scripts/test_irradiance_logic.html`; `scripts/run_js_tests.py`, `docs/METHODEN.md`

### TV-9 Verlaufsdiagramm (Ansicht)
- **Status:** offen
- **Abhängig von:** TV-8
- **Auftrag:** `js/tour_chart.js` (SVG, ohne Bibliothek): Höhenprofil (aus `elevation_profile.js` übernommen, GPX-Höhen oder Höhenmodell, gekennzeichnet) mit Spuren darunter auf gemeinsamer Achse (Kilometer und Uhrzeit), Zeiger mit Maus, Touch und Tastatur synchron mit der Karte (`showPosition`), Schalter je Spur, Legenden einklappbar, Info-Knopf je Spur mit Quelle, Stand, Grenze. Erste Spuren (je eine Datei, angemeldet über den Vertrag): Neigung (4 Klassen), Exposition (8 Sektoren und „flach“, Hinweis „Oberflächenmodell, Grate unter etwa 60 m geglättet, keine Aussage über Lawinengefahr“), Sonne und Schatten (Zustände aus TV-5, bis dahin Eigenschatten). Die Bänder von `elevation_profile.js` entfallen. Darstellung: Palette `--mr-lane-*`, Muster und Beschriftung zusätzlich zur Farbe, Kontrast AA belegt, Textalternative als Tabelle; Hover und Tastatur zeigen Neigung und Exposition an der Stelle (Auftrag von RI15). Lawinen- und Warnfarben bleiben unverändert.
- **Abnahme:** `scripts/test_tour_chart.html` und `test_routebar.html`: Zeiger, Tastatur, Spurenschalter, Route ohne GPX-Höhen (Profil aus dem Höhenmodell), Spur im Zustand `unavailable` mit Grund; hell, dunkel, Desktop, klassisch, mobil 390 und 320 px; Touch-Ziele 44 px; STYLEGUIDE ergänzt; Screenshots im Pull Request.
- **Dateien:** neu `js/tour_chart.js`, `js/lane_terrain.js`, `js/lane_sun.js`, `scripts/test_tour_chart.html`; `js/elevation_profile.js`, `js/route.js`, `js/route_slope_view.js`, `js/route_sun_view.js`, `style.css`, `app.html`, `docs/STYLEGUIDE.md`, `scripts/run_js_tests.py`

### TV-15 Rechnen im Worker
- **Status:** offen
- **Abhängig von:** TV-5, PF-1
- **Auftrag:** Schwere Schritte (Horizont je Probe, Besonnungstag je Probe, Waldstrahl) laufen in einem Web Worker (ES-Modul-Worker, keine Bibliothek, E14) mit Fortschritt und Abbruch beim Wechsel der Route. Der Tagescache (TOURVERLAUF, Abschnitt 4.3) hält die Besonnungszeiträume je Datum; eine geänderte Startzeit oder ein geändertes Tempo schlägt nur nach. Behoben wird dabei, dass die Sonnenansicht heute bei jeder Eingabe den ganzen Sonnentag aller Proben neu rechnet (`recalc` in `js/route_sun_view.js`). Messung auf Desktop und Handy vor und nach dem Paket.
- **Abnahme:** Messwerte mit Datum und Gerät in METHODEN; Test, dass eine Änderung der Startzeit keine Neuberechnung des Tagescache auslöst und der Abbruch beim Routenwechsel wirkt; die Oberfläche bleibt während der Berechnung bedienbar (Fortschrittsanzeige).
- **Dateien:** neu `js/tour_worker.js`, `js/tour_worker_client.js`, Test; `js/route_sun_view.js`, `js/route_sun_logic.js`, `js/route_horizon.js`

### TV-10 Spuren Wetter und Strahlung
- **Status:** offen
- **Abhängig von:** TV-4, TV-6, TV-9
- **Auftrag:** Spuren (je eine Datei, über den Vertrag angemeldet): Temperatur und gefühlte Temperatur (Linien), Niederschlag und Schneefall (Balken), Bewölkung (Fläche), Wind und Böen (Linie), Strahlung auf den Hang (Linie in W/m², als Modellwert gekennzeichnet), UV-Index (Linie, als Modellwert gekennzeichnet), Nullgradgrenze als Linie im Höhenprofil, wenn vorhanden (WX-1). Werte gelten zur Uhrzeit der Probe; Quelle, Modell, Stand und Höhenangabe je Spur; vor dem Laden Zustand `idle` mit Aufforderung, bei Datum außerhalb des Fensters „Wetter für diesen Tag nicht verfügbar“. Keine Bewertungsklassen (E24).
- **Abnahme:** `scripts/test_lane_weather.html` (Werte an Zeigerstellen, Zustände, Datenfenster); Kontrast AA; hell, dunkel, mobil; STYLEGUIDE ergänzt.
- **Dateien:** neu `js/lane_weather.js`, `js/lane_radiation.js`, `js/lane_weather_logic.js`, `scripts/test_lane_weather.html`; `style.css`, `scripts/run_js_tests.py`

### TV-11 Spuren Schutzgebiete, Sperrungen, Lawinenlage
- **Status:** offen
- **Abhängig von:** TV-7, TV-9
- **Auftrag:** Spuren: Schutzgebiete (Bereiche nach Kategorie; Klick öffnet das Popup wie in „Entlang der Route“), Sperrungen und Hinweise (Bereiche und Marker), Lawinenlage (Stufe in Routenhöhe mit den offiziellen Lawinenfarben, Tageszeit, Gültigkeit, Zusatzzeile Gegenüberstellung aus TV-7). Saisonale oder zeitliche Hinweise der Schutzgebiete, soweit die Daten sie hergeben (AT-4). Die bestehenden Blöcke bleiben als Detailansicht (TV-14).
- **Abnahme:** `scripts/test_lane_context.html`, `test_lane_avalanche.html`: Zustände (`outsideValidity`, `noBulletin`, ohne Treffer nur mit geladenen Quellen), Wortwahl ohne Bewertung; Lawinenfarben unverändert; hell, dunkel, mobil; STYLEGUIDE ergänzt.
- **Dateien:** neu `js/lane_context.js`, `js/lane_avalanche.js`, zwei Testseiten; `style.css`, `scripts/run_js_tests.py`

### TV-12 „An dieser Stelle“ und Route einfärben
- **Status:** offen
- **Abhängig von:** TV-9
- **Auftrag:** Textblock „An dieser Stelle“ mit den Werten aller sichtbaren Spuren am Zeiger (Kilometer, Uhrzeit mit Annahme, Höhe, Neigung, Exposition, Sonnenzustand mit Ursache, Strahlung, Temperatur, Lawinenzeile, Schutzgebiet, Sperrung), zugleich Textalternative (`aria-live` bei Tastaturbedienung). Karte: Zeiger-Marker mit Uhrzeit, Stundenmarken auf der Route (Etikett am Kilometer der vollen Stunde ab einer Zoomstufe), „Route einfärben nach“ Neigung oder Sonne und Schatten (Streckenstücke zusammengefasst, Polylinien begrenzt), Klick auf die Route setzt den Zeiger (Rückkanal Karte zu Diagramm). Handy: kompakte Zeile unter dem Diagramm im Sheet.
- **Abnahme:** `scripts/test_tour_here.html`; Rückkanal und Einfärbung in `test_routebar.html`; Tastatur und Screenreader geprüft; hell, dunkel, mobil; STYLEGUIDE ergänzt.
- **Dateien:** neu `js/tour_here_view.js`, `js/tour_here_logic.js`, `scripts/test_tour_here.html`; `js/route.js`, `style.css`, `scripts/run_js_tests.py`

### TV-16 Abdeckung je Spur
- **Status:** offen
- **Abhängig von:** TV-9
- **Auftrag:** `js/coverage_logic.js` (rein): je Spur und Abschnitt `covered`, `outsideCoverage` oder `noData` anhand der Abdeckungsgebiete der Quellen (Modellgebiet des Wetters, Lawinenregionen, Höhenquelle) und einer vereinfachten Österreich-Grenze (`data/austria_outline.geojson`, Natural Earth Admin 0 im Gemeingut, auf unter 50 KB vereinfacht, Quelle in DATENQUELLEN). Anzeige: Spur schraffiert mit Grund statt leer; Hinweis in „Wann gehst du?“, wenn die Route ganz oder teilweise außerhalb Österreichs liegt („Der Tourverlauf ist für Österreich vollständig; hier fehlen: …“). Die Schweiz-Layer bleiben unverändert (E21).
- **Abnahme:** `scripts/test_coverage_logic.html` (Route in Österreich, außerhalb, grenzüberschreitend, an der Grenze); STYLEGUIDE (Schraffur); DATENQUELLEN.
- **Dateien:** neu `js/coverage_logic.js`, `data/austria_outline.geojson`, `scripts/test_coverage_logic.html`; `js/tour_chart.js`, `js/tour_input_view.js`, `scripts/run_js_tests.py`

### RI15d–RI15e Spur „Bewuchs“ und Kombination mit dem Gelände
- **Status:** offen
- **Abhängig von:** RI15b–RI15c, TV-9
- **Auftrag:** RI15d Spur „Bewuchs“ im Verlaufsdiagramm (Wald, Gebüsch, Wiese, Fels, Schnee und Eis, Wasser nach den Gruppen aus RI15a; eigene Datei `js/lane_cover.js`) mit Dauerhinweis „Landbedeckung aus Satellitendaten (Referenzjahr …, 10-m-Raster). Beschreibt die Oberfläche, keine Gefahr und keine Begehbarkeit.“; RI15e (optional) Bedeckung mit Neigung und Exposition kombinieren. Je Teil ein Pull Request.
- **Abnahme:** je Teil Tests, Palette im STYLEGUIDE, Kontrast AA, hell, dunkel, mobil.
- **Dateien:** neu `js/lane_cover.js`, `scripts/test_lane_cover.html`; `style.css`, `docs/STYLEGUIDE.md`, `scripts/run_js_tests.py`
### RI17 Befundliste „Worauf achten?“
- **Status:** offen
- **Abhängig von:** RI16, RI18, TV-9
- **Auftrag:** Befunde nach Kilometer **und Uhrzeit** sortiert mit Quelle und Stand; Klick springt zu Karte und Diagramm, Marker im Verlaufsdiagramm, Filter nach Spur oder Modul. Enthält die Streckenabschnitte in Worten und die Zusammentreffen aus TV-13. Kein Gesamtrisiko, keine Ampel, keine Empfehlung. Dauerhinweis wörtlich: „Informiert, entscheidet nicht. Ersetzt keine Tourenplanung vor Ort.“ Sie ersetzt die Befund-Zusammenfassung und ist auch unter 1200 px sichtbar.
- **Abnahme:** Alle ausgelieferten Befundtypen erscheinen; Tastatur und Screenreader geprüft; hell, dunkel, mobil; STYLEGUIDE ergänzt.
- **Dateien:** neu `js/finding_list.js`, `js/finding_list_logic.js`, `scripts/test_finding_list.html`; `js/route_summary.js` (entfällt oder wird ersetzt), `style.css`, `scripts/run_js_tests.py`

### RI19 Befunde aus dem Gelände
- **Status:** offen
- **Abhängig von:** TV-3, RI16
- **Auftrag:** Befunde aus Neigung und Exposition mit der Formulierung „Gelände steiler als …“ und der Quelle der Schwelle; Lawinenbericht nur als Gegenüberstellung (Gegenüberstellung selbst liefert TV-7).
- **Abnahme:** Tests; Formulierungen ohne Bewertung; METHODEN ergänzt.

### TV-13 Summen je Spur, Streckenabschnitte in Worten und Zusammentreffen
- **Status:** offen
- **Abhängig von:** RI16, TV-4, TV-5, TV-7, TV-8
- **Auftrag:** Drei reine Logikmodule nach E23. (a) `js/lane_summary_logic.js`, **Summen je Spur** nach dem Vorbild der Untergrund-Aufschlüsselung von Komoot: Strecke in km und Anteil je Klasse (Neigungsklassen, Exposition, Bewuchs, Sonne und Schatten je Ursache, Lawinenstufe, Schutzgebiet, Sperrung), auf 0,1 km gerundet; die Summe aller Klassen plus die unbekannte Strecke ergibt die Routenlänge, unbekannte Strecke und Strecke ohne Daten stehen getrennt; zeitabhängige Spuren gelten für Startzeit und Tempo (`etaAt`) und ändern sich mit dem Regler; je Spur zusätzlich der längste zusammenhängende Abschnitt je Klasse („längste Strecke in Sonne: 5,0 km von km 3,0 bis 8,0“). (b) `js/stretch_text_logic.js`, **Streckenabschnitte in Worten**: Die Route wird entlang der Spur Sonne und Schatten in Streckenstücke ab 100 m zerlegt; je Stück nennt der Text die übrigen Merkmale als Tatsachen (vorherrschende Neigungsklasse und die Strecke über 35° mit Kilometern, vorherrschende Exposition, Bewuchs, Schutzgebiet, Sperrung, Lawinenzeile, Uhrzeit von bis, Temperatur und Strahlung zur Uhrzeit als Zahl), zum Beispiel „km 2,0 bis 3,0 (1,0 km, etwa 09:40 bis 10:05): Wald kann beschatten, Hang 10° bis 20°“ und „km 3,0 bis 8,0 (5,0 km, etwa 10:05 bis 11:50): Sonne direkt, weder Berge noch Wald beschatten; ab km 5,4 Hang 38° nach Süd, 640 W/m²“. (c) `js/coincidence_logic.js`, **Zusammentreffen**: Regeltabelle `COINCIDENCE_RULES` (mindestens zwei auffällige Merkmale: Neigungsklasse, Exposition, Sonnenzustand, Wald, Lawinenproblem-Gegenüberstellung aus TV-7, Schutzgebiet, Sperrung); Schwellen nur aus belegten Quellen (Neigungsklassen aus METHODEN), Wetterwerte als Zahlen ohne Schwelle. Alle Aussagen aus (b) und (c) sind `Finding` (RI16, `module: 'coincidence'`, Stufe `info`) mit Quelle und Stand. Verboten: ein Gesamtwert über mehrere Faktoren, eine Ampel, eine Rangfolge, eine Empfehlung.
- **Abnahme:** Testseiten `scripts/test_lane_summary_logic.html`, `test_stretch_text_logic.html`, `test_coincidence_logic.html`: Klassensummen plus unbekannt gleich Routenlänge, Rundung, Zeitabhängigkeit (andere Startzeit ergibt eine andere Summe der Sonnenspur), eine Beispielroute „Wald, dann freie Fläche, dann steiler Südhang“ ergibt Sätze wie oben, Wortlistentest, dass keine Bewertungswörter („gefährlich“, „sicher“, „Achtung“, „Vorsicht“, „geeignet“) vorkommen; METHODEN (Abschnitt „Summen, Streckenabschnitte und Zusammentreffen“ mit Regeltabelle und Hinweistexten).
- **Dateien:** neu `js/lane_summary_logic.js`, `js/stretch_text_logic.js`, `js/coincidence_logic.js`, drei Testseiten; `js/finding_logic.js`, `scripts/run_js_tests.py`, `docs/METHODEN.md`

### TV-14 Neuordnung des Routenpanels zum Tourverlauf
- **Status:** offen
- **Abhängig von:** TV-10, TV-11, TV-12, TV-13, RI17
- **Auftrag:** Informationsarchitektur nach TOURVERLAUF, Abschnitt 5: Kopf (Name, Statistik, Tourzeit, **Aufschlüsselung** je gewählter Spur als Leiste mit Kilometern und Anteilen je Klasse wie bei Komoot, E23), „Wann gehst du?“, Verlaufsdiagramm, „An dieser Stelle“, Befunde („Worauf achten?“), „Details je Faktor“ (die bisherigen Blöcke Entlang der Route, Steigung, Sonne, Lawine, Wetter als einklappbare Abschnitte ohne eigene Zeitwahl und ohne doppelte Methodentexte; Methoden hinter dem Info-Knopf), Meine Routen. **Ein** Knopf „Tourverlauf berechnen“ statt mehrerer Knöpfe; der Datenschutzhinweis vor dem Abruf listet alle Außenkontakte (TOURVERLAUF 4.12), Spuren laden einzeln und zeigen ihren Zustand. Handy und klassisch: Sheet mit den Reitern „Verlauf“, „Befunde“, „Details“. Die Planer-Menüführung (UX13) und die Größenwahl des Vollbreiten-Panels bleiben erhalten; nach dem Abschluss einer Planung führt der Weg direkt zu „Wann gehst du?“.
- **Abnahme:** `test_routebar.html`, `test_layout.html`, `test_planner.html` angepasst und grün; Desktop 1440 und 1200 px, klassisch 1000 px, mobil 390 und 320 px; hell, dunkel; Tastaturreihenfolge und Screenreader; alle alten Blöcke funktionieren unverändert in „Details“; STYLEGUIDE und README (Funktionen) aktualisiert; Screenshots im Pull Request.
- **Dateien:** `app.html`, `style.css`, `js/route.js`, `js/route_bar.js`, `js/sheet.js`, `js/route_summary.js`, Tests, `docs/STYLEGUIDE.md`, `README.md`

### TV-17 Referenztouren in Österreich (Testdaten)
- **Status:** offen
- **Abhängig von:** TV-14
- **Auftrag:** Mindestens drei Touren als Testdaten: Tal und Wald, Hochgebirge, Skitourenroute im Winter. Liegen bis Paketbeginn keine Aufzeichnungen des Nutzers vor, plant der Agent die drei Touren selbst im Tourenplaner entlang realer Wege in Österreich (keine erfundenen Orte; Aufzeichnungen des Nutzers ersetzen sie später über ein kleines Folgepaket, Datenschutz entscheidet der Nutzer). GPX unter `scripts/fixtures/`, dazu gespeicherte Antworten von Höhenmodell, Wetter und Lawinenbericht als Fixtures. Golden-Test der ganzen Kette ohne Netz: Streckenraster, Tourzeit, Beschattung, Strahlung, Lawine, Befunde. Eine Live-Variante läuft nur im Live-Lauf (QA-1).
- **Abnahme:** `scripts/test_tour_pipeline.html` grün ohne Netz; erwartete Zustände je Referenztour dokumentiert; Fixtures nach [WORKFLOW.md](WORKFLOW.md) (keine temporären Dateien).
- **Dateien:** neu `scripts/fixtures/`, `scripts/test_tour_pipeline.html`; `scripts/run_js_tests.py`

### TV-18 Feldtest des Tourverlaufs (Nutzer)
- **Status:** offen
- **Abhängig von:** TV-14
- **Auftrag:** Zwei echte Touren gehen oder nachvollziehen und vergleichen: Uhrzeiten an Stellen mit Sonne und Schatten (Fotos mit Zeitstempel), Temperatur und Bewölkung, Passung des Lawinenberichts, Lesbarkeit auf dem Handy (Rechenzeit, Bedienung mit Handschuhen und Sonne), Verständlichkeit der Spuren. Jeder Befund und jeder Wunsch wird ein Paket; die Startwerte aus RI15k und TV-1 (Tempo) werden geprüft.
- **Abnahme:** Ergebnistabelle in METHODEN (Abschnitt Sonne und Schatten, Grenzen) mit Datum und Ort; Folgepakete eingetragen.

### RI-L2 Startseite um den Tourverlauf ergänzen
- **Status:** offen
- **Abhängig von:** TV-14
- **Auftrag:** Die Startseite (Block „Heute verfügbar“, Vision-Karten) beschreibt den Tourverlauf nach den Regeln unter „Produktregeln: Startseite“: nur ausgelieferte Funktionen, Österreich-Fokus benennen, keine Aussage über Außerösterreichisches als vollständig.
- **Abnahme:** `scripts/test_landing.html` um die neuen Aussagen ergänzt und grün; Vorschau beim Teilen geprüft (Nutzer).
- **Dateien:** `index.html`, `scripts/test_landing.html`

### DEMO-1 Demo-Ablauf mit Rückfall (Nutzer)
- **Status:** offen
- **Abhängig von:** TEST-1, TV-14
- **Auftrag:** Fester Ablauf für Vorführungen: Route planen oder laden, Startzeit angeben, Tourverlauf berechnen, Spuren und „An dieser Stelle“, Befunde, Startzeit verschieben („Was wäre, wenn“), Lawinenlage, Sperrungen, Layer; Rückfall mit Screenshots, falls Live-Daten ausfallen (Referenztouren aus TV-17 als Vorlage).
- **Abnahme:** Ablauf einmal vollständig durchgespielt; Quelle und Stand auf jeder gezeigten Zahl.

### RI-L Startseite an die ausgelieferten Funktionen anpassen
- **Status:** offen
- **Auftrag:** Der Block „Heute verfügbar“ auf `index.html` nennt Steigung und Sonne und Schatten entlang der Route, die Layer Hangneigung und Sonne und Schatten (nur Schweiz) und die Befund-Zusammenfassung noch nicht; die Vision-Karte „Terrain Intelligence“ beschreibt teils Vorhandenes als Ziel. Texte so anpassen, dass jede Aussage einer ausgelieferten Funktion entspricht (Regeln unter „Produktregeln: Startseite“).
- **Abnahme:** `scripts/test_landing.html` grün und um die neuen Aussagen ergänzt; keine Aussage über nicht vorhandene Funktionen; Vorschau beim Teilen nach dem Deploy mit einem Sharing-Debugger geprüft (Nutzer).
- **Dateien:** `index.html`, `scripts/test_landing.html`
- **Hinweis:** nach UX15 (gleiche Dateien `index.html`, `scripts/test_landing.html`).

### UX15 Hauptnavigation verschlanken („Tour planen“, „Mehr“)
- **Status:** offen
- **Auftrag:** Entscheidung E31 (08.12.2026) umsetzen. Die Navigation des durchgehenden Headers (Startseite und Anwendung identisch, UX14) wird auf vier Einträge verschlankt: **Karte**, **Tour planen**, **Wetter**, **Mehr**. „Tour planen“ startet den Tourenplaner: in der Anwendung derselbe Ablauf wie der Knopf „Route planen“ (läuft bereits eine Planung oder ist eine Route geladen, führt der Eintrag zum Routenpanel, statt eine neue Planung zu beginnen — eine laufende Planung wird nie ohne Nachfrage verworfen); auf der Startseite ein Link nach `app.html#planen`, der die Planung beim Laden startet (analog `app.html#wetter`). „Mehr“ ist ein Aufklappmenü mit den bisherigen Einträgen Alpine Risk Intelligence, Datenquellen, Über Mountain Radar; es funktioniert ohne JavaScript (`<details>`/`<summary>`, die Startseite bleibt skriptfrei), ist per Tastatur und Screenreader bedienbar, Touch-Ziele 44 px; in der Anwendung schließt es bei Klick außerhalb und mit Esc (kleines Skript dort erlaubt). Keine toten Links, keine neuen Funktionen, Hell und Dunkel über Tokens.
- **Abnahme:** `scripts/test_landing.html` (Navigation auf beiden Seiten gleich; die UX14-Prüfung auf die neuen Einträge angepasst) und `scripts/test_layout.html` grün; `app.html#planen` startet die Planung (Test in `test_planner.html`); hell, dunkel, Desktop, klassisch, mobil 390 und 320 px (Navigation bricht nicht um); STYLEGUIDE (Abschnitte Header und Navigation) nachgezogen; Screenshots im Pull Request.
- **Dateien:** `index.html`, `app.html`, `style.css`, `js/app.js` oder `js/weather_menu.js` (Menüverhalten), `js/route_bar.js` bzw. `js/planner.js` (Einstieg `#planen`), Tests
- **Hinweis:** nicht gleichzeitig mit RI-L (gleiche Datei `index.html`) und nicht gleichzeitig mit TV-14 (Routenpanel).

### TP-2 Routingprofile im Tourenplaner
- **Status:** offen
- **Auftrag:** Entscheidung E30 (08.12.2026) umsetzen. Der Tourenplaner nutzt fest das BRouter-Profil `hiking-mountain`; es bleibt als **Bergwandern** die Voreinstellung. Zusätzlich werden **Wandern**, **Skitour** und **Rad/MTB** angeboten, soweit brouter.de ein geeignetes öffentliches Profil hat: zuerst die verfügbaren Profile am Dienst erheben (Profilliste bzw. Dokumentation von brouter.de, Echtlauf mit `scripts/messung_tourenplaner.py`), je Zweck das passendste Profil wählen und die Zuordnung mit Beleg in METHODEN festhalten; gibt es für einen Zweck kein geeignetes Profil (erwartbar bei Skitour), entfällt der Eintrag und der Grund steht in METHODEN — kein eigenes Profil erfinden, kein eigener BRouter-Server. Auswahl im Planer als beschriftete Auswahl (Komponente nach STYLEGUIDE, Touch 44 px); das Profil wird in der Planung gespeichert (`mr:plan`) und in den Quellenzeilen genannt; gespeicherte Planungen ohne Profilangabe gelten als Bergwandern. Der Ersatzdienst OSRM kennt keine Profilwahl; das steht beim Rückfall in der Quellenzeile.
- **Abnahme:** Auswahl im Planer, Profil in GPX und „Weiter planen“ erhalten; `scripts/test_planner*.html` und `test_routing_api.html` erweitert; Echtlauf mit `scripts/messung_tourenplaner.py` je angebotenem Profil; Zuordnungstabelle (Zweck, BRouter-Profil, Beleg) in METHODEN; DATENQUELLEN aktualisiert; nicht verfügbare Zwecke mit Grund dokumentiert.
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

### WX-3 Quellenzeile der Befund-Zusammenfassung nennt das Wettermodell
- **Status:** offen
- **Abhängig von:** –
- **Auftrag:** In der Zusammenfassung der Routenanalyse (`js/route_summary_logic.js`, `SOURCE_NAMES.weather`) steht als Quelle des Wetters immer „Open-Meteo“, auch wenn die Werte vom GeoSphere-Modell C-LAEF kommen und die Nullgradgrenze aus dem Standardmodell (seit WX-1 nennen Wetterkarte, Punktinfo und „Wetter entlang der Route“ die Modelle). Die Zeile soll dieselbe Quellenzeile zeigen (`weatherSourceLine` aus `js/weather_api.js`), ohne neue Wertung. Aufgefallen bei WX-1; dort bewusst nicht geändert (nicht in den Dateien des Pakets).
- **Abnahme:** Die Zusammenfassung nennt je Wetter-Eintrag das gelieferte Modell wie die Wetterkarte; Test mit gespeicherten Ergebnissen (GeoSphere, Standardmodell, Rückfall); Tests grün.
- **Dateien:** `js/route_summary_logic.js`, `scripts/test_route_summary_logic.html`

### WX-2 Antwortzeit des Nowcasts
- **Status:** offen
- **Abhängig von:** PF-1 (gleiches Messwerkzeug)
- **Auftrag:** Der Nowcast des GeoSphere Data Hub antwortete am 04.12.2026 in 4 bis über 60 s; die App bricht nach 4 s ab, dann fehlt die Nowcast-Zeile. Antwortzeit über mehrere Tage und zu verschiedenen Tageszeiten messen (mindestens 30 Abrufe), Einheit von `rr` (angenommen mm je 15 min) bestätigen und die Summe mit einem Regenradar vergleichen. **Entscheidungsregel (Nutzer, 08.12.2026):** Die Zeitgrenze wird auf das 95. Perzentil der gemessenen Antwortzeiten angehoben, höchstens auf 15 s; bis die Antwort da ist, zeigt die Zeile „Niederschlag (Nowcast): wird geladen …“, und eine später eintreffende Antwort wird nachgetragen statt verworfen. Die Funktion wird nicht entfernt; liegt das 95. Perzentil über 15 s, bleibt die Grenze bei 15 s und spätere Antworten entfallen mit dem Hinweis „nicht rechtzeitig verfügbar“ — nur wenn der Dienst überwiegend gar nicht antwortet, wird das Paket blockiert und die Frage nach dem Entfernen gestellt.
- **Abnahme:** Messwerte mit Datum und Perzentilen in DATENQUELLEN; Zeitgrenze als benannte Konstante mit Herleitung; Nachtragen getestet (gespeicherte langsame Antwort); Einheit von `rr` belegt; Tests grün.
- **Dateien:** `js/nowcast_api.js`, `js/weather.js`, `js/point_info.js`, Tests

### RI-Q Offene Prüfreste der Routenanalyse
- **Status:** offen
- **Abhängig von:** TEST-1
- **Auftrag:** Bündelt kleine Prüfungen, die bei der Umsetzung offen blieben: Kontrast AA belegen für Höhenprofil, „Entlang der Route“, Lawinenlage und Wetter entlang der Route; vorläufige Werte an echten Spuren prüfen (E4 Größenlimit, E5 Hysterese 5 m, E6 Abtastung 25 m, Berührungsabstand 30 m, Konstanten der Höhenunsicherheit der Lawinenlage); Sonnenstand gegen eine externe Referenz (NOAA oder timeanddate) prüfen; Kopf einer echten Copernicus-Datei von OpenTopography im Browser prüfen; Hinweistexte der Lawinenlage entlang der Route mit dem Nutzer abstimmen; Neigungsklassen vereinheitlichen oder die Abweichung begründen (Routenansicht und Kartenlayer fassen „über 40°“ zusammen, `SLOPE_CLASSES` und HN-1 trennen 40–45° und über 45°). Der Vergleich von Sonne und Schatten mit einer Beobachtung ist in SUN-1 und TV-18 aufgegangen.
- **Abnahme:** Ergebnisse mit Zahlen in METHODEN; Werte, die sich ändern, im Code als benannte Konstanten angepasst und getestet.

### AT-2 Hangneigung und Sonne und Schatten (Kartenlayer) für Österreich
- **Status:** offen
- **Abhängig von:** AT-1 (Schwelle bestanden), AT-3, TV-5
- **Auftrag:** Die Schweiz-Layer auf Österreich erweitern (gemeinsamer Lader, Abdeckungshinweis, Datenstatus). Höhenquelle sind die Kacheln von Mapterhorn aus AT-1 (Web-Mercator wie die Karte, kein eigenes Zuschneiden oder Umprojizieren). Läuft nach den Paketen der Routenanalyse (AT-3, TV-5), weil der Kartenlayer dieselbe Beschattungslogik nutzen soll; bis dahin zeigt der Layer nur Eigenschatten.
- **Abnahme:** wie CT-3a und CT-3b (Rechenzeit gemessen, Modellhinweis, hell und dunkel, Tests); Fußzeile und DATENQUELLEN ergänzt.

### ENT-1 Lawinenlage im Winter beim Start eingeblendet
- **Status:** offen
- **Auftrag:** Entscheidung des Nutzers (08.12.2026): Die Ebene „Lawinenlage“ ist von **November bis Mai** (Monat des Ladedatums, Ortszeit Europe/Vienna) beim Start der Karte eingeblendet und lädt sofort; von Juni bis Oktober bleibt sie wie heute aus und lädt erst beim Einblenden. Der Schalter im Menü „Karten & Layer“ zeigt den tatsächlichen Zustand; manuelles Aus- oder Einblenden gilt für die Sitzung und wird nicht gespeichert (E8). Liegen keine aktuellen Berichte vor, gelten die bestehenden Zustände (Legende, Datenstatus) unverändert.
- **Abnahme:** Monatslogik als reine Funktion mit Test (Grenzmonate Mai, Juni, Oktober, November); Start im Winterfenster blendet die Ebene ein und lädt die Daten, außerhalb nicht (Testseite der Lawinenlage bzw. `scripts/test_layer_names.html` erweitert); README (Funktionen) nachgezogen.
- **Dateien:** `js/layers.js`, `js/avalanche.js`, kleine Logikfunktion (bestehendes Modul oder neu), Tests

## Zurückgestellt

Diese Themen werden erst zu Paketen, wenn die Voraussetzung erfüllt ist. Dann werden sie mit Auftrag und Abnahme in die Übersicht übernommen.

| Thema | Voraussetzung |
|---|---|
| OSM Overpass: Infrastruktur entlang der Route (Hütten, Wasser, Notunterkünfte) und Wegschwierigkeit (`sac_scale`) | Abfrage- und Cache-Konzept (E8), Umgang mit widersprüchlichen Daten (E12) |
| SUCH-2 Globale Suche mit Orten, Gipfeln und Adressen in der Header-Suche | Messung der Ortssuche aus UX12 (E20) im Betrieb, Entscheidung über Gipfel- und Adressquelle |
| Geländecharakteristik: Grat, Steilstufe, Rinne (RI20) | Machbarkeit mit swissALTI3D 2 m oder einer österreichischen 1-m-Quelle (AT-1) |
| Hitzeindex und Hitzebewertung | fachliche Prüfung; Nicht-Ziel, solange E24 nur Zahlen vorsieht |
| Feinere Höhenquelle für die Routenanalyse in der Schweiz (früher DEM-1: swissALTI3D statt Copernicus; Datenmenge je Route, Rechenzeit, Lizenz, Quelle je Abschnitt; Mapterhorn liefert swissALTI3D als Webkacheln, dann derselbe Weg wie AT-3) | Österreich-Fokus (E21) abgeschlossen; Messung nach dem Verfahren von AT-3 |
| Schneehöhe entlang der Route (Schneeanalysen von GeoSphere, Stationen, Modellwert `snow_depth`); die Schneebedeckung aus Satelliten prüft SNOW-1 | Recherche zu Quelle, Auflösung, Lizenz und Abruf ohne Backend; Ergebnis von SNOW-1 |
| BEV-Originaldaten direkt lesen (früher AT-1a: BigTIFF-Leser in `js/dem_tiff.js`, Umrechnung aus EPSG:3035 und EPSG:31287, Teilabruf der 8-GB-Kacheln) | Mapterhorn besteht die Messung in AT-1 nicht oder fällt dauerhaft aus (Entscheidungsregel in AT-1) |
| Wetterstationen mit Messwerten entlang der Route (GeoSphere, Länder) | Recherche zu Quelle, Lizenz und Abruf; Anwendungsfall neben dem Modellwetter |
| Untergrund und Wegtyp entlang der Route (OSM `surface`, `sac_scale`, wie die Untergrund-Aufschlüsselung von Komoot) | wie die Zeile „OSM Overpass“ |
| Wetterfenster, Tourenwarnungen, Empfehlung einer Startzeit oder Umkehrzeit | Nicht-Ziel (Empfehlung); erst nach Entscheidung des Nutzers und mit Befundmodell (RI16) |
| Risikobewertung bzw. Risikoindikator je Abschnitt nach dem Vorbild Skitourenguru (RI21) | ausdrückliche Änderung des Nicht-Ziels durch den Nutzer (E28); RI17 im Einsatz mit Rückmeldungen, Gewichtung (E9), E12 |
| Ausgesetztheitskarte DIGIWAY als Layer | Lizenz und Zugang (Anfrage bei der Euregio) |
| Unfallanalyse (BMI-Daten, Unfalllayer, Heatmap), Steinschlag- und Murenindikatoren | georeferenzierte Daten, Lizenz |
| Lawinenlage weiterer Länder: Liechtenstein, Bayern, Slowenien aus der Sammeldatei (Polygon-Kennungen abgleichen, z. B. `SI4`); Frankreich (Météo-France), Italien (AINEVA), Slowenien (ARSO) direkt; Niederösterreich ist in LA-2 | LA-2; Lizenz und API je Warndienst; Anleitung in AVALANCHE_ARCHITECTURE |
| Wetterwarnungen | Quelle mit Warnungstexten und Lizenz (der GeoSphere Data Hub liefert keine) |
| Schutzempfehlungen zum UV-Index und Einstufung in Stufen (z. B. nach den Texten des Deutschen Wetterdienstes oder der WHO-Skala) | Entscheidung des Nutzers (Nicht-Ziel „Empfehlungen“), Lizenz der Texte, Prüfung, ob sie für Österreich und die Höhenlage gelten; UV-Index als Zahl liefert TV-6 |
| Historische Wetterdaten (Meteostat) | Anwendungsfall und Lizenzprüfung |
| Vergleich GeoSphere C-LAEF gegen das Standardmodell von Open-Meteo (Temperatur, Schneefall an drei Orten) | WX-1; Messverfahren mit Referenzwerten |
| Weitere Datenquellen: Tirol Data Hub, Höhenmodelle weiterer Länder, SLF-Forschungsdaten, Kuratorium für alpine Sicherheit (Österreich, Bayern), BMI Alpinpolizei | Recherche je Quelle (Lizenz, API, Aktualisierung) in DATENQUELLEN |
| OpenSlopeMap als Layer | Zustimmung des Betreibers; Bedarf neben der eigenen Hangneigung |
| Tourenvergleich, PDF-Bericht, Teilen | RI17, TV-14 |
| KI-Erklärungen (Assistent „ARI“) | belastbare Befunde (RI18), Evaluation |
| Mobile App und Mobile Toolbox (Kompass, Peilkompass, Hangneigungsmesser, Entfernungsmesser, GPS-Status, Sonnenstand), Offline/PWA | eigene Plattformentscheidung |
| Konten, Synchronisation, Community | Datenschutz- und Betriebskonzept (E1, E10) |

## Erledigt

Einzelheiten stehen in der Versionshistorie unten und in der Git-Historie.

- **Route Intelligence:** RI0–RI12 (GPX, Routenmodell, Anzeige, Statistik, Höhenprofil, Meine Routen, Schnitt, Entlang der Route, Lawinenlage und Wetter entlang der Route, Höhenmodell), RI13a/b (Steigung), RI14a (Exposition, Logik), RI15f/g/i/j (Sonne und Schatten), HN-1 (Hangneigung gegen Referenz), CT-1, CT-2 (Vollbreiten-Panel, Befund-Zusammenfassung), CT-3a/b (Layer Hangneigung und Sonne und Schatten Schweiz; Handy-Messung in TEST-1), TP-1 (Tourenplaner).
- **Qualität und Betrieb:** PF-1 (Performance gemessen, 10.12.2026): Desktop LCP 1,7 s, Load 2,0 s; mobil gedrosselt LCP 6,0 s, Load 6,0 s, Schutzgebiete erst nach 35 s; 5,8 von 6,0 MB sind die beiden Datendateien (Zahlen und Methode in DATENQUELLEN, Abschnitt Performance); Folgepakete PF-2 und PF-3. PF-2 (Datenmenge, 10.12.2026): Geometrie von Schutzgebieten und Sperrungen vereinfacht (3 m, 5 Nachkommastellen, `scripts/geo_simplify.py`), Übertragung 6,5 → 2,7 MB (−58 %), Schutzgebiete mobil nach 18 statt 38 s; LCP unverändert. PF-3 (Startreihenfolge, 10.12.2026): `js/app.js` erzeugt zuerst nur die Karte und lädt den Rest (`js/start.js`) danach, `modulepreload` für `map.js`, `html.js` und `start_logic.js`, Daten erst nach dem ersten Kartenbild; mobil gedrosselt LCP 6,9 → 3,9 s, Load 6,9 → 3,9 s, DOMContentLoaded 4,8 → 1,5 s, Desktop LCP 1,9 → 1,2 s (Zahlen in DATENQUELLEN, Abschnitt Performance nach PF-3).
- **Toolbox:** WEB-T1 bis WEB-T5 und WEB-T7 (Wetter, Koordinaten, Höhe, Entfernung zum Standort und zwischen zwei Punkten, Wetter im Punktinfo); WEB-T6 (Höhenprofil entlang einer Linie) über die Luftlinie im Tourenplaner.
- **Lawinenlage:** mehrländriges Provider-Framework, Euregio, Schweiz, Kärnten; LA-1 (Test mit aktuellen Berichten, 04.12.2026).
- **Tourverlauf:** TV-0 (Entscheidungen E21 bis E27, 07.12.2026); TV-1 (Tourzeit, reine Logik, 10.12.2026): `js/tour_time_logic.js` (`createTourTime`, `etaAt`, `kmAt`, Gehzeit nach der Schweizer Wanderzeit mit der Hysterese der Statistik, Pausen, Zeiten aus der Datei nur bei vollständigen Zeitstempeln, Sommerzeit über `localToUtc`), Test `scripts/test_tour_time_logic.html` (30 Prüfungen), METHODEN „Tourzeit“; DIN 33466 nicht eingesehen, Werte im Feldtest TV-18 prüfen.
- **Beschattung:** SUN-1 (Beschattung gegen Referenz, 10.12.2026): Acht Orte in Österreich gegen den Horizont von PVGIS gerechnet (Tabellen in METHODEN, „Messung gegen eine Referenz“). Ursachen nach Größe: Fernschatten (Median 401, 154 und 90 Minuten Überschätzung der Besonnung am 21.12., 20.03., 21.06.), Wald (nicht gemessen, RI15a), Auflösung des Höhenmodells (Median 36, 19 und 8 Minuten), Abschnitt statt Punkt (Median 14, 16 und 10 Minuten). PVGIS ist ohne CORS erreichbar, Lizenz nicht abschließend geprüft (DATENQUELLEN). Anzeige: Block und Legende heißen „Hangbesonnung (nur Eigenschatten)“, `HINT`, `LABEL` und `METHOD_TEXT` nennen Berge und Wald an erster Stelle; die Zustandswörter bleiben beschreibend. Freigabeschwelle für RI15h-a in METHODEN vorgeschlagen.
- **Wetter:** WX-1 (Nullgradgrenze und Schneefallgrenze beim GeoSphere-Modell, Entscheidung E29, 10.12.2026): Bei Abfragen mit dem Modell `geosphere_seamless` holt eine zweite Abfrage derselben gerundeten Punkte nur `freezing_level_height` beim Standardmodell von Open-Meteo (die Modellliste `models=geosphere_seamless,best_match` scheidet aus: alle stündlichen Felder bekommen ein Suffix, `current` bleibt ohne Modell erkennbar, Antwort rund 47 % größer; Messung vom 09.12.2026 in DATENQUELLEN); die Schneefallgrenze `snowfall_height` des C-LAEF steht als eigene Zeile „Schneefallgrenze“ in Wetterkarte, Punktinfo und „Wetter entlang der Route“, nie als Nullgradgrenze; die Quellenzeile nennt beide Modelle („… über Open-Meteo; Nullgradgrenze: Standardmodell Open-Meteo“), beim Routen-Wetter nach den gelieferten Modellen. Scheitert die Zusatzabfrage, bleibt das Wetter und die Nullgradgrenze steht als „–“. Ursache der Rückfälle auf das Standardmodell (03.12. und 04.12.2026): nicht ermittelbar, Einzelheiten in DATENQUELLEN. Offen aus diesem Paket: WX-3 (Quellenzeile der Befund-Zusammenfassung).
- **Qualität und Betrieb:** QA-1 (Live-Tests von Pflichttests getrennt, 09.12.2026): Der Pflichtlauf sperrt das Netz (nur 127.0.0.1 erreichbar) und ist ohne Netz grün; `--live` führt `LIVE_PAGES` (`test_live_route_weather.html`, der echte Abruf bei Open-Meteo, Prüfungen unverändert aus `test_route_weather.html` verschoben) mit Befunden statt Fehlern aus. Ursachen: (1) „Echter Abruf“ zählte ohne Netz als bestanden, mit Netz schlug er wegen der fehlenden Nullgradgrenze fehl (Befund, siehe WX-1); jetzt „übersprungen“ bzw. Befund. (2) `test_layout.html` hing unbemerkt am Netz: Ohne Kacheln von OpenStreetMap zeigt die Anwendung einen Warnhinweis, der das Bottom Sheet höher macht (5 Prüfungen); der Testrahmen meldet Kachelfehler nicht mehr. (3) `test_scale.html` war zeitabhängig: „Maßstab folgt dem Zoom“ wartete eine feste Zeit auf eine animierte Zoomänderung; jetzt ohne Animation und mit Warten auf die Änderung. Die Nowcast-Tests in `test_point_info.html` nutzen eine Attrappe mit relativer Zeit und blieben unverändert (in vier Zeitzonen geprüft).
- **Bedienung und Karte:** UX1–UX10b (Seitenleiste, Routenmenü, Punktinfo, Kartenquellen, Maßstab, Symbole, GeoSphere); Statusleiste einzeilig (06.12.2026, seit UX12 ersetzt); UX11 (Planer als Vollbreiten-Panel, Quellenangaben einklappbar, 06.12.2026); UX12 (Menüleiste mit Wetter-Panel und Ortssuche, Quellen-Link, 07.12.2026); UX13 (Tourenplaner-Menü in der Reihenfolge des Ablaufs, weniger Texte, 07.12.2026); UX14 (durchgehender Header mit Navigation und Wetter-Panel auf Startseite und Anwendung, 07.12.2026).
- **Design:** D1–D13 (Branding, Tokens, Komponenten, Header, Statusleiste, Karten, Popups, Layout, mobil, Suche).
- **Startseite:** LP1–LP8b, LP-1.
- **Crunchtime 04.–06.12.2026:** abgeschlossen; seitdem gilt nur noch [WORKFLOW.md](WORKFLOW.md).

---

# Entscheidungen

Verbindlich für alle Pakete. Eine Änderung braucht einen eigenen Pull Request mit Begründung. Der Status „vorgeschlagen“ heißt: Der Agent hat die Entscheidung vorbereitet, der Nutzer hat sie noch nicht bestätigt; Pakete, die darauf beruhen, starten erst nach der Bestätigung.

| Nr. | Frage | Entscheidung | Status |
|---|---|---|---|
| E1 | GPX lokal oder serverseitig? | Nur lokal im Browser; kein Server, keine Konten. Außenkontakte nur: Wetter mit gerundeten Stützpunkten (künftig mit dem Datum der Tour, TV-4) auf Knopfdruck, Höhenmodell und künftig Land Cover nach Kachel (auch im Umkreis für den Horizont), Routing nach E19; die Kartenlayer Schweiz übermitteln den Kartenausschnitt an swisstopo. Aufstellung der Außenkontakte des Tourverlaufs: TOURVERLAUF, Abschnitt 4.12. | bestätigt |
| E2 | Wo werden Routen gespeichert? | IndexedDB im Browser (`bergbedingungen-routes`), nur auf ausdrücklichen Wunsch, höchstens 20 Routen, Export als GPX. | bestätigt |
| E3 | Koordinaten, Einheiten, Höhenbezug | WGS84 in Grad, Strecken in Metern (Anzeige km), Höhen wie in der Datei; fehlende Höhe ist `null`, nie 0. | bestätigt |
| E4 | Größenlimit der GPX-Datei | 10 MB und 200 000 Punkte (`js/gpx.js`); darüber wird abgelehnt, nicht abgeschnitten. | bestätigt |
| E5 | Glättung der GPX-Höhen | Hysterese 5 m (`HYSTERESIS_M`), Methode in der Oberfläche genannt. | vorläufig (Prüfung an echten Spuren in RI-Q) |
| E6 | Abtastung für Schnitte | 25 m, Grenzen auf etwa 1,5 mm eingegrenzt; Linien und Punkte gelten bis 30 m (`NEAR_M`) als berührt. | vorläufig (RI-Q) |
| E7 | Höhenquelle | Route: Copernicus GLO-30 über OpenTopography, Rückfall AWS Terrain Tiles. Kartenlayer Schweiz: swissALTI3D 2 m. BEV nicht angebunden (AT-1). **Für Österreich** (E21) soll die Routenanalyse nach AT-1 und AT-3 eine österreichische Quelle vor Copernicus nutzen, wenn Schwelle und Lizenz bestehen. Erster Kandidat sind die BEV-Laserdaten 1 m (CC BY 4.0) als Webkacheln von Mapterhorn; erst wenn sie die Prüfung nicht bestehen, folgen die BEV-Originaldateien oder Länderdaten. Bis dahin gilt Copernicus mit dem Hinweis auf die Unterschätzung steiler Hänge. | bestätigt (Österreich-Ergänzung offen bis AT-1) |
| E8 | Zwischenspeicher | Je Sitzung plus Browser-Cache, nichts dauerhaft im Browserspeicher; keine vorberechneten Kacheln im Repository. | bestätigt |
| E9 | Skala von Befunden | Keine Zahlenskala, kein Gesamtwert; Stufen `info`, `hinweis`, `beachten`. | Skala bestätigt, Gewichtung offen |
| E10 | Analyse lokal oder mit Backend? | Lokal im Browser; ein Backend nur nach eigener Architekturentscheidung. | bestätigt |
| E11 | Offline-Unterstützung | Nicht vorgesehen; die Logik bleibt serverunabhängig und ohne DOM. | bestätigt |
| E12 | Widersprüchliche Daten | Jedes Modul liefert seine eigene Aussage; Widersprüche werden nicht aufgelöst. Diese Regel gilt für alle Pakete; eine Auflösung wird erst mit RI21 oder dem OSM-Wegmodul (Zurückgestellt) neu entschieden. | bestätigt (Regel: nicht auflösen) |
| E13 | Suche in eigenen Routen | Nicht vorgesehen. | bestätigt |
| E14 | Bibliotheken | Keine neuen Bibliotheken außer dem selbst gehosteten Leaflet; Parser, Geometrie, Diagramm, GeoTIFF, LZW und Sonnenstand sind eigener Code. | bestätigt |
| E15 | Quelle für Geländebedeckung und Baumhöhe | Kandidaten für die Bedeckung: ESA WorldCover 2021, CLC+ Backbone 2021, Tree Cover Density; für die Baumhöhe (Waldbeschattung, RI15k): globale Kronenhöhenkarte oder Differenz aus Oberflächen- und Geländemodell. **Entscheidungsregel (Nutzer, 08.12.2026):** Der Agent wählt in RI15a selbst die Quelle, die alle Pflichtkriterien erfüllt (Abruf ohne Backend mit CORS, Abruf nach Kachel, offene Lizenz mit Namensnennung) und in der Stichprobe gegen das Orthofoto am besten abschneidet; erfüllt keine die Pflichtkriterien, wird blockiert und gefragt. | Regel festgelegt, Auswahl in RI15a |
| E16 | Sonnenstand | Eigener Code nach Meeus; Genauigkeit in METHODEN. | festgelegt |
| E17 | Zeitbezug der Sonnenanalyse | Datum und Uhrzeit oder Zeitfenster in Ortszeit (Voreinstellung Europe/Vienna); ein Zeitpunkt für die ganze Route, keine Gehzeitprognose. **Ab TV-2 ersetzt durch E22** für die Routenanalyse; E17 gilt weiter für die feste Uhrzeit ohne Startzeit und für den Kartenlayer Sonne und Schatten Schweiz. | bestätigt (teilweise ersetzt durch E22) |
| E18 | GeoTIFF und Koordinaten | Eigener Code (`js/dem_tiff.js`, LZW und LV95 in `js/slope_reference_logic.js`); BigTIFF, EPSG:3035 und MGI nur, falls die BEV-Originaldaten nötig werden (Zurückgestellt, früher AT-1a); über Mapterhorn entfallen sie. | entschieden |
| E19 | Routing im Tourenplaner | BRouter (Profil `hiking-mountain`), Ersatz OSRM der FOSSGIS; nur die gesetzten Punkte gehen an den Dienst; Drosselung nach den Nutzungsbedingungen (METHODEN, Tourenplaner). | bestätigt |
| E20 | Ortssuche für das Wetter | Open-Meteo Geocoding (GeoNames), direkt aus dem Browser, nur nach Eingabe im Wetter-Panel des Header-Menüs; der Suchtext geht an Open-Meteo (Hinweis im Panel). Die globale Suche mit Gipfeln und Adressen (SUCH-2) bleibt zurückgestellt. Vom Nutzer bestätigt am 08.12.2026; die Messung gegen den echten Dienst im Betrieb bleibt offen (Voraussetzung von SUCH-2). | bestätigt |
| E21 | Geltungsbereich Österreich | Der Tourverlauf (Zeit, Beschattung, Wetter, Lawine, Schutzgebiete, Sperrungen, Gelände) wird zuerst für **Österreich** vollständig und geprüft gebaut. Außerhalb Österreichs zeigt jede Spur ihren Abdeckungszustand (TV-16) statt leer oder geschätzt. Die vorhandenen Schweiz-Layer (Hangneigung, Sonne und Schatten) und die Schweizer Lawinenlage bleiben unverändert, werden aber nicht erweitert. Zeitzone fest Europe/Vienna. Vorgabe des Nutzers vom 07.12.2026. | bestätigt |
| E22 | Tourzeit | Der Nutzer gibt Datum und Startzeit an; aus Startzeit und einem sichtbaren Tempo ergibt sich je Kilometer eine Uhrzeit. Voreinstellung: 4 km/h horizontal, 300 Höhenmeter je Stunde im Aufstieg, 500 im Abstieg (nach Angabe des Nutzers die Werte des Alpenvereins, DIN 33466; Beleg und Formel prüft TV-1). **Das Tempo ist individuell einstellbar** (die drei Werte und ein Gesamtfaktor), Pausen optional, Zeiten aus der GPX-Datei nur auf Wunsch. Es ist eine **Annahme des Nutzers, keine Prognose**; Startzeit und Tempo stehen neben jeder Uhrzeit. Ersetzt E17 für die Routenanalyse und präzisiert das Nicht-Ziel „Gehzeitprognosen“ (gemeint sind persönliche Prognosen). Vorgabe des Nutzers vom 07.12.2026. | bestätigt |
| E23 | Verschneiden und Summen | Die Faktoren stehen als Spuren auf einer gemeinsamen Achse. (a) **Summen je Spur** nach dem Vorbild der Untergrund-Aufschlüsselung von Komoot: Strecke in km und Anteil je Klasse, zum Beispiel „Sonne direkt 5,0 km, Wald kann beschatten 2,1 km, Bergschatten 1,2 km“ oder „Hang über 35°: 1,8 km“; zeitabhängige Spuren gelten für die gewählte Startzeit und das Tempo; unbekannte Strecke wird getrennt genannt. (b) **Streckenabschnitte in Worten** und **Zusammentreffen**: beschreibende Aussagen, die mehrere Merkmale an derselben Stelle und Zeit nebeneinander nennen („km 2,0 bis 3,0: Wald kann beschatten; km 3,0 bis 8,0: Sonne direkt, weder Berge noch Wald; ab km 5,4 Hang 38° nach Süd“), mit Quelle und Stand. (c) **Nicht erlaubt:** ein Gesamtwert, der verschiedene Faktoren verrechnet, eine Ampel, eine Rangfolge, eine Empfehlung; Stufen nur nach E9, bis dahin `info`. Wortlistentest auf Bewertungswörter. Vorgabe des Nutzers vom 07.12.2026. | bestätigt |
| E24 | Strahlung, UV-Index und Hitze | Strahlung auf die Hangfläche als Zahl in W/m² aus dem Modell (direkte Normalstrahlung mal Einfallswinkel, plus diffuse Strahlung mal Himmelsöffnung) und der **UV-Index als Zahl** (Modellwert, `uv_index`), jeweils gekennzeichnet als Modellwert; Temperatur und gefühlte Temperatur als Modellwerte. **Keine Klassenwörter** („heiß“, „stark“), keine Einstufung des UV-Index in Stufen, kein Hitzeindex, keine Gesundheitsbewertung und keine Schutzempfehlung (Nicht-Ziel). Empfehlungen, etwa nach den Texten des Deutschen Wetterdienstes, sind später möglich (Zurückgestellt). Vorgabe des Nutzers vom 07.12.2026. | bestätigt |
| E25 | Beschattungsmodell | Ursachen getrennt rechnen und zeigen: Eigenschatten, Bergschatten (Horizont aus dem Höhenmodell), Wald („kann beschatten“ mit Bedeckung, Höhe, Quelle; nie „beschattet“ als Tatsache); „Sonne direkt“ nur, wenn keine Ursache zutrifft; Bewölkung als eigene Spur aus dem Wettermodell. Aggregation je 50-m-Probe. Keine neue Beschattungsanzeige ohne Messung gegen eine Referenz (SUN-1, RI15h-a). Bestätigt vom Nutzer am 07.12.2026. | bestätigt |
| E26 | Wetterwerte und Höhe | Modellwerte gelten für die Höhe des Modellgitters. Routenhöhe und Modellhöhe stehen nebeneinander. Ob die Temperatur zusätzlich auf Routenhöhe umgerechnet wird (Open-Meteo-Parameter `elevation`), entscheidet eine Messung in TV-4 gegen gemessene Werte einer Bergstation: Wichtig sind verlässliche Daten; die Umrechnung wird nur gezeigt, wenn sie nachweislich näher an der Messung liegt, und dann gekennzeichnet. Vorgabe des Nutzers vom 07.12.2026. | bestätigt (Prüfung in TV-4) |
| E27 | Nutzung und Lizenzen in der Entwicklung | Der Nutzer verwendet Mountain Radar derzeit nur privat. Offene Lizenzbestätigungen (BEV-Höhendaten, Sammeldatei der Lawinenlage) blockieren deshalb weder Messung noch Umsetzung (AT-1, AT-3, LA-2); Lizenzstatus und geforderte Namensnennung werden in DATENQUELLEN festgehalten. Die Seite ist über GitHub Pages öffentlich erreichbar; vor jeder Weitergabe des Links, Bewerbung oder Veröffentlichung müssen die Punkte aus PUB-1 geklärt sein. Vorgabe des Nutzers vom 07.12.2026. | bestätigt |
| E28 | Leitbild Bedienung und analytische Tiefe | Mountain Radar führt intuitiv durch die Tourenplanung und gibt im Ablauf alle verfügbaren Informationen. Vorbilder für Gestaltung und Menüführung: Komoot, Strava, Outdooractive, Miraneve — übernommen werden Muster der Führung und Aufschlüsselung, nie Inhalte, Farben oder Kartenstile ohne eigene Prüfung. Erklärungen, Methoden und Quellen sind auffindbar (Info-Knopf, Fußzeile, Startseite), nicht als Dauertext im Menü. Die analytische Tiefe orientiert sich an Skitourenguru (Lawinenbericht gegen Gelände je Abschnitt, Summen, Gegenüberstellungen), bleibt aber **beschreibend**: kein Risikoindikator, keine Ampel, keine Gesamtnote; ein Indikator wie bei Skitourenguru bleibt zurückgestellt (RI21) und braucht eine ausdrückliche Änderung dieses Nicht-Ziels. Vorgabe des Nutzers vom 08.12.2026. | bestätigt |
| E29 | Nullgradgrenze beim GeoSphere-Modell | C-LAEF liefert über Open-Meteo keine Nullgradgrenze: Sie wird aus dem Standardmodell von Open-Meteo ergänzt und mit dem liefernden Modell gekennzeichnet; zusätzlich wird die Schneefallgrenze des C-LAEF (`snowfall_height`) als eigener Wert gezeigt, nie als Nullgradgrenze. Gilt auch für die stündlichen Reihen (TV-4). Umsetzung in WX-1. Entscheidung des Nutzers vom 08.12.2026. | bestätigt |
| E30 | Routingprofile im Tourenplaner | Neben Bergwandern (`hiking-mountain`, Voreinstellung) bietet der Planer Wandern, Skitour und Rad/MTB an, soweit brouter.de ein geeignetes öffentliches Profil hat; fehlt eines, entfällt es mit Beleg in METHODEN. Das Profil wird in `mr:plan` gespeichert und in den Quellenzeilen genannt. Umsetzung in TP-2. Entscheidung des Nutzers vom 08.12.2026. | bestätigt |
| E31 | Hauptnavigation | Vier Einträge auf Startseite und Anwendung: **Karte**, **Tour planen**, **Wetter**, **Mehr** (Aufklappmenü mit Alpine Risk Intelligence, Datenquellen, Über Mountain Radar); „Tour planen“ startet den Tourenplaner. Umsetzung in UX15. Entscheidung des Nutzers vom 08.12.2026. | bestätigt |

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

Gesamtrisiko, Note oder Ampel für eine Tour, auch kein Risikoindikator je Abschnitt nach dem Vorbild Skitourenguru (RI21, zurückgestellt; braucht eine ausdrückliche Änderung dieses Nicht-Ziels durch den Nutzer, E28); Empfehlungen oder Freigaben („geeignet“), auch die Empfehlung einer besten Startzeit oder einer Umkehrzeit; persönliche Gehzeit- und Konditionsprognosen (die Tourzeit nach E22 ist eine Annahme des Nutzers, keine Prognose); KI-Texte ohne belastbare Befunde; Konten, Synchronisation, Community; native App; Backend ohne Architekturentscheidung (E10); Gesundheits- und Hitzebewertung (Strahlung und UV-Index nach E24 sind Zahlenwerte), Prognosen der Schneeverhältnisse; neue Kartenanbieter ohne eigene Lizenzprüfung.

## Dauerhafte Risiken

| Risiko | Gegenmaßnahme |
|---|---|
| Aussagen werden als Freigabe verstanden | neutrale Sprache, kein Gesamturteil, Dauerhinweis, Quelle und Stand je Aussage |
| „Keine Treffer“ wirkt wie „kein Risiko“ | immer „in den geladenen Daten“ mit Stand; Nebensaison und Ladefehler als eigene Zustände |
| Höhenmodelle zeigen steile Hänge zu flach (HN-1) | Klassen als Untergrenzen, Genauigkeitshinweis, Kartenlayer nur nach bestandener Freigabeschwelle |
| „Sonnig“ wird als Wetter- oder Sicherheitsaussage gelesen | Pflichtangaben „ohne Bewölkung“ und „ohne Fernschatten“, wörtlicher Hinweis |
| Fremddienste ohne Garantie (OpenTopography, AWS, BRouter, FOSSGIS, Mapterhorn) | Quellenkette mit Rückfall, Drosselung, Fehlerzustand statt Schätzung |
| Performance bei langen Spuren, großen Polygonen, Höhenkacheln | Vereinfachung, Vorfilter, Mindestzoom, Messungen dokumentiert (PF-1) |
| Wenig Platz auf dem Handy | alles in vorhandenen Karten und im Sheet, kein neues schwebendes Panel |
| Die Tourzeit wird als Prognose gelesen („ich bin um 14:10 dort“) | Annahme neben jeder Uhrzeit, Startzeit und Tempo sichtbar und einstellbar (E22) |
| Die Zusammenschau wirkt wie ein Gesamturteil | Summen nur je Spur und Klasse, kein Gesamtwert über Faktoren, keine Ampel, Wortlistentest auf Bewertungswörter (E23, TV-13), Dauerhinweis |
| Beschattung wird als Tatsache gelesen, obwohl Wolken, Laubzustand und Kronendichte fehlen | Ursachen getrennt, „kann beschatten“, Pflichtangaben je Spur, Messung gegen Referenz vor jeder neuen Anzeige (E25, SUN-1) |
| Eine Spur ist leer, und der Nutzer liest „nichts gefunden“ | jede Spur hat einen Zustand mit Grund (außerhalb Abdeckung, außerhalb Datenfenster, nicht berechnet, Fehler), nie leer ohne Grund |
| Fokus Österreich wird als Aussage für den ganzen Alpenraum gelesen | Abdeckung je Spur sichtbar (TV-16), Startseite nennt den Geltungsbereich (RI-L2) |

## Tourverlauf

Gilt für alle Pakete `TV-*` und die zugehörigen Analysepakete; Einzelheiten und Begründungen in [TOURVERLAUF.md](TOURVERLAUF.md).

- **Eine Achse, ein Zeiger:** Alle Faktoren sind Spuren auf der gemeinsamen Achse Kilometer und Uhrzeit; ein Zeiger wirkt auf alle Spuren und die Karte.
- **Annahmen sichtbar:** Startzeit und Tempo stehen neben jeder Uhrzeit; die Tourzeit ist eine Annahme, keine Prognose (E22).
- **Ursachen getrennt:** Beschattung nach Eigenschatten, Bergschatten, Wald; Bewölkung als eigene Spur (E25).
- **Jede Spur nennt** Quelle, Stand, Zeitbezug und Grenze; Pflichtangaben („Modellwert“, „ohne Bewölkung“) bleiben kurz an der Spur sichtbar, die Methode steht hinter dem Info-Knopf.
- **Nie leer ohne Grund:** `idle`, `loading`, `failed` und `unavailable` (außerhalb Abdeckung, außerhalb Datenfenster, keine Daten, nicht berechnet) sind eigene Zustände. „Kein Eintrag“ heißt nie „keine Gefahr“.
- **Summen ja, Urteil nein:** Summen je Spur (Strecke und Anteil je Klasse wie bei der Untergrund-Aufschlüsselung von Komoot) und Beschreibungen von Streckenabschnitten sind erwünscht; verboten sind ein Gesamtwert über mehrere Faktoren, eine Ampel, eine Rangfolge und eine Empfehlung (E23); Lawinen- und Warnfarben bleiben unverändert.
- **Datenfenster beachten:** Wetter nur im Fenster der Quelle, Lawinenbericht nur im Gültigkeitszeitraum; nie Klimawerte, nie den heutigen Bericht für ein anderes Datum.
- **Eine Berechnung, ein Hinweis:** „Tourverlauf berechnen“ nennt vor dem Abruf alle Außenkontakte (E1); Änderungen von Startzeit und Tempo rechnen ohne neuen Abruf.
- **Messung vor Anzeige:** Neue Beschattungs- und Strahlungsanzeigen erst nach einer Messung gegen eine Referenz (SUN-1, RI15h-a, TV-18).

## Bedienung und Navigation (E28)

Gilt für jedes Paket mit Oberfläche; Gestaltung im Einzelnen regelt der [STYLEGUIDE](STYLEGUIDE.md).

- **Geführter Ablauf:** Die Oberfläche führt durch die Tourenplanung — Route laden oder planen, „Wann gehst du?“, Tourverlauf, Befunde; jeder Schritt bietet den nächsten an (nach TV-14 führt der Abschluss einer Planung direkt zu „Wann gehst du?“). Neue Informationen erscheinen in diesem Ablauf, nicht als zusätzlicher Einstieg daneben.
- **Schlanke Menüs:** Der Header hat vier Einträge (E31). Neue Funktionen kommen in bestehende Flächen (Routenpanel, Sheet, Menü „Karten & Layer“, Punktinfo), nie als neuer Menüpunkt oder neues schwebendes Element ohne eigene Entscheidung.
- **Erklärungen auffindbar, nicht im Weg:** An der Zahl steht nur die kurze Pflichtangabe (Quelle, „Modellwert“, „ohne Bewölkung“); die Methode steht hinter dem Info-Knopf und in METHODEN, Quellen und Lizenzen in der Fußzeile („Quellen und Lizenzen“) und auf der Startseite. Doppelte Dauer-Methodentexte in Blöcken werden abgebaut (TV-14).
- **Vorbilder:** Komoot, Strava, Outdooractive und Miraneve für Führung, Aufschlüsselung (E23) und Reduktion; Skitourenguru für die analytische Tiefe. Übernommen werden Muster, nie Inhalte, Farben, Kartenstile oder Texte; Lawinen- und Warnfarben bleiben unverändert; alles bleibt beschreibend (kein Risikoindikator, E28).

## Startseite

- **Grundsätze:** Produkt vor Karte (Besucher verstehen zuerst, was Mountain Radar ist). Realität vor Vision (vorhandene Funktionen vorn, Zukünftiges nur klar als Vision erkennbar, keine Attrappen). Vertrauen durch Transparenz (Quellen, Aktualität und Herkunft offen nennen).
- **Zielgruppen:** primär Wanderer, Bergsteiger, Skitourengeher, Trailrunner; sekundär Bergführer, Vereine, Rettungsorganisationen, Naturschutzakteure.
- **Aufbau:** Hero, Was ist Mountain Radar?, Aktuelle Informationsquellen, Alpine Risk Intelligence (Heute verfügbar, dann Vision), Datenquellen & Transparenz, Produktvision. Gestaltung: STYLEGUIDE, Abschnitt „Landing Page“.
- **Metadaten:** Titel Startseite „Mountain Radar – Alpine Risk Intelligence“, Karte „Karte – Mountain Radar“; Beschreibung beider Seiten „Sperrungen, Hinweise, Schutzgebiete, Wetter und Lawinenlage für den Alpenraum auf einer Karte. Know before you go.“; Open Graph und Twitter/X wiederholen sie; Vorschaubild `docs/design/mountain-radar-social-preview.png` (1200 × 630, Quelle `docs/design/social-preview.html`). `canonical`, `og:url`, `og:image`, `twitter:image` absolut auf `https://purple-lettuce.github.io/Bergbedingungen/`; bei eigener Domain diese Angaben und `PUBLIC_BASE` in `scripts/test_landing.html` anpassen.
- **Bewusst nicht vorhanden:** JSON-LD, `robots`-Meta und `robots.txt`, Sitemap, Apple Touch Icon und Web Manifest.
- **Test:** `scripts/test_landing.html`.

## Wetter im Punktinfo-Popup

Nur vorhandene Wetterdaten, keine zweite Abfrage (das Wetter-Panel im Header und das Popup teilen die Antwort eines Klicks, UX12), fehlende Werte als „–“; Sperrungen, Schutzgebiete, Lawinenlage und Route behalten Vorrang mit ihren Popups; Fehlerzustand „Wetterdaten sind gerade nicht abrufbar“, Zustand und Zeitstempel im Datenstatus (seit UX12 unsichtbarer Block für Screenreader und Tests).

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
- [TOURVERLAUF.md](TOURVERLAUF.md): Zielbild, Marktvergleich, Ist-Analyse, Architektur und Darstellung des Tourverlaufs (Zeit entlang der Route)
- [IDEENSAMMLUNG.md](IDEENSAMMLUNG.md): Ideen ohne Auftrag
- [`.github/copilot-instructions.md`](../.github/copilot-instructions.md) und [`CLAUDE.md`](../CLAUDE.md): Anweisungen für Agenten

---

# Versionshistorie

Ältere Einträge nennen Dateien und Pläne, die inzwischen gelöscht sind (z. B. Route-Intelligence-Plan, Bedienungsplan, Messseiten). Sie dokumentieren nur den Verlauf; maßgeblich sind Arbeitsliste, Entscheidungen und METHODEN.

| Version | Datum | Änderung |
|---------|-------|----------|
| 4.87 | 2026-12-10 | PF-3: Startreihenfolge: `js/app.js` baut nur die Karte (`map.js`) und lädt die übrigen 86 Module über `import()` aus dem neuen `js/start.js`, so beginnen die Kartenkacheln nach 1,5 s statt 4,7 s (mobil gedrosselt); Schutzgebiete und Sperrungen werden erst nach dem ersten Kartenbild abgerufen (`js/start_logic.js`, `whenFirstPaint`, Test `scripts/test_start_logic.html`, 4 Prüfungen); `modulepreload` nur für `map.js`, `html.js`, `start_logic.js` (alle 86 vorab zu laden war mobil langsamer, LCP 5,7 s); mobiler LCP 6,9 → 3,9 s, Load 6,9 → 3,9 s; Messung in DATENQUELLEN; Befund: entartete Ringe aus PF-2 machen `test_route_overlay.html` rot, neues Paket PF-4; Messskripte gelöscht |
| 4.86 | 2026-12-10 | PF-2: Datenmenge der Schutzgebiete und Sperrungen verkleinert: neues `scripts/geo_simplify.py` (Douglas-Peucker 3 m, Rundung auf 5 Nachkommastellen), genutzt von `build_geojson.py` und `fetch_closures.py`; `data/protected_areas_alps.geojson` aus der vorhandenen Datei umgerechnet (716 770 → 280 439 Stützpunkte, Fläche −0,002 %), `closures.json` erst nach dem nächsten Lauf von `update-data.yml`; Übertragung beim Start 6,5 → 2,7 MB (Messung vorher und nachher in DATENQUELLEN, Verfahren und Grenze in METHODEN); Tests `test_geo_simplify.py` und `test_build_geojson.py`; Messskript gelöscht |
| 4.85 | 2026-12-10 | PF-1: Performance von `app.html` gemessen (CDP-Client, Edge, Desktop und mobil mit Drosselung, drei Läufe; Tabelle in DATENQUELLEN, Abschnitt Performance); Ergebnis: 96 % der Übertragung sind Schutzgebiete und Sperrungen, mobiler LCP 6,0 s; neue Pakete PF-2 (Datenmenge) und PF-3 (Startreihenfolge, Skriptkette); kein Code geändert, Messskript gelöscht |
| 4.84 | 2026-12-10 | SUN-1: Beschattung gegen Referenz gemessen (PVGIS-Horizont an acht Orten in Österreich, drei Tage; Tabellen und Ursachen nach Größe in METHODEN), PVGIS in DATENQUELLEN (kein CORS, Lizenz offen); Anzeige ehrlicher: `TITLE`, `LEGEND_TITLE`, `HINT`, `LABEL`, `METHOD_TEXT` und Legendentext nennen „Hangbesonnung (nur Eigenschatten)“ sowie Berge und Wald; Tests angepasst; Wegwerf-Skripte gelöscht; README nachgezogen |
| 4.83 | 2026-12-10 | Neues Nutzerpaket CDSE-1 (Konto beim Copernicus Data Space Ecosystem anlegen, Zugangsdaten nur lokal als Umgebungsvariablen) als notwendige Voraussetzung von SNOW-1. Die Stichprobe in SNOW-1 (c) ist damit Pflicht statt optional. Regel der Nutzerpakete um die Ausnahme „unter Abhängig von genannt“ ergänzt |
| 4.82 | 2026-12-10 | Recherche Mapterhorn und Copernicus Sentinels (nur Dokumentation). **Mapterhorn:** offenes Geländemodell als Terrarium-WebP-Kacheln (512 px, CORS `*`, Österreich BEV-Laser 1 m CC BY 4.0, bis Zoom 16). AT-1a (BigTIFF-Leser) ist in einem neuen AT-1 aufgegangen („Feine Höhendaten für Österreich über Mapterhorn messen“, ohne Abhängigkeit, Entscheidungsregel mit Rückfall auf die BEV-Originaldaten, die als Rückfall zurückgestellt sind). AT-3, AT-2 und RI15h-a nutzen Mapterhorn (WebP-Dekodierung, Zoomstufen 10 bis 12 für den Horizont, Geländemodell ohne Bäume). E7 und E18 präzisiert, PUB-1 und Risiken ergänzt. **Copernicus:** Satellitenschnee (CLMS HR-S&I: FSC 20 m, GFSC 60 m, SWS 60 m, täglich) aus „Zurückgestellt“ als Spike SNOW-1 übernommen (Katalog mit CORS, Download nur mit Token, Entscheidungsvorlage E32); RI15a um den Token-Befund ergänzt. Sentinel-Bilder (Sentinel Hub) nicht aufgenommen: Konto nötig, Luftbild von basemap.at vorhanden. DATENQUELLEN, TOURVERLAUF und IDEENSAMMLUNG nachgezogen |
| 4.81 | 2026-12-10 | TV-1: Tourzeit als reine Logik: `js/tour_time_logic.js` (`createTourTime` mit `etaAt(km)` und `kmAt(ms)`, Annahme-Text, Gehzeit nach der Schweizer Wanderzeit mit Hysterese der Statistik, Pausen, Zeiten aus der Datei nur bei vollständigen Zeitstempeln, Zeitumstellung über `localToUtc`); Test `scripts/test_tour_time_logic.html` (30 Prüfungen, in `PAGES`); METHODEN „Tourzeit“ (Wortlaut von DIN 33466 nicht eingesehen, Startwerte im Feldtest TV-18 prüfen); keine Oberfläche (TV-2). |
| 4.80 | 2026-12-10 | WX-1: Nullgradgrenze und Schneefallgrenze beim GeoSphere-Modell (E29): `js/weather_api.js` fragt mit dem Modell `snowfall_height` ab und holt `freezing_level_height` in einer Zusatzabfrage beim Standardmodell (`fetchFreezingLevels`, `freezingUrl`; Felder `snowfallLevel`, `freezingSource`; Fehler der Zusatzabfrage ergeben „–“); neue Zeile „Schneefallgrenze“ in Wetterkarte, Punktinfo und Routen-Wetter (nur beim GeoSphere-Modell); Quellenzeile `weatherSourceLine` nennt beide Modelle, `sourceNote` im Routen-Wetter nach den gelieferten Modellen; Tests mit gespeicherten Antworten vom 09.12.2026 (`test_route_weather`, `test_point_info_logic`, `test_route_weather_logic`, `test_point_info`), Live-Test um die Schneefallgrenze erweitert; DATENQUELLEN (Messung, Antwortgrößen, Rückfälle), METHODEN, STYLEGUIDE, TOURVERLAUF, README nachgezogen; neues Paket WX-3 |
| 4.79 | 2026-12-09 | QA-1: Live-Tests getrennt: `scripts/run_js_tests.py` führt im Pflichtlauf nur `PAGES` mit gesperrtem Netz aus (`--live` für `LIVE_PAGES`, Befunde statt Fehler, „übersprungen“ ohne Netz); `scripts/test_live_route_weather.html` neu (echter Abruf aus `test_route_weather.html`); `test_layout.html` ohne Abhängigkeit von den OSM-Kacheln, `test_scale.html` zeitunabhängig; `scripts/cdp_client.py` mit Option `block_network`; WORKFLOW, Pull-Request-Vorlage, README und Agentenanweisungen angepasst |
| 4.78 | 2026-12-08 | Userstory eingearbeitet, alle offenen Entscheidungen der Pakete geschlossen (nur Dokumentation): Leitbild Bedienung in der Vision und neue Produktregel „Bedienung und Navigation“ (E28: Führung durch die Tourenplanung, schlanke Menüs, Vorbilder Komoot, Strava, Outdooractive, Miraneve; analytische Tiefe nach Skitourenguru, aber beschreibend — Risikoindikator bleibt Nicht-Ziel, RI21 nur nach ausdrücklicher Änderung); neue Entscheidungen E29 (Nullgradgrenze aus dem Standardmodell plus Schneefallgrenze C-LAEF), E30 (Routingprofile Wandern, Bergwandern, Skitour, Rad/MTB soweit öffentlich verfügbar), E31 (Hauptnavigation Karte, Tour planen, Wetter, Mehr); E20 bestätigt, E15 mit Entscheidungsregel (Agent wählt in RI15a nach Pflichtkriterien und Stichprobe); Pakete ohne offene Entscheidung umgeschrieben: WX-1 (E29), TP-2 (E30), WX-2 (Regel: 95. Perzentil, höchstens 15 s, Nachtragen statt Abbruch), RI15a (Regel E15), ENT-1 (Lawinenlage November bis Mai beim Start eingeblendet, jetzt Agent-Paket); neues Paket UX15 (Hauptnavigation verschlanken, „Tour planen“ im Header, „Mehr“-Menü); Regel „Bearbeite Paket X“ in der Arbeitsliste (Agenten setzen genau ein Paket nach WORKFLOW um, nichts darüber hinaus); Übersicht als **nummerierte Warteschlange** (Spalte „Nr.“, Regel: nächstes Paket = kleinste Nummer mit erfüllten Abhängigkeiten; Nutzerpakete in eigener Tabelle, sie halten keinen Agenten auf); SUN-1 und TV-17 laufen ohne Zuarbeit des Nutzers (PVGIS als Primärreferenz, Abruf für Messungen außerhalb des Browsers erlaubt; Referenztouren plant der Agent, Beiträge des Nutzers optional); TEST-1 und DS-1 an die Oberfläche seit UX12/UX14 angepasst; E12 bestätigt (Regel: nicht auflösen); WORKFLOW Schritt 1 und Agentenanweisungen mit der Warteschlange nachgezogen |
| 4.77 | 2026-12-07 | Entscheidungen des Nutzers eingearbeitet: E22 bestätigt (Tempo-Voreinstellung nach Alpenverein, individuell einstellbar), E24 bestätigt (Strahlung und UV-Index als Zahl, Empfehlungen später, neue Zeile in „Zurückgestellt“), E25 bestätigt, E26 als Prüfauftrag in TV-4 (Umrechnung auf Routenhöhe nur bei nachgewiesener Verlässlichkeit), neue E27 (private Nutzung: Lizenzbestätigungen für BEV und Lawinen-Sammeldatei blockieren nicht, PUB-1 vor jeder Veröffentlichung); E23 bestätigt (Summen je Spur wie bei Komoots Untergrund-Aufschlüsselung, Streckenabschnitte in Worten, kein Gesamtwert über Faktoren); TV-0 erledigt; TV-13 erweitert um Summen und Streckenabschnitte in Worten. TV-1, TV-4, TV-5, TV-6 und RI15k hängen nicht mehr an TV-0, LA-2 nicht mehr an PUB-1, AT-1, AT-2 und AT-3 nicht mehr an der BEV-Lizenzbestätigung; Wellen angepasst |
| 4.77 | 2026-12-07 | UX14: Durchgehender Header: Startseite und Anwendung zeigen denselben Header (Marke, Claim, Navigation Karte, Wetter, Alpine Risk Intelligence, Datenquellen, Über Mountain Radar); das Wetter-Panel klappt unter dem Menüpunkt „Wetter“ im Header auf (Startseite: Link nach app.html#wetter); die Menüleiste und der Slogan der Anwendung entfallen; die globale Suche steht nicht im Header und nicht auf der Startseite, sondern als einklappbare Karte „Suche“ oben in der Seitenleiste der Anwendung |
| 4.76 | 2026-12-07 | Umsetzungsplan „Tourverlauf“ (nur Dokumentation): neues Konzeptdokument `docs/TOURVERLAUF.md` (Userstory, Marktvergleich Miraneve, skitour.app und Komoot, Ist-Analyse mit Belegen, Zielarchitektur mit Tourzeit, Streckenraster und Spur-Vertrag, Beschattungsmodell, Darstellung, Qualitätssicherung); Vision und Plattform-Landkarte angepasst (neue Zeilen „Tourverlauf“ und „Österreich“); Arbeitsliste umgebaut: neue Pakete TV-0 bis TV-18, SUN-1, AT-3, AT-4, RI15h-a/b, RI15k, RI-L2, Reihenfolge nach Wellen mit Abhängigkeiten und Dateien; erweitert: RI15a, RI15b–e, RI16 (Zeitbezug), RI17, RI18 (Tour-Engine), RI19, AT-1, AT-2, LA-2 (alle Bundesländer), PUB-1, DEMO-1, RI-Q, WX-1; aufgegangen: RI14b und RI15 (in TV-3, TV-7, TV-9, TV-12); zurückgestellt: DEM-1; aus „Zurückgestellt“ übernommen: RI15h und RI15k, Niederösterreich; neue Entscheidungen E21 bis E26 (E21 bestätigt, E22 Richtung bestätigt, E23 bis E26 vorgeschlagen), E1, E7, E15, E17 ergänzt; Produktregeln „Tourverlauf“, Nicht-Ziele und Risiken ergänzt; IDEENSAMMLUNG, DATENQUELLEN (stündliche Wetterfelder, Baumhöhe), ALPINE_RISK_ENGINE, README, WORKFLOW und Agentenanweisungen nachgezogen |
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
