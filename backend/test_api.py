import os
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch
from . import media_routes

os.environ["QAMPUS_ENABLE_GENERATIVE_AI"] = "false"

from fastapi.testclient import TestClient

from .main import app


class QampusApiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)

    def test_health(self):
        response = self.client.get("/api/health")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "healthy")

    def test_local_campus_media_missing_and_range_requests(self):
        with TemporaryDirectory() as tmp:
            media = Path(tmp) / "campus-loop.mp4"
            with patch.object(media_routes, "MEDIA", media):
                self.assertFalse(self.client.get("/api/media/campus").json()["available"])
                self.assertEqual(self.client.get("/api/media/campus-loop.mp4").status_code, 404)
                media.write_bytes(b"0123456789")
                self.assertTrue(self.client.get("/api/media/campus").json()["available"])
                response = self.client.get("/api/media/campus-loop.mp4", headers={"Range": "bytes=2-5"})
                self.assertEqual(response.status_code, 206)
                self.assertEqual(response.content, b"2345")
                self.assertEqual(response.headers["content-type"], "video/mp4")
                player = self.client.get("/api/media/campus-player")
                self.assertEqual(player.status_code, 200)
                self.assertIn("muted autoplay loop", player.text)
                self.assertNotIn("youtube", player.text)

    def test_research_evaluation(self):
        response = self.client.get("/api/research/evaluation")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertGreater(data["cases"], 0)
        self.assertEqual(data["cases"], len(data["details"]))
        self.assertEqual(data["joint_correct"], sum(row["joint_ok"] for row in data["details"]))
        self.assertLessEqual(data["selective_evidence_hits"], data["evidence_cases"])
        self.assertIn("curated", data["scope"])

    def test_known_chat_query(self):
        response = self.client.post("/api/chat", json={"query": "Java syllabus"})
        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["status"], "success")
        self.assertTrue(payload["response"]["text"])
        self.assertEqual(payload["response"]["provider"], "selective-evidence")

    def test_free_room_query_reaches_room_intent(self):
        response = self.client.post(
            "/api/chat",
            json={"query": "Which classroom is free right now?"},
        )
        self.assertEqual(response.status_code, 200)
        answer = response.json()["response"]["text"]
        self.assertIn("SPACE INTELLIGENCE", answer)

    def test_empty_query_is_rejected(self):
        response = self.client.post("/api/chat", json={"query": ""})
        self.assertEqual(response.status_code, 422)


if __name__ == "__main__":
    unittest.main()
