import unittest
from . import jecrc_knowledge as k

class KnowledgeTests(unittest.TestCase):
    def test_counts(self):
        self.assertEqual(k.inventory()["counts"],{"sources":33,"schools":11,"fees":46,"facts":137})
    def test_provenance(self):
        for table in ("schools","fees","facts"):
            for x in k.DATA[table]:self.assertIn(x["source_id"],k.SOURCES)
    def test_fee_arithmetic(self):
        for x in k.DATA["fees"]:
            self.assertEqual(x["tuition"]+x["other"],x["annual"])
            self.assertEqual(x["first_installment"]+x["subsequent_installment"],x["annual"]+(x["one_time"] or 0))
    def test_budget(self):
        self.assertEqual(k.compare_fee("fee-01",4,100000)["estimated_total"],1390000)
    def test_unknown_charge(self):
        self.assertIsNone(k.compare_fee("fee-46",2)["estimated_total"])
    def test_wrong_duration(self):
        with self.assertRaises(ValueError):k.compare_fee("fee-01",3)
    def test_conflict(self):
        self.assertEqual(k.search("scholarship attendance","fact")["decision"],"verify")
    def test_unsupported(self):
        self.assertEqual(k.search("quantum teleportation")["decision"],"abstain")
    def test_session(self):
        self.assertEqual(k.search("B.Tech CSE","fee","2027-28")["decision"],"abstain")
    def test_fee_rank(self):
        self.assertEqual(k.search("B.Tech CSE","fee")["results"][0]["id"],"fee-01")

    def test_hostel_installments(self):
        for f in k.DATA["facts"]:
            v=f.get("value",{})
            if "first_installment_inr" in v:
                self.assertEqual(v["first_installment_inr"]+v["second_installment_inr"],v["annual_inr"]+(v.get("registration_inr") or 0))
    def test_refund_conflict(self):
        self.assertEqual(k.search("academic admission withdrawal refund","fact")["decision"],"verify")
    def test_lab_locations(self):
        self.assertTrue(any("Nyay Bhawan" in f["summary"] for f in k.search("life sciences research lab","fact")["results"]))
