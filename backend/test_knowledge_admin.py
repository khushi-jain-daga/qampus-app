import unittest
import tempfile
from pathlib import Path
from . import knowledge_admin as a
from .evaluate_retrieval import CASES,evaluate
class AdminTests(unittest.TestCase):
    def test_audit(self):
        x=a.audit()
        self.assertEqual(x["duplicate_ids"],[])
        self.assertEqual(x["missing_sources"],[])
        self.assertGreater(len(x["conflicts"]),0)
        self.assertEqual(len(x["dataset_sha256"]),64)
    def test_review(self):
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp)/"review.sqlite"
            original=a.find("fact-01").copy()
            id=a.propose(p,"fact-01",{"summary":"Proposed revision for manual review."},"Example review")
            a.decide(p,id,"approve","Check source before publishing")
            self.assertEqual(a.history(p)[0]["decision"],"approve")
            self.assertEqual(a.find("fact-01"),original)
            with self.assertRaises(ValueError):a.decide(p,id,"reject","duplicate")
    def test_protected_fields(self):
        with tempfile.TemporaryDirectory() as tmp:
            with self.assertRaises(ValueError):a.propose(Path(tmp)/"x.sqlite","fact-01",{"source_id":"untrusted"},"reason")
    def test_evaluation_shape(self):
        x=evaluate()
        self.assertEqual(x["cases"],len(CASES))
        self.assertEqual(len(x["details"]),len(CASES))
        self.assertLessEqual(x["joint_correct"],x["cases"])
