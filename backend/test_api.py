import os
import unittest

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
