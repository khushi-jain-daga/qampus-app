import unittest
from datetime import date
from . import ecosystem as e,knowledge_graph as g,selective_retrieval as r
from fastapi.testclient import TestClient
from .main import app

class EcosystemTests(unittest.TestCase):
    def test_inventory_and_source_integrity(self):
        self.assertEqual(len(e.RECORDS),73)
        self.assertEqual(e.CATEGORIES["Alumni"],6)
        self.assertEqual(e.CATEGORIES["Industry leaders"],24)
        self.assertTrue(all(x["source"] in e.SOURCES for x in e.RECORDS))
        self.assertTrue(all(x["id"] in g.NODES for x in e.RECORDS))
    def test_ranked_search_and_abstention(self):
        result=e.recommend("cloud","Companies")
        self.assertGreater(result["total"],0)
        self.assertTrue(all("cloud" in x["matched_terms"] for x in result["results"]))
        self.assertEqual(e.recommend("zzqxzz")["total"],0)
        self.assertEqual(e.recommend("Balkar Singh","Alumni")["results"][0]["id"],"ecosystem-balkar")
    def test_organization_bridge(self):
        linked=g.related("ecosystem-yash")["related"]
        org=next(x["node"]["id"] for x in linked if x["relationship"]=="published_organization")
        self.assertTrue(any(x["node"]["id"]=="ecosystem-adobe" for x in g.related(org)["related"]))
    def test_knowledge_search_uses_new_records(self):
        answer=r.answer("Tanay Gaur founder Gliding Gear",as_of=date(2026,12,8))
        self.assertIn("ecosystem-tanay",[s["id"] for s in answer["sources"]])
        self.assertEqual(answer["action"],"answer")
    def test_api_contract(self):
        client=TestClient(app)
        self.assertEqual(client.get("/api/ecosystem/inventory").json()["records"],73)
        self.assertEqual(client.get("/api/ecosystem/search",params={"q":"cloud","category":"Companies"}).status_code,200)
        self.assertEqual(client.get("/api/ecosystem/search",params={"limit":101}).status_code,422)
