# Wildlife-Auflösung: Datenmodell und Prüfung

Stand: 06.12.2026; Zahlen aus dem Workflow-Lauf „Schutzgebiete aktualisieren“ vom 29.10.2026 (`data/wildlife_probe.json`, `data/wildlife_entities.json`, `data/protected_areas_alps.geojson`).

Dieses Dokument erklärt, wie die Popups der Schutzgebiete zu den Namen der Schutzgüter (Tiere, Pflanzen, Lebensräume) kommen, und wie die Zuordnung geprüft wurde.

## Ergebnis in Kürze

- Alle 564 Schutzgüter, auf die Verknüpfungen verweisen, sind mit Namen und Art aufgelöst (`result` in `data/wildlife_probe.json`: 564 von 564).
- In der Karte tragen 685 Schutzgebiete Wildlife-Angaben; die GeoJSON-Datei enthält 187 verschiedene Namen (111 `FAUNA`, 42 `FLORA`, 34 `HABITAT`), das größte Gebiet hat 45 Einträge.
- Die Namen stammen ausschließlich aus der Digitize API. Es gibt keine eigenen Zuordnungstabellen, und was die API nicht liefert, wird nicht angezeigt.

## Datenmodell der Digitize API

| Quelle | Inhalt | Lauf vom 29.10.2026 |
| --- | --- | --- |
| Wildlife-Einträge in den Gebietsdetails (`fetch_protected_area_details_v2.py`, `fields=all`) | `id` der **Verknüpfung** und Metadaten (`presence_from`, `connected_rule_id`, `season_id`, ...), **kein** `protected_entity_id` | – |
| `GET /wildlife` | Verknüpfungen: `id`, `protected_area_uuid`, `protected_entity_id`, `created_at`, `updated_at`; keine Namen | 2923 Zeilen |
| `GET /protected-entities` | Stammdaten der Schutzgüter: `id`, `name`, `name_scientific`, `red_list_category`, `species_description`, `type` (`FAUNA`, `FLORA`, `HABITAT`) | 8079 Zeilen |

Die Abfragen `GET /wildlife?fields=all` und `GET /protected-entities?fields=all` antworteten im Lauf mit HTTP 400; die Abfragen ohne `fields` liefern die genannten Felder.

Der Weg zum Namen führt deshalb über zwei Schritte: `/wildlife` → `/protected-entities`.

## Auflösungsweg

**`scripts/fetch_wildlife.py`** sucht die Namen nur in offiziellen DTP-Quellen: zuerst `GET /wildlife?fields=all`, dann die Endpunkte, die das OpenAPI-Schema der API für Schutzgüter oder Arten deklariert (ist das Schema nicht lesbar, etwa weil lokal `pyyaml` fehlt, der bekannte Endpunkt `/protected-entities`), zuletzt `GET /protected-areas/{uuid}/wildlife`. Es schreibt:

- `data/wildlife_entities.json`: `entities` (Kennung → Name), `types` (Kennung → Art) und `links` (Verknüpfung → Kennung des Schutzguts), nur für Schutzgüter, die in Verknüpfungen vorkommen.
- `data/wildlife_probe.json`: Diagnosebericht mit den abgefragten Adressen (Erfolg oder Fehler, Zeilen, Feldnamen), den relevanten Pfaden des Schemas, einem unveränderten Beispieleintrag von `/wildlife` und der Quote aufgelöster Schutzgüter.

Liefert ein Lauf keine Namen, bleibt eine vorhandene `wildlife_entities.json` unverändert, statt geleert zu werden. Gemeinsame Hilfen für Erkennung und Kennungen liegen in `scripts/wildlife_lookup.py`.

**`scripts/build_geojson.py`** löst jeden Wildlife-Eintrag eines Gebiets auf: Eintrag (`id` der Verknüpfung) → `links` → Kennung des Schutzguts → Name und Art. Namen, Arten und Regeltexte stehen einmal als Tabellen am Ende der GeoJSON-Datei (`wildlife_names`, parallel `wildlife_types`, `null` = Art unbekannt), die Gebiete verweisen per Index darauf (`properties.w`). Einträge ohne aufgelösten Namen werden weggelassen; hat ein Gebiet keinen, erscheint im Popup kein Wildlife-Bereich. Mit `--wildlife-key` (auch als Eingabe des Workflows) lässt sich das Feld mit dem Verweis ausdrücklich festlegen, falls die API ihr Format ändert.

**Popup:** Tiere stehen unter „Wildlife“ mit einem Symbol nach dem Tiernamen, Pflanzen (`FLORA`) und Lebensräume (`HABITAT`) getrennt darunter unter „Pflanzen und Lebensräume“ mit festem Symbol. Seit UX9 sind es Liniensymbole (Lucide, Tabler; `js/icon_set.js`), die Zuordnung steht in `js/popup_icons.js`. Nicht erkannte Tiernamen bekommen ein neutrales Pfotensymbol. Die Symbole sind reine Darstellung, der Text bleibt unverändert.

## Regel: nie raten

- Ein Name wird nur übernommen, wenn die API ihn zusammen mit der Kennung des Schutzguts liefert. Namen verschachtelter Objekte ohne Bezug zu Wildlife (zum Beispiel der Name des Schutzgebiets) werden nicht übernommen.
- Die `id` eines Wildlife-Eintrags wird nie direkt als Kennung eines Schutzguts verwendet; sie ist die Kennung der Verknüpfung.
- Ist die `id` in `links` bekannt, wird nicht über andere Felder gesucht. `connected_rule_id`, `season_id`, `daytime_id` und `weathercondition_id` zählen ausdrücklich nicht als Verweis, weil ihre Werte mit Kennungen von Schutzgütern zusammenfallen können.
- Keine eigenen Namenslisten, keine Namen aus Gebietsbeschreibungen, keine Platzhalter.

## Prüfung der Zuordnung an echten Daten

Gebietsdetails vom 23.10.2026, `/wildlife` vom 29.10.2026:

- Alle 1321 `id`-Werte der Wildlife-Einträge in den Gebieten kommen in `/wildlife` vor.
- Bei allen Gebieten, die sich über Name und Änderungszeitpunkt eindeutig einer `uuid` zuordnen lassen (alle bis auf 38), stimmt bei **allen 1315** Verknüpfungen `protected_area_uuid` mit der `uuid` des Gebiets überein. Die Zuordnung `id` → `protected_entity_id` ist damit belegt und kein Zufall überlappender Wertebereiche.

Tests mit nachgebildeten Antworten: `scripts/test_fetch_wildlife.py`, `scripts/test_build_geojson.py` (laufen auch im Workflow vor dem Abruf).

## Ergebnis eines Laufs prüfen

1. Actions → **Schutzgebiete aktualisieren** → Run workflow.
2. Die Zusammenfassung des Laufs nennt unter „Wildlife-Auflösung“ die Quelle der Namen und die Quote aufgelöster Schutzgüter.
3. `data/wildlife_probe.json` zeigt Adressen, Felder und das echte Aussehen der Einträge.

## Vorgeschichte

Bis zum 28.10.2026 erschienen keine Tiernamen. Der erste Ansatz las die `id` der Wildlife-Einträge als Kennung der Art; sie ist aber die Kennung der Verknüpfung, und Namen standen weder in den Gebietsdetails noch in `/wildlife`. Die Dokumentation der API beschreibt die Felder nicht, und die API war aus der Entwicklungsumgebung nicht erreichbar, nur aus GitHub Actions. Die Pipeline wurde deshalb so gebaut, dass sie die Namen nur in offiziellen Quellen sucht und ihren Befund in `wildlife_probe.json` dokumentiert. Der Lauf vom 29.10.2026 zeigte: Die Namen liefert `/protected-entities`; es fehlte nur der Verweis von den Gebieten auf die Schutzgüter, den `/wildlife` liefert. Seitdem löst die Pipeline über die Verknüpfungen auf.
