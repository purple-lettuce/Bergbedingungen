# Agenten-Workflow (Crunchtime)

> **Abgeschlossen am 06.12.2026.** Seitdem gilt wieder `docs/WORKFLOW.md`: ein Paket, ein Pull Request gegen `main`, Merge durch den Nutzer. Bilanz und offene Pakete stehen in `docs/ROADMAP.md`, Abschnitt „Arbeitsliste“. Der Zweig `crunchtime` ist vollständig in `feature/tourenplaner` enthalten und gelangt mit dessen Merge nach `main`. Die Skripte in `.claude/workflows/` und dieses Dokument bleiben für eine spätere Crunchtime; beim nächsten Einsatz `crunchtime` neu von `main` anlegen (Abschnitt „Einmaliges Setup“).
>
> Erkenntnisse aus dieser Crunchtime für den nächsten Einsatz: Testläufe mit `scripts/cdp_client.py` müssen ihr Chrome-Profil löschen (behoben am 06.12.2026, vorher füllten 448 Profile mit 14 GB das Laufwerk C:); Agenten-Arbeitsordner nach der Integration aufräumen (Entwürfe und Hilfsdateien blieben in `D:\Bergbedingungen-wt\*` liegen); Pakete, deren Status nur in der Landkarte nachgezogen wurde (LA-1), auch in der Arbeitsliste schließen.
>
> Stand der Beschreibung: 05.12.2026. Rollen- und Prompt-Details stehen in `.claude/workflows/rollen/`, die Skripte in `.claude/workflows/`. Der Standardablauf für Änderungen steht weiter in `docs/WORKFLOW.md`.

## Ziel

Arbeitspakete laufen autonom: Umsetzung, Prüfung, Freigabe mit lokalem Commit und Übernahme in den Integrationszweig `crunchtime`. Der Nutzer gibt nur frei, was nach außen geht.

## Abweichung vom Standardworkflow

- Kein Pull Request je Paket. Der Integrator committet direkt auf `crunchtime`.
- Entwickler und Prüfer ändern keine gemeinsamen Dateien (`docs/`, `README.md`, `scripts/run_js_tests.py`). Dadurch entstehen keine Merge-Konflikte in der Roadmap, wenn mehrere Pakete parallel laufen.
- Der Integrator schreibt Roadmap, Landkarte und Dokumentation im selben Merge-Commit wie den Code.
- Nach der Crunchtime gilt wieder `docs/WORKFLOW.md`.

## Rollen

| Rolle | Modell | Aufgabe | Schreibt | Darf nicht |
|---|---|---|---|---|
| Entwickler | `claude-sonnet-5-5` | Ein WP umsetzen, eigene Tests, Dokumentation als Text im Rückgabefeld. Bei Merge-Konflikt crunchtime in den eigenen Branch übernehmen | Worktree `ap/<slug>` (nur Code und Tests) | committen (Ausnahme: Abschluss des Konfliktmerges), pushen, `docs/` ändern, Hauptverzeichnis anfassen |
| Prüfer | `claude-opus-5-5` | Diff und Abnahme prüfen, Tests selbst laufen lassen, Befunde zurückgeben oder freigeben und Code committen | Commit auf `ap/<slug>` | Dokumentation committen, pushen, in crunchtime mergen |
| Integrator | `claude-sonnet-5-5` | Freigegebenen Branch in `crunchtime` mergen, Roadmap und Dokumentation übernehmen, Tests, bei Fehler Revert | Worktree `D:\Bergbedingungen-int` | pushen, `reset --hard`, Branches löschen |
| Qualität | `claude-sonnet-5-5` | Tests, Doku, Dateigrößen, Sicherheit prüfen, Bericht schreiben | Bericht außerhalb des Repos | Code ändern, committen |

Die Modelle sind je Rolle in den Skripten gesetzt (`MODELL_ENTWICKLER`, `MODELL_PRUEFER`, `MODELL_INTEGRATOR`).

## Ablauf je Arbeitspaket

1. **Entwickeln:** Der Entwickler aktualisiert seine Basis (`merge --ff-only crunchtime`), setzt um und testet seine Testseite. Er liefert `roadmap`, `doku` und `testseite` im Rückgabefeld. Blockiert er, stoppt das WP mit einer Frage.
2. **Prüfen:** Der Prüfer testet selbst. Keine Freigabe: Befunde gehen zurück an den Entwickler, bis zu drei Runden. Freigabe: Commit des Codes auf `ap/<slug>`.
3. **Integrieren:** Der Integrator mergt ohne Fast-Forward und ohne sofortigen Commit, trägt Roadmap, Dokumentation und Testseite ein, committet den Merge und führt die vollständige JS-Suite aus. Bei Fehlschlag wird der Merge zurückgenommen.
4. **Konflikt:** Kollidiert der Merge mit `crunchtime` (weil ein anderes Paket inzwischen Dateien derselben Stelle geändert hat), bricht der Integrator ab und meldet die Dateien. Der Entwickler übernimmt `crunchtime` in seinen Branch, löst den Konflikt dort und committet den Merge. Danach prüft der Prüfer erneut und der Integrator übernimmt. Die Konfliktrunden zählen zu den drei Runden mit.

Konflikte entstehen dadurch nur bei überlappendem Code, nicht bei Roadmap oder Dokumentation: Die Agents ändern keine gemeinsamen Dateien, und Integrationen laufen nacheinander.

Integrationen laufen nacheinander, damit sich Merges im selben Verzeichnis nicht überschneiden. Abhängigkeiten (`abhaengig`) werden abgewartet: Ein WP startet erst, wenn seine Vorgänger integriert sind.

Mögliche Endstatus: `integriert`, `blockiert` (Frage an den Nutzer), `konflikt` (nach drei Runden nicht gelöst), `offen` (Befunde nach drei Runden), `fehlgeschlagen`.

## Was ohne Nutzer passiert und was nicht

- **Ohne Nutzer, lokal:** Umsetzung, Tests, Commits auf `ap/*` und `crunchtime`, Roadmap-Einträge auf `crunchtime`, Qualitätsberichte.
- **Nur mit Nutzer:** `git push`, Pull Requests, Merge in `main` (ausgeliefert über GitHub Pages), Lizenz-, Datenschutz- und Produktentscheidungen, Bewertung der Lawinen-Inhalte, Live-Tests vor der Präsentation.

## Zweite Prüfung vor dem Merge

Vor jedem Merge von `crunchtime` in `main` prüft der Nutzer den Gesamtdiff manuell mit einem Modell außerhalb der Claude-Familie (GitHub Copilot Chat). Der Prüfer der Agenten ist ein Claude-Modell; diese zweite Prüfung ist die Kontrolle durch ein anderes Modell. Vorgehen:

1. `git -C D:\Bergbedingungen-int log --oneline main..crunchtime` und `git -C D:\Bergbedingungen-int diff main crunchtime --stat` ansehen.
2. Den Diff der Pakete einzeln an das Modell geben, mit den Abnahmekriterien aus der Arbeitsliste.
3. Befunde als Liste sammeln. Blocker und Mängel werden vor dem Merge in `main` behoben, über einen eigenen Lauf des Workflows oder von Hand.
4. Erst danach: Pull Request nach `main` und Merge durch den Nutzer.

## Einmaliges Setup

Die Agents arbeiten in eigenen Worktrees, damit der Arbeitsordner mit den unveröffentlichten Änderungen unberührt bleibt.

    git -C D:\Bergbedingungen branch crunchtime main
    git -C D:\Bergbedingungen worktree add D:\Bergbedingungen-int crunchtime
    New-Item -ItemType Directory -Force D:\Bergbedingungen-wt, D:\Bergbedingungen-berichte

## Start

Quelle der Pakete ist der Abschnitt „Arbeitsliste“ in ROADMAP.md. IDs und „Abhängig von“ werden von dort übernommen.

Arbeitspakete: Workflow `crunchtime-arbeitspakete` mit `args`:

    {
      datum: '2026-12-05',
      wps: [
        { id: 'CT-1', slug: 'ct-1', titel: '...', auftrag: '...', abnahme: ['...'], dateien: ['js/route_context_logic.js'], abhaengig: [] }
      ]
    }

Qualität: Workflow `crunchtime-qualitaet` mit `args: { datum: '2026-12-05' }`.

## Grenzen

- `crunchtime` setzt auf `main` (`24b84da`) auf. WEB-T4 (`feature/web-t4-entfernung-standort`, Commit `cfc4a44`) ist dort nicht enthalten. Die Abhängigkeit „Merge nach main“ bleibt beim Nutzer.
- Weitere Worktrees gehören anderen Sitzungen (z. B. `feature/web-t5-entfernung-zwei-punkte` unter `Temp\mr_t5`). Die Agents fassen sie nicht an.
- Die uncommitteten Änderungen an `docs/ROADMAP.md` im Hauptverzeichnis stammen von einer anderen Sitzung. Sie sind nicht im Integrationszweig. Vor dem Merge von `crunchtime` in `main` muss klar sein, welche Roadmap-Fassung gilt, sonst entsteht dort der Konflikt.
- `run_js_tests.py` überspringt ohne Browser mit Exit 0. Deshalb läuft überall `--require-browser`.
- Live-Tests (Lawinenberichte) hängen vom Netz ab. Sie werden als Befund ausgewiesen, nicht als Fehler gewertet.
- Browser-Messungen (Lighthouse) sind nicht Teil der Agents und bleiben ein eigenes Arbeitspaket.
- Die Agents arbeiten nur so gut wie die Abnahmekriterien. Unklare Arbeitspakete ergeben unklare Ergebnisse.
- Die Workflow-Skripte laufen nur, wenn sie aufgerufen werden. Ein Dauerbetrieb nach Zeitplan braucht eine Cron-Aufgabe, die an die Sitzung gebunden ist.

## Format eines Arbeitspakets

    {
      id: 'WEB-T4',                 // Kennung aus der Roadmap
      slug: 'web-t4',               // Kleinbuchstaben, für Worktree und Branch
      titel: '...',
      auftrag: '...',               // Was und warum, mit Verweis auf Roadmap-Abschnitt
      abnahme: ['...', '...'],      // prüfbar, jeweils mit Datei oder Messung
      dateien: ['js/...'],          // Richtwert
      abhaengig: [],                // IDs anderer WP
    }
