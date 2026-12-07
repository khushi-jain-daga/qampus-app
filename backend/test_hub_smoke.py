import unittest
from fastapi.testclient import TestClient
from .main import app
class HubSmoke(unittest.TestCase):
    def setUp(self):self.client=TestClient(app)
    def test_hub(self):
        self.assertEqual(self.client.get("/qampus").status_code,200)
        self.assertIn("QAMPUS 2.5",self.client.get("/qampus").text)
    def test_assistant(self):
        r=self.client.post("/api/assistant",json={"query":"quantum teleportation"})
        self.assertEqual(r.status_code,200)
        self.assertEqual(r.json()["action"],"abstain")
    def test_nearby(self):self.assertEqual(len(self.client.get("/api/explore/nearby").json()),7)
    def test_public_auth_disabled(self):
        self.assertFalse(self.client.get("/api/connect/status").json()["enabled"])
        self.assertEqual(self.client.post("/api/connect/match",json={}).status_code,403)
