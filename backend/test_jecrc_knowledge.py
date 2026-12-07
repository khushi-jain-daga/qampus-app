import unittest
from . import jecrc_knowledge as k

class KnowledgeTests(unittest.TestCase):
    def test_counts(self):
        self.assertEqual(k.inventory()["counts"],{"sources":27,"schools":11,"fees":46,"facts":32})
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
