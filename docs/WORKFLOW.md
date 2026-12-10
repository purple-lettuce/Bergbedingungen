# Arbeitsablauf

Dieses Dokument ist die verbindliche Anleitung für alle Änderungen an Mountain Radar (Repository `Bergbedingungen`), für Menschen und für Agenten (GitHub Copilot, Claude). Ziel: Code, Dokumentation und Roadmap sind jederzeit synchron, und jede Person oder jeder Agent kann ohne Vorwissen das nächste Paket aufnehmen.

## Grundsätze

- **Die Dokumentation ist die Quelle der Wahrheit.** Codeänderungen werden gegen die aktuelle Dokumentation geprüft.
- **Es gibt genau eine Aufgabenliste:** die Arbeitsliste in [ROADMAP.md](ROADMAP.md). Keine eigenen To-do-Listen, Pläne oder Checklisten in anderen Dateien, im Code (`TODO`) oder in Issues. Neue Aufgaben werden als Paket in die Arbeitsliste eingetragen.
- **Den Gesamtstand je Bereich** zeigt nur die Plattform-Landkarte in der Roadmap.
- **Dauerhaftes Wissen** steht an festen Orten: Entscheidungen und Produktregeln in der Roadmap, Analyseverfahren, Konstanten und feste Hinweistexte in [METHODEN.md](METHODEN.md), Datenquellen mit Lizenz, Abruf und Messungen in [DATENQUELLEN.md](DATENQUELLEN.md), Gestaltung in [STYLEGUIDE.md](STYLEGUIDE.md), Architektur der Lawinenlage in [AVALANCHE_ARCHITECTURE.md](AVALANCHE_ARCHITECTURE.md), Zielbild und Architektur des Tourverlaufs (Zeit entlang der Route, Spuren, Beschattung) in [TOURVERLAUF.md](TOURVERLAUF.md) (Konzept ohne Aufgaben; ändert ein Paket den dortigen Spur-Vertrag oder die Architektur, zieht es das Dokument im selben Pull Request nach), Code-Aufbau in [README.md](../README.md). Ideen ohne Auftrag stehen in [IDEENSAMMLUNG.md](IDEENSAMMLUNG.md).
- **Nur reale Daten.** Keine Platzhalter, keine erfundenen Werte; fehlende Werte erscheinen als „unbekannt“, nie als 0.
- **Informieren statt entscheiden.** Keine Freigaben, Verbote, Gesamtrisiken oder Ampeln für eine Tour, solange die Roadmap das nicht ausdrücklich vorsieht.

## Ablauf je Arbeitspaket

1. **Paket wählen.** Ohne anderslautenden Auftrag gilt die Warteschlange der Roadmap-Übersicht (Spalte „Nr.“): das offene Paket mit der kleinsten Nummer, dessen Abhängigkeiten erledigt sind und dessen Status nicht „blockiert“ ist. Nutzerpakete (eigene Tabelle in der Übersicht) erledigt der Nutzer selbst, sie halten keinen Agenten auf, außer ein Paket nennt sie unter „Abhängig von“ (dann wird es übersprungen, bis der Nutzer sie erledigt hat). Ist ein Auftrag unklar oder fehlt eine Entscheidung, nicht raten: die Frage im Pull Request oder an den Nutzer stellen, das Paket als blockiert markieren und mit dem nächsten Paket der Warteschlange weitermachen.
2. **Zweig anlegen.** Immer von aktuellem `main`, ein Zweig je Paket: `feature/<kennung>-<kurz>`, `fix/<kurz>` oder `docs/<kurz>`. Keine gestapelten Zweige; ein Paket, das auf einem anderen aufbaut, beginnt erst nach dessen Merge.
3. **Umsetzen.** Reine Logik in eigene Module ohne DOM und ohne Leaflet, mit Testseite `scripts/test_*.html` (Muster: bestehende Tests). Oberfläche nur mit Komponenten und Tokens aus dem Styleguide, hell und dunkel, Desktop (ab 1200 px), klassisch (821 bis 1199 px) und mobil (bis 820 px), Touch-Ziele ab 44 px. Texte aus Daten nur über `textContent` oder `esc()`. Keine neuen Bibliotheken oder externen Ressourcen ohne Entscheidung in der Roadmap.
4. **Testen.** `python scripts/run_js_tests.py --require-browser` (braucht Chrome oder Edge) muss ohne Ausnahme grün sein: Der Pflichtlauf sperrt das Netz und hängt nicht von fremden Diensten ab. Neue Testseiten in `PAGES` in `scripts/run_js_tests.py` eintragen; eine Prüfung gegen einen echten Dienst gehört nie in `PAGES`, sondern in eine Seite `scripts/test_live_*.html` in `LIVE_PAGES` (Aufruf `python scripts/run_js_tests.py --require-browser --live`, optional und nicht Voraussetzung für einen Pull Request). Befunde des Live-Laufs (BEFUND) trägt der Agent als Paket in die Arbeitsliste ein. Python-Tests der Datenpipeline: `python scripts/test_*.py`. Oberflächen zusätzlich im Browser prüfen (lokaler Server: `python -m http.server 8000` im Repository, dann `http://localhost:8000/app.html`).
5. **Dokumentieren (im selben Pull Request).**
   - Roadmap: Paket in der Arbeitsliste auf „erledigt“ setzen und aus der Übersicht in den Abschnitt „Erledigt“ verschieben, Zeile des Bereichs in der Plattform-Landkarte nachziehen, Eintrag in der Versionshistorie. Neue Erkenntnisse, die Arbeit nach sich ziehen, als neues Paket eintragen.
   - METHODEN: bei neuen oder geänderten Analyseverfahren, Konstanten, Schwellen und festen Hinweistexten (Anker nicht umbenennen, der Code verlinkt sie).
   - DATENQUELLEN: bei neuen Quellen, geänderten Abrufen, Messungen, Lizenzfragen.
   - STYLEGUIDE: bei neuen oder geänderten Oberflächenteilen.
   - README: sichtbare Funktionen, Tabelle „Aufbau des Programmcodes“ bei neuen oder umbenannten Dateien.
   - IDEENSAMMLUNG: umgesetzte Ideen entfernen.
6. **Pull Request gegen `main`.** Ein Paket je Pull Request, Vorlage `.github/pull_request_template.md`. Screenshots (Desktop und mobil, hell und dunkel) gehören in die Beschreibung des Pull Requests, nicht ins Repository. Ins Repository kommen nur Bilder, die README oder Landing Page tatsächlich zeigen.
7. **Merge durch den Nutzer.** Danach prüfen, dass der Zweig wirklich in `main` liegt (`git merge-base --is-ancestor <zweig> origin/main`), und den Zweig löschen. `main` wird über GitHub Pages veröffentlicht: `https://purple-lettuce.github.io/Bergbedingungen/`.

## Messungen und Spikes

Einmalige Messungen (Datenquellen, Laufzeit, Kartenquellen) laufen als Skript oder Seite unter `scripts/` nur so lange, wie das Paket dauert. Das Ergebnis mit Zahlen, Datum und Methode kommt in DATENQUELLEN oder METHODEN; das Skript wird danach gelöscht, außer es wird wiederholt gebraucht (dann steht in der Roadmap oder in DATENQUELLEN, wofür). Temporäre Dateien (`_tmp*`, `_dbg*`, Screenshot-Ordner) werden nie committet.

## Definition of Done

Ein Paket ist erledigt, wenn:

- die Abnahme aus der Arbeitsliste erfüllt ist,
- die Tests des Pflichtlaufs grün sind,
- Roadmap (Arbeitsliste, Landkarte, Versionshistorie) und betroffene Dokumente aktualisiert sind,
- der Pull Request in `main` gemergt ist.
