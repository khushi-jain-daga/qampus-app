import unittest
from . import selective_retrieval as r,navigation as n
class UnifiedTests(unittest.TestCase):
    def test_unsupported(self):self.assertEqual(r.answer("quantum teleportation")["action"],"abstain")
    def test_viva(self):self.assertEqual(r.answer("viva deadline today")["action"],"abstain")
    def test_curriculum_scope(self):self.assertEqual(r.answer("Java syllabus")["action"],"clarify")
    def test_emergency(self):self.assertIn("112",r.answer("medical emergency")["text"])
    def test_nearby(self):self.assertEqual(len(n.nearby()),7)
    def test_route(self):self.assertEqual(n.shortest_path(["A","B","C"],[("A","B",2),("B","C",3),("A","C",10)],"A","C"),{"distance":5,"path":["A","B","C"]})
    def test_no_path(self):self.assertIsNone(n.shortest_path(["A","B"],[],"A","B"))
