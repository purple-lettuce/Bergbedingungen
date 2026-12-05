"""Echtlauf des Tourenplaners (TP-1) im Headless-Browser mit echtem Routingdienst und echtem Höhenmodell: setzt Punkte am Patscherkofel (Innsbruck),
einen Abschnitt per Routing, einen als Luftlinie, und legt Screenshots unter docs/screenshots/ ab (Desktop hell und dunkel, Mobil). Nur manuell."""
import os, sys, time, json, threading, http.server, functools
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp_client import CDP
from run_js_tests import find_browser, Quiet, ROOT

OUT = os.path.join(ROOT, 'docs', 'screenshots')

def main():
    browser = find_browser()
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = "http://127.0.0.1:%d/" % server.server_address[1]
    report = {}
    for label, w, h, dark in (("desktop", 1440, 900, False), ("desktop-dunkel", 1440, 900, True), ("mobil", 390, 800, False)):
        page = CDP(browser, base + "app.html", w, h, port=9340)
        try:
            page.call("Emulation.setDeviceMetricsOverride", width=w, height=h, deviceScaleFactor=1, mobile=(w < 500))
            if dark:
                page.call("Emulation.setEmulatedMedia", features=[{"name": "prefers-color-scheme", "value": "dark"}])
            time.sleep(3)
            page.ev("""(async () => {
              const base = location.origin + '/js/';
              const { map } = await import(base + 'map.js');
              const L = window.L;
              map.setView([47.21, 11.46], 13, { animate: false });
              document.getElementById('route-plan').click();
              await new Promise(r => setTimeout(r, 300));
              function click(lat, lng) { map.fire('click', { latlng: L.latLng(lat, lng), containerPoint: map.latLngToContainerPoint([lat, lng]), originalEvent: { target: map.getContainer() } }); }
              click(47.2255, 11.4575);   // Igls, Talstation
              click(47.2085, 11.4610);   // Patscherkofel Bergstation (Routing)
              document.querySelector('#route-planner input[value="straight"]').click();
              click(47.2040, 11.4800);   // Luftlinie Richtung Osten
              window.__done = true;
            })()""")
            # auf Routing und Höhen warten
            for _ in range(120):
                time.sleep(0.5)
                st = page.ev("(() => { const s = document.querySelector('#route-planner [data-role=status]'); return s ? s.textContent : ''; })()", False)
                if st and 'laufen' not in st and 'ermittelt' not in st and 'Abschnitt' in st:
                    break
            info = page.ev("document.getElementById('route-info').textContent", False)
            status = page.ev("document.querySelector('#route-planner [data-role=status]').textContent", False)
            issues = page.ev("document.querySelector('#route-planner [data-role=issues]').textContent", False)
            notes = page.ev("document.querySelector('#route-planner [data-role=notes]').textContent", False)
            errors = page.ev("(() => { const w = document.getElementById('warn'); return w && !w.hidden ? w.textContent : ''; })()", False)
            if w < 500:
                page.ev("document.querySelector('.mr-sheet__handle').click()", False)
                time.sleep(0.6)
            page.shot(os.path.join(OUT, "tourenplaner_%s_planung.png" % label))
            if w < 500:
                page.ev("document.querySelector('.mr-sheet__handle').click()", False)
                time.sleep(0.6)
            page.ev("document.querySelector('#route-planner [data-role=finish]').click()", False)
            time.sleep(2.5)
            page.shot(os.path.join(OUT, "tourenplaner_%s_fertig.png" % label))
            summary = page.ev("(() => { const s = document.getElementById('route-summary'); return s && !s.hidden ? s.textContent.slice(0, 300) : ''; })()", False)
            report[label] = {"status": status, "issues": issues, "notes": notes, "info": info[:500] if info else info, "warn": errors, "summary": summary}
        finally:
            page.close()
    server.shutdown()
    print(json.dumps(report, ensure_ascii=False, indent=1))

if __name__ == "__main__":
    main()
