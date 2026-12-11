"""Tests der Quellen Österreich (je Bundesland bei avalanche.report) und Kärnten, ohne Netzwerk.

Aufruf: python3 scripts/test_avalanche_austria.py
Geprüft: Abruf je Bundesland mit Ausweichtagen, Zusammenführen, Ausfall einzelner Länder, Filter auf die Regionen der Quelle,
Lauf durch die zentrale Pipeline.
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
POLYGONS = ("AT-03-01", "AT-04-01", "AT-05-01", "AT-05-02", "AT-06-01", "AT-08-01")


def bulletin(bid, regions):
    return tm.euregio_bulletin(bid=bid, regions=regions)


def url(code, offset=0):
    return AT.candidate_urls(code, TODAY)[1 - offset]      # [morgen, heute, gestern]


def at_table(per_state, polygons=POLYGONS):
    """per_state: {code: Bulletins | Exception}; heutige Adresse je Bundesland, Polygone aller Länder."""
    t = {}
    for i, code in enumerate(AT.geometry_codes):
        t[fa.REGIONS_URL.format(code=code)] = {"features": [tf.square(p, 12 + i * .2) for p in polygons if p.startswith(code)]}
    for code, v in per_state.items():
        t[url(code)] = v if isinstance(v, Exception) else {"bulletins": v}
    return t


def run(provider, table):
    tmp = tf.setup(table)
    orig = AT.candidate_urls
    AT.candidate_urls = lambda code, today=None: orig(code, TODAY)    # feste Zeit für den Test
    try:
        fa.fetch_source(provider, NOW)
    finally:
        del AT.candidate_urls
    out = tf.load(provider.id + ".json"), tf.load(provider.id + "_regions.geojson")
    tmp.cleanup()
    return out


def fetch(table):
    orig = AT.candidate_urls
    AT.candidate_urls = lambda code, today=None: orig(code, TODAY)
    try:
        return AT.fetch_bulletins(tf.Fake(table))
    finally:
        del AT.candidate_urls


def test_candidates_are_tomorrow_today_yesterday_per_state():
    urls = AT.candidate_urls("AT-05", TODAY)
    assert urls == ["https://static.avalanche.report/eaws_bulletins/2026-12-04/2026-12-04-AT-05.de.json",
                    "https://static.avalanche.report/eaws_bulletins/2026-12-03/2026-12-03-AT-05.de.json",
                    "https://static.avalanche.report/eaws_bulletins/2026-12-02/2026-12-02-AT-05.de.json"], urls
    assert KT.candidate_urls(TODAY)[0] == "https://static.avalanche.report/bulletins/latest/AT-02_de_CAAMLv6.json"


def test_fetch_merges_all_states_and_falls_back_to_yesterday():
    t = {url("AT-03"): {"bulletins": [bulletin("n", ["AT-03-01"])]},
         url("AT-04"): {"bulletins": [bulletin("o", ["AT-04-01"])]},
         url("AT-05"): {"bulletins": []},                                  # heute leer: gestern gilt
         url("AT-05", -1): {"bulletins": [bulletin("s", ["AT-05-01"])]},
         url("AT-06"): {"bulletins": [bulletin("st", ["AT-06-01"])]},
         url("AT-08"): {"bulletins": [bulletin("v", ["AT-08-01"])]}}
    doc = fetch(t)
    assert [b["bulletinID"] for b in doc["bulletins"]] == ["n", "o", "s", "st", "v"], doc["bulletins"]


def test_one_state_failing_is_a_warning_all_failing_is_an_error():
    ok = {c: [bulletin("b" + c, [c + "-01"])] for c in ("AT-03", "AT-04", "AT-05", "AT-06")}
    doc = fetch(at_table(dict(ok, **{"AT-08": RuntimeError("404")})))     # Vorarlberg fehlt: übrige Länder bleiben
    assert len(doc["bulletins"]) == 4
    try:
        fetch({})
        assert False, "Fehler erwartet"
    except RuntimeError as e:
        assert "Keine Adresse" in str(e) and "AT-05" in str(e) and "eaws_bulletins" in str(e)


def test_austria_scope_excludes_tyrol_carinthia_bavaria_slovenia():
    for rid in ("AT-04-01", "AT-05-21", "AT-06-04-02", "AT-08-03-01", "AT-03-02"):
        assert AT.in_scope(rid), rid
    for rid in ("AT-07-14", "AT-02-10", "DE-BY-11", "SI-1", "IT-32-BZ-20"):
        assert not AT.in_scope(rid), rid
    assert KT.in_scope("AT-02-14") and KT.in_scope("AT-02-15-01") and not KT.in_scope("AT-07-27") and not KT.in_scope("IT-32-BZ-20")


def test_austria_pipeline_with_foreign_regions_and_polygons_without_report():
    t = at_table({"AT-03": [bulletin("n", ["AT-03-01"])], "AT-05": [bulletin("s", ["AT-05-01", "AT-07-27", "DE-BY-11"])],
                  "AT-06": [bulletin("st", ["AT-06-01"])], "AT-08": [bulletin("v", ["AT-08-01", "SI-1"])],
                  "AT-04": RuntimeError("404")})
    bdoc, gdoc = run(AT, t)
    ids = sorted(bdoc["regions"])
    assert ids == sorted(POLYGONS), ids
    assert bdoc["regions"]["AT-05-01"]["bulletin"] is not None and bdoc["regions"]["AT-04-01"]["bulletin"] is None   # Polygon ohne Bericht bleibt sichtbar
    assert bdoc["regions"]["AT-05-02"]["bulletin"] is None
    assert bdoc["source"]["id"] == "oesterreich" and all(r["country"] == "AT" for r in bdoc["regions"].values())
    assert sorted(f["properties"]["region_id"] for f in gdoc["features"]) == ids
    assert bdoc["bulletins"][0]["validity_period"]["start"] and bdoc["bulletins"][0]["danger_ratings"][0]["period"]   # Gültigkeit und Tageszeit je Bulletin (TV-7)


def test_austria_off_season_empty_bulletins_keep_polygons():
    t = at_table({c: [] for c in AT.region_codes})
    for c in AT.region_codes:
        t[url(c, -1)] = {"bulletins": []}
        t[url(c, 1)] = {"bulletins": []}
    bdoc, gdoc = run(AT, t)
    assert bdoc["status"] == "no_active_bulletin" and all(v["bulletin"] is None for v in bdoc["regions"].values())
    assert len(gdoc["features"]) == len(POLYGONS)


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
    assert AT.license == "CC BY 4.0" and "Niederösterreich" in AT.attribution


if __name__ == "__main__":
    tests = [(k, v) for k, v in sorted(globals().items()) if k.startswith("test_") and callable(v)]
    for name, fn in tests:
        s.PROVIDERS[:] = tf.ALL_PROVIDERS            # Registry wie produktiv (setup() schränkt sie je Test ein)
        fn()
        print("ok", name)
    print("%d Tests bestanden" % len(tests))
