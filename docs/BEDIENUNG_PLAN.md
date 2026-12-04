# Mountain Radar – Arbeitsplan Bedienung und Karte

> Status: Arbeitsplan (27.11.2026), UX1, UX2, UX2b, UX2c, UX3a, UX3b, UX4a, UX4b, UX5, UX6, UX7a, UX7b, UX7f, UX8 und UX9 umgesetzt, UX10, UX10a und UX10b umgesetzt (die Annahmen zu den GeoSphere-Diensten werden im Browser getestet); UX7d: Messseite bereit, Messung steht aus. Der Gesamtstand steht in der Plattform-Landkarte der ROADMAP (Zeile „Bedienung und Karte“). Dieses Dokument ist ein Arbeitsdokument: Nach vollständiger Umsetzung wird es gelöscht und Dauerhaftes in ROADMAP, DATENQUELLEN oder STYLEGUIDE übernommen.
>
> Herkunft: Beobachtungen des Nutzers bei der Verwendung des Produkts (Fehler und Änderungswünsche), thematisch sortiert und in Pakete geschnitten.

---

# Grundsätze

- Paketregeln wie im ROUTE_INTELLIGENCE_PLAN: ein Thema je Paket, möglichst reine Logik zuerst, etwa 600 Zeilen je PR, nur echte Daten, informieren statt entscheiden.
- Design-Änderungen folgen den Regeln im STYLEGUIDE („Regeln für Design-Änderungen“): Screenshots Desktop (1440) und Mobil (390), hell und dunkel, vorher und nachher; Tastatur, Kontrast, keine neuen Datenquellen in reinen Design-PRs.
- Layout-Pakete (UX1 bis UX3) laufen nacheinander, nicht parallel, weil sie dieselben Dateien berühren (`app.html`, `style.css`, `js/layout.js`, `js/sheet.js`).
- Keine Platzhalter, keine erfundenen Daten.

---

# Themenübersicht

| Thema | Beobachtung | Pakete |
|---|---|---|
| 1 Fehler | Weißes Feld unter dem eingeklappten Kartenmenü; schmales Sperrungs-Popup (Zeitraum bricht in viele Zeilen um) | UX1 |
| 2 Seitenleiste | Wetterfenster einklappbar und nicht halbtransparent; Suchfeld in der Seitenleiste entfernen (globale Suche genügt) | UX2 |
| 3 Route und GPX | GPX-Laden, Höhenprofil und Routenknöpfe aus der Seitenleiste in ein neues Menü unten | UX3a, UX3b |
| 4 Punktinfo (Toolbox) | Klick auf die Karte liefert Koordinaten, Höhe, Wetter und weitere Infos | UX4a, UX4b |
| 5 Karten | Karten im Kartenmenü klar benennen; weitere Karten; Kartenmaßstab | UX5, UX6, UX7, UX8 |
| 6 Symbole | DTP-Regel-Piktogramme wirken wie Handy-Emojis oder Comic | UX9 |
| 7 Daten | Weitere Wetterdaten, z. B. GeoSphere | UX10 (entspricht AP-2.1, Phase 2) |

Empfohlene Reihenfolge: UX1 → UX2 → UX3a → UX3b; unabhängig davon UX5 → UX8 → UX6 → UX7, UX4a → UX4b, UX9; UX10 nach Entscheidung zur Wetterphase.

---

# UX1 – Fehlerkorrekturen Kartenmenü und Sperrungs-Popup

Status: Umgesetzt. Schicht: Anzeige (CSS/Markup), kein neues Verhalten.

**Ziel:** Zwei sichtbare Fehler beheben.

**Umfang:**
- Eingeklapptes Kartenmenü („Karten & Layer“): Es soll nur der Balken zu sehen sein; das weiße Feld darunter verschwindet. Ursache zuerst am Gerät und in den Entwicklerwerkzeugen bestimmen (Container ohne Inhalt, aber mit Fläche; Desktop und Mobil, hell und dunkel getrennt prüfen).
- Sperrungs-Popup: Breite so, dass der Zeitraum nicht in viele Zeilen umbricht (heute `max-width: 20rem` im gemeinsamen Popup-System, `style.css`). Lösung im gemeinsamen System, nicht nur für Sperrungen; Mobilregel (`calc(100vw - 58px)`) bleibt.

**Nicht im Umfang:** neue Popup-Inhalte, neue Felder, Umbau der Popups.

**Voraussetzungen:** keine.

**Risiken:** Breitere Popups verdecken auf kleinen Bildschirmen mehr Karte; Lawinen- und Schutzgebiets-Popups dürfen sich nicht verändern.

**Abhängigkeiten:** gemeinsames Popup-System (D8a bis D8c).

**Umsetzung:** Das schwebende Desktop-Panel bekommt die Mindesthöhe nur im offenen Zustand; im geschlossenen Zustand bleibt die Höhe beim Kopf. Das gemeinsame Popup-Inhaltslimit beträgt 26 rem, Sperrungs-Popups können bis 420 px breit werden. Schutzgebiets-Popups behalten Leaflets 300-px-Maximum, Lawinen-Popups ihr eigenes 340-px-Maximum; auf Mobil bleibt die bisherige Begrenzung `calc(100vw - 58px)`.

**Definition of Done:** Beide Fehler behoben, Screenshots vorher und nachher (Desktop, Mobil, hell, dunkel), andere Popups unverändert, vorhandene Tests grün, Tests für das Layout ergänzt, ROADMAP (Landkarte) aktualisiert, PR gemerged.

---

# UX2 – Seitenleiste aufräumen

Status: Umgesetzt. Schicht: Anzeige.

**Ziel:** Das Wetterfenster ist einklappbar und deckend; das überflüssige Suchfeld entfällt.

**Umfang:**
- Wetterkarte der Seitenleiste (Desktop und Mobil) per Knopf ein- und ausklappbar, Zustand per `aria-expanded`, Tastatur bedienbar. Muster wie bei den vorhandenen einklappbaren Elementen (Legendenkarte).
- Wetterfenster deckend statt halbtransparent (Fläche aus den Tokens, Kontrast AA geprüft, Hell und Dunkel).
- Suchfeld „Suchen, z. B. Steig, Forst“ in der Karte „Sperrungen und Hinweise“ entfernen; die globale Suche im Header deckt Sperrungen und Hinweise ab. Bestätigt am Screenshot des Nutzers (27.11.2026): Es gibt zwei Suchfelder, die globale Suche im Header und „Suchen, z. B. Steig, Forst“ in der Karte „Sperrungen und Hinweise“. Vorher prüfen, ob das Feld nur die Liste oder auch die Kartenebene filtert; der Verlust der Listenfilterung ist bewusst zu entscheiden (siehe Risiken).

**Nicht im Umfang:** neue Suchfunktionen, Geocoding (Suche Phase 2), Umbau der Wetterlogik.

**Voraussetzungen:** UX1 (gleiche Dateien).

**Risiken:** Das Feld filtert die Sperrungsliste (Anzeige „85 Einträge im Kartenausschnitt“) (`js/map.js`, Element `q`); mit Entfernen entfällt dieser Filter. Gegenmaßnahme: Verhalten der globalen Suche vorher prüfen und im PR benennen. Einklappbarer Zustand und Bottom Sheet (D11) dürfen sich nicht stören.

**Abhängigkeiten:** D10/D11 (Layout), D13 (globale Suche).

**Umsetzung:** Die Wetterkarte hat einen Knopf in der Überschrift (`#wx-toggle`, `aria-expanded`, `aria-controls="wx-body"`, Pfeilmarke per CSS wie bei den übrigen einklappbaren Bereichen); Logik in `js/collapse.js` (`bindCollapse`), zu Beginn ausgeklappt, der Zustand wird nicht gespeichert. Das Suchfeld `#q` ist samt Filterlogik in `js/closures.js`, Listener in `js/app.js` und toten CSS-Regeln entfernt; die Liste zeigt immer die Einträge im Kartenausschnitt, die Texte „gefunden“ und „Keine Treffer“ entfallen. **Zur Durchsichtigkeit:** Die Karten der Seitenleiste waren schon deckend (Hintergrund `--mr-surface`, Deckkraft 1, kein Weichzeichner, gemessen in der echten Anwendung); durchsichtig ist nur der Zwischenraum der Spalte, durch den die Karte sichtbar bleibt (schwebende Karten, D10). Neu abgesichert durch `scripts/test_sidebar.html`: ein Test schlägt an, sobald eine Karte der Seitenleiste durchsichtig würde. Mit der einklappbaren Wetterkarte sinkt zudem der Platzbedarf der Spalte.

**UX2b (Nachtrag, Nutzerwunsch 29.11.2026): ganze Seitenleiste ausblenden.** Wie das Hauptmenü in Outlook lässt sich die gesamte linke Spalte (Wetter, Route/GPX, Sperrungen im Kartenausschnitt) per Reiter am Spaltenrand an den linken Kartenrand einklappen, damit die Karte frei sichtbar ist. Nur im schwebenden Layout (ab 1200 px): Im klassischen Layout (820–1199 px) liegt die Seitenleiste rechts, mobil gibt es bereits das Bottom Sheet. Umsetzung: `js/side_toggle.js`, Knopf `#aside-toggle` (`aria-expanded`, `aria-controls="sheet"`), Klasse `mr-aside-collapsed` am `body`; Zustand pro Browser in `localStorage` (`mr-aside-collapsed`); Zoom-Knöpfe rücken nach links; `coveredInsets` und Popup-Abstände berücksichtigen den Reiter. Bekannte Folge: Bei ausgeblendeter Leiste ist das Wetter eines Kartenklicks nicht sichtbar, bis UX4 (Punktinfo-Popup) umgesetzt ist; ebenso der Hinweisbalken `#warn`.

**UX2c (Nachtrag, Nutzerwunsch 29.11.2026): Kartenmenü und Legende ausblenden.** Gleiches Muster rechts: Das Dock aus „Karten & Layer“ und Legende wird per Reiter (`#dock-toggle`, `aria-controls="kl-dock"`) an den rechten Kartenrand ausgeblendet; Klasse `mr-dock-collapsed`, Speicherschlüssel `mr-dock-collapsed`, beide Spalten unabhängig voneinander; `coveredInsets` berücksichtigt den rechten Reiter. Ebenfalls nur ab 1200 px; die Quellenangabe der Karte bleibt sichtbar.

**Definition of Done:** Wetterfenster einklappbar und deckend, Suchfeld entfernt, Tests angepasst (Layout, globale Suche), Screenshots, ROADMAP (Landkarte) und STYLEGUIDE aktualisiert, PR gemerged.

---

# UX3a – Routenmenü unten: Struktur und Knöpfe

Status: Umgesetzt. Schicht: Anzeige und Struktur, keine neue Analyse.

**Ziel:** Die Route bekommt ein eigenes Menü am unteren Rand statt der Karte „Route“ in der Seitenleiste.

**Umfang:**
- Neues Menü unten (Desktop: schwebende Karte am unteren Rand; Mobil: abgestimmt mit dem Bottom Sheet). Im Menü: „GPX laden“, danach „andere GPX laden“, „Route entfernen“, „Auf diesem Gerät speichern“.
- Die Karte „Route“ verschwindet aus der Seitenleiste; die Wetterkarte bleibt davon unberührt.
- Bestehende Logik bleibt unverändert (`js/route.js`, `js/route_logic.js`, `js/route_saved.js`); nur Platz und Struktur ändern sich.

**Nicht im Umfang:** Höhenprofil, Statistik, Kontextblöcke (UX3b), neue Funktionen, Mehrfachrouten.

**Voraussetzungen:** UX2.

**Risiken:** Platz am unteren Rand: Legendenkarte, Attribution, Maßstab (UX8), Bottom Sheet (mobil) und Statusleiste konkurrieren; Überdeckungsabstände in `js/layout.js` (`coveredInsets`, `fitPadded`) müssen die neue Fläche kennen. Bedienung muss ohne Route sinnvoll leer sein (nur „GPX laden“).

**Abhängigkeiten:** D10, D11, RI3, RI6.

**Umsetzung:** Neue Karte `#route-bar` („Route“) mit den vier Knöpfen (Ids und Logik unverändert, `js/route.js` nicht angefasst). Ab 1200 px liegt sie als schwebende Karte am unteren Kartenrand (rechts neben der Seitenleiste, links vom Dock, folgt dem Ausblenden der Spalten aus UX2b/UX2c); `js/route_bar.js` verschiebt das Element nur. `coveredInsets` zählt den belegten Streifen unten mit. **Abweichung vom Plan, bewusst:** Unter 1200 px (klassisch, mobil) bleibt das Menü als eigene Karte in der Seitenleiste bzw. im Bottom Sheet, weil am unteren Rand mobil das Sheet liegt; ein zweites Menü darüber würde Sheet, Legende und Quellenangabe überdecken. Die übrigen Routenblöcke (Statistik, Profil, Kontext, Lawinenlage, Wetter, „Meine Routen“) bleiben bis UX3b in der Seitenleiste in der Karte „Routendetails“, die ohne sichtbaren Inhalt nicht angezeigt wird. Bei ausgeblendeter Seitenleiste sind diese Details bis UX3b nicht sichtbar.

**Definition of Done:** Alle Routenknöpfe im neuen Menü, Verhalten unverändert (Tests RI3, RI6 grün), Überdeckungs- und Layouttests ergänzt, Screenshots Desktop und Mobil, ROADMAP und STYLEGUIDE aktualisiert, PR gemerged.

---

# UX3b – Routenmenü: Höhenprofil, Statistik und Kontext

Status: Umgesetzt. Schicht: Anzeige.

**Ziel:** Höhenprofil und die übrigen Routenblöcke ziehen ins neue Menü.

**Umfang:**
- Höhenprofil (RI5) im Routenmenü mit Hover, Touch und Tastatur wie bisher.
- Statistik, „Entlang der Route“, Lawinenlage und Wetter entlang der Route (RI4, RI8 bis RI10) und „Meine Routen“: Platzierung im Menü festlegen (Reiter oder Abschnitte); Entscheidung vor der Umsetzung im PR dokumentieren.

**Entscheidung zur Platzierung (Umsetzung):** Abschnitte statt Reiter. Alle Blöcke stehen untereinander in einem Bereich `#route-details` innerhalb der Karte `#route-bar`; jeder Block blendet sich wie bisher selbst aus (`hidden`), damit Reiter nicht mit der Sichtbarkeit der Module abgeglichen werden müssen. Ab 1200 px wächst das Menü vom unteren Kartenrand nach oben (Breite bis 640 px, Details höchstens 52 vh bzw. 460 px, scrollt für sich) und lässt die Reiter von Seitenleiste und Dock frei. Ein Knopf (`#route-details-toggle`, `aria-expanded`, `aria-controls`) klappt die Details ein und aus und erscheint nur, wenn es etwas anzuzeigen gibt; eine neu geladene Route klappt sie wieder auf. Unter 1200 px steht dieselbe Karte in der Seitenleiste bzw. im Bottom Sheet (Entscheidung aus UX3a). Die Karte „Routendetails“ aus UX3a entfällt; Blöcke, Ids und Module (`js/route*.js`) sind unverändert, ebenso Texte und Berechnungen. Damit sind die Routendetails auch bei ausgeblendeter Seitenleiste sichtbar.

**Nicht im Umfang:** neue Analysen, geänderte Texte oder Berechnungen.

**Voraussetzungen:** UX3a.

**Risiken:** Höhe des Menüs auf kleinen Bildschirmen; Profil braucht Breite. Zu viel Inhalt in einem Menü. Gegenmaßnahme: einklappbar, Reiter statt langer Spalte.

**Abhängigkeiten:** RI4, RI5, RI8, RI9b, RI10b.

**Definition of Done:** Alle Routenblöcke im Menü, Funktion unverändert (bestehende Tests grün), Screenshots, ROADMAP und STYLEGUIDE aktualisiert, PR gemerged.

---

# UX4a – Punktinfo: Koordinaten und Höhe

Status: Umgesetzt. Schicht: Logik zuerst, dann Anzeige. Ersetzt WEB-T2 (Koordinaten) und WEB-T3 (Höhe) der Toolbox.

**Ziel:** Ein Klick auf die Karte zeigt Koordinaten und Höhe des Punkts in einem Popup.

**Umfang:**
- Reine Logik: Koordinatenformatierung (Dezimalgrad; weitere Formate nur, wenn gewünscht), Kopieren in die Zwischenablage.
- Höhe über `elevationAt` (RI12), mit dem Hinweis auf Quelle und Art (Oberflächenmodell kann von der Gipfelhöhe abweichen, Quelle Copernicus GLO-30, Namensnennung in der Fußzeile).
- Popup im gemeinsamen Popup-System (`.mr-popup`, `.mr-kv`); Vorrang bleibt bei Sperrungen, Schutzgebieten und Lawinenlage (deren Popups werden nicht verdrängt).

**Umsetzung:** `js/point_info_logic.js` (Koordinatenformat, Kopiertext, Höhentexte, Vorrangregel), `js/point_info.js` (Klick, Popup, Nachladen der Höhe). Koordinaten in Dezimalgrad mit fünf Stellen („47,26543° N, 11,39485° O“; Kopiertext mit Punkt „47.26543, 11.39485“, direkt in Karten-Apps einfügbar), Länge wird auf −180 bis 180 zurückgeholt. Die Höhe kommt aus `elevationAt` und erscheint nach „wird geladen …“; Fehler und NoData zeigen „nicht verfügbar“ mit Grund. Der Quellenhinweis steht im Popup (Copernicus GLO-30 als Oberflächenmodell, Ersatzquelle Terrain Tiles benannt, Abweichung von der Gipfelhöhe), die Namensnennung bleibt in der Fußzeile. Vorrang: Ein Klick, der ein Element mit `leaflet-interactive` trifft (Sperrung, Hinweis, Schutzgebiet, Lawinenregion, Route), öffnet nur dessen Popup; ebenso öffnet ein Klick in ein Popup oder auf ein Bedienelement kein Punktinfo-Popup. Ein spät eintreffendes Höhenergebnis überschreibt das Popup eines neueren Klicks nicht. Der Wetterabruf bei Kartenklick bleibt unverändert (Wetterkarte), bis UX4b das Wetter ins Popup holt. Nicht umgesetzt: weitere Koordinatenformate (UTM, Grad/Minuten), weil der Plan sie nur auf Wunsch vorsah.

**Nicht im Umfang:** Wetter im Popup (UX4b), weitere Infos, Messwerkzeuge (Entfernungen: WEB-T4, WEB-T5 bleiben eigene Pakete).

**Voraussetzungen:** RI12.

**Risiken:** Höhe kostet einen Netzabruf je Klick (Datenmenge und Wartezeit, Fehlerfall „Höhe nicht verfügbar“ muss sauber erscheinen). Klick-Konflikt mit Flächen- und Punkt-Popups. Gegenmaßnahme: Höhe nachladen, Koordinaten sofort zeigen.

**Abhängigkeiten:** RI12, D8a bis D8c.

**Definition of Done:** Koordinaten und Höhe im Klick-Popup, Fehlerzustände getestet, Vorrangregel getestet, ROADMAP (WEB-T2, WEB-T3 erledigt) und DATENQUELLEN aktualisiert, PR gemerged.

---

# UX4b – Punktinfo: Wetter im Popup

Status: Umgesetzt. Schicht: Anzeige. Entspricht WEB-T7 (Weather Intelligence Popup).

**Ziel:** Das Wetter am angeklickten Punkt erscheint im selben Popup wie Koordinaten und Höhe.

**Umfang:** Nur vorhandene Wetterdaten (`js/weather.js`, eine Abfrage je Punkt), Regeln wie in WEB-T7: keine neue Quelle, keine zweite Abfrage, Fehlerzustand wie heute.

**Umsetzung und Entscheidungen:** Das Popup aus UX4a hat einen dritten Abschnitt „Wetter“ (Reihenfolge: Koordinaten, Höhe, Wetter, Kopieren). `loadWeather` gibt jetzt die Vorhersage zurück; `initPointInfo(map, loadWeather)` ruft es bei jedem Kartenklick einmal auf und trägt dieselbe Antwort ins Popup ein, die auch die Wetterkarte füllt (der frühere Klick-Handler in `js/app.js` entfällt, es gibt keine zweite Abfrage). Angezeigt werden Temperatur und Zustand, gefühlt, Wind/Böen, Niederschlag (bisher abgefragt, aber unsichtbar), Nullgradgrenze und „Stand HH:MM Uhr · Open-Meteo“; fehlende Werte als „–“, Fehlerfall mit dem bisherigen Text „Wetterdaten sind gerade nicht abrufbar.“ (Anzeige in Popup und Wetterkarte, Zustand in der Datenstatus-Leiste wie bisher). Die Standorthöhe laut Wettermodell steht nicht im Popup, dort gilt die Modellhöhe des Höhenmodells (zwei Höhenangaben nebeneinander würden verwirren). Entscheidungen zu den offenen Punkten aus WEB-T7: kein Schalter, das Wetter gehört fest zum Punktinfo-Popup; „Für Kartenmitte“ und „Mein Standort“ aktualisieren nur die Wetterkarte (kein Popup); der Wetter-Pin bleibt nicht anklickbar. **Die Wetterkarte der Seitenleiste bleibt** (Startwert, Kartenmitte, Standort, Viertagesausblick); bei eingeklappter Seitenleiste ist das Wetter eines Klicks jetzt im Popup sichtbar, womit die in UX2b genannte Lücke geschlossen ist. Vorrang: Auch bei einem Klick auf eine Sperrung, ein Schutzgebiet, die Lawinenlage oder die Route wird das Wetter wie früher für die Wetterkarte geladen, das Popup bleibt aber deren eigenes.

**Nicht im Umfang:** neue Wettermodelle, GeoSphere (UX10), Wetterlogik erweitern.

**Voraussetzungen:** UX4a.

**Risiken:** Popup wird lang; Reihenfolge der Abschnitte festlegen (Koordinaten, Höhe, Wetter). Die Wetterkarte der Seitenleiste bleibt oder fällt weg (im PR entscheiden).

**Abhängigkeiten:** UX4a, UX2.

**Definition of Done:** Wetter im Klick-Popup, Seitenleiste konsistent, Tests, ROADMAP (WEB-T7 erledigt) aktualisiert, PR gemerged.

---

# UX5 – Karten im Kartenmenü klar benennen

Status: Umgesetzt. Schicht: Anzeige (Texte).

**Ziel:** Jede Karte im Menü „Karten & Layer“ hat einen eindeutigen Namen, der zeigt, was sie ist.

**Umfang:** Bezeichnungen der Basiskarten und Overlays prüfen und eindeutig machen (z. B. Kartenstil und Quelle); Reihenfolge und Gruppierung (Basiskarte, Ebenen) klären. Keine neuen Karten.

**Umsetzung und Textentscheidungen:**

| Vorher | Nachher | Zweite Zeile (Inhalt, Quelle) |
|---|---|---|
| Abschnitt „Kartenstil“ | „Basiskarte“, steht jetzt **vor** „Layer“ (die Basiskarte liegt unten, die Layer darauf) | – |
| OpenStreetMap | **Straßenkarte** | OpenStreetMap |
| Topo mit Höhenlinien | **Topokarte** | OpenTopoMap, Höhenlinien |
| Sperrungen & Hinweise | unverändert | Pins · Digitize the Planet |
| Schutzgebiete | unverändert | Flächen mit Regeln · Digitize the Planet |
| Lawinenlage | unverändert | Warnregionen · Lawinenwarndienste |
| „Aktive Overlays · 2 aktiv“ | „Aktive Layer · 2 von 3“ | – |

Begründung: Der Name sagt zuerst, was es für eine Karte ist (Straßenkarte, Topokarte), die Quelle steht darunter und stimmt mit der Namensnennung überein; „Overlay“ und „Kartenstil“ entfallen (der Nutzer sagt „Layer“, ein Stil ist es nicht). „Karten & Layer“ und „Layer“ bleiben, damit Hinweise wie „Unter „Layer“ einschalten“ und Doku gültig bleiben. Die Namen der Layer stimmen mit Filter, Legende und Datenstatus-Leiste überein, dort war nichts zu ändern; im Fließtext steht weiter „Sperrungen und Hinweise“, in Bezeichnungen „Sperrungen & Hinweise“. Technik: `addBaseLayer`/`addOverlay` in `js/layer_panel.js` nehmen eine optionale zweite Zeile (`detail`), eingetragen in `js/layers.js`. **Offener Punkt (Namensnennung):** Die Fußzeile nennt Digitize the Planet nur für „Sperrungen und Hinweise“, die Schutzgebiete kommen laut DATENQUELLEN ebenfalls von der DTP-Plattform; der Text der Fußzeile ist rechtlich relevant und wurde hier nicht geändert, die Anpassung ist vorzuschlagen und von Nutzer zu bestätigen.

**Nicht im Umfang:** neue Karten (UX6, UX7), neue Funktionen.

**Voraussetzungen:** keine.

**Risiken:** Bezeichnungen sind Textentscheidungen; Vorschläge vorher abstimmen. Legende und Namensnennung müssen dieselben Namen verwenden.

**Abhängigkeiten:** D7.

**Definition of Done:** Alle Karten klar benannt, Legende und Tests angepasst, Screenshots, STYLEGUIDE bei Bedarf, ROADMAP aktualisiert, PR gemerged.

---

# UX6 – Weitere Karten: Quellenentscheidung und Spike

Status: Umgesetzt (Entscheidungen getroffen; Messung im Browser am 04.12.2026 durchgeführt, Ergebnisse in DATENQUELLEN). Schicht: Recherche/Entscheidung, Prototyp außerhalb der Anwendung.

**Ziel:** Für jede gewünschte Karte klären, ob und wie sie rechtlich und technisch einbindbar ist.

**Umfang:** Kandidaten: freemap.eu (die verlinkte Ansicht trägt „premium“, Nutzungsbedingungen prüfen), Freizeitkarte OSM, OpenSlopeMap, Schummerungskarten Österreich. Je Quelle: Kachelschema und URL, Auflösung und Zoomstufen, Abdeckung, Lizenz und Namensnennung, Nutzungsbedingungen für Kachelserver (Produktivbetrieb und Last), Abruf aus dem Browser (CORS), Kosten, Aktualität. Ergebnis: Entscheidungsvorlage und Einträge in DATENQUELLEN.

**Ergebnis** (Belege und Einzelheiten in DATENQUELLEN, Abschnitt 7 „Weitere Kartenquellen für das Kartenmenü“):

| Karte | Entscheidung | Beleg, Bedingung |
|---|---|---|
| basemap.at Gelände (Schummerung Österreich) und Oberfläche | **Ja** | CC BY 4.0 und OGD Austria, auch kommerziell, Namensnennung „Datenquelle: basemap.at“, keine Gebühren; Zoom 0–17; nur Österreich mit Randgebieten; Endpunkt/Host per Spike bestätigen |
| Freemap (freemap.eu), Outdoor | **Später** | Kacheln frei, aber „contact the team before using them in larger or high-traffic projects“; Zoombereich und Premium-Grenzen unklar; Namensnennung CC-BY-SA 2.0 und OSM; Rückfrage beim Team, dann Spike |
| OpenSlopeMap | **Später** | CC BY-SA; Verwendung „in sonstigen Projekten/Webangeboten/Webseiten“ ohne ausdrückliche Zustimmung nicht erlaubt; Zustimmung einholen, danach WMTS-Beschreibung lesen |
| Freizeitkarte OSM | **Nein** | kein Online-Kachelserver, nur Downloads für Garmin und Android |

Wichtige Erkenntnis: Kartenkacheln brauchen kein CORS (Leaflet lädt sie als Bilder), die in RI11 gefundene CORS-Lage der Höhendaten blockiert die Karten also nicht. Annahmen zur Bestätigung durch den Nutzer: (1) „Schummerungskarten Österreich“ ist basemap.at Gelände; (2) Mountain Radar tritt als nicht-kommerzielles Projekt auf (entscheidend für OpenSlopeMap und Freemap). Das Netzwerk des Arbeitsrechners erreicht die Kachelserver nicht, daher misst `scripts/spike_tile_sources.html` im Browser: Laden, Größe, Abdeckung, WMTS-Beschreibung.

**Nicht im Umfang:** Einbindung in die Anwendung (UX7), eigene Kachelerzeugung.

**Voraussetzungen:** keine; sinnvoll nach UX5.

**Risiken:** Manche Anbieter erlauben Kachelabruf nur eingeschränkt oder gegen Entgelt; Namensnennungspflicht; Last auf freien Kachelservern. Keine Karte ohne belegte Nutzungserlaubnis.

**Abhängigkeiten:** DATENQUELLEN.

**Definition of Done:** Je Karte Entscheidung (ja, nein, später) mit Beleg, DATENQUELLEN ergänzt, UX7 nur für bestätigte Karten angepasst, PR gemerged.

---

# UX7 – Weitere Karten einbinden

Status: Geplant (nach UX6). Schicht: Anzeige und Konfiguration. Je bestätigter Karte ein kleiner PR.

**Ziel:** Bestätigte Karten stehen im Kartenmenü zur Wahl.

**Umfang:** Kachelebene, Name nach UX5, Namensnennung in Kartenquellenangabe und Fußzeile, Legende falls nötig (z. B. Hangneigungsfarben bei OpenSlopeMap), Hell/Dunkel-Verhalten, Wirkung auf die Kartenoptik (D12) prüfen.

**Anpassung nach UX6:** UX7 gilt nur für bestätigte Karten. **UX7a ist umgesetzt (02.12.2026)** als Layer „Schummerung Österreich“ (`reliefAt` in `js/map.js`, `mix-blend-mode: multiply`, Deckkraft 0,7, Grenzen Österreich, `maxNativeZoom` 17, Namensnennung in Kartenquelle und Fußzeile, Landingpage); die Messung am Browser (Endpunkt-Host, Optik über Straßen- und Topokarte) steht noch aus, weil die Entwicklungsumgebung basemap.at nicht erreicht. Freigegeben war **UX7a basemap.at Gelände (Schummerung Österreich), optional Oberfläche**: Name nach UX5-Muster („Schummerung Österreich“, zweite Zeile „Gelände 1 m · basemap.at“), Namensnennung „Datenquelle: basemap.at“ mit Link in Kartenquelle und Fußzeile; die graue JPEG-Kachel ist undurchsichtig, also Basiskarte oder Layer mit Transparenz (prüfen, ob `mix-blend-mode: multiply` über der Straßenkarte trägt); über Zoom 17 und außerhalb Österreichs fehlen Kacheln (`maxNativeZoom` 17, Verhalten und Hinweis festlegen). **UX7b Freemap Outdoor ist umgesetzt (02.12.2026)** als Basiskarte „Outdoorkarte“ (`freemap` in `js/map.js`, Kachelvorlage `https://outdoor.tiles.freemap.sk/{z}/{x}/{y}`, nativ bis Zoom 18, Namensnennung CC-BY-SA 2.0 und OpenStreetMap in Kartenquelle, Fußzeile und Landingpage). Die geplante Rückfrage beim Freemap-Team entfällt vorerst, weil die Seite nicht veröffentlicht wird (Entscheidung 02.12.2026); **vor einer Veröffentlichung oder bei größerer Nutzung ist die Anfrage nachzuholen** („contact the team before using them in larger or high-traffic projects“). Zoombereich und Optik sind im Browser noch nicht gemessen. **UX7c OpenSlopeMap ist zurückgestellt** (Entscheidung 02.12.2026: Verwendung braucht ausdrückliche Zustimmung, wir fragen nicht an); als Ersatz für eine Hangneigungsebene dient **UX7d Spike: Hangneigung selbst berechnen** (unten). Freizeitkarte entfällt.

**Nicht im Umfang:** nicht bestätigte Karten, eigene Kachelerzeugung (Ausnahme: der Spike UX7d).

**UX7d Spike – Hangneigung selbst berechnen (Frage, keine Umsetzung; Messseite und Rechenkern gebaut am 03.12.2026, Messung im Browser steht aus):** Kann die Anwendung eine Hangneigungsebene im Browser aus den bereits genutzten Höhendaten (`js/dem.js`: Copernicus GLO-30 über AWS Terrain Tiles, swissALTI3D) erzeugen, ohne Kachellizenz Dritter? Zu messen: (1) Genauigkeit und Auflösung (GLO-30 ca. 30 m) gegenüber swisstopo „Hangneigung über 30°" an Stichproben in der Schweiz; (2) Zeit und Speicher je Kachel (Sobel oder Horn-Verfahren über Terrarium-Kacheln im Canvas, Zoom 11 bis 14); (3) CORS für die Höhenkacheln, denn Canvas braucht CORS im Gegensatz zur reinen Anzeige; (4) Farbklassen (z. B. 30–35°, 35–40°, 40–45°, >45°) und Legende; (5) Lizenzlage der DEM-Quellen für abgeleitete Darstellungen (DATENQUELLEN); (6) Hinweis, dass die Karte kein Lawinenlagebericht ist (siehe Haftung). Ergebnis: Messseite `scripts/spike_hangneigung.html`, Befund in DATENQUELLEN, Entscheidung ja/nein für UX7e Einbau. Alternative bei Nein: swisstopo-Ebene nur für die Schweiz nach Prüfung von Endpunkt und Lizenz.

**Stand UX7d:** Rechenkern `js/slope_logic.js` (Horn-Verfahren, Klassen 30–35°, 35–40°, 40–45°, über 45°, Farben, Terrarium-Dekodierung; getestet in `scripts/test_slope_logic.html` mit künstlichen Geländen, noch nicht in der Anwendung eingebunden) und Messseite `scripts/spike_hangneigung.html` (zeichnet die Neigung als Ebene über OSM, misst CORS der Höhenkacheln, Hol- und Rechenzeit je Kachel bei Zoom 11 bis 13 an drei Orten und vergleicht an 8 Stichpunkten in der Schweiz mit der swisstopo-Ebene `ch.swisstopo.hangneigung-ueber_30`). Bekannte Grenzen des Verfahrens: Zellgröße ca. 26 m bei Zoom 12 (Mischmodell mit GLO-30, ein Oberflächenmodell: Wald und Gebäude erscheinen steiler), Randpixel der Höhenkacheln werden mit den Nachbarkacheln gerechnet (3×3 Abrufe je Kachel, Zwischenspeicher), die Karte ist keine Lawinenlage.

**UX7f basemap.at (umgesetzt 03.12.2026):** Auf Wunsch des Betreibers zusätzlich zur Schummerung (UX7a) die Basiskarten „Karte Österreich“ (`bmaphidpi`, `basemapAt`) und „Luftbild Österreich“ (`bmaporthofoto30cm`, `orthoAt`) sowie der Layer „Schummerung Oberfläche“ (`bmapoberflaeche`, `surfaceAt`, Multiplikation wie `reliefAt`) in `js/map.js` und `js/layers.js`; alle begrenzt auf Österreich mit Randgebieten (außerhalb bleibt die Karte leer), Zoom nativ 19 (Oberfläche 17), Namensnennung „Datenquelle: basemap.at“ (CC BY 4.0) in Kartenquelle, Fußzeile und Landingpage. Tests: `scripts/test_layer_names.html`. Offen: Messung der Endpunkte und Kachelnamen im Browser (die Entwicklungsumgebung erreicht basemap.at nicht), Verhalten der leeren Kachelfläche außerhalb Österreichs (kein Hinweistext).

**Messung UX7d (03.12.2026):** Mit AWS-Terrain-Tiles (26 m) stimmen 5 von 8 Schweizer Stichpunkte mit swisstopo überein, die Neigung steiler, feingliedriger Hänge wird unterschätzt; für Übersicht brauchbar, als Lawinenhinweis zu grob. Als Verbesserung für Österreich sind BEV-Höhendaten (Raster 5 m, CC BY 4.0 laut Metadatensatz; Laserscan 1 m) vorgesehen; zweite Messseite `scripts/spike_hangneigung_at.html`. Entscheidung über UX7e nach dieser Messung und der Lizenzprüfung.

**Zurückgestellt (03.12.2026):** Die Hangneigung ruht. Weitere Messungen: swisstopo-Vergleich bei Zoom 12, 13, 14 je 6 von 9 Punkten (dieselben drei Abweichungen; die Quelldaten mit etwa 10 m begrenzen, nicht die Zoomstufe); BEV-WMS und -WCS liefern keine Höhenwerte; das BEV-Laser-COG (1 m) ist BigTIFF und vom Leser noch nicht lesbar. Optionen, Aufwand und Startvorlage stehen in `docs/HANGNEIGUNG_UEBERGABE.md`.

**Voraussetzungen:** UX5, UX6.

**Risiken:** Lizenz, Namensnennung, Ladeverhalten, Sättigungsfilter der gedämpften Kartenoptik passt nicht zu jeder Karte.

**Abhängigkeiten:** UX5, UX6, D7, D12.

**Definition of Done:** Karte wählbar, Namensnennung sichtbar, Tests, Screenshots, DATENQUELLEN und ROADMAP aktualisiert, PR gemerged.

---

# UX8 – Kartenmaßstab

Status: Umgesetzt (02.12.2026). Schicht: Anzeige. Der Maßstab (`scaleControl` in `js/map.js`) steht oben links unter den Zoomknöpfen, weil unten links Seitenleiste und Routenmenü und unten rechts Dock, Legende und Quellenangabe liegen; Tests in `scripts/test_scale.html`. Mit dem Paket wurden auch die drei Basiskarten im Kartenmenü untereinander gestellt (nebeneinander brachen die Namen mitten im Wort).

**Ziel:** Ein Maßstabsbalken auf der Karte.

**Umfang:** Metrischer Maßstab (Leaflet-Maßstabsregler, bereits Teil von Leaflet, keine neue Bibliothek), Platz neben Legendenkarte und Quellenangabe, Hell/Dunkel, Tastatur nicht relevant; mobil kleiner Balken.

**Nicht im Umfang:** Messwerkzeuge (WEB-T4, WEB-T5), imperiale Einheiten.

**Voraussetzungen:** keine; Platz mit UX3a abstimmen.

**Risiken:** Überlappung mit Legendenkarte, Dock, Bottom Sheet und Routenmenü.

**Abhängigkeiten:** D9 bis D11, UX3a.

**Definition of Done:** Maßstab sichtbar und lesbar in allen Layouts (Desktop, Tablet, Mobil, hell, dunkel), Überdeckungstests, STYLEGUIDE und ROADMAP aktualisiert, PR gemerged.

---

# UX9 – Piktogramme der Schutzgebiets-Regeln überarbeiten

Status: Umgesetzt (02.12.2026). Schicht: Design. Entscheidung: kein eigenes Zeichnen, sondern zwei freie Sätze gleicher Bauart (Lucide ISC, Tabler Icons MIT; 24 px, Linie 2, runde Enden), als Pfaddaten in `js/icon_set.js` selbst gehostet; Erzeugung mit `scripts/build_icons.py`. Wo kein Symbol der Tierart existiert (Eule, Greifvogel, Fuchs, Bär, Frosch, Robbe), steht das Vogel-, Hirsch-, Pfoten- oder Fischsymbol der Gruppe; der Name steht immer daneben, das Symbol ist nur Zierde (`aria-hidden`). Regelsymbole sind nach Art der Regel gefärbt (Verbot, eingeschränkt, erlaubt), Tiersymbole gedämpft. Vergleichsbilder: `docs/design/ux9/`.

**Ziel:** Die Symbole für Regeln und Wildlife im Popup wirken ruhig und gehören zum Designsystem.

**Umfang:** Heute sind es Emojis (`js/popup_icons.js`, z. B. Adler, Pfotensymbol), die je nach Gerät unterschiedlich und comicartig aussehen. Ein einheitliches Linien-Symbolset im Stil des STYLEGUIDE (Stärke, Größe, Farbe über Tokens, Hell und Dunkel), selbst gehostet als SVG; Zuordnung wie bisher (Tierart, Regelthema, Standardsymbol). Vergleichsbilder vorher und nachher.

**Nicht im Umfang:** neue Inhalte, neue Regelthemen, Änderung der Daten.

**Voraussetzungen:** Lizenz der Symbole klären (eigene Zeichnung oder frei nutzbares Set mit Namensnennung); Zuordnungstabelle liegt in `js/popup_icons.js`.

**Risiken:** Lizenz und Namensnennung eines fremden Symbolsets; Lesbarkeit bei kleiner Größe; Barrierefreiheit (Alternativtexte, nicht nur Symbol).

**Abhängigkeiten:** D8a, STYLEGUIDE.

**Definition of Done:** Alle Symbole ersetzt, kein Emoji mehr im Popup, Tests der Zuordnung angepasst, Screenshots, Lizenz in DATENQUELLEN oder STYLEGUIDE, ROADMAP aktualisiert, PR gemerged.

---

# UX10 – GeoSphere: Quellenentscheidung (Wetter Österreich)

Status: Recherche abgeschlossen (03.12.2026), Entscheidungsvorlage in DATENQUELLEN („GeoSphere Austria“, Abschnitt „Entscheidungsvorlage UX10“); Messseite `scripts/spike_geosphere.html` am 04.12.2026 im Browser gemessen (Ergebnisse in DATENQUELLEN und ROADMAP); entspricht AP-2.1 „GeoSphere Integration“ (Phase 2). Schicht: Recherche/Entscheidung.

**Ziel:** Klären, welche GeoSphere-Daten sich als zusätzliche Wetterquelle eignen und wie sie eingebunden werden.

**Umfang:** Verfügbare Datensätze (Punktvorhersage, Modelle), Zugang und Schlüssel, Lizenz und Namensnennung, Abruf aus dem Browser (CORS), Abdeckung (Österreich, Alpenraum), Auflösung, Aktualität, Datenmenge; Vergleich mit Open-Meteo. Ergebnis: Entscheidungsvorlage und DATENQUELLEN.

**Nicht im Umfang:** Einbindung in die Anwendung (eigenes Paket nach der Entscheidung), Wetterrisiko-Bewertung.

**Voraussetzungen:** keine.

**Risiken:** Zugang ohne eigenen Server (Schlüssel im Browser nicht möglich), Lizenz, nur Österreich abgedeckt.

**Abhängigkeiten:** ROADMAP Phase 2, DATENQUELLEN.

**Definition of Done:** Entscheidung dokumentiert, DATENQUELLEN ergänzt, Folgepaket formuliert, PR gemerged.

**Ergebnis der Recherche (Kurzfassung):** Das Modell C-LAEF (1 km, 60 h, stündlich) ist über Open-Meteo (`models=geosphere_seamless`) ohne neue Schnittstelle nutzbar. Der direkte Data Hub hat offene CC-BY-Daten, aber 240 Anfragen je Stunde, einen Vorhersagemodus im Zustand „prerelease“ und nicht belegtes CORS. Der Nowcast (15 min, 3 h) wäre der einzige echte Mehrwert des direkten Zugangs.

**Umgesetzt am 03.12.2026 auf Wunsch ohne vorherige Messung** (Details und offene Annahmen: DATENQUELLEN, „Umsetzung“). Die Pakete selbst:

**Folgepakete:**
- **UX10a Wetter aus GeoSphere über Open-Meteo.** Anfrage mit `models=geosphere_seamless` für Punkte im Gebiet; Wetter am Punkt und Seitenleiste; Quellenzeile und Namensnennung; Tests mit gespeicherten Antworten (kein Netz). Voraussetzung: Spike bestätigt die Felder (Nullgrenze, Schneefall).
- **UX10b Nowcast vom Data Hub.** Niederschlag der nächsten 3 Stunden am Punkt; nur wenn der Spike CORS ohne Schlüssel bestätigt; Anfragen begrenzen (eine je Klick, Zwischenspeicher), Fehlerfall „Nowcast nicht verfügbar“.

---

# Nicht Teil dieses Plans (Ideen)

- Dauerhafter Browserspeicher für gespeicherte Routen (`navigator.storage.persist`) und Hinweis zum Export; kleines eigenes Paket bei Bedarf.
- Messwerkzeuge (Entfernungen: WEB-T4, WEB-T5) bleiben in der ROADMAP-Toolbox.
