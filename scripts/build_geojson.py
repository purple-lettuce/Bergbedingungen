"""Baut data/protected_areas_alps.geojson aus data/protected_areas_alps.json.

Neben Geometrie, Name, Kategorie und Beschreibung werden lesbare Informationen zu
Wildlife und Regeln übernommen (nur das, was das Frontend im Popup anzeigt):

- Wildlife: Die Schutzgebiete verweisen nur per ID auf Verknüpfungseinträge. Die id im Eintrag ist die id der
  Verknüpfung (GET /wildlife), nicht die der Tierart. Über die Tabelle links in data/wildlife_entities.json
  (Verknüpfung -> protected_entity_id, scripts/fetch_wildlife.py) führt der Weg zum Schutzgut; dessen Name und Art
  (FAUNA, FLORA, HABITAT) stammen aus derselben Datei, nur aus Daten der Digitize API. Was dort nicht steht, wird
  nicht angezeigt; es gibt keine eigenen Zuordnungstabellen.
- Regeln: Es wird der ausgeschriebene Regeltext der API übernommen (text_de, sonst
  text, sonst text_en). Regeln ohne Text werden bewusst weggelassen: Aus Aktivität
  und Bedingungen allein lässt sich nicht sicher ableiten, ob etwas erlaubt oder
  verboten ist.

Kompakt: Namen und Regeltexte stehen einmal in Tabellen am Ende der FeatureCollection
("wildlife_names", dazu parallel "wildlife_types", "rule_texts"), die Gebiete verweisen darauf über Indizes
(properties.w, properties.r). IDs von Wildlife und Regeln gelangen nicht in die Datei.

Aufruf:
  python3 scripts/build_geojson.py [--wildlife-key SCHLUESSEL]

--wildlife-key legt fest, in welchem Feld eines Wildlife-Eintrags der Verweis auf die
Referenzliste steht, falls die automatische Erkennung ihn nicht findet.
"""

import argparse
import json
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from geo_simplify import TOLERANCE_M, simplify_coordinates  # noqa: E402
from wildlife_lookup import entity_pairs  # noqa: E402

DATA_DIR = os.path.join(
    os.path.dirname(__file__),
    "..",
    "data"
)

INPUT_FILE = os.path.join(DATA_DIR, "protected_areas_alps.json")
WILDLIFE_FILE = os.path.join(DATA_DIR, "wildlife_entities.json")
OUTPUT_FILE = os.path.join(DATA_DIR, "protected_areas_alps.geojson")

NAME_KEYS = ("name_de", "name", "name_en")
TEXT_KEYS = ("text_de", "text", "text_en")

# Felder, in denen ein Verweis auf die Wildlife-Referenzliste stehen kann (in dieser Reihenfolge).
REF_KEYS = ("protected_entity_id", "wildlife_id", "wildlife", "wildlife_species_id", "species_id", "species")
# Felder mit "_id", die sicher etwas anderes bezeichnen.
NOT_REF_KEYS = {"protected_area_id", "area_id", "parent_id", "category_id", "organization_id",
                "source_id", "activity_id", "state_id", "country_id",
                # Felder der Verknüpfung selbst (Regel, Jahreszeit, Tageszeit, Wetter): keine Schutzgüter
                "connected_rule_id", "season_id", "daytime_id", "weathercondition_id"}

MAX_RULES = 8  # Regeln pro Gebiet, wichtige (is_important) zuerst


def pick_text(d, keys):
    """Erster nicht leerer Text aus den angegebenen Feldern eines Dicts."""
    if not isinstance(d, dict):
        return None
    for k in keys:
        v = d.get(k)
        if isinstance(v, str) and v.strip():
            return " ".join(v.split())
    return None


def as_key(v):
    """Vergleichsschlüssel für IDs (Zahl oder Zahl als Text)."""
    if isinstance(v, bool):
        return None
    if isinstance(v, int):
        return v
    if isinstance(v, str) and v.strip().lstrip("-").isdigit():
        return int(v)
    return None


def load_wildlife_lookup(path):
    """Kennung des Schutzguts -> lesbarer Name aus data/wildlife_entities.json."""
    if not os.path.exists(path):
        return {}
    with open(path, encoding="utf-8") as f:
        doc = json.load(f)
    lookup = {}
    for key, name in (doc.get("entities") or {}).items():
        ident = as_key(key)
        if ident is not None and isinstance(name, str) and name.strip():
            lookup[ident] = name.strip()
    return lookup


def load_wildlife_extras(path):
    """(links, types) aus data/wildlife_entities.json.

    links: id der Verknüpfung (Wildlife-Eintrag im Schutzgebiet) -> Kennung des Schutzguts,
    types: Kennung des Schutzguts -> Art (FAUNA, FLORA, HABITAT). Fehlen die Felder (ältere Datei), sind beide leer.
    """
    if not os.path.exists(path):
        return {}, {}
    with open(path, encoding="utf-8") as f:
        doc = json.load(f)
    links, types = {}, {}
    for key, value in (doc.get("links") or {}).items():
        a, b = as_key(key), as_key(value)
        if a is not None and b is not None:
            links[a] = b
    for key, value in (doc.get("types") or {}).items():
        ident = as_key(key)
        if ident is not None and isinstance(value, str) and value.strip():
            types[ident] = value.strip().upper()
    return links, types


def resolve_wildlife(item, lookup, forced_key=None):
    """Liefert (Name, verwendetes Feld) oder (None, None).

    Es wird nie über das Feld "id" des Eintrags aufgelöst: Bei Verknüpfungsdatensätzen
    ist das die ID der Verknüpfung, nicht die der Tierart, und würde falsche Namen liefern.
    """
    if isinstance(item, str):
        return (item.strip() or None), "text"
    if not isinstance(item, dict):
        return None, None

    # 1. Name steht direkt im Eintrag
    name = pick_text(item, NAME_KEYS)
    if name:
        return name, "name"

    # 2. Verschachteltes Wildlife-/Schutzgut-Objekt mit Namen
    for _, nested_name in entity_pairs(item):
        return nested_name, "verschachtelt"

    # 3. Verweis auf die Referenzliste
    keys = [forced_key] if forced_key else list(REF_KEYS) + sorted(
        k for k in item
        if (k.endswith("_id") or k.endswith("_uuid")) and k not in REF_KEYS and k not in NOT_REF_KEYS and k != "id"
    )
    for k in keys:
        v = item.get(k)
        if isinstance(v, dict):  # verschachtelt: {"wildlife": {"id": .., "name_de": ..}}
            name = pick_text(v, NAME_KEYS)
            if name:
                return name, k
            v = v.get("id")
        ident = as_key(v)
        if ident is not None and ident in lookup:
            return lookup[ident], k
    return None, None


def season_text(rule):
    """'01.12.–30.04.' aus season_start/season_end (Jahr 2000), sonst None."""
    def fmt(v):
        if isinstance(v, str) and len(v) >= 10 and v[4] == "-" and v[7] == "-":
            return f"{v[8:10]}.{v[5:7]}."
        return None
    a, b = fmt(rule.get("season_start")), fmt(rule.get("season_end"))
    return f"{a}–{b}" if a and b else None


def readable_rules(rules):
    """Regeltexte eines Gebiets: wichtige zuerst, ohne Doppelte, begrenzt."""
    if not isinstance(rules, list):
        return []
    items = []
    for i, rule in enumerate(rules):
        text = pick_text(rule, TEXT_KEYS)
        if not text:
            continue
        season = season_text(rule)
        if season and season not in text:
            text += f" ({season})"
        important = isinstance(rule, dict) and bool(rule.get("is_important"))
        items.append((0 if important else 1, i, text))
    items.sort()
    out = []
    for _, _, text in items:
        if text not in out:
            out.append(text)
    return out[:MAX_RULES]


class Table:
    """String-Tabelle: jeder Text steht einmal, Verweise sind Indizes."""

    def __init__(self):
        self.items = []
        self.index = {}

    def add(self, text):
        if text not in self.index:
            self.index[text] = len(self.items)
            self.items.append(text)
        return self.index[text]


def count_positions(coords):
    """Anzahl der Positionen in verschachtelten Koordinatenlisten."""
    if not coords:
        return 0
    if isinstance(coords[0], (int, float)):
        return 1
    return sum(count_positions(c) for c in coords)


def build(areas, lookup, forced_key=None, links=None, types=None, tolerance_m=TOLERANCE_M):
    """Gibt (geojson, Statistik) zurück.

    Die Geometrie wird für die Anzeige vereinfacht (scripts/geo_simplify.py, tolerance_m Meter, 5 Nachkommastellen);
    Name, Kategorie, Beschreibung und alle weiteren Eigenschaften bleiben unverändert.

    links: {id der Verknüpfung: Kennung des Schutzguts} (data/wildlife_entities.json), types: {Kennung: Art}.
    Die id eines Wildlife-Eintrags im Schutzgebiet ist die id der Verknüpfung. Ist sie in links bekannt, ist der Weg zum
    Schutzgut eindeutig, und die Heuristik über andere Felder wird nicht mehr herangezogen (sie könnte IDs verwechseln).
    """
    wildlife_table, rule_table = Table(), Table()
    wildlife_types = []         # Art je Eintrag der Tabelle wildlife_names (gleicher Index), None = unbekannt
    wildlife_index = {}         # (Name, Art) -> Index
    stats = {"areas": 0, "wildlife_items": 0, "wildlife_resolved": 0, "wildlife_unresolved_samples": [],
             "wildlife_keys": {}, "rule_items": 0, "rules_kept": 0, "vertices_in": 0, "vertices_out": 0, "areas_dropped": 0}
    features = []

    for area in areas:
        geometry = (area.get("geodata") or {}).get("geometry")
        if not geometry:
            continue
        stats["areas"] += 1

        props = {
            "uuid": area.get("uuid"),
            "name": area.get("name"),
            "category_id": area.get("category_id"),
            "summary": area.get("summary_de")
                       or area.get("summary")
                       or "",
        }

        wild = []
        for item in area.get("wildlife") or []:
            stats["wildlife_items"] += 1
            eid = links.get(as_key(item.get("id"))) if links and isinstance(item, dict) else None
            if eid is not None:
                name, via = lookup.get(eid), "verknüpfung"
            else:
                name, via = resolve_wildlife(item, lookup, forced_key)
            if name:
                stats["wildlife_resolved"] += 1
                stats["wildlife_keys"][via] = stats["wildlife_keys"].get(via, 0) + 1
                kind = (types or {}).get(eid)
                key = (name, kind)
                if key not in wildlife_index:
                    wildlife_index[key] = len(wildlife_types)
                    wildlife_table.items.append(name)
                    wildlife_types.append(kind)
                idx = wildlife_index[key]
                if idx not in wild:
                    wild.append(idx)
            elif len(stats["wildlife_unresolved_samples"]) < 3:
                stats["wildlife_unresolved_samples"].append(item)
        if wild:
            props["w"] = wild

        stats["rule_items"] += len(area.get("rules") or [])
        texts = readable_rules(area.get("rules"))
        stats["rules_kept"] += len(texts)
        if texts:
            props["r"] = [rule_table.add(t) for t in texts]

        stats["vertices_in"] += count_positions(geometry.get("coordinates"))
        coordinates = simplify_coordinates(geometry.get("type"), geometry.get("coordinates"), tolerance_m)
        if not coordinates and geometry.get("coordinates"):
            stats["areas"] -= 1
            stats["areas_dropped"] += 1         # alle Polygone des Gebiets sind nach dem Runden entartet
            continue
        geometry = {"type": geometry.get("type"), "coordinates": coordinates}
        stats["vertices_out"] += count_positions(geometry["coordinates"])
        features.append({"type": "Feature", "geometry": geometry, "properties": props})

    geojson = {"type": "FeatureCollection", "features": features}
    if wildlife_table.items:
        geojson["wildlife_names"] = wildlife_table.items
        if any(wildlife_types):
            geojson["wildlife_types"] = wildlife_types
    if rule_table.items:
        geojson["rule_texts"] = rule_table.items
    return geojson, stats


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--wildlife-key", help="Feld mit dem Verweis auf die Wildlife-Referenzliste")
    args = parser.parse_args()

    with open(INPUT_FILE, encoding="utf-8") as f:
        areas = json.load(f)

    lookup = load_wildlife_lookup(WILDLIFE_FILE)
    links, types = load_wildlife_extras(WILDLIFE_FILE)
    if not lookup:
        print("Hinweis: data/wildlife_entities.json fehlt oder ist leer (scripts/fetch_wildlife.py ausführen, "
              "siehe docs/WILDLIFE_ANALYSE.md). Wildlife wird nur übernommen, wenn der Name direkt im Eintrag steht.")
    elif not links:
        print("Hinweis: data/wildlife_entities.json enthält keine Verknüpfungen (Feld links, scripts/fetch_wildlife.py "
              "erneut ausführen). Wildlife-Einträge ohne direkten Verweis auf das Schutzgut bleiben unaufgelöst.")

    geojson, st = build(areas, lookup, args.wildlife_key, links, types)

    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        json.dump(geojson, f, ensure_ascii=False, separators=(",", ":"))

    print(f"{st['areas']} Features geschrieben")
    print(f"Wildlife: {st['wildlife_resolved']} von {st['wildlife_items']} Einträgen aufgelöst "
          f"({len(geojson.get('wildlife_names', []))} verschiedene Namen)")
    if geojson.get("wildlife_types"):
        kinds = {}
        for k in geojson["wildlife_types"]:
            kinds[k or "unbekannt"] = kinds.get(k or "unbekannt", 0) + 1
        print("  Arten:", ", ".join(f"{k} ({n})" for k, n in sorted(kinds.items())))
    if st["wildlife_keys"]:
        print("  aufgelöst über Feld:", ", ".join(f"{k} ({n})" for k, n in st["wildlife_keys"].items()))
    if st["wildlife_resolved"] < st["wildlife_items"]:
        print("  WARNUNG: nicht aufgelöste Wildlife-Einträge, Beispiele:")
        for s in st["wildlife_unresolved_samples"]:
            print("   ", json.dumps(s, ensure_ascii=False)[:300])
        print("  Tipp: --wildlife-key <Feld> angeben, wenn der Verweis in einem anderen Feld steht.")
        if any(isinstance(s, dict) and as_key(s.get("id")) in lookup for s in st["wildlife_unresolved_samples"]):
            print("  Die id dieser Einträge kommt in der Referenzliste vor. Bezeichnet sie die Tierart selbst "
                  "(und nicht eine Verknüpfung), dann: --wildlife-key id")
    print(f"Regeln: {st['rules_kept']} Texte übernommen aus {st['rule_items']} Regeln "
          f"({len(geojson.get('rule_texts', []))} verschiedene Texte); Regeln ohne Text werden ausgelassen")
    if st["areas_dropped"]:
        print(f"Gebiete ohne gültiges Polygon verworfen: {st['areas_dropped']}")
    print(f"Geometrie vereinfacht ({TOLERANCE_M:g} m): {st['vertices_in']} -> {st['vertices_out']} Stützpunkte")
    print(f"Größe:{os.path.getsize(OUTPUT_FILE) / 1e6:.1f} MB")
    print(OUTPUT_FILE)


if __name__ == "__main__":
    sys.exit(main())
