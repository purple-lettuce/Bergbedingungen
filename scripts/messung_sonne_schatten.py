"""Messung der Rechenzeit des Kartenlayers Sonne und Schatten (CT-3b) in Headless Chrome mit gedrosselter CPU.
Startet einen lokalen Webserver für das Repository, öffnet scripts/spike_sonne_schatten_laufzeit.html (lädt echte Höhenkacheln von swisstopo, Netz nötig) mit der Emulation
Emulation.setCPUThrottlingRate und gibt je Ausschnitt die Zeiten aus. Aufruf: python scripts/messung_sonne_schatten.py [Drosselung ...] [--szene=0,1] [--eager] (Standard: 1 und 4, alle Ausschnitte; --eager entpackt wie vor CT-3b ganze Kacheln statt Blöcke bei Bedarf).
Nicht Teil der Anwendung. Die Messung auf einem echten Gerät ersetzt das nicht."""
import functools, http.server, json, os, sys, threading, time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp_client import CDP
from run_js_tests import find_browser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# Typische Ausschnitte: Desktop-Fenster und Laptop bei Zoomstufe 15 (kleinste Stufe des Layers), Handy hochkant; alpines Gelände (Davos, Zermatt) und ein breites Tal (Chur)
SCENES = [
    ("Desktop 1440x900, Davos", dict(w=1440, h=900, lat=46.80, lon=9.84, z=15)),
    ("Desktop 1440x900, Zermatt", dict(w=1440, h=900, lat=46.02, lon=7.75, z=15)),
    ("Laptop 1280x720, Grindelwald", dict(w=1280, h=720, lat=46.62, lon=8.04, z=15)),
    ("Handy 390x800, Davos", dict(w=390, h=800, lat=46.80, lon=9.84, z=15)),
    ("Desktop 1440x900, Davos, Zoom 16", dict(w=1440, h=900, lat=46.80, lon=9.84, z=16)),
]


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve():
    handler = functools.partial(Quiet, directory=ROOT)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def measure(browser, base, scene, rate, port, extra="", shot=None, dark=False):
    p = scene
    cdp = CDP(browser, "about:blank", p["w"], p["h"], port=port)
    try:
        cdp.call("Emulation.setDeviceMetricsOverride", width=p["w"], height=p["h"], deviceScaleFactor=1, mobile=p["w"] < 600)
        cdp.call("Emulation.setCPUThrottlingRate", rate=rate)
        if dark:
            cdp.call("Emulation.setEmulatedMedia", features=[{"name": "prefers-color-scheme", "value": "dark"}])
        qs = "&".join("%s=%s" % kv for kv in p.items()) + extra
        cdp.call("Page.navigate", url="%s/scripts/spike_sonne_schatten_laufzeit.html?%s" % (base, qs))
        for _ in range(900):
            time.sleep(0.5)
            v = cdp.ev("window.__result ? JSON.stringify(window.__result) : ''", wait=False)
            if v:
                if shot:
                    cdp.shot(shot)
                return json.loads(v)
        return {"error": "Zeitüberschreitung"}
    finally:
        cdp.close()


def main(argv):
    only = [a for a in argv if a.startswith("--szene=")]
    picked = [int(x) for x in only[0].split("=")[1].split(",")] if only else list(range(len(SCENES)))
    rates = [float(a) for a in argv if not a.startswith("--")] or [1.0, 4.0]
    shot = [a.split("=", 1)[1] for a in argv if a.startswith("--bild=")]   # nur für Bilder zur Ansicht: Layer bleibt an, mit Karte darunter (--hell oder --dunkel, --datum=2026-12-21 --zeit=12:00)
    browser = find_browser()
    if not browser:
        print("Kein Chrome gefunden")
        return 1
    srv = serve()
    base = "http://127.0.0.1:%d" % srv.server_address[1]
    port = 9440
    for rate in rates:
        for i in picked:
            name, scene = SCENES[i]
            port += 1
            extra = "&lazy=0" if "--eager" in argv else ""
            if shot:
                dt = [a.split("=", 1)[1] for a in argv if a.startswith("--datum=")] or ["2026-12-21"]
                tm = [a.split("=", 1)[1] for a in argv if a.startswith("--zeit=")] or ["12:00"]
                extra += "&keep=1&base=1&date=%s&time=%s" % (dt[0], tm[0])
            r = measure(browser, base, scene, rate, port, extra, shot[0] if shot else None, "--dunkel" in argv)
            print("== Drosselung %gx, %s" % (rate, name))
            print(json.dumps(r, ensure_ascii=False))
            sys.stdout.flush()
    srv.shutdown()
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
