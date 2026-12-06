"""Echtlauf des Tourenplaners (TP-1) im Headless-Browser mit echtem Routingdienst, echtem Höhenmodell und echten Maus- bzw. Touch-Ereignissen
(Chrome DevTools Protocol, Input.dispatchMouseEvent / Input.dispatchTouchEvent): Punkte am Patscherkofel (Innsbruck) setzen, einer davon in einem
Schutzgebiet, Doppelklick, Punkt ziehen, Popup schließen, Routing und Luftlinie, Abschluss. Legt Screenshots unter docs/screenshots/ ab
(Desktop hell und dunkel, Mobil) und gibt einen Bericht aus. Nur manuell: python scripts/messung_tourenplaner.py"""
import os, sys, time, json, threading, http.server, functools
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp_client import CDP
from run_js_tests import find_browser, Quiet, ROOT

OUT = os.path.join(ROOT, 'docs', 'screenshots')
POINTS = [(47.2255, 11.4575), (47.2085, 11.4610), (47.2040, 11.4800)]   # Igls Talstation, Patscherkofel Bergstation, Richtung Osten (Schutzgebiet Nordhang dazwischen)

HELPERS = """
window.__mr = (async () => {
  const { map } = await import(location.origin + '/js/map.js');
  const PL = await import(location.origin + '/js/planner.js');
  return { map, PL };
})();
window.__px = async (lat, lon) => { const { map } = await window.__mr; const p = map.latLngToContainerPoint([lat, lon]); const r = map.getContainer().getBoundingClientRect(); return [r.left + p.x, r.top + p.y]; };
window.__state = async () => { const { PL } = await window.__mr; const s = PL.debugState(); return { n: s.plan.waypoints.length, legs: s.plan.legs.map(l => l.mode), results: s.results.map(r => r.state + '/' + r.elevation + '/' + (r.provider || '')), }; };
"""

def mouse(page, x, y, clicks=1):
    page.call("Input.dispatchMouseEvent", type="mouseMoved", x=x, y=y)
    for c in range(1, clicks + 1):
        page.call("Input.dispatchMouseEvent", type="mousePressed", x=x, y=y, button="left", clickCount=c)
        page.call("Input.dispatchMouseEvent", type="mouseReleased", x=x, y=y, button="left", clickCount=c)
    time.sleep(0.35)

def drag(page, x0, y0, x1, y1):
    page.call("Input.dispatchMouseEvent", type="mouseMoved", x=x0, y=y0)
    page.call("Input.dispatchMouseEvent", type="mousePressed", x=x0, y=y0, button="left", clickCount=1)
    for i in range(1, 11):
        page.call("Input.dispatchMouseEvent", type="mouseMoved", x=x0 + (x1 - x0) * i / 10, y=y0 + (y1 - y0) * i / 10, button="left", buttons=1)
        time.sleep(0.02)
    page.call("Input.dispatchMouseEvent", type="mouseReleased", x=x1, y=y1, button="left", clickCount=1)
    time.sleep(0.5)

def tap(page, x, y):
    page.call("Input.dispatchTouchEvent", type="touchStart", touchPoints=[{"x": x, "y": y}])
    page.call("Input.dispatchTouchEvent", type="touchEnd", touchPoints=[])
    time.sleep(0.45)

def settle(page, n=None, timeout=60):
    for _ in range(int(timeout / 0.5)):
        time.sleep(0.5)
        st = page.ev("window.__state()")
        if (n is None or st["n"] == n) and all(not r.startswith("pending") and "/pending/" not in r for r in st["results"]):
            return st
    return page.ev("window.__state()")

def run(page, label, w, mobile):
    report = {}
    page.ev(HELPERS, False)
    page.ev("(async () => { const { map } = await window.__mr; map.setView([47.214, 11.468], %d, { animate: false }); })()" % (13 if mobile else 14))
    time.sleep(2)
    if mobile:
        page.ev("document.querySelector('.mr-sheet__handle').click()", False)
        time.sleep(0.5)
    page.ev("document.getElementById('route-plan').click()", False)
    time.sleep(0.8)
    def px(p):   # Bildschirmposition jedes Mal neu: die Statusleiste kann umbrechen und die Karte verschieben
        return page.ev("window.__px(%f, %f)" % p)
    xy = [px(p) for p in POINTS]
    act = tap if mobile else mouse
    # Start mit Doppelklick (darf nur einen Punkt setzen und nicht zoomen)
    zoom0 = page.ev("(async () => (await window.__mr).map.getZoom())()")
    if mobile:
        tap(page, *xy[0])
    else:
        mouse(page, xy[0][0], xy[0][1], clicks=2)
    st = page.ev("window.__state()")
    report["doppelklick_ein_punkt"] = st["n"] == 1
    report["kein_zoom"] = page.ev("(async () => (await window.__mr).map.getZoom())()") == zoom0
    time.sleep(0.6)
    act(page, *px(POINTS[1]))   # Routing zur Bergstation
    page.ev("document.querySelector('#route-planner input[value=\"straight\"]').click()", False)
    time.sleep(0.6)
    act(page, *px(POINTS[2]))   # Luftlinie über das Schutzgebiet
    st = settle(page, 3)
    report["nach_drei_klicks"] = st
    report["sprung_statusleiste_px"] = round(px(POINTS[0])[1] - xy[0][1], 1)
    if not mobile:
        # Punkt 2 ziehen (echte Maus) und Popup per Klick daneben schließen
        before = page.ev("(async () => (await window.__mr).PL.debugState().plan.waypoints[1])()")
        p1 = px(POINTS[1])
        drag(page, p1[0], p1[1], p1[0] + 40, p1[1] + 25)
        after = page.ev("(async () => (await window.__mr).PL.debugState().plan.waypoints[1])()")
        report["ziehen_verschiebt"] = abs(after["lat"] - before["lat"]) > 1e-5 and page.ev("window.__state()")["n"] == 3
        st = settle(page, 3)
        time.sleep(0.6)
        p0 = px(POINTS[0])
        mouse(page, *p0)   # Klick auf den Start öffnet das Punkt-Popup
        report["popup_offen"] = page.ev("!!document.querySelector('.mr-popup--plan')", False)
        mouse(page, p0[0] - 120, p0[1] - 60)   # daneben: schließt nur
        report["schliessklick_setzt_keinen_punkt"] = page.ev("window.__state()")["n"] == 3
    report["status"] = page.ev("document.querySelector('#route-planner [data-role=status]').textContent", False)
    report["hinweise"] = page.ev("document.querySelector('#route-planner [data-role=notes]').textContent", False)
    report["probleme"] = page.ev("document.querySelector('#route-planner [data-role=issues]').textContent", False)
    report["warnung"] = page.ev("(() => { const w = document.getElementById('warn'); return w && !w.hidden ? w.textContent : ''; })()", False)
    page.shot(os.path.join(OUT, "tourenplaner_%s_planung.png" % label))
    if mobile:
        page.ev("document.querySelector('.mr-planbar [data-role=bar-finish]').click()", False)
    else:
        page.ev("document.querySelector('#route-planner [data-role=finish]').click()", False)
    time.sleep(3)
    report["fertig_info"] = page.ev("document.getElementById('route-info').textContent", False)[:400]
    report["zusammenfassung"] = page.ev("(() => { const s = document.getElementById('route-summary'); return s && !s.hidden ? s.textContent.slice(0, 260) : ''; })()", False)
    report["entlang"] = page.ev("document.getElementById('route-context').textContent.slice(0, 260)", False)
    page.shot(os.path.join(OUT, "tourenplaner_%s_fertig.png" % label))
    return report

def main():
    browser = find_browser()
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = "http://127.0.0.1:%d/" % server.server_address[1]
    report = {}
    for label, w, h, dark, mobile in (("desktop", 1440, 900, False, False), ("desktop-dunkel", 1440, 900, True, False), ("mobil", 390, 800, False, True)):
        page = CDP(browser, base + "app.html", w, h, port=9341)
        try:
            page.call("Emulation.setDeviceMetricsOverride", width=w, height=h, deviceScaleFactor=1, mobile=mobile)
            if mobile:
                page.call("Emulation.setTouchEmulationEnabled", enabled=True, maxTouchPoints=1)
            if dark:
                page.call("Emulation.setEmulatedMedia", features=[{"name": "prefers-color-scheme", "value": "dark"}])
            page.call("Page.navigate", url=base + "app.html")
            time.sleep(5)
            report[label] = run(page, label, w, mobile)
        except Exception:
            import traceback
            report[label] = {"fehler": traceback.format_exc()[-600:]}
        finally:
            page.close()
    server.shutdown()
    print(json.dumps(report, ensure_ascii=False, indent=1))

if __name__ == "__main__":
    main()
