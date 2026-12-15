#!/usr/bin/env python3
"""Führt alle JavaScript-Testseiten aus PAGES (scripts/test_*.html) in einem Headless-Browser aus; Seiten aus REALTIME_PAGES laufen in echter Zeit
über scripts/cdp_client.py. Neue Testseiten werden in PAGES eingetragen.

Pflichtlauf (ohne --live): Der Browser erreicht nur den eigenen Testserver (127.0.0.1), jeder Zugriff auf Dienste im Netz scheitert sofort.
Das Ergebnis hängt dadurch nicht von der Verbindung, der Antwortzeit oder den Antworten fremder Dienste ab. Diese Seiten müssen grün sein.
Live-Lauf (--live): Seiten aus LIVE_PAGES fragen echte Dienste ab (kein Pflichtlauf). Abweichungen erscheinen als BEFUND, nicht als Fehler;
ohne erreichbaren Dienst gilt eine Prüfung als übersprungen. Neue Befunde werden als Paket in die Arbeitsliste der Roadmap eingetragen.

Gebraucht wird Chrome, Chromium oder Edge. Ohne Browser endet das Skript mit Hinweis (Exit 0), mit
--require-browser mit Fehler. Aufruf: python scripts/run_js_tests.py [--require-browser] [--live] [test_seite.html ...]
(ohne Seiten: alle aus PAGES, mit --live alle aus LIVE_PAGES; eine namentlich genannte Seite aus LIVE_PAGES läuft immer live)
Exit 1: im Pflichtlauf ein Fehler; im Live-Lauf ein Befund oder eine Seite ohne Ergebnis.
"""
import functools
import http.server
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import time

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
PAGES = [
    "test_avalanche_logic.html",
    "test_avalanche_frontend.html",
    "test_protected_areas.html",
    "test_status_bar_logic.html",
    "test_geocode_logic.html",
    "test_weather_menu.html",
    "test_layout.html",
    "test_sidebar.html",
    "test_layer_names.html",
    "test_scale.html",
    "test_nowcast.html",
    "test_slope_logic.html",
    "test_routebar.html",
    "test_sheet_logic.html",
    "test_start_logic.html",
    "test_search_logic.html",
    "test_landing.html",
    "test_gpx.html",
    "test_route_model.html",
    "test_route_load.html",
    "test_route_stats.html",
    "test_profile.html",
    "test_route_store.html",
    "test_route_overlay.html",
    "test_route_context.html",
    "test_route_avalanche.html",
    "test_route_avalanche_logic.html",
    "test_route_weather.html",
    "test_route_weather_logic.html",
    "test_route_weather_hourly_logic.html",
    "test_dem_logic.html",
    "test_point_info_logic.html",
    "test_point_info.html",
    "test_dem_tiff.html",
    "test_dem.html",
    "test_route_slope_logic.html",
    "test_sun_logic.html",
    "test_route_aspect_logic.html",
    "test_route_grid_logic.html",
    "test_slope_reference_logic.html",
    "test_route_summary_logic.html",
    "test_slope_sun_logic.html",
    "test_route_slope_view.html",
    "test_route_sun_logic.html",
    "test_route_sun_view.html",
    "test_tour_state.html",
    "test_tour_input_view.html",
    "test_slope_layer.html",
    "test_sun_layer.html",
    "test_gpx_write.html",
    "test_planner_logic.html",
    "test_routing_api.html",
    "test_planner.html",
    "test_tour_time_logic.html",
    "test_finding_logic.html",
]
LIVE_PAGES = ["test_live_route_weather.html"]   # fragen echte Dienste ab (Open-Meteo); nicht im Pflichtlauf, Aufruf mit --live; laufen in echter Zeit
OFFLINE_ARGS = ["--proxy-server=direct://", "--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1"]   # nur 127.0.0.1 ist erreichbar (Pflichtlauf)
REALTIME_PAGES = {"test_routebar.html", "test_route_store.html", "test_route_overlay.html", "test_route_avalanche.html", "test_route_weather.html", "test_dem_tiff.html", "test_dem.html", "test_planner.html", "test_start_logic.html"}   # brauchen echte Zeit (IndexedDB läuft in einem eigenen Thread); laufen über scripts/cdp_client.py
CANDIDATES = [
    os.environ.get("BROWSER", ""),
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
]


def find_browser():
    for c in CANDIDATES:
        if c and os.path.exists(c):
            return c
    for name in ("google-chrome", "chromium", "chromium-browser", "msedge"):
        found = shutil.which(name)
        if found:
            return found
    return None


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def main(argv):
    browser = find_browser()
    if not browser:
        print("Kein Chrome/Chromium/Edge gefunden, JavaScript-Tests übersprungen (BROWSER=Pfad setzen).")
        return 1 if "--require-browser" in argv else 0
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = "http://127.0.0.1:%d/scripts/" % server.server_address[1]
    exit_code = 0
    try:
        pages = [a for a in argv if not a.startswith("--")] or (LIVE_PAGES if "--live" in argv else PAGES)
        for page in pages:
            live = page in LIVE_PAGES
            print("== " + page + ("  (live: echte Dienste, Abweichungen sind Befunde)" if live else ""))
            exit_code |= run_page(browser, base + page, live)
    finally:
        server.shutdown()
    return exit_code


def fetch_dom(browser, url):
    with tempfile.TemporaryDirectory() as profile:
        cmd = [browser, "--headless=new", "--disable-gpu", "--no-sandbox", "--no-first-run", "--user-data-dir=" + profile] + OFFLINE_ARGS + [
               "--virtual-time-budget=60000", "--dump-dom", url]
        try:
            out = subprocess.run(cmd, capture_output=True, timeout=120).stdout.decode("utf-8", "replace")
        except subprocess.TimeoutExpired:
            print("Browser-Zeitüberschreitung")
            return None
    m = re.search(r'<pre id="result">(.*?)</pre>', out, re.S)
    if not m:
        print("Kein Testergebnis im Browser (JavaScript-Fehler beim Laden?)")
        return None
    import html
    return html.unescape(m.group(1))


def fetch_realtime(browser, url, block_network=True):
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from cdp_client import CDP
    page = CDP(browser, url, block_network=block_network)
    try:
        for _ in range(120):
            time.sleep(0.5)
            text = page.ev("document.getElementById('result').textContent", False)
            if text and text.startswith("{"):
                return text
        print("Browser-Zeitüberschreitung")
        return None
    finally:
        page.close()


def run_page(browser, url, live=False):
    name = url.rsplit("/", 1)[-1]
    if live:
        out = fetch_realtime(browser, url, block_network=False)   # echte Zeit und echtes Netz
    else:
        out = fetch_realtime(browser, url) if name in REALTIME_PAGES else fetch_dom(browser, url)
    if out is None:
        print("BEFUND: kein Ergebnis" if live else "FEHL: kein Ergebnis")
        return 1
    res = json.loads(out)
    skipped = 0
    for r in res["results"]:
        if r["ok"] and r.get("skipped"):
            skipped += 1
            print("übersp. " + r["name"])
        elif r["ok"]:
            print("ok   " + r["name"])
        else:
            print(("BEFUND " if live else "FEHL ") + r["name"] + ": " + r["error"])
    print("%d bestanden, %d %s%s" % (res["passed"] - skipped, res["failed"], "Befunde" if live else "fehlgeschlagen", ", %d übersprungen" % skipped if skipped else ""))
    return 1 if res["failed"] else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))