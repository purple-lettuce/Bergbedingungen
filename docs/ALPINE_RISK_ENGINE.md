# Alpine Risk Engine

Konzept und Prinzipien. Den Stand je Bereich zeigt die Plattform-Landkarte der [ROADMAP](ROADMAP.md); dort stehen auch die Arbeitspakete.

## Vision

Mountain Radar soll nicht nur Daten anzeigen, sondern helfen, die Risiken einer geplanten Route besser zu verstehen.

Der Assistent in der App könnte ARI heißen: Alpine Risk Intelligence.

Die Alpine Risk Engine wertet Datenquellen entlang eines GPX-Tracks oder einer geplanten Route aus und stellt die Befunde strukturiert dar. Sie trifft keine Entscheidungen für den Nutzer, sie macht Risiken sichtbar.

Grundprinzip: „Informieren statt entscheiden.“

## Designprinzipien

- Keine Verbote
- Keine automatische Freigabe von Touren
- Transparente, nachvollziehbare Darstellung
- Jede Angabe nennt ihre Datenquelle und ihren Stand
- Jeder Hinweis muss erklärbar sein
- „Kein Eintrag“ heißt nie „keine Gefahr“
- Der Nutzer trifft die Entscheidung

## Einstufung (Entscheidung E9)

Es gibt keine Zahlenskala je Risikokategorie und keine Gesamtnote. Befunde tragen eine von drei Stufen: **info**, **hinweis**, **beachten**. Wie Einzelbefunde gegeneinander gewichtet werden, ist offen.

## Beispiel (Skizze)

So könnte eine Auswertung langfristig aussehen:

```text
Route Analyse

⚠ Gewitterwarnung ab 15:00
⚠ 3 Abschnitte > 35° Hangneigung
⚠ Ausgesetzter Grat
⚠ Wildruhezone betroffen
⚠ Stufe 3 Lawinenlage oberhalb 2200 m
⚠ Erhöhte Unfallhäufung
✅ Schutzhütte nach 4,2 km
✅ Trinkwasserstelle bei km 6,8
```

## Heutige Vorstufe: Befund-Zusammenfassung

Die Routenansicht zeigt ab 1200 px die Befund-Zusammenfassung „Was erwartet mich?“ (CT-2). Sie sammelt die Ergebnisse, die die Blöcke „Entlang der Route“ (Schutzgebiete, Sperrungen und Hinweise), „Lawinenlage entlang der Route“ und „Wetter entlang der Route“ ohnehin berechnen, und nennt je Eintrag den Abschnitt in Kilometern, die Quelle und den Stand. Quellen, die nicht geladen sind oder nichts liefern konnten, werden genannt. Es gibt keine Bewertung, keine Rangfolge und keine Empfehlung. Steigung sowie Sonne und Schatten entlang der Route stehen als eigene Blöcke daneben.

Als nächster Schritt ist ein Befundmodell (RI16) geplant, jetzt mit Zeitbezug: Befunde tragen neben dem Kilometerbereich auch eine Uhrzeit, die sich aus der Tourzeit des Nutzers ergibt (Startzeit und Tempo-Annahme, E22). Dazu kommen ein gemeinsames Streckenraster, ein Spur-Vertrag für jeden Faktor und beschreibende Zusammentreffen mehrerer Merkmale (E23); Zielbild, Architektur und Darstellung stehen in [TOURVERLAUF.md](TOURVERLAUF.md), Umfang und Stand der Pakete in der [ROADMAP](ROADMAP.md).

# Architektur

## Input

- GPX-Track (lokal geladen) oder
- im Tourenplaner geplante Route

Beide Wege ergeben dasselbe Routenmodell und dieselbe Auswertung.

## Segmentierung

Die Route wird in Abschnitte (von km bis km) aufgeteilt. Für jeden Abschnitt werden die Befunde der einzelnen Module ermittelt.

Geplant (Tourverlauf, [TOURVERLAUF.md](TOURVERLAUF.md)): Statt je Modul eigener Abschnitte gibt es ein gemeinsames Streckenraster (Proben alle 50 m) und je Faktor eine Spur nach einem einheitlichen Vertrag. Jeder Kilometer erhält aus Startzeit und Tempo des Nutzers eine Uhrzeit (Annahme, keine Prognose); zeitabhängige Module (Sonne und Schatten, Wetter, Lawinenlage mit Tageszeit) werten die Stelle zu dieser Uhrzeit aus. Das erste Anwendungsgebiet ist Österreich (E21).

# Risikomodule

## Wettermodul

- **Ziel:** Wetterrisiken entlang der Route erkennen.
- **Datenquellen:** Open-Meteo, GeoSphere Austria, Meteostat
- **Mögliche Risiken:** Gewitter, Starkregen, Wind, Hitze, Nebel

## Lawinenmodul

- **Ziel:** Lawinenrelevante Abschnitte erkennen.
- **Datenquellen:** Lawinenwarndienste (Euregio/ALBINA, SLF, weitere Länder)
- **Mögliche Risiken:** Gefahrenstufe, Exposition, Höhenbereich, Lawinenprobleme

## Schutzgebietsmodul

- **Ziel:** Konflikte mit Naturschutz erkennen.
- **Datenquellen:** Digitize the Planet, Länderdaten
- **Mögliche Risiken:** Wildruhezone, Sperrung, Betretungsverbot

## Geländemodul

- **Ziel:** Objektive Geländerisiken erkennen.
- **Datenquellen:** Höhenmodelle (z. B. Copernicus GLO-30, swissALTI3D, BEV für Österreich)
- **Mögliche Risiken:** Steilheit, Exposition, Absturzgelände, Geländeform

## Wegmodul

- **Ziel:** Wegcharakter analysieren.
- **Datenquellen:** OpenStreetMap, Overpass API
- **Wichtige Attribute:** `sac_scale`, `trail_visibility`, `surface`
- **Mögliche Risiken:** Schwierigkeit, Orientierung, Untergrund

## Infrastrukturmodul

- **Ziel:** Relevante Infrastruktur entlang der Route erkennen.
- **Datenquellen:** OpenStreetMap, Open Data
- **Objekte:** Hütten, Notunterkünfte, Quellen, Trinkwasser, Rettungspunkte

## Unfallmodul

- **Ziel:** Historische Unfallmuster erkennen.
- **Mögliche Datenquellen:** Alpinpolizei, SLF-Unfallstatistik
- **Mögliche Hinweise:** bekannte Unfallhäufungen, Lawinenereignisse, Absturzschwerpunkte

# Offene Fragen

- **Wie werden Einzelbefunde gewichtet?** Offen (E9).
- **Wann wird KI eingebunden?** Bisherige Haltung: in einer späten Projektphase, erst wenn die Module belastbare Daten liefern.
- **Wie wird mit widersprüchlichen Daten umgegangen,** zum Beispiel bei der Wegschwierigkeit? Offen.
