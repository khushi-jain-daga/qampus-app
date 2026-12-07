import unittest
from datetime import date
from . import growth_engine as g
class GrowthTests(unittest.TestCase):
    def test_resources(self):self.assertEqual(len(g.RESOURCES),19)
    def test_location_not_invented(self):self.assertTrue(all(x["value"]["coordinates"] is None for x in g.RESOURCES))
    def test_building(self):self.assertTrue(any(x["value"]["building"]=="Nyay Bhawan" for x in g.explore("research","Nyay Bhawan")["results"]))
    def test_historical_excluded(self):self.assertFalse(any(x["availability"]=="past" for x in g.opportunities(as_of=date(2026,12,7))["results"]))
    def test_historical_visible(self):self.assertTrue(any(x["availability"]=="past" for x in g.opportunities(include_past=True,as_of=date(2026,12,7))["results"]))
    def test_interest(self):self.assertTrue(all("coding" in x["matched_interests"] for x in g.opportunities(["coding"])["results"]))
    def test_no_unverified_open(self):self.assertTrue(all(x["availability"] in ("unconfirmed","past") for x in g.opportunities(include_past=True)["results"]))
    def test_assessment_extremes(self):
        p=g.PROFILES[0]
        self.assertEqual(g.assess(p["id"],{s["name"]:0 for s in p["skills"]})["score"],0)
        self.assertEqual(g.assess(p["id"],{s["name"]:3 for s in p["skills"]})["score"],100)
    def test_missing_levels(self):
        with self.assertRaises(ValueError):g.assess("backend",{})
