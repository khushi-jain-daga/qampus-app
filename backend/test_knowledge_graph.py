import sqlite3
import tempfile
import unittest
from pathlib import Path
from . import knowledge_graph as g

class GraphTests(unittest.TestCase):
    def test_provenance(self):
        expected=sum(len(g.DATA[t]) for t in ("schools","fees","facts","curriculum"))
        self.assertEqual(g.stats()["relationship_types"]["supported_by"],expected)
    def test_endpoints_exist(self):
        self.assertTrue(all(a in g.NODES and b in g.NODES for a,b,_ in g.EDGES))
    def test_fee_school_link(self):
        self.assertTrue(any(x["relationship"]=="fee_listed_under" for x in g.related("fee-01")["related"]))
    def test_scheme_scope(self):
        self.assertEqual(g.stats()["relationship_types"]["part_of_scheme"],67)
    def test_export(self):
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp)/"knowledge.sqlite"
            result=g.export_sqlite(p)
            with sqlite3.connect(p) as conn:
                self.assertEqual(conn.execute("select count(*) from records").fetchone()[0],result["records"])
                self.assertEqual(conn.execute("pragma foreign_key_check").fetchall(),[])
            with self.assertRaises(FileExistsError):g.export_sqlite(p)
