import unittest
from . import campus_life as c

class LifeTests(unittest.TestCase):
    def test_counts(self):
        self.assertEqual(len(c.SERVICES),19)
        self.assertEqual(len(c.HOUSING),10)
    def test_payment(self):
        self.assertEqual(c.route("fee deducted twice")["results"][0]["value"]["office"],"Accounts office")
    def test_safety(self):
        result=c.route("hostel complaint and medical emergency")
        self.assertEqual(result["decision"],"safety_resources")
        self.assertEqual(result["results"][0]["value"]["phone"],"112")
    def test_unknown(self):
        self.assertEqual(c.route("quantum teleportation")["decision"],"clarify")
    def test_housing_lowest(self):
        r=c.housing()["results"]
        self.assertEqual(r[0]["estimated_total"],132000)
        self.assertEqual(r[0]["monthly_equivalent"],13200)
    def test_housing_budget(self):
        self.assertEqual(len(c.housing(140000)["results"]),2)
    def test_gender(self):
        self.assertEqual(len(c.housing(location="approved off-campus",gender="girls")["results"]),6)
    def test_no_bus_as_housing(self):
        self.assertTrue(all("Bus annual charge"!=r["record"]["title"] for r in c.housing()["results"]))
    def test_extras(self):
        self.assertEqual(c.housing(annual_extra=10000)["results"][0]["estimated_total"],142000)
