# Ideensammlung

> Letzte Aktualisierung: 06.12.2026
>
> Ideen sind keine Aufgaben; wird eine Idee konkret, kommt sie als Paket in die Arbeitsliste der ROADMAP.

Diese Datei sammelt Ideen, Visionen und mögliche Erweiterungen von Mountain Radar, die (noch) keinen Auftrag haben. Eine Idee darf unausgereift, unrecherchiert, technisch fragwürdig oder weit in der Zukunft sein. Umgesetzte Ideen werden hier gestrichen; der aktuelle Stand steht in der Plattform-Landkarte der [ROADMAP](ROADMAP.md).

---

# Personalisierte Tourenbewertung

## Integration von Gesundheits- und Leistungsdaten

Mountain Radar betrachtet nicht nur die Tour selbst, sondern auch ihre Eignung für den jeweiligen Nutzer. Der Fokus verschiebt sich von „Kann man diese Tour machen?“ zu „Kann ICH diese Tour aktuell machen?“.

**Mögliche Datenquellen:** Garmin Connect (Garmin APIs), Apple Health, Google Health Connect, Suunto, Polar, Coros, weitere Plattformen.

**Mögliche Daten:**

- Fitness: VO₂max, FTP, Trainingszustand, Trainingsbelastung, Leistungsprognosen
- Erholung: Recovery Time, Body Battery, Trainingsbereitschaft, Schlafqualität, Schlafdauer
- Herz-Kreislauf: Ruhepuls, Herzfrequenzvariabilität (HRV), Belastungspulse
- Aktivität: Trainingsstunden, Wochenkilometer, Höhenmeter, Tourenhistorie, Bergsportaktivitäten

**Mögliche Fragestellungen:**

- Ist diese Tour für mich aktuell sinnvoll?
- Bin ich ausreichend erholt?
- Passt die Tour zu meinem aktuellen Leistungsniveau?
- Ist meine geplante Route deutlich anspruchsvoller als mein bisheriges Training?
- Sollte ich aufgrund meiner aktuellen Belastung eine Alternative wählen?

**Beispielauswertung:**

```text
Die Tour ist grundsätzlich möglich.

Zu beachten:

- 1.900 hm Aufstieg
- deutlich oberhalb deiner durchschnittlichen Wochenbelastung
- Recovery Time noch nicht abgeschlossen
- Lawinenstufe 2
- erhöhtes Absturzrisiko im Gipfelbereich

Empfehlung:

Alternative Route mit geringerer Belastung prüfen.
```

**Langfristig** berücksichtigt die Bewertung Umweltfaktoren (Wetter, Schutzgebiete, Wildlife, Regeln, Sperrungen, Lawinenlage, Unfallereignisse, Absturzrisiko) und persönliche Faktoren (Fitness, Erfahrung, Trainingszustand, Erholung, Belastbarkeit).

**Einschätzung:** potenziell eines der stärksten Alleinstellungsmerkmale; der Nutzen entsteht vor allem zusammen mit der Routenauswertung (GPX und Tourenplaner) und einem KI-Assistenten.

---

# Risikobewertung & Sicherheit

## Persönliches Risikoprofil

Nutzer hinterlegen ihr Profil (Bergwanderer, Trailrunner, Skitourengeher, Hochtourengeher, Mountainbiker), damit Risiken unterschiedlich bewertet werden können.

## Risiken gewichten

Ein Skitourengeher interessiert sich stärker für Lawinen, ein Trailrunner für Absturzrisiken, ein Mountainbiker für Wegsperren.

---

# Community Features

## Community-Meldungen

Nutzer melden Hinweise, z. B. umgestürzte Bäume, Wegschäden, neue Sperrungen, beschädigte Beschilderungen.

## Community-Bestätigung

Mehrere Nutzer bestätigen eine Meldung; dadurch steigt die Vertrauenswürdigkeit.

## Gefahrenmeldungen

Spontane Hinweise durch Nutzer, z. B. frischer Steinschlag, vereiste Passagen, Lawinenabgänge.

---

# Erweiterte Tourenanalyse

## Aus dem Marktvergleich (07.12.2026)

Ideen aus den Selbstbeschreibungen von Miraneve, skitour.app und Komoot ([TOURVERLAUF.md](TOURVERLAUF.md), Abschnitt 2); keine ist beauftragt.

- **Tagesplan mit Umkehrzeit** (skitour.app: „Tagesplan mit Startzeit und Umkehrzeit“). Die Umkehrzeit ist eine Empfehlung und damit Nicht-Ziel; denkbar wäre eine vom Nutzer selbst gesetzte Marke auf der Zeitachse („Umkehr um 13:00“), die Mountain Radar nur anzeigt, nie vorschlägt.
- **Schneebedeckung aus Satelliten** (Miraneve: Sentinel-2 für Schnee, Sentinel-1 für Nassschnee) als Spur oder Layer; seit 10.12.2026 als Spike SNOW-1 in der Arbeitsliste der Roadmap (Copernicus HR-S&I).
- **Wetterstationen** mit der letzten Messung entlang der Route (Miraneve) und **Webcams** am Weg.
- **3D-Ansicht und Flug entlang der Route** (skitour.app).
- **Hütten mit Winterstatus, Parkplätze, Lifte, Bushaltestellen** als Punkte entlang der Route (skitour.app); gehört zum Infrastrukturmodul.
- **Untergrund-Aufschlüsselung** (Komoot, „surface type breakdown“) aus OSM-Daten.
- **Lawinenlage im Lauf des Tages** als Animation entlang der Zeitachse (Miraneve zeigt „morgens Stufe 1, nachmittags Stufe 2“), sobald TV-7 die Tageszeit trägt.

## Touren vergleichen

Mehrere Touren oder GPX-Tracks gegeneinander vergleichen.

## Alternative Routenvorschläge

Nach einer Analyse Alternativen vorschlagen.

## Saisonale Empfehlungen

Empfehlungen auf Basis von Jahreszeit, Wetter, Lawinenlage, Schutzgebieten, Hangneigung und Schneelage (z. B. exolabs).

## GPX-Qualitätsbewertung

Analyse eines Tracks nach Risiko, Schwierigkeit, Exposition und Schutzgebieten.

---

# Historische Auswertungen

## Historische Lawinenereignisse

Technisch vorbereitet: Archiv der Bulletins und Unfallquellen nach dem Provider-Muster, siehe [AVALANCHE_ARCHITECTURE.md](AVALANCHE_ARCHITECTURE.md), Abschnitt 12.

## Unfallhistorie einer Region

## Historische Risikoentwicklung

Beispiel: Lawinenunfälle der letzten 10 Jahre.

---

# Berichte & Exporte

## PDF-Tourenbericht

Automatischer Export mit Wetter, Risiken, Schutzgebieten, Lawinenlage und Zusammenfassung.

## Tourensteckbrief

## Risikobericht

---

# KI-Funktionen

## KI-generierte Tourenzusammenfassung

## Gespräch mit der Tour

Der Nutzer stellt Fragen zu einer geplanten Tour.

## Risiken erklären

Die KI erklärt Fachbegriffe und Einschränkungen.

---

# Kartenfunktionen

## Höhenabhängige Lawinenlage per Geländemodell

Die Gefahrenstufe je Höhenband nicht nur im Popup, sondern auf der Karte darstellen: Die Höhengrenze des Berichts (z. B. 2600 m) wird mit einem Höhenmodell in eine Maske oder Höhenlinie umgesetzt und auf die Polygone der Region angewendet.

Hindernisse: Die Grenze wechselt täglich, die Waldgrenze (`treeline`) hat in den Daten keinen Zahlenwert, ALBINA und SLF färben selbst nur nach der höchsten Stufe, und der SLF gibt bei den Gefahrenstufen keine Höhe an (nur bei den Lawinenproblemen). Analyse: [LAWINENLAGE_ANALYSE.md](LAWINENLAGE_ANALYSE.md), Abschnitt 4.

Verwandt: Expositionslayer (Gefahr nur für Hänge der genannten Expositionen anzeigen).

## Expositionslayer

Die Hangrichtung (Exposition) als Kartenebene, ähnlich den Layern Hangneigung und Sonne und Schatten. Die Exposition wird für die Route bereits berechnet, aber nicht angezeigt.

## 3D-Geländedarstellung

## Regenradar als Kartenebene

Der Nowcast zeigt den Niederschlag der nächsten 3 Stunden heute nur als Textzeile am Punkt; eine Ebene mit Radarbild und Animation (letzte Stunde, nächste 3 Stunden) gibt es nicht.

Noch nicht bewertet. Mögliche Quellen (Rechercheergebnisse in [DATENQUELLEN.md](DATENQUELLEN.md)): GeoSphere Nowcast als Raster (Data Hub, Abruf als Bild ungeklärt), Südtirol Radar (CC0), MeteoSwiss RZC/CombiPrecip (nur Dateien, kein Kartenbild), DWD RADOLAN (WMS). Offene Fragen: Kartenbild ohne eigenen Server (WMS/Kacheln mit CORS?), Abdeckung des Alpenraums aus mehreren Diensten, Animation und Bedienung.

## Weitere Koordinatenformate

Koordinaten in der Punktinfo zusätzlich als UTM (und Grad/Minuten) anzeigen und kopieren; heute nur Dezimalgrad.

---

# Routen im Browser

## Dauerhafter Browserspeicher

Gespeicherte Routen mit `navigator.storage.persist()` vor dem automatischen Löschen durch den Browser schützen, dazu ein Hinweis zum Export. Bisher bewusst nicht eingebaut, weil die Anfrage ein Bestätigungsfenster auslösen kann.

---

# Offline-Funktionen

## Offline-Layerpakete

Regionale Downloads, z. B. Tirol, Karwendel, Ötztal, Allgäu.

## Offline-Tourenanalyse

---

# Langfristige Visionen

## Digitaler Tourenassistent

## Individuelle Tourenbewertung

Die Plattform betrachtet nicht nur die Route selbst, sondern deren Eignung für den jeweiligen Nutzer.

## Persönlicher Bergführer

Individuelle Empfehlungen auf Basis von Wetter, Risiken, Fitness, Erholung, Erfahrung und Jahreszeit.
