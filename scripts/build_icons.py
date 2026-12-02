#!/usr/bin/env python3
"""Erzeugt js/icon_set.js aus den SVG-Dateien von Lucide (ISC) und Tabler Icons (MIT).

Aufruf: python3 scripts/build_icons.py <lucide-static/icons> <tabler/icons/outline>
Beide Sätze sind 24 px groß, Linienstärke 2, runde Enden; sie sehen als Familie gleich aus. Nur die unten gelisteten Symbole werden
übernommen. Neue Symbole: Name hier eintragen, Skript laufen lassen, js/icon_set.js einchecken (Lizenzhinweise stehen im Kopf der Datei).
"""
import re, sys, pathlib

LUCIDE = ["bird", "turtle", "worm", "squirrel", "rat", "rabbit", "fish", "shell", "bug", "cat", "dog", "paw-print", "leaf", "mountain",
          "drone", "kayak", "car", "tent", "flame", "cigarette", "trash-2", "volume-2", "trees", "gem", "bike", "snowflake", "waves",
          "camera", "toilet", "footprints", "map-pin"]
TABLER = ["deer", "pig", "bat", "butterfly", "spider", "paw", "horse", "mushroom", "parachute", "swimming", "fish-hook"]

def inner(path):
    s = path.read_text(encoding="utf-8")
    body = re.search(r"<svg[^>]*>(.*)</svg>", s, re.S).group(1)
    body = re.sub(r"<!--.*?-->", "", body, flags=re.S)
    body = re.sub(r'<path stroke="none"[^>]*/>', "", body)           # Tabler: leere Rahmenfläche
    body = re.sub(r"\s+", " ", body).strip()
    return body.replace(" />", "/>").replace("\\", "\\\\").replace("'", "\\'")

def main(lucide_dir, tabler_dir):
    rows = []
    for names, base in ((LUCIDE, pathlib.Path(lucide_dir)), (TABLER, pathlib.Path(tabler_dir))):
        for n in names:
            rows.append("  '%s': '%s'" % (n, inner(base / (n + ".svg"))))
    out = open(pathlib.Path(__file__).resolve().parent.parent / "js" / "icon_set.js", "w", encoding="utf-8")
    out.write(HEADER + ",\n".join(rows) + "\n};\n" + FOOTER)
    out.close()

HEADER = """// Liniensymbole für die Popups der Schutzgebiete (UX9). Erzeugt von scripts/build_icons.py, nicht von Hand ändern.
// Quellen (selbst gehostet, als Pfaddaten eingebettet): Lucide (ISC-Lizenz) und Tabler Icons (MIT-Lizenz), beide 24 px, Linie 2, runde Enden.
//   Lucide:  Copyright (c) Lucide Contributors 2025; Teile Copyright (c) Cole Bemis 2013-2023 (Feather, MIT).
//   Tabler:  Copyright (c) 2020-2024 Paweł Kuna.
// Die Lizenztexte erlauben Nutzung, Kopie und Änderung bei Beibehaltung dieses Hinweises (Volltexte: docs/DATENQUELLEN.md, Abschnitt Symbole).
// Farbe, Größe und Linienstärke kommen aus style.css (Tokens), die Symbole tragen currentColor.

export var ICONS = {
"""
FOOTER = """
// Inline-SVG eines Symbols; unbekannte Namen ergeben das neutrale Ortssymbol. Das Symbol ist reine Zierde (aria-hidden):
// der Name der Tierart bzw. der Regeltext steht immer daneben.
export function iconSvg(name) {
  var body = ICONS[name] || ICONS['map-pin'];
  return '<svg class="mr-ico" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + body + '</svg>';
}
"""
if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
