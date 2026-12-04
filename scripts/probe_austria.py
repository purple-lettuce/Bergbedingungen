"""Einmalige Messung: welche Adressen der Sammeldatei GeoSphere liefern etwas? Nur Ausgabe, schreibt keine Daten."""
import datetime, itertools, urllib.request

BASES = ["https://static.lawinen-warnung.eu/bulletins", "https://lawinen-warnung.eu/bulletins",
         "https://static.avalanche.report/bulletins", "https://avalanche.report/bulletins"]
today = datetime.date.today()
dates = [today, today - datetime.timedelta(days=1)]
names = []
for lang in ("de", "en"):
    for suffix in ("_CAAMLv6.json", "_CAAMLv6.xml", ".json", ".xml"):
        names.append("GEOSPHERE_%s%s" % (lang, suffix))
for code in ("AT-03", "AT-04", "AT-05", "AT-06", "AT-08"):
    for suffix in ("_CAAMLv6.json", "_CAAMLv6.xml", ".json"):
        names.append("%s_de%s" % (code, suffix))

def probe(url):
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "mountain-radar-probe"})
        with urllib.request.urlopen(req, timeout=20) as r:
            body = r.read(400)
            return "HTTP %s, %s, Anfang: %r" % (r.status, r.headers.get("Content-Type"), body[:160])
    except Exception as e:
        return "FEHLER %s" % e

for base, name in itertools.product(BASES[:2], names):
    for d in dates:
        url = "%s/%s/%s_%s" % (base, d, d, name)
        res = probe(url)
        if not res.startswith("FEHLER"):
            print("OK  ", url, res)
    url = "%s/latest/%s" % (base, name)
    res = probe(url)
    if not res.startswith("FEHLER"):
        print("OK  ", url, res)
for base in BASES:
    for name in ("AT-05_de_CAAMLv6.json", "AT-06_de_CAAMLv6.json", "AT-07_de_CAAMLv6.json", "AT-08_de_CAAMLv6.json", "AT-04_de_CAAMLv6.json", "AT-03_de_CAAMLv6.json", "EUREGIO_de_CAAMLv6.json"):
        for d in ("latest", str(today)):
            url = "%s/latest/%s" % (base, name) if d == "latest" else "%s/%s/%s_%s" % (base, d, d, name)
            res = probe(url)
            if not res.startswith("FEHLER"):
                print("OK  ", url, res)
print("Messung beendet.")
