"""Tests der Quellen Österreich (Sammeldatei lawinen-warnung.eu) und Kärnten (avalanche.report), ohne Netzwerk.

Aufruf: python3 scripts/test_avalanche_austria.py
Geprüft: Abruf mit Ausweichadressen, Filter auf die Regionen der Quelle, fehlende optionale Polygone, Lauf durch die zentrale Pipeline.
"""
import datetime
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import avalanche_sources as s
import fetch_avalanche as fa
import test_avalanche_model as tm
import test_fetch_avalanche as tf

AT = s.get_provider("oesterreich")
KT = s.get_provider("kaernten")
NOW = datetime.datetime(2026, 12, 3, 8, 0, tzinfo=datetime.timezone.utc)
TODAY = NOW.date()


def bulletin(bid, regions):
    return tm.euregio_bulletin(bid=bid, regions=regions)


def at_table(bulletins, url=None, polygons=("AT-05-01", "AT-05-02", "AT-06-01", "AT-08-01", "AT-04-01")):
    t = {}
    for code in AT.geometry_codes:
        feats = [tf.square(p, 12 + i * .2) for i, p in enumerate(polygons) if p.startswith(code)]
        if code != "AT-03":                      # Niederösterreich: Datei fehlt absichtlich (optional)
            t[fa.REGIONS_URL.format(code=code)] = {"features": feats}
    t[url or AT.bulletin_url] = {"bulletins": bulletins}
    return t


def run(provider, table):
    tmp = tf.setup(table)
    fa.fetch_source(provider, NOW)
    out = tf.load(provider.id + ".json"), tf.load(provider.id + "_regions.geojson")
    tmp.cleanup()
    return out


def test_candidates_use_latest_then_dated_and_languages():
    urls = AT.candidate_urls(TODAY)
    assert urls[0].endswith("/latest/GEOSPHERE_de_CAAMLv6.json")
    assert "2026-12-03/2026-12-03_GEOSPHERE_de_CAAMLv6.json" in urls[1] and "2026-12-02" in urls[2]
    assert any("_en_CAAMLv6" in u for u in urls) and len(urls) == len(set(urls))
    assert KT.candidate_urls(TODAY)[0] == "https://static.avalanche.report/bulletins/latest/AT-02_de_CAAMLv6.json"


def test_fallback_uses_next_address_when_first_fails():
    dated = AT.candidate_urls(TODAY)[1]
    table = at_table([bulletin("a1", ["AT-05-01", "AT-06-01"])], url=dated)
    table[AT.bulletin_url] = RuntimeError("404")
    tmp = tf.setup(table)
    AT.candidate_urls = lambda today=None, _f=AT.candidate_urls: _f(TODAY)    # feste Zeit für den Test
    try:
        fa.fetch_source(AT, NOW)
    finally:
        del AT.candidate_urls
    calls = fa.get_json.calls
    assert calls[0] == AT.bulletin_url and calls[1] == dated, calls[:3]
    assert tf.load("oesterreich.json")["regions"]["AT-05-01"]["bulletin"] == 0
    tmp.cleanup()


def test_all_addresses_failing_is_an_error_naming_the_tried_urls():
    table = {u: RuntimeError("404") for u in AT.candidate_urls(TODAY)}
    try:
        orig = AT.candidate_urls
        AT.candidate_urls = lambda today=None: orig(TODAY)
        try:
            AT.fetch_bulletins(tf.Fake(table))
        finally:
            del AT.candidate_urls
        assert False, "Fehler erwartet"
    except RuntimeError as e:
        assert "Keine Adresse" in str(e) and "GEOSPHERE" in str(e)


def test_austria_scope_excludes_tyrol_carinthia_bavaria_slovenia():
    for rid in ("AT-04-01", "AT-05-21", "AT-06-04-02", "AT-08-03-01", "AT-03-02"):
        assert AT.in_scope(rid), rid
    for rid in ("AT-07-14", "AT-02-10", "DE-BY-11", "SI-1", "IT-32-BZ-20"):
        assert not AT.in_scope(rid), rid
    assert KT.in_scope("AT-02-14") and KT.in_scope("AT-02-15-01") and not KT.in_scope("AT-07-27") and not KT.in_scope("IT-32-BZ-20")


def test_austria_pipeline_with_foreign_regions_and_missing_optional_polygons():
    b = bulletin("a1", ["AT-05-01", "AT-06-01", "AT-08-01", "AT-07-27", "DE-BY-11", "SI-1"])
    bdoc, gdoc = run(AT, at_table([b]))
    ids = sorted(bdoc["regions"])
    assert ids == ["AT-04-01", "AT-05-01", "AT-05-02", "AT-06-01", "AT-08-01"], ids
    assert bdoc["regions"]["AT-05-01"]["bulletin"] == 0 and bdoc["regions"]["AT-04-01"]["bulletin"] is None   # Polygon ohne Bericht bleibt sichtbar
    assert bdoc["source"]["id"] == "oesterreich" and all(r["country"] == "AT" for r in bdoc["regions"].values())
    assert sorted(f["properties"]["region_id"] for f in gdoc["features"]) == ids


def test_austria_off_season_empty_bulletin_keeps_polygons():
    bdoc, gdoc = run(AT, at_table([]))
    assert bdoc["status"] != "active" or all(v["bulletin"] is None for v in bdoc["regions"].values())
    assert len(gdoc["features"]) == 5


def test_carinthia_keeps_only_own_regions():
    t = {fa.REGIONS_URL.format(code="AT-02"): {"features": [tf.square("AT-02-10", 13.0), tf.square("AT-02-14", 13.2)]},
         KT.bulletin_url: {"bulletins": [bulletin("k1", ["AT-02-10", "AT-02-14", "AT-07-27", "IT-32-BZ-20"])]}}
    bdoc, _ = run(KT, t)
    assert sorted(bdoc["regions"]) == ["AT-02-10", "AT-02-14"] and bdoc["bulletins"][0]["max_level"] >= 1


def test_registry_has_all_four_sources_with_license_and_links():
    ids = [p.id for p in s.PROVIDERS]
    assert ids == ["euregio", "slf", "oesterreich", "kaernten"], ids
    for p in (AT, KT):
        p.validate()
        assert p.license and p.attribution and p.report_url.startswith("https://")
    assert "bestätigt" in AT.license           # offene Lizenzfrage bleibt sichtbar, bis sie geklärt ist


if __name__ == "__main__":
    tests = [(k, v) for k, v in sorted(globals().items()) if k.startswith("test_") and callable(v)]
    for name, fn in tests:
        s.PROVIDERS[:] = tf.ALL_PROVIDERS            # Registry wie produktiv (setup() schränkt sie je Test ein)
        fn()
        print("ok", name)
    print("%d Tests bestanden" % len(tests))
